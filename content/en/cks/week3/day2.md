# Day 2 - Minimal Base Images and SBOMs

## 📌 Key Takeaways

- Every package in an image is something that can be vulnerable or misused; **smaller images mean less attack surface**.
- **Multi-stage builds** keep compilers and build tools out of the final image; **distroless** images have no shell or package manager.
- An **SBOM** is an inventory of what is inside software, usually in **SPDX** or **CycloneDX** format.
- `bom` (Kubernetes SIGs) and `trivy` can both produce SBOMs; you then search them or scan them.

## Why the base image matters

Supply chain security is 20% of CKS. A base image brings an operating system userland with it, and all of it ships to production.

| Base choice | Contains | Trade-off |
|---|---|---|
| Full distro (Debian, Ubuntu) | Shell, package manager, many libraries | Easy to debug, largest surface |
| Slim / Alpine variants | Trimmed userland, still a shell | Smaller; Alpine uses musl libc |
| Distroless (`static`, `base`, `cc`) | Runtime files only, no shell | Very small; debugging needs other tools |
| `scratch` | Nothing | Only for fully static binaries |

Distroless images are published with a Debian suffix such as `gcr.io/distroless/static-debian13`, and offer `nonroot` and `debug` tags. The `debug` variants add a busybox shell and belong in troubleshooting, not production.

## Writing a safer Dockerfile

```dockerfile
FROM golang:1.25 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/app /app
USER 65532:65532
ENTRYPOINT ["/app"]
```

![Multi-stage build copying only the build output into a distroless image](/diagrams/en/cks-w3-multistage-build.svg)

Checklist when a task says "harden this Dockerfile":

- Pin a specific version or digest; never `latest`.
- Use multiple stages and copy only the artifact.
- Set `USER` to a non-root user.
- Do not put secrets in `ENV`, `ARG` or `COPY`. A later `RUN rm` does not remove them from earlier layers.
- Remove unneeded tools such as `curl`, `ssh` or shells that were added only for convenience.
- Prefer `COPY` over `ADD` unless you need `ADD`'s extraction behavior.
- Use the exec form of `ENTRYPOINT`; without a shell, the string form cannot work.

Debug a distroless Pod with an ephemeral container instead of adding a shell to the image:

```bash
kubectl debug -it mypod --image=busybox:1.36 --target=app
```

## Software Bill of Materials

An SBOM lists packages, versions and often licenses. When a new CVE appears, you can search SBOMs to find affected images instead of rescanning everything.

| Format | Origin | Fields to look for |
|---|---|---|
| SPDX | Linux Foundation project, ISO standard | tag-value: `PackageName`, `PackageVersion`; JSON: `packages[].name`, `versionInfo` |
| CycloneDX | OWASP project | JSON: `components[].name`, `components[].version` |

### Generate with `bom`

`bom` is documented at kubernetes-sigs.github.io/bom, which is an allowed CKS doc. It writes SPDX.

```bash
# From a container image (tag-value by default)
bom generate --image registry.k8s.io/pause:3.10 -o /tmp/pause.spdx

# JSON instead
bom generate --image registry.k8s.io/pause:3.10 --format json -o /tmp/pause.json

# From a source directory or a single file
bom generate -d . -o /tmp/src.spdx
bom generate -f ./app -o /tmp/app.spdx

# Human-readable tree
bom document outline /tmp/pause.spdx
```

Useful flags: `-i/--image`, `--image-archive` for a saved tarball, `-d/--dirs`, `-f/--file`, `-o/--output`, `--format tag-value|json`.

### Generate and scan with Trivy

```bash
trivy image --format spdx-json --output nginx.spdx.json nginx:1.29-alpine
trivy image --format cyclonedx --output nginx.cdx.json nginx:1.29-alpine

# Scan an existing SBOM for vulnerabilities
trivy sbom nginx.spdx.json --severity HIGH,CRITICAL
```

A CycloneDX SBOM from Trivy contains no vulnerabilities by default; add `--scanners vuln` if you want them included.

### Searching an SBOM

```bash
grep -A12 '^PackageName: openssl' app.spdx
jq '.packages[] | select(.name=="openssl") | .versionInfo' app.spdx.json
jq '.components[] | select(.name=="openssl") | .version' app.cdx.json
```

Package names differ between distributions (`libssl3`, `openssl`, `libcrypto3`), so search broadly first, for example `grep -i ssl`.

## Reviewing an existing image

Before changing anything, find out what the image really runs.

```bash
docker image inspect nginx:1.29-alpine --format '{{.Config.User}} {{.Config.Entrypoint}} {{.Config.Cmd}}'
docker history --no-trunc nginx:1.29-alpine
```

- An empty `User` means the container starts as root unless the Pod overrides it.
- `history` shows each instruction that created a layer, including values passed on the command line.
- `runAsNonRoot: true` in the Pod fails the container if the image would run as UID 0, or if the user is a name the kubelet cannot verify. A numeric `USER 10001` avoids that.

## Hands-on Tasks

Allowed docs: kubernetes.io/docs and kubernetes-sigs.github.io/bom. For Trivy, rely on `trivy image --help`.

**Task 1.** `/opt/course/2/Dockerfile` starts with `FROM ubuntu:latest`, installs a compiler, builds a Go program and runs it as root. Harden it.

