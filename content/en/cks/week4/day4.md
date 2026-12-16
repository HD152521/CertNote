# Day 4 - Full Practice Task Set

## 📌 Key Takeaways

- Simulate the exam: **2 hours**, performance-based tasks on live clusters, pass mark **67%**.
- Do the tasks you know first, and leave long or unfamiliar ones for a second pass.
- Back up every static Pod manifest **outside** `/etc/kubernetes/manifests` before editing it.
- Verify each task with a command; a saved file that was never applied earns nothing.

## How to use this set

Set a 110-minute timer and keep 10 minutes for review. Use only kubernetes.io/docs, falco.org/docs, kubernetes-sigs.github.io/bom, etcd.io/docs, the ingress-nginx nginx-configuration page, docs.cilium.io and istio.io/latest/docs. In the real exam, each task names the host and context: switch first.

![Time plan going through familiar tasks, harder tasks, then review](/diagrams/en/cks-w4-exam-time-plan.svg)

```bash
alias k=kubectl
export do="--dry-run=client -o yaml"
kubectl config use-context CONTEXT
```

## Verification cheat sheet

| Area | One command that proves it |
|---|---|
| RBAC | `kubectl auth can-i VERB RESOURCE --as=USER -n NS` |
| Admission | `kubectl run x --image=IMG -n NS --dry-run=server` |
| NetworkPolicy | a `wget -T 3` from an allowed and a denied Pod |
| Static Pod change | `crictl ps`, then `kubectl get nodes` |
| Audit | `tail -1` of the audit log |
| Falco | `falco -V FILE` |

## Hands-on Tasks

### Cluster setup and hardening

**Task 1.** Deny all ingress in namespace `red`, then allow TCP 8080 to `app=api` from Pods in namespace `blue`.

**Solution**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: default-deny, namespace: red}
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: api-from-blue, namespace: red}
spec:
  podSelector: {matchLabels: {app: api}}
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: {kubernetes.io/metadata.name: blue}
      ports: [{protocol: TCP, port: 8080}]
```

**Verify:** `kubectl -n red describe netpol`, then test from `blue` and from `default`.

**Task 2.** ServiceAccount `ci` in `dev` may only get, list and watch Pods.

**Solution**

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding ci-pod-reader --role=pod-reader --serviceaccount=dev:ci
kubectl get rolebinding,clusterrolebinding -A -o wide | grep ci
```

Delete any broader binding for `ci`.

**Verify:** `kubectl auth can-i --list --as=system:serviceaccount:dev:ci -n dev`

**Task 3.** Stop automatic token mounting for Deployment `web` in `dev`.

**Solution**

```bash
kubectl -n dev patch deploy web -p '{"spec":{"template":{"spec":{"automountServiceAccountToken":false}}}}'
```

**Verify:** `kubectl -n dev exec deploy/web -- ls /var/run/secrets/kubernetes.io/serviceaccount` fails.

**Task 4.** `kube-bench` reports that the kubelet allows anonymous access. Fix it on the worker.

**Solution:** in `/var/lib/kubelet/config.yaml` set `authentication.anonymous.enabled: false` and `authorization.mode: Webhook`, then `systemctl restart kubelet`.

**Verify:** `kubectl get nodes` shows `Ready`.

**Task 5.** Serve `app.example.com` in `web` over TLS with the given certificate.

**Solution**

```bash
kubectl -n web create secret tls app-tls --cert=tls.crt --key=tls.key
kubectl -n web create ingress app --class=nginx \
  --rule="app.example.com/*=app:80,tls=app-tls"
```

**Verify:** `curl -kv https://app.example.com` using the ingress address (`--resolve`).

### System and microservice hardening

**Task 6.** A node runs an unneeded service listening on port 21. Stop and disable it.

**Solution**

```bash
ss -lntp | grep ':21'
systemctl status SERVICE
systemctl disable --now SERVICE
```

**Verify:** `ss -lntp | grep ':21'` prints nothing.

**Task 7.** Load the AppArmor profile in `/etc/apparmor.d/deny-write` on the node and use it in Pod `aa` (profile name `deny-write`).

**Solution**

```bash
apparmor_parser -r /etc/apparmor.d/deny-write
aa-status | grep deny-write
```

```yaml
securityContext:
  appArmorProfile:
    type: Localhost
    localhostProfile: deny-write
```

**Verify:** `kubectl exec aa -- touch /tmp/x` is denied if the profile blocks writes.

**Task 8.** Enforce the `restricted` Pod Security Standard on namespace `team`.

**Solution**

```bash
kubectl label ns team pod-security.kubernetes.io/enforce=restricted
kubectl -n team get deploy,rs
```

Fix workloads with `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]` and a `RuntimeDefault` seccomp profile.

**Verify:** `kubectl -n team run p --image=nginx --dry-run=server` is rejected.

**Task 9.** Run Pod `sandboxed` with the runtime handler `runsc`.

**Solution**

```yaml
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata: {name: gvisor}
handler: runsc
---
apiVersion: v1
kind: Pod
metadata: {name: sandboxed}
spec:
  runtimeClassName: gvisor
  containers: [{name: c, image: nginx:1.29}]
```

**Verify:** `kubectl exec sandboxed -- dmesg | head` shows gVisor messages.

**Task 10.** Encrypt Secrets at rest.

