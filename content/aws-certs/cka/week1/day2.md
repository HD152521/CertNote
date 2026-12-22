<!-- layout: steps -->
# Day 2 - kubeadm 설치, 인프라 준비, CRI/CNI/CSI

오늘은 노드를 준비하고 kubeadm으로 클러스터를 세운 뒤, CRI·CNI·CSI와 설치 실패를 본다.

## 1. 호스트 준비

### 호스트 요구 사항

| 항목 | 요구 사항 |
|---|---|
| 메모리 | 머신마다 2GB 이상 |
| CPU | 컨트롤 플레인 머신은 2개 이상 |
| 식별자 | 노드마다 호스트 이름, MAC 주소, `product_uuid`가 고유해야 한다 |
| swap | 끄거나, kubelet이 허용하도록 설정(`failSwapOn: false`) |

```bash
sudo swapoff -a          # 일시 적용. /etc/fstab의 항목도 제거해야 유지된다
```

### 커널과 런타임

```bash
cat <<EOF | sudo tee /etc/sysctl.d/k8s.conf
net.ipv4.ip_forward = 1
EOF
sudo sysctl --system
sysctl net.ipv4.ip_forward
```

```check
q: systemd 호스트에서 kubelet과 런타임의 cgroup 드라이버는?
- 서로 달라도 된다
+ 같게, 보통 systemd
- 항상 cgroupfs
why: 두 쪽이 같은 드라이버를 써야 합니다.
```

<!-- more -->
### 포트

| 노드 | TCP 포트 |
|---|---|
| 컨트롤 플레인 | 6443(API), 2379-2380(etcd), 10250(kubelet), 10257(컨트롤러 매니저), 10259(스케줄러) |
| 워커 | 10250(kubelet), 10256(kube-proxy), 30000-32767(NodePort) |

containerd 2.x는 `/etc/containerd/config.toml`을 읽는다. systemd cgroup 드라이버 설정:

```toml
[plugins.'io.containerd.cri.v1.runtime'.containerd.runtimes.runc.options]
  SystemdCgroup = true
```

containerd 1.x는 플러그인 이름이 `io.containerd.grpc.v1.cri`다. 수정 후 `sudo systemctl restart containerd`.
<!-- /more -->

## 2. 패키지 설치

### 패키지(Debian, Ubuntu)

```bash
sudo apt-get update
sudo apt-get install -y apt-transport-https ca-certificates curl gpg
curl -fsSL https://pkgs.k8s.io/core:/stable:/v1.37/deb/Release.key | sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo 'deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.37/deb/ /' | sudo tee /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
sudo apt-get install -y kubelet kubeadm kubectl
sudo apt-mark hold kubelet kubeadm kubectl
sudo systemctl enable --now kubelet
```

`init`이나 `join` 전에 kubelet이 계속 재시작하는 것은 정상이다. 설정을 기다리는 중이다.

## 3. init, CNI, join

```bash
sudo kubeadm init --pod-network-cidr=10.244.0.0/16
```

```bash
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

kubectl apply -f <cni-add-on.yaml>
```

Pod 네트워크 애드온을 설치하기 전에는 노드가 `NotReady`이고 CoreDNS가 뜨지 않는다. 클러스터에는 Pod 네트워크를 하나만 둔다.

```bash
kubeadm token create --print-join-command     # 컨트롤 플레인에서
sudo kubeadm join <endpoint>:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

```demo
kubeadm-order-cka
```

```check
q: init 직후 노드가 NotReady다. 가장 흔한 이유는?
+ Pod 네트워크 애드온 미설치
- 토큰 만료
- NodePort 차단
why: CNI를 설치해야 Ready가 됩니다.
```

<!-- more -->
| 플래그 | 용도 |
|---|---|
| `--pod-network-cidr` | Pod IP 대역. CNI 플러그인 설정과 맞아야 한다 |
| `--control-plane-endpoint` | 고정 DNS 이름이나 로드 밸런서 주소. 나중에 컨트롤 플레인을 늘리려면 필요 |
| `--apiserver-advertise-address` | 이 API 서버가 알릴 IP |
| `--cri-socket` | 런타임 소켓이 여러 개일 때 선택 |
| `--upload-certs` | 컨트롤 플레인 조인에 쓸 공용 인증서 업로드 |

토큰의 기본 수명은 24시간이다. 실패한 시도를 지우려면 `sudo kubeadm reset`을 쓴다. iptables 규칙과 CNI 파일은 직접 정리해야 한다.
<!-- /more -->

## 4. CRI, CNI, CSI

| 인터페이스 | 연결 대상 | 노드에서 볼 곳 | 예 |
|---|---|---|---|
| CRI | kubelet과 컨테이너 런타임 | `unix:///var/run/containerd/containerd.sock`, `unix:///var/run/crio/crio.sock` | containerd, CRI-O |
| CNI | Pod 네트워크 구성 | `/etc/cni/net.d`, `/opt/cni/bin` | Calico, Cilium, Flannel |
| CSI | Kubernetes와 스토리지 시스템 | `kubectl get csidrivers,csinodes` | 클라우드 디스크·파일 드라이버 |

