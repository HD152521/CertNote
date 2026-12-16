# Day 4 - Logs, CLI Monitoring, and Debugging

## 📌 Key Takeaways

- Work from the outside in: status, events, logs, then a shell or a debug container.
- `kubectl logs` reads stdout and stderr; `--previous` reads the instance that crashed.
- `kubectl top` shows current CPU and memory and requires the metrics API (Metrics Server).
- `kubectl debug` adds an ephemeral container to a running Pod, useful for images without a shell.
- Events are kept only for a limited time, so read them early.

## Reading Pod State

```bash
kubectl get pods -o wide
kubectl describe pod NAME
kubectl get events --sort-by=.metadata.creationTimestamp
kubectl events --for pod/NAME
kubectl get pod NAME -o jsonpath='{.status.containerStatuses[0].lastState}'
```

| Status or reason | Meaning | Check |
|---|---|---|
| `Pending` | Not scheduled or volume not ready | Events, resources, taints, PVC |
| `ImagePullBackOff` | Cannot pull the image | Name, tag, pull secret |
| `CreateContainerConfigError` | Configuration reference broken | ConfigMap, Secret, key |
| `CrashLoopBackOff` | Repeated exit after start | `logs --previous`, command |
| `OOMKilled` | Exceeded the memory limit (exit code 137) | Limit and memory use |
| `Completed` | Exited with code 0 | Expected for Jobs only |

## Logs

```bash
kubectl logs NAME
kubectl logs NAME -c sidecar
kubectl logs NAME --previous
kubectl logs -f NAME --tail=50
kubectl logs NAME --since=10m --timestamps
kubectl logs -l app=web --all-containers --prefix
kubectl logs deploy/web
kubectl logs job/backup
```

- `deploy/web` picks one Pod of the Deployment. Use a label selector to read them all.
- If an application writes to a file instead of stdout, `logs` shows nothing; read the file with `exec` or add a sidecar.
- Write a task's required output to a file exactly where asked: `kubectl logs NAME > /opt/out/NAME.log`.

## Monitoring from the CLI

```bash
kubectl top nodes
kubectl top pods -A --sort-by=cpu
kubectl top pod NAME --containers
kubectl top pods -l app=web --sort-by=memory
```

- `error: Metrics API not available` means Metrics Server is not installed or not ready.
- `top` is a current snapshot, not history.

## Executing Into a Pod

```bash
kubectl exec -it NAME -- sh
kubectl exec NAME -c app -- env
kubectl port-forward pod/NAME 8080:80
kubectl cp NAME:/var/log/app.log ./app.log
```

- `port-forward` tests an application without creating a Service.
- `kubectl cp` needs `tar` in the container.

## Ephemeral Debug Containers

```bash
kubectl debug -it NAME --image=busybox:1.37 --target=app
kubectl debug NAME -it --copy-to=NAME-debug --share-processes --image=busybox:1.37
kubectl debug NAME -it --copy-to=NAME-debug --container=app -- sh
kubectl debug node/NODE -it --image=busybox:1.37
```

| Form | Use |
|---|---|
| `--target=CONTAINER` | See the processes of that container (needs runtime support) |
| `--copy-to` | Debug a copy without touching the original |
| `--container` with a command | Change the start command of the copy to inspect a crashing app |
| `node/NODE` | Start a Pod on the node; its file system is mounted at `/host` |

- An ephemeral container cannot be removed from a Pod once added, and it has no ports or probes.
- Delete debug copies and node debug Pods when you finish.

## Testing Connectivity

```bash
kubectl run tmp --rm -it --image=busybox:1.37 --restart=Never -- sh
# inside: wget -qO- http://web:80   /   nslookup web
```

## A Troubleshooting Order That Saves Time

1. `kubectl get pod -o wide`: which status, which node, how many restarts.
2. `kubectl describe pod`: events at the bottom, then container state and last state.
3. `kubectl logs`, with `--previous` if it restarted.
4. Check the objects it depends on: ConfigMap, Secret, PVC, ServiceAccount.
5. Test from inside: `exec`, `debug`, or a temporary busybox Pod.

| Exit code | Usual meaning |
|---|---|
| 0 | Finished normally |
| 1 | Application error |
| 126 | Command found but not executable |
| 127 | Command not found |
| 137 | Killed with SIGKILL, often out of memory |
| 143 | Terminated with SIGTERM |

![Narrow the cause by status, events, logs, dependencies and then tests from inside.](/diagrams/en/ckad-w2-debug-order.svg)

## Formatting Output

```bash
kubectl get pods --sort-by=.status.startTime
kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName
kubectl get pods --field-selector=status.phase=Pending -A
kubectl get pod NAME -o jsonpath='{.status.containerStatuses[*].restartCount}'
```

- These forms answer tasks such as "write the names of all Pending Pods to a file".
- Check the file after writing it with `cat`; an empty file scores nothing.

