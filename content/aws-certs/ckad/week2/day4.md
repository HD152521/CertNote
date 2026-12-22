<!-- layout: steps -->
# Day 4 - 로그, CLI 모니터링, 디버깅

오늘은 Pod 가 고장 났을 때 바깥에서 안으로 좁혀 가는 순서와 로그, top, debug 명령을 익힌다.

## Pod 상태 읽기

```bash
kubectl get pods -o wide
kubectl describe pod NAME
kubectl get events --sort-by=.metadata.creationTimestamp
kubectl events --for pod/NAME
kubectl get pod NAME -o jsonpath='{.status.containerStatuses[0].lastState}'
```

| 상태 또는 이유 | 의미 | 확인할 것 |
|---|---|---|
| `Pending` | 스케줄 안 됨 또는 볼륨 준비 안 됨 | 이벤트, 리소스, 테인트, PVC |
| `ImagePullBackOff` | 이미지를 못 가져옴 | 이름, 태그, pull secret |
| `CreateContainerConfigError` | 설정 참조가 깨짐 | ConfigMap, Secret, 키 |
| `CrashLoopBackOff` | 시작 후 반복 종료 | `logs --previous`, command |
| `OOMKilled` | 메모리 제한 초과(종료 코드 137) | 제한값과 메모리 사용량 |
| `Completed` | 코드 0으로 종료 | Job에서만 정상 |

```demo
pod-status-pick-ckad
```

```check
q: Pod 가 CrashLoopBackOff 일 때 먼저 읽을 것은?
- kubectl top pod
+ kubectl logs NAME --previous
- kubectl get events 만
why: 죽은 이전 인스턴스의 로그에 원인이 남습니다.
```

## 로그

```bash
kubectl logs NAME
kubectl logs NAME -c sidecar
kubectl logs NAME --previous
kubectl logs -f NAME --tail=50
kubectl logs NAME --since=10m --timestamps
kubectl logs -l app=web --all-containers --prefix
kubectl logs deploy/web
kubectl logs job/backup
```

- `deploy/web`은 Deployment의 Pod 하나를 고른다. 전부 읽으려면 레이블 셀렉터를 쓴다.
- 애플리케이션이 stdout이 아닌 파일에 쓰면 `logs`에는 아무것도 없다. `exec`로 파일을 읽거나 사이드카를 붙인다.
- 문제에서 출력을 파일로 요구하면 지정한 위치에 저장한다. `kubectl logs NAME > /opt/out/NAME.log`.

## CLI에서 모니터링

```bash
kubectl top nodes
kubectl top pods -A --sort-by=cpu
kubectl top pod NAME --containers
kubectl top pods -l app=web --sort-by=memory
```

- `error: Metrics API not available`은 Metrics Server가 없거나 준비되지 않았다는 뜻이다.
- `top`은 현재 시점의 값이지 이력이 아니다.

## Pod 안에서 실행하기

```bash
kubectl exec -it NAME -- sh
kubectl exec NAME -c app -- env
kubectl port-forward pod/NAME 8080:80
kubectl cp NAME:/var/log/app.log ./app.log
```

- `port-forward`는 Service 없이 애플리케이션을 시험한다.
- `kubectl cp`는 컨테이너에 `tar`가 있어야 한다.

## 임시 디버그 컨테이너

```bash
kubectl debug -it NAME --image=busybox:1.37 --target=app
kubectl debug NAME -it --copy-to=NAME-debug --share-processes --image=busybox:1.37
kubectl debug NAME -it --copy-to=NAME-debug --container=app -- sh
kubectl debug node/NODE -it --image=busybox:1.37
```

| 형식 | 용도 |
|---|---|
| `--target=컨테이너` | 그 컨테이너의 프로세스를 봄(런타임 지원 필요) |
| `--copy-to` | 원본을 건드리지 않고 복사본을 디버깅 |
| `--container`와 명령 | 죽는 앱을 보려고 복사본의 시작 명령을 바꿈 |
| `node/NODE` | 노드에 Pod를 띄움. 노드 파일 시스템은 `/host`에 마운트 |

- 임시 컨테이너는 한 번 추가하면 Pod에서 제거할 수 없고, 포트와 프로브를 가질 수 없다.
- 디버그 복사본과 노드 디버그 Pod는 끝나면 삭제한다.

