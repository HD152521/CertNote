# Day 4 - Secrets Encryption at Rest and Workload Isolation

## 📌 Key Takeaways

- Secrets are only base64 encoded; without configuration they are stored unencrypted in etcd.
- An `EncryptionConfiguration` passed with `--encryption-provider-config` encrypts new writes using the **first** provider in the list.
- Existing Secrets stay as they were until you rewrite them.
- RuntimeClass selects a sandboxed runtime such as gVisor or Kata Containers for stronger isolation.
- Multi-tenancy combines namespaces, RBAC, quotas, NetworkPolicy, and Pod Security.

## How Secrets Leak

- Anyone who can read the etcd data or a backup sees plain values when encryption is off.
- Anyone with `get` or `list` on Secrets, or the right to create Pods in the namespace, can obtain them.
- Environment variables are easier to leak through logs and process inspection than mounted files.

```bash
kubectl create secret generic db --from-literal=password=change-me
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
```

## Encryption at Rest

```bash
head -c 32 /dev/urandom | base64
```

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
- resources:
  - secrets
  providers:
  - secretbox:
      keys:
      - name: key1
        secret: BASE64_OF_32_BYTES
  - identity: {}
```

| Provider | Note from the documentation |
|---|---|
| `identity` | No encryption |
| `secretbox` | Strong |
| `aesgcm` | Only with automated key rotation |
| `aescbc` | Weak: CBC padding oracle concerns |
| `kms` v2 | Strongest; keys held by an external key service |

- The first provider encrypts writes. All listed providers are tried for reads, so `identity` last lets old plaintext data be read.
- `identity` placed first effectively disables encryption.
- If a task names a specific provider, such as `aescbc`, use that one.

![Provider list where the first entry encrypts writes and identity reads old plaintext](/diagrams/en/cks-w2-encryption-providers.svg)

Wire it into the API server:

```yaml
    - --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
    volumeMounts:
    - name: enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
  volumes:
  - name: enc
    hostPath:
      path: /etc/kubernetes/enc
      type: DirectoryOrCreate
```

Protect the file (`chmod 600`), since it holds the key.

## Rewrite and Prove

```bash
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
```

```bash
sudo ETCDCTL_API=3 etcdctl \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  get /registry/secrets/default/db | hexdump -C
```

The stored value begins with `k8s:enc:secretbox:v1:key1:` (or the matching provider name). Plain text there means it was not rewritten or the config is not applied.

**Key rotation** order: add the new key second, restart API servers, move it first, restart, rewrite Secrets, then remove the old key.

## Isolation with RuntimeClass

Ordinary containers share the host kernel. A sandboxed runtime puts a user-space kernel (gVisor, handler often `runsc`) or a lightweight VM (Kata Containers) between them.

![runc containers share the host kernel; gVisor and Kata put a user space kernel and a lightweight VM in between](/diagrams/en/cks-w2-runtimeclass-isolation.svg)

```yaml
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata:
  name: gvisor
handler: runsc
---
apiVersion: v1
kind: Pod
metadata:
  name: sandboxed
spec:
  runtimeClassName: gvisor
  containers:
  - name: app
    image: nginx:1.27
