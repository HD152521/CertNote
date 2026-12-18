<!-- layout: steps -->
# Day 2 - 컨트롤 플레인 컴포넌트 트러블슈팅

오늘은 API 서버, 스케줄러, 컨트롤러 매니저, etcd가 고장 났을 때 찾는 법을 본다.

## 1. 정적 Pod

- kubelet은 `/var/lib/kubelet/config.yaml`의 `staticPodPath`를 읽고, kubeadm은 이를 `/etc/kubernetes/manifests`로 설정한다.
- 그 안의 파일 하나가 Pod 하나가 된다. API 서버에는 `component-nodename` 이름의 읽기 전용 미러 Pod가 보인다.
- `kubectl`로 미러 Pod를 지워도 정적 Pod는 멈추지 않는다.
- 파일을 디렉터리 밖으로 옮기면 Pod가 멈추고, 다시 넣으면 시작한다.

| 매니페스트 | 역할 |
|---|---|
| `kube-apiserver.yaml` | 클러스터 API의 정문 |
| `etcd.yaml` | 클러스터 상태 저장소 |
| `kube-scheduler.yaml` | Pod를 노드에 배정 |
| `kube-controller-manager.yaml` | Deployment, ReplicaSet 같은 컨트롤러 실행 |

```check
q: kubectl로 미러 Pod를 지우면 정적 Pod는?
- 영구 삭제된다
+ 멈추지 않는다
- 노드를 옮긴다
why: 파일이 디렉터리에 있으면 계속 실행됩니다.
```

## 2. 증상과 컴포넌트

| 증상 | 먼저 볼 곳 |
|---|---|
| `kubectl`이 6443 포트 connection refused | API 서버, 그다음 etcd, kubelet |
| 새 Pod가 이벤트 없이 `Pending` | kube-scheduler |
| `kubectl scale`은 성공하는데 Pod가 안 생김 | kube-controller-manager |
| API 요청이 느리거나 타임아웃 | etcd |
| 특정 노드에서 Service IP가 안 됨 | 그 노드의 kube-proxy |

> ⚠️ **함정**: `FailedScheduling` 이벤트가 있는 `Pending`은 스케줄러가 동작해서 Pod를 거절한 것이다. 이벤트가 하나도 없는 `Pending`은 스케줄러가 안 돌고 있을 가능성이 높다.

```demo
cp-symptoms-cka
```

```check
q: FailedScheduling 이벤트가 있는 Pending은?
+ 스케줄러가 동작해 거절했다
- 스케줄러가 죽었다
- etcd가 죽었다
why: 이벤트를 남긴 것이 스케줄러입니다.
```

## 3. kubectl이 동작할 때

```bash
kubectl get pods -n kube-system -o wide
kubectl describe pod kube-scheduler-controlplane -n kube-system
kubectl logs -n kube-system kube-controller-manager-controlplane
kubectl get events -n kube-system --sort-by=.lastTimestamp
kubectl get --raw='/readyz?verbose'
```

- `/readyz?verbose`는 etcd를 포함한 API 서버의 개별 점검 항목을 보여준다.
- `kubectl get componentstatuses`는 deprecated이므로 의존하지 않는다.

## 4. kubectl이 동작하지 않을 때

```bash
ssh controlplane
sudo -i
crictl ps -a | grep -E 'apiserver|etcd|scheduler|controller'
crictl logs CONTAINER_ID
ls /var/log/pods/ /var/log/containers/
journalctl -u kubelet --no-pager | tail -n 40
```

결과는 이렇게 읽는다.

| 보이는 것 | 뜻 |
|---|---|
| 컨테이너가 있고 `Exited`가 반복됨 | 컴포넌트가 죽는다. `crictl logs`를 읽는다 |
| 해당 컨테이너가 아예 없음 | kubelet이 만들지 못했다. kubelet 저널을 읽는다 |
| 컨테이너는 `Running`인데 API 거절 | 포트, 주소, 인증서를 확인한다 |

```demo
no-kubectl-cka
```

## 5. 흔한 매니페스트 오류

| 오류 | 보이는 것 | 조치 |
|---|---|---|
| 플래그 오타 | 로그에 unknown flag | 플래그 이름 수정 |
| 인증서·키 경로 오류 | 로그에 no such file or directory | 경로와 `hostPath` 볼륨 수정 |
| `--etcd-servers` 주소나 포트 오류 | API 서버가 etcd에 연결 불가 | 올바른 URL 복원(보통 `https://127.0.0.1:2379`) |
| 이미지 태그 오류 | 컨테이너가 없고 저널에 pull 오류 | 클러스터 버전에 맞는 태그 지정 |
| YAML 문법 오류 | Pod가 나타나지 않고 kubelet이 디코드 오류 기록 | 들여쓰기 수정 |
| `resources.requests` 과다 | 자원 부족으로 정적 Pod 거절 | 요청량 낮추기 |

