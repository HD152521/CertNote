<!-- layout: steps -->
# Day 2 - 최소 베이스 이미지와 SBOM

오늘은 베이스 이미지를 줄여 공격 표면을 낮추고, SBOM으로 무엇이 들었는지 아는 법을 본다.

## 1. 베이스 이미지가 중요한 이유

공급망 보안은 CKS의 20%다. 베이스 이미지는 OS 사용자 공간을 함께 가져오고, 그 전부가 운영 환경에 배포된다.

| 베이스 선택 | 포함 내용 | 트레이드오프 |
|---|---|---|
| 전체 배포판(Debian, Ubuntu) | 셸, 패키지 관리자, 다수 라이브러리 | 디버깅 쉬움, 공격 표면 가장 큼 |
| slim / Alpine 계열 | 줄인 사용자 공간, 셸은 있음 | 더 작음, Alpine은 musl libc 사용 |
| distroless(`static`, `base`, `cc`) | 런타임 파일만, 셸 없음 | 매우 작음, 디버깅에 별도 도구 필요 |
| `scratch` | 아무것도 없음 | 완전 정적 바이너리 전용 |

distroless 이미지는 `gcr.io/distroless/static-debian13`처럼 Debian 접미사를 붙여 배포되고 `nonroot`, `debug` 태그를 제공한다. `debug` 변형은 busybox 셸이 추가되므로 문제 해결용이며 운영용이 아니다.

```demo
base-image-cks
```

```check
q: 셸 없는 distroless Pod를 디버깅하려면?
+ 임시 컨테이너(kubectl debug)
- -이미지에 셸을 추가
- -노드 재부팅
why: --target으로 대상을 지정합니다.
```

## 2. 더 안전한 Dockerfile 작성

```dockerfile
FROM golang:1.25 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/app /app
USER 65532:65532
ENTRYPOINT ["/app"]
```

"이 Dockerfile을 강화하라"는 과제의 점검 목록은 다음과 같다.

- 특정 버전이나 다이제스트로 고정하고 `latest`는 쓰지 않는다.
- 여러 스테이지를 쓰고 결과물만 복사한다.
- `USER`를 비루트 사용자로 설정한다.
- `ENV`, `ARG`, `COPY`에 시크릿을 넣지 않는다. 뒤에서 `RUN rm` 해도 앞 레이어에는 남는다.
- 편의를 위해 넣은 `curl`, `ssh`, 셸 같은 불필요한 도구를 제거한다.
- `ADD`의 압축 해제 기능이 필요하지 않으면 `COPY`를 쓴다.
- `ENTRYPOINT`는 exec 형식을 쓴다. 셸이 없으면 문자열 형식은 동작하지 않는다.

distroless Pod는 이미지에 셸을 넣는 대신 임시 컨테이너로 디버깅한다.

```bash
kubectl debug -it mypod --image=busybox:1.36 --target=app
```

## 3. SBOM(소프트웨어 자재 명세서)

SBOM은 패키지, 버전, 흔히 라이선스까지 나열한다. 새 CVE가 나오면 전부 다시 스캔하지 않고 SBOM을 검색해 영향받는 이미지를 찾을 수 있다.

| 형식 | 출처 | 확인할 필드 |
|---|---|---|
| SPDX | Linux Foundation 프로젝트, ISO 표준 | tag-value: `PackageName`, `PackageVersion` / JSON: `packages[].name`, `versionInfo` |
| CycloneDX | OWASP 프로젝트 | JSON: `components[].name`, `components[].version` |

### `bom`으로 생성

`bom` 문서는 kubernetes-sigs.github.io/bom에 있으며 CKS 허용 문서다. 출력은 SPDX다.

```bash
# 컨테이너 이미지에서 생성(기본 tag-value)
bom generate --image registry.k8s.io/pause:3.10 -o /tmp/pause.spdx

# JSON 형식
bom generate --image registry.k8s.io/pause:3.10 --format json -o /tmp/pause.json

# 소스 디렉터리 또는 단일 파일에서 생성
bom generate -d . -o /tmp/src.spdx
bom generate -f ./app -o /tmp/app.spdx

# 사람이 읽기 좋은 트리
bom document outline /tmp/pause.spdx
```

자주 쓰는 플래그: `-i/--image`, 저장한 tar 파일용 `--image-archive`, `-d/--dirs`, `-f/--file`, `-o/--output`, `--format tag-value|json`.

### Trivy로 생성·스캔

```bash
trivy image --format spdx-json --output nginx.spdx.json nginx:1.29-alpine
trivy image --format cyclonedx --output nginx.cdx.json nginx:1.29-alpine

# 기존 SBOM의 취약점 스캔
trivy sbom nginx.spdx.json --severity HIGH,CRITICAL
```

Trivy가 만든 CycloneDX SBOM은 기본적으로 취약점을 담지 않는다. 포함하려면 `--scanners vuln`을 추가한다.

