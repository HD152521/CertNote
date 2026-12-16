# Day 1 - Falco and Behavioral Detection

## 📌 Key Takeaways

- Scanning finds known weaknesses before deployment; **Falco** watches **behavior at runtime**.
- Falco reads kernel events (system calls) and compares them with **rules** made of conditions, output text and priority.
- Put your changes in `falco_rules.local.yaml` or `rules.d`, not in the shipped rules file.
- Typical tasks: change an alert's **output format**, write a rule, and map an alert back to a **Pod**.

## How Falco works

```text
kernel syscalls -> driver (modern eBPF or kernel module) -> rule engine -> stdout, file, JSON
                              + container / Kubernetes metadata
```

- Falco detects and alerts. It does not block or kill anything on its own.
- It can run as a systemd service on the node or as a DaemonSet (usually installed with Helm).

![Kernel syscalls passing through the driver and rule engine to alert output](/diagrams/en/cks-w4-falco-pipeline.svg)

| Item | Location or command |
|---|---|
| Main config | `/etc/falco/falco.yaml` (plus `/etc/falco/config.d`) |
| Default rules | `/etc/falco/falco_rules.yaml` |
| Your overrides | `/etc/falco/falco_rules.local.yaml`, `/etc/falco/rules.d/` |
| Service | `falco-modern-bpf.service` or `falco-kmod.service` (alias `falco`) |
| Logs | `journalctl -u falco-modern-bpf -f` (or `kubectl logs` for the DaemonSet) |

`rules_files` in `falco.yaml` lists the files in load order; later entries can override earlier ones. `watch_config_files` is on by default, so Falco reloads after a change.

## Anatomy of a rule

```yaml
- list: admin_tools
  items: [nc, nmap]

- macro: in_container
  condition: container.id != host

- rule: Network tool in container
  desc: A network scanning tool started inside a container
  condition: evt.type in (execve, execveat) and in_container and proc.name in (admin_tools)
  output: "Network tool (time=%evt.time container_id=%container.id pod=%k8s.pod.name user=%user.name cmd=%proc.cmdline)"
  priority: WARNING
  tags: [container, network]
```

- Required rule keys: `rule`, `desc`, `condition`, `output`, `priority`.
- **Macro**: a reusable piece of condition. **List**: a reusable set of values.
- Priorities: `EMERGENCY`, `ALERT`, `CRITICAL`, `ERROR`, `WARNING`, `NOTICE`, `INFORMATIONAL`, `DEBUG`.
- Define lists before the macros or lists that use them.

### Changing an existing rule

Copy only the keys you change and state how with `override`. The older `append: true` key is deprecated.

```yaml
# /etc/falco/falco_rules.local.yaml
- rule: Terminal shell in container
  output: "Shell (time=%evt.time container_id=%container.id user=%user.name)"
  priority: CRITICAL
  override:
    output: replace
    priority: replace
```

```yaml
- list: shell_binaries
  items: [fish]
  override:
    items: append
```

## Useful fields

| Field | Meaning |
|---|---|
| `evt.time` | Event time |
| `evt.type` | System call name |
| `proc.name`, `proc.cmdline`, `proc.pname` | Process, its command line, its parent |
| `user.name`, `user.uid` | User |
| `fd.name` | File or connection name |
| `container.id`, `container.name`, `container.image.repository` | Container |
| `k8s.pod.name`, `k8s.ns.name` | Pod and namespace |

List all fields with `falco --list`.

## Running Falco by hand

```bash
falco -V /etc/falco/falco_rules.local.yaml      # validate rule file
falco -l "Terminal shell in container"          # describe one rule
falco -M 30 -r /opt/rules/detect.yaml           # run 30 seconds with that file only
falco -M 30 > /opt/course/alerts.log            # capture for 30 seconds
```

`-r` replaces the configured rule files, so include any macros your rule depends on. `-M` stops Falco after that many seconds.

## From alert to Pod

```bash
crictl ps --id CONTAINER_ID
crictl inspect CONTAINER_ID | grep -E 'io.kubernetes.pod.(name|namespace)'
kubectl -n NAMESPACE get pod POD -o wide
```

Alerts are produced on the node where the Pod runs, so SSH to the right node first.

## Output formats and channels

Set these in `falco.yaml` when a task asks where or how alerts are written.

```yaml
json_output: true
stdout_output:
  enabled: true
file_output:
  enabled: true
  keep_alive: false
  filename: /var/log/falco.log
```

- `json_output` is off by default, as is `file_output`.
- A required format such as `time,container-id,user` goes into the rule's `output` string, separated exactly as the task shows.
- `priority` in `falco.yaml` sets the minimum level that is loaded; the default `debug` loads everything.
- After editing, check the service status. A YAML error in a rules file stops Falco from loading it.

## A triage routine for alerts

1. Note the rule name and priority.
2. Find the container ID, then the Pod and namespace with `crictl`.
3. Find the owner with `kubectl get pod POD -o jsonpath='{.metadata.ownerReferences[0].kind}'`.
4. Act on the owner as the task says, for example scale a Deployment to zero.

