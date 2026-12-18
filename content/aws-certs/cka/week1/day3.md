<!-- layout: steps -->
# Day 3 - 클러스터 업그레이드와 수명 주기, etcd 백업·복원

오늘은 업그레이드 순서와 노드 유지 보수, etcd 백업과 복원을 본다.

## 1. 버전 스큐 규칙

### 버전 스큐 규칙

| 컴포넌트 | kube-apiserver 대비 허용 범위 |
|---|---|
| 다른 kube-apiserver 인스턴스(HA) | 서로 마이너 1단계 이내 |
| 컨트롤러 매니저, 스케줄러, cloud-controller-manager | 같거나 마이너 1단계 낮음. 더 높으면 안 된다 |
| kubelet, kube-proxy | 마이너 3단계까지 낮음. 더 높으면 안 된다 |
| kubectl | 마이너 1단계 낮거나 높음 |

마이너 버전을 건너뛰는 업그레이드(1.35에서 바로 1.37)는 지원하지 않는다.

```check
q: 1.35 클러스터를 1.37로 올리려면?
- 바로 올린다
+ 1.36을 거친다
- 워커부터 1.37로 올린다
why: 마이너 버전은 한 단계씩 올립니다.
```

## 2. 업그레이드 순서

### 첫 컨트롤 플레인 노드

먼저 패키지 저장소를 새 마이너 버전(`/etc/apt/sources.list.d/kubernetes.list`의 `v1.37`)으로 바꾼 뒤 진행한다.

```bash
sudo apt-mark unhold kubeadm && \
sudo apt-get update && sudo apt-get install -y kubeadm='1.37.x-*' && \
sudo apt-mark hold kubeadm

kubeadm version
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x

kubectl drain <node> --ignore-daemonsets

sudo apt-mark unhold kubelet kubectl && \
sudo apt-get update && sudo apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && \
sudo apt-mark hold kubelet kubectl

sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon <node>
```

`x`는 `apt-cache madison kubeadm`에 나온 패치 버전으로 바꾼다.

| 노드 | kubeadm 단계 |
|---|---|
| 추가 컨트롤 플레인 | `sudo kubeadm upgrade node` |
| 워커 | `sudo kubeadm upgrade node`(로컬 kubelet 설정 갱신) |

drain과 uncordon은 관리자 `kubectl`이 되는 곳에서 실행하고, 노드는 하나씩 올린다.

```demo
upgrade-order-cka
```

## 3. 유지 보수와 인증서

```bash
kubectl cordon <node>        # 새 Pod 배치 금지. 기존 Pod는 유지
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data
kubectl uncordon <node>
```

- 컨트롤러가 없는 Pod는 `--force` 없이는 drain이 거부한다. `--force`로 지우면 다시 생기지 않는다.
- PodDisruptionBudget이 있으면 정상 복제본이 충분해질 때까지 축출이 막힐 수 있다.

```check
q: 컨트롤러가 없는 Pod가 있는 노드를 drain하면?
+ --force 없이는 거부한다
- Pod를 다른 노드로 옮긴다
- 항상 성공한다
why: --force로 지우면 다시 생기지 않습니다.
```

<!-- more -->
`kubeadm upgrade`는 노드에서 kubeadm이 관리하는 인증서를 갱신한다(`--certificate-renewal=false`로 끌 수 있다).

```bash
sudo kubeadm certs check-expiration
sudo kubeadm certs renew all     # 이후 컨트롤 플레인 스태틱 Pod 재시작
```

```bash
kubectl get nodes                       # VERSION 열은 kubelet 버전이다
kubeadm version -o short
kubectl version
kubectl -n kube-system get pods -o wide
```

노드에 여전히 예전 버전이 보이면 kubelet을 올리지 않았거나 재시작하지 않은 것이다.

```bash
kubectl drain node02 --delete-emptydir-data --force --ignore-daemonsets
# node02에서
sudo kubeadm reset
# 다시 관리 호스트에서
kubectl delete node node02
```

`kubeadm reset`은 iptables 규칙을 지우지 않는다. 머신을 재사용하면 직접 비운다.
<!-- /more -->

## 4. etcd 스냅샷 만들기

```bash
sudo grep -E 'listen-client-urls|trusted-ca-file|cert-file|key-file|data-dir' /etc/kubernetes/manifests/etcd.yaml
```

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/etcd-backup.db