### SBOM 검색

```bash
grep -A12 '^PackageName: openssl' app.spdx
jq '.packages[] | select(.name=="openssl") | .versionInfo' app.spdx.json
jq '.components[] | select(.name=="openssl") | .version' app.cdx.json
```

패키지 이름은 배포판마다 다르므로(`libssl3`, `openssl`, `libcrypto3`) 먼저 `grep -i ssl`처럼 넓게 찾는다.

```demo
sbom-flow-cks
```

```check
q: bom generate의 출력 형식은?
+ SPDX
- -CycloneDX
- -HTML
why: bom은 SPDX 문서를 만듭니다. CycloneDX는 trivy 등으로도 만들 수 있습니다.
```

## 4. 기존 이미지 살펴보기

바꾸기 전에 이미지가 실제로 무엇을 실행하는지 확인한다.

```bash
docker image inspect nginx:1.29-alpine --format '{{.Config.User}} {{.Config.Entrypoint}} {{.Config.Cmd}}'
docker history --no-trunc nginx:1.29-alpine
```

- `User`가 비어 있으면 Pod가 재정의하지 않는 한 root로 시작한다.
- `history`는 레이어를 만든 명령을 보여주며, 명령줄에 넘긴 값도 드러난다.
- Pod의 `runAsNonRoot: true`는 이미지가 UID 0으로 실행되거나, 사용자가 이름이라 kubelet이 확인할 수 없으면 컨테이너를 실패시킨다. `USER 10001`처럼 숫자로 쓰면 피할 수 있다.

```check
q: runAsNonRoot와 문제 없이 쓰려면 USER는?
- -USER appuser
+ USER 10001
- -USER root
why: 이름은 kubelet이 UID를 확인할 수 없습니다.
```

## 정리와 직접 해보기

- 이미지의 패키지 하나하나가 취약하거나 악용될 수 있는 대상이다. **이미지가 작을수록 공격 표면이 작다.**
- **멀티 스테이지 빌드**는 컴파일러와 빌드 도구를 최종 이미지에서 빼고, **distroless** 이미지는 셸과 패키지 관리자가 없다.
- **SBOM**은 소프트웨어 구성 요소 목록이며 보통 **SPDX** 또는 **CycloneDX** 형식이다.
- `bom`(Kubernetes SIGs)과 `trivy`로 SBOM을 만들고, 검색하거나 스캔한다.

<!-- more -->
### 실습 과제

허용 문서: kubernetes.io/docs, kubernetes-sigs.github.io/bom. Trivy는 `trivy image --help`를 활용한다.

**과제 1.** `/opt/course/2/Dockerfile`은 `FROM ubuntu:latest`로 시작해 컴파일러를 설치하고 Go 프로그램을 빌드해 root로 실행한다. 강화하라.

**풀이:** 위의 멀티 스테이지 파일로 다시 작성한다. 버전을 고정한 빌드 이미지, distroless 런타임, `USER 65532`, 추가 패키지 없음.

**확인**

```bash
docker build -t app:hardened /opt/course/2
docker image inspect app:hardened --format '{{.Config.User}}'
docker images app:hardened
```

노드에 `podman`이 있으면 같은 방식으로 사용한다.

**과제 2.** `bom`으로 `nginx:1.29-alpine` 이미지의 SPDX SBOM을 만들어 `/opt/course/2/nginx.spdx`에 저장하고, `zlib` 패키지 버전을 `/opt/course/2/zlib.txt`에 적어라.

**풀이**

```bash
bom generate --image nginx:1.29-alpine -o /opt/course/2/nginx.spdx
grep -A12 '^PackageName: zlib' /opt/course/2/nginx.spdx
```

`PackageVersion:` 뒤의 값을 파일에 옮겨 적는다.

**확인**

```bash
bom document outline /opt/course/2/nginx.spdx | head -30
cat /opt/course/2/zlib.txt
```

**과제 3.** 네임스페이스 `team-a`의 Deployment `web`에는 이미지 버전이 다른 컨테이너 세 개가 있다. `libcrypto3` 버전 `3.1.4-r5`를 포함한 이미지의 컨테이너를 삭제하라.

**풀이**

```bash
kubectl -n team-a get deploy web -o jsonpath='{range .spec.template.spec.containers[*]}{.name}{"\t"}{.image}{"\n"}{end}'

trivy image --format spdx-json IMAGE | jq -r '.packages[] | select(.name=="libcrypto3") | .versionInfo'

kubectl -n team-a edit deploy web
```

`trivy` 줄은 이미지마다 한 번씩 실행하고, 편집기에서 해당 컨테이너를 지운다.

**확인**

```bash
kubectl -n team-a rollout status deploy/web
kubectl -n team-a get deploy web -o jsonpath='{.spec.template.spec.containers[*].image}'
```

내일은 어떤 이미지가 클러스터에 들어올 수 있는지를 결정한다.

