<!-- layout: steps -->
# Day 3 - RBAC 최소 권한과 ServiceAccount

오늘은 RBAC를 최소 권한으로 좁히고, ServiceAccount 토큰과 인증서 사용자를 다룬다.

## 1. RBAC의 네 가지 객체

| 객체 | 범위 | 용도 |
|---|---|---|
| Role | 네임스페이스 | 한 네임스페이스 안의 권한 |
| ClusterRole | 클러스터 | 클러스터 전체, 네임스페이스 없는 리소스, 재사용 템플릿 |
| RoleBinding | 네임스페이스 | Role 또는 ClusterRole을 자기 네임스페이스 안에서 부여 |
| ClusterRoleBinding | 클러스터 | ClusterRole을 전체에 부여 |

- RoleBinding이 ClusterRole을 참조하면 그 네임스페이스로 제한된다. `view`나 `edit`을 재사용하는 일반적인 방법이다.
- `roleRef`는 변경할 수 없다. 바인딩을 삭제하고 다시 만든다.

```demo
rbac-bind-cks
```

## 2. 명령형 생성

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding pod-reader --role=pod-reader --serviceaccount=dev:reader
kubectl create clusterrole node-viewer --verb=get,list --resource=nodes
kubectl create clusterrolebinding node-viewer --clusterrole=node-viewer --user=jane
kubectl -n dev create role cm-one --verb=get --resource=configmaps --resource-name=app-config
```

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-logs
  namespace: dev
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list"]
```

`pods/log`, `pods/exec`, `deployments/scale` 같은 하위 리소스는 상위 리소스와 따로 부여한다.

## 3. 의심해야 할 권한

| 권한 | 위험한 이유 |
|---|---|
| `secrets`에 대한 `get`, `list`, `watch` | `list`와 `watch`도 Secret 내용을 돌려준다 |
| `pods`에 대한 `create` | 새 Pod로 Secret을 마운트하고 네임스페이스의 아무 ServiceAccount나 쓸 수 있다 |
| `pods/exec`에 대한 `create` | 실행 중인 컨테이너 안에서 명령을 실행한다 |
| 역할에 대한 `bind`, `escalate` | 자신이 가진 것보다 많은 권한을 줄 수 있다 |
| 사용자·그룹·ServiceAccount에 대한 `impersonate` | 다른 신원으로 행동한다 |
| `*` 동사나 리소스 | 앞으로 추가되는 리소스까지 포함한다 |
| `system:masters` 바인딩 | RBAC 점검을 우회하는 그룹이다 |

```demo
risky-verb-cks
```

```check
q: secrets에 list만 주면?
- -이름만 보인다
+ 내용까지 읽을 수 있다
- -아무것도 못 본다
why: list 응답에 Secret 값이 담깁니다.
```

## 4. 현재 권한 점검하기

```bash
kubectl auth whoami
kubectl -n dev auth can-i --list --as=system:serviceaccount:dev:reader
kubectl auth can-i create pods -n dev --as=jane
kubectl get rolebindings,clusterrolebindings -A -o wide | grep reader
kubectl describe clusterrole cluster-admin
```

계정의 권한을 조이는 순서는 이렇다. 그 계정을 지목한 바인딩을 모두 찾고, 각 역할의 규칙을 확인한 뒤, 역할을 수정하거나 불필요한 바인딩을 지운다. 권한은 합쳐지므로 바인딩 하나만 놓쳐도 접근이 남는다.

```check
q: 바인딩 하나를 놓치고 지우면?
+ 접근이 남는다
- -모든 접근이 막힌다
- -오류가 난다
why: 권한은 합쳐집니다.
```

## 5. ServiceAccount와 토큰

- 네임스페이스마다 `default` ServiceAccount가 있고, 지정하지 않은 Pod는 이것을 쓴다.
- Kubernetes 1.24부터 ServiceAccount를 만들어도 장기 토큰 Secret이 자동 생성되지 않는다.
- Pod는 projected 볼륨으로 짧은 수명의 자동 교체 토큰을 받는다.
- `kubectl -n dev create token reader --duration=10m`으로 단기 토큰을 직접 발급한다.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: web
  namespace: dev
automountServiceAccountToken: false
---
apiVersion: v1
kind: Pod
metadata:
  name: web
  namespace: dev
spec:
  serviceAccountName: web
  automountServiceAccountToken: false
  containers:
  - name: web
    image: nginx:1.27
