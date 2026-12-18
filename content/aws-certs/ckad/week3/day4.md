<!-- layout: steps -->
# Day 4 - 커스텀 리소스와 Operator

오늘은 클러스터에 새 리소스 타입을 더하는 CRD와, 그것을 움직이는 Operator를 본다.

## 1. 설치된 것 확인하기

```bash
kubectl get crd
kubectl api-resources --api-group=stable.example.com
kubectl explain crontabs.spec
kubectl describe crd crontabs.stable.example.com
```

- `kubectl api-resources`는 short name, API 그룹, 네임스페이스 여부, kind를 보여 준다.
- `kubectl explain`은 CRD의 스키마를 읽으므로 설정 가능한 필드가 나온다.
- 이후 커스텀 리소스는 내장 리소스처럼 `get`, `describe`, `edit`, `delete`, RBAC를 적용한다.

## 2. CRD 구조

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: crontabs.stable.example.com   # <plural>.<group>
spec:
  group: stable.example.com
  scope: Namespaced                   # 또는 Cluster
  names:
    plural: crontabs
    singular: crontab
    kind: CronTab
    shortNames: ["ct"]
  versions:
  - name: v1
    served: true
    storage: true
    schema:
      openAPIV3Schema:
        type: object
        properties:
          spec:
            type: object
            required: ["cronSpec"]
            properties:
              cronSpec:
                type: string
              replicas:
                type: integer
                minimum: 1
                default: 1
    additionalPrinterColumns:
    - name: Schedule
      type: string
      jsonPath: .spec.cronSpec
```

| 필드 | 규칙 |
|---|---|
| `metadata.name` | `<plural>.<group>`과 같아야 한다 |
| `versions[].served` | 해당 버전을 API가 제공하는지 여부 |
| `versions[].storage` | 정확히 한 버전만 `true` |
| `versions[].schema` | 객체를 검증하는 구조적 OpenAPI v3 스키마 |
| `additionalPrinterColumns` | `kubectl get`에 추가되는 열 |
| `subresources` | 버전별 선택 항목인 `status`, `scale` 엔드포인트 |

```check
q: storage: true인 버전은 몇 개여야 하나?
+ 정확히 하나
- -served 버전 모두
- -0개도 된다
why: etcd에 저장되는 버전은 하나입니다.
```

## 3. 커스텀 리소스

```yaml
apiVersion: stable.example.com/v1     # CRD의 group/version
kind: CronTab
metadata:
  name: nightly
spec:
  cronSpec: "0 2 * * *"
```

- 스키마에 선언하지 않은 필드는 `kubectl`의 기본 strict 검증에서 거부된다.
- `replicas: 0`처럼 스키마를 어기면 API 서버가 거부한다.
- 스키마의 `default`는 필드를 생략했을 때 채워진다.

## 4. Operator

| 구성 | 역할 |
|---|---|
| CRD | 어휘, 예: `Database` |
| 커스텀 리소스 | 원하는 상태 |
| 컨트롤러 | 보통 Deployment이며 실제 상태를 원하는 상태에 맞춘다 |
| RBAC | 컨트롤러의 ServiceAccount에 필요한 권한 |

- 설치는 대개 이 네 가지를 담은 매니페스트나 Helm 차트로 한다.
- 커스텀 리소스는 생성됐는데 아무 일도 없으면 컨트롤러 Pod 실행 여부와 로그를 확인한다.
- CRD를 삭제하면 그 타입의 커스텀 리소스가 모두 삭제된다. 파괴적 작업으로 다룬다.

| 증상 | 확인 |
|---|---|
| `no matches for kind` | CRD 미설치 또는 잘못된 `apiVersion` |
| 객체는 생성, 효과 없음 | 컨트롤러 Deployment와 로그, 객체의 `status`와 이벤트 |
| 컨트롤러의 `forbidden` | 해당 ServiceAccount의 RoleBinding |

```demo
operator-loop-ckad
```

```check
q: CRD를 삭제하면 그 타입의 커스텀 리소스는?
- -남는다
+ 모두 삭제된다
- -ConfigMap이 된다
why: 파괴적 작업으로 다룹니다.
```

## 5. status, scale, 권한

```yaml
    subresources:
      status: {}
      scale:
        specReplicasPath: .spec.replicas
        statusReplicasPath: .status.replicas
