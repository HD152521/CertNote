<!-- layout: steps -->
# Day 2 - CIS 벤치마크, Ingress TLS, 바이너리 검증

오늘은 kube-bench 결과를 읽고 고치는 법, Ingress TLS, 바이너리 검증을 본다.

## 1. CIS 벤치마크와 kube-bench

CIS Kubernetes Benchmark는 API 서버, 컨트롤러 매니저, 스케줄러, etcd, kubelet과 관련 파일의 권장 설정 목록이다. **kube-bench**(Aqua Security)가 노드에서 이 점검을 실행한다. kube-bench 문서는 시험에서 허용되는 참고 목록에 없으므로 주요 옵션을 외워 둔다.

```bash
kube-bench run --targets master
kube-bench run --targets node
kube-bench run --targets master,node,etcd,policies
kube-bench run --targets master --check="1.2.1"
```

| 결과 | 의미 |
|---|---|
| PASS | 점검 통과 |
| FAIL | 실패. 조치 안내를 읽는다 |
| WARN | 사람이 판단해야 함 |
| INFO | 참고 정보 |

- 대상 이름은 벤치마크 버전에 따라 다르다. `master`는 1장(컨트롤 플레인 노드), `controlplane`은 3장(컨트롤 플레인 구성) 점검이다.
- 실패한 ID마다 조치 방법이 출력된다. 과제에서 요구한 ID만 고친다.

```demo
bench-result-cks
```

## 2. 조치를 안전하게 적용하기

1. 매니페스트 디렉터리 밖에 백업한다: `cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver.bak`. 매니페스트 디렉터리 안의 사본은 또 하나의 static Pod로 실행될 수 있다.
2. 파일을 수정한다. kubelet이 변경을 감지해 static Pod를 다시 만든다.
3. `crictl ps`와 `kubectl get pods -n kube-system`으로 복귀를 확인한다.
4. API 서버가 돌아오지 않으면 `/var/log/pods/`나 `crictl logs`에서 문제를 일으킨 플래그를 찾는다.

벤치마크가 자주 요구하는 kubelet 설정:

```yaml
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
authentication:
  anonymous:
    enabled: false
  webhook:
    enabled: true
authorization:
  mode: Webhook
readOnlyPort: 0
protectKernelDefaults: true
```

```bash
systemctl daemon-reload && systemctl restart kubelet
```

- `protectKernelDefaults: true`는 커널 파라미터가 kubelet 기본값과 다르면 kubelet이 시작에 실패하게 한다. 재시작 후 저널을 확인한다.
- etcd 데이터 디렉터리와 인증서 파일 점검은 대개 소유권과 권한 문제다: `chown`, `chmod 600`.

```demo
static-fix-cks
```

```check
q: API 서버 매니페스트 백업은 어디에 두나?
- -같은 manifests 디렉터리
+ 그 디렉터리 밖(예: /root)
- -/etc/kubernetes/manifests/bak
why: 안에 두면 또 하나의 Pod로 실행될 수 있습니다.
```

## 3. Ingress TLS

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout tls.key -out tls.crt \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com"

kubectl -n shop create secret tls shop-tls --cert=tls.crt --key=tls.key

kubectl -n shop create ingress shop --class=nginx \
  --rule="shop.example.com/*=web:80,tls=shop-tls"
```

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - shop.example.com
    secretName: shop-tls
  rules:
  - host: shop.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80
```

- Secret에는 `tls.crt`와 `tls.key`가 들어가며 Ingress와 같은 네임스페이스에 있어야 한다.
- TLS는 Ingress 컨트롤러에서 종료된다. 컨트롤러에서 Pod까지의 구간은 이 설정으로 암호화되지 않는다.
- 리다이렉트 동작은 컨트롤러가 정한다. ingress-nginx에서는 `nginx.ingress.kubernetes.io/ssl-redirect: "true"` 애너테이션이 HTTP를 HTTPS로 보내는 동작을 제어한다.
- 커뮤니티 ingress-nginx 컨트롤러는 2026년 3월에 지원이 종료됐다. Ingress API 자체는 계속 지원되지만 기능이 동결됐고 새 작업에는 Gateway API가 권장된다. 시험 허용 문서 목록에는 ingress-nginx 설정 페이지가 남아 있다.

```demo
tls-term-cks
```

```check
q: TLS Secret은 어디에 있어야 하나?
+ Ingress와 같은 네임스페이스
- -kube-system
- -컨트롤러 네임스페이스
why: 키 이름은 tls.crt와 tls.key입니다.
```

## 4. 플랫폼 바이너리 검증

