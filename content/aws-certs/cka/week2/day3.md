<!-- layout: steps -->
# Day 3 - Deployment, 롤링 업데이트·롤백, 자가 치유

오늘은 Deployment의 롤링 업데이트와 롤백, 그리고 자가 치유가 어떻게 만들어지는지 본다.

## 1. 리비전과 ReplicaSet

```bash
kubectl create deployment web --image=nginx:1.28 --replicas=4
kubectl set image deployment/web nginx=nginx:1.29
kubectl scale deployment/web --replicas=6
kubectl rollout status deployment/web
```

스케일은 `.spec.replicas`만 바꾸므로 리비전을 만들지 **않는다**.

- 리비전마다 ReplicaSet이 따로 있고 `pod-template-hash` 레이블로 구분한다.
- 이전 ReplicaSet은 복제본 0으로 남아 `undo`에 쓰인다.
- `revisionHistoryLimit: 0`이면 이력이 없어 되돌릴 수 없다.

```demo
rollout-rs-cka
```

```check
q: 새 리비전을 만들지 않는 것은?
- 이미지 변경
+ kubectl scale
- 리소스 limit 변경
why: 스케일은 .spec.replicas만 바꿉니다.
```

## 2. 업데이트 전략

```yaml
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  minReadySeconds: 10
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
```

| 필드 | 의미 |
|---|---|
| `maxSurge` | 원하는 수보다 더 만들 수 있는 Pod(백분율은 올림) |
| `maxUnavailable` | 사용 불가여도 되는 Pod(백분율은 내림) |
| `minReadySeconds` | 새 Pod가 이 시간 동안 Ready여야 사용 가능으로 친다 |
| `revisionHistoryLimit` | 롤백용으로 남기는 이전 ReplicaSet 수(기본 10) |
| `progressDeadlineSeconds` | 이 시간이 지나면 `ProgressDeadlineExceeded` 보고(기본 600). 자동 롤백은 하지 않는다 |

`maxSurge`와 `maxUnavailable`은 동시에 0일 수 없다.

| 복제본 | maxSurge / maxUnavailable | 최대 Pod | 최소 사용 가능 |
|---|---|---|---|
| 4 | 25% / 25% | 5 | 3 |
| 10 | 25% / 25% | 13 | 8 |
| 4 | 1 / 0 | 5 | 4 |
| 4 | 0 / 1 | 4 | 3 |

```demo
rollout-strategy-cka
```

## 3. 요구 사항에 맞게 설정하기

| 요구 사항 | 설정 |
|---|---|
| 두 버전이 동시에 돌면 안 된다 | `strategy.type: Recreate` |
| 용량 감소 없음 | `maxUnavailable: 0`, `maxSurge` 1 이상 |
| 여유 자원 없음 | `maxSurge: 0`, `maxUnavailable` 1 이상 |
| 시작 직후 죽는 문제를 잡고 싶다 | `minReadySeconds` |
| 새 Pod 하나를 보고 계속하고 싶다 | 이미지 변경 직후 `rollout pause` |

`Recreate`를 쓸 때는 `rollingUpdate` 블록을 지운다. 남아 있으면 API 서버가 객체를 거부한다.

readiness 프로브가 없으면 컨테이너가 실행되기만 해도 Ready로 쳐서, 고장 난 애플리케이션이 롤링 업데이트를 통과할 수 있다.

```check
q: 두 버전이 동시에 돌면 안 될 때는?
+ Recreate
- maxSurge 1
- minReadySeconds
why: Recreate는 이전 Pod를 먼저 모두 내립니다.
```

## 4. 이력, 롤백, 일시 정지

```bash
kubectl annotate deployment/web kubernetes.io/change-cause="nginx 1.29"
kubectl rollout history deployment/web
kubectl rollout history deployment/web --revision=2
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=1
```

`--record` 플래그는 사용 중단됐다. 어노테이션을 직접 단다.

```bash
kubectl rollout pause deployment/web
kubectl set image deployment/web nginx=nginx:1.29
kubectl set resources deployment/web -c nginx --limits=cpu=200m,memory=128Mi
kubectl rollout resume deployment/web      # 두 변경을 한 번의 롤아웃으로
kubectl rollout restart deployment/web     # spec 변경 없이 Pod 교체
```

