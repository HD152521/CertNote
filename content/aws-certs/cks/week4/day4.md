<!-- layout: steps -->
# Day 4 - 전체 실전 과제 세트

오늘은 전 범위를 16개 과제로 풀어 본다. 타이머를 맞추고 검증 명령까지 직접 쳐 본다.

## 1. 사용 방법

타이머를 110분으로 맞추고 10분은 검토에 남긴다. 참고 문서는 kubernetes.io/docs, falco.org/docs, kubernetes-sigs.github.io/bom, etcd.io/docs, ingress-nginx nginx-configuration 페이지, docs.cilium.io, istio.io/latest/docs만 사용한다. 실제 시험은 과제마다 호스트와 컨텍스트를 지정하므로 먼저 전환한다.

```bash
alias k=kubectl
export do="--dry-run=client -o yaml"
kubectl config use-context CONTEXT
```

## 2. 검증 요약표

| 영역 | 증명하는 명령 하나 |
|---|---|
| RBAC | `kubectl auth can-i VERB RESOURCE --as=USER -n NS` |
| 어드미션 | `kubectl run x --image=IMG -n NS --dry-run=server` |
| NetworkPolicy | 허용된 Pod와 거부된 Pod에서 `wget -T 3` |
| 정적 Pod 변경 | `crictl ps` 후 `kubectl get nodes` |
| 감사 | 감사 로그에 `tail -1` |
| Falco | `falco -V FILE` |

```demo
prove-one-cks
```

## 3. 실습 과제

### 클러스터 설정과 강화

**과제 1.** 네임스페이스 `red`의 모든 인그레스를 거부한 뒤, `blue` 네임스페이스의 Pod에서 `app=api`의 TCP 8080만 허용하라.

**풀이**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: default-deny, namespace: red}
spec:
  podSelector: {}
  policyTypes: ["Ingress"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: api-from-blue, namespace: red}
spec:
  podSelector: {matchLabels: {app: api}}
  policyTypes: ["Ingress"]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: {kubernetes.io/metadata.name: blue}
      ports: [{protocol: TCP, port: 8080}]
```

**확인:** `kubectl -n red describe netpol` 후 `blue`와 `default`에서 각각 시험한다.

**과제 2.** `dev`의 ServiceAccount `ci`는 Pod의 get, list, watch만 가능해야 한다.

**풀이**

```bash
kubectl -n dev create role pod-reader --verb=get,list,watch --resource=pods
kubectl -n dev create rolebinding ci-pod-reader --role=pod-reader --serviceaccount=dev:ci
kubectl get rolebinding,clusterrolebinding -A -o wide | grep ci
```

`ci`에 연결된 더 넓은 바인딩은 삭제한다.

**확인:** `kubectl auth can-i --list --as=system:serviceaccount:dev:ci -n dev`

**과제 3.** `dev`의 Deployment `web`에서 토큰 자동 마운트를 끈다.

**풀이**

```bash
kubectl -n dev patch deploy web -p '{"spec":{"template":{"spec":{"automountServiceAccountToken":false}}}}'
```

**확인:** `kubectl -n dev exec deploy/web -- ls /var/run/secrets/kubernetes.io/serviceaccount`가 실패한다.

**과제 4.** `kube-bench`가 kubelet의 익명 접근 허용을 보고한다. 워커에서 고쳐라.

**풀이:** `/var/lib/kubelet/config.yaml`에서 `authentication.anonymous.enabled: false`, `authorization.mode: Webhook`으로 설정하고 `systemctl restart kubelet`.

**확인:** `kubectl get nodes`가 `Ready`.

**과제 5.** `web`의 `app.example.com`을 주어진 인증서로 TLS 서비스하라.

**풀이**

```bash
kubectl -n web create secret tls app-tls --cert=tls.crt --key=tls.key
kubectl -n web create ingress app --class=nginx \
  --rule="app.example.com/*=app:80,tls=app-tls"
```

**확인:** Ingress 주소를 `--resolve`로 지정해 `curl -kv https://app.example.com`.

### 시스템과 마이크로서비스 강화

**과제 6.** 노드에서 21번 포트를 듣는 불필요한 서비스를 중지하고 비활성화하라.

**풀이**

```bash
ss -lntp | grep ':21'
systemctl status SERVICE
systemctl disable --now SERVICE
```

**확인:** `ss -lntp | grep ':21'` 출력이 없다.

**과제 7.** 노드의 `/etc/apparmor.d/deny-write` AppArmor 프로필(이름 `deny-write`)을 로드해 Pod `aa`에 적용하라.