```check
q: 셸이 없는 이미지의 Pod 를 들여다보려면?
- kubectl exec -it NAME -- sh
+ kubectl debug -it NAME --image=busybox:1.37 --target=컨테이너
- kubectl cp
why: 임시 컨테이너를 붙여 같은 프로세스 공간을 봅니다.
```

## 연결 시험

```bash
kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- sh
# 안에서: wget -qO- http://web:80   /   nslookup web
```

## 시간을 아끼는 문제 해결 순서

1. `kubectl get pod -o wide`: 상태, 노드, 재시작 횟수.
2. `kubectl describe pod`: 맨 아래 이벤트, 그다음 컨테이너 상태와 마지막 상태.
3. `kubectl logs`, 재시작했다면 `--previous`.
4. 의존 객체 확인: ConfigMap, Secret, PVC, ServiceAccount.
5. 안에서 시험: `exec`, `debug`, 임시 busybox Pod.

| 종료 코드 | 보통의 의미 |
|---|---|
| 0 | 정상 종료 |
| 1 | 애플리케이션 오류 |
| 126 | 명령은 있으나 실행 불가 |
| 127 | 명령을 찾을 수 없음 |
| 137 | SIGKILL로 종료, 메모리 부족인 경우가 많음 |
| 143 | SIGTERM으로 종료 |

```demo
debug-order-ckad
```

## 출력 다듬기

```bash
kubectl get pods --sort-by=.status.startTime
kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
kubectl get pods --field-selector=status.phase=Pending -A
kubectl get pod NAME -o jsonpath='{.status.containerStatuses[*].restartCount}'
```

- "Pending Pod 이름을 모두 파일에 적어라" 같은 과제에 이런 형식이 쓰인다.
- 파일을 쓴 뒤 `cat`으로 확인한다. 빈 파일은 점수가 없다.

## 응답하지 않는 Service 디버깅

1. Pod가 `Running`이고 ready인가?
2. `kubectl get endpointslices -l kubernetes.io/service-name=NAME`에 주소가 있는가?
3. Service의 `selector`와 Pod 레이블이 일치하는가?
4. `targetPort`가 프로세스가 수신하는 포트인가?
5. 임시 Pod에서 Pod IP로 보낸 요청은 되는가?
6. NetworkPolicy가 트래픽을 막고 있는가?

```bash
kubectl get svc web -o jsonpath='{.spec.selector} {.spec.ports}'
kubectl get pods -l app=web -o wide
```

- Pod IP는 응답하는데 Service가 안 되면 Service 정의가 문제다.
- Pod IP도 응답하지 않으면 애플리케이션, 포트, 정책이 문제다.

## 정리와 직접 해보기

- 바깥에서 안으로 좁힌다. 상태, 이벤트, 로그, 그다음 셸이나 디버그 컨테이너 순이다.
- `kubectl logs`는 stdout·stderr를 읽고, `--previous`는 죽은 이전 인스턴스를 읽는다.
- `kubectl top`은 현재 CPU·메모리를 보여주며 메트릭 API(Metrics Server)가 필요하다.
- `kubectl debug`는 실행 중인 Pod에 임시 컨테이너를 붙인다. 셸이 없는 이미지에 유용하다.
- 이벤트는 제한된 시간만 보관되므로 일찍 읽는다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Debug Running Pods", "kubectl Quick Reference".

**과제 1.** Pod `crash`가 계속 재시작한다. 이전 로그를 `/tmp/crash.log`에 저장하고 명령을 고쳐라.

```bash
kubectl run crash --image=busybox:1.37 -- sh -c "echo missing config; exit 1"
kubectl logs crash --previous > /tmp/crash.log
kubectl get pod crash -o yaml > crash.yaml
kubectl delete pod crash
# args를 ["sh","-c","echo ok; sleep 3600"]으로 수정
kubectl apply -f crash.yaml
kubectl get pod crash        # Running
```

**과제 2.** `prod` 네임스페이스에서 CPU를 가장 많이 쓰는 Pod 이름을 `/tmp/top.txt`에 적어라.

```bash
kubectl top pods -n prod --sort-by=cpu --no-headers | head -1 | awk '{print $1}' > /tmp/top.txt
cat /tmp/top.txt
```

