<!-- layout: steps -->
# Day 5 - 1주차 복습: 설계와 빌드

1주차를 한 번에 되짚는다. 어떤 요구에 어떤 리소스를 쓰는지와 고장 난 Pod를 보는 순서가 중심이다.

## 1. 한 장 정리

### 이미지와 명령

| 필요한 것 | 방법 |
|---|---|
| 빌드와 태그 | `podman build -t repo/app:1.0 .` |
| 내보내기 | `podman save -o app.tar repo/app:1.0` |
| 시작 명령 덮어쓰기 | `command`(entrypoint), `args`(인자) |
| 비공개 레지스트리에서 풀 | `docker-registry` Secret과 `imagePullSecrets` |

### 워크로드

| 필요한 것 | 리소스 | 핵심 필드 |
|---|---|---|
| 무상태 복제본 | Deployment | `replicas`, `selector`, `template` |
| 노드마다 하나 | DaemonSet | `tolerations`, `nodeSelector` |
| 끝까지 실행 | Job | `completions`, `parallelism`, `backoffLimit` |
| 일정 실행 | CronJob | `schedule`, `concurrencyPolicy`, `jobTemplate` |

### 멀티 컨테이너와 저장소

| 필요한 것 | 방법 |
|---|---|
| 시작 전 준비 | `initContainers` |
| Pod 내내 도우미 | `restartPolicy: Always`인 init 컨테이너 |
| 파일 공유 | 두 컨테이너에 `emptyDir` 마운트 |
| 보존 데이터 | `claimName`으로 PVC 참조 |

```demo
week1-map-ckad
```

## 2. 시험 속도 습관

```bash
export do="--dry-run=client -o yaml"
kubectl config set-context --current --namespace=NAMESPACE
kubectl explain cronjob.spec --recursive | less
kubectl get pod NAME -o yaml
```

- 무엇보다 먼저 문제에 적힌 컨텍스트와 네임스페이스로 전환한다.
- 빈 파일에서 YAML을 쓰기보다 `kubectl create`, `run`, `set`, `expose`를 쓴다.
- 과제마다 `get`, `describe`, `logs`로 확인한다. 만들어진 객체가 곧 동작하는 객체는 아니다.
- `kubectl explain`은 터미널을 벗어나지 않고 필드 이름을 보여준다.

## 3. 고장 난 Pod를 보는 순서

1. `kubectl get pod`로 상태 열을 본다.
2. `kubectl describe pod`로 이벤트와 컨테이너 상태를 본다.
3. `kubectl logs`를 본다(필요하면 `-c`, `--previous`).
4. 컨테이너가 실행 중이면 `kubectl exec`로 안에서 확인한다.

| 상태 | 먼저 확인할 것 |
|---|---|
| `ImagePullBackOff` | 이미지 이름, 태그, pull secret |
| `CrashLoopBackOff` | 이전 인스턴스 로그, command와 args |
| `Pending` | 스케줄 이벤트, 바인딩 안 된 PVC |
| `CreateContainerConfigError` | 참조한 ConfigMap·Secret 존재 여부 |
| `Init:Error` | init 컨테이너 로그 |

```demo
pod-debug-ckad
```

```check
q: CreateContainerConfigError에서 먼저 볼 것은?
+ 참조한 ConfigMap·Secret
- -이미지 태그
- -노드 CPU
why: 설정을 만들 객체나 키가 없을 때 납니다.
```

## 4. 다시 볼 만한 함정

| 함정 | 사실 |
|---|---|
| "`kubectl run`은 Deployment를 만든다" | Pod 하나를 만든다 |
| "`args`가 entrypoint를 대체한다" | `command`가 대체하고 `args`는 `CMD`를 대체한다 |
| "init 컨테이너는 병렬 실행" | 하나씩 실행한다 |
| "컨테이너가 죽으면 `emptyDir`이 사라진다" | Pod가 사라질 때만 지워진다 |
| "Pod에 PV 이름을 적는다" | Pod는 PVC 이름만 지정한다 |
| "스케일하면 새 ReplicaSet이 생긴다" | 템플릿을 바꿀 때만 생긴다 |

```check
q: kubectl run이 만드는 것은?
- -Deployment
+ Pod 하나
- -ReplicaSet
why: Deployment는 create deployment로 만듭니다.
```

## 5. 작은 훈련: 외워서 치기

```bash
kubectl run p --image=nginx:1.29 --port=80 $do
kubectl create deployment d --image=nginx:1.29 --replicas=3 $do
kubectl create job j --image=busybox:1.37 $do -- date
kubectl create cronjob c --image=busybox:1.37 --schedule="*/5 * * * *" $do -- date
```

