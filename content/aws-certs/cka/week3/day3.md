<!-- layout: steps -->
# Day 3 - 볼륨, 액세스 모드, 회수 정책

오늘은 볼륨의 수명, PV의 액세스 모드와 회수 정책, 마운트 문제 해결을 본다.

## 1. 볼륨 기본

볼륨은 `spec.volumes`에 한 번 선언하고 컨테이너마다 `volumeMounts`로 마운트한다. 둘은 `name`으로 연결된다.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: shared
spec:
  containers:
  - name: writer
    image: busybox:1.36
    command: ["sh", "-c", "while true; do date >> /data/log; sleep 5; done"]
    volumeMounts:
    - name: scratch
      mountPath: /data
  - name: reader
    image: busybox:1.36
    command: ["sh", "-c", "touch /data/log; tail -f /data/log"]
    volumeMounts:
    - name: scratch
      mountPath: /data
      readOnly: true
  volumes:
  - name: scratch
    emptyDir: {}
```

## 2. 자주 쓰는 볼륨 종류

| 종류 | 수명 | 주 용도 |
|---|---|---|
| `emptyDir` | Pod | 임시 공간, 컨테이너 간 공유 |
| `hostPath` | 노드 | 노드 파일을 읽는 에이전트 |
| `configMap`, `secret` | 원본 객체 | 설정 파일 주입 |
| `downwardAPI` | Pod | Pod 메타데이터를 파일로 노출 |
| `projected` | 원본들 | 위 여러 개를 한 디렉터리로 합치기 |
| `persistentVolumeClaim` | 클레임과 볼륨 | Pod가 사라져도 남아야 하는 데이터 |

```demo
volume-life-cka
```

```check
q: emptyDir은 언제 삭제되나?
- 컨테이너 재시작 때
+ Pod가 노드에서 제거될 때
- PVC 삭제 때
why: 수명은 Pod와 같습니다.
```

<!-- more -->
기억할 점:

- `emptyDir`은 컨테이너가 재시작해도 남지만, Pod가 노드에서 제거되면 삭제된다.
- `emptyDir.medium: Memory`는 RAM을 쓴다. 담긴 양은 메모리 limit에 포함되며 `sizeLimit`으로 제한한다.
- `hostPath`의 `type`에는 `Directory`, `DirectoryOrCreate`, `File`, `Socket` 등이 있다. 노드 파일시스템을 노출하므로 보안 위험이 있고, 다른 노드로 옮겨간 Pod를 데이터가 따라가지 않는다.
- ConfigMap·Secret 볼륨의 파일은 객체가 바뀌면 시간차를 두고 갱신된다. `subPath`로 마운트한 파일은 **갱신되지 않는다.**
- 디렉터리에 볼륨을 마운트하면 이미지에 있던 내용이 가려진다. 파일 하나만 넣으려면 `subPath`를 쓴다.
<!-- /more -->

## 3. PV와 PVC

PV는 저장소 한 덩어리를 나타내는 클러스터 범위 객체이고, PersistentVolumeClaim(PVC)은 네임스페이스에 속한 요청서다. 실제 저장소는 대부분 **CSI 드라이버**가 제공한다.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-log
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/log
```

`kubectl create pv`는 없다. 문서 "Configure a Pod to Use a PersistentVolume for Storage"의 예제를 복사해 고친다.

## 4. 액세스 모드

| 모드 | 약자 | 의미 |
|---|---|---|
| `ReadWriteOnce` | RWO | 노드 하나가 읽기·쓰기. 그 노드의 여러 Pod는 함께 쓸 수 있다 |
| `ReadOnlyMany` | ROX | 여러 노드가 읽기 전용 |
| `ReadWriteMany` | RWX | 여러 노드가 읽기·쓰기 |
| `ReadWriteOncePod` | RWOP | 클러스터에서 Pod 하나만 읽기·쓰기. CSI 볼륨 전용 |

- 액세스 모드는 바인딩·연결 조건이지 파일 권한이 아니다.
- 지원 범위는 드라이버에 달렸다. 블록 스토리지는 보통 RWO, 공유 파일시스템은 보통 RWX를 제공한다.

```check
q: ReadWriteOnce의 "Once"는 무엇 하나인가?
- Pod
+ 노드
- 컨테이너
why: Pod 하나만은 ReadWriteOncePod입니다.
```

<!-- more -->
`Filesystem`(기본)은 디렉터리로 마운트한다. `Block`은 원시 장치를 넘기며 `volumeMounts` 대신 `volumeDevices`로 선언한다.
<!-- /more -->

## 5. 수명 주기와 회수

