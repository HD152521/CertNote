# Day 1 - Services

## 📌 Key Takeaways

- A Service gives a stable IP and DNS name to the Pods matched by its selector.
- `port` is the Service's port, `targetPort` the container's, `nodePort` the port opened on each node.
- ClusterIP is internal, NodePort and LoadBalancer expose outward, ExternalName is a DNS alias.
- A Service that does not answer is most often a selector, port or readiness problem. Check the EndpointSlices.
- `kubectl expose` creates a Service from an existing workload's selector.

## Types

| Type | Reachable from | Notes |
|---|---|---|
| ClusterIP (default) | inside the cluster | virtual IP |
| NodePort | any node IP on port 30000-32767 by default | also has a ClusterIP |
| LoadBalancer | external load balancer address | needs an implementation, otherwise `<pending>` |
| ExternalName | DNS CNAME to an external name | no selector, no proxying |
| Headless (`clusterIP: None`) | DNS returns the Pod IPs | used with StatefulSets |

## The three ports

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: NodePort
  selector:
    app: web
  ports:
  - port: 80          # clients use this on the Service
    targetPort: http  # container port number or name
    nodePort: 30080   # optional, must be in the node port range
```

- `targetPort` defaults to `port`.
- A named `targetPort` refers to `containers[].ports[].name`.
- With more than one port, each port needs a `name`.
- `containerPort` in the Pod is mostly informational. The process must actually listen on that port.

![External traffic enters on nodePort, passes the Service port and reaches the container targetPort.](/diagrams/en/ckad-w4-service-ports.svg)

## Creating

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl expose deployment web --name=web-np --type=NodePort --port=80 --target-port=8080
kubectl expose pod redis --port=6379 --name=redis
kubectl run api --image=nginx:1.27 --port=80 --expose
kubectl create service clusterip web --tcp=80:8080
```

- `expose` copies the workload's selector. `create service` sets the selector `app=<service name>`.
- `kubectl expose` has no `--node-port` flag. Add `nodePort` in YAML.

## DNS

| Name | Works from |
|---|---|
| `web` | the same namespace |
| `web.shop` | any namespace |
| `web.shop.svc.cluster.local` | fully qualified |

- Named ports also get SRV records, `_http._tcp.web.shop.svc.cluster.local`.

## EndpointSlices and troubleshooting

```bash
kubectl get svc web -o wide
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl get pods -l app=web -o wide --show-labels
kubectl run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web:80
```

| Observation | Cause |
|---|---|
| no endpoints | selector matches no Pod labels |
| endpoints listed but not ready | readiness probe failing |
| connection refused | wrong `targetPort` or app not listening |
| name does not resolve | wrong namespace in the name |
| timeout | a NetworkPolicy may be blocking |

- Only ready Pods receive traffic.
- The older Endpoints API is deprecated since v1.33. Read EndpointSlices.
- `kubectl port-forward svc/web 8080:80` tests from your terminal without exposing anything.

## Multiple ports and special cases

```yaml
spec:
  selector:
    app: web
  ports:
  - name: http
    port: 80
    targetPort: 8080
  - name: metrics
    port: 9090
    targetPort: 9090
  sessionAffinity: ClientIP
```

- `sessionAffinity: ClientIP` keeps a client on the same Pod.
- `externalTrafficPolicy: Local` on NodePort or LoadBalancer keeps the client source IP, and only nodes with a local endpoint serve traffic.
- Switching the selector label, for example `version: blue` to `version: green`, moves all traffic at once. That is the blue/green technique.

## A Service without a selector

A Service with no selector points to addresses you manage yourself, such as an external database:

```yaml
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: ext-db-1
  labels:
    kubernetes.io/service-name: ext-db
addressType: IPv4
ports:
- port: 5432
endpoints:
- addresses: ["10.0.0.20"]
```

The label `kubernetes.io/service-name` ties the slice to the Service `ext-db`. When the Service port has a name, give the slice port the same name.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/concepts/services-networking/service/

### Task 1 — NodePort with a fixed port

Expose Deployment `web` (nginx, container port 80) as Service `web-np` on node port 30080.

Solution:

