# Day 2 - kubeadm Installation, Infrastructure Preparation, and CRI/CNI/CSI

## 📌 Key Takeaways

- Prepare every node first: unique hostname, swap handled, IPv4 forwarding on, a CRI runtime installed, required ports open.
- Install `kubelet`, `kubeadm` and `kubectl` from `pkgs.k8s.io`, where **each minor version has its own repository**, then hold the packages.
- Order: `kubeadm init` on the first control plane node, set up kubeconfig, **install a CNI plugin**, then `kubeadm join` the other nodes.
- The kubelet and the runtime must use the **same cgroup driver**; `systemd` is the usual choice on systemd hosts.
- **CRI** runs containers, **CNI** connects Pods, **CSI** provides storage.

## Preparing the Infrastructure

### Host requirements

| Item | Requirement |
|---|---|
| Memory | 2 GB or more per machine |
| CPU | 2 or more on control plane machines |
| Identity | Unique hostname, MAC address and `product_uuid` per node |
| Swap | Disable it, or configure the kubelet to tolerate it (`failSwapOn: false`) |

```bash
sudo swapoff -a          # temporary; also remove the entry from /etc/fstab
```

### Ports

| Node | TCP ports |
|---|---|
| Control plane | 6443 (API), 2379-2380 (etcd), 10250 (kubelet), 10257 (controller manager), 10259 (scheduler) |
| Worker | 10250 (kubelet), 10256 (kube-proxy), 30000-32767 (NodePort) |

### Kernel and runtime

```bash
cat <<EOF | sudo tee /etc/sysctl.d/k8s.conf
net.ipv4.ip_forward = 1
EOF
sudo sysctl --system
sysctl net.ipv4.ip_forward
```

containerd 2.x reads `/etc/containerd/config.toml`. To use the systemd cgroup driver:

```toml
[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]
  SystemdCgroup = true
```

containerd 1.x uses the plugin name `io.containerd.grpc.v1.cri` instead. Restart with `sudo systemctl restart containerd`.

## Installing and Bootstrapping

### Packages (Debian and Ubuntu)

```bash
sudo apt-get update
sudo apt-get install -y apt-transport-https ca-certificates curl gpg
curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.37/deb/Release.key | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.37/deb/ /' | sudo tee /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
sudo apt-get install -y kubelet kubeadm kubectl
sudo apt-mark hold kubelet kubeadm kubectl
sudo systemctl enable --now kubelet
```

A kubelet that restarts repeatedly before `init` or `join` is expected: it is waiting for its configuration.

### Initialize the control plane

```bash
sudo kubeadm init --pod-network-cidr=10.244.0.0/16
```

| Flag | Purpose |
|---|---|
| `--pod-network-cidr` | Pod IP range; must agree with the CNI plugin's configuration |
| `--control-plane-endpoint` | Stable DNS name or load balancer address; needed to add control plane nodes later |
| `--apiserver-advertise-address` | IP this API server advertises |
| `--cri-socket` | Chooses the runtime when more than one socket exists |
| `--upload-certs` | Uploads shared certificates for joining control plane nodes |

```bash
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

kubectl apply -f <cni-add-on.yaml>
```

Until a Pod network add-on is installed, nodes are `NotReady` and CoreDNS does not start. A cluster uses one Pod network.

![Diagram of the installation order: prepare nodes, kubeadm init, install CNI, join](/diagrams/en/cka-w1-kubeadm-order.svg)

### Join workers

```bash
kubeadm token create --print-join-command     # on the control plane
sudo kubeadm join <endpoint>:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

A token lasts 24 hours by default. To wipe a failed attempt, run `sudo kubeadm reset`; it does not clear iptables rules or CNI files for you.

## CRI, CNI and CSI

| Interface | Connects | Where to look on a node | Examples |
|---|---|---|---|
| CRI | kubelet and container runtime | `unix:///var/run/containerd/containerd.sock`, `unix:///var/run/crio/crio.sock` | containerd, CRI-O |
| CNI | Pod network setup | `/etc/cni/net.d`, `/opt/cni/bin` | Calico, Cilium, Flannel |
| CSI | Kubernetes and storage systems | `kubectl get csidrivers,csinodes` | Cloud disk and file drivers |

- Docker Engine needs the `cri-dockerd` adapter (`unix:///var/run/cri-dockerd.sock`); dockershim is gone.
- NetworkPolicy works only if the CNI plugin enforces it.

```bash
sudo crictl --runtime-endpoint unix:///var/run/containerd/containerd.sock ps
```

## Configuration Files and Common Install Failures

### kubeadm with a configuration file

Flags can be replaced by a file, which is how you set things that have no flag.

```yaml
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.0
controlPlaneEndpoint: "lb.example.com:6443"
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
```

```bash
kubeadm config print init-defaults
sudo kubeadm config images pull
sudo kubeadm init --config kubeadm.yaml
```

### What kubeadm leaves on disk

