<!-- layout: steps -->
# Day 4 - 17과제 실전 모의

오늘은 17개 과제를 2시간에 푸는 모의를 하고, 실패를 복기한다.

## 1. 진행 규칙

- 2시간 타이머를 켜고 멈추지 않는다.
- `kubernetes.io/docs`, `kubernetes.io/blog`, `helm.sh/docs`, `gateway-api.sigs.k8s.io`만 사용한다.
- 17개 중 12개 이상 정답을 목표로 한다. 실제 합격선은 66%이고 과제마다 배점이 같지는 않다.

## 2. 과제 목록

| 번호 | 도메인 | 과제 |
|---|---|---|
| 1 | 트러블슈팅 | kubelet이 멈춰 `NotReady`인 노드 복구 |
| 2 | 트러블슈팅 | 이미지 태그가 잘못된 스케줄러 매니페스트 수정 |
| 3 | 트러블슈팅 | 엔드포인트 없는 Service의 셀렉터 수정 |
| 4 | 트러블슈팅 | 크래시 루프 Pod의 직전 로그를 `/tmp/p.log`에 저장 |
| 5 | 트러블슈팅 | `shop`에서 메모리를 가장 많이 쓰는 Pod 이름을 `/tmp/mem.txt`에 기록 |
| 6 | 아키텍처 | 노드 list용 ClusterRole을 만들어 사용자 `ann`에게 바인딩 |
| 7 | 아키텍처 | etcd 스냅샷을 `/opt/etcd.db`에 생성 |
| 8 | 아키텍처 | kubeadm으로 워커 노드를 다음 패치 릴리스로 업그레이드 |
| 9 | 아키텍처 | `tools` 네임스페이스에 레플리카 2로 Helm 차트 설치 |
| 10 | 아키텍처 | Kustomize 오버레이 디렉터리 적용 |
| 11 | 네트워킹 | Deployment `api`를 80 포트 NodePort로 노출 |
| 12 | 네트워킹 | `app=db`에 `app=api`의 ingress만 허용 |
| 13 | 네트워킹 | `a.example.com`을 Service `api`로 보내는 Ingress 생성 |
| 14 | 워크로드 | Deployment `web`을 이전 리비전으로 롤백 |
| 15 | 워크로드 | 어피니티로 `disk=ssd` 레이블 노드에 Pod 실행 |
| 16 | 스토리지 | `WaitForFirstConsumer` StorageClass 생성 |
| 17 | 스토리지 | PVC를 1Gi에서 2Gi로 확장 |

```demo
mock-domains-cka
```

## 3. 푸는 동안과 복기

- 실패한 과제마다 증상, 그것을 보여 줄 명령, 해결책을 한 줄로 적는다.
- 줄을 도메인별로 묶어 위의 비중과 비교한다.
- 이틀 뒤 깨끗한 클러스터에서 실패한 과제만 다시 푼다.

- 과제 번호와 상태를 적는 메모를 둔다.

```demo
mock-review-cka
```

```check
q: 모의 채점은 무엇으로 하나?
- 기억
+ 확인 명령
- 걸린 시간
why: 클러스터의 상태가 답입니다.
```

## 4. 모의 후

| 결과 | 다음 단계 |
|---|---|
| 15개 이상 | 속도를 연습하고 함정을 다시 읽는다 |
| 12~14개 | 틀린 도메인을 반복한다 |
| 12개 미만 | 5주차 실습을 다시 하고 3일 뒤 재도전한다 |

```check
q: 모의에서 12개 미만이면?
+ 5주차 실습을 다시 하고 재도전
- 바로 응시
- 이론만 읽기
why: 트러블슈팅 실습부터 다시 합니다.
```

## 정리와 직접 해보기

- 17개 과제를 2시간 한 번에, 허용 문서만 열고 푼다.
- 과제 구성은 도메인 비중을 따라 트러블슈팅과 클러스터 아키텍처가 많다.
- 과제마다 완료·건너뜀·불확실을 표시하고, 남은 시간은 건너뛴 것에 쓴다.
- 기억이 아니라 확인 명령으로 채점한다.
- 연습용으로 만든 세트이며 실제 시험 문제가 아니다.

