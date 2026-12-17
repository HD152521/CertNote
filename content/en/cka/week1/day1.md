# Day 1 - Cluster Architecture, kubectl, and the Exam Environment

## New to Kubernetes?

A **container** is a box holding an app together with what it needs to run. A few boxes can be managed by hand, but with dozens spread over several servers, finding and restarting the dead ones takes all day. With **Kubernetes** you write down the state you want, such as "always 3 of this app", and it keeps things that way.

![Without Kubernetes a person restarts a crashed app; with it the declared number of copies is restored automatically](/diagrams/en/k8s-intro-why-narrow.svg)

A group of servers is a **cluster**. It is split into the part that decides (control plane) and the part that runs your apps (nodes). Apps run on nodes inside **Pods**, the smallest unit.

![Cluster layout: kubectl reaches the API server in the control plane, and the kubelet on each node runs Pods](/diagrams/en/k8s-intro-cluster-narrow.svg)

With this picture in mind, the rest of the lesson looks at each box in detail.

## 📌 Key Takeaways

- The **control plane** (kube-apiserver, etcd, kube-scheduler, kube-controller-manager) decides; **nodes** (kubelet, container runtime, kube-proxy) run the Pods.
- Every component talks through the **API server**, and only the API server reads and writes **etcd**.
- On a kubeadm cluster the control plane runs as **static Pods** defined in `/etc/kubernetes/manifests`; the kubelet itself is a systemd service.
- Generate YAML with `--dry-run=client -o yaml` and look up fields with `kubectl explain` instead of typing manifests from memory.
- The CKA is a 2-hour, performance-based exam with 15-20 tasks on Kubernetes v1.37; the passing score is 66%.

## How the Cluster Fits Together

### Control plane components

| Component | What it does | If it is down |
|---|---|---|
| kube-apiserver | Front end of the Kubernetes API; authenticates, authorizes, admits and stores objects | `kubectl` stops working; running containers keep running |
| etcd | Consistent key-value store holding all cluster data | The API server cannot read or write state |
| kube-scheduler | Picks a node for Pods that have none | New Pods stay `Pending` |
| kube-controller-manager | Runs controllers (Node, Job, EndpointSlice, ServiceAccount and others) | Desired state is no longer reconciled, for example replicas are not replaced |
| cloud-controller-manager | Cloud-provider logic (nodes, routes, load balancers) | Only present on cloud-integrated clusters |

### Node components

| Component | What it does |
|---|---|
| kubelet | Agent on each node; makes sure the containers in assigned PodSpecs are running and healthy |
| Container runtime | Runs containers through the Container Runtime Interface (containerd, CRI-O) |
| kube-proxy | Maintains node network rules that implement Services; optional if the network plugin provides its own proxying |

Cluster **add-ons** such as CoreDNS and the CNI plugin run as ordinary workloads, usually in `kube-system` or a namespace of their own.

### What happens when you create a Deployment

1. `kubectl` sends the object to the API server, which authenticates, authorizes, runs admission and stores it in etcd.
2. The Deployment controller creates a ReplicaSet; the ReplicaSet controller creates Pods.
3. The scheduler assigns each Pod a node.
4. The kubelet on that node asks the runtime to start the containers and reports status back.

This chain is also your troubleshooting order: find the first link that did not happen.

![Flow of a Deployment passing through the API server, controllers, scheduler and kubelet](/diagrams/en/cka-w1-deployment-chain.svg)

## kubectl That Pays Off in the Exam

### Contexts, namespaces and discovery

```bash
kubectl config get-contexts
kubectl config use-context <context>
kubectl config set-context --current --namespace=dev

kubectl api-resources --namespaced=false
kubectl explain pod.spec.containers.resources
kubectl explain deployment.spec --recursive
```

### Imperative commands and generated YAML

