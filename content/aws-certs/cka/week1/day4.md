<!-- layout: steps -->
# Day 4 - 고가용성 컨트롤 플레인과 RBAC

오늘은 컨트롤 플레인을 여러 대로 늘리는 방법과 RBAC로 권한을 주는 방법을 본다.

## 1. 두 가지 etcd 토폴로지

| 토폴로지 | etcd 위치 | 최소 호스트 | 트레이드오프 |
|---|---|---|---|
| 스택형(kubeadm 기본) | 컨트롤 플레인 노드마다 | 3 | 단순하다. 노드 하나를 잃으면 API 서버와 etcd 멤버를 함께 잃는다 |
| 외부 etcd | 별도 호스트 | 컨트롤 플레인 3 + etcd 3 | 장애가 분리되지만 호스트가 두 배 |

etcd는 과반(쿼럼)이 있어야 동작하므로 멤버를 홀수로 둔다. 3개면 1개, 5개면 2개 장애를 견딘다.

```demo
etcd-topology-cka
```

```check
q: etcd 멤버 5개면 몇 개 장애를 견디나?
- 1개
+ 2개
- 4개
why: 과반인 3개가 남아야 합니다.
```

## 2. 로드 밸런서와 구성

- 모든 컨트롤 플레인 노드 앞에 TCP 로드 밸런서를 두고 6443 포트를 헬스 체크한다.
- DNS 이름이 `controlPlaneEndpoint`와 일치해야 한다.
- 스케줄러와 컨트롤러 매니저는 리더 선출로 하나만 활성이고, API 서버는 모두 요청을 처리한다.

```bash
# 첫 컨트롤 플레인
sudo kubeadm init --control-plane-endpoint "LB_DNS:6443" --upload-certs

# 추가 컨트롤 플레인(값은 init 출력에 있다)
sudo kubeadm join LB_DNS:6443 --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash> \
  --control-plane --certificate-key <key>
```

<!-- more -->
업로드한 인증서와 키는 2시간 뒤 만료된다. 새로 만들려면:

```bash
sudo kubeadm init phase upload-certs --upload-certs
```

```bash
kubectl get nodes -l node-role.kubernetes.io/control-plane
kubectl -n kube-system get pods -l component=kube-apiserver -o wide
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
```

Lease 객체를 보면 스케줄러와 컨트롤러 매니저의 리더가 지금 어느 인스턴스인지 알 수 있다.
<!-- /more -->

## 3. RBAC 객체 네 가지

| 객체 | 범위 | 용도 |
|---|---|---|
| Role | 네임스페이스 | 네임스페이스 리소스 권한 |
| ClusterRole | 클러스터 | 클러스터 범위 리소스, 비리소스 URL, 재사용할 규칙 묶음 |
| RoleBinding | 네임스페이스 | Role이나 ClusterRole을 한 네임스페이스 안에서 부여 |
| ClusterRoleBinding | 클러스터 | ClusterRole을 전체에 부여 |

ClusterRole을 참조하는 RoleBinding은 **바인딩의 네임스페이스에서만** 권한을 준다. 바인딩의 `roleRef`는 바꿀 수 없으므로 삭제 후 다시 만든다.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: dev
  name: pod-reader
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "watch", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: dev
  name: read-pods
subjects:
- kind: User
  name: jane
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io
```

```demo
rbac-binding-cka
```

```check
q: RoleBinding이 ClusterRole을 참조하면 권한 범위는?
- 클러스터 전체
+ 바인딩의 네임스페이스
- kube-system만
why: 범위는 바인딩이 정합니다.
```

<!-- more -->
- 코어 API 그룹은 `""`이고 Deployment는 `apps`다.
- `resourceNames`는 이름이 지정된 객체로 제한한다. 최상위 `create`와 `deletecollection`은 이름으로 제한할 수 없다.
- 기본 사용자용 ClusterRole: `cluster-admin`, `admin`, `edit`, `view`. `view`는 Secret을 읽을 수 없다.
- `aggregationRule`은 레이블로 고른 ClusterRole들을 합쳐 하나를 만든다.
<!-- /more -->

## 4. 명령형으로 만들고 확인하기

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding read-pods --role=pod-reader --user=jane
kubectl create clusterrole node-viewer --verb=get,list --resource=nodes
kubectl create clusterrolebinding node-viewers --clusterrole=node-viewer --group=ops

kubectl -n dev create serviceaccount ci
kubectl -n dev create rolebinding ci-edit --clusterrole=edit --serviceaccount=dev:ci

kubectl auth can-i list pods -n dev --as=jane
kubectl auth can-i create deployments -n dev --as=system:serviceaccount:dev:ci
kubectl auth can-i --list -n dev --as=jane
```

