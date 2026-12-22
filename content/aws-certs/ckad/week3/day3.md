<!-- layout: steps -->
# Day 3 - ServiceAccount, 접근 제어, SecurityContext

오늘은 요청이 인증·인가·어드미션을 지나는 순서와, Pod의 신원과 권한을 정하는 법을 본다.

## 1. 요청이 거치는 단계

| 단계 | 질문 | 실패 시 |
|---|---|---|
| 인증 | 누구인가(클라이언트 인증서, 토큰, OIDC) | `401 Unauthorized` |
| 인가 | 해도 되는가(RBAC, Node, Webhook) | `403 Forbidden` |
| 어드미션 | 객체가 허용되는가. 변형(mutating) 후 검증(validating) | 메시지와 함께 거부 |

- Kubernetes에는 `User` 객체가 없다. ServiceAccount는 객체이고 사람 사용자는 인증기가 알려 준다.
- 내장 어드미션 플러그인에는 `ServiceAccount`, `LimitRanger`, `ResourceQuota`, `PodSecurity` 등이 있다.
- 정책은 ValidatingAdmissionPolicy(CEL)나 웹훅으로도 적용할 수 있다.
- 어드미션은 생성·수정·삭제 계열 요청에 작용하고 조회에는 작용하지 않는다.

```demo
api-gate-ckad
```

```check
q: 403 Forbidden은 어느 단계인가?
- -인증
+ 인가
- -저장
why: 누구인지는 확인됐고 권한이 없습니다.
```

## 2. ServiceAccount와 토큰

```bash
kubectl create serviceaccount reader
kubectl set serviceaccount deployment web reader
kubectl create token reader --duration=1h
```

```yaml
spec:
  serviceAccountName: reader
  automountServiceAccountToken: false
```

- 토큰은 `/var/run/secrets/kubernetes.io/serviceaccount/`에 마운트되며 kubelet이 교체한다.
- 기존 Pod의 `serviceAccountName`은 바꿀 수 없다. 다시 만들거나 Deployment 템플릿을 수정한다.
- 토큰 Secret은 더 이상 자동 생성되지 않는다. 단기 토큰은 `kubectl create token`을 쓴다.
- `kubectl run`에는 ServiceAccount 플래그가 없다. 생성한 YAML을 편집한다.

## 3. 표 하나로 보는 RBAC

| 객체 | 범위 | 생성 명령 |
|---|---|---|
| Role | 네임스페이스 | `kubectl create role` |
| ClusterRole | 클러스터 | `kubectl create clusterrole` |
| RoleBinding | 한 네임스페이스 안에서 부여 | `kubectl create rolebinding` |
| ClusterRoleBinding | 전체에 부여 | `kubectl create clusterrolebinding` |

```bash
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n dev
kubectl create rolebinding reader-bind --role=pod-reader --serviceaccount=dev:reader -n dev
kubectl auth can-i list pods -n dev --as=system:serviceaccount:dev:reader
```

- RoleBinding은 ClusterRole을 참조할 수 있고, 그때 권한은 해당 네임스페이스에만 적용된다.
- `roleRef`는 수정할 수 없다. 바인딩을 삭제하고 다시 만든다.

```demo
rbac-scope-ckad
```

```check
q: 바인딩의 roleRef를 바꾸려면?
- -kubectl edit로 수정
+ 삭제하고 다시 만든다
- -patch한다
why: roleRef는 수정할 수 없습니다.
```

## 4. SecurityContext

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hardened
spec:
  securityContext:          # Pod 수준
    runAsUser: 1000
    runAsGroup: 3000
    fsGroup: 2000
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    securityContext:        # 컨테이너 수준
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
        add: ["NET_BIND_SERVICE"]
