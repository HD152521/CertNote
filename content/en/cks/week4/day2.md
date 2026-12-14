# Day 2 - Attack Phases, Investigation and Immutability

## 📌 Key Takeaways

- Attacks move through **phases**; knowing them tells you what evidence to look for and what to cut off.
- Respond in order: **identify, isolate, collect evidence, remediate**. Deleting first destroys evidence.
- **Immutable containers** (read-only root filesystem, no privilege, pinned images) make tampering hard and visible.
- Change workloads by **replacing** them from a new image or manifest, never by patching inside a running container.

## Phases of an attack on a cluster

The MITRE ATT&CK for Containers matrix groups techniques into tactics. Defenders use it to reason about where an alert fits.

| Phase | What it can look like in Kubernetes | Where to look |
|---|---|---|
| Initial access | Exposed app exploited, leaked kubeconfig | Ingress logs, audit logs |
| Execution | A shell or unexpected binary in a container | Falco, `crictl`, processes |
| Persistence | New CronJob, DaemonSet or static Pod | `kubectl get`, `/etc/kubernetes/manifests` |
| Privilege escalation | Privileged Pod, `hostPath`, broad RoleBinding | Pod specs, RBAC objects |
| Defense evasion | Deleted logs, names that imitate system Pods | Audit logs, image names |
| Credential access | Reading mounted tokens or Secrets | Audit logs for `secrets` |
| Lateral movement | Calls to other Pods, the API server, node metadata | NetworkPolicy, flow logs |
| Impact / exfiltration | Cryptomining CPU spikes, outbound transfers | `kubectl top`, network |

## Investigation workflow

![Incident response order: identify, isolate, collect, remediate](/diagrams/en/cks-w4-incident-response.svg)

### Isolate without destroying

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: quarantine
  namespace: shop
spec:
  podSelector:
    matchLabels:
      quarantine: "true"
  policyTypes: ["Ingress", "Egress"]
```

```bash
kubectl -n shop label pod POD quarantine=true
kubectl cordon NODE
```

- A policy with both types and no rules denies all traffic to and from the selected Pods. It works only if the CNI enforces NetworkPolicy.
- Policies are additive: another allow policy that selects the same Pod still allows that traffic. Removing the matching app label takes it out of those policies and out of Services, but a controller then creates a replacement Pod.

### Collect evidence

```bash
kubectl -n shop get pod POD -o yaml > /opt/evidence/pod.yaml
kubectl -n shop logs POD --all-containers > /opt/evidence/logs.txt
kubectl -n shop logs POD -c app --previous
kubectl -n shop get events --sort-by=.lastTimestamp
kubectl -n shop debug -it POD --image=busybox:1.36 --target=app
# on the node
crictl ps
crictl inspect CONTAINER_ID
```

Inside a debug container that shares the target's process namespace, `ps` shows the processes and `/proc/PID/root` exposes their filesystem. Also check the ServiceAccount's permissions:

```bash
kubectl auth can-i --list --as=system:serviceaccount:shop:SA -n shop
```

## Immutability

A container that cannot change is easier to trust: any difference from the image is a red flag.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: immutable-web
spec:
  containers:
    - name: web
      image: nginxinc/nginx-unprivileged:1.29-alpine
      securityContext:
        readOnlyRootFilesystem: true
        allowPrivilegeEscalation: false
        runAsNonRoot: true
        capabilities:
          drop: ["ALL"]
      volumeMounts:
        - name: tmp
          mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir: {}
```

- Mount `emptyDir` only where the app must write (`/tmp`, cache, pid files). Check the crash log to find the path.
- `privileged: true` undermines immutability because the process can remount or reach the host.
- ConfigMaps and Secrets can set `immutable: true` so their data cannot be edited.
- Pin images by digest and use distroless images where possible.

## Signs worth checking on the node and in the cluster

| What to check | Command |
|---|---|
| Processes and open ports on the node | `ps auxf`, `ss -lntp` |
| Unexpected static Pod manifests | `ls -l /etc/kubernetes/manifests` |
| Kubelet messages | `journalctl -u kubelet --since "1 hour ago"` |
| Privileged or host-namespace Pods | `kubectl get pods -A -o yaml`, search `privileged`, `hostPID`, `hostNetwork`, `hostPath` |
| New or broad bindings | `kubectl get clusterrolebinding -o wide` |
| Scheduled persistence | `kubectl get cronjob,daemonset -A` |

A host process can be traced back to its container: `cat /proc/PID/cgroup` shows an ID that you can match with `crictl ps`.

Record what you find before you change it: the object YAML, the image digest and the time. That record is what lets you explain the incident and confirm that the cleanup covered every foothold.

## Hands-on Tasks

