<!-- layout: steps -->
# Day 4 - Ingress와 Gateway API

오늘은 클러스터 밖의 HTTP 요청을 안으로 들이는 Ingress와 Gateway API를 본다.

## 1. Ingress

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: example
  tls:
  - hosts: ["shop.example.com"]
    secretName: shop-tls
  rules:
  - host: shop.example.com
    http:
      paths:
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: api
            port:
              number: 80
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80
```

| pathType | 매칭 |
|---|---|
| `Exact` | URL 경로가 정확히 일치(대소문자 구분) |
| `Prefix` | 경로 요소 단위. `/api`는 `/api/v1`에 맞고 `/apix`에는 안 맞는다 |
| `ImplementationSpecific` | 컨트롤러가 결정 |

- 여러 경로가 맞으면 가장 긴 것이 이긴다. 동률이면 `Exact`가 `Prefix`보다 우선한다.
- `ingressClassName`이 컨트롤러를 고른다. 생략하면 `ingressclass.kubernetes.io/is-default-class: "true"`가 붙은 IngressClass가 쓰인다.
- 백엔드 Service와 TLS Secret은 Ingress와 **같은 네임스페이스**에 있어야 한다.
- 애노테이션은 컨트롤러마다 다르다. 널리 쓰이던 커뮤니티 `ingress-nginx` 컨트롤러는 2026년 3월에 은퇴했으므로 새 클러스터에는 고르지 않는다.

```demo
ingress-route-cka
```

```check
q: 인그레스 컨트롤러 없이 Ingress만 만들면?
+ 아무 일도 하지 않는다
- kube-proxy가 처리한다
- CoreDNS가 처리한다
why: 규칙을 구현하는 것이 컨트롤러입니다.
```

<!-- more -->
```bash
kubectl get ingressclass
kubectl create ingress shop --class=example --rule="shop.example.com/api*=api:80" --rule="shop.example.com/*=web:80"
kubectl create secret tls shop-tls --cert=tls.crt --key=tls.key
```

`--rule`에서 끝의 `*`는 `pathType: Prefix`를 만들고, 없으면 `Exact`다. TLS는 규칙에 `,tls=shop-tls`를 덧붙인다.
<!-- /more -->

## 2. Gateway API의 세 객체

| 객체 | 담당 | 기술하는 것 |
|---|---|---|
| `GatewayClass` | 인프라 제공자 | 어떤 컨트롤러가 처리하는지(클러스터 범위) |
| `Gateway` | 클러스터 운영자 | 리스너: 포트·프로토콜·TLS·연결 허용 범위 |
| `HTTPRoute` | 애플리케이션 개발자 | 호스트·매칭·필터·백엔드 |

```demo
gateway-roles-cka
```

```check
q: 리스너의 포트와 TLS를 정하는 객체는?
- GatewayClass
+ Gateway
- HTTPRoute
why: Gateway가 트래픽 진입점입니다.
```

<!-- more -->
```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: web-gw
  namespace: infra
spec:
  gatewayClassName: example-class
  listeners:
  - name: https
    protocol: HTTPS
    port: 443
    hostname: shop.example.com
    tls:
      mode: Terminate
      certificateRefs:
      - name: shop-tls
    allowedRoutes:
      namespaces:
        from: All
```

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop
  namespace: app
spec:
  parentRefs:
  - name: web-gw
    namespace: infra
  hostnames: ["shop.example.com"]
  rules:
  - matches:
    - path:
        type: PathPrefix
        value: /api
    backendRefs:
    - name: api
      port: 80
  - backendRefs:
    - name: web-v1
      port: 80
      weight: 90
    - name: web-v2
      port: 80
      weight: 10
```
<!-- /more -->

## 3. 라우팅 규칙과 상태

- `allowedRoutes.namespaces.from`은 `Same`(기본), `All`, `Selector` 중 하나다.
- `weight`로 트래픽을 나눈다. 카나리를 표현하는 방법이다.
- 다른 네임스페이스의 Service를 참조하는 라우트는 Service 쪽 네임스페이스에 `ReferenceGrant`가 필요하다.
- `RequestRedirect`, `RequestHeaderModifier` 같은 필터가 Ingress에서 애노테이션에 맡기던 일을 담당한다.

