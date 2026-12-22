<!-- layout: steps -->
# Day 5 - 2주차 복습: 배포와 관측

오늘은 2주차를 복습한다. 롤아웃, 릴리스, 패키징, 프로브, 디버깅이 한 시나리오에서 어떻게 이어지는지 본다.

## 한 장 정리

### 릴리스 전략

| 전략 | 방법 | 되돌리기 |
|---|---|---|
| 롤링 업데이트 | `kubectl set image` | `kubectl rollout undo` |
| Recreate | `strategy.type: Recreate` | `kubectl rollout undo` |
| 블루/그린 | Service 셀렉터 변경 | 다시 바꿈 |
| 카나리 | 공통 Pod 레이블을 가진 두 번째 Deployment | 카나리를 0으로 |

### Helm과 Kustomize

| 필요한 것 | 명령 |
|---|---|
| 설치 | `helm install NAME CHART -n NS` |
| 값 변경 | `helm upgrade NAME CHART --reuse-values --set k=v` |
| 기록과 되돌리기 | `helm history NAME`, `helm rollback NAME N` |
| overlay 미리보기 | `kubectl kustomize DIR` |
| overlay 적용 | `kubectl apply -k DIR` |

### 프로브와 API

| 항목 | 기억할 것 |
|---|---|
| readiness 실패 | unready, 재시작 없음 |
| liveness 실패 | 재시작 |
| startup 프로브 | 성공할 때까지 다른 프로브를 멈춤 |
| 제거된 API | `apiVersion`을 바꾸고 필드 구조도 확인 |

### 디버깅 명령

| 질문 | 명령 |
|---|---|
| 왜 스케줄·시작이 안 되나? | `kubectl describe pod` |
| 앱이 무엇을 출력했나? | `kubectl logs [--previous] [-c]` |
| 누가 가장 많이 쓰나? | `kubectl top pods --sort-by=cpu` |
| 이미지에 셸이 없으면? | `kubectl debug -it --target` |

```check
q: Helm 으로 배포한 릴리스가 고장 났다. 되돌리는 방법은?
- Deployment 를 직접 고친다
+ helm history 로 확인하고 helm rollback
- Pod 를 모두 삭제한다
why: 릴리스 기록을 정확히 유지하려면 Helm 으로 되돌립니다.
```

## 과제마다 지킬 절차

1. 문제에 적힌 컨텍스트와 네임스페이스로 맞춘다.
2. 바꾸기 전에 현재 객체를 본다.
3. 명령형 명령이나 작은 YAML 수정으로 바꾼다.
4. 결과를 확인하고 넘어간다. 오래 걸리는 문제는 표시해 두고 나중에 돌아온다.

```bash
kubectl get all -n NS
kubectl get deploy NAME -n NS -o yaml
kubectl rollout status deploy/NAME -n NS
```

## 다시 볼 만한 함정

| 함정 | 사실 |
|---|---|
| "readiness 실패는 컨테이너를 재시작한다" | Pod를 엔드포인트에서 뺄 뿐이다 |
| "`rollout restart`는 롤백한다" | 현재 템플릿으로 Pod를 다시 만든다 |
| "`helm upgrade`는 예전 `--set` 값을 항상 유지한다" | `--reuse-values`나 values 파일을 쓴다 |
| "카나리 비율은 Service에 설정한다" | ready Pod 비율을 따른다 |
| "`kubectl top`은 이력을 보여준다" | 현재 값을 보여준다 |
| "이벤트는 영구히 남는다" | 일정 시간이 지나면 사라진다 |

```demo
review-trap-pick-ckad
```

## 시나리오 풀이

업데이트 뒤에 릴리스가 고장 났다는 보고가 왔다면 다음 순서가 안전하다.

1. `kubectl get deploy,rs,pods -n NS`로 어느 ReplicaSet이 실패하는지 본다.
2. 실패한 Pod 하나에 `kubectl describe pod`와 `kubectl logs`를 실행한다.
3. 이미지나 설정이 잘못됐고 문제가 허용하면 `kubectl rollout undo`.
4. Helm 릴리스라면 객체를 손으로 고치지 말고 `helm history`와 `helm rollback`을 써서 릴리스 기록을 정확히 유지한다.
5. `kubectl rollout status`와 임시 Pod의 HTTP 요청으로 확인한다.

```bash
kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- wget -qO- http://web.NS.svc.cluster.local
```

```demo
broken-release-ckad
```

