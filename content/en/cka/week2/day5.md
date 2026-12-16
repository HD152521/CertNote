# Day 5 - Week 2 Review: Extensions, Workloads, and Configuration

## 📌 Key Takeaways

- Helm manages **releases** of charts; Kustomize **overlays** plain YAML with `kubectl -k`.
- A CRD adds a type; an operator's controller gives it behavior.
- Only Pod template changes create Deployment revisions; `rollout undo` goes back.
- Probes, controllers and restart policy together provide self-healing.
- Environment variables do not refresh; Secrets are encoded, not encrypted.

## One-Page Review

### Task to command

| Task | Command |
|---|---|
| See chart defaults | `helm show values <chart>` |
| Upgrade or install | `helm upgrade --install <release> <chart> -n <ns>` |
| Roll back a release | `helm rollback <release> <revision>` |
| Preview an overlay | `kubectl kustomize <dir>` |
| Apply an overlay | `kubectl apply -k <dir>` |
| Find custom types | `kubectl get crd`, `kubectl api-resources` |
| Field documentation | `kubectl explain <resource>.spec` |
| Change an image | `kubectl set image deploy/<name> <container>=<image>` |
| Roll back a Deployment | `kubectl rollout undo deploy/<name>` |
| Create a Secret | `kubectl create secret generic <name> --from-literal=k=v` |

### Symptom to cause

| Symptom | Likely cause |
|---|---|
| `ImagePullBackOff` | Wrong image name or tag, or missing pull credentials |
| `CrashLoopBackOff` | The process exits; read `kubectl logs --previous` |
| `CreateContainerConfigError` | Missing ConfigMap or Secret key |
| Pod `Running` but not `Ready` | Readiness probe failing |
| Custom resource does nothing | Controller absent or lacking permissions |
| Rollout never finishes | New Pods not becoming available |

### Easy to confuse

| Pair | Difference |
|---|---|
| `helm rollback` / `kubectl rollout undo` | Whole release versus one Deployment |
| `rollout restart` / `rollout undo` | Same template again versus previous template |
| `data` / `stringData` | Base64 versus plain text |
| `configMap.name` / `secret.secretName` | Volume field names differ |
| liveness / readiness | Restart versus stop sending traffic |

## Worked Scenario: The App That Will Not Start

A Deployment `api` shows `0/2` ready. Follow the chain instead of guessing.

```bash
kubectl -n review get deploy,rs,pods
kubectl -n review describe pod <pod>        # events at the bottom
kubectl -n review logs <pod> --previous
kubectl -n review get secret,configmap
```

| What you see | What to fix |
|---|---|
| No ReplicaSet Pods, quota or admission error in ReplicaSet events | Resource requests or the policy named in the message |
| `CreateContainerConfigError` | Create the missing Secret or key |
| `ImagePullBackOff` | Image name, tag or `imagePullSecrets` |
| `CrashLoopBackOff` | Command, configuration value or liveness probe |
| `Running` but not `Ready` | Readiness probe path and port |

![Flow of finding where an application is stuck from Pod creation to Ready](/diagrams/en/cka-w2-app-not-up.svg)

After the fix, watch `kubectl rollout status deployment/api` and test from inside the cluster.

## Self-Check Before Week 3

- [ ] I can install, upgrade and roll back a release and find its values.
- [ ] I can write a base and an overlay without looking up every field.
- [ ] I can tell whether a CRD problem is in the schema, the controller or RBAC.
- [ ] I can set surge and unavailability for a stated availability requirement.
- [ ] I can inject a ConfigMap and a Secret both as variables and as files.

## Mixed Recall

| Question to yourself | Answer |
|---|---|
| Which Helm command lists revisions? | `helm history <release>` |
| Which file does Kustomize look for? | `kustomization.yaml` |
| How many storage versions may a CRD have? | Exactly one |
| Does scaling create a revision? | No |
| Which probe delays the others? | `startupProbe` |
| Where must a referenced Secret live? | In the Pod's namespace |

Practise each task once by typing it yourself. Recognizing a command is much easier than recalling it under time pressure, and the exam asks for recall.

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Release operations | helm.sh: Using Helm |
| Overlays | kustomization |
| Custom resources | custom resource definitions |
| Rollouts | deployments |
| Configuration objects | configmap, secrets |
| Debug a failing Pod | debug pods |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: "Deployments", "Secrets", `helm.sh/docs`.

### Task 1: Configured Deployment

In namespace `review`, create a Secret `db` and a Deployment `api` (2 replicas, `nginx:1.29`) that reads `password` from it as `DB_PASSWORD`.

```bash
kubectl create namespace review
kubectl -n review create secret generic db --from-literal=password=pw123
kubectl -n review create deployment api --image=nginx:1.29 --replicas=2 --dry-run=client -o yaml > api.yaml
```

Add to the container, then apply:

