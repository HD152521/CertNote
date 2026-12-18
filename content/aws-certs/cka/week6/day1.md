<!-- layout: steps -->
# Day 1 - 시간 관리와 kubectl 속도

오늘은 2시간을 나눠 쓰는 법과, kubectl을 빠르게 쓰는 습관을 익힌다.

## 1. 시험 환경

- 과제마다 정보 상자에 호스트가 적혀 있다. `ssh`로 접속하고 `exit`으로 돌아온다. 중첩 SSH는 지원되지 않는다.
- base 시스템에는 시험 도구가 없으므로 과제 호스트에서 작업한다.
- 호스트에는 `k` 별칭과 자동완성이 있는 `kubectl`, `yq`, `curl`, `wget`, man 페이지가 있다.
- root 셸은 `sudo -i`를 쓴다. base 노드는 재부팅하지 않는다.
- 리눅스 터미널의 복사·붙여넣기는 Ctrl+Shift+C, Ctrl+Shift+V다.
- 허용 문서는 `kubernetes.io/docs`와 `/blog`, `helm.sh/docs`, `gateway-api.sigs.k8s.io`를 포함한다.
- 합격선은 66%이고 시험 언어는 영어, 일본어, 중국어(간체)다. 한국어는 없다.

## 2. 시간 계획

| 단계 | 시간 | 목표 |
|---|---|---|
| 1차 | 약 80분 | 확실히 아는 것을 모두 끝낸다 |
| 2차 | 약 30분 | 건너뛴 과제로 돌아간다. 배점 큰 것부터 |
| 최종 점검 | 약 10분 | 이름, 네임스페이스, 파일을 다시 확인 |

- 타이핑 전에 과제를 끝까지 읽는다. 필요한 네임스페이스, 이름, 출력 파일이 마지막 줄에 있는 경우가 많다.
- 몇 분째 막히면 안전한 중간 상태로 두고 넘어간다.

```demo
time-plan-cka
```

```check
q: 몇 분째 막힌 과제는?
+ 안전한 상태로 두고 넘어간다
- 끝까지 붙잡는다
- 클러스터를 초기화한다
why: 점수는 끝낸 작업에서 나옵니다.
```

## 3. 첫 1분 셸 설정

```bash
export do="--dry-run=client -o yaml"
export now="--grace-period=0 --force"
```

작은 `~/.vimrc`가 YAML 편집을 안전하게 해 준다.

```
set tabstop=2
set shiftwidth=2
set expandtab
```

변수는 설정한 셸에만 있으므로 새 SSH 세션에는 없다. 플래그를 직접 치는 것이 그만큼 빠를 때도 많다.

## 4. 외워 둘 명령형 명령

```bash
k run web --image=nginx --labels=app=web --port=80 $do > pod.yaml
k create deploy web --image=nginx --replicas=3 $do > deploy.yaml
k expose deploy web --name=web-svc --port=80 --target-port=80 --type=NodePort
k create cm app-cfg --from-literal=MODE=prod
k create secret generic db --from-literal=password=REPLACE_ME
k create sa deployer -n ci
k create role pod-reader --verb=get,list,watch --resource=pods -n ci
k create rolebinding rb --role=pod-reader --serviceaccount=ci:deployer -n ci
k create job once --image=busybox:1.28 -- echo hi
k create cronjob tick --image=busybox:1.28 --schedule="*/5 * * * *" -- date
k create ingress web --class=example --rule="shop.example.com/*=web-svc:80"
k autoscale deploy web --min=2 --max=5 --cpu=70%
```

기본 객체를 만든 뒤 필드를 추가한다. `kubectl explain`은 브라우저 없이 구조를 보여준다.

```bash
k explain pod.spec.affinity.nodeAffinity
k explain deploy.spec.strategy --recursive
```

```check
q: 플래그가 없는 필드의 구조를 터미널에서 보려면?
+ kubectl explain
- kubectl top
- kubectl drain
why: 브라우저 없이 필드를 보여 줍니다.
```

## 5. 빠르게 편집하고 조회하기

```bash
k edit deploy web
k set image deploy/web nginx=nginx:1.27
k set resources deploy/web --requests=cpu=100m,memory=128Mi
k scale deploy web --replicas=4
k replace --force -f pod.yaml
k config set-context --current --namespace=shop
```

```bash
k get pods -A --sort-by=.metadata.creationTimestamp
k get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="InternalIP")].address}'
k get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
```

