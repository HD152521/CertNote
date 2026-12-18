<!-- layout: steps -->
# Day 5 - 2주차 복습: 시스템과 마이크로서비스 강화

2주차를 되짚는다. 노드, 커널, admission, 데이터, 격리의 다섯 층을 과제의 위험에 짝짓는다.

## 1. 복습 지도

| 주제 | 설정 위치 | 검증 |
|---|---|---|
| 서비스와 포트 | systemd, 방화벽 | `ss -tulpn`, `systemctl is-enabled` |
| 커널 모듈 | `/etc/modprobe.d/` | `lsmod` |
| 사용자와 그룹 | `/etc/passwd`, 그룹, sudoers | `id`, `passwd -S` |
| AppArmor | 커널 프로파일 + `appArmorProfile` | `/proc/1/attr/current` |
| seccomp | kubelet seccomp 디렉터리 + `seccompProfile` | `grep Seccomp /proc/1/status` |
| Pod Security | 네임스페이스 레이블 | 위반 Pod를 만들어 본다 |
| Secret 암호화 | `EncryptionConfiguration` | `etcdctl get`에 `k8s:enc:` |
| 샌드박스 | RuntimeClass `handler` | `runtimeClassName`, `dmesg` |

## 2. 방어의 층

1. **노드**: 서비스, 사용자, 포트를 줄인다.
2. **커널**: AppArmor, seccomp, capability 제거.
3. **Pod admission**: Pod Security Standards.
4. **데이터**: Secret 암호화와 좁은 RBAC.
5. **격리**: 샌드박스 런타임과 테넌트 통제.

한 층만으로는 완전하지 않다. 시험 과제는 보통 한 층을 겨냥하므로 그것만 바꾸고 다른 것이 깨지지 않았는지 확인한다.

```demo
defense-layers-cks
```

```check
q: 한 층만 강화하면?
- -완전하다
+ 완전하지 않다
- -다른 층이 꺼진다
why: 시험 과제는 한 층을 겨냥하지만 방어는 겹쳐야 합니다.
```

## 3. 빠른 틀

```bash
kubectl label ns NS pod-security.kubernetes.io/enforce=restricted
kubectl run p --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > p.yaml
kubectl explain pod.spec.containers.securityContext
kubectl explain runtimeclass
```

시험 중 필드 이름을 떠올리는 가장 빠른 방법은 `kubectl explain`이다.

## 4. 흔한 실수

| 실수 | 올바른 형태 |
|---|---|
| AppArmor 파일 이름을 프로파일 이름으로 사용 | `profile` 뒤의 이름 |
| seccomp `localhostProfile`에 절대 경로 | kubelet seccomp 디렉터리 기준 상대 경로 |
| `capabilities`를 Pod 수준에 작성 | 컨테이너 `securityContext` |
| 암호화 설정에서 `identity`를 맨 앞에 배치 | 암호화 프로바이더를 맨 앞에 |
| 암호화 파일을 static Pod에 마운트하지 않음 | `volumes`와 `volumeMounts` 추가 |
| SSH 허용 전에 방화벽 활성화 | SSH부터 허용 |

## 5. 어떤 위험에 어떤 통제인가

| 과제의 위험 | 먼저 꺼낼 통제 |
|---|---|
| 컨테이너 프로그램이 쓰면 안 되는 곳에 쓴다 | `readOnlyRootFilesystem` 또는 AppArmor |
| 프로그램이 예상 밖의 커널 호출을 한다 | seccomp |
| Pod가 호스트 접근을 요구한다 | Pod Security Admission |
| etcd 백업에서 Secret을 읽을 수 있다 | 저장 시 암호화 |
| 민감한 워크로드 옆에 신뢰할 수 없는 코드 | RuntimeClass 샌드박스, 노드 분리 |
| 노드에 예상 밖의 포트가 열려 있다 | 유닛 중지, 그다음 방화벽 |

- 두 가지 통제가 가능하면 과제가 지목한 것을 고른다. 추가 변경은 채점 확인을 깨뜨릴 수 있다.
- Deployment를 수정한 뒤에는 `rollout status`를 기다린다. 멈춘 롤아웃은 강화되지 않은 옛 Pod를 계속 실행한다.
- 노드 과제는 바꾸기 전에 `hostname`으로 올바른 호스트인지 확인한다.

```demo
risk-control-cks
```

```check
q: Deployment를 고친 뒤 확인할 것은?
+ rollout status
- -kubectl version
- -etcd 백업
why: 멈춘 롤아웃은 옛 Pod를 계속 돌립니다.
```

## 정리와 직접 해보기

