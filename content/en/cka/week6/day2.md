# Day 2 - Mixed Tasks, Set 1

## 📌 Key Takeaways

- This set mixes workloads, scheduling, storage and RBAC, which is how the exam jumps between domains.
- Give yourself 40 minutes for the six tasks, then check the solutions.
- Read each task for namespace, names, labels and output paths before typing.
- Generate the base manifest with a dry run and add only the missing fields.
- Every task ends with a verification command; treat a task as unfinished until it passes.

## How to Work Through the Set

| Task | Domain | Target time |
|---|---|---|
| 1 RBAC for a ServiceAccount | Cluster Architecture | 5 min |
| 2 Rolling update and rollback | Workloads | 5 min |
| 3 Static provisioning with PV and PVC | Storage | 8 min |
| 4 Scheduling with taints and labels | Scheduling | 7 min |
| 5 ConfigMap and Secret in a Pod | Workloads | 7 min |
| 6 etcd snapshot | Cluster Architecture | 8 min |

Use a practice cluster made with kubeadm, kind or a similar tool. Task 6 needs a kubeadm-style control plane.

## Decision Reminders

### RBAC scope

| Need | Objects |
|---|---|
| Rights inside one namespace | Role and RoleBinding |
| Rights on cluster-scoped objects or all namespaces | ClusterRole and ClusterRoleBinding |
| Reuse a ClusterRole in one namespace | RoleBinding referring to a ClusterRole |

### PV and PVC binding

A claim binds only when the storage class, access mode and size are compatible. A PV can be larger than the request, never smaller.

![A claim binds only when storage class, access mode and size all fit.](/diagrams/en/cka-w6-pvc-binding.svg)

## Traps in This Set

| Task | Trap | Guard |
|---|---|---|
| 1 | Role created in the wrong namespace | pass `-n ci` on every command |
| 2 | Container name differs from the Deployment name | check `kubectl get deploy web -o wide` |
| 3 | Claim binds to the default class instead | set `storageClassName` on both objects |
| 4 | Toleration without a selector | add the label and `nodeSelector` |
| 5 | Editing a running Pod's volumes | recreate the Pod |
| 6 | Wrong certificate files | read the paths from the etcd manifest |

- The certificate paths for `etcdctl` can always be read from `/etc/kubernetes/manifests/etcd.yaml`, so you do not need to memorize them.
- A Secret value shown with `-o yaml` is only base64 encoded, not encrypted.

## If You Finish Early

- Repeat task 1 with a ClusterRole bound by a RoleBinding and confirm that access stays inside one namespace.
- In task 3, delete the claim and watch the `Retain` PV change to `Released`.
- Repeat task 4 using node affinity instead of `nodeSelector`.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/reference/access-authn-authz/rbac/`, `kubernetes.io/docs/concepts/storage/persistent-volumes/` and `kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/`.

### Task 1. ServiceAccount permissions

In namespace `ci`, create ServiceAccount `deployer` that may get, list, create and update Deployments.

Solution:

```bash
k create ns ci
k create sa deployer -n ci
k create role deploy-mgr --verb=get,list,create,update --resource=deployments.apps -n ci
k create rolebinding deploy-mgr --role=deploy-mgr --serviceaccount=ci:deployer -n ci
```

Verify:

```bash
k auth can-i create deployments --as=system:serviceaccount:ci:deployer -n ci
k auth can-i delete deployments --as=system:serviceaccount:ci:deployer -n ci
```

### Task 2. Update and roll back

Deployment `web` (3 replicas, `nginx:1.26`) must move to `nginx:1.27` with `maxUnavailable: 0`, then be rolled back.

Solution:

```bash
k create deploy web --image=nginx:1.26 --replicas=3
k patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxUnavailable":0,"maxSurge":1}}}}'
k set image deploy/web nginx=nginx:1.27
k rollout status deploy/web
k rollout history deploy/web
k rollout undo deploy/web
```

Verify:

```bash
k get deploy web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

### Task 3. PV, PVC and Pod

Create a 1Gi `hostPath` PV `data-pv` with storage class `manual`, a 500Mi claim `data-pvc`, and a Pod mounting it at `/data`.

Solution:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: data-pv
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /mnt/data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-pvc
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: data-pod
spec:
  containers:
  - name: app
    image: nginx
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data-pvc
```

Verify:

```bash
k get pv,pvc
k get pod data-pod
```

### Task 4. Dedicated node

Taint `worker1` with `tier=gpu:NoSchedule`, label it `tier=gpu`, and run Pod `gpu-job` only there.

Solution:

```bash
k taint node worker1 tier=gpu:NoSchedule
k label node worker1 tier=gpu
k run gpu-job --image=nginx --dry-run=client -o yaml > gpu.yaml
```

Add under `spec`:

```yaml
  nodeSelector:
    tier: gpu
  tolerations:
  - key: tier
    operator: Equal
    value: gpu
    effect: NoSchedule
