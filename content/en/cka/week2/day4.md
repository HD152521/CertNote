# Day 4 - ConfigMaps and Secrets

## 📌 Key Takeaways

- **ConfigMaps** hold non-confidential settings; **Secrets** hold sensitive values. Both are limited to 1 MiB and live in a namespace.
- Consume them as environment variables, command arguments or mounted files.
- Mounted volumes are refreshed eventually; **environment variables and `subPath` mounts are not**.
- Secret values are **base64-encoded, not encrypted**; etcd stores them unencrypted unless encryption at rest is configured.
- A missing non-optional ConfigMap or Secret keeps the containers from starting.

## Creating Them

### ConfigMap

```bash
kubectl create configmap app-config --from-literal=LOG_LEVEL=info --from-literal=MODE=prod
kubectl create configmap nginx-conf --from-file=default.conf
kubectl create configmap app-env --from-env-file=app.env
```

- `--from-file` makes one key per file, named after the file.
- `--from-env-file` makes one key per line.

### Secret

```bash
kubectl create secret generic db --from-literal=username=app --from-literal=password='S3cr3t!'
kubectl create secret tls web-tls --cert=tls.crt --key=tls.key
kubectl create secret docker-registry regcred --docker-server=registry.example.com \
  --docker-username=u --docker-password=p
```

| Type | Use |
|---|---|
| `Opaque` | Arbitrary data (default for `generic`) |
| `kubernetes.io/tls` | Certificate and key |
| `kubernetes.io/dockerconfigjson` | Registry credentials for `imagePullSecrets` |
| `kubernetes.io/basic-auth`, `kubernetes.io/ssh-auth` | Login and SSH credentials |

In YAML, `data` needs base64 and `stringData` accepts plain text:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db
type: Opaque
stringData:
  password: S3cr3t!
```

```bash
echo -n 'S3cr3t!' | base64            # -n avoids encoding a newline
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
```

## Consuming Them

### Environment variables

```yaml
spec:
  containers:
  - name: app
    image: nginx:1.29
    env:
    - name: DB_PASSWORD
      valueFrom:
        secretKeyRef:
          name: db
          key: password
    - name: LOG_LEVEL
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: LOG_LEVEL
    envFrom:
    - configMapRef:
        name: app-config
```

### Volumes

```yaml
spec:
  containers:
  - name: app
    image: nginx:1.29
    volumeMounts:
    - name: conf
      mountPath: /etc/nginx/conf.d
    - name: creds
      mountPath: /etc/creds
      readOnly: true
  volumes:
  - name: conf
    configMap:
      name: nginx-conf
  - name: creds
    secret:
      secretName: db
      defaultMode: 0400
```

- Note the different names: `configMap.name` and `secret.secretName`.
- A volume mount hides what was in the directory. To add one file only, use `subPath`, which gives up automatic updates.
- Secret volumes are held in memory (`tmpfs`) on the node.
- `items` selects keys and file paths; `optional: true` tolerates a missing object.

### Updates and immutability

| Consumption | After the object changes |
|---|---|
| Volume (no `subPath`) | Files are updated eventually |
| `subPath` mount | Not updated |
| Environment variable | Not updated; restart the Pods |

![Diagram of whether ConfigMap and Secret changes apply, depending on how they are consumed](/diagrams/en/cka-w2-config-update.svg)

```bash
kubectl rollout restart deployment/web
```

`immutable: true` blocks further changes and reduces API server load. It cannot be undone; delete and recreate the object, then recreate the Pods.

### Protecting Secrets

- Enable encryption at rest.
- Restrict `get`, `list` and `watch` on Secrets with RBAC.
- Remember that whoever can create Pods in a namespace can read its Secrets.
- Pull private images with `imagePullSecrets`, set on the Pod or on its ServiceAccount.

### Troubleshooting

| Status | Likely cause |
|---|---|
| `CreateContainerConfigError` | Referenced key or object for an environment variable is missing |
| `ContainerCreating` for long | A volume's ConfigMap or Secret does not exist; see events |

## More Ways to Consume and Protect

### Variables inside commands

```yaml
containers:
- name: app
  image: busybox
  command: ["sh", "-c"]
  args: ["echo level=$(LOG_LEVEL); sleep 3600"]
  env:
  - name: LOG_LEVEL
    valueFrom:
      configMapKeyRef:
        name: app-config
        key: LOG_LEVEL
```

### Selecting keys and setting paths

```yaml
volumes:
- name: conf
  configMap:
    name: app-config
    items:
    - key: MODE
      path: settings/mode
```

Only the listed keys are projected, here as `settings/mode` below the mount path.

### Private registries

```yaml
spec:
  imagePullSecrets:
  - name: regcred
  containers:
  - name: app
    image: registry.example.com/team/app:1.0
