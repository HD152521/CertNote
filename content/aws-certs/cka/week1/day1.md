<!-- layout: steps -->
# Day 1 - 클러스터 아키텍처, kubectl, 시험 환경

오늘은 클러스터가 어떻게 맞물리는지 보고, 시험에서 점수가 되는 kubectl과 시험 환경을 익힌다.

## 1. Kubernetes가 처음이라면

**컨테이너**는 앱을 실행에 필요한 것과 함께 묶은 상자입니다. 상자가 몇 개면 손으로 관리할 수 있지만, 수십 개가 여러 서버에 흩어지면 죽은 것을 찾아 다시 켜는 일만으로 하루가 갑니다. **Kubernetes**는 "이 앱은 항상 3개"처럼 원하는 상태를 적어 두면, 그 상태를 알아서 유지해 주는 도구입니다.

서버 여러 대를 묶은 것이 **클러스터**입니다. 결정하는 쪽(컨트롤 플레인)과 실제로 앱을 돌리는 쪽(노드)으로 나뉘고, 앱은 **Pod**라는 가장 작은 단위에 담겨 노드에서 실행됩니다.

```demo
why-k8s-cka
```

<!-- more -->
이 그림 한 장이 머릿속에 있으면 아래 내용은 각 상자를 자세히 보는 것입니다.
<!-- /more -->

## 2. 클러스터의 두 쪽

### 컨트롤 플레인 컴포넌트

| 컴포넌트 | 하는 일 | 멈추면 |
|---|---|---|
| kube-apiserver | Kubernetes API의 앞단. 인증·인가·어드미션 후 객체를 저장 | `kubectl`이 동작하지 않는다. 실행 중인 컨테이너는 계속 돈다 |
| etcd | 모든 클러스터 데이터를 담는 일관성 있는 키-값 저장소 | API 서버가 상태를 읽고 쓸 수 없다 |
| kube-scheduler | 노드가 없는 Pod에 노드를 정한다 | 새 Pod가 `Pending`에 머문다 |
| kube-controller-manager | Node, Job, EndpointSlice, ServiceAccount 등의 컨트롤러 실행 | 원하는 상태로 되돌리지 못한다. 예: 줄어든 복제본이 채워지지 않는다 |
| cloud-controller-manager | 클라우드 제공자 연동 로직(노드, 라우트, 로드 밸런서) | 클라우드 연동 클러스터에만 있다 |

### 노드 컴포넌트

| 컴포넌트 | 하는 일 |
|---|---|
| kubelet | 노드마다 있는 에이전트. 할당된 PodSpec의 컨테이너가 정상 실행되게 한다 |
| 컨테이너 런타임 | CRI(컨테이너 런타임 인터페이스)로 컨테이너를 실행한다(containerd, CRI-O) |
| kube-proxy | Service를 구현하는 노드 네트워크 규칙 관리. 네트워크 플러그인이 대신하면 없어도 된다 |

```demo
components-cka
```

```check
q: 스케줄러가 멈추면 새 Pod는?
- 바로 실행된다
+ Pending에 머문다
- 삭제된다
why: 노드를 정해 주는 컴포넌트가 없습니다.
```

<!-- more -->
CoreDNS나 CNI 플러그인 같은 **애드온**은 보통 `kube-system`이나 전용 네임스페이스에서 일반 워크로드로 돈다.
<!-- /more -->

## 3. Deployment를 만들면 벌어지는 일

1. `kubectl`이 객체를 API 서버에 보내고, 서버는 인증·인가·어드미션을 거쳐 etcd에 저장한다.
2. Deployment 컨트롤러가 ReplicaSet을, ReplicaSet 컨트롤러가 Pod를 만든다.
3. 스케줄러가 Pod마다 노드를 정한다.
4. 해당 노드의 kubelet이 런타임에 컨테이너 실행을 요청하고 상태를 보고한다.

이 사슬이 곧 트러블슈팅 순서다. **처음으로 일어나지 않은 고리**를 찾으면 된다.

