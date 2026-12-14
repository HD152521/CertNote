# Day 5 - Week 3 Review: Encryption and Supply Chain

## 📌 Key Takeaways

- Encryption in transit: Cilium **WireGuard/IPsec** or Istio **mTLS**; NetworkPolicy alone encrypts nothing.
- Smaller images and **SBOMs** reduce and document what you ship.
- Enforcement lives in **admission**: ValidatingAdmissionPolicy, ImagePolicyWebhook or a webhook that checks signatures.
- **KubeSec, KubeLinter and Trivy** find problems; your job is to fix them and prove it.

## The week on one page

![Controls at build, ship, admission and run time](/diagrams/en/cks-w3-supply-chain.svg)

| Day | Topic | Must-know commands or objects |
|---|---|---|
| 1 | Pod-to-Pod encryption | `encryption.type=wireguard`, `cilium-dbg encrypt status`, `PeerAuthentication` |
| 2 | Minimal images, SBOM | multi-stage, distroless, `bom generate`, `trivy image --format spdx-json` |
| 3 | Registry and signing | `ValidatingAdmissionPolicy` + binding, `ImagePolicyWebhook`, `cosign verify` |
| 4 | Static analysis | `kubesec scan`, `kube-linter lint`, `trivy image --severity` |

## Choosing the control

| Requirement | Choose |
|---|---|
| Encrypt all inter-node Pod traffic, no app change | Cilium transparent encryption |
| Reject plaintext calls to one namespace's workloads | Istio `PeerAuthentication` `STRICT` |
| Only one registry allowed, no extra server | ValidatingAdmissionPolicy |
| An existing image review service must decide | ImagePolicyWebhook |
| List what is inside an image | SBOM with `bom` or `trivy` |
| Rate a manifest | KubeSec |

## Troubleshooting order

1. **Encryption not active:** check Cilium Helm values or ConfigMap, then whether the agents restarted, then `cilium-dbg encrypt status`.
2. **STRICT has no effect:** is the workload in the mesh (sidecar or ambient label)? Is a narrower policy overriding it?
3. **Policy not enforcing:** is there a binding, does the namespace selector match, is `validationActions` set to `Deny`?
4. **API server down after an admission change:** `crictl ps -a`, `crictl logs`, `/var/log/pods`, then check paths, mounts and YAML.

## Common traps

- Mixing up **authentication** (Cilium mutual auth) with **encryption**.
- Forgetting the Secret before enabling IPsec.
- A registry prefix without the trailing `/`.
- Leaving `defaultAllow: true` when the task asks to fail closed.
- Scanning by tag, then deploying a different digest.
- Deleting a Pod that a Deployment immediately recreates.

## Hands-on Tasks

Allowed docs: kubernetes.io/docs, docs.cilium.io, istio.io/latest/docs, kubernetes-sigs.github.io/bom.

**Task 1.** Namespace `secure` must require mTLS, except port 9100 of the Pods labeled `app=exporter`, which a non-mesh scraper reads. The cluster uses sidecar mode.

**Solution**

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: secure
spec:
  mtls:
    mode: STRICT
---
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: exporter-metrics
  namespace: secure
spec:
  selector:
    matchLabels:
      app: exporter
  mtls:
    mode: STRICT
  portLevelMtls:
    9100:
      mode: PERMISSIVE
```

**Verify**

```bash
kubectl -n secure get peerauthentication
kubectl -n default run c --rm -it --restart=Never --image=curlimages/curl -- curl -m 5 http://POD_IP:9100/metrics
```

**Task 2.** Require digest references for all Pods in namespace `prod`.

**Solution**

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: require-digest
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest"
    - expression: "!has(object.spec.initContainers) || object.spec.initContainers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest in initContainers"
    - expression: "!has(object.spec.ephemeralContainers) || object.spec.ephemeralContainers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest in ephemeralContainers"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: require-digest-prod
spec:
  policyName: require-digest
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: prod
```

**Verify**

```bash
kubectl -n prod run t --image=nginx:1.29 --dry-run=server
```

The request is denied.

Next week we move to runtime security: Falco, investigation and audit logs.

## 📖 Glossary

- **Supply chain** : Every step and component between source code and a running workload.
- **SBOM** : The inventory of components in a piece of software.
- **Admission** : The stage where the API server can change or reject a request before storing it.
- **mTLS** : TLS in which both ends authenticate with certificates.
- **Digest pinning** : Referring to an image by content hash so it cannot silently change.
- **Fail closed** : Refusing by default when a check cannot be performed.

## 📝 Practice Questions

**Question 1.** A compliance rule requires that traffic between nodes be encrypted with no sidecars and no application changes. Which solution fits best?

