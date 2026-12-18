<!-- layout: steps -->
# Day 1 - 노드 트러블슈팅

오늘은 NotReady 노드를 바깥에서 안으로 좁혀 가며 고치는 법을 본다.

## 1. 노드 컨디션

`kubectl describe node NAME`의 Conditions 표부터 읽고 나서 노드에 손을 댄다.

| 컨디션 | 정상 값 | 비정상일 때의 뜻 |
|---|---|---|
| `Ready` | `True` | `False`: kubelet이 Pod를 돌릴 수 없다고 보고. `Unknown`: 하트비트가 오지 않음 |
| `MemoryPressure` | `False` | 노드 메모리 부족. 축출이 시작될 수 있다 |
| `DiskPressure` | `False` | 디스크 공간이나 inode 부족 |
| `PIDPressure` | `False` | 노드의 프로세스가 너무 많다 |
| `NetworkUnavailable` | `False` | 노드 네트워크가 제대로 구성되지 않았다 |

- `Message` 열에 원인이 바로 적혀 있는 경우가 많다. 예를 들면 네트워크 플러그인이 준비되지 않았다는 메시지다.
- kubelet은 `.status` 갱신과 `kube-node-lease` 네임스페이스의 Lease 객체로 하트비트를 보낸다.
- `Ready`가 `False`나 `Unknown`으로 계속되면 컨트롤 플레인이 `node.kubernetes.io/not-ready` 또는 `node.kubernetes.io/unreachable` 테인트를 붙인다.
- 기본적으로 Pod는 이 `NoExecute` 테인트를 300초 동안 허용하므로 즉시 축출되지는 않는다.

```demo
node-status-cka
```

```check
q: Ready가 Unknown이라는 것은?
+ 하트비트가 오지 않는다
- kubelet이 문제를 보고했다
- cordon됐다
why: False는 kubelet이 보고한 상태입니다.
```

## 2. NotReady와 SchedulingDisabled

- `Ready,SchedulingDisabled`는 장애가 아니다. 누군가 노드를 cordon한 것이다.
- `NotReady`는 건강 문제이므로 노드에서 조사해야 한다.
- `NotReady,SchedulingDisabled`는 둘 다이므로 건강 문제를 고친 뒤 `uncordon`한다.

## 3. 조사 순서

```bash
kubectl get nodes -o wide
kubectl describe node worker1
kubectl get events -A --field-selector involvedObject.kind=Node
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
```

```bash
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 50
systemctl status containerd
crictl ps -a
df -h
free -m
```

- kubelet이 `inactive (dead)`라면 대개 `systemctl enable --now kubelet`이 필요하다.
- kubelet이 계속 재시작(`activating`)한다면 죽고 있는 것이다. 이유는 저널에 있다.
- 저널이 길면 검색한다. `journalctl -u kubelet | grep -i error | tail`.

```bash
systemctl daemon-reload      # 유닛 파일이나 drop-in을 바꿨을 때만
systemctl restart kubelet
exit
kubectl get nodes -w
```

```demo
node-triage-cka
```

## 4. 자주 만나는 kubelet 장애

| 항목 | 경로 |
|---|---|
| kubelet 설정 | `/var/lib/kubelet/config.yaml` |
| kubeadm이 써 둔 추가 플래그 | `/var/lib/kubelet/kubeadm-flags.env` |
| kubelet kubeconfig | `/etc/kubernetes/kubelet.conf` |
| CA 인증서 | `/etc/kubernetes/pki/ca.crt` |
| 유닛 파일과 drop-in | `systemctl cat kubelet`으로 확인 |

| 저널 메시지 유형 | 유력한 원인 | 조치 |
|---|---|---|
| kubelet 설정 파일 로드 실패 | 경로가 틀렸거나 YAML이 깨짐 | `--config` 경로나 파일 수정 |
| client CA 파일을 읽을 수 없음 | 설정의 `clientCAFile`이 잘못됨 | 실제 CA 경로로 지정 |
| API 서버 연결 거부 | `kubelet.conf`의 서버 주소나 포트가 잘못됨 | `server:` 필드 수정 |
| 런타임이 내려감, 소켓 없음 | containerd 중지 또는 엔드포인트 오류 | containerd 시작, `containerRuntimeEndpoint` 수정 |
| swap 켜진 상태 미지원 | `failSwapOn`이 true인데 swap 활성 | `swapoff -a` 후 fstab 항목 제거 |

