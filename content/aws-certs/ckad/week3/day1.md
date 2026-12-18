<!-- layout: steps -->
# Day 1 - ConfigMap과 Secret

오늘은 설정과 비밀값을 만드는 법, 그리고 Pod가 그것을 환경 변수와 파일로 받는 방식을 본다.

## 1. ConfigMap 만들기

| 원본 | 플래그 | 생기는 키 |
|---|---|---|
| 리터럴 | `--from-literal=LOG_LEVEL=debug` | `LOG_LEVEL` |
| 파일 전체 | `--from-file=app.properties` | 파일 이름, 값은 파일 내용 |
| 키를 지정한 파일 | `--from-file=config=app.properties` | `config` |
| env 파일 | `--from-env-file=app.env` | `KEY=value` 줄마다 키 하나 |

```bash
kubectl create configmap app-cfg --from-literal=LOG_LEVEL=debug --from-literal=MODE=prod
kubectl create configmap web-cfg --from-file=nginx.conf
kubectl get cm app-cfg -o yaml
```

- `--from-file`과 `--from-env-file`은 비슷해 보이지만 결과 객체가 전혀 다르다. 지문이 "파일을 담은 키"인지 "파일 안의 변수들"인지 확인한다.

```demo
cm-source-ckad
```

```check
q: 파일 안의 변수들이 각각 키가 되어야 할 때는?
- -from-file
+ from-env-file
- -from-literal
why: from-file은 파일 전체를 키 하나에 담습니다.
```

## 2. Secret 만들기

| 종류 | 명령 | 타입과 키 |
|---|---|---|
| 일반 | `kubectl create secret generic db --from-literal=password=S3cr3t` | `Opaque` |
| TLS | `kubectl create secret tls web-tls --cert=tls.crt --key=tls.key` | `kubernetes.io/tls`, `tls.crt`와 `tls.key` |
| 레지스트리 | `kubectl create secret docker-registry reg --docker-server=... --docker-username=... --docker-password=...` | `kubernetes.io/dockerconfigjson` |

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db
type: Opaque
stringData:          # 평문으로 쓰면 data에 base64로 저장된다
  username: app
  password: S3cr3t
```

- `data`를 직접 쓸 때는 `echo -n 'value' | base64`로 인코딩한다. `-n`이 없으면 개행이 값에 포함된다.
- 복호화는 `kubectl get secret db -o jsonpath='{.data.password}' | base64 -d`다.
- 레지스트리 Secret은 환경 변수가 아니라 `spec.imagePullSecrets`로 사용한다.
- Secret은 기본적으로 etcd에 암호화 없이 저장된다. 저장 시 암호화와 RBAC가 보호 수단이다.

```check
q: data를 직접 쓸 때 echo에 -n을 붙이는 이유는?
- -대문자로 바꾸려고
+ 개행이 값에 들어가지 않게
- -암호화하려고
why: base64는 인코딩일 뿐이고 개행도 값이 됩니다.
```

## 3. Pod에서 사용하기

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
spec:
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    env:
    - name: LOG_LEVEL
      valueFrom:
        configMapKeyRef:
          name: app-cfg
          key: LOG_LEVEL
    - name: DB_PASSWORD
      valueFrom:
        secretKeyRef:
          name: db
          key: password
    envFrom:
    - configMapRef:
        name: app-cfg
      prefix: CFG_
    volumeMounts:
    - name: creds
      mountPath: /etc/creds
      readOnly: true
  volumes:
  - name: creds
    secret:
      secretName: db
      defaultMode: 0400
```

| 볼륨 설정 | 동작 |
|---|---|
| `items` 없음 | 모든 키가 파일이 된다 |
| `items`에 `key`와 `path` 지정 | 나열한 키만 지정한 이름으로 나타난다 |
| 비어 있지 않은 디렉터리에 마운트 | 기존 파일이 가려진다 |
| `subPath` | 디렉터리를 가리지 않고 파일 하나를 넣지만 갱신되지 않는다 |

- ConfigMap 볼륨은 `configMap.name`, Secret 볼륨은 `secret.secretName`을 쓴다.

```demo
config-mount-ckad
```

## 4. 갱신, 불변 설정, 누락 참조

- ConfigMap을 바꿔도 Pod는 재시작되지 않는다. 환경 변수라면 `kubectl rollout restart deploy/NAME`을 실행한다.
- `immutable: true`는 데이터 변경을 막는다. 바꾸려면 삭제 후 다시 만든다.
- 참조에 `optional: true`를 주면 객체나 키가 없어도 Pod가 시작된다.

