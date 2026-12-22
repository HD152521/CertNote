<!-- layout: steps -->
# Day 3 - NetworkPolicy

오늘은 Pod 사이의 통신을 막고 열어 주는 NetworkPolicy를, 들여쓰기 하나의 차이까지 본다.

## 1. 구조

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow
  namespace: shop
spec:
  podSelector:             # 보호 대상 Pod
    matchLabels:
      app: api
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
```

- `kubectl create networkpolicy` 명령은 없다. 문서의 예제를 복사한다.
- `podSelector: {}`는 네임스페이스의 모든 Pod를 선택한다.
- `port`는 Service 포트가 아니라 목적지 Pod의 포트다.
- `ports`만 있고 `from`이 없는 규칙은 그 포트를 모든 출처에 허용한다.

```check
q: 규칙의 port는 무엇의 포트인가?
- -Service 포트
+ 목적지 Pod의 포트
- -노드 포트
why: 정책은 Pod 트래픽에 적용됩니다.
```

## 2. AND와 OR

```yaml
# OR: 목록 항목 두 개
- from:
  - namespaceSelector: {matchLabels: {env: prod}}
  - podSelector: {matchLabels: {app: web}}

# AND: 셀렉터 두 개를 가진 항목 하나
- from:
  - namespaceSelector: {matchLabels: {env: prod}}
    podSelector: {matchLabels: {app: web}}
```

| 상대 지정 | 일치 대상 |
|---|---|
| `podSelector`만 | 정책과 같은 네임스페이스의 Pod |
| `namespaceSelector`만 | 해당 네임스페이스의 모든 Pod |
| 한 항목에 둘 다 | 해당 네임스페이스의 해당 Pod |
| `ipBlock`과 `except` | 주소 범위, 주로 외부 |

- 모든 네임스페이스에는 `kubernetes.io/metadata.name` 레이블이 있다.

```demo
netpol-and-or-ckad
```

```check
q: - namespaceSelector와 podSelector가 한 항목이면?
+ AND
- -OR
- -오류
why: 앞에 -가 따로 있으면 OR입니다.
```

## 3. 기본 차단

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

| 작성 | 의미 |
|---|---|
| `policyTypes: [Ingress]`, `ingress` 없음 | 들어오는 트래픽 전부 차단 |
| `ingress: [{}]` | 들어오는 트래픽 전부 허용 |
| `ingress: []` | 들어오는 트래픽 허용 없음 |

## 4. egress와 DNS

egress를 차단하면 이름 조회도 막힌다. DNS를 명시적으로 허용한다.

```yaml
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
      podSelector:
        matchLabels:
          k8s-app: kube-dns
    ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

```demo
egress-dns-ckad
```

## 5. 시험과 문제 해결

```bash
kubectl get networkpolicy -n shop
kubectl describe networkpolicy api-allow -n shop
kubectl get pods -n shop --show-labels
kubectl -n shop run t --rm -it --restart=Never --image=busybox:1.36 --labels=app=web -- wget -qO- -T 2 http://api:8080
```

- 허용 레이블을 붙인 경우와 붙이지 않은 경우를 각각 시험한다.
- 차단된 연결은 대개 refused가 아니라 timeout이 된다.
- 지문에 정책이 이미 있으면 Pod에 레이블을 붙여 정책이 선택하게 하는 것이 해법일 때가 있다. 새로 쓰기 전에 기존 정책을 읽는다.

## 6. 주소 범위와 포트 범위

```yaml
  egress:
  - to:
    - ipBlock:
        cidr: 10.0.0.0/16
        except: ["10.0.5.0/24"]
    ports:
    - {protocol: TCP, port: 32000, endPort: 32100}
```

- `endPort`는 `port`부터 `endPort`까지를 포함한다. 숫자 `port`와 플러그인 지원이 필요하다.
- `ipBlock`은 같은 항목에서 셀렉터와 함께 쓸 수 없다.

