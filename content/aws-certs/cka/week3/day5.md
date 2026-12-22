<!-- layout: steps -->
# Day 5 - 3주차 복습: 스케줄링과 스토리지

오늘은 3주차의 스케줄링, 리소스, 스토리지를 표와 증상 중심으로 다시 묶는다.

## 1. 배치가 결정되는 층

| 목표 | 도구 | 강제성 |
|---|---|---|
| 특정 라벨 노드에서만 실행 | `nodeSelector` | 필수 |
| 연산자를 쓰는 라벨 규칙 | 노드 어피니티 | `required` 필수, `preferred` 선호 |
| 노드에서 Pod 밀어내기 | 테인트 | `NoSchedule`, `NoExecute` 필수 |
| 다른 Pod 근처·멀리 배치 | Pod 어피니티·안티어피니티 | 두 형태 모두 |
| 존·노드에 고르게 분산 | `topologySpreadConstraints` | `whenUnsatisfiable`이 결정 |
| 자리가 없을 때 누가 이기나 | `PriorityClass` | 선점 |
| 이름으로 노드 지정 | `nodeName` | 스케줄러 생략 |

```demo
placement-layers-cka
```

## 2. FailedScheduling 읽기

| 메시지 조각 | 뜻 | 조치 |
|---|---|---|
| `Insufficient cpu`·`Insufficient memory` | requests가 안 들어간다 | requests 축소 또는 용량 확보 |
| `untolerated taint` | 테인트가 막는다 | 톨러레이션 추가 또는 테인트 제거 |
| `didn't match Pod's node affinity/selector` | 라벨 불일치 | 라벨 또는 규칙 수정 |
| `unbound immediate PersistentVolumeClaims` | 클레임 미바인딩 | PVC 해결 |

```demo
failed-scheduling-cka
```

```check
q: "untolerated taint"의 조치는?
+ 톨러레이션 추가 또는 테인트 제거
- requests 증가
- PVC 삭제
why: 테인트가 Pod를 막고 있습니다.
```

## 3. 리소스와 오토스케일링

- CPU 초과는 스로틀링, 메모리 초과는 종료다.
- `Guaranteed`는 모든 컨테이너의 CPU·메모리 requests와 limits가 같아야 한다.
- `LimitRange`는 기본값, `ResourceQuota`는 총량. 거부는 ReplicaSet에 나타난다.
- HPA 식: ceil(현재 replica × 현재값 / 목표값).
- 축소 안정화 창 기본 300초, tolerance 기본 0.1.

```bash
kubectl set resources deployment web --requests=cpu=100m,memory=128Mi
kubectl autoscale deployment web --min=2 --max=10 --cpu=70%
kubectl top pod --sort-by=memory
```

```check
q: HPA의 축소 안정화 창 기본값은?
- 0초
- 15초
+ 300초
why: 늘릴 때는 0초, 줄일 때는 300초입니다.
```

## 4. 스토리지

| 질문 | 답 |
|---|---|
| 컨테이너 재시작에도 남는가 | `emptyDir` 이상 |
| Pod 삭제에도 남는가 | PVC를 통한 PV. `hostPath`는 같은 노드에서만 |
| 노드 하나만 읽기·쓰기 | `ReadWriteOnce` |
| Pod 하나만 읽기·쓰기 | `ReadWriteOncePod` |
| 클레임 삭제 후 데이터 보존 | `persistentVolumeReclaimPolicy: Retain` |
| 스케줄링까지 프로비저닝 지연 | `WaitForFirstConsumer` |
| 클레임 확장 | `allowVolumeExpansion: true` 후 request 수정 |

## 5. 검증 체크리스트

| 바꾼 것 | 확인 방법 |
|---|---|
| requests·limits | `kubectl get pod -o jsonpath='{.items[*].spec.containers[*].resources}'` |
| 노드 배치 | `kubectl get pods -o wide` |
| 테인트·라벨 | `kubectl describe node worker1` |
| HPA | `kubectl get hpa`에 `<unknown>`이 아닌 숫자 |
| PV·PVC | `kubectl get pv,pvc`에서 `Bound` |
| 마운트한 데이터 | `kubectl exec`로 경로 나열 |

## 6. 시험 습관

- `--dry-run=client -o yaml`로 뼈대를 만들고 빠진 블록만 추가한다.
- `kubectl explain pod.spec.affinity --recursive`로 브라우저 없이 필드 이름을 떠올린다.
- 스케줄링 규칙을 고친 뒤에는 `-o wide`로 노드를 확인한다.
- 스토리지 작업 뒤에는 PVC가 `Bound`인지, 컨테이너 안에 경로가 있는지 확인한다.

