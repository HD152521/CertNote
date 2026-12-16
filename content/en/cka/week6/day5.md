# Day 5 - Final Checklist

## 📌 Key Takeaways

- Know the facts: performance-based, 2 hours, 15-20 tasks, Kubernetes v1.37, passing score 66%.
- The fee is US$445 with one retake, and the certification is valid for 2 years.
- Weights: Troubleshooting 30, Cluster Architecture 25, Services and Networking 20, Workloads and Scheduling 15, Storage 10.
- On the day, check the host and namespace of every task and verify each result.
- Stop learning new topics the night before; rehearse commands you already know.

## Domain Checklist

### Troubleshooting (30%)

- Recover a `NotReady` node: kubelet, containerd, configuration files.
- Fix static Pod manifests and read them with `crictl` when the API is down.
- Use `kubectl logs --previous`, events and `kubectl top`.
- Trace Service failures through EndpointSlices, DNS, kube-proxy and CNI.

### Cluster Architecture, Installation and Configuration (25%)

- Create Roles, ClusterRoles and bindings, and test with `kubectl auth can-i`.
- Install with kubeadm, upgrade control plane then workers, and back up and restore etcd.
- Know the HA control plane topologies, the CRI, CNI and CSI interfaces, and how CRDs and operators work.
- Install and upgrade with Helm, and apply Kustomize overlays.

### Services and Networking (20%)

- Services of type ClusterIP, NodePort and LoadBalancer.
- CoreDNS, NetworkPolicy, Ingress and Gateway API.

### Workloads and Scheduling (15%)

- Deployments with rolling update and rollback, ConfigMaps and Secrets.
- Requests, limits, affinity, taints, tolerations and autoscaling.

### Storage (10%)

- PV, PVC, access modes, reclaim policies, StorageClass and dynamic provisioning.

## The Week Before

| Day | Action |
|---|---|
| 7 to 4 days before | One full practice run and review of failures |
| 3 to 2 days before | Targeted drills on weak domains |
| Day before | Light command review, check ID and system requirements, sleep |

- Run the system check for your computer, webcam, microphone and network in advance.
- Read the current candidate handbook and the exam instructions, since rules can change.

## Exam-Day Routine

1. Read the task fully and note the host.
2. `ssh` to the host and check the context if the task involves several.
3. Do the change.
4. Verify with a command that shows the requirement.
5. `exit` and move on.

![Read the task, connect, make the change, verify it, then exit and move on.](/diagrams/en/cka-w6-exam-routine.svg)

```bash
kubectl config current-context
kubectl get all -n TARGET_NS
kubectl describe RESOURCE NAME -n TARGET_NS
```

## Last-Minute Command Card

```bash
k run x --image=nginx $do
k create deploy x --image=nginx $do
k expose deploy x --port=80
k create role r --verb=get --resource=pods
k drain NODE --ignore-daemonsets --delete-emptydir-data
k rollout undo deploy/x
k top pods --sort-by=cpu
journalctl -u kubelet
crictl ps -a
etcdutl snapshot restore /opt/snap.db --data-dir /var/lib/etcd-restored
```

- Stop the API server before an etcd restore, then point the etcd static Pod's data `hostPath` at the new directory.

## Commands You Should Type Without Thinking

| Goal | Command |
|---|---|
| Switch namespace | `kubectl config set-context --current --namespace=NAME` |
| Why is it Pending | `kubectl describe pod NAME` |
| Who may do what | `kubectl auth can-i --list --as=USER` |
| Field reference | `kubectl explain RESOURCE.FIELD` |
| Force recreate | `kubectl replace --force -f FILE` |
| Node maintenance | `kubectl drain` and `kubectl uncordon` |
| Certificates | `kubeadm certs check-expiration` |
| Runtime view | `crictl ps -a` |

## If Something Goes Wrong

- A terminal or connection problem: tell the proctor through the exam chat and do not close the exam window.
- A broken task environment: reread the task, confirm the host, then move on and return later.
- A command you cannot remember: use `kubectl COMMAND --help`, which shows examples.
- Running out of time: finish partial steps that are graded on their own, such as creating the namespace or object with the correct name.

## Areas People Often Skip

- Reading `kubectl describe` events to the end, where the real cause usually is.
- Checking PodDisruptionBudgets when a drain hangs.
- Confirming `allowVolumeExpansion` before trying to grow a claim.
- Checking the Gateway and HTTPRoute status conditions after applying them.
- Remembering that static Pods are changed through files, not through `kubectl`.

## After the Exam

