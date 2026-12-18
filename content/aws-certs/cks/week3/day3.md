<!-- layout: steps -->
# Day 3 - 레지스트리 제한, 이미지 서명, 어드미션 컨트롤

오늘은 어드미션 단계에서 이미지 출처를 제한하고, 서명을 확인하는 방법을 본다.

## 1. 결정이 일어나는 위치

```text
request -> authentication -> authorization -> mutating admission
        -> schema validation -> validating admission -> etcd
```

| 통제 | 검사 대상 | 외부 서비스 필요 |
|---|---|---|
| ValidatingAdmissionPolicy | CEL로 임의 필드 | 불필요 |
| ImagePolicyWebhook | Pod의 이미지 이름 | 필요(HTTPS 백엔드) |
| 검증 웹훅(Kyverno, Gatekeeper, policy-controller) | 서명 검사를 포함한 사용자 규칙 | 필요(클러스터 안팎에서 실행) |
| AlwaysPullImages 플러그인 | `imagePullPolicy: Always` 강제 | 불필요 |

```demo
admission-chain-cks
```

## 2. ValidatingAdmissionPolicy로 레지스트리 제한

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: allowed-registry
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "containers must use registry.example.com"
    - expression: "!has(object.spec.initContainers) || object.spec.initContainers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "initContainers must use registry.example.com"
    - expression: "!has(object.spec.ephemeralContainers) || object.spec.ephemeralContainers.all(c, c.image.startsWith('registry.example.com/'))"
      message: "ephemeralContainers must use registry.example.com"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: allowed-registry-prod
spec:
  policyName: allowed-registry
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: prod
```

자주 틀리는 부분은 다음과 같다.

- **바인딩**이 없는 정책은 아무 일도 하지 않는다.
- 끝의 슬래시를 유지한다. `startsWith('registry.example.com')`은 `registry.example.com.evil.io`도 통과시킨다.
- `nginx` 같은 짧은 이름은 Docker Hub를 뜻하므로 접두어 규칙에서 거부되어야 한다.
- `pods` 규칙은 Deployment가 만드는 Pod도 막는다. 오류는 `kubectl describe rs`에서 확인한다.
- `validationActions`는 `Deny`, `Warn`, `Audit`이며 `Deny`와 `Warn`은 함께 쓸 수 없다.
- 다이제스트를 강제하려면 `c.image.contains('@sha256:')`를 쓴다.

```demo
registry-rule-cks
```

```check
q: 바인딩이 없는 ValidatingAdmissionPolicy는?
+ 아무 일도 하지 않는다
- -모든 Pod를 거부
- -경고만 남긴다
why: 바인딩이 있어야 적용됩니다.
```

## 3. ImagePolicyWebhook

파일 세 종류와 플래그 두 개를 다룬다. kubeconfig가 API 서버를 백엔드에 연결한다.

```yaml
# /etc/kubernetes/admission/admission.yaml
apiVersion: apiserver.config.k8s.io/v1
kind: AdmissionConfiguration
plugins:
  - name: ImagePolicyWebhook
    configuration:
      imagePolicy:
        kubeConfigFile: /etc/kubernetes/admission/kubeconfig.yaml
        allowTTL: 50
        denyTTL: 50
        retryBackoff: 500
        defaultAllow: false
```

```yaml
# /etc/kubernetes/admission/kubeconfig.yaml
apiVersion: v1
kind: Config
clusters:
  - name: image-checker
    cluster:
      certificate-authority: /etc/kubernetes/admission/ca.crt
      server: https://image-checker.example.com:8443/review
users:
  - name: apiserver
    user:
      client-certificate: /etc/kubernetes/admission/client.crt
      client-key: /etc/kubernetes/admission/client.key
contexts:
  - name: default
    context:
      cluster: image-checker
      user: apiserver
current-context: default
```

이어서 `/etc/kubernetes/manifests/kube-apiserver.yaml`을 편집한다.

```yaml
    - --enable-admission-plugins=NodeRestriction,ImagePolicyWebhook
    - --admission-control-config-file=/etc/kubernetes/admission/admission.yaml
# volumeMounts 아래
    - name: admission
      mountPath: /etc/kubernetes/admission
      readOnly: true
# volumes 아래
  - name: admission
    hostPath:
      path: /etc/kubernetes/admission
      type: DirectoryOrCreate
