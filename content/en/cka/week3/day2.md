# Day 2 - Autoscaling: HPA and Metrics

## 📌 Key Takeaways

- The **HorizontalPodAutoscaler (HPA)** changes the replica count of a workload to keep a metric near its target. The API to use is `autoscaling/v2`.
- CPU and memory metrics come through the **Metrics API**, which needs **metrics-server** or another adapter in the cluster.
- A **utilization** target is a percentage of the container's **request**. Without a request the HPA cannot compute it.
- Scale-down is deliberately slow: by default the HPA uses a **300 second** stabilization window when shrinking and none when growing.

## Three Kinds of Scaling

| Kind | What changes | Built in? |
|---|---|---|
| Horizontal Pod Autoscaler | Number of Pods | Yes, API plus controller |
| Vertical Pod Autoscaler | Requests and limits of Pods | No, installed separately |
| Node autoscaling | Number of nodes | No, needs an autoscaler and an infrastructure provider |

Manual scaling is still a one-liner and often what a task asks for:

```bash
kubectl scale deployment web --replicas=5
```

## The Metrics Pipeline

![Metrics flowing from cAdvisor through kubelet, metrics-server and the API server to HPA and kubectl top](/diagrams/en/cka-w3-metrics-pipeline.svg)

- metrics-server is an add-on. A fresh kubeadm cluster does not include it.
- Check it with `kubectl get apiservices | grep metrics.k8s.io` and `kubectl get pods -n kube-system`.
- In practice labs, metrics-server often fails to start reading kubelets because of self-signed serving certificates. Its `--kubelet-insecure-tls` flag works around this and belongs only in test clusters.

```bash
kubectl top node
kubectl top pod -A --sort-by=cpu
kubectl top pod web-abc123 --containers
```

`kubectl top` shows current usage only. It is not a history or alerting system.

## How the HPA Decides

The controller runs every 15 seconds by default and computes:

```text
desiredReplicas = ceil(currentReplicas × currentMetricValue / desiredMetricValue)
```

Example: 3 replicas at 90% average CPU with a 50% target gives ceil(3 × 90 / 50) = ceil(5.4) = 6.

![The HPA reads metrics, computes the desired replicas, scales the workload and measures again.](/diagrams/en/cka-w3-hpa-loop.svg)

- If the ratio is close to 1.0, within a **tolerance** of 0.1 by default, nothing changes.
- Configuring that tolerance per HPA and per direction is stable in v1.37, under `behavior.scaleUp.tolerance` and `behavior.scaleDown.tolerance`.
- With several metrics, the HPA computes a count for each and takes the **largest**.
- Pods that are not ready or lack metrics are treated conservatively, which dampens sudden jumps.

## Creating an HPA

The imperative command is the fastest path. The target value goes into `--cpu` or `--memory`:

```bash
kubectl autoscale deployment web --min=2 --max=6 --cpu=50%
kubectl get hpa web
kubectl describe hpa web
```

- A percentage such as `50%` means average utilization. A quantity such as `500m` means average value.
- `--max` is required.

The equivalent manifest:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 6
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50
```

Metric types in `autoscaling/v2`:

| Type | Source | Example |
|---|---|---|
| `Resource` | CPU or memory of the Pods | Average CPU utilization |
| `ContainerResource` | One named container | Ignore a sidecar's usage |
| `Pods` | Custom per-Pod metric | Requests per second per Pod |
| `Object` | A metric of another object | Requests on an Ingress |
| `External` | Something outside the cluster | Queue depth |

Custom and external metrics need an adapter that serves those APIs. Scaling to zero replicas is beta and enabled by default in v1.37, but only for HPAs with at least one `Object` or `External` metric, never for CPU or memory alone.

## Shaping the Behavior

```yaml
spec:
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 120
      policies:
      - type: Pods
        value: 1
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
```

- The **stabilization window** looks back over recent recommendations to prevent flapping. For scale-down it picks the highest one.
- **Policies** limit how fast the change may happen, by Pod count or percentage per period.
- `selectPolicy: Disabled` turns off scaling in that direction.

## Traps

- **`TARGETS` shows `<unknown>`**: metrics-server is missing or broken, or the containers have no CPU request.
- **Replicas keep resetting**: a manifest with a fixed `replicas` field is being reapplied. Remove the field from manifests managed by an HPA.
- **Nothing scales although the Pods are busy**: already at `maxReplicas`, or inside the tolerance band. Read the conditions in `kubectl describe hpa`.
- **New Pods stay Pending**: the HPA only asks for replicas. Node capacity is a separate matter.

## Reading HPA Status

`kubectl describe hpa web` explains why the replica count is what it is. Read the three conditions before changing anything.

| Condition | What `False` usually means |
|---|---|
| `AbleToScale` | The controller cannot read or update the scale of the target |
| `ScalingActive` | It cannot compute a desired count, often because metrics are missing |
| `ScalingLimited` | Here `True` is the notable state: the result was clamped by `minReplicas` or `maxReplicas` |

A short diagnosis routine:

1. Check the target name, kind, and namespace in `scaleTargetRef`.
2. Confirm `kubectl top pod` returns values for those Pods.
3. Confirm every container has the request that the metric depends on.
4. Look at the events at the bottom of the output for `FailedGetResourceMetric`.

```bash
kubectl get hpa web -w
kubectl get events --field-selector involvedObject.kind=HorizontalPodAutoscaler
kubectl get hpa web -o yaml
```

Delete an HPA with `kubectl delete hpa web`. The workload keeps whatever replica count it had at that moment, so set the count explicitly if the task expects a specific number.

## Hands-on Tasks

Exam docs to search: "Horizontal Pod Autoscaling" and "HorizontalPodAutoscaler Walkthrough" on kubernetes.io/docs.

### Task 1: Autoscale a Deployment

Create Deployment `web` (image `nginx`) with a CPU request of `100m`, then autoscale it between 1 and 4 replicas at 60% CPU.

```bash
kubectl create deployment web --image=nginx
kubectl set resources deployment web --requests=cpu=100m
kubectl autoscale deployment web --min=1 --max=4 --cpu=60%
kubectl get hpa web
```

### Task 2: Slow down scale-in

Change the HPA so it removes at most one Pod every 2 minutes.

```bash
kubectl edit hpa web
```

```yaml
# under spec
behavior:
  scaleDown:
    policies:
    - type: Pods
      value: 1
      periodSeconds: 120
