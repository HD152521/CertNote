<!-- layout: steps -->
# Day 5 - 5주차 복습: 트러블슈팅

오늘은 5주차의 트러블슈팅을 판단 지도와 흔한 수정 패턴으로 묶는다.

## 1. 증거부터 모으기

| 보이는 것 | 첫 명령 | 의심 영역 |
|---|---|---|
| 노드 `NotReady` | `kubectl describe node` | kubelet, 런타임, CNI |
| `kubectl` connection refused | `crictl ps -a` | API 서버, etcd, kubelet |
| 이벤트 없는 Pending | `kubectl get pods -n kube-system` | 스케줄러 |
| `FailedScheduling` Pending | `kubectl describe pod` | 자원, 테인트, PVC |
| `CrashLoopBackOff` | `kubectl logs --previous` | 앱 또는 명령 |
| `ImagePullBackOff` | `kubectl describe pod` | 이미지, 자격 증명 |
| Service 무응답 | `kubectl get endpointslices` | 셀렉터, readiness, 포트 |
| 이름 조회 실패 | CoreDNS Pod 확인 | DNS, egress 정책 |

```demo
evidence-order-cka
```

## 2. 기억할 경로와 명령

| 경로 | 내용 |
|---|---|
| `/etc/kubernetes/manifests` | 정적 Pod 매니페스트 |
| `/var/lib/kubelet/config.yaml` | kubelet 설정 |
| `/etc/kubernetes/kubelet.conf` | kubelet kubeconfig |
| `/etc/kubernetes/pki` | 인증서 |
| `/var/log/pods` | 컨테이너 로그 파일 |
| `/etc/cni/net.d` | CNI 설정 |

```bash
kubectl get nodes,pods -A -o wide
kubectl describe pod NAME -n NS
kubectl events --for pod/NAME -n NS
kubectl logs NAME -n NS -c CONTAINER --previous
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 50
crictl ps -a
crictl logs CONTAINER_ID
kubeadm certs check-expiration
```

```check
q: API 서버가 죽었을 때 컨테이너 로그를 보는 명령은?
- kubectl logs
+ crictl logs
- helm history
why: crictl은 런타임과 직접 통신합니다.
```

## 3. 흔한 수정 패턴

| 장애 | 조치 |
|---|---|
| kubelet 중지 | `systemctl enable --now kubelet` |
| 런타임 중지 | `systemctl enable --now containerd` 뒤 kubelet 재시작 |
| 정적 Pod의 잘못된 플래그 | 매니페스트를 고치고 컨테이너 복귀를 기다림 |
| 셀렉터 불일치 | `kubectl set selector` 또는 `kubectl edit svc` |
| ConfigMap·Secret 없음 | `kubectl create cm` 또는 `kubectl create secret` 뒤 Pod 확인 |
| 잘못된 이미지 | Pod가 아니라 컨트롤러에 `kubectl set image` |
| cordon된 노드 | `kubectl uncordon` |

- Pod를 소유한 컨트롤러를 고친다. Deployment가 만든 Pod를 고치면 다음 롤아웃에서 사라진다.
- `ownerReferences`나 Pod 이름 규칙으로 컨트롤러를 찾는다.

```demo
fix-patterns-cka
```

```check
q: Deployment가 만든 Pod를 직접 고치면?
+ 다음 롤아웃에서 사라진다
- 영구 반영된다
- Deployment가 삭제된다
why: 소유한 컨트롤러를 고칩니다.
```

## 4. 시험 습관

- 과제를 읽고 `ssh`로 들어갈 호스트를 적는다. 중첩 SSH는 지원되지 않으므로 다음 호스트 전에 `exit`한다.
- 하나만 바꾸고 확인한다. 여러 수정을 쌓지 않는다.
- 매니페스트 백업은 manifests 디렉터리 밖에 둔다.
- 서비스 조치는 `systemctl enable --now`로 영속화한다.
- 네임스페이스와 이름을 포함해 최종 상태가 과제 문장과 맞는지 확인한다.

## 5. 자가 점검

- 아무것도 찾아보지 않고 멈춘 kubelet을 복구할 수 있는가?
- `kubectl`이 거절될 때 볼 세 곳(컨테이너 목록, 컨테이너 로그, kubelet 저널)을 말할 수 있는가?
- 빈 EndpointSlice에서 셀렉터와 readiness 중 무엇이 문제인지 가릴 수 있는가?
- DNS가 깨지지 않는 egress 정책을 쓸 수 있는가?