**풀이**

```bash
apparmor_parser -r /etc/apparmor.d/deny-write
aa-status | grep deny-write
```

```yaml
securityContext:
  appArmorProfile:
    type: Localhost
    localhostProfile: deny-write
```

**확인:** 프로필이 쓰기를 막으면 `kubectl exec aa -- touch /tmp/x`가 거부된다.

**과제 8.** 네임스페이스 `team`에 `restricted` Pod Security Standard를 강제하라.

**풀이**

```bash
kubectl label ns team pod-security.kubernetes.io/enforce=restricted
kubectl -n team get deploy,rs
```

워크로드에 `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, `RuntimeDefault` seccomp 프로필을 적용한다.

**확인:** `kubectl -n team run p --image=nginx --dry-run=server`가 거부된다.

**과제 9.** 런타임 핸들러 `runsc`로 Pod `sandboxed`를 실행하라.

**풀이**

```yaml
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata: {name: gvisor}
handler: runsc
---
apiVersion: v1
kind: Pod
metadata: {name: sandboxed}
spec:
  runtimeClassName: gvisor
  containers: [{name: c, image: nginx:1.29}]
```

**확인:** `kubectl exec sandboxed -- dmesg | head`에 gVisor 메시지가 보인다.

**과제 10.** Secret을 저장 시 암호화하라.

**풀이:** `secrets`의 `resources` 항목에 base64 32바이트 키를 가진 `aescbc` 프로바이더를 첫 번째로, `identity: {}`를 마지막에 둔 `EncryptionConfiguration`(`apiserver.config.k8s.io/v1`)을 작성한다. `--encryption-provider-config`를 추가하고 파일을 마운트한 뒤 기존 Secret을 다시 쓴다.

```bash
head -c 32 /dev/urandom | base64
kubectl get secrets -A -o json | kubectl replace -f -
```

**확인:** 인증서를 지정한 `etcdctl get /registry/secrets/NS/NAME`에 `k8s:enc:aescbc:v1:`가 보인다.

### 공급망

**과제 11.** `scan`에서 CRITICAL CVE가 있는 이미지를 쓰는 Deployment를 삭제하라.

**풀이**

```bash
kubectl -n scan get deploy -o wide
trivy image --severity CRITICAL --scanners vuln IMAGE
kubectl -n scan delete deploy NAME
```

**과제 12.** `prod`에서는 `registry.example.com/` 이미지만 허용하라.

**풀이:** `pods/ephemeralcontainers`까지 일치시키고 컨테이너, init 컨테이너, 임시 컨테이너에 `c.image.startsWith('registry.example.com/')`를 검사하는 `ValidatingAdmissionPolicy`와 `validationActions: ["Deny"]` 바인딩을 만든다.

**확인:** `kubectl -n prod run x --image=nginx --dry-run=server`

**과제 13.** `nginx:1.29-alpine`의 SPDX SBOM을 `/opt/sbom.spdx`에 만들어라.

**풀이**

```bash
bom generate --image nginx:1.29-alpine -o /opt/sbom.spdx
bom document outline /opt/sbom.spdx | head
```

### 런타임

**과제 14.** 셸을 실행하는 Pod를 찾아 그 Deployment를 0으로 줄여라.

**풀이**

```bash
journalctl -u 'falco*' --since "10 min ago" | grep -i shell
crictl inspect CONTAINER_ID | grep io.kubernetes.pod
kubectl -n NS scale deploy NAME --replicas=0
```

**과제 15.** 감사를 켜라. Secret은 `Metadata`, 나머지는 `None`이다.

**풀이**

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
    resources: [{group: "", resources: ["secrets"]}]
  - level: None
```

`--audit-policy-file`, `--audit-log-path`와 두 마운트를 추가한다.

**과제 16.** Pod `ro`를 읽기 전용 루트 파일 시스템과 쓰기 가능한 `/tmp`를 가진 불변 Pod로 만들어라.

**풀이:** YAML을 내보내 `readOnlyRootFilesystem: true`를 설정하고 `/tmp`에 `emptyDir`를 마운트한 뒤 `kubectl replace --force -f ro.yaml`.

## 4. 자가 채점

| 결과 | 다음 단계 |
|---|---|
| 시간 안에 13개 이상 정답 | 속도와 검증 연습 |
| 9~12개 | 1~4주차의 틀린 영역 다시 풀기 |
| 9개 미만 | 일자별 실습 과제 반복 |

```check
q: 9~12개를 맞혔다면?
- -바로 시험 접수
+ 틀린 영역을 다시 푼다
- -처음부터 다시 읽기만 한다
why: 일자별 틀린 영역을 다시 풉니다.
```