ServiceAccount의 사용자 이름은 `system:serviceaccount:<namespace>:<name>` 형식이다.

## 5. 사용자와 인증서

Kubernetes에는 User 객체가 없다. 클라이언트 인증서의 CN이 사용자 이름, O 값이 그룹이 된다. CertificateSigningRequest로 서명할 수 있다.

<!-- more -->
```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  request: <CSR PEM의 base64>
  signerName: kubernetes.io/kube-apiserver-client
  usages: ["client auth"]
```

```bash
kubectl certificate approve jane
kubectl get csr jane -o jsonpath='{.status.certificate}' | base64 -d > jane.crt
```

```bash
openssl genrsa -out jane.key 2048
openssl req -new -key jane.key -out jane.csr -subj "/CN=jane/O=dev-team"
base64 -w 0 jane.csr            # CSR 객체의 spec.request에 넣는다
# 승인 후 jane.crt를 저장하고
kubectl config set-credentials jane --client-certificate=jane.crt --client-key=jane.key --embed-certs=true
kubectl config set-context jane@cluster --cluster=kubernetes --user=jane --namespace=dev
kubectl config use-context jane@cluster
```

```yaml
spec:
  serviceAccountName: ci
  automountServiceAccountToken: false   # API를 호출하지 않는 Pod라면
```

```bash
kubectl -n dev create token ci          # 수명이 짧은 토큰
```
<!-- /more -->

## 6. Forbidden 메시지 읽기

`User "system:serviceaccount:dev:ci" cannot list resource "deployments" in API group "apps" in the namespace "dev"` 같은 메시지에는 빠진 규칙의 모든 요소가 들어 있다.

| 메시지 부분 | 넣을 곳 |
|---|---|
| 사용자 이름 | 바인딩의 `subjects` |
| 동사(`list`) | `verbs` |
| 리소스(`deployments`) | `resources` |
| API 그룹(`apps`) | `apiGroups` |
| 네임스페이스(`dev`) | Role과 RoleBinding의 네임스페이스 |

```demo
forbidden-parts-cka
```

<!-- more -->
```bash
kubectl api-resources -o wide | grep deploy    # 그룹과 지원 동사
kubectl -n dev get rolebindings -o wide
kubectl -n dev describe role pod-reader
```

- Pod에 `apps`를, Deployment에 `""`를 쓴다.
- `--serviceaccount=<namespace>:<name>`에서 네임스페이스를 빠뜨린다.
- 한 네임스페이스만 요구했는데 ClusterRoleBinding으로 묶는다.
<!-- /more -->

## 정리와 직접 해보기

- HA 컨트롤 플레인은 여러 API 서버를 **로드 밸런서** 뒤에 둔다. kubeadm에서는 그 주소가 `controlPlaneEndpoint`다.
- **스택형 etcd**는 호스트가 적게 들고(컨트롤 플레인 최소 3대), **외부 etcd**는 장애를 분리하지만 3+3대가 필요하다.
- RBAC는 **허용만 누적**한다. 거부 규칙은 없다.
- **Role/ClusterRole**은 할 수 있는 일, **RoleBinding/ClusterRoleBinding**은 누가 어디에서 받는지를 정한다.
- 결과는 `kubectl auth can-i ... --as=...`로 확인한다.

<!-- more -->
참고 문서: "Using RBAC Authorization", "Creating Highly Available Clusters with kubeadm".

### 과제 1: ServiceAccount에 한 네임스페이스의 읽기 권한 주기

`dev`의 ServiceAccount `monitor`가 `dev`의 Deployment만 get, list할 수 있게 한다.

```bash
kubectl -n dev create serviceaccount monitor
kubectl -n dev create role deploy-reader --verb=get,list --resource=deployments.apps
kubectl -n dev create rolebinding monitor-reads --role=deploy-reader --serviceaccount=dev:monitor
```

확인(`yes`, `no` 순으로 나와야 한다):

