<!-- layout: steps -->
# Day 1 - Pod 연결성과 Service

오늘은 Pod끼리 통신하는 모델과, 그 앞에 고정 주소를 두는 Service를 본다.

## 1. Pod 네트워크 모델

- 한 Pod의 컨테이너들은 네트워크 네임스페이스를 공유한다. IP와 포트 공간이 같고 `localhost`로 통신한다.
- NetworkPolicy가 막지 않는 한 어느 노드의 Pod든 IP로 다른 Pod에 닿는다.
- 쿠버네티스는 구현을 제공하지 않는다. 설치한 CNI 플러그인이 담당하며 각 노드의 `/etc/cni/net.d/`에 설정된다.
- CNI가 동작하지 않으면 노드는 `NotReady`, CoreDNS Pod는 `Pending`에 머문다.

```bash
kubectl get pods -o wide                       # Pod IP와 노드
kubectl get nodes -o jsonpath='{.items[*].spec.podCIDR}{"\n"}'
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://10.244.1.5
```

노드 네트워크, **Pod CIDR**, **Service CIDR** 세 주소 대역은 겹치면 안 된다.

```check
q: CNI 플러그인이 동작하지 않으면?
+ 노드가 NotReady, CoreDNS가 Pending
- Service만 삭제된다
- 아무 영향 없다
why: Pod 연결을 구현하는 것이 CNI입니다.
```

## 2. Service가 필요한 이유

Pod가 교체될 때마다 IP가 바뀐다. Service는 그 앞에 가상 IP와 DNS 이름 하나를 유지한다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
  - port: 80
    targetPort: 8080
```

| 포트 필드 | 의미 |
|---|---|
| `port` | Service 자체의 포트 |
| `targetPort` | Pod의 포트. 숫자나 컨테이너 포트 이름. 생략하면 `port`와 같다 |
| `nodePort` | 각 노드에 여는 포트(NodePort·LoadBalancer) |

## 3. Service 종류

| 종류 | 접근 범위 | 비고 |
|---|---|---|
| `ClusterIP` | 클러스터 내부 | 기본값 |
| `NodePort` | 노드 IP와 포트 | 기본 범위 30000-32767 |
| `LoadBalancer` | 외부 주소 | 클라우드나 로드밸런서 구현이 없으면 `<pending>` |
| `ExternalName` | 클러스터 내부 | 외부 DNS 이름의 CNAME 반환, 프록시하지 않음 |

**headless** Service(`clusterIP: None`)는 가상 IP가 없다. DNS가 Pod IP를 직접 반환하며 StatefulSet이 이를 쓴다.

```demo
svc-types-cka
```

<!-- more -->
```bash
kubectl expose deployment web --port=80 --target-port=8080
kubectl expose deployment web --name=web-np --type=NodePort --port=80
kubectl create service nodeport web --tcp=80:8080 --node-port=30080
```

- `expose`는 대상 객체의 selector를 가져온다. 노드 포트를 지정하는 플래그가 없으니 객체를 편집하거나 `create service nodeport`를 쓴다.
- `create service`는 selector를 `app=<service 이름>`으로 설정한다. Pod 라벨과 맞는지 확인한다.
<!-- /more -->

## 4. EndpointSlice

selector가 있는 Service마다 컨트롤 플레인이 일치하는 Pod 주소·포트를 담은 EndpointSlice를 관리한다.

```bash
kubectl get endpointslices -l kubernetes.io/service-name=web
kubectl describe svc web
```

- **readiness probe**에 실패한 Pod는 준비 안 됨으로 표시되어 트래픽을 받지 않는다.
- 옛 `Endpoints` API는 v1.33부터 deprecated다. EndpointSlice를 쓴다.
- selector가 **없는** Service에는 슬라이스가 자동 생성되지 않는다. 외부 백엔드를 가리킬 때 직접 만든다.

```check
q: readiness probe에 실패한 Pod는?
- 삭제된다
+ 트래픽을 받지 않는다
- 재시작된다
why: 준비 안 됨으로 표시됩니다.
```

## 5. kube-proxy와 요청의 길

각 노드의 kube-proxy가 Service 정의를 전달 규칙으로 바꾼다.

| 모드(Linux) | 비고 |
|---|---|
| `iptables` | v1.37의 기본값 |
| `nftables` | 향후 릴리스에서 기본값이 될 예정 |
| `ipvs` | v1.35부터 deprecated |

일부 CNI 플러그인은 kube-proxy를 아예 대체한다.

```demo
service-path-cka
```

<!-- more -->
알아둘 Service 필드:

- `externalTrafficPolicy: Local`은 클라이언트 출발지 IP를 보존하지만, 로컬에 준비된 Pod가 있는 노드만 트래픽을 처리한다.
- `sessionAffinity: ClientIP`는 같은 클라이언트를 같은 Pod로 보낸다.
<!-- /more -->

## 6. 문제 해결 순서

1. Pod가 `Running`이고 **Ready**인가? `kubectl get pods -l app=web`
2. 라벨이 selector와 맞는가? `kubectl get pods --show-labels`와 `kubectl describe svc web`
3. EndpointSlice에 주소가 있는가?
4. `targetPort`가 프로세스가 실제로 듣는 포트인가?
5. 테스트 Pod에서 Pod IP → Service IP → 이름 순으로 접속한다. 실패하는 단계가 계층(Pod, Service 프록시, DNS)을 알려 준다.
6. NetworkPolicy를 확인하고, Service IP가 어디서도 안 되면 kube-proxy Pod를 본다.

```check
q: Service가 안 될 때 흔한 원인이 아닌 것은?
- selector 오류
- targetPort 오류
+ etcd 스냅샷 없음
why: selector, targetPort, Ready를 먼저 봅니다.
```

## 7. 다중 포트와 외부 백엔드

포트가 둘 이상인 Service는 포트마다 이름을 붙여야 한다.

`targetPort: http-web`은 그 `name`을 가진 `containerPort`를 가리키므로, Service를 고치지 않고 Pod의 포트 번호를 바꿀 수 있다.

클러스터 밖의 백엔드는 selector 없는 Service와, 그곳을 가리키는 EndpointSlice를 만든다.

`kubernetes.io/service-name` 라벨이 슬라이스를 Service에 연결한다.

<!-- more -->
```yaml
spec:
  selector:
    app: web
  ports:
  - name: http
    port: 80
    targetPort: http-web
  - name: metrics
    port: 9100
    targetPort: 9100