```

| 필드 | 수준 | 효과 |
|---|---|---|
| `runAsUser`, `runAsGroup`, `runAsNonRoot` | Pod 또는 컨테이너 | 프로세스 신원 |
| `fsGroup` | Pod 전용 | 지원하는 볼륨의 그룹 소유권 |
| `capabilities` | 컨테이너 전용 | 리눅스 capability 추가·제거, `CAP_` 없이 표기 |
| `readOnlyRootFilesystem` | 컨테이너 전용 | 루트 파일시스템 읽기 전용, 쓰기는 볼륨에 |
| `allowPrivilegeEscalation`, `privileged` | 컨테이너 전용 | 권한 상승 통제 |

- 루트로 실행되는 이미지에 `runAsNonRoot: true`를 주면 컨테이너가 `CreateContainerConfigError`가 된다.
- 네임스페이스는 `pod-security.kubernetes.io/enforce=restricted` 같은 레이블로 Pod Security Standards를 강제할 수 있다.

```demo
secctx-level-ckad
```

```check
q: root 이미지에 runAsNonRoot: true를 주면?
- -자동으로 일반 사용자가 된다
+ CreateContainerConfigError
- -경고만 남는다
why: 컨테이너가 시작되지 않습니다.
```

## 5. RBAC 규칙 읽고 쓰기

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deployer
  namespace: dev
rules:
- apiGroups: ["apps"]
  resources: ["deployments"]
  verbs: ["get", "list", "update", "patch"]
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list"]
```

| 리소스 | apiGroup |
|---|---|
| pods, services, configmaps, secrets | `""`(core) |
| deployments, statefulsets, daemonsets | `apps` |
| jobs, cronjobs | `batch` |
| ingresses, networkpolicies | `networking.k8s.io` |

- `pods/log`는 서브리소스다. `pods` 조회 권한으로 로그를 읽을 수는 없다.
- `kubectl auth can-i --list --as=system:serviceaccount:dev:reader -n dev`는 그 계정이 할 수 있는 일을 모두 보여 준다.

## 6. Pod Security 레이블

| 레이블 접미사 | 위반 Pod에 대한 효과 |
|---|---|
| `enforce` | 거부 |
| `warn` | 허용하되 클라이언트에 경고 |
| `audit` | 허용하고 감사 로그에 기록 |

- 수준은 `privileged`, `baseline`, `restricted`이며 네임스페이스 단위로 지정한다.

## 정리와 직접 해보기

- 모든 API 요청은 인증, 인가, 어드미션 순서를 거친다.
- Pod는 ServiceAccount로 동작하며(지정하지 않으면 `default`) 수명이 짧은 토큰을 받는다.
- ServiceAccount는 RoleBinding이나 ClusterRoleBinding으로 권한을 받기 전까지 쓸 만한 권한이 없다.
- `securityContext`는 Pod와 컨테이너 수준에 있다. 컨테이너 값이 우선이고 `capabilities`는 컨테이너에만 있다.
- 권한 확인은 `kubectl auth can-i ... --as=system:serviceaccount:NS:NAME`으로 한다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/tasks/configure-pod-container/security-context/

### 과제 1 — 조회 권한만 가진 ServiceAccount

네임스페이스 `dev`에 ConfigMap의 get·list만 가능한 ServiceAccount `viewer`를 만들고, 그 계정으로 Pod `tool`(이미지 `nginx:1.27`)을 실행한다.

풀이:

```bash
kubectl -n dev create sa viewer
kubectl -n dev create role cm-view --verb=get,list --resource=configmaps
kubectl -n dev create rolebinding cm-view --role=cm-view --serviceaccount=dev:viewer
kubectl -n dev run tool --image=nginx:1.27 --dry-run=client -o yaml > tool.yaml
```

`spec` 아래에 `serviceAccountName: viewer`를 추가하고 `kubectl apply -f tool.yaml`을 실행한다.

확인:

```bash
kubectl auth can-i list configmaps -n dev --as=system:serviceaccount:dev:viewer
kubectl auth can-i delete configmaps -n dev --as=system:serviceaccount:dev:viewer
```

### 과제 2 — 권한을 줄인 비루트 실행

UID 1000, 권한 상승 금지, 모든 capability 제거 상태의 Pod `locked`를 실행한다.

풀이:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: locked
spec:
  securityContext:
    runAsUser: 1000
  containers:
  - name: locked
    image: busybox:1.36
    command: ["sleep", "3600"]
    securityContext:
      allowPrivilegeEscalation: false
      capabilities:
        drop: ["ALL"]
