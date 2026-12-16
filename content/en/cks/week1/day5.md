# Day 5 - Week 1 Review: Cluster Setup and Hardening

## 📌 Key Takeaways

- NetworkPolicy is allow-only and additive: start with default deny, add DNS, then add what the application needs.
- kube-bench finds misconfigurations; you fix them in static Pod manifests or the kubelet configuration and confirm recovery.
- RBAC has no deny rules, so least privilege means removing bindings and naming exact verbs and resources.
- The API server path is authentication, authorization, admission; limit anonymous access and keep it patched.
- Every change in the exam ends with verification.

## Review Map

| Topic | Key object or file | Verification |
|---|---|---|
| Network restriction | `NetworkPolicy` | Real connection test from a temporary Pod |
| Metadata protection | egress `ipBlock` with `except` | `kubectl describe netpol` |
| CIS benchmark | manifests, `/var/lib/kubelet/config.yaml` | `kube-bench run` again |
| Ingress TLS | Secret `kubernetes.io/tls`, `spec.tls` | `curl -kv --resolve` |
| Binary integrity | `.sha256` file | `sha256sum --check` |
| RBAC | Role, binding, ServiceAccount | `kubectl auth can-i` |
| API server | `kube-apiserver.yaml` | `crictl ps`, anonymous `can-i` |
| Upgrade | kubeadm, kubelet | `kubectl get nodes` |

## Commands Worth Memorising

```bash
kubectl -n NS create role R --verb=get,list --resource=pods
kubectl -n NS create rolebinding RB --role=R --serviceaccount=NS:SA
kubectl auth can-i --list --as=system:serviceaccount:NS:SA -n NS
kubectl -n NS create secret tls NAME --cert=tls.crt --key=tls.key
kubectl create ingress NAME --rule="host/*=svc:80,tls=secret"
kube-bench run --targets master,node
kubectl drain NODE --ignore-daemonsets
kubectl uncordon NODE
```

## Order of Troubleshooting When a Change Breaks Something

1. Was the API server manifest edited? Check `crictl ps -a` and `crictl logs`.
2. Is the kubelet running? `systemctl status kubelet`, then `journalctl -u kubelet`.
3. Is traffic blocked? List every NetworkPolicy selecting both ends, including DNS.
4. Is it an RBAC refusal? Read the message for user, verb, resource, and namespace.
5. Roll back from your backup when time is short, then retry carefully.

![Flow of checking API server, kubelet, network and RBAC after a change](/diagrams/en/cks-w1-troubleshoot-order.svg)

> ⚠️ **Trap**: Fixing the named item but leaving the cluster unhealthy loses marks on later tasks as well. Wait for components to return before moving on.

## Exam-Day Habits for This Domain

- Read the task twice for the namespace, node, and file path it names.
- Switch context or SSH exactly as instructed, and `exit` back before the next task.
- Generate YAML with `--dry-run=client -o yaml` and edit it instead of typing from memory.
- Back up every file you edit, outside the manifest directory.
- Note unfinished tasks and return to them; partial work that leaves the cluster healthy is better than a broken control plane.

| Symptom | Likely cause |
|---|---|
| Everything times out after a policy | DNS or an expected peer not allowed |
| `403` naming `system:serviceaccount` | Missing or removed binding |
| API server container keeps exiting | Bad flag or unmounted file |
| Node `NotReady` after an edit | Kubelet configuration error |

## Mixed Practice Tasks

### Task 1. Lock down a namespace

In `finance`, deny all traffic, allow DNS, and allow Pods `role=report` to reach Pods `role=db` on TCP 5432.

**Solution**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-from-report
  namespace: finance
spec:
  podSelector:
    matchLabels:
      role: db
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: report
    ports:
    - protocol: TCP
      port: 5432