| 조건 | 대상 | False일 때 |
|---|---|---|
| `Accepted` | Gateway, 라우트 | 컨트롤러나 리스너가 거부함 |
| `Programmed` | Gateway | 설정이 아직 데이터 플레인에 반영되지 않음 |
| `ResolvedRefs` | 라우트 | 백엔드나 인증서 참조를 해석하지 못함 |

<!-- more -->
```bash
kubectl get gatewayclass
kubectl get gateway -A
kubectl describe gateway web-gw -n infra
kubectl describe httproute shop -n app
```

```yaml
rules:
- matches:
  - path:
      type: PathPrefix
      value: /old
  filters:
  - type: RequestRedirect
    requestRedirect:
      scheme: https
      statusCode: 301
- matches:
  - headers:
    - name: x-env
      value: beta
  filters:
  - type: RequestHeaderModifier
    requestHeaderModifier:
      add:
      - name: x-routed-by
        value: gateway
  backendRefs:
  - name: web-beta
    port: 80
```

- 리디렉트 규칙은 gateway가 직접 응답하므로 `backendRefs`가 필요 없다.
- 헤더·쿼리 파라미터·메서드 조건은 경로 조건 옆에 쓴다. 한 `matches` 항목 안의 조건은 AND, 항목끼리는 OR다.
<!-- /more -->

## 4. Ingress와의 대응

| Ingress | Gateway API |
|---|---|
| `ingressClassName` | `gatewayClassName` |
| `tls` 절 | 리스너의 `tls.certificateRefs` |
| `rules[].host` | `hostnames`와 리스너 `hostname` |
| `paths[].pathType: Prefix` | `matches[].path.type: PathPrefix` |
| `backend.service` | `backendRefs` |

<!-- more -->
```bash
openssl req -x509 -nodes -newkey rsa:2048 -days 30 -keyout tls.key -out tls.crt -subj "/CN=shop.example.com"
kubectl create secret tls shop-tls -n infra --cert=tls.crt --key=tls.key
```

Secret은 Gateway의 네임스페이스에 둔다. 다른 네임스페이스의 Secret을 쓰려면 그곳에 `ReferenceGrant`가 있어야 하며, 없으면 리스너가 참조를 해석하지 못했다고 보고한다.
<!-- /more -->

## 5. 문제 해결

1. 컨트롤러가 실행 중이고 클래스 이름이 일치하는가?
2. 객체에 주소와 정상 조건이 있는가?
3. 백엔드 Service에 준비된 엔드포인트가 있는가?
4. 테스트가 올바른 `Host` 헤더를 보내는가? `curl -H "Host: shop.example.com" http://<address>/api`
5. 404는 대개 일치하는 규칙 없음, 503은 대개 준비된 백엔드 없음이다.

```demo
gateway-debug-cka
```

```check
q: 진입점에서 503이 나오면 대개?
- 규칙 없음
+ 준비된 백엔드 없음
- DNS 오타
why: 404는 규칙, 503은 백엔드를 봅니다.
```

## 정리와 직접 해보기

- **Ingress**는 호스트와 경로에 따라 HTTP·HTTPS를 Service로 라우팅한다. **인그레스 컨트롤러**가 없으면 아무 일도 하지 않는다.
- Ingress API는 안정 버전이지만 **동결(frozen)** 상태이며, 프로젝트는 새 작업에 **Gateway API**를 권장한다.
- Gateway API는 역할을 나눈다. **GatewayClass**(구현), **Gateway**(리스너), **HTTPRoute**(라우팅 규칙).
- Gateway API 객체는 커스텀 리소스다. CRD와 컨트롤러를 설치해야 동작한다.

<!-- more -->
시험 중 참고할 문서: kubernetes.io/docs의 "Ingress", gateway-api.sigs.k8s.io의 "HTTP routing"·"TLS" 가이드.

### 과제 1: 경로 기반 Ingress

호스트 `site.local`에서 `/app`은 Service `app`, `/docs`는 Service `docs`로 보내라.

```bash
kubectl create ingress site --class=example \
  --rule="site.local/app*=app:80" \
  --rule="site.local/docs*=docs:80"
kubectl describe ingress site
```

### 과제 2: Gateway와 라우트

클래스 `example-class`로 포트 80 HTTP 리스너를 가진 Gateway `gw`와, 모든 요청을 Service `web`으로 보내는 HTTPRoute `web`을 만들어라.

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: gw
spec:
  gatewayClassName: example-class
  listeners:
  - name: http
    protocol: HTTP
    port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: web
