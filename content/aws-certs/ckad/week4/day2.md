<!-- layout: steps -->
# Day 2 - Ingress

오늘은 HTTP 요청을 호스트와 경로로 나눠 Service에 보내는 Ingress를 본다.

## 1. 구성 요소

| 구성 | 역할 |
|---|---|
| IngressClass | 컨트롤러 구현을 지정 |
| Ingress | 라우팅 규칙 |
| 컨트롤러 | 실제 트래픽을 처리하는 프록시 |
| Service | 각 규칙의 백엔드 |

- 커뮤니티 ingress-nginx 컨트롤러 프로젝트는 은퇴했다(best-effort 유지보수가 2026년 3월에 끝났다). 은퇴한 것은 그 컨트롤러이고 Ingress API는 남아 있다.
- 시험 클러스터에는 컨트롤러가 준비되어 있다. 클래스는 `kubectl get ingressclass`로 확인한다.
- 기본 클래스는 `ingressclass.kubernetes.io/is-default-class: "true"` annotation으로 표시한다.

```demo
ingress-path-ckad
```

```check
q: Ingress 객체만 만들고 컨트롤러가 없으면?
+ 트래픽이 처리되지 않는다
- -API 서버가 처리한다
- -kube-proxy가 처리한다
why: 실제 트래픽은 컨트롤러가 처리합니다.
```

## 2. 생성

```bash
kubectl create ingress web --class=nginx --rule="shop.example.com/*=web:80"
kubectl create ingress apps --class=nginx \
  --rule="shop.example.com/api*=api:8080" \
  --rule="shop.example.com/*=web:80"
kubectl create ingress secure --class=nginx --rule="shop.example.com/*=web:80,tls=shop-tls"
```

- 규칙 형식은 `host/path=service:port[,tls=secret]`이다.
- `*`로 끝나는 경로는 `pathType: Prefix`가 된다. `--dry-run=client -o yaml`로 결과를 확인한다.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  ingressClassName: nginx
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
              number: 8080
```

## 3. 경로 타입

| pathType | 일치 방식 |
|---|---|
| `Exact` | 경로 전체, 대소문자 구분. `/foo`는 `/foo/`와 불일치 |
| `Prefix` | `/`로 나눈 요소 단위. `/aaa`는 `/aaa/bbb`와 일치, `/aaab`와 불일치 |
| `ImplementationSpecific` | 컨트롤러가 결정 |

- 여러 경로가 맞으면 가장 긴 경로가 우선하고, 길이가 같으면 `Exact`가 `Prefix`를 이긴다.
- `defaultBackend`는 어떤 규칙에도 맞지 않는 요청을 받는다.
- rewrite 같은 컨트롤러 고유 동작은 annotation으로 설정하며 컨트롤러마다 다르다.

```demo
path-type-ckad
```

```check
q: 길이가 같은 Exact와 Prefix가 모두 맞으면?
+ Exact
- -Prefix
- -먼저 적은 것
why: 긴 경로가 우선, 같으면 Exact입니다.
```

## 4. TLS

```bash
kubectl create secret tls shop-tls --cert=tls.crt --key=tls.key
```

- Ingress는 443 포트에서 TLS를 종료한다. 컨트롤러를 따로 설정하지 않으면 백엔드 구간은 평문이다.
- `tls`의 호스트는 `rules`의 호스트와 일치해야 한다.

## 5. 문제 해결 순서

1. `kubectl get ingress` — 클래스와 주소가 있는가
2. `kubectl describe ingress` — 백엔드와 이벤트
3. `kubectl get svc`와 EndpointSlice — 백엔드가 단독으로 동작하는가
4. `curl -H "Host: shop.example.com" http://ADDRESS/path` — DNS 없이 시험
5. 컨트롤러 로그

| 응답 | 유력한 원인 |
|---|---|
| 컨트롤러의 404 | 호스트나 경로 불일치 |
| 502 또는 503 | Service에 ready 엔드포인트가 없거나 포트 오류 |
| 주소 없음 | 클래스 오류·누락, 컨트롤러 부재 |