## 7. 주어진 정책 읽기

| 질문 | 볼 곳 |
|---|---|
| 어떤 Pod를 보호하는가 | `spec.podSelector`와 네임스페이스 |
| 어느 방향인가 | `policyTypes` |
| 누구를 허용하는가 | `from`·`to`를 목록 항목 단위로 |
| 어느 포트인가 | 같은 규칙 안의 `ports` |

- `ingress` 목록의 두 규칙은 서로 독립이다. 각자의 출처와 포트가 짝을 이룬다.
- `ports` 앞에 `-`를 새로 붙이면 별도 규칙이 되어 그 포트가 모두에게 열린다. 피해가 가장 큰 들여쓰기 실수다.

```check
q: ports 앞에 -를 새로 붙이면?
- -AND가 된다
+ 별도 규칙이 되어 그 포트가 모두에게 열린다
- -무시된다
why: 피해가 큰 들여쓰기 실수입니다.
```

## 정리와 직접 해보기

- 정책이 하나도 없으면 모든 Pod가 서로 통신할 수 있다.
- 정책이 Pod를 선택하면 `policyTypes`에 적은 방향에 대해 격리된다.
- 정책은 허용만 한다. 여러 정책은 합쳐지며 deny 규칙은 없다.
- 연결이 되려면 보내는 쪽의 egress와 받는 쪽의 ingress가 모두 허용해야 한다.
- 정책을 강제하려면 NetworkPolicy를 지원하는 네트워크 플러그인이 필요하다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/concepts/services-networking/network-policies/

### 과제 1 — 기본 차단 후 한 클라이언트만 허용

네임스페이스 `shop`의 ingress를 모두 차단하고, `app=web` Pod만 `app=api`의 TCP 8080에 접근하게 한다.

풀이: 위의 `api-allow` 정책을 다음과 함께 적용한다.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-ingress
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
```

확인:

```bash
kubectl -n shop run ok --rm -it --restart=Never --image=busybox:1.36 --labels=app=web -- wget -qO- -T 2 http://api:8080
kubectl -n shop run no --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 2 http://api:8080
```

### 과제 2 — 모니터링 네임스페이스 허용

`monitoring` 네임스페이스의 모든 Pod도 `app=api`에 접근하게 한다.

풀이:

```yaml
  ingress:
  - from:
    - podSelector: {matchLabels: {app: web}}
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: monitoring
    ports:
    - {protocol: TCP, port: 8080}