- `replace --force`는 지우고 다시 만든다. 바꿀 수 없는 Pod 필드에 필요하다.
- 기본 네임스페이스를 바꿨다면 되돌리거나 다음 과제에서 `-n`을 명시한다.

> ⚠️ **함정**: 올바른 YAML이라도 네임스페이스나 클러스터가 틀리면 0점이다. 컨텍스트부터 확인한다.

## 6. 문서 쓰기와 시간 낭비

| 필요한 것 | kubernetes.io에서 검색할 말 |
|---|---|
| NetworkPolicy 뼈대 | "network policies" |
| PV·PVC 예제 | "configure a pod to use a persistentvolume" |
| etcd 백업 | "operating etcd clusters" |
| 업그레이드 절차 | "upgrading kubeadm clusters" |
| 어피니티 문법 | "assigning pods to nodes" |

- 한 번 검색해 페이지를 열고, 브라우저 검색으로 예제를 찾는다.
- 예제 블록을 통째로 복사해 이름, 레이블, 포트만 고친다. 들여쓰기 오류는 다시 칠 때 생긴다.
- 과제가 막히지 않는 한 시험 중에 개념 설명은 읽지 않는다.

- `kubectl create`로 생성할 수 있는 YAML을 직접 쓰기.
- 답이 이미 보이는데 `--watch` 출력을 기다리기.
- 과제에 없는 두 번째 문제 고치기.
- 다음 과제를 읽기 전에 root 셸이나 SSH 세션에서 나오는 것을 잊기.

## 7. 과제 읽기와 확인

- 이름이 있는 명사를 모두 표시해 둔다. 네임스페이스, 객체, 레이블, 이미지, 파일이다.
- "없이", "만", "기존" 같은 말에 주의한다. 풀이가 달라진다.
- 객체를 유지하라고 하면 다시 만들지 말고 편집한다.

- `kubectl apply --dry-run=server -f file.yaml`은 저장하지 않고 API 검증과 어드미션을 거친다.
- `kubectl diff -f file.yaml`은 파일을 적용하면 무엇이 바뀌는지 보여준다.
- 둘 다 과제를 날리기 전에 잘못된 필드 이름을 잡는 값싼 방법이다.

```demo
verify-nochange-cka
```

<!-- more -->
아래 목록의 시간을 재고 5분 안에 끝날 때까지 반복한다.

1. 네임스페이스 `drill`을 만든다.
2. 레플리카 2의 Deployment를 만들고 노출한다.
3. 리터럴로 ConfigMap과 Secret을 만든다.
4. ServiceAccount, Role, RoleBinding을 만든다.
5. 5분마다 실행되는 CronJob을 만든다.
6. 네임스페이스를 삭제한다.

- 느린 단계가 다음에 연습할 명령 문법을 알려 준다.
- 플래그는 `kubectl create TYPE --help`로 떠올리고, 위쪽 예제를 복사해 쓴다.
<!-- /more -->

## 정리와 직접 해보기

- 시험은 2시간에 실기 과제 15~20개이므로 과제당 약 6~8분으로 잡는다.
- 막히는 과제는 번호를 적고 넘어갔다가 돌아온다. 점수는 노력이 아니라 끝낸 작업에서 나온다.
- YAML은 직접 치지 말고 `--dry-run=client -o yaml`로 생성한다.
- 시험 호스트에는 `k` 별칭과 bash 자동완성이 이미 설정돼 있다.
- 항상 과제에 적힌 호스트로 이동하고, 넘어가기 전에 결과를 검증한다.

<!-- more -->
허용 문서: `kubernetes.io/docs/reference/kubectl/quick-reference/`.

### 과제 1. 3분 안에 Deployment와 Service

`speed` 네임스페이스에 `nginx` 레플리카 3개를 `front`로 띄우고 80 포트의 `front-svc`로 노출하라.

풀이:

```bash
k create ns speed
k create deploy front --image=nginx --replicas=3 -n speed
k expose deploy front --name=front-svc --port=80 -n speed
```

확인:

```bash
k get deploy,svc,endpointslices -n speed
```

### 과제 2. 리소스와 환경 변수를 가진 Pod

`busybox:1.28`, 환경 변수 `MODE=fast`, CPU 100m·메모리 64Mi requests로 `sleep 3600`을 실행하는 Pod `calc`를 만들어라.

풀이:

```bash
k run calc --image=busybox:1.28 --env=MODE=fast $do --command -- sleep 3600 > calc.yaml
```

