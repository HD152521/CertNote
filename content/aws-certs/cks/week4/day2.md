<!-- layout: steps -->
# Day 2 - 공격 단계, 침해 조사, 불변성

오늘은 공격이 진행되는 단계를 알고, 증거를 남기며 격리하는 조사 절차와 불변성을 본다.

## 1. 클러스터 공격의 단계

MITRE ATT&CK for Containers 매트릭스는 기법을 전술로 묶는다. 방어자는 경보가 어디에 속하는지 판단하는 데 사용한다.

| 단계 | Kubernetes에서의 모습 | 확인할 곳 |
|---|---|---|
| 초기 침투 | 노출된 앱 악용, 유출된 kubeconfig | Ingress 로그, 감사 로그 |
| 실행 | 컨테이너 안의 셸이나 낯선 바이너리 | Falco, `crictl`, 프로세스 |
| 지속성 | 새 CronJob, DaemonSet, 정적 Pod | `kubectl get`, `/etc/kubernetes/manifests` |
| 권한 상승 | 특권 Pod, `hostPath`, 넓은 RoleBinding | Pod 명세, RBAC 객체 |
| 탐지 회피 | 로그 삭제, 시스템 Pod를 흉내 낸 이름 | 감사 로그, 이미지 이름 |
| 자격 증명 접근 | 마운트된 토큰·Secret 읽기 | `secrets` 감사 로그 |
| 횡적 이동 | 다른 Pod, API 서버, 노드 메타데이터 호출 | NetworkPolicy, 흐름 로그 |
| 영향 / 유출 | 채굴로 인한 CPU 급증, 외부 전송 | `kubectl top`, 네트워크 |

```demo
attack-stage-cks
```

## 2. 조사 절차

### 증거를 없애지 않고 격리

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: quarantine
  namespace: shop
spec:
  podSelector:
    matchLabels:
      quarantine: "true"
  policyTypes: ["Ingress", "Egress"]
```

```bash
kubectl -n shop label pod POD quarantine=true
kubectl cordon NODE
```

- 두 유형을 지정하고 규칙이 없는 정책은 선택한 Pod의 송수신을 모두 거부한다. CNI가 NetworkPolicy를 강제해야 동작한다.
- 정책은 합산된다. 같은 Pod를 고르는 다른 허용 정책이 있으면 그 트래픽은 여전히 허용된다. 일치하는 앱 라벨을 떼면 그 정책과 Service에서 빠지지만, 컨트롤러가 대체 Pod를 만든다.

### 증거 수집

```bash
kubectl -n shop get pod POD -o yaml > /opt/evidence/pod.yaml
kubectl -n shop logs POD --all-containers > /opt/evidence/logs.txt
kubectl -n shop logs POD -c app --previous
kubectl -n shop get events --sort-by=.lastTimestamp
kubectl -n shop debug -it POD --image=busybox:1.36 --target=app
# 노드에서
crictl ps
crictl inspect CONTAINER_ID
```

대상의 프로세스 네임스페이스를 공유하는 디버그 컨테이너에서는 `ps`로 프로세스를, `/proc/PID/root`로 파일 시스템을 볼 수 있다. ServiceAccount 권한도 확인한다.

```bash
kubectl auth can-i --list --as=system:serviceaccount:shop:SA -n shop
```

```demo
isolate-cks
```

```check
q: 다른 허용 정책이 같은 Pod를 고르면?
+ 그 트래픽은 여전히 허용된다
- -격리가 우선한다
- -둘 다 무효
why: 정책은 합산됩니다.
```

## 3. 불변성

바뀔 수 없는 컨테이너는 신뢰하기 쉽다. 이미지와 다른 점이 있으면 그 자체가 경고 신호다.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: immutable-web
spec:
  containers:
    - name: web
      image: nginxinc/nginx-unprivileged:1.29-alpine
      securityContext:
        readOnlyRootFilesystem: true
        allowPrivilegeEscalation: false
        runAsNonRoot: true
        capabilities:
          drop: ["ALL"]
      volumeMounts:
        - name: tmp
          mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir: {}
```