```

```yaml
apiVersion: v1
kind: Service
metadata:
  name: legacy
spec:
  ports:
  - name: db
    port: 5432
---
apiVersion: discovery.k8s.io/v1
kind: EndpointSlice
metadata:
  name: legacy-1
  labels:
    kubernetes.io/service-name: legacy
addressType: IPv4
ports:
- name: db
  port: 5432
endpoints:
- addresses: ["192.0.2.10"]
```
<!-- /more -->

## 정리와 직접 해보기

- Pod는 각자 IP를 갖고, 노드가 달라도 **NAT 없이** 서로 통신한다. 이를 구현하는 것이 **CNI 플러그인**이다.
- **Service**는 바뀌는 Pod 묶음 앞에 고정된 이름과 IP를 둔다. **selector**로 Pod를 고르고, 준비된 Pod 주소는 **EndpointSlice**에 담긴다.
- `ClusterIP`는 내부용, `NodePort`는 모든 노드에 포트를 열고, `LoadBalancer`는 외부 구현에 주소를 요청한다.
- Service가 안 될 때는 대개 **selector** 오류, **targetPort** 오류, 또는 Pod가 **Ready가 아니다**.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Service", "Connecting Applications with Services", "Debug Services".

### 과제 1: Deployment 노출

Deployment `shop`(이미지 `nginx`, replica 3)과, 포트 8000에서 80으로 보내는 ClusterIP Service `shop-svc`를 만들어라.

```bash
kubectl create deployment shop --image=nginx --replicas=3
kubectl expose deployment shop --name=shop-svc --port=8000 --target-port=80
kubectl get endpointslices -l kubernetes.io/service-name=shop-svc
kubectl run tmp --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://shop-svc:8000
```

### 과제 2: 고정 노드 포트

같은 Deployment를 노드 포트 `30090`의 NodePort `shop-np`로 노출하라.

```bash
kubectl expose deployment shop --name=shop-np --type=NodePort --port=80 --dry-run=client -o yaml > np.yaml
# port 항목 아래에 nodePort: 30090 추가
kubectl apply -f np.yaml
kubectl get svc shop-np
curl -s http://<node-ip>:30090 | head -n 4
```

### 과제 3: 고장난 Service 수리

Service `api`가 응답하지 않는다.

```bash
kubectl describe svc api
kubectl get pods --show-labels
kubectl get endpointslices -l kubernetes.io/service-name=api
kubectl patch svc api -p '{"spec":{"selector":{"app":"api"}}}'
kubectl get endpointslices -l kubernetes.io/service-name=api
```

### 과제 4: headless Service

`app=db` Pod를 위한 포트 5432의 headless Service `db`를 만들고, 이름 조회가 Pod IP를 반환하는지 보여라.

```bash
kubectl create service clusterip db --clusterip=None --tcp=5432:5432
kubectl get svc db -o jsonpath='{.spec.clusterIP}{"\n"}'
kubectl get endpointslices -l kubernetes.io/service-name=db
kubectl run tmp --image=busybox:1.28 --rm -it --restart=Never -- nslookup db
```

첫 출력은 `None`이고, 조회 결과에는 준비된 Pod마다 주소가 하나씩 나온다. 생성된 selector가 `app=db`라서 여기서는 라벨이 맞는다.

- **CNI** : 네트워크 플러그인이 Pod를 연결하는 데 쓰는 인터페이스.
- **Service** : Pod 묶음에 주는 고정된 주소와 이름.
- **selector** : 어떤 Pod가 Service의 뒤가 될지 정하는 라벨 조건.
- **EndpointSlice** : Service의 백엔드 주소 목록을 담는 객체.
- **ClusterIP** : 클러스터 안에서 접근하는 가상 IP.
- **headless Service** : 가상 IP 없이 Pod IP로 해석되는 Service.
- **kube-proxy** : Service 전달 규칙을 설정하는 노드 구성 요소.
- **readiness probe** : Pod가 트래픽을 받아도 되는지 판단하는 검사.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 포트 설정이 맞는데 Service의 EndpointSlice가 비어 있다. 가장 유력한 원인은?

A) kube-proxy가 `iptables` 모드다  
B) selector가 어떤 Pod 라벨과도 일치하지 않는다  
C) Service 종류가 `ClusterIP`다  
D) 일치하는 Pod들이 클러스터의 서로 다른 두 노드에 나뉘어 배치되어 있다  

**정답: B**  
해설: 주소는 selector에 맞는 Pod에서 나온다. 프록시 모드, 종류, 노드 분산은 목록을 비우지 않는다.

---

**문제 2.** `port: 80`, `targetPort: 8080`인 Service에서 애플리케이션이 들어야 하는 곳은?

A) Pod의 80 포트  
B) 노드의 30080 포트  
C) 80과 8080 모두  
D) Pod의 8080 포트  

**정답: D**  
해설: `port`는 Service의 것이고 `targetPort`가 트래픽이 전달되는 Pod 포트다.

---

**문제 3.** 순수 kubeadm 클러스터에서 `LoadBalancer` Service의 외부 IP가 `<pending>`이다. 이유는?

A) 로드밸런서 주소를 제공하는 구성 요소가 클러스터에 없다  
B) selector가 잘못됐다  
C) `LoadBalancer` Service는 headless Service를 먼저 만들어야만 동작한다  
D) Pod에 `hostNetwork: true`가 필요하다  

**정답: A**  
해설: 주소는 클라우드 컨트롤러나 로드밸런서 구현이 할당한다. 노드 포트는 여전히 동작한다.

---

**문제 4.** YAML 편집 없이 특정 노드 포트의 NodePort Service를 만드는 명령은?

A) `kubectl expose deployment web --type=NodePort --node-port=30080`  
B) `kubectl run web --port=30080`  
C) `kubectl create service nodeport web --tcp=80:80 --node-port=30080`  
D) `kubectl create nodeport web 30080`  

**정답: C**  
해설: `create service nodeport`는 `--node-port`를 받는다. `expose`에는 그 플래그가 없고 나머지는 해당 Service를 만들지 않는다.

---

**문제 5.** Pod IP로는 접속되는데 Service IP는 모든 노드에서 실패한다. 조사할 것은?

A) CNI의 Pod CIDR 할당  
B) kube-proxy(또는 대체 구성 요소) Pod와 규칙  
C) 컨테이너 이미지 태그  
D) Service 뒤에 있는 Pod들의 PersistentVolume 바인딩 상태  

**정답: B**  
해설: Pod 직접 통신이 되므로 Pod 네트워크는 정상이다. Service 가상 IP는 전달 규칙을 만드는 구성 요소에 달려 있다.
