# Day 4 - Full 17-Task Practice Run

## 📌 Key Takeaways

- Do all 17 tasks in one sitting of 2 hours, with only the allowed documentation open.
- The task mix follows the domain weights: troubleshooting and cluster architecture dominate.
- Mark every task as done, skipped or unsure, and use the leftover time on skipped ones.
- Grade by verification commands, not by memory of what you typed.
- This is a study set written for practice, not real exam content.

## Rules for the Run

- Set a 2-hour timer and do not pause.
- Use only `kubernetes.io/docs`, `kubernetes.io/blog`, `helm.sh/docs` and `gateway-api.sigs.k8s.io`.
- Aim for at least 12 correct of 17. The real exam passes at 66%, and its tasks do not all weigh the same.

## The Tasks

| No | Domain | Task |
|---|---|---|
| 1 | Troubleshooting | A node is `NotReady` because the kubelet is stopped. Restore it |
| 2 | Troubleshooting | The scheduler manifest has a wrong image tag. Fix it |
| 3 | Troubleshooting | A Service has no endpoints. Repair the selector |
| 4 | Troubleshooting | A Pod crash-loops. Save its previous log to `/tmp/p.log` |
| 5 | Troubleshooting | Write the name of the Pod with highest memory use in `shop` to `/tmp/mem.txt` |
| 6 | Architecture | Create a ClusterRole to list nodes and bind it to user `ann` |
| 7 | Architecture | Take an etcd snapshot to `/opt/etcd.db` |
| 8 | Architecture | Upgrade a worker node to the next patch release with kubeadm |
| 9 | Architecture | Install a Helm chart with 2 replicas in namespace `tools` |
| 10 | Architecture | Apply a Kustomize overlay directory |
| 11 | Networking | Expose Deployment `api` as a NodePort on port 80 |
| 12 | Networking | Allow ingress to `app=db` only from `app=api` |
| 13 | Networking | Create an Ingress for `a.example.com` to Service `api` |
| 14 | Workloads | Roll Deployment `web` back to its previous revision |
| 15 | Workloads | Run a Pod on a node labelled `disk=ssd` using affinity |
| 16 | Storage | Create a StorageClass with `WaitForFirstConsumer` |
| 17 | Storage | Expand a PVC from 1Gi to 2Gi |

## Review Method

- For every failed task, write one line with the symptom, the command that would have shown it and the fix.
- Group the lines by domain and compare them with the weights above.
- Redo only the failed tasks two days later from a clean cluster.

![Solve 17 tasks, grade with verification commands, log failures and redo them two days later.](/diagrams/en/cka-w6-mock-review-loop.svg)

## During the Run

- Keep a scratch list of task numbers with their state.

## Hands-on Tasks

Allowed documentation: the four sites above. Open the solutions only after the timer ends. They start with the trap-heavy tasks 6, 8, 10, 13 and 15 to 17, followed by the rest. Object names such as `web`, `api` and `crashy` stand for whatever your practice cluster uses.

### Task 6. Cluster-wide read on nodes

Solution:

```bash
k create clusterrole node-reader --verb=list --resource=nodes
k create clusterrolebinding ann-node-reader --clusterrole=node-reader --user=ann
```

Verify:

```bash
k auth can-i list nodes --as=ann
```

### Task 8. Upgrade a worker

Solution, with `v1.37.x` replaced by the target patch release:

```bash
k drain worker1 --ignore-daemonsets
ssh worker1
sudo -i
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.x-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && apt-mark hold kubelet kubectl
systemctl daemon-reload
systemctl restart kubelet
exit
exit
k uncordon worker1
```

Verify:

```bash
k get node worker1
```

The control plane must be upgraded before the workers, and the kubelet must not be newer than the API server.

### Task 10. Kustomize

Solution:

```bash
k kustomize overlays/prod
k apply -k overlays/prod
```

Verify:

```bash
k get -k overlays/prod
```

### Task 13. Ingress

Solution:

```bash
k create ingress api --class=example --rule="a.example.com/*=api:80"
```

Verify:

```bash
k describe ingress api
```

A trailing `*` in the rule gives `pathType: Prefix`; without it the path type is `Exact`.

### Task 15. Node affinity

Solution:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: ssd-pod
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - {key: disk, operator: In, values: ["ssd"]}
  containers:
  - name: app
    image: nginx
```

Verify:

```bash
k get pod ssd-pod -o wide
```

### Tasks 16 and 17. StorageClass and expansion

Solution:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: example.com/csi
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
```

Replace the provisioner with the CSI driver installed in your cluster.

```bash
k patch pvc data -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
```

Verify:

```bash
k get sc fast
k describe pvc data
```

Expansion works only when the claim's StorageClass has `allowVolumeExpansion: true`, and size cannot be reduced.

### Task 1. Restore a stopped kubelet

Solution:

