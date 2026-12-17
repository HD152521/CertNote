# Day 3 - Cluster Upgrades, Lifecycle, and etcd Backup and Restore

## 📌 Key Takeaways

- Upgrade **one minor version at a time**: first control plane node, other control plane nodes, then workers.
- On each node: upgrade `kubeadm`, run `kubeadm upgrade`, drain, upgrade `kubelet` and `kubectl`, restart, uncordon.
- `kubeadm upgrade apply` is used only on the first control plane node; every other node uses `kubeadm upgrade node`.
- Back up etcd with `etcdctl snapshot save` and restore with **`etcdutl snapshot restore`** into a new data directory.
- Stop all API servers before restoring etcd, then point the etcd static Pod at the restored directory.

## Upgrading a kubeadm Cluster

### Version skew rules

| Component | Allowed relative to kube-apiserver |
|---|---|
| Other kube-apiserver instances (HA) | Within one minor version of each other |
| controller-manager, scheduler, cloud-controller-manager | Same or one minor older, never newer |
| kubelet, kube-proxy | Up to three minor versions older, never newer |
| kubectl | One minor older or newer |

Skipping a minor version (1.35 straight to 1.37) is not supported.

![kubeadm upgrade order: first control plane node, other control plane nodes, workers](/diagrams/en/cka-w1-upgrade-order.svg)

### First control plane node

First point the package repository at the new minor version (`v1.37` in `/etc/apt/sources.list.d/kubernetes.list`), then:

```bash
sudo apt-mark unhold kubeadm && \
sudo apt-get update && sudo apt-get install -y kubeadm='1.37.x-*' && \
sudo apt-mark hold kubeadm

kubeadm version
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x

kubectl drain <node> --ignore-daemonsets

sudo apt-mark unhold kubelet kubectl && \
sudo apt-get update && sudo apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && \
sudo apt-mark hold kubelet kubectl

sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon <node>
```

Replace `x` with the patch version listed by `apt-cache madison kubeadm`.

### Other nodes

| Node | kubeadm step |
|---|---|
| Additional control plane | `sudo kubeadm upgrade node` |
| Worker | `sudo kubeadm upgrade node` (updates the local kubelet configuration) |

Drain and uncordon are run where `kubectl` has admin access. Upgrade one node at a time.

### Maintenance commands

```bash
kubectl cordon <node>        # no new Pods; existing Pods stay
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data
kubectl uncordon <node>
```

- Drain refuses Pods without a controller unless you add `--force`, which deletes them permanently.
- A PodDisruptionBudget can block eviction until the application has enough healthy replicas.

### Certificates

`kubeadm upgrade` renews the certificates it manages on the node (turn off with `--certificate-renewal=false`).

```bash
sudo kubeadm certs check-expiration
sudo kubeadm certs renew all     # then restart the control plane static Pods
```

## etcd Backup and Restore

### Find the connection settings

```bash
sudo grep -E 'listen-client-urls|trusted-ca-file|cert-file|key-file|data-dir' /etc/kubernetes/manifests/etcd.yaml
```

### Take and check a snapshot

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/etcd-backup.db