```

- `handler` must match a runtime configured in the container runtime on the node.
- `scheduling.nodeSelector` on a RuntimeClass keeps Pods on nodes that have it.
- RuntimeClass is cluster-scoped.

## Multi-tenancy

| Control | Purpose |
|---|---|
| Namespaces | Separate names and policy scope |
| RBAC | Tenants manage only their own objects |
| ResourceQuota, LimitRange | Stop one tenant consuming everything |
| NetworkPolicy | No cross-tenant traffic by default |
| Pod Security Admission | No host access |
| Taints, node selectors, sandbox runtimes | Separate nodes or kernels for untrusted tenants |

A namespace alone is not a security boundary.

## When the API Server Will Not Start

Encryption tasks fail most often on the static Pod edit. Check these in order.

1. `crictl ps -a` and `crictl logs CONTAINER_ID` for the error text.
2. YAML indentation of the new `volumes` and `volumeMounts` entries.
3. The path in the flag equals the `mountPath` plus file name.
4. The key decodes to the right length: `echo KEY | base64 -d | wc -c` should print 32 for `secretbox`.
5. The file has `apiVersion`, `kind`, and the `resources` list in the right nesting.

- Keep the backup of the manifest so you can restore it quickly.
- With several control plane nodes, every API server needs the same configuration file.
- `--encryption-provider-config-automatic-reload=true` lets the server pick up later edits of the file without a restart.
- Encryption at rest protects the stored data. It does not stop an authorised API client from reading a Secret, so RBAC still matters.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, pages "Encrypting Confidential Data at Rest" and "Runtime Class"; etcd.io/docs for `etcdctl`.

### Task 1. Encrypt Secrets at rest

**Solution**: generate a key, write `/etc/kubernetes/enc/enc.yaml`, back up and edit the API server manifest as above, wait for the API server, then rewrite:

```bash
kubectl get secrets -A -o json | kubectl replace -f -
```

**Verify**: run the `etcdctl get` command and look for the `k8s:enc:` prefix.

### Task 2. Run a Pod in a sandbox

Handler `runsc` is configured on `node02`.

**Solution**: apply the RuntimeClass above with `scheduling.nodeSelector` matching `node02`, then the Pod.

**Verify**

```bash
kubectl get pod sandboxed -o jsonpath='{.spec.runtimeClassName}'
kubectl exec sandboxed -- dmesg | head
```

Under gVisor, `dmesg` shows gVisor boot messages rather than the host's.

### Task 3. Move a password out of the environment

Change a Pod that uses `env.valueFrom.secretKeyRef` so it mounts Secret `db` at `/etc/db` read-only.

**Solution**: add `volumes: [{name: db, secret: {secretName: db}}]` and a `volumeMounts` entry with `readOnly: true`; remove the env entry.

**Verify**

```bash
kubectl exec app -- cat /etc/db/password
kubectl exec app -- env | grep -i password || echo "not in env"
```

### Task 4. Fence off a tenant

Limit namespace `tenant-a` to 10 Pods and block incoming traffic from other namespaces.

**Solution**

```bash
kubectl -n tenant-a create quota pods --hard=pods=10
```

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: same-namespace-only
  namespace: tenant-a
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector: {}
```

**Verify**: `kubectl -n tenant-a describe quota` shows the limit, and a request from a Pod in another namespace times out while one from inside succeeds.

Tomorrow reviews week 2.

## 📖 Glossary

- **Encryption at rest** : Encrypting data as it is stored on disk.
- **EncryptionConfiguration** : The file that tells the API server how to encrypt resources.
- **Provider** : One encryption method listed in that file.
- **KMS** : An external service that manages encryption keys.
- **RuntimeClass** : An object that selects a container runtime configuration.
- **Sandbox** : An extra isolation layer between a workload and the host.
- **Multi-tenancy** : Several users or teams sharing one cluster safely.
- **base64** : A reversible encoding that provides no secrecy.

## 📝 Practice Questions

**Question 1.** In an EncryptionConfiguration, which provider is used to encrypt newly written data?

A) The last provider in the list  
B) The strongest provider in the list  
C) Every provider, one after another  
D) The first provider in the list  

**Answer: D**  
Explanation: Writes use the first entry. The others are only used to decrypt existing data.

---

**Question 2.** After enabling encryption, an old Secret still appears in plain text in etcd. What is needed?

A) Rewrite the Secret, for example with `kubectl get ... -o json | kubectl replace -f -`  
B) Restart every etcd member so that each one re-encrypts its whole database automatically on startup  
C) Delete the etcd data directory and restore it from a snapshot  
D) Base64 encode the value twice before creating the Secret again  

**Answer: A**  
Explanation: Encryption happens on write. Objects stored earlier are unchanged until written again.

---

**Question 3.** What does `identity: {}` as the **first** provider mean?

A) Data is encrypted with the node's identity certificate  
B) Only ServiceAccount identities can read the Secrets  
C) The API server refuses to start without a KMS plugin  
D) New data is stored without encryption  

**Answer: D**  
Explanation: `identity` is the no-op provider. When it comes first, writes are plaintext.

---

**Question 4.** Which field connects a Pod to a sandboxed runtime?

A) `spec.securityContext.sandbox`  
B) `spec.runtimeClassName`  
C) `spec.schedulerName`  
D) `metadata.annotations.handler`  

**Answer: B**  
Explanation: The Pod names a RuntimeClass, whose `handler` selects the runtime configured on the node.

---

**Question 5.** Which combination gives meaningful isolation between tenants sharing a cluster?

A) Separate namespaces only, one for each tenant  
B) Separate Deployments with distinct label values  
C) Namespaces with RBAC, quotas, NetworkPolicy, and Pod Security  
D) A single ServiceAccount per tenant bound to `cluster-admin`  

**Answer: C**  
Explanation: Namespaces alone do not restrict access, traffic, resources, or host access. Each needs its own control.