## Hands-on Tasks

Allowed docs: falco.org/docs (rules and supported fields).

**Task 1.** For 30 seconds, collect alerts for processes spawned in containers, with time, container ID, container name and user name, into `/opt/course/1/falco.log`.

**Solution**

```bash
cat > /opt/course/1/spawn.yaml <<'EOF'
- rule: Spawned process in container
  desc: Record new processes
  condition: evt.type in (execve, execveat) and container.id != host
  output: "%evt.time,%container.id,%container.name,%user.name"
  priority: NOTICE
EOF
falco -M 30 -r /opt/course/1/spawn.yaml > /opt/course/1/falco.log
```

**Verify**

```bash
falco -V /opt/course/1/spawn.yaml
grep Notice /opt/course/1/falco.log | head
```

**Task 2.** A Pod keeps opening `/dev/mem`. Detect it, then scale its Deployment to zero.

**Solution**

```yaml
- rule: Access to dev mem
  desc: A container opened /dev/mem
  condition: evt.type in (open, openat, openat2) and fd.name=/dev/mem and container.id != host
  output: "dev mem opened (container_id=%container.id pod=%k8s.pod.name ns=%k8s.ns.name proc=%proc.cmdline)"
  priority: WARNING
```

```bash
falco -M 60 -r /opt/course/1/devmem.yaml
kubectl -n NAMESPACE scale deploy NAME --replicas=0
```

**Verify**

```bash
kubectl -n NAMESPACE get deploy NAME
```

**Task 3.** Change the existing "Terminal shell in container" rule so it reports priority `CRITICAL` and includes the Pod name.

**Solution:** add an `override` block with `output: replace` and `priority: replace` in `falco_rules.local.yaml`, then restart the service if needed.

**Verify**

```bash
falco -V /etc/falco/falco_rules.yaml -V /etc/falco/falco_rules.local.yaml
systemctl restart falco
kubectl exec -it POD -- sh -c 'true'
journalctl -u 'falco*' --since "1 min ago"
```

Run `kubectl exec -it` so the shell has a terminal, which the default rule expects.

Tomorrow we follow an incident through its phases and lock containers down.

## 📖 Glossary

- **Runtime security** : Detecting suspicious behavior while workloads are running.
- **System call** : A request a program makes to the kernel, such as opening a file.
- **eBPF** : A way to run small verified programs inside the Linux kernel, used here to observe events.
- **Macro** : A named, reusable part of a Falco condition.
- **Priority** : The severity attached to a rule's alert.
- **Override** : The key that says whether your entry appends to or replaces an existing definition.

## 📝 Practice Questions

**Question 1.** Where should you put a change to a rule that ships with Falco?

A) Directly in `falco_rules.yaml`, at the top of the file  
B) In the kubelet configuration file on the node  
C) In `falco_rules.local.yaml`, using `override`  
D) In an annotation on the Pod that triggered it  

**Answer: C**  
Explanation: The local file loads after the default rules and survives rule updates. Editing the shipped file can be lost on upgrade, and neither the kubelet nor Pod annotations configure Falco rules.

---

**Question 2.** Which command checks a rule file for errors without starting monitoring?

A) `falco -M 0 -r rules.yaml`  
B) `falco -V rules.yaml`  
C) `falco --list rules.yaml`  
D) `falco -L rules.yaml`  

**Answer: B**  
Explanation: `-V` validates the given file and exits. `--list` shows supported fields, `-L` lists loaded rules, and `-M` is a run duration.

---

**Question 3.** An alert shows only a container ID. Which command on the node tells you its Pod?

A) `crictl inspect CONTAINER_ID`  
B) `kubectl logs CONTAINER_ID`  
C) `kubeadm token list`  
D) `journalctl -u etcd`  

**Answer: A**  
Explanation: The runtime labels each container with its Pod name and namespace, visible through `crictl inspect` or `crictl ps`. `kubectl logs` takes a Pod name, and the other commands are unrelated.

---

**Question 4.** What does Falco do by itself when a rule matches?

A) It deletes the offending Pod and recreates it  
B) It cordons the node where the event happened  
C) It blocks the matching system call in the kernel before it completes  
D) It emits an alert through its configured outputs  

**Answer: D**  
Explanation: Falco is a detection engine. Responses such as deleting or isolating a Pod come from you or from separate automation.

---

**Question 5.** Your new rule in a separate file fails to load when run with `falco -r /opt/detect.yaml` because the macro `spawned_process` is unknown. Why?

A) Macros can only be defined inside `falco.yaml`  
B) `-r` loaded only your file, without the default macros  
C) The macro requires priority `EMERGENCY`  
D) Falco disables macros when run from the shell  

**Answer: B**  
Explanation: With `-r`, only the named files are loaded. Define the condition in your file or also pass the default rules file with another `-r` before it.
