<!-- layout: steps -->
# Day 3 - NetworkPolicy

오늘은 NetworkPolicy로 트래픽을 허용하는 방법과 AND·OR 함정을 본다.

## 1. 정책의 구조

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-allow
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes: ["Ingress", "Egress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: web
    ports:
    - protocol: TCP
      port: 8080
  egress:
  - to:
    - podSelector:
        matchLabels:
          app: db
    ports:
    - protocol: TCP
      port: 5432
```

| 필드 | 의미 |
|---|---|
| `podSelector` | 정책이 적용될 같은 네임스페이스의 Pod. `{}`는 전체 |
| `policyTypes` | 격리 상태가 되는 방향 |
| `ingress.from` | 허용할 출발지 |
| `egress.to` | 허용할 목적지 |
| `ports` | 허용 포트. 생략하면 모든 포트 |

`kubectl create networkpolicy` 명령은 없다. 문서 예제를 복사해 고친다.

## 2. 격리

- 어떤 정책이 Pod를 고르고 그 방향을 나열하기 전까지 Pod는 그 방향에서 **비격리** 상태다.
- 격리되면 나열한 규칙만 허용된다. 허용된 연결의 응답은 자동으로 허용된다.
- Pod가 있는 노드에서 오는 트래픽은 계속 허용된다.

```demo
netpol-both-cka
```

```check
q: 정책 두 개가 같은 Pod를 고르면?
- 나중 것이 덮어쓴다
+ 허용 범위를 합친다
- 둘 다 무시한다
why: 정책은 누적합니다.
```

## 3. AND와 OR

실수가 가장 많은 곳이다. 대시(`-`)를 본다.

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

```yaml
# AND: team=a 네임스페이스에 있는 role=client Pod
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        team: a
    podSelector:
      matchLabels:
        role: client
```

- 목록 항목이 나뉘면 **OR**, 한 항목 안의 셀렉터들은 **AND**다.
- `from`의 `podSelector` 단독은 **정책이 있는 네임스페이스**의 Pod만 일치한다.
- 모든 네임스페이스에는 `kubernetes.io/metadata.name` 라벨이 있어 이름으로 고를 수 있다.
- `cidr`와 `except`를 가진 `ipBlock`은 주소 대역(주로 클러스터 밖)을 고른다.
- 숫자 `port`와 `endPort`를 함께 쓰면 범위를 허용한다.

```demo
netpol-and-or-cka
```

```check
q: AND 조건을 쓰려면?
+ 한 from 항목 안에 두 셀렉터
- 대시를 각각 붙인다
- 정책 두 개
why: 대시가 나뉘면 OR입니다.
```

## 4. 기본 정책

```yaml
# 모든 ingress 차단
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
```

```yaml
# 모든 ingress 허용
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
  ingress:
  - {}
```

```yaml
# ingress와 egress 모두 차단
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

`ingress: []`(아무것도 허용 안 함)와 `ingress: [{}]`(전부 허용)의 차이는 외워 둔다.

## 5. DNS를 잊지 말 것

egress를 제한했다면 DNS를 허용해야 이름 해석이 계속된다.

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
  - protocol: UDP
    port: 53
  - protocol: TCP
    port: 53
```

## 6. 한계와 검증

- IP·포트 수준에서 동작하며 HTTP 경로나 호스트 이름은 다루지 못한다.
- 허용을 덮어쓰는 명시적 거부를 표현할 수 없다.
- `hostNetwork` Pod에 대한 동작은 플러그인마다 다르므로 기대하지 않는다.

```bash
kubectl get networkpolicy -n prod
kubectl describe netpol api-allow -n prod
kubectl get ns --show-labels
kubectl run probe -n prod --labels=app=web --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 api 8080
```

성공해야 하는 출발지**와** 실패해야 하는 출발지를 모두 시험한다. 아무것도 막지 않는 정책도 성공 시험은 통과한다.

## 7. 기존 정책 묶음 읽기

시험에서는 이미 정책이 있는 네임스페이스를 주고, 기존 정책을 고치지 않고 경로 하나를 더 열라고 하는 경우가 많다.

1. 정책을 나열하고 각각이 어떤 Pod를 고르는지 적는다.
2. 목적지 Pod에 적용되는 ingress 규칙을 모두 모은다. 합집합이 지금 허용된 범위다.
3. 출발지 Pod의 egress를 격리하는 정책이 있는지 확인한다.
4. default deny를 넓히지 말고 좁은 새 정책을 추가한다.

<!-- more -->
```bash
kubectl get netpol -n shop -o wide
kubectl describe netpol -n shop
kubectl get pods -n shop --show-labels
kubectl get ns shop monitoring --show-labels
```

```yaml
# 한 주소 대역에서 일부 서브넷을 빼고 포트 범위를 허용
ingress:
- from:
  - ipBlock:
      cidr: 172.17.0.0/16
      except: ["172.17.1.0/24"]
  ports:
  - protocol: TCP
    port: 32000
    endPort: 32100
```
<!-- /more -->

## 정리와 직접 해보기

- 기본적으로 모든 Pod는 아무 트래픽이나 주고받는다. **NetworkPolicy**는 Pod를 골라, 지정한 방향에 대해 규칙에 적힌 것**만** 허용한다.
- 정책은 **누적(additive)** 이다. 허용 범위는 일치하는 모든 정책의 합집합이며, 거부 규칙도 순서도 없다.
- 연결은 **출발지의 egress**와 **목적지의 ingress**가 모두 허용해야 성립한다.
- 강제는 **CNI 플러그인**이 한다. 지원하지 않으면 객체는 저장되지만 효과가 없다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Network Policies", "Declare Network Policy".

### 과제 1: 기본 차단 후 한 경로만 열기

`shop` 네임스페이스에서 모든 ingress를 막고, `app=web` Pod가 `app=api`의 TCP 80에 접속하도록 허용하라.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-ingress
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: shop
spec:
  podSelector:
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
      port: 80
```

```bash
kubectl apply -f np.yaml
kubectl describe netpol web-to-api -n shop
```

### 과제 2: 다른 네임스페이스에서 허용

`monitoring` 네임스페이스만 `app=api` Pod의 9090 포트를 수집할 수 있게 하라.

```yaml
ingress:
- from:
  - namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: monitoring
  ports:
  - protocol: TCP
    port: 9090
```

`monitoring`의 Pod에서는 성공, `default`의 Pod에서는 타임아웃이 나는지 확인한다.

### 과제 3: egress 제한

`app=batch` Pod는 DNS와 `10.20.0.0/16`의 443 포트에만 통신할 수 있어야 한다.

```yaml
spec:
  podSelector:
    matchLabels:
      app: batch
  policyTypes: ["Egress"]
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
  - to:
    - ipBlock:
        cidr: 10.20.0.0/16
    ports:
    - protocol: TCP
      port: 443
```

```bash
kubectl apply -f batch.yaml
kubectl describe netpol -n shop
```

### 과제 4: 클라이언트를 막는 정책 찾기

Pod `report`가 `api`에 더 이상 접속하지 못한다. 어떤 정책도 지우지 않는다.

```bash
kubectl get pod report -n shop --show-labels
kubectl get netpol -n shop
kubectl describe netpol -n shop
kubectl label pod report -n shop role=api-client
```

기존 허용 규칙이 이미 기대하는 라벨을 붙이는 것이 가장 작은 정답일 때가 많다. 과제가 라벨 변경을 금지하면 `report`용 허용 정책을 새로 작성하고, 그 Pod에서 접속 시험으로 확인한다.

- **NetworkPolicy** : Pod가 받거나 보낼 수 있는 트래픽을 정하는 객체.
- **ingress(방향)** : 선택된 Pod로 들어오는 트래픽.
- **egress** : 선택된 Pod에서 나가는 트래픽.
- **격리** : 그 방향에서 나열한 트래픽만 허용되는 상태.
- **default deny** : 모든 Pod를 고르고 허용 규칙이 없는 정책.
- **ipBlock** : CIDR 대역으로 주소를 고르는 방식.
- **누적** : 허용 트래픽이 적용되는 모든 정책의 합이라는 성질.
<!-- /more -->

## 📝 연습 문제

**문제 1.** default-deny 정책을 적용했는데 트래픽이 계속 통한다. 가장 유력한 이유는?

A) 정책에 더 높은 우선순위 값이 필요하다  
B) CNI 플러그인이 NetworkPolicy를 강제하지 않는다  
C) `podSelector: {}`는 아무 Pod도 고르지 않는다  
D) 선택된 모든 Pod를 재시작한 뒤에야 정책이 효력을 갖기 때문이다  

