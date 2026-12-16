# Day 1 - ConfigMaps and Secrets

## 📌 Key Takeaways

- A ConfigMap holds non-confidential settings, a Secret holds sensitive values. Both live in one namespace and are limited to 1 MiB.
- There are three ways to consume them: single `env` entries, `envFrom` for all keys, and a mounted volume.
- Environment variables are fixed when the container starts. Mounted files are refreshed after a delay, except `subPath` mounts.
- Secret `data` is base64, which is encoding and not encryption. `stringData` accepts plain text.
- Create both objects imperatively and generate Pod YAML with `--dry-run=client -o yaml`.

## Creating ConfigMaps

| Source | Flag | Resulting keys |
|---|---|---|
| Literal pair | `--from-literal=LOG_LEVEL=debug` | `LOG_LEVEL` |
| Whole file | `--from-file=app.properties` | file name, value is the file content |
| File with chosen key | `--from-file=config=app.properties` | `config` |
| Env file | `--from-env-file=app.env` | one key per `KEY=value` line |

```bash
kubectl create configmap app-cfg --from-literal=LOG_LEVEL=debug --from-literal=MODE=prod
kubectl create configmap web-cfg --from-file=nginx.conf
kubectl get cm app-cfg -o yaml
```

- `--from-file` and `--from-env-file` look similar and give very different objects. Read the task wording: "a key containing the file" versus "variables from the file".

## Creating Secrets

| Kind | Command | Type and keys |
|---|---|---|
| Generic | `kubectl create secret generic db --from-literal=password=S3cr3t` | `Opaque` |
| TLS | `kubectl create secret tls web-tls --cert=tls.crt --key=tls.key` | `kubernetes.io/tls` with `tls.crt`, `tls.key` |
| Registry | `kubectl create secret docker-registry reg --docker-server=... --docker-username=... --docker-password=...` | `kubernetes.io/dockerconfigjson` |

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db
type: Opaque
stringData:          # plain text, stored under data as base64
  username: app
  password: S3cr3t
```

- When you write `data` by hand, encode with `echo -n 'value' | base64`. Without `-n` a newline becomes part of the value.
- Decode with `kubectl get secret db -o jsonpath='{.data.password}' | base64 -d`.
- A registry Secret is used through `spec.imagePullSecrets`, not as an environment variable.
- Secrets are not encrypted in etcd by default. Encryption at rest and RBAC are what protect them.

## Consuming them in a Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    env:
    - name: LOG_LEVEL
      valueFrom:
        configMapKeyRef:
          name: app-cfg
          key: LOG_LEVEL
    - name: DB_PASSWORD
      valueFrom:
        secretKeyRef:
          name: db
          key: password
    envFrom:
    - configMapRef:
        name: app-cfg
      prefix: CFG_
    volumeMounts:
    - name: creds
      mountPath: /etc/creds
      readOnly: true
  volumes:
  - name: creds
    secret:
      secretName: db
      defaultMode: 0400
```

| Volume detail | Behaviour |
|---|---|
| No `items` | every key becomes a file |
| `items` with `key` and `path` | only the listed keys appear, under the given names |
| Mount over a non-empty directory | the existing files are hidden |
| `subPath` | mounts one file without hiding the directory, but never updates |

- ConfigMap volumes use `configMap.name`, Secret volumes use `secret.secretName`.

![Single env entries, envFrom and volume mounts differ in how changes are picked up.](/diagrams/en/ckad-w3-config-consumption.svg)

## Updates, immutability and missing references

- Changing a ConfigMap does not restart any Pod. For environment variables, run `kubectl rollout restart deploy/NAME`.
- `immutable: true` blocks changes to the data. To change it you delete and recreate the object.
- `optional: true` on a reference lets the Pod start when the object or key is absent.

| Symptom | Likely cause | Where to look |
|---|---|---|
| `CreateContainerConfigError` | env reference to a missing object or key | `kubectl describe pod` events |
| Stuck in `ContainerCreating` | volume references a missing object | `FailedMount` events |

## Checking and editing what you created

| Task | Command |
|---|---|
| List keys and sizes without values | `kubectl describe secret db` |
| Read one key that contains a dot | `kubectl get secret web-tls -o jsonpath='{.data.tls\.crt}'` |
| Change a value in place | `kubectl edit cm app-cfg` |
| Regenerate from new input | `kubectl create cm app-cfg --from-literal=MODE=dev --dry-run=client -o yaml \| kubectl apply -f -` |

- An environment variable can be reused in `command` or `args` with the `$(NAME)` form, for example `args: ["--level=$(LOG_LEVEL)"]`. The variable must be declared in `env` or `envFrom` of that container.
- `items` also renames files, which matters when the application expects a fixed file name:

```yaml
volumes:
- name: cfg
  configMap:
    name: web-cfg
    items:
    - key: nginx.conf
      path: default.conf
```

- With `items`, naming a key that does not exist stops the Pod from starting unless the source is `optional`.
- ConfigMaps and Secrets cannot be referenced across namespaces. Copy the object into the Pod's namespace.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/

### Task 1 — Variables from a ConfigMap

