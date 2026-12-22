<!-- layout: steps -->
# Day 2 - 요청·제한, 쿼터, LimitRange

오늘은 requests와 limits가 스케줄링과 축출에 미치는 영향, 그리고 네임스페이스 단위의 제한을 본다.

## 1. requests와 limits

```yaml
resources:
  requests:
    cpu: 250m
    memory: 64Mi
  limits:
    cpu: 500m
    memory: 128Mi
```

| 단위 | 의미 |
|---|---|
| `1` CPU | 코어 또는 vCPU 하나 |
| `250m` | 0.25 CPU |
| `128Mi` | 128 × 1024 × 1024 바이트 |
| `128M` | 128 × 1000 × 1000 바이트 |
| `128m` | 0.128 바이트, `Mi` 대신 잘못 쓰기 쉬운 표기 |

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi --limits=cpu=200m,memory=256Mi
```

- `kubectl run`에는 `--requests`, `--limits` 플래그가 없다. YAML을 생성해 `resources`를 추가한다.
- limit만 지정하고 기본 request가 없으면 request는 limit 값으로 설정된다.
- 요청량을 수용할 노드가 없으면 Pod는 `FailedScheduling` 이벤트와 함께 `Pending`에 머문다.

```demo
req-limit-ckad
```

```check
q: 메모리를 128m으로 적으면?
- -128MiB
+ 0.128바이트
- -128MB
why: Mi를 써야 합니다.
```

## 2. QoS 클래스

| 클래스 | 조건 | 노드 압박 시 축출 |
|---|---|---|
| Guaranteed | 모든 컨테이너가 CPU·메모리 requests = limits | 가장 나중 |
| Burstable | requests나 limits가 하나라도 있고 Guaranteed가 아님 | 중간 |
| BestEffort | requests와 limits가 전혀 없음 | 가장 먼저 |

```bash
kubectl get pod web -o jsonpath='{.status.qosClass}'
```

```demo
qos-ckad
```

```check
q: 노드 압박 때 가장 먼저 축출되는 클래스는?
- -Guaranteed
- -Burstable
+ BestEffort
why: requests와 limits가 전혀 없는 Pod입니다.
```

## 3. 실행 중인 Pod 크기 변경

CPU·메모리의 인플레이스 리사이즈는 v1.35부터 stable이다.

```bash
kubectl patch pod web --subresource resize --patch \
  '{"spec":{"containers":[{"name":"web","resources":{"requests":{"cpu":"300m"},"limits":{"cpu":"600m"}}}]}}'
```

- 컨테이너의 `resizePolicy`는 자원별로 재시작 필요 여부(`NotRequired`, `RestartContainer`)를 정한다.
- 리사이즈로 Pod의 QoS 클래스를 바꿀 수는 없다.
- Deployment라면 Pod 템플릿을 바꾸면 여전히 새 Pod로 롤아웃된다.

## 4. LimitRange

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: dev
spec:
  limits:
  - type: Container
    default:            # 기본 limit
      cpu: 500m
      memory: 256Mi
    defaultRequest:     # 기본 request
      cpu: 100m
      memory: 128Mi
    max:
      cpu: "1"
    min:
      cpu: 50m
```

- 기본값은 어드미션 시점에 주입된다. 이미 있는 Pod는 바뀌지 않는다.
- 위반하면 어긴 제약을 알려 주는 `403 Forbidden`이 반환된다.
- limit 없이 기본 limit보다 큰 CPU를 요청하면 Pod가 invalid로 거부된다. 두 값을 모두 지정한다.
- 네임스페이스당 LimitRange는 하나로 둔다. 여러 개면 어느 기본값이 적용될지 보장되지 않는다.

## 5. ResourceQuota

```bash
kubectl create quota team --hard=requests.cpu=2,requests.memory=4Gi,limits.cpu=4,limits.memory=8Gi,pods=10 -n dev
kubectl describe quota team -n dev
```

| 항목 | 세는 대상 |
|---|---|
| `requests.cpu`, `limits.memory` | 종료되지 않은 Pod의 합계 |
| `pods`, `services`, `secrets`, `configmaps` | 객체 개수 |
| `count/deployments.apps` | API 그룹에 속한 리소스의 객체 개수 |

- 쿼터는 어드미션에서 검사된다. Deployment는 만들어지지만 ReplicaSet이 Pod를 만들지 못한다.

