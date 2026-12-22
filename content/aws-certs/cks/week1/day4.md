<!-- layout: steps -->
# Day 4 - API 서버 접근 제한과 클러스터 업그레이드

오늘은 API 서버로 들어오는 요청을 단계별로 제한하고, 패치 업그레이드 순서를 본다.

## 1. 요청이 지나는 길

| 단계 | 답하는 질문 | 예 |
|---|---|---|
| 인증 | 누구인가 | 클라이언트 인증서, ServiceAccount 토큰, OIDC |
| 인가 | 허용되는가 | Node, RBAC, Webhook |
| Admission | 이 객체를 받거나 바꿀 것인가 | NodeRestriction, PodSecurity, 정책, 웹훅 |

거절 응답으로 단계를 짐작한다. `401 Unauthorized`는 인증이고 `403 Forbidden`은 대개 인가나 admission이다.

```demo
request-path-cks
```

## 2. 강화 플래그

API 서버는 `/etc/kubernetes/manifests/kube-apiserver.yaml`에 정의된 static Pod다.

```yaml
spec:
  containers:
  - command:
    - kube-apiserver
    - --authorization-mode=Node,RBAC
    - --enable-admission-plugins=NodeRestriction
    - --profiling=false
```

- `Node` 인가는 각 kubelet을 자기 노드에 관련된 객체로 제한한다.
- `NodeRestriction`은 kubelet이 다른 노드를 수정하거나 `node-restriction.kubernetes.io/` 접두사 레이블을 설정하지 못하게 한다.
- `--authorization-mode=AlwaysAllow`는 어떤 경우에도 없어야 한다.
- `--enable-admission-plugins`는 기본 집합에 **추가**한다. 제거는 `--disable-admission-plugins`다.

```demo
api-flags-cks
```

```check
q: --enable-admission-plugins의 효과는?
+ 기본 집합에 추가
- -기본 집합을 대체
- -모두 끄기
why: 제거는 --disable-admission-plugins입니다.
```

## 3. 익명 요청

자격 증명이 없는 요청에는 사용자 `system:anonymous`와 그룹 `system:unauthenticated`가 붙는다.

- `--anonymous-auth=false`는 이를 거부한다. kubeadm 클러스터에서는 자격 증명을 보내지 않는 API 서버 상태 프로브가 깨져 Pod가 계속 재시작할 수 있다.
- 더 세밀한 방법은 `AuthenticationConfiguration` 파일로 상태 엔드포인트만 익명 허용하는 것이다(1.34부터 안정화).

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: AuthenticationConfiguration
anonymous:
  enabled: true
  conditions:
  - path: /livez
  - path: /readyz
  - path: /healthz
```

- `--authentication-config=/etc/kubernetes/auth/config.yaml`로 넘기고 `hostPath` 볼륨으로 디렉터리를 static Pod에 마운트한다.
- 파일에 `anonymous` 항목이 있으면 `--anonymous-auth`를 함께 지정하지 않는다.
- 익명 신원에 권한을 주는 바인딩이 있는지 점검한다.

```bash
kubectl get clusterrolebindings -o wide | grep -E 'anonymous|unauthenticated'
```

```check
q: kubeadm에서 --anonymous-auth=false만 주면 생길 수 있는 일은?
- -아무 영향 없음
+ 상태 프로브가 깨져 Pod가 재시작
- -etcd 삭제
why: 상태 엔드포인트만 익명 허용하는 설정이 더 세밀합니다.
```

## 4. 네트워크와 자격 증명 제한

- 6443 포트는 호스트 방화벽이나 클라우드 보안 규칙으로 노드, 운영자, 자동화 네트워크에서만 허용한다.
- 필요가 없으면 API 서버를 공용 인터넷에 노출하지 않는다.
- `/etc/kubernetes/admin.conf`와 `super-admin.conf`를 보호하고 나눠 주지 않는다. 사용자별 자격 증명을 제한된 RBAC과 함께 발급한다.
- Kubernetes에서는 클라이언트 인증서를 개별 폐기할 수 없으므로 수명을 짧게 두거나 외부 신원 공급자를 쓴다.

```bash
kubectl config view --minify
kubectl get csr
kubectl certificate deny suspicious-request
```

## 5. 패치를 유지하는 업그레이드

보안 수정은 지원 중인 마이너 버전의 패치 릴리스로 배포된다. 마이너 버전 건너뛰기는 지원되지 않으므로 1.36은 1.37로 올린다.

시작하기 전에 패키지 저장소를 새 마이너 버전(`pkgs.k8s.io/core:/stable:/v1.37/...`)으로 바꾼다.

**첫 번째 컨트롤 플레인 노드**

```bash
sudo apt-mark unhold kubeadm
sudo apt-get update && sudo apt-get install -y kubeadm='1.37.x-*'
sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.x

kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl
sudo apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*'
sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload && sudo systemctl restart kubelet
kubectl uncordon cp1
```

**나머지 컨트롤 플레인과 워커**: kubeadm을 올리고 `sudo kubeadm upgrade node`를 실행한 뒤 drain, kubelet·kubectl 업그레이드, kubelet 재시작, uncordon 순서로 진행한다.

- `x`는 `apt-cache madison kubeadm`에서 확인한 실제 패치 번호로 바꾼다.
- kubelet은 API 서버보다 새 버전이면 안 된다.
- `--delete-emptydir-data`는 임시 데이터 손실을 감수할 때만 `drain`에 추가한다.

```demo
upgrade-order-cks
```

## 6. 업그레이드 전후 확인

| 확인할 것 | 명령 |
|---|---|
| 노드별 현재 버전 | `kubectl get nodes -o wide` |
| 구성 요소 상태 | `kubectl get pods -n kube-system` |
| 제안되는 업그레이드 경로 | `sudo kubeadm upgrade plan` |
| 설치 가능한 패키지 | `apt-cache madison kubeadm` |
| 재시작한 kubelet | `systemctl status kubelet` |

- 중요한 컨트롤 플레인은 업그레이드 전에 etcd 스냅샷을 만든다.
- PodDisruptionBudget이 걸린 워크로드는 `drain`을 대기시킬 수 있다. 강제하지 말고 메시지를 읽는다.
- 노드가 `NotReady`에 머물면 다른 것을 건드리기 전에 kubelet 저널부터 본다.
- 새 릴리스에서 제거된 API 버전을 쓰는 애플리케이션이 있을 수 있으므로 업그레이드 전에 폐기 공지를 확인한다.

```check
q: kubelet과 API 서버 버전의 관계는?
- -kubelet이 더 새로워야 한다
+ kubelet이 API 서버보다 새 버전이면 안 된다
- -상관없다
why: 버전 편차 규칙입니다.
```

## 정리와 직접 해보기

- 모든 API 요청은 인증, 인가, admission 순서로 거친다.
- `--authorization-mode=Node,RBAC`과 `NodeRestriction` admission 플러그인을 유지하고 익명 요청을 제한한다.
- 6443 포트에 도달할 수 있는 대상은 RBAC만이 아니라 API 서버 앞의 네트워크 통제로도 좁힌다.
- 마이너 버전은 한 단계씩 올린다. kubeadm, 컨트롤 플레인, kubelet·kubectl 순으로 노드마다 drain과 uncordon을 한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Controlling Access to the Kubernetes API", "kube-apiserver", "Upgrading kubeadm clusters".

### 과제 1. 미인증 접근 제거

ClusterRoleBinding `open-view`가 `system:unauthenticated`에 `view`를 부여한다. 제거하고 인가 모드를 확인한다.

**풀이**

```bash
kubectl get clusterrolebinding open-view -o yaml
kubectl delete clusterrolebinding open-view
sudo grep -E 'authorization-mode|admission' /etc/kubernetes/manifests/kube-apiserver.yaml
```

**검증**

```bash
kubectl auth can-i list pods -A --as=system:anonymous --as-group=system:unauthenticated
```

답은 `no`여야 한다.

### 과제 2. NodeRestriction 켜기

**풀이**: 매니페스트를 `/root`에 백업하고 `--enable-admission-plugins=NodeRestriction`을 설정한 뒤 저장한다. 이미 적힌 플러그인은 쉼표로 이어 유지한다.

**검증**

```bash
watch crictl ps
kubectl -n kube-system get pod -l component=kube-apiserver
```

### 과제 3. 워커 노드 업그레이드

`node01`을 컨트롤 플레인 버전으로 올린다.

**풀이**

```bash
kubectl drain node01 --ignore-daemonsets
ssh node01
# unhold 후 kubeadm 설치, 그다음:
sudo kubeadm upgrade node
# kubelet, kubectl 설치 후:
sudo systemctl daemon-reload && sudo systemctl restart kubelet
exit
kubectl uncordon node01
```

**검증**: `kubectl get nodes`에서 `node01`이 새 버전으로 `Ready`다.

### 과제 4. 상태 확인 엔드포인트만 익명 허용

**풀이**: 위 `AuthenticationConfiguration`을 `/etc/kubernetes/auth/config.yaml`로 저장하고 API 서버 매니페스트를 백업한 뒤 `--authentication-config=/etc/kubernetes/auth/config.yaml`과 대응하는 `volumes`, `volumeMounts`를 추가한다. `--anonymous-auth` 플래그가 있으면 제거한다.

**검증**

```bash
curl -sk -o /dev/null -w '%{http_code}\n' https://localhost:6443/livez     # 200
curl -sk -o /dev/null -w '%{http_code}\n' https://localhost:6443/api/v1    # 401
```

내일은 1주차 전체를 복습한다.

### 📖 용어

- **인증(authentication)** : 요청의 신원을 확인하는 단계.
- **인가(authorization)** : 그 신원이 작업을 해도 되는지 판단하는 단계.
- **Admission 컨트롤러** : 저장 전에 객체를 검증하거나 바꾸는 단계.
- **NodeRestriction** : kubelet이 수정할 수 있는 범위를 제한하는 플러그인.
- **익명 요청** : 자격 증명이 없는 요청.
- **Drain** : 유지보수 전에 노드의 Pod를 내보내는 작업.
- **Uncordon** : 노드에 다시 스케줄링을 허용하는 작업.
- **버전 편차(skew)** : 구성 요소 사이에 허용되는 버전 차이.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 요청이 `401 Unauthorized`로 거절됐다. 어느 단계에서 실패했는가?

A) Admission  
B) 인가  
C) 스케줄링  
D) 인증  

**정답: D**  
해설: 401은 신원을 확인하지 못했다는 뜻이다. 403은 신원은 알지만 작업을 거절한 것이다.

---

**문제 2.** 상태 확인 엔드포인트만 익명 요청을 받게 하려면?

A) `--anonymous-auth=false`를 지정하고 `/livez`용 ClusterRole을 만들어 함께 바인딩한다  
B) `anonymous.conditions`에 경로를 나열한 `AuthenticationConfiguration`을 쓴다  
C) `kube-system`에서 API 서버 Pod를 레이블로 선택하는 NetworkPolicy를 둔다  
D) 상태 경로로 한정한 `--authorization-mode=AlwaysAllow`를 쓴다  

**정답: B**  
해설: 설정 파일은 익명 접근을 특정 경로로 제한할 수 있다. 플래그는 전부 아니면 전무이며 `anonymous` 항목과 함께 쓸 수 없다.

---

**문제 3.** kubeadm으로 첫 번째 컨트롤 플레인 노드를 업그레이드할 때 가장 먼저 할 일은?

A) kubeadm 패키지를 목표 버전으로 올린다  
B) kubelet 패키지를 올리고 서비스를 재시작한다  
C) 모든 워커 노드에서 `kubeadm upgrade node`를 실행한다  
D) 워크로드가 없도록 모든 노드를 drain 한다  

**정답: A**  
해설: 업그레이드를 주도하는 것이 kubeadm이므로 먼저 올리고 `kubeadm upgrade plan`, `apply`로 이어진다. kubelet은 나중에 노드마다 올린다.

---

**문제 4.** `NodeRestriction` admission 플러그인이 하는 일은?

A) 노드마다 스케줄할 수 있는 Pod 수를 제한한다  
B) NetworkPolicy가 허용하지 않은 노드 간 트래픽을 모두 차단한다  
C) kubelet이 자기 Node와 거기에 바인딩된 Pod만 수정하게 제한한다  
D) 모든 노드가 워크로드마다 seccomp 프로파일을 쓰도록 요구한다  

**정답: C**  
해설: 노드 신원이 바꿀 수 있는 객체를 좁혀 kubelet이 침해됐을 때의 피해를 가둔다.

---

**문제 5.** kubeadm 클러스터에 `--anonymous-auth=false`를 넣은 뒤 API 서버가 계속 재시작한다. 가능성 높은 원인은?

A) 자격 증명 없이 보내는 상태 프로브가 이제 실패한다  
B) 그 플래그가 있는 API 서버의 연결을 etcd가 거부한다  
C) 스케줄러를 위해 RBAC이 익명 접근을 요구한다  
D) 이전 릴리스에서 kube-apiserver의 플래그가 제거됐다  

**정답: A**  
해설: 상태 엔드포인트에 대한 kubelet 프로브는 익명 요청이다. 익명 접근을 끄면 프로브가 실패해 kubelet이 컨테이너를 재시작한다.
