# Day 5 - Final Checklist and Week 4 Review

## 📌 Key Takeaways

- CKS: **2 hours**, performance-based, about 15 to 20 tasks, Kubernetes **v1.37**, pass mark **67%**.
- You must have **passed CKA** before taking CKS. The fee is **US$445** with one retake, and the certification is valid for **2 years**.
- Exam tasks are offered in English, Japanese and Simplified Chinese; **Korean is not offered**.
- Speed comes from imperative commands, the right doc page and a habit of verifying.

## Domains and weights

| Domain | Weight | Core skills |
|---|---|---|
| Minimize Microservice Vulnerabilities | 20% | Pod Security, Secrets, isolation, Pod-to-Pod encryption |
| Supply Chain Security | 20% | minimal images, SBOM, registry rules, static analysis |
| Monitoring, Logging and Runtime Security | 20% | Falco, investigation, immutability, audit logs |
| Cluster Setup | 15% | NetworkPolicy, CIS benchmark, Ingress TLS, binary verification |
| Cluster Hardening | 15% | RBAC, ServiceAccounts, API access, upgrades |
| System Hardening | 10% | host footprint, AppArmor, seccomp |

## Allowed documentation

kubernetes.io/docs and kubernetes.io/blog, falco.org/docs, kubernetes-sigs.github.io/bom, etcd.io/docs, the ingress-nginx nginx-configuration page, docs.cilium.io and istio.io/latest/docs. For other tools, use built-in help such as `trivy image --help`.

## Checklist by area

**Setup and hardening**

- [ ] Default-deny NetworkPolicy plus precise allows, including DNS egress when egress is denied
- [ ] Block node metadata with `ipBlock` `except`
- [ ] Run `kube-bench` and fix findings in manifests or the kubelet config
- [ ] Create TLS Secrets and Ingress TLS
- [ ] Verify binaries with `sha256sum` or `sha512sum`
- [ ] Least-privilege Roles; check with `kubectl auth can-i`
- [ ] Restrict API access: anonymous auth, authorization modes, `NodeRestriction`
- [ ] Upgrade with `kubeadm` in the documented order

**System and microservices**

- [ ] Remove services, packages and open ports you do not need
- [ ] Apply AppArmor and seccomp profiles
- [ ] Label namespaces for Pod Security Admission
- [ ] Encrypt Secrets at rest and verify in etcd
- [ ] Use RuntimeClass for sandboxed runtimes
- [ ] Cilium encryption or Istio `STRICT` mTLS

**Supply chain and runtime**

- [ ] Multi-stage, non-root, pinned images
- [ ] `bom generate`, `trivy image`, `kubesec scan`, `kube-linter lint`
- [ ] ValidatingAdmissionPolicy or ImagePolicyWebhook
- [ ] Falco rule changes with `override`
- [ ] Audit policy and API server mounts
- [ ] Read-only root filesystem with `emptyDir`

## Exam-day routine

1. Read the whole task, note the host, context and namespace.
2. `ssh` or switch as instructed, and return when done.
3. Back up before editing control plane files.
4. Generate YAML with `--dry-run=client -o yaml`, edit, apply.
5. Verify, then move on. Flag anything slow.

![Exam day routine of reading, switching, backing up, applying and verifying](/diagrams/en/cks-w4-exam-day-routine.svg)

```bash
kubectl config use-context CONTEXT
kubectl config set-context --current --namespace=NS
kubectl explain pod.spec.securityContext --recursive | less
crictl ps -a
journalctl -u kubelet --since "5 min ago"
```

## Traps that cost points

| Trap | Better habit |
|---|---|
| Working on the wrong node or context | Read the first line of the task twice |
| API server broken by a YAML typo | Change one thing, watch `crictl ps` |
| Policy created but not bound | Check the binding and test with a server dry run |
| Profile loaded on the wrong node | Check where the Pod is scheduled |
| Answer file in the wrong path | Copy the path from the task |

## The last week before the exam

- Redo the hands-on tasks from all four weeks without looking at the solutions.
- Time yourself per task. Anything over ten minutes is a topic to practice again.
- Practice finding pages in the allowed documentation, so you can copy a NetworkPolicy, audit policy or AppArmor example quickly.
- Edit YAML in `vim` with `set et ts=2 sw=2` until indentation errors stop happening.
- Check your ID, webcam, desk and network following the exam provider's current instructions.

## Hands-on Tasks

**Task 1.** Verify that a downloaded `kubectl` binary matches its published checksum.

**Solution**

```bash
curl -LO "https://dl.k8s.io/release/v1.37.0/bin/linux/amd64/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
```

**Verify:** the output says `kubectl: OK`. In the exam the expected hash is normally provided to you.

**Task 2.** Block egress to the cloud metadata address from namespace `apps` while allowing other egress.

