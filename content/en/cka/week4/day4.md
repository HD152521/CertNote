# Day 4 - Ingress and Gateway API

## 📌 Key Takeaways

- **Ingress** routes HTTP and HTTPS by host and path to Services. It does nothing without an **ingress controller**.
- The Ingress API is stable but **frozen**; the project recommends **Gateway API** for new work.
- Gateway API splits roles: **GatewayClass** (implementation), **Gateway** (listeners), **HTTPRoute** (routing rules).
- Gateway API objects are custom resources. The CRDs and a controller must be installed before they work.

## Ingress

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: example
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
              number: 80
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80
```

![The Ingress controller terminating TLS and routing /api and / to the Pods of each Service](/diagrams/en/cka-w4-ingress-routing.svg)

| pathType | Match |
|---|---|
| `Exact` | The URL path exactly, case sensitive |
| `Prefix` | By path elements: `/api` matches `/api/v1` but not `/apix` |
| `ImplementationSpecific` | Decided by the controller |

- When several paths match, the longest one wins; `Exact` is preferred over `Prefix` on a tie.
- `ingressClassName` picks the controller. An IngressClass annotated `ingressclass.kubernetes.io/is-default-class: "true"` is used when it is omitted.
- The backend Service must be in the **same namespace** as the Ingress, and so must the TLS Secret.
- Annotations are controller specific. The widely used community `ingress-nginx` controller was retired in March 2026, so do not choose it for new clusters.

```bash
kubectl get ingressclass
kubectl create ingress shop --class=example --rule="shop.example.com/api*=api:80" --rule="shop.example.com/*=web:80"
kubectl create secret tls shop-tls --cert=tls.crt --key=tls.key
```

In `--rule`, a trailing `*` produces `pathType: Prefix`; without it the path is `Exact`. Add `,tls=shop-tls` to a rule to enable TLS.

## Gateway API

| Object | Owner | Describes |
|---|---|---|
| `GatewayClass` | Infrastructure provider | Which controller handles gateways; cluster scoped |
| `Gateway` | Cluster operator | Listeners: ports, protocols, TLS, who may attach |
| `HTTPRoute` | Application developer | Hosts, matches, filters, backends |

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web-gw
  namespace: infra
spec:
  gatewayClassName: example-class
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: shop.example.com
    tls:
      mode: Terminate
      certificateRefs:
      - name: shop-tls
    allowedRoutes:
      namespaces:
        from: All
```

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
  namespace: app
