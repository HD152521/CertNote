<!-- layout: steps -->
# Day 3 - 감사 로깅

오늘은 API 서버가 무엇을 누가 했는지 남기게 하는 감사 로깅을, 정책 규칙의 순서까지 본다.

## 1. 수준과 단계

| 수준 | 기록 내용 |
|---|---|
| `None` | 없음 |
| `Metadata` | 사용자, 시각, 리소스, 동사. 본문 없음 |
| `Request` | 메타데이터와 요청 본문 |
| `RequestResponse` | 메타데이터, 요청 본문, 응답 본문 |

`Request`와 `RequestResponse`의 본문은 비리소스 요청에는 적용되지 않는다.

| 단계(stage) | 시점 |
|---|---|
| `RequestReceived` | 감사 핸들러가 요청을 받은 직후 |
| `ResponseStarted` | 헤더 전송 후 본문 전(`watch` 같은 장시간 요청) |
| `ResponseComplete` | 응답 완료 |
| `Panic` | 패닉 발생 |

`omitStages`(정책 전체 또는 규칙별)로 소음을 줄인다.

```demo
audit-level-cks
```

```check
q: Secret 조회를 남기되 값은 안 남기려면?
+ Metadata
- -Request
- -RequestResponse
why: 응답 본문에는 Secret 값이 담깁니다.
```

## 2. 정책 작성

```yaml
# /etc/kubernetes/audit/policy.yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages:
  - "RequestReceived"
rules:
  - level: None
    users: ["system:kube-proxy"]
    verbs: ["watch"]
  - level: RequestResponse
    namespaces: ["prod"]
    resources:
      - group: ""
        resources: ["pods"]
  - level: Request
    resources:
      - group: ""
        resources: ["configmaps"]
    namespaces: ["kube-system"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  - level: Metadata
```

- 순서가 중요하다. 구체적인 규칙을 먼저, 포괄 규칙을 마지막에 둔다. 위의 넓은 규칙은 아래 규칙을 모두 가린다.
- `group: ""`은 코어 그룹이다. Deployment는 `apps`, RBAC 객체는 `rbac.authorization.k8s.io`다.
- 하위 리소스는 `pods/exec`, `pods/log`처럼 쓴다.
- 그 밖의 선택자: `users`, `userGroups`, `verbs`, `namespaces`, `nonResourceURLs`.

```demo
audit-match-cks
```

```check
q: 규칙에 pods만 적으면 pods/exec는?
+ 일치하지 않는다
- -일치한다
- -오류가 난다
why: 하위 리소스를 따로 적습니다.
```

## 3. API 서버에서 켜기

```yaml
# /etc/kubernetes/manifests/kube-apiserver.yaml
    - --audit-policy-file=/etc/kubernetes/audit/policy.yaml
    - --audit-log-path=/var/log/kubernetes/audit/audit.log
    - --audit-log-maxage=7
    - --audit-log-maxbackup=2
    - --audit-log-maxsize=10
# volumeMounts
    - name: audit-policy
      mountPath: /etc/kubernetes/audit
      readOnly: true
    - name: audit-log
      mountPath: /var/log/kubernetes/audit
# volumes
  - name: audit-policy
    hostPath:
      path: /etc/kubernetes/audit
      type: DirectoryOrCreate
  - name: audit-log
    hostPath:
      path: /var/log/kubernetes/audit
      type: DirectoryOrCreate
```

| 플래그 | 의미 |
|---|---|
| `--audit-log-path` | 로그 파일. `-`는 표준 출력, 생략하면 로그 백엔드 없음 |
| `--audit-log-maxage` | 오래된 파일 보관 일수 |
| `--audit-log-maxbackup` | 보관할 이전 파일 수 |
| `--audit-log-maxsize` | 교체 전 최대 크기(MB) |
| `--audit-webhook-config-file` | 원격 백엔드로 대신 또는 추가 전송 |

- `--audit-policy-file`이 없으면 아무것도 기록하지 않는다. 정책에는 규칙이 하나 이상 있어야 한다.
- API 서버는 정책 파일을 감시하지 않는다. 정책을 고치면 정적 Pod를 **재시작**한다(예: 매니페스트를 옮겼다가 되돌리기).
- API 서버가 돌아오지 않으면 `crictl ps -a`, `crictl logs`, `/var/log/pods/`, `journalctl -u kubelet`을 확인한다.

