# Day 3 - NetworkPolicy

## 📌 Key Takeaways

- Without any policy, all Pods may talk to each other.
- Selecting a Pod with a policy isolates it for the directions listed in `policyTypes`.
- Policies only allow. Several policies add up, and there is no deny rule.
- A connection needs the sender's egress and the receiver's ingress to permit it.
- Enforcement needs a network plugin that supports NetworkPolicy.

## Structure

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow
  namespace: shop
spec:
  podSelector:             # the Pods being protected
    matchLabels:
      app: api
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
```

- There is no `kubectl create networkpolicy`. Copy an example from the documentation.
- `podSelector: {}` selects every Pod in the namespace.
- `port` refers to the destination Pod's port, not the Service port.
- A rule with `ports` and no `from` allows that port from everywhere.

## AND versus OR

![OR and AND in a NetworkPolicy from list](/diagrams/en/ckad-w4-netpol-and-or.svg)

```yaml
# OR: two list items
- from:
  - namespaceSelector: {matchLabels: {env: prod}}
  - podSelector: {matchLabels: {app: web}}

# AND: one list item with two selectors
- from:
  - namespaceSelector: {matchLabels: {env: prod}}
    podSelector: {matchLabels: {app: web}}
```

| Peer | Matches |
|---|---|
| `podSelector` alone | Pods in the policy's own namespace |
| `namespaceSelector` alone | all Pods in matching namespaces |
| both in one item | matching Pods in matching namespaces |
| `ipBlock` with `except` | address ranges, mostly external |

- Every namespace carries the label `kubernetes.io/metadata.name`.

## Default deny

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

| Written | Meaning |
|---|---|
| `policyTypes: [Ingress]` with no `ingress` | deny all inbound |
| `ingress: [{}]` | allow all inbound |
| `ingress: []` | allow nothing inbound |

## Egress and DNS

Denying egress also blocks name lookups. Allow DNS explicitly:

```yaml
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
      podSelector:
        matchLabels:
          k8s-app: kube-dns
    ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

## Testing and troubleshooting

```bash
kubectl get networkpolicy -n shop
kubectl describe networkpolicy api-allow -n shop
kubectl get pods -n shop --show-labels
kubectl -n shop run t --rm -it --restart=Never --image=busybox:1.36 --labels=app=web -- wget -qO- -T 2 http://api:8080
```

- Test once with the allowed labels and once without them.
- A blocked connection usually times out rather than being refused.
- If the task provides ready-made policies, the fix is often to label the Pod so a policy selects it. Read the policies before writing new ones.

## Address ranges and port ranges

```yaml
  egress:
  - to:
    - ipBlock:
        cidr: 10.0.0.0/16
        except: ["10.0.5.0/24"]
    ports:
    - {protocol: TCP, port: 32000, endPort: 32100}
```

- `endPort` covers `port` through `endPort`. It requires a numeric `port` and support from the plugin.
- `ipBlock` cannot be combined with a selector in the same item.

## Reading a given policy

| Question | Where to look |
|---|---|
| Which Pods are protected? | `spec.podSelector` and the namespace |
| Which direction? | `policyTypes` |
| Who is allowed? | `from` or `to`, one list item at a time |
| On which ports? | `ports` inside the same rule |

- Two rules in the `ingress` list are independent: each pairs its own sources with its own ports.
- A new `-` in front of `ports` creates a separate rule, which opens those ports to everyone. It is the most damaging indentation slip.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/concepts/services-networking/network-policies/

### Task 1 — Default deny, then allow one client

In namespace `shop`, block all ingress and allow only Pods labelled `app=web` to reach `app=api` on TCP 8080.

Solution: apply the `api-allow` policy above together with:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-ingress
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
```

Verify:

```bash
kubectl -n shop run ok --rm -it --restart=Never --image=busybox:1.36 --labels=app=web -- wget -qO- -T 2 http://api:8080
kubectl -n shop run no --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 2 http://api:8080
```

### Task 2 — Allow a monitoring namespace

Also allow all Pods of namespace `monitoring` to reach `app=api`.

Solution:

```yaml
  ingress:
  - from:
    - podSelector: {matchLabels: {app: web}}
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: monitoring
    ports:
    - {protocol: TCP, port: 8080}