```

- Pod의 필드가 ServiceAccount의 필드보다 우선한다.
- 실행 중인 Pod의 `serviceAccountName`은 수정할 수 없다. Pod를 다시 만들거나 Deployment 템플릿을 바꾼다.

```bash
kubectl -n dev set serviceaccount deployment/web web
```

## 6. 인증서 사용자

Kubernetes에서 사람은 API 객체가 아니다. 인증서의 common name이 사용자 이름이 되고 organization 항목이 그룹이 된다. 사용자를 추가하는 순서는 이렇다.

1. `openssl`로 키와 인증서 서명 요청을 만든다.
2. `signerName: kubernetes.io/kube-apiserver-client`, 용도 `client auth`인 `CertificateSigningRequest`를 제출한다.
3. 관리자가 `kubectl certificate approve NAME`을 실행한다.
4. 사용자 이름에 Role을 바인딩한다.

- CSR을 승인할 수 있는 권한은 새 신원을 만들 수 있으므로 높은 권한으로 다룬다.
- 사용자를 `system:masters` 그룹에 넣지 않는다.
- 요청에 `expirationSeconds`를 설정해 인증서 수명을 짧게 한다.

```demo
csr-flow-cks
```

```check
q: CSR 승인 권한이 위험한 이유는?
+ 새 신원을 만들 수 있어서
- -CPU를 많이 써서
- -etcd를 지워서
why: 높은 권한으로 다룹니다.
```

## 정리와 직접 해보기

- RBAC은 허용만 한다. 거부 규칙이 없으므로 권한을 줄이려면 바인딩을 지우거나 좁혀야 한다.
- 가능하면 네임스페이스의 Role과 RoleBinding을 쓰고, 동사와 리소스를 정확히 적고 `*`를 피한다.
- `escalate`, `bind`, `impersonate`, `secrets` 접근, `pods/exec`, Pod 생성은 위험도가 높은 권한이다.
- 워크로드마다 전용 ServiceAccount를 두고 API를 호출하지 않으면 `automountServiceAccountToken: false`를 설정한다.
- 결과는 `kubectl auth can-i ... --as=system:serviceaccount:NAMESPACE:NAME`으로 확인한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Using RBAC Authorization", "Configure Service Accounts for Pods".

### 과제 1. 과도한 권한 교체

ServiceAccount `ci:deployer`가 `cluster-admin`에 바인딩돼 있다. 필요한 것은 `ci`의 Deployment에 대한 get, list, patch뿐이다.

**풀이**

```bash
kubectl get clusterrolebindings -o wide | grep deployer
kubectl delete clusterrolebinding deployer-admin
kubectl -n ci create role deploy-patcher --verb=get,list,patch --resource=deployments.apps
kubectl -n ci create rolebinding deploy-patcher --role=deploy-patcher --serviceaccount=ci:deployer
```

바인딩 이름은 검색 결과에 나온 이름을 쓴다.

**검증**

```bash
kubectl -n ci auth can-i patch deployments --as=system:serviceaccount:ci:deployer   # yes
kubectl auth can-i get secrets -A --as=system:serviceaccount:ci:deployer            # no
```

### 과제 2. 토큰 마운트 끄기

`web`의 Deployment `frontend`는 API를 호출하지 않는다. 전용 ServiceAccount를 쓰고 토큰을 마운트하지 않게 한다.

**풀이**

```bash
kubectl -n web create sa frontend
kubectl -n web patch sa frontend -p '{"automountServiceAccountToken": false}'
kubectl -n web set serviceaccount deployment/frontend frontend
```

**검증**

```bash
kubectl -n web rollout status deployment/frontend
kubectl -n web exec deploy/frontend -- ls /var/run/secrets/kubernetes.io/serviceaccount
```

디렉터리가 없어 목록 조회가 실패해야 한다.

### 과제 3. Secret 하나만 읽게 하기

`dev:reader`가 Secret `db-pass`만 get 할 수 있게 한다.

**풀이**

```bash
kubectl -n dev create role db-pass-get --verb=get --resource=secrets --resource-name=db-pass
kubectl -n dev create rolebinding db-pass-get --role=db-pass-get --serviceaccount=dev:reader
```

**검증**

```bash
kubectl -n dev auth can-i get secret/db-pass --as=system:serviceaccount:dev:reader
kubectl -n dev auth can-i list secrets --as=system:serviceaccount:dev:reader
```

첫 번째는 yes, 두 번째는 no가 나온다.

### 과제 4. 인증서 사용자 추가

`dev`의 Pod를 조회할 수 있는 사용자 `jane`을 만든다. CSR 파일 `jane.csr`은 이미 있다.

**풀이**

```yaml
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: jane
spec:
  request: BASE64_OF_jane.csr
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages:
  - client auth