| 증상 | 유력한 원인 | 확인 위치 |
|---|---|---|
| `CreateContainerConfigError` | env가 없는 객체나 키를 참조 | `kubectl describe pod` 이벤트 |
| `ContainerCreating`에 멈춤 | 볼륨이 없는 객체를 참조 | `FailedMount` 이벤트 |

```demo
missing-ref-ckad
```

## 5. 만든 객체 확인하고 고치기

| 작업 | 명령 |
|---|---|
| 값 없이 키와 크기만 보기 | `kubectl describe secret db` |
| 점이 들어간 키 하나 읽기 | `kubectl get secret web-tls -o jsonpath='{.data.tls\.crt}'` |
| 값을 직접 수정 | `kubectl edit cm app-cfg` |
| 새 입력으로 다시 생성 | `kubectl create cm app-cfg --from-literal=MODE=dev --dry-run=client -o yaml \| kubectl apply -f -` |

- 환경 변수는 `command`나 `args`에서 `$(NAME)` 형식으로 다시 쓸 수 있다. 예: `args: ["--level=$(LOG_LEVEL)"]`. 해당 컨테이너의 `env`나 `envFrom`에 선언되어 있어야 한다.
- `items`는 파일 이름도 바꾼다. 애플리케이션이 정해진 파일 이름을 요구할 때 중요하다.

```yaml
volumes:
- name: cfg
  configMap:
    name: web-cfg
    items:
    - key: nginx.conf
      path: default.conf
```

- `items`에 없는 키를 적으면 원본이 `optional`이 아닌 한 Pod가 시작되지 않는다.
- ConfigMap과 Secret은 다른 네임스페이스에서 참조할 수 없다. Pod의 네임스페이스에 복사한다.

## 정리와 직접 해보기

- ConfigMap은 비밀이 아닌 설정을, Secret은 민감한 값을 담는다. 둘 다 네임스페이스 리소스이고 1 MiB 제한이 있다.
- 사용 방법은 세 가지다: 개별 `env`, 전체 키를 가져오는 `envFrom`, 볼륨 마운트.
- 환경 변수는 컨테이너 시작 시점에 고정된다. 마운트한 파일은 지연 후 갱신되지만 `subPath` 마운트는 갱신되지 않는다.
- Secret의 `data`는 base64 인코딩일 뿐 암호화가 아니다. `stringData`에는 평문을 쓸 수 있다.
- 객체는 명령형으로 만들고 Pod YAML은 `--dry-run=client -o yaml`로 뽑는다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/

### 과제 1 — ConfigMap에서 환경 변수 주입

네임스페이스 `shop`에 `COLOR=blue`, `TIER=frontend`를 가진 ConfigMap `web-env`를 만든다. 모든 키를 환경 변수로 받는 Pod `web`(이미지 `nginx:1.27`)을 실행한다.

풀이:

```bash
kubectl create ns shop
kubectl -n shop create cm web-env --from-literal=COLOR=blue --from-literal=TIER=frontend
kubectl -n shop run web --image=nginx:1.27 --dry-run=client -o yaml > web.yaml
```

컨테이너 아래에 다음을 추가하고 `kubectl apply -f web.yaml`을 실행한다.

```yaml
    envFrom:
    - configMapRef:
        name: web-env
```

확인:

```bash
kubectl -n shop exec web -- printenv COLOR TIER
```

### 과제 2 — Secret을 읽기 전용 파일로 마운트

키 `token=abc123`을 가진 Secret `api-key`를 만들고 Pod `client`(이미지 `busybox:1.36`)의 `/var/run/api`에 마운트한다.

풀이:

```bash
kubectl create secret generic api-key --from-literal=token=abc123
kubectl run client --image=busybox:1.36 --dry-run=client -o yaml --command -- sleep 3600 > client.yaml
```

```yaml
spec:
  volumes:
  - name: api
    secret:
      secretName: api-key
  containers:
  - name: client
    # image와 command는 생성된 그대로 둔다
    volumeMounts:
    - name: api
      mountPath: /var/run/api
      readOnly: true
```

그런 다음 `kubectl apply -f client.yaml`을 실행한다.

확인:

```bash
kubectl exec client -- cat /var/run/api/token
```

### 과제 3 — 실행 중인 Deployment에 설정 연결

Deployment `api`가 ConfigMap `web-env`의 모든 키를 환경 변수로 받도록 한다.

풀이:

```bash
kubectl -n shop set env deployment/api --from=configmap/web-env
kubectl -n shop rollout status deployment/api
```

확인:

```bash
kubectl -n shop set env deployment/api --list
```

### 📖 용어

