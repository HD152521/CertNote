# Day 1 - Pod Connectivity and Services

## 📌 Key Takeaways

- Every Pod gets its own IP, and Pods can reach each other across nodes **without NAT**. A **CNI plugin** implements this.
- A **Service** gives a changing set of Pods a stable name and IP. Its **selector** picks Pods, and the addresses of the ready ones are listed in **EndpointSlices**.
- `ClusterIP` is internal, `NodePort` opens a port on every node, `LoadBalancer` asks an external implementation for an address.
- An unreachable Service is most often a wrong **selector**, a wrong **targetPort**, or Pods that are **not ready**.

## The Pod Network Model

- Containers in one Pod share a network namespace: same IP, same port space, and they talk over `localhost`.
- Pods on any node can reach other Pods by IP unless a NetworkPolicy blocks it.
- Kubernetes does not ship the implementation. The CNI plugin you install provides it, configured under `/etc/cni/net.d/` on each node.
- Without a working CNI, nodes stay `NotReady` and CoreDNS Pods stay `Pending`.

```bash
kubectl get pods -o wide                       # Pod IPs and nodes
kubectl get nodes -o jsonpath='{.items[*].spec.podCIDR}{"\n"}'
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://10.244.1.5
```

Three address ranges must not overlap: node network, **Pod CIDR**, and **Service CIDR**.

## Why Services

Pod IPs change whenever Pods are replaced. A Service keeps one virtual IP and DNS name in front of them.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
  - port: 80
    targetPort: 8080
```

| Port field | Meaning |
|---|---|
| `port` | Port of the Service itself |
| `targetPort` | Port on the Pod; a number or a named container port; defaults to `port` |
| `nodePort` | Port opened on each node, for NodePort and LoadBalancer |

## Service Types

| Type | Reachable from | Notes |
|---|---|---|
| `ClusterIP` | Inside the cluster | The default |
| `NodePort` | Node IP and port | Default range 30000-32767 |
| `LoadBalancer` | External address | Stays `<pending>` without a cloud or load balancer implementation |
| `ExternalName` | Inside the cluster | Returns a CNAME to an external DNS name; no proxying |

A **headless** Service (`clusterIP: None`) has no virtual IP. DNS returns the Pod IPs directly, which StatefulSets rely on.

### Creating Services Quickly

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl expose deployment web --name=web-np --type=NodePort --port=80
kubectl create service nodeport web --tcp=80:8080 --node-port=30080
```

- `expose` copies the selector from the object you expose. It has no flag for choosing the node port; edit the object or use `create service nodeport`.
- `create service` sets the selector to `app=<service name>`. Check that it matches your Pods.

## EndpointSlices

For each Service with a selector, the control plane maintains EndpointSlice objects listing matching Pod addresses and ports.

```bash
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl describe svc web
```

- A Pod that fails its **readiness probe** is marked not ready and receives no traffic.
- The older `Endpoints` API has been deprecated since v1.33. Prefer EndpointSlices.
- A Service **without** a selector gets no slices automatically. You create them yourself to point at external backends.

## kube-proxy and Traffic Handling

kube-proxy on each node turns Service definitions into forwarding rules.

![A client request hits the Service port, follows kube-proxy rules and reaches the targetPort of a ready Pod.](/diagrams/en/cka-w4-service-path.svg)

| Mode (Linux) | Note |
|---|---|
| `iptables` | Default in v1.37 |
| `nftables` | Planned to become the default in a future release |
| `ipvs` | Deprecated since v1.35 |

Some CNI plugins replace kube-proxy altogether.

Useful Service fields:

- `externalTrafficPolicy: Local` keeps the client source IP, but only nodes with a local ready Pod serve the traffic.
- `sessionAffinity: ClientIP` sends the same client to the same Pod.

## Troubleshooting Order

1. Are the Pods `Running` and **Ready**? `kubectl get pods -l app=web`
2. Do the labels match the selector? `kubectl get pods --show-labels` and `kubectl describe svc web`
3. Do EndpointSlices list addresses?
4. Is `targetPort` the port the process really listens on?
5. From a test Pod, try the Pod IP, then the Service IP, then the name. The step that fails tells you the layer: Pod, Service proxy, or DNS.
6. Check NetworkPolicies and, if the Service IP fails everywhere, the kube-proxy Pods.

## Multi-port and External Backends

A Service with more than one port must name each of them.

```yaml
spec:
  selector:
    app: web
  ports:
  - name: http
    port: 80
    targetPort: http-web
  - name: metrics
    port: 9100
    targetPort: 9100
```

`targetPort: http-web` refers to a `containerPort` with that `name`, so the Pod can change its number without editing the Service.

For a backend outside the cluster, create a Service without a selector and an EndpointSlice that points to it.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: legacy
spec:
  ports:
  - name: db
    port: 5432
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: legacy-1
  labels:
    kubernetes.io/service-name: legacy
