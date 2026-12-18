<!-- layout: steps -->
# Day 5 - 3주차 복습: 환경·구성·보안

3주차를 되짚는다. 요구에 맞는 객체를 고르고, 필드가 들어갈 위치를 틀리지 않는 것이 중심이다.

## 1. 요구에 맞는 객체

| 요구 | 객체 또는 필드 |
|---|---|
| 비밀이 아닌 설정 | ConfigMap |
| 비밀번호, 토큰, 인증서 | Secret |
| 컨테이너별 CPU·메모리 기본값 | LimitRange |
| 네임스페이스 전체 상한 | ResourceQuota |
| API를 대하는 Pod의 신원 | ServiceAccount |
| 그 신원의 권한 | Role 또는 ClusterRole과 바인딩 |
| 사용자 ID, capability, 루트 읽기 전용 | `securityContext` |
| 새 리소스 타입 | CustomResourceDefinition |

```demo
week3-map-ckad
```

## 2. 손에 익힐 명령

```bash
kubectl create cm cfg --from-literal=k=v
kubectl create secret generic sec --from-literal=k=v
kubectl create quota q --hard=pods=5,requests.cpu=1
kubectl set resources deploy web --requests=cpu=100m --limits=cpu=200m
kubectl set env deploy web --from=secret/sec
kubectl create sa app
kubectl set serviceaccount deploy web app
kubectl create role r --verb=get,list --resource=pods
kubectl create rolebinding rb --role=r --serviceaccount=default:app
kubectl auth can-i list pods --as=system:serviceaccount:default:app
kubectl api-resources --api-group=example.com
```

LimitRange와 `securityContext`는 명령형 생성 방법이 없다. 문서의 예제를 복사해 고친다.

## 3. 문제 해결 순서

1. `kubectl get pod`로 상태 단어를 본다.
2. `kubectl describe pod`로 이벤트를 본다.
3. Pod가 아예 없으면 `kubectl describe rs`와 `kubectl get events --sort-by=.metadata.creationTimestamp`를 본다.
4. `kubectl logs`를 본다(크래시 후에는 `--previous`).

| 상태 또는 메시지 | 확인할 곳 |
|---|---|
| `Insufficient`와 `Pending` | requests와 노드 용량 |
| `exceeded quota` | `kubectl describe quota` |
| `CreateContainerConfigError` | 없는 ConfigMap·Secret 키, 또는 `runAsNonRoot` 충돌 |
| `OOMKilled` | 메모리 limit |
| 애플리케이션 로그의 `forbidden` | ServiceAccount의 RoleBinding |
| `Read-only file system` | `readOnlyRootFilesystem`, `emptyDir` 마운트 |

```demo
week3-symptom-ckad
```

```check
q: Pod가 아예 없으면 먼저 볼 것은?
- -kubectl logs
+ describe rs와 events
- -kubectl exec
why: Pod가 없으면 로그도 없습니다.
```

## 4. 설정이 들어가는 위치

```yaml
spec:                              # Pod spec (Deployment에서는 template.spec)
  serviceAccountName: app
  automountServiceAccountToken: false
  securityContext: {runAsUser: 1000, fsGroup: 2000}
  volumes:
  - name: tmp
    emptyDir: {}
  containers:
  - name: app
    image: busybox:1.36
    envFrom:
    - secretRef: {name: sec}
    resources:
      requests: {cpu: 100m, memory: 64Mi}
      limits: {cpu: 200m, memory: 128Mi}
    securityContext:
      readOnlyRootFilesystem: true
      capabilities: {drop: ["ALL"]}
    volumeMounts:
    - {name: tmp, mountPath: /tmp}
```

- 이 도메인의 실수는 대개 들여쓰기다. 컨테이너에 속한 필드를 Pod 수준에 두거나 그 반대다.
- `kubectl apply`는 알 수 없는 필드를 알려 준다. 추측하지 말고 그 오류를 읽는다. `kubectl explain pod.spec.securityContext`는 해당 수준에서 허용되는 필드를 보여 준다.

```check
q: LimitRange의 명령형 생성 방법은?
- -kubectl create limitrange
+ 없다. 문서 예제를 고친다
- -kubectl set limits
why: securityContext도 마찬가지입니다.
```

## 정리와 직접 해보기