A) A default-deny NetworkPolicy with explicit allow rules  
B) Cilium transparent encryption using WireGuard  
C) An Ingress with a TLS Secret for each Service  
D) `readOnlyRootFilesystem: true` on all containers  

**Answer: B**  
Explanation: Transparent encryption works at the node level without sidecars or code changes. NetworkPolicy does not encrypt, Ingress TLS covers only traffic entering through the Ingress, and the filesystem setting is unrelated.

---

**Question 2.** A `PeerAuthentication` with mode `STRICT` in namespace `shop` seems to have no effect: a plaintext `curl` from outside still succeeds. What should you check first?

A) Whether the `shop` workloads are actually part of the mesh  
B) Whether CoreDNS has been restarted since the policy  
C) Whether the Service is of type `LoadBalancer` and has an external address  
D) Whether `kubectl` uses the newest client version  

**Answer: A**  
Explanation: The policy is enforced by the mesh data plane. Without a sidecar or ambient enrollment there is nothing to enforce it, so the server accepts plaintext.

---

**Question 3.** Which statement about SBOMs is accurate?

A) An SBOM automatically patches vulnerable packages it lists  
B) An SBOM is another name for the image signature  
C) An SBOM replaces the need to scan images for vulnerabilities  
D) An SBOM lists components so they can be searched or scanned  

**Answer: D**  
Explanation: An SBOM is an inventory. It does not fix anything, it is separate from a signature, and it becomes useful for vulnerability work when you match it against CVE data.

---

**Question 4.** In a Dockerfile, which change most reduces the runtime attack surface of a compiled Go service?

A) Adding more `RUN` lines to split package installation  
B) Setting `ENV DEBUG=false` in the final stage  
C) Copying only the binary into a distroless final stage  
D) Replacing `COPY` with `ADD` for the source code  

**Answer: C**  
Explanation: A multi-stage build leaves compilers, shells and source behind. Splitting `RUN` lines, environment variables and `ADD` do not remove software from the image.

---

**Question 5.** The task says: "If the image policy backend is unavailable, no new images may be admitted." What do you set?

A) `defaultAllow: false` in the plugin configuration  
B) `denyTTL: 0` in the plugin configuration  
C) `imagePullPolicy: Never` on every Deployment  
D) `validationActions: ["Audit"]` in a binding  

**Answer: A**  
Explanation: `defaultAllow: false` rejects when the backend fails. The TTL controls caching, `imagePullPolicy` affects kubelet pulls, and `Audit` records without blocking.

---

**Question 6.** A ValidatingAdmissionPolicy checks only `object.spec.containers`. How could a disallowed image still run?

A) By adding a label to the namespace that holds the Pod  
B) By setting `imagePullPolicy: Always` on the container  
C) By creating the Pod with `kubectl apply` from a file instead of using `run`  
D) By putting it in an `initContainers` or ephemeral container  

**Answer: D**  
Explanation: The rule never looks at those lists. Validate `initContainers` and `ephemeralContainers` too, and match the `pods/ephemeralcontainers` subresource.

---

**Question 7.** You want to sign the exact image that was tested. What should you sign?

A) The `latest` tag, so consumers always get a signature  
B) The image digest `repository@sha256:...`  
C) The Dockerfile that produced the image  
D) The name of the Deployment that uses the image  

**Answer: B**  
Explanation: The digest identifies the tested content. A tag can move afterwards, and a Dockerfile or Deployment name does not identify the built artifact.

---

**Question 8.** Which tool and command lists misconfigurations in a directory of manifests and Dockerfiles?

A) `trivy image ./deploy`  
B) `bom document outline ./deploy`  
C) `trivy config ./deploy`  
D) `cosign verify ./deploy`  

**Answer: C**  
Explanation: `trivy config` scans configuration files. `trivy image` expects an image, `bom document outline` draws an SPDX file and `cosign verify` checks image signatures.

---

**Question 9.** Cilium mutual authentication is enabled with `authentication.mode: required`, but the auditor asks for encrypted payloads. What is correct?

A) Also enable WireGuard or IPsec, because authentication alone does not encrypt  
B) Nothing more is needed, because authentication always encrypts payloads  
C) Change the mode to `disabled` so encryption can start  
D) Move the rule into a plain `NetworkPolicy` to gain encryption  

**Answer: A**  
Explanation: Mutual authentication verifies identity. Confidentiality of the traffic comes from transparent encryption, which is configured separately.

---

**Question 10.** A KubeSec result has a positive score but lists advice items. What does this mean?

A) The manifest will be rejected by the API server  
B) It has no critical problem there, and can still be hardened  
C) The image in the manifest has no CVEs  
D) The manifest is already enforced by Pod Security Admission in the cluster  

**Answer: B**  
Explanation: Advice entries are optional hardening that would raise the score. KubeSec reads the manifest only; it says nothing about image CVEs or cluster admission.
