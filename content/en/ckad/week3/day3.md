# Day 3 - ServiceAccounts, Access Control and SecurityContext

## 📌 Key Takeaways

- Every API request passes authentication, then authorization, then admission.
- A Pod runs as a ServiceAccount (`default` if none is named) and receives a short-lived token.
- A ServiceAccount has no useful permissions until a RoleBinding or ClusterRoleBinding grants them.
- `securityContext` exists at Pod and container level. Container values win, and `capabilities` is container-only.
- Test permissions with `kubectl auth can-i ... --as=system:serviceaccount:NS:NAME`.

## The request path

![Path of an API write request](/diagrams/en/ckad-w3-api-request-path.svg)

| Stage | Question | Failure |
|---|---|---|
| Authentication | Who are you? (client certificate, token, OIDC) | `401 Unauthorized` |
| Authorization | May you do this? (RBAC, Node, Webhook) | `403 Forbidden` |
| Admission | Is the object acceptable? Mutating runs first, then validating | rejected with a message |

- Kubernetes has no `User` object. ServiceAccounts are objects, human users come from the authenticator.
- Built-in admission plugins include `ServiceAccount`, `LimitRanger`, `ResourceQuota` and `PodSecurity`.
- Policies can also be written as ValidatingAdmissionPolicy (CEL) or enforced by webhooks.
- Admission acts on create, update and delete style requests, not on reads.

## ServiceAccounts and tokens

```bash
kubectl create serviceaccount reader
kubectl set serviceaccount deployment web reader
kubectl create token reader --duration=1h
```

```yaml
spec:
  serviceAccountName: reader
  automountServiceAccountToken: false
```

- The token is mounted under `/var/run/secrets/kubernetes.io/serviceaccount/` and rotated by the kubelet.
- `serviceAccountName` cannot be changed on an existing Pod. Recreate it, or update the Deployment template.
- Token Secrets are no longer created automatically. Use `kubectl create token` for short-lived tokens.
- `kubectl run` has no ServiceAccount flag. Edit the generated YAML.

## RBAC in one table

| Object | Scope | Created with |
|---|---|---|
| Role | namespace | `kubectl create role` |
| ClusterRole | cluster | `kubectl create clusterrole` |
| RoleBinding | grants inside one namespace | `kubectl create rolebinding` |
| ClusterRoleBinding | grants everywhere | `kubectl create clusterrolebinding` |

```bash
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n dev
kubectl create rolebinding reader-bind --role=pod-reader --serviceaccount=dev:reader -n dev
kubectl auth can-i list pods -n dev --as=system:serviceaccount:dev:reader
```

- A RoleBinding may reference a ClusterRole; the rights then apply only in that namespace.
- `roleRef` cannot be edited. Delete and recreate the binding.

## SecurityContext

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hardened
spec:
  securityContext:          # Pod level
    runAsUser: 1000
    runAsGroup: 3000
    fsGroup: 2000
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    securityContext:        # container level
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
        add: ["NET_BIND_SERVICE"]
```

| Field | Level | Effect |
|---|---|---|
| `runAsUser`, `runAsGroup`, `runAsNonRoot` | Pod or container | process identity |
| `fsGroup` | Pod only | group ownership of supported volumes |
| `capabilities` | container only | add or drop Linux capabilities, written without `CAP_` |
| `readOnlyRootFilesystem` | container only | root filesystem read-only, write to volumes |
| `allowPrivilegeEscalation`, `privileged` | container only | privilege control |

- `runAsNonRoot: true` with an image that runs as root leaves the container in `CreateContainerConfigError`.
- Namespaces can enforce Pod Security Standards with labels such as `pod-security.kubernetes.io/enforce=restricted`.

## Reading and writing RBAC rules

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: dev
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "update", "patch"]
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list"]
```

| Resource | apiGroup |
|---|---|
| pods, services, configmaps, secrets | `""` (core) |
| deployments, statefulsets, daemonsets | `apps` |
| jobs, cronjobs | `batch` |
| ingresses, networkpolicies | `networking.k8s.io` |

- `pods/log` is a subresource. Reading `pods` does not grant reading logs.
- `kubectl auth can-i --list --as=system:serviceaccount:dev:reader -n dev` prints everything the account may do.

## Pod Security labels

| Label suffix | Effect on a violating Pod |
|---|---|
| `enforce` | rejected |
| `warn` | accepted with a warning to the client |
| `audit` | accepted and recorded in the audit log |

- The levels are `privileged`, `baseline` and `restricted`, set per namespace.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/tasks/configure-pod-container/security-context/

### Task 1 — ServiceAccount with read access