**Solution**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-metadata
  namespace: apps
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except: ["169.254.169.254/32"]
```

**Verify**

```bash
kubectl -n apps run t --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://169.254.169.254
```

The request should time out.

That completes the four-week CKS plan. Repeat the practice set until you can finish it comfortably.

## 📖 Glossary

- **Performance-based exam** : You are graded on what you configure in real environments, not on multiple choice.
- **Domain weight** : The share of the score that a topic area carries.
- **Least privilege** : Granting only the permissions that a task actually needs.
- **Checksum** : A hash used to confirm a downloaded file is unchanged.
- **Metadata endpoint** : A node-local cloud address that can expose credentials to workloads.

## 📝 Practice Questions

**Question 1.** What must you have done before you can take the CKS exam?

A) Passed the CKAD exam  
B) Completed two years of Kubernetes work  
C) Passed the CKA exam  
D) Passed both CKA and CKAD  

**Answer: C**  
Explanation: CKS requires having passed CKA. CKAD and a set amount of work experience are not prerequisites.

---

**Question 2.** After a default-deny egress policy, application Pods can no longer resolve Service names. What is missing?

A) An egress rule allowing DNS on port 53 over UDP and TCP  
B) An ingress rule that allows the application Pods to reach themselves  
C) A `NodePort` Service in front of CoreDNS  
D) A larger CoreDNS replica count  

**Answer: A**  
Explanation: DNS queries are egress traffic and are blocked by the deny policy. Allow port 53 on both protocols to the cluster DNS Pods.

---

**Question 3.** Which command shows what ServiceAccount `build` in namespace `ci` is allowed to do?

A) `kubectl get serviceaccount build -n ci -o yaml --show-managed-fields`  
B) `kubectl auth can-i --list --as=system:serviceaccount:ci:build -n ci`  
C) `kubectl describe ns ci`  
D) `kubectl get clusterroles build`  

**Answer: B**  
Explanation: `auth can-i --list` with impersonation evaluates all bindings. The ServiceAccount object does not list permissions, and a ClusterRole with the same name is not necessarily bound to it.

---

**Question 4.** A seccomp profile file is stored at `/var/lib/kubelet/seccomp/profiles/audit.json`. What is the correct `localhostProfile` value?

A) `/var/lib/kubelet/seccomp/profiles/audit.json`  
B) `audit`  
C) `localhost/audit.json`  
D) `profiles/audit.json`  

**Answer: D**  
Explanation: For `type: Localhost`, the path is relative to the kubelet's seccomp directory. An absolute path or a bare name will not be found.

---

**Question 5.** Which label enforces the `baseline` Pod Security Standard on a namespace?

A) `pod-security.kubernetes.io/audit=baseline`  
B) `pod-security.kubernetes.io/enforce=baseline`  
C) `security.kubernetes.io/psp=baseline`  
D) `pod-security.kubernetes.io/warn=baseline`  

**Answer: B**  
Explanation: Only `enforce` rejects violating Pods. `audit` and `warn` record or warn without blocking, and PodSecurityPolicy has been removed from Kubernetes.

---

**Question 6.** The API server does not restart after you added an audit flag. Which is the best first check?

A) `kubectl get events -n kube-system`  
B) `etcdctl member list`  
C) `crictl ps -a` and the API server container logs  
D) `kubectl rollout undo` for the static Pod  

**Answer: C**  
Explanation: `kubectl` needs the API server, so look at the runtime and `/var/log/pods`. A static Pod has no rollout history to undo.

---

**Question 7.** Which choice best protects a node from a container that needs no extra kernel privileges?

A) Drop all capabilities and disallow privilege escalation  
B) Run it as root but in a dedicated namespace  
C) Give it `hostPID: true` so it can be monitored  
D) Set a high CPU limit so it cannot be preempted  

**Answer: A**  
Explanation: Removing capabilities and escalation limits what a compromised process can do. A namespace alone is not a security boundary for the kernel, and host access widens the risk.

---

**Question 8.** Which statement about the exam language is correct?

A) Tasks can be taken in Korean if you request it when scheduling the exam  
B) Tasks are offered only in English  
C) Each task is shown in all languages at once  
D) Tasks are available in English, Japanese or Simplified Chinese  

**Answer: D**  
Explanation: The exam tasks are offered in those three languages. Korean is not among them, so practice reading tasks in English.

---

**Question 9.** You need to stop a compromised Pod's traffic but keep it for analysis. What is the right action?

A) Delete the Pod right away and inspect the image in the registry later  
B) Label it and apply a NetworkPolicy that denies both directions  
C) Scale CoreDNS to zero  
D) Set `restartPolicy: Never` on the running Pod  

**Answer: B**  
Explanation: A selective deny policy isolates only that Pod and keeps its state. Scaling CoreDNS breaks the whole cluster, and deletion loses evidence.

---

**Question 10.** When you edit a control plane static Pod manifest, how is the change applied?

A) The kubelet notices the file change and recreates the Pod  
B) You must run `kubectl apply` on the manifest file  
C) The Deployment controller notices it and performs a rolling update  
D) You must reboot the node every time  

**Answer: A**  
Explanation: The kubelet watches the static Pod directory. Static Pods are not managed by Deployments, and a reboot or `kubectl apply` is not needed.