<!-- more -->
허용 문서: 위의 네 사이트. 풀이는 타이머가 끝난 뒤에 연다. 함정이 많은 6, 8, 10, 13, 15~17번이 먼저 나오고 나머지가 뒤따른다. `web`, `api`, `crashy` 같은 객체 이름은 연습 클러스터의 이름으로 바꾼다.

### 과제 6. 클러스터 범위 노드 읽기

풀이:

```bash
k create clusterrole node-reader --verb=list --resource=nodes
k create clusterrolebinding ann-node-reader --clusterrole=node-reader --user=ann
```

확인:

```bash
k auth can-i list nodes --as=ann
```

### 과제 8. 워커 업그레이드

풀이. `v1.37.x`는 목표 패치 릴리스로 바꾼다.

```bash
k drain worker1 --ignore-daemonsets
ssh worker1
sudo -i
apt-get update
apt-mark unhold kubeadm && apt-get install -y kubeadm='1.37.x-*' && apt-mark hold kubeadm
kubeadm upgrade node
apt-mark unhold kubelet kubectl && apt-get install -y kubelet='1.37.x-*' kubectl='1.37.x-*' && apt-mark hold kubelet kubectl
systemctl daemon-reload
systemctl restart kubelet
exit
exit
k uncordon worker1
```

확인:

```bash
k get node worker1
```

워커보다 컨트롤 플레인을 먼저 올려야 하며, kubelet은 API 서버보다 새 버전이면 안 된다.

### 과제 10. Kustomize

풀이:

```bash
k kustomize overlays/prod
k apply -k overlays/prod
```

확인:

```bash
k get -k overlays/prod
```

### 과제 13. Ingress

풀이:

```bash
k create ingress api --class=example --rule="a.example.com/*=api:80"
```

확인:

```bash
k describe ingress api
```

규칙 끝의 `*`는 `pathType: Prefix`가 되고, 없으면 `Exact`다.

### 과제 15. 노드 어피니티

풀이:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: ssd-pod
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
        - matchExpressions:
          - {key: disk, operator: In, values: ["ssd"]}
  containers:
  - name: app
    image: nginx
```

확인:

```bash
k get pod ssd-pod -o wide
```

### 과제 16·17. StorageClass와 확장

풀이:

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: example.com/csi
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
```

provisioner는 클러스터에 설치된 CSI 드라이버 이름으로 바꾼다.

```bash
k patch pvc data -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
```

확인:

```bash
k get sc fast
k describe pvc data
```

확장은 클레임의 StorageClass에 `allowVolumeExpansion: true`가 있어야 하며, 크기는 줄일 수 없다.

### 과제 1. 멈춘 kubelet 복구

풀이:

```bash
ssh worker1
sudo systemctl enable --now kubelet
exit
```

확인:

```bash
k get node worker1
```

### 과제 2. 스케줄러 이미지 태그 수정

풀이:

```bash
ssh controlplane
sudo grep image: /etc/kubernetes/manifests/kube-apiserver.yaml
sudo vi /etc/kubernetes/manifests/kube-scheduler.yaml
exit
```

확인:

```bash
k get pods -n kube-system | grep scheduler
```

### 과제 3. Service 셀렉터 수정

풀이:

```bash
k get pods --show-labels
k set selector svc web app=web
```

확인:

```bash
k get endpointslices -l kubernetes.io/service-name=web
```

### 과제 4. 직전 로그 저장

풀이:

```bash
k logs crashy --previous > /tmp/p.log
```

확인:

```bash
tail /tmp/p.log
```

### 과제 5. 메모리 최다 사용 Pod

풀이:

```bash
k top pods -n shop --sort-by=memory --no-headers | head -n 1 | awk '{print $1}' > /tmp/mem.txt
```

확인:

```bash
cat /tmp/mem.txt
```

### 과제 7. etcd 스냅샷

풀이:

```bash
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /opt/etcd.db
```

확인:

```bash
sudo etcdutl snapshot status /opt/etcd.db --write-out=table
```

### 과제 9. 레플리카 2로 Helm 설치

