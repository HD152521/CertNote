<!-- layout: steps -->
# Day 5 - 최종 점검

마지막 날이다. 시험 형식과 환경을 확인하고, 시간을 아끼는 도구와 점검표를 정리한다.

## 1. 시험 정보

| 항목 | 값 |
|---|---|
| 형식 | 실제 클러스터에서 푸는 실습 과제(Kubernetes v1.37) |
| 시간 | 2시간 |
| 과제 수 | 15-20 |
| 합격 점수 | 66% |
| 응시료 | US$445, 재응시 1회 포함 |
| 유효 기간 | 2년 |
| 언어 | 영어, 일본어, 중국어 간체 |

## 2. 도메인

| 도메인 | 비중 |
|---|---|
| Application Environment, Configuration and Security | 25% |
| Application Design and Build | 20% |
| Application Deployment | 20% |
| Services and Networking | 20% |
| Application Observability and Maintenance | 15% |

```demo
domain-weight-ckad
```

## 3. 시험 환경

- 과제마다 지정 호스트에 `ssh`하라는 안내로 시작한다. 과제를 마치면 `exit`한다. 중첩 SSH는 지원되지 않는다.
- 그 호스트에는 `k` 별칭과 Bash 자동완성이 설정된 `kubectl`, 그리고 `yq`, `curl`, `wget`, `man`이 설치되어 있다.
- 리눅스 터미널의 복사·붙여넣기는 Ctrl+Shift+C, Ctrl+Shift+V다.
- 세부 사항은 바뀔 수 있으므로 시험 직전에 Linux Foundation 안내를 다시 확인한다.

## 4. 속도 도구

```bash
export do="--dry-run=client -o yaml"
export now="--force --grace-period=0"
```

```vim
set expandtab tabstop=2 shiftwidth=2
```

| 필요 | 명령 |
|---|---|
| 필드 이름 | `kubectl explain pod.spec.containers --recursive` |
| Pod | `k run p --image=nginx $do` |
| Deployment | `k create deploy d --image=nginx --replicas=3 $do` |
| Job / CronJob | `k create job` / `k create cronjob --schedule=` |
| Service | `k expose deploy d --port=80` |
| Ingress | `k create ingress i --rule="h/*=s:80"` |
| 설정 | `k create cm`, `k create secret generic` |
| 접근 | `k create sa`, `role`, `rolebinding`, `k auth can-i` |
| 변경 | `k set image`, `set env`, `set resources`, `rollout undo` |

NetworkPolicy, LimitRange, PersistentVolumeClaim은 생성기가 없다. 문서에서 예제 위치를 알아 둔다.

```check
q: 생성기가 없어 문서 예제를 써야 하는 것은?
+ NetworkPolicy
- -Deployment
- -ConfigMap
why: LimitRange, PVC도 마찬가지입니다.
```

## 5. 시간 계획

1. 1차: 아는 과제를 풀고 어려운 과제를 표시해 둔다.
2. 2차: 긴 과제를 비중이 큰 것부터 푼다.
3. 마지막: 네임스페이스, 이름, 실행 상태를 확인한다.

- 과제당 평균 6-7분이다. 10분을 넘기면 일단 넘어간다.
- 부분 점수가 있을 수 있으므로 맞게 만든 부분은 남긴다.

```demo
time-plan-ckad
```

```check
q: 한 과제에 10분을 넘기면?
+ 일단 넘어간다
- -끝까지 붙든다
- -시험을 다시 시작한다
why: 평균 6~7분입니다.
```

## 6. 과제를 마치기 전 확인

- 호스트와 네임스페이스가 맞는가
- 이름, 레이블, 포트, 이미지 태그가 지문과 정확히 같은가
- Pod가 생성만 된 것이 아니라 `Running`이고 ready인가
- 요청한 파일을 지정 경로에 썼는가
- 지문이 요구한 곳에 매니페스트를 저장했는가

## 7. 흔한 함정

| 함정 | 요점 |
|---|---|
| `command`와 `args` | `run`의 `-- cmd`는 args가 된다. command는 `--command`를 추가 |
| Pod 수정 | 대부분의 필드는 불변, `k replace --force -f`로 재생성 |
| `port`와 `targetPort` | Service 포트와 컨테이너 포트 |
| NetworkPolicy 목록 | 별도 항목은 OR, 한 항목은 AND |
| ConfigMap 환경 변수 | 변경 후 새 Pod 필요 |
| 옛 API 버전 | `kubectl api-resources`와 `explain`으로 확인 |

