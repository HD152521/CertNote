# Day 1 - Requests and Limits, Admission, Affinity, and Taints

## 📌 Key Takeaways

- The scheduler places Pods using **requests**; the kubelet and kernel enforce **limits**. Excess CPU is throttled, excess memory ends in an OOM kill.
- **LimitRange** sets per-object defaults and bounds, **ResourceQuota** caps a whole namespace, and both act at admission time.
- **nodeSelector and node affinity** pull a Pod toward nodes; **taints** push Pods away, and a **toleration** only permits placement, it never forces it.
- For a `Pending` Pod, read the `FailedScheduling` event with `kubectl describe pod` first.

## Requests and Limits

| Field | Used by | When exceeded |
|---|---|---|
| `requests.cpu` | Scheduler; CPU share under contention | Not a ceiling |
| `requests.memory` | Scheduler; eviction ranking | Not a ceiling |
| `limits.cpu` | Kernel | Throttled, not killed |
| `limits.memory` | Kernel | OOM killed (`OOMKilled`, exit code 137) |

- CPU is written in cores (`500m` is half a core). Memory is written in bytes (`128Mi`, `1Gi`). Note that `128M` and `128Mi` are different amounts.
- If you set a limit without a request, and no admission default applies, the request is copied from the limit.
- A node fits only if its allocatable capacity minus the requests already placed covers the new Pod. Actual usage is not what the scheduler counts.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
  - name: nginx
    image: nginx
    resources:
      requests:
        cpu: 100m
        memory: 128Mi
      limits:
        cpu: 200m
        memory: 256Mi
```

For an existing controller, the fastest route is imperative:

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi --limits=cpu=200m,memory=256Mi
```

For a running Pod, resizing CPU and memory in place is stable since v1.35. The change goes through the `resize` subresource:

```bash
kubectl patch pod web --subresource resize --patch \
  '{"spec":{"containers":[{"name":"nginx","resources":{"requests":{"cpu":"150m"}}}]}}'
```

### QoS Classes

| Class | Condition |
|---|---|
| `Guaranteed` | Every container has CPU and memory requests equal to its limits |
| `Burstable` | Not Guaranteed, but at least one request or limit is set |
| `BestEffort` | No requests or limits at all |

Under node memory pressure, the kubelet looks first at Pods using more than their requests, then at Pod priority. `BestEffort` Pods have no requests, so they are usually the first to go.

## Admission: LimitRange and ResourceQuota

A request to the API server passes **authentication**, **authorization**, **mutating admission**, schema validation, and **validating admission** before it is stored. Resource policy lives in the admission stages.

![Authentication, authorization, mutating admission, schema validation and validating admission run in order before storage.](/diagrams/en/cka-w3-admission-order.svg)

| Object | Scope | What it does |
|---|---|---|
| `LimitRange` | Each container, Pod, or PVC | Injects default requests and limits, rejects values outside min and max |
| `ResourceQuota` | Namespace total | Rejects new objects that would exceed the total |

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: dev
spec:
  limits:
  - type: Container
    defaultRequest:
      cpu: 100m
      memory: 128Mi
    default:
      cpu: 500m
      memory: 256Mi
```

```bash
kubectl create quota dev-quota -n dev --hard=requests.cpu=1,requests.memory=1Gi,pods=5
```

- Once a quota covers CPU or memory, a Pod that omits that value is rejected unless a LimitRange fills it in.
- With a Deployment, the rejection does not show on the Deployment as a failed Pod. Look at the ReplicaSet events for `FailedCreate`.
- A LimitRange change does not alter Pods that already exist.
- On a kubeadm cluster, admission plugins are configured by the `--enable-admission-plugins` flag in the `kube-apiserver` static Pod manifest.

## Placing Pods on Nodes

### nodeSelector and Node Affinity

```bash
kubectl label node worker1 disktype=ssd
```

```yaml
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - key: disktype
            operator: In
            values: ["ssd"]
      preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 50
        preference:
          matchExpressions:
          - key: topology.kubernetes.io/zone
            operator: In
            values: ["zone-a"]
```

- Operators: `In`, `NotIn`, `Exists`, `DoesNotExist`, `Gt`, `Lt`.
- Multiple `nodeSelectorTerms` are ORed. Multiple expressions inside one term are ANDed.
- `IgnoredDuringExecution` means a later label change does not evict the Pod.
- `spec.nodeName` skips the scheduler entirely. It is brittle, so use it only when a task asks for it.

### Pod Affinity, Anti-Affinity, and Spread

- `podAffinity` and `podAntiAffinity` compare against labels of **other Pods** inside a `topologyKey` domain such as `kubernetes.io/hostname`.
- Required anti-affinity on the hostname key gives at most one matching Pod per node. With more replicas than nodes, the extras stay `Pending`.
- `topologySpreadConstraints` balances Pods using `maxSkew`, `topologyKey`, `whenUnsatisfiable` (`DoNotSchedule` or `ScheduleAnyway`), and `labelSelector`.

### Taints and Tolerations

```bash
kubectl taint nodes worker1 dedicated=gpu:NoSchedule
kubectl taint nodes worker1 dedicated=gpu:NoSchedule-   # remove
```

| Effect | Behavior |
|---|---|
| `NoSchedule` | New Pods without a toleration are not placed; running Pods stay |
| `PreferNoSchedule` | The scheduler tries to avoid the node |
| `NoExecute` | Running Pods without a toleration are evicted too |

```yaml
tolerations:
- key: dedicated
  operator: Equal
  value: gpu
  effect: NoSchedule
