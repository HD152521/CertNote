# Day 4 - Troubleshooting Services and Networking

## 📌 Key Takeaways

- Debug a Service in layers: Pods, then EndpointSlices, then the Service, then DNS, then kube-proxy and the network plugin.
- Empty endpoints almost always mean a selector mismatch or Pods that are not Ready.
- A wrong `targetPort` gives endpoints that exist but connections that are refused.
- Test from inside the cluster with a temporary Pod, and test by Pod IP, Service IP and name separately.
- NetworkPolicy blocks show up as timeouts, and egress rules often forget DNS on port 53.

## The Debugging Path

![Order for debugging a Service](/diagrams/en/cka-w5-service-debug-order.svg)

### 1. Are the Pods healthy?

```bash
kubectl get pods -n shop -l app=web -o wide
kubectl get pods -n shop --show-labels
```

- Only Pods that are `Ready` receive Service traffic.
- A failing readiness probe removes a Pod from the endpoints without restarting it.

### 2. Does the Service select them?

```bash
kubectl describe svc web -n shop
kubectl get endpointslices -n shop -l kubernetes.io/service-name=web
kubectl get svc web -n shop -o yaml
```

| Finding | Likely cause |
|---|---|
| No endpoints | `selector` does not match Pod labels, or no Pod is Ready |
| Endpoints exist, connection refused | `targetPort` differs from the port the app listens on |
| Endpoints exist, timeout | NetworkPolicy, or a node or CNI problem |
| Named `targetPort` not resolving | The container port name does not match |

The `Endpoints` API is deprecated since v1.33, so read EndpointSlices.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: shop
spec:
  selector:
    app: web        # must match Pod labels
  ports:
  - port: 80        # Service port
    targetPort: 8080   # container port
```

### 3. Test from inside

```bash
kubectl run tmp -n shop --rm -it --restart=Never --image=busybox:1.28 -- sh
# inside the Pod
wget -qO- -T 2 POD_IP:8080
wget -qO- -T 2 web:80
nslookup web
```

- If the Pod IP fails, the problem is the application or the Pod network.
- If the Pod IP works but the Service IP fails, look at the Service definition or kube-proxy.
- If the Service IP works but the name fails, look at DNS.

## DNS Failures

```bash
kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl -n kube-system get svc kube-dns
kubectl -n kube-system get configmap coredns -o yaml
kubectl exec tmp -- cat /etc/resolv.conf
```

| Symptom | Check |
|---|---|
| All lookups fail | CoreDNS Pods running, `kube-dns` Service has endpoints |
| Only other namespaces fail | Use `service.namespace` or the full name `service.namespace.svc.cluster.local` |
| External names fail | `forward` line in the Corefile |
| CoreDNS in CrashLoopBackOff | Logs: a Corefile syntax error or a forwarding loop |

- The Service and Deployment labels for CoreDNS keep the historical name `kube-dns`.
- After editing the ConfigMap, apply it with `kubectl -n kube-system rollout restart deployment coredns`.

## kube-proxy and the Pod Network

```bash
kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide
kubectl -n kube-system logs -l k8s-app=kube-proxy
kubectl -n kube-system get configmap kube-proxy -o yaml
kubectl -n kube-system get ds
```

- kube-proxy runs as a DaemonSet and programs Service rules on each node. On Linux the modes are `iptables`, `ipvs` and `nftables`, and the default in v1.37 is `iptables` (`ipvs` has been deprecated since v1.35).
- On a node you can search the rules, for example `iptables-save | grep web` in iptables mode.
- Pods on different nodes that cannot reach each other point to the CNI plugin: check its DaemonSet Pods and `/etc/cni/net.d/`.
- A node that stays `NotReady` with a network plugin message usually has no working CNI.

## NetworkPolicy Problems

```bash
kubectl get networkpolicy -n shop
kubectl describe networkpolicy -n shop
```

- Once any policy selects a Pod for a direction, that direction is denied except for what some policy allows.
- Policies are additive; there is no explicit deny rule.
- Connections need both the sender's egress and the receiver's ingress to allow them.
- An egress deny breaks DNS unless UDP and TCP port 53 are allowed:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
    ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

- Enforcement requires a network plugin that supports NetworkPolicy.

## Ingress and Gateway Checks

- Ingress: confirm a controller is installed, `ingressClassName` matches, and the backend Service and port exist. See `kubectl describe ingress`.
- Gateway API: check the `Accepted` and `Programmed` conditions on the Gateway, and `Accepted` and `ResolvedRefs` on the HTTPRoute, with `kubectl describe`.

## Exposure Types at a Glance

| Type | Reachable from | Typical fault |
|---|---|---|
| ClusterIP | inside the cluster | wrong selector or `targetPort` |
| NodePort | node IP and a port in 30000-32767 | wrong port, or a firewall blocking it |
| LoadBalancer | external address from a provider | stays `<pending>` without a load balancer implementation |
| Headless (`clusterIP: None`) | DNS returns Pod IPs | client expects a single virtual IP |

- For a NodePort problem, test the ClusterIP first. If that works, the fault is in the node path.
- A `LoadBalancer` Service stuck in `<pending>` is normal on a bare kubeadm cluster with no provider.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/tasks/debug/debug-application/debug-service/`, `kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/` and `kubernetes.io/docs/concepts/services-networking/network-policies/`.

