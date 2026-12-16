# Day 3 - NetworkPolicy

## 📌 Key Takeaways

- By default every Pod accepts and sends any traffic. A **NetworkPolicy** selects Pods and, for the directions it lists, allows **only** what its rules describe.
- Policies are **additive**: the allowed traffic is the union of all matching policies. There is no deny rule and no ordering.
- A connection needs the **source's egress** and the **destination's ingress** to both allow it.
- Enforcement is done by the **CNI plugin**. If it does not support NetworkPolicy, the objects are accepted and have no effect.

## The Shape of a Policy

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: ["Ingress", "Egress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: db
    ports:
    - protocol: TCP
      port: 5432
```

| Field | Meaning |
|---|---|
| `podSelector` | Pods this policy applies to, in its own namespace; `{}` means all |
| `policyTypes` | Directions that become isolated |
| `ingress.from` | Allowed sources |
| `egress.to` | Allowed destinations |
| `ports` | Allowed ports; omitted means all ports |

There is no imperative `kubectl create networkpolicy`. Copy an example from the docs page and edit it.

## Isolation

- A Pod is **non-isolated** in a direction until some policy selects it and lists that direction.
- Once isolated, only the listed rules are allowed. Replies to an allowed connection are allowed automatically.
- Traffic from the Pod's own node is still accepted.

![Both the source egress and the destination ingress must allow the connection.](/diagrams/en/cka-w4-netpol-both-sides.svg)

## AND Versus OR

This is where most mistakes happen. Look at the dashes.

```yaml
# OR: any Pod in a team=a namespace, or role=client Pods in this namespace
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
  - podSelector:
      matchLabels:
        role: client
```

```yaml
# AND: role=client Pods that are in a team=a namespace
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
    podSelector:
      matchLabels:
        role: client
```

- Separate list items are **ORed**. Selectors in one item are **ANDed**.
- A `podSelector` alone in `from` matches Pods in the **policy's namespace** only.
- Every namespace carries the label `kubernetes.io/metadata.name`, so you can select a namespace by name.
- `ipBlock` with `cidr` and `except` matches addresses, typically outside the cluster.
- `endPort` together with a numeric `port` allows a range.

## Default Policies

```yaml
# deny all ingress
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
```

```yaml
# allow all ingress
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
  ingress:
  - {}
```

```yaml
# deny all ingress and egress
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

The difference between `ingress: []` (nothing allowed) and `ingress: [{}]` (everything allowed) is worth memorizing.

## Do Not Forget DNS

After restricting egress, allow DNS or name resolution stops:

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
  - protocol: UDP
    port: 53
  - protocol: TCP
    port: 53
```

## Limits of NetworkPolicy

- It works at IP and port level, not on HTTP paths or host names.
- It cannot express an explicit deny that overrides an allow.
- Behavior for `hostNetwork` Pods depends on the plugin; do not rely on it.

## Verifying

```bash
kubectl get networkpolicy -n prod
kubectl describe netpol api-allow -n prod
kubectl get ns --show-labels
kubectl run probe -n prod --labels=app=web --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 api 8080
```

Test one source that should succeed **and** one that should fail. A policy that blocks nothing also passes the success test.

## Reading an Existing Policy Set

Exam tasks often give you a namespace that already has policies and ask you to open one more path, without editing the existing ones.

1. List the policies and note which Pods each one selects.
2. For the destination Pod, collect every ingress rule that applies; their union is what is allowed now.
3. For the source Pod, check whether any policy isolates its egress.
4. Add a new, narrow policy rather than widening a default deny.

```bash
kubectl get netpol -n shop -o wide
kubectl describe netpol -n shop
kubectl get pods -n shop --show-labels
kubectl get ns shop monitoring --show-labels
```

```yaml
# allow a port range from one address block, excluding a subnet
ingress:
- from:
  - ipBlock:
      cidr: 172.17.0.0/16
      except: ["172.17.1.0/24"]
  ports:
  - protocol: TCP
    port: 32000
    endPort: 32100
```

## Hands-on Tasks

Exam docs to search: "Network Policies" and "Declare Network Policy" on kubernetes.io/docs.

### Task 1: Default deny, then open one path

In namespace `shop`, block all ingress, then allow Pods labeled `app=web` to reach `app=api` on TCP 80.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-ingress
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: shop
spec:
  podSelector:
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
      port: 80
```

```bash
kubectl apply -f np.yaml
kubectl describe netpol web-to-api -n shop
```

### Task 2: Allow from another namespace

Allow only namespace `monitoring` to scrape Pods labeled `app=api` on port 9090.

```yaml
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: monitoring
  ports:
  - protocol: TCP
    port: 9090
```

Verify from a Pod in `monitoring` (succeeds) and from one in `default` (times out).

### Task 3: Restrict egress

Pods labeled `app=batch` may talk only to DNS and to `10.20.0.0/16` on port 443.

```yaml
spec:
  podSelector:
    matchLabels:
      app: batch
  policyTypes: ["Egress"]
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
  - to:
    - ipBlock:
        cidr: 10.20.0.0/16
    ports:
    - protocol: TCP
      port: 443
```

```bash
kubectl apply -f batch.yaml
kubectl describe netpol -n shop
```

### Task 4: Find the policy that blocks a client

Pod `report` cannot reach `api` any more. Do not delete any policy.

```bash
kubectl get pod report -n shop --show-labels
kubectl get netpol -n shop
kubectl describe netpol -n shop
kubectl label pod report -n shop role=api-client
```

Adding the label that an existing allow rule already expects is often the smallest correct change. If the task forbids changing labels, write a new allow policy for `report` instead, and verify with a connection test from that Pod.

## 📖 Glossary

- **NetworkPolicy** : An object describing which traffic Pods may receive or send.
- **Ingress (direction)** : Traffic coming into a selected Pod.
- **Egress** : Traffic leaving a selected Pod.
- **Isolated** : A Pod for which only listed traffic is allowed in that direction.
- **Default deny** : A policy selecting all Pods with no allow rules.
- **ipBlock** : A selection of addresses by CIDR range.
- **Additive** : Allowed traffic is the sum of all applicable policies.

## 📝 Practice Questions

**Question 1.** You apply a default-deny policy but traffic still flows. What is the most likely reason?

A) The policy needs a higher priority value  
B) The CNI plugin does not enforce NetworkPolicy  
C) `podSelector: {}` selects no Pods  
D) The policy takes effect only after every selected Pod has been restarted  

