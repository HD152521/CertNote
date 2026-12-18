<!-- layout: steps -->
# Day 1 - 클러스터 제한용 NetworkPolicy와 노드 메타데이터 보호

오늘은 NetworkPolicy가 격리를 만드는 방식을 보고, 노드 메타데이터 주소를 막는 법을 익힌다.

## 1. CKS의 출발점

CKS는 실제 클러스터에서 15~20개 과제를 2시간 동안 푸는 실기 시험이다(Kubernetes v1.37). 합격선은 67%이고 CKA에 먼저 합격해야 응시할 수 있다. 첫 영역인 Cluster Setup(15%)은 네트워크 접근 제한, 설정 벤치마크, Ingress TLS, 노드 메타데이터 보호, 바이너리 검증을 다룬다.

| 영역 | 비중 |
|---|---|
| Minimize Microservice Vulnerabilities | 20% |
| Supply Chain Security | 20% |
| Monitoring, Logging and Runtime Security | 20% |
| Cluster Setup | 15% |
| Cluster Hardening | 15% |
| System Hardening | 10% |

## 2. NetworkPolicy 격리가 동작하는 방식

- 어떤 정책도 특정 방향에 대해 선택하지 않은 Pod는 그 방향에서 **비격리** 상태다.
- `Ingress` 격리와 `Egress` 격리는 별개다. 수신만 선택하면 송신은 그대로 열려 있다.
- 연결은 출발지의 egress와 목적지의 ingress가 **둘 다** 허용해야 성립한다.
- 빈 `podSelector: {}`는 정책이 속한 네임스페이스의 모든 Pod를 선택한다.
- NetworkPolicy는 네임스페이스 단위 객체다. 기본 API에는 클러스터 전체용 NetworkPolicy가 없으므로 "클러스터 수준 제한"은 네임스페이스마다 기준 정책을 적용하는 것이다.
- Pod와 그 Pod가 실행 중인 노드 사이의 트래픽은 항상 허용된다.

| 필드 | 역할 |
|---|---|
| `spec.podSelector` | 정책이 보호할 Pod |
| `spec.policyTypes` | `Ingress`, `Egress` 또는 둘 다 |
| `ingress[].from` / `egress[].to` | 상대: `podSelector`, `namespaceSelector`, `ipBlock` |
| `ports[]` | `protocol`, `port`, 선택 항목 `endPort` |

```demo
isolation-cks
```

```check
q: A의 egress는 허용, B의 ingress는 거부면?
- -연결된다
+ 연결되지 않는다
- -DNS만 연결된다
why: 양쪽이 모두 허용해야 합니다.
```

## 3. 기본 거부부터

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
```

- 두 방향을 모두 적고 규칙이 없으면 네임스페이스가 양방향으로 닫힌다.
- egress를 거부하면 DNS도 막힌다. 53번 포트를 **UDP와 TCP 모두** 허용해야 한다.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Egress
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
    ports:
    - protocol: UDP
      port: 53
    - protocol: TCP
      port: 53
```

`kubernetes.io/metadata.name` 레이블은 모든 네임스페이스에 자동으로 붙는다. 직접 레이블을 달지 않고도 이름으로 네임스페이스를 고를 수 있다.

```demo
default-deny-cks
```

```check
q: egress를 거부한 뒤 DNS를 열려면?
- -UDP 53만
+ UDP와 TCP 53 모두
- -TCP 443
why: DNS는 두 프로토콜을 모두 씁니다.
```

## 4. AND와 OR

```yaml
# AND: team=a 네임스페이스 안에 있으면서 role=client 인 Pod
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
    podSelector:
      matchLabels:
        role: client
```

```yaml
# OR: team=a 네임스페이스의 모든 Pod, 또는 이 네임스페이스의 role=client Pod
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
  - podSelector:
      matchLabels:
        role: client
```

> ⚠️ **함정**: 대시 하나가 늘면 좁은 규칙이 넓은 규칙으로 바뀐다. `kubectl describe netpol`로 해석된 상대를 확인한다.

```demo
and-or-cks
```

## 5. 노드 메타데이터 보호