```

Verify:

```bash
kubectl -n monitoring run m --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 2 http://api.shop:8080
```

### Task 3 — Fix by labelling

Pod `worker` cannot reach `api`, although policies exist that allow Pods with a certain label.

Solution:

```bash
kubectl -n shop describe netpol
kubectl -n shop label pod worker app=web
```

Verify:

```bash
kubectl -n shop get pod worker --show-labels
```

### Task 4 — Restrict egress to one database

Pods labelled `app=api` in `shop` may reach only `app=db` on TCP 5432, plus DNS.

Solution:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress
  namespace: shop
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: ["Egress"]
  egress:
  - to:
    - podSelector:
        matchLabels: {app: db}
    ports:
    - {protocol: TCP, port: 5432}
  - ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

Verify:

```bash
kubectl -n shop describe netpol api-egress
kubectl -n shop exec deploy/api -- nc -z -w 2 db 5432
```

The second rule has no `to`, so port 53 is open to any destination. Narrow it with the DNS selector shown earlier when the task asks for it. The `nc` check needs an image that contains it.

## 📖 Glossary

- **NetworkPolicy** : A namespaced allow-list for Pod traffic at IP and port level.
- **isolation** : The state where only explicitly allowed traffic passes.
- **ingress rule** : An allowance for incoming connections.
- **egress rule** : An allowance for outgoing connections.
- **CNI plugin** : The component providing Pod networking and possibly policy enforcement.
- **ipBlock** : A CIDR range used as a peer.
- **default deny** : A policy that selects all Pods and allows nothing.
- **peer** : The other end of a connection described in a rule.

## 📝 Practice Questions

**Question 1.** Two policies select the same Pod: one allows ingress from `app=a`, the other from `app=b`. What is allowed?

A) Only Pods carrying both labels at once  
B) Pods with either label  
C) Nothing, because the policies conflict  
D) Only the source in the newer policy  

**Answer: B**  
Explanation: Policies are additive, so the allowed traffic is the union. There is no conflict resolution or ordering.

---

**Question 2.** In one `from` item you put both `namespaceSelector` and `podSelector`. What does it match?

A) All Pods of the namespaces plus matching Pods of the local namespace  
B) Whichever of the two selectors matches more Pods  
C) Matching Pods within matching namespaces  
D) Matching Pods in the policy's own namespace only  

**Answer: C**  
Explanation: Selectors within the same list item are combined with AND. Two separate items would give the OR behaviour of the first option.

---

**Question 3.** After applying a default-deny egress policy, applications cannot resolve Service names. What is the fix?

A) Add an egress rule allowing UDP and TCP port 53 to the DNS Pods  
B) Add an ingress rule on the DNS Pods for every application namespace  
C) Change the application Services to the NodePort type  
D) Add the `Ingress` value to the policy's `policyTypes`  

**Answer: A**  
Explanation: The queries are blocked on the way out of the application Pods. Changing Service types does not help, and adding `Ingress` would only restrict more.

---

**Question 4.** A policy is correct but all traffic still passes. What is the most likely explanation?

A) The policy was created before the Pods it selects  
B) The `ports` list uses numbers instead of names  
C) The policy has no `egress` section defined  
D) The network plugin does not enforce NetworkPolicy  

**Answer: D**  
Explanation: The API stores the object even when nothing enforces it. Creation order and numeric ports are fine, and an ingress-only policy still works.

---

**Question 5.** Which `spec` denies all inbound traffic to every Pod in a namespace?

A) `podSelector: {}` with `policyTypes: [Ingress]` and no rules  
B) `podSelector: {}` with `ingress: [{}]` and `policyTypes: [Ingress]`  
C) `podSelector: {matchLabels: {}}` with `policyTypes: [Egress]` and no rules  
D) `namespaceSelector: {}` with `policyTypes: [Ingress]` and no rules  

**Answer: A**  
Explanation: Selecting all Pods for ingress with no rules allows nothing in. `[{}]` allows everything, `Egress` restricts outbound, and `namespaceSelector` is not a top-level field.