```text
Available -> Bound -> Released -> (삭제되거나 관리자가 정리)
```

| 정책 | PVC 삭제 후 |
|---|---|
| `Retain` | PV가 `Released`가 되고 데이터는 남는다. 수동 정리 필요 |
| `Delete` | PV와 뒤의 저장소를 삭제한다 |
| `Recycle` | 폐기 예정(deprecated). 쓰지 않는다 |

- 손으로 만든 PV의 기본값은 `Retain`이다. 동적 프로비저닝된 PV는 StorageClass의 정책을 따르며 그 기본값은 `Delete`다.
- `Released` PV는 `spec.claimRef`에 옛 클레임이 남아 새 클레임이 바인딩할 수 없다. 데이터를 처리한 뒤 참조를 지운다.

```demo
reclaim-cka
```

## 6. 보호와 바꾸기

```bash
kubectl patch pv pv-log -p '{"spec":{"claimRef":null}}'
```

- 중요한 클레임을 지우기 전에 실행 중인 PV의 정책을 바꾼다.

```bash
kubectl patch pv pv-log -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
```

- Pod가 쓰고 있는 PVC는 즉시 지워지지 않는다. 사용하는 Pod가 없어질 때까지 `Terminating`이다.
- 클레임에 바인딩된 PV도 마찬가지로 보류된다. 클러스터가 멈춘 것이 아니라 finalizer가 제 일을 하는 것이다.

## 7. 마운트 문제 해결

1. `kubectl describe pod`로 이벤트를 읽는다(`FailedMount`, `FailedAttachVolume`).
2. `kubectl get pvc -n <namespace>`로 `Bound`인지 본다.
3. 클레임이 Pod와 **같은 네임스페이스**에 있는지 확인한다.
4. `hostPath`는 Pod가 배치된 노드에서 경로와 `type`을 확인한다.
5. CSI는 드라이버 Pod가 실행 중인지, `kubectl get volumeattachments`를 확인한다.

<!-- more -->
`projected` 볼륨은 여러 원본을 한 디렉터리로 합치며, `items`로 특정 키와 파일 이름을 고른다.

```yaml
volumes:
- name: config
  projected:
    sources:
    - configMap:
        name: app-config
        items:
        - key: app.properties
          path: app.properties
    - secret:
        name: app-secret
    - downwardAPI:
        items:
        - path: labels
          fieldRef:
            fieldPath: metadata.labels
```

- 없는 ConfigMap·Secret을 참조하는 Pod는 참조에 `optional: true`가 없으면 시작하지 않는다.
- `defaultMode`는 projected 파일의 권한을 정한다. 예를 들어 키 파일은 `0400`.
- API의 Secret 데이터는 base64 인코딩일 뿐이다. RBAC으로 접근을 제한한다.

```bash
kubectl explain pod.spec.volumes
kubectl get pod web -o jsonpath='{.spec.volumes}'
kubectl exec web -- ls -l /etc/config
kubectl exec web -- mount | grep /data
```

마지막 명령은 실제로 무엇이 마운트됐는지 보여 주므로 `mountPath` 실수를 대부분 가려낸다.
<!-- /more -->

## 정리와 직접 해보기

- 컨테이너 자체 파일시스템은 컨테이너가 교체되면 사라진다. **볼륨**은 컨테이너보다 오래 살고, Pod보다 오래 사는지는 종류에 따라 다르다.
- `emptyDir`은 Pod 수명, `hostPath`는 한 노드에 묶인다. **PersistentVolume(PV)** 은 Pod와 무관하게 존재한다.
- 액세스 모드는 `ReadWriteOnce`, `ReadOnlyMany`, `ReadWriteMany`, `ReadWriteOncePod`다. `ReadWriteOnce`는 Pod 하나가 아니라 **노드** 하나다.
- 회수 정책 `Retain`은 클레임을 지워도 데이터를 남기고, `Delete`는 볼륨과 실제 저장소를 지운다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Volumes", "Persistent Volumes", "Configure a Pod to Use a PersistentVolume for Storage".

### 과제 1: 컨테이너 간 데이터 공유

`busybox:1.36` 컨테이너 둘이 `/cache`의 `emptyDir`을 공유하는 Pod `pair`를 만들어라. 하나가 `/cache/status`에 `ok`를 쓰고, 둘 다 계속 실행되어야 한다.

```bash
kubectl run pair --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > pair.yaml
# 두 번째 컨테이너, emptyDir 볼륨, 양쪽 volumeMounts를 추가
kubectl apply -f pair.yaml
kubectl exec pair -c pair -- sh -c 'echo ok > /cache/status'
kubectl exec pair -c second -- cat /cache/status
```

