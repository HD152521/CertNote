# Day 4 - Static Analysis and Scanning (KubeSec, KubeLinter, Trivy)

## 📌 Key Takeaways

- **Static analysis** reads manifests and Dockerfiles without running them; **vulnerability scanning** compares installed packages with CVE data.
- **KubeSec** scores a manifest and lists critical issues and advice; **KubeLinter** lints manifests and charts against named checks.
- **Trivy** scans images, filesystems, SBOMs and configuration files.
- A tool only reports. The exam task is usually to **fix the finding** and re-run the tool.

## Which tool for which job

| Goal | Tool and command |
|---|---|
| Score one manifest for risk | `kubesec scan pod.yaml` |
| Lint a directory or chart | `kube-linter lint ./manifests` |
| Find CVEs in an image | `trivy image IMAGE` |
| Find misconfigurations in files | `trivy config DIR` |
| Check an SBOM | `trivy sbom FILE` |

![Targets of KubeSec, KubeLinter and Trivy, followed by fixing and rerunning](/diagrams/en/cks-w3-scan-tools.svg)

## KubeSec

```bash
kubesec scan pod.yaml
cat pod.yaml | kubesec scan -
docker run -i kubesec/kubesec:v2 scan /dev/stdin < pod.yaml
```

The default output is JSON. Read these fields:

- `score`: higher is better; a negative score means serious problems.
- `scoring.critical`: settings that lower the score, such as a privileged container.
- `scoring.advise`: hardening settings that would raise it, each with a `selector` and `reason`.

## KubeLinter

```bash
kube-linter lint deployment.yaml
kube-linter lint ./chart-or-directory
kube-linter checks list
```

A config file `.kube-linter.yaml` (or `--config`) can add or remove checks:

```yaml
checks:
  addAllBuiltIn: true
  exclude:
    - "unset-cpu-requirements"
```

An object can be excluded from one check with the annotation `ignore-check.kube-linter.io/CHECK-NAME` and a reason as the value. In the exam, fix the manifest instead of silencing the check unless the task says otherwise.

## Trivy

```bash
# Image scan, filtered
trivy image --severity HIGH,CRITICAL nginx:1.29
# Only vulnerabilities that have a fix
trivy image --ignore-unfixed --severity CRITICAL nginx:1.29
# Fail a pipeline
trivy image --exit-code 1 --severity CRITICAL nginx:1.29
# Vulnerabilities only (skip secret scanning)
trivy image --scanners vuln nginx:1.29
# A saved tar archive
trivy image --input app.tar
# Manifests and Dockerfiles
trivy config --severity HIGH,CRITICAL ./deploy
```

- The default image scanners are `vuln` and `secret`.
- To check every image in a namespace, list the images first, then loop.

```bash
for i in $(kubectl -n team-a get pods -o jsonpath='{.items[*].spec.containers[*].image}' | tr ' ' '\n' | sort -u); do
  echo "== $i"
  trivy image --severity CRITICAL --scanners vuln -q "$i" | grep -E 'Total|CVE-' | head
done
```

Include `initContainers` if the Pods have them.

## Reading a manifest by eye

Tools help, but most findings map to a few fields.

| Risky | Hardened |
|---|---|
| `privileged: true` | remove it, or `false` |
| runs as UID 0 | `runAsNonRoot: true`, `runAsUser: 10001` |
| escalation allowed | `allowPrivilegeEscalation: false` |
| all default capabilities | `capabilities.drop: ["ALL"]` |
| writable root filesystem | `readOnlyRootFilesystem: true` |
| no seccomp profile | `seccompProfile.type: RuntimeDefault` |
| `hostNetwork`, `hostPID`, `hostPath` | remove them |
| token mounted but unused | `automountServiceAccountToken: false` |
| no limits | set `resources.requests` and `limits` |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hardened
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: registry.example.com/app:1.4.2
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      resources:
        requests: {cpu: 50m, memory: 64Mi}
        limits: {cpu: 200m, memory: 128Mi}