**Solution:** write an `EncryptionConfiguration` (`apiserver.config.k8s.io/v1`) whose `resources` entry for `secrets` lists an `aescbc` provider with a base64 32-byte key first and `identity: {}` last. Add `--encryption-provider-config`, mount the file, then rewrite existing Secrets.

```bash
head -c 32 /dev/urandom | base64
kubectl get secrets -A -o json | kubectl replace -f -
```

**Verify:** `etcdctl get /registry/secrets/NS/NAME` (with certificates) shows `k8s:enc:aescbc:v1:`.

### Supply chain

**Task 11.** Delete Deployments in `scan` whose images have CRITICAL CVEs.

**Solution**

```bash
kubectl -n scan get deploy -o wide
trivy image --severity CRITICAL --scanners vuln IMAGE
kubectl -n scan delete deploy NAME
```

**Task 12.** Allow only images from `registry.example.com/` in `prod`.

**Solution:** create a `ValidatingAdmissionPolicy` with `c.image.startsWith('registry.example.com/')` for containers, init containers and ephemeral containers (match `pods/ephemeralcontainers` too), plus a binding with `validationActions: ["Deny"]`.

**Verify:** `kubectl -n prod run x --image=nginx --dry-run=server`

**Task 13.** Produce an SPDX SBOM for `nginx:1.29-alpine` into `/opt/sbom.spdx`.

**Solution**

```bash
bom generate --image nginx:1.29-alpine -o /opt/sbom.spdx
bom document outline /opt/sbom.spdx | head
```

### Runtime

**Task 14.** Find the Pod that starts a shell and scale its Deployment to zero.

**Solution**

```bash
journalctl -u 'falco*' --since "10 min ago" | grep -i shell
crictl inspect CONTAINER_ID | grep io.kubernetes.pod
kubectl -n NS scale deploy NAME --replicas=0
```

**Task 15.** Enable auditing: Secrets at `Metadata`, everything else `None`.

**Solution**

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
    resources: [{group: "", resources: ["secrets"]}]
  - level: None
```

Add `--audit-policy-file`, `--audit-log-path` and both mounts.

**Task 16.** Make Pod `ro` immutable with a read-only root filesystem and writable `/tmp`.

**Solution:** export the YAML, set `readOnlyRootFilesystem: true`, mount an `emptyDir` at `/tmp`, then `kubectl replace --force -f ro.yaml`.

## Scoring yourself

| Result | Next step |
|---|---|
| 13 or more correct in time | Work on speed and verification |
| 9 to 12 | Redo missed areas from weeks 1 to 4 |
| Under 9 | Repeat hands-on tasks day by day |

## 📖 Glossary

- **Context** : A kubeconfig entry that picks the cluster and user your commands use.
- **Static Pod** : A Pod the kubelet runs from a manifest file on the node.
- **RuntimeClass** : The object that selects a different container runtime handler for a Pod.
- **Encryption at rest** : Encrypting data as it is stored in etcd.
- **Server-side dry run** : A request that passes through admission but is not saved.

## 📝 Practice Questions

**Question 1.** You must change the API server manifest. What is the safest habit first?

A) Save a backup copy next to it inside `/etc/kubernetes/manifests`  
B) Copy it to a directory outside `/etc/kubernetes/manifests`  
C) Delete the running mirror Pod with `kubectl`  
D) Stop the kubelet for the rest of the exam  

**Answer: B**  
Explanation: The kubelet watches the manifests directory, so a second copy there can be treated as another manifest. A copy elsewhere lets you restore quickly without side effects.

---

**Question 2.** After enforcing `restricted` on a namespace, a Deployment has no Pods. Where is the rejection reason most visible?

A) In `journalctl -u etcd` on the control plane  
B) In the Service's `endpoints` list  
C) In the events of the ReplicaSet  
D) In the container logs of the old Pods  

**Answer: C**  
Explanation: Pod Security Admission rejects the Pods that the ReplicaSet tries to create, so `kubectl describe rs` shows the violation. No new container exists to produce logs.

---

**Question 3.** Existing Secrets remain readable in etcd after you configured encryption at rest. Why?

A) Encryption applies only to Secrets larger than 1 MiB  
B) The `identity` provider must be listed first  
C) etcd encrypts only after a node reboot  
D) They were written earlier and have not been rewritten  

**Answer: D**  
Explanation: Encryption happens on write. Rewrite existing objects, for example with `kubectl get secrets -A -o json | kubectl replace -f -`. Putting `identity` first would disable encryption for new writes.

---

**Question 4.** A task says a Pod should use a `Localhost` AppArmor profile, but it stays blocked with a profile error. What should you check first?

A) That the profile is loaded on the node running the Pod  
B) That the profile file is stored as a Secret  
C) That the Pod has `hostNetwork: true`  
D) That the Pod's image was rebuilt with the AppArmor profile inside it  

**Answer: A**  
Explanation: AppArmor profiles are loaded into each node's kernel. The `localhostProfile` value must match a loaded profile name on that node; images and Secrets do not carry it.

---

**Question 5.** With little time left, which approach usually scores the most?

A) Restart from task 1 and double-check every line  
B) Spend it all on the single hardest task  
C) Finish quick remaining tasks and verify them  
D) Delete unverified work so nothing is wrong  

**Answer: C**  
Explanation: Partial progress across quick tasks adds more points than one difficult task. Verification catches the common mistakes, such as a wrong namespace.
