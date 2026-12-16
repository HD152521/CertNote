# Day 5 - Final Checklist

## 📌 Key Takeaways

- CKAD is a 2-hour, performance-based exam with 15-20 tasks; the pass mark is 66%.
- The fee is US$445 including one retake, and the certification is valid for 2 years.
- Exam tasks come in English, Japanese or Simplified Chinese. Korean is not offered.
- Allowed documentation: kubernetes.io/docs, kubernetes.io/blog and helm.sh/docs.
- Speed comes from generators, `-n`, and verifying each task once.

## Exam facts

| Item | Value |
|---|---|
| Format | hands-on tasks on live clusters (Kubernetes v1.37) |
| Time | 2 hours |
| Tasks | 15-20 |
| Passing score | 66% |
| Price | US$445, one retake included |
| Validity | 2 years |
| Languages | English, Japanese, Simplified Chinese |

## Domains

| Domain | Weight |
|---|---|
| Application Environment, Configuration and Security | 25% |
| Application Design and Build | 20% |
| Application Deployment | 20% |
| Services and Networking | 20% |
| Application Observability and Maintenance | 15% |

## The exam environment

- Each task starts with an instruction to `ssh` to a designated host. Run `exit` when the task is done; nested SSH is not supported.
- On those hosts `kubectl` comes with the `k` alias and Bash completion, and `yq`, `curl`, `wget` and `man` are installed.
- Copy and paste in the Linux terminal are Ctrl+Shift+C and Ctrl+Shift+V.
- Check the current Linux Foundation instructions shortly before the exam, since details change.

## Speed kit

```bash
export do="--dry-run=client -o yaml"
export now="--force --grace-period=0"
```

```vim
set expandtab tabstop=2 shiftwidth=2
```

| Need | Command |
|---|---|
| Field names | `kubectl explain pod.spec.containers --recursive` |
| Pod | `k run p --image=nginx $do` |
| Deployment | `k create deploy d --image=nginx --replicas=3 $do` |
| Job / CronJob | `k create job` / `k create cronjob --schedule=` |
| Service | `k expose deploy d --port=80` |
| Ingress | `k create ingress i --rule="h/*=s:80"` |
| Config | `k create cm`, `k create secret generic` |
| Access | `k create sa`, `role`, `rolebinding`, `k auth can-i` |
| Change | `k set image`, `set env`, `set resources`, `rollout undo` |

There is no generator for NetworkPolicy, LimitRange or PersistentVolumeClaim. Know where their examples are in the documentation.

## Time plan

1. First pass: solve the tasks you know, note the hard ones.
2. Second pass: the longer tasks, highest weight first.
3. Last minutes: verify namespaces, names and running status.

- About 6-7 minutes per task is the average. Leave a task that passes 10 minutes.
- Partial work can count, so leave correct parts in place.

![Do known tasks first, then long ones by weight, then check everything.](/diagrams/en/ckad-w4-time-plan.svg)

## Before you submit a task

- Right host and namespace?
- Exact names, labels, ports and image tags as written?
- Pods `Running` and ready, not just created?
- Requested files written to the stated path?
- Manifest saved where the task asks?

## Common traps

| Trap | Reminder |
|---|---|
| `command` versus `args` | `-- cmd` on `run` sets args; add `--command` to set the command |
| Editing a Pod | most fields are immutable; `k replace --force -f` recreates it |
| `port` versus `targetPort` | Service port versus container port |
| NetworkPolicy lists | separate items are OR, one item is AND |
| Env from a ConfigMap | needs a new Pod after changes |
| Old API versions | use `kubectl api-resources` and `explain` |

## Self-check by domain

Say the command or the YAML field from memory. If you cannot, revisit that day.

| Domain | Can you do this without notes? |
|---|---|
| Design and Build | build and tag an image; choose Deployment, DaemonSet, Job or CronJob; add an init or sidecar container; mount a PVC or `emptyDir` |
| Deployment | set the rolling update strategy; undo a rollout; split canary traffic by replica count; use `helm install`, `upgrade`, `rollback`; apply an overlay with `kubectl apply -k` |
| Environment and security | inject a ConfigMap and a Secret; set requests, limits and quota; bind a ServiceAccount; drop capabilities |
| Services and Networking | expose a workload; fix empty endpoints; write an Ingress; write a default-deny and an allow policy |
| Observability and Maintenance | add three kinds of probe; read logs with `-c` and `--previous`; use `kubectl top`; replace a deprecated `apiVersion` |

## The day before

- Run the system check offered by the exam provider on the machine you will use.
- Prepare a valid photo ID and a clear desk, following the current candidate instructions.
- Do one short timed set rather than learning something new.

## Hands-on Tasks

Allowed documentation: kubernetes.io/docs, kubernetes.io/blog, helm.sh/docs

### Task 1 — Speed drill

Within 5 minutes: a Deployment of 2 replicas, a Service for it, a ConfigMap injected as variables.

Solution:

