<!-- layout: steps -->
# Day 5 - 1주차 복습: 아키텍처, 설치, 업그레이드, 접근 제어

오늘은 1주차의 아키텍처, 설치, 업그레이드, 접근 제어를 증상과 명령 중심으로 묶어 본다.

## 1. 증상별 첫 확인 지점

| 증상 | 첫 확인 |
|---|---|
| `kubectl`이 접속되지 않음 | `sudo crictl ps -a`, `/etc/kubernetes/manifests`, `journalctl -u kubelet` |
| 새 Pod가 `Pending`, 이벤트 없음 | kube-scheduler |
| 줄어든 복제본이 안 채워짐 | kube-controller-manager |
| 설치 직후 노드 `NotReady` | `/etc/cni/net.d`의 CNI 설정 |
| 운영 중 노드 `NotReady` | `systemctl status kubelet`, 런타임 서비스 |
| `Forbidden` 오류 | `kubectl auth can-i`, 해당 네임스페이스의 바인딩 |

```demo
first-check-cka
```

## 2. 손에 익힐 명령

```bash
kubeadm token create --print-join-command
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x     # 첫 컨트롤 플레인만
sudo kubeadm upgrade node              # 나머지 모든 노드
kubectl drain <node> --ignore-daemonsets
kubectl uncordon <node>
sudo kubeadm certs check-expiration
etcdutl --data-dir <new-dir> snapshot restore <file>
kubectl auth can-i <verb> <resource> -n <ns> --as=<user>
```

```check
q: 첫 컨트롤 플레인이 아닌 노드의 업그레이드 명령은?
- kubeadm upgrade apply
+ kubeadm upgrade node
- kubeadm upgrade plan
why: apply는 첫 컨트롤 플레인에서만 씁니다.
```

<!-- more -->
| 항목 | 값 |
|---|---|
| API 서버 포트 | 6443 |
| etcd 클라이언트·피어 포트 | 2379-2380 |
| kubelet 포트 | 10250 |
| 기본 NodePort 범위 | 30000-32767 |
| 스태틱 Pod 디렉터리(kubeadm) | `/etc/kubernetes/manifests` |
| 관리자 kubeconfig | `/etc/kubernetes/admin.conf` |
| etcd 인증서 | `/etc/kubernetes/pki/etcd` |
| 부트스트랩 토큰 수명 | 기본 24시간 |
| 업로드한 인증서 키 수명 | 2시간 |

- 문제 읽기 → 지정 호스트로 SSH → 네임스페이스 설정 → 풀기 → 확인 → 빠져나오기.
- 막히면 표시해 두고 다음 문제로 간다.
- YAML을 처음부터 쓰지 말고 `kubectl create`와 `--dry-run=client -o yaml`을 쓴다.
<!-- /more -->

## 3. 시나리오: 노드가 보고를 멈췄다

워커가 `NotReady`다. API에서 시작해 노드 안으로 들어간다.

```bash
kubectl get nodes
kubectl describe node node01      # 조건, 마지막 heartbeat, 이벤트
ssh node01
sudo -i
systemctl status kubelet
journalctl -u kubelet --no-pager | tail -30
systemctl status containerd
```

| 발견 | 조치 |
|---|---|
| kubelet이 비활성 | `systemctl enable --now kubelet` |
| kubelet 설정 오류 로그 | 로그가 가리키는 파일을 고치고 재시작 |
| 런타임 소켓 없음 | `systemctl restart containerd` |
| 인증서·엔드포인트 오류 | `/etc/kubernetes/kubelet.conf`의 server 주소 비교 |

조치 후에는 관리 호스트로 돌아와 노드가 `Ready`인지 확인한다. 확인하지 않은 수정은 끝난 것이 아니다.

```demo
notready-path-cka
```

```check
q: 조치를 마친 뒤 해야 할 일은?
+ 관리 호스트에서 Ready를 확인한다
- 노드를 삭제한다
- etcd를 복원한다
why: 확인하지 않은 수정은 끝난 것이 아닙니다.
```

## 4. 섞어서 떠올리기

| 스스로에게 묻기 | 답 |
|---|---|
| ReplicaSet의 Pod를 만드는 컴포넌트는? | kube-controller-manager |
| 컨테이너를 시작하는 것은? | 런타임을 통한 kubelet |
| CNI 플러그인의 노드 설정 위치는? | `/etc/cni/net.d` |
| 업그레이드 때 컨트롤 플레인 인증서를 갱신하는 것은? | 끄지 않았다면 `kubeadm upgrade` |
| 바인딩과 Role에서 맞아야 하는 것은? | `roleRef`의 이름. Role은 바인딩과 같은 네임스페이스 |
| API가 죽었을 때 쓸 수 있는 도구는? | `crictl`, `journalctl`, 디스크의 파일 |

