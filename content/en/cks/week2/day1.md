# Day 1 - Host OS Footprint, IAM, and Network Exposure

## 📌 Key Takeaways

- System Hardening (10%) is about removing what a node does not need: packages, services, kernel modules, accounts, and open ports.
- Find listeners with `ss -tulpn` and running services with `systemctl`, then disable what is unused.
- Least privilege applies to Linux users, groups, sudo rules, and cloud IAM roles attached to nodes.
- Only the required Kubernetes ports should be reachable, and only from the networks that need them.

## Why the Host Matters

A container shares the host kernel. Every extra service, package, or setuid tool on a node is something an attacker can use after escaping a container. Prefer a minimal operating system image and keep it patched.

## Services and Packages

```bash
systemctl list-units --type=service --state=running
systemctl status NAME
sudo systemctl disable --now NAME
sudo systemctl mask NAME
apt list --installed | grep NAME
sudo apt-get purge -y NAME
```

- `disable --now` stops the service and prevents start at boot. `mask` also blocks starting it manually or as a dependency.
- Never disable `kubelet` or the container runtime while hardening.

## Listening Ports

```bash
sudo ss -tulpn
sudo lsof -i :8080
ps -fp PID
```

Work from the port to the process, to the unit, to the package: `ss` shows the PID, `systemctl status PID` shows which unit owns it, and `dpkg -S /path/to/binary` shows the package.

![Steps tracing a listening port to its process, unit and package](/diagrams/en/cks-w2-port-to-package.svg)

## Kernel Modules

```bash
lsmod
sudo modprobe -r sctp
echo "blacklist sctp" | sudo tee /etc/modprobe.d/blacklist-sctp.conf
echo "install sctp /bin/false" | sudo tee -a /etc/modprobe.d/blacklist-sctp.conf
```

- `blacklist` stops automatic loading by alias; the `install` line also defeats explicit loading through modprobe.
- Confirm no workload needs the module before removing it.

## Users, Groups, and SSH

```bash
getent passwd | grep -v nologin
getent group sudo docker
sudo usermod -L olduser
sudo usermod -s /usr/sbin/nologin olduser
sudo gpasswd -d devuser docker
```

- Membership of a group that can use the container runtime socket is effectively root on the node.
- In `/etc/ssh/sshd_config`, set `PermitRootLogin no` and `PasswordAuthentication no` when keys are in place, then reload the SSH service.
- Review files in `/etc/sudoers.d/` and edit them with `visudo`.

## IAM for Nodes

- A cloud role attached to a node is usable by anything that can reach the metadata service, so give nodes only what kubelet and cloud integration require.
- Give applications their own identities through the provider's workload identity mechanism instead of widening the node role.
- Block Pod access to the metadata address with an egress NetworkPolicy (Week 1 Day 1).

## Minimising Network Exposure

| Port | Component | Who should reach it |
|---|---|---|
| 6443 | kube-apiserver | Nodes, operators, automation |
| 2379-2380 | etcd | Control plane only |
| 10250 | kubelet API | Control plane |
| 10257 | kube-controller-manager | Local or control plane |
| 10259 | kube-scheduler | Local or control plane |
| 10256 | kube-proxy health | Load balancers that need it |
| 30000-32767 | NodePort Services | Only intended clients |

```bash
sudo ufw allow from 10.0.0.0/24 to any port 22 proto tcp
sudo ufw deny 8080/tcp
sudo ufw status numbered
```

- Allow SSH **before** enabling a firewall with a default deny, or you lock yourself out.
- Container networking adds its own packet filter rules; test from another machine instead of trusting the rule list.
- Prefer ClusterIP Services; expose with NodePort or LoadBalancer only when needed.

## Restricting the Host from Inside Pods

`hostNetwork`, `hostPID`, `hostIPC`, `privileged`, and `hostPath` volumes all open the node to a container. Search for them.

```bash
kubectl get pods -A -o json | grep -nE '"(hostNetwork|hostPID|privileged)": true'
```

Pod Security Admission (Day 3) blocks them going forward.

## An Audit Routine for a Node

Work through the same list every time so nothing is missed.

1. `sudo ss -tulpn` and compare each listener with the node's role.
2. `systemctl list-units --type=service --state=running` for services nobody asked for.
3. `getent passwd` and `getent group sudo docker` for accounts and privileged members.
4. `lsmod` for modules the workload does not use.
5. `find / -xdev -perm -4000 -type f` to list setuid programs.

| Finding | Typical action |
|---|---|
| Web or file server on a worker | Stop, disable, purge |
| Unknown account with a shell | Lock it, set `nologin`, check keys |
| Runtime socket group has extra users | Remove them |
| Listener on all addresses but used locally | Bind it to `127.0.0.1` |

