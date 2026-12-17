# Day 4 - Highly Available Control Planes and RBAC

## 📌 Key Takeaways

- An HA control plane puts several API servers behind a **load balancer**; kubeadm calls its address the `controlPlaneEndpoint`.
- **Stacked etcd** needs fewer hosts (minimum 3 control plane nodes); **external etcd** isolates failures but needs 3 + 3 hosts.
- RBAC is **purely additive**: there are no deny rules.
- **Role/ClusterRole** say what can be done; **RoleBinding/ClusterRoleBinding** say who gets it and where.
- Check your work with `kubectl auth can-i ... --as=...`.

## Highly Available Control Planes

### Two topologies

| Topology | etcd runs | Minimum hosts | Trade-off |
|---|---|---|---|
| Stacked (kubeadm default) | On each control plane node | 3 | Simpler; losing a node loses an API server and an etcd member together |
| External | On separate hosts | 3 control plane + 3 etcd | Failures are decoupled; twice the hosts |

![Stacked etcd versus external etcd topologies with three control plane nodes behind a load balancer](/diagrams/en/cka-w1-ha-etcd-topologies.svg)

etcd needs a majority (quorum) to work, so use an odd number of members: 3 members tolerate 1 failure, 5 tolerate 2.

### Load balancer

- A TCP load balancer in front of all control plane nodes, health-checking port 6443.
- Its DNS name must match the `controlPlaneEndpoint`.
- Only one scheduler and one controller manager are active at a time (leader election); all API servers serve requests.

### Building it with kubeadm

```bash
# first control plane node
sudo kubeadm init --control-plane-endpoint "LB_DNS:6443" --upload-certs

# additional control plane nodes (values are printed by init)
sudo kubeadm join LB_DNS:6443 --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash> \
  --control-plane --certificate-key <key>
```

The uploaded certificates and their key expire after two hours. Create new ones with:

```bash
sudo kubeadm init phase upload-certs --upload-certs
```

## RBAC

### Four objects

| Object | Scope | Purpose |
|---|---|---|
| Role | Namespace | Permissions on namespaced resources |
| ClusterRole | Cluster | Cluster-scoped resources, non-resource URLs, or a reusable rule set |
| RoleBinding | Namespace | Grants a Role or ClusterRole inside one namespace |
| ClusterRoleBinding | Cluster | Grants a ClusterRole everywhere |

A RoleBinding that references a ClusterRole grants it **only in the binding's namespace**. The `roleRef` of a binding cannot be changed; delete and recreate the binding.

![Diagram of a binding connecting subjects to a Role to grant permissions](/diagrams/en/cka-w1-rbac-binding.svg)

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: dev
  name: pod-reader
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "watch", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: dev
  name: read-pods
subjects:
- kind: User
  name: jane
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

- The core API group is `""`; Deployments are in `apps`.
- `resourceNames` limits a rule to named objects; it cannot restrict top-level `create` or `deletecollection`.
- Default user-facing ClusterRoles: `cluster-admin`, `admin`, `edit`, `view`. `view` does not allow reading Secrets.
- An `aggregationRule` builds a ClusterRole from other ClusterRoles selected by label.

### Imperative commands

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding read-pods --role=pod-reader --user=jane
kubectl create clusterrole node-viewer --verb=get,list --resource=nodes
kubectl create clusterrolebinding node-viewers --clusterrole=node-viewer --group=ops

kubectl -n dev create serviceaccount ci
kubectl -n dev create rolebinding ci-edit --clusterrole=edit --serviceaccount=dev:ci

kubectl auth can-i list pods -n dev --as=jane
kubectl auth can-i create deployments -n dev --as=system:serviceaccount:dev:ci
kubectl auth can-i --list -n dev --as=jane
```

A ServiceAccount's username is `system:serviceaccount:<namespace>:<name>`.

### Users and certificates

Kubernetes has no User object. A client certificate's CN is the username and O values are groups. You can sign one with a CertificateSigningRequest:

```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  request: <base64 of the CSR PEM>
  signerName: kubernetes.io/kube-apiserver-client
  usages: ["client auth"]
```

```bash
kubectl certificate approve jane
kubectl get csr jane -o jsonpath='{.status.certificate}' | base64 -d > jane.crt
```

## Using and Debugging Credentials

### Add a user to a kubeconfig

```bash
openssl genrsa -out jane.key 2048
openssl req -new -key jane.key -out jane.csr -subj "/CN=jane/O=dev-team"
base64 -w 0 jane.csr            # goes into spec.request of the CSR object
# after approval and saving jane.crt
kubectl config set-credentials jane --client-certificate=jane.crt --client-key=jane.key --embed-certs=true
kubectl config set-context jane@cluster --cluster=kubernetes --user=jane --namespace=dev
kubectl config use-context jane@cluster
```

### ServiceAccounts in Pods

```yaml
spec:
  serviceAccountName: ci
  automountServiceAccountToken: false   # when the Pod does not call the API
