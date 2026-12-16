# Day 3 - Pod Security Standards, Admission, and securityContext

## 📌 Key Takeaways

- Pod Security Standards define three levels: `privileged`, `baseline`, `restricted`.
- Pod Security Admission enforces a level per namespace through `pod-security.kubernetes.io/*` labels, with modes `enforce`, `audit`, `warn`.
- A `restricted` Pod needs `runAsNonRoot`, `allowPrivilegeEscalation: false`, dropped `ALL` capabilities, and a seccomp profile.
- Enforcement applies when Pods are created, so a Deployment can be accepted while its Pods are rejected.

## The Three Levels

| Level | Meaning |
|---|---|
| `privileged` | Unrestricted |
| `baseline` | Blocks known privilege escalations: host namespaces, `privileged`, `hostPath`, host ports, most added capabilities |
| `restricted` | Baseline plus current hardening best practice |

Restricted additionally requires:

- `runAsNonRoot: true` and no `runAsUser: 0`
- `allowPrivilegeEscalation: false`
- `capabilities.drop: ["ALL"]`, with only `NET_BIND_SERVICE` allowed to be added
- `seccompProfile.type` of `RuntimeDefault` or `Localhost`
- only safe volume types (configMap, secret, emptyDir, projected, downwardAPI, persistentVolumeClaim, csi, ephemeral)

PodSecurityPolicy was removed in Kubernetes 1.25. Pod Security Admission is the built-in replacement.

## Namespace Labels

```bash
kubectl label ns prod \
  pod-security.kubernetes.io/enforce=restricted \
  pod-security.kubernetes.io/enforce-version=latest

kubectl label ns staging \
  pod-security.kubernetes.io/warn=restricted \
  pod-security.kubernetes.io/audit=restricted
```

| Mode | Effect of a violation |
|---|---|
| `enforce` | Pod is rejected |
| `audit` | Recorded in the audit log annotation |
| `warn` | Warning returned to the client |

![Outcomes of the enforce, audit and warn modes of Pod Security Admission](/diagrams/en/cks-w2-psa-modes.svg)

Preview the impact before enforcing:

```bash
kubectl label --dry-run=server --overwrite ns prod pod-security.kubernetes.io/enforce=restricted
```

Existing Pods keep running; the warning lists those that would violate.

## A Compliant Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: secure-app
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    fsGroup: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
    volumeMounts:
    - name: tmp
      mountPath: /tmp
  volumes:
  - name: tmp
    emptyDir: {}
