# Day 5 - Week 3 Review: Environment, Configuration and Security

## 📌 Key Takeaways

- Application Environment, Configuration and Security is 25% of CKAD, the largest domain.
- ConfigMap and Secret: create imperatively, consume by `env`, `envFrom` or volume.
- Resources: requests schedule, limits enforce, LimitRange fills gaps, ResourceQuota caps totals.
- Security: ServiceAccount plus RBAC decides API access, `securityContext` decides what the process may do.
- CRDs extend the API; a controller gives them behaviour.

## Which object answers which need

| Need | Object or field |
|---|---|
| Non-secret settings | ConfigMap |
| Password, token, certificate | Secret |
| Default CPU and memory per container | LimitRange |
| Ceiling for a whole namespace | ResourceQuota |
| Identity of a Pod toward the API | ServiceAccount |
| Permission for that identity | Role or ClusterRole with a binding |
| User ID, capabilities, read-only root | `securityContext` |
| A new resource type | CustomResourceDefinition |

## Imperative commands to have ready

```bash
kubectl create cm cfg --from-literal=k=v
kubectl create secret generic sec --from-literal=k=v
kubectl create quota q --hard=pods=5,requests.cpu=1
kubectl set resources deploy web --requests=cpu=100m --limits=cpu=200m
kubectl set env deploy web --from=secret/sec
kubectl create sa app
kubectl set serviceaccount deploy web app
kubectl create role r --verb=get,list --resource=pods
kubectl create rolebinding rb --role=r --serviceaccount=default:app
kubectl auth can-i list pods --as=system:serviceaccount:default:app
kubectl api-resources --api-group=example.com
```

There is no imperative command for LimitRange or `securityContext`. Copy the example from the documentation and edit it.

## Troubleshooting order

1. `kubectl get pod` for the status word.
2. `kubectl describe pod` for events.
3. No Pod at all: `kubectl describe rs` and `kubectl get events --sort-by=.metadata.creationTimestamp`.
4. `kubectl logs` (add `--previous` after a crash).

| Status or message | Look at |
|---|---|
| `Pending` with `Insufficient` | requests versus node capacity |
| `exceeded quota` | `kubectl describe quota` |
| `CreateContainerConfigError` | missing ConfigMap or Secret key, or `runAsNonRoot` conflict |
| `OOMKilled` | memory limit |
| `forbidden` in application logs | RoleBinding for the ServiceAccount |
| `Read-only file system` | `readOnlyRootFilesystem`, mount an `emptyDir` |

## Where each setting goes

```yaml
spec:                              # Pod spec (template.spec in a Deployment)
  serviceAccountName: app
  automountServiceAccountToken: false
  securityContext: {runAsUser: 1000, fsGroup: 2000}
  volumes:
  - name: tmp
    emptyDir: {}
  containers:
  - name: app
    image: busybox:1.36
    envFrom:
    - secretRef: {name: sec}
    resources:
      requests: {cpu: 100m, memory: 64Mi}
      limits: {cpu: 200m, memory: 128Mi}
    securityContext:
      readOnlyRootFilesystem: true
      capabilities: {drop: ["ALL"]}
    volumeMounts:
    - {name: tmp, mountPath: /tmp}
```

- Most mistakes in this domain are indentation: a field placed at Pod level that belongs to the container, or the reverse.
- `kubectl apply` reports unknown fields; read that error instead of guessing. `kubectl explain pod.spec.securityContext` shows what is allowed at that level.

![Some settings live at Pod level and others at container level.](/diagrams/en/ckad-w3-field-levels.svg)

## Hands-on Tasks

Allowed documentation: kubernetes.io/docs

### Task 1 — Hardened Deployment with configuration

In namespace `sec`, run Deployment `app` (image `busybox:1.36`, command `sleep 3600`) with ServiceAccount `app-sa`, variable `MODE` from ConfigMap `app-cfg`, UID 2000 and a read-only root filesystem.

Solution:

```bash
kubectl create ns sec
kubectl -n sec create sa app-sa
kubectl -n sec create cm app-cfg --from-literal=MODE=prod
kubectl -n sec create deploy app --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > app.yaml
```

Edit the Pod template:

```yaml
    spec:
      serviceAccountName: app-sa
      securityContext:
        runAsUser: 2000
      containers:
      - name: busybox
        image: busybox:1.36
        command: ["sleep", "3600"]
        env:
        - name: MODE
          valueFrom:
            configMapKeyRef: {name: app-cfg, key: MODE}
        securityContext:
          readOnlyRootFilesystem: true
```

Then run `kubectl apply -f app.yaml`.

Verify:

```bash
kubectl -n sec exec deploy/app -- sh -c 'id; echo $MODE; touch /x'
```

`touch` must fail.

### Task 2 — Find why nothing starts

A Deployment in namespace `team` has zero Pods.

Solution:

```bash
kubectl -n team describe rs | tail -20
kubectl -n team describe quota
kubectl -n team set resources deploy web --requests=cpu=100m,memory=64Mi --limits=cpu=200m,memory=128Mi
```

