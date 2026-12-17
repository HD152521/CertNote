# Day 3 - Multi-Container Pods: Init Containers and Sidecars

## 📌 Key Takeaways

- Containers in one Pod share the network namespace and can share volumes; they are scheduled together on one node.
- Init containers run one after another and each must succeed before the app containers start.
- A native sidecar is an init container with `restartPolicy: Always`: it starts before the app and keeps running.
- Sidecars do not block a Job from completing and are stopped after the main containers.
- Use `kubectl logs POD -c NAME` and `kubectl describe pod` to find which container is failing.

## Why Put Containers Together

| Shared | Effect |
|---|---|
| Network namespace | Containers reach each other on `localhost`; ports must not collide |
| Volumes | Files are exchanged through a mounted volume |
| Lifecycle and node | Created, scheduled and deleted together |

Each container keeps its own image, file system, resource requests and probes.

## Common Patterns

| Pattern | Helper's job | Example |
|---|---|---|
| Init | Prepare before the app starts | Wait for a database, fetch config |
| Sidecar | Extend the app while it runs | Log shipper, proxy |
| Adapter | Convert the app's output to a standard form | Metrics format exporter |
| Ambassador | Proxy outbound connections | Local proxy to a sharded database |

Adapter and ambassador are design roles; in YAML they are usually written as sidecars.

## Init Containers

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  volumes:
  - name: html
    emptyDir: {}
  initContainers:
  - name: fetch
    image: busybox:1.37
    command: ["sh", "-c", "echo hello > /work/index.html"]
    volumeMounts:
    - name: html
      mountPath: /work
  containers:
  - name: web
    image: nginx:1.29
    volumeMounts:
    - name: html
      mountPath: /usr/share/nginx/html
```

- Init containers run in the order listed.
- If one fails, the kubelet retries it according to the Pod's `restartPolicy`. With `Never`, the whole Pod fails.
- Regular init containers do not support `livenessProbe`, `readinessProbe` or `startupProbe`.
- The status `Init:0/2` means two init containers and none has finished.

## Native Sidecar Containers

![Start order of init, sidecar and app containers](/diagrams/en/ckad-w1-pod-startup.svg)

A sidecar is declared under `initContainers` with `restartPolicy: Always`. This feature is stable since Kubernetes v1.33.

```yaml
spec:
  volumes:
  - name: logs
    emptyDir: {}
  initContainers:
  - name: log-shipper
    image: busybox:1.37
    restartPolicy: Always
    command: ["sh", "-c", "touch /logs/app.log; tail -F /logs/app.log"]
    volumeMounts:
    - name: logs
      mountPath: /logs
  containers:
  - name: app
    image: busybox:1.37
    command: ["sh", "-c", "while true; do date >> /logs/app.log; sleep 5; done"]
    volumeMounts:
    - name: logs
      mountPath: /logs
```

| Behaviour | Regular init | Sidecar (`restartPolicy: Always`) | App container |
|---|---|---|---|
| Runs to completion first | Yes | No, the next step begins once it has started | No |
| Supports probes | No | Yes | Yes |
| Restarts independently | Follows Pod policy | Always | Follows Pod policy |
| Blocks Job completion | Must finish | No | Yes |

- If the sidecar has a `startupProbe`, the following containers wait until it succeeds.
- On Pod shutdown, sidecars are terminated after the app containers, in reverse start order.
- An older style puts the helper directly in `containers`. It works, but gives no start-order guarantee and keeps a Job from finishing.

## Debugging a Multi-Container Pod

```bash
kubectl get pod app                      # READY 1/2, Init:Error, CrashLoopBackOff
kubectl describe pod app                 # container states, exit codes, events
kubectl logs app -c log-shipper
kubectl logs app -c app --previous       # the instance that crashed
kubectl exec app -c app -- cat /logs/app.log
```

- `READY 2/2` counts app containers and sidecars.
- Without `-c`, `kubectl logs` picks a default container and may show the wrong one. `--all-containers` shows all.

## Sharing Data and Settings Between Containers

| Need | Approach |
|---|---|
| Pass files | `emptyDir` mounted in each container, possibly at different paths |
| Read the other's HTTP endpoint | `localhost:PORT` |
| Same configuration | Mount the same ConfigMap in both |
| See each other's processes | `shareProcessNamespace: true` in the Pod spec |

![Two containers in a Pod sharing over localhost, emptyDir and ConfigMap](/diagrams/en/ckad-w1-container-sharing.svg)

- `volumeMounts.readOnly: true` stops a helper from modifying files it only reads.
- Resource requests of the app containers and sidecars add up for scheduling. Regular init containers run alone, so only the largest of them (plus any sidecars declared before it) is compared with that sum.
- Each sidecar needs its own image and command; a sidecar that exits is restarted regardless of the Pod's `restartPolicy`.

## Converting an Existing Deployment

A common task is "add a sidecar to the running Deployment". The steps are:

1. `kubectl get deploy app -o yaml > app.yaml`
2. Add the `volumes` entry, then the `volumeMounts` in the app container.
3. Add the sidecar under `initContainers` with `restartPolicy: Always`.
4. `kubectl apply -f app.yaml`, then `kubectl rollout status deploy/app`.
5. Check both containers with `kubectl logs deploy/app -c NAME`.

| Symptom | Likely cause |
|---|---|
| Sidecar sees an empty file | The two containers mount different volumes |
| Pod stays `Init:0/1` | A regular init container runs forever; add `restartPolicy: Always` |
| `address already in use` | Two containers listen on the same port |

## Hands-on Tasks

Allowed reference: "Init Containers" and "Sidecar Containers" under `kubernetes.io/docs/concepts/workloads/pods`.

**Task 1.** Create a Pod `wait-svc` with `nginx:1.29` that waits until the Service name `db` resolves.

```bash
kubectl run wait-svc --image=nginx:1.29 --dry-run=client -o yaml > p.yaml
```

```yaml
# add under spec
  initContainers:
  - name: wait-db
    image: busybox:1.37
    command: ["sh", "-c", "until nslookup db.default.svc.cluster.local; do sleep 2; done"]