- 앱이 꼭 써야 하는 곳(`/tmp`, 캐시, pid 파일)에만 `emptyDir`를 마운트한다. 경로는 충돌 로그로 찾는다.
- `privileged: true`는 프로세스가 다시 마운트하거나 호스트에 닿을 수 있어 불변성을 무너뜨린다.
- ConfigMap과 Secret은 `immutable: true`로 데이터 편집을 막을 수 있다.
- 이미지는 다이제스트로 고정하고 가능하면 distroless를 쓴다.

```demo
immutable-box-cks
```

```check
q: 쓰기 경로는 어디서 찾나?
+ 충돌 로그
- -DNS 조회
- -이미지 이름
why: 필요한 곳에만 emptyDir을 줍니다.
```

## 4. 노드와 클러스터에서 확인할 징후

| 확인 대상 | 명령 |
|---|---|
| 노드의 프로세스와 열린 포트 | `ps auxf`, `ss -lntp` |
| 예상 밖의 정적 Pod 매니페스트 | `ls -l /etc/kubernetes/manifests` |
| kubelet 메시지 | `journalctl -u kubelet --since "1 hour ago"` |
| 특권·호스트 네임스페이스 Pod | `kubectl get pods -A -o yaml`에서 `privileged`, `hostPID`, `hostNetwork`, `hostPath` 검색 |
| 새로 생겼거나 넓은 바인딩 | `kubectl get clusterrolebinding -o wide` |
| 예약 실행을 이용한 지속성 | `kubectl get cronjob,daemonset -A` |

호스트 프로세스는 컨테이너로 역추적할 수 있다. `cat /proc/PID/cgroup`에 나오는 ID를 `crictl ps`와 대조한다.

바꾸기 전에 찾은 것을 기록한다. 객체 YAML, 이미지 다이제스트, 시각이다. 이 기록이 있어야 사건을 설명하고 모든 발판을 정리했는지 확인할 수 있다.

```check
q: 호스트 프로세스를 컨테이너로 역추적하려면?
+ /proc/PID/cgroup의 ID를 crictl과 대조
- -kubectl get svc
- -DNS 로그
why: ID가 일치하는 컨테이너를 찾습니다.
```

## 정리와 직접 해보기

- 공격은 **단계**를 밟는다. 단계를 알면 어떤 증거를 찾고 무엇을 끊을지 알 수 있다.
- 대응 순서는 **식별, 격리, 증거 수집, 조치**다. 먼저 삭제하면 증거가 사라진다.
- **불변 컨테이너**(읽기 전용 루트 파일 시스템, 특권 없음, 고정 이미지)는 변조를 어렵고 눈에 띄게 만든다.
- 실행 중인 컨테이너 안을 고치지 말고, 새 이미지나 매니페스트로 **교체**한다.

<!-- more -->
### 실습 과제

허용 문서: kubernetes.io/docs(Network Policies, Configure a Security Context, Debug Running Pods).

**과제 1.** 네임스페이스 `team-b`에서 불변이 아닌 Pod를 모두 삭제하라. `readOnlyRootFilesystem: true`가 없거나 특권으로 실행되는 Pod가 해당한다.

**풀이**

```bash
kubectl -n team-b get pods -o custom-columns='NAME:.metadata.name,RO:.spec.containers[*].securityContext.readOnlyRootFilesystem,PRIV:.spec.containers[*].securityContext.privileged'
kubectl -n team-b delete pod NAME
```

init 컨테이너를 포함해 모든 컨테이너를 확인하고 판단한다.

**확인**

```bash
kubectl -n team-b get pods
```

**과제 2.** `shop`의 Deployment `web`을 읽기 전용 루트 파일 시스템으로 바꾸되 정상 기동해야 한다.

**풀이**

```bash
kubectl -n shop edit deploy web     # readOnlyRootFilesystem: true
kubectl -n shop logs deploy/web     # 쓰기에 실패하는 경로 확인
```

해당 경로마다 `emptyDir` 볼륨을 추가한다.

**확인**

```bash
kubectl -n shop rollout status deploy/web
kubectl -n shop exec deploy/web -- touch /should-fail
```

`touch`는 읽기 전용 파일 시스템 오류로 실패해야 한다.

**과제 3.** `shop`의 Pod `miner`가 침해된 것으로 의심된다. YAML과 로그를 저장한 뒤 삭제하지 말고 모든 트래픽을 끊어라.

**풀이**

