# Day 2 - Ingress

## 📌 Key Takeaways

- Ingress routes HTTP and HTTPS from outside to Services by host and path.
- An Ingress object does nothing without an Ingress controller.
- `ingressClassName` picks the controller. `pathType` is mandatory for every path.
- TLS needs a `kubernetes.io/tls` Secret in the same namespace as the Ingress.
- The Ingress API is GA and frozen; the project recommends Gateway API for new work.

## The moving parts

| Part | Role |
|---|---|
| IngressClass | names a controller implementation |
| Ingress | routing rules |
| Controller | the proxy that carries the traffic |
| Service | backend of each rule |

- The community ingress-nginx controller project has been retired (best-effort maintenance ended in March 2026). This is that controller, not the Ingress API, which remains.
- Exam clusters provide the controller. Find the class with `kubectl get ingressclass`.
- The default class is marked with the annotation `ingressclass.kubernetes.io/is-default-class: "true"`.

## Creating

```bash
kubectl create ingress web --class=nginx --rule="shop.example.com/*=web:80"
kubectl create ingress apps --class=nginx \
  --rule="shop.example.com/api*=api:8080" \
  --rule="shop.example.com/*=web:80"
kubectl create ingress secure --class=nginx --rule="shop.example.com/*=web:80,tls=shop-tls"
```

- The rule format is `host/path=service:port[,tls=secret]`.
- A path ending in `*` gives `pathType: Prefix`. Check the output with `--dry-run=client -o yaml`.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  ingressClassName: nginx
  tls:
  - hosts: ["shop.example.com"]
    secretName: shop-tls
  rules:
  - host: shop.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api
            port:
              number: 8080
```

![Requests for shop.example.com go to the api or web Service depending on the path.](/diagrams/en/ckad-w4-ingress-routing.svg)

## Path types

| pathType | Matching |
|---|---|
| `Exact` | the whole path, case-sensitive; `/foo` does not match `/foo/` |
| `Prefix` | element by element split on `/`; `/aaa` matches `/aaa/bbb`, not `/aaab` |
| `ImplementationSpecific` | decided by the controller |

- With several matches the longest path wins; on a tie `Exact` beats `Prefix`.
- `defaultBackend` takes requests that match no rule.
- Controller-specific behaviour such as rewrites is configured through annotations, which differ per controller.

## TLS

```bash
kubectl create secret tls shop-tls --cert=tls.crt --key=tls.key
```

- The Ingress terminates TLS on port 443; traffic to the backend is plain unless the controller is configured otherwise.
- Hosts in `tls` must match hosts in `rules`.

## Troubleshooting order

1. `kubectl get ingress` — is there a class and an address?
2. `kubectl describe ingress` — backends and events.
3. `kubectl get svc` and EndpointSlices — does the backend work on its own?
4. `curl -H "Host: shop.example.com" http://ADDRESS/path` — test without DNS.
5. Controller logs.

| Response | Likely cause |
|---|---|
| 404 from the controller | host or path does not match |
| 502 or 503 | Service has no ready endpoints or wrong port |
| no address | wrong or missing class, controller absent |

## Several hosts and a default backend

```yaml
spec:
  ingressClassName: nginx
  defaultBackend:
    service:
      name: fallback
      port:
        number: 80
  rules:
  - host: a.example.com
    http:
      paths:
      - {path: /, pathType: Prefix, backend: {service: {name: a, port: {number: 80}}}}
  - host: b.example.com
    http:
      paths:
      - {path: /, pathType: Prefix, backend: {service: {name: b, port: {name: http}}}}
```

- A backend port is given either as `number` or as `name` of a Service port.
- Backend Services must be in the Ingress's namespace.
- A wildcard host such as `*.example.com` covers exactly one label.

## Ingress and Gateway API

| Ingress | Gateway API counterpart |
|---|---|
| IngressClass | GatewayClass |
| listener settings (ports, TLS) | Gateway |
| rules | HTTPRoute |

- Gateway API resources use the group `gateway.networking.k8s.io` and are installed as CRDs. Check with `kubectl get crd` whether a cluster has them.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/concepts/services-networking/ingress/

### Task 1 — Path routing

In namespace `shop`, send `store.example.com/api` to Service `api:8080` and everything else on that host to `web:80`.

Solution:

