# Day 3 - RBAC Least Privilege and ServiceAccounts

## 📌 Key Takeaways

- RBAC only grants; it has no deny rules, so removing access means removing or narrowing bindings.
- Prefer a namespaced Role and RoleBinding, name exact verbs and resources, and avoid `*`.
- `escalate`, `bind`, `impersonate`, `secrets` access, `pods/exec`, and Pod creation are high-risk permissions.
- Give each workload its own ServiceAccount and set `automountServiceAccountToken: false` when it never calls the API.
- Check the result with `kubectl auth can-i ... --as=system:serviceaccount:NAMESPACE:NAME`.

## The Four RBAC Objects

| Object | Scope | Purpose |
|---|---|---|
| Role | Namespace | Permissions inside one namespace |
| ClusterRole | Cluster | Cluster-wide, non-namespaced resources, or a reusable template |
| RoleBinding | Namespace | Grants a Role or ClusterRole inside its namespace |
| ClusterRoleBinding | Cluster | Grants a ClusterRole everywhere |

- A RoleBinding that references a ClusterRole limits it to that namespace. This is the usual way to reuse `view` or `edit`.
- `roleRef` cannot be changed. Delete the binding and create it again.

![Comparison of ClusterRole scope through a RoleBinding and a ClusterRoleBinding](/diagrams/en/cks-w1-rbac-binding-scope.svg)

## Imperative Creation

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding pod-reader --role=pod-reader --serviceaccount=dev:reader
kubectl create clusterrole node-viewer --verb=get,list --resource=nodes
kubectl create clusterrolebinding node-viewer --clusterrole=node-viewer --user=jane
kubectl -n dev create role cm-one --verb=get --resource=configmaps --resource-name=app-config
```

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-logs
  namespace: dev
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list"]
```

Subresources such as `pods/log`, `pods/exec`, and `deployments/scale` are granted separately from their parent.

## Permissions That Deserve Suspicion

| Permission | Why it matters |
|---|---|
| `get`, `list`, `watch` on `secrets` | `list` and `watch` return Secret contents too |
| `create` on `pods` | A new Pod can mount Secrets and use any ServiceAccount in the namespace |
| `create` on `pods/exec` | Runs commands inside existing containers |
| `bind`, `escalate` on roles | Lets a subject grant more than it has |
| `impersonate` on users, groups, serviceaccounts | Acts as another identity |
| `*` verbs or resources | Includes resources added in the future |
| Binding to `system:masters` | A group that bypasses RBAC checks |

## Auditing What Exists

```bash
kubectl auth whoami
kubectl -n dev auth can-i --list --as=system:serviceaccount:dev:reader
kubectl auth can-i create pods -n dev --as=jane
kubectl get rolebindings,clusterrolebindings -A -o wide | grep reader
kubectl describe clusterrole cluster-admin
```

To tighten an account: find every binding that names it, check which rules each role carries, then edit the role or delete the extra binding. Because permissions are additive, one forgotten binding keeps the access.

## ServiceAccounts and Tokens

- Each namespace has a `default` ServiceAccount; Pods use it when none is set.
- Since Kubernetes 1.24, creating a ServiceAccount no longer creates a long-lived token Secret.
- Pods receive short-lived, automatically rotated tokens through a projected volume.
- `kubectl -n dev create token reader --duration=10m` issues a short-lived token by hand.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: web
  namespace: dev
automountServiceAccountToken: false
---
apiVersion: v1
kind: Pod
metadata:
  name: web
  namespace: dev
spec:
  serviceAccountName: web
  automountServiceAccountToken: false
  containers:
  - name: web
    image: nginx:1.27