```bash
kubectl -n shop get pod miner -o yaml > /opt/course/2/miner.yaml
kubectl -n shop logs miner > /opt/course/2/miner.log
kubectl -n shop label pod miner quarantine=true
kubectl apply -f quarantine.yaml
kubectl -n shop get netpol
```

**확인**

```bash
kubectl -n shop exec miner -- wget -qO- -T 3 http://web
kubectl -n shop describe netpol quarantine
```

요청은 시간 초과되어야 한다. 이 Pod를 허용하는 다른 정책이 없는지 확인한다.

내일은 감사 로그로 누가 무엇을 했는지 기록한다.

### 📖 용어

- **전술(tactic)** : 지속성, 자격 증명 접근처럼 공격 단계가 노리는 목표.
- **격리** : 분석을 위해 워크로드는 남겨 두고 연결만 끊는 것.
- **cordon** : 노드에 새 Pod가 스케줄되지 않게 표시하는 것.
- **임시 컨테이너** : 문제 해결을 위해 실행 중인 Pod에 잠시 추가하는 컨테이너.
- **불변 컨테이너** : 실행 중에 파일 시스템과 구성을 바꾸지 않는 컨테이너.
- **emptyDir** : Pod가 살아 있는 동안만 존재하는 임시 볼륨.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Pod에 침해 징후가 있고 원인 분석이 필요하다. 가장 좋은 첫 대응은?

A) NetworkPolicy로 격리하고 증거를 수집한다  
B) 위협을 없애도록 Pod와 Deployment를 즉시 삭제한다  
C) 메모리를 비우려고 노드를 재부팅한다  
D) 컨테이너 안에서 `apt-get upgrade`를 실행한다  

**정답: A**  
해설: 격리는 증거를 보존하면서 추가 피해를 막는다. 삭제나 재부팅은 증거를 없애고, 실행 중인 컨테이너를 패치하면 조사 대상이 바뀐다.

---

**문제 2.** `readOnlyRootFilesystem: true`를 설정하자 nginx가 캐시 파일을 만들다가 죽는다. 올바른 해결은?

A) `readOnlyRootFilesystem: false`로 되돌린다  
B) 컨테이너를 특권으로 실행한다  
C) 루트 파일 시스템 전체에 `hostPath`를 추가한다  
D) 써야 하는 경로에 `emptyDir`를 마운트한다  

**정답: D**  
해설: 꼭 필요한 쓰기 위치만 볼륨으로 두고 나머지는 읽기 전용으로 유지한다. 다른 방법은 보호를 포기하거나 호스트를 노출한다.

---

**문제 3.** 공격자가 Pod를 지워도 주기적으로 연결을 다시 여는 CronJob을 만들었다. 어느 단계인가?

A) 초기 침투  
B) 데이터 유출  
C) 지속성 확보  
D) 정찰(discovery)  

**정답: C**  
해설: 지속성은 재시작이나 정리 뒤에도 발판을 유지하는 것이며 예약 워크로드가 바로 그 역할을 한다. Pod만 지우면 그대로 남는다.

---

**문제 4.** 전부 거부 NetworkPolicy에 맞게 Pod에 라벨을 붙였는데도 데이터베이스에 접속된다. 이유는?

A) 거부 규칙은 Service 정의가 있으면 항상 진다  
B) 이 Pod를 고르는 다른 정책이 그 송신을 허용한다  
C) NetworkPolicy는 실행 중인 Pod에는 적용되지 않는다  
D) `kubectl label`은 Pod를 재시작해야 적용된다  

**정답: B**  
해설: NetworkPolicy는 합산되므로 허용 규칙을 가진 정책이 하나라도 Pod를 고르면 통신된다. CNI가 정책을 실제로 강제하는지도 확인한다.

---

**문제 5.** 컨테이너 `app`의 프로세스를 볼 수 있는 문제 해결 컨테이너를 붙이는 명령은?

A) `kubectl exec -it POD --container=debug -- ps`  
B) `kubectl logs POD -c app --previous`  
C) `kubectl debug -it POD --image=busybox --target=app`  
D) `kubectl attach -it POD -c app --image=busybox -- sh`  

**정답: C**  
해설: `--target`을 준 `kubectl debug`는 대상의 프로세스 네임스페이스를 공유하는 임시 컨테이너를 추가한다. `exec`는 기존 컨테이너가 필요하고 `logs`는 출력만 읽으며 `attach`는 컨테이너를 추가할 수 없다.