```bash
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
vi /etc/kubernetes/manifests/kube-apiserver.yaml
watch crictl ps
```

- 백업은 manifests 디렉터리 밖에 둔다. 안에 두면 kubelet이 실행하려 할 수 있다.
- 변경 후 API 서버가 돌아오기까지 1~2분 걸릴 수 있다.

## 6. 인증서와 etcd

```bash
kubeadm certs check-expiration
kubeadm certs renew all
```

- kubeadm이 만든 리프 인증서는 기본 1년, CA는 10년 유효하다.
- 수동 갱신 후에는 컨트롤 플레인 정적 Pod를 재시작해야 새 파일을 읽는다.
- 로그의 `x509: certificate has expired`가 이 문제의 특징이다.
- `kubectl`이 엉뚱한 서버를 보면 `kubectl config view`와 kubeconfig의 `server:` 값을 확인한다.

<!-- more -->
```bash
ETCDCTL_API=3 etcdctl \
  --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  endpoint health
```

- 상태 확인, 스냅샷 저장 같은 네트워크 작업은 `etcdctl`이다.
- 복원처럼 스냅샷 파일을 다루는 오프라인 작업은 `etcdutl`이다.
<!-- /more -->

## 7. 빠른 트리아지 순서

클러스터가 이상한데 어느 컴포넌트인지 모를 때 이 순서로 실행한다.

1. `kubectl get nodes` - API가 응답하기는 하는가?
2. `kubectl get pods -n kube-system -o wide` - 어떤 컴포넌트가 재시작 중이거나 없는가?
3. 컨트롤 플레인에서 `crictl ps -a` - 컨테이너가 있는가, 몇 번 종료됐는가?
4. 실패한 컨테이너는 `crictl logs`, 컨테이너가 없으면 `journalctl -u kubelet`.
5. 고장 난 매니페스트를 정상 모습과 비교한다. 이미지 태그, 플래그, 볼륨 경로, 포트다.

- 고친 뒤에는 컴포넌트가 `Running`이 되고 재시작 횟수가 더 늘지 않을 때까지 지켜본다.
- 몇 초 동안만 Running이었다가 종료되는 컴포넌트는 아직 고장이다.

## 정리와 직접 해보기

- kubeadm 클러스터에서 API 서버, 스케줄러, 컨트롤러 매니저, etcd는 `/etc/kubernetes/manifests`의 정적 Pod로 실행된다.
- 컨트롤 플레인 노드의 kubelet이 이 디렉터리를 감시하므로, 매니페스트를 고치면 `kubectl` 없이도 컴포넌트가 다시 뜬다.
- `kubectl`이 안 될 때는 `crictl ps -a`, `crictl logs`, `/var/log/pods`, `journalctl -u kubelet`을 쓴다.
- 증상이 컴포넌트를 가리킨다. Pending Pod는 스케줄러, 생기지 않는 레플리카는 컨트롤러 매니저를 의심한다.
- 매니페스트를 고치기 전에는 항상 manifests 디렉터리 밖에 백업한다.

<!-- more -->
허용 문서: `kubernetes.io/docs/tasks/debug/debug-cluster/`, `kubernetes.io/docs/tasks/configure-pod-container/static-pod/`, `kubernetes.io/docs/tasks/debug/debug-cluster/crictl/`.

### 과제 1. 실행되지 않는 스케줄러 고치기

새 Pod가 이벤트 없이 `Pending`에 머문다. 클러스터를 고쳐라.

풀이:

```bash
kubectl get pods -n kube-system | grep scheduler
ssh controlplane
sudo -i
ls /etc/kubernetes/manifests/
crictl ps -a | grep scheduler
journalctl -u kubelet --no-pager | grep -i scheduler | tail
vi /etc/kubernetes/manifests/kube-scheduler.yaml
```

확인:

```bash
kubectl run probe --image=nginx
kubectl get pod probe -o wide
kubectl delete pod probe
```

### 과제 2. 잘못된 etcd URL의 API 서버 복구

`kubectl get nodes`가 connection refused를 반환한다.

풀이:

```bash
ssh controlplane
sudo -i
crictl ps -a | grep apiserver
crictl logs CONTAINER_ID 2>&1 | tail -n 20
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver.bak
vi /etc/kubernetes/manifests/kube-apiserver.yaml
```

```yaml
    - --etcd-servers=https://127.0.0.1:2379
```

확인:

```bash
kubectl get --raw='/readyz?verbose'
kubectl get nodes
```