## 정리와 직접 해보기

- 모든 문제는 가장 값싼 증거부터 본다. `get`, `describe`, 이벤트, 그다음 로그다.
- 노드: 컨디션을 먼저 보고, 호스트의 kubelet과 containerd를 본다.
- 컨트롤 플레인: `/etc/kubernetes/manifests`의 정적 Pod. API가 죽으면 `crictl`로 읽는다.
- 애플리케이션: `logs --previous`, 종료 코드, Pod 상태 이름.
- 네트워크: Pod, EndpointSlice, Service, DNS, kube-proxy, CNI, NetworkPolicy 순.

<!-- more -->
허용 문서: `kubernetes.io/docs/tasks/debug/`.

### 과제 1. 노드와 Pod의 복합 장애

`worker1`의 Pod가 멈춰 있다. 노드는 `NotReady`이고 containerd가 중지되어 있다. 복구하라.

풀이:

```bash
kubectl describe node worker1
ssh worker1
sudo systemctl status containerd kubelet
sudo systemctl enable --now containerd
sudo systemctl restart kubelet
exit
```

확인:

```bash
kubectl get node worker1
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
```

### 과제 2. 앱이 데이터베이스에 접속하지 못함

`shop`의 `app`이 Service `db`에 접속하지 못하고, Service에 엔드포인트가 없다.

풀이:

```bash
kubectl get svc db -n shop -o jsonpath='{.spec.selector}'
kubectl get pods -n shop --show-labels
kubectl edit svc db -n shop
```

확인:

```bash
kubectl get endpointslices -n shop -l kubernetes.io/service-name=db
```

### 과제 3. 증거 수집

`shop` 네임스페이스의 `Warning` 이벤트를 모두 `/tmp/warnings.txt`에 써라.

풀이:

```bash
kubectl get events -n shop --field-selector type=Warning --sort-by=.lastTimestamp > /tmp/warnings.txt
```

확인:

```bash
head /tmp/warnings.txt
```

- **트리아지(triage)** : 증상을 빠르게 분류해 문제 계층을 찾는 것.
- **이벤트** : 객체에 일어난 일을 담는 수명이 짧은 기록.
- **정적 Pod** : kubelet이 로컬 매니페스트로 실행하는 Pod.
- **엔드포인트** : Service 트래픽을 실제로 받는 주소와 포트.
- **readiness 프로브** : Pod가 트래픽을 받아도 되는지 정하는 검사.
- **종료 코드** : 프로세스가 어떻게 끝났는지 알려주는 숫자.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 노드가 `NotReady`이고 kubelet 저널에 컨테이너 런타임 소켓에 연결할 수 없다고 나온다. 다음으로 확인할 것은?

A) 컨트롤 플레인의 kube-scheduler 매니페스트  
B) 그 노드의 containerd 서비스  
C) `kube-dns` Service의 엔드포인트  
D) 영향받은 앱의 Deployment 롤아웃 이력  

**정답: B**  
해설: kubelet은 CRI 런타임 없이 Pod를 돌릴 수 없으므로 다음 계층은 containerd다. 스케줄러, DNS, 롤아웃으로는 런타임 소켓 부재를 설명할 수 없다.

---

**문제 2.** API 서버가 내려간 상태에서 etcd 컨테이너가 계속 종료되는 이유를 보려 한다. 동작하는 명령 순서는?

A) `kubectl get pod -n kube-system` 다음에 `kubectl logs`  
B) `kubectl describe node` 다음에 `kubectl top node`  
C) `systemctl status etcd` 다음에 `journalctl -u etcd`  
D) `crictl ps -a` 다음에 컨테이너 ID로 `crictl logs`  

**정답: D**  
해설: kubeadm 클러스터에서 etcd는 systemd 서비스가 아니라 정적 Pod이고, `kubectl`은 API 서버가, API 서버는 etcd가 필요하다.

---

**문제 3.** 새 Pod가 허용되지 않은 테인트에 대한 `FailedScheduling` 이벤트와 함께 `Pending`이다. 맞는 설명은?

A) 스케줄러는 동작 중이고 어떤 노드도 Pod를 받아들이지 못했다  
B) 스케줄러가 죽었으므로 매니페스트로 재시작해야 한다  
C) 대상 노드의 kubelet이 이미지 pull 중에 죽었다  
D) CoreDNS가 선택된 노드의 이름을 해석하지 못한다  

