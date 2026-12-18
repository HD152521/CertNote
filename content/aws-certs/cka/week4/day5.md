<!-- layout: steps -->
# Day 5 - 4주차 복습: Service와 네트워킹

오늘은 4주차의 네트워크를 계층으로 나눠, 증상에서 원인을 찾는 순서로 다시 본다.

## 1. 요청 경로

```text
client -> Gateway/Ingress -> Service (virtual IP) -> EndpointSlice -> Pod:targetPort
                 이름 조회: CoreDNS             필터링: NetworkPolicy (CNI)
```

| 계층 | 확인 방법 |
|---|---|
| Pod | `kubectl get pods -o wide`, `kubectl logs` |
| Service | `kubectl describe svc`, `kubectl get endpointslices` |
| DNS | 테스트 Pod에서 `nslookup`, CoreDNS 로그 |
| 정책 | `kubectl describe netpol`, 네임스페이스 라벨 |
| 진입점 | `kubectl describe ingress`·`httproute`, `curl -H "Host: ..."` |

```demo
net-layers-cka
```

```check
q: 안에서 바깥으로 시험할 때 첫 단계는?
+ Pod IP
- 외부 주소
- DNS 이름
why: Pod IP, Service IP, 이름, 외부 주소 순입니다.
```

## 2. 빠른 참조

### Service

| 종류 | 용도 |
|---|---|
| `ClusterIP` | 내부 통신 |
| `NodePort` | 모든 노드의 30000-32767 포트 |
| `LoadBalancer` | 구현체가 주는 외부 주소 |
| `ExternalName` | 외부 이름의 CNAME |
| headless | DNS가 Pod IP 반환 |

### DNS 이름

- Service: `name.namespace.svc.cluster.local`
- Pod: `10-244-1-5.namespace.pod.cluster.local`
- StatefulSet Pod: `pod-0.service.namespace.svc.cluster.local`

### NetworkPolicy

- `from` 항목이 나뉘면 OR, 한 항목 안의 셀렉터는 AND.
- `ingress: []`는 전부 차단, `ingress: [{}]`는 전부 허용.
- egress를 제한하면 DNS 규칙을 명시해야 한다.

### 진입점

- Ingress `pathType`: `Exact`, `Prefix`, `ImplementationSpecific`.
- HTTPRoute 경로 타입에는 `Exact`, `PathPrefix`가 있다.
- 리스너의 `allowedRoutes` 기본값은 같은 네임스페이스다.

