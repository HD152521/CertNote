<!-- layout: steps -->
# Day 5 - 2주차 복습: 확장, 워크로드, 설정

오늘은 2주차의 Helm, Kustomize, CRD, Deployment, 설정 객체를 작업과 증상 중심으로 묶어 본다.

## 1. 작업별 명령

| 작업 | 명령 |
|---|---|
| 차트 기본값 보기 | `helm show values <chart>` |
| 업그레이드 또는 설치 | `helm upgrade --install <release> <chart> -n <ns>` |
| 릴리스 롤백 | `helm rollback <release> <revision>` |
| 오버레이 미리 보기 | `kubectl kustomize <dir>` |
| 오버레이 적용 | `kubectl apply -k <dir>` |
| 커스텀 타입 찾기 | `kubectl get crd`, `kubectl api-resources` |
| 필드 설명 | `kubectl explain <resource>.spec` |
| 이미지 변경 | `kubectl set image deploy/<name> <container>=<image>` |
| Deployment 롤백 | `kubectl rollout undo deploy/<name>` |
| Secret 생성 | `kubectl create secret generic <name> --from-literal=k=v` |

## 2. 증상별 원인

| 증상 | 가능한 원인 |
|---|---|
| `ImagePullBackOff` | 이미지 이름·태그 오류, 풀 자격 증명 누락 |
| `CrashLoopBackOff` | 프로세스가 종료됨. `kubectl logs --previous` 확인 |
| `CreateContainerConfigError` | ConfigMap·Secret의 키 누락 |
| `Running`인데 `Ready` 아님 | readiness 프로브 실패 |
| 커스텀 리소스가 반응 없음 | 컨트롤러가 없거나 권한 부족 |
| 롤아웃이 끝나지 않음 | 새 Pod가 사용 가능해지지 않음 |

```demo
pod-symptoms-cka
```

```check
q: CrashLoopBackOff일 때 먼저 볼 것은?
+ kubectl logs --previous
- helm repo update
- etcd 스냅샷
why: 직전 컨테이너가 왜 끝났는지 로그에 남습니다.
```

## 3. 헷갈리는 짝

| 짝 | 차이 |
|---|---|
| `helm rollback` / `kubectl rollout undo` | 릴리스 전체 / Deployment 하나 |
| `rollout restart` / `rollout undo` | 같은 템플릿 재배포 / 이전 템플릿 |
| `data` / `stringData` | base64 / 평문 |
| `configMap.name` / `secret.secretName` | 볼륨 필드 이름이 다르다 |
| liveness / readiness | 재시작 / 트래픽 차단 |

```check
q: rollout restart와 undo의 차이는?
+ restart는 같은 템플릿, undo는 이전 템플릿
- 둘은 같다
- undo는 Pod만 지운다
why: restart는 재배포, undo는 되돌리기입니다.
```

## 4. 시나리오: 올라오지 않는 애플리케이션

Deployment `api`가 `0/2`다. 추측하지 말고 사슬을 따라간다.

```bash
kubectl -n review get deploy,rs,pods
kubectl -n review describe pod <pod>        # 아래쪽 이벤트
kubectl -n review logs <pod> --previous
kubectl -n review get secret,configmap
```

| 보이는 것 | 고칠 것 |
|---|---|
| ReplicaSet의 Pod가 없고 이벤트에 쿼터·어드미션 오류 | 메시지가 말하는 리소스 요청이나 정책 |
| `CreateContainerConfigError` | 빠진 Secret이나 키 생성 |
| `ImagePullBackOff` | 이미지 이름·태그, `imagePullSecrets` |
| `CrashLoopBackOff` | 명령, 설정값, liveness 프로브 |
| `Running`인데 `Ready` 아님 | readiness 프로브의 경로와 포트 |

고친 뒤에는 `kubectl rollout status deployment/api`를 보고 클러스터 안에서 접속해 확인한다.

```demo
app-not-up-cka
```

## 5. 섞어서 떠올리기

| 스스로에게 묻기 | 답 |
|---|---|
| 리비전 목록을 보는 Helm 명령은? | `helm history <release>` |
| Kustomize가 찾는 파일은? | `kustomization.yaml` |
| CRD의 storage 버전 수는? | 정확히 하나 |
| 스케일은 리비전을 만드는가? | 아니다 |
| 다른 프로브를 미루는 프로브는? | `startupProbe` |
| 참조하는 Secret의 위치는? | Pod의 네임스페이스 |

