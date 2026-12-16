# Day 5 - Week 1 Review: Design and Build

## 📌 Key Takeaways

- Image: `command`/`args` in the Pod override `ENTRYPOINT`/`CMD`; build, tag and save with `docker` or `podman`.
- Workloads: Deployment, DaemonSet, Job and CronJob are chosen by how the work runs and ends.
- Pods: init containers prepare, sidecars (`restartPolicy: Always` in `initContainers`) assist.
- Storage: `emptyDir` follows the Pod, a PVC outlives it.
- Exam habit: generate YAML with `--dry-run=client -o yaml`, edit, apply, then verify.

## One-Page Recap

### Images and commands

| Need | How |
|---|---|
| Build and tag | `podman build -t repo/app:1.0 .` |
| Export | `podman save -o app.tar repo/app:1.0` |
| Override the start command | `command` (entrypoint), `args` (arguments) |
| Pull from a private registry | `imagePullSecrets` with a `docker-registry` Secret |

### Workloads

| Need | Resource | Key fields |
|---|---|---|
| Stateless replicas | Deployment | `replicas`, `selector`, `template` |
| One per node | DaemonSet | `tolerations`, `nodeSelector` |
| Run to completion | Job | `completions`, `parallelism`, `backoffLimit` |
| Scheduled | CronJob | `schedule`, `concurrencyPolicy`, `jobTemplate` |

### Multi-container and storage

| Need | How |
|---|---|
| Prepare before start | `initContainers` |
| Helper for the whole Pod life | init container with `restartPolicy: Always` |
| Share files | `emptyDir` mounted in both containers |
| Durable data | PVC referenced by `claimName` |

## Speed Habits for the Exam

```bash
export do="--dry-run=client -o yaml"
kubectl config set-context --current --namespace=NAMESPACE
kubectl explain cronjob.spec --recursive | less
kubectl get pod NAME -o yaml
```

- Switch to the context and namespace the task states before doing anything.
- Prefer `kubectl create`, `run`, `set` and `expose` over writing YAML from a blank file.
- After each task, verify with `get`, `describe` or `logs`. A created object is not necessarily a working one.
- `kubectl explain` lists field names without leaving the terminal.

![Set context and namespace, generate YAML, edit, apply, verify, then move to the next task.](/diagrams/en/ckad-w1-task-loop.svg)

### Order for a broken Pod

1. `kubectl get pod` for the status column.
2. `kubectl describe pod` for events and container states.
3. `kubectl logs` (add `-c` and `--previous` when needed).
4. `kubectl exec` to inspect from inside, once the container runs.

| Status | First thing to check |
|---|---|
| `ImagePullBackOff` | Image name, tag, pull secret |
| `CrashLoopBackOff` | Logs of the previous instance, command and args |
| `Pending` | Scheduling events, unbound PVC |
| `CreateContainerConfigError` | Referenced ConfigMap or Secret exists |
| `Init:Error` | Logs of the init container |

## Traps Worth Re-reading

| Trap | Truth |
|---|---|
| "`kubectl run` creates a Deployment" | It creates a single Pod |
| "`args` replaces the entrypoint" | `command` does; `args` replaces `CMD` |
| "Init containers run in parallel" | They run one by one |
| "`emptyDir` is lost on container crash" | It is lost only when the Pod goes away |
| "A PVC points to a PV by name in the Pod" | The Pod names only the PVC |
| "Scaling creates a new ReplicaSet" | Only template changes do |

## Mini Drill: Write These From Memory

```bash
kubectl run p --image=nginx:1.29 --port=80 $do
kubectl create deployment d --image=nginx:1.29 --replicas=3 $do
kubectl create job j --image=busybox:1.37 $do -- date
kubectl create cronjob c --image=busybox:1.37 --schedule="*/5 * * * *" $do -- date
```

- Add `--command` to `kubectl run` when the words after `--` must become `command`.
- For fields without a flag, look them up: `kubectl explain pod.spec.initContainers.restartPolicy`.
- A DaemonSet or a sidecar is an edit of generated YAML, so practise the editing keys of your terminal editor.
- Keep indentation at two spaces and avoid tabs; a tab makes the YAML invalid.

## Hands-on Tasks

Allowed reference: the pages under `kubernetes.io/docs/concepts/workloads` and `kubernetes.io/docs/concepts/storage`.

**Task 1.** In namespace `week1`, create a Deployment `api` (2 replicas, `nginx:1.29`) with an init container that writes `ready` into a shared volume served by nginx.

```bash
kubectl create ns week1
kubectl create deployment api -n week1 --image=nginx:1.29 --replicas=2 $do > api.yaml
```

```yaml
# under template.spec
      volumes:
      - name: html
        emptyDir: {}
      initContainers:
      - name: init
        image: busybox:1.37
        command: ["sh", "-c", "echo ready > /work/index.html"]
        volumeMounts:
        - {name: html, mountPath: /work}
# and on the nginx container
        volumeMounts:
        - {name: html, mountPath: /usr/share/nginx/html}
```

```bash
kubectl apply -f api.yaml
kubectl exec -n week1 deploy/api -- cat /usr/share/nginx/html/index.html   # ready
```

**Task 2.** Create a Job `sum` in `week1` that must succeed 4 times, 2 at a time, and gives up after 3 retries.

```bash
kubectl create job sum -n week1 --image=busybox:1.37 $do -- sh -c "echo 1" > sum.yaml
# add: completions: 4, parallelism: 2, backoffLimit: 3
kubectl apply -f sum.yaml
kubectl get job sum -n week1          # 4/4
```