```demo
ingress-code-ckad
```

## 6. 여러 호스트와 기본 백엔드

```yaml
spec:
  ingressClassName: nginx
  defaultBackend:
    service:
      name: fallback
      port:
        number: 80
  rules:
  - host: a.example.com
    http:
      paths:
      - {path: /, pathType: Prefix, backend: {service: {name: a, port: {number: 80}}}}
  - host: b.example.com
    http:
      paths:
      - {path: /, pathType: Prefix, backend: {service: {name: b, port: {name: http}}}}
```

- 백엔드 포트는 `number`나 Service 포트의 `name` 중 하나로 지정한다.
- 백엔드 Service는 Ingress와 같은 네임스페이스에 있어야 한다.
- `*.example.com` 같은 와일드카드 호스트는 레이블 하나만 대신한다.

```check
q: Ingress의 백엔드 Service는 어디에 있어야 하나?
- -default 네임스페이스
+ Ingress와 같은 네임스페이스
- -어디든
why: 다른 네임스페이스는 참조할 수 없습니다.
```

## 7. Ingress와 Gateway API

| Ingress | Gateway API 대응 |
|---|---|
| IngressClass | GatewayClass |
| 수신 설정(포트, TLS) | Gateway |
| 규칙 | HTTPRoute |

- Gateway API 리소스는 `gateway.networking.k8s.io` 그룹이며 CRD로 설치된다. 클러스터에 있는지는 `kubectl get crd`로 확인한다.

## 정리와 직접 해보기

- Ingress는 외부의 HTTP·HTTPS를 호스트와 경로에 따라 Service로 보낸다.
- Ingress 객체는 Ingress 컨트롤러가 없으면 아무 동작도 하지 않는다.
- `ingressClassName`이 컨트롤러를 고른다. 모든 경로에 `pathType`이 필수다.
- TLS에는 Ingress와 같은 네임스페이스의 `kubernetes.io/tls` Secret이 필요하다.
- Ingress API는 GA 상태로 동결되었고, 프로젝트는 신규 작업에 Gateway API를 권장한다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/concepts/services-networking/ingress/

### 과제 1 — 경로 라우팅

네임스페이스 `shop`에서 `store.example.com/api`는 Service `api:8080`으로, 같은 호스트의 나머지는 `web:80`으로 보낸다.

풀이:

```bash
kubectl -n shop create ingress store --class=nginx \
  --rule="store.example.com/api*=api:8080" \
  --rule="store.example.com/*=web:80"
```

확인:

```bash
kubectl -n shop describe ingress store
curl -H "Host: store.example.com" http://ADDRESS/api
```

### 과제 2 — TLS 추가

같은 호스트를 인증서 파일 `tls.crt`, `tls.key`로 보호한다.

풀이:

```bash
kubectl -n shop create secret tls store-tls --cert=tls.crt --key=tls.key
kubectl -n shop edit ingress store
```

```yaml
spec:
  tls:
  - hosts: ["store.example.com"]
    secretName: store-tls
```

확인:

```bash
curl -k --resolve store.example.com:443:ADDRESS https://store.example.com/
```

### 과제 3 — 백엔드 고치기

Ingress가 503을 반환한다.

풀이:

```bash
kubectl -n shop describe ingress store
kubectl -n shop get svc
kubectl -n shop get endpointslices
```

Ingress의 백엔드 서비스 이름이나 포트, 또는 Service 셀렉터를 바로잡는다.

확인:

```bash
curl -I -H "Host: store.example.com" http://ADDRESS/
```

### 과제 4 — 기본 IngressClass 지정

기존 클래스 `nginx`를 클러스터 기본값으로 지정한 뒤, `--class` 없이 Ingress를 만들고 어떤 클래스가 붙었는지 확인한다.

풀이:

```bash
kubectl annotate ingressclass nginx ingressclass.kubernetes.io/is-default-class=true
kubectl create ingress plain --rule="plain.example.com/*=web:80"
```

