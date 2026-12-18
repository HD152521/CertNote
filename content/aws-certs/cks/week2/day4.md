<!-- layout: steps -->
# Day 4 - Secret 저장 암호화와 워크로드 격리

오늘은 etcd에 저장되는 Secret을 암호화하고, 런타임과 네임스페이스로 워크로드를 격리한다.

## 1. Secret이 새는 경로

- 암호화가 꺼져 있으면 etcd 데이터나 백업을 읽는 사람이 값을 그대로 본다.
- Secret에 `get`이나 `list` 권한이 있거나 네임스페이스에 Pod를 만들 수 있으면 값을 얻을 수 있다.
- 환경 변수는 마운트한 파일보다 로그나 프로세스 조회로 새기 쉽다.

```bash
kubectl create secret generic db --from-literal=password=change-me
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
```

## 2. 저장 시 암호화

```bash
head -c 32 /dev/urandom | base64
```

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
- resources:
  - secrets
  providers:
  - secretbox:
      keys:
      - name: key1
        secret: BASE64_OF_32_BYTES
  - identity: {}
```

| 프로바이더 | 공식 문서의 평가 |
|---|---|
| `identity` | 암호화 없음 |
| `secretbox` | 강함 |
| `aesgcm` | 자동 키 교체를 갖춘 경우에만 |
| `aescbc` | 약함: CBC 패딩 오라클 우려 |
| `kms` v2 | 가장 강함. 키를 외부 키 서비스가 보관 |

- 첫 번째 프로바이더가 쓰기를 암호화한다. 읽기에는 목록 전체를 시도하므로 `identity`를 마지막에 두면 예전 평문 데이터를 읽을 수 있다.
- `identity`를 맨 앞에 두면 사실상 암호화가 꺼진다.
- 과제가 `aescbc`처럼 특정 프로바이더를 지정하면 그것을 쓴다.

API 서버에 연결한다.

```yaml
    - --encryption-provider-config=/etc/kubernetes/enc/enc.yaml
    volumeMounts:
    - name: enc
      mountPath: /etc/kubernetes/enc
      readOnly: true
  volumes:
  - name: enc
    hostPath:
      path: /etc/kubernetes/enc
      type: DirectoryOrCreate
```

파일에 키가 들어 있으므로 `chmod 600`으로 보호한다.

```demo
encrypt-order-cks
```

```check
q: 첫 번째 프로바이더의 역할은?
+ 쓰기를 암호화한다
- -읽기만 한다
- -키를 백업한다
why: 읽기는 목록 전체를 시도합니다.
```

## 3. 다시 쓰고 증명하기

```bash
kubectl get secrets --all-namespaces -o json | kubectl replace -f -
```

```bash
sudo ETCDCTL_API=3 etcdctl \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  get /registry/secrets/default/db | hexdump -C
```

저장된 값은 `k8s:enc:secretbox:v1:key1:`(또는 해당 프로바이더 이름)으로 시작한다. 평문이 보이면 다시 쓰지 않았거나 설정이 적용되지 않은 것이다.

**키 교체** 순서: 새 키를 두 번째에 추가, API 서버 재시작, 맨 앞으로 이동, 재시작, Secret 다시 쓰기, 옛 키 제거.

```demo
rewrite-cks
```

## 4. RuntimeClass로 격리하기

일반 컨테이너는 호스트 커널을 공유한다. 샌드박스 런타임은 그 사이에 사용자 공간 커널(gVisor, 핸들러는 흔히 `runsc`)이나 경량 VM(Kata Containers)을 둔다.

```yaml
apiVersion: node.k8s.io/v1
kind: RuntimeClass
metadata:
  name: gvisor
handler: runsc
---
apiVersion: v1
kind: Pod
metadata:
  name: sandboxed
spec:
  runtimeClassName: gvisor
  containers:
  - name: app
    image: nginx:1.27
