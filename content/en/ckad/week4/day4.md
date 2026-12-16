# Day 4 - Full Practice Task Set

## 📌 Key Takeaways

- This set has 15 tasks, matching the exam's 15-20 range. Give yourself 2 hours.
- Read the whole task, note namespace and names, then verify before moving on.
- Skip a task that stalls and return to it.
- Generate YAML with `kubectl create` or `run` plus `--dry-run=client -o yaml`; type by hand only what has no generator.
- Score yourself per domain and review the weakest one. The pass mark of the real exam is 66%.

## How to run the set

```bash
export do="--dry-run=client -o yaml"
kubectl config set-context --current --namespace=NAMESPACE
```

- Use a disposable cluster such as kind or minikube. Tasks 10 and 11 need an ingress controller and a network plugin that enforces policies.
- Create namespaces first: `kubectl create ns p1`.
- All tasks use namespace `p1`. Weights are this set's own, not official.

| Domain | Official weight | Tasks here |
|---|---|---|
| Environment, Configuration and Security | 25% | 1-4 |
| Design and Build | 20% | 5-7 |
| Deployment | 20% | 8-9, 15 |
| Services and Networking | 20% | 10-12 |
| Observability and Maintenance | 15% | 13-14 |

![Read the task, confirm namespace and names, solve, verify, then go on to the next one.](/diagrams/en/ckad-w4-mock-loop.svg)

## Hands-on Tasks

Allowed documentation: kubernetes.io/docs, kubernetes.io/blog, helm.sh/docs

### Tasks 1-4: configuration and security

1. Create ConfigMap `cfg` with `LEVEL=info` and Pod `t1` (`nginx:1.27`) receiving it through `envFrom`.
2. Create Secret `pw` with `pass=x9` and mount it in Pod `t2` at `/etc/pw`.
3. Create ServiceAccount `bot` allowed to list Pods, and run Pod `t3` as it.
4. Run Pod `t4` (`busybox:1.36`, sleeping) as UID 1000 with all capabilities dropped and requests of 50m CPU and 32Mi.

Solution:

```bash
kubectl create cm cfg --from-literal=LEVEL=info
kubectl run t1 --image=nginx:1.27 $do > t1.yaml       # add envFrom
kubectl create secret generic pw --from-literal=pass=x9
kubectl run t2 --image=nginx:1.27 $do > t2.yaml       # add volume
kubectl create sa bot
kubectl create role bot --verb=list --resource=pods
kubectl create rolebinding bot --role=bot --serviceaccount=p1:bot
kubectl run t3 --image=nginx:1.27 $do > t3.yaml       # add serviceAccountName
kubectl run t4 --image=busybox:1.36 $do --command -- sleep 3600 > t4.yaml
```

Verify:

```bash
kubectl exec t1 -- printenv LEVEL
kubectl exec t2 -- cat /etc/pw/pass
kubectl auth can-i list pods --as=system:serviceaccount:p1:bot
kubectl exec t4 -- id
```

### Tasks 5-7: design and build

5. Create Job `once` that runs `date` with `busybox:1.36` and at most 2 retries.
6. Create CronJob `tick` running `date` every 5 minutes.
7. Run Pod `t7` in which an init container writes `ready` to a shared `emptyDir` and the main nginx container serves it as `index.html`.

Solution:

```bash
kubectl create job once --image=busybox:1.36 $do -- date > job.yaml   # add backoffLimit: 2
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

Verify:

```bash
kubectl get job once
kubectl get cronjob tick
kubectl exec t7 -c nginx -- cat /usr/share/nginx/html/index.html
```

### Tasks 8-9 and 15: deployment

8. Create Deployment `web` (`nginx:1.27`, 3 replicas) with `maxSurge: 1` and `maxUnavailable: 0`, then update it to `nginx:1.28`.
9. Roll `web` back to the previous revision.
15. Write a Kustomize overlay that sets the namePrefix `prod-` on a base Deployment.

Solution:

```bash
kubectl create deploy web --image=nginx:1.27 --replicas=3
kubectl patch deploy web -p '{"spec":{"strategy":{"rollingUpdate":{"maxSurge":1,"maxUnavailable":0}}}}'
kubectl set image deploy/web nginx=nginx:1.28
kubectl rollout status deploy/web
kubectl rollout undo deploy/web
printf 'resources:\n- ../base\nnamePrefix: prod-\n' > overlay/kustomization.yaml
```

Verify:

```bash
kubectl rollout history deploy/web
kubectl kustomize overlay
```

### Tasks 10-12: services and networking

10. Expose `web` as ClusterIP `web` on port 80 and add an Ingress for `web.example.com`.
11. Allow ingress to `app=web` only from Pods labelled `role=client`.
12. A Service `broken` has no endpoints. Fix it.

Solution:

```bash
kubectl expose deploy web --port=80
kubectl create ingress web --rule="web.example.com/*=web:80"
kubectl apply -f netpol.yaml      # podSelector app=web, from podSelector role=client
kubectl get pods --show-labels; kubectl edit svc broken
```

Verify:

```bash
kubectl get ingress,netpol
kubectl get endpointslices -l kubernetes.io/service-name=broken
```

### Tasks 13-14: observability

13. Add to `web` a readiness probe on `/` port 80 and a liveness probe on the same.
14. Save the logs of the previous instance of a crashing Pod `crash` to `/tmp/crash.log`, and the name of the Pod using most CPU to `/tmp/top.txt`.

Solution:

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

Verify:

```bash
kubectl describe deploy web | grep -E 'Liveness|Readiness'
cat /tmp/top.txt
```

`kubectl top` needs the metrics server.

## Reference manifests

Compare with these after trying the tasks. Task 11 uses this policy:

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

Additions to the generated Pods of tasks 1-4:

```yaml
# t1: under the container
envFrom:
- configMapRef: {name: cfg}
# t2: under spec, with a matching volumeMounts entry at /etc/pw
volumes:
- {name: pw, secret: {secretName: pw}}
# t3: under spec
serviceAccountName: bot
# t4: under the container
securityContext: {runAsUser: 1000, capabilities: {drop: ["ALL"]}}
resources:
  requests: {cpu: 50m, memory: 32Mi}
```

For task 15, create the two directories first and give the base its own `kustomization.yaml`:

```bash
mkdir -p base overlay
kubectl create deploy demo --image=nginx:1.27 --dry-run=client -o yaml > base/deploy.yaml
printf 'resources:\n- deploy.yaml\n' > base/kustomization.yaml
```

## 📖 Glossary

- **generator** : A kubectl command that produces a manifest for you.
- **dry run** : Building the object without saving it to the cluster.
- **backoffLimit** : The number of retries before a Job is marked failed.
- **revision** : A recorded version of a Deployment's Pod template.
- **overlay** : A Kustomize directory that changes a base.
- **metrics server** : The add-on that supplies the data for `kubectl top`.

## 📝 Practice Questions

**Question 1.** Which command generates a Job manifest without creating the Job?

A) `kubectl run once --image=busybox --job --dry-run=client`  
B) `kubectl explain job --image=busybox -o yaml`  
C) `kubectl get job once -o yaml --dry-run=client`  
D) `kubectl create job once --image=busybox --dry-run=client -o yaml`  

**Answer: D**  
Explanation: `kubectl create job` with a client dry run prints the manifest. `run` creates Pods only, `explain` documents fields, and `get` reads an existing object.

---

**Question 2.** After an update the new Pods crash. What restores the previous version fastest?

A) `kubectl rollout undo deployment/web`  
B) `kubectl delete deployment web` and reapply  
C) `kubectl scale deployment web --replicas=0`  
D) `kubectl rollout restart deployment/web`  

**Answer: A**  
Explanation: `undo` returns to the previous revision. Deleting loses availability, scaling to zero stops the application, and restart keeps the broken template.

---

**Question 3.** `kubectl logs crash` is empty because the container has just restarted. What do you add?

A) `--since=1s`  
B) `--all-pods`  
C) `--previous`  
D) `--follow=false`  

**Answer: C**  
Explanation: `--previous` reads the log of the terminated instance. The other options still read the current one.

---

**Question 4.** A task states a namespace you have not used before. What is the safest habit?

A) Run everything in `default` and move the objects afterwards  
B) Pass `-n` or set the context namespace, then verify there  
C) Add `-A` to every `create` command so it lands correctly  
D) Edit `/etc/hosts` so the namespace resolves  

**Answer: B**  
Explanation: Objects must exist in the stated namespace to be scored. Objects cannot be moved, `-A` is for listing, and name resolution is unrelated.

---

**Question 5.** Which objects do you need so that `http://web.example.com` reaches Pods of Deployment `web` through an existing ingress controller?

A) A NodePort Service and a NetworkPolicy for the host  
B) A headless Service and a ConfigMap with the host name  
C) A Service for the Pods and an Ingress rule for the host  
D) An ExternalName Service pointing at the Deployment  

**Answer: C**  
Explanation: The controller routes by the Ingress rule to a Service that selects the Pods. Policies and ConfigMaps do not route, and ExternalName points to a DNS name, not a Deployment.
