# Day 3 - Registry Restriction, Image Signing and Admission Control

## 📌 Key Takeaways

- Admission control is where the cluster can **refuse an image** before a Pod is stored.
- **ValidatingAdmissionPolicy** (CEL, built in) restricts registries without running a webhook.
- **ImagePolicyWebhook** asks an external service about images; `defaultAllow: false` makes it fail closed.
- **Signing** (for example with `cosign`) proves who published an image, but the cluster needs an admission component to enforce it.

## Where the decision happens

```text
request -> authentication -> authorization -> mutating admission
        -> schema validation -> validating admission -> etcd
```

| Control | What it checks | Needs an external service |
|---|---|---|
| ValidatingAdmissionPolicy | Any field, with CEL | No |
| ImagePolicyWebhook | Image names in the Pod | Yes (HTTPS backend) |
| Validating webhook (Kyverno, Gatekeeper, policy-controller) | Custom rules, including signatures | Yes (runs in or outside the cluster) |
| AlwaysPullImages plugin | Forces `imagePullPolicy: Always` | No |

## Restrict registries with ValidatingAdmissionPolicy

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: allowed-registry
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "containers must use registry.example.com"
    - expression: "!has(object.spec.initContainers) || object.spec.initContainers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "initContainers must use registry.example.com"
    - expression: "!has(object.spec.ephemeralContainers) || object.spec.ephemeralContainers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "ephemeralContainers must use registry.example.com"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: allowed-registry-prod
spec:
  policyName: allowed-registry
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: prod
```

Things that commonly go wrong:

- A policy without a **binding** does nothing.
- Keep the trailing slash: `startsWith('registry.example.com')` also matches `registry.example.com.evil.io`.
- Short names such as `nginx` mean Docker Hub and must be rejected by the prefix rule.
- A rule on `pods` blocks Pods created by Deployments too; look for the error in `kubectl describe rs`.
- `validationActions` may be `Deny`, `Warn` or `Audit`; `Deny` and `Warn` cannot be combined.
- To require digests, use `c.image.contains('@sha256:')`.

## ImagePolicyWebhook

Three files and two flags. The kubeconfig points the API server at the backend.

![ImagePolicyWebhook wiring from API server flags to AdmissionConfiguration, kubeconfig and the HTTPS backend](/diagrams/en/cks-w3-imagepolicywebhook-wiring.svg)

```yaml
# /etc/kubernetes/admission/admission.yaml
apiVersion: apiserver.config.k8s.io/v1
kind: AdmissionConfiguration
plugins:
  - name: ImagePolicyWebhook
    configuration:
      imagePolicy:
        kubeConfigFile: /etc/kubernetes/admission/kubeconfig.yaml
        allowTTL: 50
        denyTTL: 50
        retryBackoff: 500
        defaultAllow: false
```

```yaml
# /etc/kubernetes/admission/kubeconfig.yaml
apiVersion: v1
kind: Config
clusters:
  - name: image-checker
    cluster:
      certificate-authority: /etc/kubernetes/admission/ca.crt
      server: https://image-checker.example.com:8443/review
users:
  - name: apiserver
    user:
      client-certificate: /etc/kubernetes/admission/client.crt
      client-key: /etc/kubernetes/admission/client.key
contexts:
  - name: default
    context:
      cluster: image-checker
      user: apiserver
current-context: default
```

Then edit `/etc/kubernetes/manifests/kube-apiserver.yaml`:

```yaml
    - --enable-admission-plugins=NodeRestriction,ImagePolicyWebhook
    - --admission-control-config-file=/etc/kubernetes/admission/admission.yaml
# under volumeMounts
    - name: admission
      mountPath: /etc/kubernetes/admission
      readOnly: true
# under volumes
  - name: admission
    hostPath:
      path: /etc/kubernetes/admission
      type: DirectoryOrCreate
```

- The backend receives an `ImageReview` (`imagepolicy.k8s.io/v1alpha1`) and answers `status.allowed`.
- `defaultAllow: true` lets images through when the backend is down; `false` blocks them.
- Back up the manifest **outside** the manifests directory. If the API server does not come back, check `crictl ps -a`, `crictl logs` and `/var/log/pods/`.

![Branch where defaultAllow decides whether images pass when the backend is down](/diagrams/en/cks-w3-webhook-fail-closed.svg)

## Signing and verifying images

```bash
cosign generate-key-pair
cosign sign --key cosign.key registry.example.com/app@sha256:DIGEST
cosign verify --key cosign.pub registry.example.com/app@sha256:DIGEST
```

- Sign by **digest**: a tag can be moved to a different image after signing.
- Keyless verification requires the expected identity and issuer: `--certificate-identity` and `--certificate-oidc-issuer`.
- Kubernetes release images are signed too. The documented check is:

```bash
cosign verify registry.k8s.io/kube-apiserver-amd64:v1.37.0 \
  --certificate-identity krel-trust@k8s-releng-prod.iam.gserviceaccount.com \
  --certificate-oidc-issuer https://accounts.google.com