- **ConfigMap** : 비밀이 아닌 키-값 설정을 담는 네임스페이스 객체.
- **Secret** : 비밀번호, 토큰, 키 같은 민감한 값을 담는 네임스페이스 객체.
- **base64** : 누구나 되돌릴 수 있는 문자 인코딩. 암호화가 아니다.
- **stringData** : 평문을 받아 저장할 때 `data`로 바꾸는 Secret 필드.
- **envFrom** : 객체의 모든 키를 환경 변수로 만드는 필드.
- **프로젝션 파일** : 마운트한 ConfigMap이나 Secret 키가 컨테이너에 파일로 나타난 것.
- **immutable** : 객체 데이터의 추가 변경을 금지하는 설정.
- **imagePullSecrets** : 레지스트리 인증 정보를 지정하는 Pod 필드.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `app.env`의 `KEY=value` 줄이 각각 별도의 키가 되는 ConfigMap을 만들라는 과제다. 어떤 플래그를 쓰는가?

A) `--from-file=app.env`  
B) `--from-env-file=app.env`  
C) `--from-literal=app.env`  
D) `--from-file=env=app.env`  

**정답: B**  
해설: `--from-env-file`은 파일을 줄 단위로 해석해 키를 나눈다. `--from-file`은 파일 전체를 값 하나로 저장하고, `--from-literal`은 명령줄에 적은 `key=value`를 받는다.

---

**문제 2.** `env`로 사용하는 ConfigMap을 수정했는데 Deployment의 Pod가 여전히 옛 값을 본다. 어떻게 해야 하는가?

A) kubelet 동기화 주기가 지나 환경 변수가 갱신되기를 기다린다  
B) ConfigMap을 삭제한 다음 완전히 같은 이름과 내용으로 다시 만든다  
C) ConfigMap에 `immutable: true`를 넣어 Pod가 다시 읽게 한다  
D) Deployment에 `kubectl rollout restart`를 실행해 Pod를 교체한다  

**정답: D**  
해설: 환경 변수는 컨테이너가 시작될 때 정해지므로 새 Pod가 필요하다. 기다려서 갱신되는 것은 마운트 볼륨이고, ConfigMap을 다시 만들거나 고정해도 Pod는 재시작되지 않는다.

---

**문제 3.** Secret 매니페스트에 관한 설명으로 옳은 것은?

A) `stringData`에는 평문을 쓰며 저장할 때 `data`에 들어간다  
B) `data`에는 평문을 쓰며 API 서버가 클러스터 키로 암호화한다  
C) `stringData`의 값은 적용 전에 base64로 인코딩해야 한다  
D) `data`의 값은 저장할 때 해시 처리되어 이후에는 다시 읽을 수 없다  

**정답: A**  
해설: `stringData`는 쓰기 편의 필드이고 결과는 `data`에 base64로 남는다. `data`는 이미 base64여야 하며, 그 과정은 암호화도 해시도 아니다.

---

**문제 4.** Pod가 `CreateContainerConfigError` 상태에 머문다. 가장 유력한 원인은?

A) Pod가 받아 오는 레지스트리에 해당 이미지 태그가 없다  
B) 컨테이너 프로세스가 시작 직후 종료된다  
C) `configMapKeyRef`가 존재하지 않는 키를 가리킨다  
D) Pod의 요청량을 수용할 메모리가 있는 노드가 없다  

**정답: C**  
해설: 필수 env 참조가 없으면 kubelet이 컨테이너 설정을 만들 수 없다. 잘못된 이미지는 `ImagePullBackOff`, 종료되는 프로세스는 `CrashLoopBackOff`, 메모리 부족은 `Pending`이 된다.

---

**문제 5.** `/etc/nginx/conf.d`의 기존 파일을 가리지 않고 설정 파일 하나를 추가해야 한다. 어떤 방법이 맞는가?

A) ConfigMap을 `/etc/nginx/conf.d` 디렉터리에 마운트하고 `items`에 필요한 키 하나만 나열한다  
B) 파일 전체 경로에 마운트하면서 `subPath`에 파일 이름을 지정한다  
C) ConfigMap을 `envFrom`으로 불러와 nginx가 변수를 읽게 한다  
D) ConfigMap을 `/etc/nginx`에 `defaultMode: 0644`로 마운트한다  

**정답: B**  
해설: `subPath`는 기존 디렉터리에 파일 하나만 넣는다. 디렉터리 마운트는 `items`를 써도 이미지의 파일을 가린다. 대신 `subPath` 파일은 ConfigMap이 바뀌어도 갱신되지 않는다.
