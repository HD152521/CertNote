# Day 1 - Pod-to-Pod Encryption with Cilium and Istio

## 📌 Key Takeaways

- A NetworkPolicy decides **who may talk**; it does not encrypt anything. Encryption is a separate layer.
- Cilium offers transparent encryption with **WireGuard** or **IPsec**, turned on in the Cilium configuration with no application changes.
- Istio encrypts with **mutual TLS (mTLS)**; a `PeerAuthentication` in `STRICT` mode rejects plaintext.
- Always **prove** encryption: check agent status, capture packets, or send a plaintext request that must fail.

## Why in-cluster encryption matters

- By default, Pod traffic crosses the node network in plaintext unless the application uses TLS itself.
- Anyone who can capture packets on a node or on the wire between nodes can read it.
- Microservice vulnerability minimization (20% of CKS) includes Pod-to-Pod encryption with Cilium and Istio.

| Approach | Where it happens | App change | Identity check |
|---|---|---|---|
| Cilium WireGuard / IPsec | Node level, Linux kernel | None | Nodes hold the keys |
| Istio sidecar mTLS | Envoy proxy inside each Pod | None (restart to inject) | Per workload certificate |
| Istio ambient mTLS | `ztunnel` on each node | None, no sidecar | Per workload certificate |
| Application TLS | Inside the app | Yes | Whatever the app implements |

## Cilium transparent encryption

![The inter-node leg Cilium encrypts versus the proxy-to-proxy leg Istio sidecar mTLS encrypts](/diagrams/en/cks-w3-cilium-vs-istio-encryption.svg)

### WireGuard

WireGuard generates node key pairs automatically, so it is the quickest option.

```bash
helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true \
  --set encryption.type=wireguard

kubectl -n kube-system rollout restart daemonset/cilium
kubectl -n kube-system rollout status daemonset/cilium
```

Verify from a Cilium agent Pod:

```bash
kubectl -n kube-system exec ds/cilium -- cilium-dbg status | grep Encryption
kubectl -n kube-system exec ds/cilium -- cilium-dbg encrypt status
```

Points to remember from the Cilium documentation:

- UDP port **51871** must be open between nodes.
- Traffic between two Pods on the **same node** is not encrypted.
- By default only Pod-to-Pod traffic is encrypted. `encryption.nodeEncryption=true` extends it to node traffic (documented as beta).
- To see traffic on the tunnel device, run `tcpdump -n -i cilium_wg0` where `tcpdump` is available.

### IPsec

IPsec needs a pre-shared key stored in a Secret named `cilium-ipsec-keys` in the Cilium namespace.

```bash
kubectl create -n kube-system secret generic cilium-ipsec-keys \
  --from-literal=keys="3+ rfc4106(gcm(aes)) $(dd if=/dev/urandom count=20 bs=1 2>/dev/null | xxd -p -c 64) 128"

helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true \
  --set encryption.type=ipsec
```

- The first field of the key is the key ID. It runs from 1 to 15 and is incremented on rotation.
- On the wire, IPsec traffic appears as **ESP** packets (`tcpdump -n -i eth0 esp`, or the tunnel interface in tunnel mode).
- Create the Secret **before** enabling IPsec, otherwise the agents cannot load keys.

### Mutual authentication is not encryption

Cilium also has **mutual authentication** (beta), requested per rule in a `CiliumNetworkPolicy`. It verifies workload identity with SPIFFE/SPIRE. It does not replace WireGuard or IPsec for confidentiality.

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: api-mutual-auth
  namespace: shop
spec:
  endpointSelector:
    matchLabels:
      app: api
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: web
      authentication:
        mode: "required"
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
```

It needs the Helm values `authentication.enabled=true` and `authentication.mutual.spire.enabled=true` (plus `authentication.mutual.spire.install.enabled=true` for the bundled SPIRE).

## Istio mutual TLS

### Joining the mesh

| Mode | Namespace label | After labeling |
|---|---|---|
| Sidecar | `istio-injection=enabled` | Restart workloads so the proxy is injected |
| Ambient | `istio.io/dataplane-mode=ambient` | No restart, no sidecar; `ztunnel` handles mTLS |

### PeerAuthentication modes

| Mode | Behavior |
|---|---|
| `STRICT` | Only mTLS is accepted |
| `PERMISSIVE` | Both mTLS and plaintext are accepted |
| `DISABLE` | No mTLS (not supported in ambient mode) |
| `UNSET` | Inherits from the parent; with no parent, behaves like permissive |

The scope depends on where the policy lives and whether it has a selector:

- Mesh-wide: in the root namespace (usually `istio-system`), no selector.
- Namespace-wide: in that namespace, no selector.
- Workload: with `spec.selector`. The narrowest matching policy wins.

![Branch showing a plaintext request accepted in PERMISSIVE and cut in STRICT](/diagrams/en/cks-w3-peer-auth-mode.svg)

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: payments
spec:
  mtls:
    mode: STRICT
```

`portLevelMtls` sets a different mode for one **workload port** (not the Service port) and requires a selector.

### Proving it works

- From a Pod **outside** the mesh, `curl` a meshed Service: with `STRICT` the connection is reset.
- In ambient mode, `istioctl ztunnel-config workloads` shows `HBONE` in the protocol column for meshed workloads.
- `kubectl get pod -n payments` shows an extra ready container (`2/2`) in the usual single-container app with a sidecar.