```bash
kubectl run web --image=nginx --dry-run=client -o yaml > pod.yaml
kubectl create deployment web --image=nginx --replicas=3 --dry-run=client -o yaml > deploy.yaml
kubectl expose deployment web --port=80 --target-port=80
```

### Reading the cluster

| Goal | Command |
|---|---|
| Wide listing with node and IP | `kubectl get pods -A -o wide` |
| Events and conditions of one object | `kubectl describe pod <name>` |
| Recent events, oldest first | `kubectl get events --sort-by=.metadata.creationTimestamp` |
| Sort or extract fields | `kubectl get pods --sort-by=.metadata.name -o jsonpath='{.items[*].metadata.name}'` |
| Previous container's logs | `kubectl logs <pod> --previous` |

### Looking at a kubeadm node

```bash
ls /etc/kubernetes/manifests      # static Pod manifests of the control plane
systemctl status kubelet
journalctl -u kubelet -f
sudo crictl ps -a                 # containers, even when the API server is down
```

## The Exam Environment

- You work in a remote desktop inside the PSI Secure Browser. Each task names a **host to SSH into**; when you finish, `exit` back to the base system. Nested SSH is not supported.
- The task hosts have `kubectl` with the `k` alias and Bash completion, plus `yq`, `curl`, `wget` and man pages. Use `sudo -i` for root.
- In the terminal, copy and paste are **Ctrl+Shift+C / Ctrl+Shift+V**. Use Ctrl+Alt+W instead of Ctrl+W, and do not reboot the base node.
- Allowed documentation: `kubernetes.io/docs`, `kubernetes.io/blog`, `helm.sh/docs` and `gateway-api.sigs.k8s.io`.
- Exam tasks are offered in English, Japanese and Simplified Chinese, not Korean.

| Domain | Weight |
|---|---|
| Troubleshooting | 30% |
| Cluster Architecture, Installation and Configuration | 25% |
| Services and Networking | 20% |
| Workloads and Scheduling | 15% |
| Storage | 10% |

The exam costs US$445 with one retake included, and the certification is valid for 2 years.

## Working Faster and Reading Output

### A small shell setup

The `k` alias and completion are already configured on the exam hosts. A variable for the dry-run flags saves repeated typing, and you set it again after each SSH.

```bash
export do='--dry-run=client -o yaml'
k run web --image=nginx $do > pod.yaml
k create job hello --image=busybox $do -- echo hello > job.yaml
k create cronjob tick --image=busybox --schedule='*/5 * * * *' $do -- date > cron.yaml
```

Indent pasted YAML safely in vim with `:set paste` before pasting, and use two spaces per level.

### Labels, selectors and custom columns

```bash
kubectl get pods --show-labels
kubectl get pods -l app=web,tier!=cache
kubectl get pods -A --field-selector status.phase!=Running
kubectl label pod web env=prod --overwrite
kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,IMAGE:.spec.containers[*].image
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.nodeInfo.kubeletVersion}{"\n"}{end}'
```

### How one request is processed

| Stage | Question it answers | Typical failure |
|---|---|---|
| Authentication | Who is calling? | `Unauthorized` |
| Authorization | May this user do this? | `Forbidden` |
| Admission | Should the object be changed or rejected? | Webhook or quota error message |
| Validation and storage | Is the object well formed? | `Invalid` with a field path |

The error text tells you which stage rejected the request, so read it before changing anything.

### Reading a task

- Note the **host**, the **namespace**, the exact **object names** and any file path to write to.
- Do only what is asked; extra objects can break the grading check.
- Always finish with a command that shows the result.

## Hands-on Tasks

Docs to open: Concepts > Cluster Architecture, and Reference > kubectl Quick Reference.

### Task 1: Generate and adjust a Deployment

In namespace `shop`, create a Deployment `front` with image `nginx:1.29`, 3 replicas, and container port 80.

```bash
kubectl create namespace shop
kubectl -n shop create deployment front --image=nginx:1.29 --replicas=3 --port=80
```

Verify:

