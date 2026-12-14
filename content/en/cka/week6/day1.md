# Day 1 - Time Management and kubectl Speed

## 📌 Key Takeaways

- The exam gives 2 hours for 15-20 performance-based tasks, so plan on roughly 6 to 8 minutes per task.
- Skip a task that stalls, note its number and come back. Points come from finished work, not effort.
- Generate YAML with `--dry-run=client -o yaml` instead of typing it.
- `k` with bash completion is already set up on the exam hosts.
- Always switch to the host named in the task, and verify the result before moving on.

## The Exam Environment

- Each task's infobox names a host. Connect with `ssh` and return with `exit`. Nested SSH is not supported.
- The base system does not have the exam tools, so work on the task hosts.
- `kubectl` with the `k` alias and completion, `yq`, `curl`, `wget` and man pages are available on the hosts.
- Use `sudo -i` for a root shell. Do not reboot the base node.
- In the Linux terminal, copy and paste with Ctrl+Shift+C and Ctrl+Shift+V.
- Allowed documentation includes `kubernetes.io/docs` and `/blog`, `helm.sh/docs` and `gateway-api.sigs.k8s.io`.
- The passing score is 66%, and the exam language is English, Japanese or Simplified Chinese.

## A Time Plan

| Phase | Time | Goal |
|---|---|---|
| First pass | about 80 minutes | Finish everything you know well |
| Second pass | about 30 minutes | Return to skipped tasks, heavier weights first |
| Final check | about 10 minutes | Re-verify names, namespaces and files |

- Read the whole task before typing. The required namespace, name and output file are often in the last lines.
- If you are stuck for several minutes, leave a safe partial state and move on.

![Time plan: first pass 80 minutes, second 30, check 10](/diagrams/en/cka-w6-time-plan.svg)

## Shell Setup in the First Minute

```bash
export do="--dry-run=client -o yaml"
export now="--grace-period=0 --force"
```

A small `~/.vimrc` makes YAML editing safer:

```
set tabstop=2
set shiftwidth=2
set expandtab
```

The variables exist only in the shell where you set them, so a new SSH session starts without them. Typing the flags out is often just as fast.

## Imperative Commands to Memorize

```bash
k run web --image=nginx --labels=app=web --port=80 $do > pod.yaml
k create deploy web --image=nginx --replicas=3 $do > deploy.yaml
k expose deploy web --name=web-svc --port=80 --target-port=80 --type=NodePort
k create cm app-cfg --from-literal=MODE=prod
k create secret generic db --from-literal=password=REPLACE_ME
k create sa deployer -n ci
k create role pod-reader --verb=get,list,watch --resource=pods -n ci
k create rolebinding rb --role=pod-reader --serviceaccount=ci:deployer -n ci
k create job once --image=busybox:1.28 -- echo hi
k create cronjob tick --image=busybox:1.28 --schedule="*/5 * * * *" -- date
k create ingress web --class=example --rule="shop.example.com/*=web-svc:80"
k autoscale deploy web --min=2 --max=5 --cpu=70%
```

### Fields without a flag

Generate the base object, then add fields. `kubectl explain` shows the structure without opening a browser:

```bash
k explain pod.spec.affinity.nodeAffinity
k explain deploy.spec.strategy --recursive
```

## Editing and Querying Fast

```bash
k edit deploy web
k set image deploy/web nginx=nginx:1.27
k set resources deploy/web --requests=cpu=100m,memory=128Mi
k scale deploy web --replicas=4
k replace --force -f pod.yaml
k config set-context --current --namespace=shop
```

```bash
k get pods -A --sort-by=.metadata.creationTimestamp
k get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="InternalIP")].address}'
k get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
```

- `replace --force` deletes and recreates, which is needed for immutable Pod fields.
- If you set a default namespace, set it back or pass `-n` explicitly on the next task.

> ⚠️ **Trap**: Correct YAML in the wrong namespace or on the wrong cluster scores nothing. Check the context first.

## Using the Documentation Efficiently

| You need | Search for in kubernetes.io |
|---|---|
| NetworkPolicy skeleton | "network policies" |
| PV and PVC example | "configure a pod to use a persistentvolume" |
| etcd backup | "operating etcd clusters" |
| Upgrade steps | "upgrading kubeadm clusters" |
| Affinity syntax | "assigning pods to nodes" |

- Search once, open the page, then find the example with the browser search.
- Copy the whole example block and edit names, labels and ports. Indentation errors come from retyping.
- Do not read conceptual text during the exam unless a task fails.

## Common Time Wasters

- Writing YAML that `kubectl create` could have generated.
- Waiting on `--watch` output after the answer is already visible.
- Fixing a second problem that the task never mentioned.
- Forgetting to leave a root shell or an SSH session before reading the next task.

## Speed Drill

Time yourself on this list and repeat it until it takes under five minutes.

