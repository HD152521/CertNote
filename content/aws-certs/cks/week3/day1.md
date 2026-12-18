<!-- layout: steps -->
# Day 1 - Cilium과 Istio를 이용한 Pod 간 암호화

오늘은 Pod 사이의 평문 트래픽을 Cilium과 Istio로 암호화하는 방법과, 켜졌는지 증명하는 법을 본다.

## 1. 클러스터 내부 암호화가 필요한 이유

- 애플리케이션이 직접 TLS를 쓰지 않으면 Pod 트래픽은 기본적으로 평문으로 노드 네트워크를 지난다.
- 노드나 노드 사이 회선에서 패킷을 캡처할 수 있는 사람은 내용을 읽을 수 있다.
- CKS의 마이크로서비스 취약점 최소화 영역(20%)에 Cilium·Istio를 이용한 Pod 간 암호화가 포함된다.

| 방식 | 동작 위치 | 앱 변경 | 신원 확인 |
|---|---|---|---|
| Cilium WireGuard / IPsec | 노드 수준, 리눅스 커널 | 없음 | 키는 노드가 보유 |
| Istio 사이드카 mTLS | 각 Pod 안의 Envoy 프록시 | 없음(주입하려면 재시작) | 워크로드별 인증서 |
| Istio ambient mTLS | 노드마다 있는 `ztunnel` | 없음, 사이드카 없음 | 워크로드별 인증서 |
| 애플리케이션 TLS | 앱 내부 | 필요 | 앱이 구현한 만큼 |

```demo
encrypt-where-cks
```

```check
q: 앱을 고치지 않고 노드 수준에서 암호화하는 것은?
+ Cilium WireGuard
- -애플리케이션 TLS
- -ConfigMap
why: 리눅스 커널에서 동작합니다.
```

## 2. Cilium 투명 암호화

### WireGuard

WireGuard는 노드 키 쌍을 자동으로 만들기 때문에 가장 빠르게 적용할 수 있다.

```bash
helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true \
  --set encryption.type=wireguard

kubectl -n kube-system rollout restart daemonset/cilium
kubectl -n kube-system rollout status daemonset/cilium
```

Cilium 에이전트 Pod에서 확인한다.

```bash
kubectl -n kube-system exec ds/cilium -- cilium-dbg status | grep Encryption
kubectl -n kube-system exec ds/cilium -- cilium-dbg encrypt status
```

Cilium 문서에서 기억할 점은 다음과 같다.

- 노드 사이에 UDP **51871** 포트가 열려 있어야 한다.
- **같은 노드**의 Pod끼리 주고받는 트래픽은 암호화되지 않는다.
- 기본값은 Pod 간 트래픽만 암호화한다. `encryption.nodeEncryption=true`는 노드 트래픽까지 확장한다(문서상 베타).
- 터널 장치의 트래픽은 `tcpdump`가 있는 환경에서 `tcpdump -n -i cilium_wg0`으로 본다.

### IPsec

IPsec은 Cilium 네임스페이스의 `cilium-ipsec-keys` Secret에 저장한 사전 공유 키가 필요하다.

```bash
kubectl create -n kube-system secret generic cilium-ipsec-keys \
  --from-literal=keys="3+ rfc4106(gcm(aes)) $(dd if=/dev/urandom count=20 bs=1 2>/dev/null | xxd -p -c 64) 128"

helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true \
  --set encryption.type=ipsec
```

- 키의 첫 필드는 키 ID다. 1부터 15까지이며 교체할 때 하나씩 올린다.
- 회선에서 IPsec 트래픽은 **ESP** 패킷으로 보인다(`tcpdump -n -i eth0 esp`, 터널 모드면 터널 인터페이스).
- Secret을 **먼저** 만든 뒤 IPsec을 켠다. 순서가 바뀌면 에이전트가 키를 읽지 못한다.

### 상호 인증은 암호화가 아니다

Cilium에는 `CiliumNetworkPolicy` 규칙 단위로 요구하는 **상호 인증(mutual authentication, 베타)** 기능도 있다. SPIFFE/SPIRE로 워크로드 신원을 확인하는 기능이며, 기밀성을 위한 WireGuard·IPsec을 대신하지 않는다.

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

Helm 값 `authentication.enabled=true`, `authentication.mutual.spire.enabled=true`가 필요하다(내장 SPIRE를 쓰면 `authentication.mutual.spire.install.enabled=true`도 설정).

```demo
wireguard-cks
```

```check
q: IPsec을 켜는 올바른 순서는?
- -켠 뒤 Secret 생성
+ 키 Secret을 먼저 만들고 켠다
- -순서는 상관없다
why: 순서가 바뀌면 에이전트가 키를 못 읽습니다.
```