- `--` 뒤의 값을 `command`로 넣으려면 `kubectl run`에 `--command`를 붙인다.
- 플래그가 없는 필드는 `kubectl explain pod.spec.initContainers.restartPolicy`처럼 찾아본다.
- DaemonSet이나 사이드카는 생성한 YAML을 고쳐 만드므로, 터미널 편집기 조작을 연습한다.
- 들여쓰기는 공백 두 칸으로 하고 탭을 쓰지 않는다. 탭이 있으면 YAML이 잘못된다.

## 정리와 직접 해보기

- 이미지: Pod의 `command`/`args`가 `ENTRYPOINT`/`CMD`를 덮어쓴다. 빌드·태그·저장은 `docker`나 `podman`으로 한다.
- 워크로드: Deployment, DaemonSet, Job, CronJob은 작업이 어떻게 돌고 끝나는지로 고른다.
- Pod: init 컨테이너는 준비, 사이드카(`initContainers`의 `restartPolicy: Always`)는 보조를 맡는다.
- 저장소: `emptyDir`은 Pod를 따라가고, PVC는 Pod보다 오래 남는다.
- 시험 습관: `--dry-run=client -o yaml`로 YAML 생성, 수정, 적용, 확인 순서로 한다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs/concepts/workloads`와 `kubernetes.io/docs/concepts/storage` 아래 문서.

**과제 1.** `week1` 네임스페이스에 Deployment `api`(복제본 2, `nginx:1.29`)를 만들어라. init 컨테이너가 공유 볼륨에 `ready`를 쓰고 nginx가 그것을 제공한다.

```bash
kubectl create ns week1
kubectl create deployment api -n week1 --image=nginx:1.29 --replicas=2 $do > api.yaml
```

```yaml
# template.spec 아래
      volumes:
      - name: html
        emptyDir: {}
      initContainers:
      - name: init
        image: busybox:1.37
        command: ["sh", "-c", "echo ready > /work/index.html"]
        volumeMounts:
        - {name: html, mountPath: /work}
# nginx 컨테이너에는
        volumeMounts:
        - {name: html, mountPath: /usr/share/nginx/html}
