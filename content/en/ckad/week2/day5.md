# Day 5 - Week 2 Review: Deployment and Observability

## 📌 Key Takeaways

- Rollouts: tune `maxSurge`/`maxUnavailable`, verify with `rollout status`, revert with `rollout undo`.
- Releases: blue/green switches a selector, canary shares one Service by Pod ratio.
- Packaging: Helm manages releases and revisions; Kustomize overlays plain YAML.
- Health: startup, readiness and liveness probes each have a different effect on failure.
- Debugging: status, events, logs, then exec or `kubectl debug`.

## One-Page Recap

### Release strategies

| Strategy | How | Revert |
|---|---|---|
| Rolling update | `kubectl set image` | `kubectl rollout undo` |
| Recreate | `strategy.type: Recreate` | `kubectl rollout undo` |
| Blue/green | Change the Service selector | Change it back |
| Canary | Second Deployment with a shared Pod label | Scale canary to 0 |

### Helm and Kustomize

| Need | Command |
|---|---|
| Install | `helm install NAME CHART -n NS` |
| Change values | `helm upgrade NAME CHART --reuse-values --set k=v` |
| History and revert | `helm history NAME`, `helm rollback NAME N` |
| Preview overlay | `kubectl kustomize DIR` |
| Apply overlay | `kubectl apply -k DIR` |

### Probes and APIs

| Item | Remember |
|---|---|
| Readiness failure | Unready, no restart |
| Liveness failure | Restart |
| Startup probe | Suspends the other probes until success |
| Removed API | Change `apiVersion` and check field structure |

### Debug commands

| Question | Command |
|---|---|
| Why not scheduled or started? | `kubectl describe pod` |
| What did the app print? | `kubectl logs [--previous] [-c]` |
| Who uses the most? | `kubectl top pods --sort-by=cpu` |
| No shell in the image? | `kubectl debug -it --target` |

## A Fixed Routine for Each Task

1. Set the context and namespace given in the task.
2. Look at the current objects before changing anything.
3. Make the change with an imperative command or a small YAML edit.
4. Verify the result, then move on. Flag a task that takes too long and return later.

```bash
kubectl get all -n NS
kubectl get deploy NAME -n NS -o yaml
kubectl rollout status deploy/NAME -n NS
```

## Traps Worth Re-reading

| Trap | Truth |
|---|---|
| "Readiness failure restarts the container" | It only removes the Pod from endpoints |
| "`rollout restart` rolls back" | It recreates Pods from the current template |
| "`helm upgrade` always keeps old `--set` values" | Use `--reuse-values` or a values file |
| "Canary percentage is set on the Service" | It follows the ready Pod ratio |
| "`kubectl top` shows history" | It shows the current value |
| "Events last forever" | They expire after a limited time |

## Scenario Walkthrough

A release is reported as broken after an update. A calm order is:

1. `kubectl get deploy,rs,pods -n NS` to see which ReplicaSet is failing.
2. `kubectl describe pod` and `kubectl logs` on one failing Pod.
3. If the image or configuration is wrong and the task allows it, `kubectl rollout undo`.
4. For a Helm release, use `helm history` and `helm rollback` rather than editing objects by hand, so the release record stays accurate.
5. Confirm with `kubectl rollout status` and an HTTP request from a temporary Pod.

```bash
kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- wget -qO- http://web.NS.svc.cluster.local
```

![After inspecting the failing Pod, pick the way back based on whether it is a Helm release.](/diagrams/en/ckad-w2-broken-release.svg)

## Hands-on Tasks

Allowed reference: "Deployments" and "Debug Running Pods" on `kubernetes.io/docs`, plus `helm.sh/docs`.

**Task 1.** In namespace `review`, Deployment `front` is on a broken image. Restore the last working version.

```bash
kubectl create ns review
kubectl create deployment front -n review --image=nginx:1.28 --replicas=3
kubectl set image deploy/front -n review nginx=nginx:does-not-exist
kubectl rollout history deploy/front -n review
kubectl rollout undo deploy/front -n review
# verify
kubectl rollout status deploy/front -n review
```

**Task 2.** Add a readiness probe on port 80 to `front` and pause the rollout while also setting the image to `nginx:1.29`.

```bash
kubectl rollout pause deploy/front -n review
kubectl set image deploy/front -n review nginx=nginx:1.29
kubectl patch deploy front -n review -p '{"spec":{"template":{"spec":{"containers":[{"name":"nginx","readinessProbe":{"httpGet":{"path":"/","port":80}}}]}}}}'
kubectl rollout resume deploy/front -n review
kubectl rollout status deploy/front -n review
```

**Task 3.** Save the logs of all `front` Pods to `/tmp/front.log` with the Pod name on each line.

```bash
kubectl logs -n review -l app=front --all-containers --prefix --tail=-1 > /tmp/front.log
wc -l /tmp/front.log
```

**Task 4.** Publish Deployment `front` inside the cluster and confirm that it answers.

```bash
kubectl expose deployment front -n review --port=80 --target-port=80
kubectl get endpointslices -n review -l kubernetes.io/service-name=front
kubectl run tmp -n review --rm -it --image=busybox:1.37 --restart=Never \
  -- wget -qO- http://front
```

