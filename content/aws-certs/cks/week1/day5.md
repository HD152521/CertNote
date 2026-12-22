<!-- layout: steps -->
# Day 5 - 1주차 복습: 클러스터 설정과 강화

1주차를 되짚는다. 어떤 통제를 어떻게 검증하는지와, 고친 뒤 고장 났을 때의 순서가 중심이다.

## 1. 복습 지도

| 주제 | 핵심 객체·파일 | 검증 |
|---|---|---|
| 네트워크 제한 | `NetworkPolicy` | 임시 Pod에서 실제 연결 시험 |
| 메타데이터 보호 | `except`를 둔 egress `ipBlock` | `kubectl describe netpol` |
| CIS 벤치마크 | 매니페스트, `/var/lib/kubelet/config.yaml` | `kube-bench run` 재실행 |
| Ingress TLS | Secret `kubernetes.io/tls`, `spec.tls` | `curl -kv --resolve` |
| 바이너리 무결성 | `.sha256` 파일 | `sha256sum --check` |
| RBAC | Role, 바인딩, ServiceAccount | `kubectl auth can-i` |
| API 서버 | `kube-apiserver.yaml` | `crictl ps`, 익명 `can-i` |
| 업그레이드 | kubeadm, kubelet | `kubectl get nodes` |

```demo
cks-week1-cks
```

## 2. 외워 둘 명령

```bash
kubectl -n NS create role R --verb=get,list --resource=pods
kubectl -n NS create rolebinding RB --role=R --serviceaccount=NS:SA
kubectl auth can-i --list --as=system:serviceaccount:NS:SA -n NS
kubectl -n NS create secret tls NAME --cert=tls.crt --key=tls.key
kubectl create ingress NAME --rule="host/*=svc:80,tls=secret"
kube-bench run --targets master,node
kubectl drain NODE --ignore-daemonsets
kubectl uncordon NODE
```

## 3. 변경 후 문제가 생겼을 때 점검 순서

1. API 서버 매니페스트를 고쳤는가. `crictl ps -a`와 `crictl logs`를 본다.
2. kubelet이 실행 중인가. `systemctl status kubelet` 다음 `journalctl -u kubelet`.
3. 트래픽이 막혔는가. 양쪽 끝을 선택하는 모든 NetworkPolicy와 DNS를 확인한다.
4. RBAC 거절인가. 메시지의 사용자, 동사, 리소스, 네임스페이스를 읽는다.
5. 시간이 부족하면 백업으로 되돌린 뒤 차분히 다시 시도한다.

> ⚠️ **함정**: 지시한 항목을 고치고 클러스터를 비정상 상태로 두면 이후 과제 점수까지 잃는다. 구성 요소가 돌아온 것을 확인하고 넘어간다.

```demo
broke-check-cks
```

```check
q: 시간이 부족한데 컨트롤 플레인이 안 돌아오면?
+ 백업으로 되돌린다
- -그대로 두고 넘어간다
- -노드를 삭제한다
why: 정상 상태의 부분 작업이 낫습니다.
```

## 4. 이 영역의 시험 습관

- 과제를 두 번 읽고 지목한 네임스페이스, 노드, 파일 경로를 확인한다.
- 지시대로 컨텍스트를 바꾸거나 SSH 접속하고, 다음 과제 전에 `exit`로 돌아온다.
- YAML은 외워 쓰지 말고 `--dry-run=client -o yaml`로 만들어 고친다.
- 수정하는 파일은 매니페스트 디렉터리 밖에 모두 백업한다.
- 끝내지 못한 과제는 표시하고 나중에 돌아온다. 컨트롤 플레인을 망가뜨리는 것보다 클러스터를 정상으로 둔 부분 작업이 낫다.

| 증상 | 가능성 높은 원인 |
|---|---|
| 정책 적용 뒤 모든 연결이 시간 초과 | DNS나 필요한 상대를 허용하지 않음 |
| `system:serviceaccount`를 지목한 `403` | 바인딩이 없거나 삭제됨 |
| API 서버 컨테이너가 계속 종료 | 잘못된 플래그나 마운트되지 않은 파일 |
| 수정 뒤 노드가 `NotReady` | kubelet 설정 오류 |

```check
q: 과제를 마친 뒤 SSH한 호스트에서는?
+ exit로 돌아온다
- -그대로 다음 과제를 푼다
- -재부팅한다
why: 다음 과제 전에 돌아옵니다.
```

## 정리와 직접 해보기

- NetworkPolicy는 허용만 하고 서로 더해진다. 기본 거부, DNS 허용, 애플리케이션 허용 순으로 쌓는다.
- kube-bench로 잘못된 설정을 찾고 static Pod 매니페스트나 kubelet 설정에서 고친 뒤 복구를 확인한다.
- RBAC에는 거부 규칙이 없으므로 최소 권한은 바인딩 제거와 정확한 동사·리소스 지정으로 만든다.
- API 서버 요청은 인증, 인가, admission을 거친다. 익명 접근을 제한하고 패치를 유지한다.
- 시험의 모든 변경은 검증으로 끝낸다.

