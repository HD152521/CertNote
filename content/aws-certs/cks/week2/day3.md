<!-- layout: steps -->
# Day 3 - Pod Security Standards, Admission, securityContext

오늘은 Pod Security Standards의 세 단계와, 거절 메시지를 읽고 매니페스트를 고치는 법을 본다.

## 1. 세 단계

| 단계 | 의미 |
|---|---|
| `privileged` | 제한 없음 |
| `baseline` | 알려진 권한 상승을 차단: 호스트 네임스페이스, `privileged`, `hostPath`, 호스트 포트, 대부분의 capability 추가 |
| `restricted` | baseline에 현재의 강화 모범 사례를 더함 |

restricted가 추가로 요구하는 것:

- `runAsNonRoot: true`이고 `runAsUser: 0`이 아닐 것
- `allowPrivilegeEscalation: false`
- `capabilities.drop: ["ALL"]`, 추가는 `NET_BIND_SERVICE`만 허용
- `seccompProfile.type`이 `RuntimeDefault` 또는 `Localhost`
- 안전한 볼륨 유형만(configMap, secret, emptyDir, projected, downwardAPI, persistentVolumeClaim, csi, ephemeral)

PodSecurityPolicy는 Kubernetes 1.25에서 제거됐다. 내장 대체 수단이 Pod Security Admission이다.

```demo
pss-level-cks
```

```check
q: PodSecurityPolicy의 내장 대체 수단은?
+ Pod Security Admission
- -NetworkPolicy
- -LimitRange
why: PSP는 1.25에서 제거됐습니다.
```

## 2. 네임스페이스 레이블

```bash
kubectl label ns prod \
  pod-security.kubernetes.io/enforce=restricted \
  pod-security.kubernetes.io/enforce-version=latest

kubectl label ns staging \
  pod-security.kubernetes.io/warn=restricted \
  pod-security.kubernetes.io/audit=restricted
```

| 모드 | 위반 시 효과 |
|---|---|
| `enforce` | Pod 거절 |
| `audit` | 감사 로그 애너테이션에 기록 |
| `warn` | 클라이언트에 경고 반환 |

적용 전에 영향을 미리 본다.

```bash
kubectl label --dry-run=server --overwrite ns prod pod-security.kubernetes.io/enforce=restricted
```

기존 Pod는 계속 실행되며, 경고에 위반 대상이 나열된다.

```demo
pss-mode-cks
```

## 3. 규칙을 지키는 Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: secure-app
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    fsGroup: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
    volumeMounts:
    - name: tmp
      mountPath: /tmp
  volumes:
  - name: tmp
    emptyDir: {}
