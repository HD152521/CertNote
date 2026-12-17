# Day 3 - Monitoring and Container Logs

## 📌 Key Takeaways

- `kubectl top` needs metrics-server, which serves the `metrics.k8s.io` API with current CPU and memory only, not history.
- `kubectl logs` reads stdout and stderr; `--previous` shows the last terminated instance of a crashing container.
- `kubectl describe pod` and events explain why a container never started, when there are no logs to read.
- Termination reason and exit code tell you whether the application failed or the system killed it.
- Exam tasks often ask you to write the result to a file, so practice sorting and filtering.

## Resource Monitoring

### The metrics pipeline

- metrics-server collects usage from each kubelet and exposes it through the aggregated API `metrics.k8s.io`.
- The Horizontal Pod Autoscaler and `kubectl top` both depend on it.
- It is not installed by default in a kubeadm cluster.
- For history, dashboards and alerting you need a full monitoring pipeline, which is not part of Kubernetes itself.

```bash
kubectl top nodes
kubectl top pods -A --sort-by=cpu
kubectl top pods -n shop --sort-by=memory
kubectl top pod api-7d9 -n shop --containers
kubectl top pods -A -l app=web
```

| Error from `kubectl top` | Check |
|---|---|
| Metrics API not available | `kubectl get apiservices` for `v1beta1.metrics.k8s.io` |
| Pod of metrics-server not ready | `kubectl logs -n kube-system deploy/metrics-server` |
| Certificate errors against kubelets | kubelet serving certificate settings |

> 💡 In a throwaway lab, `--kubelet-insecure-tls` on metrics-server skips kubelet certificate verification. Do not use it as a production fix.

## Container Logs

### Where logs come from

- The runtime captures each container's stdout and stderr into files on the node, linked under `/var/log/containers` and stored under `/var/log/pods`.
- The kubelet rotates them. The defaults are `containerLogMaxSize` 10Mi and `containerLogMaxFiles` 5.
- `kubectl logs` returns only the latest log file, so older rotated data is not shown.
- Logs are removed when the Pod is deleted, so central collection needs a node agent or a sidecar.

### Flags worth memorizing

```bash
kubectl logs web                          # single container
kubectl logs web -c app                   # choose a container
kubectl logs web --all-containers=true --prefix
kubectl logs web -c app --previous        # crashed instance
kubectl logs web --tail=50 --since=10m
kubectl logs -f deploy/web
kubectl logs -l app=web --tail=20
```

- With several containers and no `-c`, `kubectl logs` picks a default container and may not be the one you want.
- Init containers are selected with `-c` too.

### Applications that write to files

A container that logs to a file produces nothing on `kubectl logs`. A streaming sidecar fixes this:

