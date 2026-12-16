# Day 3 - Mixed Tasks, Set 2

## 📌 Key Takeaways

- This set focuses on networking, packaging and troubleshooting, the areas that take the longest on the exam.
- Give yourself 45 minutes for six tasks.
- For Ingress and Gateway tasks, copy the skeleton from the docs and edit names instead of typing from memory.
- For broken-cluster tasks, collect evidence before changing anything.
- Verify with a real request, not only with `kubectl get`.

## How to Work Through the Set

| Task | Domain | Target time |
|---|---|---|
| 1 NetworkPolicy between tiers | Services and Networking | 8 min |
| 2 Gateway and HTTPRoute | Services and Networking | 8 min |
| 3 Helm install and upgrade | Cluster Architecture | 6 min |
| 4 HorizontalPodAutoscaler | Workloads | 5 min |
| 5 Drain for maintenance | Cluster Architecture | 6 min |
| 6 Broken kubelet | Troubleshooting | 10 min |

Task 2 needs a cluster with the Gateway API CRDs and a controller. Task 4 needs metrics-server to report current values.

## Notes Before You Start

### Gateway API roles

| Object | Purpose |
|---|---|
| GatewayClass | Which controller implements gateways |
| Gateway | Listeners: ports and protocols |
| HTTPRoute | Host and path rules to backends |

The Gateway API resources are CRDs, so they are not available until installed.

### Selectors in NetworkPolicy

- Two items in one `from` entry are combined with AND.
- Two separate list entries are combined with OR.

```yaml
  - from:
    - namespaceSelector: {matchLabels: {team: a}}
      podSelector: {matchLabels: {role: api}}    # AND
```

## Traps in This Set

| Task | Trap | Guard |
|---|---|---|
| 1 | Writing an egress rule when ingress was asked | read the direction twice |
| 2 | Route attached to the wrong parent | `parentRefs.name` must match the Gateway |
| 3 | Values key guessed wrong | run `helm show values` for the chart |
| 4 | No CPU request on the containers | set requests before autoscaling |
| 5 | Forgetting to `uncordon` | run it as part of the same task |
| 6 | Restart without `daemon-reload` | reload after any unit change |

## Verifying Traffic

A policy or route is correct only when real traffic behaves as required. Test both the allowed and the denied path.

```bash
k run ok -n shop --rm -it --restart=Never --labels=role=api --image=busybox:1.28 -- nc -zv -w 2 db 5432
k run no -n shop --rm -it --restart=Never --image=busybox:1.28 -- nc -zv -w 2 db 5432
```

- The first should connect and the second should time out, provided a Service `db` exists and the network plugin enforces policy.
- For an HTTP route, send the expected `Host` header:

```bash
curl -H 'Host: shop.example.com' http://GATEWAY_ADDRESS/
```

- `GATEWAY_ADDRESS` comes from `kubectl get gateway web-gw`. It stays empty when no controller has programmed the Gateway.

## Helm Commands to Recognize

```bash
helm list -A
helm show values podinfo/podinfo
helm get values front -n web
helm template front podinfo/podinfo --set replicaCount=3
helm uninstall front -n web
```

- `helm template` renders locally, which helps when a task asks for the manifest to be saved.

## Order of Attack

- Start with tasks that only need one command, such as the drain and the autoscaler.
- Do the YAML tasks next while you are still fresh.
- Leave the node repair for a block of uninterrupted time, since you must SSH and re-verify.
- After each SSH task, confirm you are back on the right shell before typing `kubectl`.

![Do one-command tasks first, then YAML tasks, then node recovery.](/diagrams/en/cka-w6-solving-order.svg)

## Before You Submit a Networking Task

- The namespace in your manifest matches the task, or you applied it with `-n`.
- Label keys and values are copied exactly from the existing Pods.
- Port numbers are the container ports for NetworkPolicy, not the Service port.
- Objects show the expected status, not merely `created`.

## Hands-on Tasks

Allowed documentation: `kubernetes.io/docs/concepts/services-networking/network-policies/`, `kubernetes.io/docs/concepts/services-networking/gateway/`, `gateway-api.sigs.k8s.io` and `helm.sh/docs`.

### Task 1. Restrict database access

In namespace `shop`, Pods labelled `role=db` may accept TCP 5432 only from Pods labelled `role=api`.

Solution:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-allow-api
  namespace: shop
spec:
  podSelector:
    matchLabels:
      role: db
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

Verify:

```bash
k describe netpol db-allow-api -n shop
```

### Task 2. Route HTTP with Gateway API

Using GatewayClass `example-class`, create Gateway `web-gw` on port 80 and route `shop.example.com` to Service `web`.