```bash
kubectl expose deploy web --name=web-np --type=NodePort --port=80 --target-port=80 --dry-run=client -o yaml > svc.yaml
```

Add `nodePort: 30080` under the port entry and apply.

Verify:

```bash
kubectl get svc web-np
kubectl get nodes -o wide
curl http://NODE_IP:30080
```

### Task 2 — Repair a Service

Service `api` in `shop` returns nothing.

Solution:

```bash
kubectl -n shop get endpointslices -l kubernetes.io/service-name=api
kubectl -n shop describe svc api
kubectl -n shop get pods --show-labels
kubectl -n shop edit svc api    # correct the selector or targetPort
```

Verify:

```bash
kubectl -n shop run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api
```

### Task 3 — Cross-namespace access

From a Pod in `default`, fetch Service `api` in `shop` and save the response to `/tmp/out.txt`.

Solution:

```bash
kubectl run tmp --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- http://api.shop > /tmp/out.txt
```

Verify:

```bash
cat /tmp/out.txt
```

### Task 4 — Blue/Green switch

Deployments `app-blue` and `app-green` carry the labels `app=shop` with `version=blue` or `version=green`. Service `shop` currently selects blue. Move all traffic to green.

Solution:

```bash
kubectl rollout status deploy/app-green
kubectl patch service shop -p '{"spec":{"selector":{"version":"green"}}}'
```

Verify:

```bash
kubectl get endpointslices -l kubernetes.io/service-name=shop -o wide
kubectl get pods -l app=shop,version=green -o wide
```

The addresses in the EndpointSlice must be those of the green Pods. Switching back is the same patch with `blue`.

## 📖 Glossary

- **Service** : A stable network front for a changing set of Pods.
- **selector** : The label query that chooses the Pods behind a Service.
- **ClusterIP** : A virtual address reachable inside the cluster.
- **NodePort** : A port opened on every node that forwards to the Service.
- **EndpointSlice** : The object listing the backend addresses of a Service.
- **headless Service** : A Service with no cluster IP whose DNS returns Pod IPs.
- **kube-proxy** : The node component that commonly implements Service routing.
- **readiness** : Whether a Pod is able to receive traffic.

## 📝 Practice Questions

**Question 1.** A Service has `port: 80`, `targetPort: 8080`, `nodePort: 30080`. Which port do in-cluster clients use with the Service name?

A) 8080  
B) 30080  
C) 80  
D) 443  

**Answer: C**  
Explanation: In-cluster clients connect to the Service `port`. 8080 is where the container listens and 30080 is opened on node addresses.

---

**Question 2.** `kubectl get endpointslices` for a Service shows no addresses. Pods are running and ready. What is the likely cause?

A) The Service type is ClusterIP rather than NodePort  
B) The Service selector does not match the Pod labels  
C) CoreDNS has not yet registered the Service name  
D) The containers do not declare `containerPort`  

**Answer: B**  
Explanation: EndpointSlices are filled from Pods matching the selector. Service type and DNS do not affect membership, and `containerPort` is not required.

---

**Question 3.** Which name reaches Service `db` in namespace `data` from a Pod in namespace `web`?

A) `db`  
B) `db.web`  
C) `data.db`  
D) `db.data`  

**Answer: D**  
Explanation: The form is `service.namespace`. A bare `db` is looked up in the Pod's own namespace, and the other two name the wrong namespace or reverse the order.

---

**Question 4.** What does a headless Service's DNS name return?

A) The addresses of the backing Pods  
B) A single virtual IP from the Service range  
C) The addresses of all cluster nodes  
D) A CNAME to an external host name  

**Answer: A**  
Explanation: With `clusterIP: None` there is no virtual IP, so DNS returns Pod addresses. The CNAME behaviour belongs to ExternalName.

---

**Question 5.** A LoadBalancer Service shows `EXTERNAL-IP <pending>` on a test cluster. What is the most likely reason?

A) The selector of the Service is empty or misspelled  
B) No load balancer implementation exists in the cluster  
C) The `targetPort` differs from the `port` value  
D) NodePort allocation is disabled for ClusterIP Services  

**Answer: B**  
Explanation: Kubernetes relies on a cloud or add-on implementation to assign the address. Selector and port errors affect traffic, not address assignment.