```

```bash
kubectl apply -f p.yaml
kubectl get pod wait-svc          # Init:0/1
kubectl create service clusterip db --tcp=5432:5432
kubectl get pod wait-svc -w       # Running
```

**Task 2.** Add a sidecar to the logging example that streams `/logs/app.log`, then read it.

```bash
kubectl apply -f logger.yaml      # the sidecar manifest above, with metadata name logger
kubectl logs logger -c log-shipper --tail=3
# verify
kubectl get pod logger            # READY 2/2
```

**Task 3.** Show that a Job with a sidecar still completes. Create a Job whose Pod has the `log-shipper` sidecar and an app container that writes one line and exits.

```bash
kubectl create job once --image=busybox:1.37 --dry-run=client -o yaml -- sh -c "echo done" > job.yaml
# add the initContainers entry with restartPolicy: Always and its volume, then apply
kubectl apply -f job.yaml
kubectl get job once              # COMPLETIONS 1/1
```

**Task 4.** Give the logging example resource requests so that the sidecar is small and the app is larger, then confirm them.

```yaml
# add to the sidecar entry
    resources:
      requests: {cpu: 10m, memory: 16Mi}
# add to the app container
    resources:
      requests: {cpu: 100m, memory: 64Mi}
```

```bash
kubectl apply -f logger.yaml      # recreate the Pod if a field cannot be updated
kubectl describe pod logger | grep -A3 Requests
```

### Pod Status During Start-up

| STATUS shown | Meaning |
|---|---|
| `Init:0/2` | First init container running |
| `Init:CrashLoopBackOff` | An init container keeps failing |
| `PodInitializing` | Init done, app containers starting |
| `Running` with `READY 1/2` | One container is not ready |

- Read the status left to right: init containers first, then the app.

## 📖 Glossary

- **Init container** : A container that runs to completion before the app containers start.
- **Sidecar** : A helper container that runs alongside the app for the life of the Pod.
- **emptyDir** : A scratch volume created with the Pod and removed with it.
- **Network namespace** : The isolated network stack that all containers in a Pod share.
- **Adapter** : A helper that reshapes output into a format others expect.
- **Ambassador** : A helper that proxies connections on behalf of the app.
- **CrashLoopBackOff** : A container keeps exiting and the kubelet waits longer between restarts.

## 📝 Practice Questions

**Question 1.** How do you declare a native sidecar container?

A) Add `sidecar: true` to an entry in `containers`  
B) Add `restartPolicy: Always` to an entry in `initContainers`  
C) Add a separate `sidecarContainers` list next to `containers` in the Pod spec  
D) Set `restartPolicy: Sidecar` on the Pod  

**Answer: B**  
Explanation: A native sidecar is an init container with its own `restartPolicy: Always`. The other fields do not exist.

---

**Question 2.** A Pod has two init containers and shows `Init:1/2`. What does this mean?

A) One init container succeeded and the second has not finished  
B) One init container failed permanently  
C) One of two app containers is ready  
D) Both init containers run in parallel and one is slow  

**Answer: A**  
Explanation: Init containers run sequentially, and the number shows how many have completed.

---

**Question 3.** Container A and container B are in the same Pod. A serves HTTP on port 8080. How does B reach it?

A) Through a NodePort Service only  
B) By using the container name as a DNS name  
C) By using the node's IP address  
D) By connecting to `localhost:8080`  

**Answer: D**  
Explanation: Containers in a Pod share one network namespace, so `localhost` works. Container names are not DNS names.

---

**Question 4.** A Job never completes because its log-shipper in `containers` runs forever. What is the best fix?

A) Set `completions: 0`  
B) Set `backoffLimit: 0`  
C) Move the log-shipper to `initContainers` with `restartPolicy: Always`  
D) Set the `restartPolicy` of the Job template to `Always` so that the helper is restarted  

**Answer: C**  
Explanation: Sidecars do not block Job completion. `Always` is not allowed for a Job's Pod.

---

**Question 5.** A multi-container Pod is in `CrashLoopBackOff`. You need the output of the crashed instance of container `api`. Which command?

A) `kubectl logs mypod`  
B) `kubectl logs mypod -c api --previous`  
C) `kubectl exec mypod -c api -- dmesg`  
D) `kubectl get pod mypod -o yaml --previous`  

**Answer: B**  
Explanation: `--previous` prints the logs of the earlier instance, and `-c` selects the container.
