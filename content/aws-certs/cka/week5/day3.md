<!-- layout: steps -->
# Day 3 - 모니터링과 컨테이너 로그

오늘은 kubectl top과 로그, 그리고 로그가 없을 때 이유를 찾는 법을 본다.

## 1. 리소스 모니터링

- metrics-server가 각 kubelet에서 사용량을 모아 집계 API `metrics.k8s.io`로 노출한다.
- Horizontal Pod Autoscaler와 `kubectl top`이 모두 여기에 의존한다.
- kubeadm 클러스터에는 기본 설치되어 있지 않다.
- 이력, 대시보드, 알림은 Kubernetes 자체에 없는 전체 모니터링 파이프라인이 필요하다.

```bash
kubectl top nodes
kubectl top pods -A --sort-by=cpu
kubectl top pods -n shop --sort-by=memory
kubectl top pod api-7d9 -n shop --containers
kubectl top pods -A -l app=web
```

| `kubectl top` 오류 | 확인 |
|---|---|
| Metrics API not available | `kubectl get apiservices`에서 `v1beta1.metrics.k8s.io` |
| metrics-server Pod가 준비 안 됨 | `kubectl logs -n kube-system deploy/metrics-server` |
| kubelet 대상 인증서 오류 | kubelet 서빙 인증서 설정 |

<!-- more -->
> 💡 버려도 되는 실습 환경이라면 metrics-server의 `--kubelet-insecure-tls`로 kubelet 인증서 검증을 건너뛸 수 있다. 운영 해법으로 쓰지 않는다.
<!-- /more -->

## 2. 로그는 어디서 오는가

- 런타임이 컨테이너의 stdout·stderr를 노드 파일에 저장한다. `/var/log/pods`에 있고 `/var/log/containers`에 링크된다.
- kubelet이 로테이션한다. 기본값은 `containerLogMaxSize` 10Mi, `containerLogMaxFiles` 5다.
- `kubectl logs`는 최신 로그 파일만 반환하므로 로테이션된 과거 데이터는 안 보인다.
- Pod를 지우면 로그도 사라지므로 중앙 수집에는 노드 에이전트나 사이드카가 필요하다.

## 3. 외워 둘 플래그

```bash
kubectl logs web                          # 단일 컨테이너
kubectl logs web -c app                   # 컨테이너 지정
kubectl logs web --all-containers=true --prefix
kubectl logs web -c app --previous        # 죽은 인스턴스
kubectl logs web --tail=50 --since=10m
kubectl logs -f deploy/web
kubectl logs -l app=web --tail=20
```

- 컨테이너가 여러 개인데 `-c`를 안 주면 기본 컨테이너가 선택되어 원하는 것이 아닐 수 있다.
- init 컨테이너도 `-c`로 고른다.

```check
q: 죽은 직전 컨테이너의 로그를 보는 플래그는?
- f
+ --previous
- -tail
why: 직전 인스턴스의 로그를 보여 줍니다.
```

## 4. 파일에 로그를 쓰는 앱

파일에만 로그를 쓰는 컨테이너는 `kubectl logs`에 아무것도 안 나온다. 스트리밍 사이드카로 해결한다.

`restartPolicy: Always`를 가진 init 컨테이너가 네이티브 사이드카다. 앱보다 먼저 시작해 계속 실행된다.

```demo
log-sidecar-cka
```

<!-- more -->
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: counter
spec:
  initContainers:
  - name: tail
    image: busybox:1.28
    restartPolicy: Always
    command: ['sh', '-c', 'tail -n+1 -F /var/log/app.log']
    volumeMounts:
    - {name: logs, mountPath: /var/log}
  containers:
  - name: app
    image: busybox:1.28
    command: ['sh', '-c', 'i=0; while true; do echo "$i"; i=$((i+1)); sleep 1; done >> /var/log/app.log']
    volumeMounts:
    - {name: logs, mountPath: /var/log}
  volumes:
  - name: logs
    emptyDir: {}