```demo
deploy-chain-cka
```

## 4. 시험에서 점수가 되는 kubectl

### 컨텍스트, 네임스페이스, 탐색

```bash
kubectl config get-contexts
kubectl config use-context <context>
kubectl config set-context --current --namespace=dev

kubectl api-resources --namespaced=false
kubectl explain pod.spec.containers.resources
kubectl explain deployment.spec --recursive
```

### 명령형 명령과 YAML 생성

```bash
kubectl run web --image=nginx --dry-run=client -o yaml > pod.yaml
kubectl create deployment web --image=nginx --replicas=3 --dry-run=client -o yaml > deploy.yaml
kubectl expose deployment web --port=80 --target-port=80
```

### 클러스터 읽기

| 목적 | 명령 |
|---|---|
| 노드·IP까지 넓게 보기 | `kubectl get pods -A -o wide` |
| 객체 하나의 이벤트와 상태 조건 | `kubectl describe pod <name>` |
| 이벤트를 시간순으로 | `kubectl get events --sort-by=.metadata.creationTimestamp` |
| 정렬·필드 추출 | `kubectl get pods --sort-by=.metadata.name -o jsonpath='{.items[*].metadata.name}'` |
| 직전 컨테이너 로그 | `kubectl logs <pod> --previous` |

<!-- more -->
### kubeadm 노드 살펴보기

```bash
ls /etc/kubernetes/manifests      # 컨트롤 플레인 스태틱 Pod 매니페스트
systemctl status kubelet
journalctl -u kubelet -f
sudo crictl ps -a                 # API 서버가 죽어도 컨테이너를 볼 수 있다
```
<!-- /more -->

## 5. 빠르게 작업하기

### 간단한 셸 설정

시험 호스트에는 `k` 별칭과 자동완성이 이미 설정돼 있다. dry-run 플래그를 변수로 두면 반복 입력이 줄며, SSH할 때마다 다시 설정한다.

```bash
export do='--dry-run=client -o yaml'
k run web --image=nginx $do > pod.yaml
k create job hello --image=busybox $do -- echo hello > job.yaml
k create cronjob tick --image=busybox --schedule='*/5 * * * *' $do -- date > cron.yaml
```

<!-- more -->
vim에 YAML을 붙여 넣기 전에는 `:set paste`로 들여쓰기 깨짐을 막고, 단계당 공백 두 칸을 쓴다.

### 레이블, 셀렉터, 커스텀 컬럼

```bash
kubectl get pods --show-labels
kubectl get pods -l app=web,tier!=cache
kubectl get pods -A --field-selector status.phase!=Running
kubectl label pod web env=prod --overwrite
kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,IMAGE:.spec.containers[*].image
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.nodeInfo.kubeletVersion}{"\n"}{end}'
```
<!-- /more -->

## 6. 요청이 거부되는 단계

| 단계 | 확인하는 것 | 대표 오류 |
|---|---|---|
| 인증(Authentication) | 누가 호출했는가 | `Unauthorized` |
| 인가(Authorization) | 이 사용자가 해도 되는가 | `Forbidden` |
| 어드미션(Admission) | 객체를 바꾸거나 거부해야 하는가 | 웹훅·쿼터 오류 메시지 |
| 검증·저장 | 객체 형식이 올바른가 | 필드 경로가 붙은 `Invalid` |

오류 문구가 거부한 단계를 알려 주므로, 무언가를 바꾸기 전에 먼저 읽는다.

```demo
request-stages-cka
```

```check
q: Forbidden은 어느 단계의 거부인가?
- 인증
+ 인가
- 검증
why: 누구인지는 확인됐고 권한이 없습니다.
```

<!-- more -->
### 문제 읽기

- **호스트**, **네임스페이스**, 정확한 **객체 이름**, 결과를 쓸 파일 경로를 표시한다.
- 요구한 것만 한다. 추가 객체는 채점을 깨뜨릴 수 있다.
- 마지막에는 항상 결과를 보여 주는 명령을 실행한다.
<!-- /more -->