```bash
VERSION=v1.37.0
curl -LO "https://dl.k8s.io/release/${VERSION}/bin/linux/amd64/kubectl"
curl -LO "https://dl.k8s.io/release/${VERSION}/bin/linux/amd64/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
```

- 정상 출력은 `kubectl: OK`다.
- `kubelet`, `kubeadm`도 파일 이름만 바꾸면 같은 방식이다.
- 이미 설치된 바이너리는 `sha256sum $(which kubelet)` 결과를 **같은 버전, 같은 아키텍처**의 공개 값과 비교한다.
- 릴리스 아카이브의 `sha512` 값은 릴리스 CHANGELOG에 있다.

> ⚠️ **함정**: 바이너리와 같은 신뢰할 수 없는 곳에서 받은 체크섬은 아무것도 증명하지 못한다. 공식 릴리스 위치에서 받는다.

## 5. kube-bench 결과 읽기

실패 항목에는 ID와 설명이 있고, 절 끝에 조치 안내가 나온다. 다음 순서로 처리한다.

1. 과제가 지목한 점검 ID를 확인한다. 예를 들어 `1.2.x`(API 서버), `4.2.x`(kubelet)다.
2. 조치 안내를 읽는다. 어떤 파일의 어떤 플래그나 필드인지 적혀 있다.
3. 지금 값이 설정된 곳을 `grep`으로 찾아 플래그를 중복 추가하지 않는다.
4. 고치고 재시작하거나 기다린 뒤 `--check`로 그 ID만 다시 실행한다.

| 최근 벤치마크의 ID 접두 | 영역 |
|---|---|
| 1.x | 컨트롤 플레인 구성 요소 |
| 2.x | etcd |
| 3.x | 컨트롤 플레인 설정 |
| 4.x | 워커 노드 |
| 5.x | 정책 |

번호는 벤치마크 버전마다 다르므로 눈앞의 클러스터에 출력된 ID를 믿는다.

## 정리와 직접 해보기

- kube-bench는 노드를 CIS Kubernetes Benchmark와 대조해 PASS, FAIL, WARN과 항목별 조치 방법을 출력한다.
- 컨트롤 플레인 조치는 보통 `/etc/kubernetes/manifests/*.yaml` 수정이고, kubelet 조치는 `/var/lib/kubelet/config.yaml` 수정 후 kubelet 재시작이다.
- Ingress TLS는 같은 네임스페이스의 `kubernetes.io/tls` Secret을 `spec.tls`에서 호스트와 함께 참조한다.
- 내려받은 바이너리는 설치 전에 공식 `.sha256` 파일과 `sha256sum --check`로 검증한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Ingress", "Install and Set Up kubectl on Linux", "Kubelet Configuration (v1beta1)".

### 과제 1. 실패한 kubelet 점검 고치기

kube-bench가 워커 노드 kubelet의 익명 인증이 켜져 있다고 보고한다.

**풀이**

```bash
ssh node01
sudo cp /var/lib/kubelet/config.yaml /root/kubelet-config.bak
sudo vi /var/lib/kubelet/config.yaml   # authentication.anonymous.enabled: false
sudo systemctl restart kubelet
```

**검증**

```bash
sudo kube-bench run --targets node
systemctl status kubelet --no-pager
curl -sk https://localhost:10250/pods   # Unauthorized 가 나와야 한다
```

### 과제 2. 사이트를 TLS로 제공하기

`shop`에 TLS Secret `shop-tls`를 만들고 `shop.example.com`을 Service `web:80`으로 보내는 Ingress를 만든다.

**풀이**: 위 TLS 절의 명령 세 개를 실행한다.

**검증**

```bash
kubectl -n shop describe ingress shop
curl -kv --resolve shop.example.com:443:192.0.2.10 https://shop.example.com/
```

`192.0.2.10`은 Ingress 컨트롤러 주소로 바꾼다. `-v` 출력에 인증서 subject가 보인다.

### 과제 3. 변조된 바이너리 찾기

`/opt/candidate/kubectl`이 공식 v1.37.0 릴리스와 일치하는지 확인한다.

**풀이**

```bash
curl -LO https://dl.k8s.io/release/v1.37.0/bin/linux/amd64/kubectl.sha256
echo "$(cat kubectl.sha256)  /opt/candidate/kubectl" | sha256sum --check
```

**검증**: `OK`면 일치한다. `FAILED`면 그 파일을 실행하지 않는다.

### 과제 4. etcd 데이터 디렉터리 권한 고치기

kube-bench가 etcd 데이터 디렉터리의 권한이 느슨하거나 소유자가 잘못됐다고 보고한다.

**풀이**

