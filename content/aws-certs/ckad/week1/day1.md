<!-- layout: steps -->
# Day 1 - 컨테이너 이미지: Dockerfile, 빌드, 태그

오늘은 이미지를 만들고 이름 붙이는 법, 그리고 Pod가 이미지의 시작 명령을 어떻게 덮어쓰는지 본다.

## 1. CKAD 시험 한눈에 보기

CKAD는 2시간짜리 실기 시험이다. Kubernetes v1.37 실제 클러스터에서 15~20개 과제를 직접 푼다.

| 도메인 | 비중 |
|---|---|
| 애플리케이션 환경·구성·보안 | 25% |
| 애플리케이션 설계와 빌드 | 20% |
| 애플리케이션 배포 | 20% |
| 서비스와 네트워킹 | 20% |
| 애플리케이션 관측과 유지보수 | 15% |

- 합격선은 66%, 응시료는 US$445(재응시 1회 포함), 자격 유효기간은 2년이다.
- 시험 과제 언어는 영어·일본어·중국어(간체)이며 한국어는 없다.
- 시험 중 `kubernetes.io/docs`, `kubernetes.io/blog`, `helm.sh/docs`를 열람할 수 있다.

## 2. Dockerfile 작성

이미지 빌드는 "애플리케이션 설계와 빌드" 도메인에 속한다. 전형적인 작은 예시다.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV APP_ENV=production
EXPOSE 8080
USER 1001
ENTRYPOINT ["python"]
CMD ["server.py"]
```

| 지시어 | 역할 | 참고 |
|---|---|---|
| `FROM` | 베이스 이미지 | 작은 베이스는 풀이 빠르고 공격 표면이 작다 |
| `WORKDIR` | 이후 단계의 작업 디렉터리 | 없으면 만든다 |
| `COPY` | 빌드 컨텍스트의 파일 복사 | `.dockerignore`로 제외한다 |
| `RUN` | 빌드 중에 실행 | 결과가 레이어에 저장된다 |
| `ENV` | 환경 변수 | Pod의 `env`로 덮어쓸 수 있다 |
| `EXPOSE` | 수신 포트를 문서화 | 그 자체로 포트를 공개하지 않는다 |
| `USER` | 프로세스를 실행할 사용자 | root가 아닌 사용자가 안전하다 |
| `ENTRYPOINT` / `CMD` | 시작 시 실행할 것 | 아래 표 참고 |

- 의존성 목록을 먼저 복사하고 소스는 나중에 복사한다. 그래야 코드만 바뀌어도 의존성 레이어가 유지된다.
- 뒤 단계에서 파일을 지워도 앞 레이어는 줄지 않는다. 이미지에 넣은 비밀값은 기록에 남는다.

```demo
layer-cache-ckad
```

```check
q: 뒤 단계의 RUN rm으로 앞에서 넣은 비밀 파일을 지우면?
- -이미지에서 완전히 사라진다
+ 앞 레이어에 그대로 남는다
- -빌드가 실패한다
why: 레이어는 쌓이므로 앞 레이어는 줄지 않습니다.
```

## 3. 멀티 스테이지 빌드

멀티 스테이지 빌드는 한 단계에서 컴파일하고, 결과물만 작은 런타임 이미지로 복사한다.

```dockerfile
FROM golang:1.25 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app .

FROM gcr.io/distroless/static
COPY --from=build /out/app /app
ENTRYPOINT ["/app"]
```

## 4. Pod 필드가 이미지를 덮어쓰는 규칙

| 이미지 | Pod 스펙 | 실행되는 것 |
|---|---|---|
| `ENTRYPOINT` + `CMD` | `command`·`args` 둘 다 없음 | `ENTRYPOINT` 뒤에 `CMD` |
| `ENTRYPOINT` + `CMD` | `args`만 | 이미지 `ENTRYPOINT` 뒤에 `args` |
| `ENTRYPOINT` + `CMD` | `command`만 | `command`만 실행, 이미지 `CMD`는 무시 |
| `ENTRYPOINT` + `CMD` | 둘 다 | `command` 뒤에 `args` |

`kubectl run`에서 `--` 뒤의 값은 `args`가 된다. `command`로 넣으려면 `--command`를 붙인다.

```demo
command-args-ckad
```

```check
q: kubectl run p --image=busybox -- sleep 600 의 sleep 600은 어디에 들어가나?
- -command
+ args
- -env
why: command로 넣으려면 --command를 붙입니다.
```

## 5. 빌드, 태그, 저장, 푸시

`docker`와 `podman`은 기본 하위 명령이 같다.

```bash
docker build -t registry.example.com/team/web:1.0 .
docker images
docker tag registry.example.com/team/web:1.0 registry.example.com/team/web:stable
docker push registry.example.com/team/web:1.0
docker save -o web.tar registry.example.com/team/web:1.0
```

| 명령 | 하는 일 |
|---|---|
| `build -t name:tag -f path/Dockerfile context` | 컨텍스트 디렉터리로 빌드 |
| `tag source target` | 같은 이미지에 이름 하나 더 붙이기 |
| `push` | 참조에 적힌 레지스트리로 업로드 |
| `save -o file.tar` | 이미지를 tar 아카이브로 내보내기 |
| `load -i file.tar` | 저장한 아카이브 가져오기 |

- `podman`은 `save --format oci-archive`로 OCI 형식 아카이브를 만든다.
- 태그는 나중에 다른 이미지로 옮겨 갈 수 있다. 다이제스트는 항상 같은 내용을 가리킨다.

```demo
image-flow-ckad
```

## 6. Pod의 이미지 설정

```yaml
spec:
  imagePullSecrets:
  - name: regcred
  containers:
  - name: web
    image: registry.example.com/team/web:1.0
    imagePullPolicy: IfNotPresent