## 7. 시험 환경

- PSI Secure Browser 안의 원격 데스크톱에서 작업한다. 작업마다 **SSH로 접속할 호스트**가 지정되고, 끝나면 `exit`로 베이스 시스템에 돌아온다. 중첩 SSH는 지원하지 않는다.
- 작업 호스트에는 `k` 별칭과 Bash 자동완성이 설정된 `kubectl`, `yq`, `curl`, `wget`, man 페이지가 있다. root는 `sudo -i`.
- 터미널 복사·붙여넣기는 **Ctrl+Shift+C / Ctrl+Shift+V**다. Ctrl+W 대신 Ctrl+Alt+W를 쓰고, 베이스 노드는 재부팅하지 않는다.
- 허용 문서: `kubernetes.io/docs`, `kubernetes.io/blog`, `helm.sh/docs`, `gateway-api.sigs.k8s.io`.
- 시험 문제 언어는 영어, 일본어, 중국어 간체다. 한국어는 없다.

| 도메인 | 비중 |
|---|---|
| 트러블슈팅 | 30% |
| 클러스터 아키텍처·설치·구성 | 25% |
| 서비스와 네트워킹 | 20% |
| 워크로드와 스케줄링 | 15% |
| 스토리지 | 10% |

<!-- more -->
응시료는 US$445(재시험 1회 포함)이고 자격 유효기간은 2년이다.
<!-- /more -->

## 정리와 직접 해보기

- **컨트롤 플레인**(kube-apiserver, etcd, kube-scheduler, kube-controller-manager)이 결정하고, **노드**(kubelet, 컨테이너 런타임, kube-proxy)가 Pod를 실행한다.
- 모든 컴포넌트는 **API 서버**를 거쳐 통신하고, **etcd**를 직접 읽고 쓰는 것은 API 서버뿐이다.
- kubeadm 클러스터의 컨트롤 플레인은 `/etc/kubernetes/manifests`의 **스태틱 Pod**로 돌고, kubelet만 systemd 서비스다.
- 매니페스트는 외워 쓰지 말고 `--dry-run=client -o yaml`로 만들고, 필드는 `kubectl explain`으로 찾는다.
- CKA는 Kubernetes v1.37 실습형 시험이다. 2시간, 15~20개 작업, 합격선 66%다.

<!-- more -->
참고 문서: Concepts > Cluster Architecture, Reference > kubectl Quick Reference.

### 과제 1: Deployment 생성

네임스페이스 `shop`에 이미지 `nginx:1.29`, 복제본 3개, 컨테이너 포트 80인 Deployment `front`를 만든다.

```bash
kubectl create namespace shop
kubectl -n shop create deployment front --image=nginx:1.29 --replicas=3 --port=80
```

확인:

```bash
kubectl -n shop get deploy front -o wide
```

### 과제 2: 재시작 횟수로 정렬한 Pod 목록

모든 네임스페이스의 Pod를 첫 컨테이너의 재시작 횟수 순으로 정렬해 `/tmp/restarts.txt`에 저장한다.

```bash
kubectl get pods -A --sort-by=.status.containerStatuses[0].restartCount > /tmp/restarts.txt
```

확인:

```bash
tail -n 5 /tmp/restarts.txt
```

### 과제 3: 스태틱 Pod 만들기

노드에서 이미지 `nginx`인 스태틱 Pod `static-web`을 실행한다.

```bash
sudo -i
grep staticPodPath /var/lib/kubelet/config.yaml
kubectl run static-web --image=nginx --dry-run=client -o yaml > /etc/kubernetes/manifests/static-web.yaml
```

확인(미러 Pod 이름 끝에 노드 이름이 붙는다):

```bash
kubectl get pods -A | grep static-web
```

워커 노드에는 `kubectl` 자격 증명이 없을 수 있다. 그때는 `kubectl`이 되는 곳에서 YAML을 만들어 복사한다.