```

`request`를 `base64 -w0 jane.csr` 결과로 채운 뒤 `kubectl apply -f csr.yaml`, `kubectl certificate approve jane`을 실행하고 `--user=jane`으로 Role과 RoleBinding을 만든다.

**검증**: `kubectl -n dev auth can-i list pods --as=jane`이 `yes`이고 `kubectl get csr jane`이 `Approved,Issued`다.

내일은 API 서버 접근 제한과 클러스터 업그레이드를 다룬다.

### 📖 용어

- **RBAC** : 역할을 주체에 바인딩해 권한을 주는 인가 방식.
- **주체(subject)** : 바인딩에 적는 사용자, 그룹, ServiceAccount.
- **하위 리소스** : `pods/log`처럼 따로 인가하는 리소스의 하위 경로.
- **resourceNames** : 이름을 지정한 객체로 접근을 좁히는 규칙 필드.
- **Impersonation** : 다른 신원으로 요청을 보내는 기능.
- **ServiceAccount** : Pod가 API를 호출할 때 쓰는 신원.
- **Projected 토큰** : Pod에 마운트되고 자동 교체되는 단기 토큰.
- **최소 권한** : 작업에 필요한 만큼만 권한을 주는 원칙.
<!-- /more -->

## 📝 연습 문제

**문제 1.** ServiceAccount가 내장 ClusterRole `view`로 네임스페이스 `dev`의 Pod만 읽어야 한다. 무엇을 만들어야 하는가?

A) `dev`에 `view` ClusterRole을 참조하는 ClusterRoleBinding  
B) namespace 필드를 `dev`로 둔 `view`라는 새 ClusterRole  
C) `dev`에 `view` ClusterRole을 참조하는 RoleBinding  
D) 주체가 `dev`에 있는 `kube-system`의 RoleBinding  

**정답: C**  
해설: RoleBinding은 ClusterRole을 자기 네임스페이스로 제한한다. ClusterRoleBinding은 전체에 부여한다.

---

**문제 2.** 네임스페이스의 모든 Secret 데이터를 얻을 수 있게 하는 권한은?

A) `secrets`에 대한 `list`  
B) `secrets`에 대한 `create`  
C) `secrets`에 대한 `delete`  
D) `configmaps`에 대한 `patch`  

**정답: A**  
해설: 목록 응답에는 데이터를 포함한 전체 객체가 담긴다. `list`와 `watch`는 `get`만큼 민감하다.

---

**문제 3.** Role에서 권한을 제거했는데 주체에게 여전히 권한이 있다. 가장 가능성 높은 이유는?

A) API 서버를 재시작할 때까지 RBAC 규칙이 캐시된다  
B) 다른 Role의 거부 규칙이 변경을 덮어쓴다  
C) Role 변경을 적용하려면 주체가 다시 로그인해야 한다  
D) 다른 바인딩이 같은 권한을 계속 부여한다  

**정답: D**  
해설: 권한은 모든 바인딩의 합집합이다. 거부 규칙이 없으므로 주체를 지목한 바인딩을 모두 확인해야 한다.

---

**문제 4.** `prod`의 ServiceAccount `app`이 할 수 있는 일을 확인하는 명령은?

A) `kubectl auth can-i --list --as=app -n prod`  
B) `kubectl auth can-i --list --as=system:serviceaccount:prod:app -n prod`  
C) `kubectl get serviceaccount app -n prod -o jsonpath='{.metadata.permissions}'`  
D) `kubectl auth whoami --as=system:serviceaccount:app:prod`  

**정답: B**  
해설: ServiceAccount의 사용자 이름은 `system:serviceaccount:NAMESPACE:NAME`이다. 객체의 YAML에는 권한 목록이 없다.

---

**문제 5.** Kubernetes API를 호출하지 않는 워크로드에서 컨테이너가 침해됐을 때의 위험을 가장 잘 줄이는 설정은?

A) Pod에 `automountServiceAccountToken: false`를 설정한다  
B) 네임스페이스의 `default` ServiceAccount를 삭제한다  
C) `default` ServiceAccount를 규칙 없는 Role에 바인딩한다  
D) 실행 중인 Pod를 `kubectl edit`해 `serviceAccountName: ""`로 바꾼다  

**정답: A**  
해설: 마운트된 토큰이 없으면 파일 시스템에서 탈취할 자격 증명이 없다. 실행 중인 Pod의 계정은 수정할 수 없고, 기본 계정은 삭제해도 다시 생긴다.