In namespace `dev`, create ServiceAccount `viewer` that may only get and list ConfigMaps, and run Pod `tool` (image `nginx:1.27`) as it.

Solution:

```bash
kubectl -n dev create sa viewer
kubectl -n dev create role cm-view --verb=get,list --resource=configmaps
kubectl -n dev create rolebinding cm-view --role=cm-view --serviceaccount=dev:viewer
kubectl -n dev run tool --image=nginx:1.27 --dry-run=client -o yaml > tool.yaml
```

Add `serviceAccountName: viewer` under `spec`, then `kubectl apply -f tool.yaml`.

Verify:

```bash
kubectl auth can-i list configmaps -n dev --as=system:serviceaccount:dev:viewer
kubectl auth can-i delete configmaps -n dev --as=system:serviceaccount:dev:viewer
```

### Task 2 — Run as a non-root user with fewer rights

Run Pod `locked` with UID 1000, no privilege escalation and all capabilities dropped.

Solution:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: locked
spec:
  securityContext:
    runAsUser: 1000
  containers:
  - name: locked
    image: busybox:1.36
    command: ["sleep", "3600"]
    securityContext:
      allowPrivilegeEscalation: false
      capabilities:
        drop: ["ALL"]
```

Verify:

```bash
kubectl exec locked -- id
kubectl exec locked -- grep Cap /proc/1/status
```

### Task 3 — Stop token mounting

Pods of Deployment `batch` must not receive an API token.

Solution:

```bash
kubectl patch deployment batch -p '{"spec":{"template":{"spec":{"automountServiceAccountToken":false}}}}'
```

Verify:

```bash
kubectl exec deploy/batch -- ls /var/run/secrets/kubernetes.io/serviceaccount
```

The command should fail because the directory does not exist.

## 📖 Glossary

- **authentication** : Confirming who is making a request.
- **authorization** : Deciding whether that identity may perform the action.
- **admission controller** : Code that modifies or rejects objects before they are stored.
- **ServiceAccount** : A namespaced identity for processes running in Pods.
- **RoleBinding** : The object that grants a Role or ClusterRole to subjects in a namespace.
- **capability** : One slice of the root user's kernel privileges, granted or removed individually.
- **fsGroup** : A group ID applied to volume files and to the Pod's processes.
- **Pod Security Admission** : The built-in check that applies security profiles per namespace.

## 📝 Practice Questions

**Question 1.** A Pod calls the API and receives `403 Forbidden`. What does this tell you?

A) The token was missing, so the API server could not identify the Pod  
B) The API server is unreachable from the Pod network at the moment  
C) The token has expired and the kubelet has not rotated it yet  
D) The identity is known but has no permission for that action  

**Answer: D**  
Explanation: 403 comes from authorization, after authentication succeeded. Missing or expired credentials give 401, and a network problem returns no HTTP status at all.

---

**Question 2.** Which field can be set only at container level?

A) `runAsUser`  
B) `capabilities`  
C) `runAsNonRoot`  
D) `runAsGroup`  

**Answer: B**  
Explanation: Capabilities are defined per container. The other three may be set for the whole Pod and overridden per container.

---

**Question 3.** How do you check whether ServiceAccount `ci` in namespace `build` may create Deployments there?

A) `kubectl auth can-i create deployments --as=ci -n build`  
B) `kubectl get rolebinding ci -n build -o yaml --verb=create`  
C) `kubectl auth can-i create deployments -n build --as=system:serviceaccount:build:ci`  
D) `kubectl describe sa ci -n build --resource=deployments`  

**Answer: C**  
Explanation: A ServiceAccount's user name has the form `system:serviceaccount:namespace:name`. `--as=ci` impersonates a user literally called `ci`, and the other commands use flags that do not answer the question.

---

**Question 4.** In which order does the API server process a write request?

A) Authentication, authorization, mutating admission, validating admission  
B) Authorization, authentication, validating admission, mutating admission  
C) Authentication, mutating admission, authorization, validating admission  
D) Validating admission, authentication, authorization, mutating admission  

**Answer: A**  
Explanation: Identity is established first, then permission, then admission, where mutation precedes validation so that the final object is what gets validated.

---

**Question 5.** A container has `runAsNonRoot: true` and will not start; the image runs as root. Which change fixes it while keeping the rule?

A) Add the `NET_ADMIN` capability so the root user is treated as limited  
B) Set `readOnlyRootFilesystem: true` to remove root's write access  
C) Set `allowPrivilegeEscalation: true` so the process can switch users  
D) Set `runAsUser` to a non-zero UID that the application can use  

**Answer: D**  
Explanation: A non-zero `runAsUser` satisfies the check. The other settings leave the process running as UID 0, so the kubelet still refuses to start it.
