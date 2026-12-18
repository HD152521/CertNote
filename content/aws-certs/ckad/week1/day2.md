<!-- layout: steps -->
# Day 2 - 워크로드 리소스: Deployment, DaemonSet, Job, CronJob

오늘은 작업의 모양에 맞는 컨트롤러를 고르고, 명령으로 만들어 바꾸는 법을 본다.

## 1. 컨트롤러 고르기

| 리소스 | 용도 | Pod 수 |
|---|---|---|
| Deployment | 롤링 업데이트가 가능한 무상태 서비스 | `replicas` |
| StatefulSet | 고정된 이름과 복제본별 저장소 | `replicas`, 순서 있음 |
| DaemonSet | 로그 수집기 같은 노드 에이전트 | 대상 노드마다 1개 |
| Job | 끝나야 하는 배치 작업 | `completions` / `parallelism` |
| CronJob | 일정에 따른 배치 작업 | Job을 생성 |

단독 Pod는 노드가 죽어도 다시 스케줄되지 않는다. 문제가 일반 Pod를 요구하지 않으면 컨트롤러를 쓴다.

```demo
controller-choice-ckad
```

```check
q: 단독 Pod가 있던 노드가 죽으면?
- -다른 노드에 다시 생긴다
+ 다시 스케줄되지 않는다
- -Job으로 바뀐다
why: 다시 만들어 주는 컨트롤러가 없습니다.
```

## 2. Deployment

```bash
kubectl create deployment web --image=nginx:1.29 --replicas=3 --dry-run=client -o yaml > web.yaml
kubectl apply -f web.yaml
kubectl scale deployment web --replicas=5
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: nginx
        image: nginx:1.29
```

- `spec.selector`는 템플릿 레이블과 일치해야 하고, 생성한 뒤에는 바꿀 수 없다.
- `spec.template`이 바뀔 때만 새 ReplicaSet이 생긴다. `replicas`만 바꾸면 생기지 않는다.
- Deployment의 Pod는 `restartPolicy: Always`를 쓴다.

## 3. DaemonSet

`kubectl create daemonset`은 없다. Deployment를 생성한 뒤 `kind`를 바꾸고 DaemonSet에 없는 필드(`replicas`, `strategy`, `status`)를 지운다.

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: log-agent
spec:
  selector:
    matchLabels:
      app: log-agent
  template:
    metadata:
      labels:
        app: log-agent
    spec:
      tolerations:
      - key: node-role.kubernetes.io/control-plane
        operator: Exists
        effect: NoSchedule
      containers:
      - name: agent
        image: busybox:1.37
        command: ["sh", "-c", "sleep infinity"]
```

- toleration이 없으면 테인트가 걸린 컨트롤 플레인 노드에는 배치되지 않는다.
- 대상 노드는 `nodeSelector`나 노드 어피니티로 제한한다.
- `updateStrategy`는 `RollingUpdate`(기본) 또는 `OnDelete`다.

## 4. Job

```bash
kubectl create job pi --image=perl:5.34 -- perl -Mbignum=bpi -wle "print bpi(200)"
```

| 필드 | 의미 | 기본값 |
|---|---|---|
| `completions` | 필요한 성공 Pod 수 | 1 |
| `parallelism` | 동시에 실행하는 Pod 수 | 1 |
| `backoffLimit` | 실패로 판정하기 전 재시도 횟수 | 6 |
| `activeDeadlineSeconds` | Job 전체의 시간 제한 | 없음 |
| `ttlSecondsAfterFinished` | 끝난 Job을 이 시간 뒤 삭제 | 없음 |

- `activeDeadlineSeconds`가 `backoffLimit`보다 우선한다. 기한이 지나면 Job은 실패한다.
- `OnFailure`는 같은 Pod 안에서 컨테이너를 다시 시작한다. `Never`는 시도마다 새 Pod를 만들어 실패한 Pod와 로그가 남는다.

```demo
job-retry-ckad
```

```check
q: 실패한 시도의 Pod와 로그를 남기려면 restartPolicy는?
- -Always
- -OnFailure
+ Never
why: Never는 시도마다 새 Pod를 만듭니다.
```

## 5. CronJob

```bash
kubectl create cronjob backup --image=busybox:1.37 --schedule="0 2 * * *" -- sh -c "date"
kubectl create job backup-test --from=cronjob/backup
```

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: backup
spec:
  schedule: "0 2 * * *"
  timeZone: "Etc/UTC"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: Never
          containers:
          - name: backup
            image: busybox:1.37
            command: ["sh", "-c", "date"]
```