- Check `ss` again after each change. A service can be restarted by another unit or a socket unit.
- A socket unit (`NAME.socket`) may need to be disabled together with its service.
- Change one thing at a time on a live node so you can tell what broke.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, page "Ports and Protocols". Linux command help is available through the man pages on the terminal.

### Task 1. Remove an unwanted listener

A process is listening on TCP 8080 on `node01` and should not be.

**Solution**

```bash
ssh node01
sudo ss -tlpn | grep 8080        # note the PID
systemctl status PID             # find the unit
sudo systemctl disable --now UNIT
```

Purge the package as well if the task asks for removal.

**Verify**

```bash
sudo ss -tlpn | grep 8080 || echo "closed"
systemctl is-enabled UNIT
```

### Task 2. Remove root-equivalent access

User `dev` must not control the container runtime, and the old account `intern` must not log in.

**Solution**

```bash
sudo gpasswd -d dev docker
sudo usermod -L -s /usr/sbin/nologin intern
```

**Verify**

```bash
id dev
getent passwd intern
sudo passwd -S intern
```

`passwd -S` shows `L` for a locked password. Locking a password does not remove SSH keys, so check `authorized_keys` too.

### Task 3. Block a kernel module

**Solution**: add the two `sctp` lines above to a file in `/etc/modprobe.d/`, then run `sudo modprobe -r sctp`.

**Verify**: `lsmod | grep sctp` prints nothing and `sudo modprobe sctp` fails.

### Task 4. Harden SSH access

Disable root login and password authentication on `node01`.

**Solution**

```bash
sudo cp /etc/ssh/sshd_config /root/sshd_config.bak
sudo vi /etc/ssh/sshd_config     # PermitRootLogin no, PasswordAuthentication no
sudo sshd -t                     # syntax check
sudo systemctl reload ssh        # the unit is sshd on some distributions
```

**Verify**

```bash
sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication'
```

`sshd -T` prints the effective settings, so it also catches overrides from `/etc/ssh/sshd_config.d/`. Keep your current session open until a new login works.

Tomorrow covers AppArmor and seccomp.

## 📖 Glossary

- **Attack surface** : Everything an attacker could try to use.
- **Footprint** : The set of software and services present on a host.
- **Kernel module** : Code loaded into the running kernel.
- **Listener** : A process waiting for connections on a port.
- **IAM** : Management of identities and their permissions.
- **Workload identity** : A cloud identity assigned to an application instead of the node.
- **Host firewall** : Packet filtering configured on the node itself.
- **Mask** : A systemd setting that prevents a unit from being started.

## 📝 Practice Questions

**Question 1.** Which command shows listening TCP and UDP sockets with the owning process?

A) `lsmod`  
B) `systemctl list-unit-files`  
C) `ss -tulpn`  
D) `apt list --installed`  

**Answer: C**  
Explanation: `ss -tulpn` lists TCP and UDP listeners with process information. The other commands show modules, units, and packages.

---

**Question 2.** An unused service must not start at boot or be started as a dependency. What do you run?

A) `systemctl disable --now NAME` followed by `systemctl mask NAME`  
B) `systemctl stop NAME` only, since stopped services stay stopped  
C) `kill -9` on the main process of the service  
D) `systemctl reload NAME` after deleting its log files  

**Answer: A**  
Explanation: Stop and disable remove it from boot; masking also blocks manual or dependency starts.

---

**Question 3.** Why is membership in the `docker` group a security concern?

A) The group allows reading all Kubernetes Secrets through the API  
B) The group overrides RBAC rules for the user's kubeconfig  
C) The group lets the user change the kernel of the node directly  
D) Access to the runtime socket gives root-level control of the host  

**Answer: D**  
Explanation: Anyone who controls the runtime can start a privileged container with the host file system mounted. It is a node matter, separate from RBAC.

---

**Question 4.** Which port should be reachable only by control plane components?

A) 30000-32767  
B) 2379-2380  
C) 6443  
D) 22  

**Answer: B**  
Explanation: etcd stores all cluster state, so only the API server and etcd peers need it. NodePorts and the API server serve wider audiences.

---

**Question 5.** What is the best way to give one application access to a cloud storage API?

A) Give the application its own workload identity with only those permissions  
B) Add the storage permissions to the IAM role of every worker node  
C) Put an administrator access key in an environment variable of the Pod  
D) Let the Pod read node credentials from the metadata service  

**Answer: A**  
Explanation: A per-application identity limits the permissions to the workload that needs them. Widening the node role grants them to everything on the node.
