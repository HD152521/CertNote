# Day 1 - Container Images: Dockerfile, Build, and Tag

## 📌 Key Takeaways

- A `Dockerfile` is a list of build steps; each step produces a layer, and unchanged layers are reused from cache.
- `ENTRYPOINT` and `CMD` in an image are overridden by `command` and `args` in a Pod spec.
- A full image reference is `registry/repository:tag`; a digest (`@sha256:...`) pins exact content.
- With the `:latest` tag (or no tag) the default `imagePullPolicy` is `Always`; with any other tag it is `IfNotPresent`.
- In the exam, build, tag and save with the tool the task names (`docker` or `podman`), then check the result with `images`.

## The CKAD Exam at a Glance

CKAD is a 2-hour, performance-based exam: about 15 to 20 tasks solved in live clusters running Kubernetes v1.37.

| Domain | Weight |
|---|---|
| Application Environment, Configuration and Security | 25% |
| Application Design and Build | 20% |
| Application Deployment | 20% |
| Services and Networking | 20% |
| Application Observability and Maintenance | 15% |

- The pass mark is 66%. The fee is US$445 with one retake, and the certificate is valid for 2 years.
- Tasks are offered in English, Japanese and Simplified Chinese.
- You may open `kubernetes.io/docs`, `kubernetes.io/blog` and `helm.sh/docs` during the exam.

## Writing a Dockerfile

Image building is part of "Application Design and Build". A small, typical example:

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV APP_ENV=production
EXPOSE 8080
USER 1001
ENTRYPOINT ["python"]
CMD ["server.py"]
```

| Instruction | Purpose | Note |
|---|---|---|
| `FROM` | Base image | A small base means a faster pull and less attack surface |
| `WORKDIR` | Working directory for later steps | Created if it does not exist |
| `COPY` | Copy files from the build context | `.dockerignore` excludes files |
| `RUN` | Execute during the build | The result is stored in a layer |
| `ENV` | Environment variable | Can be overridden by the Pod's `env` |
| `EXPOSE` | Documents the listening port | Does not publish anything by itself |
| `USER` | User that runs the process | A non-root user is safer |
| `ENTRYPOINT` / `CMD` | What runs at start | See the next table |

- Copy the dependency list first and the source code later. A code change then does not invalidate the dependency layer.
- Deleting a file in a later step does not shrink earlier layers. Secrets copied into an image stay in its history.

### Multi-stage builds

A multi-stage build compiles in one stage and copies only the artifact into a small runtime image.

```dockerfile
FROM golang:1.25 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app .

FROM gcr.io/distroless/static
COPY --from=build /out/app /app
ENTRYPOINT ["/app"]
```

### How Pod fields override the image

| Image | Pod spec | What runs |
|---|---|---|
| `ENTRYPOINT` + `CMD` | neither `command` nor `args` | `ENTRYPOINT` followed by `CMD` |
| `ENTRYPOINT` + `CMD` | only `args` | image `ENTRYPOINT` followed by `args` |
| `ENTRYPOINT` + `CMD` | only `command` | only `command`; the image `CMD` is ignored |
| `ENTRYPOINT` + `CMD` | both | `command` followed by `args` |

With `kubectl run`, everything after `--` becomes `args`. Add `--command` to set `command` instead.

![What runs depends on whether the Pod spec sets command, args, both or neither.](/diagrams/en/ckad-w1-command-args.svg)

## Build, Tag, Save, Push

`docker` and `podman` accept the same basic subcommands.

```bash
docker build -t registry.example.com/team/web:1.0 .
docker images
docker tag registry.example.com/team/web:1.0 registry.example.com/team/web:stable
docker push registry.example.com/team/web:1.0
docker save -o web.tar registry.example.com/team/web:1.0
```

| Command | What it does |
|---|---|
| `build -t name:tag -f path/Dockerfile context` | Build from a context directory |
| `tag source target` | Add another name to the same image |
| `push` | Upload to the registry named in the reference |
| `save -o file.tar` | Export the image as a tar archive |
| `load -i file.tar` | Import a saved archive |

- With `podman`, `save --format oci-archive` writes an OCI-format archive.
- Tags can be moved to a different image later. A digest always identifies the same content.

## Image Settings in a Pod

```yaml
spec:
  imagePullSecrets:
  - name: regcred
  containers:
  - name: web
    image: registry.example.com/team/web:1.0
    imagePullPolicy: IfNotPresent
```

- A private registry needs a `docker-registry` Secret referenced by `imagePullSecrets` (or attached to the ServiceAccount).
- `ErrImagePull` and `ImagePullBackOff` mean the image could not be fetched: check the name, the tag, then the credentials.
- `imagePullPolicy` is set when the object is created; changing only the tag later does not recalculate it.

```bash
kubectl create secret docker-registry regcred \
  --docker-server=registry.example.com \
  --docker-username=USER --docker-password=PASS
