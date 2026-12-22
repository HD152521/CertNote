<!-- layout: steps -->
# Day 1 - requests·limits, 어드미션, 어피니티, 테인트

오늘은 requests·limits와 어드미션 정책, 그리고 Pod를 원하는 노드에 배치하는 방법을 본다.

## 1. requests와 limits

| 필드 | 사용 주체 | 초과하면 |
|---|---|---|
| `requests.cpu` | 스케줄러, 경합 시 CPU 배분 비중 | 상한이 아니다 |
| `requests.memory` | 스케줄러, 축출(eviction) 순위 | 상한이 아니다 |
| `limits.cpu` | 커널 | 스로틀링(죽지 않는다) |
| `limits.memory` | 커널 | OOM 종료(`OOMKilled`, 종료 코드 137) |

- CPU는 코어 단위(`500m`은 0.5코어), 메모리는 바이트 단위(`128Mi`, `1Gi`)다. `128M`과 `128Mi`는 다른 양이다.
- limit만 쓰고 어드미션 기본값이 없으면 request는 limit 값이 복사된다.
- 노드의 allocatable에서 이미 배치된 requests를 뺀 여유가 새 Pod를 담아야 배치된다. 스케줄러는 실제 사용량을 보지 않는다.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web
spec:
  containers:
  - name: nginx
    image: nginx
    resources:
      requests:
        cpu: 100m
        memory: 128Mi
      limits:
        cpu: 200m
        memory: 256Mi
```

```demo
over-limit-cka
```

```check
q: 메모리 limit을 넘기면?
- 스로틀링
+ OOM 종료
- 아무 일 없음
why: 메모리는 늦출 수 없어 종료합니다.
```

<!-- more -->
기존 컨트롤러는 명령형이 가장 빠르다.

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi --limits=cpu=200m,memory=256Mi
```

실행 중인 Pod의 CPU·메모리를 그 자리에서 바꾸는 기능은 v1.35부터 stable이다. `resize` 하위 리소스로 수정한다.

```bash
kubectl patch pod web --subresource resize --patch \
  '{"spec":{"containers":[{"name":"nginx","resources":{"requests":{"cpu":"150m"}}}]}}'
```
<!-- /more -->

## 2. QoS 클래스

| 클래스 | 조건 |
|---|---|
| `Guaranteed` | 모든 컨테이너의 CPU·메모리 requests와 limits가 같다 |
| `Burstable` | Guaranteed는 아니지만 request나 limit이 하나라도 있다 |
| `BestEffort` | requests와 limits가 전혀 없다 |

노드 메모리가 부족하면 kubelet은 requests를 넘겨 쓰는 Pod를 먼저 보고, 그다음 우선순위를 본다. `BestEffort`는 requests가 없어 대개 가장 먼저 축출된다.

```check
q: requests와 limits가 전혀 없는 Pod의 QoS는?
- Guaranteed
- Burstable
+ BestEffort
why: 노드 메모리가 부족하면 대개 먼저 축출됩니다.
```

## 3. LimitRange와 ResourceQuota

API 서버로 온 요청은 **인증** → **인가** → **변형(mutating) 어드미션** → 스키마 검증 → **검증(validating) 어드미션**을 거쳐 저장된다. 리소스 정책은 어드미션 단계에 있다.

| 객체 | 범위 | 하는 일 |
|---|---|---|
| `LimitRange` | 컨테이너·Pod·PVC 각각 | 기본 requests·limits 주입, min·max 밖의 값 거부 |
| `ResourceQuota` | 네임스페이스 총합 | 총량을 넘는 새 객체 거부 |

```yaml
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: dev
spec:
  limits:
  - type: Container
    defaultRequest:
      cpu: 100m
      memory: 128Mi
    default:
      cpu: 500m
      memory: 256Mi
```

```bash
kubectl create quota dev-quota -n dev --hard=requests.cpu=1,requests.memory=1Gi,pods=5
```

- 쿼터가 CPU·메모리를 제한하면, 그 값을 생략한 Pod는 LimitRange가 채워 주지 않는 한 거부된다.
- Deployment라면 실패한 Pod가 보이지 않는다. ReplicaSet 이벤트의 `FailedCreate`를 본다.
- LimitRange를 바꿔도 이미 있는 Pod는 달라지지 않는다.
- kubeadm 클러스터의 어드미션 플러그인은 `kube-apiserver` 스태틱 Pod 매니페스트의 `--enable-admission-plugins`로 설정한다.

```demo
admission-order-cka
```

## 4. nodeSelector와 어피니티

```bash
kubectl label node worker1 disktype=ssd
```

```yaml
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - key: disktype
            operator: In
            values: ["ssd"]
      preferredDuringSchedulingIgnoredDuringExecution:
      - weight: 50
        preference:
          matchExpressions:
          - key: topology.kubernetes.io/zone
            operator: In
            values: ["zone-a"]
```