| 증상 | 명령 | 찾을 메시지 |
|---|---|---|
| Deployment가 `0/3`이고 Pod가 없음 | `kubectl describe rs`, `kubectl get events` | `exceeded quota` |
| 쿼터가 있는 곳에서 Pod 거부 | `kubectl apply` 출력 | requests나 limits를 `must specify` |
| Pod `Pending` | `kubectl describe pod` | `Insufficient cpu` 또는 `memory` |

```demo
quota-flow-ckad
```

```check
q: 쿼터 초과 때 Deployment는?
- -생성이 거부된다
+ 생성되지만 Pod가 안 생긴다
- -Pending Pod가 3개 생긴다
why: Pod 생성 단계에서 거부됩니다.
```

## 6. 스케줄러의 계산 방식

```bash
kubectl describe node NODE     # Allocatable과 Allocated resources 확인
```

- Pod의 request는 네이티브 사이드카를 포함한 앱 컨테이너의 합이다.
- 일반 init 컨테이너는 하나씩 실행되므로, Pod에는 위 합과 가장 큰 init request(그 init 컨테이너 앞에 선언한 사이드카 포함) 중 큰 값이 필요하다.
- 스케줄링은 request를 할당 가능 용량과 비교한다. 실제 사용량은 보지 않으므로 한가한 노드도 가득 찰 수 있다.
- `ephemeral-storage`에도 request와 limit을 줄 수 있다. limit을 넘기면 Pod가 축출된다.

## 7. 쿼터 scope와 스토리지

| 요구 | 항목 |
|---|---|
| BestEffort Pod만 제한 | scope `BestEffort` |
| `activeDeadlineSeconds`가 있는 Pod만 제한 | scope `Terminating` |
| 요청 스토리지 총량 제한 | `requests.storage` |
| 클레임 개수 제한 | `persistentvolumeclaims` |

```yaml
spec:
  hard:
    pods: "5"
  scopeSelector:
    matchExpressions:
    - scopeName: BestEffort
      operator: Exists
```

- LimitRange는 `type: PersistentVolumeClaim`으로 PVC 크기의 상·하한도 정할 수 있다.

## 정리와 직접 해보기

- 스케줄러는 **requests**를 보고 Pod를 배치한다. **limits**는 kubelet과 커널이 강제한다.
- CPU 제한을 넘으면 스로틀되고, 메모리 제한을 넘으면 OOM으로 종료된다.
- QoS 클래스(Guaranteed, Burstable, BestEffort)는 requests와 limits 설정 방식에서 결정된다.
- LimitRange는 컨테이너별 기본값과 상·하한을, ResourceQuota는 네임스페이스 총량을 정한다.
- CPU·메모리 쿼터가 있는 네임스페이스에서는 해당 값이 없는 Pod가 거부된다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/concepts/policy/resource-quotas/

### 과제 1 — 쿼터와 이를 지키는 Deployment

네임스페이스 `dev`에 `requests.cpu=1`, `requests.memory=1Gi`, `pods=5`를 제한하는 쿼터 `dev-quota`를 만든다. 그 안에서 동작하는 Deployment `api`(이미지 `nginx:1.27`, 레플리카 2)를 실행한다.

풀이:

```bash
kubectl create ns dev
kubectl -n dev create quota dev-quota --hard=requests.cpu=1,requests.memory=1Gi,pods=5
kubectl -n dev create deployment api --image=nginx:1.27 --replicas=2
kubectl -n dev set resources deployment api --requests=cpu=100m,memory=128Mi
```

확인:

```bash
kubectl -n dev get deploy api
kubectl -n dev describe quota dev-quota
```

### 과제 2 — 네임스페이스 기본값

`dev`에서 아무 값도 지정하지 않은 컨테이너가 CPU request `100m`, limit `200m`를 받게 한다.

풀이:

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: cpu-defaults
  namespace: dev
spec:
  limits:
  - type: Container
    defaultRequest:
      cpu: 100m
      memory: 64Mi
    default:
      cpu: 200m
```

확인:

```bash
kubectl -n dev run probe --image=nginx:1.27
kubectl -n dev get pod probe -o jsonpath='{.spec.containers[0].resources}'
```

메모리 기본값을 넣은 이유는 과제 1의 쿼터가 메모리 request도 요구하기 때문이다. 빠지면 `probe` Pod가 거부된다.

### 과제 3 — Guaranteed Pod

CPU 200m, 메모리 128Mi로 QoS 클래스가 Guaranteed인 Pod `gold`를 실행한다.

풀이:

```bash
kubectl run gold --image=nginx:1.27 --dry-run=client -o yaml > gold.yaml
```

```yaml
    resources:
      requests: {cpu: 200m, memory: 128Mi}
      limits: {cpu: 200m, memory: 128Mi}
