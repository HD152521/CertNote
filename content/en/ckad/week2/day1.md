# Day 1 - Deployment Strategies: Rolling Update, Blue/Green, Canary

## 📌 Key Takeaways

- A Deployment's built-in strategies are `RollingUpdate` (default) and `Recreate`.
- `maxSurge` and `maxUnavailable` both default to 25% and control how fast a rollout proceeds.
- `kubectl rollout status`, `history` and `undo` are the three commands to check and revert a rollout.
- Blue/green switches a Service selector between two Deployments.
- Canary runs a small second Deployment behind the same Service; the traffic share follows the Pod count.

## Rolling Update

```yaml
spec:
  replicas: 4
  minReadySeconds: 5
  revisionHistoryLimit: 10
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

| Field | Meaning |
|---|---|
| `maxSurge` | Extra Pods allowed above `replicas` (percentages round up) |
| `maxUnavailable` | Pods that may be unavailable (percentages round down) |
| `minReadySeconds` | How long a new Pod must stay ready before it counts as available |
| `progressDeadlineSeconds` | When a stalled rollout is reported as failed (default 600) |

- `maxSurge: 1, maxUnavailable: 0` keeps full capacity during the update.
- `maxSurge` and `maxUnavailable` cannot both be 0.
- `Recreate` stops all old Pods before starting new ones. It causes downtime, but two versions never run together.
- A rollout only succeeds if new Pods become ready, so a readiness probe protects it.

## Operating a Rollout

```bash
kubectl set image deployment/web nginx=nginx:1.29
kubectl rollout status deployment/web
kubectl rollout history deployment/web
kubectl rollout history deployment/web --revision=2
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=1
kubectl rollout restart deployment/web
kubectl rollout pause deployment/web
kubectl rollout resume deployment/web
```

- `set image` takes `container-name=image`. Check the container name with `kubectl get deploy web -o yaml`.
- `pause` lets you make several changes and roll them out once.
- `restart` replaces all Pods with the same template, for example to reread a Secret used as environment variables.
- Record why you changed something with `kubectl annotate deployment web kubernetes.io/change-cause="..."`.

## Blue/Green

![Traffic in blue/green and canary releases](/diagrams/en/ckad-w2-blue-green-canary.svg)

Two Deployments (`version: blue`, `version: green`) exist at the same time. The Service selector decides which receives traffic.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
    version: blue
  ports:
  - port: 80
    targetPort: 80
```

```bash
kubectl patch service web -p '{"spec":{"selector":{"version":"green"}}}'
```

- Switching and rolling back are instant, at the cost of double capacity.
- Test green through a separate preview Service before switching.

## Canary

The Service selects only the common label, so both Deployments receive traffic.

```bash
kubectl create deployment web-stable --image=nginx:1.28 --replicas=9
kubectl create deployment web-canary --image=nginx:1.29 --replicas=1
```

Labels on the Deployment object do not reach the Pods. Put the shared label in `spec.template.metadata.labels` of both manifests:

```yaml
  template:
    metadata:
      labels:
        app: web-canary
        tier: web
```

- With 9 stable Pods and 1 canary Pod, roughly 10% of connections reach the canary.
- Exact percentage routing needs more than a Service, for example Gateway API route weights.

| Strategy | Downtime | Extra capacity | Rollback |
|---|---|---|---|
| Recreate | Yes | None | Redeploy the old version |
| Rolling | No | Small | `rollout undo` |
| Blue/green | No | Double | Switch selector back |
| Canary | No | Small | Delete or scale the canary to 0 |

## What Happens During a Rolling Update

With `replicas: 4`, `maxSurge: 1`, `maxUnavailable: 1`:

1. The Deployment creates a new ReplicaSet.
2. It may run up to 5 Pods and must keep at least 3 available.
3. New Pods are added and old ones removed as new ones become ready.
4. The old ReplicaSet stays at 0 replicas so that it can be restored.

```bash
kubectl get rs -l app=web
kubectl rollout status deploy/web --timeout=60s
```

- `rollout status` exits non-zero when the rollout exceeds its progress deadline or the timeout.
- `kubectl rollout undo` does not revert objects outside the Pod template, such as a ConfigMap edited in place.
- Scaling during a rollout is split across the old and new ReplicaSets in proportion.

## Choosing Under Constraints

| Task wording | Choose |
|---|---|
| "no downtime, replace gradually" | Rolling update with `maxUnavailable: 0` |
| "versions must not coexist" | `Recreate` |
| "switch all traffic at once and be able to go back" | Blue/green |
| "send a small part of traffic to the new version" | Canary |
| "no additional Pods may be created" | `maxSurge: 0`, `maxUnavailable` above 0 |

- In blue/green and canary tasks, check the Service selector before and after: `kubectl get svc web -o jsonpath='{.spec.selector}'`.

## Hands-on Tasks