## Hands-on Tasks

Allowed docs for these: docs.cilium.io and istio.io/latest/docs.

**Task 1.** Namespace `payments` must accept only mTLS traffic. The app Deployments are already running without sidecars.

**Solution**

```bash
kubectl label namespace payments istio-injection=enabled
kubectl -n payments rollout restart deployment

cat <<'EOF' | kubectl apply -f -
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: payments
spec:
  mtls:
    mode: STRICT
EOF
```

**Verify**

```bash
kubectl -n payments get pod
kubectl -n default run probe --rm -it --restart=Never --image=curlimages/curl -- \
  curl -sS -m 5 http://api.payments:8080
```

The Pods show the sidecar, and the plaintext request from `default` fails.

**Task 2.** Enable WireGuard encryption in Cilium and save the encryption status to `/opt/course/1/status.txt`.

**Solution**

```bash
helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true --set encryption.type=wireguard
kubectl -n kube-system rollout restart ds/cilium
kubectl -n kube-system rollout status ds/cilium
kubectl -n kube-system exec ds/cilium -- cilium-dbg encrypt status > /opt/course/1/status.txt
```

**Verify**

```bash
cat /opt/course/1/status.txt
```

The status must name WireGuard. In a real cluster, pin the chart to the installed version with `--version` so the upgrade does not change releases.

**Task 3.** In namespace `shop`, Pods `app=api` must accept port 8080 only from `app=web`, and the peer must be mutually authenticated.

**Solution:** apply the `CiliumNetworkPolicy` shown above.

**Verify**

```bash
kubectl -n shop get ciliumnetworkpolicy api-mutual-auth -o yaml
kubectl -n shop exec deploy/web -- curl -sS -m 5 http://api:8080
```

Tomorrow we shrink what runs inside the container: minimal base images and SBOMs.

## 📖 Glossary

- **Transparent encryption** : Encryption done by the network layer, so applications do not need to change.
- **WireGuard** : A compact VPN protocol built into the Linux kernel; Cilium can manage its keys for you.
- **IPsec** : A long-established protocol suite that encrypts IP packets; its encrypted packets show up as ESP.
- **mTLS** : TLS where both sides present certificates, so each end knows who the other is.
- **PeerAuthentication** : The Istio resource that says whether a workload accepts plaintext, mTLS or both.
- **ztunnel** : The per-node proxy in Istio ambient mode that carries traffic over mTLS.
- **SPIFFE/SPIRE** : A standard and its implementation for giving workloads verifiable identities.

## 📝 Practice Questions

**Question 1.** A security audit finds that traffic between Pods on different nodes is readable on the wire. Which change encrypts it without touching the applications?

A) Add a default-deny NetworkPolicy to every namespace  
B) Enable Cilium transparent encryption with WireGuard  
C) Set `automountServiceAccountToken: false` on the Pods  
D) Switch every Service from `ClusterIP` to a headless Service  

**Answer: B**  
Explanation: Only an encryption feature protects data in transit. A NetworkPolicy limits which connections are allowed but leaves allowed traffic in plaintext, and the other two options do not touch the wire format at all.

---

**Question 2.** Before enabling Cilium IPsec encryption, what must exist?

A) A `ConfigMap` called `wireguard-keys` in each application namespace  
B) A TLS Secret per Service, signed by the cluster CA  
C) A `PeerAuthentication` resource in `kube-system`  
D) A Secret `cilium-ipsec-keys` in the Cilium namespace  

**Answer: D**  
Explanation: IPsec uses a pre-shared key that the agents read from the `cilium-ipsec-keys` Secret. WireGuard generates its own keys, and `PeerAuthentication` belongs to Istio.

---

**Question 3.** After applying `STRICT` mTLS to namespace `orders`, a Pod in a namespace without the mesh can no longer call a service there. What is the reason?

A) Its plaintext connection is rejected by the policy  
B) CoreDNS stops resolving names across mesh boundaries  
C) `STRICT` implies a default-deny NetworkPolicy  
D) The caller's ServiceAccount token was revoked  

**Answer: A**  
Explanation: `STRICT` accepts only mTLS, and a client outside the mesh has no certificate or proxy to speak it. DNS, NetworkPolicy and ServiceAccount tokens are not changed by this resource.

---

**Question 4.** Which label adds namespace `web` to Istio ambient mode?

A) `istio-injection=enabled`  
B) `istio.io/tls-mode=strict`  
C) `istio.io/dataplane-mode=ambient`  
D) `sidecar.istio.io/inject=ambient`  

**Answer: C**  
Explanation: Ambient mode is selected with `istio.io/dataplane-mode=ambient`. `istio-injection=enabled` turns on sidecar injection, and the other two are not valid ways to enable ambient.

---

**Question 5.** You enabled WireGuard, but `tcpdump` shows readable traffic between two Pods scheduled on the same node. What should you conclude?

A) The Cilium agents failed to exchange keys and must be reinstalled  
B) This is expected, because same-node Pod traffic is not encrypted  
C) WireGuard needs a `CiliumNetworkPolicy` per Pod pair before it applies  
D) UDP port 51871 is blocked by a firewall on that node  

**Answer: B**  
Explanation: The Cilium documentation states that packets between Pods on the same node are not encrypted. A blocked port or a key problem would affect traffic between nodes, and no per-pair policy is needed.
