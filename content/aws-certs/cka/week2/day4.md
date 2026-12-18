<!-- layout: steps -->
# Day 4 - ConfigMap과 Secret

오늘은 ConfigMap과 Secret을 만들고 Pod에 넣는 방법, 그리고 갱신과 보호를 본다.

## 1. ConfigMap과 Secret 만들기

```bash
kubectl create configmap app-config --from-literal=LOG_LEVEL=info --from-literal=MODE=prod
kubectl create configmap nginx-conf --from-file=default.conf
kubectl create configmap app-env --from-env-file=app.env
```

- `--from-file`은 파일 이름을 키로 파일당 키 하나를 만든다.
- `--from-env-file`은 줄마다 키를 만든다.

```bash
kubectl create secret generic db --from-literal=username=app --from-literal=password='S3cr3t!'
kubectl create secret tls web-tls --cert=tls.crt --key=tls.key
kubectl create secret docker-registry regcred --docker-server=registry.example.com \
  --docker-username=u --docker-password=p
```

| 타입 | 용도 |
|---|---|
| `Opaque` | 임의 데이터(`generic`의 기본) |
| `kubernetes.io/tls` | 인증서와 키 |
| `kubernetes.io/dockerconfigjson` | `imagePullSecrets`용 레지스트리 자격 증명 |
| `kubernetes.io/basic-auth`, `kubernetes.io/ssh-auth` | 로그인·SSH 자격 증명 |

<!-- more -->
YAML에서 `data`는 base64가 필요하고 `stringData`는 평문을 받는다.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: db
type: Opaque
stringData:
  password: S3cr3t!
```

```bash
echo -n 'S3cr3t!' | base64            # -n이 없으면 개행까지 인코딩된다
kubectl get secret db -o jsonpath='{.data.password}' | base64 -d
```
<!-- /more -->

## 2. 환경 변수로 쓰기

```yaml
spec:
  containers:
  - name: app
    image: nginx:1.29
    env:
    - name: DB_PASSWORD
      valueFrom:
        secretKeyRef:
          name: db
          key: password
    - name: LOG_LEVEL
      valueFrom:
        configMapKeyRef:
          name: app-config
          key: LOG_LEVEL
    envFrom:
    - configMapRef:
        name: app-config
```

<!-- more -->
```yaml
containers:
- name: app
  image: busybox
  command: ["sh", "-c"]
  args: ["echo level=$(LOG_LEVEL); sleep 3600"]
  env:
  - name: LOG_LEVEL
    valueFrom:
      configMapKeyRef:
        name: app-config
        key: LOG_LEVEL
```
<!-- /more -->

## 3. 볼륨으로 쓰기

```yaml
spec:
  containers:
  - name: app
    image: nginx:1.29
    volumeMounts:
    - name: conf
      mountPath: /etc/nginx/conf.d
    - name: creds
      mountPath: /etc/creds
      readOnly: true
  volumes:
  - name: conf
    configMap:
      name: nginx-conf
  - name: creds
    secret:
      secretName: db
      defaultMode: 0400
```

- 필드 이름이 다르다: `configMap.name`과 `secret.secretName`.
- 볼륨 마운트는 디렉터리의 기존 파일을 가린다. 파일 하나만 더하려면 `subPath`를 쓰되 자동 갱신을 포기해야 한다.
- Secret 볼륨은 노드에서 메모리(`tmpfs`)에 보관된다.
- `items`로 키와 파일 경로를 고르고, `optional: true`로 객체가 없어도 허용한다.

```check
q: Secret 볼륨에서 객체 이름을 적는 필드는?
- secret.name
+ secret.secretName
- configMap.name
why: configMap.name과 이름이 다릅니다.
```

<!-- more -->
```yaml
volumes:
- name: conf
  configMap:
    name: app-config
    items:
    - key: MODE
      path: settings/mode
