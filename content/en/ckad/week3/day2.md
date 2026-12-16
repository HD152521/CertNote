# Day 2 - Requests, Limits, Quotas and LimitRange

## 📌 Key Takeaways

- The scheduler places Pods by **requests**. The kubelet and kernel enforce **limits**.
- Exceeding a CPU limit throttles the container. Exceeding a memory limit gets it OOM-killed.
- QoS class (Guaranteed, Burstable, BestEffort) follows from how requests and limits are set.
- A LimitRange sets per-container defaults and bounds. A ResourceQuota caps the namespace total.
- Once a namespace has a CPU or memory quota, Pods without the matching values are rejected.

## Requests and limits

```yaml
resources:
  requests:
    cpu: 250m
    memory: 64Mi
  limits:
    cpu: 500m
    memory: 128Mi
```

| Unit | Meaning |
|---|---|
| `1` CPU | one core or vCPU |
| `250m` | 0.25 CPU |
| `128Mi` | 128 × 1024 × 1024 bytes |
| `128M` | 128 × 1000 × 1000 bytes |
| `128m` | 0.128 bytes, a classic typo for `Mi` |

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi --limits=cpu=200m,memory=256Mi
```

- `kubectl run` has no `--requests` or `--limits` flags. Generate the YAML and add `resources`.
- If only a limit is set (and no default request applies), the request is set to the limit.
- A Pod whose requests fit no node stays `Pending` with a `FailedScheduling` event.

## QoS classes

| Class | Condition | Eviction under node pressure |
|---|---|---|
| Guaranteed | every container has CPU and memory requests equal to limits | last |
| Burstable | at least one request or limit, but not Guaranteed | in between |
| BestEffort | no requests or limits anywhere | first |

```bash
kubectl get pod web -o jsonpath='{.status.qosClass}'
```

## Resizing a running Pod

In-place resize of CPU and memory is stable since v1.35.

```bash
kubectl patch pod web --subresource resize --patch \
  '{"spec":{"containers":[{"name":"web","resources":{"requests":{"cpu":"300m"},"limits":{"cpu":"600m"}}}]}}'
```

- A container's `resizePolicy` states per resource whether a resize needs a restart (`NotRequired` or `RestartContainer`).
- A resize cannot change the Pod's QoS class.
- For a Deployment, changing the Pod template still rolls out new Pods.

## LimitRange

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: dev
spec:
  limits:
  - type: Container
    default:            # default limit
      cpu: 500m
      memory: 256Mi
    defaultRequest:     # default request
      cpu: 100m
      memory: 128Mi
    max:
      cpu: "1"
    min:
      cpu: 50m
```

- Defaults are injected at admission. Existing Pods are not changed.
- A violation returns `403 Forbidden` naming the constraint.
- If a container requests more CPU than the default limit and states no limit, the Pod is rejected as invalid. Set both values.
- Keep one LimitRange per namespace: with several, which default applies is not deterministic.

## ResourceQuota

```bash
kubectl create quota team --hard=requests.cpu=2,requests.memory=4Gi,limits.cpu=4,limits.memory=8Gi,pods=10 -n dev
kubectl describe quota team -n dev
```

| Entry | Counts |
|---|---|
| `requests.cpu`, `limits.memory` | sums over non-terminal Pods |
| `pods`, `services`, `secrets`, `configmaps` | number of objects |
| `count/deployments.apps` | objects of a resource in an API group |

- The quota is checked at admission. A Deployment is still created, but its ReplicaSet cannot create Pods.

| Symptom | Command | Message to look for |
|---|---|---|
| Deployment shows `0/3` ready and no Pods | `kubectl describe rs`, `kubectl get events` | `exceeded quota` |
| Pod rejected with a quota present | the `kubectl apply` output | `must specify` requests or limits |
| Pod `Pending` | `kubectl describe pod` | `Insufficient cpu` or `memory` |

![Admission applies defaults and quotas, the scheduler looks at requests, and limits are enforced at run time.](/diagrams/en/ckad-w3-resource-stages.svg)

## How the scheduler counts

```bash
kubectl describe node NODE     # Allocatable and Allocated resources
```

- A Pod's request is the sum over its app containers, including native sidecars.
- Regular init containers run one at a time, so the Pod needs the larger of that sum and the largest init request (including any sidecars declared before that init container).
- Scheduling compares requests with allocatable capacity. Actual usage does not matter, so an idle node can still be full.
- `ephemeral-storage` takes requests and limits too. A container that exceeds its limit gets the Pod evicted.

## Quota scopes and storage

| Need | Entry |
|---|---|
| Limit only BestEffort Pods | scope `BestEffort` |
| Limit only Pods with `activeDeadlineSeconds` | scope `Terminating` |
| Cap requested storage | `requests.storage` |
| Cap the number of claims | `persistentvolumeclaims` |

```yaml
spec:
  hard:
    pods: "5"
  scopeSelector:
    matchExpressions:
    - scopeName: BestEffort
      operator: Exists
```