## 외워 둘 명령 플래그

| 플래그 | 효과 |
|---|---|
| `--previous` | 이전 컨테이너 인스턴스의 로그 |
| `--containers` | `top pod`에서 컨테이너별 사용량 |
| `--to-revision` | `rollout undo`에서 리비전 지정 |
| `--reuse-values` | `helm upgrade`에서 이전 덮어쓴 값 유지 |
| `--copy-to` | Pod 복사본을 디버깅 |
| `-k` | 디렉터리를 Kustomization으로 처리 |

## 정리와 직접 해보기

- 롤아웃: `maxSurge`/`maxUnavailable`로 조절하고 `rollout status`로 확인하며 `rollout undo`로 되돌린다.
- 릴리스: 블루/그린은 셀렉터를 바꾸고, 카나리는 Service 하나를 Pod 비율로 나눈다.
- 패키징: Helm은 릴리스와 리비전을 관리하고, Kustomize는 순수 YAML에 덧입힌다.
- 상태 점검: startup·readiness·liveness 프로브는 실패했을 때의 효과가 각각 다르다.
- 디버깅: 상태, 이벤트, 로그, 그다음 exec나 `kubectl debug`.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Deployments", "Debug Running Pods"와 `helm.sh/docs`.

**과제 1.** `review` 네임스페이스의 Deployment `front`가 고장 난 이미지를 쓴다. 마지막으로 동작하던 버전을 복원하라.

```bash
kubectl create ns review
kubectl create deployment front -n review --image=nginx:1.28 --replicas=3
kubectl set image deploy/front -n review nginx=nginx:does-not-exist
kubectl rollout history deploy/front -n review
kubectl rollout undo deploy/front -n review
# 확인
kubectl rollout status deploy/front -n review
```

**과제 2.** `front`에 80 포트 readiness 프로브를 추가하고, 롤아웃을 일시 중지한 상태에서 이미지도 `nginx:1.29`로 바꿔라.

```bash
kubectl rollout pause deploy/front -n review
kubectl set image deploy/front -n review nginx=nginx:1.29
kubectl patch deploy front -n review -p '{"spec":{"template":{"spec":{"containers":[{"name":"nginx","readinessProbe":{"httpGet":{"path":"/","port":80}}}]}}}}'
kubectl rollout resume deploy/front -n review
kubectl rollout status deploy/front -n review
```

**과제 3.** 모든 `front` Pod의 로그를 각 줄에 Pod 이름을 붙여 `/tmp/front.log`에 저장하라.

```bash
kubectl logs -n review -l app=front --all-containers --prefix --tail=-1 > /tmp/front.log
wc -l /tmp/front.log
```

**과제 4.** Deployment `front`를 클러스터 안에 공개하고 응답을 확인하라.

```bash
kubectl expose deployment front -n review --port=80 --target-port=80
kubectl get endpointslices -n review -l kubernetes.io/service-name=front
kubectl run tmp -n review --rm -it --image=busybox:1.37 --restart=Never \
  -- wget -qO- http://front
```

### 다시 볼 것

- 롤아웃이 바로 떠오르지 않았다면 Day 1 과제 1을 노트 없이 다시 한다.
- Helm 플래그가 헷갈렸다면 `helm.sh/docs`에서 `upgrade`, `rollback`, `get values`를 한 번 검색한다.
- 프로브 필드가 헷갈렸다면 `kubectl explain pod.spec.containers.readinessProbe`를 실행한다.
- 연습이 끝나면 네임스페이스를 삭제한다. `kubectl delete ns review`

### 📖 용어

- **리비전** : 롤아웃이나 Helm 릴리스의 저장된 상태.
- **overlay** : base를 맞춤 변경하는 Kustomize 층.
- **ready Pod** : readiness 검사를 통과해 Service 트래픽을 받을 수 있는 Pod.
- **임시 컨테이너** : 살아 있는 Pod에 붙이는 일시적 디버깅 컨테이너.
- **deprecated** : 지금은 제공되지만 제거가 예정된 상태.
- **엔드포인트** : Service 뒤에 있는 Pod의 주소.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Deployment에 변경 세 가지를 하되 롤아웃은 한 번만 일으키려 한다. 방법은?

A) Deployment를 0으로 줄이고 세 번 수정한 뒤 다시 늘린다  
B) `kubectl rollout pause` 후 수정하고 `kubectl rollout resume`  
C) 변경할 때마다 ReplicaSet을 삭제한다  
D) `revisionHistoryLimit: 0`으로 설정한다  