- 연산자: `In`, `NotIn`, `Exists`, `DoesNotExist`, `Gt`, `Lt`.
- `nodeSelectorTerms` 여러 개는 OR, 한 term 안의 표현식 여러 개는 AND다.
- `IgnoredDuringExecution`은 배치 후 라벨이 바뀌어도 축출하지 않는다는 뜻이다.
- `spec.nodeName`은 스케줄러를 아예 건너뛴다. 깨지기 쉬우므로 과제가 요구할 때만 쓴다.

<!-- more -->
- `podAffinity`·`podAntiAffinity`는 `kubernetes.io/hostname` 같은 `topologyKey` 영역 안의 **다른 Pod** 라벨을 기준으로 한다.
- hostname 키의 required 안티어피니티는 노드당 최대 1개다. 노드보다 replica가 많으면 남는 Pod는 `Pending`이다.
- `topologySpreadConstraints`는 `maxSkew`, `topologyKey`, `whenUnsatisfiable`(`DoNotSchedule` 또는 `ScheduleAnyway`), `labelSelector`로 고르게 분산한다.
<!-- /more -->

## 5. 테인트와 톨러레이션

```bash
kubectl taint nodes worker1 dedicated=gpu:NoSchedule
kubectl taint nodes worker1 dedicated=gpu:NoSchedule-   # 제거
```

| effect | 동작 |
|---|---|
| `NoSchedule` | 톨러레이션 없는 새 Pod는 배치 안 됨, 실행 중인 Pod는 유지 |
| `PreferNoSchedule` | 스케줄러가 가능하면 피한다 |
| `NoExecute` | 톨러레이션 없는 실행 중 Pod도 축출한다 |

```yaml
tolerations:
- key: dedicated
  operator: Equal
  value: gpu
  effect: NoSchedule
```

- 노드를 **전용**으로 만들려면 테인트(남을 막음)와 노드 어피니티 또는 `nodeSelector`(내 Pod를 붙잡음)를 함께 쓴다.
- kubeadm 컨트롤 플레인 노드에는 `node-role.kubernetes.io/control-plane:NoSchedule`이 붙어 있다.

```demo
taint-effect-cka
```

```check
q: 톨러레이션을 주면 Pod는 그 노드에?
- 반드시 간다
+ 갈 수 있을 뿐이다
- 못 간다
why: 붙잡으려면 어피니티나 nodeSelector가 필요합니다.
```

## 6. 우선순위

`PriorityClass`는 Pod에 숫자 우선순위를 준다. 자리가 없으면 스케줄러가 낮은 우선순위 Pod를 선점(preempt)할 수 있다.

```bash
kubectl create priorityclass high --value=100000 --description="critical apps"
```

Pod에서는 `spec.priorityClassName`으로 참조한다.

## 정리와 직접 해보기

- 스케줄러는 **requests**로 Pod를 배치하고, kubelet과 커널은 **limits**를 강제한다. CPU 초과는 스로틀링, 메모리 초과는 OOM 종료다.
- **LimitRange**는 객체별 기본값과 상·하한, **ResourceQuota**는 네임스페이스 총량이며 둘 다 어드미션 시점에 동작한다.
- **nodeSelector·노드 어피니티**는 Pod를 노드로 끌어당기고, **테인트**는 밀어낸다. **톨러레이션**은 배치를 허용할 뿐 강제하지 않는다.
- `Pending` Pod는 `kubectl describe pod`의 `FailedScheduling` 이벤트부터 읽는다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Assign Pods to Nodes", "Taints and Tolerations", "Limit Ranges", "Resource Quotas".

### 과제 1: 라벨이 붙은 노드에 Pod 배치

`worker1`에 `tier=db` 라벨을 붙이고, Pod `db`(이미지 `redis`)가 그런 노드에서만 실행되도록 CPU `200m`, 메모리 `256Mi`를 요청해 만들어라.

```bash
kubectl label node worker1 tier=db
kubectl run db --image=redis --dry-run=client -o yaml > db.yaml
# spec 아래 추가: nodeSelector: {tier: db}
# 컨테이너 아래 추가: resources: {requests: {cpu: 200m, memory: 256Mi}}
kubectl apply -f db.yaml
kubectl get pod db -o wide
```

### 과제 2: 노드 전용화

`worker2`에 `team=ml:NoSchedule` 테인트를 걸고, 그 노드에서만 도는 `trainer` Deployment(이미지 `nginx`)를 만들어라.

```bash
kubectl taint nodes worker2 team=ml:NoSchedule
kubectl label node worker2 team=ml
kubectl create deployment trainer --image=nginx --dry-run=client -o yaml > t.yaml
```

