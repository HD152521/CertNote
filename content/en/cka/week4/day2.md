# Day 2 - CoreDNS and Cluster DNS

## 📌 Key Takeaways

- **CoreDNS** runs as a Deployment in `kube-system`, behind a Service named **`kube-dns`**.
- A Service resolves as `service.namespace.svc.cluster.local`; inside the same namespace the short name is enough.
- CoreDNS behavior is set by the **Corefile** in the `coredns` ConfigMap.
- When names fail, check in order: the Pod's `/etc/resolv.conf`, the CoreDNS Pods, the `kube-dns` Service and its EndpointSlices, then the Corefile and network policies.

## The Pieces

| Object | Name | Role |
|---|---|---|
| Deployment | `coredns` | DNS server Pods |
| Service | `kube-dns` | Stable IP that Pods query |
| ConfigMap | `coredns` | Holds the Corefile |
| Label | `k8s-app=kube-dns` | Selects the DNS Pods |

```bash
kubectl get deploy,svc,cm -n kube-system | grep -E 'dns'
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
```

The kubelet tells each Pod where the DNS server is through its `clusterDNS` and `clusterDomain` settings, found in `/var/lib/kubelet/config.yaml` on kubeadm nodes.

## Record Formats

| Object | Name | Resolves to |
|---|---|---|
| Normal Service | `svc.ns.svc.cluster.local` | ClusterIP |
| Headless Service | `svc.ns.svc.cluster.local` | IPs of the ready Pods |
| Named Service port | `_http._tcp.svc.ns.svc.cluster.local` | SRV record with port and target |
| Pod by IP | `10-244-1-5.ns.pod.cluster.local` | That Pod IP |
| Pod with hostname and subdomain | `host.subdomain.ns.svc.cluster.local` | The Pod IP |

The last form needs a headless Service whose name equals the `subdomain`. StatefulSets use it to give `db-0.db.prod.svc.cluster.local`.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
  - name: pg
    port: 5432
```

## Search Domains and ndots

A Pod's resolver file typically looks like this:

```text
nameserver 10.96.0.10
search default.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
```

- A short name such as `web` is tried with each search suffix, so it resolves only to a Service in the **same namespace**.
- From another namespace, use `web.prod` or the full name.
- A name with fewer than five dots goes through the search list first. An external name may therefore produce several failed lookups before succeeding. A trailing dot (`example.com.`) skips the search list.

## dnsPolicy

| Value | Behavior |
|---|---|
| `ClusterFirst` | Default for Pods: cluster names go to cluster DNS, the rest are forwarded |
| `Default` | Inherit the node's resolver settings |
| `ClusterFirstWithHostNet` | Use cluster DNS from a `hostNetwork` Pod |
| `None` | Use only what you give in `dnsConfig` |

```yaml
spec:
  dnsPolicy: None
  dnsConfig:
    nameservers: ["10.96.0.10"]
    searches: ["prod.svc.cluster.local"]
    options:
    - name: ndots
      value: "2"
