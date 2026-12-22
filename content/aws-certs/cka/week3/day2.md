<!-- layout: steps -->
# Day 2 - 오토스케일링: HPA와 메트릭

오늘은 HPA가 지표를 읽어 replica를 조절하는 방식과, 안 늘어날 때 확인할 것을 본다.

## 1. 세 가지 스케일링

| 종류 | 바뀌는 것 | 내장 여부 |
|---|---|---|
| Horizontal Pod Autoscaler | Pod 개수 | 내장(API와 컨트롤러) |
| Vertical Pod Autoscaler | Pod의 requests·limits | 별도 설치 |
| 노드 오토스케일링 | 노드 개수 | 오토스케일러와 인프라 제공자가 필요 |

수동 스케일은 여전히 한 줄이며 과제에서 자주 요구한다.

```bash
kubectl scale deployment web --replicas=5
```

## 2. 메트릭 파이프라인

- metrics-server는 애드온이다. kubeadm으로 갓 만든 클러스터에는 없다.
- `kubectl get apiservices | grep metrics.k8s.io`와 `kubectl get pods -n kube-system`으로 확인한다.
- 실습 환경에서는 kubelet의 자체 서명 인증서 때문에 metrics-server가 값을 못 읽는 일이 흔하다. `--kubelet-insecure-tls` 플래그로 우회하되 테스트 클러스터에서만 쓴다.

```bash
kubectl top node
kubectl top pod -A --sort-by=cpu
kubectl top pod web-abc123 --containers
```

`kubectl top`은 현재 사용량만 보여 준다. 이력이나 알림 시스템이 아니다.

```demo
metrics-pipeline-cka
```

```check
q: kubeadm으로 갓 만든 클러스터에서 kubectl top이 안 되는 이유는?
+ metrics-server가 없다
- etcd가 없다
- HPA가 없다
why: metrics-server는 애드온입니다.
```

## 3. HPA의 계산 방식

컨트롤러는 기본 15초마다 돌며 다음을 계산한다.

```text
desiredReplicas = ceil(currentReplicas × currentMetricValue / desiredMetricValue)
```

예: replica 3개가 평균 CPU 90%, 목표 50%면 ceil(3 × 90 / 50) = ceil(5.4) = 6.

- 비율이 1.0에 가까우면(기본 **tolerance** 0.1) 아무것도 바꾸지 않는다.
- HPA별·방향별 tolerance 설정은 v1.37에서 stable이며 `behavior.scaleUp.tolerance`, `behavior.scaleDown.tolerance`에 쓴다.
- 지표가 여러 개면 각각 계산한 뒤 **가장 큰 값**을 택한다.
- 준비되지 않았거나 지표가 없는 Pod는 보수적으로 계산해 급격한 변화를 누른다.

```demo
hpa-math-cka
```

```check
q: CPU request가 없으면 utilization HPA는?
- limit로 계산한다
+ 계산할 수 없다
- 최대로 늘린다
why: utilization은 request 대비 비율입니다.
```

## 4. HPA 만들기

명령형이 가장 빠르다. 목표값은 `--cpu` 또는 `--memory`에 넣는다.

```bash
kubectl autoscale deployment web --min=2 --max=6 --cpu=50%
kubectl get hpa web
kubectl describe hpa web
```

- `50%` 같은 비율은 평균 utilization, `500m` 같은 수량은 평균 값이다.
- `--max`는 필수다.

