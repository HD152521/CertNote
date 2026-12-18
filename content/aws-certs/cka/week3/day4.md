<!-- layout: steps -->
# Day 4 - PVC, StorageClass, 동적 프로비저닝

오늘은 PVC가 PV에 바인딩되는 조건과, StorageClass로 볼륨을 자동으로 만드는 방법을 본다.

## 1. 정적과 동적 프로비저닝

| | 정적 | 동적 |
|---|---|---|
| PV를 만드는 쪽 | 관리자가 미리 | 클레임이 생기면 프로비저너가 |
| StorageClass 필요 | 아니오 | 예 |
| 크기 | PV 크기 그대로, 요청보다 클 수 있다 | 클레임 요청대로(드라이버 제약 범위) |

## 2. PVC와 바인딩 조건

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: app
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
  namespace: app
spec:
  containers:
  - name: nginx
    image: nginx
    volumeMounts:
    - name: data
      mountPath: /usr/share/nginx/html
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data
```

클레임은 다음이 모두 맞아야 PV에 바인딩된다.

- `storageClassName`이 같다
- PV 용량이 요청 이상이다
- PV가 요청한 액세스 모드를 제공한다
- `volumeMode`가 같다
- 클레임에 `selector`가 있으면 PV 라벨과 일치한다

바인딩은 배타적이다. 500Mi 클레임에 10Gi PV가 맞으면 PV 전체를 가져간다. 특정 PV를 지정하려면 클레임에 `spec.volumeName`을 쓴다.

```check
q: 500Mi 클레임이 10Gi PV에 바인딩되면?
- 500Mi만 쓴다
+ PV 전체를 가져간다
- 바인딩이 거부된다
why: 바인딩은 1:1로 배타적입니다.
```

## 3. StorageClass

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: example.csi.driver
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
parameters:
  type: ssd
```

| 필드 | 의미 | 기본값 |
|---|---|---|
| `provisioner` | 볼륨을 만드는 플러그인·CSI 드라이버 | 필수 |
| `parameters` | 드라이버별 설정 | 없음 |
| `reclaimPolicy` | 만들어진 PV에 적용 | `Delete` |
| `volumeBindingMode` | `Immediate` 또는 `WaitForFirstConsumer` | `Immediate` |
| `allowVolumeExpansion` | 클레임 확장 허용 여부 | 불허 |
| `mountOptions` | 동적 생성 PV의 마운트 옵션 | 없음 |

- `kubernetes.io/no-provisioner`는 아무것도 만들지 않는다. `local` 볼륨에서 바인딩을 스케줄링까지 미루는 데 쓴다.
- `local` PV는 디스크가 있는 노드를 `nodeAffinity`로 반드시 선언해야 한다.

```demo
sc-name-cka
```

<!-- more -->
```bash
kubectl get storageclass
kubectl patch storageclass fast -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
```

- 기본 클래스는 이름 옆에 `(default)`가 보인다.
- 하나만 두는 것이 좋다. 여러 개면 가장 최근에 만든 것이 쓰인다.
- `storageClassName` 필드가 **없는** 클레임은 기본값을 받는다. `storageClassName: ""`인 클레임은 받지 않는다.
- 기본 클래스가 나중에 생기면 클래스 없는 기존 클레임이 그 클래스로 갱신된다.
<!-- /more -->

## 4. 바인딩 모드

- `Immediate`는 클레임 생성 즉시 프로비저닝한다. Pod가 실행될 수 없는 존·노드에 만들어질 수 있다.
- `WaitForFirstConsumer`는 Pod를 기다렸다가 스케줄 가능한 곳에 만든다. `kubectl describe pvc`에 첫 소비자를 기다린다는 메시지가 나온다.
- 이런 Pod에 `spec.nodeName`을 쓰지 않는다. 스케줄러를 건너뛰어 클레임이 `Pending`에 머문다. `nodeSelector`를 쓴다.

```demo
wffc-cka
```

```check
q: WaitForFirstConsumer 클래스의 PVC가 Pod 없이 Pending이면?
+ 정상이다
- 드라이버가 고장이다
- 용량이 부족하다
why: Pod가 생길 때까지 바인딩을 미룹니다.
```

## 5. 클레임 확장

