<!-- layout: steps -->
# Day 4 - 정적 분석과 스캔 (KubeSec, KubeLinter, Trivy)

오늘은 배포 전에 매니페스트와 이미지를 도구로 검사하고, 지적 사항을 고치는 법을 본다.

## 1. 작업별 도구

| 목표 | 도구와 명령 |
|---|---|
| 매니페스트 하나의 위험 점수 | `kubesec scan pod.yaml` |
| 디렉터리나 차트 린트 | `kube-linter lint ./manifests` |
| 이미지의 CVE 찾기 | `trivy image IMAGE` |
| 파일의 잘못된 설정 찾기 | `trivy config DIR` |
| SBOM 점검 | `trivy sbom FILE` |

```demo
scan-tool-cks
```

## 2. KubeSec

```bash
kubesec scan pod.yaml
cat pod.yaml | kubesec scan -
docker run -i kubesec/kubesec:v2 scan /dev/stdin < pod.yaml
```

기본 출력은 JSON이며 다음 필드를 읽는다.

- `score`: 높을수록 좋다. 음수면 심각한 문제가 있다.
- `scoring.critical`: 특권 컨테이너처럼 점수를 깎는 설정.
- `scoring.advise`: 점수를 올릴 강화 설정. 각 항목에 `selector`와 `reason`이 있다.

```check
q: KubeSec score가 음수라면?
+ 심각한 문제가 있다
- -완벽하다
- -검사 실패
why: 점수는 높을수록 좋습니다.
```

## 3. KubeLinter

```bash
kube-linter lint deployment.yaml
kube-linter lint ./chart-or-directory
kube-linter checks list
```

`.kube-linter.yaml`(또는 `--config`)로 검사를 추가·제거한다.

```yaml
checks:
  addAllBuiltIn: true
  exclude:
    - "unset-cpu-requirements"
```

객체에 `ignore-check.kube-linter.io/CHECK-NAME` 애너테이션을 달고 값에 이유를 적으면 해당 검사만 제외한다. 시험에서는 과제가 따로 말하지 않는 한 검사를 끄지 말고 매니페스트를 고친다.

## 4. Trivy

```bash
# 심각도 필터 이미지 스캔
trivy image --severity HIGH,CRITICAL nginx:1.29
# 수정 버전이 있는 취약점만
trivy image --ignore-unfixed --severity CRITICAL nginx:1.29
# 파이프라인 실패 처리
trivy image --exit-code 1 --severity CRITICAL nginx:1.29
# 취약점만 검사(시크릿 검사 생략)
trivy image --scanners vuln nginx:1.29
# 저장한 tar 아카이브
trivy image --input app.tar
# 매니페스트와 Dockerfile
trivy config --severity HIGH,CRITICAL ./deploy
```

- 이미지 스캔의 기본 스캐너는 `vuln`과 `secret`이다.
- 네임스페이스의 모든 이미지를 검사하려면 목록을 먼저 뽑고 반복한다.

```bash
for i in $(kubectl -n team-a get pods -o jsonpath='{.items[*].spec.containers[*].image}' | tr ' ' '\n' | sort -u); do
  echo "== $i"
  trivy image --severity CRITICAL --scanners vuln -q "$i" | grep -E 'Total|CVE-' | head
done
```

Pod에 `initContainers`가 있으면 함께 확인한다.

## 5. 눈으로 매니페스트 읽기

도구가 도와주지만 지적 사항 대부분은 몇 개 필드로 모인다.

| 위험 | 강화 |
|---|---|
| `privileged: true` | 제거하거나 `false` |
| UID 0으로 실행 | `runAsNonRoot: true`, `runAsUser: 10001` |
| 권한 상승 허용 | `allowPrivilegeEscalation: false` |
| 기본 capability 전부 | `capabilities.drop: ["ALL"]` |
| 쓰기 가능한 루트 파일 시스템 | `readOnlyRootFilesystem: true` |
| seccomp 프로필 없음 | `seccompProfile.type: RuntimeDefault` |
| `hostNetwork`, `hostPID`, `hostPath` | 제거 |
| 안 쓰는 토큰 마운트 | `automountServiceAccountToken: false` |
| 제한 없음 | `resources.requests`, `limits` 설정 |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: hardened
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: registry.example.com/app:1.4.2
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      resources:
        requests: {cpu: 50m, memory: 64Mi}
        limits: {cpu: 200m, memory: 128Mi}
