# Day 2 - CIS Benchmark, Ingress TLS, and Verifying Binaries

## 📌 Key Takeaways

- kube-bench checks a node against the CIS Kubernetes Benchmark and prints PASS, FAIL, WARN plus a remediation for each item.
- Control plane fixes usually mean editing `/etc/kubernetes/manifests/*.yaml`; kubelet fixes mean editing `/var/lib/kubelet/config.yaml` and restarting the kubelet.
- Ingress TLS needs a `kubernetes.io/tls` Secret in the same namespace, referenced under `spec.tls` with a matching host.
- Verify a downloaded binary with the published `.sha256` file and `sha256sum --check` before installing it.

## The CIS Benchmark and kube-bench

The CIS Kubernetes Benchmark is a list of recommended settings for the API server, controller manager, scheduler, etcd, kubelet, and related files. **kube-bench** (from Aqua Security) runs those checks on a node. Its documentation is not on the exam's allowed list, so learn the handful of options.

```bash
kube-bench run --targets master
kube-bench run --targets node
kube-bench run --targets master,node,etcd,policies
kube-bench run --targets master --check="1.2.1"
```

| Result | Meaning |
|---|---|
| PASS | The check is satisfied |
| FAIL | The check failed; read the remediation text |
| WARN | Needs manual judgement |
| INFO | Informational only |

- Target names depend on the benchmark version; `master` covers section 1 (control plane node) and `controlplane` covers section 3 (control plane configuration).
- The output prints a remediation for each failed ID. Apply only the IDs the task asks for.

## Applying a Remediation Safely

1. Back up the file outside the manifest directory: `cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/apiserver.bak`. A copy left inside the manifests directory may be run as another static Pod.
2. Edit the file. The kubelet notices the change and recreates the static Pod.
3. Watch it come back with `crictl ps` and `kubectl get pods -n kube-system`.
4. If the API server does not return, read `/var/log/pods/` or `crictl logs` for the flag that broke it.

Typical kubelet settings the benchmark asks for:

```yaml
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
authentication:
  anonymous:
    enabled: false
  webhook:
    enabled: true
authorization:
  mode: Webhook
readOnlyPort: 0
protectKernelDefaults: true
```

```bash
systemctl daemon-reload && systemctl restart kubelet
```

- `protectKernelDefaults: true` makes the kubelet fail to start if kernel parameters differ from its defaults, so check the journal after restarting.
- For etcd data directory and certificate file checks, the fix is usually ownership or permission: `chown`, `chmod 600`.

## TLS on Ingress

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout tls.key -out tls.crt \
  -subj "/CN=shop.example.com" \
  -addext "subjectAltName=DNS:shop.example.com"

kubectl -n shop create secret tls shop-tls --cert=tls.crt --key=tls.key

kubectl -n shop create ingress shop --class=nginx \
  --rule="shop.example.com/*=web:80,tls=shop-tls"
```

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  namespace: shop
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - shop.example.com
    secretName: shop-tls
  rules:
  - host: shop.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: web
            port:
              number: 80
```

- The Secret holds `tls.crt` and `tls.key`, and must live in the Ingress namespace.
- TLS terminates at the Ingress controller; traffic from the controller to the Pod is not encrypted by this setting.
- The controller decides how redirects behave. With ingress-nginx, the annotation `nginx.ingress.kubernetes.io/ssl-redirect: "true"` controls HTTP to HTTPS redirection.
- The community ingress-nginx controller was retired in March 2026. The Ingress API itself remains supported but frozen, and Gateway API is recommended for new work. The exam's allowed list still names the ingress-nginx configuration page.

## Verifying Platform Binaries

```bash
VERSION=v1.37.0
curl -LO "https://dl.k8s.io/release/${VERSION}/bin/linux/amd64/kubectl"
curl -LO "https://dl.k8s.io/release/${VERSION}/bin/linux/amd64/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
```

- Expected output is `kubectl: OK`.
- The same pattern works for `kubelet` and `kubeadm`: swap the file name.
- To compare against an installed binary, run `sha256sum $(which kubelet)` and compare with the published value for **the same version and architecture**.
- Release archives list their `sha512` sums in the release CHANGELOG.

> ⚠️ **Trap**: A checksum downloaded from the same untrusted place as the binary proves nothing. Take it from the official release location.

## Reading a kube-bench Result

A typical failed item has an ID, a description, and a remediation block at the end of the section. Work through it in this order.

1. Note the check ID the task names, for example `1.2.x` (API server) or `4.2.x` (kubelet).
2. Read the remediation: it says which file and which flag or field.
3. Find where that value is set now with `grep`, so you do not add a duplicate flag.
4. Change it, restart or wait, and rerun only that ID with `--check`.

![Loop of reading a failed kube-bench ID, fixing it and rerunning that check](/diagrams/en/cks-w1-kube-bench-loop.svg)

| ID prefix in recent benchmarks | Area |
|---|---|
| 1.x | Control plane components |
| 2.x | etcd |
| 3.x | Control plane configuration |
| 4.x | Worker nodes |
| 5.x | Policies |

Numbering differs between benchmark versions, so trust the IDs printed on the cluster in front of you.

## Hands-on Tasks

Exam-allowed reference: kubernetes.io/docs, pages "Ingress", "Install and Set Up kubectl on Linux", and "Kubelet Configuration (v1beta1)".