In namespace `shop`, create ConfigMap `web-env` with `COLOR=blue` and `TIER=frontend`. Run Pod `web` with image `nginx:1.27` that receives all keys as environment variables.

Solution:

```bash
kubectl create ns shop
kubectl -n shop create cm web-env --from-literal=COLOR=blue --from-literal=TIER=frontend
kubectl -n shop run web --image=nginx:1.27 --dry-run=client -o yaml > web.yaml
```

Add under the container, then run `kubectl apply -f web.yaml`:

```yaml
    envFrom:
    - configMapRef:
        name: web-env
```

Verify:

```bash
kubectl -n shop exec web -- printenv COLOR TIER
```

### Task 2 — Secret as a read-only file

Create Secret `api-key` with key `token=abc123` and mount it into Pod `client` (image `busybox:1.36`) at `/var/run/api`.

Solution:

```bash
kubectl create secret generic api-key --from-literal=token=abc123
kubectl run client --image=busybox:1.36 --dry-run=client -o yaml --command -- sleep 3600 > client.yaml
```

```yaml
spec:
  volumes:
  - name: api
    secret:
      secretName: api-key
  containers:
  - name: client
    # image and command as generated
    volumeMounts:
    - name: api
      mountPath: /var/run/api
      readOnly: true
```

Then run `kubectl apply -f client.yaml`.

Verify:

```bash
kubectl exec client -- cat /var/run/api/token
```

### Task 3 — Attach configuration to a running Deployment

Deployment `api` must take every key of ConfigMap `web-env` as variables.

Solution:

```bash
kubectl -n shop set env deployment/api --from=configmap/web-env
kubectl -n shop rollout status deployment/api
```

Verify:

```bash
kubectl -n shop set env deployment/api --list
```

## 📖 Glossary

- **ConfigMap** : A namespaced object holding non-confidential key-value settings.
- **Secret** : A namespaced object for sensitive values such as passwords, tokens and keys.
- **base64** : A text encoding that anyone can reverse. It is not encryption.
- **stringData** : A Secret field that accepts plain text and is converted to `data` on save.
- **envFrom** : A field that turns all keys of an object into environment variables.
- **projected file** : A file that appears in a container from a mounted ConfigMap or Secret key.
- **immutable** : A setting that forbids further changes to the object's data.
- **imagePullSecrets** : The Pod field that names registry credentials.

## 📝 Practice Questions

**Question 1.** A task says: create a ConfigMap in which each `KEY=value` line of `app.env` becomes its own key. Which flag do you use?

A) `--from-file=app.env`  
B) `--from-env-file=app.env`  
C) `--from-literal=app.env`  
D) `--from-file=env=app.env`  

**Answer: B**  
Explanation: `--from-env-file` parses the file line by line into separate keys. `--from-file` stores the whole file as one value, and `--from-literal` expects a `key=value` pair typed on the command line.

---

**Question 2.** A ConfigMap consumed through `env` was updated, but the Deployment's Pods still see the old value. What should you do?

A) Wait for the kubelet sync period to pass so the variables refresh  
B) Delete the ConfigMap and then create it again with the very same name  
C) Add `immutable: true` to the ConfigMap so the Pods reload it  
D) Run `kubectl rollout restart` on the Deployment to replace the Pods  

**Answer: D**  
Explanation: Environment variables are set when a container starts, so new Pods are needed. Waiting only helps mounted volumes, and recreating or freezing the ConfigMap does not restart anything.

---

**Question 3.** Which statement about a Secret manifest is correct?

A) `stringData` takes plain text, which is stored under `data`  
B) `data` takes plain text, which the API server encrypts with a cluster key  
C) `stringData` values must be base64-encoded before you apply them  
D) `data` values are hashed so they can never be read back  

**Answer: A**  
Explanation: `stringData` is a write convenience that ends up base64-encoded in `data`. Values in `data` must already be base64, and they are neither encrypted by that step nor hashed.

---

**Question 4.** A Pod stays in `CreateContainerConfigError`. What is the most likely cause?

A) The image tag does not exist in the registry that the Pod pulls from  
B) The container process exits immediately after it starts  
C) A `configMapKeyRef` points to a key that does not exist  
D) No node has enough free memory for the Pod's requests  

**Answer: C**  
Explanation: The kubelet cannot build the container configuration when a required env reference is missing. A bad image gives `ImagePullBackOff`, an exiting process gives `CrashLoopBackOff`, and lack of memory leaves the Pod `Pending`.

---

**Question 5.** You must add one configuration file into `/etc/nginx/conf.d` without hiding the files already there. Which approach works?

A) Mount the ConfigMap at `/etc/nginx/conf.d` and list one key under `items`  
B) Mount the ConfigMap with `subPath` set to the file name, on the full file path  
C) Load the ConfigMap with `envFrom` and let nginx read the variables  
D) Mount the ConfigMap at `/etc/nginx` with `defaultMode: 0644`  

**Answer: B**  
Explanation: `subPath` places a single file inside an existing directory. A directory mount hides the image's files even with `items`. The trade-off is that a `subPath` file is not updated when the ConfigMap changes.