- Application Environment, Configuration and Security는 CKAD의 25%로 비중이 가장 크다.
- ConfigMap과 Secret은 명령형으로 만들고 `env`, `envFrom`, 볼륨으로 사용한다.
- 자원: requests는 배치, limits는 강제, LimitRange는 빈칸 채우기, ResourceQuota는 총량 제한이다.
- 보안: API 접근은 ServiceAccount와 RBAC가, 프로세스의 권한은 `securityContext`가 정한다.
- CRD는 API를 확장하고, 동작은 컨트롤러가 만든다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs

### 과제 1 — 설정을 주입한 강화 Deployment

네임스페이스 `sec`에서 Deployment `app`(이미지 `busybox:1.36`, 명령 `sleep 3600`)을 실행한다. ServiceAccount는 `app-sa`, 변수 `MODE`는 ConfigMap `app-cfg`에서 받고, UID 2000과 읽기 전용 루트 파일시스템을 적용한다.

풀이:

```bash
kubectl create ns sec
kubectl -n sec create sa app-sa
kubectl -n sec create cm app-cfg --from-literal=MODE=prod
kubectl -n sec create deploy app --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > app.yaml
```

Pod 템플릿을 수정한다.

```yaml
    spec:
      serviceAccountName: app-sa
      securityContext:
        runAsUser: 2000
      containers:
      - name: busybox
        image: busybox:1.36
        command: ["sleep", "3600"]
        env:
        - name: MODE
          valueFrom:
            configMapKeyRef: {name: app-cfg, key: MODE}
        securityContext:
          readOnlyRootFilesystem: true
```

그런 다음 `kubectl apply -f app.yaml`을 실행한다.

확인:

```bash
kubectl -n sec exec deploy/app -- sh -c 'id; echo $MODE; touch /x'
```

`touch`는 실패해야 한다.

### 과제 2 — 아무것도 뜨지 않는 원인 찾기

네임스페이스 `team`의 Deployment에 Pod가 하나도 없다.

풀이:

```bash
kubectl -n team describe rs | tail -20
kubectl -n team describe quota
kubectl -n team set resources deploy web --requests=cpu=100m,memory=64Mi --limits=cpu=200m,memory=128Mi
```

확인:

```bash
kubectl -n team rollout status deploy/web
```

### 📖 용어

- **네임스페이스** : 이름, 정책, 쿼터를 구분하는 범위.
- **어드미션** : 객체가 저장되기 전에 적용되는 검사나 변경.
- **쿼터 scope** : 쿼터가 세는 Pod를 좁히는 필터.
- **RBAC** : 역할과 바인딩으로 구성하는 역할 기반 접근 제어.
- **최소 권한** : 필요한 권한만 부여하는 원칙.
- **Operator** : 커스텀 리소스로 애플리케이션을 관리하는 컨트롤러.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 아무 값도 지정하지 않은 컨테이너에 기본 메모리 request를 주는 객체는?

A) ResourceQuota  
B) LimitRange  
C) PriorityClass  
D) PodDisruptionBudget  

**정답: B**  
해설: LimitRange가 어드미션에서 기본값을 주입한다. 쿼터는 총량만 제한하고, PriorityClass는 우선순위를, PDB는 가용성을 다룬다.

---

**문제 2.** 애플리케이션에 DB 비밀번호를 이미지나 Pod 매니페스트에 드러내지 않고 전달하려면?

A) Deployment에서 `envFrom`으로 불러오는 ConfigMap 키  
B) downward API로 읽는 Deployment의 annotation  
C) Pod 템플릿에 직접 적은 `env` 값  
D) `secretKeyRef`나 볼륨으로 참조하는 Secret  

**정답: D**  
해설: 민감한 값을 위한 객체가 Secret이며 RBAC로 접근을 제한할 수 있다. 나머지는 비밀이 아닌 객체에 비밀번호가 평문으로 남는다.

---

**문제 3.** 만료 시간이 있는 ServiceAccount 토큰을 만드는 명령은?

A) `kubectl create token app-sa --duration=30m`  
B) `kubectl create secret token app-sa --ttl=30m`  
C) `kubectl get sa app-sa -o token --expire=30m`  
D) `kubectl auth token app-sa --duration=30m`  

**정답: A**  
해설: `kubectl create token`은 TokenRequest API로 기한이 있는 토큰을 요청한다. 나머지 형태의 명령은 없다.

---