### Task 1. Fix a Service with no endpoints

Service `web` in `shop` returns nothing. The Pods are labelled `app=web-frontend`.

Solution:

```bash
kubectl get pods -n shop --show-labels
kubectl set selector svc web app=web-frontend -n shop
```

Verify:

```bash
kubectl get endpointslices -n shop -l kubernetes.io/service-name=web
```

### Task 2. Fix a wrong target port

The application listens on 8080 but the Service `api` forwards to 80.

Solution:

```bash
kubectl patch svc api -n shop --type=json -p='[{"op":"replace","path":"/spec/ports/0/targetPort","value":8080}]'
```

Verify:

```bash
kubectl run t -n shop --rm -it --restart=Never --image=busybox:1.28 -- wget -qO- -T 2 api
```

### Task 3. Restore DNS resolution

`nslookup kubernetes.default` fails from every Pod and no CoreDNS Pod exists.

Solution:

```bash
kubectl -n kube-system get deploy coredns
kubectl -n kube-system scale deploy coredns --replicas=2
kubectl -n kube-system rollout status deploy coredns
```

Verify:

```bash
kubectl run d --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default
```

## 📖 Glossary

- **EndpointSlice** : the object that lists the network endpoints behind a Service.
- **Selector** : the label query a Service or policy uses to pick Pods.
- **targetPort** : the port on the Pod that receives the traffic.
- **CoreDNS** : the DNS server that resolves cluster names.
- **Corefile** : the CoreDNS configuration file kept in a ConfigMap.
- **kube-proxy** : the node component that implements Service virtual IPs.
- **CNI** : the plugin interface that provides Pod networking.
- **Egress** : traffic leaving a Pod.

## 📝 Practice Questions

**Question 1.** A Service has no endpoints even though three Pods are `Running`. Which check comes first?

A) Compare the Service selector with the Pod labels and their readiness  
B) Restart kube-proxy on every node of the cluster and wait for the rules to resync  
C) Reinstall the CNI plugin and reboot the worker nodes  
D) Change the Service type from ClusterIP to NodePort  

**Answer: A**  
Explanation: Endpoints are built from Ready Pods matching the selector. kube-proxy and CNI act after endpoints exist, and changing the Service type does not change what it selects.

---

**Question 2.** `wget` to a Pod IP on port 8080 works, but the same request through the Service on port 80 is refused. EndpointSlices list the Pod on port 80. What is wrong?

A) CoreDNS returns a stale address for the Service name  
B) The Pod readiness probe is failing on port 8080  
C) The Service `targetPort` points to 80 instead of 8080  
D) A NetworkPolicy denies all ingress to the Pod  

**Answer: C**  
Explanation: The endpoint port comes from `targetPort`, and nothing listens on 80. A failing readiness probe would remove the endpoint, a deny policy would cause timeouts, and DNS is not involved when you use the Service address.

---

**Question 3.** After adding a default-deny egress policy, Pods can reach a Service IP but not its name. What is the fix?

A) Add `hostNetwork: true` to every Pod in the namespace  
B) Allow egress on UDP and TCP port 53 to the cluster DNS Pods  
C) Add an ingress rule on the DNS Pods for TCP port 80  
D) Delete the CoreDNS ConfigMap so that defaults are restored  

**Answer: B**  
Explanation: Name lookups are egress traffic to DNS on port 53, which the deny policy blocks. An ingress rule elsewhere does not lift the sender's egress restriction, and the other options are harmful.

---

**Question 4.** Where should you look first when Pods on different nodes cannot talk to each other but Pods on the same node can?

A) The Deployment's update strategy and revision history  
B) The kube-scheduler logs on the control plane  
C) The resource requests and limits of both Pods  
D) The CNI plugin's Pods and configuration on the nodes  

**Answer: D**  
Explanation: Cross-node Pod traffic is the responsibility of the network plugin. Scheduling, rollout settings and resources do not route packets.

---

**Question 5.** An HTTPRoute does not serve traffic. Where do you find why its backend reference was rejected?

A) In the output of `kubectl top` for the Gateway Pods  
B) In the `spec.hostnames` list that the route was created with  
C) In the status conditions of the route, such as `ResolvedRefs`  
D) In the annotations of the backend Deployment  

**Answer: C**  
Explanation: Gateway API reports problems in status conditions, and `ResolvedRefs` covers backend references. `spec` is what you asked for, not the result, and `top` shows resource usage only.