```yaml
# spec.template.spec 아래 추가
nodeSelector:
  team: ml
tolerations:
- key: team
  operator: Equal
  value: ml
  effect: NoSchedule
```

```bash
kubectl apply -f t.yaml
kubectl get pods -l app=trainer -o wide
```

### 과제 3: Deployment에 Pod가 없는 이유 찾기

```bash
kubectl get rs -n dev
kubectl describe rs -n dev
kubectl describe quota -n dev
kubectl get events -n dev --sort-by=.metadata.creationTimestamp
```

고친 뒤 `kubectl rollout status deployment/web -n dev`로 확인한다.

- **request** : 스케줄러가 컨테이너 몫으로 잡아 두는 자원량.
- **limit** : 컨테이너 실행 중에 강제되는 상한.
- **스로틀링** : CPU 상한에 닿은 컨테이너의 실행 속도를 늦추는 것.
- **어드미션 컨트롤러** : 객체가 저장되기 전에 API 서버 안에서 검사하거나 고치는 단계.
- **LimitRange** : 개별 객체의 기본·최소·최대 크기를 정하는 네임스페이스 정책.
- **ResourceQuota** : 네임스페이스 전체 사용량의 상한.
- **테인트** : 노드에 붙여 Pod를 밀어내는 표시.
- **톨러레이션** : 해당 테인트를 무시할 수 있게 하는 Pod 설정.
- **topologyKey** : "같은 장소"의 기준이 되는 노드 라벨.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 컨테이너가 계속 재시작하고 `kubectl describe pod`의 마지막 상태 이유가 `OOMKilled`다. 직접 원인을 해결하는 변경은?

A) CPU limit을 올린다  
B) 메모리 limit을 올리거나 애플리케이션 메모리 사용을 줄인다  
C) 노드의 메모리 압박 테인트를 허용하는 톨러레이션을 Pod 템플릿에 추가한다  
D) 메모리 request를 낮춘다  

**정답: B**  
해설: `OOMKilled`는 메모리 limit을 넘어 종료됐다는 뜻이다. CPU limit은 스로틀링만 일으키고, request를 낮춰도 상한은 그대로다.

---

**문제 2.** 네임스페이스에 `requests.cpu` ResourceQuota가 있다. 새 Deployment의 ready가 0이고 Pod가 하나도 없다. 가장 먼저 볼 곳은?

A) 각 워커의 kubelet 로그  
B) 스케줄러 로그  
C) Service의 엔드포인트  
D) Deployment의 ReplicaSet 이벤트  

**정답: D**  
해설: 쿼터는 어드미션에서 적용되므로 Pod 자체가 생성되지 않는다. ReplicaSet에 쿼터 메시지와 함께 `FailedCreate`가 남는다. 스케줄러와 kubelet은 이 Pod를 본 적이 없다.

---

**문제 3.** `worker1`에 `env=prod:NoSchedule` 테인트가 있다. Pod에는 일치하는 톨러레이션만 있고 다른 배치 규칙은 없다. 결과는?

A) `worker1`이든 다른 적합한 노드든 배치될 수 있다  
B) 항상 `worker1`에 배치된다  
C) `worker1`에서 시작한 뒤 축출된다  
D) 관리자가 `worker1`의 테인트를 지울 때까지 Pod는 계속 `Pending` 상태다  

**정답: A**  
해설: 톨러레이션은 장벽을 없앨 뿐 끌어당기지 않는다. 노드에 고정하려면 `nodeSelector`나 노드 어피니티를 함께 써야 한다.

---

**문제 4.** 톨러레이션이 없는 실행 중 Pod까지 축출하는 테인트 명령은?

A) `kubectl taint nodes n1 k=v:NoSchedule`  
B) `kubectl taint nodes n1 k=v:PreferNoSchedule`  
C) `kubectl taint nodes n1 k=v:NoExecute`  
D) `kubectl taint nodes n1 k=v:NoExecute-`  

**정답: C**  
해설: 실행 중인 Pod에 영향을 주는 effect는 `NoExecute`뿐이다. 끝에 `-`가 붙은 명령은 테인트를 제거한다.

---

**문제 5.** 노드 어피니티를 필수 조건으로 만드는 매니페스트 설정은?

A) 같은 표현식에 `weight: 100`을 준 `preferredDuringSchedulingIgnoredDuringExecution`  
B) `nodeSelectorTerms`를 가진 `requiredDuringSchedulingIgnoredDuringExecution`  
C) `whenUnsatisfiable: ScheduleAnyway`  
D) 값이 큰 `PriorityClass`  

**정답: B**  
해설: `required` 형태는 일치하지 않는 노드를 걸러낸다. preferred와 `ScheduleAnyway`는 느슨한 조건이고, 우선순위는 라벨로 노드를 고르지 않는다.