```bash
ps -ef | grep -o -- '--data-dir=[^ ]*' | head -1
stat -c '%a %U:%G' /var/lib/etcd
sudo chmod 700 /var/lib/etcd
sudo chown etcd:etcd /var/lib/etcd   # 점검이 요구하면 사용자를 먼저 만든다
```

**검증**: `kube-bench run --targets master --check="1.1.11,1.1.12"`를 다시 실행하고(etcd 데이터 디렉터리 항목은 `etcd` 대상이 아니라 1장에 있다. ID는 벤치마크 버전마다 다르다) etcd Pod가 `Running`인지 확인한다. 소유자가 잘못되면 etcd가 멈출 수 있으므로 확인하고 넘어간다.

내일은 RBAC 최소 권한과 ServiceAccount를 다룬다.

### 📖 용어

- **CIS Benchmark** : 안전한 설정을 권고하는 공개 목록.
- **kube-bench** : 노드에서 CIS Kubernetes 점검을 실행하는 도구.
- **조치(remediation)** : 실패한 점검 항목에 제시되는 수정 방법.
- **Static Pod** : kubelet이 노드의 매니페스트 파일로 직접 실행하는 Pod.
- **TLS Secret** : 인증서와 키를 담는 `kubernetes.io/tls` 유형 Secret.
- **TLS 종료** : 암호화된 트래픽을 복호화하는 지점.
- **체크섬** : 파일이 바뀌지 않았는지 확인하는 해시 값.
- **SAN** : 인증서가 유효한 호스트 이름을 나열하는 필드.
<!-- /more -->

## 📝 연습 문제

**문제 1.** kube-bench 실패를 고치려고 kubelet 설정 파일의 옵션을 바꿨다. 변경을 반영하는 방법은?

A) `kubectl apply -f /var/lib/kubelet/config.yaml`을 실행한다  
B) API 서버 매니페스트를 옮겨 static Pod를 재시작한다  
C) 해당 노드에서 `systemctl restart kubelet`을 실행한다  
D) Node 객체를 삭제하고 다시 등록되기를 기다린다  

**정답: C**  
해설: kubelet은 시작할 때 설정 파일을 읽는다. 노드의 서비스이므로 API로 적용하는 대상이 아니다.

---

**문제 2.** `kube-apiserver.yaml`을 수정하기 전 백업은 어디에 두어야 하는가?

A) `/root`처럼 static Pod 매니페스트 디렉터리 밖에 둔다  
B) `/etc/kubernetes/manifests` 안에 `.bak` 접미사로 원본 옆에 둔다  
C) `kube-system` 네임스페이스의 ConfigMap에 저장한다  
D) 스냅샷에 포함되도록 etcd 데이터 디렉터리에 둔다  

**정답: A**  
해설: kubelet은 매니페스트 디렉터리를 감시하므로 백업 사본을 다른 Pod 정의로 취급할 수 있다. 사본은 다른 곳에 둔다.

---

**문제 3.** Ingress가 `secretName: shop-tls`를 참조하는데 컨트롤러가 기본 인증서를 제공한다. 가장 알맞은 원인은?

A) Secret의 유형이 `kubernetes.io/tls`이고 `tls.crt`를 담고 있다  
B) 루트 경로에 `pathType: Prefix`를 사용했다  
C) Ingress 뒤의 Service가 ClusterIP 유형이다  
D) Secret을 Ingress와 다른 네임스페이스에 만들었다  

**정답: D**  
해설: Ingress는 같은 네임스페이스의 TLS Secret만 사용할 수 있다. 나머지는 정상 구성이다.

---

**문제 4.** 내려받은 `kubelet`을 `.sha256` 파일로 올바르게 검증하는 명령은?

A) `sha256sum kubelet.sha256 --check`  
B) `echo "$(cat kubelet.sha256)  kubelet" | sha256sum --check`  
C) `openssl verify -CAfile kubelet.sha256 kubelet --check-checksum`  
D) `md5sum -c kubelet.sha256 kubelet`  

**정답: B**  
해설: 공개 파일에는 해시만 있으므로 해시, 공백 두 칸, 파일 이름 형태의 줄을 만들어 `sha256sum --check`에 넘긴다.

---

**문제 5.** 워커 노드 구성 요소의 점검만 실행하는 kube-bench 명령은?

A) `kube-bench run --targets policies`  
B) `kube-bench run --targets etcd`  
C) `kube-bench run --targets node`  
D) `kube-bench run --targets master`  

**정답: C**  
해설: `node` 대상은 kubelet과 kube-proxy 점검을 포함한다. `master`는 컨트롤 플레인, `policies`는 클러스터 정책 항목이다.