1. `kubectl rollout status deployment/web`
2. `kubectl get rs`로 이전·새 ReplicaSet 확인
3. `kubectl describe pod <new-pod>`에서 `ImagePullBackOff`, 프로브 실패, 리소스 부족 확인
4. 템플릿을 고치거나 `rollout undo`

<!-- more -->
```bash
kubectl get rs -l app=web -o wide
kubectl describe deployment web
kubectl get deployment web -o jsonpath='{range .status.conditions[*]}{.type}{"="}{.status}{" "}{.reason}{"\n"}{end}'
```
<!-- /more -->

## 5. 컨트롤러 선택

| 컨트롤러 | 용도 |
|---|---|
| Deployment | 상태 없는 복제본과 롤링 업데이트 |
| StatefulSet | 고정 이름과 Pod별 저장소 |
| DaemonSet | (선택한) 노드마다 Pod 하나 |
| Job / CronJob | 끝까지 실행하고 종료하는 작업 |
| 스태틱 Pod | kubelet이 직접 실행하는 노드 수준 컴포넌트 |

ReplicaSet은 셀렉터와 일치하는 주인 없는 Pod를 **입양**하기도 하므로 레이블을 정확히 구분한다.

| 사건 | 처리 주체 | 결과 |
|---|---|---|
| 컨테이너 프로세스 종료 | kubelet | 같은 Pod, 재시작 횟수 증가, 대기 시간이 점점 늘어남 |
| Pod 삭제 | ReplicaSet | 새 이름의 새 Pod |
| 노드 손실 | 축출 후 컨트롤러 | 정상 노드에 새 Pod |

<!-- more -->
```bash
kubectl create job once --image=busybox -- echo done
kubectl create cronjob tick --image=busybox --schedule='*/5 * * * *' -- date
kubectl create job manual --from=cronjob/tick
```

Job의 Pod 템플릿은 `restartPolicy: Never`나 `OnFailure`를 쓴다.
<!-- /more -->

## 6. 재시작 정책과 프로브

- `restartPolicy`: `Always`(기본), `OnFailure`, `Never`. Deployment는 `Always`만 허용한다.

| 프로브 | 실패하면 |
|---|---|
| `startupProbe` | 컨테이너를 종료한다. 성공 전까지 다른 프로브는 대기 |
| `livenessProbe` | 컨테이너를 종료하고 재시작 정책을 적용 |
| `readinessProbe` | Service 엔드포인트에서 제외. 재시작하지 않는다 |

```yaml
containers:
- name: nginx
  image: nginx:1.29
  readinessProbe:
    httpGet:
      path: /
      port: 80
    initialDelaySeconds: 3
    periodSeconds: 5
  livenessProbe:
    tcpSocket:
      port: 80
    failureThreshold: 3
```

```demo
probes-cka
```

<!-- more -->
**PodDisruptionBudget**은 drain 같은 자발적 중단 중에 가용성을 지킨다.

```bash
kubectl create poddisruptionbudget web-pdb --selector=app=web --min-available=2
```
<!-- /more -->

## 정리와 직접 해보기

- **Deployment**는 **ReplicaSet**을, ReplicaSet은 Pod를 관리한다. `.spec.template`이 바뀌면 새 리비전이 생긴다.
- 기본 전략은 `maxSurge`, `maxUnavailable`이 모두 25%인 **RollingUpdate**이고, `Recreate`는 이전 Pod를 먼저 모두 내린다.
- `kubectl rollout status | history | undo`로 배포를 보고 되돌린다.
- **자가 치유**는 컨트롤러(Pod 교체), kubelet(컨테이너 재시작), 프로브(정상 판단)가 함께 만든다.
- 단독 Pod는 노드가 죽으면 다시 생기지 않는다. 컨트롤러를 써라.

<!-- more -->
```bash
kubectl explain deployment.spec.strategy
```

허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| 롤링 업데이트·롤백 | deployments |
| 프로브 설정 | liveness readiness startup probes |
| DaemonSet 매니페스트 | daemonset |
| 예약 작업 | cronjob |
| drain 대비 보호 | pod disruption budget |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.

참고 문서: "Deployments", "Configure Liveness, Readiness and Startup Probes".

### 과제 1: 무중단 업데이트

