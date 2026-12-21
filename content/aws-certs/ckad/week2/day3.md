<!-- layout: steps -->
# Day 3 - 프로브와 API 사용 중단

오늘은 세 가지 프로브의 역할과 실패했을 때의 효과, 그리고 제거된 API 버전을 고치는 법을 본다.

## 세 가지 프로브

| 프로브 | 묻는 것 | 실패하면 |
|---|---|---|
| `startupProbe` | 앱이 시작을 마쳤는가? | 임계치를 넘으면 컨테이너 재시작 |
| `readinessProbe` | 지금 트래픽을 받을 수 있는가? | ready 엔드포인트에서 제외, 재시작 없음 |
| `livenessProbe` | 여전히 정상인가? | 컨테이너 재시작 |

- startup 프로브가 성공하기 전에는 liveness와 readiness 프로브가 실행되지 않는다.
- readiness는 컨테이너가 살아 있는 동안 계속 돌기 때문에 Pod가 엔드포인트에서 빠졌다가 다시 들어올 수 있다.
- DB에 의존하는 liveness 검사는 DB가 죽으면 모든 Pod를 재시작시킬 수 있다. liveness는 자기 자신만 검사한다.

```demo
probe-roles-ckad
```

```check
q: readiness 프로브가 실패하면 일어나는 일은?
- 컨테이너가 재시작된다
+ ready 엔드포인트에서 빠지고 재시작은 없다
- Pod 가 삭제된다
why: 재시작은 liveness 와 startup 의 효과입니다.
```

## 프로브 설정

```yaml
containers:
- name: web
  image: nginx:1.29
  ports:
  - name: http
    containerPort: 80
  startupProbe:
    httpGet: {path: /, port: http}
    periodSeconds: 5
    failureThreshold: 30
  readinessProbe:
    httpGet: {path: /, port: http}
    periodSeconds: 5
  livenessProbe:
    tcpSocket: {port: 80}
    initialDelaySeconds: 10
    periodSeconds: 10
```

| 필드 | 기본값 | 의미 |
|---|---|---|
| `initialDelaySeconds` | 0 | 첫 검사 전 대기 |
| `periodSeconds` | 10 | 검사 간격 |
| `timeoutSeconds` | 1 | 한 번의 검사에 허용하는 시간 |
| `successThreshold` | 1 | 필요한 성공 횟수(liveness·startup은 1이어야 함) |
| `failureThreshold` | 3 | 조치하기 전 연속 실패 횟수 |

- 시작 허용 시간은 `failureThreshold` × `periodSeconds`다. 위 예시는 150초다.
- `httpGet`은 상태 코드 200~399를 성공으로 본다.
- `exec`는 명령이 종료 코드 0으로 끝나면 성공이다.

```yaml
livenessProbe:
  exec:
    command: ["cat", "/tmp/healthy"]
```

```yaml
readinessProbe:
  grpc:
    port: 9000
```

```check
q: failureThreshold 30, periodSeconds 5 인 startup 프로브의 시작 허용 시간은?
- 30초
+ 150초
- 5초
why: failureThreshold × periodSeconds 입니다.
```

## 프로브 문제 진단

```bash
kubectl describe pod web          # "Liveness probe failed" / "Readiness probe failed"
kubectl get pod web               # RESTARTS 증가 또는 READY 0/1
kubectl logs web --previous
kubectl get endpointslices -l kubernetes.io/service-name=web
```

| 증상 | 유력한 원인 |
|---|---|
| 반복 재시작 | liveness의 포트·경로 오류, 시작 시간 부족 |
| Running인데 `0/1` | readiness 실패 |
| Service에 ready 엔드포인트가 없음 | 모든 Pod가 unready이거나 셀렉터 불일치 |

## API 버전과 사용 중단

| 단계 | 예 | 안정성 |
|---|---|---|
| Alpha | `v1alpha1` | 기본 비활성, 사라질 수 있음 |
| Beta | `v1beta1` | deprecated 후 제거될 수 있음 |
| GA | `v1` | 안정, 같은 메이저 버전 안에서는 제거되지 않음 |

제거된 버전의 예:

| 제거된 버전 | 대체 | 제거 시점 |
|---|---|---|
| `networking.k8s.io/v1beta1` Ingress | `networking.k8s.io/v1` | v1.22 |
| `batch/v1beta1` CronJob | `batch/v1` | v1.25 |
| `policy/v1beta1` PodDisruptionBudget | `policy/v1` | v1.25 |
| `autoscaling/v2beta2` HorizontalPodAutoscaler | `autoscaling/v2` | v1.26 |

```bash
kubectl api-resources                  # 리소스, 약어, apiVersion, 네임스페이스 여부
kubectl api-versions                   # 제공 중인 group/version
kubectl explain ingress                # 선호 버전 표시
kubectl explain ingress.spec.rules --api-version=networking.k8s.io/v1
```