```

- The Pod field takes precedence over the ServiceAccount field.
- `serviceAccountName` on a running Pod cannot be edited; recreate the Pod or update the Deployment template.

```bash
kubectl -n dev set serviceaccount deployment/web web
```

## Certificate Users

People are not API objects in Kubernetes. A certificate's common name is the user name and its organisation entries are groups. To onboard a user:

1. Create a key and a certificate signing request with `openssl`.
2. Submit a `CertificateSigningRequest` with `signerName: kubernetes.io/kube-apiserver-client` and usage `client auth`.
3. An administrator runs `kubectl certificate approve NAME`.
4. Bind a Role to the user name.

- Permission to approve CSRs can create new identities, so treat it as highly privileged.
- Never put a user in the `system:masters` group.
- Set `expirationSeconds` on the request to keep the certificate short-lived.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, pages "Using RBAC Authorization" and "Configure Service Accounts for Pods".

### Task 1. Replace an over-broad grant

ServiceAccount `ci:deployer` is bound to `cluster-admin`. It only needs to get, list, and patch Deployments in `ci`.

**Solution**

```bash
kubectl get clusterrolebindings -o wide | grep deployer
kubectl delete clusterrolebinding deployer-admin
kubectl -n ci create role deploy-patcher --verb=get,list,patch --resource=deployments.apps
kubectl -n ci create rolebinding deploy-patcher --role=deploy-patcher --serviceaccount=ci:deployer
```

Use the binding name the search actually returns.

**Verify**

```bash
kubectl -n ci auth can-i patch deployments --as=system:serviceaccount:ci:deployer   # yes
kubectl auth can-i get secrets -A --as=system:serviceaccount:ci:deployer            # no
```

### Task 2. Stop mounting a token

The Deployment `frontend` in `web` never calls the API. Run it with its own ServiceAccount and no token.

**Solution**

```bash
kubectl -n web create sa frontend
kubectl -n web patch sa frontend -p '{"automountServiceAccountToken": false}'
kubectl -n web set serviceaccount deployment/frontend frontend
```

**Verify**

```bash
kubectl -n web rollout status deployment/frontend
kubectl -n web exec deploy/frontend -- ls /var/run/secrets/kubernetes.io/serviceaccount
```

The listing should fail because the directory is absent.

### Task 3. Read one Secret only

Allow `dev:reader` to get the Secret `db-pass` and nothing else.

**Solution**

```bash
kubectl -n dev create role db-pass-get --verb=get --resource=secrets --resource-name=db-pass
kubectl -n dev create rolebinding db-pass-get --role=db-pass-get --serviceaccount=dev:reader
```

**Verify**

```bash
kubectl -n dev auth can-i get secret/db-pass --as=system:serviceaccount:dev:reader
kubectl -n dev auth can-i list secrets --as=system:serviceaccount:dev:reader
```

The first answers yes and the second no.

### Task 4. Add a certificate user

Create user `jane` who may list Pods in `dev`. A CSR file `jane.csr` already exists.

**Solution**

```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  request: BASE64_OF_jane.csr
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages:
  - client auth
```

Fill `request` with `base64 -w0 jane.csr`, then run `kubectl apply -f csr.yaml`, `kubectl certificate approve jane`, and create the Role and RoleBinding with `--user=jane`.

**Verify**: `kubectl -n dev auth can-i list pods --as=jane` answers `yes`, and `kubectl get csr jane` shows `Approved,Issued`.

Tomorrow covers restricting API server access and upgrading the cluster.

## 📖 Glossary

- **RBAC** : Authorization that grants permissions through roles bound to subjects.
- **Subject** : A user, group, or ServiceAccount named in a binding.
- **Subresource** : A sub-path of a resource, such as `pods/log`, authorized on its own.
- **resourceNames** : A rule field that limits access to named objects.
- **Impersonation** : Sending a request as another identity.
- **ServiceAccount** : The identity a Pod uses to call the API.
- **Projected token** : A short-lived token mounted into a Pod and rotated automatically.
- **Least privilege** : Granting only what a task needs.

## 📝 Practice Questions

**Question 1.** A ServiceAccount must read Pods only in namespace `dev`, using the built-in `view` ClusterRole. What should you create?

A) A ClusterRoleBinding in `dev` that references the `view` ClusterRole  
B) A new ClusterRole named `view` with a namespace field set to `dev`  
C) A RoleBinding in `dev` that references the `view` ClusterRole  
D) A RoleBinding in `kube-system` with a subject located in `dev`  

**Answer: C**  
Explanation: A RoleBinding limits a ClusterRole to its own namespace. A ClusterRoleBinding would grant it everywhere.

---

**Question 2.** Which grant lets a user obtain the data of every Secret in a namespace?

A) `list` on `secrets`  
B) `create` on `secrets`  
C) `delete` on `secrets`  
D) `patch` on `configmaps`  

**Answer: A**  
Explanation: A list response contains full objects, including data. `list` and `watch` are as sensitive as `get`.

---

**Question 3.** A subject still has a permission after you edited its Role to remove it. What is the most likely reason?

A) RBAC caches rules until the API server is restarted  
B) A deny rule in another Role is overriding your change  
C) The subject must log in again for Role changes to apply  
D) Another binding still grants the same permission  

**Answer: D**  
Explanation: Permissions are the union of all bindings. There are no deny rules, so check every binding that names the subject.

---

**Question 4.** Which command checks what a ServiceAccount `app` in `prod` may do?

A) `kubectl auth can-i --list --as=app -n prod`  
B) `kubectl auth can-i --list --as=system:serviceaccount:prod:app -n prod`  
C) `kubectl get serviceaccount app -n prod -o jsonpath='{.metadata.permissions}'`  
D) `kubectl auth whoami --as=system:serviceaccount:app:prod`  

**Answer: B**  
Explanation: A ServiceAccount's user name is `system:serviceaccount:NAMESPACE:NAME`. The object's YAML does not list permissions.

---

**Question 5.** A workload never calls the Kubernetes API. Which setting best reduces the risk if a container is compromised?

A) Set `automountServiceAccountToken: false` on the Pod  
B) Delete the `default` ServiceAccount from the namespace  
C) Bind the `default` ServiceAccount to a Role with no rules  
D) Set `serviceAccountName: ""` in the running Pod with `kubectl edit`  

**Answer: A**  
Explanation: Without a mounted token there is no credential to steal from the file system. The running Pod's ServiceAccount cannot be edited, and the default account is recreated if deleted.