- 노드부터 줄인다: 쓰지 않는 서비스, 패키지, 모듈, 계정, 포트.
- AppArmor와 seccomp는 프로세스를 가둔다. `Localhost` 프로파일은 노드에 있어야 한다.
- Pod Security Admission은 네임스페이스마다 표준을 적용하며 `restricted`는 securityContext 필드를 명시해야 한다.
- Secret은 저장 시 암호화하고 기존 것을 다시 쓴 뒤 etcd에서 증명한다.
- 워크로드를 똑같이 신뢰할 수 없으면 RuntimeClass와 겹겹의 통제를 쓴다.

<!-- more -->
### 종합 실습 과제

### 과제 1. restricted를 통과하는 Pod

`restricted`를 적용하는 네임스페이스 `vault`를 만들고 받아들여지는 `busybox:1.36` Pod를 실행한다.

**풀이**

```bash
kubectl create ns vault
kubectl label ns vault pod-security.kubernetes.io/enforce=restricted
kubectl -n vault run ok --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > ok.yaml
```

`ok.yaml`에 추가한다. Pod `securityContext`에 `runAsNonRoot: true`, `runAsUser: 10001`, `seccompProfile.type: RuntimeDefault`, 컨테이너 `securityContext`에 `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`. 그다음 `kubectl apply -f ok.yaml`.

**검증**: `kubectl -n vault get pod ok`가 `Running`이다.

### 과제 2. 포트와 모듈 닫기

`node01`에서 9100을 듣는 유닛을 멈추고 `sctp` 로드를 막는다.

**풀이**

```bash
sudo ss -tlpn | grep 9100
sudo systemctl disable --now UNIT
printf 'blacklist sctp\ninstall sctp /bin/false\n' | sudo tee /etc/modprobe.d/sctp.conf
sudo modprobe -r sctp
```

**검증**: `ss -tlpn | grep 9100`과 `lsmod | grep sctp`에 출력이 없다.

### 과제 3. 암호화 증명

**풀이**

```bash
kubectl -n default create secret generic proof --from-literal=k=v
sudo ETCDCTL_API=3 etcdctl --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  get /registry/secrets/default/proof | hexdump -C | head
```

**검증**: 출력에 `k8s:enc:`가 있고 접두사 뒤의 값이 평문으로 보이지 않는다.

### 과제 4. Deployment 하나를 샌드박스에서 실행

Deployment `untrusted`를 기존 RuntimeClass `gvisor`로 실행한다.

**풀이**

```bash
kubectl get runtimeclass
kubectl patch deployment untrusted -p '{"spec":{"template":{"spec":{"runtimeClassName":"gvisor"}}}}'
kubectl rollout status deployment untrusted
```

**검증**: `kubectl get pods -o custom-columns=NAME:.metadata.name,RC:.spec.runtimeClassName`이 `gvisor`를 보인다. 새 Pod가 `Pending`이거나 실패하면 선택된 노드에 런타임 핸들러가 있는지 확인한다.

다음 주는 네트워크 암호화와 소프트웨어 공급망을 다룬다.

### 📖 용어

- **심층 방어** : 서로 독립된 여러 겹의 보호.
- **가두기(confinement)** : 프로세스가 접근하고 호출할 수 있는 범위를 제한하는 것.
- **Admission** : 객체를 저장하기 전의 검사.
- **Static Pod** : kubelet이 매니페스트 파일로 실행하는 Pod.
- **키 교체** : 정해진 순서로 암호화 키를 바꾸는 작업.
- **샌드박스 런타임** : 컨테이너 주위에 경계를 더하는 런타임.
- **공격 표면** : 공격자가 이용할 수 있는 모든 지점.
<!-- /more -->

## 📝 연습 문제

**문제 1.** seccomp `Localhost` 프로파일을 추가한 뒤 Pod가 시작하지 못한다. 가장 먼저 확인할 것은?

A) Pod ServiceAccount에 seccomp를 허용하는 RoleBinding이 있는지  
B) 노드의 지정한 상대 경로에 프로파일 파일이 있는지  
C) 네임스페이스에 NetworkPolicy가 있는지  
D) 클러스터 etcd 데이터베이스의 크기  

**정답: B**  
해설: Localhost 프로파일은 Pod가 실행되는 노드에 있어야 한다. 나머지는 프로파일 로드에 영향이 없다.

---

**문제 2.** `runAsNonRoot: true`와 `capabilities.drop: ["ALL"]`만 설정한 Pod에 빠진 restricted 요구 사항은?

A) `readOnlyRootFilesystem: true`  
B) `hostUsers: false`  
C) `runtimeClassName: gvisor`와 이를 위한 `nodeSelector`  
D) `allowPrivilegeEscalation: false`와 seccomp 프로파일  

