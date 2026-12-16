# Day 2 - Troubleshooting Control Plane Components

## 📌 Key Takeaways

- In a kubeadm cluster, the API server, scheduler, controller manager and etcd run as static Pods from `/etc/kubernetes/manifests`.
- The kubelet on the control plane node watches that directory, so editing a manifest restarts the component without any `kubectl` command.
- When `kubectl` itself fails, use `crictl ps -a`, `crictl logs`, files under `/var/log/pods` and `journalctl -u kubelet`.
- The symptom points to the component: Pending Pods suggest the scheduler, replicas that never appear suggest the controller manager.
- Always copy a manifest to a backup location outside the manifests directory before editing it.

## How the Control Plane Is Run

### Static Pods

- The kubelet reads `staticPodPath` from `/var/lib/kubelet/config.yaml`, which kubeadm sets to `/etc/kubernetes/manifests`.
- Each file there becomes a Pod. The API server shows a read-only mirror Pod named `component-nodename`.
- Deleting a mirror Pod with `kubectl` does not stop the static Pod.
- Moving the file out of the directory stops the Pod, and moving it back starts it.

| Manifest | Role |
|---|---|
| `kube-apiserver.yaml` | Front door to the cluster API |
| `etcd.yaml` | Cluster state store |
| `kube-scheduler.yaml` | Assigns Pods to nodes |
| `kube-controller-manager.yaml` | Runs controllers such as Deployment and ReplicaSet |

### Symptom to component

| Symptom | Look first at |
|---|---|
| `kubectl` says connection refused on port 6443 | API server, then etcd, then kubelet |
| New Pods stay `Pending` with no events | kube-scheduler |
| `kubectl scale` succeeds but no Pods appear | kube-controller-manager |
| API requests are slow or fail with timeouts | etcd |
| Service IPs stop working on one node | kube-proxy on that node |

![The kubelet runs control plane components from the manifest directory, and each fails with its own symptom.](/diagrams/en/cka-w5-static-pod-symptoms.svg)

> ⚠️ **Trap**: A `Pending` Pod with a `FailedScheduling` event means the scheduler is working and rejected the Pod. A `Pending` Pod with no event at all suggests no scheduler is running.

## When kubectl Works

```bash
kubectl get pods -n kube-system -o wide
kubectl describe pod kube-scheduler-controlplane -n kube-system
kubectl logs -n kube-system kube-controller-manager-controlplane
kubectl get events -n kube-system --sort-by=.lastTimestamp
kubectl get --raw='/readyz?verbose'
```

- `/readyz?verbose` lists the individual checks of the API server, including etcd.
- `kubectl get componentstatuses` is deprecated, so do not rely on it.

## When kubectl Does Not Work

```bash
ssh controlplane
sudo -i
crictl ps -a | grep -E 'apiserver|etcd|scheduler|controller'
crictl logs CONTAINER_ID
ls /var/log/pods/ /var/log/containers/
journalctl -u kubelet --no-pager | tail -n 40
```

Read the result this way:

| What you see | Meaning |
|---|---|
| Container exists and is `Exited` repeatedly | Component crashes: read `crictl logs` |
| No container at all for the component | The kubelet could not create it: read the kubelet journal |
| Container `Running` but API refused | Check the port, the address and the certificates |

## Typical Manifest Errors

| Error | What you see | Fix |
|---|---|---|
| Misspelled flag | Log says unknown flag | Correct the flag name |
| Wrong certificate or key path | Log says no such file or directory | Fix the path and its `hostPath` volume |
| Wrong `--etcd-servers` address or port | API server cannot connect to etcd | Restore the correct URL, normally `https://127.0.0.1:2379` |
| Wrong image tag | No container, image pull errors in the journal | Set the tag that matches the cluster version |
| Invalid YAML | Pod never appears, kubelet logs a decode error | Fix indentation |
| Too high `resources.requests` | Static Pod rejected for insufficient resources | Lower the request |

### Editing safely

```bash
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
vi /etc/kubernetes/manifests/kube-apiserver.yaml
watch crictl ps
```

- Keep the backup outside the manifests directory, otherwise the kubelet may try to run it.
- The API server can take up to a minute or two to come back after a change.

## Certificates and kubeconfig

```bash
kubeadm certs check-expiration
kubeadm certs renew all
```

- Leaf certificates created by kubeadm are valid for one year by default, and the CA for ten years.
- After a manual renewal, the control plane static Pods must be restarted to load the new files.
- `x509: certificate has expired` in a log is the signature of this problem.
- If `kubectl` targets the wrong server, inspect `kubectl config view` and the `server:` value in the kubeconfig.

## etcd Health

```bash
ETCDCTL_API=3 etcdctl \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  endpoint health
```

- Network operations such as health checks and snapshot save use `etcdctl`.
- Offline operations on snapshot files, such as restore, use `etcdutl`.

## A Quick Triage Script

Run these in order when the cluster misbehaves and you do not yet know which component is at fault.