## 3. Istio 상호 TLS

### 메시에 참여시키기

| 모드 | 네임스페이스 라벨 | 라벨 적용 후 |
|---|---|---|
| 사이드카 | `istio-injection=enabled` | 프록시가 주입되도록 워크로드 재시작 |
| ambient | `istio.io/dataplane-mode=ambient` | 재시작·사이드카 없음, `ztunnel`이 mTLS 처리 |

### PeerAuthentication 모드

| 모드 | 동작 |
|---|---|
| `STRICT` | mTLS만 허용 |
| `PERMISSIVE` | mTLS와 평문 모두 허용 |
| `DISABLE` | mTLS 사용 안 함(ambient 모드에서는 지원 안 됨) |
| `UNSET` | 상위 설정 상속, 상위가 없으면 permissive처럼 동작 |

적용 범위는 정책 위치와 셀렉터 유무로 결정된다.

- 메시 전체: 루트 네임스페이스(보통 `istio-system`)에 셀렉터 없이 생성.
- 네임스페이스 전체: 해당 네임스페이스에 셀렉터 없이 생성.
- 워크로드: `spec.selector` 지정. 가장 좁게 일치하는 정책이 우선한다.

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

`portLevelMtls`는 특정 **워크로드 포트**(Service 포트가 아님)에 다른 모드를 지정하며, 셀렉터가 있어야 한다.

### 동작 증명하기

- 메시 **바깥** Pod에서 메시 안의 Service를 `curl`한다. `STRICT`면 연결이 끊긴다.
- ambient 모드에서는 `istioctl ztunnel-config workloads`의 프로토콜 열에 메시 워크로드가 `HBONE`으로 표시된다.
- 컨테이너 하나짜리 앱에 사이드카가 붙으면 `kubectl get pod -n payments`에서 `2/2`로 보인다.

```demo
mtls-mode-cks
```

```check
q: STRICT가 걸렸는지 확인하는 방법은?
+ 메시 밖 Pod에서 curl한다
- -Pod를 삭제한다
- -DNS를 조회한다
why: 연결이 끊기면 강제되고 있습니다.
```

## 정리와 직접 해보기

- NetworkPolicy는 **누가 통신할 수 있는지**만 정한다. 암호화는 하지 않으므로 별도 계층이 필요하다.
- Cilium은 **WireGuard** 또는 **IPsec** 기반의 투명 암호화를 제공하며, 애플리케이션 변경 없이 Cilium 설정으로 켠다.
- Istio는 **mTLS(상호 TLS)**로 암호화하고, `STRICT` 모드의 `PeerAuthentication`은 평문을 거부한다.
- 암호화는 항상 **증명**한다: 에이전트 상태 확인, 패킷 캡처, 또는 실패해야 하는 평문 요청 보내기.

<!-- more -->
### 실습 과제

시험에서 참고할 수 있는 문서: docs.cilium.io, istio.io/latest/docs.

**과제 1.** 네임스페이스 `payments`는 mTLS 트래픽만 받아야 한다. 앱 Deployment는 사이드카 없이 이미 실행 중이다.

**풀이**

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

**확인**

```bash
kubectl -n payments get pod
kubectl -n default run probe --rm -it --restart=Never --image=curlimages/curl -- \
  curl -sS -m 5 http://api.payments:8080
```

Pod에 사이드카가 보이고, `default`에서 보낸 평문 요청은 실패해야 한다.

**과제 2.** Cilium에서 WireGuard 암호화를 켜고 암호화 상태를 `/opt/course/1/status.txt`에 저장하라.

**풀이**

```bash
helm upgrade cilium cilium/cilium -n kube-system --reuse-values \
  --set encryption.enabled=true --set encryption.type=wireguard
kubectl -n kube-system rollout restart ds/cilium
kubectl -n kube-system rollout status ds/cilium
kubectl -n kube-system exec ds/cilium -- cilium-dbg encrypt status > /opt/course/1/status.txt
```

**확인**

```bash
cat /opt/course/1/status.txt
```

상태에 WireGuard가 표시되어야 한다. 실제 클러스터에서는 업그레이드 때 릴리스가 바뀌지 않도록 설치된 버전을 `--version`으로 고정한다.

**과제 3.** 네임스페이스 `shop`에서 `app=api` Pod는 `app=web`에서 오는 8080 포트만 받고, 상대는 상호 인증되어야 한다.

**풀이:** 위의 `CiliumNetworkPolicy`를 적용한다.

**확인**

```bash
kubectl -n shop get ciliumnetworkpolicy api-mutual-auth -o yaml
kubectl -n shop exec deploy/web -- curl -sS -m 5 http://api:8080
```

내일은 컨테이너 안에 들어가는 것 자체를 줄인다. 최소 베이스 이미지와 SBOM을 다룬다.

