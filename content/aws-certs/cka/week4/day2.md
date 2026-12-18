<!-- layout: steps -->
# Day 2 - CoreDNS와 클러스터 DNS

오늘은 CoreDNS가 이름을 어떻게 풀어 주는지, 그리고 해석이 안 될 때 확인할 순서를 본다.

## 1. 구성 요소

| 객체 | 이름 | 역할 |
|---|---|---|
| Deployment | `coredns` | DNS 서버 Pod |
| Service | `kube-dns` | Pod가 질의하는 고정 IP |
| ConfigMap | `coredns` | Corefile 보관 |
| 라벨 | `k8s-app=kube-dns` | DNS Pod 선택 |

```bash
kubectl get deploy,svc,cm -n kube-system | grep -E 'dns'
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
```

kubelet이 `clusterDNS`·`clusterDomain` 설정으로 각 Pod에 DNS 서버를 알려 준다. kubeadm 노드에서는 `/var/lib/kubelet/config.yaml`에 있다.

## 2. 레코드 형식

| 대상 | 이름 | 해석 결과 |
|---|---|---|
| 일반 Service | `svc.ns.svc.cluster.local` | ClusterIP |
| headless Service | `svc.ns.svc.cluster.local` | 준비된 Pod들의 IP |
| 이름 있는 Service 포트 | `_http._tcp.svc.ns.svc.cluster.local` | 포트와 대상을 담은 SRV |
| IP 기반 Pod | `10-244-1-5.ns.pod.cluster.local` | 해당 Pod IP |
| hostname·subdomain이 있는 Pod | `host.subdomain.ns.svc.cluster.local` | Pod IP |

마지막 형식은 `subdomain`과 이름이 같은 headless Service가 필요하다. StatefulSet이 이를 이용해 `db-0.db.prod.svc.cluster.local`을 만든다.

<!-- more -->
```yaml
apiVersion: v1
kind: Service
metadata:
  name: db
spec:
  clusterIP: None
  selector:
    app: db
  ports:
  - name: pg
    port: 5432
```
<!-- /more -->

## 3. search 도메인과 ndots

Pod의 리졸버 파일은 보통 이렇게 생겼다.

```text
nameserver 10.96.0.10
search default.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
```

- `web` 같은 짧은 이름은 search 접미사를 붙여 시도하므로 **같은 네임스페이스**의 Service만 찾는다.
- 다른 네임스페이스에서는 `web.prod`나 전체 이름을 쓴다.
- 점이 5개 미만인 이름은 search 목록을 먼저 거친다. 그래서 외부 이름은 성공하기 전에 실패 조회가 여러 번 생길 수 있다. 끝에 점을 찍으면(`example.com.`) search를 건너뛴다.

```demo
dns-names-cka
```

```check
q: default의 Pod에서 prod의 web을 부르는 이름은?
- web
+ web.prod
- prod.web
why: 순서는 service.namespace입니다.
```

## 4. dnsPolicy

| 값 | 동작 |
|---|---|
| `ClusterFirst` | Pod의 기본값. 클러스터 이름은 클러스터 DNS, 나머지는 전달 |
| `Default` | 노드의 리졸버 설정을 상속 |
| `ClusterFirstWithHostNet` | `hostNetwork` Pod에서 클러스터 DNS 사용 |
| `None` | `dnsConfig`에 준 값만 사용 |

이름과 달리 `Default`는 기본값이 아니다.

<!-- more -->
```yaml
spec:
  dnsPolicy: None
  dnsConfig:
    nameservers: ["10.96.0.10"]
    searches: ["prod.svc.cluster.local"]
    options:
    - name: ndots
      value: "2"
```
<!-- /more -->

## 5. Corefile

```text
.:53 {
    errors
    health {
        lameduck 5s
    }
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}
```

| 플러그인 | 목적 |
|---|---|
| `kubernetes` | 클러스터 도메인에 응답 |
| `forward` | 나머지 질의를 상위로 전달 |
| `cache` | 응답 캐시 |
| `reload` | Corefile 변경 반영 |
| `loop` | 전달 루프를 감지하면 중단 |
| `errors`, `health`, `ready` | 로그와 상태 검사 |

<!-- more -->
특정 접미사를 지정 서버로 보내려면 블록을 하나 더 추가한다.

```text
corp.example:53 {
    errors
    cache 30
    forward . 10.150.0.1
}
```

