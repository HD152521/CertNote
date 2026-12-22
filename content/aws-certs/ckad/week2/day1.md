<!-- layout: steps -->
# Day 1 - 배포 전략: 롤링 업데이트, 블루/그린, 카나리

오늘은 Deployment 를 업데이트하는 방식과 롤아웃을 확인·되돌리는 명령, 블루/그린과 카나리를 본다.

## 롤링 업데이트

```yaml
spec:
  replicas: 4
  minReadySeconds: 5
  revisionHistoryLimit: 10
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
```

| 필드 | 의미 |
|---|---|
| `maxSurge` | `replicas`를 넘어 추가할 수 있는 Pod 수(비율은 올림) |
| `maxUnavailable` | 사용 불가여도 되는 Pod 수(비율은 내림) |
| `minReadySeconds` | 새 Pod가 available로 인정되기까지 ready를 유지해야 하는 시간 |
| `progressDeadlineSeconds` | 멈춘 롤아웃을 실패로 보고하는 시점(기본 600) |

- `maxSurge: 1, maxUnavailable: 0`은 업데이트 중에도 용량을 온전히 유지한다.
- `maxSurge`와 `maxUnavailable`을 둘 다 0으로 둘 수 없다.
- `Recreate`는 기존 Pod를 모두 멈춘 뒤 새 Pod를 띄운다. 중단이 생기지만 두 버전이 함께 돌지 않는다.
- 롤아웃은 새 Pod가 ready가 되어야 성공하므로, readiness 프로브가 안전장치다.

```demo
rolling-surge-ckad
```

```check
q: 복제본 4개인 Deployment 가 업데이트 중에도 available Pod 4개를 지키려면?
- maxSurge: 0, maxUnavailable: 1
+ maxSurge: 1, maxUnavailable: 0
- Recreate
why: 사용 불가 0이 용량을 지키고 추가 Pod 1개가 진행을 만듭니다. 둘 다 0이면 거부됩니다.
```

## 롤아웃 운영

```bash
kubectl set image deployment/web nginx=nginx:1.29
kubectl rollout status deployment/web
kubectl rollout history deployment/web
kubectl rollout history deployment/web --revision=2
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=1
kubectl rollout restart deployment/web
kubectl rollout pause deployment/web
kubectl rollout resume deployment/web
```

- `set image`는 `컨테이너이름=이미지` 형식이다. 컨테이너 이름은 `kubectl get deploy web -o yaml`로 확인한다.
- `pause`로 여러 변경을 모은 뒤 한 번에 롤아웃할 수 있다.
- `restart`는 같은 템플릿으로 Pod를 모두 교체한다. 환경 변수로 쓰는 Secret을 다시 읽게 할 때 유용하다.
- 변경 이유는 `kubectl annotate deployment web kubernetes.io/change-cause="..."`로 남긴다.

## 블루/그린

두 Deployment(`version: blue`, `version: green`)가 동시에 존재하고, Service 셀렉터가 트래픽을 받을 쪽을 정한다.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
    version: blue
  ports:
  - port: 80
    targetPort: 80
```

```bash
kubectl patch service web -p '{"spec":{"selector":{"version":"green"}}}'
```

- 전환과 되돌리기가 즉시 되지만 용량이 두 배 필요하다.
- 전환하기 전에 별도의 미리보기 Service로 green을 시험한다.

```check
q: 블루/그린에서 트래픽을 새 버전으로 옮기는 방법은?
- maxSurge 를 100% 로 올린다
+ Service 셀렉터를 green 으로 바꾼다
- Service 를 지우고 Pod 를 다시 만든다
why: 엔드포인트가 될 Pod 는 셀렉터가 정하므로 바꾸는 즉시 전환됩니다.
```

## 카나리

Service가 공통 레이블만 선택하므로 두 Deployment 모두 트래픽을 받는다.

```bash
kubectl create deployment web-stable --image=nginx:1.28 --replicas=9
kubectl create deployment web-canary --image=nginx:1.29 --replicas=1
```

Deployment 객체의 레이블은 Pod에 전달되지 않는다. 두 매니페스트의 `spec.template.metadata.labels`에 공통 레이블을 넣어야 한다.

```yaml
  template:
    metadata:
      labels:
        app: web-canary
        tier: web