### Task 1. Fix a failing kubelet check

kube-bench reports that anonymous authentication is enabled on the kubelet of a worker node.

**Solution**

```bash
ssh node01
sudo cp /var/lib/kubelet/config.yaml /root/kubelet-config.bak
sudo vi /var/lib/kubelet/config.yaml   # authentication.anonymous.enabled: false
sudo systemctl restart kubelet
```

**Verify**

```bash
sudo kube-bench run --targets node
systemctl status kubelet --no-pager
curl -sk https://localhost:10250/pods   # expect Unauthorized
```

### Task 2. Serve a site over TLS

Create a TLS Secret `shop-tls` in `shop` and an Ingress for `shop.example.com` to Service `web:80`.

**Solution**: run the three commands in the TLS section above.

**Verify**

```bash
kubectl -n shop describe ingress shop
curl -kv --resolve shop.example.com:443:192.0.2.10 https://shop.example.com/
```

Replace `192.0.2.10` with the Ingress controller address. The `-v` output shows the certificate subject.

### Task 3. Detect a tampered binary

Check whether `/opt/candidate/kubectl` matches the official v1.37.0 release.

**Solution**

```bash
curl -LO https://dl.k8s.io/release/v1.37.0/bin/linux/amd64/kubectl.sha256
echo "$(cat kubectl.sha256)  /opt/candidate/kubectl" | sha256sum --check
```

**Verify**: `OK` means it matches. `FAILED` means do not run the file.

### Task 4. Fix etcd data directory permissions

kube-bench reports that the etcd data directory is too open or has the wrong owner.

**Solution**

```bash
ps -ef | grep -o -- '--data-dir=[^ ]*' | head -1
stat -c '%a %U:%G' /var/lib/etcd
sudo chmod 700 /var/lib/etcd
sudo chown etcd:etcd /var/lib/etcd   # create the user first if the check requires it
```

**Verify**: rerun `kube-bench run --targets master --check="1.1.11,1.1.12"` (the etcd data directory items are in section 1, not in the `etcd` target; IDs vary by benchmark version) and check that etcd Pods are still `Running`. A wrong owner can stop etcd, so confirm before moving on.

Tomorrow covers RBAC least privilege and ServiceAccounts.

## 📖 Glossary

- **CIS Benchmark** : A published list of recommended secure configuration settings.
- **kube-bench** : A tool that runs CIS Kubernetes checks on a node.
- **Remediation** : The fix suggested for a failed check.
- **Static Pod** : A Pod the kubelet runs directly from a manifest file on the node.
- **TLS Secret** : A Secret of type `kubernetes.io/tls` holding a certificate and key.
- **TLS termination** : The point where encrypted traffic is decrypted.
- **Checksum** : A hash used to confirm a file is unchanged.
- **SAN** : The certificate field listing the host names it is valid for.

## 📝 Practice Questions

**Question 1.** After a kube-bench failure you must set a kubelet option in its configuration file. Which step makes the change take effect?

A) Run `kubectl apply -f /var/lib/kubelet/config.yaml`  
B) Restart the API server static Pod by moving its manifest  
C) Run `systemctl restart kubelet` on that node  
D) Delete the node object and wait for it to register again  

**Answer: C**  
Explanation: The kubelet reads its configuration file when it starts. It is a node service, so it is not applied through the API.

---

**Question 2.** Where should a backup of `kube-apiserver.yaml` be stored before editing it?

A) Outside the static Pod manifest directory, for example under `/root`  
B) In `/etc/kubernetes/manifests` with a `.bak` suffix next to the original  
C) In a ConfigMap inside the `kube-system` namespace  
D) In the etcd data directory so that it is included in snapshots  

**Answer: A**  
Explanation: The kubelet watches the manifest directory and can treat a backup copy as another Pod definition. Keep copies elsewhere.

---

**Question 3.** An Ingress references `secretName: shop-tls`, but the controller serves a default certificate. Which cause fits best?

A) The Secret has type `kubernetes.io/tls` and contains `tls.crt`  
B) The Ingress uses `pathType: Prefix` for the root path  
C) The Service behind the Ingress is of type ClusterIP  
D) The Secret was created in a different namespace from the Ingress  

**Answer: D**  
Explanation: An Ingress can only use a TLS Secret in its own namespace. The other items are normal configuration.

---

**Question 4.** Which command correctly checks a downloaded `kubelet` against its `.sha256` file?

A) `sha256sum kubelet.sha256 --check`  
B) `echo "$(cat kubelet.sha256)  kubelet" | sha256sum --check`  
C) `openssl verify -CAfile kubelet.sha256 kubelet --check-checksum`  
D) `md5sum -c kubelet.sha256 kubelet`  

**Answer: B**  
Explanation: The published file holds only the hash, so you build a line with the hash, two spaces, and the file name, then pipe it to `sha256sum --check`.

---

**Question 5.** Which kube-bench invocation runs only the checks for worker node components?

A) `kube-bench run --targets policies`  
B) `kube-bench run --targets etcd`  
C) `kube-bench run --targets node`  
D) `kube-bench run --targets master`  

**Answer: C**  
Explanation: The `node` target covers the kubelet and kube-proxy checks. `master` covers control plane components, and `policies` covers cluster policy items.