```

## Pod versus Container Fields

| Pod level only | Container level only | Both (container wins) |
|---|---|---|
| `fsGroup`, `supplementalGroups`, `sysctls` | `privileged`, `capabilities`, `allowPrivilegeEscalation`, `readOnlyRootFilesystem` | `runAsUser`, `runAsGroup`, `runAsNonRoot`, `seccompProfile`, `appArmorProfile`, `seLinuxOptions` |

- `readOnlyRootFilesystem` is strong hardening but is not required by `restricted`. Give writable paths through `emptyDir`.
- `runAsNonRoot: true` with an image that runs as root fails at start; set `runAsUser` to a non-zero UID.
- User namespaces (`hostUsers: false`, stable since 1.36) map container root to an unprivileged host user, limiting the effect of an escape.

## Cluster-wide Defaults and Finding Rejections

Cluster defaults and exemptions are set in an `AdmissionConfiguration` file for the `PodSecurity` plugin, passed to the API server with `--admission-control-config-file`.

```bash
kubectl -n prod get events --sort-by=.lastTimestamp
kubectl -n prod describe rs -l app=web
```

A rejected controller Pod shows as `FailedCreate` on the ReplicaSet, with the violated fields listed.

## Reading a Rejection Message

The admission message names the level, the version, and each failed control. Fix them one by one.

| Message fragment | Field to add |
|---|---|
| `allowPrivilegeEscalation != false` | container `allowPrivilegeEscalation: false` |
| `unrestricted capabilities` | container `capabilities.drop: ["ALL"]` |
| `runAsNonRoot != true` | Pod or container `runAsNonRoot: true` |
| `seccompProfile` | `seccompProfile.type: RuntimeDefault` |
| `host namespaces` | remove `hostNetwork`, `hostPID`, `hostIPC` |

- Every container, including init and sidecar containers, must comply. One forgotten init container rejects the whole Pod.
- Roll out gradually: set `warn` and `audit` first, fix workloads, then add `enforce`.
- Pin `enforce-version` to a release when you need behaviour that does not change on upgrade.
- Anyone who may edit namespace labels can weaken enforcement, so restrict `patch` and `update` on namespaces with RBAC.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, pages "Pod Security Standards", "Pod Security Admission", and "Configure a Security Context for a Pod or Container".

### Task 1. Enforce restricted on a namespace

**Solution**

```bash
kubectl create ns secure
kubectl label ns secure pod-security.kubernetes.io/enforce=restricted
```

**Verify**

```bash
kubectl -n secure run bad --image=nginx:1.27
kubectl get ns secure --show-labels
```

The run is refused and the message names each missing field.

### Task 2. Make a rejected Deployment comply

Deployment `web` in `secure` has no Pods.

**Solution**

```bash
kubectl -n secure describe rs -l app=web      # read FailedCreate
kubectl -n secure edit deploy web
```

Add the Pod and container `securityContext` blocks from the example. If the image needs root (many web server images do), use an image built to run unprivileged.

**Verify**

```bash
kubectl -n secure rollout status deploy/web
kubectl -n secure get pods
```

### Task 3. Harden file system writes

Add `readOnlyRootFilesystem: true` to Pod `logger` and give it a writable `/var/log/app`.

**Solution**: export the manifest, add the field and an `emptyDir` volume mounted at `/var/log/app`, then `kubectl replace --force -f logger.yaml`.

**Verify**

```bash
kubectl exec logger -- touch /etc/x              # Read-only file system
kubectl exec logger -- touch /var/log/app/ok
```

### Task 4. Preview before enforcing

Namespace `staging` should report, not block, restricted violations.

**Solution**

```bash
kubectl label ns staging pod-security.kubernetes.io/warn=restricted pod-security.kubernetes.io/audit=restricted
kubectl label --dry-run=server --overwrite ns staging pod-security.kubernetes.io/enforce=restricted
```

**Verify**: the dry run prints warnings naming non-compliant Pods, `kubectl get ns staging --show-labels` shows no `enforce` label, and creating a plain `nginx` Pod succeeds with a warning.

Tomorrow covers Secrets and isolation.

## 📖 Glossary

- **Pod Security Standards** : Three defined levels of Pod restriction.
- **Pod Security Admission** : The built-in admission plugin that applies those levels.
- **securityContext** : Pod or container settings for privileges and identity.
- **Privilege escalation** : A process gaining more rights than its parent.
- **Capability** : A separate unit of root power in Linux.
- **runAsNonRoot** : A requirement that the container does not run as UID 0.
- **readOnlyRootFilesystem** : Mounting the container's root file system read-only.
- **User namespace** : A mapping of container user IDs to different host IDs.

## 📝 Practice Questions

**Question 1.** Which namespace label rejects Pods that violate the restricted level?

A) `pod-security.kubernetes.io/warn=restricted`  
B) `pod-security.kubernetes.io/enforce=restricted`  
C) `pod-security.kubernetes.io/audit=restricted`  
D) `pod-security.kubernetes.io/level=restricted`  

**Answer: B**  
Explanation: Only `enforce` rejects. `warn` and `audit` report without blocking, and `level` is not a mode.

---

**Question 2.** A Deployment is created successfully in a restricted namespace but has no Pods. Where do you find the reason?

A) Events of the ReplicaSet, which show `FailedCreate`  
B) Logs of the previous containers that belong to the Deployment  
C) The status of each node in the cluster  
D) The kubelet journal on the control plane node  

**Answer: A**  
Explanation: Admission rejects the Pods created by the ReplicaSet, so no containers or node activity exist.

---

**Question 3.** Which setting is required by the restricted level?

A) `readOnlyRootFilesystem: true`  
B) `hostUsers: false`  
C) `runAsUser: 65534`  
D) `capabilities.drop: ["ALL"]`  

**Answer: D**  
Explanation: Restricted requires dropping all capabilities. A read-only root file system and user namespaces are good practice but not required, and no specific UID is demanded.

---

**Question 4.** Which field can be set only at the container level?

A) `runAsUser`  
B) `fsGroup`  
C) `allowPrivilegeEscalation`  
D) `seccompProfile`  

**Answer: C**  
Explanation: `allowPrivilegeEscalation` belongs to the container securityContext. `fsGroup` is Pod level only, and the other two exist at both levels.

---

**Question 5.** How can you see which existing Pods would violate a level before enforcing it?

A) Delete the existing Pods and watch which of them fail to come back  
B) Apply the label with `--dry-run=server` and read the warnings  
C) Run `kubectl auth can-i` for each ServiceAccount  
D) Set `audit` mode and restart the API server  

**Answer: B**  
Explanation: A server-side dry run of the label change reports violating Pods without changing anything.
