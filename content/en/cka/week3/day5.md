# Day 5 - Week 3 Review: Scheduling and Storage

## 📌 Key Takeaways

- Placement is decided in layers: admission accepts the object, the scheduler filters nodes by requests, selectors, affinity, and taints, then the kubelet enforces limits.
- The HPA works from requests and the Metrics API; a missing piece shows up as `<unknown>`.
- Storage follows a chain: StorageClass, PV, PVC, Pod. Trace a problem along that chain.
- In the exam, check the context and namespace first, change the smallest thing, then verify.

![Admission accepts the object, the scheduler filters nodes, then the kubelet enforces limits.](/diagrams/en/cka-w3-placement-layers.svg)

## Scheduling on One Page

| Goal | Tool | Hard or soft |
|---|---|---|
| Run only on nodes with a label | `nodeSelector` | Hard |
| Label rules with operators | Node affinity | `required` hard, `preferred` soft |
| Keep Pods off a node | Taint | `NoSchedule`, `NoExecute` hard |
| Place near or away from other Pods | Pod affinity and anti-affinity | Both forms |
| Even spread across zones or nodes | `topologySpreadConstraints` | `whenUnsatisfiable` decides |
| Who wins when room runs out | `PriorityClass` | Preemption |
| Pick the node by name | `nodeName` | Skips the scheduler |

### Reading a FailedScheduling Event

| Message fragment | Meaning | Fix |
|---|---|---|
| `Insufficient cpu` or `Insufficient memory` | Requests do not fit | Lower requests or free capacity |
| `untolerated taint` | A taint is blocking | Add a toleration or remove the taint |
| `didn't match Pod's node affinity/selector` | Labels do not match | Fix the label or the rule |
| `unbound immediate PersistentVolumeClaims` | A claim is not bound | Fix the PVC |

## Resources and Autoscaling Recap

- CPU over limit is throttled; memory over limit is killed.
- `Guaranteed` needs requests equal to limits for CPU and memory in every container.
- `LimitRange` supplies defaults; `ResourceQuota` caps totals; rejections appear on the ReplicaSet.
- HPA formula: ceil(current replicas × current value / target value).
- Default scale-down stabilization is 300 seconds; default tolerance is 0.1.

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi
kubectl autoscale deployment web --min=2 --max=10 --cpu=70%
kubectl top pod --sort-by=memory
```

## Storage Recap

| Question | Answer |
|---|---|
| Survives a container restart? | `emptyDir` and above |
| Survives Pod deletion? | PV through a PVC; `hostPath` only on the same node |
| One node read-write | `ReadWriteOnce` |
| One Pod read-write | `ReadWriteOncePod` |
| Keep data after claim deletion | `persistentVolumeReclaimPolicy: Retain` |
| Delay provisioning until scheduling | `WaitForFirstConsumer` |
| Grow a claim | `allowVolumeExpansion: true`, then edit the request |

## Verification Checklist

| You changed | Prove it with |
|---|---|
| Requests or limits | `kubectl get pod -o jsonpath='{.items[*].spec.containers[*].resources}'` |
| Node placement | `kubectl get pods -o wide` |
| Taint or label | `kubectl describe node worker1` |
| HPA | `kubectl get hpa` shows a number, not `<unknown>` |
| PV or PVC | `kubectl get pv,pvc` shows `Bound` |
| Mounted data | `kubectl exec` and list the path |

## Hands-on Tasks

Exam docs to search: "Taints and Tolerations", "Persistent Volumes", "Horizontal Pod Autoscaling" on kubernetes.io/docs.

### Task 1: Drain the confusion about a Pending Pod

Pod `api` is `Pending`. Find the cause and fix it without deleting any node taint.

```bash
kubectl describe pod api | sed -n '/Events/,$p'
kubectl get nodes --show-labels
kubectl describe node worker1 | grep -E 'Taints|cpu|memory'
kubectl get pod api -o yaml > api.yaml
# add a toleration or correct the selector, then:
kubectl replace --force -f api.yaml
kubectl get pod api -o wide
```

### Task 2: A logging sidecar with shared storage

Create Pod `logger` with an `nginx` container and a `busybox:1.36` container that tails the access log through a shared `emptyDir` mounted at `/var/log/nginx`.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: logger
spec:
  containers:
  - name: nginx
    image: nginx
    volumeMounts:
    - name: logs
      mountPath: /var/log/nginx
  - name: tail
    image: busybox:1.36
    command: ["sh", "-c", "touch /var/log/nginx/access.log; tail -f /var/log/nginx/access.log"]
    volumeMounts:
    - name: logs
      mountPath: /var/log/nginx
  volumes:
  - name: logs
    emptyDir: {}
```

```bash
kubectl apply -f logger.yaml
kubectl logs logger -c tail
```

### Task 3: Claim, mount, expand

With class `fast` (expansion allowed), create PVC `store` of `1Gi`, mount it in Pod `store-pod`, then grow it to `2Gi`.

```bash
# apply a PVC manifest with storageClassName: fast, then the Pod
kubectl patch pvc store -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
kubectl get pvc store -o jsonpath='{.status.capacity.storage}{"\n"}'
```

### Task 4: Keep critical Pods first

Create PriorityClass `critical` with value `100000` and assign it to Deployment `web`.