```

Verify:

```bash
k apply -f gpu.yaml
k get pod gpu-job -o wide
k taint node worker1 tier=gpu:NoSchedule-
```

The final command removes the taint after you have verified.

### Task 5. Configuration in a Pod

Create ConfigMap `app-cfg` with `LOG_LEVEL=debug` and Secret `app-sec` with `token=abc123`. Load the ConfigMap as environment variables and mount the Secret at `/etc/secret`.

Solution:

```bash
k create cm app-cfg --from-literal=LOG_LEVEL=debug
k create secret generic app-sec --from-literal=token=abc123
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: cfg-pod
spec:
  containers:
  - name: app
    image: busybox:1.28
    command: ["sleep", "3600"]
    envFrom:
    - configMapRef:
        name: app-cfg
    volumeMounts:
    - name: sec
      mountPath: /etc/secret
      readOnly: true
  volumes:
  - name: sec
    secret:
      secretName: app-sec
```

Verify:

```bash
k exec cfg-pod -- sh -c 'echo $LOG_LEVEL; cat /etc/secret/token'
```

### Task 6. etcd snapshot

Save a snapshot to `/opt/snap.db`, then check its status.

Solution:

```bash
ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/snap.db
```

Verify:

```bash
etcdutl snapshot status /opt/snap.db --write-out=table
```

## Scoring Yourself

- Mark each task pass only if the verification matches the wording exactly.
- For failures, note whether the cause was knowledge, typing or misreading.
- Redo failed tasks the next day without looking at the solution.

## 📖 Glossary

- **Role** : a namespaced set of permissions.
- **RoleBinding** : the object that grants a role to a subject.
- **PersistentVolume** : a piece of storage available to the cluster.
- **PersistentVolumeClaim** : a request for storage made by a user.
- **Toleration** : a Pod setting that allows scheduling onto a tainted node.
- **Snapshot** : a point-in-time copy of the etcd data.

## 📝 Practice Questions

**Question 1.** Which command checks whether the ServiceAccount `deployer` in `ci` may create Deployments there?

A) `kubectl auth can-i create deployments --as=system:serviceaccount:ci:deployer -n ci`  
B) `kubectl auth can-i create deployments --as=deployer --as-group=system:serviceaccounts -n ci`  
C) `kubectl get rolebinding deployer -n ci -o yaml`  
D) `kubectl describe sa deployer -n ci --permissions`  

**Answer: A**  
Explanation: A ServiceAccount is impersonated as `system:serviceaccount:namespace:name`. A plain user name is a different subject, a binding listing does not evaluate access, and the last flag does not exist.

---

**Question 2.** A PVC stays `Pending`. The PV has 1Gi, `ReadWriteOnce` and class `manual`; the claim asks for 500Mi and `ReadWriteOnce` with class `standard`. Why?

A) The claim asks for less storage than the PV offers  
B) A PV using `hostPath` can never be claimed by a PVC  
C) The reclaim policy `Retain` prevents the first binding  
D) The storage class names of the two objects do not match  

**Answer: D**  
Explanation: Binding requires a matching class. A larger PV is acceptable, `hostPath` volumes can be claimed, and the reclaim policy matters only after release.

---

**Question 3.** What does `maxUnavailable: 0` with `maxSurge: 1` achieve during a rolling update?

A) All old Pods are deleted before any new Pod is created  
B) A new Pod must be available before an old one is removed  
C) The update pauses until you run `kubectl rollout resume`  
D) Only one replica ever runs while the update is in progress  

**Answer: B**  
Explanation: With no unavailability allowed, the Deployment adds a surge Pod first and removes an old one only after the new one is available. Deleting everything first is the `Recreate` strategy.

---

**Question 4.** A Pod tolerates `tier=gpu:NoSchedule` but must also run only on that node. What else is needed?

A) Nothing, because a toleration attracts the Pod to the node  
B) A second toleration with the `NoExecute` effect  
C) A `nodeSelector` or node affinity matching a label on the node  
D) A PriorityClass with a higher value than other Pods  

**Answer: C**  
Explanation: A toleration only permits scheduling onto a tainted node; it does not attract. Selection by label is needed to force placement.

---

**Question 5.** Which tool and subcommand restore an etcd snapshot file into a new data directory?

A) `etcdutl snapshot restore` with `--data-dir`  
B) `kubectl restore` with the snapshot file path  
C) `kubeadm upgrade apply` with the snapshot file  
D) `crictl restore` on the etcd container  

**Answer: A**  
Explanation: Offline operations on snapshot files are done with `etcdutl`. The other commands are not restore tools for etcd.