```bash
kubectl -n shop get deploy front -o wide
```

### Task 2: List Pods sorted by restart count

Write all Pods in every namespace, sorted by the restart count of the first container, to `/tmp/restarts.txt`.

```bash
kubectl get pods -A --sort-by=.status.containerStatuses[0].restartCount > /tmp/restarts.txt
```

Verify:

```bash
tail -n 5 /tmp/restarts.txt
```

### Task 3: Create a static Pod

On a node, run a static Pod named `static-web` with image `nginx`.

```bash
sudo -i
grep staticPodPath /var/lib/kubelet/config.yaml
kubectl run static-web --image=nginx --dry-run=client -o yaml > /etc/kubernetes/manifests/static-web.yaml
```

Verify (the mirror Pod name ends with the node name):

```bash
kubectl get pods -A | grep static-web
```

A worker node may not have `kubectl` credentials. In that case create the YAML where `kubectl` works and copy it over.

## 📖 Glossary

- **Control plane** : The components that hold cluster state and make decisions.
- **kubelet** : The node agent that starts and watches the containers of its Pods.
- **Static Pod** : A Pod the kubelet runs directly from a manifest file, without the scheduler.
- **Mirror Pod** : The read-only API object that represents a static Pod.
- **Context** : A saved combination of cluster, user and namespace in a kubeconfig.
- **CRI** : The interface between the kubelet and a container runtime.
- **Add-on** : A cluster feature such as DNS delivered as ordinary workloads.

## 📝 Practice Questions

**Question 1.** A new Pod stays `Pending` and `kubectl describe` shows no scheduling event at all. Which component should you check first?

A) kube-proxy  
B) kube-scheduler  
C) CoreDNS  
D) cloud-controller-manager  

**Answer: B**  
Explanation: The scheduler assigns nodes and records events such as `FailedScheduling`. A Pod with no node and no event at all usually means the scheduler is not running. kube-proxy and CoreDNS matter only after Pods run.

---

**Question 2.** On a kubeadm control plane node, where do you look for the definition of the kube-apiserver?

A) `/etc/systemd/system/kube-apiserver.service`  
B) A Deployment named `kube-apiserver` in `kube-system`  
C) `/var/lib/kubelet/config.yaml`  
D) `/etc/kubernetes/manifests/kube-apiserver.yaml`  

**Answer: D**  
Explanation: kubeadm runs the control plane as static Pods, so the kubelet reads the manifest from the static Pod directory. The kubelet configuration file only says where that directory is.

---

**Question 3.** Which command creates a manifest for a Pod without creating the object in the cluster?

A) `kubectl run web --image=nginx --dry-run=client -o yaml`  
B) `kubectl run web --image=nginx --output=manifest`  
C) `kubectl explain pod web --image=nginx -o yaml`  
D) `kubectl apply web --image=nginx --template`  

**Answer: A**  
Explanation: `--dry-run=client` prints the object that would be sent and `-o yaml` formats it. `kubectl explain` only documents fields and the other options do not exist.

---

**Question 4.** The API server is unreachable and you need to see whether the etcd container is running on the control plane node. What do you use?

A) `kubectl get pods -n kube-system`  
B) `kubectl logs etcd -n kube-system`  
C) `sudo crictl ps -a`  
D) `systemctl status etcd` on every kubeadm cluster  

**Answer: C**  
Explanation: `crictl` talks directly to the container runtime, so it works without the API server. Both `kubectl` commands need the API, and a kubeadm stacked etcd is a static Pod rather than a systemd unit.

---

**Question 5.** What should you do after finishing an exam task that required connecting to a task host?

A) Reboot the base node to reset the shell  
B) SSH from that host directly into the next one  
C) Keep the session and change the context only  
D) Exit back to the base system before the next task  

**Answer: D**  
Explanation: Each task names its own host, and nested SSH is not supported, so you exit back to the base system first. Rebooting the base node can leave the exam environment unusable.