> ⚠️ **함정**: 파일을 고치지 않고 kubelet만 재시작하면 몇 초 뒤 똑같이 죽는다. 재시작 뒤에는 저널을 다시 읽는다.

```check
q: 설정 파일을 고치지 않고 kubelet만 재시작하면?
+ 다시 똑같이 죽는다
- 저절로 고쳐진다
- 노드가 삭제된다
why: 원인은 저널에 있습니다.
```

## 5. 컨테이너 런타임

```bash
systemctl status containerd
journalctl -u containerd --no-pager | tail -n 30
crictl info
crictl ps -a
```

- `crictl`은 런타임과 직접 통신하므로 API 서버가 없어도 동작한다.
- `crictl`이 쓰는 엔드포인트는 `/etc/crictl.yaml`에 설정한다.

## 6. 유지보수 작업

```bash
kubectl cordon worker1
kubectl drain worker1 --ignore-daemonsets --delete-emptydir-data
kubectl uncordon worker1
```

- `drain`은 `--ignore-daemonsets` 없이는 DaemonSet Pod 때문에 진행하지 않는다.
- `emptyDir`를 쓰는 Pod에는 `--delete-emptydir-data`가 필요하고, 데이터는 사라진다.
- 컨트롤러가 없는 Pod에는 `--force`가 필요하며 다시 생성되지 않는다.
- PodDisruptionBudget이 축출을 막을 수 있다. `kubectl get pdb -A`로 확인한다.

```check
q: emptyDir를 쓰는 Pod가 있는 노드의 drain에 필요한 것은?
- 없다
+ --delete-emptydir-data
- etcd 백업
why: 데이터가 사라지므로 명시해야 합니다.
```

## 7. SSH를 쓸 수 없을 때

```bash
kubectl debug node/worker1 -it --image=busybox:1.28 --profile=sysadmin
chroot /host
```

- 디버깅 Pod에서는 노드 파일시스템이 `/host`에 마운트된다.
- kubelet이 살아 있어야만 동작한다. kubelet이 죽었으면 SSH가 필요하다.
- 끝나면 `node-debugger-...` Pod를 삭제한다.

## 정리와 직접 해보기

- Troubleshooting은 CKA에서 배점이 가장 큰 도메인(30%)이고, `NotReady` 노드는 그중 대표 과제다.
- 바깥에서 안으로 좁힌다. `kubectl get nodes`, `kubectl describe node`, 그다음 노드에 SSH로 들어가 kubelet과 컨테이너 런타임을 본다.
- 노드에서는 `systemctl status kubelet`과 `journalctl -u kubelet`이 가장 빠른 답을 준다.
- 컨디션이 `Unknown`이면 컨트롤 플레인이 kubelet의 소식을 못 받는 것이고, `Ready`가 `False`면 kubelet이 스스로 문제를 보고하는 것이다.
- `cordon`은 새 스케줄만 막고, `drain`은 Pod까지 내보내며, `uncordon`은 다시 받게 한다.

<!-- more -->
허용 문서: `kubernetes.io/docs/tasks/debug/debug-cluster/`, `kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/`.

### 과제 1. NotReady 노드 복구

`worker1`이 `NotReady`다. 복구하고, 재부팅 뒤에도 유지되게 하라.

풀이:

```bash
kubectl describe node worker1
ssh worker1
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -n 30
systemctl enable --now kubelet
exit
exit
```

확인:

```bash
kubectl get node worker1
```

### 과제 2. 깨진 kubelet 설정 고치기

`worker2`의 kubelet이 설정 파일에 적힌 CA 경로가 존재하지 않아 죽는다.

풀이:

```bash
ssh worker2
sudo -i
journalctl -u kubelet --no-pager | grep -i "ca file" | tail -n 3
ls /etc/kubernetes/pki/
vi /var/lib/kubelet/config.yaml
```

```yaml
authentication:
  x509:
    clientCAFile: /etc/kubernetes/pki/ca.crt
```

```bash
systemctl restart kubelet
```

확인:

```bash
systemctl is-active kubelet
kubectl get node worker2
```

### 과제 3. 유지보수를 위해 노드 비우기

`worker1`을 안전하게 비우고 새 Pod를 막은 뒤, 다시 서비스에 복귀시켜라.

풀이:

```bash
kubectl drain worker1 --ignore-daemonsets --delete-emptydir-data
# 여기서 유지보수 작업
kubectl uncordon worker1
```

확인:

```bash
kubectl get pods -A -o wide --field-selector spec.nodeName=worker1
kubectl get node worker1
```