**정답: D**  
해설: restricted는 권한 상승 비활성화와 RuntimeDefault 또는 Localhost seccomp도 요구한다. 나머지는 선택 사항이다.

---

**문제 3.** 서비스를 지금 멈추고 부팅 시에도 시작하지 않게 하는 명령은?

A) `systemctl stop NAME`  
B) `systemctl disable --now NAME`  
C) `systemctl daemon-reload`  
D) `systemctl status NAME`  

**정답: B**  
해설: `disable --now`가 둘 다 한다. `stop`만 하면 다음 부팅에 다시 시작한다.

---

**문제 4.** Pod 매니페스트에서 AppArmor 프로파일 이름을 적는 위치는?

A) `metadata.annotations.apparmorName`  
B) `spec.runtimeClassName`  
C) `securityContext.appArmorProfile.localhostProfile`  
D) `securityContext.seccompProfile.localhostProfile`  

**정답: C**  
해설: `type: Localhost`일 때 로드된 프로파일 이름을 `appArmorProfile`의 `localhostProfile`에 적는다.

---

**문제 5.** 암호화를 위해 API 서버 매니페스트를 바꾼 뒤 API 서버가 돌아오지 않는다. 가장 가능성 높은 원인은?

A) 기존 Secret을 아직 다시 쓰지 않았다  
B) 노드에 etcdctl 클라이언트가 없다  
C) default 네임스페이스에 Secret이 아직 없다  
D) 설정 파일 경로가 static Pod에 마운트되지 않았다  

**정답: D**  
해설: 볼륨 마운트가 없으면 컨테이너가 호스트 파일을 볼 수 없어 시작에 실패한다. 다시 쓰지 않은 Secret은 API 서버를 멈추지 않는다.

---

**문제 6.** 네임스페이스가 그 자체로 제공하는 것은?

A) 이름, RBAC 바인딩, 쿼터, 정책의 범위  
B) 다른 모든 네임스페이스와의 네트워크 격리  
C) 그 안의 Pod를 위한 별도 커널  
D) 그 안의 Secret 자동 암호화  

**정답: A**  
해설: 네임스페이스는 범위일 뿐이다. 격리는 거기에 붙이는 정책에서 나온다.

---

**문제 7.** Secret에 대한 설명으로 옳은 것은?

A) base64 인코딩은 클러스터 키로 값을 암호화한다  
B) kubeadm에서는 기본으로 etcd에 항상 암호화 저장된다  
C) 네임스페이스에 Pod를 만들 수 있으면 Secret에 접근할 수 있다  
D) Pod에 마운트한 Secret은 클러스터 관리자만 읽는다  

**정답: C**  
해설: Pod는 자기 네임스페이스의 Secret을 마운트할 수 있으므로 생성 권한은 접근 권한과 같다. base64는 인코딩일 뿐이다.

---

**문제 8.** 신뢰할 수 없는 워크로드가 호스트 커널을 직접 공유하지 않게 하려면?

A) 샌드박스 런타임 핸들러를 가리키는 RuntimeClass를 쓴다  
B) 네임스페이스의 CPU·메모리를 제한하는 ResourceQuota를 쓴다  
C) 네임스페이스에 기본 거부 NetworkPolicy를 둔다  
D) 워크로드에 PodDisruptionBudget을 설정한다  

**정답: A**  
해설: 샌드박스 런타임은 사용자 공간 커널이나 VM을 추가한다. 나머지는 자원, 트래픽, 중단을 제한한다.

---

**문제 9.** 컨테이너 securityContext에 쓸 수 있는 필드 이름을 보여 주는 명령은?

A) `kubectl api-versions`  
B) `kubectl get events`  
C) `kubectl explain pod.spec.containers.securityContext`  
D) `kubectl get pod -o jsonpath='{.items[*].spec.securityContext}'`  

**정답: C**  
해설: `explain`은 지정한 경로의 스키마를 실제 API에서 가져와 출력한다.

---

**문제 10.** 노드의 사용자 그룹이 컨테이너 런타임 소켓을 쓸 수 있다. 가장 좋은 조치는?

A) `default` 네임스페이스에 NetworkPolicy를 추가한다  
B) 소켓을 소유한 그룹에서 불필요한 구성원을 제거한다  
C) 실행 중인 모든 Pod에 `readOnlyRootFilesystem`을 설정한다  
D) `secretbox`로 Secret을 저장 시 암호화한다  

**정답: B**  
해설: 소켓 접근은 호스트의 root와 같고 Kubernetes 객체가 아니라 Linux 그룹 구성원으로 관리한다.