먼저 종이에 답을 적고 확인한다. 틀린 항목이 클러스터에서 연습할 항목이다.

<!-- more -->
- [ ] 컨트롤 플레인 컴포넌트와 없을 때의 증상을 말할 수 있다.
- [ ] 컨트롤 플레인과 워커의 업그레이드 순서를 외워 쓸 수 있다.
- [ ] 매니페스트 변경까지 포함해 etcd를 백업·복원할 수 있다.
- [ ] Role과 RoleBinding을 명령형으로 만들고 확인할 수 있다.
- [ ] 필요한 문서 페이지를 1분 안에 찾을 수 있다.
<!-- /more -->

## 5. 문서에서 찾는 법

허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| 노드 조인·클러스터 부트스트랩 | kubeadm create cluster |
| 클러스터 업그레이드 | kubeadm upgrade |
| etcd 백업·복원 | etcd backup |
| 역할 바인딩 | RBAC authorization |
| 노드 진단 | troubleshooting clusters |
| 사용자 인증서 서명 | certificate signing requests |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.

## 정리와 직접 해보기

- 모든 상태는 **API 서버** 뒤의 **etcd**에 있고, kubeadm은 컨트롤 플레인을 스태틱 Pod로 실행한다.
- 설치 순서: 호스트 준비 → 런타임 → 패키지 → `kubeadm init` → CNI → `kubeadm join`.
- 업그레이드는 마이너 한 단계씩, 컨트롤 플레인 먼저, kubelet을 올리기 전에 drain한다.
- 백업은 `etcdctl snapshot save`, 복원은 `etcdutl`, 그다음 etcd 매니페스트의 경로를 바꾼다.
- RBAC는 Role 또는 ClusterRole에 바인딩을 더한다. 확인은 `kubectl auth can-i`.

<!-- more -->
참고 문서: "Upgrading kubeadm clusters", "Operating etcd clusters", "Using RBAC Authorization".

