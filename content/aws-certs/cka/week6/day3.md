<!-- layout: steps -->
# Day 3 - 종합 과제 2세트

오늘은 네트워크, 패키징, 트러블슈팅 과제 6개를 푼다.

## 1. 세트 진행 방법

| 과제 | 도메인 | 목표 시간 |
|---|---|---|
| 1 계층 간 NetworkPolicy | 서비스와 네트워킹 | 8분 |
| 2 Gateway와 HTTPRoute | 서비스와 네트워킹 | 8분 |
| 3 Helm 설치와 업그레이드 | 클러스터 아키텍처 | 6분 |
| 4 HorizontalPodAutoscaler | 워크로드 | 5분 |
| 5 유지보수 drain | 클러스터 아키텍처 | 6분 |
| 6 고장 난 kubelet | 트러블슈팅 | 10분 |

2번은 Gateway API CRD와 컨트롤러가 있는 클러스터가 필요하다. 4번은 metrics-server가 있어야 현재 값이 보인다.

## 2. Gateway API와 NetworkPolicy

| 객체 | 목적 |
|---|---|
| GatewayClass | 어떤 컨트롤러가 게이트웨이를 구현하는지 |
| Gateway | 리스너: 포트와 프로토콜 |
| HTTPRoute | 호스트·경로 규칙과 백엔드 |

Gateway API 리소스는 CRD이므로 설치해야 사용할 수 있다.

- 하나의 `from` 항목 안에 둘을 쓰면 AND다.
- 목록 항목을 따로 두면 OR다.

```yaml
  - from:
    - namespaceSelector: {matchLabels: {team: a}}
      podSelector: {matchLabels: {role: api}}    # AND
```

```check
q: from 항목 하나에 두 셀렉터를 쓰면?
+ AND
- OR
- 오류
why: 항목을 나누면 OR입니다.
```

## 3. 이 세트의 함정

| 과제 | 함정 | 대비 |
|---|---|---|
| 1 | ingress를 요구했는데 egress 규칙 작성 | 방향을 두 번 읽는다 |
| 2 | 라우트가 엉뚱한 부모에 붙음 | `parentRefs.name`이 Gateway와 일치해야 함 |
| 3 | values 키를 추측 | 차트에 `helm show values` 실행 |
| 4 | 컨테이너에 CPU request 없음 | 오토스케일 전에 request 설정 |
| 5 | `uncordon` 누락 | 같은 과제 안에서 실행 |
| 6 | `daemon-reload` 없이 재시작 | 유닛 변경 뒤에는 reload |

## 4. 트래픽 검증

정책이나 라우트는 실제 트래픽이 요구대로 동작해야 맞다. 허용 경로와 거부 경로를 모두 시험한다.

```bash
k run ok -n shop --rm -it --restart=Never --labels=role=api --image=busybox:1.28 -- nc -zv -w 2 db 5432
k run no -n shop --rm -it --restart=Never --image=busybox:1.28 -- nc -zv -w 2 db 5432
```

- Service `db`가 있고 네트워크 플러그인이 정책을 적용한다면 첫 번째는 연결되고 두 번째는 타임아웃되어야 한다.
- HTTP 라우트는 기대하는 `Host` 헤더를 보낸다.

```bash
curl -H 'Host: shop.example.com' http://GATEWAY_ADDRESS/
```

- `GATEWAY_ADDRESS`는 `kubectl get gateway web-gw`에서 확인한다. 컨트롤러가 Gateway를 구성하지 않았으면 비어 있다.

```demo
verify-traffic-cka
```

## 5. Helm 명령

```bash
helm list -A
helm show values podinfo/podinfo
helm get values front -n web
helm template front podinfo/podinfo --set replicaCount=3
helm uninstall front -n web
```

- `helm template`은 로컬에서 렌더링하므로 매니페스트를 저장하라는 과제에 유용하다.

## 6. 푸는 순서