```

## Static review of a Dockerfile

| Finding | Fix |
|---|---|
| `FROM image:latest` or no tag | Pin a version or digest |
| No `USER`, or `USER root` at the end | Add a non-root numeric `USER` as the last user |
| Password or token in `ENV` or `ARG` | Remove it; supply it at runtime from a Secret |
| `RUN apt-get install` of `ssh`, `curl`, `netcat` | Remove tools the app does not need |
| `ADD` with a remote URL | Fetch and verify in a build stage, then `COPY` |

Change only what the task asks for. A task such as "fix two security issues" expects exactly those lines to be corrected, not a rewrite of the whole file.

The same applies to manifests: when a task says to fix two fields, such as `runAsUser: 0` and `privileged: true`, edit those two and leave the rest of the workload as it is.

## Hands-on Tasks

KubeSec, KubeLinter and Trivy docs are not on the CKS allowed list, so practice `--help`: `kubesec scan --help`, `kube-linter lint --help`, `trivy image --help`. For fields, use kubernetes.io/docs (Configure a Security Context).

**Task 1.** In namespace `team-a`, delete every Pod whose image has a `CRITICAL` vulnerability.

**Solution**

```bash
kubectl -n team-a get pods -o custom-columns=NAME:.metadata.name,IMAGE:.spec.containers[*].image
trivy image --severity CRITICAL --scanners vuln IMAGE
kubectl -n team-a delete pod NAME
```

Scan each distinct image. If a controller owns the Pod, deleting it only recreates it; scale the Deployment to zero with `kubectl -n team-a scale deploy NAME --replicas=0` when the task allows.

**Verify**

```bash
kubectl -n team-a get pods
```

**Task 2.** `/opt/course/4/pod.yaml` gets a negative KubeSec score. Fix it so the score is positive.

**Solution**

```bash
kubesec scan /opt/course/4/pod.yaml
vi /opt/course/4/pod.yaml     # remove critical items, add the advised fields
```

**Verify**

```bash
kubesec scan /opt/course/4/pod.yaml | jq '.[0].score'
kubectl apply -f /opt/course/4/pod.yaml --dry-run=server
```

**Task 3.** Lint `/opt/course/4/manifests`, write the report to `/opt/course/4/lint.txt`, then remove the `latest` tag and the root user from the Dockerfile beside it.

**Solution**

```bash
kube-linter lint /opt/course/4/manifests > /opt/course/4/lint.txt 2>&1
vi /opt/course/4/Dockerfile     # FROM with a fixed tag, add a non-root USER
```

**Verify**

```bash
cat /opt/course/4/lint.txt
trivy config /opt/course/4/Dockerfile
grep -E '^(FROM|USER)' /opt/course/4/Dockerfile
```

Tomorrow we review the whole of week 3.

## 📖 Glossary

- **Static analysis** : Inspecting files for problems without executing anything.
- **CVE** : A public identifier for a known vulnerability.
- **Severity** : A rating (LOW to CRITICAL) used to prioritize findings.
- **Linter** : A tool that flags constructs that break defined rules or good practice.
- **Misconfiguration** : A setting that is valid but unsafe, such as a privileged container.
- **Capabilities** : Pieces of root privilege in Linux that can be granted or dropped one by one.

## 📝 Practice Questions

**Question 1.** Which command reports only HIGH and CRITICAL vulnerabilities in an image?

A) `trivy image --severity HIGH,CRITICAL nginx:1.29`  
B) `trivy image --level HIGH+ nginx:1.29`  
C) `trivy scan --min HIGH nginx:1.29`  
D) `trivy config --severity HIGH nginx:1.29`  

**Answer: A**  
Explanation: `--severity` takes a comma-separated list, so both levels must be named. `trivy config` scans configuration files rather than image packages, and the other flags do not exist in this form.

---

**Question 2.** You need a risk score for a single Pod manifest, with the list of settings that lower it. Which command fits?

A) `kube-linter checks list pod.yaml`  
B) `trivy sbom pod.yaml`  
C) `kubesec scan pod.yaml`  
D) `kubectl auth can-i --list -f pod.yaml`  

**Answer: C**  
Explanation: KubeSec returns a score plus `critical` and `advise` entries. `checks list` only lists available lint checks, `trivy sbom` expects an SBOM, and `auth can-i` is about RBAC.

---

**Question 3.** A scan shows a CRITICAL CVE in a package, and no fixed version has been published yet. Which statement about `--ignore-unfixed` is correct?

A) It upgrades the package in the image to the newest version  
B) It hides that finding, which does not make the image safe  
C) It deletes the vulnerable package from the registry  
D) It blocks Kubernetes from scheduling the image  

**Answer: B**  
Explanation: The flag only filters the report to vulnerabilities with a fix. The vulnerability is still present, so the risk has to be handled another way, such as a different base image or removing the package.

---

**Question 4.** A Pod is deleted because its image is vulnerable, but it immediately reappears. Why?

A) The kubelet restores deleted Pods from its image cache  
B) Trivy recreates Pods after it finishes scanning  
C) The API server silently ignores delete requests for images that were scanned  
D) A controller such as a ReplicaSet is maintaining the replicas  

**Answer: D**  
Explanation: A controller restores the desired replica count. Change the owning object, for example fix the image in the Deployment or scale it to zero, rather than deleting individual Pods.

---

**Question 5.** Which change most directly removes the critical finding caused by a container that runs with full host privileges?

A) Add `imagePullPolicy: Always` to the container  
B) Add CPU and memory requests and limits to the container  
C) Set `restartPolicy: Never` on the Pod  
D) Remove `privileged: true` from the securityContext  

**Answer: D**  
Explanation: A privileged container can reach host devices and bypass most isolation, which scanners rate as critical. Pull policy, resource limits and restart policy do not reduce that privilege.