![A native sidecar tailing the app's emptyDir log file to stdout for kubectl logs](/diagrams/en/cka-w5-streaming-sidecar-logging.svg)

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: counter
spec:
  initContainers:
  - name: tail
    image: busybox:1.28
    restartPolicy: Always
    command: ['sh', '-c', 'tail -n+1 -F /var/log/app.log']
    volumeMounts:
    - {name: logs, mountPath: /var/log}
  containers:
  - name: app
    image: busybox:1.28
    command: ['sh', '-c', 'i=0; while true; do echo "$i"; i=$((i+1)); sleep 1; done >> /var/log/app.log']
    volumeMounts:
    - {name: logs, mountPath: /var/log}
  volumes:
  - name: logs
    emptyDir: {}
```

An init container with `restartPolicy: Always` is a native sidecar: it starts before the app and keeps running.

## When There Are No Logs

```bash
kubectl describe pod web
kubectl events --for pod/web
kubectl get events -n shop --sort-by=.lastTimestamp
kubectl get pod web -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'
```

| Status | Typical cause |
|---|---|
| `ImagePullBackOff` | Wrong image name or tag, missing registry credentials |
| `CreateContainerConfigError` | Referenced ConfigMap or Secret does not exist |
| `CrashLoopBackOff` | Container starts and exits again and again |
| `Pending` | Scheduling: resources, taints, selectors or unbound PVC |
| `ContainerCreating` for long | Volume mount or CNI problem |

![If the container started, read its logs; if it never started, read describe output and events.](/diagrams/en/cka-w5-logs-or-events.svg)

| Exit code or reason | Meaning |
|---|---|
| `OOMKilled`, 137 | Memory limit exceeded, or node memory pressure |
| 137 without OOM | Killed by SIGKILL, for example after a failed liveness probe |
| 143 | Stopped by SIGTERM |
| 127 | Command not found |
| 1 | Application error: read the logs |

## Looking Inside a Running Pod

```bash
kubectl exec -it web -c app -- sh
kubectl debug -it web --image=busybox:1.28 --target=app
kubectl debug web --copy-to=web-dbg --set-image=*=ubuntu
kubectl cp web:/var/log/app.log ./app.log
```

- Use an ephemeral debug container when the image has no shell.
- `--copy-to` gives a copy you can change without touching the original.

## Writing Results for the Grader

Many tasks ask for output in a file. Small mistakes here lose the point.

| Requirement | Command idea |
|---|---|
| Only names | `--no-headers` with `awk '{print $1}'`, or `-o name` |
| Sorted by a field | `--sort-by=.status.startTime` on `get`, `--sort-by=cpu` on `top` |
| Matching lines only | `grep PATTERN`, with `-i` to ignore case |
| Count of matches | `grep -c PATTERN` |

- `-o name` prints values such as `pod/web`, so check whether the task wants the bare name.
- Use `>` to create the file and `>>` only when the task asks to append.
- Open the file with `cat` before leaving the task.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/concepts/cluster-administration/logging/`, `kubernetes.io/docs/tasks/debug/debug-cluster/resource-usage-monitoring/` and `kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/`.

### Task 1. Find the heaviest Pod

Write the name of the Pod using the most CPU among Pods labelled `app=worker` in namespace `batch` to `/tmp/top.txt`.

Solution:

```bash
kubectl top pods -n batch -l app=worker --sort-by=cpu --no-headers | head -n 1 | awk '{print $1}' > /tmp/top.txt
```

Verify:

```bash
cat /tmp/top.txt
```

### Task 2. Extract error lines

Save every line containing `ERROR` from the container `app` of Pod `api` in `shop` to `/tmp/api-errors.log`.

Solution:

```bash
kubectl logs api -n shop -c app | grep ERROR > /tmp/api-errors.log
```

Verify:

```bash
wc -l /tmp/api-errors.log
```

### Task 3. Diagnose a crash loop

Pod `cart` is in `CrashLoopBackOff`. Record the previous log and the exit code.

Solution:

```bash
kubectl logs cart --previous > /tmp/cart-prev.log
kubectl get pod cart -o jsonpath='{.status.containerStatuses[0].lastState.terminated.exitCode}'
kubectl describe pod cart
```

Verify:

```bash
tail -n 5 /tmp/cart-prev.log
```

## 📖 Glossary

- **metrics-server** : a lightweight in-memory collector of current resource usage.
- **Aggregated API** : an API served by an extension server behind the main API server.
- **stdout/stderr** : the two output streams that container logs capture.
- **Log rotation** : closing a full log file and starting a new one.
- **Sidecar** : a helper container that runs alongside the main one.
- **Ephemeral container** : a temporary container added to a running Pod for debugging.
- **Exit code** : the number a process returns when it ends.
- **CrashLoopBackOff** : the waiting state between repeated restarts.

## 📝 Practice Questions

**Question 1.** `kubectl top nodes` reports that the Metrics API is not available. What is the most likely reason?

A) The kube-scheduler has not been configured to publish metrics  
B) Every node must first be drained and then uncordoned again  
C) The Pods on the nodes do not declare any resource requests  
D) metrics-server is missing or not healthy in the cluster  

**Answer: D**  
Explanation: `kubectl top` reads the `metrics.k8s.io` API, which metrics-server provides. Requests are needed for percentage-based autoscaling but not for `top`, and the scheduler and draining are unrelated.

---

**Question 2.** A container keeps crashing and you want the output of the instance that just died. Which command is right?

A) `kubectl logs web -f --since=1h`  
B) `kubectl logs web --previous`  
C) `kubectl describe pod web --previous`  
D) `kubectl exec web -- cat /var/log/previous`  

**Answer: B**  
Explanation: `--previous` returns the log of the last terminated instance. `describe` has no such flag, and following the current container shows only the new instance.

---

**Question 3.** A Pod is stuck in `CreateContainerConfigError`. What should you check first?

A) Whether the node has enough allocatable CPU for the Pod  
B) Whether the Service selector matches the Pod labels  
C) Whether the ConfigMap or Secret referenced by the Pod exists  
D) Whether the CNI plugin has assigned an address to the node  

**Answer: C**  
Explanation: This status means the kubelet could not build the container configuration, typically due to a missing ConfigMap, Secret or key. CPU shortage would leave the Pod `Pending`, and Services do not affect container creation.

---

**Question 4.** An application writes its log only to `/var/log/app.log` inside the container. Which change lets `kubectl logs` show it, without modifying the application?

A) Add a sidecar that tails the file from a shared volume to its own stdout  
B) Set `containerLogMaxFiles` to a larger value in the kubelet configuration  
C) Install metrics-server so that log files are collected from the node  
D) Add the annotation `logs=stdout` to the Pod template  

**Answer: A**  
Explanation: `kubectl logs` only sees stdout and stderr, so a sidecar that streams the file exposes it. Rotation settings and metrics-server do not read files inside containers, and no such annotation exists.

---

**Question 5.** A container's last state shows reason `OOMKilled` with exit code 137. What does it indicate?

A) The image command does not exist inside the container  
B) The process was killed because it ran out of allowed memory  
C) The application returned a generic error after reading its configuration  
D) The readiness probe failed and the Pod was removed from the Service endpoints  

**Answer: B**  
Explanation: 137 is 128 plus SIGKILL, and `OOMKilled` points to memory. A missing command gives 127, a generic error is usually 1, and a failed readiness probe does not kill the container.