- A LimitRange can also bound PersistentVolumeClaim sizes with `type: PersistentVolumeClaim`.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/concepts/policy/resource-quotas/

### Task 1 — Quota and a compliant Deployment

In namespace `dev`, create quota `dev-quota` limiting `requests.cpu=1`, `requests.memory=1Gi` and `pods=5`. Then run Deployment `api` (image `nginx:1.27`, 2 replicas) that satisfies it.

Solution:

```bash
kubectl create ns dev
kubectl -n dev create quota dev-quota --hard=requests.cpu=1,requests.memory=1Gi,pods=5
kubectl -n dev create deployment api --image=nginx:1.27 --replicas=2
kubectl -n dev set resources deployment api --requests=cpu=100m,memory=128Mi
```

Verify:

```bash
kubectl -n dev get deploy api
kubectl -n dev describe quota dev-quota
```

### Task 2 — Namespace defaults

Containers in `dev` that state nothing must get request `100m` CPU and limit `200m` CPU.

Solution:

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: cpu-defaults
  namespace: dev
spec:
  limits:
  - type: Container
    defaultRequest:
      cpu: 100m
      memory: 64Mi
    default:
      cpu: 200m
```

Verify:

```bash
kubectl -n dev run probe --image=nginx:1.27
kubectl -n dev get pod probe -o jsonpath='{.spec.containers[0].resources}'
```

The memory default is there because the quota from Task 1 also requires a memory request; without it the `probe` Pod is rejected.

### Task 3 — Guaranteed Pod

Run Pod `gold` whose QoS class is Guaranteed with 200m CPU and 128Mi memory.

Solution:

```bash
kubectl run gold --image=nginx:1.27 --dry-run=client -o yaml > gold.yaml
```

```yaml
    resources:
      requests: {cpu: 200m, memory: 128Mi}
      limits: {cpu: 200m, memory: 128Mi}
```

Then run `kubectl apply -f gold.yaml`.

Verify:

```bash
kubectl get pod gold -o jsonpath='{.status.qosClass}'
```

## 📖 Glossary

- **request** : The amount of a resource reserved for scheduling.
- **limit** : The maximum amount a container may use.
- **throttling** : Slowing a process down when it reaches its CPU limit.
- **OOMKilled** : The termination reason when a container exceeds its memory limit.
- **QoS class** : A label derived from requests and limits that influences eviction order.
- **LimitRange** : A namespace policy for per-object defaults and bounds.
- **ResourceQuota** : A cap on total resources or object counts in a namespace.
- **admission** : The stage where the API server changes or rejects a request before storing it.

## 📝 Practice Questions

**Question 1.** A container uses more memory than its limit. What happens?

A) The kernel slows it down until usage falls under the limit  
B) The scheduler moves the Pod to a node with more free memory  
C) The container is OOM-killed and restarted per the restart policy  
D) The kubelet raises the limit up to the node's allocatable memory  

**Answer: C**  
Explanation: Memory cannot be throttled, so the process is killed. Slowing down describes CPU limits, running Pods are not rescheduled for this, and limits are never raised automatically.

---

**Question 2.** A Deployment in a namespace with a memory quota shows no Pods. Where do you find the reason first?

A) In the events of the ReplicaSet owned by the Deployment  
B) In the logs of a container belonging to that Deployment  
C) In the output of `kubectl top nodes` for the cluster  
D) In the `status` field of the namespace's LimitRange object  

**Answer: A**  
Explanation: The ReplicaSet tries to create Pods and records the admission failure. There is no container and therefore no log, node usage is unrelated to quota, and LimitRange does not report failures there.

---

**Question 3.** Which Pod gets the Guaranteed QoS class?

A) One whose containers set requests only, with equal CPU and memory values  
B) One with a memory limit on each container but nothing for CPU  
C) One where the first container sets equal requests and limits and the sidecar sets none  
D) One where all containers have CPU and memory requests equal to limits  

**Answer: D**  
Explanation: Guaranteed needs requests equal to limits for both resources in every container. Requests only, a single resource, or one unconfigured container all give Burstable.

---

**Question 4.** A LimitRange sets a default CPU limit of `500m`. A Pod requests `700m` and states no limit. What is the result?

A) The limit is raised to `700m` so the request fits  
B) The Pod is rejected because the request exceeds the limit  
C) The request is lowered to `500m` and the Pod is scheduled  
D) The LimitRange is skipped for this Pod because it states a request  

**Answer: B**  
Explanation: The default limit is injected without checking it against the stated request, so validation fails. Kubernetes does not adjust the values or skip the policy.

---

**Question 5.** How do you resize the CPU of a running bare Pod without recreating it?

A) Patch the Pod through its `resize` subresource  
B) Run `kubectl set resources` on the Pod and then restart the node  
C) Edit the LimitRange so new defaults are applied to the running Pod  
D) Delete the Pod and apply the manifest with the new values  

**Answer: A**  
Explanation: In-place resize goes through `--subresource resize`. A LimitRange only affects new admissions, restarting a node is unnecessary, and deleting the Pod is recreation.
