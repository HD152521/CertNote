# Day 5 - Week 5 Review: Troubleshooting

## 📌 Key Takeaways

- Start every problem with the cheapest evidence: `get`, `describe`, events, then logs.
- Nodes: conditions first, then kubelet and containerd on the host.
- Control plane: static Pod manifests in `/etc/kubernetes/manifests`, read with `crictl` when the API is down.
- Applications: `logs --previous`, exit codes and Pod status names.
- Networking: Pods, EndpointSlices, Service, DNS, kube-proxy, CNI, NetworkPolicy.

![Collect evidence in the order get, describe, events, logs.](/diagrams/en/cka-w5-evidence-order.svg)

## One-Page Decision Map

| You see | First command | Likely area |
|---|---|---|
| Node `NotReady` | `kubectl describe node` | kubelet, runtime, CNI |
| `kubectl` connection refused | `crictl ps -a` | API server, etcd, kubelet |
| Pending, no events | `kubectl get pods -n kube-system` | scheduler |
| Pending, `FailedScheduling` | `kubectl describe pod` | resources, taints, PVC |
| `CrashLoopBackOff` | `kubectl logs --previous` | application or command |
| `ImagePullBackOff` | `kubectl describe pod` | image or credentials |
| Service returns nothing | `kubectl get endpointslices` | selector, readiness, port |
| Name lookup fails | check CoreDNS Pods | DNS or egress policy |

## Files and Commands to Recall

### Paths

| Path | Content |
|---|---|
| `/etc/kubernetes/manifests` | static Pod manifests |
| `/var/lib/kubelet/config.yaml` | kubelet configuration |
| `/etc/kubernetes/kubelet.conf` | kubelet kubeconfig |
| `/etc/kubernetes/pki` | certificates |
| `/var/log/pods` | container log files |
| `/etc/cni/net.d` | CNI configuration |

### Command chain

```bash
kubectl get nodes,pods -A -o wide
kubectl describe pod NAME -n NS
kubectl events --for pod/NAME -n NS
kubectl logs NAME -n NS -c CONTAINER --previous
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 50
crictl ps -a
crictl logs CONTAINER_ID
kubeadm certs check-expiration
```

## Habits for the Exam

- Read the task and note the host to `ssh` into. Nested SSH is not supported, so `exit` before the next host.
- Change one thing, then verify. Do not stack several edits.
- Back up manifests outside the manifests directory.
- Make service fixes persistent with `systemctl enable --now`.
- Check that the final state matches the task wording, including namespace and names.

## Common Fix Patterns

| Fault | Fix |
|---|---|
| kubelet stopped | `systemctl enable --now kubelet` |
| Runtime stopped | `systemctl enable --now containerd`, then restart the kubelet |
| Wrong flag in a static Pod | edit the manifest, wait for the container to return |
| Selector mismatch | `kubectl set selector` or `kubectl edit svc` |
| Missing ConfigMap or Secret | `kubectl create cm` or `kubectl create secret`, then check the Pod |
| Wrong image | `kubectl set image` on the controller, not on the Pod |
| Cordoned node | `kubectl uncordon` |

- Fix the controller that owns a Pod. Editing a Pod created by a Deployment is lost at the next rollout.
- Check `ownerReferences` or the Pod name pattern to find that controller.

## Self-Test Before Moving On