## 8. 도메인별 자가 점검

명령이나 YAML 필드를 기억으로 말해 본다. 막히면 해당 날짜로 돌아간다.

| 도메인 | 노트 없이 할 수 있는가 |
|---|---|
| 설계와 빌드 | 이미지 빌드와 태그, Deployment·DaemonSet·Job·CronJob 선택, init·사이드카 컨테이너 추가, PVC나 `emptyDir` 마운트 |
| 배포 | 롤링 업데이트 전략 설정, 롤아웃 되돌리기, 레플리카 수로 canary 분배, `helm install`·`upgrade`·`rollback`, `kubectl apply -k`로 overlay 적용 |
| 환경과 보안 | ConfigMap·Secret 주입, request·limit·쿼터 설정, ServiceAccount 바인딩, capability 제거 |
| 서비스와 네트워킹 | 워크로드 노출, 빈 엔드포인트 고치기, Ingress 작성, default-deny와 허용 정책 작성 |
| 관측성과 유지보수 | 세 종류의 probe 추가, `-c`와 `--previous`로 로그 읽기, `kubectl top` 사용, deprecated `apiVersion` 교체 |

## 9. 시험 전날

- 시험에 쓸 컴퓨터에서 시험 제공사의 시스템 점검을 실행한다.
- 최신 응시자 안내에 따라 유효한 신분증과 정돈된 책상을 준비한다.
- 새 내용을 익히기보다 짧은 시간제한 세트를 하나 푼다.

## 정리와 직접 해보기

- CKAD는 2시간 동안 15-20개 과제를 수행하는 실기 시험이며 합격선은 66%다.
- 응시료는 재응시 1회를 포함해 US$445이고 자격 유효 기간은 2년이다.
- 시험 과제 언어는 영어, 일본어, 중국어 간체다. 한국어는 제공되지 않는다.
- 열 수 있는 문서: kubernetes.io/docs, kubernetes.io/blog, helm.sh/docs.
- 속도는 생성기, `-n`, 과제마다 한 번의 검증에서 나온다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs, kubernetes.io/blog, helm.sh/docs

### 과제 1 — 속도 훈련

5분 안에 레플리카 2개의 Deployment, 그 Service, 환경 변수로 주입한 ConfigMap을 만든다.

풀이:

```bash
k create ns drill
k -n drill create deploy d --image=nginx:1.27 --replicas=2
k -n drill expose deploy d --port=80
k -n drill create cm c --from-literal=A=1
k -n drill set env deploy/d --from=cm/c
```

확인:

```bash
k -n drill get deploy,svc,endpointslices
k -n drill exec deploy/d -- printenv A
```

### 과제 2 — 불변 필드 교체

실행 중인 Pod `p`의 command를 바꾼다.

풀이:

```bash
k get pod p -o yaml > p.yaml
# p.yaml의 command를 수정한다
k replace --force -f p.yaml
```

확인:

```bash
k get pod p -o jsonpath='{.spec.containers[0].command}'
```

### 📖 용어

- **실기 시험** : 객관식이 아니라 클러스터에 남긴 상태로 채점하는 방식.
- **재응시** : 시험 구매에 포함된 두 번째 기회.
- **생성기** : 매니페스트를 대신 작성해 주는 명령.
- **컨텍스트** : 클러스터, 사용자, 네임스페이스를 고르는 kubeconfig 항목.
- **불변 필드** : 생성 후 바꿀 수 없는 필드.
- **부분 점수** : 과제에서 맞게 수행한 부분에 주는 점수.
<!-- /more -->

## 📝 연습 문제

**문제 1.** CKAD의 합격 점수는?

A) 60%  
B) 75%  
C) 66%  
D) 80%  

**정답: C**  
해설: CKAD는 66%가 필요하다. 다른 수치는 CKAD의 합격선이 아니다.

---

**문제 2.** kubernetes.io/docs와 /blog 외에 CKAD에서 열 수 있는 문서는?

A) helm.sh/docs  
B) falco.org/docs  
C) istio.io/latest/docs  
D) docs.docker.com  

**정답: A**  
해설: CKAD는 Helm 문서를 허용한다. Falco와 Istio 문서는 CKS 목록이고, Docker 사이트는 허용되지 않는다.