```
<!-- /more -->

## 5. 로그가 없을 때

```bash
kubectl describe pod web
kubectl events --for pod/web
kubectl get events -n shop --sort-by=.lastTimestamp
kubectl get pod web -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'
```

| 상태 | 흔한 원인 |
|---|---|
| `ImagePullBackOff` | 이미지 이름·태그 오류, 레지스트리 자격 증명 누락 |
| `CreateContainerConfigError` | 참조한 ConfigMap이나 Secret이 없음 |
| `CrashLoopBackOff` | 컨테이너가 시작과 종료를 반복 |
| `Pending` | 스케줄 문제: 자원, 테인트, 셀렉터, 바인딩 안 된 PVC |
| 오래 `ContainerCreating` | 볼륨 마운트나 CNI 문제 |

| 종료 코드·사유 | 뜻 |
|---|---|
| `OOMKilled`, 137 | 메모리 limit 초과 또는 노드 메모리 압박 |
| OOM 없는 137 | SIGKILL로 종료. 예: liveness 프로브 실패 후 |
| 143 | SIGTERM으로 종료 |
| 127 | 명령을 찾을 수 없음 |
| 1 | 애플리케이션 오류. 로그를 읽는다 |

```demo
logs-or-events-cka
```

```check
q: 종료 코드 127의 뜻은?
- 메모리 초과
+ 명령을 찾을 수 없음
- SIGTERM
why: 143이 SIGTERM, 137이 SIGKILL입니다.
```

## 6. 실행 중인 Pod 들여다보기

```bash
kubectl exec -it web -c app -- sh
kubectl debug -it web --image=busybox:1.28 --target=app
kubectl debug web --copy-to=web-dbg --set-image=*=ubuntu
kubectl cp web:/var/log/app.log ./app.log
```

- 이미지에 셸이 없으면 임시(ephemeral) 디버그 컨테이너를 쓴다.
- `--copy-to`는 원본을 건드리지 않고 바꿔 볼 수 있는 복사본을 만든다.

## 7. 채점용 결과 파일

출력 결과를 파일로 요구하는 과제가 많고, 여기서 작은 실수로 점수를 잃는다.

| 요구 | 명령 아이디어 |
|---|---|
| 이름만 | `--no-headers`와 `awk '{print $1}'`, 또는 `-o name` |
| 특정 필드로 정렬 | `get`은 `--sort-by=.status.startTime`, `top`은 `--sort-by=cpu` |
| 일치하는 줄만 | `grep PATTERN`, 대소문자 무시는 `-i` |
| 일치 개수 | `grep -c PATTERN` |

- `-o name`은 `pod/web` 형태를 출력하므로 과제가 순수 이름을 원하는지 확인한다.
- `>`로 파일을 만들고, `>>`는 과제가 이어쓰기를 요구할 때만 쓴다.
- 과제를 떠나기 전에 `cat`으로 파일을 연다.

## 정리와 직접 해보기

- `kubectl top`은 metrics-server가 필요하다. `metrics.k8s.io` API는 현재 CPU·메모리만 주고 이력은 없다.
- `kubectl logs`는 stdout·stderr를 읽는다. `--previous`는 죽은 직전 인스턴스의 로그를 보여준다.
- 컨테이너가 시작조차 못 해 로그가 없으면 `kubectl describe pod`와 이벤트가 이유를 알려준다.
- 종료 사유와 종료 코드로 애플리케이션 오류인지 시스템이 죽였는지 구분한다.
- 시험은 결과를 파일에 쓰라고 자주 하므로 정렬과 필터를 연습한다.

<!-- more -->
허용 문서: `kubernetes.io/docs/concepts/cluster-administration/logging/`, `kubernetes.io/docs/tasks/debug/debug-cluster/resource-usage-monitoring/`, `kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/`.

### 과제 1. 가장 무거운 Pod 찾기

`batch` 네임스페이스에서 `app=worker` 레이블 Pod 중 CPU를 가장 많이 쓰는 Pod 이름을 `/tmp/top.txt`에 써라.

풀이:

```bash
kubectl top pods -n batch -l app=worker --sort-by=cpu --no-headers | head -n 1 | awk '{print $1}' > /tmp/top.txt
```

확인:

```bash
cat /tmp/top.txt
```

### 과제 2. 오류 줄 추출

`shop`의 Pod `api`, 컨테이너 `app`에서 `ERROR`가 든 줄을 모두 `/tmp/api-errors.log`에 저장하라.

풀이:

```bash
kubectl logs api -n shop -c app | grep ERROR > /tmp/api-errors.log
```

확인:

```bash
wc -l /tmp/api-errors.log
```

### 과제 3. 크래시 루프 진단

Pod `cart`가 `CrashLoopBackOff`다. 직전 로그와 종료 코드를 기록하라.

풀이:

```bash
kubectl logs cart --previous > /tmp/cart-prev.log
kubectl get pod cart -o jsonpath='{.status.containerStatuses[0].lastState.terminated.exitCode}'
kubectl describe pod cart
```

확인:

```bash
tail -n 5 /tmp/cart-prev.log
```

- **metrics-server** : 현재 리소스 사용량을 메모리에 모으는 가벼운 수집기.
- **집계 API** : 메인 API 서버 뒤의 확장 서버가 제공하는 API.
- **stdout/stderr** : 컨테이너 로그가 담는 두 출력 스트림.
- **로그 로테이션** : 가득 찬 로그 파일을 닫고 새 파일을 여는 것.
- **사이드카** : 주 컨테이너 옆에서 돕는 보조 컨테이너.
- **임시 컨테이너** : 디버깅하려고 실행 중인 Pod에 추가하는 일시적 컨테이너.
- **종료 코드** : 프로세스가 끝날 때 돌려주는 숫자.
- **CrashLoopBackOff** : 반복 재시작 사이에 대기하는 상태.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `kubectl top nodes`가 Metrics API를 사용할 수 없다고 한다. 가장 유력한 이유는?

A) kube-scheduler가 메트릭을 게시하도록 설정되지 않았다  
B) 모든 노드를 먼저 drain한 뒤 다시 uncordon해야 한다  
C) 노드의 Pod들이 리소스 requests를 선언하지 않았다  
D) 클러스터에 metrics-server가 없거나 정상이 아니다  

**정답: D**  
해설: `kubectl top`은 metrics-server가 제공하는 `metrics.k8s.io` API를 읽는다. requests는 비율 기반 오토스케일링에 필요할 뿐 `top`에는 필요 없고, 스케줄러나 drain은 무관하다.

---

**문제 2.** 컨테이너가 계속 죽는데 방금 죽은 인스턴스의 출력을 보고 싶다. 맞는 명령은?

A) `kubectl logs web -f --since=1h`  
B) `kubectl logs web --previous`  
C) `kubectl describe pod web --previous`  
D) `kubectl exec web -- cat /var/log/previous`  

**정답: B**  
해설: `--previous`는 마지막으로 종료된 인스턴스의 로그를 준다. `describe`에는 이 플래그가 없고, 현재 컨테이너를 따라가면 새 인스턴스만 보인다.

---

**문제 3.** Pod가 `CreateContainerConfigError`에 멈췄다. 먼저 확인할 것은?

A) 노드에 Pod를 위한 할당 가능 CPU가 충분한지  
B) Service 셀렉터가 Pod 레이블과 일치하는지  
C) Pod가 참조하는 ConfigMap이나 Secret이 존재하는지  
D) CNI 플러그인이 노드에 주소를 할당했는지  

**정답: C**  
해설: 이 상태는 kubelet이 컨테이너 설정을 만들지 못한 것으로, 대개 ConfigMap·Secret·키 누락이다. CPU 부족이면 `Pending`이 되고, Service는 컨테이너 생성에 영향이 없다.

---

**문제 4.** 애플리케이션이 로그를 컨테이너 안 `/var/log/app.log`에만 쓴다. 앱을 고치지 않고 `kubectl logs`에 보이게 하려면?

A) 공유 볼륨의 파일을 자기 stdout으로 tail하는 사이드카를 추가한다  
B) kubelet 설정에서 `containerLogMaxFiles` 값을 더 크게 한다  
C) metrics-server를 설치해 노드에서 로그 파일을 수집하게 한다  
D) Pod 템플릿에 `logs=stdout` 어노테이션을 추가한다  

**정답: A**  
해설: `kubectl logs`는 stdout·stderr만 보므로 파일을 스트리밍하는 사이드카가 필요하다. 로테이션 설정과 metrics-server는 컨테이너 안 파일을 읽지 않고, 그런 어노테이션은 없다.

---

**문제 5.** 컨테이너 마지막 상태가 `OOMKilled`, 종료 코드 137이다. 무슨 뜻인가?

A) 이미지의 실행 명령이 컨테이너 안에 없다  
B) 허용된 메모리를 다 써서 프로세스가 강제 종료되었다  
C) 애플리케이션이 설정을 읽은 뒤 일반 오류를 반환했다  
D) readiness 프로브가 실패해 Pod가 Service 엔드포인트에서 빠졌다  

**정답: B**  
해설: 137은 128에 SIGKILL을 더한 값이고 `OOMKilled`는 메모리를 가리킨다. 명령이 없으면 127, 일반 오류는 보통 1이며, readiness 실패는 컨테이너를 죽이지 않는다.