- deprecated 버전을 쓰면 경고가 뜨고, 제거된 버전은 "no matches for kind"로 실패한다.
- 새 버전은 `apiVersion` 줄만이 아니라 필드 구조도 바뀔 수 있다. 예를 들어 `networking.k8s.io/v1` Ingress는 백엔드에 `service.name`·`service.port`를 쓰고 `pathType`이 필수다.
- 선택 플러그인 `kubectl convert`가 매니페스트를 바꿔 주지만 없을 수 있으니 손으로 고칠 줄 알아야 한다.

## 정상 종료와 트래픽

- Pod를 삭제하면 ready 엔드포인트에서 빼는 작업과 종료 절차가 병렬로 진행된다. 종료 절차는 `preStop` 실행 뒤 종료 신호 전달 순이다.
- `terminationGracePeriodSeconds`(기본 30)가 종료 전체 시간을 제한한다.
- readiness 프로브와 롤링 업데이트를 함께 쓰면 준비되지 않은 Pod로 요청이 가지 않는다.

```yaml
spec:
  terminationGracePeriodSeconds: 30
  containers:
  - name: web
    image: nginx:1.29
    lifecycle:
      preStop:
        exec:
          command: ["sh", "-c", "sleep 5"]
```

## 프로브 방식 고르기

| 애플리케이션 | 방식 |
|---|---|
| 상태 확인 URL이 있는 웹 서버 | `httpGet` |
| DB 등 TCP 서비스 | `tcpSocket` |
| 로컬 파일이나 명령이 필요 | `exec` |
| health 서비스를 구현한 gRPC 서버 | `grpc` |

- `httpGet`은 `httpHeaders`로 헤더를 넣을 수 있고, `scheme: HTTPS`는 인증서를 검증하지 않는다.
- 프로브는 컨테이너별로 정의한다. 멀티 컨테이너 Pod는 모든 컨테이너가 ready여야 ready다.

```demo
probe-type-pick-ckad
```

## 오래된 매니페스트 고치기

1. `kubectl apply --dry-run=server -f FILE`을 실행해 오류나 경고를 읽는다.
2. `kubectl api-resources`로 현재 버전을 찾는다.
3. `kubectl explain KIND.spec --api-version=...`으로 필드를 비교한다.
4. 적용한 뒤 `kubectl get KIND NAME -o yaml`로 확인한다.

```check
q: batch/v1beta1 CronJob 매니페스트가 no matches for kind 로 실패한다. 할 일은?
- kubectl delete 후 다시 적용
+ apiVersion 을 batch/v1 으로 바꾼다
- Alpha 기능을 켠다
why: 제거된 버전은 제공하지 않으므로 현재 버전으로 바꿉니다.
```

## 경고와 필드 오류

| 메시지 | 할 일 |
|---|---|
| 버전이 deprecated라는 경고 | 객체는 받아들여졌지만 매니페스트를 고친다 |
| `no matches for kind` | 제공하지 않는 버전이므로 `apiVersion` 변경 |
| `unknown field` | 필드가 옮겨졌거나 이름이 바뀜, `kubectl explain` 확인 |
| `missing required field` | `pathType`처럼 새 버전에서 필수인 필드 |

- 서버 측 dry run은 객체를 저장하지 않고 실제 API로 검증한다.

## 정리와 직접 해보기

- liveness 프로브는 멈춘 컨테이너를 재시작하고, readiness 프로브는 Pod를 Service 엔드포인트에서 뺄 뿐이다.
- startup 프로브는 느리게 뜨는 애플리케이션이 시작할 때까지 나머지 두 프로브를 미룬다.
- 프로브 방식은 `httpGet`, `tcpSocket`, `exec`, `grpc`다.
- deprecated API 버전은 한동안 동작하다가 제거된다. 매니페스트는 제공 중인 버전을 써야 한다.
- 클러스터가 무엇을 제공하는지는 `kubectl api-resources`, `api-versions`, `explain`으로 확인한다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Configure Liveness, Readiness and Startup Probes", "Deprecated API Migration Guide".

**과제 1.** Pod `web`에 80 포트 HTTP readiness 프로브와 `exec` liveness 프로브를 추가하라.

```bash
kubectl run web --image=nginx:1.29 --port=80 --dry-run=client -o yaml > web.yaml
# readinessProbe(httpGet / port 80)와 livenessProbe(exec: ["ls", "/usr/share/nginx/html/index.html"]) 추가
kubectl apply -f web.yaml
kubectl describe pod web | grep -E 'Liveness|Readiness'
```

**과제 2.** readiness 프로브를 고장 내고(경로 `/nope`) 관찰하라.

