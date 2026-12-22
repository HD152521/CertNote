<!-- layout: steps -->
# Day 4 - 실전 과제 세트

오늘은 네 주 동안 본 것을 15개 과제로 손에 익힌다. 먼저 스스로 풀고 참고 매니페스트와 비교한다.

## 1. 진행 방법

```bash
export do="--dry-run=client -o yaml"
kubectl config set-context --current --namespace=NAMESPACE
```

- kind나 minikube 같은 버려도 되는 클러스터를 쓴다. 과제 10, 11에는 Ingress 컨트롤러와 정책을 강제하는 네트워크 플러그인이 필요하다.
- 네임스페이스를 먼저 만든다: `kubectl create ns p1`.
- 모든 과제는 네임스페이스 `p1`을 쓴다. 과제 배분은 이 세트의 것이며 공식 배점이 아니다.

| 도메인 | 공식 비중 | 여기의 과제 |
|---|---|---|
| 환경·구성·보안 | 25% | 1-4 |
| 설계와 빌드 | 20% | 5-7 |
| 배포 | 20% | 8-9, 15 |
| 서비스와 네트워킹 | 20% | 10-12 |
| 관측성과 유지보수 | 15% | 13-14 |

```demo
task-set-ckad
```

## 2. 실습 과제

시험에서 열 수 있는 문서: kubernetes.io/docs, kubernetes.io/blog, helm.sh/docs

### 과제 1-4: 구성과 보안

1. `LEVEL=info`를 가진 ConfigMap `cfg`를 만들고, `envFrom`으로 받는 Pod `t1`(`nginx:1.27`)을 만든다.
2. `pass=x9`를 가진 Secret `pw`를 만들어 Pod `t2`의 `/etc/pw`에 마운트한다.
3. Pod 목록 조회만 허용된 ServiceAccount `bot`을 만들고 그 계정으로 Pod `t3`을 실행한다.
4. Pod `t4`(`busybox:1.36`, sleep)를 UID 1000, 모든 capability 제거, request CPU 50m·메모리 32Mi로 실행한다.

풀이:

```bash
kubectl create cm cfg --from-literal=LEVEL=info
kubectl run t1 --image=nginx:1.27 $do > t1.yaml       # envFrom 추가
kubectl create secret generic pw --from-literal=pass=x9
kubectl run t2 --image=nginx:1.27 $do > t2.yaml       # 볼륨 추가
kubectl create sa bot
kubectl create role bot --verb=list --resource=pods
kubectl create rolebinding bot --role=bot --serviceaccount=p1:bot
kubectl run t3 --image=nginx:1.27 $do > t3.yaml       # serviceAccountName 추가
kubectl run t4 --image=busybox:1.36 $do --command -- sleep 3600 > t4.yaml
```

확인:

```bash
kubectl exec t1 -- printenv LEVEL
kubectl exec t2 -- cat /etc/pw/pass
kubectl auth can-i list pods --as=system:serviceaccount:p1:bot
kubectl exec t4 -- id
```

### 과제 5-7: 설계와 빌드

5. `busybox:1.36`으로 `date`를 실행하고 재시도가 최대 2회인 Job `once`를 만든다.
6. 5분마다 `date`를 실행하는 CronJob `tick`을 만든다.
7. init 컨테이너가 공유 `emptyDir`에 `ready`를 쓰고, nginx 컨테이너가 이를 `index.html`로 제공하는 Pod `t7`을 실행한다.

풀이:

```bash
kubectl create job once --image=busybox:1.36 $do -- date > job.yaml   # backoffLimit: 2 추가
kubectl create cronjob tick --image=busybox:1.36 --schedule="*/5 * * * *" -- date
```

```yaml
spec:
  volumes:
  - name: web
    emptyDir: {}
  initContainers:
  - name: init
    image: busybox:1.36
    command: ["sh", "-c", "echo ready > /work/index.html"]
    volumeMounts: [{name: web, mountPath: /work}]
  containers:
  - name: nginx
    image: nginx:1.27
    volumeMounts: [{name: web, mountPath: /usr/share/nginx/html}]
```

확인:

```bash
kubectl get job once
kubectl get cronjob tick
kubectl exec t7 -c nginx -- cat /usr/share/nginx/html/index.html
```

### 과제 8-9, 15: 배포

8. Deployment `web`(`nginx:1.27`, 레플리카 3)을 `maxSurge: 1`, `maxUnavailable: 0`으로 만든 뒤 `nginx:1.28`로 업데이트한다.
9. `web`을 이전 리비전으로 롤백한다.
15. 기반 Deployment에 namePrefix `prod-`를 붙이는 Kustomize overlay를 작성한다.

풀이:

```bash
kubectl create deploy web --image=nginx:1.27 --replicas=3
kubectl patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deploy/web nginx=nginx:1.28
kubectl rollout status deploy/web
kubectl rollout undo deploy/web
printf 'resources:\n- ../base\nnamePrefix: prod-\n' > overlay/kustomization.yaml
```

확인:

```bash
kubectl rollout history deploy/web
kubectl kustomize overlay
```

### 과제 10-12: 서비스와 네트워킹

10. `web`을 80 포트의 ClusterIP `web`으로 노출하고 `web.example.com`용 Ingress를 추가한다.
11. `role=client` 레이블의 Pod에서만 `app=web`으로의 ingress를 허용한다.
12. Service `broken`에 엔드포인트가 없다. 고친다.

풀이:

```bash
kubectl expose deploy web --port=80
kubectl create ingress web --rule="web.example.com/*=web:80"
kubectl apply -f netpol.yaml      # podSelector app=web, from podSelector role=client
kubectl get pods --show-labels; kubectl edit svc broken
```

확인:

```bash
kubectl get ingress,netpol
kubectl get endpointslices -l kubernetes.io/service-name=broken
```

### 과제 13-14: 관측성

13. `web`에 `/` 80 포트의 readiness probe와 liveness probe를 추가한다.
14. 크래시 중인 Pod `crash`의 이전 인스턴스 로그를 `/tmp/crash.log`에, CPU를 가장 많이 쓰는 Pod 이름을 `/tmp/top.txt`에 저장한다.

풀이:

```yaml
readinessProbe:
  httpGet: {path: /, port: 80}
livenessProbe:
  httpGet: {path: /, port: 80}
  initialDelaySeconds: 10
```

```bash
kubectl logs crash --previous > /tmp/crash.log
kubectl top pod --sort-by=cpu --no-headers | head -1 | awk '{print $1}' > /tmp/top.txt
```

확인:

```bash
kubectl describe deploy web | grep -E 'Liveness|Readiness'
cat /tmp/top.txt
```

`kubectl top`에는 metrics server가 필요하다.

## 3. 참고 매니페스트

과제를 풀어 본 뒤 비교한다. 과제 11에는 다음 정책을 쓴다.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-from-client
  namespace: p1
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes: ["Ingress"]
  ingress:
  - from:
    - podSelector:
        matchLabels:
          role: client
```

과제 1-4의 생성된 Pod에 추가할 부분:

```yaml
# t1: 컨테이너 아래
envFrom:
- configMapRef: {name: cfg}
# t2: spec 아래, /etc/pw의 volumeMounts 항목을 함께 추가
volumes:
- {name: pw, secret: {secretName: pw}}
# t3: spec 아래
serviceAccountName: bot
# t4: 컨테이너 아래
securityContext: {runAsUser: 1000, capabilities: {drop: ["ALL"]}}
resources:
  requests: {cpu: 50m, memory: 32Mi}