```

- `handler`는 노드의 컨테이너 런타임에 설정된 런타임과 일치해야 한다.
- RuntimeClass의 `scheduling.nodeSelector`로 런타임이 있는 노드에만 Pod를 배치한다.
- RuntimeClass는 클러스터 범위 객체다.

```check
q: RuntimeClass의 handler는 무엇과 맞아야 하나?
+ 노드 런타임에 설정된 런타임
- -네임스페이스 이름
- -Pod 이름
why: gVisor의 핸들러는 흔히 runsc입니다.
```

## 5. 멀티테넌시

| 통제 | 목적 |
|---|---|
| 네임스페이스 | 이름과 정책 범위 분리 |
| RBAC | 테넌트는 자기 객체만 관리 |
| ResourceQuota, LimitRange | 한 테넌트의 자원 독점 방지 |
| NetworkPolicy | 테넌트 간 트래픽 기본 차단 |
| Pod Security Admission | 호스트 접근 차단 |
| Taint, 노드 선택자, 샌드박스 런타임 | 신뢰할 수 없는 테넌트의 노드나 커널 분리 |

네임스페이스만으로는 보안 경계가 되지 않는다.

## 6. API 서버가 시작하지 않을 때

암호화 과제는 static Pod 수정에서 가장 자주 실패한다. 순서대로 확인한다.

1. `crictl ps -a`와 `crictl logs CONTAINER_ID`로 오류 문구를 본다.
2. 새로 넣은 `volumes`, `volumeMounts` 항목의 YAML 들여쓰기.
3. 플래그의 경로가 `mountPath`와 파일 이름을 합친 것과 같은지.
4. 키를 디코드한 길이. `secretbox`는 `echo KEY | base64 -d | wc -c`가 32여야 한다.
5. 파일의 `apiVersion`, `kind`, `resources` 목록의 중첩이 올바른지.

- 매니페스트 백업을 남겨 바로 되돌릴 수 있게 한다.
- 컨트롤 플레인이 여러 대면 모든 API 서버에 같은 설정 파일이 필요하다.
- `--encryption-provider-config-automatic-reload=true`면 이후의 파일 수정을 재시작 없이 읽는다.
- 저장 시 암호화는 저장된 데이터를 보호한다. 권한이 있는 API 클라이언트가 Secret을 읽는 것은 막지 못하므로 RBAC은 여전히 중요하다.

```demo
apiserver-down-cks
```

## 정리와 직접 해보기

- Secret은 base64로 인코딩될 뿐이며, 설정하지 않으면 etcd에 암호화 없이 저장된다.
- `--encryption-provider-config`로 넘긴 `EncryptionConfiguration`은 목록의 **첫 번째** 프로바이더로 새 쓰기를 암호화한다.
- 기존 Secret은 다시 쓰기 전까지 그대로 남는다.
- RuntimeClass는 gVisor나 Kata Containers 같은 샌드박스 런타임을 골라 격리를 강화한다.
- 멀티테넌시는 네임스페이스, RBAC, 쿼터, NetworkPolicy, Pod Security를 함께 써야 한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Encrypting Confidential Data at Rest", "Runtime Class"와 `etcdctl`은 etcd.io/docs.

### 과제 1. Secret 저장 암호화

**풀이**: 키를 생성해 `/etc/kubernetes/enc/enc.yaml`을 작성하고, API 서버 매니페스트를 백업한 뒤 위처럼 수정하고 복귀를 기다려 다시 쓴다.

```bash
kubectl get secrets -A -o json | kubectl replace -f -
```

**검증**: `etcdctl get` 명령을 실행해 `k8s:enc:` 접두사를 확인한다.

### 과제 2. 샌드박스에서 Pod 실행

`node02`에 핸들러 `runsc`가 설정돼 있다.

**풀이**: `node02`에 맞는 `scheduling.nodeSelector`를 넣은 위 RuntimeClass와 Pod를 적용한다.

**검증**

```bash
kubectl get pod sandboxed -o jsonpath='{.spec.runtimeClassName}'
kubectl exec sandboxed -- dmesg | head
```

gVisor에서는 `dmesg`에 호스트가 아니라 gVisor의 부팅 메시지가 보인다.

### 과제 3. 비밀번호를 환경 변수에서 빼기

`env.valueFrom.secretKeyRef`를 쓰는 Pod를 Secret `db`를 `/etc/db`에 읽기 전용으로 마운트하게 바꾼다.

**풀이**: `volumes: [{name: db, secret: {secretName: db}}]`와 `readOnly: true`인 `volumeMounts`를 추가하고 env 항목을 제거한다.

**검증**

```bash
kubectl exec app -- cat /etc/db/password
kubectl exec app -- env | grep -i password || echo "not in env"
```

### 과제 4. 테넌트 경계 치기

네임스페이스 `tenant-a`의 Pod를 10개로 제한하고 다른 네임스페이스에서 오는 트래픽을 막는다.

**풀이**

```bash
kubectl -n tenant-a create quota pods --hard=pods=10
```

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: same-namespace-only
  namespace: tenant-a
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
  - from:
    - podSelector: {}
```