```

지정한 키만 투영되며 여기서는 마운트 경로 아래 `settings/mode`가 된다.
<!-- /more -->

## 4. 바꾸면 반영될까

| 사용 방식 | 객체가 바뀐 뒤 |
|---|---|
| 볼륨(`subPath` 없음) | 파일이 결국 갱신된다 |
| `subPath` 마운트 | 갱신되지 않는다 |
| 환경 변수 | 갱신되지 않는다. Pod를 재시작해야 한다 |

```bash
kubectl rollout restart deployment/web
```

`immutable: true`는 이후 변경을 막고 API 서버 부하를 줄인다. 되돌릴 수 없으므로 객체를 삭제 후 다시 만들고 Pod도 다시 만든다.

```demo
config-update-cka
```

```check
q: 환경 변수로 받은 ConfigMap 값을 바꾸면?
- 곧 갱신된다
+ Pod를 재시작해야 반영된다
- Pod가 삭제된다
why: 환경 변수는 시작할 때 한 번 읽습니다.
```

## 5. Secret 보호

- 저장 시 암호화를 켠다.
- Secret의 `get`, `list`, `watch`를 RBAC로 제한한다.
- 네임스페이스에 Pod를 만들 수 있는 사람은 그곳의 Secret을 읽을 수 있다.
- 비공개 이미지는 Pod나 ServiceAccount의 `imagePullSecrets`로 받는다.

```demo
secret-storage-cka
```

```check
q: Secret의 base64는?
- 암호화다
+ 인코딩일 뿐이다
- 해시다
why: 누구나 디코딩할 수 있습니다.
```

<!-- more -->
API 서버는 `--encryption-provider-config`로 `EncryptionConfiguration` 파일을 읽는다. 첫 번째 provider가 새 쓰기를 암호화하고, 끝의 `identity`는 예전 평문 데이터를 읽게 해 준다.

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
- resources: ["secrets"]
  providers:
  - secretbox:
      keys:
      - name: key1
        secret: <base64 32-byte key>
  - identity: {}
```

기존 Secret은 다시 써야 암호화된다.

```bash
kubectl get secrets -A -o json | kubectl replace -f -
```
<!-- /more -->

## 6. 비공개 레지스트리

```yaml
spec:
  imagePullSecrets:
  - name: regcred
  containers:
  - name: app
    image: registry.example.com/team/app:1.0
```

```bash
kubectl patch serviceaccount default -p '{"imagePullSecrets":[{"name":"regcred"}]}'
```

Secret은 Pod와 같은 네임스페이스에 있어야 한다.

## 7. 트러블슈팅

| 상태 | 가능한 원인 |
|---|---|
| `CreateContainerConfigError` | 환경 변수가 참조하는 키나 객체가 없음 |
| `ContainerCreating`이 오래 지속 | 볼륨의 ConfigMap·Secret이 없음. 이벤트 확인 |

```bash
kubectl describe configmap app-config
kubectl get secret db -o yaml
kubectl describe secret db                 # 값이 아니라 키 이름과 크기를 보여 준다
kubectl exec <pod> -- env | grep LOG_
kubectl exec <pod> -- ls -l /etc/creds
kubectl get events --field-selector involvedObject.name=<pod>
```

- ConfigMap·Secret은 사용하는 Pod와 **같은 네임스페이스**에 있어야 한다.
- Pod의 환경 변수 정의는 그 자리에서 수정할 수 없다. Deployment 템플릿을 바꾸거나 단독 Pod는 삭제 후 다시 만든다.
- Secret 매니페스트를 버전 관리에 올리지 않는다. base64는 누구에게나 값을 드러낸다.

<!-- more -->
허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| Pod에서 ConfigMap 사용 | configure pod configmap |
| Pod에서 Secret 사용 | distribute credentials secure |
| Secret 타입 | secrets |
| 비공개 레지스트리에서 받기 | pull image private registry |
| etcd의 Secret 암호화 | encrypt data at rest |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.
<!-- /more -->

## 정리와 직접 해보기

- **ConfigMap**은 민감하지 않은 설정, **Secret**은 민감한 값을 담는다. 둘 다 1MiB 제한이 있고 네임스페이스에 속한다.
- 환경 변수, 명령 인자, 마운트한 파일로 사용한다.
- 마운트한 볼륨은 결국 갱신되지만 **환경 변수와 `subPath` 마운트는 갱신되지 않는다**.
- Secret 값은 **암호화가 아니라 base64 인코딩**이다. 저장 시 암호화를 설정하지 않으면 etcd에 평문으로 저장된다.
- 필수(optional이 아닌) ConfigMap·Secret이 없으면 컨테이너가 시작하지 않는다.

<!-- more -->
참고 문서: "ConfigMaps", "Secrets", "Configure a Pod to Use a ConfigMap".