```

## Working With an Existing Dockerfile

Exam tasks usually give you a Dockerfile and ask for one small change before building.

| Requested change | Edit |
|---|---|
| Listen port documented as 8081 | `EXPOSE 8081` and the matching `ENV` or argument |
| Run as user 3000 | `USER 3000` as the last user instruction |
| New environment variable | `ENV NAME=value` |
| Different base version | Change only the tag in `FROM` |

```bash
cat Dockerfile
podman build -t localhost/app:2.1 -f Dockerfile .
podman run -d --name app-test localhost/app:2.1
podman ps
podman logs app-test
podman rm -f app-test
```

- `ARG` is available only at build time; pass it with `--build-arg NAME=value`. `ENV` persists into the running container.
- `RUN` executes while building, `CMD` executes when the container starts.
- The exec form `["nginx","-g","daemon off;"]` runs the program directly, so it receives stop signals. The shell form `CMD nginx` wraps it in `/bin/sh -c`.
- A container exits when its main process exits, so a server must stay in the foreground.

## Common Mistakes

| Symptom | Cause | Fix |
|---|---|---|
| `COPY failed: file not found` | File is outside the build context or ignored | Build from the right directory |
| Pod is `CrashLoopBackOff` right away | The process is not long-running | Keep it in the foreground, check logs |
| Variable is not expanded in `args` | No shell is involved | Use `$(VAR)` syntax, or run `sh -c` |
| New code is not running | Same tag cached on the node | Use a new tag |

`$(VAR)` in `command` and `args` is expanded by Kubernetes from the container's `env`, while `${VAR}` needs a shell.

## Hands-on Tasks

Allowed reference: the "Images" and "Define a Command and Arguments for a Container" pages on `kubernetes.io/docs`.

**Task 1.** A directory `/opt/app` contains a Dockerfile. Build it as `localhost/app:2.0` and export it to `/opt/app/app.tar`.

```bash
cd /opt/app
podman build -t localhost/app:2.0 .
podman save -o /opt/app/app.tar localhost/app:2.0
# verify
podman images | grep app
ls -lh /opt/app/app.tar
```

**Task 2.** Create a Pod `sleeper` with image `busybox:1.37` that runs `sleep 3600` as its `command`.

```bash
kubectl run sleeper --image=busybox:1.37 --command -- sleep 3600
# verify
kubectl get pod sleeper -o jsonpath='{.spec.containers[0].command}'
```

**Task 3.** Generate the manifest of a Pod `greet` that keeps the image entrypoint and passes the argument `--port=9090`.

```bash
kubectl run greet --image=localhost/app:2.0 --dry-run=client -o yaml -- --port=9090 > greet.yaml
# verify: the file has "args:", not "command:"
grep -A2 'args:' greet.yaml
```

**Task 4.** Run Pod `env-demo` from `busybox:1.37` that prints a greeting built from an environment variable, using `$(VAR)` expansion without a shell.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: env-demo
spec:
  restartPolicy: Never
  containers:
  - name: demo
    image: busybox:1.37
    env:
    - name: WHO
      value: ckad
    command: ["echo"]
    args: ["hello $(WHO)"]
```

```bash
kubectl apply -f env-demo.yaml
kubectl logs env-demo        # hello ckad
```

### Image Questions to Ask Yourself

- Does the task name an exact tag? Copy it character by character, including the registry prefix.
- Must the result be a file? Confirm it exists with `ls -lh` and is not empty.
- Did the Pod pick up the new image? Compare `kubectl get pod NAME -o jsonpath='{.spec.containers[0].image}'` with the task.
- Is a private registry involved? Check that the Secret is in the same namespace as the Pod.

## 📖 Glossary

- **Image** : A read-only package holding an application, its dependencies and start-up settings.
- **Layer** : The file-system change produced by one build step; layers are cached and shared.
- **Build context** : The set of files sent to the builder, usually a directory.
- **Tag** : A movable, human-readable label such as `1.0`.
- **Digest** : A hash that identifies the exact image content.
- **Multi-stage build** : A Dockerfile with several `FROM` stages so that build tools stay out of the final image.
- **imagePullPolicy** : The rule for when the kubelet fetches an image from the registry.

## 📝 Practice Questions

**Question 1.** An image defines `ENTRYPOINT ["nginx"]` and `CMD ["-g","daemon off;"]`. A Pod sets only `args: ["-t"]`. What runs?

A) Only `-t`, with no executable  
B) `nginx -t`  
C) `nginx -g "daemon off;" -t`  
D) `-g "daemon off;"`, ignoring `args`  

**Answer: B**  
Explanation: `args` replaces the image `CMD` and keeps the image `ENTRYPOINT`, so the container runs `nginx -t`.

---

**Question 2.** A container uses `image: myapp:2.4` and no `imagePullPolicy`. What is the default?

A) `Always`  
B) `Never`  
C) `OnFailure`  
D) `IfNotPresent`  

**Answer: D**  
Explanation: With a tag other than `latest`, the default is `IfNotPresent`. `OnFailure` is a restart policy, not a pull policy.

---

**Question 3.** Which change speeds up rebuilds when only source code changes?

A) Copy the dependency manifest and install dependencies before copying the source  
B) Put `COPY . .` as the first instruction after `FROM`  
C) Delete the package manager cache in a separate `RUN` step placed at the very end of the Dockerfile  
D) Add more `EXPOSE` instructions  

**Answer: A**  
Explanation: Layers above the first changed step are reused. Installing dependencies before copying source keeps that layer cached.

---

**Question 4.** You must write the image `web:1.0` to a tar file. Which command does it?

A) `docker push web:1.0 > web.tar`  
B) `docker tag web:1.0 web.tar`  
C) `docker save -o web.tar web:1.0`  
D) `docker build -o web:1.0 web.tar`  

**Answer: C**  
Explanation: `save` exports an image to an archive. `tag` only adds a name and `push` uploads to a registry.

---

**Question 5.** Which command creates a Pod whose `command` (not `args`) is `sleep 600`?

A) `kubectl run p --image=busybox -- sleep 600`  
B) `kubectl run p --image=busybox --command -- sleep 600`  
C) `kubectl run p --image=busybox --args="sleep 600"`  
D) `kubectl create pod p --image=busybox sleep 600`  

**Answer: B**  
Explanation: Without `--command`, the words after `--` become `args`. There is no `kubectl create pod` subcommand.
