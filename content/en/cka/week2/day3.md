# Day 3 - Deployments, Rolling Updates, Rollbacks, and Self-Healing

## 📌 Key Takeaways

- A **Deployment** manages **ReplicaSets**, which manage Pods; a change to `.spec.template` creates a new revision.
- The default strategy is **RollingUpdate** with `maxSurge` and `maxUnavailable` both 25%; `Recreate` stops all old Pods first.
- `kubectl rollout status | history | undo` drives and reverses a release.
- **Self-healing** comes from controllers (replace Pods), the kubelet (restart containers) and probes (decide what is healthy).
- Bare Pods are not recreated after a node failure; use a controller.

## Deployments and Rollouts

![A Deployment managing one ReplicaSet per revision](/diagrams/en/cka-w2-rollout-replicasets.svg)

### Creating and changing

```bash
kubectl create deployment web --image=nginx:1.28 --replicas=4
kubectl set image deployment/web nginx=nginx:1.29
kubectl scale deployment/web --replicas=6
kubectl rollout status deployment/web
```

Scaling changes only `.spec.replicas`, so it does **not** create a revision.

### Strategy

```yaml
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  minReadySeconds: 10
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
```

| Field | Meaning |
|---|---|
| `maxSurge` | Extra Pods allowed above the desired count (percentages round up) |
| `maxUnavailable` | Pods that may be unavailable (percentages round down) |
| `minReadySeconds` | How long a new Pod must be ready to count as available |
| `revisionHistoryLimit` | Old ReplicaSets kept for rollback (default 10) |
| `progressDeadlineSeconds` | Reports `ProgressDeadlineExceeded` after this long (default 600); it does not roll back |

`maxSurge` and `maxUnavailable` cannot both be 0.

### History and rollback

```bash
kubectl annotate deployment/web kubernetes.io/change-cause="nginx 1.29"
kubectl rollout history deployment/web
kubectl rollout history deployment/web --revision=2
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=1
```

The `--record` flag is deprecated; set the annotation yourself.

### Pause, resume, restart

```bash
kubectl rollout pause deployment/web
kubectl set image deployment/web nginx=nginx:1.29
kubectl set resources deployment/web -c nginx --limits=cpu=200m,memory=128Mi
kubectl rollout resume deployment/web      # one rollout for both changes
kubectl rollout restart deployment/web     # replace Pods without a spec change
```

### A stuck rollout

1. `kubectl rollout status deployment/web`
2. `kubectl get rs` to see the old and new ReplicaSets
3. `kubectl describe pod <new-pod>` for `ImagePullBackOff`, failed probes or insufficient resources
4. Fix the template or `rollout undo`

## Self-Healing Primitives

### Which controller

| Controller | Use for |
|---|---|
| Deployment | Stateless replicas with rolling updates |
| StatefulSet | Stable names and per-Pod storage |
| DaemonSet | One Pod on each (selected) node |
| Job / CronJob | Work that runs to completion |
| Static Pod | Node-level components run by the kubelet |

A ReplicaSet also **adopts** unowned Pods that match its selector, so keep selectors and labels precise.

### Restart policy and probes

- `restartPolicy`: `Always` (default), `OnFailure`, `Never`. Deployments require `Always`.

| Probe | On failure |
|---|---|
| `startupProbe` | Kills the container; other probes wait until it succeeds |
| `livenessProbe` | Kills the container, restart policy applies |
| `readinessProbe` | Removes the Pod from Service endpoints, no restart |

```yaml
containers:
- name: nginx
  image: nginx:1.29
  readinessProbe:
    httpGet:
      path: /
      port: 80
    initialDelaySeconds: 3
    periodSeconds: 5
  livenessProbe:
    tcpSocket:
      port: 80
    failureThreshold: 3
```

A **PodDisruptionBudget** protects availability during voluntary disruptions such as drains:

```bash
kubectl create poddisruptionbudget web-pdb --selector=app=web --min-available=2
```

## Reading a Rollout

### The numbers

| Replicas | maxSurge / maxUnavailable | Most Pods | Fewest available |
|---|---|---|---|
| 4 | 25% / 25% | 5 | 3 |
| 10 | 25% / 25% | 13 | 8 |
| 4 | 1 / 0 | 5 | 4 |
| 4 | 0 / 1 | 4 | 3 |

### ReplicaSets and conditions

```bash
kubectl get rs -l app=web -o wide
kubectl describe deployment web
kubectl get deployment web -o jsonpath='{range .status.conditions[*]}{.type}{"="}{.status}{" "}{.reason}{"\n"}{end}'
```

- Each revision has its own ReplicaSet, distinguished by the `pod-template-hash` label.
- Old ReplicaSets stay at 0 replicas so that `undo` can use them.
- `revisionHistoryLimit: 0` removes that history, so there is nothing to roll back to.

### Other workload commands

```bash
kubectl create job once --image=busybox -- echo done
kubectl create cronjob tick --image=busybox --schedule='*/5 * * * *' -- date
kubectl create job manual --from=cronjob/tick
```