**정답: B**  
해설: 일시 중지 중에는 템플릿 변경이 쌓이고, 재개하면 한 번에 롤아웃된다.

---

**문제 2.** 복제본 10개에 `maxSurge: 25%`다. 롤아웃 중 Pod는 최대 몇 개인가?

A) 10  
B) 12  
C) 13  
D) 15  

**정답: C**  
해설: 10의 25%는 2.5이고 surge는 올림해 3이므로 최대 13개다.

---

**문제 3.** 릴리스 `shop`에 Helm이 실제로 적용한 매니페스트를 보는 명령은?

A) `helm get manifest shop`  
B) `helm show chart shop`  
C) `helm search repo shop`  
D) `helm repo index shop`  

**정답: A**  
해설: `get manifest`는 설치된 릴리스의 렌더링된 객체를 출력한다.

---

**문제 4.** Kustomization에서 이미지 태그만 바꾸는 필드는?

A) `patchesImage`  
B) `tags`  
C) `generators`  
D) `images`  

**정답: D**  
해설: `images`는 `name`과 `newName` 또는 `newTag`를 받는다.

---

**문제 5.** liveness 프로브가 잘못된 포트를 가리킨다. 무엇이 보이는가?

A) 반복 재시작과 `Liveness probe failed` 이벤트  
B) 스케줄러가 프로브 포트에 접근하지 못해 Pod가 `Pending`에 머문다  
C) `ImagePullBackOff`  
D) Pod가 `Completed`  

**정답: A**  
해설: kubelet은 liveness에 실패한 컨테이너를 재시작하고 이벤트를 남긴다.

---

**문제 6.** 환경 변수로 쓰는 ConfigMap을 수정했는데 앱은 여전히 예전 값이다. Deployment에서 가장 빠른 해결책은?

A) `kubectl rollout undo`  
B) kubelet이 변수를 갱신할 때까지 기다린다  
C) `kubectl rollout restart deployment/NAME`  
D) ConfigMap을 삭제한다  

**정답: C**  
해설: 환경 변수는 컨테이너 시작 때 고정되므로 새 Pod가 필요하다.

---

**문제 7.** Pod `db`의 컨테이너별 CPU·메모리를 보는 명령은?

A) `kubectl describe pod db --usage`  
B) `kubectl top pod db --containers`  
C) `kubectl logs db --metrics`  
D) `kubectl get pod db -o metrics`  

**정답: B**  
해설: `kubectl top pod 이름 --containers`는 사용량을 컨테이너별로 나눠 보여준다.

---

**문제 8.** Pod가 `Running`이고 `1/1`인데 Service `web`에 ready 엔드포인트가 없다. 다음으로 확인할 것은?

A) Pod의 `imagePullPolicy`  
B) Deployment의 `revisionHistoryLimit`  
C) 노드의 커널 버전  
D) Service 셀렉터가 Pod 레이블과 일치하는지  

**정답: D**  
해설: Pod는 준비됐으므로, 아무것도 고르지 못하는 셀렉터가 유력한 원인이다.

---

**문제 9.** `networking.k8s.io/v1` Ingress에 대한 설명으로 옳은 것은?

A) `pathType`은 선택이며 쓰이지 않는다  
B) 백엔드는 `serviceName`·`servicePort` 필드로 바로 적고 `pathType`은 생략할 수 있다  
C) `pathType`이 필수이고 백엔드는 `service.name`과 `service.port`를 쓴다  
D) v1.22에서 제거되었다  

**정답: C**  
해설: `v1` API는 `pathType`을 요구하고 백엔드를 `service` 아래에 둔다. 제거된 것은 베타 버전이다.

---

**문제 10.** 일반 Service로 카나리가 요청의 약 25%를 받게 하는 가장 좋은 방법은?

A) 선택 레이블을 공유하는 stable Pod 3개와 canary Pod 1개를 둔다  
B) 카나리 Deployment에 `traffic-weight: 25` 어노테이션을 달고 Pod 수는 그대로 둔다  
C) 카나리에 `maxSurge: 25%`를 설정한다  
D) 카나리를 다른 네임스페이스에 둔다  

**정답: A**  
해설: Service는 ready 엔드포인트에 연결을 나누며 가중치 필드가 없으므로 Pod 비율이 곧 몫이 된다.
