# Day 5 - Week 1 Review: Architecture, Installation, Upgrades, and Access

## 📌 Key Takeaways

- All state lives in **etcd** behind the **API server**; kubeadm runs the control plane as static Pods.
- Install order: prepare hosts, runtime, packages, `kubeadm init`, CNI, `kubeadm join`.
- Upgrade one minor version at a time, control plane first, draining each node before the kubelet upgrade.
- Back up with `etcdctl snapshot save`, restore with `etcdutl`, then repoint the etcd manifest.
- RBAC: Role or ClusterRole plus a binding; verify with `kubectl auth can-i`.

## One-Page Review

### Symptom to first check

| Symptom | First check |
|---|---|
| `kubectl` cannot connect | `sudo crictl ps -a`, `/etc/kubernetes/manifests`, `journalctl -u kubelet` |
| New Pods `Pending`, no events | kube-scheduler |
| Replicas not replaced | kube-controller-manager |
| Node `NotReady` after install | CNI configuration in `/etc/cni/net.d` |
| Node `NotReady` later | `systemctl status kubelet`, runtime service |
| `Forbidden` error | `kubectl auth can-i`, bindings in the namespace |

### Commands to have in your fingers

```bash
kubeadm token create --print-join-command
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x     # first control plane only
sudo kubeadm upgrade node              # every other node
kubectl drain <node> --ignore-daemonsets
kubectl uncordon <node>
sudo kubeadm certs check-expiration
etcdutl --data-dir <new-dir> snapshot restore <file>
kubectl auth can-i <verb> <resource> -n <ns> --as=<user>
```

### Numbers and names

| Item | Value |
|---|---|
| API server port | 6443 |
| etcd client and peer ports | 2379-2380 |
| kubelet port | 10250 |
| Default NodePort range | 30000-32767 |
| Static Pod directory (kubeadm) | `/etc/kubernetes/manifests` |
| Admin kubeconfig | `/etc/kubernetes/admin.conf` |
| etcd certificates | `/etc/kubernetes/pki/etcd` |
| Bootstrap token lifetime | 24 hours by default |
| Uploaded certificate key lifetime | 2 hours |

### Exam habits

- Read the task, SSH to the named host, set the namespace, solve, verify, exit.
- Skip a stuck task, note it, and come back.
- Prefer `kubectl create` and `--dry-run=client -o yaml` over writing YAML from scratch.

## Worked Scenario: A Node Stops Reporting

A worker shows `NotReady`. Work from the API outward, then on the node.

```bash
kubectl get nodes
kubectl describe node node01      # conditions, last heartbeat, events
ssh node01
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -30
systemctl status containerd
```

| Finding | Fix |
|---|---|
| kubelet inactive | `systemctl enable --now kubelet` |
| kubelet error about its configuration | Correct the file named in the log, then restart |
| Runtime socket missing | `systemctl restart containerd` |
| Certificate or endpoint errors | Compare the server address in `/etc/kubernetes/kubelet.conf` |

After any fix, return to the admin host and confirm the node becomes `Ready`. A fix that is not verified is not finished.

![Flow of diagnosing a NotReady node from API status to kubelet, runtime and Ready check](/diagrams/en/cka-w1-notready-path.svg)

## Self-Check Before Week 2

- [ ] I can name each control plane component and what breaks without it.
- [ ] I can write the upgrade sequence for a control plane and a worker from memory.
- [ ] I can back up and restore etcd, including the manifest change.
- [ ] I can create a Role and RoleBinding imperatively and verify them.
- [ ] I can find the right documentation page within a minute.

## Mixed Recall

| Question to yourself | Answer |
|---|---|
| Which component creates Pods for a ReplicaSet? | kube-controller-manager |
| Which component starts the containers? | kubelet, through the runtime |
| Where does a CNI plugin keep its node configuration? | `/etc/cni/net.d` |
| What renews control plane certificates during an upgrade? | `kubeadm upgrade`, unless disabled |
| What must match across a binding and its Role? | The name in `roleRef`; a Role must be in the binding's namespace |
| Which tool works when the API is down? | `crictl`, `journalctl` and the files on disk |

Write the answers on paper first, then check. Items you miss are the ones to practise on a cluster.

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Join a node or bootstrap a cluster | kubeadm create cluster |
| Upgrade a cluster | kubeadm upgrade |
| Back up and restore etcd | etcd backup |
| Bind roles | RBAC authorization |
| Diagnose a node | troubleshooting clusters |
| Sign a user certificate | certificate signing requests |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: "Upgrading kubeadm clusters", "Operating etcd clusters", "Using RBAC Authorization".