```bash
kubectl patch pvc data -n app -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
kubectl get pvc data -n app
kubectl describe pvc data -n app
```

- StorageClass에 `allowVolumeExpansion: true`가 있어야 한다.
- 늘릴 수만 있고 줄일 수 없다.
- `FileSystemResizePending` 조건은 볼륨은 커졌고 파일시스템 확장이 대기 중이라는 뜻이다. 보통 Pod가 마운트할 때 처리된다.

<!-- more -->
StatefulSet의 `volumeClaimTemplates`는 replica마다 PVC를 하나씩 만든다. 이름은 `data-db-0`처럼 템플릿과 Pod 이름으로 정해진다. 기본적으로 StatefulSet을 지우거나 줄여도 클레임은 남는다.
<!-- /more -->

## 6. 컨트롤러에서 클레임 쓰기

replica가 여럿인 Deployment가 모두 같은 `claimName`을 지정하면 볼륨 하나를 공유한다. `ReadWriteOnce`라면 다른 노드의 replica는 연결하지 못해 attach 오류와 함께 `ContainerCreating`에 머문다. 다음 중 하나를 고른다.

| 필요 | 선택 |
|---|---|
| replica마다 자기 데이터 | `volumeClaimTemplates`를 가진 StatefulSet |
| 모든 replica가 같은 파일을 읽고 씀 | `ReadWriteMany`를 제공하는 드라이버 |
| 쓰는 쪽이 하나 | replica 1개와 `Recreate` 전략 |

```yaml
volumeClaimTemplates:
- metadata:
    name: data
  spec:
    accessModes: ["ReadWriteOnce"]
    storageClassName: fast
    resources:
      requests:
        storage: 1Gi
```

<!-- more -->
```bash
kubectl get pv,pvc -A
kubectl get pv --sort-by=.spec.capacity.storage
kubectl get pvc data -o jsonpath='{.spec.volumeName}{"\n"}'
kubectl get events -A --field-selector involvedObject.kind=PersistentVolumeClaim
```

용량순 정렬은 자주 나오는 작은 과제다. 과제가 지정한 파일에 출력을 저장하고 순서를 눈으로 확인한다.
<!-- /more -->

## 7. Pending 클레임 진단

1. `kubectl describe pvc <name>`의 이벤트를 읽는다.
2. `kubectl get sc`: 지정한 클래스가 있는가, 지정하지 않았다면 기본 클래스가 있는가?
3. 정적: `kubectl get pv`와 클래스·용량·액세스 모드·`volumeMode`를 비교한다.
4. `WaitForFirstConsumer`: 클레임을 쓰는 Pod가 있고 스케줄 가능한가?
5. 동적: 프로비저너 Pod가 실행 중인가? 로그를 확인한다.

## 정리와 직접 해보기

- **PVC**는 네임스페이스에 속한 저장소 요청이다. 클래스·크기·액세스 모드·볼륨 모드가 맞는 PV와 1:1로 바인딩된다.
- **StorageClass**는 필요할 때 PV를 만들어 주는 프로비저너를 지정한다. 이것이 **동적 프로비저닝**이다.
- `volumeBindingMode: WaitForFirstConsumer`는 클레임을 쓰는 Pod가 스케줄될 때까지 바인딩을 미루므로 PVC `Pending`이 정상일 수 있다.
- `storageClassName`을 생략하면 기본 클래스를 쓰고, `""`로 쓰면 클래스 없는 정적 PV를 요청한다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Persistent Volumes", "Storage Classes", "Change the default StorageClass".

### 과제 1: 정적 PV·PVC·Pod

PV `pv-web`(1Gi, RWO, 클래스 `manual`)이 있다. 500Mi를 `web-claim`으로 요청하고 Pod `web`의 `/data`에 마운트하라.

```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: web-claim
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
EOF
kubectl run web --image=nginx --dry-run=client -o yaml > web.yaml
# volumes[].persistentVolumeClaim.claimName: web-claim 과 mountPath /data 추가
kubectl apply -f web.yaml
kubectl get pvc web-claim
kubectl exec web -- df -h /data
```

### 과제 2: 새 StorageClass