```

- 백엔드는 `ImageReview`(`imagepolicy.k8s.io/v1alpha1`)를 받고 `status.allowed`로 답한다.
- `defaultAllow: true`면 백엔드가 죽었을 때 통과시키고, `false`면 차단한다.
- 매니페스트 백업은 manifests 디렉터리 **바깥**에 둔다. API 서버가 올라오지 않으면 `crictl ps -a`, `crictl logs`, `/var/log/pods/`를 확인한다.

```demo
image-webhook-cks
```

```check
q: 백엔드가 죽었을 때 차단하려면?
- -defaultAllow: true
+ defaultAllow: false
- -플러그인 제거
why: fail closed입니다.
```

## 4. 이미지 서명과 검증

```bash
cosign generate-key-pair
cosign sign --key cosign.key registry.example.com/app@sha256:DIGEST
cosign verify --key cosign.pub registry.example.com/app@sha256:DIGEST
```

- **다이제스트**로 서명한다. 태그는 서명 후에 다른 이미지를 가리킬 수 있다.
- 키 없는 검증은 기대하는 신원과 발급자를 지정해야 한다: `--certificate-identity`, `--certificate-oidc-issuer`.
- Kubernetes 릴리스 이미지도 서명되어 있다. 문서의 검증 방법은 다음과 같다.

```bash
cosign verify registry.k8s.io/kube-apiserver-amd64:v1.37.0 \
  --certificate-identity krel-trust@k8s-releng-prod.iam.gserviceaccount.com \
  --certificate-oidc-issuer https://accounts.google.com