```

Despite its name, `Default` is not the default.

## The Corefile

```text
.:53 {
    errors
    health {
        lameduck 5s
    }
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}
```

| Plugin | Purpose |
|---|---|
| `kubernetes` | Answers for the cluster domain |
| `forward` | Sends other queries upstream |
| `cache` | Caches answers |
| `reload` | Picks up Corefile changes |
| `loop` | Detects forwarding loops and stops |
| `errors`, `health`, `ready` | Logging and probes |

### Adding a Stub Domain

To send one suffix to a particular server, add another block:

```text
corp.example:53 {
    errors
    cache 30
    forward . 10.150.0.1
}
```

```bash
kubectl edit configmap coredns -n kube-system
kubectl rollout restart deployment coredns -n kube-system   # optional; reload also picks it up
```

Back up the ConfigMap first. Automatic reload can take up to about two minutes.

## Troubleshooting DNS

```bash
kubectl run dnstest --image=busybox:1.28 --restart=Never -- sleep 3600
kubectl exec dnstest -- cat /etc/resolv.conf
kubectl exec dnstest -- nslookup kubernetes.default
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl logs -n kube-system -l k8s-app=kube-dns
kubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns
```

| Symptom | Likely cause |
|---|---|
| CoreDNS `Pending` | No CNI plugin, or no schedulable node |
| CoreDNS `CrashLoopBackOff` with a loop message | Node resolver points back to itself |
| Timeouts from one namespace | Egress NetworkPolicy blocks port 53 |
| Cluster names work, external fail | Upstream in `forward` is unreachable |
| Short name fails, full name works | Caller is in a different namespace |

![Check the Pod resolv.conf, the CoreDNS Pods, the kube-dns Service, then the Corefile and network policy.](/diagrams/en/cka-w4-dns-debug-order.svg)

## Kubelet and Service IP Consistency

The address in a Pod's `resolv.conf` comes from the kubelet, so it has to match the ClusterIP of the `kube-dns` Service. If every new Pod fails to resolve while CoreDNS looks healthy, compare the two.

```bash
kubectl get svc kube-dns -n kube-system -o jsonpath='{.spec.clusterIP}{"\n"}'
grep -A2 clusterDNS /var/lib/kubelet/config.yaml
```

After correcting the kubelet configuration on a node, restart the kubelet with `systemctl restart kubelet` and recreate the affected Pods, because an existing Pod keeps the resolver file it was given.

## Scaling CoreDNS

- CoreDNS is an ordinary Deployment, so `kubectl scale` and resource settings apply.
- Keep at least two replicas on different nodes so that one node failure does not stop name resolution.
- Check for `OOMKilled` restarts in clusters with many Services, and raise the memory limit if you find them.

```bash
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
kubectl describe deploy coredns -n kube-system
```

## Hands-on Tasks

Exam docs to search: "DNS for Services and Pods", "Debugging DNS Resolution", "Customizing DNS Service" on kubernetes.io/docs.

### Task 1: Record a Service and Pod lookup

For Service `web` in namespace `prod` and Pod `web-pod` with IP `10.244.2.7`, save both lookups to files.

```bash
kubectl run dnstest --image=busybox:1.28 --restart=Never -- sleep 3600
kubectl exec dnstest -- nslookup web.prod.svc.cluster.local > /tmp/svc.txt
kubectl exec dnstest -- nslookup 10-244-2-7.prod.pod.cluster.local > /tmp/pod.txt
cat /tmp/svc.txt /tmp/pod.txt
```

### Task 2: Add a stub domain

Forward `corp.internal` to `10.0.0.53`.

```bash
kubectl get cm coredns -n kube-system -o yaml > coredns-backup.yaml
kubectl edit cm coredns -n kube-system
```

```text
corp.internal:53 {
    errors
    cache 30
    forward . 10.0.0.53
}
```

Verify with `kubectl logs -n kube-system -l k8s-app=kube-dns` (no parse errors) and a lookup of a name in that domain.

### Task 3: Restore DNS

All lookups time out.

```bash
kubectl get deploy coredns -n kube-system
kubectl scale deployment coredns -n kube-system --replicas=2
kubectl rollout status deployment coredns -n kube-system
kubectl exec dnstest -- nslookup kubernetes.default
```

### Task 4: A Pod with its own resolver settings

Create Pod `custom-dns` that uses only the cluster DNS server, searches `prod.svc.cluster.local`, and sets `ndots` to 2. Start from `kubectl run custom-dns --image=busybox:1.28 --dry-run=client -o yaml -- sleep 3600`, add the `dnsPolicy` and `dnsConfig` block shown above with your `kube-dns` ClusterIP, apply it, and verify with `kubectl exec custom-dns -- cat /etc/resolv.conf`.

## 📖 Glossary

- **CoreDNS** : The DNS server that answers queries inside the cluster.
- **Corefile** : The configuration file of CoreDNS.
- **Search domain** : A suffix appended automatically to short names.
- **ndots** : The dot count under which the search list is tried first.
- **SRV record** : A DNS record that carries a port as well as a target.
- **Stub domain** : A suffix forwarded to its own DNS server.
- **Headless Service** : A Service whose DNS name returns Pod IPs.

## 📝 Practice Questions

**Question 1.** A Pod in namespace `dev` must reach Service `api` in namespace `prod`. Which name works?

A) `api`  
B) `api.prod`  
C) `prod.api.cluster.local`  
D) `api.svc`  

**Answer: B**  
Explanation: The search list expands `api.prod` to `api.prod.svc.cluster.local`. The bare name searches the caller's namespace.

---

**Question 2.** Where do you change CoreDNS forwarding behavior on a kubeadm cluster?

A) The `/etc/hosts` file on each control plane node of the cluster  
B) The `kube-dns` Service spec  
C) The kubelet service unit  
D) The `coredns` ConfigMap in `kube-system`  

**Answer: D**  
Explanation: The Corefile is stored in that ConfigMap. The Service only provides the address and the kubelet only tells Pods which server to use.

---

**Question 3.** A `hostNetwork: true` Pod cannot resolve cluster Service names. Which setting fixes it?

A) `dnsPolicy: ClusterFirstWithHostNet`  
B) `dnsPolicy: Default`  
C) `hostPID: true`  
D) `dnsPolicy: ClusterFirst` with `ndots: 0`  

**Answer: A**  
Explanation: Host-network Pods otherwise use the node's resolver. `ClusterFirstWithHostNet` makes them use cluster DNS.

---

**Question 4.** After a default-deny egress NetworkPolicy was applied, Pods cannot resolve any name. What is missing?

A) An ingress rule on the client Pods that accepts answers from the DNS Pods  
B) A new CoreDNS replica  
C) An egress rule allowing UDP and TCP port 53 to the DNS Pods  
D) A headless Service for CoreDNS  

**Answer: C**  
Explanation: DNS queries are egress traffic from the client and are blocked until explicitly allowed.

---

**Question 5.** What does a headless Service with a selector return for its DNS name?

A) The ClusterIP  
B) The IP addresses of the ready Pods  
C) The node IPs  
D) A CNAME to the API server  

**Answer: B**  
Explanation: With `clusterIP: None` there is no virtual IP, so DNS answers with the Pod addresses.
