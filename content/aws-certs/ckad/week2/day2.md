<!-- layout: steps -->
# Day 2 - Helm과 Kustomize

오늘은 Helm 릴리스를 설치·업그레이드·롤백하는 법과, 템플릿 없이 YAML 을 덧입히는 Kustomize 를 비교한다.

## Helm 기본

| 용어 | 뜻 |
|---|---|
| 차트 | 템플릿과 기본값의 묶음 |
| 리포지토리 | 차트가 게시되는 곳 |
| 릴리스 | 네임스페이스에 설치된 차트 인스턴스 하나 |
| 리비전 | 번호가 붙은 릴리스의 상태 |

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm search repo nginx
helm search repo nginx --versions
helm show values bitnami/nginx > values.yaml
helm install my-web bitnami/nginx -n web --create-namespace --set replicaCount=2
helm list -n web
helm list -A
```

## 릴리스 변경과 삭제

```bash
helm upgrade my-web bitnami/nginx -n web --reuse-values --set replicaCount=3
helm upgrade --install my-web bitnami/nginx -n web -f values.yaml
helm history my-web -n web
helm rollback my-web 1 -n web
helm get values my-web -n web
helm get manifest my-web -n web
helm uninstall my-web -n web
```

| 할 일 | 명령 |
|---|---|
| 특정 차트 버전 설치 | `--version X.Y.Z` 추가 |
| 설치 없이 렌더링된 YAML 보기 | `helm template 이름 차트` |
| 차트 파일 받기 | `helm pull 차트 --untar` |
| 덮어쓴 설정 보기 | `helm get values 릴리스` |

- 새 `--set`·`-f`를 주는 `helm upgrade`는 `--reuse-values`를 붙이지 않으면 이전에 덮어쓴 값을 유지하지 않는다.
- `rollback`은 예전 리비전을 복사한 새 리비전을 만든다.
- 릴리스는 네임스페이스에 속한다. 안 보이면 `helm list -A`를 실행한다.

```demo
helm-revision-ckad
```

```check
q: helm rollback my-web 1 을 실행하면 리비전 번호는?
- 리비전 번호가 1로 돌아간다
+ 리비전 1을 복사한 새 리비전이 생긴다
- 리비전 2가 지워진다
why: rollback 도 기록을 쌓습니다.
```

## Kustomize 기본

```text
app/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  overlays/
    prod/
      kustomization.yaml
      replicas.yaml
```

`base/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
- service.yaml
```

`overlays/prod/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
namespace: prod
namePrefix: prod-
labels:
- pairs:
    env: prod
images:
- name: nginx
  newTag: "1.29"
replicas:
- name: web
  count: 3
configMapGenerator:
- name: app-config
  literals:
  - LOG_LEVEL=warn
