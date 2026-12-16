# Day 2 - Workload Resources: Deployment, DaemonSet, Job, CronJob

## 📌 Key Takeaways

- Pick the controller by the shape of the work: long-running replicas (Deployment), one per node (DaemonSet), run to completion (Job), on a schedule (CronJob).
- A Deployment manages ReplicaSets, and a ReplicaSet keeps the requested number of Pods.
- A Job's Pod template allows only `restartPolicy: Never` or `OnFailure`.
- `kubectl create` can generate Deployments, Jobs and CronJobs; for a DaemonSet, edit a generated Deployment manifest.
- `kubectl create job NAME --from=cronjob/NAME` runs a CronJob immediately, which is the quickest way to test it.

## Choosing a Controller

| Resource | Use it for | Pod count |
|---|---|---|
| Deployment | Stateless services that can be updated in rolling fashion | `replicas` |
| StatefulSet | Stable names and per-replica storage | `replicas`, ordered |
| DaemonSet | Node agents such as log collectors | One per matching node |
| Job | Batch work that must finish | `completions` / `parallelism` |
| CronJob | Scheduled batch work | Creates Jobs |

Bare Pods are not rescheduled when their node fails. Use a controller unless the task asks for a plain Pod.

![Long-running replicas, one per node, run to completion and scheduled work each map to a controller.](/diagrams/en/ckad-w1-controller-choice.svg)

## Deployment

```bash
kubectl create deployment web --image=nginx:1.29 --replicas=3 --dry-run=client -o yaml > web.yaml
kubectl apply -f web.yaml
kubectl scale deployment web --replicas=5
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: nginx
        image: nginx:1.29
```

- `spec.selector` must match the template labels, and it cannot be changed after creation.
- Only a change under `spec.template` creates a new ReplicaSet. Changing `replicas` alone does not.
- Deployment Pods use `restartPolicy: Always`.

## DaemonSet

There is no `kubectl create daemonset`. Generate a Deployment, then change `kind` and remove the fields a DaemonSet does not have (`replicas`, `strategy`, `status`).

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-agent
spec:
  selector:
    matchLabels:
      app: log-agent
  template:
    metadata:
      labels:
        app: log-agent
    spec:
      tolerations:
      - key: node-role.kubernetes.io/control-plane
        operator: Exists
        effect: NoSchedule
      containers:
      - name: agent
        image: busybox:1.37
        command: ["sh", "-c", "sleep infinity"]
```

- Without the toleration, the Pod is not placed on tainted control-plane nodes.
- Restrict target nodes with `nodeSelector` or node affinity.
- `updateStrategy` is `RollingUpdate` (default) or `OnDelete`.

## Job

```bash
kubectl create job pi --image=perl:5.34 -- perl -Mbignum=bpi -wle "print bpi(200)"
```

| Field | Meaning | Default |
|---|---|---|
| `completions` | Successful Pods needed | 1 |
| `parallelism` | Pods running at once | 1 |
| `backoffLimit` | Retries before the Job fails | 6 |
| `activeDeadlineSeconds` | Time limit for the whole Job | none |
| `ttlSecondsAfterFinished` | Delete the finished Job after this time | none |

- `activeDeadlineSeconds` wins over `backoffLimit`: once the deadline passes, the Job fails.
- `OnFailure` restarts the container inside the same Pod; `Never` creates a new Pod for each attempt, which keeps failed Pods and their logs.

## CronJob

```bash
kubectl create cronjob backup --image=busybox:1.37 --schedule="0 2 * * *" -- sh -c "date"
kubectl create job backup-test --from=cronjob/backup
```

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: backup
spec:
  schedule: "0 2 * * *"
  timeZone: "Etc/UTC"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
          - name: backup
            image: busybox:1.37
            command: ["sh", "-c", "date"]
```

- The five schedule fields are minute, hour, day of month, month, day of week. `*/5 * * * *` means every 5 minutes.
- `concurrencyPolicy`: `Allow` (default), `Forbid` (skip the new run), `Replace` (stop the old Job first).
- `suspend: true` pauses future runs. `startingDeadlineSeconds` limits how late a missed run may start.
- Watch the nesting: Job settings go under `jobTemplate.spec`, Pod settings under `jobTemplate.spec.template.spec`.

## Reading and Changing Running Workloads

```bash
kubectl get deploy,rs,ds,job,cronjob -n NS
kubectl get pods -l app=web -n NS --show-labels
kubectl set image deploy/web nginx=nginx:1.29
kubectl set resources deploy/web --requests=cpu=100m,memory=64Mi
kubectl set env deploy/web LOG_LEVEL=debug
kubectl edit deploy web
```

- `edit` and `set` change the live object. Save the manifest first when the task asks for a file: `kubectl get deploy web -o yaml > web.yaml`.
- Labels decide ownership. If you add a matching label to a stray Pod, the ReplicaSet may delete a Pod to keep its count.

## Job and CronJob Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| `restartPolicy: Unsupported value` | `Always` in a Job template | Use `Never` or `OnFailure` |
| Job keeps creating Pods | The command always fails | Read logs, fix it, recreate the Job |
| Job fields cannot be changed | Most of the Pod template is immutable | Delete and recreate |
| CronJob never runs | `suspend: true` or a wrong schedule | Check `kubectl get cronjob` |

