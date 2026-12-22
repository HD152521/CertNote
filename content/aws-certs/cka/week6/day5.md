<!-- layout: steps -->
# Day 5 - 최종 체크리스트

마지막 날은 도메인 체크리스트, 당일 루틴, 손에 남길 명령을 확인한다.

## 1. 도메인 체크리스트

### 트러블슈팅 (30%)

- `NotReady` 노드 복구: kubelet, containerd, 설정 파일.
- 정적 Pod 매니페스트를 고치고, API가 죽으면 `crictl`로 읽는다.
- `kubectl logs --previous`, 이벤트, `kubectl top` 사용.
- EndpointSlice, DNS, kube-proxy, CNI를 따라 Service 장애 추적.

### 클러스터 아키텍처·설치·구성 (25%)

- Role, ClusterRole, 바인딩을 만들고 `kubectl auth can-i`로 확인한다.
- kubeadm 설치, 컨트롤 플레인부터 업그레이드, etcd 백업·복원.
- HA 컨트롤 플레인 토폴로지, CRI·CNI·CSI, CRD와 오퍼레이터의 동작을 안다.
- Helm 설치·업그레이드, Kustomize 오버레이 적용.

### 서비스와 네트워킹 (20%)

- ClusterIP, NodePort, LoadBalancer 타입의 Service.
- CoreDNS, NetworkPolicy, Ingress, Gateway API.

### 워크로드와 스케줄링 (15%)

- Deployment의 롤링 업데이트와 롤백, ConfigMap과 Secret.
- requests, limits, 어피니티, 테인트, 톨러레이션, 오토스케일링.

### 스토리지 (10%)

- PV, PVC, 접근 모드, 회수 정책, StorageClass, 동적 프로비저닝.

```demo
final-domains-cka
```

```check
q: 배점이 가장 큰 도메인은?
+ 트러블슈팅
- 스토리지
- 서비스와 네트워킹
why: 30%입니다.
```

## 2. 시험 전 일주일

| 시점 | 할 일 |
|---|---|
| 7~4일 전 | 전체 모의 1회와 실패 복기 |
| 3~2일 전 | 약한 도메인 집중 반복 |
| 전날 | 가벼운 명령 복습, 신분증과 시스템 요건 확인, 수면 |

- 컴퓨터, 웹캠, 마이크, 네트워크의 시스템 점검을 미리 한다.
- 규정은 바뀔 수 있으므로 최신 응시자 핸드북과 시험 안내를 읽는다.

## 3. 시험 당일 루틴

1. 과제를 끝까지 읽고 호스트를 적는다.
2. `ssh`로 접속하고, 여러 컨텍스트가 있는 과제면 컨텍스트를 확인한다.
3. 변경을 수행한다.
4. 요구사항이 드러나는 명령으로 확인한다.
5. `exit`하고 넘어간다.

```bash
kubectl config current-context
kubectl get all -n TARGET_NS
kubectl describe RESOURCE NAME -n TARGET_NS
```

```demo
exam-routine-cka
```

## 4. 직전 명령 카드

```bash
k run x --image=nginx $do
k create deploy x --image=nginx $do
k expose deploy x --port=80
k create role r --verb=get --resource=pods
k drain NODE --ignore-daemonsets --delete-emptydir-data
k rollout undo deploy/x
k top pods --sort-by=cpu
journalctl -u kubelet
crictl ps -a
etcdutl snapshot restore /opt/snap.db --data-dir /var/lib/etcd-restored
```

- etcd 복원 전에는 API 서버를 멈추고, 복원 후에는 etcd 정적 Pod의 데이터 `hostPath`를 새 디렉터리로 바꾼다.

| 목적 | 명령 |
|---|---|
| 네임스페이스 전환 | `kubectl config set-context --current --namespace=NAME` |
| Pending 이유 | `kubectl describe pod NAME` |
| 권한 확인 | `kubectl auth can-i --list --as=USER` |
| 필드 참고 | `kubectl explain RESOURCE.FIELD` |
| 강제 재생성 | `kubectl replace --force -f FILE` |
| 노드 유지보수 | `kubectl drain`, `kubectl uncordon` |
| 인증서 | `kubeadm certs check-expiration` |
| 런타임 확인 | `crictl ps -a` |

```check
q: etcd 복원 전에 해야 할 일은?
+ API 서버를 멈춘다
- 노드를 삭제한다
- CoreDNS를 늘린다
why: 복원 후에는 hostPath도 바꿉니다.
```

