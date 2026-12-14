# Day 4 - Restricting API Server Access and Upgrading the Cluster

## 📌 Key Takeaways

- Every API request passes authentication, then authorization, then admission.
- Keep `--authorization-mode=Node,RBAC` and the `NodeRestriction` admission plugin, and limit anonymous requests.
- Restrict who can reach port 6443 with network controls in front of the API server, not only with RBAC.
- Upgrade one minor version at a time: kubeadm, control plane, then kubelet and kubectl, node by node with drain and uncordon.

## The Request Path

![API request path: authentication, authorization, admission, etcd](/diagrams/en/cks-w1-api-request-path.svg)

| Stage | Question it answers | Examples |
|---|---|---|
| Authentication | Who is this? | Client certificates, ServiceAccount tokens, OIDC |
| Authorization | Is this allowed? | Node, RBAC, Webhook |
| Admission | Should this object be accepted or changed? | NodeRestriction, PodSecurity, policies, webhooks |

A rejected request tells you the stage: `401 Unauthorized` is authentication, `403 Forbidden` is usually authorization or admission.

## Hardening Flags

The API server is a static Pod defined in `/etc/kubernetes/manifests/kube-apiserver.yaml`.

```yaml
spec:
  containers:
  - command:
    - kube-apiserver
    - --authorization-mode=Node,RBAC
    - --enable-admission-plugins=NodeRestriction
    - --profiling=false
```

- `Node` authorization limits each kubelet to objects tied to its own node.
- `NodeRestriction` stops a kubelet from editing other nodes and from setting labels in the `node-restriction.kubernetes.io/` namespace.
- `--authorization-mode=AlwaysAllow` must never appear.
- `--enable-admission-plugins` **adds** to the default set. `--disable-admission-plugins` removes.

## Anonymous Requests

Requests with no credentials are given the user `system:anonymous` and group `system:unauthenticated`.

- `--anonymous-auth=false` rejects them. On a kubeadm cluster this can break the API server's own health probes, which send no credentials, so the Pod may restart repeatedly.
- The finer option is an `AuthenticationConfiguration` file that keeps only health endpoints anonymous (stable since 1.34).

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: AuthenticationConfiguration
anonymous:
  enabled: true
  conditions:
  - path: /livez
  - path: /readyz
  - path: /healthz
```

- Pass it with `--authentication-config=/etc/kubernetes/auth/config.yaml` and mount the directory into the static Pod with a `hostPath` volume.
- If the file has an `anonymous` section, do not also set `--anonymous-auth`.
- Review bindings that grant anything to those anonymous identities.

```bash
kubectl get clusterrolebindings -o wide | grep -E 'anonymous|unauthenticated'
```

## Network and Credential Restriction

- Allow port 6443 only from node, operator, and automation networks using a host firewall or cloud security rules.
- Do not expose the API server to the public internet without a need.
- Protect `/etc/kubernetes/admin.conf` and `super-admin.conf`; do not hand them out. Issue per-user credentials with limited RBAC.
- Client certificates cannot be revoked individually in Kubernetes, so keep lifetimes short or use an external identity provider.

```bash
kubectl config view --minify
kubectl get csr
kubectl certificate deny suspicious-request
```

## Upgrading to Stay Patched

Security fixes arrive in patch releases for supported minor versions. Skipping minor versions is not supported, so 1.36 goes to 1.37.

Before starting, point the package repository at the new minor version (`pkgs.k8s.io/core:/stable:/v1.37/...`).

**First control plane node**

```bash
sudo apt-mark unhold kubeadm
sudo apt-get update && sudo apt-get install -y kubeadm='1.37.x-*'
sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x

kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl
sudo apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*'
sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload && sudo systemctl restart kubelet
kubectl uncordon cp1
```

**Other control plane nodes and workers**: upgrade kubeadm, run `sudo kubeadm upgrade node`, drain the node, upgrade kubelet and kubectl, restart kubelet, uncordon.

- Replace `x` with the real patch number from `apt-cache madison kubeadm`.
- A kubelet must not be newer than the API server.
- Add `--delete-emptydir-data` to `drain` only when you accept losing that scratch data.

## Before and After an Upgrade

| Check | Command |
|---|---|
| Current versions per node | `kubectl get nodes -o wide` |
| Component health | `kubectl get pods -n kube-system` |
| Upgrade path offered | `sudo kubeadm upgrade plan` |
| Available packages | `apt-cache madison kubeadm` |
| Kubelet after restart | `systemctl status kubelet` |

- Take an etcd snapshot before upgrading a control plane you care about.
- Workloads protected by a PodDisruptionBudget can make `drain` wait; read the message instead of forcing it.
- If a node stays `NotReady`, check the kubelet journal before touching anything else.
- Applications may use API versions removed in the new release, so check deprecation notices before upgrading.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, pages "Controlling Access to the Kubernetes API", "kube-apiserver", and "Upgrading kubeadm clusters".

### Task 1. Remove unauthenticated access

A ClusterRoleBinding `open-view` grants `view` to `system:unauthenticated`. Remove it and confirm authorization modes.

**Solution**

```bash
kubectl get clusterrolebinding open-view -o yaml
kubectl delete clusterrolebinding open-view
sudo grep -E 'authorization-mode|admission' /etc/kubernetes/manifests/kube-apiserver.yaml
```

**Verify**

```bash
kubectl auth can-i list pods -A --as=system:anonymous --as-group=system:unauthenticated
```

The answer should be `no`.

### Task 2. Enable NodeRestriction

**Solution**: back up the manifest to `/root`, set `--enable-admission-plugins=NodeRestriction` (keep any plugins already listed, comma separated), and save.

**Verify**

```bash
watch crictl ps
kubectl -n kube-system get pod -l component=kube-apiserver
```

### Task 3. Upgrade a worker node

Upgrade `node01` to the control plane's version.

**Solution**

```bash
kubectl drain node01 --ignore-daemonsets
ssh node01
# unhold, install kubeadm, then:
sudo kubeadm upgrade node
# install kubelet and kubectl, then:
sudo systemctl daemon-reload && sudo systemctl restart kubelet
exit
kubectl uncordon node01
```

**Verify**: `kubectl get nodes` shows `node01` as `Ready` with the new version.

### Task 4. Keep only health endpoints anonymous

**Solution**: save the `AuthenticationConfiguration` above as `/etc/kubernetes/auth/config.yaml`, back up the API server manifest, add `--authentication-config=/etc/kubernetes/auth/config.yaml` with a matching `volumes` and `volumeMounts` entry, and remove any `--anonymous-auth` flag.

**Verify**

```bash
curl -sk -o /dev/null -w '%{http_code}\n' https://localhost:6443/livez     # 200
curl -sk -o /dev/null -w '%{http_code}\n' https://localhost:6443/api/v1    # 401
```

Tomorrow reviews the whole first week.

## 📖 Glossary

- **Authentication** : Establishing the identity behind a request.
- **Authorization** : Deciding whether that identity may perform the action.
- **Admission controller** : A step that validates or mutates objects before they are stored.
- **NodeRestriction** : A plugin that limits what a kubelet can modify.
- **Anonymous request** : A request that carries no credentials.
- **Drain** : Evicting Pods from a node before maintenance.
- **Uncordon** : Allowing scheduling on a node again.
- **Version skew** : The permitted version difference between components.

## 📝 Practice Questions

**Question 1.** A request is rejected with `401 Unauthorized`. At which stage did it fail?

A) Admission  
B) Authorization  
C) Scheduling  
D) Authentication  

**Answer: D**  
Explanation: 401 means the identity could not be established. 403 indicates the identity is known but the action is refused.

---

**Question 2.** You want only the health endpoints to accept anonymous requests. What should you use?

A) `--anonymous-auth=false` together with a ClusterRole for `/livez`  
B) `AuthenticationConfiguration` with `anonymous.conditions` listing the paths  
C) A NetworkPolicy in `kube-system` selecting the API server Pod by label  
D) `--authorization-mode=AlwaysAllow` restricted to the health paths  

**Answer: B**  
Explanation: The configuration file can limit anonymous access to specific paths. The flag is all or nothing, and it cannot be combined with an `anonymous` section.

---

**Question 3.** What is the correct first step when upgrading the first control plane node with kubeadm?

A) Upgrade the kubeadm package to the target version  
B) Upgrade the kubelet package and restart the service  
C) Run `kubeadm upgrade node` on every worker node  
D) Drain all nodes so that no workload is running  

**Answer: A**  
Explanation: kubeadm drives the upgrade, so it is updated first, followed by `kubeadm upgrade plan` and `apply`. Kubelet comes later, one node at a time.

---

**Question 4.** What does the `NodeRestriction` admission plugin do?

A) Limits the number of Pods that can be scheduled on each node  
B) Blocks all traffic between nodes that is not allowed by a NetworkPolicy  
C) Restricts a kubelet to modifying its own Node and Pods bound to it  
D) Requires every node to run a seccomp profile for each workload  

**Answer: C**  
Explanation: It limits the objects a node identity can change, which contains the damage from a compromised kubelet.

---

**Question 5.** After adding `--anonymous-auth=false` on a kubeadm cluster, the API server keeps restarting. What is the likely cause?

A) The health probes send no credentials and now fail  
B) etcd refuses connections from an API server with that flag  
C) RBAC requires anonymous access for the scheduler  
D) The flag was removed from kube-apiserver in an earlier release  

**Answer: A**  
Explanation: The kubelet's probes against the health endpoints are anonymous. With anonymous access off they fail, and the kubelet restarts the container.
