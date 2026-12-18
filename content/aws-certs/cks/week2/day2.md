<!-- layout: steps -->
# Day 2 - AppArmor와 seccomp

오늘은 컨테이너가 할 수 있는 일을 커널에서 막는 AppArmor와 seccomp를 본다.

## 1. 서로 다른 두 층

| | AppArmor | seccomp |
|---|---|---|
| 통제 대상 | 경로, capability, 네트워크 접근 | 시스템 콜 |
| 프로파일 위치 | `apparmor_parser`로 커널에 로드 | kubelet seccomp 디렉터리의 JSON 파일 |
| Localhost 지정값 | 프로파일 **이름** | 파일의 **상대 경로** |
| 컨테이너 안 확인 | `/proc/1/attr/current` | `/proc/1/status`의 `Seccomp:` 줄 |

```demo
two-layers-cks
```

```check
q: seccomp의 localhostProfile에 적는 값은?
- -프로파일 이름
+ seccomp 디렉터리 기준 상대 경로
- -절대 경로
why: AppArmor는 이름을 씁니다.
```

## 2. AppArmor

`appArmorProfile` 필드는 Kubernetes 1.31부터 안정 버전이다. 예전 `container.apparmor.security.beta.kubernetes.io/...` 애너테이션은 폐기 예정이다.

```bash
# 노드에서
cat /sys/module/apparmor/parameters/enabled   # Y
sudo aa-status
sudo apparmor_parser -q /etc/apparmor.d/k8s-deny-write
```

```text
#include <tunables/global>

profile k8s-deny-write flags=(attach_disconnected) {
  #include <abstractions/base>
  file,
  deny /** w,
}
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: apparmor-demo
spec:
  securityContext:
    appArmorProfile:
      type: Localhost
      localhostProfile: k8s-deny-write
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
```

- 파일 이름이 아니라 `profile` 키워드 뒤의 이름을 쓴다.
- Pod가 실행될 수 있는 **모든 노드**에 로드하거나, `nodeName`이나 노드 선택자로 Pod를 고정한다.
- 컨테이너 수준 설정이 Pod 수준보다 우선한다.
- `apparmor_parser -R`은 프로파일을 제거하고 `-r`은 교체한다.

```demo
apparmor-load-cks
```

```check
q: Localhost AppArmor에 적는 이름은?
+ profile 키워드 뒤의 이름
- -파일 이름
- -Pod 이름
why: 파일 이름과 다를 수 있습니다.
```

## 3. seccomp

- 프로파일을 지정하지 않으면 kubelet에 `seccompDefault: true`가 없는 한 `Unconfined`로 실행된다.
- `RuntimeDefault`는 컨테이너 런타임의 필터를 적용하며 대부분의 워크로드에 맞는다.
- 사용자 정의 프로파일은 `/var/lib/kubelet/seccomp/` 아래에 두고, `localhostProfile`은 이 디렉터리 기준 상대 경로다.

```json
{
  "defaultAction": "SCMP_ACT_LOG"
}
```

```json
{
  "defaultAction": "SCMP_ACT_ALLOW",
  "syscalls": [
    { "names": ["mkdir", "mkdirat"], "action": "SCMP_ACT_ERRNO" }
  ]
}
```