A Job's Pod template uses `restartPolicy: Never` or `OnFailure`.

### Restarts versus replacement

| Event | Who acts | Result |
|---|---|---|
| Container process exits | kubelet | Same Pod, restart count rises, with growing back-off |
| Pod deleted | ReplicaSet | New Pod with a new name |
| Node lost | Controllers after eviction | New Pods on healthy nodes |

## Configuring the Update for the Requirement

| Requirement | Setting |
|---|---|
| Never run two versions at once | `strategy.type: Recreate` |
| No capacity loss | `maxUnavailable: 0` with `maxSurge` of at least 1 |
| No extra resources available | `maxSurge: 0` with `maxUnavailable` of at least 1 |
| Catch crashes that happen shortly after start | `minReadySeconds` |
| Check one new Pod before continuing | `rollout pause` right after changing the image |

With `Recreate`, remove the `rollingUpdate` block, or the API server rejects the object.

```bash
kubectl explain deployment.spec.strategy
```

Without a readiness probe, a Pod counts as ready as soon as its containers run, so a broken application can pass a rolling update unnoticed.

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Rolling update and rollback | deployments |
| Probe configuration | liveness readiness startup probes |
| DaemonSet manifest | daemonset |
| Scheduled jobs | cronjob |
| Protect against drains | pod disruption budget |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: "Deployments" and "Configure Liveness, Readiness and Startup Probes".

### Task 1: Zero-downtime update

Update `web` to `nginx:1.29` so that the number of available Pods never drops below the desired count.

```bash
kubectl patch deployment web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deployment/web nginx=nginx:1.29
```

Verify:

```bash
kubectl rollout status deployment/web
kubectl get deploy web -o wide
```

### Task 2: Roll back a bad image

```bash
kubectl set image deployment/web nginx=nginx:does-not-exist
kubectl rollout status deployment/web --timeout=30s
kubectl rollout undo deployment/web
```

Verify:

```bash
kubectl rollout history deployment/web
kubectl get pods -l app=web
```

### Task 3: Run one agent per node

Create a DaemonSet `agent` with image `busybox` that sleeps. Generate a Deployment manifest, change `kind` to `DaemonSet`, and remove `replicas`, `strategy` and `status`.

```bash
kubectl create deployment agent --image=busybox --dry-run=client -o yaml -- sleep 3600 > ds.yaml
# edit as described, then
kubectl apply -f ds.yaml
```

Verify (desired equals the number of eligible nodes):

```bash
kubectl get ds agent
```

## 📖 Glossary

- **ReplicaSet** : Keeps a set number of matching Pods running.
- **Revision** : A recorded version of a Deployment's Pod template.
- **Surge** : Temporary Pods created above the desired count.
- **Readiness** : Whether a Pod should receive traffic.
- **Liveness** : Whether a container should be restarted.
- **DaemonSet** : A controller that runs a Pod on every eligible node.

## 📝 Practice Questions

**Question 1.** Which change creates a new Deployment revision?

A) Changing `.spec.replicas`  
B) Changing the container image in the template  
C) Adding an annotation to the Deployment metadata  
D) Changing `.spec.revisionHistoryLimit`  

**Answer: B**  
Explanation: Only changes to the Pod template trigger a rollout. Scaling and Deployment-level settings do not.

---

**Question 2.** With 4 replicas, which setting guarantees 4 available Pods throughout an update?

A) `type: Recreate`  
B) `maxSurge: 0` and `maxUnavailable: 1`  
C) `maxSurge: 25%` and `maxUnavailable: 50%`  
D) `maxSurge: 1` and `maxUnavailable: 0`  

**Answer: D**  
Explanation: With no unavailability allowed, a new Pod must become available before an old one is removed. The other settings let the count drop.

---

**Question 3.** A new image fails to pull and the rollout hangs. Which command restores the previous version?

A) `kubectl rollout undo deployment/web`  
B) `kubectl rollout restart deployment/web`  
C) `kubectl rollout resume deployment/web`  
D) `kubectl scale deployment/web --replicas=0`  

**Answer: A**  
Explanation: `undo` reapplies the earlier template. Restart would recreate Pods with the same broken image.

---

**Question 4.** A container is alive but not yet able to serve requests. Which probe keeps traffic away without restarting it?

A) `livenessProbe`  
B) `startupProbe` with a low threshold  
C) `readinessProbe`  
D) `preStop` hook  

**Answer: C**  
Explanation: A failing readiness probe removes the Pod from Service endpoints only. Liveness and startup failures kill the container.

---

**Question 5.** What happens to a Pod created directly, without a controller, when its node fails permanently?

A) It is recreated on another node automatically  
B) It moves with its data to another node  
C) It is not replaced by anything  
D) The scheduler creates a ReplicaSet for it  

**Answer: C**  
Explanation: Only a controller creates replacements. A bare Pod is lost with its node.
