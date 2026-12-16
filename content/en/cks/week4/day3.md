# Day 3 - Audit Logging

## 📌 Key Takeaways

- Audit logs are written by **kube-apiserver** and answer who did what, to which object, when and from where.
- A **Policy** file sets the level per request; **the first matching rule wins**.
- Enable it with `--audit-policy-file` and `--audit-log-path`, plus **volume mounts** for the static Pod.
- Log Secrets at `Metadata` only, or the log itself leaks secret values.

## Levels and stages

| Level | Records |
|---|---|
| `None` | Nothing |
| `Metadata` | User, time, resource, verb; no bodies |
| `Request` | Metadata and request body |
| `RequestResponse` | Metadata, request body and response body |

`Request` and `RequestResponse` bodies do not apply to non-resource requests.

| Stage | When |
|---|---|
| `RequestReceived` | As soon as the audit handler receives the request |
| `ResponseStarted` | Headers sent, body not yet (long-running requests such as `watch`) |
| `ResponseComplete` | Response finished |
| `Panic` | A panic occurred |

`omitStages` (for the whole policy or per rule) reduces noise.

## Writing a policy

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

- Order matters: put specific rules first and the catch-all last. A broad rule at the top hides every rule below it.
- `group: ""` is the core group; Deployments are in `apps`, RBAC objects in `rbac.authorization.k8s.io`.
- Subresources are written like `pods/exec` and `pods/log`.
- Other selectors: `users`, `userGroups`, `verbs`, `namespaces`, `nonResourceURLs`.

![Audit policy rules matched from the top with the first match applied](/diagrams/en/cks-w4-audit-first-match.svg)

## Enabling it on the API server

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

| Flag | Meaning |
|---|---|
| `--audit-log-path` | Log file; `-` means stdout; omitted means no log backend |
| `--audit-log-maxage` | Days to keep old files |
| `--audit-log-maxbackup` | Number of old files to keep |
| `--audit-log-maxsize` | Size in MB before rotation |
| `--audit-webhook-config-file` | Send events to a remote backend instead or as well |

- Without `--audit-policy-file`, nothing is logged. A policy needs at least one rule.
- The API server does not watch the policy file. After editing the policy, **restart** the static Pod, for example by moving the manifest out and back.
- If the API server does not return: `crictl ps -a`, `crictl logs`, `/var/log/pods/`, `journalctl -u kubelet`.

## Reading the log

Each line is one JSON event.

```bash
tail -f /var/log/kubernetes/audit/audit.log

jq -c 'select(.objectRef.resource=="secrets" and .verb=="get")
       | {user:.user.username, ns:.objectRef.namespace, name:.objectRef.name, ip:.sourceIPs}' \
  /var/log/kubernetes/audit/audit.log

grep '"subresource":"exec"' /var/log/kubernetes/audit/audit.log
```

Useful fields: `auditID`, `stage`, `verb`, `user.username`, `objectRef`, `sourceIPs`, `userAgent`, `responseStatus.code`, `requestReceivedTimestamp`, `annotations` (includes `authorization.k8s.io/decision`).

## Reading a policy question

Translate each sentence of the task into one rule, then order them.

| Requirement wording | Rule fields |
|---|---|
| "do not log requests by the kubelets" | `level: None`, `userGroups: ["system:nodes"]` |
| "log who executed into Pods" | `level: Metadata`, resources `pods/exec` |
| "keep the body of RBAC changes" | `level: Request`, group `rbac.authorization.k8s.io`, write verbs |
| "do not log health checks" | `level: None`, `nonResourceURLs: ["/healthz*", "/readyz*", "/livez*"]` |
| "everything else at metadata" | final `level: Metadata` |

```yaml
  - level: None
    userGroups: ["system:nodes"]
  - level: Metadata
    resources:
      - group: ""
        resources: ["pods/exec", "pods/attach", "pods/portforward"]
```

A rule for `pods` alone does not match `pods/exec`; name the subresource.

## Hands-on Tasks

Allowed docs: kubernetes.io/docs (Auditing).

