# Day 5 - Week 2 Review: System and Microservice Hardening

## 📌 Key Takeaways

- Reduce the node first: unused services, packages, modules, accounts, and ports.
- AppArmor and seccomp confine processes; `Localhost` profiles must exist on the node.
- Pod Security Admission enforces standards per namespace, and `restricted` needs explicit securityContext fields.
- Encrypt Secrets at rest, rewrite existing ones, and prove it in etcd.
- Use RuntimeClass and layered controls when workloads cannot be trusted equally.

## Review Map

| Topic | Where the setting lives | How to verify |
|---|---|---|
| Services and ports | systemd, firewall | `ss -tulpn`, `systemctl is-enabled` |
| Kernel modules | `/etc/modprobe.d/` | `lsmod` |
| Users and groups | `/etc/passwd`, groups, sudoers | `id`, `passwd -S` |
| AppArmor | kernel profile + `appArmorProfile` | `/proc/1/attr/current` |
| seccomp | kubelet seccomp directory + `seccompProfile` | `grep Seccomp /proc/1/status` |
| Pod Security | namespace labels | create a violating Pod |
| Secret encryption | `EncryptionConfiguration` | `etcdctl get` shows `k8s:enc:` |
| Sandbox | RuntimeClass `handler` | `runtimeClassName`, `dmesg` |

## Layers of Defence

![Five layers of defence from node to isolation](/diagrams/en/cks-w2-defense-layers.svg)

1. **Node**: fewer services, fewer users, fewer ports.
2. **Kernel**: AppArmor, seccomp, dropped capabilities.
3. **Pod admission**: Pod Security Standards.
4. **Data**: Secret encryption and tight RBAC.
5. **Isolation**: sandbox runtimes and tenant controls.

No single layer is complete. An exam task usually targets one layer, so change only that and check nothing else broke.

## Fast Templates

```bash
kubectl label ns NS pod-security.kubernetes.io/enforce=restricted
kubectl run p --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > p.yaml
kubectl explain pod.spec.containers.securityContext
kubectl explain runtimeclass
```

`kubectl explain` is the fastest way to recall a field name during the exam.

## Common Mistakes

| Mistake | Correct form |
|---|---|
| AppArmor file name used as profile name | The name after `profile` |
| Absolute path in seccomp `localhostProfile` | Path relative to the kubelet seccomp directory |
| `capabilities` written at Pod level | Container `securityContext` |
| `identity` listed first in encryption config | Put the encrypting provider first |
| Encryption file not mounted into the static Pod | Add `volumes` and `volumeMounts` |
| Firewall enabled before allowing SSH | Allow SSH first |

## Which Control Answers Which Risk

| Risk in the task | First control to reach for |
|---|---|
| A program in a container writes where it should not | `readOnlyRootFilesystem` or AppArmor |
| A program makes an unexpected kernel call | seccomp |
| A Pod asks for host access | Pod Security Admission |
| Secrets readable from an etcd backup | Encryption at rest |
| Untrusted code next to sensitive workloads | RuntimeClass sandbox, separate nodes |
| An unexpected port open on a node | Stop the unit, then firewall |

- When two controls could work, pick the one the task names. Extra changes can break grading checks.
- After editing a Deployment, wait for `rollout status`. A stuck rollout leaves the old, unhardened Pods running.
- For node tasks, confirm you are on the right host with `hostname` before changing anything.

## Mixed Practice Tasks

### Task 1. Restricted-compliant Pod

Create namespace `vault` enforcing `restricted`, then run a `busybox:1.36` Pod that is admitted.

**Solution**

```bash
kubectl create ns vault
kubectl label ns vault pod-security.kubernetes.io/enforce=restricted
kubectl -n vault run ok --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > ok.yaml
```

Add to `ok.yaml`: Pod `securityContext` with `runAsNonRoot: true`, `runAsUser: 10001`, `seccompProfile.type: RuntimeDefault`; container `securityContext` with `allowPrivilegeEscalation: false` and `capabilities.drop: ["ALL"]`. Then `kubectl apply -f ok.yaml`.

**Verify**: `kubectl -n vault get pod ok` shows `Running`.

### Task 2. Close a port and a module

On `node01`, stop the unit listening on 9100 and prevent loading `sctp`.

**Solution**

```bash
sudo ss -tlpn | grep 9100
sudo systemctl disable --now UNIT
printf 'blacklist sctp\ninstall sctp /bin/false\n' | sudo tee /etc/modprobe.d/sctp.conf
sudo modprobe -r sctp
```

**Verify**: `ss -tlpn | grep 9100` and `lsmod | grep sctp` print nothing.

### Task 3. Prove encryption

**Solution**

```bash
kubectl -n default create secret generic proof --from-literal=k=v
sudo ETCDCTL_API=3 etcdctl --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  get /registry/secrets/default/proof | hexdump -C | head
```

**Verify**: the output contains `k8s:enc:` and not the value `v` in clear form after the prefix.

### Task 4. Sandbox one Deployment

Run Deployment `untrusted` with the existing RuntimeClass `gvisor`.

**Solution**

