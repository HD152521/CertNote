<!-- layout: steps -->
# Day 1 - Helm과 Kustomize로 클러스터 컴포넌트 설치하기

오늘은 Helm으로 차트를 설치·롤백하고, Kustomize로 내 YAML을 환경별로 바꾸는 법을 본다.

## 1. Helm 용어

| 용어 | 뜻 |
|---|---|
| 차트 | 템플릿, 기본값, 메타데이터를 묶은 패키지 |
| 저장소 | 차트를 보관하는 서버나 OCI 레지스트리 |
| 릴리스 | 네임스페이스에 설치한 차트 하나 |
| 리비전 | 릴리스의 버전 번호. 업그레이드·롤백마다 증가 |

![Helm 릴리스 흐름과 Kustomize 오버레이 흐름을 비교한 그림](/diagrams/cka-w2-helm-kustomize.svg)

## 2. Helm 명령과 값

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm repo update
helm search repo podinfo --versions

helm show values podinfo/podinfo > values.yaml
helm install web podinfo/podinfo -n web --create-namespace --version <chart-version> -f values.yaml
helm upgrade web podinfo/podinfo -n web --set replicaCount=3 --reuse-values

helm list -A
helm status web -n web
helm get values web -n web
helm get manifest web -n web
helm history web -n web
helm rollback web 1 -n web
helm uninstall web -n web
```

- `--set`이 `-f` 파일보다 우선하고, `-f`끼리는 뒤의 파일이 우선한다.
- `helm upgrade --install`은 릴리스가 없으면 설치한다.
- 새 값을 주면서 업그레이드할 때 `--reuse-values`를 쓰지 않으면 기존 덮어쓰기 값을 다시 넘긴다.
- `--version`은 앱 버전이 아니라 **차트** 버전이다.

```bash
helm template web podinfo/podinfo -n web -f values.yaml > web.yaml
```

`helm template`은 로컬에서 렌더링하며 서버 검증을 하지 않는다. "CRD는 설치하지 마라" 같은 작업은 차트 값의 CRD 스위치를 확인하거나 `helm install --skip-crds`를 쓴다.

```demo
helm-values-cka
```

```check
q: 같은 키를 -f 파일과 --set에 다르게 주면?
- 파일 값
+ --set 값
- 오류
why: --set의 우선순위가 가장 높습니다.
```

<!-- more -->
실패한 변경을 자동으로 되돌리려면 Helm 4는 `--rollback-on-failure`(Helm 3의 `--atomic`)를 쓴다. 시험 호스트에서는 `helm version`부터 확인한다.

```text
mychart/
  Chart.yaml        # 이름, 차트 버전, appVersion
  values.yaml       # 기본값
  templates/        # 템플릿 식이 들어간 매니페스트
  crds/             # 템플릿보다 먼저 설치되는 CRD
```

| 출처 | 우선순위 |
|---|---|
| 차트 `values.yaml` | 가장 낮음 |
| `-f first.yaml` | 차트 기본값을 덮어씀 |
| `-f second.yaml` | 첫 파일을 덮어씀 |
| `--set key=value` | 가장 높음 |

중첩 키는 점으로 쓴다. 예: `--set resources.limits.cpu=200m`.

```bash
helm get values web -n web -o yaml > current-values.yaml
```
<!-- /more -->

## 3. 실패한 릴리스 확인

```bash
helm list -n web                    # STATUS 열 확인(failed, pending)
helm status web -n web
helm history web -n web
kubectl -n web get events --sort-by=.metadata.creationTimestamp
helm upgrade web podinfo/podinfo -n web --dry-run=client
```

"release not found"는 대개 네임스페이스가 틀린 것이다. `helm list -A`로 확인한다.

```demo
helm-release-cka
```

```check
q: "release not found"가 나오면 먼저?
+ helm list -A로 네임스페이스 확인
- 저장소 삭제
- kubelet 재시작
why: 대개 네임스페이스가 틀린 것입니다.
```

## 4. Kustomize 구조

```text
app/
  base/
    deployment.yaml
    kustomization.yaml
  overlays/prod/
    kustomization.yaml
```

`base/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
configMapGenerator:
- name: app-config
  literals:
  - MODE=base