spec:
  parentRefs:
  - name: gw
  rules:
  - backendRefs:
    - name: web
      port: 80
```

```bash
kubectl apply -f gw.yaml
kubectl get gateway gw
kubectl describe httproute web
```

### 과제 3: 카나리 가중치

`web-v2`에 20%를 보내라. `web-v1`에 `weight: 80`, `web-v2`에 `weight: 20`을 주고 `kubectl get httproute web -o yaml`로 확인한다.

### 과제 4: Ingress에서 TLS 종료

호스트 `secure.local`을 Service `web`이 HTTPS로 제공해야 하며, 인증서 파일은 이미 디스크에 있다.

```bash
kubectl create secret tls secure-tls --cert=tls.crt --key=tls.key
kubectl create ingress secure --class=example --rule="secure.local/*=web:80,tls=secure-tls"
kubectl describe ingress secure
curl -k --resolve secure.local:443:<address> https://secure.local/
```

`describe` 출력의 TLS 항목에 Secret이 보여야 한다. `--resolve`를 쓰면 DNS를 바꾸지 않고 호스트 이름을 시험할 수 있다.

- **인그레스 컨트롤러** : Ingress 규칙을 실제로 구현하는 소프트웨어.
- **GatewayClass** : Gateway 뒤의 컨트롤러를 지정하는 틀.
- **Gateway** : 리스너를 가진 트래픽 진입점.
- **HTTPRoute** : HTTP 요청을 백엔드로 보내는 규칙.
- **리스너** : Gateway가 트래픽을 받는 포트와 프로토콜.
- **TLS 종료** : 진입점에서 HTTPS를 복호화하는 것.
- **ReferenceGrant** : 네임스페이스를 넘는 참조를 허락하는 객체.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Ingress를 만들었는데 주소도 없고 트래픽도 없다. 먼저 확인할 것은?

A) 해당 클래스의 인그레스 컨트롤러가 설치되어 실행 중인지  
B) Ingress가 `apiVersion: v1`인지  
C) Service의 백엔드 Pod가 `hostNetwork: true`로 시작되었는지 여부  
D) PersistentVolume이 있는지  

**정답: A**  
해설: Ingress 객체는 명세일 뿐이다. 일치하는 컨트롤러가 없으면 아무도 처리하지 않는다.

---

**문제 2.** `pathType: Prefix`, `path: /shop`일 때 일치하지 않는 요청은?

A) `/shop`  
B) `/shop/`  
C) `/shopping`  
D) `/shop/cart`  

**정답: C**  
해설: Prefix는 경로 요소 전체 단위로 비교하므로 `shopping`은 다른 요소다.

---

**문제 3.** Gateway API에서 포트·프로토콜·TLS 인증서를 정하는 객체는?

A) `HTTPRoute`  
B) `GatewayClass`  
C) `ReferenceGrant`  
D) `Gateway`  

**정답: D**  
해설: Gateway의 리스너가 이 설정을 가진다. 라우트는 매칭과 백엔드를 기술한다.

---

**문제 4.** `app`의 HTTPRoute가 `infra`의 Gateway에 연결하려는데 수락되지 않는다. Gateway에 `allowedRoutes`가 없다. 이유는?

A) HTTPRoute는 다른 네임스페이스의 Gateway에는 어떤 경우에도 연결할 수 없다  
B) 기본값은 Gateway와 같은 네임스페이스의 라우트만 허용한다  
C) 라우트에는 Ingress도 필요하다  
D) `GatewayClass`가 네임스페이스 객체여야 한다  

**정답: B**  
해설: `from`의 기본값은 `Same`이다. 다른 네임스페이스를 허용하려면 리스너에 `All`이나 셀렉터를 설정한다.

---

**문제 5.** Gateway API로 요청의 10%를 새 버전에 보내는 방법은?

A) Gateway에 `replicas: 10`을 설정한다  
B) 같은 호스트의 Ingress 객체를 두 개 만든다  
C) 두 `backendRefs`에 `weight` 값을 준다  
D) Service에 `percentage` 애노테이션을 붙인다  

**정답: C**  
해설: 가중치를 준 `backendRefs`가 트래픽을 비례 분배한다. 나머지는 트래픽 분할 기능이 아니다.