patches:
- path: replicas.yaml
```

| 필드 | 효과 |
|---|---|
| `resources` | 포함할 파일이나 디렉터리 |
| `namespace`, `namePrefix`, `nameSuffix` | 모든 객체의 메타데이터를 바꿈 |
| `images` | 이미지 이름이나 태그 변경 |
| `replicas` | 객체 이름으로 복제본 수 변경 |
| `configMapGenerator`, `secretGenerator` | 내용 해시가 이름에 붙는 객체 생성 |
| `patches` | strategic merge 또는 JSON 6902 패치 |

- 내용이 바뀌면 해시 접미사가 바뀌어, 참조하는 Pod의 롤아웃이 일어난다.
- `commonLabels`는 deprecated이며 `labels`를 쓴다. `labels`는 기본적으로 셀렉터에는 레이블을 넣지 않는다.

```bash
kubectl kustomize overlays/prod
kubectl apply -k overlays/prod
kubectl delete -k overlays/prod
```

## Helm과 Kustomize 비교

| 질문 | Helm | Kustomize |
|---|---|---|
| 방식 | 값을 채우는 템플릿 | 순수 YAML 위의 패치 |
| 릴리스 기록 | 있음 | 없음 |
| kubectl 내장 | 아니오 | 예 |

```demo
helm-vs-kustomize-ckad
```

```check
q: helm upgrade 에 새 --set 만 주면 이전에 덮어쓴 값은?
- 항상 유지된다
+ --reuse-values 가 없으면 유지되지 않는다
- 자동으로 values 파일에 저장된다
why: 이전 값을 이어 쓰려면 --reuse-values 나 values 파일을 씁니다.
```

## 바꾸기 전에 살펴보기

```bash
helm list -A
helm status my-web -n web
helm get all my-web -n web
helm template my-web bitnami/nginx --set replicaCount=2 > rendered.yaml
helm install my-web bitnami/nginx -n web --dry-run=client
```

| 질문 | 명령 |
|---|---|
| 어떤 차트와 버전이 설치됐나? | `helm list -n NS` |
| 이 릴리스는 무엇을 덮어썼나? | `helm get values NAME -n NS` |
| 기본값까지 모든 값 | `helm get values NAME -n NS --all` |
| 설정된 리포지토리는? | `helm repo list` |

- 중첩 값은 점으로 적는다(`--set image.tag=1.29`). 목록은 인덱스를 쓴다(`--set ports[0]=80`).
- 긴 `--set` 연쇄보다 values 파일이 검토하기 쉽다.

## Kustomize 패치

strategic merge 패치는 객체를 지정하고 바뀌는 부분만 적는다.

```yaml
# overlays/prod/replicas.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: nginx
        resources:
          limits:
            memory: 256Mi
```

- 패치는 base 객체의 `kind`와 `name`이 일치해야 한다. 컨테이너 항목은 `name`으로 맞춘다.
- 빌드가 `no such file or directory`라고 하면 `resources`와 `patches`의 상대 경로를 확인한다.
- 적용하기 전에 `kubectl kustomize`를 먼저 실행해 출력을 읽는다.

## 패키징 과제의 시험 습관

- 입력하기 전에 릴리스 이름, 네임스페이스, 차트, 버전을 문제에서 확인한다.
- `helm repo list`에 없을 때만 리포지토리를 추가한다.
- 변경한 뒤에는 `helm list -n NS`와 `kubectl get pods -n NS`로 확인한다.
- Kustomize 과제에서 overlay 변경을 요구하면 base를 고치지 않는다.
- overlay에서 줄을 지워도 이미 적용된 객체는 삭제되지 않으므로 직접 지운다.

## 정리와 직접 해보기

- Helm은 차트를 이름 있는 릴리스로 설치하고, 되돌릴 수 있는 리비전 기록을 남긴다.
- 값은 `-f values.yaml`이나 `--set key=value`로 덮어쓰며, `--set`의 우선순위가 더 높다.
- Kustomize는 템플릿 없이 `kustomization.yaml`로 순수 YAML 위에 변경을 덧입힌다.
- `kubectl apply -k 디렉터리`는 적용하고, `kubectl kustomize 디렉터리`는 결과만 출력한다.
- 시험 중 `helm.sh/docs`와 `kubernetes.io/docs`를 열람할 수 있다.

<!-- more -->
### 실습 과제

참고 문서: `helm.sh/docs`, `kubernetes.io/docs`의 "Declarative Management of Kubernetes Objects Using Kustomize".

**과제 1.** `cache` 네임스페이스에 `bitnami/nginx`로 릴리스 `cache`를 복제본 2개로 설치한 뒤 3개로 업그레이드하라.

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami && helm repo update
helm install cache bitnami/nginx -n cache --create-namespace --set replicaCount=2
helm upgrade cache bitnami/nginx -n cache --reuse-values --set replicaCount=3
# 확인
helm history cache -n cache
kubectl get deploy -n cache
```

**과제 2.** 릴리스를 리비전 1로 롤백하라.

```bash
helm rollback cache 1 -n cache
helm get values cache -n cache
```

**과제 3.** base Deployment에 네임스페이스 `staging`과 이미지 태그 `1.29`를 적용하는 overlay를 만들고 적용하라.

