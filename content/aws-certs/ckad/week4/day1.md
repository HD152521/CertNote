<!-- layout: steps -->
# Day 1 - Service

오늘은 Pod 앞에 고정된 주소를 두는 Service의 타입과 포트, 그리고 연결이 안 될 때 보는 곳을 익힌다.

## 1. 타입

| 타입 | 접근 위치 | 비고 |
|---|---|---|
| ClusterIP(기본) | 클러스터 내부 | 가상 IP |
| NodePort | 모든 노드 IP의 포트, 기본 범위 30000-32767 | ClusterIP도 가진다 |
| LoadBalancer | 외부 로드 밸런서 주소 | 구현체가 없으면 `<pending>` |
| ExternalName | 외부 이름을 가리키는 DNS CNAME | 셀렉터와 프록시 없음 |
| Headless(`clusterIP: None`) | DNS가 Pod IP를 반환 | StatefulSet과 함께 쓴다 |

```demo
svc-type-ckad
```

## 2. 세 가지 포트

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  type: NodePort
  selector:
    app: web
  ports:
  - port: 80          # 클라이언트가 Service에 접속하는 포트
    targetPort: http  # 컨테이너 포트 번호 또는 이름
    nodePort: 30080   # 선택, 노드 포트 범위 안이어야 한다
```

- `targetPort`의 기본값은 `port`다.
- 이름 형식의 `targetPort`는 `containers[].ports[].name`을 가리킨다.
- 포트가 둘 이상이면 각 포트에 `name`이 필요하다.
- Pod의 `containerPort`는 대부분 정보용이다. 프로세스가 실제로 그 포트를 열고 있어야 한다.

```demo
svc-ports-ckad
```

```check
q: targetPort를 생략하면?
+ port와 같은 값
- -80
- -containerPort를 자동 탐색
why: 기본값은 port입니다.
```

## 3. 생성

```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl expose deployment web --name=web-np --type=NodePort --port=80 --target-port=8080
kubectl expose pod redis --port=6379 --name=redis
kubectl run api --image=nginx:1.27 --port=80 --expose
kubectl create service clusterip web --tcp=80:8080
```

- `expose`는 워크로드의 셀렉터를 복사한다. `create service`는 셀렉터를 `app=<서비스 이름>`으로 둔다.
- `kubectl expose`에는 `--node-port` 플래그가 없다. YAML에 `nodePort`를 추가한다.

## 4. DNS

| 이름 | 사용 위치 |
|---|---|
| `web` | 같은 네임스페이스 |
| `web.shop` | 모든 네임스페이스 |
| `web.shop.svc.cluster.local` | 정규화된 전체 이름 |

- 이름 있는 포트에는 SRV 레코드 `_http._tcp.web.shop.svc.cluster.local`도 생긴다.

```check
q: 다른 네임스페이스의 Service web(shop)을 부르려면?
- -web
+ web.shop
- -shop.web
why: 서비스.네임스페이스 순서입니다.
```

## 5. EndpointSlice와 문제 해결

```bash
kubectl get svc web -o wide
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl get pods -l app=web -o wide --show-labels
kubectl run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web:80
```

| 관찰 | 원인 |
|---|---|
| 엔드포인트 없음 | 셀렉터가 Pod 레이블과 불일치 |
| 목록에는 있으나 ready 아님 | readiness probe 실패 |
| connection refused | `targetPort` 오류 또는 앱이 수신 안 함 |
| 이름 해석 실패 | 이름의 네임스페이스 오류 |
| timeout | NetworkPolicy 차단 가능성 |

- ready 상태의 Pod만 트래픽을 받는다.
- 기존 Endpoints API는 v1.33부터 deprecated다. EndpointSlice를 본다.
- `kubectl port-forward svc/web 8080:80`은 외부 노출 없이 터미널에서 시험한다.

```demo
svc-symptom-ckad
```

## 6. 여러 포트와 특수한 경우

```yaml
spec:
  selector:
    app: web
  ports:
  - name: http
    port: 80
    targetPort: 8080
  - name: metrics
    port: 9090
    targetPort: 9090
  sessionAffinity: ClientIP
```

- `sessionAffinity: ClientIP`는 같은 클라이언트를 같은 Pod로 보낸다.
- NodePort·LoadBalancer의 `externalTrafficPolicy: Local`은 클라이언트 출발지 IP를 보존하며, 로컬 엔드포인트가 있는 노드만 트래픽을 처리한다.
- 셀렉터 레이블을 `version: blue`에서 `version: green`으로 바꾸면 트래픽 전체가 한 번에 옮겨 간다. 이것이 Blue/Green 기법이다.

## 7. 셀렉터 없는 Service

셀렉터가 없는 Service는 외부 데이터베이스처럼 직접 관리하는 주소를 가리킨다.

```yaml
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: ext-db-1
  labels:
    kubernetes.io/service-name: ext-db