```

과제 15는 디렉터리 두 개를 먼저 만들고 base에도 `kustomization.yaml`을 둔다.

```bash
mkdir -p base overlay
kubectl create deploy demo --image=nginx:1.27 --dry-run=client -o yaml > base/deploy.yaml
printf 'resources:\n- deploy.yaml\n' > base/kustomization.yaml
```

```check
q: 과제 10, 11을 확인하려면 클러스터에 필요한 것은?
+ Ingress 컨트롤러와 정책 강제 네트워크 플러그인
- -Metrics Server만
- -StorageClass만
why: 객체만 만들면 동작하지 않습니다.
```

## 정리와 직접 해보기

- 과제는 15개로 시험의 15-20개 범위에 맞췄다. 2시간을 잡고 푼다.
- 지문을 끝까지 읽고 네임스페이스와 이름을 확인한 뒤, 검증하고 넘어간다.
- 막히는 과제는 건너뛰고 나중에 돌아온다.
- YAML은 `kubectl create`나 `run`에 `--dry-run=client -o yaml`로 생성하고, 생성기가 없는 것만 직접 쓴다.
- 도메인별로 채점해 가장 약한 영역을 복습한다. 실제 시험 합격선은 66%다.

<!-- more -->
### 📖 용어

- **생성기** : 매니페스트를 대신 만들어 주는 kubectl 명령.
- **dry run** : 클러스터에 저장하지 않고 객체를 구성해 보는 것.
- **backoffLimit** : Job을 실패로 처리하기 전의 재시도 횟수.
- **리비전** : Deployment Pod 템플릿의 기록된 버전.
- **overlay** : 기반을 변경하는 Kustomize 디렉터리.
- **metrics server** : `kubectl top`에 데이터를 제공하는 애드온.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Job을 만들지 않고 매니페스트만 생성하는 명령은?

A) `kubectl run once --image=busybox --job --dry-run=client`  
B) `kubectl explain job --image=busybox -o yaml`  
C) `kubectl get job once -o yaml --dry-run=client`  
D) `kubectl create job once --image=busybox --dry-run=client -o yaml`  

**정답: D**  
해설: `kubectl create job`에 클라이언트 dry run을 주면 매니페스트가 출력된다. `run`은 Pod만 만들고, `explain`은 필드 설명, `get`은 기존 객체 조회다.

---

**문제 2.** 업데이트 후 새 Pod가 크래시한다. 이전 버전을 가장 빨리 복구하는 방법은?

A) `kubectl rollout undo deployment/web`  
B) `kubectl delete deployment web` 후 다시 적용  
C) `kubectl scale deployment web --replicas=0`  
D) `kubectl rollout restart deployment/web`  

**정답: A**  
해설: `undo`는 이전 리비전으로 되돌린다. 삭제는 가용성을 잃고, 0으로 스케일하면 앱이 멈추며, restart는 깨진 템플릿을 그대로 쓴다.

---

**문제 3.** 컨테이너가 방금 재시작해 `kubectl logs crash`가 비어 있다. 무엇을 추가하는가?

A) `--since=1s`  
B) `--all-pods`  
C) `--previous`  
D) `--follow=false`  

**정답: C**  
해설: `--previous`는 종료된 인스턴스의 로그를 읽는다. 나머지 옵션은 여전히 현재 인스턴스를 읽는다.

---

**문제 4.** 과제에 처음 보는 네임스페이스가 나온다. 가장 안전한 습관은?

A) 모두 `default`에서 만든 뒤 객체를 옮긴다  
B) `-n`을 주거나 컨텍스트 네임스페이스를 설정하고 거기서 검증한다  
C) 모든 `create` 명령에 `-A`를 붙여 알맞은 곳에 생성되게 한다  
D) 네임스페이스가 해석되도록 `/etc/hosts`를 편집한다  

**정답: B**  
해설: 객체가 지정한 네임스페이스에 있어야 채점된다. 객체는 옮길 수 없고, `-A`는 조회용이며, 이름 해석은 무관하다.

---

**문제 5.** 기존 Ingress 컨트롤러를 통해 `http://web.example.com`이 Deployment `web`의 Pod에 도달하려면 필요한 것은?

A) NodePort Service와 그 호스트용 NetworkPolicy  
B) Headless Service와 호스트 이름을 담은 ConfigMap  
C) Pod를 묶는 Service와 그 호스트의 Ingress 규칙  
D) Deployment를 가리키는 ExternalName Service  

**정답: C**  
해설: 컨트롤러는 Ingress 규칙에 따라 Pod를 선택하는 Service로 보낸다. 정책과 ConfigMap은 라우팅하지 않고, ExternalName은 Deployment가 아니라 DNS 이름을 가리킨다.