- drain과 오토스케일러처럼 명령 하나로 끝나는 과제부터 시작한다.
- 그다음 머리가 맑을 때 YAML 과제를 푼다.
- 노드 복구는 SSH 접속과 재확인이 필요하므로 끊기지 않는 시간에 둔다.
- SSH 과제를 마치면 `kubectl`을 치기 전에 올바른 셸로 돌아왔는지 확인한다.

```demo
solving-order-cka
```

```check
q: 유닛이나 drop-in을 바꾼 뒤 필요한 것은?
+ daemon-reload 후 재시작
- etcd 복원
- kubeadm reset
why: systemd가 다시 읽어야 반영됩니다.
```

## 7. 제출 전 확인과 점검

- 매니페스트의 네임스페이스가 과제와 같거나 `-n`으로 적용했다.
- 레이블 키와 값을 기존 Pod에서 그대로 옮겼다.
- NetworkPolicy의 포트 번호는 Service 포트가 아니라 컨테이너 포트다.
- 객체가 단지 `created`가 아니라 기대한 status를 보인다.

- 객체 존재만이 아니라 Gateway의 status 컨디션까지 확인했는가?
- 오토스케일러에 필요한 CPU request를 기억했는가?
- 마지막에 노드를 `uncordon`했는가?

## 정리와 직접 해보기

- 이 세트는 시험에서 시간이 가장 많이 드는 네트워크, 패키징, 트러블슈팅에 집중한다.
- 6개 과제에 45분을 준다.
- Ingress·Gateway 과제는 외워서 치지 말고 문서의 뼈대를 복사해 이름만 고친다.
- 고장 난 클러스터 과제는 바꾸기 전에 증거부터 모은다.
- `kubectl get`만 보지 말고 실제 요청으로 확인한다.

<!-- more -->
허용 문서: `kubernetes.io/docs/concepts/services-networking/network-policies/`, `kubernetes.io/docs/concepts/services-networking/gateway/`, `gateway-api.sigs.k8s.io`, `helm.sh/docs`.

### 과제 1. 데이터베이스 접근 제한

`shop`에서 `role=db` Pod는 `role=api` Pod로부터 오는 TCP 5432만 받게 하라.

풀이:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-allow-api
  namespace: shop
spec:
  podSelector:
    matchLabels:
      role: db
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

확인:

```bash
k describe netpol db-allow-api -n shop
```

### 과제 2. Gateway API로 HTTP 라우팅

GatewayClass `example-class`로 80 포트 Gateway `web-gw`를 만들고 `shop.example.com`을 Service `web`으로 보내라.

풀이:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web-gw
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
  name: web-route