**정답: A**  
해설: `FailedScheduling` 이벤트는 스케줄러가 남기므로 동작 중이다. 이미지 pull은 노드가 배정된 뒤에야 일어난다.

---

**문제 4.** Pod `web`의 컨테이너 `app`에서 이전에 죽은 인스턴스의 로그를 보는 명령은?

A) `kubectl logs web -c app --tail=0`  
B) `kubectl logs web --all-containers`  
C) `kubectl logs web -c app --previous`  
D) `kubectl attach web -c app`  

**정답: C**  
해설: `--previous`는 종료된 인스턴스를 고른다. 나머지는 현재 출력만 보이거나 아무것도 보이지 않는다.

---

**문제 5.** 엔드포인트는 정상인데 새 NetworkPolicy 적용 뒤 모든 연결이 타임아웃된다. 가장 유력한 원인은?

A) Service를 삭제해 `clusterIP`를 다시 만들어야 한다  
B) Pod가 요청에 답하려면 CPU가 더 필요하다  
C) kube-proxy를 다른 프록시 모드로 바꿔야 한다  
D) 정책이 Pod를 선택하면서 이 출발지와 포트를 허용하지 않는다  

**정답: D**  
해설: 선택된 Pod는 정책이 허용한 것만 받고, 차단된 패킷은 보통 버려져 타임아웃처럼 보인다. 나머지 조치는 정책 문제를 해결하지 않는다.

---

**문제 6.** `/etc/kubernetes/manifests/kube-scheduler.yaml`을 고친 뒤 Pod가 돌아오지 않고 컨테이너도 없다. 이유가 기록될 가능성이 가장 큰 곳은?

A) kube-proxy DaemonSet의 로그  
B) 컨트롤 플레인 노드의 kubelet 저널  
C) `default` 네임스페이스의 이벤트에만  
D) CoreDNS ConfigMap  

**정답: B**  
해설: kubelet이 매니페스트를 해석해 컨테이너를 만들므로 해석·생성 오류는 kubelet 저널에 남는다.

---

**문제 7.** `kubectl top pods`가 다른 곳은 되는데 몇 초 전에 만든 Pod는 안 보인다. 합리적인 해석은?

A) Pod에 로그가 없으므로 메트릭을 계산할 수 없다  
B) metrics-server는 Deployment가 관리하는 Pod를 무시한다  
C) 메트릭은 주기적으로 수집되므로 새 Pod는 아직 데이터가 없을 수 있다  
D) Pod에 CPU limit이 있어야 `top`에 나타난다  

**정답: C**  
해설: metrics-server는 일정 간격으로 kubelet을 수집한다. 로그, 소유 관계, limit은 사용량 메트릭의 전제가 아니다.

---

**문제 8.** `kubectl`이 `x509: certificate has expired`로 실패한다. kubeadm 컨트롤 플레인에서 만료 항목을 보여주는 명령은?

A) `kubeadm certs check-expiration`  
B) `kubeadm token list`  
C) `kubectl config get-contexts`  
D) `etcdutl snapshot status`  

**정답: A**  
해설: `check-expiration`은 kubeadm이 관리하는 인증서와 만료일을 보여준다. 토큰, 컨텍스트, 스냅샷 파일은 다른 대상이다.

---

**문제 9.** 노드는 정상이고 Service IP 접속은 되는데 모든 Pod에서 `nslookup web.shop`이 실패한다. 가장 먼저 볼 것은?

A) `web` Service에 정의된 `targetPort`와 포트 이름 설정 전체  
B) CoreDNS Pod와 `kube-dns` Service의 엔드포인트  
C) 모든 워커 노드의 kubelet 인증서  
D) `shop` 네임스페이스의 레이블  

**정답: B**  
해설: IP 경로는 정상이므로 이름 해석만 깨졌다. Service의 `targetPort` 문제라면 IP 접속에도 영향이 있다.

---

**문제 10.** 컨테이너가 시작 직후 종료 코드 127로 끝난다. 유력한 원인은?

A) 메모리 limit을 넘어 커널이 강제 종료했다  
B) liveness 프로브가 세 번 연속 실패했다  
C) 컨테이너가 시작하는 동안 노드가 drain되었다  
D) 지정한 명령이나 실행 파일이 이미지에 없다  

**정답: D**  
해설: 127은 명령을 찾을 수 없다는 셸 관례다. 메모리 종료나 프로브 종료는 137이 되고, drain은 Pod를 축출할 뿐 이 코드를 만들지 않는다.
