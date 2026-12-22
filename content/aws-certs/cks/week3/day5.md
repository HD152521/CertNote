<!-- layout: steps -->
# Day 5 - 3주차 복습: 암호화와 공급망

3주차를 되짚는다. 암호화, 이미지, 어드미션, 정적 분석 중 어떤 요구에 무엇을 고르는지가 중심이다.

## 1. 한 장으로 보는 이번 주

| Day | 주제 | 꼭 알아야 할 명령·객체 |
|---|---|---|
| 1 | Pod 간 암호화 | `encryption.type=wireguard`, `cilium-dbg encrypt status`, `PeerAuthentication` |
| 2 | 최소 이미지, SBOM | 멀티 스테이지, distroless, `bom generate`, `trivy image --format spdx-json` |
| 3 | 레지스트리와 서명 | `ValidatingAdmissionPolicy` + 바인딩, `ImagePolicyWebhook`, `cosign verify` |
| 4 | 정적 분석 | `kubesec scan`, `kube-linter lint`, `trivy image --severity` |

## 2. 통제 선택

| 요구 사항 | 선택 |
|---|---|
| 앱 변경 없이 노드 간 Pod 트래픽 전체 암호화 | Cilium 투명 암호화 |
| 특정 네임스페이스 워크로드의 평문 호출 거부 | Istio `PeerAuthentication` `STRICT` |
| 추가 서버 없이 한 레지스트리만 허용 | ValidatingAdmissionPolicy |
| 기존 이미지 심사 서비스가 결정해야 함 | ImagePolicyWebhook |
| 이미지 안의 구성 요소 나열 | `bom`이나 `trivy`로 SBOM |
| 매니페스트 평가 | KubeSec |

```demo
cks-week3-cks
```

## 3. 문제 해결 순서

1. **암호화가 안 켜짐:** Cilium Helm 값이나 ConfigMap, 에이전트 재시작 여부, `cilium-dbg encrypt status` 순으로 확인한다.
2. **STRICT가 효과 없음:** 워크로드가 메시에 있는가(사이드카 또는 ambient 라벨)? 더 좁은 정책이 덮어쓰는가?
3. **정책이 강제되지 않음:** 바인딩이 있는가, 네임스페이스 셀렉터가 일치하는가, `validationActions`가 `Deny`인가?
4. **어드미션 변경 후 API 서버 다운:** `crictl ps -a`, `crictl logs`, `/var/log/pods`를 본 뒤 경로, 마운트, YAML을 점검한다.

```demo
week3-trouble-cks
```

```check
q: 정책이 강제되지 않을 때 먼저 볼 것은?
+ 바인딩이 있는가
- -etcd 크기
- -DNS
why: 바인딩 없이는 동작하지 않습니다.
```

## 4. 자주 빠지는 함정

- **인증**(Cilium 상호 인증)과 **암호화**를 혼동한다.
- IPsec을 켜기 전에 Secret을 만들지 않는다.
- 레지스트리 접두어에서 끝의 `/`를 빠뜨린다.
- fail closed를 요구하는데 `defaultAllow: true`를 둔다.
- 태그로 스캔하고 다른 다이제스트를 배포한다.
- Deployment가 곧바로 다시 만드는 Pod를 삭제한다.

```check
q: Cilium 상호 인증은 암호화를 대신하나?
- -예
+ 아니오
- -IPsec일 때만
why: 신원 확인이지 기밀성이 아닙니다.
```

## 정리와 직접 해보기

- 전송 중 암호화는 Cilium **WireGuard/IPsec** 또는 Istio **mTLS**다. NetworkPolicy만으로는 아무것도 암호화되지 않는다.
- 작은 이미지와 **SBOM**은 배포하는 것을 줄이고 기록한다.
- 강제는 **어드미션**에서 한다: ValidatingAdmissionPolicy, ImagePolicyWebhook, 서명을 검사하는 웹훅.
- **KubeSec, KubeLinter, Trivy**는 문제를 찾는다. 고치고 증명하는 것은 사용자의 몫이다.

<!-- more -->
### 실습 과제

허용 문서: kubernetes.io/docs, docs.cilium.io, istio.io/latest/docs, kubernetes-sigs.github.io/bom.

**과제 1.** 네임스페이스 `secure`는 mTLS를 요구해야 한다. 단, 메시 밖 수집기가 읽는 `app=exporter` Pod의 9100 포트는 예외다. 클러스터는 사이드카 모드다.