```

```bash
kubectl -n dev create token ci          # short-lived token
```

### Reading a Forbidden message

A message such as `User "system:serviceaccount:dev:ci" cannot list resource "deployments" in API group "apps" in the namespace "dev"` gives you every part of the missing rule.

| Part of the message | Goes into |
|---|---|
| User name | binding `subjects` |
| Verb (`list`) | `verbs` |
| Resource (`deployments`) | `resources` |
| API group (`apps`) | `apiGroups` |
| Namespace (`dev`) | Role and RoleBinding namespace |

```bash
kubectl api-resources -o wide | grep deploy    # group and supported verbs
kubectl -n dev get rolebindings -o wide
kubectl -n dev describe role pod-reader
```

### Typical mistakes

- Using `apps` for Pods, or `""` for Deployments.
- Forgetting the namespace in `--serviceaccount=<namespace>:<name>`.
- Binding with a ClusterRoleBinding when the task asked for one namespace.

## Checking an HA Control Plane

```bash
kubectl get nodes -l node-role.kubernetes.io/control-plane
kubectl -n kube-system get pods -l component=kube-apiserver -o wide
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
```

The Lease objects show which instance currently holds leadership for the scheduler and the controller manager.

## Hands-on Tasks

Docs to open: "Using RBAC Authorization" and "Creating Highly Available Clusters with kubeadm".

### Task 1: Give a ServiceAccount read access in one namespace

ServiceAccount `monitor` in `dev` may get and list Deployments in `dev` only.

```bash
kubectl -n dev create serviceaccount monitor
kubectl -n dev create role deploy-reader --verb=get,list --resource=deployments.apps
kubectl -n dev create rolebinding monitor-reads --role=deploy-reader --serviceaccount=dev:monitor
```

Verify (expect `yes`, then `no`):

```bash
kubectl auth can-i list deployments -n dev --as=system:serviceaccount:dev:monitor
kubectl auth can-i list deployments -n default --as=system:serviceaccount:dev:monitor
```

### Task 2: Grant cluster-wide node access

User `maria` may list nodes.

```bash
kubectl create clusterrole node-lister --verb=get,list --resource=nodes
kubectl create clusterrolebinding maria-nodes --clusterrole=node-lister --user=maria
```

Verify:

```bash
kubectl auth can-i list nodes --as=maria
```

### Task 3: Renew control plane join material

```bash
sudo kubeadm init phase upload-certs --upload-certs
kubeadm token create --print-join-command
```

Add `--control-plane --certificate-key <key>` to the printed command.

Verify on the cluster:

```bash
kubectl get nodes
```

## 📖 Glossary

- **controlPlaneEndpoint** : The stable address clients use to reach the API servers.
- **Quorum** : The majority of etcd members needed to accept writes.
- **Leader election** : Choosing one active instance of a component among several.
- **Subject** : A user, group or ServiceAccount named in a binding.
- **Subresource** : A part of a resource with its own permission, such as `pods/log`.
- **CSR** : A request asking the cluster to sign a certificate.

## 📝 Practice Questions

**Question 1.** What is the minimum number of hosts for an HA cluster with external etcd using kubeadm guidance?

A) 3 hosts in total  
B) 4 hosts in total  
C) 5 hosts in total  
D) 6 hosts in total  

**Answer: D**  
Explanation: External etcd needs at least three control plane hosts and three etcd hosts. Three hosts in total is the minimum for the stacked topology.

---

**Question 2.** A RoleBinding in `team-a` references the ClusterRole `edit` for user `lee`. What can `lee` do?

A) Edit most objects in `team-a` only  
B) Edit most objects in every namespace  
C) Edit cluster-scoped objects only  
D) Nothing, because a RoleBinding cannot use a ClusterRole  

**Answer: A**  
Explanation: A RoleBinding limits the permissions to its own namespace even when the role is a ClusterRole. Cluster-wide access would need a ClusterRoleBinding.

---

**Question 3.** A binding points to the wrong Role. How do you fix it?

A) `kubectl edit` the `roleRef` field in place  
B) Add a deny rule for the old Role  
C) Delete the binding and create it again with the right Role  
D) Restart the API server after editing the binding  

**Answer: C**  
Explanation: `roleRef` is immutable, so the binding must be replaced. RBAC has no deny rules.

---

**Question 4.** Which command checks whether ServiceAccount `ci` in `dev` can delete Pods there?

A) `kubectl auth can-i delete pods --as=ci -n dev`  
B) `kubectl auth can-i delete pods -n dev --as=system:serviceaccount:dev:ci`  
C) `kubectl describe serviceaccount ci -n dev --verbs=delete`  
D) `kubectl get rolebinding ci -n dev --can=delete`  

**Answer: B**  
Explanation: Impersonating a ServiceAccount requires its full username `system:serviceaccount:<namespace>:<name>`. Plain `ci` would be treated as a user of that name.

---

**Question 5.** A control plane node must be added a day after `kubeadm init --upload-certs`. What is required first?

A) Nothing, the original certificate key still works  
B) Running `kubeadm upgrade apply`  
C) Uploading the certificates again to get a new key  
D) Changing the load balancer DNS name  

**Answer: C**  
Explanation: The uploaded certificates are deleted and the key expires after two hours, so you re-run the upload-certs phase and use the new key together with a valid token.