```

확인:

```bash
kubectl exec locked -- id
kubectl exec locked -- grep Cap /proc/1/status
```

### 과제 3 — 토큰 마운트 끄기

Deployment `batch`의 Pod가 API 토큰을 받지 않게 한다.

풀이:

```bash
kubectl patch deployment batch -p '{"spec":{"template":{"spec":{"automountServiceAccountToken":false}}}}'
```

확인:

```bash
kubectl exec deploy/batch -- ls /var/run/secrets/kubernetes.io/serviceaccount
```

디렉터리가 없으므로 명령이 실패해야 정상이다.

### 📖 용어

- **인증** : 요청한 주체가 누구인지 확인하는 것.
- **인가** : 그 주체가 해당 작업을 해도 되는지 결정하는 것.
- **어드미션 컨트롤러** : 객체가 저장되기 전에 수정하거나 거부하는 코드.
- **ServiceAccount** : Pod 안의 프로세스가 쓰는 네임스페이스 신원.
- **RoleBinding** : 네임스페이스에서 대상에게 Role이나 ClusterRole을 부여하는 객체.
- **capability** : 루트의 커널 권한을 잘게 나눠 개별로 주거나 빼는 단위.
- **fsGroup** : 볼륨 파일과 Pod 프로세스에 적용되는 그룹 ID.
- **Pod Security Admission** : 네임스페이스별 보안 프로파일을 적용하는 내장 검사.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod가 API를 호출했는데 `403 Forbidden`을 받았다. 무엇을 알 수 있는가?

A) 토큰이 없어 API 서버가 Pod를 식별하지 못했다  
B) 지금 Pod 네트워크에서 API 서버에 도달할 수 없다  
C) 토큰이 만료되었고 kubelet이 아직 교체하지 않았다  
D) 신원은 확인됐지만 그 작업에 대한 권한이 없다  

**정답: D**  
해설: 403은 인증에 성공한 뒤 인가 단계에서 나온다. 인증 정보가 없거나 만료되면 401이고, 네트워크 문제면 HTTP 상태 코드 자체가 오지 않는다.

---

**문제 2.** 컨테이너 수준에서만 설정할 수 있는 필드는?

A) `runAsUser`  
B) `capabilities`  
C) `runAsNonRoot`  
D) `runAsGroup`  

**정답: B**  
해설: capabilities는 컨테이너별로 정의한다. 나머지 셋은 Pod 전체에 지정하고 컨테이너에서 덮어쓸 수 있다.

---

**문제 3.** 네임스페이스 `build`의 ServiceAccount `ci`가 그곳에서 Deployment를 만들 수 있는지 확인하는 방법은?

A) `kubectl auth can-i create deployments --as=ci -n build`  
B) `kubectl get rolebinding ci -n build -o yaml --verb=create`  
C) `kubectl auth can-i create deployments -n build --as=system:serviceaccount:build:ci`  
D) `kubectl describe sa ci -n build --resource=deployments`  

**정답: C**  
해설: ServiceAccount의 사용자 이름은 `system:serviceaccount:네임스페이스:이름` 형식이다. `--as=ci`는 문자 그대로 `ci`라는 사용자를 가장하며, 나머지 명령은 질문에 답하지 못한다.

---

**문제 4.** API 서버가 쓰기 요청을 처리하는 순서는?

A) 인증, 인가, 변형 어드미션, 검증 어드미션  
B) 인가, 인증, 검증 어드미션, 변형 어드미션  
C) 인증, 변형 어드미션, 인가, 검증 어드미션  
D) 검증 어드미션, 인증, 인가, 변형 어드미션  

**정답: A**  
해설: 신원을 먼저 확인하고 권한을 따진 뒤 어드미션을 거친다. 최종 객체를 검증해야 하므로 변형이 검증보다 앞선다.

---

**문제 5.** `runAsNonRoot: true`인 컨테이너가 시작되지 않는데 이미지가 루트로 실행된다. 규칙을 유지하면서 해결하려면?

A) `NET_ADMIN` capability를 추가해 루트 사용자가 제한된 것으로 취급되게 한다  
B) `readOnlyRootFilesystem: true`로 루트의 쓰기 권한을 없앤다  
C) `allowPrivilegeEscalation: true`로 프로세스가 사용자를 바꾸게 한다  
D) 애플리케이션이 쓸 수 있는 0이 아닌 UID를 `runAsUser`에 지정한다  

**정답: D**  
해설: 0이 아닌 `runAsUser`가 검사를 통과시킨다. 다른 설정은 UID 0으로 실행되는 상태를 바꾸지 않아 kubelet이 계속 시작을 거부한다.
