<!-- layout: steps -->
# Day 4 - 영구 볼륨과 임시 볼륨

오늘은 볼륨의 수명에서 시작해 PV·PVC 바인딩과 Pending 문제를 푸는 순서까지 본다.

## 1. CKAD에서 만나는 볼륨 종류

| 종류 | 수명 | 대표 용도 |
|---|---|---|
| `emptyDir` | Pod | 임시 공간, 컨테이너 간 공유 |
| `configMap` / `secret` | API 객체 | 설정을 파일로 마운트 |
| `downwardAPI` / `projected` | Pod | Pod 메타데이터 노출, 여러 소스 결합 |
| `hostPath` | 노드 디스크 | 노드 에이전트 전용, 앱에는 위험 |
| `persistentVolumeClaim` | PV | DB 등 보존해야 하는 데이터 |
| `ephemeral` | Pod | Pod와 함께 생기고 지워지는 PVC |

```yaml
spec:
  containers:
  - name: app
    image: busybox:1.37
    command: ["sleep", "3600"]
    volumeMounts:
    - name: cache
      mountPath: /cache
  volumes:
  - name: cache
    emptyDir:
      medium: Memory
      sizeLimit: 64Mi
```

- `medium: Memory`는 tmpfs를 쓰며, 내용이 컨테이너 메모리 제한에 포함된다.
- 컨테이너가 죽어도 `emptyDir`은 남고, Pod를 삭제하면 사라진다.

```demo
volume-life-ckad
```

```check
q: 컨테이너가 죽었다 재시작하면 emptyDir의 데이터는?
+ 남는다
- -지워진다
- -PV로 옮겨진다
why: emptyDir은 Pod의 수명에 묶입니다.
```

## 2. PersistentVolume과 PersistentVolumeClaim

- PV는 클러스터에 있는 저장 공간이다(클러스터 범위).
- PVC는 저장 공간 요청이다(네임스페이스 범위). Pod는 PV가 아니라 PVC를 참조한다.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-data
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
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
  name: db
spec:
  containers:
  - name: db
    image: busybox:1.37
    command: ["sleep", "3600"]
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data
```

| 접근 모드 | 약어 | 의미 |
|---|---|---|
| `ReadWriteOnce` | RWO | 노드 하나에서 읽기·쓰기 |
| `ReadOnlyMany` | ROX | 여러 노드에서 읽기 전용 |
| `ReadWriteMany` | RWX | 여러 노드에서 읽기·쓰기 |
| `ReadWriteOncePod` | RWOP | Pod 하나에서만 읽기·쓰기 |

- PV 용량보다 작게 요청해도 바인딩할 수 있고, PV 전체가 그 PVC 몫이 된다.
- `hostPath` PV는 단일 노드 실습용이다.

```demo
pvc-binding-ckad
```

```check
q: Pod 하나만 쓰기를 보장하는 접근 모드는?
- -ReadWriteOnce
+ ReadWriteOncePod
- -ReadWriteMany
why: ReadWriteOnce는 노드 하나 제한입니다.
```

## 3. StorageClass와 회수 정책

| 설정 | 값 | 효과 |
|---|---|---|
| 회수 정책 | `Delete`, `Retain` | PVC를 지운 뒤 저장 공간을 어떻게 할지 |
| `volumeBindingMode` | `Immediate`, `WaitForFirstConsumer` | 바인딩이 Pod 스케줄을 기다리는지 |
| `allowVolumeExpansion` | `true` / `false` | 나중에 PVC가 용량을 늘릴 수 있는지 |

- 프로비저너가 있는 StorageClass를 쓰면 PV가 자동으로 만들어진다.
- `storageClassName`을 생략하면 기본 클래스를 쓰고, `""`로 두면 클래스 없는 PV를 요청한다.
- 동적으로 만든 볼륨은 클래스의 회수 정책을 따르며, 지정하지 않으면 `Delete`다.

## 4. subPath

`subPath`는 대상 디렉터리의 나머지를 가리지 않고 볼륨의 파일 하나나 하위 디렉터리를 마운트한다. `subPath`로 마운트한 ConfigMap·Secret은 이후 변경이 반영되지 않는다.

## 5. Pending PVC 문제 해결

1. `kubectl get pvc,pv,sc`
2. `kubectl describe pvc 이름`으로 이벤트를 읽는다.
3. `storageClassName`, `accessModes`, 요청 용량을 PV와 비교한다.
4. 첫 소비자를 기다린다는 이벤트면 Pod를 만든다.

```check
q: 이벤트가 "waiting for first consumer"라면?
+ 그 PVC를 쓰는 Pod를 만든다
- -StorageClass를 지운다
- -접근 모드를 바꾼다
why: Pod가 스케줄될 때 바인딩됩니다.
```

## 6. 임시 볼륨과 projected 볼륨

generic ephemeral 볼륨은 Pod마다 전용 PVC를 만들고 Pod와 함께 삭제한다.

```yaml
  volumes:
  - name: scratch
    ephemeral:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 1Gi