- 클라우드 인스턴스는 보통 `169.254.169.254`에서 메타데이터 서비스를 제공한다. 노드 자격 증명이 나올 수 있어, 침해된 Pod가 클라우드 API에 접근하는 통로가 될 수 있다.
- Kubernetes는 기본으로 이 주소를 막지 않는다.
- 정책은 허용만 하므로 "메타데이터만 빼고 전부"를 `ipBlock.except`로 표현한다.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-metadata
  namespace: prod
spec:
  podSelector: {}
  policyTypes:
  - Egress
  egress:
  - to:
    - ipBlock:
        cidr: 0.0.0.0/0
        except:
        - 169.254.169.254/32
```

- 정책이 더해진다는 점이 중요하다. 같은 Pod에 메타데이터 주소를 허용하는 다른 egress 정책이 있으면 접근이 가능하다.
- 이 정책은 나머지 송신을 전부 연다. 송신을 좁게 관리해야 하는 네임스페이스에는 넣지 않고, 그 주소를 허용하지 않는 것으로 충분하다.
- 메타데이터가 정말 필요한 Pod에는 레이블을 달고 별도의 좁은 허용 정책을 둔 뒤 넓은 정책 대상에서 뺀다.

```demo
metadata-block-cks
```

```check
q: NetworkPolicy로 메타데이터 주소만 막는 방법은?
- -deny 규칙을 쓴다
+ ipBlock.except를 쓴다
- -port를 0으로 둔다
why: 정책에는 허용 규칙만 있습니다.
```

## 정리와 직접 해보기

- 기본 상태에서는 모든 Pod가 서로 통신한다. NetworkPolicy는 선택한 Pod만, `policyTypes`에 적은 방향만 격리한다.
- 정책은 허용 목록이고 서로 더해진다. 거부 규칙이 없으므로 기본 거부를 먼저 깔고 예외를 추가한다.
- 같은 `from`/`to` 항목 안의 조건은 AND, 대시로 나뉜 항목끼리는 OR다.
- 클라우드 메타데이터 주소 `169.254.169.254`는 egress `ipBlock`과 `except`로 막는다.
- CNI 플러그인이 적용하지 않으면 정책은 아무 효과가 없으므로 실제 연결로 확인한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Network Policies"(Concepts, Services, Load Balancing, and Networking).

### 과제 1. 네임스페이스를 닫고 DNS만 살리기

네임스페이스 `payments`에서 ingress와 egress를 모두 거부한 뒤 DNS 조회를 허용한다.

**풀이**

```bash
kubectl create ns payments
# 위 default-deny-all, allow-dns 를 namespace: payments 로 작성
kubectl apply -f deny.yaml -f dns.yaml
```

**검증**

```bash
kubectl -n payments get netpol
kubectl -n payments run t --rm -it --restart=Never --image=busybox:1.36 -- nslookup kubernetes.default
kubectl -n payments run t2 --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://example.com
```

조회는 성공하고 HTTP 요청은 시간 초과가 난다.

### 과제 2. 프런트엔드만 API에 접근하게 하기

네임스페이스 `shop`에서 `app=api` Pod는 `app=web` Pod의 TCP 8080만 받는다.

**풀이**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-web
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
```

**검증**

```bash
kubectl -n shop describe netpol api-from-web
kubectl -n shop exec deploy/web -- wget -T 3 -qO- http://api:8080
kubectl -n shop run x --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://api:8080
```

### 과제 3. 메타데이터 서비스 차단

네임스페이스 `prod`에 `deny-metadata`를 적용하고 확인한다.

**풀이**: 위 매니페스트를 `meta.yaml`로 저장한 뒤 `kubectl apply -f meta.yaml`.

**검증**

```bash
kubectl -n prod run m --rm -it --restart=Never --image=busybox:1.36 -- wget -T 3 -qO- http://169.254.169.254/
```

시간 초과가 정상이다. 클라우드 메타데이터가 없는 클러스터에서는 정책 없이도 실패하므로 `kubectl -n prod describe netpol deny-metadata`로 함께 확인한다.

내일은 CIS 벤치마크, Ingress TLS, 바이너리 검증을 다룬다.

### 📖 용어