## 정리와 직접 해보기

- 배치는 층층이 결정된다. 어드미션이 객체를 받고, 스케줄러가 requests·셀렉터·어피니티·테인트로 노드를 거르고, kubelet이 limits를 강제한다.
- HPA는 requests와 Metrics API로 움직인다. 하나라도 빠지면 `<unknown>`이 보인다.
- 스토리지는 StorageClass → PV → PVC → Pod 사슬이다. 문제는 이 사슬을 따라 추적한다.
- 시험에서는 context와 네임스페이스를 먼저 확인하고, 최소한만 바꾼 뒤 검증한다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Taints and Tolerations", "Persistent Volumes", "Horizontal Pod Autoscaling".

### 과제 1: Pending Pod 원인 찾기

Pod `api`가 `Pending`이다. 노드 테인트를 지우지 말고 원인을 찾아 고쳐라.

```bash
kubectl describe pod api | sed -n '/Events/,$p'
kubectl get nodes --show-labels
kubectl describe node worker1 | grep -E 'Taints|cpu|memory'
kubectl get pod api -o yaml > api.yaml
# 톨러레이션을 추가하거나 셀렉터를 고친 뒤:
kubectl replace --force -f api.yaml
kubectl get pod api -o wide
```

### 과제 2: 공유 볼륨을 쓰는 로그 사이드카

`nginx` 컨테이너와, `/var/log/nginx`에 마운트한 `emptyDir`로 접근 로그를 tail하는 `busybox:1.36` 컨테이너를 가진 Pod `logger`를 만들어라.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: logger
spec:
  containers:
  - name: nginx
    image: nginx
    volumeMounts:
    - name: logs
      mountPath: /var/log/nginx
  - name: tail
    image: busybox:1.36
    command: ["sh", "-c", "touch /var/log/nginx/access.log; tail -f /var/log/nginx/access.log"]
    volumeMounts:
    - name: logs
      mountPath: /var/log/nginx
  volumes:
  - name: logs
    emptyDir: {}