같은 내용의 매니페스트:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 6
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 50
```

<!-- more -->
`autoscaling/v2`의 지표 종류:

| 종류 | 출처 | 예 |
|---|---|---|
| `Resource` | Pod의 CPU·메모리 | 평균 CPU utilization |
| `ContainerResource` | 지정한 컨테이너 하나 | 사이드카 사용량 제외 |
| `Pods` | Pod당 커스텀 지표 | Pod당 초당 요청 수 |
| `Object` | 다른 객체의 지표 | Ingress의 요청 수 |
| `External` | 클러스터 밖의 값 | 큐 적체량 |

커스텀·외부 지표는 그 API를 제공하는 어댑터가 필요하다. replica 0까지 줄이기는 v1.37에서 beta이며 기본 활성화되어 있지만, `Object`나 `External` 지표가 하나 이상 있는 HPA에만 되고 CPU·메모리만으로는 안 된다.
<!-- /more -->

## 5. 동작 조절

```yaml
spec:
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 120
      policies:
      - type: Pods
        value: 1
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
```

- **안정화 창(stabilization window)** 은 최근 권장값들을 돌아보고 출렁임을 막는다. 축소할 때는 그중 가장 큰 값을 고른다.
- **policies**는 기간당 Pod 수나 비율로 변화 속도를 제한한다.
- `selectPolicy: Disabled`는 그 방향의 스케일링을 끈다.

## 6. 함정과 상태 읽기

- **`TARGETS`가 `<unknown>`**: metrics-server가 없거나 고장났거나, 컨테이너에 CPU request가 없다.
- **replica가 자꾸 되돌아감**: `replicas`를 고정한 매니페스트가 다시 적용되고 있다. HPA가 관리하는 매니페스트에서는 필드를 뺀다.
- **바쁜데 안 늘어남**: 이미 `maxReplicas`이거나 tolerance 범위 안이다. `kubectl describe hpa`의 conditions를 읽는다.
- **새 Pod가 Pending**: HPA는 replica를 요청할 뿐이다. 노드 용량은 별개 문제다.

`kubectl describe hpa web`은 replica 수가 왜 그런지 알려 준다. 무엇을 바꾸기 전에 세 가지 condition을 먼저 읽는다.

| condition | `False`일 때 흔한 의미 |
|---|---|
| `AbleToScale` | 컨트롤러가 대상의 scale을 읽거나 수정할 수 없다 |
| `ScalingActive` | 원하는 개수를 계산할 수 없다. 지표 누락이 흔하다 |
| `ScalingLimited` | 이 항목은 `True`가 눈여겨볼 상태다. `minReplicas`나 `maxReplicas`에 잘렸다는 뜻이다 |

<!-- more -->
짧은 진단 순서:

1. `scaleTargetRef`의 대상 이름·kind와 네임스페이스를 확인한다.
2. 그 Pod들에 대해 `kubectl top pod`가 값을 내는지 본다.
3. 지표가 의존하는 request가 모든 컨테이너에 있는지 확인한다.
4. 출력 아래 이벤트에서 `FailedGetResourceMetric`을 찾는다.

```bash
kubectl get hpa web -w
kubectl get events --field-selector involvedObject.kind=HorizontalPodAutoscaler
kubectl get hpa web -o yaml
```

HPA는 `kubectl delete hpa web`으로 지운다. 워크로드는 그 시점의 replica 수를 그대로 유지하므로, 과제가 특정 개수를 기대하면 직접 지정한다.
<!-- /more -->

## 정리와 직접 해보기

- **HorizontalPodAutoscaler(HPA)** 는 지표가 목표치에 가깝도록 워크로드의 replica 수를 바꾼다. 쓰는 API는 `autoscaling/v2`다.
- CPU·메모리 지표는 **Metrics API**로 들어오며, 클러스터에 **metrics-server** 같은 어댑터가 있어야 한다.
- **utilization** 목표는 컨테이너 **request** 대비 비율이다. request가 없으면 HPA는 계산할 수 없다.
- 축소는 일부러 느리다. 기본 안정화 창이 줄일 때는 **300초**, 늘릴 때는 0초다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Horizontal Pod Autoscaling", "HorizontalPodAutoscaler Walkthrough".

### 과제 1: Deployment 오토스케일

CPU request `100m`인 Deployment `web`(이미지 `nginx`)을 만들고, CPU 60% 기준으로 1~4개가 되도록 설정하라.

```bash
kubectl create deployment web --image=nginx
kubectl set resources deployment web --requests=cpu=100m
kubectl autoscale deployment web --min=1 --max=4 --cpu=60%
kubectl get hpa web
```

### 과제 2: 축소 속도 늦추기

HPA가 2분에 최대 1개씩만 Pod를 줄이도록 바꿔라.

```bash
kubectl edit hpa web
```

```yaml
# spec 아래
behavior:
  scaleDown:
    policies:
    - type: Pods
      value: 1
      periodSeconds: 120
