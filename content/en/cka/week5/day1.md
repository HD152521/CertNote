# Day 1 - Troubleshooting Nodes

## 📌 Key Takeaways

- Troubleshooting is the largest CKA domain (30%), and a `NotReady` node is one of its most typical tasks.
- Work from the outside in: `kubectl get nodes`, then `kubectl describe node`, then SSH to the node and inspect the kubelet and container runtime.
- On the node, `systemctl status kubelet` and `journalctl -u kubelet` give the fastest answer.
- `Unknown` conditions mean the control plane stopped hearing from the kubelet; `False` on `Ready` means the kubelet is reporting a problem itself.
- `cordon` only stops new scheduling, `drain` also evicts Pods, and `uncordon` lets the node accept Pods again.

## What a Node Status Tells You

### Conditions

`kubectl describe node NAME` shows a Conditions table. Read it before touching the node.

| Condition | Healthy value | Meaning when unhealthy |
|---|---|---|
| `Ready` | `True` | `False`: kubelet reports it cannot run Pods. `Unknown`: no heartbeat received |
| `MemoryPressure` | `False` | Node memory is low; eviction can start |
| `DiskPressure` | `False` | Disk space or inodes are low |
| `PIDPressure` | `False` | Too many processes on the node |
| `NetworkUnavailable` | `False` | Node network is not configured correctly |

- The `Message` column often names the cause directly, for example a network plugin that is not ready.
- The kubelet sends heartbeats through `.status` updates and through a Lease object in the `kube-node-lease` namespace.
- When `Ready` stays `False` or `Unknown`, the control plane adds the `node.kubernetes.io/not-ready` or `node.kubernetes.io/unreachable` taint.
- By default, Pods tolerate those `NoExecute` taints for 300 seconds, so eviction is not instant.

![Unknown means heartbeats stopped, False means the kubelet itself reports a problem.](/diagrams/en/cka-w5-node-ready-condition.svg)

### NotReady versus SchedulingDisabled

- `Ready,SchedulingDisabled` is not a failure. Someone cordoned the node.
- `NotReady` is a health problem and needs investigation on the node.
- `NotReady,SchedulingDisabled` is both, so fix the health problem and then `uncordon`.

## The Investigation Order

### 1. From the control plane

```bash
kubectl get nodes -o wide
kubectl describe node worker1
kubectl get events -A --field-selector involvedObject.kind=Node
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
```

### 2. On the node

```bash
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 50
systemctl status containerd
crictl ps -a
df -h
free -m
```

- A kubelet that is `inactive (dead)` usually needs `systemctl enable --now kubelet`.
- A kubelet that keeps restarting (`activating`) is crashing. The journal shows why.
- If the journal is long, search it: `journalctl -u kubelet | grep -i error | tail`.

### 3. Fix, then confirm

```bash
systemctl daemon-reload      # only if a unit file or drop-in changed
systemctl restart kubelet
exit
kubectl get nodes -w
```

## Common kubelet Failures

### Where the configuration lives (kubeadm clusters)

| Item | Path |
|---|---|
| kubelet configuration | `/var/lib/kubelet/config.yaml` |
| Extra flags written by kubeadm | `/var/lib/kubelet/kubeadm-flags.env` |
| kubelet kubeconfig | `/etc/kubernetes/kubelet.conf` |
| CA certificate | `/etc/kubernetes/pki/ca.crt` |
| Unit file and drop-ins | shown by `systemctl cat kubelet` |

### Symptom to cause

| Journal message pattern | Likely cause | Fix |
|---|---|---|
| Failed to load kubelet config file | Wrong path or broken YAML | Correct `--config` path or the file |
| Unable to read client CA file | Wrong `clientCAFile` in the config | Point it to the real CA |
| Connection refused to the API server | Wrong server address or port in `kubelet.conf` | Fix the `server:` field |
| Container runtime is down, socket not found | containerd stopped or wrong endpoint | Start containerd, fix `containerRuntimeEndpoint` |
| Running with swap on is not supported | Swap enabled while `failSwapOn` is true | `swapoff -a` and remove the fstab entry |

> ⚠️ **Trap**: Restarting the kubelet without fixing the file gives the same crash a few seconds later. Always re-read the journal after a restart.

### The container runtime

```bash
systemctl status containerd
journalctl -u containerd --no-pager | tail -n 30
crictl info
crictl ps -a
```

- `crictl` talks to the runtime directly, so it works even when the API server is unavailable.
- The endpoint used by `crictl` is set in `/etc/crictl.yaml`.

## Maintenance Operations

```bash
kubectl cordon worker1
kubectl drain worker1 --ignore-daemonsets --delete-emptydir-data
kubectl uncordon worker1
```

- `drain` refuses to proceed with DaemonSet Pods unless you pass `--ignore-daemonsets`.
- Pods that use `emptyDir` need `--delete-emptydir-data`, and their data is lost.
- Pods not managed by a controller need `--force`, and they are not recreated.
- A PodDisruptionBudget can block eviction. Check it with `kubectl get pdb -A`.

