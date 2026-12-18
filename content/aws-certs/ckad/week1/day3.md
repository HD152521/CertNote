<!-- layout: steps -->
# Day 3 - 멀티 컨테이너 Pod: init 컨테이너와 사이드카

오늘은 한 Pod에 컨테이너를 함께 두는 이유와, init 컨테이너·사이드카의 시작 순서를 본다.

## 1. 컨테이너를 함께 두는 이유

| 공유 대상 | 효과 |
|---|---|
| 네트워크 네임스페이스 | `localhost`로 서로 접근하며, 포트가 겹치면 안 된다 |
| 볼륨 | 마운트한 볼륨으로 파일을 주고받는다 |
| 수명 주기와 노드 | 함께 생성·스케줄·삭제된다 |

컨테이너마다 이미지, 파일 시스템, 리소스 요청, 프로브는 따로 가진다.

```demo
pod-sharing-ckad
```

## 2. 자주 쓰는 패턴

| 패턴 | 도우미의 역할 | 예 |
|---|---|---|
| Init | 앱 시작 전 준비 | DB 대기, 설정 가져오기 |
| Sidecar | 실행 중인 앱을 확장 | 로그 전송기, 프록시 |
| Adapter | 앱 출력을 표준 형식으로 변환 | 메트릭 형식 변환기 |
| Ambassador | 외부로 나가는 연결을 대신함 | 샤드 DB로 가는 로컬 프록시 |

Adapter와 Ambassador는 설계상의 역할이며, YAML에서는 보통 사이드카로 작성한다.

## 3. init 컨테이너

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  volumes:
  - name: html
    emptyDir: {}
  initContainers:
  - name: fetch
    image: busybox:1.37
    command: ["sh", "-c", "echo hello > /work/index.html"]
    volumeMounts:
    - name: html
      mountPath: /work
  containers:
  - name: web
    image: nginx:1.29
    volumeMounts:
    - name: html
      mountPath: /usr/share/nginx/html
```

- init 컨테이너는 적힌 순서대로 실행한다.
- 실패하면 kubelet이 Pod의 `restartPolicy`에 따라 재시도한다. `Never`면 Pod 전체가 실패한다.
- 일반 init 컨테이너는 `livenessProbe`, `readinessProbe`, `startupProbe`를 지원하지 않는다.
- 상태 `Init:0/2`는 init 컨테이너가 2개이고 아직 끝난 것이 없다는 뜻이다.

```check
q: 상태 Init:1/2의 뜻은?
+ init 하나 성공, 둘째는 아직
- -앱 컨테이너 절반 준비
- -init 둘 다 실패
why: 숫자는 완료한 init 컨테이너 수입니다.
```

## 4. 네이티브 사이드카 컨테이너

사이드카는 `initContainers` 아래에 `restartPolicy: Always`를 붙여 선언한다. Kubernetes v1.33부터 stable이다.

```yaml
spec:
  volumes:
  - name: logs
    emptyDir: {}
  initContainers:
  - name: log-shipper
    image: busybox:1.37
    restartPolicy: Always
    command: ["sh", "-c", "touch /logs/app.log; tail -F /logs/app.log"]
    volumeMounts:
    - name: logs
      mountPath: /logs
  containers:
  - name: app
    image: busybox:1.37
    command: ["sh", "-c", "while true; do date >> /logs/app.log; sleep 5; done"]
    volumeMounts:
    - name: logs
      mountPath: /logs