<!-- more -->
### 종합 실습 과제

### 과제 1. 네임스페이스 잠그기

`finance`에서 모든 트래픽을 거부하고 DNS를 허용한 뒤, `role=report` Pod가 `role=db` Pod의 TCP 5432에 접속하게 한다.

**풀이**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: db-from-report
  namespace: finance
spec:
  podSelector:
    matchLabels:
      role: db
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: report
    ports:
    - protocol: TCP
      port: 5432
```

`finance`는 egress도 거부하므로 `role=report`를 선택해 `role=db`의 5432로 나가는 egress를 허용하는 두 번째 정책이 필요하다.

**검증**

```bash
kubectl -n finance describe netpol
kubectl -n finance exec deploy/report -- nc -zv -w 3 db 5432
```

이미지에 `nc`가 있다고 가정한다.

### 과제 2. 계정 권한 다듬기

`dev:builder`가 Secret을 삭제할 수 있다. 원인을 찾아 그 권한만 제거한다.

**풀이**

```bash
kubectl -n dev get rolebindings -o wide | grep builder
kubectl get clusterrolebindings -o wide | grep builder
kubectl -n dev edit role builder-role   # delete 동사 또는 secrets 리소스 제거
```

**검증**: `kubectl -n dev auth can-i delete secrets --as=system:serviceaccount:dev:builder`가 `no`다.

### 과제 3. kubelet 점검

**풀이**

```bash
ssh node01
sudo kube-bench run --targets node | grep -A3 FAIL
```

과제에서 지목한 항목만 고친 뒤 `sudo systemctl restart kubelet`.

**검증**: kube-bench를 다시 실행하고 노드가 `Ready`인지 확인한다.

### 과제 4. TLS로 애플리케이션 공개

기존 파일 `tls.crt`, `tls.key`를 써서 `finance`의 Service `portal:80`을 `portal.example.com`에 TLS로 제공한다.

**풀이**

```bash
kubectl -n finance create secret tls portal-tls --cert=tls.crt --key=tls.key
kubectl -n finance create ingress portal --class=nginx --rule="portal.example.com/*=portal:80,tls=portal-tls"
```

`finance`는 ingress 트래픽을 거부하므로 컨트롤러의 네임스페이스가 `portal` Pod에 접근하도록 허용하는 정책도 필요하다.

**검증**: `kubectl -n finance describe ingress portal`에 TLS 호스트가 보이고 컨트롤러 주소로 `curl -kv` 하면 페이지가 응답한다.

다음 주는 호스트 운영체제와 마이크로서비스 강화를 다룬다.

### 📖 용어

- **강화(hardening)** : 불필요한 접근과 위험한 설정을 없애는 작업.
- **합산 권한** : 일치하는 모든 규칙의 합이 결과가 되는 성질.
- **기준 정책** : 예외보다 먼저 적용하는 출발 정책.
- **영향 범위(blast radius)** : 한 번의 침해가 번질 수 있는 범위.
- **Static Pod** : kubelet이 로컬 매니페스트로 실행하는 Pod.
- **체크섬** : 파일 무결성을 확인하는 해시.
- **최소 권한** : 필요한 만큼만 주는 원칙.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod A의 egress 정책은 B로의 송신을 허용하지만, B의 ingress 정책에는 A가 없다. 결과는?

A) 양방향이 모두 허용해야 하므로 연결이 실패한다  
B) egress 규칙이 우선하므로 연결된다  
C) UDP 트래픽에 한해서만 연결된다  
D) A와 B가 같은 네임스페이스면 연결된다  

**정답: A**  
해설: 출발지의 egress와 목적지의 ingress가 모두 허용해야 한다. 격리된 Pod에는 같은 네임스페이스라는 사실이 아무 권한도 주지 않는다.

---

**문제 2.** `monitoring`이라는 네임스페이스의 Pod가 선택한 Pod에 접근하도록 허용하는 규칙은?

A) `matchLabels: {namespace: monitoring}`인 `podSelector`  
B) `cidr: monitoring.svc.cluster.local`인 `ipBlock`  
C) `kubernetes.io/metadata.name: monitoring`에 맞는 `namespaceSelector`  
D) `from` 바로 아래 `name: monitoring` 필드를 둔 `namespaceSelector`  

**정답: C**  
해설: 네임스페이스에는 `kubernetes.io/metadata.name` 레이블이 자동으로 붙는다. `podSelector`는 Pod 레이블을 보고 `ipBlock`은 CIDR만 받는다.

---

**문제 3.** 매니페스트를 수정한 뒤 API 서버가 돌아오지 않는다. 가장 먼저 할 일은?

A) 컨트롤 플레인 노드에서 `crictl`로 컨테이너 목록과 로그를 확인한다  
B) 같은 터미널에서 API 서버에 `kubectl describe pod`를 실행한다  
C) API 서버가 다시 생기도록 모든 워커 노드를 재시작한다  
D) etcd 데이터 디렉터리를 지우고 kubeadm이 다시 만들게 한다  

**정답: A**  
해설: API 서버가 죽어 있으면 kubectl은 도움이 안 되므로 런타임 도구와 `/var/log/pods`를 쓴다. etcd 데이터를 지우면 클러스터 상태가 사라진다.

---

**문제 4.** Role에 `resources: ["pods"]`, `verbs: ["*"]`가 있다. 그래도 허용되지 않는 작업은?

A) 네임스페이스의 Pod 삭제  
B) 네임스페이스에 Pod 생성  
C) Pod 레이블 패치  
D) Pod에 `kubectl exec` 실행  

**정답: D**  
해설: `exec`은 `pods/exec` 하위 리소스를 쓰므로 따로 적어야 한다.

---

**문제 5.** Ingress가 TLS Secret `web-tls`를 사용하려면 어떤 조건이 필요한가?

A) Secret이 `kube-system`에 저장돼 있고 그 Ingress 이름을 담은 레이블이 붙어 있다  
B) Secret이 Opaque 유형이고 `certificate` 키를 가진다  
C) 모든 백엔드 Pod에 Secret이 볼륨으로 마운트돼 있다  
D) Secret이 Ingress 네임스페이스에 있고 `tls.crt`와 `tls.key`를 가진다  

**정답: D**  
해설: 컨트롤러는 같은 네임스페이스의 TLS Secret에서 인증서 쌍을 읽는다. TLS 종료에는 백엔드 Pod가 관여하지 않는다.

---

**문제 6.** 내려받은 `kubeadm`의 체크섬 검증이 `FAILED`로 나왔다. 어떻게 해야 하는가?

A) 파일을 쓰지 말고 공식 출처에서 다시 받아 버전까지 확인한다  
B) 파일 이름과 크기가 맞아 보이면 그대로 설치한다  
C) 받은 바이너리로 `.sha256` 파일을 새로 만들어 다시 검사한다  
D) `--help`로 실행해 정상 동작하는지 확인한다  

**정답: A**  
해설: 불일치는 공개된 파일과 다르다는 뜻이다. 의심 파일에서 체크섬을 다시 계산하면 아무것도 증명하지 못하고, 실행은 위험하다.

---

**문제 7.** RBAC에 대한 설명으로 옳은 것은?

A) RoleBinding으로 노드 같은 클러스터 범위 리소스 권한을 줄 수 있다  
B) ClusterRole은 어떤 바인딩을 쓰든 항상 클러스터 전체에 적용된다  
C) 거부 규칙이 없고 권한은 모든 바인딩의 합집합이다  
D) Role에 거부 동사를 넣어 ClusterRole을 덮어쓸 수 있다  

**정답: C**  
해설: RBAC은 순수하게 더해지는 방식이다. RoleBinding은 ClusterRole을 한 네임스페이스로 제한하며 클러스터 범위 리소스는 줄 수 없다.

---

**문제 8.** 심각한 잘못에 해당하는 API 서버 설정은?

A) `--authorization-mode=Node,RBAC`  
B) `--authorization-mode=AlwaysAllow`  
C) `--enable-admission-plugins=NodeRestriction`  
D) `--profiling=false`  

**정답: B**  
해설: AlwaysAllow는 인가를 통째로 없애 인증됐든 익명이든 모든 요청을 허용한다.

---

**문제 9.** 워커 업그레이드 중 kubeadm으로 해당 노드의 kubelet 설정을 올리는 명령은?

A) `kubeadm upgrade apply v1.37.x`  
B) `kubeadm join --upgrade`  
C) `kubeadm upgrade node`  
D) `kubeadm init phase upgrade`  

**정답: C**  
해설: `apply`는 첫 번째 컨트롤 플레인에서만 실행한다. 나머지 노드는 `upgrade node`를 쓴다.

---

**문제 10.** 애플리케이션 하나에 ConfigMap 하나의 읽기 권한을 주는 가장 좋은 방법은?

A) 네임스페이스의 기본 ServiceAccount에 `edit` ClusterRole을 바인딩한다  
B) 애플리케이션 계정을 모든 ConfigMap을 읽는 그룹에 넣는다  
C) 관리자 kubeconfig를 Pod에 마운트해 객체를 읽는다  
D) 전용 ServiceAccount에 `get`과 `resourceNames`를 둔 Role을 바인딩한다  

**정답: D**  
해설: 전용 신원과 객체 이름을 지정한 규칙이 필요한 접근만 정확히 준다. 나머지는 훨씬 많은 권한을 준다.