```

`overlays/prod/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
namePrefix: prod-
resources:
- ../../base
images:
- name: nginx
  newTag: "1.29"
replicas:
- name: web
  count: 4
patches:
- target:
    kind: Deployment
    name: web
  patch: |-
    - op: add
      path: /spec/template/spec/containers/0/env
      value:
      - name: TIER
        value: production
```

```demo
kustomize-overlay-cka
```

<!-- more -->
JSON 6902 연산 외에 부분 매니페스트도 패치가 된다. Kustomize는 컨테이너를 이름으로 병합한다.

```yaml
# patch-resources.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  template:
    spec:
      containers:
      - name: nginx
        resources:
          limits:
            memory: 128Mi
```

```yaml
patches:
- path: patch-resources.yaml
```

패치는 **base**의 이름을 가리키고, `namePrefix`는 결과에 적용된다.
<!-- /more -->

## 5. 알아둘 필드

| 필드 | 효과 |
|---|---|
| `resources` | 포함할 파일·디렉터리 |
| `namespace`, `namePrefix`, `nameSuffix` | 전체 이름 변경·네임스페이스 지정 |
| `labels`의 `pairs` | 레이블 추가. `includeSelectors: true`일 때만 셀렉터에도 적용 |
| `images` | 이미지 이름·태그·다이제스트 변경 |
| `replicas` | 리소스 이름으로 복제본 수 변경 |
| `patches` | 전략적 병합 또는 JSON 6902 패치 |
| `configMapGenerator`, `secretGenerator` | 내용 해시 접미사가 붙은 객체 생성 |

해시 접미사 덕분에 내용이 바뀐 ConfigMap은 새 객체가 되고, 이를 참조하는 Deployment가 롤아웃된다. `generatorOptions.disableNameSuffixHash: true`로 끌 수 있다.

```bash
kubectl kustomize overlays/prod
kubectl diff -k overlays/prod
kubectl apply -k overlays/prod
kubectl delete -k overlays/prod
```

## 6. 무엇을 고를까

| 필요 | 도구 |
|---|---|
| 옵션이 많은 외부 소프트웨어 설치 | Helm |
| 내 YAML을 환경별로 조정 | Kustomize |
| 릴리스 이력과 롤백 | Helm |

| 문제 표현 | 접근 |
|---|---|
| "저장소를 추가하고 X 버전 설치" | `helm repo add`, `helm repo update`, `helm install --version` |
| "설정을 유지한 채 업그레이드" | `helm get values`로 확인 후 `helm upgrade --reuse-values` |
| "렌더링한 매니페스트를 파일로 저장" | `helm template ... > file.yaml` |
| "옛 차트를 쓰는 릴리스 찾기" | `helm list -A`의 CHART 열 확인 |
| "오버레이에서만 이미지 변경" | `images` 항목 추가 후 `kubectl kustomize`로 확인 |

문제의 네임스페이스를 항상 확인한다. 다른 네임스페이스에 설치하면 채점에서 찾지 못한다.

```check
q: 템플릿 없이 내 YAML을 환경별로 조정하려면?
- Helm
+ Kustomize
- kubeadm
why: Kustomize는 순수 YAML에 오버레이를 덧입힙니다.
```

<!-- more -->
허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| 릴리스 설치·업그레이드·롤백 | helm.sh: Using Helm |
| Helm 명령의 플래그 | helm.sh: Helm commands |
| base와 overlay 구조 | kustomization |
| ConfigMap·Secret 생성 | configMapGenerator |
| Deployment 패치 | kustomize patches |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.
<!-- /more -->

## 정리와 직접 해보기

- **Helm**은 값을 바꿀 수 있는 **차트**를 이름 있는 **릴리스**로 설치하고, 리비전 이력으로 롤백한다.
- **Kustomize**는 템플릿 없이 순수 YAML 위에 **오버레이**를 덧입히며 kubectl에 내장돼 있다(`-k`).
- 값을 덮어쓰기 전에 `helm show values`로 차트 설정을 읽고, `-f`나 `--set`으로 바꾼다.
- 적용 전에 미리 본다: `helm template`, `kubectl kustomize`, `kubectl diff -k`.
- 시험에서 `helm.sh/docs`와 `kubernetes.io/docs`를 열 수 있다.

<!-- more -->
참고 문서: `helm.sh/docs`(Using Helm), "Declarative Management of Kubernetes Objects Using Kustomize".

### 과제 1: 값을 덮어써서 차트 설치

`podinfo/podinfo`를 네임스페이스 `web`에 릴리스 `web`, 복제본 2개로 설치한다.

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo && helm repo update
helm install web podinfo/podinfo -n web --create-namespace --set replicaCount=2
```