```

Because `finance` also denies egress, add a second policy that selects `role=report` and allows egress to `role=db` on 5432.

**Verify**

```bash
kubectl -n finance describe netpol
kubectl -n finance exec deploy/report -- nc -zv -w 3 db 5432
```

This assumes the image provides `nc`.

### Task 2. Trim an account

`dev:builder` can delete Secrets. Find why and remove only that permission.

**Solution**

```bash
kubectl -n dev get rolebindings -o wide | grep builder
kubectl get clusterrolebindings -o wide | grep builder
kubectl -n dev edit role builder-role   # remove the delete verb or the secrets resource
```

**Verify**: `kubectl -n dev auth can-i delete secrets --as=system:serviceaccount:dev:builder` returns `no`.

### Task 3. Check a kubelet

**Solution**

```bash
ssh node01
sudo kube-bench run --targets node | grep -A3 FAIL
```

Apply only the items the task names, then `sudo systemctl restart kubelet`.

**Verify**: run kube-bench again and confirm the node is `Ready`.

### Task 4. Publish an app with TLS

Serve `finance` Service `portal:80` at `portal.example.com` over TLS using the existing files `tls.crt` and `tls.key`.

**Solution**

```bash
kubectl -n finance create secret tls portal-tls --cert=tls.crt --key=tls.key
kubectl -n finance create ingress portal --class=nginx --rule="portal.example.com/*=portal:80,tls=portal-tls"
```

Because `finance` denies ingress traffic, also allow the controller's namespace to reach the `portal` Pods.

**Verify**: `kubectl -n finance describe ingress portal` lists the TLS host, and a `curl -kv` to the controller address returns the page.

Next week moves to the host operating system and microservice hardening.

## 📖 Glossary

- **Hardening** : Removing unnecessary access and risky settings.
- **Additive permissions** : The result is the sum of all matching rules.
- **Baseline policy** : A starting policy applied before exceptions.
- **Blast radius** : How far the damage of one compromise can spread.
- **Static Pod** : A Pod run by the kubelet from a local manifest.
- **Checksum** : A hash used to confirm file integrity.
- **Least privilege** : Granting only what is needed.

## 📝 Practice Questions

**Question 1.** Pod A may send to Pod B by A's egress policy, but B has an ingress policy that does not list A. What happens?

A) The connection fails because both directions must allow it  
B) The connection works because egress rules take priority  
C) The connection works only for UDP traffic  
D) The connection works if A and B share a namespace  

**Answer: A**  
Explanation: The source's egress and the destination's ingress must both permit the traffic. Sharing a namespace grants nothing once a Pod is isolated.

---

**Question 2.** Which rule allows Pods from namespaces named `monitoring` to reach the selected Pods?

A) `podSelector` with `matchLabels: {namespace: monitoring}`  
B) `ipBlock` with `cidr: monitoring.svc.cluster.local`  
C) `namespaceSelector` matching `kubernetes.io/metadata.name: monitoring`  
D) `namespaceSelector` with a `name: monitoring` field directly under `from`  

**Answer: C**  
Explanation: Namespaces carry the automatic `kubernetes.io/metadata.name` label. `podSelector` matches Pod labels, and `ipBlock` takes CIDRs only.

---

**Question 3.** The API server does not come back after you edit its manifest. What do you do first?

A) Inspect the container list and logs with `crictl` on the control plane node  
B) Run `kubectl describe pod` against the API server from the same terminal  
C) Restart every worker node so that the API server is recreated  
D) Delete the etcd data directory and let kubeadm rebuild the cluster  

**Answer: A**  
Explanation: While the API server is down kubectl cannot help, so use the runtime tools and `/var/log/pods`. Deleting etcd data destroys the cluster state.

---

**Question 4.** A Role lists `resources: ["pods"]` with `verbs: ["*"]`. Which action does it still not permit?

A) Deleting a Pod in the namespace  
B) Creating a Pod in the namespace  
C) Patching the labels of a Pod  
D) Running `kubectl exec` into a Pod  

**Answer: D**  
Explanation: `exec` uses the `pods/exec` subresource, which must be listed separately.

---

**Question 5.** What must be true for an Ingress to use TLS Secret `web-tls`?

A) The Secret is stored in `kube-system` and carries a label that names the Ingress  
B) The Secret is Opaque and holds a key named `certificate`  
C) The Secret is mounted into every backend Pod as a volume  
D) The Secret is in the Ingress namespace and holds `tls.crt` and `tls.key`  

**Answer: D**  
Explanation: The controller reads the certificate pair from a TLS Secret in the same namespace. Backend Pods do not need it for termination.

---

**Question 6.** The checksum check of a downloaded `kubeadm` prints `FAILED`. What should you do?

A) Do not use the file, download it again from the official source and check versions  
B) Install it anyway since the file name and size look right  
C) Regenerate the `.sha256` file from the downloaded binary on this machine and run the check again  
D) Run the binary with `--help` to confirm that it behaves normally  

**Answer: A**  
Explanation: A mismatch means the file differs from the published one. Recomputing the checksum from the suspect file proves nothing, and running it is unsafe.

---

**Question 7.** Which statement about RBAC is correct?

A) A RoleBinding can grant access to cluster-scoped resources such as nodes  
B) A ClusterRole always grants access cluster-wide whatever binds it  
C) There are no deny rules; access is the union of all bindings  
D) A Role can include a deny verb that overrides a ClusterRole  

**Answer: C**  
Explanation: RBAC is purely additive. A RoleBinding limits a ClusterRole to one namespace and cannot grant cluster-scoped resources.

---

**Question 8.** Which API server setting is a serious misconfiguration?

A) `--authorization-mode=Node,RBAC`  
B) `--authorization-mode=AlwaysAllow`  
C) `--enable-admission-plugins=NodeRestriction`  
D) `--profiling=false`  

**Answer: B**  
Explanation: AlwaysAllow removes authorization altogether, so any authenticated or anonymous request is permitted.

---

**Question 9.** During a worker upgrade, which command upgrades its local kubelet configuration with kubeadm?

A) `kubeadm upgrade apply v1.37.x`  
B) `kubeadm join --upgrade`  
C) `kubeadm upgrade node`  
D) `kubeadm init phase upgrade`  

**Answer: C**  
Explanation: `apply` is run on the first control plane node only. Other nodes use `upgrade node`.

---

**Question 10.** Which is the best way to give one application read access to a single ConfigMap?

A) Bind the `edit` ClusterRole to the default ServiceAccount of the namespace  
B) Add the application's ServiceAccount to a group that can read all ConfigMaps  
C) Mount an administrator kubeconfig into the Pod and read the object with it  
D) A dedicated ServiceAccount and a Role with `get` and `resourceNames`  

**Answer: D**  
Explanation: A dedicated identity with a named-object rule gives exactly the needed access. The other options grant far more.
