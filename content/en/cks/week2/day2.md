# Day 2 - AppArmor and seccomp

## 📌 Key Takeaways

- AppArmor restricts what a program may access (files, capabilities, network); seccomp restricts which system calls it may make.
- Set them with `securityContext.appArmorProfile` and `securityContext.seccompProfile`; types are `RuntimeDefault`, `Localhost`, `Unconfined`.
- A `Localhost` profile must already exist on the node: AppArmor loaded in the kernel, seccomp as a file under `/var/lib/kubelet/seccomp`.
- A missing profile keeps the container from starting, so check `kubectl describe pod` first.

## Two Different Layers

| | AppArmor | seccomp |
|---|---|---|
| Controls | Resource access by path, capability, network | System calls |
| Profile location | Loaded into the kernel with `apparmor_parser` | JSON file in the kubelet seccomp directory |
| Localhost reference | Profile **name** | **Relative path** of the file |
| Check inside container | `/proc/1/attr/current` | `/proc/1/status` (`Seccomp:` line) |

![Comparison of what AppArmor and seccomp control, store and reference](/diagrams/en/cks-w2-apparmor-seccomp.svg)

## AppArmor

The field `appArmorProfile` is stable since Kubernetes 1.31. The older `container.apparmor.security.beta.kubernetes.io/...` annotations are deprecated.

```bash
# on the node
cat /sys/module/apparmor/parameters/enabled   # Y
sudo aa-status
sudo apparmor_parser -q /etc/apparmor.d/k8s-deny-write
```

```text
#include <tunables/global>

profile k8s-deny-write flags=(attach_disconnected) {
  #include <abstractions/base>
  file,
  deny /** w,
}
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: apparmor-demo
spec:
  securityContext:
    appArmorProfile:
      type: Localhost
      localhostProfile: k8s-deny-write
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
```

- Use the name after the `profile` keyword, not the file name.
- Load the profile on **every node** where the Pod might run, or pin the Pod with `nodeName` or a node selector.
- A container-level setting overrides the Pod-level one.
- `apparmor_parser -R` removes a profile; `-r` replaces it.

## seccomp

- Without a profile, containers run `Unconfined` unless the kubelet has `seccompDefault: true`.
- `RuntimeDefault` applies the container runtime's filter and suits most workloads.
- Custom profiles live under `/var/lib/kubelet/seccomp/`. The `localhostProfile` value is relative to that directory.

```json
{
  "defaultAction": "SCMP_ACT_LOG"
}
```

```json
{
  "defaultAction": "SCMP_ACT_ALLOW",
  "syscalls": [
    { "names": ["mkdir", "mkdirat"], "action": "SCMP_ACT_ERRNO" }
  ]
}
```

