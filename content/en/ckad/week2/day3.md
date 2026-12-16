# Day 3 - Probes and API Deprecations

## 📌 Key Takeaways

- A liveness probe restarts a stuck container; a readiness probe only removes the Pod from Service endpoints.
- A startup probe holds back the other two until a slow application has started.
- Probe mechanisms are `httpGet`, `tcpSocket`, `exec` and `grpc`.
- Deprecated API versions still work for a while and are then removed; manifests must use a served version.
- `kubectl api-resources`, `api-versions` and `explain` tell you what the cluster serves.

## The Three Probes

| Probe | Question | On failure |
|---|---|---|
| `startupProbe` | Has the app finished starting? | Container is restarted after the threshold |
| `readinessProbe` | Can it take traffic now? | Pod is removed from ready endpoints; no restart |
| `livenessProbe` | Is it still healthy? | Container is restarted |

- Until a startup probe succeeds, liveness and readiness probes do not run.
- Readiness keeps running for the whole container life, so a Pod can leave and rejoin endpoints.
- A liveness check that depends on a database can restart every Pod when the database is down. Keep liveness local.

![Readiness and liveness probes run only after the startup probe succeeds, and they fail differently.](/diagrams/en/ckad-w2-probe-roles.svg)

## Probe Settings

```yaml
containers:
- name: web
  image: nginx:1.29
  ports:
  - name: http
    containerPort: 80
  startupProbe:
    httpGet: {path: /, port: http}
    periodSeconds: 5
    failureThreshold: 30
  readinessProbe:
    httpGet: {path: /, port: http}
    periodSeconds: 5
  livenessProbe:
    tcpSocket: {port: 80}
    initialDelaySeconds: 10
    periodSeconds: 10
```

| Field | Default | Meaning |
|---|---|---|
| `initialDelaySeconds` | 0 | Wait before the first probe |
| `periodSeconds` | 10 | Interval between probes |
| `timeoutSeconds` | 1 | How long one probe may take |
| `successThreshold` | 1 | Successes needed (must be 1 for liveness and startup) |
| `failureThreshold` | 3 | Consecutive failures before acting |

- The startup budget is `failureThreshold` times `periodSeconds`. The example allows 150 seconds.
- `httpGet` treats status 200 to 399 as success.
- `exec` succeeds when the command exits with code 0.

```yaml
livenessProbe:
  exec:
    command: ["cat", "/tmp/healthy"]
```

```yaml
readinessProbe:
  grpc:
    port: 9000
```

## Diagnosing Probe Problems

```bash
kubectl describe pod web          # "Liveness probe failed" / "Readiness probe failed"
kubectl get pod web               # RESTARTS rising, or READY 0/1
kubectl logs web --previous
kubectl get endpointslices -l kubernetes.io/service-name=web
```

| Symptom | Likely cause |
|---|---|
| Restarting repeatedly | Liveness wrong port or path, or too little startup time |
| Running but `0/1` | Readiness failing |
| Service has no ready endpoints | All Pods unready or selector mismatch |

## API Versions and Deprecation

| Stage | Example | Stability |
|---|---|---|
| Alpha | `v1alpha1` | Off by default, may vanish |
| Beta | `v1beta1` | Can be deprecated and removed |
| GA | `v1` | Stable; not removed within the same major version |

Examples of versions that have been removed:

| Removed version | Use instead | Removed in |
|---|---|---|
| `networking.k8s.io/v1beta1` Ingress | `networking.k8s.io/v1` | v1.22 |
| `batch/v1beta1` CronJob | `batch/v1` | v1.25 |
| `policy/v1beta1` PodDisruptionBudget | `policy/v1` | v1.25 |
| `autoscaling/v2beta2` HorizontalPodAutoscaler | `autoscaling/v2` | v1.26 |

```bash
kubectl api-resources                  # resource, short name, apiVersion, namespaced
kubectl api-versions                   # served group/versions
kubectl explain ingress                # shows the preferred version
kubectl explain ingress.spec.rules --api-version=networking.k8s.io/v1
```

- Using a deprecated version prints a warning; using a removed version fails with "no matches for kind".
- A new version may rename or restructure fields, not just the `apiVersion` line. For example, `networking.k8s.io/v1` Ingress uses `service.name` and `service.port` in backends and requires `pathType`.
- The optional `kubectl convert` plugin rewrites manifests; it may not be available, so learn to edit by hand.

## Graceful Shutdown and Traffic

- When a Pod is deleted, its removal from ready endpoints happens in parallel with shutdown: `preStop` runs, then the process receives the stop signal.
- `terminationGracePeriodSeconds` (default 30) bounds the whole shutdown.
- A readiness probe plus a rolling update prevents requests from reaching Pods that are not ready.

```yaml
spec:
  terminationGracePeriodSeconds: 30
  containers:
  - name: web
    image: nginx:1.29
    lifecycle:
      preStop:
        exec:
          command: ["sh", "-c", "sleep 5"]
```

## Choosing a Probe Mechanism

| App | Mechanism |
|---|---|
| Web server with a health URL | `httpGet` |
| Database or other TCP service | `tcpSocket` |
| Check needs a local file or command | `exec` |
| gRPC server with the health service | `grpc` |