```

확인:

```bash
kubectl -n monitoring run m --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 2 http://api.shop:8080
```

### 과제 3 — 레이블로 해결

특정 레이블의 Pod를 허용하는 정책이 있는데 Pod `worker`가 `api`에 접근하지 못한다.

풀이:

```bash
kubectl -n shop describe netpol
kubectl -n shop label pod worker app=web
```

확인:

```bash
kubectl -n shop get pod worker --show-labels
```

### 과제 4 — egress를 한 데이터베이스로 제한

`shop`의 `app=api` Pod는 `app=db`의 TCP 5432와 DNS에만 접근할 수 있어야 한다.

풀이:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress
  namespace: shop
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: ["Egress"]
  egress:
  - to:
    - podSelector:
        matchLabels: {app: db}
    ports:
    - {protocol: TCP, port: 5432}
  - ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

확인:

```bash
kubectl -n shop describe netpol api-egress
kubectl -n shop exec deploy/api -- nc -z -w 2 db 5432
```

두 번째 규칙에는 `to`가 없어 53 포트가 모든 목적지에 열린다. 지문이 요구하면 앞에서 본 DNS 셀렉터로 좁힌다. `nc` 확인은 해당 도구가 있는 이미지에서 가능하다.

### 📖 용어

- **NetworkPolicy** : IP·포트 수준에서 Pod 트래픽을 허용하는 네임스페이스 목록.
- **격리** : 명시적으로 허용한 트래픽만 통과하는 상태.
- **ingress 규칙** : 들어오는 연결에 대한 허용.
- **egress 규칙** : 나가는 연결에 대한 허용.
- **CNI 플러그인** : Pod 네트워크를 제공하고 정책을 강제할 수 있는 구성 요소.
- **ipBlock** : 상대로 지정하는 CIDR 범위.
- **default deny** : 모든 Pod를 선택하고 아무것도 허용하지 않는 정책.
- **peer** : 규칙에서 말하는 연결의 상대편.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 두 정책이 같은 Pod를 선택한다. 하나는 `app=a`에서, 다른 하나는 `app=b`에서 오는 ingress를 허용한다. 허용되는 것은?

A) 두 레이블을 동시에 가진 Pod만  
B) 둘 중 어느 레이블이든 가진 Pod  
C) 정책이 충돌하므로 아무것도 허용 안 됨  
D) 나중에 만든 정책의 출처만  

**정답: B**  
해설: 정책은 더해지므로 허용 트래픽은 합집합이다. 충돌 해소나 적용 순서는 없다.

---

**문제 2.** `from`의 한 항목에 `namespaceSelector`와 `podSelector`를 함께 넣었다. 무엇과 일치하는가?

A) 해당 네임스페이스의 모든 Pod와 현재 네임스페이스의 해당 Pod  
B) 두 셀렉터 중 더 많은 Pod와 일치하는 쪽  
C) 해당 네임스페이스 안의 해당 Pod  
D) 정책 자신의 네임스페이스에 있는 해당 Pod만  

**정답: C**  
해설: 같은 목록 항목의 셀렉터는 AND로 결합한다. 항목을 둘로 나누면 첫 번째 보기처럼 OR가 된다.

---

**문제 3.** egress 기본 차단 정책을 적용한 뒤 애플리케이션이 Service 이름을 해석하지 못한다. 해결책은?

A) DNS Pod로 향하는 UDP·TCP 53 포트를 허용하는 egress 규칙을 추가한다  
B) 모든 앱 네임스페이스를 허용하는 ingress 규칙을 DNS Pod에 추가한다  
C) 애플리케이션 Service를 NodePort 타입으로 바꾼다  
D) 정책의 `policyTypes`에 `Ingress` 값을 추가한다  

**정답: A**  
해설: 질의가 애플리케이션 Pod에서 나가는 길에 막힌다. Service 타입 변경은 무관하고, `Ingress` 추가는 제한만 늘린다.

---

**문제 4.** 정책이 올바른데도 모든 트래픽이 통과한다. 가장 유력한 설명은?

A) 선택 대상 Pod보다 정책이 먼저 만들어졌다  
B) `ports` 목록에 이름 대신 숫자를 썼다  
C) 정책에 `egress` 섹션이 정의되어 있지 않다  
D) 네트워크 플러그인이 NetworkPolicy를 강제하지 않는다  

**정답: D**  
해설: 강제하는 구성 요소가 없어도 API는 객체를 저장한다. 생성 순서와 숫자 포트는 문제가 없고, ingress 전용 정책도 동작한다.

---

**문제 5.** 네임스페이스의 모든 Pod에 들어오는 트래픽을 전부 차단하는 `spec`은?

A) `podSelector: {}`, `policyTypes: [Ingress]`, 규칙 없음  
B) `podSelector: {}`, `ingress: [{}]`, `policyTypes: [Ingress]`  
C) `podSelector: {matchLabels: {}}`, `policyTypes: [Egress]`, 규칙 없음  
D) `namespaceSelector: {}`, `policyTypes: [Ingress]`, 규칙 없음  

**정답: A**  
해설: 모든 Pod를 ingress 대상으로 선택하고 규칙이 없으면 아무것도 들어오지 못한다. `[{}]`는 전부 허용, `Egress`는 나가는 방향 제한이며, `namespaceSelector`는 최상위 필드가 아니다.