| Action | Effect |
|---|---|
| `SCMP_ACT_ALLOW` | Permit the call |
| `SCMP_ACT_ERRNO` | Fail the call with an error |
| `SCMP_ACT_LOG` | Permit and log |
| `SCMP_ACT_KILL` | Kill the thread |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: seccomp-demo
spec:
  securityContext:
    seccompProfile:
      type: Localhost
      localhostProfile: profiles/deny-mkdir.json
  containers:
  - name: app
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
```

To make `RuntimeDefault` the node-wide default, add `seccompDefault: true` to the kubelet configuration and restart the kubelet.

## Troubleshooting Order

1. `kubectl describe pod NAME` and read Events.
2. Which node was it scheduled on? Is the profile there?
3. AppArmor: `sudo aa-status | grep NAME`.
4. seccomp: `sudo ls /var/lib/kubelet/seccomp/profiles/`.
5. Spelling: profile name for AppArmor, relative path for seccomp.

> ⚠️ **Trap**: A privileged container is not confined by seccomp. Remove `privileged: true` first.

## Building a Profile Gradually

You rarely know in advance which calls or files a program needs, so observe before blocking.

- **seccomp**: start with a profile whose `defaultAction` is `SCMP_ACT_LOG`, exercise the application, then read the kernel or audit log on the node for the syscall numbers.
- Move to an allow list only after the list is complete; a missing call often shows up as `Operation not permitted`.
- **AppArmor**: load a profile in complain mode to log violations without blocking, then switch to enforce.

```bash
sudo aa-complain /etc/apparmor.d/k8s-deny-write
sudo aa-enforce /etc/apparmor.d/k8s-deny-write
sudo journalctl -k | grep -iE 'apparmor|seccomp|type=1326'
```

The `aa-complain` and `aa-enforce` tools come from the `apparmor-utils` package and may not be installed.

| Symptom | Where to look |
|---|---|
| `CreateContainerError` | Missing profile file or name |
| Command fails with `Permission denied` | AppArmor rule or file permissions |
| Command fails with `Operation not permitted` | seccomp or a dropped capability |

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, tutorials "Restrict a Container's Access to Resources with AppArmor" and "Restrict a Container's Syscalls with seccomp".

### Task 1. Apply an AppArmor profile

A profile file `/etc/apparmor.d/k8s-deny-write` exists on `node01`. Load it and run a Pod with it on that node.

**Solution**

```bash
ssh node01 'sudo apparmor_parser -q /etc/apparmor.d/k8s-deny-write'
kubectl run aa --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > aa.yaml
# add nodeName: node01 and securityContext.appArmorProfile, then:
kubectl apply -f aa.yaml
```

**Verify**

```bash
kubectl exec aa -- cat /proc/1/attr/current     # k8s-deny-write (enforce)
kubectl exec aa -- touch /tmp/x                 # Permission denied
```

### Task 2. Use the runtime default seccomp profile

Update Deployment `api` so that all containers use `RuntimeDefault`.

**Solution**

```bash
kubectl patch deployment api -p '{"spec":{"template":{"spec":{"securityContext":{"seccompProfile":{"type":"RuntimeDefault"}}}}}}'
```

**Verify**

```bash
kubectl rollout status deployment api
kubectl exec deploy/api -- grep Seccomp /proc/1/status    # Seccomp: 2
```

Check that no container-level setting overrides it.

### Task 3. Install a custom seccomp profile

**Solution**: create `/var/lib/kubelet/seccomp/profiles/deny-mkdir.json` on the node with the second JSON above, then apply `seccomp-demo` with `nodeName` set.

**Verify**

```bash
kubectl exec seccomp-demo -- mkdir /tmp/d     # Operation not permitted
```

### Task 4. Repair a Pod that cannot start

Pod `audit-app` is in `CreateContainerError` after a seccomp profile was added.

**Solution**

```bash
kubectl describe pod audit-app | tail -n 5       # which file is missing
kubectl get pod audit-app -o wide                # which node
kubectl get pod audit-app -o yaml > a.yaml       # check localhostProfile
ssh NODE 'sudo ls /var/lib/kubelet/seccomp/profiles'
```

Either copy the file to the expected path or correct the relative path, then `kubectl replace --force -f a.yaml`.

**Verify**: the Pod is `Running` and `grep Seccomp /proc/1/status` shows `2`.

Tomorrow covers Pod Security Standards and securityContext.

## 📖 Glossary

- **AppArmor** : A Linux security module that confines programs with profiles.
- **seccomp** : A kernel feature that filters system calls.
- **System call** : A request from a program to the kernel.
- **RuntimeDefault** : The profile supplied by the container runtime.
- **Localhost profile** : A custom profile that already exists on the node.
- **Unconfined** : Running without that restriction.
- **apparmor_parser** : The tool that loads profiles into the kernel.
- **seccompDefault** : A kubelet setting that applies `RuntimeDefault` to Pods with no profile.

## 📝 Practice Questions

**Question 1.** What value goes in `localhostProfile` for a seccomp profile stored at `/var/lib/kubelet/seccomp/profiles/a.json`?

A) `profiles/a.json`  
B) `/var/lib/kubelet/seccomp/profiles/a.json`  
C) `localhost/a`  
D) `a`  

**Answer: A**  
Explanation: The path is relative to the kubelet's seccomp root directory.

---

**Question 2.** A Pod with an AppArmor `Localhost` profile does not start on one node but works on another. What is the likely cause?

A) The Pod's ServiceAccount lacks permission to use AppArmor  
B) The API server rejects profiles on the second node  
C) The image must be rebuilt with the profile embedded  
D) The profile is not loaded on the failing node  

**Answer: D**  
Explanation: Profiles are per node and must be loaded wherever the Pod can be scheduled. RBAC and images play no part.

---

**Question 3.** Which statement correctly separates the two mechanisms?

A) AppArmor filters system calls, and seccomp controls file paths  
B) Both are configured only through kubelet flags, not the Pod  
C) seccomp filters system calls, and AppArmor controls resource access  
D) AppArmor is for nodes and seccomp is only for the control plane  

**Answer: C**  
Explanation: seccomp works at the system call level, AppArmor at the resource level. Both can be set in the Pod's securityContext.

---

**Question 4.** How do you make containers without an explicit profile use `RuntimeDefault` on a node?

A) Add a ClusterRole that requires seccomp for all ServiceAccounts  
B) Set `seccompDefault: true` in the kubelet configuration  
C) Set `--seccomp-profile=RuntimeDefault` on the scheduler  
D) Label the node with `seccomp=default`  

**Answer: B**  
Explanation: The setting is a kubelet option and takes effect after restarting the kubelet.

---

**Question 5.** Which command confirms the AppArmor profile applied to a container's main process?

A) `kubectl get pod NAME -o jsonpath='{.status.phase}'`  
B) `kubectl logs NAME --previous`  
C) `kubectl auth can-i use apparmor`  
D) `kubectl exec NAME -- cat /proc/1/attr/current`  

**Answer: D**  
Explanation: The attribute file shows the profile name and mode, such as enforce. The phase and logs do not show confinement.