```yaml
env:
- name: DB_PASSWORD
  valueFrom:
    secretKeyRef:
      name: db
      key: password
```

Verify:

```bash
kubectl apply -f api.yaml
kubectl -n review exec deploy/api -- printenv DB_PASSWORD
```

### Task 2: Update, record and undo

```bash
kubectl -n review set image deploy/api nginx=nginx:1.29-alpine
kubectl -n review annotate deploy/api kubernetes.io/change-cause="alpine image"
kubectl -n review rollout history deploy/api
kubectl -n review rollout undo deploy/api
```

Verify:

```bash
kubectl -n review get deploy api -o jsonpath='{.spec.template.spec.containers[0].image}'
```

### Task 3: Kustomize a replica change

With `api.yaml` as the base resource, add a `kustomization.yaml` that sets 3 replicas.

```yaml
resources:
- api.yaml
namespace: review
replicas:
- name: api
  count: 3
```

Verify:

```bash
kubectl apply -k . && kubectl -n review get deploy api
```

## 📖 Glossary

- **Release** : An installed instance of a Helm chart.
- **Overlay** : Environment-specific changes over a base.
- **Operator** : A controller that manages custom resources.
- **Revision** : A recorded version of a Pod template or a release.
- **Readiness** : Eligibility of a Pod to receive traffic.

## 📝 Practice Questions

**Question 1.** You need a third-party component installed with custom values and the ability to roll the installation back. What do you use?

A) A Kustomize overlay  
B) A Helm release  
C) A static Pod  
D) A bare Pod manifest  

**Answer: B**  
Explanation: Helm keeps release revisions and takes values at install and upgrade time. Kustomize keeps no release history.

---

**Question 2.** Which command shows what an overlay would produce, without applying it?

A) `kubectl apply -k ./prod --force`  
B) `kubectl get -f ./prod`  
C) `helm lint ./prod`  
D) `kubectl kustomize ./prod`  

**Answer: D**  
Explanation: `kubectl kustomize` renders the result to standard output only.

---

**Question 3.** What gives a custom resource its behavior?

A) The controller that watches it  
B) The CRD's printer columns  
C) The `served` flag of the version  
D) The kube-scheduler  

**Answer: A**  
Explanation: The CRD registers and validates the type; a controller reconciles objects of that type.

---

**Question 4.** Which command replaces all Pods of `web` without changing its image or configuration?

A) `kubectl rollout undo deployment/web`  
B) `kubectl rollout pause deployment/web`  
C) `kubectl rollout restart deployment/web`  
D) `kubectl rollout status deployment/web`  

**Answer: C**  
Explanation: Restart triggers a new rollout with the same application configuration, which is useful after a Secret or ConfigMap change.

---

**Question 5.** A Deployment has `maxSurge: 0` and `maxUnavailable: 1` with 3 replicas. How does an update proceed?

A) An old Pod is removed, then its replacement is created  
B) A new Pod is created first, then an old one is removed  
C) All three Pods are removed at once  
D) The rollout is rejected as invalid  

**Answer: A**  
Explanation: No extra Pods are allowed, so capacity drops by one while each replacement starts. Only both values being zero is invalid.

---

**Question 6.** A new Pod is `Running`, `0/1 Ready`, with no restarts. What do you inspect first?

A) The liveness probe  
B) The readiness probe events  
C) The image pull Secret  
D) The etcd logs  

**Answer: B**  
Explanation: A running container that is not Ready and has not restarted points to readiness. A liveness failure would cause restarts.

---

**Question 7.** A container keeps exiting and restarting. Which command shows the output of the last failed run?

A) `kubectl logs <pod> --tail=0`  
B) `kubectl describe svc <pod>`  
C) `kubectl exec <pod> -- dmesg`  
D) `kubectl logs <pod> --previous`  

**Answer: D**  
Explanation: `--previous` reads the log of the terminated container instance, which usually holds the error.

---

**Question 8.** Which volume or variable setup picks up a ConfigMap change without restarting the Pod?

A) `envFrom` with `configMapRef`  
B) A volume mounted with `subPath`  
C) A whole ConfigMap volume without `subPath`  
D) `env` with `configMapKeyRef`  

**Answer: C**  
Explanation: Only full volume mounts are refreshed by the kubelet. The application must still reread the file.

---

**Question 9.** How is a Secret value stored in the `data` field?

A) Encrypted with the cluster CA  
B) Base64-encoded  
C) Hashed with SHA-256  
D) As plain text only  

**Answer: B**  
Explanation: `data` holds base64 strings, which anyone can decode. Encryption at rest is a separate configuration.

---

**Question 10.** An object stays in `Terminating` because of a finalizer and its operator was uninstalled. What explains this?

A) The scheduler cannot find a node  
B) The object is immutable  
C) The namespace has a ResourceQuota  
D) No controller is left to remove the finalizer  

**Answer: D**  
Explanation: Deletion completes only after finalizers are removed, and the controller that does that is gone.