## Hands-on Tasks

Allowed reference: "Debug Running Pods" and the "kubectl Quick Reference" on `kubernetes.io/docs`.

**Task 1.** Pod `crash` keeps restarting. Save the previous logs to `/tmp/crash.log` and fix the command.

```bash
kubectl run crash --image=busybox:1.37 -- sh -c "echo missing config; exit 1"
kubectl logs crash --previous > /tmp/crash.log
kubectl get pod crash -o yaml > crash.yaml
kubectl delete pod crash
# edit args to: ["sh","-c","echo ok; sleep 3600"]
kubectl apply -f crash.yaml
kubectl get pod crash        # Running
```

**Task 2.** Write the name of the Pod in namespace `prod` that uses the most CPU into `/tmp/top.txt`.

```bash
kubectl top pods -n prod --sort-by=cpu --no-headers | head -1 | awk '{print $1}' > /tmp/top.txt
cat /tmp/top.txt
```

**Task 3.** A distroless container has no shell. Inspect its processes.

```bash
kubectl debug -it api --image=busybox:1.37 --target=api -- sh
# inside: ps
# verify
kubectl get pod api -o jsonpath='{.spec.ephemeralContainers[*].name}'
```

**Task 4.** Write the names of all Pods in namespace `prod` that have restarted, with their restart counts, to `/tmp/restarts.txt`.

```bash
kubectl get pods -n prod --no-headers \
  -o custom-columns=NAME:.metadata.name,R:.status.containerStatuses[0].restartCount \
  | awk '$2 > 0' > /tmp/restarts.txt
cat /tmp/restarts.txt
```

### When Logs Are Empty

- The container never started: read events instead.
- The application logs to a file: read the file or add a sidecar.
- You are reading the wrong container: add `-c`.
- The container restarted a moment ago: add `--previous`.

## Debugging a Service That Does Not Answer

1. Are the Pods `Running` and ready?
2. Does `kubectl get endpointslices -l kubernetes.io/service-name=NAME` list addresses?
3. Do the Service `selector` and Pod labels match?
4. Is `targetPort` the port the process listens on?
5. Does a request to the Pod IP work from a temporary Pod?
6. Is a NetworkPolicy blocking the traffic?

```bash
kubectl get svc web -o jsonpath='{.spec.selector} {.spec.ports}'
kubectl get pods -l app=web -o wide
```

- If the Pod IP answers but the Service does not, the fault is in the Service definition.
- If the Pod IP does not answer either, the fault is in the application, its port or a policy.

## 📖 Glossary

- **Event** : A short-lived record of something that happened to an object.
- **Exit code** : The number a process returns when it ends; 0 is success.
- **Metrics Server** : The component that supplies the data for `kubectl top`.
- **Ephemeral container** : A temporary container added to a running Pod for debugging.
- **Port forwarding** : Tunnelling a local port to a Pod through the API server.
- **OOMKilled** : The container was stopped for using more memory than allowed.

## 📝 Practice Questions

**Question 1.** A container was killed and restarted. Which command shows the output of the killed instance?

A) `kubectl logs NAME --previous`  
B) `kubectl logs NAME --since=0s`  
C) `kubectl describe pod NAME --logs`  
D) `kubectl exec NAME -- cat /dev/stdout`  

**Answer: A**  
Explanation: `--previous` returns the logs of the earlier container instance.

---

**Question 2.** What must be present for `kubectl top pods` to work?

A) An Ingress controller  
B) A CronJob that periodically saves an etcd snapshot of node usage  
C) A logging sidecar  
D) Metrics Server providing the metrics API  

**Answer: D**  
Explanation: `top` reads the metrics API, which Metrics Server normally serves.

---

**Question 3.** An image has no shell and you need to inspect a running Pod. What fits best?

A) `kubectl exec -it NAME -c CONTAINER -- bash --install-if-missing --image=busybox`  
B) `kubectl attach NAME --shell`  
C) `kubectl debug -it NAME --image=busybox --target=CONTAINER`  
D) `kubectl cp NAME:/bin/sh .`  

**Answer: C**  
Explanation: An ephemeral debug container brings its own tools into the Pod.

---

**Question 4.** A Pod is `Pending`. What should you look at first?

A) `kubectl logs`  
B) `kubectl describe pod` and its events  
C) `kubectl exec` into the container  
D) `kubectl top pod`  

**Answer: B**  
Explanation: The container has not started, so there are no logs or processes. Events explain why it was not scheduled.

---

**Question 5.** A container's last state shows reason `OOMKilled`. Which change addresses it?

A) Increase `periodSeconds` on the liveness probe so the container is checked less often  
B) Add a toleration  
C) Raise the memory limit or reduce the application's memory use  
D) Change `imagePullPolicy` to `Always`  

**Answer: C**  
Explanation: `OOMKilled` means the memory limit was exceeded (or the node ran short of memory).
