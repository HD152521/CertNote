# Day 4 - PVCs, StorageClasses, and Dynamic Provisioning

## 📌 Key Takeaways

- A **PVC** is a namespaced request for storage. It binds one-to-one to a PV that satisfies its class, size, access modes, and volume mode.
- A **StorageClass** names a provisioner that creates PVs on demand. That is **dynamic provisioning**.
- `volumeBindingMode: WaitForFirstConsumer` delays binding until a Pod that uses the claim is scheduled, so a `Pending` PVC can be normal.
- Omitting `storageClassName` uses the default class. Setting it to `""` asks for a class-less, static PV.

## Static and Dynamic Provisioning

| | Static | Dynamic |
|---|---|---|
| Who creates the PV | An administrator, in advance | The provisioner, when a claim appears |
| Needs a StorageClass | No | Yes |
| Size | Whatever the PV has; may exceed the request | What the claim asks for, subject to the driver |

![Dynamic provisioning flow with WaitForFirstConsumer](/diagrams/en/cka-w3-dynamic-provisioning.svg)

## Writing a PVC

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: app
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
```

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app
  namespace: app
spec:
  containers:
  - name: nginx
    image: nginx
    volumeMounts:
    - name: data
      mountPath: /usr/share/nginx/html
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data
```

A claim binds to a PV only when all of these hold:

- Same `storageClassName`
- PV capacity is at least the request
- PV offers the requested access modes
- Same `volumeMode`
- The claim's `selector`, if any, matches the PV labels

Binding is exclusive. If a 10Gi PV satisfies a 500Mi claim, the whole PV is taken. To force a specific PV, set `spec.volumeName` in the claim.

## StorageClass

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: example.csi.driver
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
parameters:
  type: ssd
```

| Field | Meaning | Default |
|---|---|---|
| `provisioner` | Which plugin or CSI driver creates volumes | Required |
| `parameters` | Driver-specific settings | None |
| `reclaimPolicy` | Applied to provisioned PVs | `Delete` |
| `volumeBindingMode` | `Immediate` or `WaitForFirstConsumer` | `Immediate` |
| `allowVolumeExpansion` | Whether claims may grow | Not allowed |
| `mountOptions` | Options for dynamically created PVs | None |

- `kubernetes.io/no-provisioner` creates nothing. It is used with `local` volumes so that binding can wait for scheduling.
- A `local` PV must declare `nodeAffinity` saying which node holds the disk.

### The Default Class

```bash
kubectl get storageclass
kubectl patch storageclass fast -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
```

- The default shows `(default)` next to its name.
- Keep only one. If several are marked, the most recently created one is used.
- A claim with **no** `storageClassName` field gets the default. A claim with `storageClassName: ""` never does.
- If a default appears later, existing claims without a class are updated to use it.

### Binding Mode

- `Immediate` provisions as soon as the claim is created, possibly in a zone or node where the Pod cannot run.
- `WaitForFirstConsumer` waits for a Pod, then provisions where the scheduler can place it. `kubectl describe pvc` shows a message about waiting for the first consumer.
- Do not set `spec.nodeName` on such a Pod. It bypasses the scheduler and the claim stays `Pending`. Use `nodeSelector` instead.

## Expanding a Claim

```bash
kubectl patch pvc data -n app -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'
kubectl get pvc data -n app
kubectl describe pvc data -n app
```

- The StorageClass must have `allowVolumeExpansion: true`.
- Claims can only grow, never shrink.
- The condition `FileSystemResizePending` means the volume grew and the file system is still waiting to be resized, typically until a Pod mounts it.

## StatefulSets and Claims

`volumeClaimTemplates` in a StatefulSet creates one PVC per replica, named from the template and the Pod, such as `data-db-0`. Deleting or scaling down the StatefulSet leaves those claims in place by default.

## Diagnosing a Pending Claim

1. `kubectl describe pvc <name>` and read the events.
2. `kubectl get sc`: does the named class exist, and is there a default if none is named?
3. Static case: compare class, capacity, access modes, and `volumeMode` with `kubectl get pv`.
4. `WaitForFirstConsumer`: is there a Pod using the claim, and can it be scheduled?
5. Dynamic case: are the provisioner Pods running? Check their logs.

## Claims in Controllers

A Deployment with several replicas that all name the same `claimName` shares one volume. With `ReadWriteOnce`, replicas on other nodes cannot attach it and stay in `ContainerCreating` with an attach error. Choose one of these:

| Need | Choice |
|---|---|
| Each replica has its own data | StatefulSet with `volumeClaimTemplates` |
| All replicas read and write the same files | A driver that offers `ReadWriteMany` |
| A single writer | One replica, with the `Recreate` strategy |

```yaml
volumeClaimTemplates:
- metadata:
    name: data
  spec:
    accessModes: ["ReadWriteOnce"]
    storageClassName: fast
    resources:
      requests:
        storage: 1Gi