```

```bash
kubectl apply -f logger.yaml
kubectl logs logger -c tail
```

### 과제 3: 요청, 마운트, 확장

확장을 허용하는 클래스 `fast`로 `1Gi` PVC `store`를 만들어 Pod `store-pod`에 마운트한 뒤 `2Gi`로 늘려라.

```bash
# storageClassName: fast 인 PVC 매니페스트를 적용하고 Pod를 만든다
kubectl patch pvc store -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
kubectl get pvc store -o jsonpath='{.status.capacity.storage}{"\n"}'
```

### 과제 4: 중요한 Pod 우선

값 `100000`인 PriorityClass `critical`을 만들어 Deployment `web`에 지정하라.

```bash
kubectl create priorityclass critical --value=100000
kubectl patch deployment web -p '{"spec":{"template":{"spec":{"priorityClassName":"critical"}}}}'
kubectl get pods -o custom-columns=NAME:.metadata.name,PRIORITY:.spec.priority
```

- **필터링** : 스케줄러가 Pod를 실행할 수 없는 노드를 빼는 단계.
- **선점** : 높은 우선순위 Pod의 자리를 만들려고 낮은 것을 내보내는 것.
- **QoS 클래스** : Pod의 requests·limits에서 정해지는 등급.
- **replica** : 컨트롤러가 관리하는 Pod 사본 하나.
- **Bound** : 클레임과 볼륨이 짝지어진 상태.
- **Released** : 클레임은 사라졌지만 회수되지 않은 볼륨 상태.
- **기본 StorageClass** : 클래스를 지정하지 않은 클레임이 쓰는 클래스.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod가 CPU 8개를 요청하는데 그만큼의 allocatable을 가진 노드가 없다. Pod 상태는?

A) `Running`이지만 노드에 남은 만큼으로 CPU 사용이 스로틀링된다  
B) `OOMKilled`  
C) `FailedScheduling` 이벤트와 함께 `Pending`  
D) `CrashLoopBackOff`  

**정답: C**  
해설: 스케줄링은 requests 기준이다. 맞는 노드가 없으면 `Pending`이다. 나머지는 컨테이너가 시작돼야 생기는 상태다.

---

**문제 2.** 컨테이너 하나인 Pod의 CPU·메모리 requests와 limits가 같다. QoS 클래스는?

A) `Guaranteed`  
B) `Burstable`  
C) `BestEffort`  
D) `Critical`  

**정답: A**  
해설: 모든 컨테이너에서 CPU와 메모리의 requests와 limits가 같으면 `Guaranteed`다. `Critical`이라는 QoS 클래스는 없다.

---

**문제 3.** `node-db`에는 데이터베이스 Pod만, 데이터베이스 Pod는 그 노드에만 두고 싶다. 양방향을 모두 만족하는 조합은?

A) 데이터베이스 Pod에 톨러레이션만  
B) 데이터베이스 Pod에 `nodeSelector`만  
C) 데이터베이스 Pod에 더 높은 PriorityClass를 주고 노드에는 라벨을 붙인다  
D) 노드에 테인트, 데이터베이스 Pod에 톨러레이션과 노드 셀렉터  

**정답: D**  
해설: 테인트는 다른 Pod를 막고, 톨러레이션은 데이터베이스 Pod를 들이며, 셀렉터는 다른 곳에서 실행되지 않게 한다. 하나만 쓰면 한 방향이 열린다.

---

**문제 4.** `defaultRequest`가 있는 LimitRange를 만든 뒤 기본값을 받는 Pod는?

A) 클러스터의 모든 Pod가 즉시  
B) 이후 해당 네임스페이스에 생성되며 값을 생략한 Pod  
C) 네임스페이스의 기존 Pod가 노드 재부팅이나 drain을 거칠 때  
D) StatefulSet이 소유한 Pod만  

**정답: B**  
해설: LimitRange는 어드미션 시점에 동작하므로 해당 네임스페이스의 새 객체에만 영향을 준다.

---

**문제 5.** `kubectl top node`가 Metrics API를 사용할 수 없다는 오류를 낸다. 알맞은 조치는?

A) etcd를 재시작한다  
B) 모든 노드의 kubelet 서비스 파일에 `--enable-metrics` 옵션을 추가하고 다시 불러온다  
C) metrics-server가 설치돼 있고 APIService가 Available인지 확인한다  
D) 메트릭 수집을 위해 HPA를 만든다  

**정답: C**  
해설: Metrics API는 metrics-server 같은 애드온이 제공한다. HPA는 지표를 쓰는 쪽이지 만드는 쪽이 아니다.

---

**문제 6.** `minReplicas: 2`인 HPA에서 replica 2개의 CPU가 20%, 목표가 60%다. 결과는?

A) 1개로 줄인다  
B) 불필요하다며 HPA를 삭제한다  
C) 0개로 줄인다  
D) 2개를 유지한다  

**정답: D**  
해설: 식의 결과는 ceil(2 × 20 / 60) = 1이지만 `minReplicas`가 하한이다.

---

**문제 7.** 클러스터 전체에서 Pod 하나만 볼륨에 쓸 수 있게 보장하는 액세스 모드는?

A) `ReadWriteOncePod`  
B) `ReadWriteOnce`  
C) `ReadOnlyMany`  
D) `ReadWriteMany`  

**정답: A**  
해설: `ReadWriteOnce`는 Pod가 아니라 노드 하나로 제한한다. Pod 단위 제한은 `ReadWriteOncePod`이며 CSI가 필요하다.

---

**문제 8.** `dev`에 PVC `data`가 있다. `test`의 Pod가 `claimName: data`를 참조하면?

A) 클레임 이름은 클러스터 전체에서 공유되므로 `dev`의 볼륨을 마운트한다  
B) 자기 네임스페이스에서 클레임을 찾지 못해 시작하지 못한다  
C) `test`에 PVC 사본이 만들어진다  
D) 대신 `emptyDir`로 실행된다  

**정답: B**  
해설: PVC는 네임스페이스에 속하며 Pod는 같은 네임스페이스의 클레임만 쓸 수 있다.

---

**문제 9.** 존재하지 않는 StorageClass를 지정한 클레임이 있고 일치하는 PV도 없다. 결과는?

A) 생성 시 거부된다  
B) 기본 클래스로 조용히 대체된다  
C) 클레임이 `Pending`으로 남는다  
D) `hostPath` PV가 생성된다  

**정답: C**  
해설: 객체는 받아들여지지만 충족할 수 없다. `kubectl describe pvc`에서 이유를 본다. 클래스를 지정하면 기본 클래스는 적용되지 않는다.

---

**문제 10.** Pod가 `Pending`인데 이유를 모른다. 가장 먼저 실행할 명령은?

A) `kubectl logs <pod>`  
B) `kubectl exec -it <pod> -- sh`  
C) `kubectl rollout restart`  
D) `kubectl describe pod <pod>`  

**정답: D**  
해설: `Pending` Pod에는 실행 중인 컨테이너가 없어 로그도, exec 대상도 없다. `describe`의 이벤트가 이유를 알려 준다.