**풀이**

```yaml
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: secure
spec:
  mtls:
    mode: STRICT
---
apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: exporter-metrics
  namespace: secure
spec:
  selector:
    matchLabels:
      app: exporter
  mtls:
    mode: STRICT
  portLevelMtls:
    9100:
      mode: PERMISSIVE
```

**확인**

```bash
kubectl -n secure get peerauthentication
kubectl -n default run c --rm -it --restart=Never --image=curlimages/curl -- curl -m 5 http://POD_IP:9100/metrics
```

**과제 2.** 네임스페이스 `prod`의 모든 Pod에 다이제스트 참조를 강제하라.

**풀이**

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: require-digest
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["pods", "pods/ephemeralcontainers"]
  validations:
    - expression: "object.spec.containers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest"
    - expression: "!has(object.spec.initContainers) || object.spec.initContainers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest in initContainers"
    - expression: "!has(object.spec.ephemeralContainers) || object.spec.ephemeralContainers.all(c, c.image.contains('@sha256:'))"
      message: "use an image digest in ephemeralContainers"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: require-digest-prod
spec:
  policyName: require-digest
  validationActions: ["Deny"]
  matchResources:
    namespaceSelector:
      matchLabels:
        kubernetes.io/metadata.name: prod
```

**확인**

```bash
kubectl -n prod run t --image=nginx:1.29 --dry-run=server
```

요청이 거부되어야 한다.

다음 주는 런타임 보안인 Falco, 침해 조사, 감사 로그로 넘어간다.

### 📖 용어

- **공급망** : 소스 코드에서 실행 중인 워크로드에 이르는 모든 단계와 구성 요소.
- **SBOM** : 소프트웨어 구성 요소의 목록.
- **어드미션** : API 서버가 저장 전에 요청을 바꾸거나 거부할 수 있는 단계.
- **mTLS** : 양쪽이 인증서로 서로를 인증하는 TLS.
- **다이제스트 고정** : 이미지를 내용 해시로 참조해 몰래 바뀌지 않게 하는 것.
- **fail closed** : 검사를 할 수 없을 때 기본적으로 거부하는 것.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 규정상 사이드카와 앱 변경 없이 노드 간 트래픽을 암호화해야 한다. 가장 알맞은 해결책은?

A) default-deny NetworkPolicy와 명시적 허용 규칙  
B) WireGuard를 사용한 Cilium 투명 암호화  
C) Service마다 TLS Secret을 가진 Ingress  
D) 모든 컨테이너에 `readOnlyRootFilesystem: true`  

**정답: B**  
해설: 투명 암호화는 사이드카나 코드 변경 없이 노드 수준에서 동작한다. NetworkPolicy는 암호화하지 않고, Ingress TLS는 Ingress로 들어오는 트래픽만 다루며, 파일 시스템 설정은 무관하다.

---

**문제 2.** 네임스페이스 `shop`의 `STRICT` `PeerAuthentication`이 효과가 없어 외부의 평문 `curl`이 여전히 성공한다. 가장 먼저 확인할 것은?

A) `shop`의 워크로드가 실제로 메시에 속해 있는지  
B) 정책 적용 후 CoreDNS를 재시작했는지  
C) Service 타입이 `LoadBalancer`이고 외부 주소가 있는지  
D) `kubectl` 클라이언트가 최신 버전인지  

**정답: A**  
해설: 이 정책은 메시 데이터 플레인이 강제한다. 사이드카나 ambient 등록이 없으면 강제할 주체가 없어 서버가 평문을 받는다.

---

**문제 3.** SBOM에 대한 설명으로 옳은 것은?

A) SBOM은 나열한 취약 패키지를 자동으로 패치한다  
B) SBOM은 이미지 서명의 다른 이름이다  
C) SBOM이 있으면 이미지 취약점 스캔이 필요 없다  
D) SBOM은 구성 요소를 나열해 검색·스캔할 수 있게 한다  

**정답: D**  
해설: SBOM은 목록이다. 아무것도 고치지 않고 서명과는 별개이며, CVE 데이터와 대조할 때 취약점 작업에 유용해진다.

---

**문제 4.** 컴파일된 Go 서비스의 런타임 공격 표면을 가장 많이 줄이는 Dockerfile 변경은?

A) 패키지 설치를 나누도록 `RUN` 줄을 늘린다  
B) 최종 스테이지에 `ENV DEBUG=false`를 설정한다  
C) distroless 최종 스테이지에 바이너리만 복사한다  
D) 소스 코드의 `COPY`를 `ADD`로 바꾼다  

**정답: C**  
해설: 멀티 스테이지 빌드는 컴파일러, 셸, 소스를 남겨 두고 온다. `RUN` 분할, 환경 변수, `ADD`는 이미지에서 소프트웨어를 제거하지 않는다.

---

**문제 5.** "이미지 정책 백엔드를 사용할 수 없으면 새 이미지를 받지 않는다"는 과제다. 무엇을 설정하는가?

A) 플러그인 설정의 `defaultAllow: false`  
B) 플러그인 설정의 `denyTTL: 0`  
C) 모든 Deployment의 `imagePullPolicy: Never`  
D) 바인딩의 `validationActions: ["Audit"]`  

**정답: A**  
해설: `defaultAllow: false`는 백엔드가 실패하면 거부한다. TTL은 캐시, `imagePullPolicy`는 kubelet의 이미지 받기를 다루고, `Audit`은 차단 없이 기록만 한다.

---

**문제 6.** ValidatingAdmissionPolicy가 `object.spec.containers`만 검사한다. 허용되지 않은 이미지가 여전히 실행될 수 있는 방법은?

A) Pod가 있는 네임스페이스에 라벨을 추가한다  
B) 컨테이너에 `imagePullPolicy: Always`를 설정한다  
C) `kubectl run` 대신 파일을 `kubectl apply`해서 Pod를 만든다  
D) `initContainers`나 임시 컨테이너에 넣는다  

**정답: D**  
해설: 규칙이 그 목록은 보지 않는다. `initContainers`와 `ephemeralContainers`도 검사하고 `pods/ephemeralcontainers` 하위 리소스를 일치시켜야 한다.

---

**문제 7.** 테스트를 마친 바로 그 이미지에 서명하려면 무엇에 서명해야 하는가?

A) 사용자가 항상 서명을 받도록 `latest` 태그  
B) 이미지 다이제스트 `repository@sha256:...`  
C) 이미지를 만든 Dockerfile  
D) 이미지를 쓰는 Deployment의 이름  

**정답: B**  
해설: 다이제스트가 테스트한 내용을 식별한다. 태그는 이후에 옮겨질 수 있고, Dockerfile이나 Deployment 이름은 빌드 결과물을 식별하지 않는다.

---

**문제 8.** 매니페스트와 Dockerfile이 있는 디렉터리의 잘못된 설정을 나열하는 명령은?

A) `trivy image ./deploy`  
B) `bom document outline ./deploy`  
C) `trivy config ./deploy`  
D) `cosign verify ./deploy`  

**정답: C**  
해설: `trivy config`는 설정 파일을 검사한다. `trivy image`는 이미지를 받고, `bom document outline`은 SPDX 파일 구조를 그리며, `cosign verify`는 이미지 서명을 확인한다.

---

**문제 9.** Cilium 상호 인증을 `authentication.mode: required`로 켰는데 감사자가 페이로드 암호화를 요구한다. 옳은 조치는?

A) 인증만으로는 암호화되지 않으므로 WireGuard나 IPsec도 켠다  
B) 인증은 항상 페이로드를 암호화하므로 추가 조치가 없다  
C) 암호화가 시작되도록 모드를 `disabled`로 바꾼다  
D) 암호화를 얻으려고 규칙을 일반 `NetworkPolicy`로 옮긴다  

**정답: A**  
해설: 상호 인증은 신원을 확인한다. 트래픽 기밀성은 별도로 설정하는 투명 암호화가 제공한다.

---

**문제 10.** KubeSec 결과 점수는 양수인데 advise 항목이 있다. 의미는?

A) API 서버가 이 매니페스트를 거부한다  
B) 점수상 심각한 문제는 없으며 더 강화할 수 있다  
C) 매니페스트의 이미지에 CVE가 없다  
D) 매니페스트가 이미 클러스터의 Pod Security Admission으로 강제되고 있다  

**정답: B**  
해설: advise 항목은 점수를 높일 수 있는 선택적 강화다. KubeSec은 매니페스트만 읽으며 이미지 CVE나 클러스터 어드미션에 대해서는 알려주지 않는다.