```bash
kubectl -n shop create ingress store --class=nginx \
  --rule="store.example.com/api*=api:8080" \
  --rule="store.example.com/*=web:80"
```

Verify:

```bash
kubectl -n shop describe ingress store
curl -H "Host: store.example.com" http://ADDRESS/api
```

### Task 2 — Add TLS

Secure the same host with the certificate files `tls.crt` and `tls.key`.

Solution:

```bash
kubectl -n shop create secret tls store-tls --cert=tls.crt --key=tls.key
kubectl -n shop edit ingress store
```

```yaml
spec:
  tls:
  - hosts: ["store.example.com"]
    secretName: store-tls
```

Verify:

```bash
curl -k --resolve store.example.com:443:ADDRESS https://store.example.com/
```

### Task 3 — Fix a broken backend

An Ingress returns 503.

Solution:

```bash
kubectl -n shop describe ingress store
kubectl -n shop get svc
kubectl -n shop get endpointslices
```

Correct the backend service name or port in the Ingress, or the Service selector.

Verify:

```bash
curl -I -H "Host: store.example.com" http://ADDRESS/
```

### Task 4 — Set a default IngressClass

Make the existing class `nginx` the cluster default, then create an Ingress without `--class` and confirm which class it received.

Solution:

```bash
kubectl annotate ingressclass nginx ingressclass.kubernetes.io/is-default-class=true
kubectl create ingress plain --rule="plain.example.com/*=web:80"
```

Verify:

```bash
kubectl get ingress plain -o jsonpath='{.spec.ingressClassName}'
```

Keep only one default. With more than one, creating an Ingress without a class is refused.

## 📖 Glossary

- **Ingress** : An object with HTTP routing rules from outside the cluster to Services.
- **Ingress controller** : The program that implements those rules.
- **IngressClass** : The object naming which controller handles an Ingress.
- **pathType** : The rule for comparing a request path with the configured path.
- **default backend** : The destination for requests that match no rule.
- **TLS termination** : Decrypting HTTPS at the edge before forwarding.
- **Gateway API** : The newer set of routing resources recommended over Ingress.
- **SNI** : The TLS extension that sends the host name so the right certificate is chosen.

## 📝 Practice Questions

**Question 1.** You apply a valid Ingress, but it never gets an address and no traffic flows. What should you check first?

A) Whether a controller for the Ingress's class is installed  
B) Whether the backend Service is of type LoadBalancer  
C) Whether every Pod declares a `containerPort` of 80  
D) Whether the Ingress and the controller share one namespace  

**Answer: A**  
Explanation: Without a controller watching the class, the object is only stored data. A ClusterIP backend is fine, `containerPort` is informational, and controllers normally run in their own namespace.

---

**Question 2.** With `path: /app` and `pathType: Prefix`, which request is not matched?

A) `/app`  
B) `/app/`  
C) `/app/settings`  
D) `/application`  

**Answer: D**  
Explanation: Prefix matching compares path elements split by `/`. `application` is a different element from `app`.

---

**Question 3.** Where must the Secret referenced by an Ingress's `tls` section be?

A) In the namespace where the controller runs  
B) In the same namespace as the Ingress  
C) In `kube-system`, with a cluster-wide label  
D) In any namespace, referenced as `namespace/name`  

**Answer: B**  
Explanation: `secretName` is looked up in the Ingress's namespace. The API has no namespaced form for it.

---

**Question 4.** Which command creates an Ingress that routes all paths of `a.example.com` to Service `web` port 80 with prefix matching?

A) `kubectl expose ingress web --host=a.example.com --port=80`  
B) `kubectl create ingress web --host=a.example.com --service=web:80`  
C) `kubectl create ingress web --rule="a.example.com/*=web:80"`  
D) `kubectl create rule web --ingress=a.example.com --backend=web:80`  

**Answer: C**  
Explanation: Ingresses are created with `--rule` in `host/path=service:port` form, and the trailing `*` yields `Prefix`. The other commands or flags do not exist.

---

**Question 5.** An Ingress returns 503 for one path while the controller itself responds. What is the best next check?

A) The DNS record of the public host name  
B) The IngressClass annotation that marks the default  
C) The certificate expiry date in the TLS Secret  
D) The backend Service's ready endpoints and port  

**Answer: D**  
Explanation: 503 at the proxy usually means there is no usable backend. DNS and certificates fail before or differently, and the request already reached the controller.