```

- 비공개 레지스트리는 `docker-registry` Secret을 만들어 `imagePullSecrets`로 참조하거나 ServiceAccount에 연결한다.
- `ErrImagePull`·`ImagePullBackOff`는 이미지를 못 가져왔다는 뜻이다. 이름, 태그, 인증 정보 순으로 확인한다.
- `imagePullPolicy`는 객체를 만들 때 정해진다. 나중에 태그만 바꿔도 다시 계산되지 않는다.

```bash
kubectl create secret docker-registry regcred \
  --docker-server=registry.example.com \
  --docker-username=USER --docker-password=PASS
```

## 7. 주어진 Dockerfile 고치기

시험 과제는 보통 Dockerfile을 주고 작은 수정 하나를 한 뒤 빌드하라고 한다.

| 요구 사항 | 수정 |
|---|---|
| 수신 포트를 8081로 문서화 | `EXPOSE 8081`과 관련 `ENV`·인자 |
| 사용자 3000으로 실행 | 마지막 사용자 지시어를 `USER 3000`으로 |
| 환경 변수 추가 | `ENV NAME=value` |
| 베이스 버전 변경 | `FROM`의 태그만 바꿈 |

```bash
cat Dockerfile
podman build -t localhost/app:2.1 -f Dockerfile .
podman run -d --name app-test localhost/app:2.1
podman ps
podman logs app-test
podman rm -f app-test
```

- `ARG`는 빌드할 때만 쓰며 `--build-arg NAME=value`로 넘긴다. `ENV`는 실행 중인 컨테이너에도 남는다.
- `RUN`은 빌드 중에, `CMD`는 컨테이너가 시작할 때 실행된다.
- exec 형식 `["nginx","-g","daemon off;"]`는 프로그램을 직접 실행해 종료 신호를 받는다. shell 형식 `CMD nginx`는 `/bin/sh -c`로 감싼다.
- 메인 프로세스가 끝나면 컨테이너도 끝나므로, 서버는 포그라운드에 있어야 한다.

```check
q: 실행 중인 컨테이너에는 남지 않는 것은?
- -ENV
+ ARG
- -USER
why: ARG는 빌드할 때만 씁니다.
```

## 8. 자주 하는 실수

| 증상 | 원인 | 해결 |
|---|---|---|
| `COPY failed: file not found` | 파일이 빌드 컨텍스트 밖이거나 제외됨 | 올바른 디렉터리에서 빌드 |
| Pod가 곧바로 `CrashLoopBackOff` | 프로세스가 계속 실행되지 않음 | 포그라운드로 실행, 로그 확인 |
| `args`의 변수가 치환되지 않음 | 셸이 없음 | `$(VAR)` 문법을 쓰거나 `sh -c`로 실행 |
| 새 코드가 반영되지 않음 | 같은 태그가 노드에 캐시됨 | 새 태그 사용 |

`command`·`args`의 `$(VAR)`는 Kubernetes가 컨테이너의 `env`로 치환하고, `${VAR}`는 셸이 있어야 한다.

## 정리와 직접 해보기

- `Dockerfile`은 빌드 단계의 목록이다. 단계마다 레이어가 생기고, 바뀌지 않은 레이어는 캐시에서 재사용한다.
- 이미지의 `ENTRYPOINT`·`CMD`는 Pod의 `command`·`args`가 덮어쓴다.
- 이미지 참조의 완전한 형태는 `registry/repository:tag`이고, 다이제스트(`@sha256:...`)는 내용을 정확히 고정한다.
- 태그가 `:latest`이거나 없으면 `imagePullPolicy` 기본값은 `Always`, 다른 태그면 `IfNotPresent`다.
- 시험에서는 문제가 지정한 도구(`docker` 또는 `podman`)로 빌드·태그·저장하고 `images`로 확인한다.

<!-- more -->
### 실습 과제

참고 문서: `kubernetes.io/docs`의 "Images", "Define a Command and Arguments for a Container".

**과제 1.** `/opt/app`에 Dockerfile이 있다. `localhost/app:2.0`으로 빌드하고 `/opt/app/app.tar`로 내보내라.

```bash
cd /opt/app
podman build -t localhost/app:2.0 .
podman save -o /opt/app/app.tar localhost/app:2.0
# 확인
podman images | grep app
ls -lh /opt/app/app.tar
```

**과제 2.** 이미지 `busybox:1.37`로 `command`가 `sleep 3600`인 Pod `sleeper`를 만들어라.

```bash
kubectl run sleeper --image=busybox:1.37 --command -- sleep 3600
# 확인
kubectl get pod sleeper -o jsonpath='{.spec.containers[0].command}'
```

**과제 3.** 이미지의 entrypoint는 그대로 두고 인자 `--port=9090`만 넘기는 Pod `greet`의 매니페스트를 생성하라.

```bash
kubectl run greet --image=localhost/app:2.0 --dry-run=client -o yaml -- --port=9090 > greet.yaml
# 확인: 파일에 "command:"가 아니라 "args:"가 있어야 한다
grep -A2 'args:' greet.yaml
```

**과제 4.** `busybox:1.37`로 Pod `env-demo`를 만들어라. 환경 변수로 만든 인사말을 셸 없이 `$(VAR)` 치환으로 출력해야 한다.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: env-demo
spec:
  restartPolicy: Never
  containers:
  - name: demo
    image: busybox:1.37
    env:
    - name: WHO
      value: ckad
    command: ["echo"]
    args: ["hello $(WHO)"]
```