```bash
kubectl edit configmap coredns -n kube-system
kubectl rollout restart deployment coredns -n kube-system   # 선택. reload로도 반영된다
```

ConfigMap을 먼저 백업한다. 자동 reload는 최대 2분가량 걸릴 수 있다.
<!-- /more -->

## 6. DNS 문제 해결

```bash
kubectl run dnstest --image=busybox:1.28 --restart=Never -- sleep 3600
kubectl exec dnstest -- cat /etc/resolv.conf
kubectl exec dnstest -- nslookup kubernetes.default
kubectl get pods -n kube-system -l k8s-app=kube-dns
kubectl logs -n kube-system -l k8s-app=kube-dns
kubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns
```

| 증상 | 유력한 원인 |
|---|---|
| CoreDNS `Pending` | CNI 플러그인 없음, 또는 스케줄 가능한 노드 없음 |
| 루프 메시지와 함께 `CrashLoopBackOff` | 노드 리졸버가 자기 자신을 가리킴 |
| 특정 네임스페이스만 타임아웃 | egress NetworkPolicy가 53 포트를 차단 |
| 클러스터 이름은 되고 외부 이름은 실패 | `forward`의 상위 서버에 도달 불가 |
| 짧은 이름은 실패, 전체 이름은 성공 | 호출자가 다른 네임스페이스에 있음 |

```demo
dns-debug-cka
```

```check
q: 특정 네임스페이스만 DNS가 타임아웃되면?
+ egress 정책이 53을 막았다
- CoreDNS가 삭제됐다
- etcd가 멈췄다
why: 그 네임스페이스의 정책을 먼저 의심합니다.
```

<!-- more -->
- CoreDNS는 평범한 Deployment라 `kubectl scale`과 리소스 설정이 그대로 적용된다.
- replica를 최소 2개, 서로 다른 노드에 두어 노드 하나가 죽어도 이름 해석이 끊기지 않게 한다.
- Service가 많은 클러스터에서는 `OOMKilled` 재시작을 확인하고, 있으면 메모리 limit을 올린다.

```bash
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
kubectl describe deploy coredns -n kube-system
```
<!-- /more -->

## 7. kubelet과 Service IP의 일치

Pod `resolv.conf`의 주소는 kubelet이 넣으므로 `kube-dns` Service의 ClusterIP와 같아야 한다. CoreDNS는 정상인데 새 Pod마다 해석에 실패하면 둘을 비교한다.

```bash
kubectl get svc kube-dns -n kube-system -o jsonpath='{.spec.clusterIP}{"\n"}'
grep -A2 clusterDNS /var/lib/kubelet/config.yaml
```

노드의 kubelet 설정을 고친 뒤에는 `systemctl restart kubelet`으로 재시작하고 영향받은 Pod를 다시 만든다. 기존 Pod는 처음 받은 리졸버 파일을 계속 쓴다.

## 정리와 직접 해보기

- **CoreDNS**는 `kube-system`의 Deployment로 돌고, **`kube-dns`** 라는 Service 뒤에 있다.
- Service는 `service.namespace.svc.cluster.local`로 해석된다. 같은 네임스페이스라면 짧은 이름으로 충분하다.
- CoreDNS 동작은 `coredns` ConfigMap의 **Corefile**이 정한다.
- 이름 해석이 안 되면 Pod의 `/etc/resolv.conf` → CoreDNS Pod → `kube-dns` Service와 EndpointSlice → Corefile과 네트워크 정책 순으로 본다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "DNS for Services and Pods", "Debugging DNS Resolution", "Customizing DNS Service".

### 과제 1: Service와 Pod 조회 기록

`prod`의 Service `web`과 IP가 `10.244.2.7`인 Pod `web-pod`의 조회 결과를 각각 파일로 저장하라.

```bash
kubectl run dnstest --image=busybox:1.28 --restart=Never -- sleep 3600
kubectl exec dnstest -- nslookup web.prod.svc.cluster.local > /tmp/svc.txt
kubectl exec dnstest -- nslookup 10-244-2-7.prod.pod.cluster.local > /tmp/pod.txt
cat /tmp/svc.txt /tmp/pod.txt
```

### 과제 2: stub domain 추가

`corp.internal`을 `10.0.0.53`으로 전달하라.

