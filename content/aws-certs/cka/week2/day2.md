<!-- layout: steps -->
# Day 2 - CustomResourceDefinition과 오퍼레이터

오늘은 CRD로 API에 새 타입을 더하고, 오퍼레이터가 그 객체를 어떻게 다루는지 본다.

## 1. CRD와 커스텀 리소스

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
    shortNames: ["bk"]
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
            required: ["schedule"]
            properties:
              schedule:
                type: string
              retention:
                type: integer
                minimum: 1
                maximum: 30
          status:
            type: object
            properties:
              lastBackup:
                type: string
    subresources:
      status: {}
    additionalPrinterColumns:
    - name: Schedule
      type: string
      jsonPath: .spec.schedule
    - name: Age
      type: date
      jsonPath: .metadata.creationTimestamp
```

```yaml
apiVersion: ops.example.com/v1
kind: Backup
metadata:
  name: nightly
spec:
  schedule: "0 2 * * *"
  retention: 7
```

## 2. 필드의 의미

| 필드 | 의미 |
|---|---|
| `group`, `versions[].name` | 객체의 `apiVersion`을 이룬다 |
| `scope` | `Namespaced` 또는 `Cluster` |
| `served` | 해당 버전을 API로 제공한다 |
| `storage` | etcd에 저장되는 버전. 정확히 하나 |
| `subresources.status` | `/status`를 spec과 따로 갱신 |
| `subresources.scale` | `kubectl scale`과 오토스케일러가 동작 |
| `additionalPrinterColumns` | `kubectl get`에 열 추가 |

- 필드 간 규칙은 `x-kubernetes-validations`(CEL)로 쓴다.
- CRD를 삭제하면 그 타입의 커스텀 리소스가 **모두** 삭제된다.
- finalizer가 있는 객체는 컨트롤러가 제거할 때까지 삭제되지 않는다. `Terminating`에 멈췄다면 컨트롤러가 없는 경우가 많다.

```check
q: CRD를 삭제하면 그 타입의 커스텀 리소스는?
- 남는다
+ 모두 삭제된다
- 읽기 전용이 된다
why: 타입이 사라지면 객체도 함께 사라집니다.
```

## 3. CRD 다루기

```bash
kubectl get crd
kubectl describe crd backups.ops.example.com
kubectl api-resources --api-group=ops.example.com
kubectl explain backup.spec
kubectl get bk -A
kubectl get crd -o name | grep example
```

커스텀 리소스에도 RBAC가 똑같이 적용된다.

```bash
kubectl create role backup-editor --verb=get,list,create,update,delete --resource=backups.ops.example.com
```

## 4. 오퍼레이터

오퍼레이터는 커스텀 리소스를 관리하는 컨트롤러다. 일반적인 **컨트롤 루프**를 돈다: 객체를 감시하고, 원하는 상태와 실제 상태를 비교하고, 조치한 뒤 status를 갱신한다.

애플리케이션 배포, 백업·복원, 스키마 변경을 동반한 업그레이드, 리더 선출 같은 운영 작업을 자동화한다.

가장 흔한 방법은 CRD와 컨트롤러를 함께 추가하는 것이다. 컨트롤러는 보통 클러스터 안의 Deployment로 돈다.

| 방법 | 예 |
|---|---|
| 순수 매니페스트 | `kubectl apply -f operator.yaml` |
| Helm 차트 | `helm install <release> <chart> -n <ns> --create-namespace` |

컨트롤러에는 관리 대상에 대한 RBAC 권한을 가진 ServiceAccount가 필요하다.

```demo
operator-loop-cka
```

```check
q: CRD만 만들고 컨트롤러가 없으면?
+ 저장·검증만 되고 동작하지 않는다
- 자동으로 동작한다
- 객체를 만들 수 없다
why: 동작하려면 컨트롤러가 필요합니다.
```

## 5. 트러블슈팅 순서

1. CRD가 있는가? (`kubectl get crd`)
2. 컨트롤러 Pod가 실행 중인가? (`kubectl -n <ns> get pods`)
3. 로그는 무엇을 말하는가? (`kubectl -n <ns> logs deploy/<operator>`)
4. 권한이 없는가? (`kubectl auth can-i ... --as=system:serviceaccount:<ns>:<sa>`)
5. 커스텀 리소스의 status와 이벤트는?

```demo
operator-debug-cka
```

<!-- more -->
- 어떤 CRD가 들어오는지, 이미 있는지 본다: `kubectl get crd | grep <group>`.
- 권한을 확인한다. 오퍼레이터는 여러 네임스페이스에 걸친 ClusterRole 권한이 필요한 경우가 많다.

```bash
kubectl get clusterrolebinding -o wide | grep <operator>
kubectl describe clusterrole <name>
```

- 제거할 때는 커스텀 리소스를 **먼저** 지워 오퍼레이터가 만든 것을 정리하게 한다. 그다음 오퍼레이터, 데이터가 필요 없으면 마지막에 CRD를 지운다.
- Helm은 차트의 `crds/` 디렉터리 CRD를 첫 설치 때 만들지만 업그레이드·삭제는 하지 않는다.
<!-- /more -->

## 6. 검증, 버전, status

```yaml
spec:
  type: object
  x-kubernetes-validations:
  - rule: "self.minReplicas <= self.maxReplicas"
    message: "minReplicas must not exceed maxReplicas"
  properties:
    minReplicas:
      type: integer
    maxReplicas:
      type: integer
  required: ["minReplicas", "maxReplicas"]
