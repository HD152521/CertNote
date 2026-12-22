<!-- layout: steps -->
# Day 2 - 종합 과제 1세트

오늘은 워크로드, 스케줄링, 스토리지, RBAC를 섞은 과제 6개를 시간을 재며 푼다.

## 1. 세트 진행 방법

| 과제 | 도메인 | 목표 시간 |
|---|---|---|
| 1 ServiceAccount RBAC | 클러스터 아키텍처 | 5분 |
| 2 롤링 업데이트와 롤백 | 워크로드 | 5분 |
| 3 PV·PVC 정적 프로비저닝 | 스토리지 | 8분 |
| 4 테인트와 레이블 스케줄링 | 스케줄링 | 7분 |
| 5 ConfigMap·Secret Pod | 워크로드 | 7분 |
| 6 etcd 스냅샷 | 클러스터 아키텍처 | 8분 |

kubeadm, kind 등으로 만든 연습 클러스터를 쓴다. 6번은 kubeadm 방식 컨트롤 플레인이 필요하다.

## 2. RBAC 범위

| 필요 | 객체 |
|---|---|
| 한 네임스페이스 안의 권한 | Role과 RoleBinding |
| 클러스터 범위 객체나 전체 네임스페이스 권한 | ClusterRole과 ClusterRoleBinding |
| ClusterRole을 한 네임스페이스에서 재사용 | ClusterRole을 참조하는 RoleBinding |

```demo
rbac-scope-cka
```

## 3. PV와 PVC 바인딩

클레임은 스토리지 클래스, 접근 모드, 크기가 맞아야 바인딩된다. PV는 요청보다 클 수 있지만 작을 수는 없다.

```demo
pvc-match-cka
```

```check
q: 500Mi 요청에 바인딩될 수 없는 PV는?
- 1Gi
+ 100Mi
- 500Mi
why: 요청보다 작으면 안 됩니다.
```

## 4. 이 세트의 함정

| 과제 | 함정 | 대비 |
|---|---|---|
| 1 | Role을 다른 네임스페이스에 생성 | 모든 명령에 `-n ci` |
| 2 | 컨테이너 이름이 Deployment 이름과 다름 | `kubectl get deploy web -o wide`로 확인 |
| 3 | 클레임이 기본 클래스에 붙음 | 두 객체에 `storageClassName` 지정 |
| 4 | 셀렉터 없는 톨러레이션 | 레이블과 `nodeSelector` 추가 |
| 5 | 실행 중 Pod의 볼륨 편집 | Pod 다시 생성 |
| 6 | 잘못된 인증서 파일 | etcd 매니페스트에서 경로 확인 |

- `etcdctl`의 인증서 경로는 `/etc/kubernetes/manifests/etcd.yaml`에서 언제든 읽을 수 있으니 외울 필요가 없다.
- `-o yaml`로 보이는 Secret 값은 base64 인코딩일 뿐 암호화가 아니다.

```check
q: -o yaml로 보이는 Secret 값은?
+ base64 인코딩
- 암호화
- 해시
why: 누구나 디코딩할 수 있습니다.
```

## 5. 일찍 끝냈다면

- 과제 1을 RoleBinding으로 묶은 ClusterRole로 다시 풀고, 권한이 한 네임스페이스 안에 머무는지 확인한다.
- 과제 3에서 클레임을 삭제해 보고 `Retain` PV가 `Released` 상태가 되는 것을 관찰한다.
- 과제 4를 `nodeSelector` 대신 노드 어피니티로 다시 푼다.

## 6. 자기 채점

- 확인 결과가 과제 문장과 정확히 맞을 때만 통과로 표시한다.
- 실패한 것은 원인이 지식, 타이핑, 오독 중 무엇인지 적는다.
- 실패한 과제는 다음 날 풀이를 보지 않고 다시 푼다.

## 정리와 직접 해보기