```bash
mkdir -p overlays/staging
# resources: [../../base], namespace: staging, images: [{name: nginx, newTag: "1.29"}]로 kustomization.yaml 작성
kubectl create ns staging
kubectl kustomize overlays/staging     # 먼저 확인
kubectl apply -k overlays/staging
kubectl get deploy -n staging -o wide
```

**과제 4.** 차트를 설치하지 않고 파일로 렌더링한 뒤 출력 안의 Deployment 수를 세어라.

```bash
helm template demo bitnami/nginx --set replicaCount=4 > /tmp/demo.yaml
grep -c '^kind: Deployment' /tmp/demo.yaml
grep 'replicas:' /tmp/demo.yaml
helm list -A | grep demo || echo "not installed"
```

### 릴리스 문제 해결

| 증상 | 확인 |
|---|---|
| 설치 실패: 이름이 이미 사용 중 | `helm list -n NS`, 또는 `upgrade --install` |
| 설치 후 Pod가 준비되지 않음 | `helm status` 뒤 `kubectl describe pod` |
| 값이 반영되지 않음 | `helm show values`의 키 이름 |
| 네임스페이스가 다름 | 모든 명령에 `-n` 지정 |

- `helm install` 성공은 객체가 제출됐다는 뜻일 뿐이다. Pod는 직접 확인한다.

### 📖 용어

- **차트** : Kubernetes 템플릿과 기본값을 담은 Helm 패키지.
- **릴리스** : 고유한 이름과 기록을 가진 설치된 차트 인스턴스.
- **values** : 차트 템플릿을 채우는 설정값.
- **overlay** : 환경 하나에 맞게 base를 바꾸는 Kustomize 디렉터리.
- **base** : overlay들이 바탕으로 삼는 공통 매니페스트.
- **patch** : 선택한 필드만 바꾸는 부분 객체.
- **generator** : 리터럴이나 파일로 ConfigMap·Secret을 만드는 Kustomize 기능.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 설치하기 전에 차트의 설정 가능한 값을 보는 명령은?

A) `helm get values bitnami/nginx`  
B) `helm status bitnami/nginx`  
C) `helm show values bitnami/nginx`  
D) `helm list values bitnami/nginx`  

**정답: C**  
해설: `show values`는 차트의 기본값을 읽는다. `get values`는 설치된 릴리스에 쓴다.

---

**문제 2.** 릴리스 `api`가 리비전 3이고 리비전 3이 고장 났다. 리비전 2로 돌아가려면?

A) `helm rollback api 2`  
B) `helm undo api --to-revision=2`  
C) `kubectl rollout undo release/api`  
D) `helm upgrade api --revision 2`  

**정답: A**  
해설: `helm rollback 릴리스 리비전`은 그 상태를 새 리비전으로 복원한다.

---

**문제 3.** Kustomize 디렉터리 `./prod`를 적용하는 명령은?

A) `kubectl apply -f ./prod`  
B) `kubectl kustomize apply ./prod`  
C) `kustomize install ./prod`  
D) `kubectl apply -k ./prod`  

**정답: D**  
해설: `-k`는 Kustomization을 빌드해 적용한다. `-f`는 파일들을 일반 매니페스트로 취급한다.

---

**문제 4.** `configMapGenerator`가 ConfigMap 이름에 해시를 붙이는 이유는?

A) 데이터를 암호화하려고  
B) 내용이 바뀌면 새 이름이 되어 롤아웃이 일어나게 하려고  
C) etcd에서 ConfigMap을 불변으로 만들어 이후 누구도 데이터를 고치지 못하게 하려고  
D) 두 네임스페이스가 공유하게 하려고  

**정답: B**  
해설: 참조가 새 이름으로 바뀌므로, 내용이 변하면 그것을 쓰는 Pod가 교체된다.

---

**문제 5.** `helm list`에 아무것도 없지만 `ops` 네임스페이스에 릴리스를 설치한 것은 확실하다. 무엇을 실행해야 하는가?

A) `helm repo list`  
B) `helm search repo ops`  
C) `helm list -n ops`  
D) `helm history --all`  

**정답: C**  
해설: 릴리스는 네임스페이스에 속하며, `-n`이나 `-A` 없이는 현재 네임스페이스만 본다.
