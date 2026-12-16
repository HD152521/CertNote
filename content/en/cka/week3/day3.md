# Day 3 - Volumes, Access Modes, and Reclaim Policies

## 📌 Key Takeaways

- A container's own filesystem is lost when the container is replaced. A **volume** outlives the container; how long it outlives the Pod depends on its type.
- `emptyDir` lives as long as the Pod. `hostPath` ties data to one node. A **PersistentVolume (PV)** exists independently of any Pod.
- Access modes are `ReadWriteOnce`, `ReadOnlyMany`, `ReadWriteMany`, and `ReadWriteOncePod`. `ReadWriteOnce` means one **node**, not one Pod.
- Reclaim policy `Retain` keeps data after the claim is deleted; `Delete` removes the volume and its storage.

## Volume Basics

A volume is declared once in `spec.volumes` and mounted per container with `volumeMounts`. The two are joined by `name`.

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: shared
spec:
  containers:
  - name: writer
    image: busybox:1.36
    command: ["sh", "-c", "while true; do date >> /data/log; sleep 5; done"]
    volumeMounts:
    - name: scratch
      mountPath: /data
  - name: reader
    image: busybox:1.36
    command: ["sh", "-c", "touch /data/log; tail -f /data/log"]
    volumeMounts:
    - name: scratch
      mountPath: /data
      readOnly: true
  volumes:
  - name: scratch
    emptyDir: {}
```

## Common Volume Types

| Type | Lifetime | Typical use |
|---|---|---|
| `emptyDir` | The Pod | Scratch space, sharing between containers |
| `hostPath` | The node | Node agents that read node files |
| `configMap`, `secret` | Source object | Injecting configuration files |
| `downwardAPI` | The Pod | Exposing Pod metadata as files |
| `projected` | Sources | Combining several of the above into one directory |
| `persistentVolumeClaim` | The claim and volume | Data that must survive the Pod |

Details worth remembering:

- `emptyDir` survives a container restart, but is deleted when the Pod is removed from the node.
- `emptyDir.medium: Memory` uses RAM. What it holds counts against memory limits, and `sizeLimit` caps it.
- `hostPath` accepts a `type` such as `Directory`, `DirectoryOrCreate`, `File`, or `Socket`. It exposes the node filesystem, so it is a security risk and the data does not follow the Pod to another node.
- Files from a ConfigMap or Secret volume are updated after the object changes, with some delay. A file mounted through `subPath` is **not** updated.
- Mounting a volume over a directory hides what the image had there. Use `subPath` to place a single file.

## PersistentVolumes

A PV is a cluster-scoped object describing a piece of storage. A PersistentVolumeClaim (PVC) is a namespaced request for one. Most real storage is provided by **CSI drivers**.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-log
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/log
```

There is no `kubectl create pv`. Copy a sample from the docs page "Configure a Pod to Use a PersistentVolume for Storage" and edit it.

### Access Modes

| Mode | Short | Meaning |
|---|---|---|
| `ReadWriteOnce` | RWO | Read-write by a single node; several Pods on that node can share it |
| `ReadOnlyMany` | ROX | Read-only by many nodes |
| `ReadWriteMany` | RWX | Read-write by many nodes |
| `ReadWriteOncePod` | RWOP | Read-write by a single Pod in the cluster; CSI volumes only |

- Access modes describe what a volume can be bound and attached for. They are not file permissions.
- Support depends on the driver. Block storage is usually RWO; shared file systems usually offer RWX.

### volumeMode

`Filesystem` (default) mounts a directory. `Block` gives the container a raw device, declared with `volumeDevices` instead of `volumeMounts`.

## Lifecycle and Reclaim

```text
Available -> Bound -> Released -> (deleted, or cleaned up by an administrator)
```

| Policy | After the PVC is deleted |
|---|---|
| `Retain` | PV becomes `Released`; data stays; manual cleanup needed |
| `Delete` | PV and the backing storage are deleted |
| `Recycle` | Deprecated; do not use it |

- Manually created PVs default to `Retain`. Dynamically provisioned PVs inherit the StorageClass policy, which defaults to `Delete`.
- A `Released` PV still records the old claim in `spec.claimRef`, so a new claim cannot bind to it. After dealing with the data, remove the reference:

![Retain leaves the PV Released with its data, while Delete removes the PV and its storage.](/diagrams/en/cka-w3-reclaim-policy.svg)

```bash
kubectl patch pv pv-log -p '{"spec":{"claimRef":null}}'
```

- Change the policy on a live PV before deleting a claim you care about:

```bash
kubectl patch pv pv-log -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
```

## Protection Against Early Deletion

- A PVC that a Pod is using is not removed immediately. It shows `Terminating` until no Pod uses it.
- A PV bound to a claim is likewise held back. These are finalizers doing their job, not a stuck cluster.

## Troubleshooting a Mount

1. `kubectl describe pod` and read the events (`FailedMount`, `FailedAttachVolume`).
2. `kubectl get pvc -n <namespace>` to see whether the claim is `Bound`.
3. Check that the claim is in the **same namespace** as the Pod.
4. For `hostPath`, check the path and `type` on the node where the Pod landed.
5. For CSI, check that the driver Pods are running and look at `kubectl get volumeattachments`.