```bash
kubectl get cm coredns -n kube-system -o yaml > coredns-backup.yaml
kubectl edit cm coredns -n kube-system
```

```text
corp.internal:53 {
    errors
    cache 30
    forward . 10.0.0.53
}
```

`kubectl logs -n kube-system -l k8s-app=kube-dns`에 구문 오류가 없는지와 해당 도메인 이름 조회로 확인한다.

### 과제 3: DNS 복구

모든 조회가 타임아웃된다.

```bash
kubectl get deploy coredns -n kube-system
kubectl scale deployment coredns -n kube-system --replicas=2
kubectl rollout status deployment coredns -n kube-system
kubectl exec dnstest -- nslookup kubernetes.default
```

### 과제 4: 자체 리졸버 설정을 가진 Pod

클러스터 DNS 서버만 쓰고 `prod.svc.cluster.local`을 검색하며 `ndots`가 2인 Pod `custom-dns`를 만들어라. `kubectl run custom-dns --image=busybox:1.28 --dry-run=client -o yaml -- sleep 3600`에서 시작해, 위의 `dnsPolicy`·`dnsConfig` 블록을 자기 `kube-dns` ClusterIP로 채워 넣고 적용한 뒤 `kubectl exec custom-dns -- cat /etc/resolv.conf`로 확인한다.

- **CoreDNS** : 클러스터 안의 질의에 답하는 DNS 서버.
- **Corefile** : CoreDNS의 설정 파일.
- **search 도메인** : 짧은 이름에 자동으로 붙는 접미사.
- **ndots** : 점 개수가 이보다 적으면 search 목록을 먼저 시도하는 기준.
- **SRV 레코드** : 대상과 함께 포트를 담는 DNS 레코드.
- **stub domain** : 전용 DNS 서버로 전달하는 접미사.
- **headless Service** : DNS 이름이 Pod IP를 반환하는 Service.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `dev` 네임스페이스의 Pod가 `prod`의 Service `api`에 접속해야 한다. 동작하는 이름은?

A) `api`  
B) `api.prod`  
C) `prod.api.cluster.local`  
D) `api.svc`  

**정답: B**  
해설: search 목록이 `api.prod`를 `api.prod.svc.cluster.local`로 확장한다. 이름만 쓰면 호출자의 네임스페이스를 찾는다.

---

**문제 2.** kubeadm 클러스터에서 CoreDNS의 전달 동작을 바꾸는 곳은?

A) 클러스터의 각 컨트롤 플레인 노드에 있는 `/etc/hosts` 파일  
B) `kube-dns` Service의 spec  
C) kubelet 서비스 유닛  
D) `kube-system`의 `coredns` ConfigMap  

**정답: D**  
해설: Corefile이 그 ConfigMap에 있다. Service는 주소만 제공하고 kubelet은 어떤 서버를 쓸지만 알려 준다.

---

**문제 3.** `hostNetwork: true` Pod가 클러스터 Service 이름을 해석하지 못한다. 해결 설정은?

A) `dnsPolicy: ClusterFirstWithHostNet`  
B) `dnsPolicy: Default`  
C) `hostPID: true`  
D) `ndots: 0`을 준 `dnsPolicy: ClusterFirst`  

**정답: A**  
해설: 그렇지 않으면 호스트 네트워크 Pod는 노드의 리졸버를 쓴다. `ClusterFirstWithHostNet`이 클러스터 DNS를 쓰게 한다.

---

**문제 4.** default-deny egress NetworkPolicy를 적용한 뒤 Pod가 어떤 이름도 해석하지 못한다. 빠진 것은?

A) DNS Pod의 응답을 받아들이도록 클라이언트 Pod에 추가하는 ingress 규칙  
B) 새 CoreDNS replica  
C) DNS Pod로의 UDP·TCP 53 포트를 허용하는 egress 규칙  
D) CoreDNS용 headless Service  

**정답: C**  
해설: DNS 질의는 클라이언트의 egress 트래픽이라 명시적으로 허용하기 전까지 차단된다.

---

**문제 5.** selector가 있는 headless Service의 DNS 이름은 무엇을 반환하는가?

A) ClusterIP  
B) 준비된 Pod들의 IP 주소  
C) 노드 IP  
D) API 서버를 가리키는 CNAME  

**정답: B**  
해설: `clusterIP: None`이면 가상 IP가 없어 DNS가 Pod 주소로 답한다.