```bash
kubectl get runtimeclass
kubectl patch deployment untrusted -p '{"spec":{"template":{"spec":{"runtimeClassName":"gvisor"}}}}'
kubectl rollout status deployment untrusted
```

**Verify**: `kubectl get pods -o custom-columns=NAME:.metadata.name,RC:.spec.runtimeClassName` shows `gvisor`. If the new Pods stay `Pending` or fail, check that the nodes chosen have the runtime handler.

Next week covers network encryption and the software supply chain.

## 📖 Glossary

- **Defence in depth** : Several independent layers of protection.
- **Confinement** : Limiting what a process can access or call.
- **Admission** : The check before an object is stored.
- **Static Pod** : A Pod run by the kubelet from a manifest file.
- **Key rotation** : Replacing encryption keys in a controlled order.
- **Sandbox runtime** : A runtime that adds a boundary around containers.
- **Attack surface** : Everything that could be used by an attacker.

## 📝 Practice Questions

**Question 1.** A Pod stays unable to start after adding a seccomp `Localhost` profile. What do you check first?

A) Whether the Pod's ServiceAccount has a RoleBinding that permits seccomp  
B) Whether the profile file exists on the node at the given relative path  
C) Whether the namespace has a NetworkPolicy  
D) The size of the cluster's etcd database  

**Answer: B**  
Explanation: A Localhost profile must be present on the node where the Pod runs. The other items do not affect profile loading.

---

**Question 2.** Which restricted-level requirement is missing from a Pod that only sets `runAsNonRoot: true` and `capabilities.drop: ["ALL"]`?

A) `readOnlyRootFilesystem: true`  
B) `hostUsers: false`  
C) `runtimeClassName: gvisor` and a `nodeSelector` for it  
D) `allowPrivilegeEscalation: false` and a seccomp profile  

**Answer: D**  
Explanation: Restricted also requires disabling privilege escalation and setting seccomp to RuntimeDefault or Localhost. The other fields are optional.

---

**Question 3.** Which change stops a service from starting at boot and stops it now?

A) `systemctl stop NAME`  
B) `systemctl disable --now NAME`  
C) `systemctl daemon-reload`  
D) `systemctl status NAME`  

**Answer: B**  
Explanation: `disable --now` does both. `stop` alone leaves it enabled for the next boot.

---

**Question 4.** Where is the AppArmor profile name placed in a Pod manifest?

A) `metadata.annotations.apparmorName`  
B) `spec.runtimeClassName`  
C) `securityContext.appArmorProfile.localhostProfile`  
D) `securityContext.seccompProfile.localhostProfile`  

**Answer: C**  
Explanation: With `type: Localhost`, the loaded profile's name goes in `localhostProfile` under `appArmorProfile`.

---

**Question 5.** After changing the API server manifest for encryption, the API server does not return. Which cause is most likely?

A) Old Secrets have not yet been rewritten  
B) The etcdctl client is not installed on the node  
C) No Secret of any type exists in the default namespace yet  
D) The config file path is not mounted into the static Pod  

**Answer: D**  
Explanation: The container cannot see host files without a volume mount, so it fails to start. Unrewritten Secrets do not stop the API server.

---

**Question 6.** Which of the following does a namespace provide by itself?

A) A scope for names, RBAC bindings, quotas, and policies  
B) Network isolation from the Pods in all other namespaces  
C) A separate kernel for its Pods  
D) Automatic encryption of its Secrets  

**Answer: A**  
Explanation: A namespace is a scope. Isolation comes from the policies you attach to it.

---

**Question 7.** Which statement about Secrets is correct?

A) Base64 encoding encrypts the value with a cluster key  
B) Secrets are always encrypted in etcd by default in kubeadm  
C) Anyone able to create Pods in the namespace can reach them  
D) Only cluster administrators can read a Secret mounted in a Pod  

**Answer: C**  
Explanation: A Pod can mount any Secret in its namespace, so Pod creation rights imply access. Base64 is only encoding.

---

**Question 8.** An untrusted workload must not share the host kernel directly. What do you use?

A) A RuntimeClass pointing to a sandboxed runtime handler  
B) A ResourceQuota limiting CPU and memory in the namespace  
C) A NetworkPolicy with default deny for the namespace  
D) A PodDisruptionBudget for the workload  

**Answer: A**  
Explanation: Sandbox runtimes add a user-space kernel or a VM. The other objects limit resources, traffic, or disruption.

---

**Question 9.** Which command shows the field names allowed in a container's securityContext?

A) `kubectl api-versions`  
B) `kubectl get events`  
C) `kubectl explain pod.spec.containers.securityContext`  
D) `kubectl get pod -o jsonpath='{.items[*].spec.securityContext}'`  

**Answer: C**  
Explanation: `explain` prints the schema of the given path from the live API.

---

**Question 10.** A group of users on a node can use the container runtime socket. What is the best remediation?

A) Add a NetworkPolicy to the `default` namespace  
B) Remove unneeded members from the group that owns the socket  
C) Set `readOnlyRootFilesystem` on every running Pod  
D) Encrypt Secrets at rest with `secretbox`  

**Answer: B**  
Explanation: Socket access is root-equivalent on the host and is governed by Linux group membership, not by Kubernetes objects.