## Injecting Configuration as Volumes

A `projected` volume merges several sources into one directory, and `items` picks particular keys and file names.

```yaml
volumes:
- name: config
  projected:
    sources:
    - configMap:
        name: app-config
        items:
        - key: app.properties
          path: app.properties
    - secret:
        name: app-secret
    - downwardAPI:
        items:
        - path: labels
          fieldRef:
            fieldPath: metadata.labels
```

- A Pod that references a missing ConfigMap or Secret does not start unless the reference is marked `optional: true`.
- `defaultMode` sets the file permissions of projected files, for example `0400` for keys.
- Secret data is only base64 encoded in the API. Restrict access with RBAC.

### Inspecting Volumes Quickly

```bash
kubectl explain pod.spec.volumes
kubectl get pod web -o jsonpath='{.spec.volumes}'
kubectl exec web -- ls -l /etc/config
kubectl exec web -- mount | grep /data
```

The last command shows what is really mounted, which settles most arguments about a wrong `mountPath`.

## Hands-on Tasks

Exam docs to search: "Volumes", "Persistent Volumes", and "Configure a Pod to Use a PersistentVolume for Storage" on kubernetes.io/docs.

### Task 1: Share data between containers

Create Pod `pair` with two `busybox:1.36` containers that share an `emptyDir` at `/cache`. One writes `ok` to `/cache/status`, both stay running.

```bash
kubectl run pair --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 > pair.yaml
# add the second container, the emptyDir volume, and both volumeMounts
kubectl apply -f pair.yaml
kubectl exec pair -c pair -- sh -c 'echo ok > /cache/status'
kubectl exec pair -c second -- cat /cache/status
```

### Task 2: Create a PV

Create PV `pv-data` of `2Gi`, access mode `ReadWriteMany`, `hostPath` `/srv/data`, reclaim policy `Retain`.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-data
spec:
  capacity:
    storage: 2Gi
  accessModes: ["ReadWriteMany"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /srv/data
```

```bash
kubectl apply -f pv.yaml
kubectl get pv pv-data
```

### Task 3: Reuse a Released PV

```bash
kubectl get pv pv-data -o jsonpath='{.status.phase} {.spec.claimRef.name}{"\n"}'
kubectl patch pv pv-data -p '{"spec":{"claimRef":null}}'
kubectl get pv pv-data
```

The status should return to `Available`. The old files are still on the disk.

## 📖 Glossary

- **Volume** : A directory made available to containers in a Pod.
- **emptyDir** : An initially empty volume that lasts as long as the Pod.
- **hostPath** : A volume that mounts a path from the node.
- **PersistentVolume** : A cluster object representing a piece of storage.
- **Access mode** : How many nodes or Pods may use a volume, and whether they may write.
- **Reclaim policy** : What happens to a PV after its claim is deleted.
- **CSI** : The standard interface that lets storage vendors plug drivers into Kubernetes.
- **Finalizer** : A marker that delays deletion until a condition is met.

## 📝 Practice Questions

**Question 1.** Two containers in one Pod must exchange temporary files that need not outlive the Pod. Which volume fits best?

A) `hostPath`  
B) `emptyDir`  
C) A PV with `Retain`  
D) `configMap`  

**Answer: B**  
Explanation: `emptyDir` is shared by the containers and removed with the Pod. `hostPath` exposes the node, a retained PV is more than needed, and ConfigMap volumes are read-only.

---

**Question 2.** What does `ReadWriteOnce` guarantee?

A) Only one Pod in the cluster can write  
B) The volume can be mounted a single time and never again  
C) Only one container in a Pod can write  
D) The volume can be mounted read-write by one node  

**Answer: D**  
Explanation: RWO is a per-node restriction, so several Pods on the same node can use it. To restrict to one Pod, use `ReadWriteOncePod`.

---

**Question 3.** A PV with reclaim policy `Retain` shows `Released`, and a new PVC that matches it stays `Pending`. Why?

A) The PV still has the old claim in `spec.claimRef`  
B) A PV with `Retain` can never be bound a second time, even after it is edited  
C) The new PVC must be created in `kube-system`  
D) The capacity was reset to zero on release  

**Answer: A**  
Explanation: A `Released` PV is not automatically available. Removing `claimRef` returns it to `Available`, after you have handled the old data.

---

**Question 4.** A ConfigMap is mounted into a container using `subPath`. The ConfigMap is updated. What happens to the file?

A) It updates within seconds  
B) The Pod restarts automatically  
C) It keeps the old content until the container is recreated  
D) The mount is invalidated, so the Pod goes to `Error` and must be recreated  

**Answer: C**  
Explanation: `subPath` mounts do not receive updates. Restarting the workload, for example with `kubectl rollout restart`, picks up the new content.

---

**Question 5.** Deleting a PVC leaves it in `Terminating` for a long time. What should you check first?

A) Whether the API server certificate has expired  
B) Whether the StorageClass has `allowVolumeExpansion`  
C) Whether a Pod is still using the claim  
D) Whether the namespace has a NetworkPolicy  

**Answer: C**  
Explanation: PVC protection delays deletion while a Pod uses the claim. Delete or update that Pod or its controller and the deletion completes.