```

```bash
kubectl apply -f api.yaml
kubectl exec -n week1 deploy/api -- cat /usr/share/nginx/html/index.html   # ready
```

**과제 2.** `week1`에 Job `sum`을 만들어라. 성공 4회, 동시 2개, 재시도 3회 뒤 포기한다.

```bash
kubectl create job sum -n week1 --image=busybox:1.37 $do -- sh -c "echo 1" > sum.yaml
# 추가: completions: 4, parallelism: 2, backoffLimit: 3
kubectl apply -f sum.yaml
kubectl get job sum -n week1          # 4/4
```

**과제 3.** PVC `cache`(200Mi, RWO, 기본 클래스)를 만들고 Pod `keeper`의 `/var/cache`에 마운트하라.

```bash
kubectl run keeper -n week1 --image=busybox:1.37 $do --command -- sleep 3600 > keeper.yaml
# PVC 매니페스트를 만들고 persistentVolumeClaim 볼륨을 추가한 뒤 적용
kubectl apply -n week1 -f cache.yaml -f keeper.yaml
kubectl get pvc -n week1              # Bound
```

**과제 4.** `week1`에 DaemonSet 형태의 로그 에이전트를 배포하고 어느 노드에서 도는지 확인하라.

```bash
kubectl create deployment logger -n week1 --image=busybox:1.37 $do -- sleep infinity > logger.yaml
# change kind to DaemonSet; remove replicas, strategy, status
kubectl apply -f logger.yaml
kubectl get pods -n week1 -l app=logger -o wide
kubectl get ds logger -n week1          # DESIRED equals the number of eligible nodes
```

### 과제를 끝내기 전에

- 네임스페이스가 문제와 일치하는가.
- 이름, 레이블, 이미지의 철자가 요구와 정확히 같은가.
- `READY`가 다 찼고 `RESTARTS`가 늘지 않는가.
- 문제에서 요구한 파일이 지정한 경로에 내용과 함께 있는가.

### 📖 용어

- **선언형** : 원하는 상태를 매니페스트에 적고 컨트롤러가 맞추게 하는 방식.
- **명령형** : 명령으로 객체를 직접 만들거나 바꾸는 방식.
- **dry run** : 저장하지 않고 객체를 미리 보는 것.
- **사이드카** : 앱 옆에서 도는 재시작 가능한 init 컨테이너.
- **PVC** : 사용자가 만드는 영구 저장 공간 요청.
- **컨텍스트** : 클러스터, 사용자, 네임스페이스의 저장된 조합.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 클러스터에 아무것도 만들지 않고 Deployment 매니페스트 파일을 생성하는 명령은?

A) `kubectl create deployment a --image=nginx --dry-run=client -o yaml > a.yaml`  
B) `kubectl apply deployment a --image=nginx --replicas=1 --output-only=true -o yaml > a.yaml`  
C) `kubectl get deployment a --dry-run -o yaml > a.yaml`  
D) `kubectl run deployment a --image=nginx -o yaml > a.yaml`  

**정답: A**  
해설: `--dry-run=client -o yaml`은 객체를 저장하지 않고 출력한다. 나머지는 잘못된 형식이거나 Pod를 만든다.

---

**문제 2.** Pod가 `CreateContainerConfigError`다. 가장 가능성 높은 원인은?

A) 이미지 태그가 없다  
B) 애플리케이션이 코드 1로 종료한다  
C) 참조한 ConfigMap이나 Secret이 없다  
D) 노드에 남는 CPU가 없다  

**정답: C**  
해설: kubelet이 컨테이너 설정을 만들지 못한 것으로, 보통 참조한 객체나 키가 없다. 잘못된 태그는 pull 오류로 나타난다.

---

**문제 3.** 앱 시작 전에 설정 파일을 한 번만 내려받으면 되고 이후에는 필요 없다. 알맞은 방법은?

A) CronJob  
B) `restartPolicy: Always`인 사이드카  
C) DaemonSet  
D) 일반 init 컨테이너  

**정답: D**  
해설: 시작 전 일회성 준비가 init 컨테이너의 역할이다. 사이드카는 불필요하게 계속 실행된다.

---

**문제 4.** Job의 Pod가 동시에 몇 개 실행될지 정하는 필드는?

A) `completions`  
B) `parallelism`  
C) `replicas`  
D) `backoffLimit`  

**정답: B**  
해설: `parallelism`은 동시성을 제한하고, `completions`는 필요한 성공 횟수다.

---

**문제 5.** Pod 스펙에서 이미지의 `ENTRYPOINT`를 대체하는 필드는?

A) `args`  
B) `entrypoint`  
C) `command`  
D) `cmd`  

**정답: C**  
해설: `command`는 `ENTRYPOINT`에, `args`는 `CMD`에 대응한다.

---

**문제 6.** PVC가 `ReadWriteMany`를 요청했는데 PV는 `ReadWriteOnce`만 제공한다. 어떻게 되는가?

A) 바로 바인딩되고, 두 번째 노드에서 하는 쓰기만 실행 중에 실패한다  
B) 맞는 볼륨을 프로비저닝할 수 없으면 `Pending`으로 남는다  
C) PV가 `ReadWriteMany`로 바뀐다  
D) PVC가 자동 삭제된다  

**정답: B**  
해설: 바인딩에는 요청한 접근 모드를 만족하는 볼륨이 필요하다. 없으면 클레임은 대기한다.

---

**문제 7.** 실행 중인 Pod `web`의 두 번째 컨테이너 `proxy` 안에서 명령을 실행해야 한다. 올바른 형식은?

A) `kubectl exec web -c proxy -- ps`  
B) `kubectl exec proxy -- ps`  
C) `kubectl exec web/proxy -- ps`  
D) `kubectl run web -c proxy -- ps`  

**정답: A**  
해설: `exec`는 Pod 이름을 받고, `-c`로 컨테이너를 고르며, 명령은 `--` 뒤에 쓴다.

---

**문제 8.** CronJob의 `schedule: "30 3 * * 1"`은 언제 실행되는가?

A) 매월 1일에 30분마다  
B) 매월 첫날 03:30  
C) 매주 30:03  
D) 매주 월요일 03:30  

**정답: D**  
해설: 필드는 분, 시, 일, 월, 요일 순이며 1은 월요일이다.

---

**문제 9.** DaemonSet Pod가 컨트롤 플레인 노드에만 없다. 그곳에도 배치하는 방법은?

A) `replicas`를 늘린다  
B) Pod 템플릿에 일치하는 toleration을 추가한다  
C) `parallelism: 1`을 설정한다  
D) `restartPolicy`를 `OnFailure`로 바꾼다  

**정답: B**  
해설: 컨트롤 플레인 노드에는 보통 `NoSchedule` 테인트가 있고 toleration이 스케줄을 허용한다. DaemonSet에는 `replicas`가 없다.

---

**문제 10.** 한 Pod의 두 컨테이너에 대한 설명으로 옳은 것은?

A) 각자 IP 주소를 가진다  
B) 서로 다른 노드에서 실행될 수 있다  
C) Pod의 IP 주소와 포트 공간을 공유한다  
D) 기본으로 같은 루트 파일 시스템을 공유한다  

**정답: C**  
해설: Pod 하나에는 네트워크 네임스페이스가 하나다. 볼륨을 공유하지 않으면 파일 시스템은 분리된다.