```

Verify with `kubectl describe hpa web`, which prints the behavior section.

### Task 3: Find the hungriest Pod

Write the name of the Pod using the most CPU in namespace `prod` to `/tmp/top.txt`.

```bash
kubectl top pod -n prod --sort-by=cpu --no-headers | head -n 1 | awk '{print $1}' > /tmp/top.txt
cat /tmp/top.txt
```

## 📖 Glossary

- **HPA** : A controller and API object that adjusts replica counts from metrics.
- **metrics-server** : The add-on that collects CPU and memory figures from kubelets and serves the Metrics API.
- **Utilization** : Usage divided by the request, expressed as a percentage.
- **Tolerance** : The band around the target in which no scaling happens.
- **Stabilization window** : The look-back period that keeps the replica count from swinging.
- **Flapping** : Repeatedly scaling up and down in short intervals.
- **External metric** : A metric from a system that is not a Kubernetes object.

## 📝 Practice Questions

**Question 1.** `kubectl get hpa` shows `<unknown>/50%`. metrics-server is healthy and `kubectl top pod` works. What is the most likely cause?

A) The Deployment uses the RollingUpdate strategy  
B) `maxReplicas` is lower than the node count  
C) The containers have no CPU request  
D) The HPA is in a different API group than the Deployment  

**Answer: C**  
Explanation: Utilization is a percentage of the request, so without a request it cannot be calculated. The other options do not affect metric calculation.

---

**Question 2.** An HPA targets 50% CPU. There are 4 replicas averaging 80%. What replica count does it calculate?

A) 7  
B) 6  
C) 8  
D) 5  

**Answer: A**  
Explanation: ceil(4 × 80 / 50) = ceil(6.4) = 7. The result is always rounded up.

---

**Question 3.** Which command creates an HPA with a 70% average CPU utilization target on v1.37?

A) `kubectl scale deployment api --cpu=70%`  
B) `kubectl autoscale deployment api --min=2 --max=8 --cpu=70%`  
C) `kubectl create hpa api --target=70`  
D) `kubectl set resources deployment api --requests=cpu=70% --limits=cpu=70%`  

**Answer: B**  
Explanation: `kubectl autoscale` takes `--min`, `--max`, and `--cpu`. `scale` sets a fixed count, there is no `create hpa` subcommand, and limits are not percentages.

---

**Question 4.** Load drops sharply but the replica count stays high for about five minutes. What explains this?

A) metrics-server only reports fresh values to the HPA once every five minutes  
B) The scheduler has to approve each Pod removal  
C) The Deployment's `minReadySeconds` blocks deletion  
D) The default scale-down stabilization window is 300 seconds  

**Answer: D**  
Explanation: The HPA picks the highest recommendation within the window when scaling down. This is expected behavior and can be changed with `behavior.scaleDown.stabilizationWindowSeconds`.

---

**Question 5.** An HPA has both a CPU metric and a memory metric. CPU suggests 3 replicas and memory suggests 5. What happens?

A) It uses 3, favoring cost  
B) It uses the average, 4  
C) It uses 5, the larger value  
D) It rejects the HPA as ambiguous  

**Answer: C**  
Explanation: Each metric yields its own proposal and the HPA takes the maximum, still bounded by `minReplicas` and `maxReplicas`.