| Path | Content |
|---|---|
| `/etc/kubernetes/manifests` | Control plane static Pod manifests |
| `/etc/kubernetes/pki` | Cluster and etcd certificates |
| `/etc/kubernetes/*.conf` | kubeconfigs for admin, kubelet, controller manager, scheduler |
| `/var/lib/kubelet/config.yaml` | kubelet configuration |
| `/var/lib/etcd` | etcd data |

### Failures and their causes

| Message or symptom | Likely cause | Action |
|---|---|---|
| Preflight reports swap | Swap still enabled | `swapoff -a` or tolerate it in the kubelet |
| Preflight reports a port in use | A previous cluster is still running | `sudo kubeadm reset` |
| Runtime not reachable | containerd stopped or CRI disabled in its config | `systemctl status containerd` |
| kubelet exits repeatedly after init | cgroup driver mismatch or bad configuration | `journalctl -u kubelet` |
| Join fails on the token | Token expired | Create a new join command |
| Join hangs | Port 6443 blocked or wrong endpoint | `nc -zv <endpoint> 6443` |

Read preflight output fully before adding `--ignore-preflight-errors`; ignoring an error usually only moves the failure later.

## Hands-on Tasks

Docs to open: "Installing kubeadm", "Creating a cluster with kubeadm", "Container Runtimes".

### Task 1: Make a node ready for Kubernetes

Enable IPv4 forwarding permanently and disable swap.

```bash
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/k8s.conf
sudo sysctl --system
sudo swapoff -a
sudo sed -i '/\sswap\s/ s/^/#/' /etc/fstab
```

Verify:

```bash
sysctl net.ipv4.ip_forward && swapon --show
```

### Task 2: Add a worker to an existing cluster

```bash
# control plane
kubeadm token create --print-join-command
# worker: run the printed command with sudo
```

Verify:

```bash
kubectl get nodes -o wide
```

### Task 3: Diagnose a NotReady node after install

```bash
kubectl describe node <node>          # read the Ready condition message
ls /etc/cni/net.d                     # empty means no CNI configuration
journalctl -u kubelet --since "10 min ago"
```

Install the CNI manifest given in the task with `kubectl apply -f`.

Verify:

```bash
kubectl get nodes && kubectl -n kube-system get pods
```

## 📖 Glossary

- **kubeadm** : The tool that bootstraps, joins and upgrades a cluster.
- **cgroup driver** : How the kubelet and runtime manage Linux control groups (`systemd` or `cgroupfs`).
- **CNI** : Plugin interface that sets up Pod networking.
- **CSI** : Standard interface for storage drivers.
- **Bootstrap token** : A short-lived token used to join a node.
- **Discovery CA cert hash** : A fingerprint that lets a joining node trust the right cluster.
- **Package hold** : Marking packages so routine upgrades do not change their version.

## 📝 Practice Questions

**Question 1.** After `kubeadm init`, the control plane node is `NotReady` and CoreDNS Pods are `Pending`. What is the most likely next step?

A) Install a CSI driver  
B) Run `kubeadm reset` and repeat  
C) Install a Pod network add-on  
D) Restart kube-scheduler  

**Answer: C**  
Explanation: Without a CNI plugin the node network is not ready, so CoreDNS cannot be scheduled. This is the normal state right after `init`; storage drivers and the scheduler are unrelated.

---

**Question 2.** Which command prints a complete worker join command on the control plane?

A) `kubeadm token create --print-join-command`  
B) `kubeadm join --print-token --control-plane`  
C) `kubectl create token node-joiner --join`  
D) `kubeadm init phase join-command --print`  

**Answer: A**  
Explanation: `kubeadm token create --print-join-command` creates a new token and prints the whole `kubeadm join` line. `kubectl create token` issues ServiceAccount tokens, which cannot join nodes.

---

**Question 3.** You must upgrade-proof your install so that `apt-get upgrade` does not move the Kubernetes packages. What do you run?

A) `systemctl mask kubelet kubeadm kubectl`  
B) `kubeadm config hold --all-packages`  
C) `apt-get remove --keep kubelet kubeadm kubectl`  
D) `apt-mark hold kubelet kubeadm kubectl`  

**Answer: D**  
Explanation: `apt-mark hold` pins the installed versions until you unhold them. Masking a unit stops services from starting and does nothing to package versions.

---

**Question 4.** The kubelet uses the `systemd` cgroup driver with containerd 2.x and no automatic detection. What should match it?

A) `cgroupDriver: cgroupfs` in the kube-proxy configuration  
B) `SystemdCgroup = true` in the runc options of `config.toml`  
C) `--pod-network-cidr` set to the host network  
D) `failSwapOn: true` in the runtime configuration  

**Answer: B**  
Explanation: The runtime and kubelet must use the same cgroup driver, and for containerd that is the `SystemdCgroup` option of the runc runtime. The other settings concern networking or swap.

---

**Question 5.** Which statement about the interfaces is correct?

A) CSI configures Pod IP addresses  
B) CNI starts and stops containers  
C) CRI is how the kubelet talks to the container runtime  
D) CRI is how PersistentVolumes are attached to nodes  

**Answer: C**  
Explanation: CRI is the kubelet-to-runtime interface. Pod networking belongs to CNI and volume provisioning and attachment to CSI.