- Docker Engine은 `cri-dockerd` 어댑터(`unix:///var/run/cri-dockerd.sock`)가 필요하다. dockershim은 제거됐다.
- NetworkPolicy는 CNI 플러그인이 지원해야 실제로 적용된다.

```demo
cri-cni-csi-cka
```

<!-- more -->
```bash
sudo crictl --runtime-endpoint unix:///var/run/containerd/containerd.sock ps
```
<!-- /more -->

## 5. 설정 파일로 실행하기

플래그 대신 파일을 쓸 수 있고, 플래그가 없는 항목은 이렇게 지정한다.

```yaml
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
kubernetesVersion: v1.37.0
controlPlaneEndpoint: "lb.example.com:6443"
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
```

<!-- more -->
```bash
kubeadm config print init-defaults
sudo kubeadm config images pull
sudo kubeadm init --config kubeadm.yaml
```

| 경로 | 내용 |
|---|---|
| `/etc/kubernetes/manifests` | 컨트롤 플레인 스태틱 Pod 매니페스트 |
| `/etc/kubernetes/pki` | 클러스터·etcd 인증서 |
| `/etc/kubernetes/*.conf` | admin, kubelet, 컨트롤러 매니저, 스케줄러의 kubeconfig |
| `/var/lib/kubelet/config.yaml` | kubelet 설정 |
| `/var/lib/etcd` | etcd 데이터 |
<!-- /more -->

## 6. 설치 실패 읽기

| 메시지·증상 | 가능한 원인 | 조치 |
|---|---|---|
| preflight가 swap을 지적 | swap이 켜져 있음 | `swapoff -a` 또는 kubelet에서 허용 |
| preflight가 사용 중 포트 보고 | 이전 클러스터가 아직 실행 중 | `sudo kubeadm reset` |
| 런타임에 접속 불가 | containerd가 멈췄거나 설정에서 CRI 비활성 | `systemctl status containerd` |
| init 후 kubelet이 반복 종료 | cgroup 드라이버 불일치·설정 오류 | `journalctl -u kubelet` |
| 조인이 토큰에서 실패 | 토큰 만료 | 조인 명령을 새로 만든다 |
| 조인이 멈춤 | 6443 차단 또는 엔드포인트 오류 | `nc -zv <endpoint> 6443` |

`--ignore-preflight-errors`를 붙이기 전에 preflight 출력을 끝까지 읽는다. 오류를 무시하면 실패가 뒤로 밀릴 뿐인 경우가 많다.

```check
q: join이 토큰에서 실패하면?
+ 조인 명령을 새로 만든다
- swap을 다시 켠다
- etcd를 복원한다
why: 토큰 기본 수명은 24시간입니다.
```

## 정리와 직접 해보기

- 모든 노드를 먼저 준비한다: 고유한 호스트 이름, swap 처리, IPv4 포워딩, CRI 런타임, 필수 포트.
- `kubelet`, `kubeadm`, `kubectl`은 `pkgs.k8s.io`에서 설치한다. **마이너 버전마다 저장소가 따로**이며, 설치 후 패키지를 hold한다.
- 순서: 첫 컨트롤 플레인에서 `kubeadm init` → kubeconfig 설정 → **CNI 플러그인 설치** → 나머지 노드 `kubeadm join`.
- kubelet과 런타임은 **같은 cgroup 드라이버**를 써야 한다. systemd 호스트에서는 보통 `systemd`다.
- **CRI**는 컨테이너 실행, **CNI**는 Pod 네트워크, **CSI**는 스토리지를 담당한다.

<!-- more -->
참고 문서: "Installing kubeadm", "Creating a cluster with kubeadm", "Container Runtimes".

### 과제 1: 노드를 Kubernetes용으로 준비하기

IPv4 포워딩을 영구 적용하고 swap을 끈다.

```bash
echo 'net.ipv4.ip_forward = 1' | sudo tee /etc/sysctl.d/k8s.conf
sudo sysctl --system
sudo swapoff -a
sudo sed -i '/\sswap\s/ s/^/#/' /etc/fstab
```

확인:

```bash
sysctl net.ipv4.ip_forward && swapon --show
```

### 과제 2: 기존 클러스터에 워커 추가

```bash
# 컨트롤 플레인
kubeadm token create --print-join-command
# 워커: 출력된 명령을 sudo로 실행
```

확인:

```bash
kubectl get nodes -o wide
```

### 과제 3: 설치 후 NotReady 노드 진단

```bash
kubectl describe node <node>          # Ready 조건의 메시지를 읽는다
ls /etc/cni/net.d                     # 비어 있으면 CNI 설정이 없다
journalctl -u kubelet --since "10 min ago"
```

과제에서 준 CNI 매니페스트를 `kubectl apply -f`로 설치한다.

확인:

```bash
kubectl get nodes && kubectl -n kube-system get pods
```

- **kubeadm** : 클러스터 부트스트랩·조인·업그레이드를 맡는 도구.
- **cgroup 드라이버** : kubelet과 런타임이 리눅스 cgroup을 다루는 방식(`systemd` 또는 `cgroupfs`).
- **CNI** : Pod 네트워크를 구성하는 플러그인 인터페이스.
- **CSI** : 스토리지 드라이버의 표준 인터페이스.
- **부트스트랩 토큰** : 노드 조인에 쓰는 수명이 짧은 토큰.
- **디스커버리 CA 해시** : 조인하는 노드가 올바른 클러스터를 믿게 해 주는 지문.
- **패키지 hold** : 일반 업그레이드가 버전을 바꾸지 못하게 고정하는 표시.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `kubeadm init` 직후 컨트롤 플레인 노드가 `NotReady`이고 CoreDNS Pod가 `Pending`이다. 다음으로 할 일은?

A) CSI 드라이버를 설치한다  
B) `kubeadm reset` 후 다시 시작한다  
C) Pod 네트워크 애드온을 설치한다  
D) kube-scheduler를 재시작한다  

**정답: C**  
해설: CNI 플러그인이 없으면 노드 네트워크가 준비되지 않아 CoreDNS를 배치할 수 없다. `init` 직후의 정상 상태이며 스토리지 드라이버나 스케줄러와는 무관하다.

---

**문제 2.** 컨트롤 플레인에서 완성된 워커 조인 명령을 출력하는 명령은?

A) `kubeadm token create --print-join-command`  
B) `kubeadm join --print-token --control-plane`  
C) `kubectl create token node-joiner --join`  
D) `kubeadm init phase join-command --print`  

**정답: A**  
해설: `kubeadm token create --print-join-command`는 새 토큰을 만들고 `kubeadm join` 전체 줄을 출력한다. `kubectl create token`은 ServiceAccount 토큰을 발급하며 노드 조인에는 쓸 수 없다.

---

**문제 3.** `apt-get upgrade`가 Kubernetes 패키지 버전을 올리지 못하게 하려면?

A) `systemctl mask kubelet kubeadm kubectl`  
B) `kubeadm config hold --all-packages`  
C) `apt-get remove --keep kubelet kubeadm kubectl`  
D) `apt-mark hold kubelet kubeadm kubectl`  

**정답: D**  
해설: `apt-mark hold`는 unhold할 때까지 설치 버전을 고정한다. 유닛 마스킹은 서비스 기동을 막을 뿐 패키지 버전과는 상관없다.

---

**문제 4.** 자동 감지 없이 containerd 2.x를 쓰는데 kubelet의 cgroup 드라이버가 `systemd`다. 무엇을 맞춰야 하는가?

A) kube-proxy 설정의 `cgroupDriver: cgroupfs`  
B) `config.toml` runc 옵션의 `SystemdCgroup = true`  
C) `--pod-network-cidr`를 호스트 네트워크로 지정  
D) 런타임 설정의 `failSwapOn: true`  

**정답: B**  
해설: 런타임과 kubelet은 같은 cgroup 드라이버를 써야 하고, containerd에서는 runc 런타임의 `SystemdCgroup` 옵션이 그것이다. 나머지는 네트워크나 swap 설정이다.

---

**문제 5.** 인터페이스에 대한 설명으로 옳은 것은?

A) CSI는 Pod IP 주소를 구성한다  
B) CNI는 컨테이너를 시작하고 중지한다  
C) CRI는 kubelet이 컨테이너 런타임과 통신하는 방식이다  
D) CRI는 PersistentVolume을 노드에 연결하는 방식이다  

**정답: C**  
해설: CRI는 kubelet과 런타임 사이의 인터페이스다. Pod 네트워크는 CNI, 볼륨 프로비저닝과 연결은 CSI의 일이다.