```

Verifying at deploy time by hand does not protect the cluster. Enforcement needs an admission component that checks signatures.

## Hands-on Tasks

Allowed docs: kubernetes.io/docs (Admission Controllers, Validating Admission Policy).

**Task 1.** In namespace `prod`, only images from `registry.example.com/` may run.

**Solution:** apply the policy and binding above.

**Verify**

```bash
kubectl -n prod run bad --image=nginx --dry-run=server
kubectl -n prod run good --image=registry.example.com/nginx:1.29 --dry-run=server
```

The first is denied with your message, the second passes admission. `--dry-run=server` runs admission without creating anything.

**Task 2.** Finish a partly configured ImagePolicyWebhook so that images are rejected when the backend is unreachable.

**Solution**

```bash
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.bak
vi /etc/kubernetes/admission/admission.yaml     # defaultAllow: false
vi /etc/kubernetes/manifests/kube-apiserver.yaml
```

Add the plugin, the config-file flag and the volume mount.

**Verify**

```bash
kubectl get pods -n kube-system
kubectl run test --image=nginx
```

If the backend is unreachable, Pod creation is forbidden.

**Task 3.** Workload `api` in namespace `prod` uses a tag. Pin it to the digest currently running.

**Solution**

```bash
kubectl -n prod get pod -l app=api -o jsonpath='{.items[0].status.containerStatuses[0].imageID}'
kubectl -n prod set image deploy/api api=registry.example.com/api@sha256:DIGEST
```

**Verify**

```bash
kubectl -n prod get deploy api -o jsonpath='{.spec.template.spec.containers[0].image}'
kubectl -n prod rollout status deploy/api
```

Tomorrow we find weaknesses before deployment with static analysis and scanning.

## 📖 Glossary

- **Admission controller** : A check the API server runs on a request after authorization and before saving it.
- **CEL** : A small expression language used to write policy rules inside Kubernetes objects.
- **Binding** : The object that says where and how a ValidatingAdmissionPolicy is enforced.
- **Fail closed** : Rejecting requests when the checking component cannot answer.
- **ImageReview** : The object the API server sends to an image policy backend.
- **Keyless signing** : Signing tied to a short-lived certificate for an identity instead of a long-lived private key.

## 📝 Practice Questions

**Question 1.** You applied a `ValidatingAdmissionPolicy` that rejects non-approved registries, yet `kubectl run x --image=nginx` still succeeds. What is most likely missing?

A) A restart of every kubelet in the cluster  
B) A `NetworkPolicy` that blocks access to Docker Hub  
C) A `--validate=strict` flag on each `kubectl` command  
D) A `ValidatingAdmissionPolicyBinding` for the policy  

**Answer: D**  
Explanation: A policy only takes effect when a binding references it and selects the resources. Kubelet restarts, NetworkPolicies and client flags play no part in server-side policy evaluation.

---

**Question 2.** Which `ImagePolicyWebhook` setting ensures images are rejected when the backend is unreachable?

A) `allowTTL: 0`  
B) `defaultAllow: false`  
C) `denyTTL: 0`  
D) `failurePolicy: Ignore`  

**Answer: B**  
Explanation: `defaultAllow` decides the outcome when the webhook backend fails. The TTLs only control caching of answers, and `failurePolicy` belongs to admission webhook and policy objects, not to this plugin's configuration.

---

**Question 3.** A rule uses `c.image.startsWith('registry.example.com')`. What is the flaw?

A) CEL has no `startsWith` for strings, so the expression never evaluates  
B) The rule rejects every image that uses a digest  
C) A host such as `registry.example.com.attacker.io` also matches  
D) The rule only applies to images pulled with `Always`  

**Answer: C**  
Explanation: Without the trailing slash, any host that merely begins with the same characters passes. End the prefix with `/` so the registry host name is matched completely.

---

**Question 4.** After editing the API server manifest for an admission plugin, `kubectl` stops responding. What is the best first step?

A) Check the kube-apiserver container and its logs with `crictl`  
B) Delete `/var/lib/etcd` so the control plane starts clean  
C) Run `kubectl describe pod` against the API server Pod  
D) Reinstall the whole cluster with `kubeadm reset` followed by `kubeadm init`  

**Answer: A**  
Explanation: With the API server down `kubectl` cannot help, so inspect the runtime with `crictl ps -a`, `crictl logs` and `/var/log/pods`. A typo, a bad path or a missing mount is the usual cause; destroying etcd or the cluster is never the fix.

---

**Question 5.** Why is signing an image by digest preferred over signing it by tag?

A) Tags cannot be used in Pod specifications  
B) A digest makes the image smaller to pull  
C) A tag can later point to different content, a digest cannot  
D) Digest signatures never require a verification key  

**Answer: C**  
Explanation: A digest identifies exact content, so the signature stays tied to what was actually reviewed. Tags are movable references, and verification still needs a key or an expected identity.