**문제 4.** Pod 수준에 `runAsUser: 1000`, 한 컨테이너에 `runAsUser: 2000`을 지정했다. 그 컨테이너의 UID는?

A) Pod 설정이 우선이므로 1000  
B) 두 설정이 상쇄되어 0  
C) 컨테이너 설정이 덮어쓰므로 2000  
D) 어드미션에서 Pod가 거부되어 실행되지 않음  

**정답: C**  
해설: 컨테이너의 `securityContext` 필드는 그 컨테이너에 대해 Pod 값을 덮어쓴다. 다른 컨테이너는 1000을 유지한다.

---

**문제 5.** 네임스페이스 쿼터가 `limits.cpu`를 제한한다. LimitRange 없이 CPU limit이 없는 Pod를 제출하면?

A) 노드 용량과 같은 limit으로 실행된다  
B) 생성된 뒤 쿼터가 늘 때까지 `Pending`에 머문다  
C) 실행되지만 쿼터에는 계산되지 않는다  
D) 어드미션에서 거부된다  

**정답: D**  
해설: 컴퓨트 쿼터가 있으면 모든 Pod가 해당 값을 명시해야 하고, 아니면 요청이 거부된다. 객체가 저장되지 않으므로 `Pending`도 될 수 없다.

---

**문제 6.** 내장 ClusterRole `view`를 사용해 한 네임스페이스에서만 조회 권한을 주려면?

A) 그 네임스페이스에 `view`를 참조하는 RoleBinding을 만든다  
B) `view`를 참조하는 ClusterRoleBinding을 만든다  
C) ServiceAccount의 annotation에 `view`를 복사한다  
D) Pod의 `securityContext`에 `view`를 추가한다  

**정답: A**  
해설: RoleBinding은 ClusterRole의 규칙을 자기 네임스페이스로 한정한다. ClusterRoleBinding은 전체에 부여하며, 나머지 두 방법은 아무 권한도 주지 않는다.

---

**문제 7.** 컨테이너의 모든 리눅스 capability를 제거하는 설정은?

A) Pod의 `securityContext`에 `privileged: false`  
B) 컨테이너의 `securityContext`에 `runAsNonRoot: true`  
C) 컨테이너의 `securityContext`에 `capabilities: {drop: ["ALL"]}`  
D) Pod의 `securityContext`에 `capabilities: {drop: ["CAP_ALL"]}`  

**정답: C**  
해설: capability는 컨테이너별로 제거하며 `CAP_` 접두사 없이 쓴다. 나머지는 capability를 제거하지 않거나 위치와 이름이 잘못됐다.

---

**문제 8.** 커스텀 리소스를 `kubectl apply`하니 `no matches for kind`가 나온다. 유력한 원인은?

A) 컨트롤러 Deployment의 레플리카가 0이다  
B) CRD가 없거나 `apiVersion`이 틀렸다  
C) Pod의 ServiceAccount에 RoleBinding이 없다  
D) 객체 이름이 CRD의 plural 이름보다 길다  

**정답: B**  
해설: API 서버가 그 타입을 모르는 것이다. 컨트롤러가 멈춰도 생성은 되고, Pod 권한은 무관하며, 그런 이름 길이 규칙은 없다.

---

**문제 9.** ConfigMap이 바뀐 뒤 재시작 없이 결국 새 값을 보게 되는 방식은?

A) ConfigMap 전체를 마운트한 볼륨  
B) `configMapKeyRef`로 설정한 변수  
C) `envFrom`으로 불러온 변수  
D) `subPath`로 마운트한 파일  

**정답: A**  
해설: kubelet은 디렉터리 마운트를 지연 후 갱신한다. 환경 변수는 시작 시 고정되고 `subPath` 파일은 갱신되지 않는다. 애플리케이션이 파일을 다시 읽어야 반영된다.

---

**문제 10.** 컨테이너가 `OOMKilled` 사유로 반복 종료된다. 해결하는 변경은?

A) 컨테이너의 CPU request를 올린다  
B) 네임스페이스의 `pods` 쿼터를 올린다  
C) `runAsUser`를 더 큰 UID로 바꾼다  
D) 메모리 limit을 올리거나 사용량을 줄인다  

**정답: D**  
해설: 이 사유는 메모리 limit 초과를 뜻한다. CPU request, Pod 수, 사용자 ID는 메모리 limit과 관계가 없다.