etcdutl --write-out=table snapshot status /opt/etcd-backup.db
```

`etcdctl snapshot status` and `etcdctl snapshot restore` were deprecated in etcd 3.5 and removed in etcd 3.6; use `etcdutl`.

### Restore on a single control plane node

1. Stop the API server (and etcd) by moving their manifests out of the static Pod directory.
2. Restore into a **new** directory.
3. Change the `etcd-data` hostPath in `etcd.yaml` to that directory.
4. Put the manifests back and watch the containers return.

![etcd restore order: move manifests, restore the snapshot into a new directory, change hostPath, move manifests back and verify](/diagrams/en/cka-w1-etcd-restore.svg)

```bash
sudo -i
mkdir -p /root/manifests
mv /etc/kubernetes/manifests/{kube-apiserver,etcd}.yaml /root/manifests/
etcdutl --data-dir /var/lib/etcd-restore snapshot restore /opt/etcd-backup.db
sed -i 's#path: /var/lib/etcd$#path: /var/lib/etcd-restore#' /root/manifests/etcd.yaml
mv /root/manifests/*.yaml /etc/kubernetes/manifests/
```

Restoring needs no certificates, because it works on files. Restarting the scheduler, controller manager and kubelet afterwards is recommended so they drop stale data.

## Lifecycle Details That Matter

### Checking the result of an upgrade

```bash
kubectl get nodes                       # VERSION column shows the kubelet version
kubeadm version -o short
kubectl version
kubectl -n kube-system get pods -o wide
```

A node still listing the old version means the kubelet was not upgraded or not restarted.

### Removing and replacing a node

```bash
kubectl drain node02 --delete-emptydir-data --force --ignore-daemonsets
# on node02
sudo kubeadm reset
# back on the admin host
kubectl delete node node02
```

`kubeadm reset` does not clear iptables rules; flush them yourself if the machine will be reused.

### What a snapshot does and does not protect

| Included | Not included |
|---|---|
| All API objects, including Secrets and CRDs | Data inside PersistentVolumes |
| RBAC rules and configuration objects | Container images |
| Cluster state at the moment of the snapshot | Certificates in `/etc/kubernetes/pki` |

- Copy `/etc/kubernetes/pki` separately, and keep snapshots off the node.
- A snapshot contains Secrets, so protect the file like a credential.
- Objects created after the snapshot disappear on restore.

### Upgrade problems

| Symptom | Check |
|---|---|
| `upgrade plan` shows no new version | The package repository still points at the old minor, or `kubeadm` was not upgraded |
| Drain hangs | A PodDisruptionBudget, or a Pod that cannot be rescheduled |
| Node stays `NotReady` after restart | `journalctl -u kubelet`, `daemon-reload` was run |

## A Safe Order of Work in the Exam

1. Confirm which node you are on with `hostname`, and which version you are asked to reach.
2. Upgrade `kubeadm` only, then run `upgrade plan` or `upgrade node`.
3. Drain before touching the kubelet, and remember to uncordon at the end.
4. For backup tasks, write the file to the exact path given and run `snapshot status` on it.
5. For restore tasks, keep a copy of the original manifest outside `/etc/kubernetes/manifests`; a second `.yaml` file inside that directory would be started as another Pod.

After a restore, wait for the API server and confirm with `kubectl get pods -A`. It can take a minute or two while the kubelet recreates the static Pods.

## Hands-on Tasks

Docs to open: "Upgrading kubeadm clusters" and "Operating etcd clusters for Kubernetes".

### Task 1: Take a snapshot

Save a snapshot to `/opt/etcd-backup.db` using the certificates above.

Solution: run the `snapshot save` command shown earlier.

Verify:

```bash
etcdutl --write-out=table snapshot status /opt/etcd-backup.db
```

### Task 2: Prepare a worker for maintenance

Evict workloads from `node01` and keep it unschedulable.

```bash
kubectl drain node01 --ignore-daemonsets --delete-emptydir-data
```

Verify (the status shows `SchedulingDisabled`):

```bash
kubectl get nodes
kubectl get pods -A -o wide --field-selector spec.nodeName=node01
```

### Task 3: Upgrade a worker

```bash
# after upgrading the kubeadm package on the worker
sudo kubeadm upgrade node
kubectl drain node01 --ignore-daemonsets      # from the admin host
# upgrade kubelet and kubectl on the worker, then:
sudo systemctl daemon-reload && sudo systemctl restart kubelet
kubectl uncordon node01
```

Verify:

```bash
kubectl get nodes -o wide
```

## 📖 Glossary

- **Version skew** : The allowed version difference between cluster components.
- **Cordon** : Marking a node unschedulable without removing its Pods.
- **Drain** : Cordoning a node and evicting its Pods.
- **Snapshot** : A point-in-time copy of the etcd database.
- **Data directory** : Where an etcd member keeps its files.
- **PodDisruptionBudget** : A limit on how many Pods of an application may be disrupted voluntarily.

## 📝 Practice Questions

**Question 1.** Which command upgrades the control plane components on the first control plane node?

A) `kubeadm upgrade apply v1.37.x`  
B) `kubeadm upgrade node v1.37.x`  
C) `kubectl upgrade cluster v1.37.x`  
D) `kubeadm init phase upgrade`  

**Answer: A**  
Explanation: `upgrade apply` with the target version is run once, on the first control plane node. `upgrade node` takes no version and is for the remaining nodes; the other two commands do not exist.

---

**Question 2.** A cluster runs 1.35 and must reach 1.37. What is the supported path?

A) Upgrade the workers to 1.37 first, then the control plane  
B) Upgrade the whole cluster to 1.36, then to 1.37  
C) Run `kubeadm upgrade apply v1.37.x` directly from 1.35  
D) Upgrade only kubectl, then drain each node  

**Answer: B**  
Explanation: Minor versions cannot be skipped, so the cluster goes through 1.36. Workers must never be newer than the API server.

---

**Question 3.** Which tool should you use to restore an etcd snapshot on a current cluster?

A) `kubectl apply`  
B) `kubeadm restore`  
C) `etcdutl`  
D) `crictl`  

**Answer: C**  
Explanation: `etcdutl snapshot restore` writes a new data directory from the snapshot. etcd 3.6 removed restore from `etcdctl`, and kubeadm has no restore command.

---

**Question 4.** You restored a snapshot into `/var/lib/etcd-restore`, but the cluster still shows the old state. What did you most likely miss?

A) Renewing all certificates  
B) Running `kubectl uncordon`  
C) Deleting the CNI configuration  
D) Changing the etcd static Pod's data volume path  

**Answer: D**  
Explanation: The restore only creates files. etcd keeps reading the old directory until the hostPath in its manifest points to the new one.

---

**Question 5.** `kubectl drain node01` fails because of DaemonSet-managed Pods. Which option addresses this?

A) `--force`  
B) `--ignore-daemonsets`  
C) `--delete-emptydir-data`  
D) `--disable-eviction`  

**Answer: B**  
Explanation: DaemonSet Pods would be recreated on the node immediately, so drain asks you to ignore them. `--force` concerns unmanaged Pods and `--delete-emptydir-data` concerns local scratch data.