```

- stable 9개와 canary 1개면 연결의 약 10%가 카나리로 간다.
- 정확한 비율 라우팅은 Service만으로 안 되며, Gateway API의 라우트 가중치 같은 기능이 필요하다.

| 전략 | 중단 | 추가 용량 | 되돌리기 |
|---|---|---|---|
| Recreate | 있음 | 없음 | 예전 버전 재배포 |
| Rolling | 없음 | 적음 | `rollout undo` |
| 블루/그린 | 없음 | 두 배 | 셀렉터를 되돌림 |
| 카나리 | 없음 | 적음 | 카나리 삭제 또는 0으로 축소 |

## 롤링 업데이트에서 일어나는 일

`replicas: 4`, `maxSurge: 1`, `maxUnavailable: 1`이라면 다음과 같다.

1. Deployment가 새 ReplicaSet을 만든다.
2. Pod는 최대 5개까지 돌 수 있고, available은 최소 3개를 유지해야 한다.
3. 새 Pod가 ready가 되는 만큼 새 것을 늘리고 예전 것을 줄인다.
4. 예전 ReplicaSet은 복제본 0으로 남아 되돌릴 수 있다.

```bash
kubectl get rs -l app=web
kubectl rollout status deploy/web --timeout=60s
```

- 진행 기한이나 타임아웃을 넘기면 `rollout status`는 0이 아닌 코드로 끝난다.
- `kubectl rollout undo`는 제자리에서 고친 ConfigMap처럼 Pod 템플릿 밖의 객체는 되돌리지 않는다.
- 롤아웃 중에 스케일하면 예전과 새 ReplicaSet에 비율대로 나뉜다.

## 조건에 맞춰 고르기

| 문제 표현 | 선택 |
|---|---|
| "중단 없이 점진적으로 교체" | `maxUnavailable: 0`인 롤링 업데이트 |
| "두 버전이 공존하면 안 됨" | `Recreate` |
| "트래픽을 한 번에 바꾸고 되돌릴 수 있게" | 블루/그린 |
| "트래픽 일부만 새 버전으로" | 카나리 |
| "추가 Pod를 만들면 안 됨" | `maxSurge: 0`, `maxUnavailable`은 0보다 크게 |

- 블루/그린·카나리 과제는 전후에 `kubectl get svc web -o jsonpath='{.spec.selector}'`로 셀렉터를 확인한다.

```demo
strategy-pick-ckad
```

## 문제가 요구하는 증거 남기기

```bash
kubectl rollout history deploy/web > /tmp/history.txt
kubectl get deploy web -o jsonpath='{.spec.strategy}' > /tmp/strategy.json
kubectl get rs -l app=web -o wide
```

- 리비전 번호는 서로 다른 Pod 템플릿마다 하나다. 롤백하면 예전 ReplicaSet을 다시 쓰며 새 번호를 받는다.
- `history`에 change cause가 없으면 어노테이션을 넣은 적이 없는 것이며, 롤백에는 영향이 없다.
- 문제를 다시 읽는다. 직전 리비전을 요구하기도 하고 `--to-revision`으로 특정 번호를 요구하기도 한다.

## 정리와 직접 해보기

- Deployment의 내장 전략은 `RollingUpdate`(기본)와 `Recreate`다.
- `maxSurge`와 `maxUnavailable`의 기본값은 둘 다 25%이며 롤아웃 속도를 조절한다.
- 롤아웃 확인과 되돌리기는 `kubectl rollout status`, `history`, `undo` 세 명령으로 한다.
- 블루/그린은 두 Deployment 사이에서 Service 셀렉터를 바꾼다.
- 카나리는 같은 Service 뒤에 작은 두 번째 Deployment를 둔다. 트래픽 비율은 Pod 수를 따른다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Deployments".

**과제 1.** 사용 불가 Pod 없이 `web`을 `nginx:1.29`로 올린 뒤 롤백하라.

```bash
kubectl create deployment web --image=nginx:1.28 --replicas=4
kubectl patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deploy/web nginx=nginx:1.29
kubectl rollout status deploy/web
kubectl rollout undo deploy/web
# 확인
kubectl get deploy web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

**과제 2.** `tier=web`을 선택하는 Service `shop` 뒤에 10% 카나리를 구성하라.

```bash
kubectl create deployment stable --image=nginx:1.28 --replicas=9 --dry-run=client -o yaml > stable.yaml
kubectl create deployment canary --image=nginx:1.29 --replicas=1 --dry-run=client -o yaml > canary.yaml
# 두 파일의 spec.template.metadata.labels에 "tier: web" 추가
kubectl apply -f stable.yaml -f canary.yaml
kubectl create service clusterip shop --tcp=80:80
kubectl set selector service shop tier=web
# 확인
kubectl get endpointslices -l kubernetes.io/service-name=shop
```