```

그런 다음 `kubectl apply -f gold.yaml`을 실행한다.

확인:

```bash
kubectl get pod gold -o jsonpath='{.status.qosClass}'
```

### 📖 용어

- **request** : 스케줄링을 위해 예약하는 자원량.
- **limit** : 컨테이너가 쓸 수 있는 최대량.
- **스로틀링** : CPU 제한에 도달한 프로세스의 실행을 늦추는 것.
- **OOMKilled** : 컨테이너가 메모리 제한을 넘었을 때의 종료 사유.
- **QoS 클래스** : requests와 limits에서 도출되며 축출 순서에 영향을 주는 등급.
- **LimitRange** : 객체별 기본값과 상·하한을 정하는 네임스페이스 정책.
- **ResourceQuota** : 네임스페이스의 자원 총량이나 객체 수 상한.
- **어드미션** : API 서버가 저장 전에 요청을 바꾸거나 거부하는 단계.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 컨테이너가 limit보다 많은 메모리를 사용하면 어떻게 되는가?

A) 사용량이 limit 아래로 내려갈 때까지 커널이 속도를 늦춘다  
B) 스케줄러가 여유 메모리가 더 많은 노드로 Pod를 옮긴다  
C) 컨테이너가 OOM으로 종료되고 재시작 정책에 따라 다시 시작된다  
D) kubelet이 노드의 할당 가능 메모리까지 limit을 올린다  

**정답: C**  
해설: 메모리는 스로틀할 수 없어 프로세스가 종료된다. 속도를 늦추는 것은 CPU 제한이며, 이 이유로 Pod가 재배치되거나 limit이 자동 상향되지는 않는다.

---

**문제 2.** 메모리 쿼터가 있는 네임스페이스의 Deployment에 Pod가 하나도 없다. 원인을 가장 먼저 어디에서 찾는가?

A) Deployment가 소유한 ReplicaSet의 이벤트  
B) 그 Deployment에 속한 컨테이너의 로그  
C) 클러스터에 대한 `kubectl top nodes` 출력  
D) 네임스페이스 LimitRange 객체의 `status` 필드  

**정답: A**  
해설: Pod 생성을 시도하는 주체는 ReplicaSet이며 어드미션 실패가 그 이벤트에 남는다. 컨테이너가 없으니 로그도 없고, 노드 사용량은 쿼터와 무관하다.

---

**문제 3.** 다음 중 Guaranteed QoS 클래스를 받는 Pod는?

A) 컨테이너들이 CPU와 메모리에 같은 값의 requests만 지정한 Pod  
B) 컨테이너마다 메모리 limit은 있고 CPU 설정은 없는 Pod  
C) 첫 컨테이너는 requests와 limits가 같고 사이드카는 아무것도 없는 Pod  
D) 모든 컨테이너의 CPU·메모리 requests가 limits와 같은 Pod  

**정답: D**  
해설: Guaranteed는 모든 컨테이너에서 두 자원 모두 requests = limits여야 한다. requests만 있거나, 자원 하나만 있거나, 설정 없는 컨테이너가 있으면 Burstable이다.

---

**문제 4.** LimitRange의 기본 CPU limit이 `500m`이다. Pod가 limit 없이 `700m`를 요청하면 결과는?

A) limit이 `700m`로 올라가 요청이 수용된다  
B) request가 limit을 초과해 Pod가 거부된다  
C) request가 `500m`로 낮아지고 Pod가 스케줄된다  
D) request를 명시했으므로 이 Pod에는 LimitRange가 적용되지 않는다  

**정답: B**  
해설: 기본 limit은 명시한 request와 비교하지 않고 주입되므로 검증에 실패한다. Kubernetes가 값을 조정하거나 정책을 건너뛰지 않는다.

---

**문제 5.** 실행 중인 단독 Pod의 CPU 크기를 재생성 없이 바꾸려면?

A) Pod의 `resize` 서브리소스를 통해 패치한다  
B) Pod에 `kubectl set resources`를 실행한 뒤 노드를 재시작한다  
C) LimitRange를 고쳐 새 기본값이 실행 중인 Pod에 적용되게 한다  
D) Pod를 삭제하고 새 값의 매니페스트를 적용한다  

**정답: A**  
해설: 인플레이스 리사이즈는 `--subresource resize`를 사용한다. LimitRange는 새 어드미션에만 영향을 주고, 노드 재시작은 필요 없으며, 삭제 후 적용은 재생성이다.