- **NetworkPolicy** : 선택한 Pod로 들어오고 나가는 특정 트래픽을 허용하는 네임스페이스 객체.
- **격리(isolation)** : 정책이 허용한 트래픽만 통하는 Pod의 상태.
- **기본 거부(default deny)** : 모든 Pod를 선택하고 규칙을 두지 않는 정책.
- **ipBlock** : CIDR 범위로 상대를 지정하는 항목. `except`로 일부를 뺄 수 있다.
- **namespaceSelector** : 네임스페이스 레이블로 상대를 고르는 selector.
- **메타데이터 서비스** : 인스턴스 정보와 자격 증명을 주는 클라우드의 노드 로컬 엔드포인트.
- **CNI 플러그인** : 정책을 실제로 적용하는 네트워크 구성 요소.
- **Egress** : Pod에서 밖으로 나가는 트래픽.
<!-- /more -->

## 📝 연습 문제

**문제 1.** NetworkPolicy가 없는 네임스페이스에 `podSelector: {}`, `policyTypes: [Ingress]`이고 규칙이 없는 정책을 추가하면?

A) 네임스페이스 Pod의 수신과 송신 트래픽이 모두 차단된다  
B) 네임스페이스의 모든 Pod로 들어오는 트래픽이 차단되고 송신은 열려 있다  
C) ingress 규칙을 하나 이상 작성하기 전에는 어떤 Pod에도 아무 변화가 없다  
D) 클러스터 전체의 모든 Pod로 들어오는 트래픽이 차단된다  

**정답: B**  
해설: 적은 방향만, 정책이 속한 네임스페이스의 Pod만 격리된다. 빈 선택자에 규칙이 없으면 수신이 하나도 허용되지 않는다.

---

**문제 2.** egress 기본 거부를 적용한 뒤 애플리케이션에서 이름 해석 실패가 보고된다. 올바른 조치는?

A) kube-system 네임스페이스에 TCP 443 ingress 규칙을 추가한다  
B) 클러스터의 모든 정책에서 `policyTypes`의 `Egress`를 제거한다  
C) 영향받는 Pod마다 `dnsPolicy: None`을 설정한다  
D) kube-system으로 가는 53번 포트를 UDP와 TCP로 허용한다  

**정답: D**  
해설: egress 격리가 DNS 질의를 막는다. DNS Pod로 가는 53번만 허용하면 나머지는 닫은 채 해석이 복구된다.

---

**문제 3.** `from` 항목 하나에 대시를 추가하지 않고 `namespaceSelector`와 `podSelector`를 함께 적었다. 허용되는 상대는?

A) 네임스페이스 선택자에 맞는 네임스페이스 안의, Pod 선택자에 맞는 Pod만  
B) 맞는 네임스페이스의 모든 Pod와 정책 네임스페이스의 맞는 Pod  
C) 네임스페이스에 어떤 레이블이 붙었는지와 무관하게 모든 네임스페이스의 맞는 Pod  
D) 두 선택자는 한 항목에 함께 쓸 수 없으므로 아무것도 허용되지 않는다  

**정답: A**  
해설: 한 항목 안의 필드는 AND로 결합한다. 항목을 두 개로 나누면 OR가 된다.

---

**문제 4.** 다른 송신은 열어 둔 채 클라우드 메타데이터 주소만 막는 방법은?

A) `policyTypes: [Egress]`에 `169.254.169.254/32`에 대한 `Deny` 동작 규칙을 둔 정책  
B) `policyTypes: [Ingress]`에 메타데이터 주소의 `ipBlock`을 둔 정책  
C) `0.0.0.0/0` egress `ipBlock`에 `except`로 `169.254.169.254/32`를 지정  
D) 선택자 없는 Service가 메타데이터 주소를 가리키게 만드는 방법  

**정답: C**  
해설: NetworkPolicy에는 거부 규칙이 없으므로 허용 범위에서 `except`로 도려낸다. 막아야 하는 것은 송신 트래픽이다.

---

**문제 5.** 올바르게 보이는 정책이 트래픽에 아무 영향을 주지 않는다. 가장 먼저 확인할 것은?

A) 정책 생성 후 Pod를 재시작했는지  
B) 사용 중인 CNI 플러그인이 NetworkPolicy 적용을 지원하는지  
C) 정책을 kube-system 네임스페이스에도 복사했는지  
D) API 서버에서 `NetworkPolicy`가 알파 그룹에 있는지  

**정답: B**  
해설: 적용하는 주체가 없어도 API는 정책을 받아들인다. 적용은 CNI 플러그인의 몫이며 Pod 재시작은 필요 없다.