- `httpGet` may add headers with `httpHeaders`, and `scheme: HTTPS` skips certificate verification.
- Probes are defined per container. In a multi-container Pod, the Pod is ready only when every container is ready.

## Updating an Old Manifest

1. Run `kubectl apply --dry-run=server -f FILE` and read the error or warning.
2. Find the current version with `kubectl api-resources`.
3. Compare the fields with `kubectl explain KIND.spec --api-version=...`.
4. Apply, then verify with `kubectl get KIND NAME -o yaml`.

## Hands-on Tasks

Allowed reference: "Configure Liveness, Readiness and Startup Probes" and the "Deprecated API Migration Guide" on `kubernetes.io/docs`.

**Task 1.** Add an HTTP readiness probe on port 80 and an `exec` liveness probe to a Pod `web`.

```bash
kubectl run web --image=nginx:1.29 --port=80 --dry-run=client -o yaml > web.yaml
# add readinessProbe (httpGet / port 80) and livenessProbe (exec: ["ls", "/usr/share/nginx/html/index.html"])
kubectl apply -f web.yaml
kubectl describe pod web | grep -E 'Liveness|Readiness'
```

**Task 2.** Break the readiness probe (path `/nope`) and observe.

```bash
# probes of a running Pod cannot be edited: change web.yaml, then recreate
kubectl replace --force -f web.yaml
kubectl get pod web            # Running, READY 0/1, RESTARTS 0
kubectl describe pod web       # events show HTTP 404
```

**Task 3.** A manifest with `apiVersion: networking.k8s.io/v1beta1` fails to apply. Fix it.

```bash
kubectl api-resources | grep -i ingress
# change to networking.k8s.io/v1, add pathType, use backend.service.name and backend.service.port.number
kubectl apply -f ingress.yaml --dry-run=server
```

**Task 4.** Add a startup probe to a slow container that writes `/tmp/ready` after 40 seconds.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: slow
spec:
  containers:
  - name: app
    image: busybox:1.37
    command: ["sh", "-c", "sleep 40; touch /tmp/ready; sleep 3600"]
    startupProbe:
      exec:
        command: ["cat", "/tmp/ready"]
      periodSeconds: 5
      failureThreshold: 12
```

```bash
kubectl apply -f slow.yaml
kubectl get pod slow -w          # becomes 1/1 without restarts
```

### Probe Checklist

- Port and path match what the process actually serves.
- The startup budget is larger than the slowest normal start.
- Liveness does not depend on other services.
- `timeoutSeconds` is long enough for the endpoint under load.

## Warnings and Field Errors

| Message | What to do |
|---|---|
| Warning that a version is deprecated | The object was accepted; update the manifest anyway |
| `no matches for kind` | The version is not served; change `apiVersion` |
| `unknown field` | The field moved or was renamed; check `kubectl explain` |
| `missing required field` | The new version requires it, such as `pathType` |

- Server-side dry run validates against the live API without storing the object.

## 📖 Glossary

- **Probe** : A periodic check the kubelet runs against a container.
- **Liveness** : Whether the container must be restarted.
- **Readiness** : Whether the Pod should receive traffic.
- **Startup probe** : A check that protects slow-starting containers.
- **Deprecation** : Notice that an API will be removed later.
- **API group** : A namespace for related resources, such as `batch` or `apps`.
- **Served version** : An API version the cluster currently accepts.

## 📝 Practice Questions

**Question 1.** A Pod is `Running` with `READY 0/1` and zero restarts. Which probe is most likely failing?

A) Liveness  
B) Readiness  
C) Startup with a low threshold  
D) No probe can cause this  

**Answer: B**  
Explanation: Readiness failure marks the Pod unready without restarting it. Liveness and startup failures restart the container.

---

**Question 2.** An application takes up to 2 minutes to start and is being restarted by its liveness probe. What is the cleanest fix?

A) Delete the liveness probe  
B) Set `successThreshold: 12` on the liveness probe so it needs many successes first  
C) Set `restartPolicy: Never`  
D) Add a startup probe with enough `failureThreshold` times `periodSeconds`  

**Answer: D**  
Explanation: The startup probe delays the other probes until the app is up. `successThreshold` must be 1 for liveness.

---

**Question 3.** Which result counts as success for an `exec` probe?

A) The command exits with code 0  
B) The command prints "OK"  
C) The command runs longer than `timeoutSeconds`  
D) The command writes to stderr  

**Answer: A**  
Explanation: Only the exit status matters; 0 is success.

---

**Question 4.** `kubectl apply` reports that there are no matches for kind `CronJob` in version `batch/v1beta1`. What should you do?

A) Install a CRD for CronJob  
B) Add `--validate=false`  
C) Change the manifest to `batch/v1` and check the fields  
D) Restart the API server so that it reloads the old `batch/v1beta1` schema for CronJob  

**Answer: C**  
Explanation: `batch/v1beta1` CronJob was removed in v1.25; use `batch/v1`.

---

**Question 5.** Which command lists each resource with its API version and whether it is namespaced?

A) `kubectl api-versions`  
B) `kubectl api-resources`  
C) `kubectl cluster-info`  
D) `kubectl get all -A`  

**Answer: B**  
Explanation: `api-resources` shows names, short names, API versions, namespaced flag and kind. `api-versions` lists only group/versions.