```

behavior 내용을 출력하는 `kubectl describe hpa web`으로 확인한다.

### 과제 3: CPU를 가장 많이 쓰는 Pod 찾기

`prod` 네임스페이스에서 CPU를 가장 많이 쓰는 Pod 이름을 `/tmp/top.txt`에 저장하라.

```bash
kubectl top pod -n prod --sort-by=cpu --no-headers | head -n 1 | awk '{print $1}' > /tmp/top.txt
cat /tmp/top.txt
```

- **HPA** : 지표를 보고 replica 수를 조절하는 컨트롤러이자 API 객체.
- **metrics-server** : kubelet에서 CPU·메모리 값을 모아 Metrics API로 제공하는 애드온.
- **utilization** : 사용량을 request로 나눈 비율.
- **tolerance** : 목표 주변에서 스케일링을 하지 않는 허용 범위.
- **안정화 창** : replica 수가 출렁이지 않도록 과거 권장값을 보는 기간.
- **flapping** : 짧은 간격으로 늘었다 줄었다를 반복하는 현상.
- **외부 지표** : 쿠버네티스 객체가 아닌 시스템에서 오는 지표.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `kubectl get hpa`가 `<unknown>/50%`를 보인다. metrics-server는 정상이고 `kubectl top pod`도 된다. 가장 유력한 원인은?

A) Deployment가 RollingUpdate 전략을 쓴다  
B) `maxReplicas`가 노드 수보다 작다  
C) 컨테이너에 CPU request가 없다  
D) HPA와 Deployment의 API 그룹이 다르다  

**정답: C**  
해설: utilization은 request 대비 비율이라 request가 없으면 계산할 수 없다. 나머지는 지표 계산과 무관하다.

---

**문제 2.** 목표 CPU 50%인 HPA에서 replica 4개가 평균 80%다. 계산되는 replica 수는?

A) 7  
B) 6  
C) 8  
D) 5  

**정답: A**  
해설: ceil(4 × 80 / 50) = ceil(6.4) = 7. 결과는 항상 올림한다.

---

**문제 3.** v1.37에서 평균 CPU utilization 70% 목표의 HPA를 만드는 명령은?

A) `kubectl scale deployment api --cpu=70%`  
B) `kubectl autoscale deployment api --min=2 --max=8 --cpu=70%`  
C) `kubectl create hpa api --target=70`  
D) `kubectl set resources deployment api --requests=cpu=70% --limits=cpu=70%`  

**정답: B**  
해설: `kubectl autoscale`은 `--min`, `--max`, `--cpu`를 받는다. `scale`은 고정 개수를 설정하고, `create hpa`라는 하위 명령은 없으며, limit은 비율로 쓰지 않는다.

---

**문제 4.** 부하가 급감했는데 replica 수가 5분가량 높게 유지된다. 이유는?

A) metrics-server가 HPA에 새 값을 5분에 한 번씩만 보고하도록 되어 있다  
B) 스케줄러가 Pod 삭제를 하나씩 승인해야 한다  
C) Deployment의 `minReadySeconds`가 삭제를 막는다  
D) 축소 안정화 창의 기본값이 300초다  

**정답: D**  
해설: 축소할 때 HPA는 창 안에서 가장 큰 권장값을 택한다. 정상 동작이며 `behavior.scaleDown.stabilizationWindowSeconds`로 바꿀 수 있다.

---

**문제 5.** CPU 지표와 메모리 지표를 모두 가진 HPA에서 CPU는 3개, 메모리는 5개를 제안한다. 결과는?

A) 비용을 고려해 3개를 쓴다  
B) 평균인 4개를 쓴다  
C) 더 큰 값인 5개를 쓴다  
D) 모호하다며 HPA를 거부한다  

**정답: C**  
해설: 지표마다 제안값을 만들고 그중 최댓값을 택한다. 결과는 `minReplicas`와 `maxReplicas` 범위 안으로 제한된다.