```

`downwardAPI` 볼륨은 Pod 메타데이터를 파일로 노출한다.

```yaml
  volumes:
  - name: info
    downwardAPI:
      items:
      - path: labels
        fieldRef:
          fieldPath: metadata.labels
```

- `projected`는 Secret, ConfigMap, downward API, ServiceAccount 토큰 같은 여러 소스를 한 디렉터리에 합친다.
- ConfigMap·Secret 볼륨은 특정 키를 고르는 `items`와 파일 권한을 정하는 `defaultMode`를 받는다.

## 7. PVC와 PV의 수명 주기

| 단계 | 의미 |
|---|---|
| `Available` | 아직 클레임되지 않은 PV |
| `Bound` | PV와 PVC가 짝이 됨 |
| `Released` | PVC는 삭제됐지만 PV는 재사용 불가(`Retain`) |
| `Failed` | 회수 실패 |

- `Released` PV는 정리하고 예전 클레임 참조를 지우기 전까지 새 클레임에 바인딩되지 않는다.
- 사용 중인 PVC는 바로 삭제되지 않고 어떤 Pod도 쓰지 않을 때까지 기다린다.
- 용량을 늘리려면 클래스가 확장을 허용할 때 PVC의 `spec.resources.requests.storage`를 올린다. 축소는 지원하지 않는다.

```demo
pv-phase-ckad
```

## 8. 어떤 저장소 답이 맞는가

| 문제 표현 | 선택 |
|---|---|
| "두 컨테이너가 쓰는 임시 공간" | `emptyDir` |
| "Pod를 지워도 데이터가 남아야 함" | PVC |
| "클레임을 지운 뒤에도 실제 데이터 보존" | 회수 정책 `Retain` |
| "기존 디렉터리에 파일 하나만 마운트" | `subPath` |
| "ConfigMap의 키를 파일로" | `items`를 쓴 `configMap` 볼륨 |

- 볼륨 정의에 `persistentVolumeClaim.readOnly: true`를 두면 클레임이 읽기 전용으로 마운트된다.
- 수정한 뒤 `kubectl exec NAME -- mount`나 `df -h`로 컨테이너 안의 마운트를 확인한다.

## 정리와 직접 해보기

- 컨테이너의 파일 시스템은 재시작하면 사라진다. 볼륨은 최소한 볼륨 자신의 수명 동안 데이터를 지킨다.
- `emptyDir`은 Pod와 수명이 같고, PersistentVolumeClaim(PVC)은 Pod가 사라져도 데이터를 남긴다.
- PVC는 용량·접근 모드·StorageClass를 만족하는 PersistentVolume(PV)에 바인딩된다.
- PVC가 `Pending`이면 대개 맞는 PV가 없거나, 쓸 수 있는 StorageClass가 없거나, 첫 Pod를 기다리는 중이다.
- 볼륨은 `spec.volumes`에 선언하고 컨테이너마다 `volumeMounts`로 마운트한다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Persistent Volumes", "Configure a Pod to Use a PersistentVolume for Storage".

**과제 1.** 위의 PV·PVC·Pod를 만들고 파일을 쓴 뒤, Pod를 지웠다 다시 만들어 파일이 남는지 확인하라.

```bash
kubectl apply -f storage.yaml
kubectl exec db -- sh -c 'echo keep > /data/f'
kubectl delete pod db
kubectl apply -f storage.yaml
kubectl exec db -- cat /data/f          # keep
kubectl get pvc data                    # STATUS Bound
```

**과제 2.** Pod `pair`의 두 컨테이너가 `/shared`의 `emptyDir`을 공유하게 하라.

```bash
kubectl run pair --image=busybox:1.37 --dry-run=client -o yaml --command -- sleep 3600 > pair.yaml
# volumes: [{name: shared, emptyDir: {}}], 두 번째 컨테이너, 양쪽에 volumeMounts 추가
kubectl apply -f pair.yaml
kubectl exec pair -c pair -- sh -c 'echo hi > /shared/x'
kubectl exec pair -c second -- cat /shared/x      # hi
```

**과제 3.** PVC `logs`가 계속 `Pending`이다. 원인을 찾아라.

```bash
kubectl describe pvc logs
kubectl get sc
kubectl get pv
# 클래스 이름, 접근 모드, 용량을 고친다. 변경 불가 필드면 PVC를 지우고 다시 만든다
```

**과제 4.** downward API로 Pod의 레이블을 파일로 마운트하라.

```bash
kubectl run meta --image=busybox:1.37 --labels=app=meta,tier=db \
  --dry-run=client -o yaml --command -- sleep 3600 > meta.yaml