## 5. 문제가 생겼을 때

- 터미널이나 연결 문제: 시험 채팅으로 감독관에게 알리고 시험 창을 닫지 않는다.
- 과제 환경이 이상함: 과제를 다시 읽고 호스트를 확인한 뒤 넘어갔다가 돌아온다.
- 명령이 기억나지 않음: 예제를 보여 주는 `kubectl COMMAND --help`를 쓴다.
- 시간이 부족함: 이름이 정확한 네임스페이스나 객체 생성처럼 따로 채점될 수 있는 단계라도 끝낸다.

- `kubectl describe`의 이벤트를 끝까지 읽기. 진짜 원인은 대개 거기 있다.
- drain이 멈추면 PodDisruptionBudget 확인하기.
- 클레임을 늘리기 전에 `allowVolumeExpansion` 확인하기.
- 적용한 뒤 Gateway와 HTTPRoute의 status 컨디션 확인하기.
- 정적 Pod는 `kubectl`이 아니라 파일로 바꾼다는 점 기억하기.

## 6. 시험이 끝난 뒤

- 결과는 채점 뒤에 통보되므로 제출 직후 점수가 보이길 기대하지 않는다.
- 약한 영역 메모는 남겨 둔다. CKA 합격이 필요한 CKS의 출발점이 된다.

## 정리와 직접 해보기

- 시험 사실: 실기형, 2시간, 과제 15~20개, Kubernetes v1.37, 합격선 66%.
- 응시료는 재응시 1회 포함 US$445이고 자격 유효기간은 2년이다.
- 비중: 트러블슈팅 30, 클러스터 아키텍처 25, 서비스·네트워킹 20, 워크로드·스케줄링 15, 스토리지 10.
- 당일에는 과제마다 호스트와 네임스페이스를 확인하고 결과를 검증한다.
- 전날에는 새 주제를 배우지 말고 아는 명령을 되짚는다.

<!-- more -->
허용 문서: `kubernetes.io/docs/reference/kubectl/quick-reference/`, `kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/`.

### 과제 1. 10분 워밍업

`final` 네임스페이스, 레플리카 2의 Deployment `ok`, ClusterIP Service를 만들어라.

풀이:

```bash
k create ns final
k create deploy ok --image=nginx --replicas=2 -n final
k expose deploy ok --port=80 -n final
```

확인:

```bash
k get endpointslices -n final
```

### 과제 2. 복원 리허설

스냅샷을 `/var/lib/etcd-restored`에 복원하고 etcd가 그것을 쓰게 하라.

풀이:

```bash
sudo -i
mkdir -p /root/manifests
# API 서버와 etcd를 먼저 멈춘다
mv /etc/kubernetes/manifests/{kube-apiserver,etcd}.yaml /root/manifests/
etcdutl snapshot restore /opt/snap.db --data-dir /var/lib/etcd-restored
vi /root/manifests/etcd.yaml
```

```yaml
  volumes:
  - hostPath:
      path: /var/lib/etcd-restored
      type: DirectoryOrCreate
    name: etcd-data
```

그다음 매니페스트를 원래 위치로 되돌린다.

```bash
mv /root/manifests/*.yaml /etc/kubernetes/manifests/
```

확인:

```bash
crictl ps | grep etcd
kubectl get nodes
```

버려도 되는 클러스터에서만 연습한다.

### 과제 3. 연습 객체 정리

풀이:

```bash
k delete ns final
```

확인:

```bash
k get ns final
```

- **실기형 시험** : 실제 환경에 만든 상태로 채점하는 시험.
- **재응시** : 시험 구매에 포함된 두 번째 기회.
- **응시자 핸드북** : 응시 규정을 담은 공식 문서.
- **컨텍스트** : `kubectl`이 지금 가리키는 클러스터와 사용자.
- **데이터 디렉터리** : etcd가 데이터베이스를 저장하는 폴더.
- **버전 스큐** : 컴포넌트 버전 간에 허용되는 차이.
<!-- /more -->

## 📝 연습 문제

**문제 1.** CKA 시험의 합격 점수는?

A) 66%  
B) 67%  
C) 70%  
D) 75%  

**정답: A**  
해설: CKA는 CKAD와 같이 66%이고 CKS는 67%다.

---

**문제 2.** 비중이 가장 큰 도메인은?

A) 스토리지  
B) 워크로드와 스케줄링  
C) 트러블슈팅  
D) 서비스와 네트워킹  