```

- `status`를 켜면 본 리소스 업데이트에서 `status` 변경은 무시되고, 컨트롤러는 전용 엔드포인트로 status를 쓴다.
- `scale`을 켜면 커스텀 리소스에 `kubectl scale crontab nightly --replicas=3`이 동작한다.
- 이 경로들이 쓰는 `status.replicas` 같은 필드는 `openAPIV3Schema`에도 선언해야 한다. 선언하지 않은 필드는 잘려 나가며(pruning), 위 예제 스키마에는 `spec`만 있다.
- RBAC는 커스텀 리소스를 다른 리소스와 똑같이 다룬다. `apiGroups`에는 CRD의 그룹, `resources`에는 plural을 쓴다.

```bash
kubectl create role cron-view --verb=get,list --resource=crontabs.stable.example.com
kubectl get crd crontabs.stable.example.com -o jsonpath='{.spec.versions[*].name}'
```

## 6. Terminating에 멈춘 객체

- 커스텀 리소스는 `metadata.finalizers`에 finalizer를 가질 수 있다. 컨트롤러가 정리를 마친 뒤 제거한다.
- 컨트롤러가 사라졌다면 삭제가 끝없이 대기한다. finalizer를 손으로 지우면 정리 작업이 생략되므로 컨트롤러부터 확인한다.

```demo
finalizer-ckad
```

## 정리와 직접 해보기

- CustomResourceDefinition(CRD)은 API에 새 리소스 타입을 추가한다. 그 타입의 객체가 커스텀 리소스다.
- CRD는 데이터만 저장한다. 동작은 그 객체를 감시하는 컨트롤러가 만든다.
- Operator는 커스텀 리소스와 컨트롤러로 애플리케이션 운영 방법을 코드화한 것이다.
- CKAD는 컨트롤러 작성보다 기존 CRD를 찾고 읽고 사용하는 능력을 본다.
- 모르는 타입은 `kubectl api-resources`와 `kubectl explain`으로 가장 빨리 파악한다.

<!-- more -->
### 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/

### 과제 1 — 타입 정의

문자열 필드 `spec.source`를 가진 네임스페이스 범위 CRD를 만든다. kind `Backup`, plural `backups`, group `ops.example.com`, version `v1`이다.

풀이(문서의 예제를 복사해 줄인다):

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: backups.ops.example.com
spec:
  group: ops.example.com
  scope: Namespaced
  names:
    plural: backups
    singular: backup
    kind: Backup
  versions:
  - name: v1
    served: true
    storage: true
    schema:
      openAPIV3Schema:
        type: object
        properties:
          spec:
            type: object
            properties:
              source:
                type: string
```

확인:

```bash
kubectl apply -f backup-crd.yaml
kubectl api-resources --api-group=ops.example.com
```

### 과제 2 — 객체 생성

source가 `/var/lib/db`인 `Backup` 객체 `db-nightly`를 만든다.

풀이:

```yaml
apiVersion: ops.example.com/v1
kind: Backup
metadata:
  name: db-nightly
spec:
  source: /var/lib/db
```

확인:

```bash
kubectl get backups
kubectl get backup db-nightly -o jsonpath='{.spec.source}'
```

### 과제 3 — 설치된 Operator 조사

`ops.example.com` 그룹의 모든 CRD 이름을 `/tmp/crds.txt`에 기록한다.

풀이:

```bash
kubectl get crd -o name | grep ops.example.com > /tmp/crds.txt
```

확인:

```bash
cat /tmp/crds.txt
```

### 과제 4 — 커스텀 리소스를 찾아 수정

Operator가 `ops.example.com` 그룹의 타입을 제공한다. 타입을 찾아 모든 네임스페이스의 객체를 나열하고 `db-nightly`의 `spec.source`를 바꾼다.