### Task 1: Back up etcd, then prove the file is usable

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/review.db
```

Verify:

```bash
etcdutl --write-out=table snapshot status /opt/review.db
```

### Task 2: Give a group read-only access to a namespace

Group `auditors` gets `view` in `prod`.

```bash
kubectl -n prod create rolebinding auditors-view --clusterrole=view --group=auditors
```

Verify (`yes` for Pods, `no` for Secrets):

```bash
kubectl auth can-i list pods -n prod --as=sam --as-group=auditors
kubectl auth can-i list secrets -n prod --as=sam --as-group=auditors
```

### Task 3: Find a broken control plane manifest

The API server does not come back after an edit.

```bash
sudo crictl ps -a | grep apiserver
sudo crictl logs <container-id>
sudo journalctl -u kubelet | grep -i apiserver | tail
```

Fix the typo in `/etc/kubernetes/manifests/kube-apiserver.yaml`; the kubelet recreates the Pod.

Verify:

```bash
kubectl get --raw=/readyz
```

## 📖 Glossary

- **Static Pod** : A Pod run by the kubelet from a local manifest.
- **Stacked etcd** : etcd members running on the control plane nodes.
- **Version skew** : The allowed version difference between components.
- **Drain** : Evicting Pods from a node before maintenance.
- **RoleBinding** : A grant of permissions inside one namespace.

## 📝 Practice Questions

**Question 1.** Which component is the only one that reads and writes etcd directly?

A) kube-controller-manager  
B) kube-apiserver  
C) kube-scheduler  
D) kubelet  

**Answer: B**  
Explanation: All other components go through the API server, which is the single client of the cluster data store.

---

**Question 2.** `kubectl get nodes` fails with a connection refused error on a kubeadm control plane. Which is the best first command?

A) `kubectl describe node`  
B) `kubectl get events -A`  
C) `kubeadm reset`  
D) `sudo crictl ps -a`  

**Answer: D**  
Explanation: The API is down, so you inspect containers through the runtime and see whether the API server or etcd is exiting. `kubeadm reset` would destroy the node's setup.

---

**Question 3.** A new node joins but stays `NotReady` with a message that the network plugin is not ready. What do you check?

A) The CNI add-on and `/etc/cni/net.d`  
B) The RBAC bindings for the admin user  
C) The etcd data directory on the node  
D) The Helm release history  

**Answer: A**  
Explanation: The message points at Pod networking, which the CNI plugin configures on every node. A worker has no etcd data directory.

---

**Question 4.** In which order do you upgrade?

A) Workers, additional control plane nodes, first control plane node  
B) All nodes at the same time  
C) First control plane node, other control plane nodes, workers  
D) First control plane node, workers, other control plane nodes  

**Answer: C**  
Explanation: The API server must be upgraded before the components that depend on it, and workers come last so their kubelets are never newer than the API server.

---

**Question 5.** What must you do before `kubectl uncordon` when upgrading a node's minor version?

A) Delete the Node object and let it register again  
B) Run `kubeadm init` again on the node  
C) Remove the CNI configuration files  
D) Upgrade the kubelet and restart it  

**Answer: D**  
Explanation: The node is drained, the kubelet package is upgraded, `daemon-reload` and restart are run, and only then is the node made schedulable again.

---

**Question 6.** Which command restores a snapshot into a new directory?

A) `etcdutl --data-dir /var/lib/etcd-new snapshot restore snap.db`  
B) `etcdctl snapshot save --restore /var/lib/etcd-new snap.db`  
C) `kubeadm etcd restore --data-dir /var/lib/etcd-new`  
D) `etcdutl defrag --data-dir /var/lib/etcd-new snap.db`  

**Answer: A**  
Explanation: Restore is `etcdutl snapshot restore` with `--data-dir`. `save` creates backups and `defrag` compacts storage.

---

**Question 7.** How many etcd member failures can a five-member cluster tolerate?

A) 1  
B) 2  
C) 3  
D) 4  

**Answer: B**  
Explanation: Quorum for five members is three, so two may fail while writes continue.

---

**Question 8.** A user should read Pods in namespace `qa` only. Which pair of objects is the minimum?

A) ClusterRole and ClusterRoleBinding  
B) ServiceAccount and Secret  
C) Role and RoleBinding in `qa`  
D) Role in `qa` and ClusterRoleBinding  

**Answer: C**  
Explanation: Namespaced permissions need only a Role and a RoleBinding. A ClusterRoleBinding cannot reference a Role and would be too broad with a ClusterRole.

---

**Question 9.** Which flag on `kubeadm init` is needed if you plan to add more control plane nodes later?

A) `--control-plane-endpoint`  
B) `--ignore-preflight-errors`  
C) `--skip-token-print`  
D) `--node-name`  

**Answer: A**  
Explanation: A stable shared endpoint, such as a load balancer name, must be set at initialization so that all nodes use it.

---

**Question 10.** Where can you find how long the control plane certificates remain valid?

A) `kubectl get certificates -A`  
B) `kubectl describe node`  
C) `kubeadm token list`  
D) `kubeadm certs check-expiration`  

**Answer: D**  
Explanation: The check-expiration subcommand lists each managed certificate and its remaining time. Token listing shows bootstrap tokens, not certificates.