풀이:

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm install demo podinfo/podinfo -n tools --create-namespace --set replicaCount=2
```

확인:

```bash
k get deploy -n tools
```

### 과제 11. NodePort Service

풀이:

```bash
k expose deploy api --port=80 --type=NodePort
```

확인:

```bash
k get svc api
```

### 과제 14. Deployment 롤백

풀이:

```bash
k rollout history deploy/web
k rollout undo deploy/web
```

확인:

```bash
k rollout status deploy/web
```

### 과제 12. 데이터베이스 ingress 제한

풀이:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-from-api
spec:
  podSelector:
    matchLabels: {app: db}
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels: {app: api}
```

확인:

```bash
k describe netpol db-from-api
```

- **ClusterRole** : 한 네임스페이스에 한정되지 않는 권한 묶음.
- **Kustomize** : 템플릿 없이 매니페스트에 변경을 겹쳐 얹는 방식.
- **오버레이** : 기본 구성을 수정하는 디렉터리.
- **StorageClass** : 저장소 종류와 프로비저닝 방법의 정의.
- **볼륨 확장** : 기존 클레임의 크기를 늘리는 것.
- **버전 스큐** : 컴포넌트 사이에 허용되는 버전 차이.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 사용자 `ann`이 클러스터 전체에서 노드를 list하게 하는 객체는?

A) `default` 네임스페이스의 Role과 RoleBinding  
B) ClusterRole과 ClusterRoleBinding  
C) ClusterRole과 `kube-system`의 RoleBinding  
D) 바인딩 없는 `ann`이라는 ServiceAccount  

**정답: B**  
해설: 노드는 클러스터 범위이므로 클러스터 전체 부여가 필요하다. RoleBinding은 ClusterRole을 참조해도 네임스페이스 범위 권한만 주며, ServiceAccount는 다른 주체다.

---

**문제 2.** kubeadm 클러스터는 어떤 순서로 업그레이드하는가?

A) 워커를 먼저, 그다음 컨트롤 플레인 노드  
B) 버전이 섞이지 않도록 모든 노드를 동시에  
C) 컨트롤 플레인 노드를 먼저, 그다음 워커  
D) kubelet, kubeadm, API 서버 순  

**정답: C**  
해설: kubelet은 API 서버보다 새 버전일 수 없으므로 API 서버를 먼저 올린다. 한꺼번에 올리면 가용성이 없어지고 문서화된 절차도 아니다.

---

**문제 3.** `WaitForFirstConsumer` 클래스의 PVC는 생성 직후 어떻게 되는가?

A) 그 PVC를 쓰는 Pod가 스케줄될 때까지 `Pending`이다  
B) 무작위 노드의 볼륨에 즉시 바인딩된다  
C) 참조하는 Pod가 없어 오류로 실패한다  
D) 5분 안에 Pod가 없으면 삭제된다  

**정답: A**  
해설: 지연 바인딩은 Pod가 실행될 위치를 프로비저너가 고려하게 한다. `Pending`은 정상이지 실패가 아니다.

---

**문제 4.** PVC를 늘리려는데 API가 거절한다. 가장 유력한 이유는?

A) PVC가 실행 중인 Pod에 마운트되어 있다  
B) 새 크기가 기존보다 크다  
C) 접근 모드가 `ReadWriteOnce`다  
D) StorageClass에 `allowVolumeExpansion: true`가 없다  

**정답: D**  
해설: 확장은 클래스에서 허용해야 한다. 더 큰 크기는 확장의 목적 자체이고, 마운트나 접근 모드만으로 요청이 막히지는 않는다.

---

**문제 5.** Kustomize 디렉터리를 적용하는 명령은?

A) `kubectl apply -f kustomization.yaml`  
B) `kubectl kustomize apply overlays/prod`  
C) `kubectl apply -k overlays/prod`  
D) `helm install overlays/prod`  

**정답: C**  
해설: `-k`는 디렉터리의 kustomization을 빌드해 적용한다. `-f`는 파일을 일반 매니페스트로 다루고, `kubectl kustomize`는 렌더링 결과만 출력한다.