```bash
k create ns drill
k -n drill create deploy d --image=nginx:1.27 --replicas=2
k -n drill expose deploy d --port=80
k -n drill create cm c --from-literal=A=1
k -n drill set env deploy/d --from=cm/c
```

Verify:

```bash
k -n drill get deploy,svc,endpointslices
k -n drill exec deploy/d -- printenv A
```

### Task 2 — Replace an immutable field

Change the command of a running Pod `p`.

Solution:

```bash
k get pod p -o yaml > p.yaml
# edit command in p.yaml
k replace --force -f p.yaml
```

Verify:

```bash
k get pod p -o jsonpath='{.spec.containers[0].command}'
```

## 📖 Glossary

- **performance-based** : Scored by the state you leave in the cluster, not by multiple choice.
- **retake** : A second attempt included in the exam purchase.
- **generator** : A command that writes a manifest for you.
- **context** : A kubeconfig entry selecting cluster, user and namespace.
- **immutable field** : A field that cannot be changed after creation.
- **partial credit** : Points for the parts of a task that are correct.

## 📝 Practice Questions

**Question 1.** What is the passing score of CKAD?

A) 60%  
B) 75%  
C) 66%  
D) 80%  

**Answer: C**  
Explanation: CKAD requires 66%. The other figures are not the CKAD pass mark.

---

**Question 2.** Which documentation site is allowed during CKAD in addition to kubernetes.io/docs and /blog?

A) helm.sh/docs  
B) falco.org/docs  
C) istio.io/latest/docs  
D) docs.docker.com  

**Answer: A**  
Explanation: CKAD allows the Helm documentation. Falco and Istio documentation belong to the CKS list, and Docker's site is not permitted.

---

**Question 3.** `kubectl run p --image=busybox -- sleep 3600` produces which field?

A) `command: ["sleep", "3600"]`  
B) `args: ["sleep", "3600"]`  
C) `entrypoint: ["sleep", "3600"]`  
D) `env: ["sleep", "3600"]`  

**Answer: B**  
Explanation: Without `--command`, the words after `--` become `args`. With it they become `command`. The other fields do not take this form.

---

**Question 4.** A task needs a change to a field that cannot be updated on a running Pod. What do you do?

A) Keep editing with `kubectl edit` until it is accepted  
B) Patch the node object that hosts the Pod  
C) Add the new value as an annotation on the Pod  
D) Export the manifest, change it and recreate the Pod  

**Answer: D**  
Explanation: Immutable fields need a new Pod, for instance with `kubectl replace --force -f`. Repeated edits are refused, and nodes and annotations do not change the spec.

---

**Question 5.** Which object has no imperative `kubectl create` generator?

A) ResourceQuota  
B) NetworkPolicy  
C) RoleBinding  
D) Ingress  

**Answer: B**  
Explanation: NetworkPolicy must be written in YAML. The other three have `create` subcommands.

---

**Question 6.** You have spent 12 minutes on one task and it still fails. What is the best move?

A) Keep going, since finishing it is worth more than the rest  
B) Delete what you made so that no wrong object is scored  
C) Note it, keep what works and continue with other tasks  
D) Restart the whole exam session from the beginning  

**Answer: C**  
Explanation: Other tasks may be quicker points. Correct parts may earn credit, so there is no reason to delete them, and the session cannot be restarted at will.

---

**Question 7.** Which command finds the fields under a Deployment's strategy without leaving the terminal?

A) `kubectl describe strategy deployment`  
B) `kubectl get strategy -o yaml`  
C) `kubectl api-versions deployment.spec`  
D) `kubectl explain deployment.spec.strategy`  

**Answer: D**  
Explanation: `explain` prints the schema documentation for the path. There is no strategy resource, and `api-versions` lists group versions.

---

**Question 8.** How do you begin work on a task in the current exam environment?

A) `ssh` to the host named in the task  
B) Run all tasks from the base system  
C) Create a new cluster with kubeadm first  
D) Switch with `su` to a root shell on the base node  

**Answer: A**  
Explanation: Each task states the host to connect to. The base system lacks the tools, and clusters are already prepared.

---

**Question 9.** A Pod is created but stays `0/1` ready. Is the task complete?

A) Yes, creating the object is all that is scored  
B) No, find out why it is not ready and fix it  
C) Yes, readiness is filled in after the exam ends  
D) No, but only the image tag can ever cause this  

**Answer: B**  
Explanation: Scoring checks the resulting state, so verify readiness with `describe` and `logs`. Probes, missing configuration and resources can all cause it, not only the tag.

---

**Question 10.** Which setting is the most helpful in vim for editing YAML?

A) `set wrap linebreak textwidth=80`  
B) `set number relativenumber cursorline`  
C) `set expandtab tabstop=2 shiftwidth=2`  
D) `set ignorecase smartcase incsearch`  

**Answer: C**  
Explanation: YAML rejects tab indentation, so expanding tabs to two spaces avoids errors. The other settings affect display or searching only.