```

배포 때 손으로 검증하는 것만으로는 클러스터가 보호되지 않는다. 강제하려면 서명을 검사하는 어드미션 구성 요소가 필요하다.

```check
q: 서명은 무엇에 하나?
+ 다이제스트
- -latest 태그
- -저장소 이름
why: 태그는 나중에 다른 이미지를 가리킬 수 있습니다.
```

## 정리와 직접 해보기

- 어드미션 컨트롤은 Pod가 저장되기 전에 클러스터가 **이미지를 거부**할 수 있는 지점이다.
- **ValidatingAdmissionPolicy**(CEL, 내장)는 웹훅 서버 없이 레지스트리를 제한한다.
- **ImagePolicyWebhook**은 외부 서비스에 이미지를 묻는다. `defaultAllow: false`면 장애 시 차단(fail closed)한다.
- **서명**(예: `cosign`)은 게시자를 증명하지만, 강제하려면 어드미션 구성 요소가 필요하다.

<!-- more -->
### 실습 과제

허용 문서: kubernetes.io/docs(Admission Controllers, Validating Admission Policy).

**과제 1.** 네임스페이스 `prod`에서는 `registry.example.com/` 이미지만 실행되어야 한다.

**풀이:** 위의 정책과 바인딩을 적용한다.

**확인**

```bash
kubectl -n prod run bad --image=nginx --dry-run=server
kubectl -n prod run good --image=registry.example.com/nginx:1.29 --dry-run=server
```

첫 번째는 지정한 메시지와 함께 거부되고 두 번째는 어드미션을 통과한다. `--dry-run=server`는 아무것도 만들지 않고 어드미션을 실행한다.

**과제 2.** 일부만 설정된 ImagePolicyWebhook을 완성해, 백엔드에 연결할 수 없으면 이미지가 거부되게 하라.

**풀이**

```bash
cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.bak
vi /etc/kubernetes/admission/admission.yaml     # defaultAllow: false
vi /etc/kubernetes/manifests/kube-apiserver.yaml
```

플러그인, 설정 파일 플래그, 볼륨 마운트를 추가한다.

**확인**

```bash
kubectl get pods -n kube-system
kubectl run test --image=nginx
```

백엔드에 연결할 수 없으면 Pod 생성이 금지된다.

**과제 3.** 네임스페이스 `prod`의 워크로드 `api`가 태그를 사용한다. 지금 실행 중인 다이제스트로 고정하라.

**풀이**

```bash
kubectl -n prod get pod -l app=api -o jsonpath='{.items[0].status.containerStatuses[0].imageID}'
kubectl -n prod set image deploy/api api=registry.example.com/api@sha256:DIGEST
```

**확인**

```bash
kubectl -n prod get deploy api -o jsonpath='{.spec.template.spec.containers[0].image}'
kubectl -n prod rollout status deploy/api
```

내일은 정적 분석과 스캔으로 배포 전에 약점을 찾는다.

### 📖 용어

- **어드미션 컨트롤러** : 인가 이후, 저장 이전에 API 서버가 요청에 적용하는 검사.
- **CEL** : Kubernetes 객체 안에 정책 규칙을 적는 작은 표현식 언어.
- **바인딩** : ValidatingAdmissionPolicy를 어디에 어떻게 적용할지 정하는 객체.
- **fail closed** : 검사 구성 요소가 답하지 못하면 요청을 거부하는 동작.
- **ImageReview** : API 서버가 이미지 정책 백엔드에 보내는 객체.
- **키 없는 서명** : 장기 개인 키 대신 신원에 발급한 단기 인증서로 서명하는 방식.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 승인되지 않은 레지스트리를 거부하는 `ValidatingAdmissionPolicy`를 적용했는데도 `kubectl run x --image=nginx`가 성공한다. 가장 빠졌을 가능성이 큰 것은?

A) 클러스터의 모든 kubelet 재시작  
B) Docker Hub 접근을 막는 `NetworkPolicy`  
C) `kubectl` 명령마다 붙이는 `--validate=strict` 플래그  
D) 정책에 대한 `ValidatingAdmissionPolicyBinding`  

**정답: D**  
해설: 정책은 바인딩이 참조해 대상을 고를 때 비로소 효력이 생긴다. kubelet 재시작, NetworkPolicy, 클라이언트 플래그는 서버 측 정책 평가와 무관하다.

---

**문제 2.** 백엔드에 연결할 수 없을 때 이미지를 거부하도록 보장하는 `ImagePolicyWebhook` 설정은?

A) `allowTTL: 0`  
B) `defaultAllow: false`  
C) `denyTTL: 0`  
D) `failurePolicy: Ignore`  

**정답: B**  
해설: `defaultAllow`는 웹훅 백엔드가 실패했을 때의 결과를 정한다. TTL은 응답 캐시 시간만 조절하며, `failurePolicy`는 어드미션 웹훅·정책 객체의 필드이지 이 플러그인 설정이 아니다.

---

**문제 3.** 규칙이 `c.image.startsWith('registry.example.com')`을 사용한다. 결함은?

A) CEL은 문자열에 `startsWith`가 없어 표현식이 아예 평가되지 않는다  
B) 다이제스트를 쓰는 모든 이미지가 거부된다  
C) `registry.example.com.attacker.io` 같은 호스트도 일치한다  
D) `Always`로 받는 이미지에만 규칙이 적용된다  

**정답: C**  
해설: 끝의 슬래시가 없으면 같은 글자로 시작하기만 하는 호스트도 통과한다. 접두어를 `/`로 끝내 레지스트리 호스트 이름 전체가 일치하게 한다.

---

**문제 4.** 어드미션 플러그인을 위해 API 서버 매니페스트를 편집한 뒤 `kubectl`이 응답하지 않는다. 가장 먼저 할 일은?

A) `crictl`로 kube-apiserver 컨테이너와 로그를 확인한다  
B) 컨트롤 플레인이 깨끗이 시작되도록 `/var/lib/etcd`를 지운다  
C) API 서버 Pod에 `kubectl describe pod`를 실행한다  
D) `kubeadm reset` 후 `kubeadm init`으로 클러스터 전체를 다시 설치한다  

**정답: A**  
해설: API 서버가 내려가면 `kubectl`은 쓸 수 없으므로 `crictl ps -a`, `crictl logs`, `/var/log/pods`로 런타임을 본다. 원인은 보통 오타, 잘못된 경로, 빠진 마운트이며 etcd나 클러스터를 없애는 것은 해결책이 아니다.

---

**문제 5.** 태그보다 다이제스트로 이미지를 서명하는 편이 좋은 이유는?

A) Pod 명세에는 태그를 쓸 수 없다  
B) 다이제스트를 쓰면 받는 이미지가 작아진다  
C) 태그는 나중에 다른 내용을 가리킬 수 있지만 다이제스트는 아니다  
D) 다이제스트 서명은 검증 키가 전혀 필요 없다  

**정답: C**  
해설: 다이제스트는 정확한 내용을 식별하므로 서명이 실제로 검토한 대상에 묶인다. 태그는 옮길 수 있는 참조이며, 검증에는 여전히 키나 기대 신원이 필요하다.