프로비저너 `kubernetes.io/no-provisioner`, 바인딩 모드 `WaitForFirstConsumer`인 클래스 `slow`를 만들되 기본 클래스가 아니어야 한다.

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: slow
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer
```

```bash
kubectl apply -f sc.yaml
kubectl get sc slow
```

### 과제 3: 기본 클래스 옮기기

`fast`를 유일한 기본 클래스로 만들어라.

```bash
kubectl patch sc standard -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl patch sc fast -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
kubectl get sc
```

### 과제 4: 클레임을 특정 볼륨에 고정

조건에 맞는 PV가 둘이지만 클레임은 `pv-reports`를 써야 한다.

```yaml
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  volumeName: pv-reports
  resources:
    requests:
      storage: 500Mi
```

```bash
kubectl apply -f reports-claim.yaml
kubectl get pvc -o custom-columns=NAME:.metadata.name,VOLUME:.spec.volumeName,STATUS:.status.phase
```

- **PVC** : 네임스페이스 안에서 만드는 저장소 요청.
- **바인딩** : 클레임 하나와 볼륨 하나를 짝짓는 것.
- **StorageClass** : 저장소 종류와 만드는 방법을 적은 정의.
- **프로비저너** : 요청에 따라 볼륨을 만드는 구성 요소.
- **동적 프로비저닝** : 클레임이 요청하면 PV를 자동으로 만드는 것.
- **WaitForFirstConsumer** : Pod가 생길 때까지 프로비저닝을 미루는 바인딩 모드.
- **볼륨 확장** : 기존 클레임의 크기를 늘리는 것.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 새 PVC가 `Pending`이다. 클래스는 `WaitForFirstConsumer`이고 아직 이 클레임을 참조하는 Pod가 없다. 할 일은?

A) StorageClass를 지우고 다시 만든다  
B) 클레임을 사용하는 Pod를 만든다  
C) `reclaimPolicy`를 `Recycle`로 바꾼다  
D) API 서버를 재시작한다  

**정답: B**  
해설: 이 바인딩 모드는 소비자가 스케줄될 때까지 일부러 기다린다. 고장이 아니다.

---

**문제 2.** 기본 StorageClass가 있는 클러스터에서 클래스 없는 정적 PV에 바인딩해야 한다. 어떻게 쓰는가?

A) `storageClassName`을 생략한다  
B) `storageClassName: default`로 쓴다  
C) `volumeMode: Block`으로 쓴다  
D) `storageClassName: ""`로 쓴다  

**정답: D**  
해설: 필드를 생략하면 기본 클래스가 적용된다. 빈 문자열은 클래스 없음을 명시하고 동적 프로비저닝을 끈다.

---

**문제 3.** PVC를 1Gi에서 5Gi로 patch했더니 거부됐다. 가장 유력한 이유는?

A) 클래스에 `allowVolumeExpansion: true`가 없다  
B) PVC는 생성 후 불변이라 저장 용량 요청은 어떤 경우에도 바꿀 수 없다  
C) Pod를 먼저 삭제해야 patch를 받는다  
D) 네임스페이스에 LimitRange가 없다  

**정답: A**  
해설: 확장은 StorageClass가 허용할 때만 된다. 많은 드라이버는 Pod 실행 중에도 크기를 늘린다.

---

**문제 4.** StorageClass가 정책을 지정하지 않았을 때 동적 생성 PV의 회수 정책은?

A) `Retain`  
B) `Recycle`  
C) `Delete`  
D) Pod가 마운트하기 전까지 없다  

**정답: C**  
해설: StorageClass의 `reclaimPolicy` 기본값은 `Delete`라서 클레임을 지우면 실제 저장소도 삭제된다.

---

**문제 5.** `ReadWriteMany` 1Gi를 요청한 PVC가 `Pending`이다. 사용 가능한 PV는 클래스가 일치하는 5Gi `ReadWriteOnce` 하나뿐이다. 바인딩되지 않는 이유는?

A) PV가 요청보다 크다  
B) 관리자가 손으로 만든 PV에는 어떤 클레임도 바인딩할 수 없다  
C) PV와 PVC의 이름이 같아야 한다  
D) PV가 요청한 액세스 모드를 제공하지 않는다  

**정답: D**  
해설: PV가 더 큰 것은 괜찮지만 액세스 모드는 PV가 제공해야 한다. 이름은 상관없다.