## When SSH Is Not Available

```bash
kubectl debug node/worker1 -it --image=busybox:1.28 --profile=sysadmin
chroot /host
```

- The node filesystem is mounted at `/host` in the debugging Pod.
- This works only while the kubelet is still running. A dead kubelet requires SSH.
- Delete the `node-debugger-...` Pod afterward.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/tasks/debug/debug-cluster/` and `kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/`.

### Task 1. Bring a NotReady node back

Node `worker1` is `NotReady`. Restore it and make sure the fix survives a reboot.

Solution:

```bash
kubectl describe node worker1
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 30
systemctl enable --now kubelet
exit
exit
```

Verify:

```bash
kubectl get node worker1
```

### Task 2. Repair a broken kubelet configuration

The kubelet on `worker2` crashes because the config file names a CA path that does not exist.

Solution:

```bash
ssh worker2
sudo -i
journalctl -u kubelet --no-pager | grep -i "ca file" | tail -n 3
ls /etc/kubernetes/pki/
vi /var/lib/kubelet/config.yaml
```

```yaml
authentication:
  x509:
    clientCAFile: /etc/kubernetes/pki/ca.crt
```

```bash
systemctl restart kubelet
```

Verify:

```bash
systemctl is-active kubelet
kubectl get node worker2
```

### Task 3. Prepare a node for maintenance

Empty `worker1` safely and block new Pods, then return it to service.

Solution:

```bash
kubectl drain worker1 --ignore-daemonsets --delete-emptydir-data
# maintenance happens here
kubectl uncordon worker1
```

Verify:

```bash
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
kubectl get node worker1
```

## 📖 Glossary

- **kubelet** : the agent on each node that runs Pods and reports node status.
- **Node condition** : a named health signal on a Node object, such as `Ready` or `DiskPressure`.
- **Lease** : a small object the kubelet renews as a lightweight heartbeat.
- **Taint** : a mark on a node that repels Pods which do not tolerate it.
- **cordon** : marking a node unschedulable without touching running Pods.
- **drain** : cordoning a node and evicting its Pods.
- **crictl** : a command-line client for CRI-compatible container runtimes.
- **Drop-in file** : an extra systemd file that overrides part of a unit.

## 📝 Practice Questions

**Question 1.** A node shows `NotReady`, and every condition in `kubectl describe node` is `Unknown` with the message that the kubelet stopped posting status. What is the most useful next step?

A) Delete the Node object so that the control plane registers a fresh one right away  
B) SSH to the node and check the kubelet service state and its journal  
C) Restart the kube-scheduler static Pod on the control plane node  
D) Run `kubectl uncordon` on the node and wait for the conditions to clear  

**Answer: B**  
Explanation: `Unknown` means the control plane is not receiving heartbeats, so the kubelet or the path to the API server is the place to look. Deleting the Node or uncordoning it does not repair a kubelet, and the scheduler does not set node conditions.

---

**Question 2.** `kubectl drain worker1` fails and complains about DaemonSet-managed Pods. Which option is designed for this case?

A) `--delete-emptydir-data`  
B) `--grace-period=0`  
C) `--force`  
D) `--ignore-daemonsets`  

**Answer: D**  
Explanation: DaemonSet Pods would be recreated on the node immediately, so drain requires `--ignore-daemonsets` to proceed. `--delete-emptydir-data` covers local scratch data, and `--force` covers Pods without a controller.

---

**Question 3.** The API server is unreachable from a node and you want to see which containers are running there. Which command works?

A) `crictl ps -a`  
B) `kubectl get pods -A --field-selector spec.nodeName=worker1`  
C) `kubectl describe node worker1`  
D) `kubeadm token list`  

**Answer: A**  
Explanation: `crictl` talks directly to the container runtime through CRI and needs no API server. Both `kubectl` commands depend on the API server, and `kubeadm token list` only lists bootstrap tokens.

---

**Question 4.** After you edit `/var/lib/kubelet/config.yaml`, which action applies the change?

A) Run `systemctl daemon-reload` only and leave the running process alone  
B) Run `kubectl apply -f` on the file from the control plane  
C) Run `systemctl restart kubelet` on that node  
D) Wait for the kubelet to reload the file automatically within a minute  

**Answer: C**  
Explanation: The kubelet reads its configuration file at startup, so a restart is needed. `daemon-reload` only makes systemd re-read unit files, and the file is not a Kubernetes API object you can apply.

---

**Question 5.** A node reports `Ready,SchedulingDisabled`. What does it mean?

A) The node was cordoned: it is healthy but receives no new Pods  
B) The kubelet has stopped, and the node controller is waiting before marking it `NotReady`  
C) The node has `DiskPressure` and is evicting Pods to recover space  
D) The kube-scheduler is down, so no node in the cluster can accept Pods  

**Answer: A**  
Explanation: `SchedulingDisabled` reflects `spec.unschedulable: true`, which `cordon` or `drain` sets. It says nothing about kubelet health, and `kubectl uncordon` removes it.