- Can you recover a stopped kubelet without looking anything up?
- Can you name the three places to look when `kubectl` is refused: container list, container log, kubelet journal?
- Can you tell from an empty EndpointSlice whether the selector or readiness is at fault?
- Can you write an egress policy that keeps DNS working?

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/tasks/debug/`.

### Task 1. Combined node and Pod failure

Pods on `worker1` are stuck. The node is `NotReady` and containerd is stopped. Restore service.

Solution:

```bash
kubectl describe node worker1
ssh worker1
sudo systemctl status containerd kubelet
sudo systemctl enable --now containerd
sudo systemctl restart kubelet
exit
```

Verify:

```bash
kubectl get node worker1
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
```

### Task 2. Application cannot reach its database

`app` in `shop` cannot connect to Service `db`, and the Service has no endpoints.

Solution:

```bash
kubectl get svc db -n shop -o jsonpath='{.spec.selector}'
kubectl get pods -n shop --show-labels
kubectl edit svc db -n shop
```

Verify:

```bash
kubectl get endpointslices -n shop -l kubernetes.io/service-name=db
```

### Task 3. Collect evidence

Write all `Warning` events in namespace `shop` to `/tmp/warnings.txt`.

Solution:

```bash
kubectl get events -n shop --field-selector type=Warning --sort-by=.lastTimestamp > /tmp/warnings.txt
```

Verify:

```bash
head /tmp/warnings.txt
```

## 📖 Glossary

- **Triage** : quickly sorting symptoms to find the layer at fault.
- **Event** : a short-lived record of something that happened to an object.
- **Static Pod** : a Pod run by the kubelet from a local manifest.
- **Endpoint** : an address and port that actually receives Service traffic.
- **Readiness probe** : a check that decides whether a Pod may receive traffic.
- **Exit code** : the number that describes how a process ended.

## 📝 Practice Questions

**Question 1.** A node is `NotReady` and the kubelet journal reports that it cannot connect to the container runtime socket. What do you check next?

A) The kube-scheduler manifest on the control plane  
B) The containerd service on that node  
C) The `kube-dns` Service endpoints  
D) The Deployment rollout history of the affected apps  

**Answer: B**  
Explanation: The kubelet cannot run Pods without its CRI runtime, so containerd is the next layer. The scheduler, DNS and rollouts cannot explain a missing runtime socket.

---

**Question 2.** You need to see why the etcd container keeps exiting while the API server is down. Which command sequence works?

A) `kubectl get pod -n kube-system` followed by `kubectl logs`  
B) `kubectl describe node` followed by `kubectl top node`  
C) `systemctl status etcd` followed by `journalctl -u etcd`  
D) `crictl ps -a` followed by `crictl logs` with the container ID  

**Answer: D**  
Explanation: In a kubeadm cluster etcd is a static Pod, not a systemd service, and `kubectl` needs the API server, which needs etcd.

---

**Question 3.** New Pods are `Pending` with a `FailedScheduling` event about an untolerated taint. What is true?

A) The scheduler works, but no node accepted the Pod  
B) The scheduler is down and must be restarted from its manifest  
C) The kubelet on the target node has crashed during image pull  
D) CoreDNS cannot resolve the name of the chosen node  

**Answer: A**  
Explanation: A `FailedScheduling` event is written by the scheduler, so it is running. Image pulls happen only after a node has been assigned.

---

**Question 4.** Which command shows the log of the earlier, crashed instance of the container `app` in Pod `web`?

A) `kubectl logs web -c app --tail=0`  
B) `kubectl logs web --all-containers`  
C) `kubectl logs web -c app --previous`  
D) `kubectl attach web -c app`  

**Answer: C**  
Explanation: `--previous` selects the terminated instance. The other commands show only current output or nothing.

---

**Question 5.** A Service's endpoints are correct but all connections time out after a new NetworkPolicy was applied. What is the most likely issue?

A) The Service `clusterIP` has to be recreated by deleting the Service  
B) The Pods need more CPU before they can answer requests  
C) kube-proxy must be switched to a different proxy mode  
D) The policy selects the Pods and does not allow this source and port  

**Answer: D**  
Explanation: A selected Pod accepts only what policies allow, and blocked packets are typically dropped, which looks like a timeout. The other changes do not address the policy.

---

**Question 6.** After editing `/etc/kubernetes/manifests/kube-scheduler.yaml`, the Pod does not come back and no container exists. Where is the reason most likely recorded?

A) In the logs of the kube-proxy DaemonSet  
B) In the kubelet journal on the control plane node  
C) In the events of the `default` namespace only  
D) In the CoreDNS ConfigMap  

**Answer: B**  
Explanation: The kubelet parses manifests and creates the containers, so parse or creation errors appear in its journal.

---

**Question 7.** `kubectl top pods` works for some namespaces but returns nothing for a Pod created a few seconds ago. What is the sensible reading?

A) The Pod has not written any logs yet, so no usage metrics can be computed for it  
B) metrics-server ignores Pods that are managed by a Deployment  
C) Metrics are collected periodically, so a new Pod may not have data yet  
D) The Pod must have CPU limits before it can appear in `top`  

**Answer: C**  
Explanation: metrics-server scrapes kubelets at intervals. Logs, ownership and limits are not prerequisites for usage metrics.

---

**Question 8.** `kubectl` fails with `x509: certificate has expired`. Which command shows what is expired on a kubeadm control plane?

A) `kubeadm certs check-expiration`  
B) `kubeadm token list`  
C) `kubectl config get-contexts`  
D) `etcdutl snapshot status`  

**Answer: A**  
Explanation: `check-expiration` lists kubeadm-managed certificates with their expiry dates. Tokens, contexts and snapshot files are different things.

---

**Question 9.** Nodes are healthy, but `nslookup web.shop` fails from every Pod while connecting to the Service IP works. What is the best first check?

A) The `targetPort` and port names declared in the `web` Service definition  
B) The CoreDNS Pods and the endpoints of the `kube-dns` Service  
C) The kubelet certificates on every worker node  
D) The labels of the `shop` namespace  

**Answer: B**  
Explanation: The IP path works, so only name resolution is broken. The Service's `targetPort` would also affect connections by IP.

---

**Question 10.** A container exits with code 127 immediately after starting. What is the likely cause?

A) The kernel killed the process because it went over its memory limit  
B) The liveness probe failed three times in a row  
C) The node was drained while the container was starting  
D) The command or executable specified does not exist in the image  

**Answer: D**  
Explanation: 127 is the shell convention for command not found. Memory kills and probe kills show 137, and draining evicts Pods rather than producing this code.