```bash
# 실행 중인 Pod의 프로브는 수정할 수 없다: web.yaml을 고친 뒤 다시 생성
kubectl replace --force -f web.yaml
kubectl get pod web            # Running, READY 0/1, RESTARTS 0
kubectl describe pod web       # 이벤트에 HTTP 404
```

**과제 3.** `apiVersion: networking.k8s.io/v1beta1` 매니페스트가 적용되지 않는다. 고쳐라.

```bash
kubectl api-resources | grep -i ingress
# networking.k8s.io/v1로 바꾸고 pathType 추가, backend.service.name과 backend.service.port.number 사용
kubectl apply -f ingress.yaml --dry-run=server
```

**과제 4.** 40초 뒤에 `/tmp/ready`를 만드는 느린 컨테이너에 startup 프로브를 추가하라.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: slow
spec:
  containers:
  - name: app
    image: busybox:1.37
    command: ["sh", "-c", "sleep 40; touch /tmp/ready; sleep 3600"]
    startupProbe:
      exec:
        command: ["cat", "/tmp/ready"]
      periodSeconds: 5
      failureThreshold: 12
```

```bash
kubectl apply -f slow.yaml
kubectl get pod slow -w          # becomes 1/1 without restarts
```

### 프로브 점검표

- 포트와 경로가 프로세스가 실제로 제공하는 것과 같다.
- 시작 허용 시간이 가장 느린 정상 시작보다 길다.
- liveness가 다른 서비스에 의존하지 않는다.
- `timeoutSeconds`가 부하 상태의 엔드포인트에 충분하다.

### 📖 용어

- **프로브** : kubelet이 컨테이너에 주기적으로 하는 검사.
- **liveness** : 컨테이너를 재시작해야 하는지 판단하는 검사.
- **readiness** : Pod가 트래픽을 받아도 되는지 판단하는 검사.
- **startup 프로브** : 느리게 뜨는 컨테이너를 보호하는 검사.
- **deprecation** : API가 나중에 제거된다는 예고.
- **API 그룹** : `batch`, `apps`처럼 관련 리소스를 묶는 이름 공간.
- **제공 버전** : 클러스터가 지금 받아들이는 API 버전.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod가 `Running`인데 `READY 0/1`이고 재시작은 0이다. 실패 중일 가능성이 가장 높은 프로브는?

A) liveness  
B) readiness  
C) 임계치가 낮은 startup  
D) 어떤 프로브도 이 증상을 만들 수 없다  

**정답: B**  
해설: readiness 실패는 재시작 없이 Pod를 unready로 만든다. liveness와 startup 실패는 컨테이너를 재시작한다.

---

**문제 2.** 시작에 최대 2분이 걸리는 애플리케이션을 liveness 프로브가 재시작시킨다. 가장 깔끔한 해결책은?

A) liveness 프로브를 삭제한다  
B) liveness에 `successThreshold: 12`를 설정해 여러 번 성공한 뒤에야 판정하게 한다  
C) `restartPolicy: Never`로 설정한다  
D) `failureThreshold` × `periodSeconds`가 충분한 startup 프로브를 추가한다  

**정답: D**  
해설: startup 프로브는 앱이 뜰 때까지 다른 프로브를 미룬다. liveness의 `successThreshold`는 1이어야 한다.

---

**문제 3.** `exec` 프로브가 성공으로 판정되는 경우는?

A) 명령이 종료 코드 0으로 끝날 때  
B) 명령이 "OK"를 출력할 때  
C) 명령이 `timeoutSeconds`보다 오래 걸릴 때  
D) 명령이 stderr에 쓸 때  

**정답: A**  
해설: 종료 상태만 본다. 0이 성공이다.

---

**문제 4.** `kubectl apply`가 `batch/v1beta1` 버전에 `CronJob` kind가 없다고 한다. 무엇을 해야 하는가?

A) CronJob용 CRD를 설치한다  
B) `--validate=false`를 붙인다  
C) 매니페스트를 `batch/v1`로 바꾸고 필드를 확인한다  
D) API 서버를 재시작해 예전 `batch/v1beta1` CronJob 스키마를 다시 읽게 한다  

**정답: C**  
해설: `batch/v1beta1` CronJob은 v1.25에서 제거되었으므로 `batch/v1`을 쓴다.

---

**문제 5.** 리소스별 API 버전과 네임스페이스 여부를 함께 보여주는 명령은?

A) `kubectl api-versions`  
B) `kubectl api-resources`  
C) `kubectl cluster-info`  
D) `kubectl get all -A`  

**정답: B**  
해설: `api-resources`는 이름, 약어, API 버전, 네임스페이스 여부, kind를 보여준다. `api-versions`는 group/version만 나열한다.