```

| 동작 | 일반 init | 사이드카(`restartPolicy: Always`) | 앱 컨테이너 |
|---|---|---|---|
| 끝난 뒤 다음 단계 | 예 | 아니오, 시작하면 다음으로 넘어감 | 아니오 |
| 프로브 지원 | 아니오 | 예 | 예 |
| 개별 재시작 | Pod 정책을 따름 | 항상 | Pod 정책을 따름 |
| Job 완료를 막는가 | 끝나야 함 | 아니오 | 예 |

- 사이드카에 `startupProbe`가 있으면 뒤의 컨테이너는 프로브가 성공할 때까지 기다린다.
- Pod를 종료할 때 사이드카는 앱 컨테이너 뒤에, 시작의 역순으로 종료된다.
- 예전 방식은 도우미를 `containers`에 바로 넣는다. 동작은 하지만 시작 순서가 보장되지 않고 Job이 끝나지 않는다.

```demo
pod-startup-ckad
```

```check
q: 사이드카를 선언하는 방법은?
- -containers에 sidecar: true
+ initContainers에 restartPolicy: Always
- -Pod에 sidecars 목록
why: Job 완료도 막지 않습니다.
```

## 5. 멀티 컨테이너 Pod 디버깅

```bash
kubectl get pod app                      # READY 1/2, Init:Error, CrashLoopBackOff
kubectl describe pod app                 # 컨테이너 상태, 종료 코드, 이벤트
kubectl logs app -c log-shipper
kubectl logs app -c app --previous       # 죽은 이전 인스턴스
kubectl exec app -c app -- cat /logs/app.log
```

- `READY 2/2`는 앱 컨테이너와 사이드카를 센 값이다.
- `-c`가 없으면 `kubectl logs`가 기본 컨테이너를 골라 원하지 않는 로그를 보여줄 수 있다. `--all-containers`는 전부 보여준다.

## 6. 컨테이너 사이의 데이터와 설정 공유

| 필요한 것 | 방법 |
|---|---|
| 파일 전달 | 각 컨테이너에 `emptyDir` 마운트(경로는 달라도 됨) |
| 상대의 HTTP 엔드포인트 읽기 | `localhost:PORT` |
| 같은 설정 사용 | 같은 ConfigMap을 양쪽에 마운트 |
| 서로의 프로세스 보기 | Pod 스펙의 `shareProcessNamespace: true` |

- `volumeMounts.readOnly: true`로 읽기만 하는 도우미가 파일을 바꾸지 못하게 한다.
- 스케줄링에서는 앱 컨테이너와 사이드카의 요청량이 합산된다. 일반 init 컨테이너는 혼자 실행되므로 그중 가장 큰 값(그보다 앞에 선언한 사이드카의 요청량 포함)만 그 합과 비교된다.
- 사이드카는 각자 이미지와 명령이 필요하며, 종료되면 Pod의 `restartPolicy`와 상관없이 다시 시작한다.

## 7. 기존 Deployment에 사이드카 붙이기

"실행 중인 Deployment에 사이드카를 추가하라"는 과제가 흔하다. 순서는 다음과 같다.

1. `kubectl get deploy app -o yaml > app.yaml`
2. `volumes` 항목을 추가하고 앱 컨테이너에 `volumeMounts`를 넣는다.
3. `initContainers`에 `restartPolicy: Always`인 사이드카를 추가한다.
4. `kubectl apply -f app.yaml` 뒤 `kubectl rollout status deploy/app`.
5. `kubectl logs deploy/app -c 이름`으로 두 컨테이너를 확인한다.

| 증상 | 유력한 원인 |
|---|---|
| 사이드카에 파일이 비어 있음 | 두 컨테이너가 다른 볼륨을 마운트 |
| Pod가 `Init:0/1`에 머묾 | 일반 init 컨테이너가 끝나지 않음. `restartPolicy: Always` 추가 |
| `address already in use` | 두 컨테이너가 같은 포트를 사용 |

```demo
sidecar-symptom-ckad
```

## 정리와 직접 해보기

- 한 Pod의 컨테이너는 네트워크 네임스페이스를 공유하고 볼륨을 나눌 수 있으며, 같은 노드에 함께 스케줄된다.
- init 컨테이너는 하나씩 순서대로 실행되고, 각각 성공해야 앱 컨테이너가 시작한다.
- 네이티브 사이드카는 `restartPolicy: Always`를 가진 init 컨테이너다. 앱보다 먼저 시작해 계속 실행된다.
- 사이드카는 Job의 완료를 막지 않고, 메인 컨테이너가 끝난 뒤에 종료된다.
- 어느 컨테이너가 실패하는지는 `kubectl logs POD -c 이름`과 `kubectl describe pod`로 찾는다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs/concepts/workloads/pods` 아래 "Init Containers", "Sidecar Containers".

**과제 1.** `nginx:1.29`를 쓰는 Pod `wait-svc`를 만들어라. 서비스 이름 `db`가 조회될 때까지 기다려야 한다.

```bash
kubectl run wait-svc --image=nginx:1.29 --dry-run=client -o yaml > p.yaml
```

```yaml
# spec 아래에 추가
  initContainers:
  - name: wait-db
    image: busybox:1.37
    command: ["sh", "-c", "until nslookup db.default.svc.cluster.local; do sleep 2; done"]
```

```bash
kubectl apply -f p.yaml
kubectl get pod wait-svc          # Init:0/1
kubectl create service clusterip db --tcp=5432:5432
kubectl get pod wait-svc -w       # Running
```

**과제 2.** 로깅 예제에 `/logs/app.log`를 흘려보내는 사이드카를 붙이고 로그를 읽어라.

```bash
kubectl apply -f logger.yaml      # 위 사이드카 매니페스트, metadata.name은 logger
kubectl logs logger -c log-shipper --tail=3
# 확인
kubectl get pod logger            # READY 2/2
```

**과제 3.** 사이드카가 있어도 Job이 완료되는지 확인하라. `log-shipper` 사이드카와 한 줄 쓰고 끝나는 앱 컨테이너를 가진 Job을 만든다.