spec:
  parentRefs:
  - name: web-gw
    namespace: infra
  hostnames: ["shop.example.com"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /api
    backendRefs:
    - name: api
      port: 80
  - backendRefs:
    - name: web-v1
      port: 80
      weight: 90
    - name: web-v2
      port: 80
      weight: 10
```

- `allowedRoutes.namespaces.from` is `Same` (default), `All`, or `Selector`.
- `weight` splits traffic, which is how a canary is expressed.
- A route that refers to a Service in another namespace needs a `ReferenceGrant` in the Service's namespace.
- Filters such as `RequestRedirect` and `RequestHeaderModifier` cover what Ingress left to annotations.

![Gateway API request path: Gateway, HTTPRoute, Service, Pod](/diagrams/en/cka-w4-gateway-path.svg)

### Checking Status

```bash
kubectl get gatewayclass
kubectl get gateway -A
kubectl describe gateway web-gw -n infra
kubectl describe httproute shop -n app
```

| Condition | On | Meaning when false |
|---|---|---|
| `Accepted` | Gateway, route | The controller or listener refused it |
| `Programmed` | Gateway | Configuration is not yet live in the data plane |
| `ResolvedRefs` | Route | A backend or certificate reference cannot be resolved |

## Ingress to Gateway Mapping

| Ingress | Gateway API |
|---|---|
| `ingressClassName` | `gatewayClassName` |
| `tls` section | Listener `tls.certificateRefs` |
| `rules[].host` | `hostnames` and listener `hostname` |
| `paths[].pathType: Prefix` | `matches[].path.type: PathPrefix` |
| `backend.service` | `backendRefs` |

## Troubleshooting

1. Is a controller running, and does the class name match it?
2. Does the object have an address and healthy conditions?
3. Do the backend Services have ready endpoints?
4. Does your test send the right `Host` header? `curl -H "Host: shop.example.com" http://<address>/api`
5. A 404 usually means no rule matched; a 503 usually means no ready backend.

## Filters on a Route

```yaml
rules:
- matches:
  - path:
      type: PathPrefix
      value: /old
  filters:
  - type: RequestRedirect
    requestRedirect:
      scheme: https
      statusCode: 301
- matches:
  - headers:
    - name: x-env
      value: beta
  filters:
  - type: RequestHeaderModifier
    requestHeaderModifier:
      add:
      - name: x-routed-by
        value: gateway
  backendRefs:
  - name: web-beta
    port: 80
```

- A redirect rule needs no `backendRefs`, because the gateway answers the request itself.
- Header, query parameter, and method matches live next to the path match. Conditions inside one `matches` entry are combined with AND; separate entries with OR.

### Creating the TLS Secret

```bash
openssl req -x509 -nodes -newkey rsa:2048 -days 30 -keyout tls.key -out tls.crt -subj "/CN=shop.example.com"
kubectl create secret tls shop-tls -n infra --cert=tls.crt --key=tls.key
```

Put the Secret in the Gateway's namespace. A Secret in another namespace also needs a `ReferenceGrant` there, or the listener reports an unresolved reference.

## Hands-on Tasks

Exam docs to search: "Ingress" on kubernetes.io/docs; "HTTP routing" and "TLS" guides on gateway-api.sigs.k8s.io.

### Task 1: Path-based Ingress

Route `/app` to Service `app` and `/docs` to Service `docs` on host `site.local`.

```bash
kubectl create ingress site --class=example \
  --rule="site.local/app*=app:80" \
  --rule="site.local/docs*=docs:80"
kubectl describe ingress site
```

### Task 2: Gateway and route

Create Gateway `gw` with an HTTP listener on port 80 using class `example-class`, and HTTPRoute `web` sending everything to Service `web`.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: gw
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
  name: web
spec:
  parentRefs:
  - name: gw
  rules:
  - backendRefs:
    - name: web
      port: 80
```

```bash
kubectl apply -f gw.yaml
kubectl get gateway gw
kubectl describe httproute web
```

### Task 3: Canary weights

Send 20% of traffic to `web-v2`: set `weight: 80` on `web-v1` and `weight: 20` on `web-v2`, then confirm with `kubectl get httproute web -o yaml`.

### Task 4: Terminate TLS on an Ingress

Host `secure.local` must be served over HTTPS by Service `web`, using certificate files that are already on disk.

```bash
kubectl create secret tls secure-tls --cert=tls.crt --key=tls.key
kubectl create ingress secure --class=example --rule="secure.local/*=web:80,tls=secure-tls"
kubectl describe ingress secure
curl -k --resolve secure.local:443:<address> https://secure.local/
```

The `describe` output should show the Secret under TLS. `--resolve` lets you test the host name without changing DNS.

## 📖 Glossary

- **Ingress controller** : The software that actually implements Ingress rules.
- **GatewayClass** : A template naming the controller behind a Gateway.
- **Gateway** : A traffic entry point with listeners.
- **HTTPRoute** : Rules that send HTTP requests to backends.
- **Listener** : A port and protocol on which a Gateway accepts traffic.
- **TLS termination** : Decrypting HTTPS at the entry point.
- **ReferenceGrant** : Permission for a reference across namespaces.

## 📝 Practice Questions

**Question 1.** An Ingress was created but gets no address and no traffic. Which should you check first?

A) Whether an ingress controller for its class is installed and running  
B) Whether the Ingress has `apiVersion: v1`  
C) Whether the backend Pods of the Service were started with `hostNetwork: true` set  
D) Whether a PersistentVolume exists  

**Answer: A**  
Explanation: The Ingress object is only a specification. Without a matching controller nothing acts on it.

---

**Question 2.** With `pathType: Prefix` and `path: /shop`, which request does not match?

A) `/shop`  
B) `/shop/`  
C) `/shopping`  
D) `/shop/cart`  

**Answer: C**  
Explanation: Prefix matching works on whole path elements, so `shopping` is a different element.

---

**Question 3.** In Gateway API, which object defines the port, protocol, and TLS certificate?

A) `HTTPRoute`  
B) `GatewayClass`  
C) `ReferenceGrant`  
D) `Gateway`  

**Answer: D**  
Explanation: Listeners on a Gateway carry these settings. Routes describe matching and backends.

---

**Question 4.** An HTTPRoute in namespace `app` attaches to a Gateway in `infra`, but is not accepted. The Gateway has no `allowedRoutes` set. Why?

A) An HTTPRoute can never attach to a Gateway that lives in another namespace  
B) The default allows routes only from the Gateway's own namespace  
C) The route needs an Ingress as well  
D) `GatewayClass` must be namespaced  

**Answer: B**  
Explanation: The default `from` value is `Same`. Set `All` or a selector on the listener to permit other namespaces.

---

**Question 5.** How do you send 10% of requests to a new version with Gateway API?

A) Set `replicas: 10` on the Gateway  
B) Add two Ingress objects with the same host  
C) Use `weight` values on two `backendRefs`  
D) Put a `percentage` annotation on the Service  

**Answer: C**  
Explanation: Weighted `backendRefs` split traffic proportionally. The other options are not traffic-splitting features.