확인:

```bash
helm list -n web && kubectl -n web get deploy
```

### 과제 2: 업그레이드와 롤백

```bash
helm upgrade web podinfo/podinfo -n web --set replicaCount=3
helm history web -n web
helm rollback web 1 -n web
```

확인(이력에 1번의 복사본인 3번 리비전이 생긴다):

```bash
helm history web -n web && kubectl -n web get deploy
```

### 과제 3: 오버레이 적용

`overlays/prod`를 적용하고 이미지 태그를 확인한다. base에는 컨테이너 이름이 `nginx`인 Deployment `web`이 있다고 가정한다.

```bash
kubectl create namespace prod
kubectl apply -k app/overlays/prod
```

확인:

```bash
kubectl -n prod get deploy prod-web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

- **차트** : Kubernetes 템플릿 묶음 패키지.
- **릴리스** : 차트를 설치해 실행 중인 단위.
- **values** : 차트 템플릿을 채우는 설정값.
- **base** : 오버레이의 바탕이 되는 공통 YAML.
- **overlay** : 환경별로 base를 바꾸는 디렉터리.
- **patch** : 기존 객체 정의에 적용하는 부분 변경.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 설치 전에 차트에서 바꿀 수 있는 설정을 보는 명령은?

A) `helm get values <release>`  
B) `helm show values <chart>`  
C) `helm status <release>`  
D) `helm history <release>`  

**정답: B**  
해설: `show values`는 차트의 기본 values 파일을 출력한다. 나머지는 이미 설치된 릴리스가 있어야 한다.

---

**문제 2.** Helm 업그레이드 후 애플리케이션이 망가졌다. 이전 리비전으로 되돌리는 명령은?

A) `helm uninstall web`  
B) `helm repo update`  
C) `helm rollback web <revision>`  
D) `helm template web --previous`  

**정답: C**  
해설: `rollback`은 이력의 이전 리비전을 새 리비전으로 적용한다. uninstall은 복구가 아니라 릴리스 삭제다.

---

**문제 3.** `kustomization.yaml`이 있는 디렉터리를 적용하는 방법은?

A) `kubectl apply -f ./overlay --kustomize-only`  
B) `helm install overlay ./overlay`  
C) `kubectl create --overlay ./overlay`  
D) `kubectl apply -k ./overlay`  

**정답: D**  
해설: `-k`는 kustomization을 빌드해 결과를 적용한다. Helm은 차트를 기대하며 kustomization 디렉터리를 받지 않는다.

---

**문제 4.** 프로덕션 오버레이에서 base를 고치지 않고 이미지 태그만 바꾸려면?

A) `images` 필드의 `newTag`  
B) 태그를 넣은 `namePrefix` 필드  
C) `image:tag`를 넣은 `resources` 필드  
D) `version`을 넣은 `labels` 필드  

**정답: A**  
해설: `images`는 빌드할 때 이미지 이름·태그·다이제스트를 바꾼다. 레이블과 이름 접두사는 받아 오는 이미지를 바꾸지 않는다.

---

**문제 5.** Kustomize가 생성한 ConfigMap 이름에 해시를 붙이는 이유는?

A) 저장 데이터를 암호화하려고  
B) ConfigMap을 etcd에 저장하지 않으려고  
C) 내용이 바뀌면 새 이름이 되어 롤아웃이 일어나게 하려고  
D) Helm이 ConfigMap을 관리할 수 있게 하려고  

**정답: C**  
해설: 참조가 새 이름으로 바뀌면서 Pod 템플릿이 달라져 워크로드가 롤아웃된다. 해시는 암호화 기능이 아니다.