# add the downwardAPI volume shown above and mount it at /etc/info
kubectl apply -f meta.yaml
kubectl exec meta -- cat /etc/info/labels
```

### 볼륨과 환경 변수 비교

| 관점 | 볼륨 마운트 | 환경 변수 |
|---|---|---|
| ConfigMap·Secret 갱신 | 시간이 지나면 반영(`subPath` 제외) | 컨테이너 시작 때 고정 |
| 형태 | 파일 | 문자열 |
| 대표 용도 | 설정 파일, 인증서 | 작은 설정값 |

- 과제의 애플리케이션이 무엇을 읽는지에 맞춰 고른다.

### 📖 용어

- **볼륨** : Pod의 컨테이너에 제공되는 디렉터리.
- **PersistentVolume** : 실제 저장 공간을 나타내는 클러스터 리소스.
- **PersistentVolumeClaim** : Pod가 쓰는 네임스페이스 범위의 저장 공간 요청.
- **StorageClass** : 저장소의 종류와 생성 방법을 기술한 것.
- **회수 정책** : 클레임을 지운 뒤 볼륨을 어떻게 처리할지 정한 규칙.
- **동적 프로비저닝** : PVC 요청에 맞춰 PV를 자동으로 만드는 것.
- **접근 모드** : 볼륨을 노드나 Pod 단위로 어떻게 마운트할 수 있는지의 규정.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod의 컨테이너가 죽었다가 재시작됐다. `emptyDir`의 데이터는 어떻게 되는가?

A) 컨테이너가 재시작할 때마다 지워진다  
B) PersistentVolume으로 옮겨진다  
C) 이미지 안으로 복사된다  
D) Pod가 살아 있으므로 그대로 남는다  

**정답: D**  
해설: `emptyDir`은 컨테이너가 아니라 Pod의 수명에 묶여 있고, Pod가 삭제되면 사라진다.

---

**문제 2.** 클러스터에서 단 하나의 Pod만 쓰기에 사용하도록 보장하는 접근 모드는?

A) `ReadWriteOncePod`  
B) `ReadWriteOnce`  
C) `ReadOnlyMany`  
D) `ReadWriteMany`  

**정답: A**  
해설: `ReadWriteOnce`는 노드 하나로 제한할 뿐이라 같은 노드의 여러 Pod가 쓸 수 있다. `ReadWriteOncePod`는 Pod 하나로 제한한다.

---

**문제 3.** PVC가 `Pending`이고 이벤트가 "waiting for first consumer to be created before binding"이다. 무엇을 해야 하는가?

A) StorageClass를 삭제한다  
B) 접근 모드를 RWX로 바꾼다  
C) 그 PVC를 사용하는 Pod를 만든다  
D) PV의 회수 정책을 `Retain`으로 바꾼다  

**정답: C**  
해설: 클래스가 `WaitForFirstConsumer`를 쓰므로, 클레임을 쓰는 Pod가 스케줄될 때 바인딩된다.

---

**문제 4.** Pod에서 영구 저장소를 참조하는 위치는?

A) `spec.containers[].persistentVolume.name`  
B) `spec.volumes[].persistentVolumeClaim.claimName`  
C) `spec.volumeClaims[].pvName`  
D) `metadata.annotations.volume`  

**정답: B**  
해설: Pod는 PVC를 지정한 볼륨을 선언하고, 각 컨테이너가 `volumeMounts`로 마운트한다.

---

**문제 5.** ConfigMap 키를 `subPath`로 마운트한 뒤 ConfigMap을 수정했다. 컨테이너에는 무엇이 보이는가?

A) 몇 초 안에 새 값  
B) 빈 파일  
C) Pod를 다시 만들거나 컨테이너가 재시작하기 전까지 예전 값  
D) 마운트 오류가 발생해 kubelet이 Pod를 지우고 새로 스케줄한다  

**정답: C**  
해설: `subPath` 마운트는 ConfigMap·Secret의 자동 갱신을 받지 않는다.