| 동작 | 효과 |
|---|---|
| `SCMP_ACT_ALLOW` | 호출 허용 |
| `SCMP_ACT_ERRNO` | 오류를 돌려주며 실패 |
| `SCMP_ACT_LOG` | 허용하고 기록 |
| `SCMP_ACT_KILL` | 스레드 종료 |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: seccomp-demo
spec:
  securityContext:
    seccompProfile:
      type: Localhost
      localhostProfile: profiles/deny-mkdir.json
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
```

노드 전체의 기본값을 `RuntimeDefault`로 하려면 kubelet 설정에 `seccompDefault: true`를 넣고 kubelet을 재시작한다.

```demo
seccomp-action-cks
```

## 4. 장애 점검 순서

1. `kubectl describe pod NAME`의 Events를 읽는다.
2. 어느 노드에 스케줄됐는가. 그 노드에 프로파일이 있는가.
3. AppArmor: `sudo aa-status | grep NAME`.
4. seccomp: `sudo ls /var/lib/kubelet/seccomp/profiles/`.
5. 표기: AppArmor는 프로파일 이름, seccomp는 상대 경로.

> ⚠️ **함정**: privileged 컨테이너는 seccomp로 제한되지 않는다. `privileged: true`부터 제거한다.

```check
q: privileged 컨테이너의 seccomp 제한은?
+ 적용되지 않는다
- -두 배로 적용된다
- -RuntimeDefault로 고정
why: privileged: true부터 제거합니다.
```

## 5. 프로파일을 단계적으로 만들기

프로그램에 필요한 호출이나 파일을 미리 다 알기는 어려우므로 막기 전에 관찰한다.

- **seccomp**: `defaultAction`이 `SCMP_ACT_LOG`인 프로파일로 시작해 애플리케이션을 동작시킨 뒤, 노드의 커널 로그나 audit 로그에서 시스템 콜 번호를 읽는다.
- 목록이 완성된 뒤에 허용 목록 방식으로 바꾼다. 빠진 호출은 흔히 `Operation not permitted`로 나타난다.
- **AppArmor**: complain 모드로 로드해 막지 않고 위반을 기록한 다음 enforce로 바꾼다.

```bash
sudo aa-complain /etc/apparmor.d/k8s-deny-write
sudo aa-enforce /etc/apparmor.d/k8s-deny-write
sudo journalctl -k | grep -iE 'apparmor|seccomp|type=1326'
```

`aa-complain`, `aa-enforce`는 `apparmor-utils` 패키지의 도구이며 설치돼 있지 않을 수 있다.

| 증상 | 확인할 곳 |
|---|---|
| `CreateContainerError` | 없는 프로파일 파일이나 이름 |
| 명령이 `Permission denied`로 실패 | AppArmor 규칙이나 파일 권한 |
| 명령이 `Operation not permitted`로 실패 | seccomp나 제거한 capability |

## 정리와 직접 해보기

- AppArmor는 프로그램이 접근할 수 있는 대상(파일, capability, 네트워크)을, seccomp는 호출할 수 있는 시스템 콜을 제한한다.
- `securityContext.appArmorProfile`과 `securityContext.seccompProfile`로 설정하며 유형은 `RuntimeDefault`, `Localhost`, `Unconfined`다.
- `Localhost` 프로파일은 노드에 미리 있어야 한다. AppArmor는 커널에 로드돼 있어야 하고, seccomp는 `/var/lib/kubelet/seccomp` 아래 파일이어야 한다.
- 프로파일이 없으면 컨테이너가 시작하지 못하므로 `kubectl describe pod`부터 확인한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 튜토리얼 "Restrict a Container's Access to Resources with AppArmor", "Restrict a Container's Syscalls with seccomp".

### 과제 1. AppArmor 프로파일 적용

`node01`에 `/etc/apparmor.d/k8s-deny-write` 파일이 있다. 로드한 뒤 그 노드에서 프로파일을 쓰는 Pod를 실행한다.

**풀이**

```bash
ssh node01 'sudo apparmor_parser -q /etc/apparmor.d/k8s-deny-write'
kubectl run aa --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > aa.yaml
# nodeName: node01 과 securityContext.appArmorProfile 추가 후:
kubectl apply -f aa.yaml
```

**검증**

```bash
kubectl exec aa -- cat /proc/1/attr/current     # k8s-deny-write (enforce)
kubectl exec aa -- touch /tmp/x                 # Permission denied
```

### 과제 2. 런타임 기본 seccomp 프로파일 사용

Deployment `api`의 모든 컨테이너가 `RuntimeDefault`를 쓰게 한다.

**풀이**

```bash
kubectl patch deployment api -p '{"spec":{"template":{"spec":{"securityContext":{"seccompProfile":{"type":"RuntimeDefault"}}}}}}'
```

**검증**

```bash
kubectl rollout status deployment api
kubectl exec deploy/api -- grep Seccomp /proc/1/status    # Seccomp: 2
```

컨테이너 수준 설정이 덮어쓰고 있지 않은지 확인한다.

### 과제 3. 사용자 정의 seccomp 프로파일 설치

**풀이**: 노드의 `/var/lib/kubelet/seccomp/profiles/deny-mkdir.json`에 위 두 번째 JSON을 만든 뒤 `nodeName`을 지정해 `seccomp-demo`를 적용한다.

**검증**

```bash
kubectl exec seccomp-demo -- mkdir /tmp/d     # Operation not permitted
```

### 과제 4. 시작하지 못하는 Pod 고치기

seccomp 프로파일을 추가한 뒤 Pod `audit-app`이 `CreateContainerError` 상태다.

**풀이**

```bash
kubectl describe pod audit-app | tail -n 5       # 어떤 파일이 없는지
kubectl get pod audit-app -o wide                # 어느 노드인지
kubectl get pod audit-app -o yaml > a.yaml       # localhostProfile 확인
ssh NODE 'sudo ls /var/lib/kubelet/seccomp/profiles'
```

파일을 기대 경로에 복사하거나 상대 경로를 바로잡은 뒤 `kubectl replace --force -f a.yaml`.

**검증**: Pod가 `Running`이고 `grep Seccomp /proc/1/status`가 `2`를 보인다.

내일은 Pod Security Standards와 securityContext를 다룬다.

### 📖 용어

- **AppArmor** : 프로파일로 프로그램을 가두는 Linux 보안 모듈.
- **seccomp** : 시스템 콜을 걸러내는 커널 기능.
- **시스템 콜** : 프로그램이 커널에 보내는 요청.
- **RuntimeDefault** : 컨테이너 런타임이 제공하는 프로파일.
- **Localhost 프로파일** : 노드에 미리 둔 사용자 정의 프로파일.
- **Unconfined** : 해당 제한 없이 실행하는 상태.
- **apparmor_parser** : 프로파일을 커널에 로드하는 도구.
- **seccompDefault** : 프로파일 없는 Pod에 `RuntimeDefault`를 적용하는 kubelet 설정.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `/var/lib/kubelet/seccomp/profiles/a.json`에 있는 seccomp 프로파일의 `localhostProfile` 값은?

A) `profiles/a.json`  
B) `/var/lib/kubelet/seccomp/profiles/a.json`  
C) `localhost/a`  
D) `a`  

**정답: A**  
해설: 경로는 kubelet의 seccomp 루트 디렉터리 기준 상대 경로다.

---

**문제 2.** AppArmor `Localhost` 프로파일을 쓰는 Pod가 한 노드에서는 뜨고 다른 노드에서는 시작하지 못한다. 가능성 높은 원인은?

A) Pod의 ServiceAccount에 AppArmor 사용 권한이 없다  
B) API 서버가 두 번째 노드의 프로파일을 거부한다  
C) 프로파일을 넣어 이미지를 다시 빌드해야 한다  
D) 실패한 노드에 프로파일이 로드돼 있지 않다  

**정답: D**  
해설: 프로파일은 노드별이므로 Pod가 스케줄될 수 있는 모든 곳에 로드해야 한다. RBAC이나 이미지와는 관계없다.

---

**문제 3.** 두 기능을 올바르게 구분한 설명은?

A) AppArmor는 시스템 콜을 거르고 seccomp는 파일 경로를 통제한다  
B) 둘 다 Pod가 아니라 kubelet 플래그로만 설정한다  
C) seccomp는 시스템 콜을 거르고 AppArmor는 리소스 접근을 통제한다  
D) AppArmor는 노드용이고 seccomp는 컨트롤 플레인 전용이다  

**정답: C**  
해설: seccomp는 시스템 콜 수준, AppArmor는 리소스 수준에서 동작한다. 둘 다 Pod의 securityContext에서 설정할 수 있다.

---

**문제 4.** 프로파일을 명시하지 않은 컨테이너가 노드에서 `RuntimeDefault`를 쓰게 하려면?

A) 모든 ServiceAccount에 seccomp를 요구하는 ClusterRole을 추가한다  
B) kubelet 설정에 `seccompDefault: true`를 지정한다  
C) 스케줄러에 `--seccomp-profile=RuntimeDefault`를 설정한다  
D) 노드에 `seccomp=default` 레이블을 붙인다  

**정답: B**  
해설: kubelet 옵션이며 kubelet을 재시작하면 적용된다.

---

**문제 5.** 컨테이너 주 프로세스에 적용된 AppArmor 프로파일을 확인하는 명령은?

A) `kubectl get pod NAME -o jsonpath='{.status.phase}'`  
B) `kubectl logs NAME --previous`  
C) `kubectl auth can-i use apparmor`  
D) `kubectl exec NAME -- cat /proc/1/attr/current`  

**정답: D**  
해설: 속성 파일에 프로파일 이름과 enforce 같은 모드가 나온다. 상태 단계나 로그에는 제한 정보가 없다.