```bash
kubectl create priorityclass critical --value=100000
kubectl patch deployment web -p '{"spec":{"template":{"spec":{"priorityClassName":"critical"}}}}'
kubectl get pods -o custom-columns=NAME:.metadata.name,PRIORITY:.spec.priority
```

## Exam Habits for These Domains

- Scaffold with `--dry-run=client -o yaml`, then add only the missing block.
- `kubectl explain pod.spec.affinity --recursive` recalls field names without the browser.
- After editing scheduling rules, look at `-o wide` to confirm the node.
- After storage work, confirm the PVC is `Bound` and the path exists inside the container.

## 📖 Glossary

- **Filtering** : The scheduler step that removes nodes that cannot run the Pod.
- **Preemption** : Removing lower-priority Pods to make room for a higher one.
- **QoS class** : The category derived from a Pod's requests and limits.
- **Replica** : One copy of a Pod managed by a controller.
- **Bound** : The state of a claim and volume that have been paired.
- **Released** : A volume whose claim is gone but that has not been reclaimed.
- **Default StorageClass** : The class used by claims that name none.

## 📝 Practice Questions

**Question 1.** A Pod requests 8 CPUs and no node has that much allocatable. What is the Pod's state?

A) `Running`, but with its CPU usage throttled down to what the node has free  
B) `OOMKilled`  
C) `Pending` with a `FailedScheduling` event  
D) `CrashLoopBackOff`  

**Answer: C**  
Explanation: Scheduling is based on requests. If no node fits, the Pod stays `Pending`. The other states require a container that has started.

---

**Question 2.** A single-container Pod has equal CPU and memory requests and limits. What is its QoS class?

A) `Guaranteed`  
B) `Burstable`  
C) `BestEffort`  
D) `Critical`  

**Answer: A**  
Explanation: Equal requests and limits for CPU and memory in every container give `Guaranteed`. There is no `Critical` QoS class.

---

**Question 3.** You want database Pods, and only them, on `node-db`. Which combination achieves both directions?

A) A toleration on the database Pods only  
B) A `nodeSelector` on the database Pods only  
C) A higher priority class on the database Pods together with a label on the node  
D) A taint on the node, plus a toleration and node selector on the database Pods  

**Answer: D**  
Explanation: The taint keeps other Pods off, the toleration lets the database Pods in, and the selector keeps them from running elsewhere. Any single item leaves one direction open.

---

**Question 4.** After a LimitRange with `defaultRequest` is created, which Pods receive the defaults?

A) All Pods in the cluster, immediately  
B) Pods created in that namespace afterwards that omit the values  
C) Existing Pods in the namespace, the next time their node is rebooted or drained  
D) Only Pods owned by a StatefulSet  

**Answer: B**  
Explanation: LimitRange acts at admission time, so it affects new objects in its namespace only.

---

**Question 5.** `kubectl top node` returns an error that the Metrics API is not available. What is the appropriate step?

A) Restart etcd  
B) Add an `--enable-metrics` option to the kubelet service file on every node and reload  
C) Check whether metrics-server is installed and its APIService is available  
D) Create an HPA to start collecting metrics  

**Answer: C**  
Explanation: The Metrics API is served by an add-on such as metrics-server. An HPA consumes metrics and does not produce them.

---

**Question 6.** An HPA has `minReplicas: 2` and 2 replicas at 20% CPU with a 60% target. What happens?

A) It scales to 1  
B) It deletes the HPA as unnecessary  
C) It scales to 0  
D) It stays at 2  

**Answer: D**  
Explanation: The formula gives ceil(2 × 20 / 60) = 1, but `minReplicas` is the floor.

---

**Question 7.** Which access mode ensures that only one Pod in the whole cluster can use the volume for writing?

A) `ReadWriteOncePod`  
B) `ReadWriteOnce`  
C) `ReadOnlyMany`  
D) `ReadWriteMany`  

**Answer: A**  
Explanation: `ReadWriteOnce` limits to one node, not one Pod. `ReadWriteOncePod` is the Pod-level restriction and requires CSI.

---

**Question 8.** A PVC named `data` exists in namespace `dev`. A Pod in namespace `test` references `claimName: data`. What happens?

A) The Pod mounts the volume from `dev`, because claim names are shared cluster-wide  
B) The Pod cannot start because the claim is not found in its namespace  
C) A copy of the PVC is created in `test`  
D) The Pod runs with an `emptyDir` instead  

**Answer: B**  
Explanation: PVCs are namespaced and a Pod can only use a claim in its own namespace.

---

**Question 9.** A claim names a StorageClass that does not exist and no matching PV is present. What do you see?

A) The claim is rejected at creation  
B) The default class is substituted silently  
C) The claim stays `Pending`  
D) A PV is created with `hostPath`  

**Answer: C**  
Explanation: The object is accepted but cannot be satisfied. `kubectl describe pvc` shows the reason. Naming a class prevents the default from being applied.

---

**Question 10.** A Pod is `Pending` and you do not know why. Which command should come first?

A) `kubectl logs <pod>`  
B) `kubectl exec -it <pod> -- sh`  
C) `kubectl rollout restart`  
D) `kubectl describe pod <pod>`  

**Answer: D**  
Explanation: A `Pending` Pod has no running container, so there are no logs and nothing to exec into. The events in `describe` explain the reason.