```

## 4. Pod 필드와 컨테이너 필드

| Pod 수준 전용 | 컨테이너 수준 전용 | 둘 다(컨테이너 우선) |
|---|---|---|
| `fsGroup`, `supplementalGroups`, `sysctls` | `privileged`, `capabilities`, `allowPrivilegeEscalation`, `readOnlyRootFilesystem` | `runAsUser`, `runAsGroup`, `runAsNonRoot`, `seccompProfile`, `appArmorProfile`, `seLinuxOptions` |

- `readOnlyRootFilesystem`은 강력한 강화책이지만 `restricted`의 필수 항목은 아니다. 쓰기 경로는 `emptyDir`로 준다.
- root로 실행되는 이미지에 `runAsNonRoot: true`만 주면 시작에 실패한다. 0이 아닌 `runAsUser`를 지정한다.
- user namespace(`hostUsers: false`, 1.36부터 안정)는 컨테이너의 root를 호스트의 비특권 사용자에 대응시켜 탈출 시 피해를 줄인다.

```check
q: capabilities는 어디에 쓰나?
- -Pod securityContext
+ 컨테이너 securityContext
- -Pod metadata
why: 컨테이너 수준 전용입니다.
```

## 5. 클러스터 기본값과 거절 원인 찾기

클러스터 기본값과 예외는 `PodSecurity` 플러그인용 `AdmissionConfiguration` 파일에 적고 API 서버에 `--admission-control-config-file`로 넘긴다.

```bash
kubectl -n prod get events --sort-by=.lastTimestamp
kubectl -n prod describe rs -l app=web
```

컨트롤러가 만드는 Pod가 거절되면 ReplicaSet에 `FailedCreate`가 남고 위반 필드가 나열된다.

```demo
pss-reject-cks
```

## 6. 거절 메시지 읽기

admission 메시지는 단계와 버전, 실패한 항목을 하나씩 알려 준다. 차례로 고친다.

| 메시지 조각 | 추가할 필드 |
|---|---|
| `allowPrivilegeEscalation != false` | 컨테이너 `allowPrivilegeEscalation: false` |
| `unrestricted capabilities` | 컨테이너 `capabilities.drop: ["ALL"]` |
| `runAsNonRoot != true` | Pod나 컨테이너 `runAsNonRoot: true` |
| `seccompProfile` | `seccompProfile.type: RuntimeDefault` |
| `host namespaces` | `hostNetwork`, `hostPID`, `hostIPC` 제거 |

- init 컨테이너와 사이드카를 포함한 모든 컨테이너가 규칙을 지켜야 한다. init 컨테이너 하나만 빠져도 Pod 전체가 거절된다.
- 단계적으로 적용한다. `warn`, `audit`을 먼저 걸고 워크로드를 고친 뒤 `enforce`를 추가한다.
- 업그레이드해도 동작이 바뀌지 않아야 하면 `enforce-version`을 릴리스에 고정한다.
- 네임스페이스 레이블을 수정할 수 있으면 적용을 약화할 수 있으므로 네임스페이스의 `patch`, `update`를 RBAC으로 제한한다.

```check
q: init 컨테이너 하나만 규칙을 어기면?
+ Pod 전체가 거절된다
- -그 init만 건너뛴다
- -경고만 난다
why: 모든 컨테이너가 지켜야 합니다.
```

## 정리와 직접 해보기

- Pod Security Standards는 `privileged`, `baseline`, `restricted` 세 단계를 정의한다.
- Pod Security Admission은 `pod-security.kubernetes.io/*` 레이블로 네임스페이스마다 단계를 적용하며 모드는 `enforce`, `audit`, `warn`이다.
- `restricted` Pod에는 `runAsNonRoot`, `allowPrivilegeEscalation: false`, capability `ALL` 제거, seccomp 프로파일이 필요하다.
- 적용 시점은 Pod 생성이므로 Deployment는 받아들여지고 Pod만 거절될 수 있다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Pod Security Standards", "Pod Security Admission", "Configure a Security Context for a Pod or Container".

### 과제 1. 네임스페이스에 restricted 적용

**풀이**

```bash
kubectl create ns secure
kubectl label ns secure pod-security.kubernetes.io/enforce=restricted
```

**검증**

```bash
kubectl -n secure run bad --image=nginx:1.27
kubectl get ns secure --show-labels
```

생성이 거절되고 메시지에 빠진 필드가 하나씩 나온다.

### 과제 2. 거절된 Deployment 고치기

`secure`의 Deployment `web`에 Pod가 없다.

**풀이**

```bash
kubectl -n secure describe rs -l app=web      # FailedCreate 확인
kubectl -n secure edit deploy web
```

예시의 Pod·컨테이너 `securityContext`를 추가한다. 이미지가 root를 요구하면(웹 서버 이미지에 흔함) 비특권으로 실행하도록 만든 이미지를 쓴다.

**검증**

```bash
kubectl -n secure rollout status deploy/web
kubectl -n secure get pods
```

### 과제 3. 파일 시스템 쓰기 강화

Pod `logger`에 `readOnlyRootFilesystem: true`를 넣고 `/var/log/app`은 쓸 수 있게 한다.

**풀이**: 매니페스트를 내보내 필드와 `/var/log/app`에 마운트한 `emptyDir` 볼륨을 추가하고 `kubectl replace --force -f logger.yaml`.

**검증**

```bash
kubectl exec logger -- touch /etc/x              # Read-only file system
kubectl exec logger -- touch /var/log/app/ok
```

### 과제 4. 적용 전에 미리 보기

네임스페이스 `staging`은 restricted 위반을 차단하지 않고 알리기만 해야 한다.

**풀이**

```bash
kubectl label ns staging pod-security.kubernetes.io/warn=restricted pod-security.kubernetes.io/audit=restricted
kubectl label --dry-run=server --overwrite ns staging pod-security.kubernetes.io/enforce=restricted
```

**검증**: dry run이 위반 Pod를 알리는 경고를 출력하고 `kubectl get ns staging --show-labels`에 `enforce` 레이블이 없으며 일반 `nginx` Pod가 경고와 함께 생성된다.

내일은 Secret과 격리를 다룬다.

### 📖 용어

- **Pod Security Standards** : Pod 제한 수준을 정의한 세 단계.
- **Pod Security Admission** : 그 단계를 적용하는 내장 admission 플러그인.
- **securityContext** : 권한과 신원을 정하는 Pod·컨테이너 설정.
- **권한 상승** : 프로세스가 부모보다 많은 권한을 얻는 일.
- **Capability** : Linux root 권한을 쪼갠 단위.
- **runAsNonRoot** : 컨테이너가 UID 0으로 실행되지 않아야 한다는 요구.
- **readOnlyRootFilesystem** : 컨테이너 루트 파일 시스템을 읽기 전용으로 마운트.
- **User namespace** : 컨테이너의 사용자 ID를 호스트의 다른 ID에 대응시키는 기능.
<!-- /more -->

## 📝 연습 문제

**문제 1.** restricted 단계를 위반한 Pod를 거절하는 네임스페이스 레이블은?

A) `pod-security.kubernetes.io/warn=restricted`  
B) `pod-security.kubernetes.io/enforce=restricted`  
C) `pod-security.kubernetes.io/audit=restricted`  
D) `pod-security.kubernetes.io/level=restricted`  

**정답: B**  
해설: 거절하는 모드는 `enforce`뿐이다. `warn`과 `audit`은 알리기만 하고 `level`은 모드가 아니다.

---

**문제 2.** restricted 네임스페이스에서 Deployment는 생성됐는데 Pod가 없다. 원인은 어디에서 찾는가?

A) `FailedCreate`가 남은 ReplicaSet의 Events  
B) Deployment에 속한 이전 컨테이너의 로그  
C) 클러스터 각 노드의 상태  
D) 컨트롤 플레인 노드의 kubelet 저널  

**정답: A**  
해설: ReplicaSet이 만드는 Pod를 admission이 거절하므로 컨테이너나 노드의 활동이 없다.

---

**문제 3.** restricted 단계가 필수로 요구하는 설정은?

A) `readOnlyRootFilesystem: true`  
B) `hostUsers: false`  
C) `runAsUser: 65534`  
D) `capabilities.drop: ["ALL"]`  

**정답: D**  
해설: restricted는 모든 capability 제거를 요구한다. 읽기 전용 루트와 user namespace는 좋은 관행이지만 필수가 아니고 특정 UID도 요구하지 않는다.

---

**문제 4.** 컨테이너 수준에서만 설정할 수 있는 필드는?

A) `runAsUser`  
B) `fsGroup`  
C) `allowPrivilegeEscalation`  
D) `seccompProfile`  

**정답: C**  
해설: `allowPrivilegeEscalation`은 컨테이너 securityContext의 필드다. `fsGroup`은 Pod 전용이고 나머지 둘은 양쪽에 있다.

---

**문제 5.** 단계를 적용하기 전에 위반하게 될 기존 Pod를 확인하는 방법은?

A) Pod를 삭제하고 어떤 것이 돌아오지 않는지 본다  
B) `--dry-run=server`로 레이블을 적용해 경고를 읽는다  
C) ServiceAccount마다 `kubectl auth can-i`를 실행한다  
D) `audit` 모드를 설정하고 API 서버를 재시작한다  

**정답: B**  
해설: 레이블 변경의 서버 측 dry run은 아무것도 바꾸지 않고 위반 Pod를 알려 준다.