## 4. 로그 읽기

한 줄이 JSON 이벤트 하나다.

```bash
tail -f /var/log/kubernetes/audit/audit.log

jq -c 'select(.objectRef.resource=="secrets" and .verb=="get")
       | {user:.user.username, ns:.objectRef.namespace, name:.objectRef.name, ip:.sourceIPs}' \
  /var/log/kubernetes/audit/audit.log

grep '"subresource":"exec"' /var/log/kubernetes/audit/audit.log
```

유용한 필드: `auditID`, `stage`, `verb`, `user.username`, `objectRef`, `sourceIPs`, `userAgent`, `responseStatus.code`, `requestReceivedTimestamp`, `annotations`(`authorization.k8s.io/decision` 포함).

## 5. 정책 문제 읽기

과제의 문장 하나를 규칙 하나로 옮긴 다음 순서를 정한다.

| 요구 표현 | 규칙 필드 |
|---|---|
| "kubelet의 요청은 기록하지 말 것" | `level: None`, `userGroups: ["system:nodes"]` |
| "누가 Pod에 exec 했는지 기록" | `level: Metadata`, 리소스 `pods/exec` |
| "RBAC 변경의 본문 보관" | `level: Request`, 그룹 `rbac.authorization.k8s.io`, 쓰기 동사 |
| "헬스 체크는 기록하지 말 것" | `level: None`, `nonResourceURLs: ["/healthz*", "/readyz*", "/livez*"]` |
| "나머지는 메타데이터" | 마지막 `level: Metadata` |

```yaml
  - level: None
    userGroups: ["system:nodes"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["pods/exec", "pods/attach", "pods/portforward"]
```

`pods`만 적은 규칙은 `pods/exec`와 일치하지 않는다. 하위 리소스를 적어야 한다.

```check
q: 정책 파일을 고친 뒤 할 일은?
+ API 서버 static Pod 재시작
- -그냥 기다린다
- -kubelet 삭제
why: API 서버는 파일을 감시하지 않습니다.
```

## 정리와 직접 해보기

- 감사 로그는 **kube-apiserver**가 기록하며 누가, 무엇에, 무슨 작업을, 언제, 어디서 했는지 답한다.
- **Policy** 파일이 요청별 기록 수준을 정하고 **처음 일치하는 규칙이 적용된다.**
- `--audit-policy-file`, `--audit-log-path`와 정적 Pod의 **볼륨 마운트**로 켠다.
- Secret은 `Metadata`까지만 기록한다. 그러지 않으면 로그가 비밀 값을 유출한다.

<!-- more -->
### 실습 과제

허용 문서: kubernetes.io/docs(Auditing).

**과제 1.** 정책을 작성하라. `events`의 `get`, `list`, `watch`는 무시하고, Secret은 `Metadata`, `prod`의 Deployment 변경은 `RequestResponse`, 나머지는 `Metadata`로 기록한다.

**풀이**

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: None
    verbs: ["get", "list", "watch"]
    resources:
      - group: ""
        resources: ["events"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets"]
  - level: RequestResponse
    namespaces: ["prod"]
    verbs: ["create", "update", "patch", "delete"]
    resources:
      - group: "apps"
        resources: ["deployments"]
  - level: Metadata
```

**과제 2.** 로그를 `/var/log/kubernetes/audit/audit.log`에 남기고 백업 2개를 유지하도록 켜라.

**풀이:** 매니페스트를 `/root`에 백업하고 위의 플래그(`--audit-log-maxbackup=2`)와 마운트를 추가한 뒤 기다린다.

**확인**

```bash
watch crictl ps
kubectl get nodes
kubectl -n prod create deploy a --image=nginx
grep -c . /var/log/kubernetes/audit/audit.log
grep '"name":"a"' /var/log/kubernetes/audit/audit.log | head -1 | jq .level
```

**과제 3.** `prod`의 Secret `db-pass`가 예상치 않게 읽혔다. 읽은 사용자 이름을 `/opt/course/3/users.txt`에 적어라.

**풀이**

```bash
jq -r 'select(.objectRef.resource=="secrets" and .objectRef.name=="db-pass"
       and .objectRef.namespace=="prod" and .verb=="get") | .user.username' \
  /var/log/kubernetes/audit/audit.log | sort -u > /opt/course/3/users.txt