- 일정 필드 5개는 분, 시, 일, 월, 요일이다. `*/5 * * * *`는 5분마다다.
- `concurrencyPolicy`는 `Allow`(기본), `Forbid`(새 실행 건너뜀), `Replace`(이전 Job을 중단) 중 하나다.
- `suspend: true`는 이후 실행을 멈춘다. `startingDeadlineSeconds`는 놓친 실행이 얼마나 늦게 시작할 수 있는지 제한한다.
- 중첩에 주의한다. Job 설정은 `jobTemplate.spec`, Pod 설정은 `jobTemplate.spec.template.spec`에 둔다.

```demo
cron-overlap-ckad
```

## 6. 실행 중인 워크로드 읽고 바꾸기

```bash
kubectl get deploy,rs,ds,job,cronjob -n NS
kubectl get pods -l app=web -n NS --show-labels
kubectl set image deploy/web nginx=nginx:1.29
kubectl set resources deploy/web --requests=cpu=100m,memory=64Mi
kubectl set env deploy/web LOG_LEVEL=debug
kubectl edit deploy web
```

- `edit`와 `set`은 살아 있는 객체를 바꾼다. 문제에서 파일을 요구하면 먼저 `kubectl get deploy web -o yaml > web.yaml`로 저장한다.
- 소유 관계는 레이블이 정한다. 떠도는 Pod에 일치하는 레이블을 붙이면 ReplicaSet이 수를 맞추려고 Pod를 지울 수 있다.

## 7. Job·CronJob 함정

| 증상 | 원인 | 해결 |
|---|---|---|
| `restartPolicy: Unsupported value` | Job 템플릿에 `Always` | `Never` 또는 `OnFailure` 사용 |
| Job이 계속 Pod를 만듦 | 명령이 항상 실패 | 로그를 읽고 고친 뒤 Job 재생성 |
| Job 필드를 바꿀 수 없음 | Pod 템플릿 대부분이 불변 | 삭제 후 다시 생성 |
| CronJob이 실행되지 않음 | `suspend: true` 또는 잘못된 일정 | `kubectl get cronjob` 확인 |

```bash
kubectl delete job count
kubectl get jobs --watch
kubectl logs -l job-name=count
```

- Job의 Pod에는 `job-name` 레이블이 붙어 로그를 고르기 쉽다.
- Job을 삭제하면 기본적으로 Pod도 함께 삭제된다.

```check
q: Job 템플릿에 쓸 수 없는 restartPolicy는?
+ Always
- -Never
- -OnFailure
why: Job의 Pod는 끝날 수 있어야 합니다.
```

## 정리와 직접 해보기

- 작업의 모양으로 컨트롤러를 고른다. 계속 도는 복제본(Deployment), 노드마다 하나(DaemonSet), 끝까지 실행(Job), 일정 실행(CronJob).
- Deployment는 ReplicaSet을 관리하고, ReplicaSet은 요청한 Pod 수를 유지한다.
- Job의 Pod 템플릿에는 `restartPolicy: Never` 또는 `OnFailure`만 쓸 수 있다.
- `kubectl create`로 Deployment·Job·CronJob은 생성할 수 있지만, DaemonSet은 생성한 Deployment 매니페스트를 고쳐 만든다.
- `kubectl create job 이름 --from=cronjob/이름`은 CronJob을 즉시 실행한다. 가장 빠른 테스트 방법이다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs/concepts/workloads` 아래 "Deployments", "Jobs", "CronJob".

**과제 1.** `batch` 네임스페이스에 `busybox:1.37`을 쓰는 Job `count`를 만들어라. 성공 6회, 동시에 2개다.

```bash
kubectl create ns batch
kubectl create job count -n batch --image=busybox:1.37 --dry-run=client -o yaml -- sh -c "echo ok" > job.yaml
# spec 아래에 추가:
#   completions: 6
#   parallelism: 2
kubectl apply -f job.yaml
# 확인
kubectl get job count -n batch
```

**과제 2.** 10분마다 실행하고 겹치지 않는 CronJob `ping`을 만들고, 한 번 수동으로 실행하라.

```bash
kubectl create cronjob ping --image=busybox:1.37 --schedule="*/10 * * * *" -- date
kubectl patch cronjob ping -p '{"spec":{"concurrencyPolicy":"Forbid"}}'
kubectl create job ping-now --from=cronjob/ping
# 확인
kubectl get cronjob ping -o jsonpath='{.spec.concurrencyPolicy}'
kubectl logs job/ping-now
```

**과제 3.** 모든 워커 노드에서 `busybox:1.37`로 `sleep infinity`를 실행하라.

```bash
kubectl create deployment agent --image=busybox:1.37 --dry-run=client -o yaml -- sleep infinity > ds.yaml
# kind를 DaemonSet으로 바꾸고 replicas, strategy, status 삭제
kubectl apply -f ds.yaml
# 확인
kubectl get daemonset agent
kubectl get pods -l app=agent -o wide
```

**과제 4.** 매시간 실행하고 성공 Job 1개·실패 Job 2개를 보관하며, 100초를 넘는 실행은 중단하는 CronJob `clean`을 만들어라.

```bash
kubectl create cronjob clean --image=busybox:1.37 --schedule="0 * * * *" \
  --dry-run=client -o yaml -- date > clean.yaml
