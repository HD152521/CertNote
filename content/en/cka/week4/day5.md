# Day 5 - Week 4 Review: Services and Networking

## 📌 Key Takeaways

- Think in layers: **Pod network (CNI)**, **Service (kube-proxy)**, **name (CoreDNS)**, **entry (Ingress or Gateway)**, with **NetworkPolicy** filtering across them.
- Test from the inside out: Pod IP, Service IP, DNS name, then the external address.
- Empty EndpointSlices point to labels or readiness; DNS failures point to CoreDNS or a blocked port 53.
- NetworkPolicy is allow-only and additive; Gateway API separates GatewayClass, Gateway, and Route.

## The Request Path

```text
client -> Gateway/Ingress -> Service (virtual IP) -> EndpointSlice -> Pod:targetPort
                 name lookup: CoreDNS        filtering: NetworkPolicy (CNI)
```

| Layer | Check with |
|---|---|
| Pod | `kubectl get pods -o wide`, `kubectl logs` |
| Service | `kubectl describe svc`, `kubectl get endpointslices` |
| DNS | `nslookup` from a test Pod, CoreDNS logs |
| Policy | `kubectl describe netpol`, namespace labels |
| Entry | `kubectl describe ingress` or `httproute`, `curl -H "Host: ..."` |

![Entry point, names, Services and the Pod network, with NetworkPolicy filtering across them.](/diagrams/en/cka-w4-network-layers.svg)

## Quick Reference

### Services

| Type | Use |
|---|---|
| `ClusterIP` | Internal traffic |
| `NodePort` | Port 30000-32767 on every node |
| `LoadBalancer` | External address from an implementation |
| `ExternalName` | CNAME to an outside name |
| Headless | DNS returns Pod IPs |

### DNS Names

- Service: `name.namespace.svc.cluster.local`
- Pod: `10-244-1-5.namespace.pod.cluster.local`
- StatefulSet Pod: `pod-0.service.namespace.svc.cluster.local`

### NetworkPolicy

- Separate `from` items are OR; selectors in one item are AND.
- `ingress: []` allows nothing; `ingress: [{}]` allows everything.
- Restricted egress needs an explicit DNS rule.

### Entry Points

- Ingress `pathType`: `Exact`, `Prefix`, `ImplementationSpecific`.
- HTTPRoute path types include `Exact` and `PathPrefix`.
- Listener `allowedRoutes` defaults to the same namespace.

## Commands to Have in Your Fingers

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl create service nodeport web --tcp=80:8080 --node-port=30080
kubectl create ingress web --class=example --rule="web.local/*=web:80"
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- sh
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl logs -n kube-system -l k8s-app=kube-dns
```

## Symptom to Cause

| Symptom | Look at first |
|---|---|
| Connection refused on the Service IP | `targetPort`, and whether the process listens on it |
| Timeout from one client only | NetworkPolicy on either side |
| `could not resolve host` | CoreDNS and port 53 egress |
| EndpointSlice empty | Selector labels and readiness |
| External address `<pending>` | No load balancer implementation |
| 404 at the entry point | Host and path rules |
| 503 at the entry point | Backends and their endpoints |
| Node `NotReady` after install | CNI plugin |

## Order of Work in the Exam

1. Read the whole task and note the namespace, names, ports, and the file to save output to.
2. Look at what exists with `kubectl get all,netpol,ingress -n NAMESPACE`.
3. Generate YAML imperatively where a command exists, and copy from the docs for NetworkPolicy and Gateway objects.
4. Apply, then run one connection test that proves the requirement.
5. If a test fails, move one layer inward and test again instead of rewriting the object.

## Hands-on Tasks

Exam docs to search: "Debug Services", "Debugging DNS Resolution", "Network Policies" on kubernetes.io/docs; routing guides on gateway-api.sigs.k8s.io.

### Task 1: Two bugs in one Service

Service `orders` in namespace `shop` does not respond. The Pods are labeled `app=orders` and listen on 8080. The Service selects `app=order` and targets 80.

```bash
kubectl describe svc orders -n shop
kubectl get pods -n shop --show-labels
kubectl patch svc orders -n shop -p '{"spec":{"selector":{"app":"orders"}}}'
kubectl edit svc orders -n shop        # set targetPort: 8080
kubectl get endpointslices -n shop -l kubernetes.io/service-name=orders
```

### Task 2: Isolate a database

Only Pods labeled `role=api` in namespace `shop` may reach `app=db` on 5432.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-only-api
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: db
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: api
    ports:
    - protocol: TCP
      port: 5432
```

```bash
kubectl apply -f db.yaml
kubectl run a -n shop --labels=role=api --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 db 5432
kubectl run b -n shop --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 db 5432
```

The first should connect and the second should time out.

### Task 3: Migrate an Ingress rule