**Task 1.** Write a policy: ignore `get`, `list` and `watch` of `events`; log Secrets at `Metadata`; log changes to Deployments in `prod` at `RequestResponse`; everything else at `Metadata`.

**Solution**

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

**Task 2.** Enable it with logs at `/var/log/kubernetes/audit/audit.log`, keeping 2 backups.

**Solution:** back up the manifest to `/root`, add the flags and mounts above with `--audit-log-maxbackup=2`, and wait.

**Verify**

```bash
watch crictl ps
kubectl get nodes
kubectl -n prod create deploy a --image=nginx
grep -c . /var/log/kubernetes/audit/audit.log
grep '"name":"a"' /var/log/kubernetes/audit/audit.log | head -1 | jq .level
```

**Task 3.** A Secret `db-pass` in `prod` was read unexpectedly. Write the user names who read it to `/opt/course/3/users.txt`.

**Solution**

```bash
jq -r 'select(.objectRef.resource=="secrets" and .objectRef.name=="db-pass"
       and .objectRef.namespace=="prod" and .verb=="get") | .user.username' \
  /var/log/kubernetes/audit/audit.log | sort -u > /opt/course/3/users.txt
```

**Verify**

```bash
cat /opt/course/3/users.txt
```

A `list` or `watch` on Secrets also exposes their data and has no `objectRef.name`, so check those verbs too.

Tomorrow you work through a full practice set.

## 📖 Glossary

- **Audit event** : One JSON record about a request handled by the API server.
- **Audit policy** : The rules that decide how much of each request is recorded.
- **Stage** : The point in a request's life at which an event is generated.
- **Backend** : Where events are sent, either a log file or a webhook.
- **Catch-all rule** : A final rule with only a level, matching whatever earlier rules did not.
- **Log rotation** : Starting a new file and discarding old ones by size, age or count.

## 📝 Practice Questions

**Question 1.** A policy's first rule is `level: None` with no selectors. What happens?

A) Only Secret requests are skipped  
B) Later, more specific rules override it for the resources they match  
C) The API server refuses to start  
D) No requests are logged, since the first match wins  

**Answer: D**  
Explanation: A rule with no selectors matches everything, and evaluation stops at the first match. Specific rules must come before catch-all rules.

---

**Question 2.** Which level should Secrets normally get, to record access without storing their contents?

A) `Metadata`  
B) `RequestResponse`  
C) `Request`  
D) `None`  

**Answer: A**  
Explanation: `Metadata` records who, when and which object. The body levels would write secret data into the log, and `None` would lose the record.

---

**Question 3.** You added the audit flags, and the API server container keeps failing with a "no such file" error for the policy. What is the likely cause?

A) The policy needs to be a ConfigMap in `default`  
B) The `hostPath` volume or volume mount is missing  
C) The kubelet must be restarted with `--audit` flags  
D) The policy's `apiVersion` must be `v1`  

**Answer: B**  
Explanation: kube-apiserver runs in a container and sees only mounted paths. The correct `apiVersion` is `audit.k8s.io/v1`, and the kubelet has no audit flags for this.

---

**Question 4.** Which rule fragment records request and response bodies for Deployments?

A) `level: Full` with `resources: ["deployments"]` under group `""`  
B) `level: Metadata` with `verbs: ["deployments"]`  
C) `level: RequestResponse` with group `apps` and `deployments`  
D) `level: Request` with `nonResourceURLs: ["/deployments"]`  

**Answer: C**  
Explanation: Deployments are in the `apps` group, and `RequestResponse` is the level that keeps both bodies. `Full` is not a level, and verbs and non-resource URLs do not name resources.

---

**Question 5.** You edited the policy file, but new events still follow the old rules. What should you do?

A) Restart the kube-apiserver static Pod  
B) Run `kubectl apply -f policy.yaml`  
C) Delete the audit log file  
D) Increase `--audit-log-maxsize`  

**Answer: A**  
Explanation: The policy is read when the API server starts. It is not an API object that can be applied, and log files or rotation settings do not reload it.