**Answer: B**  
Explanation: Without plugin support the object has no effect. There is no priority field, an empty selector matches all Pods, and no restart is needed.

---

**Question 2.** A `from` list has one item containing both `namespaceSelector` and `podSelector`. Which sources are allowed?

A) All Pods in matching namespaces, plus matching Pods locally  
B) Matching Pods in any namespace  
C) All Pods in matching namespaces  
D) Matching Pods that are inside matching namespaces  

**Answer: D**  
Explanation: Selectors within one list item are combined with AND. Two separate items would give OR.

---

**Question 3.** Two policies select the same Pod. One allows ingress from `app=a`, the other from `app=b`. What is allowed?

A) Traffic from both `app=a` and `app=b`  
B) Nothing, because they conflict  
C) Only the source in the newest policy  
D) Only Pods that have both labels  

**Answer: A**  
Explanation: Policies are additive, so the allowed set is the union.

---

**Question 4.** Which rule set denies all ingress to every Pod in a namespace?

A) `podSelector: {}` with `ingress: [{}]`  
B) `podSelector: {}` with `policyTypes: ["Egress"]` and no egress rules at all  
C) `podSelector: {}` with `policyTypes: ["Ingress"]` and no ingress rules  
D) No `podSelector` and `ingress: [{}]`  

**Answer: C**  
Explanation: Selecting all Pods for ingress with no rules allows nothing. `[{}]` allows everything.

---

**Question 5.** Pod A in `dev` cannot reach Pod B in `prod`. Ingress on B allows it. A has an egress policy. What else must be true?

A) B must also have an egress policy that allows the reply traffic back to A  
B) A's egress policy must allow traffic to B  
C) Both Pods must be on the same node  
D) A Service must exist in `dev`  

**Answer: B**  
Explanation: Both sides must allow a connection. Reply packets of an allowed connection need no extra rule.