각 작업은 직접 쳐서 한 번씩 해 본다. 명령을 알아보는 것보다 시간에 쫓기며 떠올리는 것이 훨씬 어렵고, 시험은 떠올리기를 요구한다.

<!-- more -->
- [ ] 릴리스를 설치·업그레이드·롤백하고 값을 확인할 수 있다.
- [ ] 필드를 일일이 찾지 않고 base와 overlay를 쓸 수 있다.
- [ ] CRD 문제가 스키마, 컨트롤러, RBAC 중 어디인지 가를 수 있다.
- [ ] 가용성 요구에 맞춰 surge와 unavailable을 정할 수 있다.
- [ ] ConfigMap과 Secret을 변수로도 파일로도 주입할 수 있다.
<!-- /more -->

## 6. 문서에서 찾는 법

허용 문서에서 아래처럼 짧은 검색어를 쓰고, 어떤 페이지를 열지 미리 알아 둔다.

| 필요 | 검색어·페이지 |
|---|---|
| 릴리스 운영 | helm.sh: Using Helm |
| 오버레이 | kustomization |
| 커스텀 리소스 | custom resource definitions |
| 롤아웃 | deployments |
| 설정 객체 | configmap, secrets |
| 실패한 Pod 디버깅 | debug pods |

페이지를 열어 가장 가까운 예제를 복사하고, 문제에서 준 이름과 값만 바꾼다.

## 정리와 직접 해보기

- Helm은 차트의 **릴리스**를 관리하고, Kustomize는 `kubectl -k`로 순수 YAML에 **오버레이**를 적용한다.
- CRD는 타입을 추가하고, 오퍼레이터의 컨트롤러가 동작을 부여한다.
- Deployment 리비전은 Pod 템플릿 변경으로만 생기고, `rollout undo`로 되돌린다.
- 프로브, 컨트롤러, 재시작 정책이 함께 자가 치유를 만든다.
- 환경 변수는 갱신되지 않는다. Secret은 암호화가 아니라 인코딩이다.

<!-- more -->
참고 문서: "Deployments", "Secrets", `helm.sh/docs`.

### 과제 1: 설정을 받는 Deployment

네임스페이스 `review`에 Secret `db`와, 그 `password`를 `DB_PASSWORD`로 읽는 Deployment `api`(복제본 2, `nginx:1.29`)를 만든다.

```bash
kubectl create namespace review
kubectl -n review create secret generic db --from-literal=password=pw123
kubectl -n review create deployment api --image=nginx:1.29 --replicas=2 --dry-run=client -o yaml > api.yaml
```

컨테이너에 다음을 추가해 적용한다.

```yaml
env:
- name: DB_PASSWORD
  valueFrom:
    secretKeyRef:
      name: db
      key: password
```

확인:

```bash
kubectl apply -f api.yaml
kubectl -n review exec deploy/api -- printenv DB_PASSWORD
```

### 과제 2: 업데이트, 기록, 되돌리기

```bash
kubectl -n review set image deploy/api nginx=nginx:1.29-alpine
kubectl -n review annotate deploy/api kubernetes.io/change-cause="alpine image"
kubectl -n review rollout history deploy/api
kubectl -n review rollout undo deploy/api
```

확인:

```bash
kubectl -n review get deploy api -o jsonpath='{.spec.template.spec.containers[0].image}'
```

### 과제 3: Kustomize로 복제본 변경

`api.yaml`을 base 리소스로 삼아 복제본을 3으로 바꾸는 `kustomization.yaml`을 작성한다.

```yaml
resources:
- api.yaml
namespace: review
replicas:
- name: api
  count: 3
```

확인:

```bash
kubectl apply -k . && kubectl -n review get deploy api
```

- **릴리스** : 설치된 Helm 차트의 인스턴스.
- **오버레이** : base 위에 얹는 환경별 변경.
- **오퍼레이터** : 커스텀 리소스를 관리하는 컨트롤러.
- **리비전** : Pod 템플릿이나 릴리스의 기록된 버전.
- **readiness** : Pod가 트래픽을 받을 수 있는 상태인지의 판단.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 외부 컴포넌트를 원하는 값으로 설치하고 설치를 되돌릴 수 있어야 한다. 무엇을 쓰는가?

A) Kustomize 오버레이  
B) Helm 릴리스  
C) 스태틱 Pod  
D) 단독 Pod 매니페스트  