**정답: C**  
해설: 트러블슈팅이 30%이고, 클러스터 아키텍처 25%, 서비스·네트워킹 20%, 워크로드·스케줄링 15%, 스토리지 10%다.

---

**문제 3.** CKA 자격의 유효기간은?

A) 1년  
B) 5년  
C) 만료되지 않는다  
D) 2년  

**정답: D**  
해설: 자격은 2년간 유효하며 이후에는 다시 합격해 갱신해야 한다.

---

**문제 4.** kubeadm 클러스터에서 etcd 스냅샷을 새 디렉터리에 복원한 뒤 무엇을 바꿔야 하는가?

A) API 서버의 `--service-cluster-ip-range` 플래그  
B) etcd 정적 Pod 매니페스트의 데이터 `hostPath` 볼륨  
C) kube-proxy의 `clusterCIDR` 설정  
D) CoreDNS Deployment의 이미지 태그  

**정답: B**  
해설: etcd가 복원한 디렉터리를 읽어야 하므로 매니페스트의 볼륨 경로가 거기를 가리켜야 한다. 네트워크 설정과 CoreDNS는 데이터 저장 위치와 무관하다.

---

**문제 5.** 모든 과제를 시작할 때 가장 좋은 습관은?

A) 끝까지 읽고 과제가 지정한 호스트로 이동한다  
B) 깨끗하게 시작하려고 기존 객체를 삭제한다  
C) kubeconfig를 고쳐 하나의 기본 네임스페이스만 쓴다  
D) 세부 내용을 읽기 전에 외운 YAML부터 친다  

**정답: A**  
해설: 잘못된 호스트나 네임스페이스에서 한 작업은 0점이다. 객체 삭제는 과제 환경을 망가뜨릴 수 있다.

---

**문제 6.** CKA 시험에서 kubernetes.io 외에 허용되는 문서는?

A) Kubernetes를 언급한 모든 검색 결과  
B) 자기 컴퓨터에서 가져온 개인 노트와 북마크  
C) Stack Overflow와 공개 GitHub gist  
D) helm.sh/docs와 gateway-api.sigs.k8s.io  

**정답: D**  
해설: 허용 범위는 명시된 공식 사이트로 제한된다. 검색 결과, 개인 노트, 커뮤니티 사이트는 허용되지 않는다.

---

**문제 7.** CKA 시험 과제는 어떤 언어로 응시할 수 있는가?

A) 한국어를 포함한 여러 아시아 언어  
B) 영어, 일본어, 중국어(간체)  
C) 다른 선택 없이 영어만  
D) 내장 번역기를 통한 모든 언어  

**정답: B**  
해설: 과제는 영어, 일본어, 중국어(간체)로 제공된다. 한국어는 없다.

---

**문제 8.** 과제가 결과를 `/opt/result.txt`에 남기라고 한다. 올바른 마무리 방법은?

A) 채점기가 터미널 이력을 읽으므로 화면에 출력해 둔다  
B) 홈 디렉터리에 비슷한 파일 이름으로 저장한다  
C) 정확한 경로에 쓰고 파일을 출력해 확인한다  
D) 로컬 컴퓨터에 저장해 시험 채팅에 첨부한다  

**정답: C**  
해설: 결과는 지정된 위치에서 확인하므로 경로와 내용이 정확히 맞아야 한다.

---

**문제 9.** 시험 전날 저녁에 가장 도움이 되는 활동은?

A) 새 서비스 메시를 처음부터 배운다  
B) 잠을 자지 않고 전체 모의를 세 번 푼다  
C) 다른 런타임으로 연습 클러스터를 다시 설치한다  
D) 익숙한 명령을 가볍게 복습하고 일찍 잔다  

**정답: D**  
해설: 새 내용이나 무리보다 휴식과 익숙한 명령의 회상이 도움이 된다.

---

**문제 10.** 15분을 남기고 모든 과제를 끝냈다. 무엇을 해야 하는가?

A) 확신이 없던 과제의 확인 명령을 다시 실행한다  
B) 상태를 새롭게 하려고 컨트롤 플레인 컴포넌트를 재시작한다  
C) 모든 과제의 보조 Pod, Service, 네임스페이스를 삭제한다  
D) 다시 봐도 점수는 바뀌지 않으므로 바로 제출한다  

**정답: A**  
해설: 재확인하면 틀린 이름이나 네임스페이스를 잡을 수 있다. 컴포넌트 재시작이나 객체 삭제는 맞게 한 작업을 되돌릴 수 있다.