컨테이너 아래에 추가한다.

```yaml
    resources:
      requests:
        cpu: 100m
        memory: 64Mi
```

```bash
k apply -f calc.yaml
```

확인:

```bash
k get pod calc -o jsonpath='{.spec.containers[0].resources.requests}'
```

### 과제 3. 노드 이름을 파일에 쓰기

모든 노드 이름을 한 줄에 하나씩 `/tmp/nodes.txt`에 저장하라.

풀이:

```bash
k get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"\n"}{end}' > /tmp/nodes.txt
```

확인:

```bash
cat /tmp/nodes.txt
```

- **명령형 명령** : 객체를 바로 만들거나 바꾸는 명령.
- **드라이 런** : 아무것도 저장하지 않고 처리만 해 보는 요청.
- **별칭(alias)** : 긴 명령을 줄여 부르는 이름.
- **jsonpath** : JSON 출력에서 필드를 뽑는 질의 문법.
- **컨텍스트** : `kubectl`이 지금 쓰는 클러스터, 사용자, 네임스페이스.
- **kubectl explain** : 리소스 필드를 터미널에서 설명해 주는 명령.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 아무것도 만들지 않고 Deployment 매니페스트만 뽑는 명령은?

A) `kubectl create deploy web --image=nginx --save-config=true -o yaml`  
B) `kubectl get deploy web -o yaml --watch=false`  
C) `kubectl create deploy web --image=nginx --dry-run=client -o yaml`  
D) `kubectl apply deploy web --image=nginx --preview`  

**정답: C**  
해설: `--dry-run=client`가 객체를 로컬에서 만들고 `-o yaml`이 출력한다. 드라이 런이 없으면 객체가 생성되고, `get`은 기존 객체가 필요하며, 마지막 명령은 유효하지 않다.

---

**문제 2.** 한 과제에 10분을 썼는데 아직 오류가 난다. 가장 좋은 전략은?

A) 부분 작업은 무조건 0점이므로 될 때까지 붙든다  
B) 번호를 적어 두고 넘어가 다른 과제를 끝낸 뒤 돌아온다  
C) 네임스페이스를 삭제하고 과제를 처음부터 다시 한다  
D) base 노드를 재부팅해 깨끗한 환경을 만든다  

**정답: B**  
해설: 시간은 제한적이고 다른 과제가 빠른 점수일 수 있다. 네임스페이스 삭제는 과제에 필요한 객체를 없앨 수 있고 base 노드 재부팅은 금지다.

---

**문제 3.** 서로 다른 과제에 적힌 호스트 사이를 이동하는 방법은?

A) 지금 작업 중인 과제 호스트에서 다음 과제의 호스트로 곧바로 `ssh`한다  
B) `kubectl cp`로 파일을 다음 호스트에 보낸다  
C) 과제마다 base 시스템의 kubeconfig를 바꾼다  
D) `exit`으로 base 시스템에 돌아온 뒤 다음 호스트에 `ssh`한다  

**정답: D**  
해설: 과제마다 호스트가 지정되며 중첩 SSH는 지원되지 않는다. base 시스템에는 시험 도구가 없다.

---

**문제 4.** 터미널을 벗어나지 않고 `nodeAffinity`가 받는 필드를 알고 싶다. 도움이 되는 명령은?

A) `kubectl explain pod.spec.affinity.nodeAffinity`  
B) `kubectl describe affinity node --all-namespaces --show-events=true`  
C) `kubectl get nodeaffinity -o yaml`  
D) `kubectl api-resources --field=nodeAffinity`  

**정답: A**  
해설: `kubectl explain`은 리소스 경로의 필드를 설명한다. 노드 어피니티는 리소스가 아니므로 다른 명령은 실패한다.

---

**문제 5.** 제자리에서 바꿀 수 없는 실행 중 Pod의 필드를 고쳐야 한다. 빠른 방법은?

A) 타임아웃 값을 늘려 `kubectl edit`을 다시 실행한다  
B) 매니페스트를 저장해 고친 뒤 `kubectl replace --force -f`를 쓴다  
C) kubelet을 재시작해 Pod가 명세를 다시 읽게 한다  
D) 노드를 cordon하고 Pod가 다시 스케줄되길 기다린다  

**정답: B**  
해설: `replace --force`는 객체를 지우고 새 명세로 다시 만든다. 불변 필드 편집은 거절되고, kubelet 재시작이나 cordon은 Pod 명세를 바꾸지 않는다.