spec:
  parentRefs:
  - name: web-gw
  hostnames: ["shop.example.com"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /
    backendRefs:
    - name: web
      port: 80
```

확인:

```bash
k get gateway web-gw
k describe httproute web-route
```

### 과제 3. Helm 릴리스

`podinfo/podinfo` 차트를 `web` 네임스페이스에 릴리스 `front`로 설치하고, 레플리카를 3으로 올린 뒤 한 번 롤백하라.

풀이:

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm repo update
helm install front podinfo/podinfo -n web --create-namespace
helm upgrade front podinfo/podinfo -n web --set replicaCount=3
helm history front -n web
helm rollback front 1 -n web
```

확인:

```bash
helm list -n web
```

시험에서는 과제가 지정한 저장소와 차트를 쓰고, 키 이름은 `helm show values`로 확인한다.

### 과제 4. 오토스케일

Deployment `api`를 평균 CPU 60% 기준으로 레플리카 2~6으로 조정하라. 컨테이너에 CPU request가 필요하다.

풀이:

```bash
k set resources deploy api --requests=cpu=100m
k autoscale deploy api --min=2 --max=6 --cpu=60%
```

확인:

```bash
k get hpa api
k describe hpa api
```

### 과제 5. 유지보수

`worker2`를 비운 뒤 다시 서비스에 복귀시켜라.

풀이:

```bash
k drain worker2 --ignore-daemonsets --delete-emptydir-data
k get node worker2
k uncordon worker2
```

확인:

```bash
k get node worker2
```

### 과제 6. 고장 난 노드

`worker1`이 `NotReady`다. kubelet drop-in이 잘못된 설정 경로로 시작한다.

풀이:

```bash
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 20
systemctl cat kubelet
# systemctl cat이 보여 주는 파일에서 --config 경로를 고친다
systemctl daemon-reload
systemctl restart kubelet
exit
exit
```

확인:

```bash
k get node worker1
```

`daemon-reload`에 주의한다. 유닛이나 drop-in 변경은 systemd가 다시 읽기 전에는 쓰이지 않는다.

- **GatewayClass** : 게이트웨이를 담당할 컨트롤러를 지정하는 클러스터 범위 틀.
- **HTTPRoute** : Gateway에 붙는 라우팅 규칙.
- **차트** : 템플릿화한 매니페스트를 담은 Helm 패키지.
- **릴리스** : 설치된 차트 인스턴스 하나.
- **HPA** : 메트릭에 따라 레플리카 수를 바꾸는 컨트롤러.
- **PodDisruptionBudget** : 동시에 중단될 수 있는 Pod 수의 한계.
<!-- /more -->

## 📝 연습 문제

**문제 1.** NetworkPolicy의 `from` 한 항목 안에 `namespaceSelector`와 `podSelector`를 대시 없이 함께 썼다. 허용되는 것은?

A) 어느 네임스페이스든 두 셀렉터 중 하나에 맞는 Pod  
B) 맞는 네임스페이스의 모든 Pod와 정책 네임스페이스의 맞는 모든 Pod  
C) 클러스터 네트워크 밖에서 오는 트래픽만  
D) pod 셀렉터에 맞고 맞는 네임스페이스에 속한 Pod  

**정답: D**  
해설: 같은 목록 항목 안의 셀렉터는 AND로 결합한다. 항목을 분리하면 OR가 되며 두 번째 보기가 그 동작이다.

---

**문제 2.** HPA의 현재 CPU 값이 `<unknown>`이다. 새 구성에서 가장 유력한 원인은?

A) 컨테이너에 CPU request가 없거나 메트릭을 가져올 수 없다  
B) 지금 Deployment의 레플리카가 둘 이상이다  
C) Pod 앞의 Service 타입이 ClusterIP다  
D) HPA를 YAML이 아니라 `kubectl autoscale`로 만들었다  

**정답: A**  
해설: 사용률은 request 대비로 계산하고 메트릭 API가 필요하다. 레플리카 수, Service 타입, 생성 방식은 상관없다.

---

**문제 3.** Service로 트래픽을 보내는 호스트·경로 규칙이 담긴 Gateway API 객체는?

A) GatewayClass  
B) Gateway  
C) HTTPRoute  
D) EndpointSlice  

**정답: C**  
해설: HTTPRoute가 매칭 규칙과 `backendRefs`를 가진다. GatewayClass는 컨트롤러를 지정하고 Gateway는 리스너를 정의한다.

---

**문제 4.** kubelet drop-in 파일을 고쳤다. 변경을 적용하는 명령 조합은?

A) `kubeadm reset` 다음에 `kubeadm join`  
B) `systemctl daemon-reload` 다음에 `systemctl restart kubelet`  
C) `kubectl cordon` 다음에 `kubectl uncordon`  
D) `crictl rmp` 다음에 `crictl runp`  

**정답: B**  
해설: systemd가 유닛 파일을 다시 읽은 뒤 서비스를 재시작해야 한다. 노드 리셋은 파괴적이고 나머지는 systemd 유닛을 다시 읽지 않는다.

---

**문제 5.** Helm 릴리스를 이전 리비전으로 되돌리는 명령은?

A) `helm upgrade front --revision=1`  
B) `helm history front --apply 1`  
C) `helm uninstall front --keep-history 1`  
D) `helm rollback front 1`  

**정답: D**  
해설: `helm rollback RELEASE REVISION`이 이전 리비전을 복원한다. `history`는 목록만 보여주고 `uninstall`은 릴리스를 제거한다.