**과제 3.** 롤아웃이 멈췄다. 진단하라.

```bash
kubectl rollout status deploy/web
kubectl get rs,pods -l app=web
kubectl describe pod POD_NAME
kubectl rollout undo deploy/web
```

**과제 4.** Service `pay` 뒤의 Deployment `blue`와 `green`으로 블루/그린 전환을 하라.

```bash
kubectl create deployment blue --image=nginx:1.28 --replicas=2
kubectl create deployment green --image=nginx:1.29 --replicas=2
kubectl expose deployment blue --name=pay --port=80
# the selector is app=blue
kubectl rollout status deployment/green
kubectl set selector service pay app=green
kubectl get endpointslices -l kubernetes.io/service-name=pay -o wide
```

### 트래픽이 옮겨졌는지 확인

- 엔드포인트 주소를 `kubectl get pods -l app=green -o wide`와 비교한다.
- 임시 Pod에서 요청을 보내 응답 헤더나 페이지를 읽는다.
- 문제가 지우라고 할 때까지 예전 Deployment를 남겨 두면 셀렉터 하나만 바꿔 되돌릴 수 있다.

### 📖 용어

- **롤아웃** : Deployment가 한 Pod 템플릿에서 다른 템플릿으로 옮겨 가는 과정.
- **리비전** : ReplicaSet에 보관된 Pod 템플릿의 한 버전.
- **maxSurge** : 업데이트가 추가로 만들 수 있는 Pod 수.
- **maxUnavailable** : 업데이트 중 빠져도 되는 Pod 수.
- **블루/그린** : 온전한 환경 두 벌을 두고 트래픽을 즉시 전환하는 방식.
- **카나리** : 새 버전을 적은 비율의 트래픽에 먼저 노출하는 방식.
- **셀렉터** : Service가 Pod를 고를 때 쓰는 레이블 조건.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 복제본 4개인 Deployment가 업데이트 중에도 available Pod가 4개 아래로 내려가면 안 된다. 알맞은 설정은?

A) `maxSurge: 0, maxUnavailable: 1`  
B) `maxSurge: 1, maxUnavailable: 0`  
C) `strategy.type: Recreate`  
D) `maxSurge: 0, maxUnavailable: 0`  

**정답: B**  
해설: 사용 불가 0이 용량을 지키고, 추가 Pod 1개가 업데이트를 진행시킨다. 둘 다 0이면 거부된다.

---

**문제 2.** 롤아웃 중 새 이미지가 계속 죽는다. 이전 버전으로 되돌리는 명령은?

A) `kubectl rollout restart deployment/web`  
B) `kubectl rollout resume deployment/web`  
C) `kubectl delete rs --all`  
D) `kubectl rollout undo deployment/web`  

**정답: D**  
해설: `undo`는 이전 리비전으로 돌아간다. `restart`는 현재의 고장 난 템플릿으로 Pod만 다시 만든다.

---

**문제 3.** 블루/그린 배포에서 트래픽을 새 버전으로 옮기는 방법은?

A) Service 셀렉터를 green 레이블로 바꾼다  
B) blue Deployment를 두 배로 늘린다  
C) `maxSurge: 100%`를 설정한다  
D) Service를 지우고 Pod를 다시 만든다  

**정답: A**  
해설: 어떤 Pod가 엔드포인트인지는 셀렉터가 정하므로, 바꾸는 즉시 트래픽이 전환된다.

---

**문제 4.** Service가 `tier=web`을 선택한다. stable 18개, canary 2개면 카나리로 가는 비율은 대략?

A) 2%  
B) 50%  
C) 10%  
D) 18%  

**정답: C**  
해설: 연결은 ready 엔드포인트에 나뉘므로 20개 중 2개, 약 10%다.

---

**문제 5.** `Recreate` 전략이 알맞은 경우는?

A) 업데이트 내내 모든 요청을 처리해야 해서 중단이 조금도 허용되지 않을 때  
B) 예전 버전과 새 버전이 동시에 실행되면 안 될 때  
C) 카나리 시험이 필요할 때  
D) 두 Service가 Pod를 공유할 때  

**정답: B**  
해설: `Recreate`는 기존 Pod를 모두 종료한 뒤 새 Pod를 만든다. 버전 혼재를 피하는 대신 중단을 감수한다.