addressType: IPv4
ports:
- port: 5432
endpoints:
- addresses: ["10.0.0.20"]
```

`kubernetes.io/service-name` 레이블이 슬라이스를 Service `ext-db`에 연결한다. Service 포트에 이름이 있으면 슬라이스 포트에도 같은 이름을 준다.

## 정리와 직접 해보기

- Service는 셀렉터에 맞는 Pod들에 고정 IP와 DNS 이름을 준다.
- `port`는 Service의 포트, `targetPort`는 컨테이너 포트, `nodePort`는 각 노드에 열리는 포트다.
- ClusterIP는 내부용, NodePort와 LoadBalancer는 외부 노출용, ExternalName은 DNS 별칭이다.
- 응답 없는 Service는 대개 셀렉터, 포트, readiness 문제다. EndpointSlice를 확인한다.
- `kubectl expose`는 기존 워크로드의 셀렉터로 Service를 만든다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/concepts/services-networking/service/

### 과제 1 — 포트를 고정한 NodePort

Deployment `web`(nginx, 컨테이너 포트 80)을 노드 포트 30080의 Service `web-np`로 노출한다.

풀이:

```bash
kubectl expose deploy web --name=web-np --type=NodePort --port=80 --target-port=80 --dry-run=client -o yaml > svc.yaml
```

포트 항목에 `nodePort: 30080`을 추가해 적용한다.

확인:

```bash
kubectl get svc web-np
kubectl get nodes -o wide
curl http://NODE_IP:30080
```

### 과제 2 — Service 고치기

`shop`의 Service `api`가 아무것도 반환하지 않는다.

풀이:

```bash
kubectl -n shop get endpointslices -l kubernetes.io/service-name=api
kubectl -n shop describe svc api
kubectl -n shop get pods --show-labels
kubectl -n shop edit svc api    # 셀렉터나 targetPort를 바로잡는다
```

확인:

```bash
kubectl -n shop run tmp --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api
```

### 과제 3 — 네임스페이스 간 접근

`default`의 Pod에서 `shop`의 Service `api`를 호출해 응답을 `/tmp/out.txt`에 저장한다.

풀이:

```bash
kubectl run tmp --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- http://api.shop > /tmp/out.txt
```

확인:

```bash
cat /tmp/out.txt
```

### 과제 4 — Blue/Green 전환

Deployment `app-blue`와 `app-green`의 Pod에는 `app=shop`과 `version=blue` 또는 `version=green` 레이블이 있다. Service `shop`은 지금 blue를 선택한다. 트래픽을 모두 green으로 옮긴다.

풀이:

```bash
kubectl rollout status deploy/app-green
kubectl patch service shop -p '{"spec":{"selector":{"version":"green"}}}'
```

확인:

```bash
kubectl get endpointslices -l kubernetes.io/service-name=shop -o wide
kubectl get pods -l app=shop,version=green -o wide
```

EndpointSlice의 주소가 green Pod의 주소여야 한다. 되돌릴 때는 같은 패치에 `blue`를 쓴다.

### 📖 용어

- **Service** : 바뀌는 Pod 집합 앞에 두는 고정 네트워크 창구.
- **셀렉터** : Service 뒤에 둘 Pod를 고르는 레이블 조건.
- **ClusterIP** : 클러스터 안에서 접근하는 가상 주소.
- **NodePort** : 모든 노드에 열려 Service로 전달하는 포트.
- **EndpointSlice** : Service의 백엔드 주소를 담는 객체.
- **Headless Service** : 클러스터 IP 없이 DNS가 Pod IP를 돌려주는 Service.
- **kube-proxy** : Service 라우팅을 흔히 담당하는 노드 구성 요소.
- **readiness** : Pod가 트래픽을 받을 수 있는 상태인지 여부.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Service에 `port: 80`, `targetPort: 8080`, `nodePort: 30080`이 있다. 클러스터 내부 클라이언트가 Service 이름으로 접속할 때 쓰는 포트는?

A) 8080  
B) 30080  
C) 80  
D) 443  

**정답: C**  
해설: 내부 클라이언트는 Service의 `port`로 접속한다. 8080은 컨테이너가 수신하는 포트이고 30080은 노드 주소에 열린다.

---

**문제 2.** Service의 `kubectl get endpointslices` 결과에 주소가 없다. Pod는 실행 중이며 ready다. 유력한 원인은?

A) Service 타입이 NodePort가 아니라 ClusterIP다  
B) Service 셀렉터가 Pod 레이블과 맞지 않는다  
C) CoreDNS가 아직 Service 이름을 등록하지 않았다  
D) 컨테이너에 `containerPort` 선언이 없다  

**정답: B**  
해설: EndpointSlice는 셀렉터에 맞는 Pod로 채워진다. 타입과 DNS는 구성원과 무관하고 `containerPort`는 필수가 아니다.

---

**문제 3.** 네임스페이스 `web`의 Pod에서 `data`의 Service `db`에 접근하는 이름은?

A) `db`  
B) `db.web`  
C) `data.db`  
D) `db.data`  

**정답: D**  
해설: 형식은 `서비스.네임스페이스`다. `db`만 쓰면 자기 네임스페이스에서 찾고, 나머지는 네임스페이스가 틀리거나 순서가 반대다.

---

**문제 4.** Headless Service의 DNS 이름은 무엇을 반환하는가?

A) 뒤에 있는 Pod들의 주소  
B) Service 대역의 가상 IP 하나  
C) 클러스터 모든 노드의 주소  
D) 외부 호스트 이름을 가리키는 CNAME  

**정답: A**  
해설: `clusterIP: None`이면 가상 IP가 없어 DNS가 Pod 주소를 돌려준다. CNAME 동작은 ExternalName의 것이다.

---

**문제 5.** 테스트 클러스터의 LoadBalancer Service가 `EXTERNAL-IP <pending>`이다. 가장 유력한 이유는?

A) Service의 셀렉터가 비었거나 오타가 있다  
B) 클러스터에 로드 밸런서 구현체가 없다  
C) `targetPort`가 `port` 값과 다르다  
D) ClusterIP Service는 NodePort 할당이 꺼져 있다  

**정답: B**  
해설: 주소 할당은 클라우드나 애드온 구현체가 담당한다. 셀렉터나 포트 오류는 트래픽에 영향을 줄 뿐 주소 할당과는 무관하다.