**과제 3.** distroless 컨테이너에는 셸이 없다. 프로세스를 확인하라.

```bash
kubectl debug -it api --image=busybox:1.37 --target=api -- sh
# 안에서: ps
# 확인
kubectl get pod api -o jsonpath='{.spec.ephemeralContainers[*].name}'
```

**과제 4.** `prod` 네임스페이스에서 재시작한 Pod의 이름과 재시작 횟수를 `/tmp/restarts.txt`에 적어라.

```bash
kubectl get pods -n prod --no-headers \
  -o custom-columns=NAME:.metadata.name,R:.status.containerStatuses[0].restartCount \
  | awk '$2 > 0' > /tmp/restarts.txt
cat /tmp/restarts.txt
```

### 로그가 비어 있을 때

- 컨테이너가 시작하지 못했다면 이벤트를 읽는다.
- 애플리케이션이 파일에 로그를 쓰면 파일을 읽거나 사이드카를 붙인다.
- 다른 컨테이너를 보고 있다면 `-c`를 붙인다.
- 방금 재시작했다면 `--previous`를 붙인다.

### 📖 용어

- **이벤트** : 객체에 일어난 일을 잠시 기록한 것.
- **종료 코드** : 프로세스가 끝날 때 돌려주는 숫자. 0이 성공이다.
- **Metrics Server** : `kubectl top`에 데이터를 제공하는 구성 요소.
- **임시 컨테이너** : 디버깅을 위해 실행 중인 Pod에 붙이는 컨테이너.
- **포트 포워딩** : API 서버를 거쳐 로컬 포트를 Pod에 연결하는 것.
- **OOMKilled** : 허용량보다 많은 메모리를 써서 컨테이너가 중단된 상태.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 컨테이너가 죽고 재시작됐다. 죽은 인스턴스의 출력을 보는 명령은?

A) `kubectl logs NAME --previous`  
B) `kubectl logs NAME --since=0s`  
C) `kubectl describe pod NAME --logs`  
D) `kubectl exec NAME -- cat /dev/stdout`  

**정답: A**  
해설: `--previous`는 이전 컨테이너 인스턴스의 로그를 돌려준다.

---

**문제 2.** `kubectl top pods`가 동작하려면 무엇이 있어야 하는가?

A) Ingress 컨트롤러  
B) 노드 사용량이 담긴 etcd 스냅샷을 주기적으로 저장하는 CronJob  
C) 로깅 사이드카  
D) 메트릭 API를 제공하는 Metrics Server  

**정답: D**  
해설: `top`은 메트릭 API를 읽으며, 보통 Metrics Server가 제공한다.

---

**문제 3.** 셸이 없는 이미지의 실행 중인 Pod를 조사해야 한다. 가장 알맞은 것은?

A) `kubectl exec -it NAME -c CONTAINER -- bash --install-if-missing --image=busybox`  
B) `kubectl attach NAME --shell`  
C) `kubectl debug -it NAME --image=busybox --target=CONTAINER`  
D) `kubectl cp NAME:/bin/sh .`  

**정답: C**  
해설: 임시 디버그 컨테이너는 도구를 직접 들고 Pod에 들어간다.

---

**문제 4.** Pod가 `Pending`이다. 가장 먼저 볼 것은?

A) `kubectl logs`  
B) `kubectl describe pod`와 이벤트  
C) 컨테이너에 `kubectl exec`  
D) `kubectl top pod`  

**정답: B**  
해설: 컨테이너가 시작하지 않았으므로 로그도 프로세스도 없다. 스케줄되지 않은 이유는 이벤트에 있다.

---

**문제 5.** 컨테이너의 마지막 상태 이유가 `OOMKilled`다. 알맞은 조치는?

A) liveness 프로브의 `periodSeconds`를 늘려 컨테이너를 덜 자주 검사한다  
B) toleration을 추가한다  
C) 메모리 제한을 올리거나 애플리케이션의 메모리 사용을 줄인다  
D) `imagePullPolicy`를 `Always`로 바꾼다  

**정답: C**  
해설: `OOMKilled`는 메모리 제한을 넘었거나 노드의 메모리가 부족했다는 뜻이다.