사용 가능한 Pod 수가 원하는 수 아래로 떨어지지 않게 `web`을 `nginx:1.29`로 올린다.

```bash
kubectl patch deployment web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deployment/web nginx=nginx:1.29
```

확인:

```bash
kubectl rollout status deployment/web
kubectl get deploy web -o wide
```

### 과제 2: 잘못된 이미지 롤백

```bash
kubectl set image deployment/web nginx=nginx:does-not-exist
kubectl rollout status deployment/web --timeout=30s
kubectl rollout undo deployment/web
```

확인:

```bash
kubectl rollout history deployment/web
kubectl get pods -l app=web
```

### 과제 3: 노드마다 에이전트 하나 실행

`busybox`로 sleep하는 DaemonSet `agent`를 만든다. Deployment 매니페스트를 생성해 `kind`를 `DaemonSet`으로 바꾸고 `replicas`, `strategy`, `status`를 지운다.

```bash
kubectl create deployment agent --image=busybox --dry-run=client -o yaml -- sleep 3600 > ds.yaml
# 위 설명대로 수정한 뒤
kubectl apply -f ds.yaml
```

확인(DESIRED가 대상 노드 수와 같다):

```bash
kubectl get ds agent
```

- **ReplicaSet** : 조건에 맞는 Pod를 지정한 수만큼 유지하는 객체.
- **리비전** : Deployment Pod 템플릿의 기록된 버전.
- **surge** : 원하는 수를 넘겨 잠시 만드는 Pod.
- **readiness** : Pod가 트래픽을 받아도 되는지의 판단.
- **liveness** : 컨테이너를 재시작해야 하는지의 판단.
- **DaemonSet** : 대상 노드마다 Pod를 실행하는 컨트롤러.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Deployment의 새 리비전을 만드는 변경은?

A) `.spec.replicas` 변경  
B) 템플릿의 컨테이너 이미지 변경  
C) Deployment 메타데이터에 어노테이션 추가  
D) `.spec.revisionHistoryLimit` 변경  

**정답: B**  
해설: Pod 템플릿 변경만 롤아웃을 일으킨다. 스케일과 Deployment 수준 설정은 해당하지 않는다.

---

**문제 2.** 복제본 4개에서 업데이트 내내 사용 가능한 Pod 4개를 보장하는 설정은?

A) `type: Recreate`  
B) `maxSurge: 0`, `maxUnavailable: 1`  
C) `maxSurge: 25%`, `maxUnavailable: 50%`  
D) `maxSurge: 1`, `maxUnavailable: 0`  

**정답: D**  
해설: 사용 불가를 허용하지 않으면 새 Pod가 사용 가능해진 뒤에 이전 Pod를 지운다. 다른 설정은 수가 줄어들 수 있다.

---

**문제 3.** 새 이미지를 받지 못해 롤아웃이 멈췄다. 이전 버전으로 되돌리는 명령은?

A) `kubectl rollout undo deployment/web`  
B) `kubectl rollout restart deployment/web`  
C) `kubectl rollout resume deployment/web`  
D) `kubectl scale deployment/web --replicas=0`  

**정답: A**  
해설: `undo`는 이전 템플릿을 다시 적용한다. restart는 같은 잘못된 이미지로 Pod를 다시 만든다.

---

**문제 4.** 컨테이너는 살아 있지만 아직 요청을 처리할 수 없다. 재시작 없이 트래픽을 막는 프로브는?

A) `livenessProbe`  
B) 임계값이 낮은 `startupProbe`  
C) `readinessProbe`  
D) `preStop` 훅  

**정답: C**  
해설: readiness 프로브 실패는 Pod를 Service 엔드포인트에서 빼기만 한다. liveness와 startup 실패는 컨테이너를 종료한다.

---

**문제 5.** 컨트롤러 없이 직접 만든 Pod의 노드가 영구 장애가 나면?

A) 다른 노드에 자동으로 다시 만들어진다  
B) 데이터와 함께 다른 노드로 옮겨진다  
C) 아무것도 대체해 주지 않는다  
D) 스케줄러가 ReplicaSet을 만들어 준다  

**정답: C**  
해설: 대체 Pod는 컨트롤러만 만든다. 단독 Pod는 노드와 함께 사라진다.