1. Create a namespace `drill`.
2. Create a Deployment with 2 replicas and expose it.
3. Create a ConfigMap and a Secret from literals.
4. Create a ServiceAccount, a Role and a RoleBinding.
5. Create a CronJob that runs every five minutes.
6. Delete the namespace.

- Slow steps show which command syntax to practise next.
- Use `kubectl create TYPE --help` to recall flags; the examples at the top can be copied.

## Reading a Task

- Underline, mentally, every noun that has a name: namespace, object, label, image, file.
- Note words such as "without", "only" and "existing"; they change the solution.
- If the task says to keep an object, edit it instead of recreating it.

## Practising Without the Cluster Changing

- `kubectl apply --dry-run=server -f file.yaml` sends the object through API validation and admission without storing it.
- `kubectl diff -f file.yaml` shows what applying a file would change.
- Both are cheap ways to catch a wrong field name before it costs you a task.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/reference/kubectl/quick-reference/`.

### Task 1. Deployment and Service in under three minutes

In namespace `speed`, run 3 replicas of `nginx` named `front` and expose them as `front-svc` on port 80.

Solution:

```bash
k create ns speed
k create deploy front --image=nginx --replicas=3 -n speed
k expose deploy front --name=front-svc --port=80 -n speed
```

Verify:

```bash
k get deploy,svc,endpointslices -n speed
```

### Task 2. Pod with resources and an env variable

Create Pod `calc` with `busybox:1.28`, env `MODE=fast`, requests 100m CPU and 64Mi memory, running `sleep 3600`.

Solution:

```bash
k run calc --image=busybox:1.28 --env=MODE=fast $do --command -- sleep 3600 > calc.yaml
```

Add under the container:

```yaml
    resources:
      requests:
        cpu: 100m
        memory: 64Mi
```

```bash
k apply -f calc.yaml
```

Verify:

```bash
k get pod calc -o jsonpath='{.spec.containers[0].resources.requests}'
```

### Task 3. Write node names to a file

Save the names of all nodes, one per line, to `/tmp/nodes.txt`.

Solution:

```bash
k get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\n"}{end}' > /tmp/nodes.txt
```

Verify:

```bash
cat /tmp/nodes.txt
```

## 📖 Glossary

- **Imperative command** : a command that creates or changes objects directly.
- **Dry run** : a request that is processed without saving anything.
- **Alias** : a short name for a longer command.
- **jsonpath** : a query syntax for extracting fields from JSON output.
- **Context** : the cluster, user and namespace that `kubectl` currently uses.
- **kubectl explain** : a command that documents resource fields in the terminal.

## 📝 Practice Questions

**Question 1.** Which command produces a Deployment manifest without creating anything?

A) `kubectl create deploy web --image=nginx --save-config=true -o yaml`  
B) `kubectl get deploy web -o yaml --watch=false`  
C) `kubectl create deploy web --image=nginx --dry-run=client -o yaml`  
D) `kubectl apply deploy web --image=nginx --preview`  

**Answer: C**  
Explanation: `--dry-run=client` builds the object locally and `-o yaml` prints it. Without dry run the object is created, `get` needs an existing object, and the last command is not valid.

---

**Question 2.** A task has taken ten minutes and you still see errors. What is the best strategy?

A) Stay until it works, because partial work is always worth nothing  
B) Leave it, note the number and finish other tasks before returning  
C) Delete the namespace and start the whole task again from scratch  
D) Reboot the base node to get a clean environment for the task  

**Answer: B**  
Explanation: Time is limited and other tasks may be quick points. Deleting a namespace can destroy objects the task depends on, and rebooting the base node is forbidden.

---

**Question 3.** How do you move between the hosts named in different tasks?

A) Run `ssh` from the current task host straight into the host of the next task  
B) Use `kubectl cp` to send your files to the next host  
C) Change the kubeconfig on the base system for every task  
D) Type `exit` to return to the base system, then `ssh` to the next host  

**Answer: D**  
Explanation: Each task names a host, and nested SSH is not supported. The base system lacks the exam tools.

---

**Question 4.** You need to know which fields `nodeAffinity` accepts without leaving the terminal. Which command helps?

A) `kubectl explain pod.spec.affinity.nodeAffinity`  
B) `kubectl describe affinity node --all-namespaces --show-events=true`  
C) `kubectl get nodeaffinity -o yaml`  
D) `kubectl api-resources --field=nodeAffinity`  

**Answer: A**  
Explanation: `kubectl explain` documents fields of a resource path. Node affinity is not a resource, so the other commands fail.

---

**Question 5.** A task requires changing a field of a running Pod that cannot be updated in place. What is a fast option?

A) Run `kubectl edit` again with a larger timeout value  
B) Save the manifest, fix it and use `kubectl replace --force -f`  
C) Restart the kubelet so that the Pod reloads its specification  
D) Cordon the node and wait for the Pod to be rescheduled  

**Answer: B**  
Explanation: `replace --force` deletes and recreates the object with the new specification. Editing immutable fields is rejected, and kubelet restarts or cordoning do not change the Pod spec.