### 📖 용어

- **투명 암호화** : 네트워크 계층이 알아서 암호화해 애플리케이션을 고칠 필요가 없는 방식.
- **WireGuard** : 리눅스 커널에 내장된 간결한 VPN 프로토콜. Cilium이 키를 대신 관리한다.
- **IPsec** : IP 패킷을 암호화하는 오래된 프로토콜 모음. 암호화된 패킷은 ESP로 보인다.
- **mTLS** : 양쪽이 모두 인증서를 내밀어 서로의 신원을 확인하는 TLS.
- **PeerAuthentication** : 워크로드가 평문·mTLS 중 무엇을 받을지 정하는 Istio 리소스.
- **ztunnel** : Istio ambient 모드에서 노드마다 떠서 트래픽을 mTLS로 실어 나르는 프록시.
- **SPIFFE/SPIRE** : 워크로드에 검증 가능한 신원을 부여하는 표준과 그 구현체.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 보안 감사에서 서로 다른 노드의 Pod 간 트래픽이 회선에서 읽힌다는 지적이 나왔다. 애플리케이션을 고치지 않고 암호화하는 방법은?

A) 모든 네임스페이스에 default-deny NetworkPolicy를 추가한다  
B) Cilium의 WireGuard 투명 암호화를 활성화한다  
C) Pod에 `automountServiceAccountToken: false`를 설정한다  
D) 모든 `ClusterIP` Service를 헤드리스 Service로 바꾼다  

**정답: B**  
해설: 전송 중 데이터는 암호화 기능만 보호할 수 있다. NetworkPolicy는 허용할 연결을 제한할 뿐 허용된 트래픽은 평문 그대로이며, 나머지 두 방법은 회선 위의 형식을 바꾸지 않는다.

---

**문제 2.** Cilium IPsec 암호화를 켜기 전에 반드시 있어야 하는 것은?

A) 애플리케이션 네임스페이스마다 `wireguard-keys`라는 `ConfigMap`  
B) 클러스터 CA가 서명한 Service별 TLS Secret  
C) `kube-system`의 `PeerAuthentication` 리소스  
D) Cilium 네임스페이스의 `cilium-ipsec-keys` Secret  

**정답: D**  
해설: IPsec은 에이전트가 `cilium-ipsec-keys` Secret에서 읽는 사전 공유 키를 사용한다. WireGuard는 키를 직접 생성하고, `PeerAuthentication`은 Istio 리소스다.

---

**문제 3.** 네임스페이스 `orders`에 `STRICT` mTLS를 적용하자 메시가 없는 네임스페이스의 Pod가 더 이상 그 서비스를 호출하지 못한다. 이유는?

A) 그 Pod의 평문 연결을 정책이 거부하기 때문이다  
B) CoreDNS가 메시 경계를 넘는 이름 해석을 멈추기 때문이다  
C) `STRICT`가 default-deny NetworkPolicy를 함께 만들기 때문이다  
D) 호출자의 ServiceAccount 토큰이 폐기되었기 때문이다  

**정답: A**  
해설: `STRICT`는 mTLS만 받는데, 메시 바깥의 클라이언트는 이를 수행할 인증서와 프록시가 없다. 이 리소스는 DNS, NetworkPolicy, ServiceAccount 토큰을 바꾸지 않는다.

---

**문제 4.** 네임스페이스 `web`을 Istio ambient 모드에 추가하는 라벨은?

A) `istio-injection=enabled`  
B) `istio.io/tls-mode=strict`  
C) `istio.io/dataplane-mode=ambient`  
D) `sidecar.istio.io/inject=ambient`  

**정답: C**  
해설: ambient 모드는 `istio.io/dataplane-mode=ambient`로 선택한다. `istio-injection=enabled`는 사이드카 주입을 켜며, 나머지 두 값은 ambient를 켜는 올바른 방법이 아니다.

---

**문제 5.** WireGuard를 켰는데도 같은 노드에 스케줄된 두 Pod 사이 트래픽이 `tcpdump`에서 읽힌다. 올바른 판단은?

A) Cilium 에이전트의 키 교환이 실패했으므로 재설치해야 한다  
B) 같은 노드의 Pod 트래픽은 암호화되지 않으므로 정상이다  
C) Pod 쌍마다 `CiliumNetworkPolicy`를 만들어야 WireGuard가 적용된다  
D) 해당 노드의 방화벽이 UDP 51871 포트를 막고 있다  

**정답: B**  
해설: Cilium 문서는 같은 노드의 Pod 간 패킷은 암호화되지 않는다고 명시한다. 포트 차단이나 키 문제는 노드 간 트래픽에 영향을 주며, Pod 쌍별 정책은 필요하지 않다.