```bash
ssh worker1
sudo systemctl enable --now kubelet
exit
```

Verify:

```bash
k get node worker1
```

### Task 2. Fix the scheduler image tag

Solution:

```bash
ssh controlplane
sudo grep image: /etc/kubernetes/manifests/kube-apiserver.yaml
sudo vi /etc/kubernetes/manifests/kube-scheduler.yaml
exit
```

Verify:

```bash
k get pods -n kube-system | grep scheduler
```

### Task 3. Repair a Service selector

Solution:

```bash
k get pods --show-labels
k set selector svc web app=web
```

Verify:

```bash
k get endpointslices -l kubernetes.io/service-name=web
```

### Task 4. Save the previous log

Solution:

```bash
k logs crashy --previous > /tmp/p.log
```

Verify:

```bash
tail /tmp/p.log
```

### Task 5. Highest memory use

Solution:

```bash
k top pods -n shop --sort-by=memory --no-headers | head -n 1 | awk '{print $1}' > /tmp/mem.txt
```

Verify:

```bash
cat /tmp/mem.txt
```

### Task 7. etcd snapshot

Solution:

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/etcd.db
```

Verify:

```bash
sudo etcdutl snapshot status /opt/etcd.db --write-out=table
```

### Task 9. Helm install with 2 replicas

Solution:

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm install demo podinfo/podinfo -n tools --create-namespace --set replicaCount=2
```

Verify:

```bash
k get deploy -n tools
```

### Task 11. NodePort Service

Solution:

```bash
k expose deploy api --port=80 --type=NodePort
```

Verify:

```bash
k get svc api
```

### Task 14. Roll back a Deployment

Solution:

```bash
k rollout history deploy/web
k rollout undo deploy/web
```

Verify:

```bash
k rollout status deploy/web
```

### Task 12. Restrict database ingress

Solution:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-from-api
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels: {app: api}
```

Verify:

```bash
k describe netpol db-from-api
```

## After the Run

| Result | Next step |
|---|---|
| 15 or more | Practice speed and re-read the traps |
| 12 to 14 | Repeat the failed domains |
| Under 12 | Redo the week 5 labs and repeat in three days |

## 📖 Glossary

- **ClusterRole** : a set of permissions not limited to one namespace.
- **Kustomize** : a template-free way to layer changes over manifests.
- **Overlay** : a directory that modifies a base configuration.
- **StorageClass** : a description of a class of storage and how to provision it.
- **Volume expansion** : increasing the size of an existing claim.
- **Version skew** : the allowed version difference between components.

## 📝 Practice Questions

**Question 1.** Which objects let user `ann` list nodes across the cluster?

A) A Role and a RoleBinding in the `default` namespace  
B) A ClusterRole and a ClusterRoleBinding  
C) A ClusterRole and a RoleBinding in `kube-system`  
D) A ServiceAccount named `ann` with no binding  

**Answer: B**  
Explanation: Nodes are cluster-scoped, so the grant must be cluster-wide. A RoleBinding, even to a ClusterRole, grants only namespaced access, and a ServiceAccount is a different subject.

---

**Question 2.** In which order should a kubeadm cluster be upgraded?

A) Workers first, then the control plane nodes  
B) All nodes at once, to avoid a version mix  
C) Control plane nodes first, then the workers  
D) kubelets first, then kubeadm, then the API server  

**Answer: C**  
Explanation: The API server must be upgraded first because kubelets may not be newer than it. Upgrading everything at once removes availability and is not the documented procedure.

---

**Question 3.** What happens to a PVC in a `WaitForFirstConsumer` class right after you create it?

A) It stays `Pending` until a Pod that uses it is scheduled  
B) It binds immediately to a volume on a random node  
C) It fails with an error because no Pod references it yet  
D) It is deleted unless a Pod appears within five minutes  

**Answer: A**  
Explanation: Delayed binding lets the provisioner consider where the Pod will run. Staying `Pending` is expected, not a failure.

---

**Question 4.** You try to grow a PVC and the API rejects the change. What is the most likely reason?

A) The PVC is mounted by a running Pod  
B) The new size is larger than the old one  
C) The access mode is `ReadWriteOnce`  
D) The StorageClass does not set `allowVolumeExpansion: true`  

**Answer: D**  
Explanation: Expansion must be enabled on the class. Larger sizes are exactly what expansion is for, and mounting or the access mode alone do not block the request.

---

**Question 5.** Which command applies a Kustomize directory?

A) `kubectl apply -f kustomization.yaml`  
B) `kubectl kustomize apply overlays/prod`  
C) `kubectl apply -k overlays/prod`  
D) `helm install overlays/prod`  

**Answer: C**  
Explanation: `-k` builds the kustomization in the directory and applies it. `-f` would treat the file as an ordinary manifest, and `kubectl kustomize` only renders output.