**검증**: `kubectl -n tenant-a describe quota`에 한도가 보이고 다른 네임스페이스 Pod의 요청은 시간 초과, 내부 Pod의 요청은 성공한다.

내일은 2주차를 복습한다.

### 📖 용어

- **저장 시 암호화** : 디스크에 저장할 때 데이터를 암호화하는 것.
- **EncryptionConfiguration** : API 서버에 암호화 방법을 알려 주는 파일.
- **프로바이더** : 그 파일에 나열하는 암호화 방식 하나.
- **KMS** : 암호화 키를 관리하는 외부 서비스.
- **RuntimeClass** : 컨테이너 런타임 설정을 고르는 객체.
- **샌드박스** : 워크로드와 호스트 사이의 추가 격리 층.
- **멀티테넌시** : 여러 사용자나 팀이 클러스터 하나를 안전하게 나눠 쓰는 것.
- **base64** : 되돌릴 수 있는 인코딩으로 비밀성이 없다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** EncryptionConfiguration에서 새로 쓰는 데이터를 암호화하는 프로바이더는?

A) 목록의 마지막 프로바이더  
B) 목록에서 가장 강한 프로바이더  
C) 모든 프로바이더를 차례로  
D) 목록의 첫 번째 프로바이더  

**정답: D**  
해설: 쓰기는 첫 항목을 쓴다. 나머지는 기존 데이터를 복호화할 때만 사용한다.

---

**문제 2.** 암호화를 켠 뒤에도 예전 Secret이 etcd에 평문으로 보인다. 필요한 조치는?

A) `kubectl get ... -o json | kubectl replace -f -`처럼 Secret을 다시 쓴다  
B) 모든 etcd 멤버를 재시작해 시작할 때 각자 데이터베이스 전체를 자동으로 다시 암호화하게 한다  
C) etcd 데이터 디렉터리를 삭제하고 스냅샷에서 복원한다  
D) 값을 base64로 두 번 인코딩해 Secret을 다시 만든다  

**정답: A**  
해설: 암호화는 쓰는 시점에 일어난다. 이전에 저장한 객체는 다시 쓰기 전까지 그대로다.

---

**문제 3.** `identity: {}`가 **첫 번째** 프로바이더라면 어떤 뜻인가?

A) 노드의 신원 인증서로 데이터를 암호화한다  
B) ServiceAccount 신원만 Secret을 읽을 수 있다  
C) KMS 플러그인 없이는 API 서버가 시작하지 않는다  
D) 새 데이터가 암호화 없이 저장된다  

**정답: D**  
해설: `identity`는 아무것도 하지 않는 프로바이더다. 맨 앞에 있으면 쓰기가 평문이 된다.

---

**문제 4.** Pod를 샌드박스 런타임에 연결하는 필드는?

A) `spec.securityContext.sandbox`  
B) `spec.runtimeClassName`  
C) `spec.schedulerName`  
D) `metadata.annotations.handler`  

**정답: B**  
해설: Pod가 RuntimeClass 이름을 지정하고, 그 `handler`가 노드에 설정된 런타임을 고른다.

---

**문제 5.** 클러스터를 공유하는 테넌트 사이에 의미 있는 격리를 주는 조합은?

A) 테넌트마다 네임스페이스만 분리한다  
B) 레이블 값이 다른 Deployment를 따로 둔다  
C) 네임스페이스에 RBAC, 쿼터, NetworkPolicy, Pod Security를 함께 적용한다  
D) 테넌트별 ServiceAccount 하나를 `cluster-admin`에 바인딩한다  

**정답: C**  
해설: 네임스페이스만으로는 접근, 트래픽, 자원, 호스트 접근이 제한되지 않는다. 각각의 통제가 필요하다.