- Results are sent after grading, so do not rely on a score shown at submission.
- Keep your notes on weak areas; they are the starting point for CKS, which requires having passed CKA.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/reference/kubectl/quick-reference/` and `kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/`.

### Task 1. Ten-minute warm-up

Create a namespace `final`, a Deployment `ok` with 2 replicas, and a ClusterIP Service.

Solution:

```bash
k create ns final
k create deploy ok --image=nginx --replicas=2 -n final
k expose deploy ok --port=80 -n final
```

Verify:

```bash
k get endpointslices -n final
```

### Task 2. Restore rehearsal

Restore a snapshot into `/var/lib/etcd-restored` and switch etcd to it.

Solution:

```bash
sudo -i
mkdir -p /root/manifests
# stop the API server and etcd first
mv /etc/kubernetes/manifests/{kube-apiserver,etcd}.yaml /root/manifests/
etcdutl snapshot restore /opt/snap.db --data-dir /var/lib/etcd-restored
vi /root/manifests/etcd.yaml
```

```yaml
  volumes:
  - hostPath:
      path: /var/lib/etcd-restored
      type: DirectoryOrCreate
    name: etcd-data
```

Then move the manifests back:

```bash
mv /root/manifests/*.yaml /etc/kubernetes/manifests/
```

Verify:

```bash
crictl ps | grep etcd
kubectl get nodes
```

Practice this only on a disposable cluster.

### Task 3. Clean up practice objects

Solution:

```bash
k delete ns final
```

Verify:

```bash
k get ns final
```

## 📖 Glossary

- **Performance-based exam** : an exam scored by the state you produce in a live environment.
- **Retake** : a second attempt included with the exam purchase.
- **Candidate handbook** : the official rules for taking the exam.
- **Context** : the cluster and user that `kubectl` currently targets.
- **Data directory** : the folder where etcd stores its database.
- **Version skew** : the permitted difference between component versions.

## 📝 Practice Questions

**Question 1.** What is the passing score of the CKA exam?

A) 66%  
B) 67%  
C) 70%  
D) 75%  

**Answer: A**  
Explanation: CKA passes at 66%, as does CKAD. CKS requires 67%.

---

**Question 2.** Which domain carries the largest weight?

A) Storage  
B) Workloads and Scheduling  
C) Troubleshooting  
D) Services and Networking  

**Answer: C**  
Explanation: Troubleshooting is 30%, followed by Cluster Architecture at 25%, Services and Networking at 20%, Workloads and Scheduling at 15% and Storage at 10%.

---

**Question 3.** How long is the CKA certification valid?

A) 1 year  
B) 5 years  
C) It never expires  
D) 2 years  

**Answer: D**  
Explanation: The certification is valid for 2 years, after which you need to renew by passing again.

---

**Question 4.** After restoring an etcd snapshot into a new directory on a kubeadm cluster, what must you change?

A) The `--service-cluster-ip-range` flag of the API server  
B) The data `hostPath` volume in the etcd static Pod manifest  
C) The `clusterCIDR` setting of kube-proxy  
D) The image tag of the CoreDNS Deployment  

**Answer: B**  
Explanation: etcd must read the restored directory, so the volume path in its manifest has to point there. The network settings and CoreDNS are unrelated to where data is stored.

---

**Question 5.** Which is the best habit at the start of every task?

A) Read it fully and switch to the host it names  
B) Delete existing objects to begin from a clean state  
C) Edit the kubeconfig to use a single default namespace  
D) Type the YAML from memory before reading the details  

**Answer: A**  
Explanation: Work done on the wrong host or in the wrong namespace scores nothing. Deleting objects can break the task environment.

---

**Question 6.** Which documentation is allowed during the CKA exam in addition to kubernetes.io?

A) Any search engine result that mentions Kubernetes  
B) Personal notes and bookmarks brought from your computer  
C) Stack Overflow and public GitHub gists  
D) helm.sh/docs and gateway-api.sigs.k8s.io  

**Answer: D**  
Explanation: The allowed set is limited to listed official sites. Search results, personal notes and community sites are not permitted.

---

**Question 7.** In which language can you take the CKA exam tasks?

A) Korean, among other Asian languages  
B) English, Japanese or Simplified Chinese  
C) Only English, with no other option  
D) Any language through a built-in translator  

**Answer: B**  
Explanation: Tasks are offered in English, Japanese and Simplified Chinese. Korean is not available.

---

**Question 8.** Your task asks for a result in `/opt/result.txt`. What is the right way to finish it?

A) Leave the output on screen, since the grader reads your terminal history  
B) Save it under your home directory with a similar file name  
C) Write it to the exact path and then display the file to check it  
D) Write it on your local computer and attach it to the exam chat  

**Answer: C**  
Explanation: The result is checked at the stated location, so path and content must match exactly.

---

**Question 9.** Which activity is most useful the evening before the exam?

A) Learning a new service mesh from the beginning  
B) Running three full mock exams without sleeping  
C) Reinstalling your practice cluster with a different runtime  
D) A light review of familiar commands and an early night  

**Answer: D**  
Explanation: Rest and recall of familiar commands help more than new material or exhaustion.

---

**Question 10.** You finish all tasks with 15 minutes left. What should you do?

A) Re-run the verification commands for tasks you were unsure about  
B) Restart the control plane components to make sure they are fresh  
C) Delete the helper Pods, Services and namespaces in every task  
D) Submit immediately, since rechecking cannot change the score  

**Answer: A**  
Explanation: Rechecking catches wrong names or namespaces. Restarting components or deleting objects can undo correct work.