```

```yaml
# edit under spec
  successfulJobsHistoryLimit: 1
  failedJobsHistoryLimit: 2
  jobTemplate:
    spec:
      activeDeadlineSeconds: 100
```

```bash
kubectl apply -f clean.yaml
kubectl get cronjob clean -o yaml | grep -E 'HistoryLimit|activeDeadline'
```

### 일정 빠르게 읽기

| 일정 | 의미 |
|---|---|
| `0 * * * *` | 매시 정각 |
| `*/15 * * * *` | 15분마다 |
| `0 0 * * 0` | 일요일 자정 |
| `0 9 1 * *` | 매월 1일 09:00 |

- `timeZone`이 없으면 kube-controller-manager의 시간대를 따른다.

### 📖 용어

- **컨트롤러** : 실제 상태를 선언한 상태로 맞춰 가는 반복 루프.
- **ReplicaSet** : 같은 Pod를 정해진 수만큼 유지한다. 보통 Deployment가 관리한다.
- **DaemonSet** : 대상 노드마다 Pod 하나를 실행한다.
- **Job** : 필요한 수가 성공할 때까지 Pod를 실행한다.
- **CronJob** : cron 일정에 따라 Job을 만든다.
- **backoffLimit** : Job이 실패로 표시되기 전까지 허용하는 실패 횟수.
- **toleration** : 일치하는 테인트가 있는 노드에도 Pod가 스케줄되게 한다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 보고서를 한 번 만들고 끝내야 한다. Job 템플릿에서 쓸 수 있는 `restartPolicy`는?

A) `Always` 또는 `Never`  
B) `Always` 또는 `OnFailure`  
C) `Never` 또는 `OnFailure`  
D) `Always`만  

**정답: C**  
해설: Job의 Pod는 종료할 수 있어야 하므로 `Never`와 `OnFailure`만 허용된다.

---

**문제 2.** CronJob 실행이 가끔 간격보다 오래 걸리며, 두 개가 동시에 돌면 안 된다. 알맞은 설정은?

A) `concurrencyPolicy: Forbid`  
B) `parallelism: 1`  
C) `backoffLimit: 0`  
D) `startingDeadlineSeconds: 0`  

**정답: A**  
해설: `Forbid`는 이전 Job이 실행 중이면 새 실행을 건너뛴다. `parallelism`은 Job 하나 안에만 적용된다.

---

**문제 3.** CronJob `sync`를 일정을 기다리지 않고 테스트하는 가장 빠른 방법은?

A) `kubectl run sync --from=cronjob/sync`  
B) `kubectl rollout restart cronjob/sync --now` 후 Job을 지켜본다  
C) `kubectl scale cronjob sync --replicas=1`  
D) `kubectl create job sync-test --from=cronjob/sync`  

**정답: D**  
해설: `create job --from=cronjob/이름`은 CronJob 템플릿으로 Job을 즉시 만든다.

---

**문제 4.** 로그 수집기를 새로 추가되는 노드를 포함해 모든 노드에서 실행해야 한다. 알맞은 리소스는?

A) 노드 수만큼 `replicas`를 준 Deployment  
B) DaemonSet  
C) StatefulSet  
D) `parallelism`이 큰 Job  

**정답: B**  
해설: DaemonSet은 대상 노드마다 Pod 하나를 두고 노드가 들어오거나 나갈 때 따라간다.

---

**문제 5.** `kubectl scale deployment web --replicas=5`를 실행하면 새 ReplicaSet은 몇 개 생기는가?

A) Pod 템플릿이 그대로이므로 생기지 않는다  
B) 1개. 복제본 수 변경도 리비전으로 기록되기 때문이다  
C) 2개  
D) 5개  

**정답: A**  
해설: 새 ReplicaSet은 `spec.template`이 바뀔 때만 생긴다. 스케일은 현재 ReplicaSet의 수를 조정한다.