확인:

```bash
kubectl get ingress plain -o jsonpath='{.spec.ingressClassName}'
```

기본 클래스는 하나만 둔다. 둘 이상이면 클래스 없는 Ingress 생성이 거부된다.

### 📖 용어

- **Ingress** : 클러스터 밖에서 Service로 가는 HTTP 라우팅 규칙 객체.
- **Ingress 컨트롤러** : 그 규칙을 실제로 구현하는 프로그램.
- **IngressClass** : 어느 컨트롤러가 처리할지 지정하는 객체.
- **pathType** : 요청 경로와 설정 경로를 비교하는 규칙.
- **default backend** : 맞는 규칙이 없는 요청의 목적지.
- **TLS 종료** : 가장자리에서 HTTPS를 복호화한 뒤 전달하는 것.
- **Gateway API** : Ingress 대신 권장되는 새 라우팅 리소스 모음.
- **SNI** : 호스트 이름을 보내 알맞은 인증서를 고르게 하는 TLS 확장.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 올바른 Ingress를 적용했는데 주소가 붙지 않고 트래픽이 흐르지 않는다. 가장 먼저 확인할 것은?

A) Ingress의 클래스를 처리하는 컨트롤러가 설치되어 있는지  
B) 백엔드 Service의 타입이 LoadBalancer인지  
C) 모든 Pod가 `containerPort` 80을 선언했는지  
D) Ingress와 컨트롤러가 같은 네임스페이스에 있는지  

**정답: A**  
해설: 클래스를 감시하는 컨트롤러가 없으면 객체는 저장된 데이터일 뿐이다. 백엔드는 ClusterIP여도 되고, `containerPort`는 정보용이며, 컨트롤러는 보통 별도 네임스페이스에서 돈다.

---

**문제 2.** `path: /app`, `pathType: Prefix`일 때 일치하지 않는 요청은?

A) `/app`  
B) `/app/`  
C) `/app/settings`  
D) `/application`  

**정답: D**  
해설: Prefix는 `/`로 나눈 경로 요소를 비교한다. `application`은 `app`과 다른 요소다.

---

**문제 3.** Ingress의 `tls`가 참조하는 Secret은 어디에 있어야 하는가?

A) 컨트롤러가 실행되는 네임스페이스  
B) Ingress와 같은 네임스페이스  
C) 클러스터 범위 레이블을 붙인 `kube-system`  
D) 아무 네임스페이스, `namespace/name`으로 참조  

**정답: B**  
해설: `secretName`은 Ingress의 네임스페이스에서 찾는다. 다른 네임스페이스를 지정하는 형식은 API에 없다.

---

**문제 4.** `a.example.com`의 모든 경로를 Prefix 일치로 Service `web`의 80 포트에 보내는 Ingress 생성 명령은?

A) `kubectl expose ingress web --host=a.example.com --port=80`  
B) `kubectl create ingress web --host=a.example.com --service=web:80`  
C) `kubectl create ingress web --rule="a.example.com/*=web:80"`  
D) `kubectl create rule web --ingress=a.example.com --backend=web:80`  

**정답: C**  
해설: Ingress는 `host/path=service:port` 형식의 `--rule`로 만들며 끝의 `*`가 `Prefix`가 된다. 나머지 명령이나 플래그는 없다.

---

**문제 5.** 컨트롤러는 응답하지만 한 경로에서 503이 나온다. 다음으로 확인하기에 가장 좋은 것은?

A) 공개 호스트 이름의 DNS 레코드  
B) 기본 클래스를 표시하는 IngressClass annotation  
C) TLS Secret에 담긴 인증서의 만료일  
D) 백엔드 Service의 ready 엔드포인트와 포트  

**정답: D**  
해설: 프록시의 503은 대개 쓸 수 있는 백엔드가 없다는 뜻이다. DNS와 인증서 문제는 그 전 단계이거나 다른 형태로 나타나며, 요청은 이미 컨트롤러에 도달했다.