## 정리와 직접 해보기

- 시험처럼 연습한다. **2시간**, 실제 클러스터에서 수행하는 실기 과제, 합격선 **67%**.
- 아는 과제를 먼저 풀고 길거나 낯선 것은 두 번째 순회로 남긴다.
- 정적 Pod 매니페스트는 편집 전에 `/etc/kubernetes/manifests` **바깥**에 백업한다.
- 과제마다 명령으로 확인한다. 저장만 하고 적용하지 않은 파일은 점수가 없다.

<!-- more -->
### 📖 용어

- **컨텍스트** : 명령이 사용할 클러스터와 사용자를 고르는 kubeconfig 항목.
- **정적 Pod** : kubelet이 노드의 매니페스트 파일로 직접 실행하는 Pod.
- **RuntimeClass** : Pod에 다른 컨테이너 런타임 핸들러를 지정하는 객체.
- **저장 시 암호화** : etcd에 저장되는 데이터를 암호화하는 것.
- **서버 측 dry run** : 어드미션은 거치지만 저장되지 않는 요청.
<!-- /more -->

## 📝 연습 문제

**문제 1.** API 서버 매니페스트를 바꿔야 한다. 가장 먼저 들일 안전한 습관은?

A) `/etc/kubernetes/manifests` 안 원본 옆에 백업 사본을 저장한다  
B) `/etc/kubernetes/manifests` 바깥 디렉터리에 복사한다  
C) 실행 중인 미러 Pod를 `kubectl`로 삭제한다  
D) 시험이 끝날 때까지 kubelet을 중지한다  

**정답: B**  
해설: kubelet은 manifests 디렉터리를 감시하므로 그 안의 두 번째 사본이 별도 매니페스트로 처리될 수 있다. 다른 곳의 사본은 부작용 없이 빠르게 복구하게 해준다.

---

**문제 2.** 네임스페이스에 `restricted`를 강제하자 Deployment의 Pod가 없다. 거부 이유가 가장 잘 보이는 곳은?

A) 컨트롤 플레인의 `journalctl -u etcd`  
B) Service의 `endpoints` 목록  
C) ReplicaSet의 이벤트  
D) 이전 Pod의 컨테이너 로그  

**정답: C**  
해설: Pod Security Admission은 ReplicaSet이 만들려는 Pod를 거부하므로 `kubectl describe rs`에 위반 내용이 보인다. 새 컨테이너가 없으니 로그도 없다.

---

**문제 3.** 저장 시 암호화를 설정했는데 기존 Secret은 etcd에서 여전히 읽힌다. 이유는?

A) 암호화는 1 MiB보다 큰 Secret에만 적용된다  
B) `identity` 프로바이더를 첫 번째에 두어야 한다  
C) etcd는 노드를 재부팅해야 암호화한다  
D) 이전에 기록된 뒤 다시 쓰이지 않았다  

**정답: D**  
해설: 암호화는 쓰기 시점에 일어난다. `kubectl get secrets -A -o json | kubectl replace -f -`처럼 기존 객체를 다시 써야 한다. `identity`를 첫 번째에 두면 새 쓰기의 암호화가 꺼진다.

---

**문제 4.** Pod가 `Localhost` AppArmor 프로필을 써야 하는데 프로필 오류로 실행되지 않는다. 먼저 확인할 것은?

A) Pod가 실행되는 노드에 프로필이 로드되어 있는지  
B) 프로필 파일이 Secret으로 저장되어 있는지  
C) Pod에 `hostNetwork: true`가 있는지  
D) AppArmor 프로필을 이미지 안에 넣어 다시 빌드했는지  

**정답: A**  
해설: AppArmor 프로필은 노드마다 커널에 로드한다. `localhostProfile` 값은 그 노드에 로드된 프로필 이름과 일치해야 하며, 이미지나 Secret이 담는 것이 아니다.

---

**문제 5.** 남은 시간이 적을 때 보통 점수를 가장 많이 얻는 방법은?

A) 과제 1부터 다시 모든 줄을 재확인한다  
B) 가장 어려운 과제 하나에 전부 쓴다  
C) 빨리 끝낼 수 있는 남은 과제를 풀고 확인한다  
D) 틀림이 없도록 확인 못 한 작업을 삭제한다  

**정답: C**  
해설: 빠른 과제 여러 개의 진전이 어려운 과제 하나보다 점수가 크다. 확인 작업은 네임스페이스 착오 같은 흔한 실수를 잡아낸다.