```

`self`는 규칙을 선언한 위치의 객체다. `oldSelf`를 쓰는 규칙은 수정 시에 검사한다.

| 상황 | 설정 |
|---|---|
| 새 버전 추가 | 둘 다 `served: true`, `storage: true`는 하나만 |
| 버전 폐기 | 클라이언트 이전 후 `served: false` |
| 필드 구조가 다름 | conversion webhook |

`status` 서브리소스가 있으면 본 리소스에 쓸 때 `status`가 무시되고, `/status`에 쓸 때 `spec`이 무시된다. 컨트롤러가 진행 상황을 여기에 남기므로 멈춘 것 같으면 먼저 읽는다.

```bash
kubectl get bk nightly -o jsonpath='{.status}'
kubectl describe bk nightly
```

## 7. 삭제가 멈출 때

```bash
kubectl get bk nightly -o jsonpath='{.metadata.finalizers}'
```

컨트롤러를 복구해 정리를 마치게 한다. finalizer를 직접 지우면 정리를 건너뛰어 외부 리소스가 남을 수 있다.

```bash
kubectl patch bk nightly --type=merge -p '{"metadata":{"finalizers":null}}'
```

<!-- more -->
허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| CRD 작성 | custom resource definitions |
| CRD 버전 관리 | CRD versioning |
| CEL 검증 규칙 | validation rules |
| 오퍼레이터 이해 | operator pattern |
| 컨트롤러 권한 | RBAC authorization |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.
<!-- /more -->

## 정리와 직접 해보기

- **CRD**는 API에 새 리소스 타입을 추가하고, **커스텀 리소스**는 그 타입의 객체다.
- CRD는 데이터를 저장·검증할 뿐이다. 동작하려면 **컨트롤러**가 필요하며, 커스텀 리소스+컨트롤러가 **오퍼레이터** 패턴이다.
- CRD 이름은 `<plural>.<group>`이고, **storage** 버전은 정확히 하나다.
- 모든 버전에는 **구조적 OpenAPI v3 스키마**가 필요하고, 선언하지 않은 필드는 잘려 나간다(pruning).
- 시험에서는 `kubectl get crd`로 찾고 `kubectl explain`으로 필드를 본다.

<!-- more -->
참고 문서: "Extend the Kubernetes API with CustomResourceDefinitions", "Operator pattern".

### 과제 1: CRD 목록 저장

(오퍼레이터가 설치된 클러스터에서) 그룹 `cert-manager.io`의 CRD 이름을 `/opt/crds.txt`에 저장한다.

```bash
kubectl get crd -o name | grep cert-manager.io > /opt/crds.txt
```

확인:

```bash
cat /opt/crds.txt
```

### 과제 2: 필드 설명 추출

`Certificate` 리소스의 `spec.subject` 설명을 `/opt/subject.txt`에 저장한다.

```bash
kubectl explain certificate.spec.subject > /opt/subject.txt
```

확인:

```bash
head /opt/subject.txt
```

### 과제 3: CRD와 객체 만들기

위의 `backups` CRD와 `nightly` 객체를 파일로 적용한다.

```bash
kubectl apply -f crd.yaml
kubectl wait --for=condition=Established crd/backups.ops.example.com --timeout=30s
kubectl apply -f nightly.yaml
```

확인(범위를 벗어난 값이 거부되는지까지):

```bash
kubectl get bk nightly
kubectl patch bk nightly --type=merge -p '{"spec":{"retention":99}}'   # 거부돼야 한다
```

- **CRD** : 새 리소스 타입을 등록하는 객체.
- **커스텀 리소스** : CRD가 정의한 타입의 인스턴스.
- **컨트롤러** : 실제 상태를 원하는 상태로 맞추는 루프.
- **오퍼레이터** : 운영 지식을 담은 컨트롤러와 커스텀 리소스의 조합.
- **구조적 스키마** : 객체의 모든 필드에 타입을 정한 스키마.
- **pruning** : 스키마에 없는 필드를 버리는 동작.
- **finalizer** : 정리가 끝날 때까지 삭제를 미루는 표시.
<!-- /more -->

## 📝 연습 문제

**문제 1.** CRD와 커스텀 리소스를 만들었는데 클러스터에서 아무 일도 일어나지 않는다. 이유는?

A) CRD는 24시간 뒤에 활성화된다  
B) 커스텀 리소스는 네임스페이스 범위여야 실행된다  
C) 커스텀 리소스를 감시하는 컨트롤러가 없다  
D) 새 타입은 스케줄러를 재시작해야 한다  

**정답: C**  
해설: API는 객체를 저장·검증만 한다. 동작은 오퍼레이터가 설치하는 것과 같은 컨트롤러가 만든다.

---

**문제 2.** CRD의 `metadata.name` 형식은?

A) `<plural>.<group>`  
B) `<kind>.<version>`  
C) `<group>/<version>`  
D) `<singular>-<scope>`  

**정답: A**  
해설: `backups.ops.example.com`처럼 리소스 복수형 이름과 그룹을 결합한다.

---

**문제 3.** 설치된 커스텀 리소스의 필드 설명을 보는 명령은?

A) `kubectl describe backup --schema`  
B) `kubectl get crd backup --fields`  
C) `kubectl api-versions backup.spec`  
D) `kubectl explain backup.spec`  

**정답: D**  
해설: `kubectl explain`은 공개된 OpenAPI 스키마를 읽으며 CRD의 설명도 보여 준다.

---

**문제 4.** CRD를 삭제하면 어떻게 되는가?

A) 기존 커스텀 리소스는 ConfigMap으로 보존된다  
B) 그 타입의 커스텀 리소스가 모두 삭제된다  
C) 컨트롤러 Deployment만 삭제된다  
D) 객체가 있는 동안에는 삭제가 거부된다  

**정답: B**  
해설: 타입이 사라지면 저장된 객체도 사라지므로 먼저 백업한다.

---

**문제 5.** 오퍼레이터가 StatefulSet을 만들 때 `forbidden` 로그를 남긴다. 해결책은?

A) CRD에 `status` 서브리소스를 추가한다  
B) 해당 ServiceAccount에 필요한 RBAC 권한을 준다  
C) 이전 CRD 버전에 `served: false`를 설정한다  
D) 오퍼레이터를 워커의 스태틱 Pod로 실행한다  

**정답: B**  
해설: 컨트롤러는 자기 ServiceAccount의 권한으로 동작하므로 StatefulSet에 대한 역할과 바인딩이 필요하다.