- **kubelet** : 각 노드에서 Pod를 실행하고 노드 상태를 보고하는 에이전트.
- **노드 컨디션** : `Ready`, `DiskPressure`처럼 Node 객체에 있는 건강 신호.
- **Lease** : kubelet이 가벼운 하트비트로 갱신하는 작은 객체.
- **테인트(taint)** : 톨러레이션이 없는 Pod를 밀어내는 노드의 표시.
- **cordon** : 실행 중인 Pod는 두고 노드를 스케줄 불가로 표시하는 것.
- **drain** : 노드를 cordon하고 그 위의 Pod를 내보내는 것.
- **crictl** : CRI 호환 컨테이너 런타임용 명령줄 클라이언트.
- **drop-in 파일** : 유닛의 일부를 덮어쓰는 systemd 추가 파일.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 노드가 `NotReady`이고 `kubectl describe node`의 모든 컨디션이 `Unknown`이며 kubelet이 상태 보고를 멈췄다는 메시지가 있다. 다음으로 가장 유용한 조치는?

A) Node 객체를 삭제해 컨트롤 플레인이 곧바로 새로 등록하게 만든다  
B) 노드에 SSH로 접속해 kubelet 서비스 상태와 저널을 확인한다  
C) 컨트롤 플레인 노드의 kube-scheduler 정적 Pod를 재시작한다  
D) 그 노드에 `kubectl uncordon`을 실행하고 컨디션이 풀리길 기다린다  

**정답: B**  
해설: `Unknown`은 컨트롤 플레인이 하트비트를 못 받는다는 뜻이므로 kubelet이나 API 서버까지의 경로를 봐야 한다. Node 삭제나 uncordon은 kubelet을 고치지 못하고, 스케줄러는 노드 컨디션을 정하지 않는다.

---

**문제 2.** `kubectl drain worker1`이 DaemonSet이 관리하는 Pod 때문에 실패한다. 이 경우를 위한 옵션은?

A) `--delete-emptydir-data`  
B) `--grace-period=0`  
C) `--force`  
D) `--ignore-daemonsets`  

**정답: D**  
해설: DaemonSet Pod는 곧바로 같은 노드에 다시 생기므로 drain을 진행하려면 `--ignore-daemonsets`가 필요하다. `--delete-emptydir-data`는 로컬 임시 데이터용, `--force`는 컨트롤러 없는 Pod용이다.

---

**문제 3.** 노드에서 API 서버에 접근할 수 없는데 그 노드에서 실행 중인 컨테이너를 보고 싶다. 동작하는 명령은?

A) `crictl ps -a`  
B) `kubectl get pods -A --field-selector spec.nodeName=worker1`  
C) `kubectl describe node worker1`  
D) `kubeadm token list`  

**정답: A**  
해설: `crictl`은 CRI로 런타임과 직접 통신하므로 API 서버가 필요 없다. `kubectl` 명령은 API 서버에 의존하고, `kubeadm token list`는 부트스트랩 토큰만 보여준다.

---

**문제 4.** `/var/lib/kubelet/config.yaml`을 수정한 뒤 변경을 적용하는 방법은?

A) `systemctl daemon-reload`만 실행하고 동작 중인 프로세스는 그대로 둔다  
B) 컨트롤 플레인에서 그 파일에 `kubectl apply -f`를 실행한다  
C) 해당 노드에서 `systemctl restart kubelet`을 실행한다  
D) kubelet이 1분 안에 파일을 자동으로 다시 읽을 때까지 기다린다  

**정답: C**  
해설: kubelet은 시작할 때 설정 파일을 읽으므로 재시작해야 한다. `daemon-reload`는 systemd가 유닛 파일을 다시 읽게 할 뿐이고, 이 파일은 apply할 수 있는 API 객체가 아니다.

---

**문제 5.** 노드 상태가 `Ready,SchedulingDisabled`다. 무슨 뜻인가?

A) 노드가 cordon되었다. 정상이지만 새 Pod는 받지 않는다  
B) kubelet이 멈췄고 노드 컨트롤러가 `NotReady`로 표시하기 전에 기다리는 중이다  
C) 노드에 `DiskPressure`가 있어 공간 확보를 위해 Pod를 축출하는 중이다  
D) kube-scheduler가 내려가 클러스터의 어떤 노드도 Pod를 받을 수 없다  

**정답: A**  
해설: `SchedulingDisabled`는 `cordon`이나 `drain`이 설정하는 `spec.unschedulable: true`를 반영한다. kubelet 건강과는 무관하며 `kubectl uncordon`으로 해제한다.
