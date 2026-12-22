<!-- layout: steps -->
# Day 5 - 최종 점검표와 4주차 복습

마지막 날이다. 배점과 허용 문서를 확인하고, 점검표와 당일 루틴으로 마무리한다.

## 1. 영역과 배점

| 영역 | 배점 | 핵심 기술 |
|---|---|---|
| 마이크로서비스 취약점 최소화 | 20% | Pod 보안, Secret, 격리, Pod 간 암호화 |
| 공급망 보안 | 20% | 최소 이미지, SBOM, 레지스트리 규칙, 정적 분석 |
| 모니터링·로깅·런타임 보안 | 20% | Falco, 조사, 불변성, 감사 로그 |
| 클러스터 설정 | 15% | NetworkPolicy, CIS 벤치마크, Ingress TLS, 바이너리 검증 |
| 클러스터 강화 | 15% | RBAC, ServiceAccount, API 접근, 업그레이드 |
| 시스템 강화 | 10% | 호스트 공격 표면, AppArmor, seccomp |

```demo
cks-weight-cks
```

## 2. 허용 문서

kubernetes.io/docs와 kubernetes.io/blog, falco.org/docs, kubernetes-sigs.github.io/bom, etcd.io/docs, ingress-nginx nginx-configuration 페이지, docs.cilium.io, istio.io/latest/docs. 그 밖의 도구는 `trivy image --help` 같은 내장 도움말을 쓴다. 허용 문서 목록은 시험 버전에 따라 바뀌므로, 응시 직전에 Linux Foundation의 최신 시험 안내(Candidate Handbook)에서 다시 확인한다.

```check
q: Trivy 문서를 시험 중에 열 수 있나?
- -예
+ 아니오, 내장 도움말을 쓴다
- -북마크만 가능
why: trivy image --help처럼 확인합니다.
```

## 3. 영역별 점검표

**설정과 강화**

- [ ] default-deny NetworkPolicy와 정확한 허용 규칙(송신을 막으면 DNS 송신 포함)
- [ ] `ipBlock`의 `except`로 노드 메타데이터 차단
- [ ] `kube-bench` 실행 후 매니페스트·kubelet 설정의 지적 사항 수정
- [ ] TLS Secret 생성과 Ingress TLS
- [ ] `sha256sum`이나 `sha512sum`으로 바이너리 검증
- [ ] 최소 권한 Role, `kubectl auth can-i`로 확인
- [ ] API 접근 제한: 익명 인증, 인가 모드, `NodeRestriction`
- [ ] 문서의 순서대로 `kubeadm` 업그레이드

**시스템과 마이크로서비스**

- [ ] 불필요한 서비스, 패키지, 열린 포트 제거
- [ ] AppArmor와 seccomp 프로필 적용
- [ ] Pod Security Admission용 네임스페이스 라벨
- [ ] Secret 저장 시 암호화 후 etcd에서 확인
- [ ] 샌드박스 런타임은 RuntimeClass 사용
- [ ] Cilium 암호화 또는 Istio `STRICT` mTLS

**공급망과 런타임**

- [ ] 멀티 스테이지, 비루트, 고정 버전 이미지
- [ ] `bom generate`, `trivy image`, `kubesec scan`, `kube-linter lint`
- [ ] ValidatingAdmissionPolicy 또는 ImagePolicyWebhook
- [ ] `override`를 쓴 Falco 규칙 변경
- [ ] 감사 정책과 API 서버 마운트
- [ ] 읽기 전용 루트 파일 시스템과 `emptyDir`

## 4. 시험 당일 루틴

1. 과제를 끝까지 읽고 호스트, 컨텍스트, 네임스페이스를 적는다.
2. 지시대로 `ssh`나 전환을 하고 끝나면 돌아온다.
3. 컨트롤 플레인 파일은 편집 전에 백업한다.
4. `--dry-run=client -o yaml`로 YAML을 만들고 고쳐 적용한다.
5. 확인한 뒤 넘어가고, 오래 걸리면 표시해 둔다.

```bash
kubectl config use-context CONTEXT
kubectl config set-context --current --namespace=NS
kubectl explain pod.spec.securityContext --recursive | less
crictl ps -a
journalctl -u kubelet --since "5 min ago"
```

```demo
exam-routine-cks
```

## 5. 점수를 잃는 함정

| 함정 | 좋은 습관 |
|---|---|
| 엉뚱한 노드·컨텍스트에서 작업 | 과제 첫 줄을 두 번 읽는다 |
| YAML 오타로 API 서버 중단 | 하나씩 바꾸고 `crictl ps`를 지켜본다 |
| 정책만 만들고 바인딩 누락 | 바인딩 확인 후 서버 dry run으로 시험 |
| 다른 노드에 프로필 로드 | Pod가 스케줄된 노드를 확인 |
| 답 파일 경로 오류 | 과제의 경로를 복사 |

