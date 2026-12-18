<!-- layout: steps -->
# Day 4 - Service와 네트워크 트러블슈팅

오늘은 Service와 네트워크 장애를 Pod부터 한 계층씩 올라가며 찾는다.

## 1. Pod가 정상인가

```bash
kubectl get pods -n shop -l app=web -o wide
kubectl get pods -n shop --show-labels
```

- `Ready`인 Pod만 Service 트래픽을 받는다.
- readiness 프로브가 실패하면 Pod는 재시작 없이 엔드포인트에서 빠진다.

## 2. Service가 그 Pod를 고르는가

```bash
kubectl describe svc web -n shop
kubectl get endpointslices -n shop -l kubernetes.io/service-name=web
kubectl get svc web -n shop -o yaml
```

| 발견 | 유력한 원인 |
|---|---|
| 엔드포인트 없음 | `selector`가 Pod 레이블과 안 맞거나 Ready Pod가 없음 |
| 엔드포인트는 있고 connection refused | `targetPort`가 앱이 듣는 포트와 다름 |
| 엔드포인트는 있고 타임아웃 | NetworkPolicy, 또는 노드·CNI 문제 |
| 이름 붙은 `targetPort`가 해석 안 됨 | 컨테이너 포트 이름이 불일치 |

`Endpoints` API는 v1.33부터 deprecated이므로 EndpointSlice를 본다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: shop
spec:
  selector:
    app: web        # Pod 레이블과 일치해야 함
  ports:
  - port: 80        # Service 포트
    targetPort: 8080   # 컨테이너 포트
```

```demo
svc-faults-cka
```

```check
q: 엔드포인트는 있는데 connection refused라면?
- 셀렉터 불일치
+ targetPort 오류
- CoreDNS 중지
why: 주소는 잡혔지만 포트가 틀렸습니다.
```

## 3. 안에서 시험하기

```bash
kubectl run tmp -n shop --rm -it --restart=Never --image=busybox:1.28 -- sh
# Pod 안에서
wget -qO- -T 2 POD_IP:8080
wget -qO- -T 2 web:80
nslookup web
```

- Pod IP가 실패하면 애플리케이션이나 Pod 네트워크 문제다.
- Pod IP는 되고 Service IP가 안 되면 Service 정의나 kube-proxy를 본다.
- Service IP는 되고 이름이 안 되면 DNS를 본다.

```demo
svc-debug-order-cka
```

```check
q: Service IP는 되는데 이름이 안 되면?
+ DNS
- 애플리케이션
- targetPort
why: 계층을 하나씩 분리하면 보입니다.
```

## 4. DNS 장애

```bash
kubectl -n kube-system get pods -l k8s-app=kube-dns
kubectl -n kube-system logs -l k8s-app=kube-dns
kubectl -n kube-system get svc kube-dns
kubectl -n kube-system get configmap coredns -o yaml
kubectl exec tmp -- cat /etc/resolv.conf
```

| 증상 | 확인 |
|---|---|
| 모든 조회 실패 | CoreDNS Pod 실행 여부, `kube-dns` Service의 엔드포인트 |
| 다른 네임스페이스만 실패 | `service.namespace` 또는 전체 이름 `service.namespace.svc.cluster.local` 사용 |
| 외부 이름 실패 | Corefile의 `forward` 줄 |
| CoreDNS가 CrashLoopBackOff | 로그: Corefile 문법 오류나 포워딩 루프 |

- CoreDNS의 Service와 Deployment 레이블은 옛 이름 `kube-dns`를 유지한다.
- ConfigMap을 고친 뒤에는 `kubectl -n kube-system rollout restart deployment coredns`로 반영한다.

## 5. kube-proxy와 Pod 네트워크

```bash
kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide
kubectl -n kube-system logs -l k8s-app=kube-proxy
kubectl -n kube-system get configmap kube-proxy -o yaml
kubectl -n kube-system get ds
```

- kube-proxy는 DaemonSet으로 실행되며 노드마다 Service 규칙을 만든다. 리눅스 모드는 `iptables`, `ipvs`, `nftables`이고 v1.37 기본값은 `iptables`다(`ipvs`는 v1.35부터 deprecated).
- 노드에서 규칙을 검색할 수 있다. iptables 모드라면 `iptables-save | grep web`.
- 노드 간 Pod 통신이 안 되면 CNI 플러그인을 본다. DaemonSet Pod와 `/etc/cni/net.d/`를 확인한다.
- 네트워크 플러그인 메시지와 함께 `NotReady`인 노드는 대개 동작하는 CNI가 없다.

## 6. NetworkPolicy 문제

```bash
kubectl get networkpolicy -n shop
kubectl describe networkpolicy -n shop
```

- 어떤 정책이든 한 방향에 대해 Pod를 선택하면, 그 방향은 어떤 정책이 허용한 것 말고는 모두 거부된다.
- 정책은 합산되며 명시적 거부 규칙은 없다.
- 연결은 보내는 쪽 egress와 받는 쪽 ingress가 모두 허용해야 한다.
- egress를 막으면 UDP·TCP 53번을 허용하지 않는 한 DNS가 깨진다.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          kubernetes.io/metadata.name: kube-system
    ports:
    - {protocol: UDP, port: 53}
    - {protocol: TCP, port: 53}
```