Allowed docs: kubernetes.io/docs (Network Policies, Configure a Security Context, Debug Running Pods).

**Task 1.** In namespace `team-b`, delete every Pod that is not immutable: it has no `readOnlyRootFilesystem: true` or runs privileged.

**Solution**

```bash
kubectl -n team-b get pods -o custom-columns='NAME:.metadata.name,RO:.spec.containers[*].securityContext.readOnlyRootFilesystem,PRIV:.spec.containers[*].securityContext.privileged'
kubectl -n team-b delete pod NAME
```

Check every container, including init containers, before deciding.

**Verify**

```bash
kubectl -n team-b get pods
```

**Task 2.** Deployment `web` in `shop` must have a read-only root filesystem and still start.

**Solution**

```bash
kubectl -n shop edit deploy web     # readOnlyRootFilesystem: true
kubectl -n shop logs deploy/web     # find the path it fails to write
```

Add an `emptyDir` volume for each such path.

**Verify**

```bash
kubectl -n shop rollout status deploy/web
kubectl -n shop exec deploy/web -- touch /should-fail
```

The `touch` must fail with a read-only filesystem error.

**Task 3.** Pod `miner` in `shop` is suspected of compromise. Save its YAML and logs, then cut all its traffic without deleting it.

**Solution**

```bash
kubectl -n shop get pod miner -o yaml > /opt/course/2/miner.yaml
kubectl -n shop logs miner > /opt/course/2/miner.log
kubectl -n shop label pod miner quarantine=true
kubectl apply -f quarantine.yaml
kubectl -n shop get netpol
```

**Verify**

```bash
kubectl -n shop exec miner -- wget -qO- -T 3 http://web
kubectl -n shop describe netpol quarantine
```

The request should time out. Check that no other policy allows the Pod.

Tomorrow we record who did what with audit logging.

## 📖 Glossary

- **Tactic** : The goal of an attacker's step, such as persistence or credential access.
- **Quarantine** : Cutting a workload off while keeping it for analysis.
- **Cordon** : Marking a node so no new Pods are scheduled on it.
- **Ephemeral container** : A temporary container added to a running Pod for troubleshooting.
- **Immutable container** : A container whose filesystem and configuration are not changed while it runs.
- **emptyDir** : A scratch volume that exists only as long as the Pod.

## 📝 Practice Questions

**Question 1.** A Pod shows signs of compromise. What is the best first response if the cause must be analyzed?

A) Isolate it with a NetworkPolicy and collect evidence  
B) Delete the Pod and its Deployment at once to remove the threat  
C) Restart the node so memory is cleared  
D) Run `apt-get upgrade` inside the container  

**Answer: A**  
Explanation: Isolation stops further damage while keeping the evidence. Deleting or rebooting destroys it, and patching inside a running container changes the thing you are investigating.

---

**Question 2.** After setting `readOnlyRootFilesystem: true`, nginx crashes while creating a cache file. What is the right fix?

A) Set `readOnlyRootFilesystem: false` again  
B) Run the container as privileged  
C) Add `hostPath` for the whole root filesystem  
D) Mount an `emptyDir` at the path it needs to write  

**Answer: D**  
Explanation: Only the specific writable locations should be volumes, keeping the rest of the image read-only. The other options give up the protection or expose the host.

---

**Question 3.** An attacker creates a CronJob that periodically reopens a connection after Pods are deleted. Which phase does this represent?

A) Initial access  
B) Exfiltration  
C) Persistence  
D) Discovery  

**Answer: C**  
Explanation: Persistence means keeping a foothold after restarts or cleanup, and a scheduled workload does exactly that. Removing only the Pods would leave it in place.

---

**Question 4.** You labeled a Pod to match a deny-all NetworkPolicy, but it can still reach a database. What explains this?

A) Deny rules always lose to any Service definition  
B) Another policy selecting the Pod allows that egress  
C) NetworkPolicy never applies to already running Pods  
D) `kubectl label` needs a Pod restart to take effect  

**Answer: B**  
Explanation: NetworkPolicies are additive, so any selecting policy with a matching allow rule permits the traffic. Also confirm that the CNI enforces policies at all.

---

**Question 5.** Which command attaches a troubleshooting container that can see the processes of container `app`?

A) `kubectl exec -it POD --container=debug -- ps`  
B) `kubectl logs POD -c app --previous`  
C) `kubectl debug -it POD --image=busybox --target=app`  
D) `kubectl attach -it POD -c app --image=busybox -- sh`  

**Answer: C**  
Explanation: `kubectl debug` with `--target` adds an ephemeral container sharing the target's process namespace. `exec` needs an existing container, `logs` only reads output, and `attach` cannot add a container.
