# Day 1 - NetworkPolicy for Cluster Restriction and Node Metadata Protection

## 📌 Key Takeaways

- By default every Pod can talk to every other Pod; a NetworkPolicy isolates only the Pods it selects, and only in the directions listed in `policyTypes`.
- Policies are allow-lists and additive. There is no deny rule, so you start with default deny and add exceptions.
- Items in the same `from`/`to` entry are ANDed; separate entries (separate dashes) are ORed.
- Block the cloud metadata address `169.254.169.254` with an egress `ipBlock` plus `except`.
- A NetworkPolicy does nothing unless the CNI plugin enforces it, so always test with a real connection.

## Where CKS Starts

CKS is a two-hour performance-based exam with 15 to 20 tasks on live clusters (Kubernetes v1.37). The pass mark is 67%, and you must have passed CKA first. This first domain, Cluster Setup (15%), covers restricting network access, benchmarking configuration, TLS on Ingress, protecting node metadata, and verifying binaries.

| Domain | Weight |
|---|---|
| Minimize Microservice Vulnerabilities | 20% |
| Supply Chain Security | 20% |
| Monitoring, Logging and Runtime Security | 20% |
| Cluster Setup | 15% |
| Cluster Hardening | 15% |
| System Hardening | 10% |

## How NetworkPolicy Isolation Works

- A Pod is **non-isolated** until some policy selects it for a direction.
- `Ingress` isolation and `Egress` isolation are separate. Selecting a Pod for ingress leaves its outbound traffic open.
- A connection succeeds only if the source allows it outbound **and** the destination allows it inbound.
- An empty `podSelector: {}` selects every Pod in the policy's namespace.
- NetworkPolicy is namespaced. There is no built-in cluster-wide NetworkPolicy, so "cluster-level restriction" means applying a baseline to each namespace.
- Traffic between a Pod and the node it runs on is always allowed.

![A connection succeeds only when both source egress and destination ingress allow it](/diagrams/en/cks-w1-netpol-both-ends.svg)

| Field | Role |
|---|---|
| `spec.podSelector` | Which Pods the policy protects |
| `spec.policyTypes` | `Ingress`, `Egress`, or both |
| `ingress[].from` / `egress[].to` | Peers: `podSelector`, `namespaceSelector`, `ipBlock` |
| `ports[]` | `protocol`, `port`, optional `endPort` |

## Default Deny First

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
```

- With both types listed and no rules, the namespace is closed in both directions.
- Egress deny also blocks DNS. Add an allow rule for port 53 over **both UDP and TCP**.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Egress
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
    ports:
    - protocol: UDP
      port: 53
    - protocol: TCP
      port: 53
```

The label `kubernetes.io/metadata.name` is set automatically on every namespace, so you can select a namespace by name without labelling it yourself.

## AND versus OR

```yaml
# AND: Pods labelled role=client that are inside namespaces labelled team=a
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
    podSelector:
      matchLabels:
        role: client
```

```yaml
# OR: every Pod in team=a namespaces, or role=client Pods in this namespace
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
  - podSelector:
      matchLabels:
        role: client
```

> ⚠️ **Trap**: One extra dash turns a narrow rule into a wide one. Read the result with `kubectl describe netpol`, which spells out the peers.

## Protecting Node Metadata

- Cloud instances expose a metadata service, commonly at `169.254.169.254`. It can return node credentials, so a compromised Pod could use them to reach cloud APIs.
- Kubernetes does not block it by default.
- Because policies only allow, you express "everything except metadata" with `ipBlock.except`.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-metadata
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Egress
  egress:
  - to:
    - ipBlock:
        cidr: 0.0.0.0/0
        except:
        - 169.254.169.254/32
```

- Additive behaviour matters: if another egress policy allows the metadata address for the same Pod, the address is reachable.
- This rule opens all other egress, so do not add it to a namespace that needs tight egress; there, simply avoid allowing the address.
- Some Pods legitimately need metadata. Give them a label and a separate narrow allow policy, and exclude them from the broad one.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, page "Network Policies" (Concepts, Services, Load Balancing, and Networking).

### Task 1. Close a namespace and keep DNS working

In namespace `payments`, deny all ingress and egress, then allow DNS lookups.

**Solution**

```bash
kubectl create ns payments
# write default-deny-all and allow-dns (above) with namespace: payments
kubectl apply -f deny.yaml -f dns.yaml
```

**Verify**

```bash
kubectl -n payments get netpol
kubectl -n payments run t --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default
kubectl -n payments run t2 --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://example.com
```

The lookup succeeds and the HTTP request times out.

### Task 2. Allow only the frontend to reach the API

In namespace `shop`, Pods `app=api` accept TCP 8080 only from Pods `app=web`.

**Solution**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-web
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
```