- 이 세트는 워크로드, 스케줄링, 스토리지, RBAC를 섞는다. 시험이 도메인을 넘나드는 방식과 같다.
- 6개 과제에 40분을 주고 풀이를 확인한다.
- 타이핑 전에 네임스페이스, 이름, 레이블, 출력 경로를 먼저 읽는다.
- 드라이 런으로 기본 매니페스트를 만들고 빠진 필드만 더한다.
- 과제마다 확인 명령이 있다. 통과할 때까지 끝난 것이 아니다.

<!-- more -->
허용 문서: `kubernetes.io/docs/reference/access-authn-authz/rbac/`, `kubernetes.io/docs/concepts/storage/persistent-volumes/`, `kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/`.

### 과제 1. ServiceAccount 권한

`ci` 네임스페이스에 Deployment를 get, list, create, update할 수 있는 ServiceAccount `deployer`를 만들어라.

풀이:

```bash
k create ns ci
k create sa deployer -n ci
k create role deploy-mgr --verb=get,list,create,update --resource=deployments.apps -n ci
k create rolebinding deploy-mgr --role=deploy-mgr --serviceaccount=ci:deployer -n ci
```

확인:

```bash
k auth can-i create deployments --as=system:serviceaccount:ci:deployer -n ci
k auth can-i delete deployments --as=system:serviceaccount:ci:deployer -n ci
```

### 과제 2. 업데이트와 롤백

Deployment `web`(레플리카 3, `nginx:1.26`)을 `maxUnavailable: 0`으로 `nginx:1.27`로 올린 뒤 롤백하라.

풀이:

```bash
k create deploy web --image=nginx:1.26 --replicas=3
k patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxUnavailable":0,"maxSurge":1}}}}'
k set image deploy/web nginx=nginx:1.27
k rollout status deploy/web
k rollout history deploy/web
k rollout undo deploy/web
```

확인:

```bash
k get deploy web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

### 과제 3. PV, PVC, Pod

스토리지 클래스 `manual`의 1Gi `hostPath` PV `data-pv`, 500Mi 클레임 `data-pvc`, 이를 `/data`에 마운트하는 Pod를 만들어라.

풀이:

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: data-pv
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /mnt/data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data-pvc
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: data-pod
spec:
  containers:
  - name: app
    image: nginx
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data-pvc
```

확인:

```bash
k get pv,pvc
k get pod data-pod
```

### 과제 4. 전용 노드

`worker1`에 `tier=gpu:NoSchedule` 테인트와 `tier=gpu` 레이블을 주고, Pod `gpu-job`이 거기서만 실행되게 하라.

풀이:

```bash
k taint node worker1 tier=gpu:NoSchedule
k label node worker1 tier=gpu
k run gpu-job --image=nginx --dry-run=client -o yaml > gpu.yaml
```

`spec` 아래에 추가한다.

```yaml
  nodeSelector:
    tier: gpu
  tolerations:
  - key: tier
    operator: Equal
    value: gpu
    effect: NoSchedule
```

확인:

```bash
k apply -f gpu.yaml
k get pod gpu-job -o wide
k taint node worker1 tier=gpu:NoSchedule-
```

마지막 명령은 확인 뒤 테인트를 제거한다.

### 과제 5. Pod에 설정 주입

`LOG_LEVEL=debug`인 ConfigMap `app-cfg`와 `token=abc123`인 Secret `app-sec`를 만들고, ConfigMap은 환경 변수로, Secret은 `/etc/secret`에 마운트하라.

풀이:

```bash
k create cm app-cfg --from-literal=LOG_LEVEL=debug
k create secret generic app-sec --from-literal=token=abc123
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: cfg-pod
spec:
  containers:
  - name: app
    image: busybox:1.28
    command: ["sleep", "3600"]
    envFrom:
    - configMapRef:
        name: app-cfg
    volumeMounts:
    - name: sec
      mountPath: /etc/secret
      readOnly: true
  volumes:
  - name: sec
    secret:
      secretName: app-sec
```

확인:

```bash
k exec cfg-pod -- sh -c 'echo $LOG_LEVEL; cat /etc/secret/token'
```

### 과제 6. etcd 스냅샷

`/opt/snap.db`에 스냅샷을 저장하고 상태를 확인하라.

풀이:

```bash
ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/snap.db
```

확인:

```bash
etcdutl snapshot status /opt/snap.db --write-out=table
```

- **Role** : 네임스페이스 범위의 권한 묶음.
- **RoleBinding** : 주체에게 역할을 부여하는 객체.
- **PersistentVolume** : 클러스터에서 쓸 수 있는 저장 공간.
- **PersistentVolumeClaim** : 사용자가 저장 공간을 요청하는 객체.
- **톨러레이션** : 테인트 노드에 스케줄되도록 허용하는 Pod 설정.
- **스냅샷** : 특정 시점의 etcd 데이터 복사본.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `ci`의 ServiceAccount `deployer`가 거기서 Deployment를 만들 수 있는지 확인하는 명령은?

A) `kubectl auth can-i create deployments --as=system:serviceaccount:ci:deployer -n ci`  
B) `kubectl auth can-i create deployments --as=deployer --as-group=system:serviceaccounts -n ci`  
C) `kubectl get rolebinding deployer -n ci -o yaml`  
D) `kubectl describe sa deployer -n ci --permissions`  

**정답: A**  
해설: ServiceAccount는 `system:serviceaccount:namespace:name`으로 가장한다. 단순 사용자 이름은 다른 주체이고, 바인딩 조회는 권한을 평가하지 않으며, 마지막 플래그는 없다.

---

**문제 2.** PVC가 `Pending`이다. PV는 1Gi, `ReadWriteOnce`, 클래스 `manual`이고 클레임은 500Mi, `ReadWriteOnce`, 클래스 `standard`다. 이유는?

A) 클레임이 PV가 제공하는 것보다 적은 용량을 요청한다  
B) `hostPath`를 쓰는 PV는 PVC가 절대 요청할 수 없다  
C) 회수 정책 `Retain`이 최초 바인딩을 막는다  
D) 두 객체의 스토리지 클래스 이름이 일치하지 않는다  

**정답: D**  
해설: 바인딩에는 클래스 일치가 필요하다. 더 큰 PV는 괜찮고 `hostPath` 볼륨도 요청할 수 있으며, 회수 정책은 해제 뒤에만 의미가 있다.

---

**문제 3.** 롤링 업데이트에서 `maxUnavailable: 0`, `maxSurge: 1`의 효과는?

A) 새 Pod를 만들기 전에 이전 Pod를 모두 삭제한다  
B) 새 Pod가 available이 되어야 이전 Pod 하나를 제거한다  
C) `kubectl rollout resume`을 실행할 때까지 업데이트가 멈춘다  
D) 업데이트 중에는 레플리카가 항상 하나만 실행된다  

**정답: B**  
해설: 사용 불가를 허용하지 않으므로 먼저 추가 Pod를 만들고, 그것이 available이 된 뒤에야 이전 것을 지운다. 먼저 전부 지우는 것은 `Recreate` 전략이다.

---

**문제 4.** Pod가 `tier=gpu:NoSchedule`을 허용하는데, 그 노드에서만 실행되어야 한다. 무엇이 더 필요한가?

A) 없다. 톨러레이션이 Pod를 그 노드로 끌어당긴다  
B) `NoExecute` 효과의 두 번째 톨러레이션  
C) 노드 레이블과 맞는 `nodeSelector` 또는 노드 어피니티  
D) 다른 Pod보다 값이 큰 PriorityClass  

**정답: C**  
해설: 톨러레이션은 테인트 노드에 스케줄되는 것을 허용할 뿐 끌어당기지 않는다. 배치를 강제하려면 레이블 선택이 필요하다.

---

**문제 5.** etcd 스냅샷 파일을 새 데이터 디렉터리로 복원하는 도구와 하위 명령은?

A) `--data-dir`를 준 `etcdutl snapshot restore`  
B) 스냅샷 파일 경로를 준 `kubectl restore`  
C) 스냅샷 파일을 준 `kubeadm upgrade apply`  
D) etcd 컨테이너에 대한 `crictl restore`  

**정답: A**  
해설: 스냅샷 파일을 다루는 오프라인 작업은 `etcdutl`로 한다. 나머지는 etcd 복원 도구가 아니다.