Allowed reference: the "Deployments" page on `kubernetes.io/docs`.

**Task 1.** Update `web` to `nginx:1.29` with no unavailable Pods, then roll back.

```bash
kubectl create deployment web --image=nginx:1.28 --replicas=4
kubectl patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deploy/web nginx=nginx:1.29
kubectl rollout status deploy/web
kubectl rollout undo deploy/web
# verify
kubectl get deploy web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

**Task 2.** Run a 10 percent canary behind a Service `shop` that selects `tier=web`.

```bash
kubectl create deployment stable --image=nginx:1.28 --replicas=9 --dry-run=client -o yaml > stable.yaml
kubectl create deployment canary --image=nginx:1.29 --replicas=1 --dry-run=client -o yaml > canary.yaml
# add "tier: web" under spec.template.metadata.labels in both files
kubectl apply -f stable.yaml -f canary.yaml
kubectl create service clusterip shop --tcp=80:80
kubectl set selector service shop tier=web
# verify
kubectl get endpointslices -l kubernetes.io/service-name=shop
```

**Task 3.** A rollout hangs. Diagnose it.

```bash
kubectl rollout status deploy/web
kubectl get rs,pods -l app=web
kubectl describe pod POD_NAME
kubectl rollout undo deploy/web
```

**Task 4.** Do a blue/green switch for Deployments `blue` and `green` behind Service `pay`.

```bash
kubectl create deployment blue --image=nginx:1.28 --replicas=2
kubectl create deployment green --image=nginx:1.29 --replicas=2
kubectl expose deployment blue --name=pay --port=80
# the selector is app=blue
kubectl rollout status deployment/green
kubectl set selector service pay app=green
kubectl get endpointslices -l kubernetes.io/service-name=pay -o wide
```

### Checking That Traffic Moved

- Compare endpoint addresses with `kubectl get pods -l app=green -o wide`.
- Send a request from a temporary Pod and read the response header or page.
- Keep the old Deployment until the task says to remove it; rolling back is then one selector change.

## Saving the Evidence a Task Asks For

```bash
kubectl rollout history deploy/web > /tmp/history.txt
kubectl get deploy web -o jsonpath='{.spec.strategy}' > /tmp/strategy.json
kubectl get rs -l app=web -o wide
```

- A revision number appears once per distinct Pod template; rolling back re-uses the old ReplicaSet and gives it a new number.
- If `history` shows no change cause, the annotation was never set; this does not affect rollback.
- Always re-read the task: some ask for the previous revision, others for a specific one with `--to-revision`.

## 📖 Glossary

- **Rollout** : The process of moving a Deployment from one Pod template to another.
- **Revision** : A stored version of the Pod template, held in a ReplicaSet.
- **maxSurge** : How many extra Pods an update may create.
- **maxUnavailable** : How many Pods may be missing during an update.
- **Blue/green** : Two full environments with an instant traffic switch.
- **Canary** : A new version exposed to a small share of traffic first.
- **Selector** : The label query a Service uses to pick Pods.

## 📝 Practice Questions

**Question 1.** A Deployment with 4 replicas must never drop below 4 available Pods during an update. Which setting does this?

A) `maxSurge: 0, maxUnavailable: 1`  
B) `maxSurge: 1, maxUnavailable: 0`  
C) `strategy.type: Recreate`  
D) `maxSurge: 0, maxUnavailable: 0`  

**Answer: B**  
Explanation: Zero unavailable keeps capacity, and one surge Pod lets the update move. Both zero is rejected.

---

**Question 2.** A new image is crash looping in a rollout. Which command restores the previous version?

A) `kubectl rollout restart deployment/web`  
B) `kubectl rollout resume deployment/web`  
C) `kubectl delete rs --all`  
D) `kubectl rollout undo deployment/web`  

**Answer: D**  
Explanation: `undo` goes back to the previous revision. `restart` only recreates Pods from the current, broken template.

---

**Question 3.** In a blue/green release, how is traffic moved to the new version?

A) Change the Service selector to the green labels  
B) Scale the blue Deployment to double size  
C) Set `maxSurge: 100%`  
D) Delete the Service and recreate the Pods  

**Answer: A**  
Explanation: The Service selector decides which Pods are endpoints, so changing it switches traffic at once.

---

**Question 4.** A Service selects `tier=web`. Stable runs 18 Pods and canary 2. About what share reaches the canary?

A) 2%  
B) 50%  
C) 10%  
D) 18%  

**Answer: C**  
Explanation: Connections spread over ready endpoints, so 2 of 20 is about 10%.

---

**Question 5.** When is `Recreate` the right strategy?

A) When every request must be served during the whole update, with zero downtime allowed  
B) When the old and new versions must never run at the same time  
C) When a canary test is needed  
D) When two Services share Pods  

**Answer: B**  
Explanation: `Recreate` terminates all old Pods before creating new ones, accepting downtime to avoid mixed versions.