### 과제 3. 인증서 만료 보고

kubeadm 인증서 전체의 만료 현황을 `/root/certs.txt`에 저장하라.

풀이:

```bash
sudo kubeadm certs check-expiration | sudo tee /root/certs.txt
```

확인:

```bash
sudo grep apiserver /root/certs.txt
```

- **컨트롤 플레인** : 클러스터에 대한 결정을 내리는 컴포넌트 묶음.
- **정적 Pod** : API 서버 없이 kubelet이 로컬 파일로 실행하는 Pod.
- **미러 Pod** : 정적 Pod를 대표하는 읽기 전용 API 객체.
- **etcd** : 클러스터 상태를 담는 키-값 저장소.
- **kube-scheduler** : 새 Pod가 갈 노드를 고르는 컴포넌트.
- **kube-controller-manager** : 내장 제어 루프를 실행하는 프로세스.
- **x509 인증서** : 컴포넌트 간 TLS에 쓰는 인증서 형식.
- **readyz** : 준비 상태 점검을 알려주는 API 서버 엔드포인트.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Deployment는 생성되는데 ReplicaSet과 Pod가 전혀 만들어지지 않는다. 가장 유력한 원인 컴포넌트는?

A) 워커 노드의 kube-proxy  
B) `kube-system` 네임스페이스의 CoreDNS  
C) 컨트롤 플레인의 kube-controller-manager  
D) 워커 노드의 컨테이너 런타임  

**정답: C**  
해설: ReplicaSet을 만드는 Deployment 컨트롤러는 컨트롤러 매니저 안에서 돈다. kube-proxy는 Service 트래픽, CoreDNS는 이름 해석을 맡고, 런타임은 Pod가 생겨 배정된 뒤에야 움직인다.

---

**문제 2.** 컨트롤 플레인에서 `kubectl`이 connection refused를 반환한다. API 서버 컨테이너가 왜 종료됐는지 보여주는 것은?

A) 종료된 API 서버 컨테이너 ID를 넣은 `crictl logs`  
B) `kube-system`의 API 서버 미러 Pod에 대한 `kubectl logs`  
C) `kubeadm token create --print-join-command`  
D) 컨트롤 플레인 노드에 대한 `kubectl describe node`  

**정답: A**  
해설: API 서버가 내려가면 모든 `kubectl` 명령이 실패하지만 `crictl`은 런타임을 직접 읽는다. 조인 명령은 진단과 관계없다.

---

**문제 3.** manifests 디렉터리의 설정 파일을 바꾼 뒤 정적 Pod를 다시 시작하려면?

A) 미러 Pod에 `kubectl rollout restart`를 실행한다  
B) `kubectl delete pod`로 미러 Pod를 지워 컨트롤러가 다시 만들게 한다  
C) 컴포넌트 이름으로 `systemctl restart`를 실행한다  
D) 별도 조치가 필요 없다. kubelet이 파일 변경을 감지해 Pod를 다시 만든다  

**정답: D**  
해설: kubelet이 manifests 디렉터리를 감시해 변경을 스스로 반영한다. 미러 Pod 삭제는 정적 Pod를 재시작하지 않고, kubeadm의 컨트롤 플레인 컴포넌트는 systemd 서비스가 아니다.

---

**문제 4.** 매니페스트를 편집하기 전 백업은 어디에 두어야 하는가?

A) `/etc/kubernetes/manifests`의 원본 옆에 `.bak` 접미사를 붙여 둔다  
B) `/root`처럼 manifests 디렉터리 밖의 디렉터리에 둔다  
C) `kube-system` 네임스페이스의 ConfigMap에 둔다  
D) `/var/lib/kubelet/config.yaml`에 주석 블록으로 넣어 둔다  

**정답: B**  
해설: kubelet은 접미사와 무관하게 manifests 안의 파일을 Pod 정의로 다룰 수 있어 충돌이 생긴다. API 서버가 고장 나면 ConfigMap은 읽을 수도 없다.

---

**문제 5.** `kubeadm certs renew all` 뒤에 컨트롤 플레인이 새 인증서를 쓰려면 무엇이 더 필요한가?

A) 컨트롤 플레인 노드에서 `kubeadm init`을 다시 실행한다  
B) 컨트롤 플레인에서 모든 노드의 Node 객체를 다시 만든다  
C) 클러스터 CA를 새로 생성한 것으로 교체한다  
D) 컨트롤 플레인 정적 Pod를 재시작해 새 파일을 읽게 한다  

**정답: D**  
해설: 동작 중인 컴포넌트는 재시작 전까지 기존 인증서를 메모리에 유지한다. 갱신에는 클러스터 재초기화, Node 객체 재생성, 새 CA가 필요 없다.