---

**문제 3.** `kubectl run p --image=busybox -- sleep 3600`이 만드는 필드는?

A) `command: ["sleep", "3600"]`  
B) `args: ["sleep", "3600"]`  
C) `entrypoint: ["sleep", "3600"]`  
D) `env: ["sleep", "3600"]`  

**정답: B**  
해설: `--command`가 없으면 `--` 뒤의 단어는 `args`가 되고, 있으면 `command`가 된다. 나머지 필드는 이런 형태를 받지 않는다.

---

**문제 4.** 실행 중인 Pod에서 수정할 수 없는 필드를 바꿔야 한다. 어떻게 하는가?

A) 받아들여질 때까지 `kubectl edit`를 반복한다  
B) Pod가 올라간 노드 객체를 패치한다  
C) 새 값을 Pod의 annotation으로 추가한다  
D) 매니페스트를 내보내 수정하고 Pod를 다시 만든다  

**정답: D**  
해설: 불변 필드는 `kubectl replace --force -f` 등으로 새 Pod를 만들어야 한다. 반복 편집은 거부되고, 노드나 annotation은 spec을 바꾸지 않는다.

---

**문제 5.** 명령형 `kubectl create` 생성기가 없는 객체는?

A) ResourceQuota  
B) NetworkPolicy  
C) RoleBinding  
D) Ingress  

**정답: B**  
해설: NetworkPolicy는 YAML로 작성해야 한다. 나머지 셋은 `create` 하위 명령이 있다.

---

**문제 6.** 한 과제에 12분을 썼는데 여전히 실패한다. 가장 좋은 선택은?

A) 끝내는 것이 나머지보다 가치 있으므로 계속 푼다  
B) 잘못된 객체가 채점되지 않도록 만든 것을 모두 지운다  
C) 표시해 두고 동작하는 부분은 남긴 채 다른 과제로 넘어간다  
D) 시험 세션 전체를 처음부터 다시 시작한다  

**정답: C**  
해설: 다른 과제에서 더 빨리 점수를 얻을 수 있다. 맞은 부분은 점수가 될 수 있어 지울 이유가 없고, 세션은 임의로 다시 시작할 수 없다.

---

**문제 7.** 터미널을 벗어나지 않고 Deployment의 strategy 하위 필드를 확인하는 명령은?

A) `kubectl describe strategy deployment`  
B) `kubectl get strategy -o yaml`  
C) `kubectl api-versions deployment.spec`  
D) `kubectl explain deployment.spec.strategy`  

**정답: D**  
해설: `explain`은 해당 경로의 스키마 설명을 출력한다. strategy라는 리소스는 없고 `api-versions`는 그룹 버전 목록이다.

---

**문제 8.** 현재 시험 환경에서 과제를 시작하는 방법은?

A) 과제에 적힌 호스트로 `ssh`한다  
B) 모든 과제를 기본 시스템에서 실행한다  
C) 먼저 kubeadm으로 새 클러스터를 만든다  
D) 기본 노드에서 `su`로 root 셸로 전환한다  

**정답: A**  
해설: 과제마다 접속할 호스트가 안내된다. 기본 시스템에는 도구가 없고 클러스터는 이미 준비되어 있다.

---

**문제 9.** Pod가 생성됐지만 `0/1` ready에 머문다. 과제를 끝낸 것인가?

A) 그렇다, 객체를 만든 것만 채점한다  
B) 아니다, ready가 아닌 원인을 찾아 고친다  
C) 그렇다, readiness는 시험 종료 후 채워진다  
D) 아니다, 원인은 이미지 태그뿐이다  

**정답: B**  
해설: 채점은 결과 상태를 보므로 `describe`와 `logs`로 확인한다. 원인은 태그만이 아니라 probe, 설정 누락, 자원일 수 있다.

---

**문제 10.** vim에서 YAML을 편집할 때 가장 도움이 되는 설정은?

A) `set wrap linebreak textwidth=80`  
B) `set number relativenumber cursorline`  
C) `set expandtab tabstop=2 shiftwidth=2`  
D) `set ignorecase smartcase incsearch`  

**정답: C**  
해설: YAML은 탭 들여쓰기를 허용하지 않으므로 탭을 공백 2칸으로 바꾸면 오류를 피한다. 나머지는 표시나 검색에만 영향을 준다.