```

**확인**

```bash
cat /opt/course/3/users.txt
```

Secret에 대한 `list`나 `watch`도 데이터를 드러내며 `objectRef.name`이 없으므로 해당 동사도 확인한다.

내일은 전체 실전 과제 세트를 푼다.

### 📖 용어

- **감사 이벤트** : API 서버가 처리한 요청에 대한 JSON 기록 하나.
- **감사 정책** : 요청마다 얼마나 기록할지 정하는 규칙.
- **단계(stage)** : 요청 처리 중 이벤트가 생성되는 시점.
- **백엔드** : 이벤트를 보내는 곳. 로그 파일이나 웹훅.
- **포괄 규칙** : 수준만 지정한 마지막 규칙. 앞 규칙이 놓친 것을 모두 잡는다.
- **로그 교체(rotation)** : 크기·기간·개수에 따라 새 파일을 만들고 오래된 것을 버리는 것.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 정책의 첫 규칙이 선택자 없는 `level: None`이다. 결과는?

A) Secret 요청만 건너뛴다  
B) 뒤에 오는 더 구체적인 규칙이 해당 리소스에 대해 덮어쓴다  
C) API 서버가 시작을 거부한다  
D) 처음 일치가 적용되어 아무 요청도 기록되지 않는다  

**정답: D**  
해설: 선택자 없는 규칙은 모든 것과 일치하며 첫 일치에서 평가가 끝난다. 구체적인 규칙은 포괄 규칙보다 앞에 두어야 한다.

---

**문제 2.** 내용을 저장하지 않고 접근만 기록하려면 Secret에 보통 어떤 수준을 주어야 하는가?

A) `Metadata`  
B) `RequestResponse`  
C) `Request`  
D) `None`  

**정답: A**  
해설: `Metadata`는 누가, 언제, 어떤 객체인지 기록한다. 본문 수준은 비밀 데이터를 로그에 쓰고 `None`은 기록을 잃는다.

---

**문제 3.** 감사 플래그를 추가했더니 API 서버 컨테이너가 정책 파일에 대한 "no such file" 오류로 계속 실패한다. 유력한 원인은?

A) 정책이 `default`의 ConfigMap이어야 한다  
B) `hostPath` 볼륨이나 볼륨 마운트가 빠졌다  
C) kubelet을 `--audit` 플래그로 재시작해야 한다  
D) 정책의 `apiVersion`이 `v1`이어야 한다  

**정답: B**  
해설: kube-apiserver는 컨테이너에서 실행되어 마운트된 경로만 본다. 올바른 `apiVersion`은 `audit.k8s.io/v1`이며, 이를 위한 kubelet 감사 플래그는 없다.

---

**문제 4.** Deployment의 요청·응답 본문을 기록하는 규칙은?

A) `level: Full`, 그룹 `""`의 `resources: ["deployments"]`  
B) `level: Metadata`, `verbs: ["deployments"]`  
C) `level: RequestResponse`, 그룹 `apps`의 `deployments`  
D) `level: Request`, `nonResourceURLs: ["/deployments"]`  

**정답: C**  
해설: Deployment는 `apps` 그룹이며 두 본문을 모두 남기는 수준은 `RequestResponse`다. `Full`이라는 수준은 없고, 동사와 비리소스 URL은 리소스를 지정하지 않는다.

---

**문제 5.** 정책 파일을 고쳤는데 새 이벤트가 여전히 옛 규칙을 따른다. 해야 할 일은?

A) kube-apiserver 정적 Pod를 재시작한다  
B) `kubectl apply -f policy.yaml`을 실행한다  
C) 감사 로그 파일을 삭제한다  
D) `--audit-log-maxsize`를 늘린다  

**정답: A**  
해설: 정책은 API 서버가 시작할 때 읽는다. apply로 적용하는 API 객체가 아니며, 로그 파일이나 교체 설정은 정책을 다시 읽게 하지 않는다.