```bash
kubectl apply -f env-demo.yaml
kubectl logs env-demo        # hello ckad
```

### 이미지 과제에서 스스로 물어볼 것

- 문제가 정확한 태그를 지정했는가? 레지스트리 접두어까지 글자 그대로 옮긴다.
- 결과가 파일이어야 하는가? `ls -lh`로 존재하고 비어 있지 않은지 확인한다.
- Pod가 새 이미지를 쓰는가? `kubectl get pod NAME -o jsonpath='{.spec.containers[0].image}'`를 문제와 비교한다.
- 비공개 레지스트리를 쓰는가? Secret이 Pod와 같은 네임스페이스에 있는지 확인한다.

### 📖 용어

- **이미지** : 애플리케이션, 의존성, 시작 설정을 담은 읽기 전용 패키지.
- **레이어** : 빌드 단계 하나가 만든 파일 시스템 변경분. 캐시되고 공유된다.
- **빌드 컨텍스트** : 빌더에 전달되는 파일 묶음. 보통 디렉터리 하나다.
- **태그** : `1.0`처럼 옮길 수 있는 사람이 읽기 쉬운 이름표.
- **다이제스트** : 이미지 내용을 정확히 식별하는 해시값.
- **멀티 스테이지 빌드** : `FROM`을 여러 번 써서 빌드 도구를 최종 이미지에서 빼는 방식.
- **imagePullPolicy** : kubelet이 레지스트리에서 이미지를 언제 가져올지 정하는 규칙.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 이미지에 `ENTRYPOINT ["nginx"]`, `CMD ["-g","daemon off;"]`가 있다. Pod가 `args: ["-t"]`만 지정하면 무엇이 실행되는가?

A) 실행 파일 없이 `-t`만 실행된다  
B) `nginx -t`  
C) `nginx -g "daemon off;" -t`  
D) `args`를 무시하고 `-g "daemon off;"`만 실행된다  

**정답: B**  
해설: `args`는 이미지의 `CMD`를 대체하고 `ENTRYPOINT`는 유지하므로 `nginx -t`가 실행된다.

---

**문제 2.** 컨테이너가 `image: myapp:2.4`를 쓰고 `imagePullPolicy`가 없다. 기본값은?

A) `Always`  
B) `Never`  
C) `OnFailure`  
D) `IfNotPresent`  

**정답: D**  
해설: `latest`가 아닌 태그의 기본값은 `IfNotPresent`다. `OnFailure`는 풀 정책이 아니라 재시작 정책이다.

---

**문제 3.** 소스 코드만 바뀔 때 다시 빌드를 빠르게 하는 방법은?

A) 소스를 복사하기 전에 의존성 목록을 복사해 설치한다  
B) `FROM` 바로 다음에 `COPY . .`를 둔다  
C) 패키지 캐시 삭제를 뒤쪽의 별도 `RUN`에 둔다  
D) `EXPOSE`를 더 추가한다  

**정답: A**  
해설: 처음 바뀐 단계 앞의 레이어는 재사용된다. 의존성 설치를 소스 복사보다 앞에 두면 캐시가 유지된다.

---

**문제 4.** 이미지 `web:1.0`을 tar 파일로 저장해야 한다. 알맞은 명령은?

A) `docker push web:1.0 > web.tar`  
B) `docker tag web:1.0 web.tar`  
C) `docker save -o web.tar web:1.0`  
D) `docker build -o web:1.0 web.tar`  

**정답: C**  
해설: `save`가 이미지를 아카이브로 내보낸다. `tag`는 이름만 추가하고 `push`는 레지스트리로 올린다.

---

**문제 5.** `args`가 아니라 `command`가 `sleep 600`인 Pod를 만드는 명령은?

A) `kubectl run p --image=busybox -- sleep 600`  
B) `kubectl run p --image=busybox --command -- sleep 600`  
C) `kubectl run p --image=busybox --args="sleep 600"`  
D) `kubectl create pod p --image=busybox sleep 600`  

**정답: B**  
해설: `--command`가 없으면 `--` 뒤의 값은 `args`가 된다. `kubectl create pod`라는 하위 명령은 없다.