풀이:

```bash
kubectl api-resources --api-group=ops.example.com
kubectl get backups -A
kubectl patch backup db-nightly --type=merge -p '{"spec":{"source":"/var/lib/pg"}}'
```

확인:

```bash
kubectl get backup db-nightly -o jsonpath='{.spec.source}'
```

커스텀 리소스에는 strategic merge patch가 지원되지 않으므로 `kubectl patch`에 `--type=merge`나 `--type=json`이 필요하다.

### 📖 용어

- **CRD** : 새 리소스 타입을 API 서버에 등록하는 객체.
- **커스텀 리소스** : CRD가 추가한 타입의 인스턴스.
- **컨트롤러** : 원하는 상태와 실제 상태를 비교해 차이를 처리하는 루프.
- **Operator** : 커스텀 리소스로 애플리케이션을 관리하는 컨트롤러.
- **reconcile** : 실제 상태를 선언한 상태에 맞추는 것.
- **구조적 스키마** : 커스텀 객체를 검증하는 OpenAPI v3 정의.
- **served / storage** : 버전을 API가 제공하는지, 어느 버전으로 저장하는지.
- **printer column** : `kubectl get`에 추가로 보이는 열.
<!-- /more -->

## 📝 연습 문제

**문제 1.** CRD의 `metadata.name`이 따라야 하는 형식은?

A) `<plural>.<group>`  
B) `<kind>.<group>`  
C) `<singular>.<version>`  
D) `<group>.<version>.<kind>`  

**정답: A**  
해설: `crontabs.stable.example.com`처럼 복수형 리소스 이름 뒤에 그룹을 붙인다. kind, 단수형 이름, 버전은 들어가지 않는다.

---

**문제 2.** 커스텀 리소스가 정상 생성됐는데 클러스터에서 아무 일도 일어나지 않는다. 먼저 확인할 것은?

A) CRD의 `scope`가 `Namespaced`가 아니라 `Cluster`로 되어 있는지  
B) 객체의 `ownerReferences`에 CRD 이름이 있는지  
C) 이 타입을 감시하는 컨트롤러가 실행 중인지  
D) API 서버가 객체를 etcd에 저장했는지  

**정답: C**  
해설: API가 객체를 받았다는 것은 저장됐다는 뜻일 뿐이다. 그에 따라 행동하는 것은 컨트롤러의 몫이다. scope는 동작과 무관하고, 생성에 성공했다면 이미 저장된 것이다.

---

**문제 3.** 처음 보는 커스텀 리소스에서 설정 가능한 필드를 보여 주는 명령은?

A) `kubectl api-versions --fields crontabs`  
B) `kubectl explain crontabs.spec`  
C) `kubectl get crontabs -o name`  
D) `kubectl config view --resource=crontabs`  

**정답: B**  
해설: `kubectl explain`은 게시된 스키마를 읽는다. `api-versions`는 그룹 버전만, `get -o name`은 객체 목록을, `config view`는 kubeconfig를 보여 준다.

---

**문제 4.** CRD를 삭제하면 어떻게 되는가?

A) 타입은 discovery에서 사라지지만 객체는 계속 읽을 수 있다  
B) 해당 타입의 객체가 있는 동안에는 삭제가 거부된다  
C) 객체들이 같은 네임스페이스의 ConfigMap으로 변환된다  
D) 그 타입의 모든 커스텀 리소스가 함께 삭제된다  

**정답: D**  
해설: 정의를 지우면 REST 엔드포인트와 그 아래 저장된 모든 객체가 제거된다. Kubernetes가 보존하거나 변환해 주지 않는다.

---

**문제 5.** 버전이 두 개인 CRD에서 `storage: true`를 가질 수 있는 버전 수는?

A) 제공하는 모든 버전  
B) 없음, 저장 버전은 자동 선택된다  
C) 정확히 하나  
D) 최소 두 개  

**정답: C**  
해설: 객체는 한 버전으로 저장되므로 저장 버전은 정확히 하나이고, 제공 버전은 여러 개일 수 있다.