## 3. 손에 익힐 명령

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl create service nodeport web --tcp=80:8080 --node-port=30080
kubectl create ingress web --class=example --rule="web.local/*=web:80"
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- sh
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl logs -n kube-system -l k8s-app=kube-dns
```

## 4. 증상에서 원인으로

| 증상 | 먼저 볼 곳 |
|---|---|
| Service IP에서 connection refused | `targetPort`, 프로세스가 그 포트를 듣는지 |
| 특정 클라이언트만 타임아웃 | 양쪽의 NetworkPolicy |
| `could not resolve host` | CoreDNS와 53 포트 egress |
| EndpointSlice가 빔 | selector 라벨과 readiness |
| 외부 주소 `<pending>` | 로드밸런서 구현 없음 |
| 진입점 404 | 호스트·경로 규칙 |
| 진입점 503 | 백엔드와 엔드포인트 |
| 설치 후 노드 `NotReady` | CNI 플러그인 |

```demo
net-symptoms-cka
```

```check
q: EndpointSlice가 비어 있으면 먼저?
+ selector 라벨과 readiness
- etcd 인증서
- HPA 설정
why: 고를 Pod가 없거나 준비되지 않았습니다.
```

## 5. 시험에서의 작업 순서

1. 과제를 끝까지 읽고 네임스페이스, 이름, 포트, 출력을 저장할 파일을 적는다.
2. `kubectl get all,netpol,ingress -n NAMESPACE`로 이미 있는 것을 본다.
3. 명령이 있으면 YAML을 명령형으로 만들고, NetworkPolicy와 Gateway 객체는 문서에서 복사한다.
4. 적용한 뒤 요구사항을 증명하는 접속 시험을 한 번 한다.
5. 시험이 실패하면 객체를 다시 쓰기보다 한 계층 안쪽으로 들어가 다시 시험한다.

<!-- more -->
- 과제마다 네임스페이스를 읽고 매번 `-n`을 붙인다.
- 라벨을 짐작하지 말고 `--show-labels`로 출력한다.
- 정책 과제는 허용·차단 출발지를 모두 시험한다.
- 임시 테스트 Pod는 지우거나 `--rm`을 쓴다.
<!-- /more -->

## 정리와 직접 해보기

- 계층으로 생각한다. **Pod 네트워크(CNI)**, **Service(kube-proxy)**, **이름(CoreDNS)**, **진입점(Ingress·Gateway)**, 그리고 이를 가로질러 거르는 **NetworkPolicy**.
- 안에서 바깥으로 시험한다. Pod IP → Service IP → DNS 이름 → 외부 주소.
- EndpointSlice가 비면 라벨이나 readiness, DNS 실패는 CoreDNS나 차단된 53 포트를 의심한다.
- NetworkPolicy는 허용만 하며 누적된다. Gateway API는 GatewayClass, Gateway, Route를 분리한다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Debug Services", "Debugging DNS Resolution", "Network Policies"와 gateway-api.sigs.k8s.io의 라우팅 가이드.

### 과제 1: Service의 버그 두 개

`shop`의 Service `orders`가 응답하지 않는다. Pod 라벨은 `app=orders`, 리슨 포트는 8080인데 Service는 `app=order`를 고르고 80을 대상으로 한다.

```bash
kubectl describe svc orders -n shop
kubectl get pods -n shop --show-labels
kubectl patch svc orders -n shop -p '{"spec":{"selector":{"app":"orders"}}}'
kubectl edit svc orders -n shop        # targetPort: 8080 으로 수정
kubectl get endpointslices -n shop -l kubernetes.io/service-name=orders
```

### 과제 2: 데이터베이스 격리

`shop`에서 `role=api` Pod만 `app=db`의 5432에 접속할 수 있게 하라.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-only-api
  namespace: shop
spec:
  podSelector:
    matchLabels:
      app: db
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

```bash
kubectl apply -f db.yaml
kubectl run a -n shop --labels=role=api --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 db 5432
kubectl run b -n shop --image=busybox:1.36 --rm -it --restart=Never -- nc -zv -w 2 db 5432
```

첫 번째는 연결되고 두 번째는 타임아웃이어야 한다.

### 과제 3: Ingress 규칙 옮기기

`api.local`의 `/v1` prefix를 Service `api`의 80 포트로 보내는 Ingress가 있다. Gateway `gw`에 연결하는 같은 뜻의 HTTPRoute를 작성하라.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs:
  - name: gw
  hostnames: ["api.local"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /v1
    backendRefs:
    - name: api
      port: 80
```

```bash
kubectl apply -f route.yaml
kubectl describe httproute api
```

### 과제 4: 이름 해석 복구

클러스터 전체에서 조회가 실패하고 `kubectl get deploy coredns -n kube-system`의 replica가 0이다.

```bash
kubectl scale deployment coredns -n kube-system --replicas=2
kubectl rollout status deployment coredns -n kube-system
kubectl run t --image=busybox:1.28 --rm -it --restart=Never -- nslookup kubernetes.default
```

- **데이터 플레인** : 트래픽을 실제로 전달하는 부분.
- **가상 IP** : 어떤 네트워크 인터페이스도 갖지 않는 Service 주소.
- **엔드포인트** : 트래픽을 받을 수 있는 백엔드 주소와 포트.
- **리스너** : Gateway가 받는 포트와 프로토콜.
- **upstream** : 요청을 전달받는 서버.
- **카나리** : 적은 비율의 트래픽을 새 버전에 먼저 보내는 방식.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod IP와 Service IP로는 응답하는데 Service 이름으로는 안 된다. 문제는 어디인가?

A) CNI 플러그인  
B) DNS 해석  
C) `targetPort`  
D) readiness probe  

**정답: B**  
해설: Pod와 Service 경로가 모두 동작하므로 남는 것은 이름 해석뿐이다.

---

**문제 2.** 로컬 Pod가 있는 노드에서만 처리하는 대신 `NodePort` Service의 클라이언트 출발지 IP를 보존하는 필드는?

A) `sessionAffinity: ClientIP`  
B) `clusterIP: None`  
C) `publishNotReadyAddresses: true`  
D) `externalTrafficPolicy: Local`  