**Task 3.** Create a PVC `cache` (200Mi, RWO, default class) and mount it at `/var/cache` in a Pod `keeper`.

```bash
kubectl run keeper -n week1 --image=busybox:1.37 $do --command -- sleep 3600 > keeper.yaml
# add the PVC manifest and a persistentVolumeClaim volume, then apply
kubectl apply -n week1 -f cache.yaml -f keeper.yaml
kubectl get pvc -n week1              # Bound
```

**Task 4.** Deploy a DaemonSet-style log agent in `week1` and check which nodes run it.

```bash
kubectl create deployment logger -n week1 --image=busybox:1.37 $do -- sleep infinity > logger.yaml
# change kind to DaemonSet; remove replicas, strategy, status
kubectl apply -f logger.yaml
kubectl get pods -n week1 -l app=logger -o wide
kubectl get ds logger -n week1          # DESIRED equals the number of eligible nodes
```

### Before You Submit a Task

- The namespace matches the task text.
- Names, labels and images are spelled exactly as asked.
- `READY` is complete and `RESTARTS` is not climbing.
- Any file the task asks for exists at the given path and has content.

## 📖 Glossary

- **Declarative** : Describing the desired state in a manifest and letting controllers reach it.
- **Imperative** : Creating or changing objects directly with a command.
- **Dry run** : Previewing an object without storing it.
- **Sidecar** : A restartable init container that runs beside the app.
- **PVC** : A request for persistent storage made by a user.
- **Context** : A saved combination of cluster, user and namespace.

## 📝 Practice Questions

**Question 1.** Which command creates a Deployment manifest file without creating anything in the cluster?

A) `kubectl create deployment a --image=nginx --dry-run=client -o yaml > a.yaml`  
B) `kubectl apply deployment a --image=nginx --replicas=1 --output-only=true -o yaml > a.yaml`  
C) `kubectl get deployment a --dry-run -o yaml > a.yaml`  
D) `kubectl run deployment a --image=nginx -o yaml > a.yaml`  

**Answer: A**  
Explanation: `--dry-run=client -o yaml` prints the object without sending it to be stored. The other forms are invalid or create a Pod.

---

**Question 2.** A Pod shows `CreateContainerConfigError`. What is the most likely cause?

A) The image tag does not exist  
B) The application exits with code 1  
C) A referenced ConfigMap or Secret is missing  
D) The node has no free CPU  

**Answer: C**  
Explanation: The kubelet cannot build the container configuration, typically because a referenced object or key is absent. A wrong tag shows as a pull error.

---

**Question 3.** An app needs a config file downloaded before it starts, and nothing else afterwards. Which mechanism fits?

A) A CronJob  
B) A sidecar with `restartPolicy: Always`  
C) A DaemonSet  
D) A regular init container  

**Answer: D**  
Explanation: One-time preparation before start is exactly what an init container does. A sidecar would keep running without need.

---

**Question 4.** Which field sets how many Pods of a Job may run at the same time?

A) `completions`  
B) `parallelism`  
C) `replicas`  
D) `backoffLimit`  

**Answer: B**  
Explanation: `parallelism` limits concurrency; `completions` is the number of successes required.

---

**Question 5.** In a Pod spec, which field replaces the image's `ENTRYPOINT`?

A) `args`  
B) `entrypoint`  
C) `command`  
D) `cmd`  

**Answer: C**  
Explanation: `command` maps to `ENTRYPOINT` and `args` maps to `CMD`.

---

**Question 6.** A PVC requests `ReadWriteMany`, but the only PV offers `ReadWriteOnce`. What happens?

A) It binds right away, and every write made from a second node fails later at run time  
B) It stays `Pending`, unless a matching volume can be provisioned  
C) The PV is converted to `ReadWriteMany`  
D) The PVC is deleted automatically  

**Answer: B**  
Explanation: Binding requires a volume that satisfies the requested access modes. Otherwise the claim waits.

---

**Question 7.** You must run a command inside the second container `proxy` of a running Pod `web`. Which form is right?

A) `kubectl exec web -c proxy -- ps`  
B) `kubectl exec proxy -- ps`  
C) `kubectl exec web/proxy -- ps`  
D) `kubectl run web -c proxy -- ps`  

**Answer: A**  
Explanation: `exec` takes the Pod name, `-c` selects the container, and the command follows `--`.

---

**Question 8.** A CronJob has `schedule: "30 3 * * 1"`. When does it run?

A) Every 30 minutes on day 1 of the month  
B) At 03:30 on the first day of every month  
C) At 30:03 every week  
D) At 03:30 every Monday  

**Answer: D**  
Explanation: The fields are minute, hour, day of month, month, day of week; 1 is Monday.

---

**Question 9.** A DaemonSet Pod is missing only on the control-plane node. Which change places it there?

A) Increase `replicas`  
B) Add a matching toleration to the Pod template  
C) Set `parallelism: 1`  
D) Change `restartPolicy` to `OnFailure`  

**Answer: B**  
Explanation: Control-plane nodes usually carry a `NoSchedule` taint; a toleration allows scheduling there. A DaemonSet has no `replicas`.

---

**Question 10.** Which statement about two containers in one Pod is correct?

A) Each has its own IP address  
B) They may run on different nodes  
C) They share the Pod's IP address and port space  
D) They share the same root file system by default  

**Answer: C**  
Explanation: One Pod has one network namespace. File systems are separate unless a volume is shared.