- 실제 적용에는 NetworkPolicy를 지원하는 네트워크 플러그인이 필요하다.

## 7. 진입점과 노출 유형

- Ingress: 컨트롤러가 설치되어 있고 `ingressClassName`이 맞으며 백엔드 Service와 포트가 존재하는지 확인한다. `kubectl describe ingress`를 본다.
- Gateway API: `kubectl describe`로 Gateway의 `Accepted`·`Programmed`, HTTPRoute의 `Accepted`·`ResolvedRefs` 컨디션을 확인한다.

| 타입 | 접근 범위 | 흔한 장애 |
|---|---|---|
| ClusterIP | 클러스터 내부 | 셀렉터나 `targetPort` 오류 |
| NodePort | 노드 IP와 30000-32767 포트 | 포트 오류나 방화벽 차단 |
| LoadBalancer | 공급자가 준 외부 주소 | 로드 밸런서 구현이 없으면 `<pending>` 유지 |
| Headless (`clusterIP: None`) | DNS가 Pod IP를 반환 | 클라이언트가 단일 가상 IP를 기대 |

- NodePort 문제는 ClusterIP를 먼저 시험한다. 되면 노드 경로가 문제다.
- 공급자가 없는 순수 kubeadm 클러스터에서 `LoadBalancer`가 `<pending>`인 것은 정상이다.

## 정리와 직접 해보기

- Service는 계층별로 디버깅한다. Pod, EndpointSlice, Service, DNS, kube-proxy와 네트워크 플러그인 순이다.
- 엔드포인트가 비었다면 거의 항상 셀렉터 불일치이거나 Pod가 Ready가 아니다.
- `targetPort`가 틀리면 엔드포인트는 있는데 연결이 거절된다.
- 클러스터 안의 임시 Pod로 Pod IP, Service IP, 이름을 각각 따로 시험한다.
- NetworkPolicy 차단은 타임아웃으로 나타나고, egress 규칙은 53번 DNS를 자주 빠뜨린다.

<!-- more -->
허용 문서: `kubernetes.io/docs/tasks/debug/debug-application/debug-service/`, `kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/`, `kubernetes.io/docs/concepts/services-networking/network-policies/`.

### 과제 1. 엔드포인트 없는 Service 고치기

`shop`의 Service `web`이 응답하지 않는다. Pod 레이블은 `app=web-frontend`다.

풀이:

```bash
kubectl get pods -n shop --show-labels
kubectl set selector svc web app=web-frontend -n shop
```

확인:

```bash
kubectl get endpointslices -n shop -l kubernetes.io/service-name=web
```

### 과제 2. 잘못된 targetPort 고치기

앱은 8080에서 듣는데 Service `api`는 80으로 전달한다.

풀이:

```bash
kubectl patch svc api -n shop --type=json -p='[{"op":"replace","path":"/spec/ports/0/targetPort","value":8080}]'
```

확인:

```bash
kubectl run t -n shop --rm -it --restart=Never --image=busybox:1.28 -- wget -qO- -T 2 api
```

### 과제 3. DNS 해석 복구

모든 Pod에서 `nslookup kubernetes.default`가 실패하고 CoreDNS Pod가 하나도 없다.

풀이:

```bash
kubectl -n kube-system get deploy coredns
kubectl -n kube-system scale deploy coredns --replicas=2
kubectl -n kube-system rollout status deploy coredns
```