### 과제 1: ConfigMap을 환경 변수로 주입

```bash
kubectl create configmap web-env --from-literal=COLOR=blue
kubectl run probe --image=busybox --dry-run=client -o yaml -- sleep 3600 > probe.yaml
# 컨테이너에 envFrom: [configMapRef: {name: web-env}] 를 추가한 뒤
kubectl apply -f probe.yaml
```

확인:

```bash
kubectl exec probe -- printenv COLOR
```

### 과제 2: Secret을 파일로 마운트

`token=abc123`인 Secret `api`를 만들어 Pod의 `/etc/api`에 마운트한다.

```bash
kubectl create secret generic api --from-literal=token=abc123
# Pod YAML에 secret 볼륨(secretName: api)과 /etc/api volumeMount를 추가한다
```

확인:

```bash
kubectl exec <pod> -- cat /etc/api/token
```

### 과제 3: TLS Secret 만들기

```bash
openssl req -x509 -nodes -days 1 -newkey rsa:2048 -keyout tls.key -out tls.crt -subj /CN=web.example.com
kubectl create secret tls web-tls --cert=tls.crt --key=tls.key
```

확인:

```bash
kubectl get secret web-tls -o jsonpath='{.type}'
```

- **ConfigMap** : 민감하지 않은 키-값 설정을 담는 객체.
- **Secret** : 비밀번호·키 같은 민감한 데이터를 담는 객체.
- **base64** : 누구나 되돌릴 수 있는 문자 인코딩.
- **subPath** : 볼륨의 파일이나 하위 디렉터리 하나만 마운트하는 방식.
- **immutable** : 데이터를 더는 바꿀 수 없게 한 상태.
- **저장 시 암호화** : etcd에 저장하기 전에 데이터를 암호화하는 것.
<!-- /more -->

## 📝 연습 문제

**문제 1.** `envFrom`으로 쓰는 ConfigMap을 수정했는데 애플리케이션에는 예전 값이 보인다. 해야 할 일은?

A) kubelet 동기화 주기를 기다린다  
B) `kubectl rollout restart` 등으로 Pod를 재시작한다  
C) 네임스페이스를 다시 만든다  
D) ConfigMap에 `kubectl apply`를 다시 실행한다  

**정답: B**  
해설: 환경 변수는 컨테이너 시작 시점에 고정된다. 새로 뜬 컨테이너만 바뀐 값을 본다.

---

**문제 2.** Secret에 대한 설명으로 옳은 것은?

A) etcd에서 기본적으로 암호화된다  
B) base64 인코딩이 RBAC 사용자의 읽기를 막는다  
C) 노드 메모리에만 저장된다  
D) 저장 시 암호화가 없으면 etcd에 암호화되지 않은 채 있다  

**정답: D**  
해설: base64는 인코딩일 뿐이다. 보호는 저장 시 암호화와 엄격한 RBAC에서 나온다.

---

**문제 3.** Secret `db`를 마운트하는 볼륨 정의는?

A) `secret: {secretName: db}`  
B) `secret: {name: db}`  
C) `secretRef: {secretName: db}`  
D) `configMap: {secret: db}`  

**정답: A**  
해설: Secret 볼륨은 `secretName`을, ConfigMap 볼륨은 `name`을 쓴다.

---

**문제 4.** Pod가 `CreateContainerConfigError`다. 가장 알맞은 원인은?

A) 이미지 태그가 존재하지 않는다  
B) 노드에 여유 CPU가 없다  
C) 환경 변수가 Secret에 없는 키를 참조한다  
D) readiness 프로브가 실패한다  

**정답: C**  
해설: 참조한 키가 없으면 kubelet이 컨테이너 설정을 만들 수 없다. 잘못된 태그는 이미지 풀 오류가 되고, 프로브 실패는 컨테이너가 실행 중인 상태다.

---

**문제 5.** 직접 인코딩하지 않고 Secret 매니페스트에 평문 비밀번호를 쓰려면?

A) `data` 아래에 넣는다  
B) `binaryData` 아래에 넣는다  
C) `stringData` 아래에 넣는다  
D) `metadata.annotations`에 넣는다  

**정답: C**  
해설: `stringData`는 평문을 받고 API 서버가 base64로 바꿔 `data`에 합친다.