**정답: D**  
해설: `Local`은 노드 간 추가 홉을 없애 출발지 주소를 보존한다. 세션 어피니티는 클라이언트를 같은 Pod에 묶을 뿐이다.

---

**문제 3.** Deployment의 Pod가 `Running`이지만 ready가 `0/1`이다. Service의 동작은?

A) 그 Pod에 트래픽을 보내지 않는다  
B) 준비될 때까지 재시도하며 보낸다  
C) headless 모드로 바뀐다  
D) Pod를 삭제하고 다시 만든다  

**정답: A**  
해설: 준비되지 않은 Pod는 Service 트래픽에서 제외된다. Service는 Pod를 재시작하지 않는다.

---

**문제 4.** `prod`의 headless Service `db`를 쓰는 StatefulSet `db`의 첫 Pod를 해석하는 이름은?

A) `db.db-0.prod.svc.cluster.local`  
B) `db-0.prod.pod.cluster.local`  
C) `db-0.db.prod.svc.cluster.local`  
D) `db-0.svc.db.prod`  

**정답: C**  
해설: Pod 이름, Service, 네임스페이스, `svc.cluster.local` 순서다.

---

**문제 5.** `app=web`에 egress 전체 차단을 적용하자 `curl http://api`가 이름 해석 오류를 낸다. 최소한의 수정은?

A) `api` Service를 삭제한다  
B) DNS Pod의 53 포트와 `api`의 포트로 가는 egress를 허용한다  
C) `api`에서 돌아오는 응답을 받도록 `web`에 ingress 규칙을 추가한다  
D) `api`를 `NodePort`로 바꾼다  

**정답: B**  
해설: 이름 조회와 연결 모두 egress 트래픽이라 각각 허용 규칙이 필요하다.

---

**문제 6.** `a`의 Ingress가 `b`의 Service로 라우팅해야 한다. 맞는 설명은?

A) name 필드에 `service.b`로 쓸 수 있다  
B) `b` 네임스페이스의 `ReferenceGrant`가 있으면 Ingress 백엔드도 넘어갈 수 있다  
C) Ingress 백엔드는 Ingress와 같은 네임스페이스에 있어야 한다  
D) `ingressClassName`을 설정하면 된다  

**정답: C**  
해설: Ingress 백엔드는 네임스페이스 안으로 한정된다. 네임스페이스 간 참조는 Gateway API의 기능이다.

---

**문제 7.** `a`의 HTTPRoute가 `b`의 Service를 참조하도록 허용하려면 만들 객체는?

A) `b`의 `ReferenceGrant`  
B) `a`의 `ReferenceGrant`  
C) 라우트용 `ClusterRoleBinding`  
D) `b`의 NetworkPolicy  

**정답: A**  
해설: 참조당하는 리소스의 소유자가 허락하므로 grant는 대상 네임스페이스에 둔다.

---

**문제 8.** 새 노드가 `NotReady`이고 네트워크 플러그인이 초기화되지 않았다고 보고한다. 빠진 것은?

A) `LoadBalancer` 타입 Service  
B) IngressClass  
C) CoreDNS ConfigMap  
D) 노드에서 동작하는 CNI 플러그인  

**정답: D**  
해설: CNI 설정과 플러그인이 갖춰지기 전까지 kubelet은 노드를 준비 안 됨으로 보고한다.

---

**문제 9.** gateway로 보낸 `/api` 요청이 404다. 가장 유력한 원인은?

A) 호스트와 경로에 일치하는 라우트 규칙이 없다  
B) 백엔드 Pod가 준비되지 않았다  
C) TLS 인증서가 만료됐다  
D) etcd 공간이 부족하다  

**정답: A**  
해설: 진입점의 404는 대개 일치하는 것이 없다는 뜻이다. 백엔드 불가는 503인 경우가 많다.

---

**문제 10.** 정책이 원치 않는 클라이언트를 막는다는 것을 보이려면 어떤 시험이 충분한가?

A) `kubectl get netpol`에 정책이 보인다  
B) 허용 클라이언트가 접속에 성공한다  
C) 허용 클라이언트는 접속하고 비허용 클라이언트는 타임아웃된다  
D) 두 클라이언트의 `kubectl describe pod`에 경고 이벤트가 전혀 없다  

**정답: C**  
해설: 두 경우를 모두 시험해야 정책이 강제되면서 지나치게 엄격하지 않다는 것을 알 수 있다.