**Verify**

```bash
kubectl -n shop describe netpol api-from-web
kubectl -n shop exec deploy/web -- wget -T 3 -qO- http://api:8080
kubectl -n shop run x --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://api:8080
```

### Task 3. Block the metadata service

Apply `deny-metadata` to namespace `prod` and confirm it.

**Solution**: save the manifest above as `meta.yaml`, then `kubectl apply -f meta.yaml`.

**Verify**

```bash
kubectl -n prod run m --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://169.254.169.254/
```

A timeout is expected. On a cluster with no cloud metadata service the address also fails without a policy, so confirm with `kubectl -n prod describe netpol deny-metadata`.

Tomorrow covers the CIS benchmark, Ingress TLS, and binary verification.

## 📖 Glossary

- **NetworkPolicy** : A namespaced object that allows specific traffic to or from selected Pods.
- **Isolation** : The state where a Pod accepts only traffic that some policy allows.
- **Default deny** : A policy that selects all Pods and lists no rules.
- **ipBlock** : A peer defined by a CIDR range, with optional `except` sub-ranges.
- **namespaceSelector** : A selector that picks peers by namespace labels.
- **Metadata service** : A node-local cloud endpoint that serves instance data and credentials.
- **CNI plugin** : The network component that actually enforces policies.
- **Egress** : Traffic leaving a Pod.

## 📝 Practice Questions

**Question 1.** A namespace has no NetworkPolicy. You add one with `podSelector: {}` and `policyTypes: [Ingress]` and no rules. What is the effect?

A) All ingress and egress traffic for the Pods in the namespace is blocked  
B) Incoming traffic to every Pod in the namespace is blocked, outbound stays open  
C) Nothing changes for any Pod until at least one ingress rule is written into it  
D) Incoming traffic is blocked for every Pod in the whole cluster  

**Answer: B**  
Explanation: Only the listed direction is isolated, and only for Pods in the policy's namespace. An empty selector with no rules allows no ingress.

---

**Question 2.** After applying default-deny egress, applications report name resolution failures. What is the correct fix?

A) Add an ingress rule on the kube-system namespace for TCP 443  
B) Remove `Egress` from `policyTypes` on every policy in the cluster  
C) Set `dnsPolicy: None` on each affected Pod specification  
D) Add an egress rule to kube-system for port 53 over UDP and TCP  

**Answer: D**  
Explanation: Egress isolation blocks DNS queries. Allowing port 53 to the DNS Pods restores resolution while the rest stays closed.

---

**Question 3.** In one `from` entry you write `namespaceSelector` and `podSelector` together, without a second dash. Which peers are allowed?

A) Only Pods matching the pod selector inside namespaces matching the namespace selector  
B) Any Pod in matching namespaces, plus matching Pods in the policy's namespace  
C) Matching Pods in every namespace of the cluster, regardless of which labels each namespace has  
D) Nothing, because the two selectors cannot appear in the same entry  

**Answer: A**  
Explanation: Fields inside a single entry are ANDed. Two separate entries would be ORed.

---

**Question 4.** Which approach blocks the cloud metadata address while keeping other outbound traffic open?

A) A policy with an egress rule of type `Deny` for `169.254.169.254/32`  
B) A policy with `policyTypes: [Ingress]` and an `ipBlock` of the metadata address  
C) An egress `ipBlock` of `0.0.0.0/0` with `except` for `169.254.169.254/32`  
D) A Service without selectors that points at the metadata address  

**Answer: C**  
Explanation: NetworkPolicy has no deny rule, so the address is carved out of an allow range with `except`. The restriction is on outbound traffic.

---

**Question 5.** A correct-looking policy has no effect on traffic. What should you check first?

A) Whether the Pods were restarted after the policy was created  
B) Whether the CNI plugin in use supports enforcing NetworkPolicy  
C) Whether the policy was also copied into the kube-system namespace  
D) Whether the API server has the `NetworkPolicy` kind in an alpha group  

**Answer: B**  
Explanation: The API accepts policies even if nothing enforces them. Enforcement is the job of the CNI plugin, and no Pod restart is needed.