addressType: IPv4
ports:
- name: db
  port: 5432
endpoints:
- addresses: ["192.0.2.10"]
```

The label `kubernetes.io/service-name` is what ties the slice to the Service.

## Hands-on Tasks

Exam docs to search: "Service", "Connecting Applications with Services", "Debug Services" on kubernetes.io/docs.

### Task 1: Expose a Deployment

Create Deployment `shop` (image `nginx`, 3 replicas) and a ClusterIP Service `shop-svc` on port 8000 that targets port 80.

```bash
kubectl create deployment shop --image=nginx --replicas=3
kubectl expose deployment shop --name=shop-svc --port=8000 --target-port=80
kubectl get endpointslices -l kubernetes.io/service-name=shop-svc
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://shop-svc:8000
```

### Task 2: A fixed node port

Expose the same Deployment as NodePort `shop-np` on node port `30090`.

```bash
kubectl expose deployment shop --name=shop-np --type=NodePort --port=80 --dry-run=client -o yaml > np.yaml
# add nodePort: 30090 under the port entry
kubectl apply -f np.yaml
kubectl get svc shop-np
curl -s http://<node-ip>:30090 | head -n 4
```

### Task 3: Repair a broken Service

Service `api` returns nothing.

```bash
kubectl describe svc api
kubectl get pods --show-labels
kubectl get endpointslices -l kubernetes.io/service-name=api
kubectl patch svc api -p '{"spec":{"selector":{"app":"api"}}}'
kubectl get endpointslices -l kubernetes.io/service-name=api
```

### Task 4: A headless Service

Create headless Service `db` for Pods labeled `app=db` on port 5432 and show that its name returns Pod IPs.

```bash
kubectl create service clusterip db --clusterip=None --tcp=5432:5432
kubectl get svc db -o jsonpath='{.spec.clusterIP}{"\n"}'
kubectl get endpointslices -l kubernetes.io/service-name=db
kubectl run tmp --image=busybox:1.28 --rm -it --restart=Never -- nslookup db
```

The first output is `None`, and the lookup lists one address per ready Pod. The generated selector is `app=db`, which is why the labels line up here.

## 📖 Glossary

- **CNI** : The interface through which a network plugin wires up Pods.
- **Service** : A stable address and name for a group of Pods.
- **Selector** : The label query that decides which Pods back a Service.
- **EndpointSlice** : An object listing the backend addresses of a Service.
- **ClusterIP** : A virtual IP reachable inside the cluster.
- **Headless Service** : A Service without a virtual IP, resolving to Pod IPs.
- **kube-proxy** : The node component that programs Service forwarding rules.
- **Readiness probe** : A check that decides whether a Pod may receive traffic.

## 📝 Practice Questions

**Question 1.** A Service has correct ports but its EndpointSlice is empty. Which is the most likely cause?

A) kube-proxy uses `iptables` mode  
B) The selector does not match any Pod labels  
C) The Service type is `ClusterIP`  
D) The matching Pods are spread across two different nodes in the cluster  

**Answer: B**  
Explanation: Addresses come from Pods matching the selector. The proxy mode, the type, and the node spread do not empty the list.

---

**Question 2.** A Service has `port: 80` and `targetPort: 8080`. Where does the application need to listen?

A) Port 80 in the Pod  
B) Port 30080 on the node  
C) Both 80 and 8080  
D) Port 8080 in the Pod  

**Answer: D**  
Explanation: `port` belongs to the Service and `targetPort` is the Pod port that traffic is forwarded to.

---

**Question 3.** A `LoadBalancer` Service on a bare kubeadm cluster shows `<pending>` as its external IP. Why?

A) No component in the cluster provides load balancer addresses  
B) The selector is invalid  
C) A `LoadBalancer` Service only works after a headless Service has been created  
D) The Pods need `hostNetwork: true`  

**Answer: A**  
Explanation: The address is assigned by a cloud controller or a load balancer implementation. The node port still works.

---

**Question 4.** Which command creates a NodePort Service with a specific node port without editing YAML?

A) `kubectl expose deployment web --type=NodePort --node-port=30080`  
B) `kubectl run web --port=30080`  
C) `kubectl create service nodeport web --tcp=80:80 --node-port=30080`  
D) `kubectl create nodeport web 30080`  

**Answer: C**  
Explanation: `create service nodeport` accepts `--node-port`. `expose` has no such flag and the other commands do not create that Service.

---

**Question 5.** Pods are reachable by IP but the Service IP fails from every node. What should you investigate?

A) The CNI Pod CIDR allocation  
B) The kube-proxy (or its replacement) Pods and rules  
C) The container image tag  
D) The PersistentVolume bindings of the Pods that back the Service  

**Answer: B**  
Explanation: Direct Pod traffic working rules out the Pod network. The Service virtual IP depends on the component that programs forwarding rules.