### What to Review Again

- If rollouts were slow to recall, redo Day 1 Task 1 without notes.
- If Helm flags were uncertain, search `helm.sh/docs` once for `upgrade`, `rollback` and `get values`.
- If probe fields were uncertain, run `kubectl explain pod.spec.containers.readinessProbe`.
- Delete practice namespaces when you finish: `kubectl delete ns review`.

## Command Flags Worth Memorising

| Flag | Effect |
|---|---|
| `--previous` | Logs of the earlier container instance |
| `--containers` | Per-container usage in `top pod` |
| `--to-revision` | Choose a revision in `rollout undo` |
| `--reuse-values` | Keep earlier overrides in `helm upgrade` |
| `--copy-to` | Debug a copy of the Pod |
| `-k` | Treat the directory as a Kustomization |

## 📖 Glossary

- **Revision** : A saved state of a rollout or a Helm release.
- **Overlay** : A Kustomize layer that customises a base.
- **Ready Pod** : A Pod whose readiness checks pass, so it may receive Service traffic.
- **Ephemeral container** : A temporary debugging container added to a live Pod.
- **Deprecated** : Still served for now but scheduled for removal.
- **Endpoint** : An address of a Pod backing a Service.

## 📝 Practice Questions

**Question 1.** You want to make three changes to a Deployment but trigger only one rollout. What do you do?

A) Scale the Deployment to 0, edit it three times, then scale it back up  
B) `kubectl rollout pause`, edit, then `kubectl rollout resume`  
C) Delete the ReplicaSet after each change  
D) Set `revisionHistoryLimit: 0`  

**Answer: B**  
Explanation: While paused, template changes accumulate and roll out together on resume.

---

**Question 2.** A Deployment uses `maxSurge: 25%` with 10 replicas. What is the most Pods it may have during a rollout?

A) 10  
B) 12  
C) 13  
D) 15  

**Answer: C**  
Explanation: 25% of 10 is 2.5 and surge rounds up to 3, so at most 13.

---

**Question 3.** Which command shows the manifest Helm actually applied for release `shop`?

A) `helm get manifest shop`  
B) `helm show chart shop`  
C) `helm search repo shop`  
D) `helm repo index shop`  

**Answer: A**  
Explanation: `get manifest` prints the rendered objects of an installed release.

---

**Question 4.** In a Kustomization, which field changes only an image tag?

A) `patchesImage`  
B) `tags`  
C) `generators`  
D) `images`  

**Answer: D**  
Explanation: `images` takes `name` with `newName` or `newTag`.

---

**Question 5.** A liveness probe points to the wrong port. What do you observe?

A) Repeated restarts and `Liveness probe failed` events  
B) The Pod stays `Pending` because the scheduler cannot reach the probe port  
C) `ImagePullBackOff`  
D) The Pod is `Completed`  

**Answer: A**  
Explanation: The kubelet restarts a container that fails liveness, and records events.

---

**Question 6.** After editing a ConfigMap consumed as environment variables, the app still shows old values. What is the quickest fix for a Deployment?

A) `kubectl rollout undo`  
B) Wait for the kubelet to refresh the variables  
C) `kubectl rollout restart deployment/NAME`  
D) Delete the ConfigMap  

**Answer: C**  
Explanation: Environment variables are fixed at container start, so new Pods are needed.

---

**Question 7.** Which command shows CPU and memory per container of Pod `db`?

A) `kubectl describe pod db --usage`  
B) `kubectl top pod db --containers`  
C) `kubectl logs db --metrics`  
D) `kubectl get pod db -o metrics`  

**Answer: B**  
Explanation: `kubectl top pod NAME --containers` breaks usage down by container.

---

**Question 8.** A Service `web` has no ready endpoints although the Pods are `Running` and `1/1`. What should you check next?

A) The Pods' `imagePullPolicy`  
B) The Deployment's `revisionHistoryLimit`  
C) The node's kernel version  
D) Whether the Service selector matches the Pod labels  

**Answer: D**  
Explanation: Pods are ready, so a selector that matches nothing is the likely cause.

---

**Question 9.** Which statement about Ingress in `networking.k8s.io/v1` is correct?

A) `pathType` is optional and unused  
B) Backends are written as flat `serviceName` and `servicePort` fields, and `pathType` can be left out  
C) `pathType` is required and backends use `service.name` and `service.port`  
D) It was removed in v1.22  

**Answer: C**  
Explanation: The `v1` API requires `pathType` and nests the backend under `service`. The beta version was removed.

---

**Question 10.** Which is the best way to make a canary receive about 25% of requests with a plain Service?

A) Run 3 stable Pods and 1 canary Pod that share the selected label  
B) Add the annotation `traffic-weight: 25` to the canary Deployment and leave the Pod counts as they are  
C) Set `maxSurge: 25%` on the canary  
D) Put the canary in another namespace  

**Answer: A**  
Explanation: A Service spreads connections over ready endpoints and has no weight field, so the Pod ratio determines the share.