```

```bash
kubectl patch serviceaccount default -p '{"imagePullSecrets":[{"name":"regcred"}]}'
```

The Secret must be in the same namespace as the Pod.

### Encryption at rest

The API server reads an `EncryptionConfiguration` file through `--encryption-provider-config`. The first provider encrypts new writes; `identity` at the end still allows reading old plain data.

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
- resources: ["secrets"]
  providers:
  - secretbox:
      keys:
      - name: key1
        secret: <base64 32-byte key>
  - identity: {}
```

Existing Secrets are encrypted only when rewritten:

```bash
kubectl get secrets -A -o json | kubectl replace -f -
```

## Quick Verification Commands

```bash
kubectl describe configmap app-config
kubectl get secret db -o yaml
kubectl describe secret db                 # shows key names and sizes, not values
kubectl exec <pod> -- env | grep LOG_
kubectl exec <pod> -- ls -l /etc/creds
kubectl get events --field-selector involvedObject.name=<pod>
```

- A ConfigMap or Secret must be in the **same namespace** as the Pod that uses it.
- Pods' environment definitions cannot be edited in place; change the Deployment template, or delete and recreate a bare Pod.
- Do not commit Secret manifests to version control; base64 reveals the value to any reader.

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Use a ConfigMap in a Pod | configure pod configmap |
| Use a Secret in a Pod | distribute credentials secure |
| Secret types | secrets |
| Pull from a private registry | pull image private registry |
| Encrypt Secrets in etcd | encrypt data at rest |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: "ConfigMaps", "Secrets", "Configure a Pod to Use a ConfigMap".

### Task 1: Inject a ConfigMap as environment variables

```bash
kubectl create configmap web-env --from-literal=COLOR=blue
kubectl run probe --image=busybox --dry-run=client -o yaml -- sleep 3600 > probe.yaml
# add envFrom: [configMapRef: {name: web-env}] to the container, then
kubectl apply -f probe.yaml
```

Verify:

```bash
kubectl exec probe -- printenv COLOR
```

### Task 2: Mount a Secret as files

Create Secret `api` with `token=abc123` and mount it at `/etc/api` in a Pod.

```bash
kubectl create secret generic api --from-literal=token=abc123
# add a secret volume (secretName: api) and a volumeMount at /etc/api to the Pod YAML
```

Verify:

```bash
kubectl exec <pod> -- cat /etc/api/token
```

### Task 3: Add a TLS Secret

```bash
openssl req -x509 -nodes -days 1 -newkey rsa:2048 -keyout tls.key -out tls.crt -subj /CN=web.example.com
kubectl create secret tls web-tls --cert=tls.crt --key=tls.key
```

Verify:

```bash
kubectl get secret web-tls -o jsonpath='{.type}'
```

## 📖 Glossary

- **ConfigMap** : An object that stores non-confidential key-value settings.
- **Secret** : An object for sensitive data such as passwords and keys.
- **base64** : A text encoding, reversible by anyone.
- **subPath** : Mounting a single file or subdirectory from a volume.
- **Immutable** : An object whose data can no longer be changed.
- **Encryption at rest** : Encrypting data before it is stored in etcd.

## 📝 Practice Questions

**Question 1.** A ConfigMap used by `envFrom` was edited, but the application still shows the old value. What should you do?

A) Wait for the kubelet sync period  
B) Restart the Pods, for example with `kubectl rollout restart`  
C) Recreate the namespace  
D) Run `kubectl apply` on the ConfigMap again  

**Answer: B**  
Explanation: Environment variables are fixed when the container starts. Only new containers see the changed value.

---

**Question 2.** Which statement about Secrets is correct?

A) They are encrypted by default in etcd  
B) Base64 encoding prevents RBAC users from reading them  
C) They are stored only in node memory  
D) Without encryption at rest, etcd holds them unencrypted  

**Answer: D**  
Explanation: Base64 is only an encoding. Protection comes from encryption at rest and tight RBAC.

---

**Question 3.** Which volume definition mounts the Secret `db`?

A) `secret: {secretName: db}`  
B) `secret: {name: db}`  
C) `secretRef: {secretName: db}`  
D) `configMap: {secret: db}`  

**Answer: A**  
Explanation: A Secret volume uses `secretName`, while a ConfigMap volume uses `name`.

---

**Question 4.** A Pod shows `CreateContainerConfigError`. Which cause fits best?

A) The image tag does not exist  
B) The node has no free CPU  
C) An environment variable references a key missing from a Secret  
D) The readiness probe is failing  

**Answer: C**  
Explanation: The kubelet cannot build the container configuration when a referenced key is absent. A bad tag shows image pull errors and a probe failure leaves the container running.

---

**Question 5.** How do you write a plain-text password in a Secret manifest without encoding it yourself?

A) Put it under `data`  
B) Put it under `binaryData`  
C) Put it under `stringData`  
D) Put it in `metadata.annotations`  

**Answer: C**  
Explanation: `stringData` accepts plain strings and the API server merges them into `data` as base64.