```bash
kubectl create job once --image=busybox:1.37 --dry-run=client -o yaml -- sh -c "echo done" > job.yaml
# restartPolicy: Always인 initContainers 항목과 볼륨을 추가한 뒤 적용
kubectl apply -f job.yaml
kubectl get job once              # COMPLETIONS 1/1
```

**과제 4.** 로깅 예제에서 사이드카는 작게, 앱은 더 크게 리소스 요청을 주고 확인하라.

```yaml
# add to the sidecar entry
    resources:
      requests: {cpu: 10m, memory: 16Mi}
# add to the app container
    resources:
      requests: {cpu: 100m, memory: 64Mi}
```

```bash
kubectl apply -f logger.yaml      # recreate the Pod if a field cannot be updated
kubectl describe pod logger | grep -A3 Requests
```

### 시작 중 Pod 상태

| 표시되는 STATUS | 의미 |
|---|---|
| `Init:0/2` | 첫 번째 init 컨테이너 실행 중 |
| `Init:CrashLoopBackOff` | init 컨테이너가 계속 실패 |
| `PodInitializing` | init 완료, 앱 컨테이너 시작 중 |
| `Running`이면서 `READY 1/2` | 컨테이너 하나가 준비되지 않음 |

- 상태는 순서대로 읽는다. init 컨테이너가 먼저, 그다음 앱이다.

### 📖 용어

- **init 컨테이너** : 앱 컨테이너가 시작하기 전에 실행을 마치는 컨테이너.
- **사이드카** : Pod가 살아 있는 동안 앱 옆에서 돕는 컨테이너.
- **emptyDir** : Pod와 함께 생기고 함께 사라지는 임시 볼륨.
- **네트워크 네임스페이스** : Pod의 모든 컨테이너가 공유하는 격리된 네트워크 공간.
- **Adapter** : 출력을 다른 쪽이 기대하는 형식으로 바꾸는 도우미.
- **Ambassador** : 앱을 대신해 연결을 중계하는 도우미.
- **CrashLoopBackOff** : 컨테이너가 계속 종료되어 kubelet이 재시작 간격을 점점 늘리는 상태.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 네이티브 사이드카 컨테이너는 어떻게 선언하는가?

A) `containers` 항목에 `sidecar: true`를 추가한다  
B) `initContainers` 항목에 `restartPolicy: Always`를 추가한다  
C) Pod 스펙의 `containers` 옆에 `sidecarContainers` 목록을 따로 만든다  
D) Pod에 `restartPolicy: Sidecar`를 설정한다  

**정답: B**  
해설: 네이티브 사이드카는 자체 `restartPolicy: Always`를 가진 init 컨테이너다. 나머지 필드는 존재하지 않는다.

---

**문제 2.** init 컨테이너가 2개인 Pod가 `Init:1/2`다. 무슨 뜻인가?

A) init 컨테이너 하나가 성공했고 두 번째는 아직 끝나지 않았다  
B) init 컨테이너 하나가 영구히 실패했다  
C) 앱 컨테이너 2개 중 1개가 준비됐다  
D) 두 init 컨테이너가 병렬로 돌고 하나가 느리다  

**정답: A**  
해설: init 컨테이너는 순차 실행되며, 숫자는 완료된 개수를 보여준다.

---

**문제 3.** 같은 Pod의 A 컨테이너가 8080 포트로 HTTP를 제공한다. B 컨테이너는 어떻게 접근하는가?

A) NodePort 서비스를 통해서만  
B) 컨테이너 이름을 DNS 이름으로 사용해서  
C) 노드의 IP 주소를 사용해서  
D) `localhost:8080`으로 연결해서  

**정답: D**  
해설: Pod의 컨테이너는 네트워크 네임스페이스를 공유하므로 `localhost`가 통한다. 컨테이너 이름은 DNS 이름이 아니다.

---

**문제 4.** `containers`에 둔 로그 전송기가 계속 돌아 Job이 끝나지 않는다. 가장 좋은 해결책은?

A) `completions: 0`으로 설정한다  
B) `backoffLimit: 0`으로 설정한다  
C) 로그 전송기를 `restartPolicy: Always`인 `initContainers`로 옮긴다  
D) 도우미가 다시 시작되도록 Job 템플릿의 `restartPolicy`를 `Always`로 바꾼다  

**정답: C**  
해설: 사이드카는 Job 완료를 막지 않는다. `Always`는 Job의 Pod에 쓸 수 없다.

---

**문제 5.** 멀티 컨테이너 Pod가 `CrashLoopBackOff`다. 죽었던 `api` 컨테이너 인스턴스의 출력이 필요하다. 명령은?

A) `kubectl logs mypod`  
B) `kubectl logs mypod -c api --previous`  
C) `kubectl exec mypod -c api -- dmesg`  
D) `kubectl get pod mypod -o yaml --previous`  

**정답: B**  
해설: `--previous`는 이전 인스턴스의 로그를 출력하고 `-c`는 컨테이너를 지정한다.