```bash
kubectl delete job count
kubectl get jobs --watch
kubectl logs -l job-name=count
```

- Pods of a Job carry the label `job-name`, which makes their logs easy to select.
- Deleting a Job also deletes its Pods by default.

## Hands-on Tasks

Allowed reference: the "Deployments", "Jobs" and "CronJob" pages under `kubernetes.io/docs/concepts/workloads`.

**Task 1.** In namespace `batch`, create a Job `count` using `busybox:1.37` that needs 6 successful runs with 2 in parallel.

```bash
kubectl create ns batch
kubectl create job count -n batch --image=busybox:1.37 --dry-run=client -o yaml -- sh -c "echo ok" > job.yaml
# add under spec:
#   completions: 6
#   parallelism: 2
kubectl apply -f job.yaml
# verify
kubectl get job count -n batch
```

**Task 2.** Create a CronJob `ping` that runs every 10 minutes, does not overlap, and trigger it once by hand.

```bash
kubectl create cronjob ping --image=busybox:1.37 --schedule="*/10 * * * *" -- date
kubectl patch cronjob ping -p '{"spec":{"concurrencyPolicy":"Forbid"}}'
kubectl create job ping-now --from=cronjob/ping
# verify
kubectl get cronjob ping -o jsonpath='{.spec.concurrencyPolicy}'
kubectl logs job/ping-now
```

**Task 3.** Run `busybox:1.37` with `sleep infinity` on every worker node.

```bash
kubectl create deployment agent --image=busybox:1.37 --dry-run=client -o yaml -- sleep infinity > ds.yaml
# change kind to DaemonSet, delete replicas, strategy and status
kubectl apply -f ds.yaml
# verify
kubectl get daemonset agent
kubectl get pods -l app=agent -o wide
```

**Task 4.** Make a CronJob `clean` that runs every hour, keeps 1 successful and 2 failed Jobs, and stops any run that takes more than 100 seconds.

```bash
kubectl create cronjob clean --image=busybox:1.37 --schedule="0 * * * *" \
  --dry-run=client -o yaml -- date > clean.yaml
```

```yaml
# edit under spec
  successfulJobsHistoryLimit: 1
  failedJobsHistoryLimit: 2
  jobTemplate:
    spec:
      activeDeadlineSeconds: 100
```

```bash
kubectl apply -f clean.yaml
kubectl get cronjob clean -o yaml | grep -E 'HistoryLimit|activeDeadline'
```

### Reading Schedules Quickly

| Schedule | Meaning |
|---|---|
| `0 * * * *` | Every hour on the hour |
| `*/15 * * * *` | Every 15 minutes |
| `0 0 * * 0` | Sunday at midnight |
| `0 9 1 * *` | 09:00 on the first day of each month |

- Without `timeZone`, the schedule follows the time zone of the kube-controller-manager.

## 📖 Glossary

- **Controller** : A loop that drives the actual state toward the declared state.
- **ReplicaSet** : Keeps a set number of identical Pods; normally managed by a Deployment.
- **DaemonSet** : Runs one Pod on each matching node.
- **Job** : Runs Pods until the required number finish successfully.
- **CronJob** : Creates Jobs according to a cron schedule.
- **backoffLimit** : How many failures a Job tolerates before it is marked failed.
- **Toleration** : Lets a Pod be scheduled onto a node that carries a matching taint.

## 📝 Practice Questions

**Question 1.** A report must run once and exit. Which `restartPolicy` values are valid in its Job template?

A) `Always` or `Never`  
B) `Always` or `OnFailure`  
C) `Never` or `OnFailure`  
D) `Always` only  

**Answer: C**  
Explanation: A Job's Pods must be able to terminate, so only `Never` and `OnFailure` are accepted.

---

**Question 2.** A CronJob run sometimes lasts longer than its interval, and two copies must never run together. Which setting fits?

A) `concurrencyPolicy: Forbid`  
B) `parallelism: 1`  
C) `backoffLimit: 0`  
D) `startingDeadlineSeconds: 0`  

**Answer: A**  
Explanation: `Forbid` skips the new run while the previous Job is active. `parallelism` applies only inside one Job.

---

**Question 3.** What is the fastest way to test a CronJob named `sync` without waiting for the schedule?

A) `kubectl run sync --from=cronjob/sync`  
B) `kubectl rollout restart cronjob/sync --now`, then watch for Jobs  
C) `kubectl scale cronjob sync --replicas=1`  
D) `kubectl create job sync-test --from=cronjob/sync`  

**Answer: D**  
Explanation: `create job --from=cronjob/NAME` builds a Job from the CronJob's template right away.

---

**Question 4.** A log collector must run on every node, including newly added ones. Which resource is right?

A) Deployment with `replicas` equal to the node count  
B) DaemonSet  
C) StatefulSet  
D) Job with a large `parallelism`  

**Answer: B**  
Explanation: A DaemonSet places one Pod on each matching node and follows nodes as they join or leave.

---

**Question 5.** After `kubectl scale deployment web --replicas=5`, how many new ReplicaSets are created?

A) None, because the Pod template did not change  
B) One, because the Deployment records every change to the replica count as a revision  
C) Two  
D) Five  

**Answer: A**  
Explanation: A new ReplicaSet appears only when `spec.template` changes. Scaling adjusts the current one.