An Ingress sends `api.local` with prefix `/v1` to Service `api` port 80. Write the equivalent HTTPRoute attached to Gateway `gw`.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs:
  - name: gw
  hostnames: ["api.local"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /v1
    backendRefs:
    - name: api
      port: 80
```

```bash
kubectl apply -f route.yaml
kubectl describe httproute api
```

### Task 4: Fix name resolution

Lookups fail cluster-wide and `kubectl get deploy coredns -n kube-system` shows 0 replicas.

```bash
kubectl scale deployment coredns -n kube-system --replicas=2
kubectl rollout status deployment coredns -n kube-system
kubectl run t --image=busybox:1.28 --rm -it --restart=Never -- nslookup kubernetes.default
```

## Exam Habits for This Domain

- Read the namespace in each task and pass `-n` every time.
- Never assume labels; print them with `--show-labels`.
- After a policy task, test both an allowed and a blocked source.
- Delete temporary test Pods, or use `--rm`.

## 📖 Glossary

- **Data plane** : The part that actually forwards traffic.
- **Virtual IP** : A Service address that no network interface owns.
- **Endpoint** : A backend address and port that can receive traffic.
- **Listener** : A port and protocol a Gateway accepts.
- **Upstream** : The server to which a request is forwarded.
- **Canary** : Sending a small share of traffic to a new version first.

## 📝 Practice Questions

**Question 1.** A Service responds by Pod IP but not by its name, while the Service IP works. Where is the problem?

A) The CNI plugin  
B) DNS resolution  
C) The `targetPort`  
D) The readiness probe  

**Answer: B**  
Explanation: The Pod and the Service path both work, so only name resolution is left.

---

**Question 2.** Which field keeps the client source IP on a `NodePort` Service, at the cost of serving only from nodes with local Pods?

A) `sessionAffinity: ClientIP`  
B) `clusterIP: None`  
C) `publishNotReadyAddresses: true`  
D) `externalTrafficPolicy: Local`  

**Answer: D**  
Explanation: `Local` avoids the extra hop between nodes and preserves the source address. Session affinity only keeps a client on the same Pod.

---

**Question 3.** Pods of a Deployment are `Running` but `0/1` ready. What does their Service do?

A) Sends no traffic to them  
B) Sends traffic with retries until they are ready  
C) Switches to a headless mode  
D) Deletes and recreates the Pods  

**Answer: A**  
Explanation: Not-ready Pods are excluded from receiving Service traffic. A Service never restarts Pods.

---

**Question 4.** Which name resolves to the first Pod of StatefulSet `db` with headless Service `db` in namespace `prod`?

A) `db.db-0.prod.svc.cluster.local`  
B) `db-0.prod.pod.cluster.local`  
C) `db-0.db.prod.svc.cluster.local`  
D) `db-0.svc.db.prod`  

**Answer: C**  
Explanation: The form is Pod name, then Service, namespace, and `svc.cluster.local`.

---

**Question 5.** After applying a deny-all egress policy to `app=web`, `curl http://api` fails with a name resolution error. What is the smallest fix?

A) Delete the `api` Service  
B) Allow egress to port 53 on the DNS Pods, and to `api` on its port  
C) Add an ingress rule on `web` that accepts the responses coming back from `api`  
D) Change `api` to `NodePort`  

**Answer: B**  
Explanation: Both the lookup and the connection are egress traffic and each needs an allow rule.

---

**Question 6.** An Ingress in namespace `a` must route to a Service in namespace `b`. What is true?

A) The backend can be written as `service.b` in the name field  
B) A `ReferenceGrant` in namespace `b` lets the Ingress backend cross namespaces  
C) An Ingress backend must be in the Ingress's own namespace  
D) Setting `ingressClassName` allows it  

**Answer: C**  
Explanation: Ingress backends are namespace local. Cross-namespace references are a Gateway API feature.

---

**Question 7.** Which object would you create to permit an HTTPRoute in `a` to reference a Service in `b`?

A) A `ReferenceGrant` in `b`  
B) A `ReferenceGrant` in `a`  
C) A `ClusterRoleBinding` for the route  
D) A NetworkPolicy in `b`  

**Answer: A**  
Explanation: The owner of the referenced resource grants permission, so the grant lives in the target namespace.

---

**Question 8.** A new node stays `NotReady` and reports that the network plugin is not initialized. What is missing?

A) A Service of type `LoadBalancer`  
B) An IngressClass  
C) A CoreDNS ConfigMap  
D) A working CNI plugin on the node  

**Answer: D**  
Explanation: The kubelet reports the node as not ready until CNI configuration and plugin are in place.

---

**Question 9.** A request to a gateway returns 404 for `/api`. What is the most likely cause?

A) No route rule matched the host and path  
B) The backend Pods are not ready  
C) The TLS certificate expired  
D) etcd is out of space  

**Answer: A**  
Explanation: A 404 from the entry point usually means nothing matched. Unavailable backends more often produce 503.

---

**Question 10.** You must show that a policy blocks unwanted clients. Which test is sufficient?

A) `kubectl get netpol` lists the policy  
B) The allowed client connects successfully  
C) The allowed client connects and a disallowed client times out  
D) `kubectl describe pod` on both clients shows no warning events at all  

**Answer: C**  
Explanation: Only testing both cases shows the policy is enforced and not too strict.