Solution:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web-gw
spec:
  gatewayClassName: example-class
  listeners:
  - name: http
    protocol: HTTP
    port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web-route
spec:
  parentRefs:
  - name: web-gw
  hostnames: ["shop.example.com"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /
    backendRefs:
    - name: web
      port: 80
```

Verify:

```bash
k get gateway web-gw
k describe httproute web-route
```

### Task 3. Helm release

Install the chart `podinfo/podinfo` as release `front` in namespace `web`, then set 3 replicas and roll back once.

Solution:

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm repo update
helm install front podinfo/podinfo -n web --create-namespace
helm upgrade front podinfo/podinfo -n web --set replicaCount=3
helm history front -n web
helm rollback front 1 -n web
```

Verify:

```bash
helm list -n web
```

In the exam, use the repository and chart named in the task, and read `helm show values` for the key names.

### Task 4. Autoscale

Scale Deployment `api` between 2 and 6 replicas at 60% average CPU. Each container needs a CPU request.

Solution:

```bash
k set resources deploy api --requests=cpu=100m
k autoscale deploy api --min=2 --max=6 --cpu=60%
```

Verify:

```bash
k get hpa api
k describe hpa api
```

### Task 5. Maintenance

Empty `worker2`, then return it to service.

Solution:

```bash
k drain worker2 --ignore-daemonsets --delete-emptydir-data
k get node worker2
k uncordon worker2
```

Verify:

```bash
k get node worker2
```

### Task 6. Broken node

`worker1` is `NotReady`. The kubelet drop-in starts with a wrong config path.

Solution:

```bash
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 20
systemctl cat kubelet
# correct the --config path in the file that systemctl cat shows
systemctl daemon-reload
systemctl restart kubelet
exit
exit
```

Verify:

```bash
k get node worker1
```

Note the `daemon-reload`: a unit or drop-in change is not used until systemd reloads it.

## Review Questions for Yourself

- Did you verify the Gateway status conditions, not just that the object exists?
- Did you remember the CPU request for the autoscaler?
- Did you `uncordon` the node at the end?

## 📖 Glossary

- **GatewayClass** : a cluster-scoped template naming the controller for gateways.
- **HTTPRoute** : routing rules that attach to a Gateway.
- **Chart** : a Helm package of templated manifests.
- **Release** : one installed instance of a chart.
- **HPA** : a controller that changes replica count according to metrics.
- **PodDisruptionBudget** : a limit on how many Pods may be disrupted at once.

## 📝 Practice Questions

**Question 1.** In one NetworkPolicy `from` entry you write both `namespaceSelector` and `podSelector` without a second dash. What is allowed?

A) Pods matching either of the two selectors, in any namespace  
B) All Pods in the matching namespace and all matching Pods in the policy namespace  
C) Only traffic that comes from outside the cluster network  
D) Pods that match the pod selector and live in a matching namespace  

**Answer: D**  
Explanation: Selectors in the same list item are combined with AND. Separate items would mean OR, which is the behaviour the second choice describes.

---

**Question 2.** An HPA shows the current CPU target as `<unknown>`. Which cause is most likely for a new setup?

A) The containers have no CPU request, or metrics are not available  
B) The Deployment has more than one replica at the moment  
C) The Service in front of the Pods is of type ClusterIP  
D) The HPA was created with `kubectl autoscale` instead of YAML  

**Answer: A**  
Explanation: Utilization is calculated against requests and needs the metrics API. Replica count, Service type and creation method do not matter.

---

**Question 3.** Which Gateway API object contains the hostname and path rules that send traffic to a Service?

A) GatewayClass  
B) Gateway  
C) HTTPRoute  
D) EndpointSlice  

**Answer: C**  
Explanation: HTTPRoute holds the matching rules and `backendRefs`. The GatewayClass names the controller and the Gateway defines listeners.

---

**Question 4.** You changed a kubelet drop-in file. Which pair of commands makes the change take effect?

A) `kubeadm reset` followed by `kubeadm join`  
B) `systemctl daemon-reload` followed by `systemctl restart kubelet`  
C) `kubectl cordon` followed by `kubectl uncordon`  
D) `crictl rmp` followed by `crictl runp`  

**Answer: B**  
Explanation: systemd must re-read unit files and then restart the service. Resetting the node is destructive, and the other commands do not reload systemd units.

---

**Question 5.** Which command returns a Helm release to an earlier revision?

A) `helm upgrade front --revision=1`  
B) `helm history front --apply 1`  
C) `helm uninstall front --keep-history 1`  
D) `helm rollback front 1`  

**Answer: D**  
Explanation: `helm rollback RELEASE REVISION` restores a previous revision. `history` only lists revisions, and `uninstall` removes the release.