- **컨트롤 플레인** : 클러스터 상태를 보관하고 결정을 내리는 컴포넌트 묶음.
- **kubelet** : 노드에서 Pod의 컨테이너를 띄우고 지켜보는 에이전트.
- **스태틱 Pod** : 스케줄러 없이 kubelet이 매니페스트 파일로 직접 실행하는 Pod.
- **미러 Pod** : 스태틱 Pod를 API에서 보여 주는 읽기 전용 객체.
- **컨텍스트** : kubeconfig에 저장한 클러스터·사용자·네임스페이스 조합.
- **CRI** : kubelet과 컨테이너 런타임 사이의 표준 인터페이스.
- **애드온** : DNS처럼 일반 워크로드로 배포되는 클러스터 부가 기능.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 새 Pod가 `Pending`이고 `kubectl describe`에 스케줄링 이벤트가 하나도 없다. 가장 먼저 확인할 컴포넌트는?

A) kube-proxy  
B) kube-scheduler  
C) CoreDNS  
D) cloud-controller-manager  

**정답: B**  
해설: 노드를 정하고 `FailedScheduling` 같은 이벤트를 남기는 것이 스케줄러다. 노드도 이벤트도 없으면 스케줄러가 돌지 않을 가능성이 크다. kube-proxy와 CoreDNS는 Pod가 실행된 뒤의 문제다.

---

**문제 2.** kubeadm 컨트롤 플레인 노드에서 kube-apiserver의 정의는 어디에 있는가?

A) `/etc/systemd/system/kube-apiserver.service`  
B) `kube-system`의 `kube-apiserver` Deployment  
C) `/var/lib/kubelet/config.yaml`  
D) `/etc/kubernetes/manifests/kube-apiserver.yaml`  

**정답: D**  
해설: kubeadm은 컨트롤 플레인을 스태틱 Pod로 띄우므로 kubelet이 스태틱 Pod 디렉터리의 매니페스트를 읽는다. kubelet 설정 파일은 그 디렉터리 위치를 알려 줄 뿐이다.

---

**문제 3.** 클러스터에 객체를 만들지 않고 Pod 매니페스트만 생성하는 명령은?

A) `kubectl run web --image=nginx --dry-run=client -o yaml`  
B) `kubectl run web --image=nginx --output=manifest`  
C) `kubectl explain pod web --image=nginx -o yaml`  
D) `kubectl apply web --image=nginx --template`  

**정답: A**  
해설: `--dry-run=client`는 보낼 객체를 출력만 하고 `-o yaml`이 형식을 정한다. `kubectl explain`은 필드 설명만 하며, 나머지 옵션은 존재하지 않는다.

---

**문제 4.** API 서버에 접속할 수 없는 상태에서 컨트롤 플레인 노드의 etcd 컨테이너가 도는지 확인하려면?

A) `kubectl get pods -n kube-system`  
B) `kubectl logs etcd -n kube-system`  
C) `sudo crictl ps -a`  
D) 모든 kubeadm 클러스터에서 `systemctl status etcd`  

**정답: C**  
해설: `crictl`은 컨테이너 런타임과 직접 통신하므로 API 서버 없이도 동작한다. `kubectl` 명령은 API가 필요하고, kubeadm의 스택형 etcd는 systemd 유닛이 아니라 스태틱 Pod다.

---

**문제 5.** 작업 호스트에 접속해 시험 작업을 마친 뒤 해야 할 일은?

A) 셸을 초기화하려고 베이스 노드를 재부팅한다  
B) 그 호스트에서 다음 호스트로 바로 SSH 접속한다  
C) 세션을 유지한 채 컨텍스트만 바꾼다  
D) 다음 작업 전에 베이스 시스템으로 빠져나온다  

**정답: D**  
해설: 작업마다 대상 호스트가 따로 지정되고 중첩 SSH는 지원되지 않으므로 먼저 베이스 시스템으로 나온다. 베이스 노드를 재부팅하면 시험 환경을 못 쓰게 될 수 있다.