확인:

```bash
kubectl run d --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default
```

- **EndpointSlice** : Service 뒤의 네트워크 엔드포인트 목록 객체.
- **셀렉터** : Service나 정책이 Pod를 고르는 레이블 조건.
- **targetPort** : 트래픽을 받는 Pod 쪽 포트.
- **CoreDNS** : 클러스터 이름을 해석하는 DNS 서버.
- **Corefile** : ConfigMap에 저장된 CoreDNS 설정 파일.
- **kube-proxy** : Service 가상 IP를 구현하는 노드 컴포넌트.
- **CNI** : Pod 네트워크를 제공하는 플러그인 인터페이스.
- **Egress** : Pod에서 나가는 트래픽.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod 3개가 `Running`인데 Service에 엔드포인트가 없다. 가장 먼저 확인할 것은?

A) Service 셀렉터와 Pod 레이블, 그리고 준비 상태를 비교한다  
B) 클러스터의 모든 노드에서 kube-proxy를 재시작한다  
C) CNI 플러그인을 다시 설치하고 워커 노드를 재부팅한다  
D) Service 타입을 ClusterIP에서 NodePort로 바꾼다  

**정답: A**  
해설: 엔드포인트는 셀렉터에 맞는 Ready Pod로 만들어진다. kube-proxy와 CNI는 엔드포인트가 생긴 뒤에 작동하고, 타입을 바꿔도 선택 대상은 그대로다.

---

**문제 2.** Pod IP의 8080 요청은 성공하는데 Service 80 요청은 거절된다. EndpointSlice에는 Pod의 포트가 80으로 나온다. 무엇이 잘못인가?

A) CoreDNS가 Service 이름에 오래된 주소를 돌려준다  
B) Pod의 readiness 프로브가 8080에서 실패하고 있다  
C) Service의 `targetPort`가 8080이 아니라 80을 가리킨다  
D) NetworkPolicy가 Pod로의 모든 ingress를 거부한다  

**정답: C**  
해설: 엔드포인트 포트는 `targetPort`에서 오며 80에서 듣는 것이 없다. readiness 실패라면 엔드포인트가 빠지고, 거부 정책이면 타임아웃이며, Service 주소를 쓰면 DNS는 무관하다.

---

**문제 3.** default-deny egress 정책을 넣은 뒤 Service IP로는 접속되는데 이름으로는 안 된다. 해결책은?

A) 네임스페이스의 모든 Pod에 `hostNetwork: true`를 추가한다  
B) 클러스터 DNS Pod로 가는 UDP·TCP 53 egress를 허용한다  
C) DNS Pod에 TCP 80번 ingress 규칙을 추가한다  
D) CoreDNS ConfigMap을 삭제해 기본값으로 되돌린다  

**정답: B**  
해설: 이름 조회는 53번으로 나가는 egress 트래픽이고 거부 정책이 이를 막는다. 다른 곳의 ingress 규칙은 보내는 쪽 egress 제한을 풀지 못하며 나머지는 해롭다.

---

**문제 4.** 같은 노드의 Pod끼리는 통신되는데 다른 노드의 Pod와는 안 된다. 먼저 볼 곳은?

A) Deployment의 업데이트 전략과 리비전 이력  
B) 컨트롤 플레인의 kube-scheduler 로그  
C) 두 Pod의 리소스 requests와 limits  
D) 노드의 CNI 플러그인 Pod와 설정  

**정답: D**  
해설: 노드 간 Pod 트래픽은 네트워크 플러그인의 책임이다. 스케줄링, 롤아웃 설정, 리소스는 패킷을 라우팅하지 않는다.

---

**문제 5.** HTTPRoute가 트래픽을 처리하지 않는다. 백엔드 참조가 거절된 이유는 어디서 확인하는가?

A) Gateway Pod에 대한 `kubectl top` 출력  
B) 라우트의 `spec.hostnames` 목록  
C) `ResolvedRefs` 같은 라우트의 status 컨디션  
D) 백엔드 Deployment의 어노테이션  

**정답: C**  
해설: Gateway API는 문제를 status 컨디션에 보고하며 `ResolvedRefs`가 백엔드 참조를 다룬다. `spec`은 요청한 내용이지 결과가 아니고, `top`은 리소스 사용량만 보여준다.