```

```demo
harden-fields-cks
```

## 6. Dockerfile 정적 검토

| 지적 사항 | 수정 |
|---|---|
| `FROM image:latest` 또는 태그 없음 | 버전이나 다이제스트로 고정 |
| `USER`가 없거나 마지막이 `USER root` | 마지막 사용자를 비루트 숫자 `USER`로 지정 |
| `ENV`나 `ARG`의 비밀번호·토큰 | 제거하고 실행 시 Secret에서 주입 |
| `RUN apt-get install`로 `ssh`, `curl`, `netcat` 설치 | 앱에 필요 없는 도구 제거 |
| 원격 URL을 쓰는 `ADD` | 빌드 스테이지에서 받아 검증한 뒤 `COPY` |

과제가 요구한 것만 바꾼다. "보안 문제 두 가지를 고쳐라"는 과제는 그 줄들만 고치기를 기대하며 파일 전체를 다시 쓰라는 뜻이 아니다.

매니페스트도 같다. `runAsUser: 0`과 `privileged: true` 두 필드를 고치라는 과제라면 그 둘만 편집하고 워크로드의 나머지는 그대로 둔다.

```check
q: "문제 두 가지를 고쳐라"라는 과제에서는?
- -파일 전체를 다시 쓴다
+ 지적된 줄만 고친다
- -검사를 끈다
why: 요구한 것만 바꿉니다.
```

## 정리와 직접 해보기

- **정적 분석**은 매니페스트와 Dockerfile을 실행하지 않고 읽는다. **취약점 스캔**은 설치된 패키지를 CVE 데이터와 비교한다.
- **KubeSec**은 매니페스트에 점수를 매기고 심각 항목과 권고를 보여준다. **KubeLinter**는 이름 있는 검사로 매니페스트와 차트를 점검한다.
- **Trivy**는 이미지, 파일 시스템, SBOM, 설정 파일을 스캔한다.
- 도구는 보고만 한다. 시험 과제는 보통 **지적 사항을 고치고** 다시 실행하는 것이다.

<!-- more -->
### 실습 과제

KubeSec, KubeLinter, Trivy 문서는 CKS 허용 목록에 없으므로 `--help`를 연습한다: `kubesec scan --help`, `kube-linter lint --help`, `trivy image --help`. 필드는 kubernetes.io/docs(Configure a Security Context)를 본다.

**과제 1.** 네임스페이스 `team-a`에서 `CRITICAL` 취약점이 있는 이미지를 쓰는 Pod를 모두 삭제하라.

**풀이**

```bash
kubectl -n team-a get pods -o custom-columns=NAME:.metadata.name,IMAGE:.spec.containers[*].image
trivy image --severity CRITICAL --scanners vuln IMAGE
kubectl -n team-a delete pod NAME
```

서로 다른 이미지를 각각 스캔한다. 컨트롤러가 소유한 Pod는 지워도 다시 생긴다. 과제가 허용하면 `kubectl -n team-a scale deploy NAME --replicas=0`으로 줄인다.

**확인**

```bash
kubectl -n team-a get pods
```

**과제 2.** `/opt/course/4/pod.yaml`의 KubeSec 점수가 음수다. 양수가 되도록 고쳐라.

**풀이**

```bash
kubesec scan /opt/course/4/pod.yaml
vi /opt/course/4/pod.yaml     # critical 항목 제거, advise 필드 추가
```

**확인**

```bash
kubesec scan /opt/course/4/pod.yaml | jq '.[0].score'
kubectl apply -f /opt/course/4/pod.yaml --dry-run=server
```

**과제 3.** `/opt/course/4/manifests`를 린트해 결과를 `/opt/course/4/lint.txt`에 쓰고, 옆의 Dockerfile에서 `latest` 태그와 root 사용자를 없애라.

**풀이**

```bash
kube-linter lint /opt/course/4/manifests > /opt/course/4/lint.txt 2>&1
vi /opt/course/4/Dockerfile     # 고정 태그의 FROM, 비루트 USER 추가
```

**확인**

```bash
cat /opt/course/4/lint.txt
trivy config /opt/course/4/Dockerfile
grep -E '^(FROM|USER)' /opt/course/4/Dockerfile
```

내일은 3주차 전체를 복습한다.

### 📖 용어

- **정적 분석** : 아무것도 실행하지 않고 파일에서 문제를 찾는 검사.
- **CVE** : 알려진 취약점에 붙는 공개 식별자.
- **심각도** : 지적 사항의 우선순위를 정하는 등급(LOW에서 CRITICAL).
- **린터** : 정해진 규칙이나 모범 사례를 어긴 구성을 알려주는 도구.
- **잘못된 설정** : 문법상 유효하지만 안전하지 않은 설정. 특권 컨테이너가 대표적이다.
- **capability** : 리눅스 root 권한을 쪼갠 조각. 하나씩 주거나 뺄 수 있다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 이미지의 HIGH, CRITICAL 취약점만 보고하는 명령은?

A) `trivy image --severity HIGH,CRITICAL nginx:1.29`  
B) `trivy image --level HIGH+ nginx:1.29`  
C) `trivy scan --min HIGH nginx:1.29`  
D) `trivy config --severity HIGH nginx:1.29`  

**정답: A**  
해설: `--severity`는 쉼표로 나열하므로 두 등급을 모두 적어야 한다. `trivy config`는 이미지 패키지가 아니라 설정 파일을 검사하며, 나머지 플래그는 이런 형태로 존재하지 않는다.

---

**문제 2.** Pod 매니페스트 하나의 위험 점수와, 점수를 깎는 설정 목록이 필요하다. 알맞은 명령은?

A) `kube-linter checks list pod.yaml`  
B) `trivy sbom pod.yaml`  
C) `kubesec scan pod.yaml`  
D) `kubectl auth can-i --list -f pod.yaml`  

**정답: C**  
해설: KubeSec은 점수와 `critical`, `advise` 항목을 돌려준다. `checks list`는 사용 가능한 검사 목록일 뿐이고 `trivy sbom`은 SBOM을 받으며, `auth can-i`는 RBAC용이다.

---

**문제 3.** 스캔 결과 CRITICAL CVE가 있는데 수정 버전이 아직 없다. `--ignore-unfixed`에 대한 설명으로 옳은 것은?

A) 이미지의 해당 패키지를 최신 버전으로 올린다  
B) 그 항목을 숨길 뿐이며 이미지가 안전해지지는 않는다  
C) 레지스트리에서 취약한 패키지를 삭제한다  
D) Kubernetes가 그 이미지를 스케줄하지 못하게 한다  

**정답: B**  
해설: 이 플래그는 수정 버전이 있는 취약점만 남기도록 보고를 거를 뿐이다. 취약점은 그대로 있으므로 다른 베이스 이미지 사용이나 패키지 제거 같은 방법으로 처리해야 한다.

---

**문제 4.** 취약한 이미지라서 Pod를 삭제했는데 곧바로 다시 생긴다. 이유는?

A) kubelet이 이미지 캐시에서 삭제된 Pod를 복원한다  
B) Trivy가 스캔을 마친 뒤 Pod를 다시 만든다  
C) API 서버가 스캔된 이미지를 쓰는 Pod의 삭제 요청을 조용히 무시한다  
D) ReplicaSet 같은 컨트롤러가 복제본 수를 유지한다  

**정답: D**  
해설: 컨트롤러는 원하는 복제본 수를 다시 맞춘다. 개별 Pod를 지우지 말고 소유 객체를 바꿔야 한다. 예를 들어 Deployment의 이미지를 고치거나 0으로 줄인다.

---

**문제 5.** 호스트 전체 권한으로 실행되는 컨테이너 때문에 생긴 critical 항목을 가장 직접 없애는 변경은?

A) 컨테이너에 `imagePullPolicy: Always`를 추가한다  
B) 컨테이너에 CPU·메모리 요청과 제한을 모두 추가한다  
C) Pod에 `restartPolicy: Never`를 설정한다  
D) securityContext에서 `privileged: true`를 제거한다  

**정답: D**  
해설: 특권 컨테이너는 호스트 장치에 접근하고 대부분의 격리를 우회하므로 스캐너가 critical로 평가한다. 풀 정책, 자원 제한, 재시작 정책은 그 권한을 줄이지 않는다.