**정답: B**  
해설: Helm은 릴리스 리비전을 보관하고 설치·업그레이드 때 값을 받는다. Kustomize에는 릴리스 이력이 없다.

---

**문제 2.** 적용하지 않고 오버레이의 결과물을 보는 명령은?

A) `kubectl apply -k ./prod --force`  
B) `kubectl get -f ./prod`  
C) `helm lint ./prod`  
D) `kubectl kustomize ./prod`  

**정답: D**  
해설: `kubectl kustomize`는 결과를 표준 출력으로 렌더링만 한다.

---

**문제 3.** 커스텀 리소스에 동작을 부여하는 것은?

A) 그것을 감시하는 컨트롤러  
B) CRD의 printer column  
C) 버전의 `served` 플래그  
D) kube-scheduler  

**정답: A**  
해설: CRD는 타입을 등록·검증하고, 컨트롤러가 그 객체를 조정한다.

---

**문제 4.** 이미지나 설정을 바꾸지 않고 `web`의 Pod를 모두 교체하는 명령은?

A) `kubectl rollout undo deployment/web`  
B) `kubectl rollout pause deployment/web`  
C) `kubectl rollout restart deployment/web`  
D) `kubectl rollout status deployment/web`  

**정답: C**  
해설: restart는 같은 애플리케이션 구성으로 새 롤아웃을 일으킨다. Secret이나 ConfigMap을 바꾼 뒤에 유용하다.

---

**문제 5.** 복제본 3, `maxSurge: 0`, `maxUnavailable: 1`인 Deployment는 어떻게 업데이트되는가?

A) 이전 Pod를 지운 뒤 대체 Pod를 만든다  
B) 새 Pod를 먼저 만들고 이전 Pod를 지운다  
C) Pod 3개를 한꺼번에 지운다  
D) 잘못된 설정이라 롤아웃이 거부된다  

**정답: A**  
해설: 추가 Pod를 허용하지 않으므로 대체가 뜨는 동안 용량이 1 줄어든다. 두 값이 모두 0일 때만 잘못된 설정이다.

---

**문제 6.** 새 Pod가 `Running`, `0/1 Ready`이고 재시작이 없다. 가장 먼저 볼 것은?

A) liveness 프로브  
B) readiness 프로브 이벤트  
C) 이미지 풀 Secret  
D) etcd 로그  

**정답: B**  
해설: 실행 중인데 Ready가 아니고 재시작도 없으면 readiness 문제다. liveness 실패라면 재시작이 생긴다.

---

**문제 7.** 컨테이너가 계속 종료·재시작된다. 직전에 실패한 실행의 출력을 보는 명령은?

A) `kubectl logs <pod> --tail=0`  
B) `kubectl describe svc <pod>`  
C) `kubectl exec <pod> -- dmesg`  
D) `kubectl logs <pod> --previous`  

**정답: D**  
해설: `--previous`는 종료된 컨테이너 인스턴스의 로그를 읽으며, 보통 오류가 거기에 남는다.

---

**문제 8.** Pod 재시작 없이 ConfigMap 변경을 반영받는 구성은?

A) `configMapRef`를 쓰는 `envFrom`  
B) `subPath`로 마운트한 볼륨  
C) `subPath` 없이 ConfigMap 전체를 마운트한 볼륨  
D) `configMapKeyRef`를 쓰는 `env`  

**정답: C**  
해설: kubelet은 전체 볼륨 마운트만 갱신한다. 애플리케이션이 파일을 다시 읽어야 하는 것은 별개다.

---

**문제 9.** Secret의 `data` 필드에 값은 어떤 형태로 저장되는가?

A) 클러스터 CA로 암호화  
B) base64 인코딩  
C) SHA-256 해시  
D) 평문으로만  

**정답: B**  
해설: `data`는 누구나 디코딩할 수 있는 base64 문자열을 담는다. 저장 시 암호화는 별도 설정이다.

---

**문제 10.** 오퍼레이터를 제거한 뒤 finalizer가 있는 객체가 `Terminating`에 머문다. 이유는?

A) 스케줄러가 노드를 찾지 못한다  
B) 객체가 immutable이다  
C) 네임스페이스에 ResourceQuota가 있다  
D) finalizer를 제거할 컨트롤러가 남아 있지 않다  

**정답: D**  
해설: 삭제는 finalizer가 제거돼야 끝나는데, 그 일을 하는 컨트롤러가 없어졌다.