### 과제 2: PV 만들기

용량 `2Gi`, 액세스 모드 `ReadWriteMany`, `hostPath` `/srv/data`, 회수 정책 `Retain`인 PV `pv-data`를 만들어라.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-data
spec:
  capacity:
    storage: 2Gi
  accessModes: ["ReadWriteMany"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /srv/data
```

```bash
kubectl apply -f pv.yaml
kubectl get pv pv-data
```

### 과제 3: Released PV 재사용

```bash
kubectl get pv pv-data -o jsonpath='{.status.phase} {.spec.claimRef.name}{"\n"}'
kubectl patch pv pv-data -p '{"spec":{"claimRef":null}}'
kubectl get pv pv-data
```

상태가 `Available`로 돌아와야 한다. 옛 파일은 디스크에 그대로 남아 있다.

- **볼륨** : Pod의 컨테이너가 쓸 수 있도록 제공되는 디렉터리.
- **emptyDir** : 빈 상태로 시작해 Pod와 수명을 같이하는 볼륨.
- **hostPath** : 노드의 경로를 마운트하는 볼륨.
- **PersistentVolume** : 저장소 한 덩어리를 나타내는 클러스터 객체.
- **액세스 모드** : 몇 개의 노드·Pod가 볼륨을 쓰고 쓰기가 되는지를 정한 것.
- **회수 정책** : 클레임이 삭제된 뒤 PV를 어떻게 할지.
- **CSI** : 저장소 업체가 드라이버를 쿠버네티스에 꽂을 수 있게 하는 표준 인터페이스.
- **finalizer** : 조건이 충족될 때까지 삭제를 미루는 표시.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 한 Pod의 두 컨테이너가 Pod보다 오래 남을 필요 없는 임시 파일을 주고받아야 한다. 가장 알맞은 볼륨은?

A) `hostPath`  
B) `emptyDir`  
C) `Retain` PV  
D) `configMap`  

**정답: B**  
해설: `emptyDir`은 컨테이너들이 공유하고 Pod와 함께 사라진다. `hostPath`는 노드를 노출하고, 보존 PV는 과하며, ConfigMap 볼륨은 읽기 전용이다.

---

**문제 2.** `ReadWriteOnce`가 보장하는 것은?

A) 클러스터에서 Pod 하나만 쓸 수 있다  
B) 볼륨을 한 번만 마운트할 수 있고 다시는 안 된다  
C) Pod 안의 컨테이너 하나만 쓸 수 있다  
D) 노드 하나가 읽기·쓰기로 마운트할 수 있다  

**정답: D**  
해설: RWO는 노드 단위 제약이라 같은 노드의 여러 Pod가 쓸 수 있다. Pod 하나로 제한하려면 `ReadWriteOncePod`를 쓴다.

---

**문제 3.** 회수 정책 `Retain`인 PV가 `Released`이고, 조건이 맞는 새 PVC가 `Pending`이다. 이유는?

A) PV의 `spec.claimRef`에 옛 클레임이 남아 있다  
B) `Retain` PV는 객체를 수정하더라도 두 번째 바인딩이 영구히 불가능하다  
C) 새 PVC는 `kube-system`에 만들어야 한다  
D) 해제 시 용량이 0으로 초기화됐다  

**정답: A**  
해설: `Released` PV는 자동으로 다시 사용 가능해지지 않는다. 옛 데이터를 처리한 뒤 `claimRef`를 지우면 `Available`이 된다.

---

**문제 4.** ConfigMap을 `subPath`로 컨테이너에 마운트했다. ConfigMap을 수정하면 파일은?

A) 몇 초 안에 갱신된다  
B) Pod가 자동으로 재시작한다  
C) 컨테이너가 다시 만들어질 때까지 옛 내용이 유지된다  
D) 마운트가 무효가 되어 Pod가 `Error` 상태가 되고 다시 만들어야 한다  

**정답: C**  
해설: `subPath` 마운트는 갱신을 받지 않는다. `kubectl rollout restart` 등으로 워크로드를 재시작해야 새 내용이 반영된다.

---

**문제 5.** PVC를 삭제했는데 오래 `Terminating`이다. 먼저 확인할 것은?

A) API 서버 인증서가 만료됐는지  
B) StorageClass에 `allowVolumeExpansion`이 있는지  
C) 아직 그 클레임을 쓰는 Pod가 있는지  
D) 네임스페이스에 NetworkPolicy가 있는지  

**정답: C**  
해설: PVC 보호 기능은 Pod가 사용하는 동안 삭제를 미룬다. 그 Pod나 컨트롤러를 삭제·수정하면 삭제가 완료된다.