```check
q: 프로파일을 로드해야 하는 곳은?
+ Pod가 스케줄된 노드
- -컨트롤 플레인만
- -아무 노드
why: 다른 노드에 로드하면 동작하지 않습니다.
```

## 6. 시험 전 마지막 주

- 4주간의 실습 과제를 풀이를 보지 않고 다시 푼다.
- 과제마다 시간을 잰다. 10분을 넘는 주제는 다시 연습한다.
- 허용 문서에서 페이지를 찾는 연습을 해 NetworkPolicy, 감사 정책, AppArmor 예시를 빨리 복사할 수 있게 한다.
- `vim`에서 `set et ts=2 sw=2`로 들여쓰기 오류가 없어질 때까지 YAML을 편집한다.
- 신분증, 웹캠, 책상, 네트워크는 시험 제공사의 최신 안내에 따라 점검한다.

## 정리와 직접 해보기

- CKS는 **2시간** 실기 시험이며 과제 약 15~20개, Kubernetes **v1.37**, 합격선 **67%**다.
- 응시 전에 **CKA에 합격**해야 한다. 응시료는 **US$445**(재응시 1회 포함), 자격 유효 기간은 **2년**이다.
- 시험 과제 언어는 영어, 일본어, 중국어 간체이며 **한국어는 제공되지 않는다.**
- 속도는 명령형 kubectl, 올바른 문서 페이지, 확인 습관에서 나온다.

<!-- more -->
### 실습 과제

**과제 1.** 내려받은 `kubectl` 바이너리가 공개 체크섬과 일치하는지 확인하라.

**풀이**

```bash
curl -LO "https://dl.k8s.io/release/v1.37.0/bin/linux/amd64/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
```

**확인:** 출력이 `kubectl: OK`다. 시험에서는 보통 기대 해시가 주어진다.

**과제 2.** 네임스페이스 `apps`에서 클라우드 메타데이터 주소로 가는 송신만 막고 다른 송신은 허용하라.

**풀이**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-metadata
  namespace: apps