```bash
kubectl auth can-i list deployments -n dev --as=system:serviceaccount:dev:monitor
kubectl auth can-i list deployments -n default --as=system:serviceaccount:dev:monitor
```

### 과제 2: 클러스터 전역 노드 조회 권한

사용자 `maria`가 노드를 list할 수 있게 한다.

```bash
kubectl create clusterrole node-lister --verb=get,list --resource=nodes
kubectl create clusterrolebinding maria-nodes --clusterrole=node-lister --user=maria
```

확인:

```bash
kubectl auth can-i list nodes --as=maria
```

### 과제 3: 컨트롤 플레인 조인 정보 갱신

```bash
sudo kubeadm init phase upload-certs --upload-certs
kubeadm token create --print-join-command
```

출력된 명령에 `--control-plane --certificate-key <key>`를 붙인다.

조인 후 확인:

```bash
kubectl get nodes
```

- **controlPlaneEndpoint** : 클라이언트가 API 서버들에 접속하는 고정 주소.
- **쿼럼** : etcd가 쓰기를 받으려면 필요한 과반수 멤버.
- **리더 선출** : 여러 인스턴스 중 활성 하나를 고르는 방식.
- **subject** : 바인딩에 적는 사용자, 그룹, ServiceAccount.
- **서브리소스** : `pods/log`처럼 권한이 따로 있는 리소스의 일부.
- **CSR** : 클러스터에 인증서 서명을 요청하는 객체.
<!-- /more -->

## 📝 연습 문제

**문제 1.** kubeadm 권장 기준으로 외부 etcd HA 클러스터에 필요한 최소 호스트 수는?

A) 총 3대  
B) 총 4대  
C) 총 5대  
D) 총 6대  

**정답: D**  
해설: 외부 etcd는 컨트롤 플레인 3대와 etcd 3대가 최소다. 총 3대는 스택형의 최소 구성이다.

---

**문제 2.** `team-a`의 RoleBinding이 사용자 `lee`에게 ClusterRole `edit`를 부여한다. `lee`가 할 수 있는 일은?

A) `team-a`에서만 대부분의 객체를 수정한다  
B) 모든 네임스페이스의 객체를 수정한다  
C) 클러스터 범위 객체만 수정한다  
D) RoleBinding은 ClusterRole을 쓸 수 없어 아무것도 못 한다  

**정답: A**  
해설: 역할이 ClusterRole이어도 RoleBinding은 자기 네임스페이스로 권한을 제한한다. 전체 권한은 ClusterRoleBinding이 필요하다.

---

**문제 3.** 바인딩이 잘못된 Role을 가리킨다. 고치는 방법은?

A) `kubectl edit`로 `roleRef` 필드를 직접 수정한다  
B) 이전 Role에 대한 거부 규칙을 추가한다  
C) 바인딩을 삭제하고 올바른 Role로 다시 만든다  
D) 바인딩을 수정한 뒤 API 서버를 재시작한다  

**정답: C**  
해설: `roleRef`는 변경할 수 없어 바인딩을 교체해야 한다. RBAC에는 거부 규칙이 없다.

---

**문제 4.** `dev`의 ServiceAccount `ci`가 그곳에서 Pod를 삭제할 수 있는지 확인하는 명령은?

A) `kubectl auth can-i delete pods --as=ci -n dev`  
B) `kubectl auth can-i delete pods -n dev --as=system:serviceaccount:dev:ci`  
C) `kubectl describe serviceaccount ci -n dev --verbs=delete`  
D) `kubectl get rolebinding ci -n dev --can=delete`  

**정답: B**  
해설: ServiceAccount를 가장하려면 전체 이름 `system:serviceaccount:<namespace>:<name>`이 필요하다. 그냥 `ci`라고 쓰면 같은 이름의 사용자로 취급된다.

---

**문제 5.** `kubeadm init --upload-certs` 하루 뒤에 컨트롤 플레인 노드를 추가해야 한다. 먼저 필요한 것은?

A) 처음의 certificate key가 그대로 유효하므로 없다  
B) `kubeadm upgrade apply` 실행  
C) 인증서를 다시 업로드해 새 키를 받는다  
D) 로드 밸런서 DNS 이름 변경  

**정답: C**  
해설: 업로드한 인증서는 삭제되고 키는 2시간 뒤 만료된다. upload-certs 단계를 다시 실행해 새 키를 받고 유효한 토큰과 함께 사용한다.