**정답: B**  
해설: 플러그인 지원이 없으면 객체는 효과가 없다. 우선순위 필드는 없고, 빈 셀렉터는 모든 Pod를 고르며, 재시작은 필요 없다.

---

**문제 2.** `from` 목록의 한 항목에 `namespaceSelector`와 `podSelector`가 함께 있다. 허용되는 출발지는?

A) 일치 네임스페이스의 모든 Pod와 로컬의 일치 Pod  
B) 모든 네임스페이스의 일치 Pod  
C) 일치 네임스페이스의 모든 Pod  
D) 일치 네임스페이스 안에 있는 일치 Pod  

**정답: D**  
해설: 한 항목 안의 셀렉터는 AND로 결합한다. 항목을 둘로 나누면 OR이 된다.

---

**문제 3.** 두 정책이 같은 Pod를 고른다. 하나는 `app=a`, 다른 하나는 `app=b`의 ingress를 허용한다. 허용되는 것은?

A) `app=a`와 `app=b` 양쪽의 트래픽  
B) 충돌이므로 아무것도 안 된다  
C) 가장 최근 정책의 출발지만  
D) 두 라벨을 모두 가진 Pod만  

**정답: A**  
해설: 정책은 누적되므로 허용 범위는 합집합이다.

---

**문제 4.** 네임스페이스의 모든 Pod에 대해 ingress를 전부 차단하는 구성은?

A) `podSelector: {}`와 `ingress: [{}]`  
B) `podSelector: {}`와 `policyTypes: ["Egress"]`를 지정하고 egress 규칙은 없음  
C) `podSelector: {}`와 `policyTypes: ["Ingress"]`, ingress 규칙 없음  
D) `podSelector` 없이 `ingress: [{}]`  

**정답: C**  
해설: 모든 Pod를 ingress 대상으로 고르고 규칙이 없으면 아무것도 허용되지 않는다. `[{}]`는 전부 허용이다.

---

**문제 5.** `dev`의 Pod A가 `prod`의 Pod B에 접속하지 못한다. B의 ingress는 허용하고, A에는 egress 정책이 있다. 추가로 필요한 것은?

A) B에도 A로 돌아가는 응답 트래픽을 허용하는 egress 정책이 있어야 한다  
B) A의 egress 정책이 B로 가는 트래픽을 허용해야 한다  
C) 두 Pod가 같은 노드에 있어야 한다  
D) `dev`에 Service가 있어야 한다  

**정답: B**  
해설: 연결은 양쪽이 모두 허용해야 한다. 허용된 연결의 응답 패킷에는 별도 규칙이 필요 없다.