spec:
  podSelector: {}
  policyTypes: ["Egress"]
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except: ["169.254.169.254/32"]
```

**확인**

```bash
kubectl -n apps run t --rm -it --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://169.254.169.254
```

요청이 시간 초과되어야 한다.

이것으로 4주 CKS 계획이 끝난다. 실전 과제 세트를 여유 있게 끝낼 때까지 반복하자.

### 📖 용어

- **실기 시험** : 객관식이 아니라 실제 환경에 구성한 결과로 채점하는 시험.
- **영역 배점** : 주제 영역이 총점에서 차지하는 비율.
- **최소 권한** : 작업에 실제로 필요한 권한만 주는 원칙.
- **체크섬** : 내려받은 파일이 바뀌지 않았는지 확인하는 해시.
- **메타데이터 엔드포인트** : 워크로드에 자격 증명을 노출할 수 있는 노드 로컬 클라우드 주소.
<!-- /more -->

## 📝 연습 문제

**문제 1.** CKS에 응시하려면 먼저 무엇을 해야 하는가?

A) CKAD 시험 합격  
B) Kubernetes 실무 2년 경력  
C) CKA 시험 합격  
D) CKA와 CKAD 모두 합격  

**정답: C**  
해설: CKS는 CKA 합격이 필수다. CKAD나 일정 기간의 실무 경력은 선행 조건이 아니다.

---

**문제 2.** default-deny 송신 정책을 적용한 뒤 애플리케이션 Pod가 Service 이름을 해석하지 못한다. 빠진 것은?

A) UDP·TCP 53번 포트의 DNS를 허용하는 송신 규칙  
B) 애플리케이션 Pod가 자기 자신에 접속하도록 허용하는 수신 규칙  
C) CoreDNS 앞의 `NodePort` Service  
D) 더 많은 CoreDNS 복제본  

**정답: A**  
해설: DNS 질의는 송신 트래픽이라 거부 정책에 막힌다. 클러스터 DNS Pod로 가는 53번 포트를 두 프로토콜 모두 허용한다.

---

**문제 3.** 네임스페이스 `ci`의 ServiceAccount `build`가 무엇을 할 수 있는지 보여주는 명령은?

A) `kubectl get serviceaccount build -n ci -o yaml --show-managed-fields`  
B) `kubectl auth can-i --list --as=system:serviceaccount:ci:build -n ci`  
C) `kubectl describe ns ci`  
D) `kubectl get clusterroles build`  

**정답: B**  
해설: 가장(impersonation)을 쓴 `auth can-i --list`는 모든 바인딩을 반영한다. ServiceAccount 객체에는 권한이 나열되지 않고, 같은 이름의 ClusterRole이 바인딩되었다는 보장도 없다.

---

**문제 4.** seccomp 프로필 파일이 `/var/lib/kubelet/seccomp/profiles/audit.json`에 있다. 올바른 `localhostProfile` 값은?

A) `/var/lib/kubelet/seccomp/profiles/audit.json`  
B) `audit`  
C) `localhost/audit.json`  
D) `profiles/audit.json`  

**정답: D**  
해설: `type: Localhost`의 경로는 kubelet의 seccomp 디렉터리 기준 상대 경로다. 절대 경로나 이름만 적으면 찾지 못한다.

---

**문제 5.** 네임스페이스에 `baseline` Pod Security Standard를 강제하는 라벨은?

A) `pod-security.kubernetes.io/audit=baseline`  
B) `pod-security.kubernetes.io/enforce=baseline`  
C) `security.kubernetes.io/psp=baseline`  
D) `pod-security.kubernetes.io/warn=baseline`  

**정답: B**  
해설: 위반 Pod를 거부하는 것은 `enforce`뿐이다. `audit`과 `warn`은 차단 없이 기록·경고만 하며, PodSecurityPolicy는 Kubernetes에서 제거되었다.

---

**문제 6.** 감사 플래그를 추가한 뒤 API 서버가 다시 뜨지 않는다. 가장 먼저 확인할 것은?

A) `kubectl get events -n kube-system`  
B) `etcdctl member list`  
C) `crictl ps -a`와 API 서버 컨테이너 로그  
D) 정적 Pod에 `kubectl rollout undo`  

**정답: C**  
해설: `kubectl`은 API 서버가 필요하므로 런타임과 `/var/log/pods`를 본다. 정적 Pod에는 되돌릴 롤아웃 이력이 없다.

---

**문제 7.** 추가 커널 권한이 필요 없는 컨테이너로부터 노드를 가장 잘 보호하는 선택은?

A) 모든 capability를 제거하고 권한 상승을 금지한다  
B) root로 실행하되 전용 네임스페이스에 둔다  
C) 감시할 수 있게 `hostPID: true`를 준다  
D) 선점되지 않도록 CPU 제한을 크게 준다  

**정답: A**  
해설: capability와 권한 상승을 없애면 침해된 프로세스가 할 수 있는 일이 제한된다. 네임스페이스만으로는 커널 보안 경계가 되지 않으며 호스트 접근은 위험을 키운다.

---

**문제 8.** 시험 언어에 대한 설명으로 옳은 것은?

A) 시험을 예약할 때 요청하면 한국어로 응시할 수 있다  
B) 과제는 영어로만 제공된다  
C) 과제마다 모든 언어가 동시에 표시된다  
D) 과제는 영어, 일본어, 중국어 간체로 제공된다  

**정답: D**  
해설: 시험 과제는 이 세 언어로 제공되고 한국어는 없으므로 영어 과제 읽기를 연습한다.

---

**문제 9.** 침해된 Pod의 트래픽을 끊되 분석을 위해 남겨야 한다. 올바른 조치는?

A) Pod를 바로 삭제하고 나중에 레지스트리의 이미지를 살펴본다  
B) 라벨을 붙이고 양방향을 거부하는 NetworkPolicy를 적용한다  
C) CoreDNS를 0으로 줄인다  
D) 실행 중인 Pod에 `restartPolicy: Never`를 설정한다  

**정답: B**  
해설: 선택적 거부 정책은 그 Pod만 격리하고 상태를 보존한다. CoreDNS를 줄이면 클러스터 전체가 망가지고, 삭제하면 증거를 잃는다.

---

**문제 10.** 컨트롤 플레인 정적 Pod 매니페스트를 편집하면 변경은 어떻게 적용되는가?

A) kubelet이 파일 변경을 감지해 Pod를 다시 만든다  
B) 매니페스트 파일에 `kubectl apply`를 실행해야 한다  
C) Deployment 컨트롤러가 이를 감지해 롤링 업데이트한다  
D) 매번 노드를 재부팅해야 한다  

**정답: A**  
해설: kubelet은 정적 Pod 디렉터리를 감시한다. 정적 Pod는 Deployment가 관리하지 않으며 재부팅이나 `kubectl apply`는 필요 없다.