```

### Useful Views

```bash
kubectl get pv,pvc -A
kubectl get pv --sort-by=.spec.capacity.storage
kubectl get pvc data -o jsonpath='{.spec.volumeName}{"\n"}'
kubectl get events -A --field-selector involvedObject.kind=PersistentVolumeClaim
```

Sorting by capacity is a common small task. Write the output to the file the task names and open it to confirm the order.

## Hands-on Tasks

Exam docs to search: "Persistent Volumes", "Storage Classes", and "Change the default StorageClass" on kubernetes.io/docs.

### Task 1: Static PV, PVC, and Pod

A PV `pv-web` (1Gi, RWO, class `manual`) exists. Claim 500Mi as `web-claim` and mount it at `/data` in Pod `web`.

```bash
cat <<'EOF' | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: web-claim
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
EOF
kubectl run web --image=nginx --dry-run=client -o yaml > web.yaml
# add volumes[].persistentVolumeClaim.claimName: web-claim and mountPath /data
kubectl apply -f web.yaml
kubectl get pvc web-claim
kubectl exec web -- df -h /data
```

### Task 2: A new StorageClass

Create class `slow` with provisioner `kubernetes.io/no-provisioner`, binding mode `WaitForFirstConsumer`, and make sure it is not the default.

```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: slow
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer
```

```bash
kubectl apply -f sc.yaml
kubectl get sc slow
```

### Task 3: Move the default

Make `fast` the only default class.

```bash
kubectl patch sc standard -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl patch sc fast -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
kubectl get sc
```

### Task 4: Pin a claim to one volume

Two PVs match, but the claim must use `pv-reports`.

```yaml
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  volumeName: pv-reports
  resources:
    requests:
      storage: 500Mi
```

```bash
kubectl apply -f reports-claim.yaml
kubectl get pvc -o custom-columns=NAME:.metadata.name,VOLUME:.spec.volumeName,STATUS:.status.phase
```

## 📖 Glossary

- **PVC** : A request for storage made from within a namespace.
- **Binding** : Pairing one claim with one volume.
- **StorageClass** : A description of a kind of storage and how to create it.
- **Provisioner** : The component that creates volumes on demand.
- **Dynamic provisioning** : Creating a PV automatically when a claim asks for it.
- **WaitForFirstConsumer** : A binding mode that waits for a Pod before provisioning.
- **Volume expansion** : Increasing the size of an existing claim.

## 📝 Practice Questions

**Question 1.** A new PVC is `Pending`. Its class uses `WaitForFirstConsumer` and no Pod references it yet. What should you do?

A) Delete and recreate the StorageClass  
B) Create the Pod that uses the claim  
C) Set `reclaimPolicy` to `Recycle`  
D) Restart the API server  

**Answer: B**  
Explanation: This binding mode deliberately waits until a consumer is scheduled. Nothing is broken.

---

**Question 2.** A claim must bind to a static PV that has no class, although the cluster has a default StorageClass. What do you write?

A) Leave out `storageClassName`  
B) Set `storageClassName: default`  
C) Set `volumeMode: Block`  
D) Set `storageClassName: ""`  

**Answer: D**  
Explanation: An omitted field picks up the default class. An empty string explicitly asks for no class and disables dynamic provisioning.

---

**Question 3.** Patching a PVC from 1Gi to 5Gi is rejected. What is the most likely reason?

A) The class does not set `allowVolumeExpansion: true`  
B) A PVC is immutable after creation, so its storage request can never change  
C) The Pod must be deleted before any patch is accepted  
D) The namespace has no LimitRange  

**Answer: A**  
Explanation: Expansion is permitted only when the StorageClass allows it. Many drivers can resize while the Pod is running.

---

**Question 4.** What is the reclaim policy of a dynamically provisioned PV when the StorageClass does not specify one?

A) `Retain`  
B) `Recycle`  
C) `Delete`  
D) It has none until a Pod mounts it  

**Answer: C**  
Explanation: StorageClass `reclaimPolicy` defaults to `Delete`, so deleting the claim removes the underlying storage.

---

**Question 5.** A 1Gi PVC requesting `ReadWriteMany` stays `Pending`. The only available PV is 5Gi, `ReadWriteOnce`, with a matching class. Why does it not bind?

A) The PV is larger than the request  
B) A claim can never bind to a PV that an administrator created by hand  
C) Binding requires identical names for the PV and the PVC  
D) The PV does not offer the requested access mode  

**Answer: D**  
Explanation: A larger PV is acceptable, but the access mode must be one the PV offers. Names do not matter.