### 📖 용어

- **공격 표면** : 공격자가 이용을 시도할 수 있는 모든 것. 패키지가 적을수록 틈도 적다.
- **멀티 스테이지 빌드** : `FROM`이 여러 개인 Dockerfile로, 골라 담은 파일만 최종 이미지에 들어간다.
- **distroless** : 앱 실행에 필요한 것만 담고 셸과 패키지 관리자가 없는 이미지.
- **SBOM** : 소프트웨어 안의 구성 요소를 기계가 읽을 수 있게 정리한 목록.
- **SPDX** : SBOM 표준 형식의 하나. `bom`이 이 형식으로 출력한다.
- **CycloneDX** : OWASP에서 관리하는 또 다른 SBOM 형식.
- **다이제스트** : 이미지 내용을 정확히 식별하는 해시. 태그와 달리 가리키는 대상이 바뀌지 않는다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Dockerfile이 API 토큰을 복사해 `RUN` 단계에서 쓰고 다음 `RUN rm`으로 지운다. 실제 위험은?

A) 복사한 파일은 `rm`으로 지울 수 없어 빌드가 실패한다  
B) 컨테이너가 실행되는 동안에만 토큰이 노출된다  
C) 앞선 이미지 레이어에서 토큰을 여전히 읽을 수 있다  
D) 최종 이미지가 커질 뿐 어떤 데이터도 복구할 수 없다  

**정답: C**  
해설: 명령마다 레이어가 생기고 나중의 삭제는 파일을 가릴 뿐이다. 이미지를 받을 수 있는 사람은 앞 레이어를 추출할 수 있다. 빌드 시크릿이나 멀티 스테이지로 값이 최종 이미지에 남지 않게 한다.

---

**문제 2.** `bom`으로 이미지의 SPDX SBOM을 만들어 파일에 쓰는 명령은?

A) `bom generate --image nginx:1.29 -o nginx.spdx`  
B) `bom document outline nginx:1.29 -o nginx.spdx`  
C) `bom sbom nginx:1.29 --format cyclonedx`  
D) `bom scan --image nginx:1.29 --output nginx.spdx`  

**정답: A**  
해설: 문서는 `bom generate`로 만들고 `-i/--image`와 `-o`로 입력과 출력을 지정한다. `document outline`은 이미 있는 SPDX 파일의 구조를 보여줄 뿐이며, `sbom`, `scan`은 생성 문법이 아니다.

---

**문제 3.** distroless 컨테이너가 죽지는 않지만 이상하게 동작하고 `kubectl exec -it ... -- sh`는 실패한다. 가장 좋은 조사 방법은?

A) 운영 이미지를 Ubuntu 전체 베이스로 다시 빌드해 배포한다  
B) 셸이 생기도록 컨테이너에 `privileged: true`를 설정한다  
C) `hostPath`로 노드의 `/bin`을 Pod에 마운트한다  
D) `kubectl debug --target`으로 임시 컨테이너를 붙인다  

**정답: D**  
해설: 임시 컨테이너는 자체 도구를 가져오고 이미지를 바꾸지 않은 채 대상의 프로세스 네임스페이스에 참여할 수 있다. 다른 선택지는 보안을 약화시키거나 디버깅만을 위해 워크로드를 바꾼다.

---

**문제 4.** 여러 이미지 중 취약한 라이브러리 버전을 포함한 것을 찾아야 한다. 이미지마다 CycloneDX SBOM이 저장되어 있다. 효율적인 방법은?

A) 모든 Pod를 재시작하고 시작 로그에서 라이브러리 버전을 검색한다  
B) 각 SBOM의 `components` 항목에서 이름과 버전을 검색한다  
C) `kubectl get pods -o wide`로 노드 이름을 비교한다  
D) 이미지 풀 정책을 `Always`로 바꾼다  

**정답: B**  
해설: SBOM은 바로 이런 조회를 위한 목록이며 `components[]`를 `jq`로 검색하면 빠르게 찾는다. 나머지 동작은 설치된 패키지에 대해 아무것도 알려주지 않는다.

---

**문제 5.** 정적 링크한 Go 바이너리를 셸·패키지 관리자 없이, CA 인증서와 비루트 사용자는 갖춘 상태로 실행하려면 적절한 베이스 이미지는?

A) `gcr.io/distroless/static-debian13:nonroot`  
B) `RUN` 단계에서 셸을 지운 `ubuntu:latest`  
C) 빌드 이미지를 런타임에도 그대로 쓰는 `golang:1.25`  
D) `gcr.io/distroless/static-debian13:debug`  

**정답: A**  
해설: distroless static 이미지는 셸 없이 기본 런타임 파일을 제공하고 `nonroot` 태그는 권한 없는 사용자로 실행한다. debug 태그는 busybox 셸이 추가되며, 나머지는 필요 이상의 소프트웨어를 담는다.