### 과제 1: etcd를 백업하고 파일이 정상인지 확인

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/review.db
```

확인:

```bash
etcdutl --write-out=table snapshot status /opt/review.db
```

### 과제 2: 그룹에 네임스페이스 읽기 전용 권한 주기

그룹 `auditors`에게 `prod`의 `view`를 부여한다.

```bash
kubectl -n prod create rolebinding auditors-view --clusterrole=view --group=auditors
```

확인(Pod는 `yes`, Secret은 `no`):

```bash
kubectl auth can-i list pods -n prod --as=sam --as-group=auditors
kubectl auth can-i list secrets -n prod --as=sam --as-group=auditors
```

### 과제 3: 망가진 컨트롤 플레인 매니페스트 찾기

수정 후 API 서버가 올라오지 않는다.

```bash
sudo crictl ps -a | grep apiserver
sudo crictl logs <container-id>
sudo journalctl -u kubelet | grep -i apiserver | tail
```

`/etc/kubernetes/manifests/kube-apiserver.yaml`의 오타를 고치면 kubelet이 Pod를 다시 만든다.

확인:

```bash
kubectl get --raw=/readyz
```

- **스태틱 Pod** : kubelet이 로컬 매니페스트로 실행하는 Pod.
- **스택형 etcd** : 컨트롤 플레인 노드에서 함께 도는 etcd 구성.
- **버전 스큐** : 컴포넌트 사이에 허용되는 버전 차이.
- **drain** : 유지 보수 전에 노드의 Pod를 축출하는 작업.
- **RoleBinding** : 한 네임스페이스 안에서 권한을 부여하는 객체.
<!-- /more -->

## 📝 연습 문제

**문제 1.** etcd를 직접 읽고 쓰는 유일한 컴포넌트는?

A) kube-controller-manager  
B) kube-apiserver  
C) kube-scheduler  
D) kubelet  

**정답: B**  
해설: 다른 컴포넌트는 모두 API 서버를 거친다. 클러스터 데이터 저장소의 클라이언트는 API 서버 하나다.

---

**문제 2.** kubeadm 컨트롤 플레인에서 `kubectl get nodes`가 connection refused로 실패한다. 가장 알맞은 첫 명령은?

A) `kubectl describe node`  
B) `kubectl get events -A`  
C) `kubeadm reset`  
D) `sudo crictl ps -a`  

**정답: D**  
해설: API가 내려갔으므로 런타임을 통해 컨테이너를 보고 API 서버나 etcd가 종료되는지 확인한다. `kubeadm reset`은 노드 구성을 없애 버린다.

---

**문제 3.** 새로 조인한 노드가 네트워크 플러그인이 준비되지 않았다는 메시지와 함께 `NotReady`다. 무엇을 확인하는가?

A) CNI 애드온과 `/etc/cni/net.d`  
B) 관리자 사용자의 RBAC 바인딩  
C) 그 노드의 etcd 데이터 디렉터리  
D) Helm 릴리스 이력  

**정답: A**  
해설: 메시지는 Pod 네트워크를 가리키며, 각 노드의 네트워크는 CNI 플러그인이 구성한다. 워커에는 etcd 데이터 디렉터리가 없다.

---

**문제 4.** 업그레이드 순서로 옳은 것은?

A) 워커 → 추가 컨트롤 플레인 → 첫 컨트롤 플레인  
B) 모든 노드를 동시에  
C) 첫 컨트롤 플레인 → 나머지 컨트롤 플레인 → 워커  
D) 첫 컨트롤 플레인 → 워커 → 나머지 컨트롤 플레인  

**정답: C**  
해설: 의존하는 컴포넌트보다 API 서버를 먼저 올려야 한다. 워커는 kubelet이 API 서버보다 새 버전이 되지 않도록 마지막에 올린다.

---

**문제 5.** 노드의 마이너 버전을 올릴 때 `kubectl uncordon` 전에 해야 하는 일은?

A) Node 객체를 삭제하고 다시 등록시킨다  
B) 노드에서 `kubeadm init`을 다시 실행한다  
C) CNI 설정 파일을 삭제한다  
D) kubelet을 업그레이드하고 재시작한다  

**정답: D**  
해설: drain한 노드에서 kubelet 패키지를 올리고 `daemon-reload`와 재시작을 마친 뒤에야 다시 스케줄 가능하게 한다.

---

**문제 6.** 스냅샷을 새 디렉터리에 복원하는 명령은?

A) `etcdutl --data-dir /var/lib/etcd-new snapshot restore snap.db`  
B) `etcdctl snapshot save --restore /var/lib/etcd-new snap.db`  
C) `kubeadm etcd restore --data-dir /var/lib/etcd-new`  
D) `etcdutl defrag --data-dir /var/lib/etcd-new snap.db`  

**정답: A**  
해설: 복원은 `--data-dir`을 준 `etcdutl snapshot restore`다. `save`는 백업을 만들고 `defrag`는 저장 공간을 정리한다.

---

**문제 7.** 멤버 5개인 etcd 클러스터가 견딜 수 있는 장애 멤버 수는?

A) 1  
B) 2  
C) 3  
D) 4  

**정답: B**  
해설: 5개의 쿼럼은 3이므로 2개까지 실패해도 쓰기가 계속된다.

---

**문제 8.** 사용자가 네임스페이스 `qa`의 Pod만 읽어야 한다. 최소 객체 조합은?

A) ClusterRole과 ClusterRoleBinding  
B) ServiceAccount와 Secret  
C) `qa`의 Role과 RoleBinding  
D) `qa`의 Role과 ClusterRoleBinding  

**정답: C**  
해설: 네임스페이스 권한은 Role과 RoleBinding이면 된다. ClusterRoleBinding은 Role을 참조할 수 없고, ClusterRole과 쓰면 범위가 지나치게 넓다.

---

**문제 9.** 나중에 컨트롤 플레인 노드를 추가하려면 `kubeadm init`에 필요한 플래그는?

A) `--control-plane-endpoint`  
B) `--ignore-preflight-errors`  
C) `--skip-token-print`  
D) `--node-name`  

**정답: A**  
해설: 로드 밸런서 이름처럼 모든 노드가 함께 쓸 고정 엔드포인트를 초기화 시점에 지정해야 한다.

---

**문제 10.** 컨트롤 플레인 인증서의 남은 유효 기간을 확인하는 방법은?

A) `kubectl get certificates -A`  
B) `kubectl describe node`  
C) `kubeadm token list`  
D) `kubeadm certs check-expiration`  

**정답: D**  
해설: check-expiration은 관리 중인 인증서마다 남은 기간을 보여 준다. 토큰 목록은 부트스트랩 토큰이지 인증서가 아니다.