Verify:

```bash
kubectl -n team rollout status deploy/web
```

## 📖 Glossary

- **namespace** : A scope that separates names, policies and quotas.
- **admission** : The check or change applied before an object is stored.
- **quota scope** : A filter that limits which Pods a quota counts.
- **RBAC** : Role-based access control built from roles and bindings.
- **least privilege** : Granting only the permissions that are needed.
- **operator** : A controller managing an application through custom resources.

## 📝 Practice Questions

**Question 1.** Which object supplies default memory requests to containers that state none?

A) ResourceQuota  
B) LimitRange  
C) PriorityClass  
D) PodDisruptionBudget  

**Answer: B**  
Explanation: LimitRange injects defaults at admission. A quota only caps totals, PriorityClass sets scheduling priority, and a disruption budget protects availability.

---

**Question 2.** An application needs a database password without it appearing in the image or Pod manifest. What do you use?

A) A ConfigMap key loaded through `envFrom` in the Deployment  
B) An annotation on the Deployment read through the downward API  
C) A literal `env` value placed in the Pod template  
D) A Secret referenced through `secretKeyRef` or a volume  

**Answer: D**  
Explanation: Secrets are the object for sensitive values and can be restricted with RBAC. The other options leave the password in plain view in non-secret objects.

---

**Question 3.** Which command creates a ServiceAccount token that expires?

A) `kubectl create token app-sa --duration=30m`  
B) `kubectl create secret token app-sa --ttl=30m`  
C) `kubectl get sa app-sa -o token --expire=30m`  
D) `kubectl auth token app-sa --duration=30m`  

**Answer: A**  
Explanation: `kubectl create token` requests a time-bound token through the TokenRequest API. The other commands do not exist in that form.

---

**Question 4.** A Pod sets `runAsUser: 1000` at Pod level and `runAsUser: 2000` on one container. What UID does that container use?

A) 1000, because Pod settings take priority  
B) 0, because the two settings cancel out  
C) 2000, because the container setting overrides  
D) Neither, the Pod is rejected at admission  

**Answer: C**  
Explanation: Container-level `securityContext` fields override the Pod-level ones for that container. Other containers keep 1000.

---

**Question 5.** A namespace quota limits `limits.cpu`. A Pod without any CPU limit is submitted and no LimitRange exists. What happens?

A) It runs with a limit equal to the node's capacity  
B) It is created and stays `Pending` until the quota is raised  
C) It runs but is not counted against the quota  
D) It is rejected at admission  

**Answer: D**  
Explanation: With a compute quota, every Pod must state the tracked value, otherwise the request is refused. No Pod object is stored, so it cannot be `Pending`.

---

**Question 6.** How do you grant a ServiceAccount read access to Pods in one namespace using the built-in ClusterRole `view`?

A) Create a RoleBinding in that namespace that references `view`  
B) Create a ClusterRoleBinding that references `view`  
C) Copy `view` into an annotation on the ServiceAccount  
D) Add `view` to the Pod's `securityContext`  

**Answer: A**  
Explanation: A RoleBinding limits a ClusterRole's rules to its own namespace. A ClusterRoleBinding would grant them everywhere, and the other two options grant nothing.

---

**Question 7.** Which setting removes all Linux capabilities from a container?

A) `privileged: false` under the Pod's `securityContext`  
B) `runAsNonRoot: true` under the container's `securityContext`  
C) `capabilities: {drop: ["ALL"]}` under the container's `securityContext`  
D) `capabilities: {drop: ["CAP_ALL"]}` under the Pod's `securityContext`  

**Answer: C**  
Explanation: Capabilities are dropped per container and written without the `CAP_` prefix. The other settings do not drop capabilities or use an invalid place or name.

---

**Question 8.** `kubectl apply` of a custom resource fails with `no matches for kind`. What is the likely cause?

A) The controller Deployment has been scaled to zero replicas  
B) The CRD is missing or the `apiVersion` is wrong  
C) The ServiceAccount used by the Pod lacks a RoleBinding  
D) The object name is longer than the CRD's plural name  

**Answer: B**  
Explanation: The API server does not know the type. A stopped controller would not block creation, Pod permissions are unrelated, and name length has no such rule.

---

**Question 9.** After a ConfigMap changes, which consumer eventually sees the new value without a restart?

A) A volume mount of the whole ConfigMap  
B) A variable set with `configMapKeyRef`  
C) Variables loaded with `envFrom`  
D) A file mounted with `subPath`  

**Answer: A**  
Explanation: The kubelet refreshes directory mounts after a delay. Environment variables are fixed at start and `subPath` files are not updated. The application still has to reread the file.

---

**Question 10.** A container is repeatedly terminated with reason `OOMKilled`. Which change addresses it?

A) Raise the CPU request of the container  
B) Raise the namespace's `pods` quota  
C) Raise `runAsUser` to a higher UID  
D) Raise the memory limit or reduce usage  

**Answer: D**  
Explanation: The reason means the memory limit was exceeded. CPU requests, Pod counts and user IDs have no effect on that limit.