**Solution:** rewrite it as the multi-stage file above: pinned build image, distroless runtime, `USER 65532`, no extra packages.

**Verify**

```bash
docker build -t app:hardened /opt/course/2
docker image inspect app:hardened --format '{{.Config.User}}'
docker images app:hardened
```

Use `podman` in the same way if that is what the node provides.

**Task 2.** Generate an SPDX SBOM for image `nginx:1.29-alpine` with `bom`, save it to `/opt/course/2/nginx.spdx`, and write the version of package `zlib` to `/opt/course/2/zlib.txt`.

**Solution**

```bash
bom generate --image nginx:1.29-alpine -o /opt/course/2/nginx.spdx
grep -A12 '^PackageName: zlib' /opt/course/2/nginx.spdx
```

Copy the value after `PackageVersion:` into the file.

**Verify**

```bash
bom document outline /opt/course/2/nginx.spdx | head -30
cat /opt/course/2/zlib.txt
```

**Task 3.** Deployment `web` in namespace `team-a` has three containers with different image versions. Delete the container whose image contains `libcrypto3` version `3.1.4-r5`.

**Solution**

```bash
kubectl -n team-a get deploy web -o jsonpath='{range .spec.template.spec.containers[*]}{.name}{"\t"}{.image}{"\n"}{end}'

trivy image --format spdx-json IMAGE | jq -r '.packages[] | select(.name=="libcrypto3") | .versionInfo'

kubectl -n team-a edit deploy web
```

Run the `trivy` line once for each image, then remove the matching container in the editor.

**Verify**

```bash
kubectl -n team-a rollout status deploy/web
kubectl -n team-a get deploy web -o jsonpath='{.spec.template.spec.containers[*].image}'
```

Tomorrow we decide which images are allowed into the cluster at all.

## 📖 Glossary

- **Attack surface** : Everything an attacker could try to use; fewer packages means fewer openings.
- **Multi-stage build** : A Dockerfile with several `FROM` lines, where only selected files move into the final image.
- **Distroless** : Images holding the app's runtime needs without a shell or package manager.
- **SBOM** : A machine-readable list of the components inside a piece of software.
- **SPDX** : A standard SBOM format; `bom` writes it.
- **CycloneDX** : Another common SBOM format, maintained under OWASP.
- **Digest** : A hash that identifies image content exactly, unlike a tag which can move.

## 📝 Practice Questions

**Question 1.** A Dockerfile copies an API token, uses it in a `RUN` step, then deletes it in a following `RUN rm`. What is the real risk?

A) The build fails because `rm` cannot delete copied files  
B) The token is exposed only while the container is running  
C) The token is still readable in an earlier image layer  
D) The final image becomes larger but no data can be recovered  

**Answer: C**  
Explanation: Each instruction creates a layer, and deleting a file later only hides it. Anyone who can pull the image can extract the earlier layer. Use build secrets or multi-stage builds so the value never lands in the final image.

---

**Question 2.** Which command creates an SPDX SBOM of an image with `bom` and writes it to a file?

A) `bom generate --image nginx:1.29 -o nginx.spdx`  
B) `bom document outline nginx:1.29 -o nginx.spdx`  
C) `bom sbom nginx:1.29 --format cyclonedx`  
D) `bom scan --image nginx:1.29 --output nginx.spdx`  

**Answer: A**  
Explanation: `bom generate` builds the document and `-i/--image` with `-o` selects input and output. `document outline` only draws an existing SPDX file, and `sbom` and `scan` are not `bom generate` syntax.

---

**Question 3.** A distroless container is crash-free but misbehaving and `kubectl exec -it ... -- sh` fails. What is the best way to investigate?

A) Rebuild the production image on a full Ubuntu base and redeploy  
B) Set `privileged: true` on the container so a shell appears  
C) Mount the node's `/bin` directory into the Pod with `hostPath`  
D) Attach an ephemeral container with `kubectl debug --target`  

**Answer: D**  
Explanation: An ephemeral container brings its own tools and can join the target's process namespace without altering the image. The other choices weaken security or change the workload just to debug it.

---

**Question 4.** You need to know which images in a fleet include a vulnerable library version. You already stored a CycloneDX SBOM for each. What is the efficient approach?

A) Restart every Pod and search the startup logs for the library version  
B) Search each SBOM's `components` entries for the name and version  
C) Run `kubectl get pods -o wide` and compare node names  
D) Increase the image pull policy to `Always`  

**Answer: B**  
Explanation: An SBOM is exactly the inventory to query; `jq` over `components[]` finds affected images quickly. The other actions reveal nothing about installed packages.

---

**Question 5.** Which base image is appropriate for a statically linked Go binary when you want no shell or package manager but still need CA certificates and a non-root user?

A) `gcr.io/distroless/static-debian13:nonroot`  
B) `ubuntu:latest` with the shell removed by a `RUN` step  
C) `golang:1.25`, reusing the build image at runtime  
D) `gcr.io/distroless/static-debian13:debug`  

**Answer: A**  
Explanation: The distroless static image provides the basic runtime files with no shell, and the `nonroot` tag runs as an unprivileged user. The debug tag adds a busybox shell, and the other two keep far more software than needed.