```

- To **reserve** a node, combine a taint (keeps others out) with node affinity or `nodeSelector` (keeps your Pods on it).
- kubeadm control plane nodes carry `node-role.kubernetes.io/control-plane:NoSchedule`.

### Priority

A `PriorityClass` gives Pods a numeric priority. When no node has room, the scheduler may preempt lower-priority Pods.

```bash
kubectl create priorityclass high --value=100000 --description="critical apps"
```

Reference it with `spec.priorityClassName`.

## Hands-on Tasks

Exam docs to search: "Assign Pods to Nodes", "Taints and Tolerations", "Limit Ranges", "Resource Quotas" on kubernetes.io/docs.

### Task 1: A Pod on a labeled node

Label node `worker1` with `tier=db` and run Pod `db` (image `redis`) only on such nodes, requesting `200m` CPU and `256Mi` memory.

```bash
kubectl label node worker1 tier=db
kubectl run db --image=redis --dry-run=client -o yaml > db.yaml
# add under spec: nodeSelector: {tier: db}
# add under the container: resources: {requests: {cpu: 200m, memory: 256Mi}}
kubectl apply -f db.yaml
kubectl get pod db -o wide
```

### Task 2: Reserve a node

Taint `worker2` with `team=ml:NoSchedule`, then deploy `trainer` (image `nginx`) that can run there and only there.

```bash
kubectl taint nodes worker2 team=ml:NoSchedule
kubectl label node worker2 team=ml
kubectl create deployment trainer --image=nginx --dry-run=client -o yaml > t.yaml
```

```yaml
# add under spec.template.spec
nodeSelector:
  team: ml
tolerations:
- key: team
  operator: Equal
  value: ml
  effect: NoSchedule
```

```bash
kubectl apply -f t.yaml
kubectl get pods -l app=trainer -o wide
```

### Task 3: Find why a Deployment has no Pods

```bash
kubectl get rs -n dev
kubectl describe rs -n dev
kubectl describe quota -n dev
kubectl get events -n dev --sort-by=.metadata.creationTimestamp
```

Verify after the fix with `kubectl rollout status deployment/web -n dev`.

## 📖 Glossary

- **Request** : The amount of a resource the scheduler reserves for a container.
- **Limit** : The ceiling enforced while the container runs.
- **Throttling** : Slowing a container that hits its CPU limit.
- **Admission controller** : A check or modification step inside the API server before an object is stored.
- **LimitRange** : A namespace policy for default, minimum, and maximum sizes of individual objects.
- **ResourceQuota** : A cap on the total consumption of a namespace.
- **Taint** : A mark on a node that repels Pods.
- **Toleration** : A Pod setting that allows it to ignore a matching taint.
- **Topology key** : The node label that defines what counts as "the same place."

## 📝 Practice Questions

**Question 1.** A container keeps restarting and `kubectl describe pod` shows the last state reason as `OOMKilled`. Which change addresses the direct cause?

A) Raise the CPU limit  
B) Raise the memory limit, or reduce the application's memory use  
C) Add a toleration for the node memory-pressure taint to the Pod template  
D) Lower the memory request  

**Answer: B**  
Explanation: `OOMKilled` means the container was killed for exceeding its memory limit. CPU limits only throttle, and lowering the request does not move the ceiling.

---

**Question 2.** A namespace has a ResourceQuota on `requests.cpu`. A new Deployment shows 0 ready replicas and there are no Pods at all. Where should you look first?

A) The kubelet log on each worker  
B) The scheduler log  
C) The Service endpoints  
D) The events of the Deployment's ReplicaSet  

**Answer: D**  
Explanation: Quota is enforced at admission, so the Pod is never created. The ReplicaSet records `FailedCreate` with the quota message. The scheduler and kubelet never see the Pod.

---

**Question 3.** Node `worker1` has the taint `env=prod:NoSchedule`. A Pod has a matching toleration and no other placement rules. What happens?

A) The Pod may be scheduled on `worker1` or on any other suitable node  
B) The Pod is always scheduled on `worker1`  
C) The Pod is evicted from `worker1` after it starts  
D) The Pod stays `Pending` until an administrator removes the taint from `worker1`  

**Answer: A**  
Explanation: A toleration removes a barrier but does not attract. To pin the Pod to the node, add `nodeSelector` or node affinity as well.

---

**Question 4.** Which taint command evicts already running Pods that lack a toleration?

A) `kubectl taint nodes n1 k=v:NoSchedule`  
B) `kubectl taint nodes n1 k=v:PreferNoSchedule`  
C) `kubectl taint nodes n1 k=v:NoExecute`  
D) `kubectl taint nodes n1 k=v:NoExecute-`  

**Answer: C**  
Explanation: Only `NoExecute` affects running Pods. The command ending in `-` removes the taint.

---

**Question 5.** Which manifest detail makes node affinity a hard requirement?

A) `preferredDuringSchedulingIgnoredDuringExecution` with `weight: 100` on the same expression  
B) `requiredDuringSchedulingIgnoredDuringExecution` with `nodeSelectorTerms`  
C) `whenUnsatisfiable: ScheduleAnyway`  
D) A `PriorityClass` with a high value  

**Answer: B**  
Explanation: The `required` form filters out nodes that do not match. Preferred rules and `ScheduleAnyway` are soft, and priority does not select nodes by label.