1. `kubectl get nodes` - does the API answer at all?
2. `kubectl get pods -n kube-system -o wide` - which component is restarting or missing?
3. On the control plane, `crictl ps -a` - is there a container, and how often has it exited?
4. `crictl logs` for the failing container, then `journalctl -u kubelet` if no container exists.
5. Compare the broken manifest with your knowledge of the normal one: image tag, flags, volume paths and ports.

- After a fix, wait until the component is `Running` and its restart count stops growing.
- A component that is Running for a few seconds and then exits is still broken.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/tasks/debug/debug-cluster/`, `kubernetes.io/docs/tasks/configure-pod-container/static-pod/` and `kubernetes.io/docs/tasks/debug/debug-cluster/crictl/`.

### Task 1. Repair a scheduler that is not running

New Pods stay `Pending` and have no events. Fix the cluster.

Solution:

```bash
kubectl get pods -n kube-system | grep scheduler
ssh controlplane
sudo -i
ls /etc/kubernetes/manifests/
crictl ps -a | grep scheduler
journalctl -u kubelet --no-pager | grep -i scheduler | tail
vi /etc/kubernetes/manifests/kube-scheduler.yaml
```

Verify:

```bash
kubectl run probe --image=nginx
kubectl get pod probe -o wide
kubectl delete pod probe
```

### Task 2. Recover an API server with a bad etcd URL

`kubectl get nodes` returns connection refused.

Solution:

```bash
ssh controlplane
sudo -i
crictl ps -a | grep apiserver
crictl logs CONTAINER_ID 2>&1 | tail -n 20
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver.bak
vi /etc/kubernetes/manifests/kube-apiserver.yaml
```

```yaml
    - --etcd-servers=https://127.0.0.1:2379
```

Verify:

```bash
kubectl get --raw='/readyz?verbose'
kubectl get nodes
```

### Task 3. Report certificate expiry

Save the expiry overview of all kubeadm certificates to `/root/certs.txt`.

Solution:

```bash
sudo kubeadm certs check-expiration | sudo tee /root/certs.txt
```

Verify:

```bash
sudo grep apiserver /root/certs.txt
```

## 📖 Glossary

- **Control plane** : the components that make decisions about the cluster.
- **Static Pod** : a Pod the kubelet runs from a local file, without the API server.
- **Mirror Pod** : the read-only API object that represents a static Pod.
- **etcd** : the key-value store that holds cluster state.
- **kube-scheduler** : the component that picks a node for each new Pod.
- **kube-controller-manager** : the process that runs the built-in control loops.
- **x509 certificate** : the certificate format used for TLS between components.
- **readyz** : the API server endpoint that reports readiness checks.

## 📝 Practice Questions

**Question 1.** Deployments are accepted, but no ReplicaSets or Pods are ever created. Which component is the most likely cause?

A) kube-proxy running on each of the worker nodes  
B) CoreDNS in the `kube-system` namespace  
C) kube-controller-manager on the control plane  
D) The container runtime on the worker nodes  

**Answer: C**  
Explanation: The Deployment controller, which creates ReplicaSets, runs inside the controller manager. kube-proxy handles Service traffic, CoreDNS handles names, and the runtime only acts once Pods exist and are assigned.

---

**Question 2.** `kubectl` returns connection refused on the control plane. Which tool shows why the API server container exited?

A) `crictl logs` with the ID of the exited API server container  
B) `kubectl logs` on the API server mirror Pod in `kube-system`  
C) `kubeadm token create --print-join-command`  
D) `kubectl describe node` for the control plane node  

**Answer: A**  
Explanation: With the API server down, every `kubectl` command fails, but `crictl` reads the runtime directly. The join command has nothing to do with diagnostics.

---

**Question 3.** How do you restart a static Pod after changing its configuration file in the manifests directory?

A) Run `kubectl rollout restart` on the mirror Pod  
B) Delete the mirror Pod with `kubectl delete pod` and let a controller recreate it  
C) Run `systemctl restart` with the component name  
D) Nothing extra is needed: the kubelet notices the file change and recreates the Pod  

**Answer: D**  
Explanation: The kubelet watches the manifests directory and applies changes by itself. Deleting the mirror Pod does not restart the static Pod, and control plane components in kubeadm clusters are not systemd services.

---

**Question 4.** Where should you put the backup of a manifest before editing it?

A) Next to the original in `/etc/kubernetes/manifests` with a `.bak` suffix  
B) In a directory outside the manifests directory, such as `/root`  
C) In a ConfigMap in the `kube-system` namespace  
D) In `/var/lib/kubelet/config.yaml` as a commented block  

**Answer: B**  
Explanation: The kubelet may treat files in the manifests directory as Pod definitions regardless of the suffix, which can create conflicts. A ConfigMap is unreachable when the API server is broken.

---

**Question 5.** After `kubeadm certs renew all`, what still has to happen for the control plane to use the new certificates?

A) Run `kubeadm init` again on the control plane node  
B) Recreate every node's Node object from the control plane  
C) Replace the cluster CA with a freshly generated one  
D) Restart the control plane static Pods so they load the new files  

**Answer: D**  
Explanation: Running components keep the old certificates in memory until restarted. Renewal does not require a new cluster initialization, new Node objects or a new CA.