etcdutl --write-out=table snapshot status /opt/etcd-backup.db
```

`etcdctl snapshot status`와 `etcdctl snapshot restore`는 etcd 3.5에서 deprecated되었고 3.6에서 제거되었다. `etcdutl`을 쓴다.

<!-- more -->
| 포함 | 미포함 |
|---|---|
| Secret·CRD를 포함한 모든 API 객체 | PersistentVolume 안의 데이터 |
| RBAC 규칙과 설정 객체 | 컨테이너 이미지 |
| 스냅샷 시점의 클러스터 상태 | `/etc/kubernetes/pki`의 인증서 |

- `/etc/kubernetes/pki`는 따로 복사하고, 스냅샷은 노드 밖에 보관한다.
- 스냅샷에는 Secret이 들어 있으므로 자격 증명처럼 보호한다.
- 스냅샷 이후에 만든 객체는 복원하면 사라진다.
<!-- /more -->

## 5. etcd 복원

1. 매니페스트를 스태틱 Pod 디렉터리에서 옮겨 API 서버(와 etcd)를 멈춘다.
2. **새** 디렉터리에 복원한다.
3. `etcd.yaml`의 `etcd-data` hostPath를 그 디렉터리로 바꾼다.
4. 매니페스트를 되돌리고 컨테이너가 올라오는지 본다.

```bash
sudo -i
mkdir -p /root/manifests
mv /etc/kubernetes/manifests/{kube-apiserver,etcd}.yaml /root/manifests/
etcdutl --data-dir /var/lib/etcd-restore snapshot restore /opt/etcd-backup.db
sed -i 's#path: /var/lib/etcd$#path: /var/lib/etcd-restore#' /root/manifests/etcd.yaml
mv /root/manifests/*.yaml /etc/kubernetes/manifests/
```

복원은 파일 작업이라 인증서가 필요 없다. 이후 스케줄러, 컨트롤러 매니저, kubelet도 재시작해 오래된 데이터를 버리게 하는 것이 권장된다.

```demo
etcd-restore-cka
```

```check
q: etcd 스냅샷 복원에 쓰는 도구는?
- etcdctl snapshot restore
+ etcdutl snapshot restore
- kubeadm restore
why: etcdctl의 restore는 3.6에서 제거됐습니다.
```

## 6. 시험에서의 안전한 순서

1. `hostname`으로 지금 노드를 확인하고 목표 버전을 확인한다.
2. `kubeadm`만 먼저 올린 뒤 `upgrade plan`이나 `upgrade node`를 실행한다.
3. kubelet을 건드리기 전에 drain하고, 끝나면 반드시 uncordon한다.
4. 백업 문제는 지정된 경로에 그대로 저장하고 `snapshot status`로 확인한다.
5. 복원 문제는 원본 매니페스트 사본을 `/etc/kubernetes/manifests` 밖에 둔다. 디렉터리 안에 `.yaml`이 하나 더 있으면 또 다른 Pod로 실행된다.

복원 후에는 API 서버를 기다렸다가 `kubectl get pods -A`로 확인한다. kubelet이 스태틱 Pod를 다시 만드는 데 1~2분 걸릴 수 있다.

<!-- more -->
| 증상 | 확인 |
|---|---|
| `upgrade plan`에 새 버전이 없음 | 저장소가 이전 마이너를 가리키거나 `kubeadm`을 올리지 않음 |
| drain이 멈춤 | PodDisruptionBudget, 또는 다시 배치할 수 없는 Pod |
| 재시작 후 노드 `NotReady` | `journalctl -u kubelet`, `daemon-reload` 실행 여부 |
<!-- /more -->

## 정리와 직접 해보기

- **마이너 버전은 한 단계씩** 올린다. 순서는 첫 컨트롤 플레인 → 나머지 컨트롤 플레인 → 워커다.
- 노드마다 `kubeadm` 업그레이드 → `kubeadm upgrade` → drain → `kubelet`·`kubectl` 업그레이드 → 재시작 → uncordon.
- `kubeadm upgrade apply`는 첫 컨트롤 플레인에서만 쓰고, 나머지 노드는 `kubeadm upgrade node`다.
- etcd 백업은 `etcdctl snapshot save`, 복원은 **`etcdutl snapshot restore`**로 새 데이터 디렉터리에 한다.
- etcd 복원 전에는 모든 API 서버를 멈추고, 복원 후에는 etcd 스태틱 Pod가 새 디렉터리를 보게 바꾼다.

<!-- more -->
참고 문서: "Upgrading kubeadm clusters", "Operating etcd clusters for Kubernetes".

### 과제 1: 스냅샷 만들기

위 인증서를 사용해 `/opt/etcd-backup.db`에 스냅샷을 저장한다.

풀이: 앞의 `snapshot save` 명령을 실행한다.

확인:

```bash
etcdutl --write-out=table snapshot status /opt/etcd-backup.db
```

### 과제 2: 워커를 유지 보수 상태로 만들기

`node01`의 워크로드를 비우고 스케줄 불가 상태로 둔다.

```bash
kubectl drain node01 --ignore-daemonsets --delete-emptydir-data
```

확인(상태에 `SchedulingDisabled`가 표시된다):

```bash
kubectl get nodes
kubectl get pods -A -o wide --field-selector spec.nodeName=node01
```

### 과제 3: 워커 업그레이드

```bash
# 워커에서 kubeadm 패키지를 올린 뒤
sudo kubeadm upgrade node
kubectl drain node01 --ignore-daemonsets      # 관리 호스트에서
# 워커에서 kubelet, kubectl 업그레이드 후:
sudo systemctl daemon-reload && sudo systemctl restart kubelet
kubectl uncordon node01
```

확인:

```bash
kubectl get nodes -o wide
```

- **버전 스큐** : 클러스터 컴포넌트 사이에 허용되는 버전 차이.
- **cordon** : Pod는 그대로 두고 노드를 스케줄 불가로 표시하는 것.
- **drain** : 노드를 cordon하고 Pod를 축출하는 것.
- **스냅샷** : 특정 시점의 etcd 데이터베이스 복사본.
- **데이터 디렉터리** : etcd 멤버가 파일을 두는 위치.
- **PodDisruptionBudget** : 자발적 중단으로 동시에 내려갈 수 있는 Pod 수의 제한.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 첫 번째 컨트롤 플레인 노드의 컨트롤 플레인 컴포넌트를 업그레이드하는 명령은?

A) `kubeadm upgrade apply v1.37.x`  
B) `kubeadm upgrade node v1.37.x`  
C) `kubectl upgrade cluster v1.37.x`  
D) `kubeadm init phase upgrade`  

**정답: A**  
해설: 목표 버전을 붙인 `upgrade apply`는 첫 컨트롤 플레인에서 한 번 실행한다. `upgrade node`는 버전 없이 나머지 노드에 쓰며, 뒤의 두 명령은 없다.

---

**문제 2.** 1.35 클러스터를 1.37로 올려야 한다. 지원되는 경로는?

A) 워커를 먼저 1.37로 올리고 컨트롤 플레인을 올린다  
B) 클러스터 전체를 1.36으로 올린 뒤 1.37로 올린다  
C) 1.35에서 바로 `kubeadm upgrade apply v1.37.x`를 실행한다  
D) kubectl만 올리고 노드를 차례로 drain한다  

**정답: B**  
해설: 마이너 버전은 건너뛸 수 없어 1.36을 거쳐야 한다. 워커는 API 서버보다 새 버전이면 안 된다.

---

**문제 3.** 현재 클러스터에서 etcd 스냅샷을 복원할 때 써야 하는 도구는?

A) `kubectl apply`  
B) `kubeadm restore`  
C) `etcdutl`  
D) `crictl`  

**정답: C**  
해설: `etcdutl snapshot restore`가 스냅샷에서 새 데이터 디렉터리를 만든다. `etcdctl`의 복원 기능은 etcd 3.6에서 제거되었고 kubeadm에는 복원 명령이 없다.

---

**문제 4.** `/var/lib/etcd-restore`에 복원했는데 클러스터가 여전히 예전 상태다. 빠뜨린 것은?

A) 모든 인증서 갱신  
B) `kubectl uncordon` 실행  
C) CNI 설정 삭제  
D) etcd 스태틱 Pod의 데이터 볼륨 경로 변경  

**정답: D**  
해설: 복원은 파일을 만들 뿐이다. 매니페스트의 hostPath가 새 디렉터리를 가리키기 전까지 etcd는 예전 디렉터리를 읽는다.

---

**문제 5.** `kubectl drain node01`이 DaemonSet이 관리하는 Pod 때문에 실패한다. 해결 옵션은?

A) `--force`  
B) `--ignore-daemonsets`  
C) `--delete-emptydir-data`  
D) `--disable-eviction`  

**정답: B**  
해설: DaemonSet Pod는 지워도 노드에 바로 다시 생기므로 drain이 무시하라고 요구한다. `--force`는 관리자 없는 Pod, `--delete-emptydir-data`는 로컬 임시 데이터에 관한 옵션이다.
