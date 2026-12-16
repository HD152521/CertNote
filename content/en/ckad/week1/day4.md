# Day 4 - Persistent and Ephemeral Volumes

## 📌 Key Takeaways

- A container's file system is lost on restart; a volume keeps data for at least as long as the volume's own lifetime.
- `emptyDir` lives as long as the Pod; a PersistentVolumeClaim (PVC) keeps data beyond the Pod.
- A PVC binds to a PersistentVolume (PV) that satisfies its size, access mode and StorageClass.
- A `Pending` PVC usually means no matching PV, no usable StorageClass, or binding that waits for the first Pod.
- Volumes are declared in `spec.volumes` and mounted per container with `volumeMounts`.

## Volume Types You Meet in CKAD

| Type | Lifetime | Typical use |
|---|---|---|
| `emptyDir` | Pod | Scratch space, sharing between containers |
| `configMap` / `secret` | Object in the API | Mount configuration as files |
| `downwardAPI` / `projected` | Pod | Expose Pod metadata or combine sources |
| `hostPath` | Node's disk | Node agents only; risky for applications |
| `persistentVolumeClaim` | The PV | Databases and other durable data |
| `ephemeral` | Pod | A PVC created and deleted with the Pod |

```yaml
spec:
  containers:
  - name: app
    image: busybox:1.37
    command: ["sleep", "3600"]
    volumeMounts:
    - name: cache
      mountPath: /cache
  volumes:
  - name: cache
    emptyDir:
      medium: Memory
      sizeLimit: 64Mi
```

- `medium: Memory` uses tmpfs; its contents count against the container memory limit.
- A container crash does not erase an `emptyDir`; deleting the Pod does.

## PersistentVolume and PersistentVolumeClaim

- A PV is a piece of storage in the cluster (cluster-scoped).
- A PVC is a request for storage (namespaced). The Pod refers to the PVC, never to the PV.

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-data
spec:
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: manual
  resources:
    requests:
      storage: 500Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: db
spec:
  containers:
  - name: db
    image: busybox:1.37
    command: ["sleep", "3600"]
    volumeMounts:
    - name: data
      mountPath: /data
  volumes:
  - name: data
    persistentVolumeClaim:
      claimName: data
```

| Access mode | Short | Meaning |
|---|---|---|
| `ReadWriteOnce` | RWO | Read-write by a single node |
| `ReadOnlyMany` | ROX | Read-only by many nodes |
| `ReadWriteMany` | RWX | Read-write by many nodes |
| `ReadWriteOncePod` | RWOP | Read-write by a single Pod |

- A PVC that requests less than the PV capacity can still bind; the whole PV is reserved for it.
- A `hostPath` PV is for single-node practice only.

![The Pod references a PVC, and the PVC binds to a PV that satisfies it.](/diagrams/en/ckad-w1-pvc-binding.svg)

## StorageClass and Reclaim Policy

| Setting | Values | Effect |
|---|---|---|
| Reclaim policy | `Delete`, `Retain` | What happens to the storage after the PVC is deleted |
| `volumeBindingMode` | `Immediate`, `WaitForFirstConsumer` | Whether binding waits for a Pod to be scheduled |
| `allowVolumeExpansion` | `true` / `false` | Whether a PVC may request more space later |

- With a StorageClass that has a provisioner, the PV is created automatically.
- Omitting `storageClassName` uses the cluster's default class; setting it to `""` asks for a PV with no class.
- Dynamically provisioned volumes default to the class reclaim policy, which is `Delete` unless stated.

## subPath

`subPath` mounts a single file or subdirectory of a volume without hiding the rest of the target directory. A ConfigMap or Secret mounted through `subPath` does not receive later updates.

## Troubleshooting a Pending PVC

1. `kubectl get pvc,pv,sc`
2. `kubectl describe pvc NAME` and read the events.
3. Compare `storageClassName`, `accessModes` and requested size with the PV.
4. If the event says it is waiting for first consumer, create the Pod.

## Ephemeral and Projected Volumes

A generic ephemeral volume gives each Pod its own PVC that is deleted with the Pod.

```yaml
  volumes:
  - name: scratch
    ephemeral:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 1Gi
```

The `downwardAPI` volume exposes Pod metadata as files:

```yaml
  volumes:
  - name: info
    downwardAPI:
      items:
      - path: labels
        fieldRef:
          fieldPath: metadata.labels
```

- `projected` combines several sources (Secret, ConfigMap, downward API, ServiceAccount token) in one directory.
- ConfigMap and Secret volumes accept `items` to pick specific keys and `defaultMode` for file permissions.

## PVC and PV Lifecycle

| Phase | Meaning |
|---|---|
| `Available` | PV not yet claimed |
| `Bound` | PV and PVC are paired |
| `Released` | PVC deleted, PV not yet reusable (`Retain`) |
| `Failed` | Reclamation failed |

- A `Released` PV cannot be bound by a new claim until it is cleaned up and its old claim reference removed.
- A PVC in use is not removed immediately; it waits until no Pod uses it.
- To enlarge a volume, raise `spec.resources.requests.storage` on the PVC, if the class allows expansion. Shrinking is not supported.

## Hands-on Tasks

Allowed reference: "Persistent Volumes" and "Configure a Pod to Use a PersistentVolume for Storage" on `kubernetes.io/docs`.

**Task 1.** Create the PV, PVC and Pod above, write a file, delete the Pod, recreate it and confirm the file remains.

```bash
kubectl apply -f storage.yaml
kubectl exec db -- sh -c 'echo keep > /data/f'
kubectl delete pod db
kubectl apply -f storage.yaml
kubectl exec db -- cat /data/f          # keep
kubectl get pvc data                    # STATUS Bound
```

**Task 2.** Share an `emptyDir` between two containers of a Pod `pair` at `/shared`.

```bash
kubectl run pair --image=busybox:1.37 --dry-run=client -o yaml --command -- sleep 3600 > pair.yaml
# add volumes: [{name: shared, emptyDir: {}}], a second container, and a volumeMounts entry to both
kubectl apply -f pair.yaml
kubectl exec pair -c pair -- sh -c 'echo hi > /shared/x'
kubectl exec pair -c second -- cat /shared/x      # hi
```

**Task 3.** A PVC `logs` stays `Pending`. Find the reason.

```bash
kubectl describe pvc logs
kubectl get sc
kubectl get pv
# fix the class name, access mode or size; delete and recreate the PVC if a field is immutable
```

**Task 4.** Mount the labels of a Pod as a file with the downward API.

```bash
kubectl run meta --image=busybox:1.37 --labels=app=meta,tier=db \
  --dry-run=client -o yaml --command -- sleep 3600 > meta.yaml
# add the downwardAPI volume shown above and mount it at /etc/info
kubectl apply -f meta.yaml
kubectl exec meta -- cat /etc/info/labels
```

### Volume or Environment Variable

| Aspect | Volume mount | Environment variable |
|---|---|---|
| Updates from ConfigMap/Secret | Refreshed eventually (not with `subPath`) | Fixed at container start |
| Shape | Files | Strings |
| Typical use | Config files, certificates | Small settings |

- Choose based on what the task's application reads.

## Which Storage Answer Fits

| Task wording | Choose |
|---|---|
| "temporary space shared by two containers" | `emptyDir` |
| "data must survive Pod deletion" | PVC |
| "keep the underlying data after the claim is deleted" | Reclaim policy `Retain` |
| "mount only one file into an existing directory" | `subPath` |
| "keys of a ConfigMap as files" | `configMap` volume with `items` |

- `persistentVolumeClaim.readOnly: true` in the volume definition mounts the claim read-only.
- After editing, confirm the mount inside the container with `kubectl exec NAME -- mount` or `df -h`.

## 📖 Glossary

- **Volume** : A directory made available to the containers of a Pod.
- **PersistentVolume** : A cluster resource that represents real storage.
- **PersistentVolumeClaim** : A namespaced request for storage used by Pods.
- **StorageClass** : A description of a kind of storage and how to provision it.
- **Reclaim policy** : What happens to a volume after its claim is deleted.
- **Dynamic provisioning** : Automatic creation of a PV when a PVC asks for it.
- **Access mode** : The allowed way of mounting a volume, by node or by Pod.

## 📝 Practice Questions

**Question 1.** A container in a Pod crashes and restarts. What happens to data in an `emptyDir` volume?

A) It is erased at every container restart  
B) It moves to a PersistentVolume  
C) It is copied into the image  
D) It remains, because the Pod still exists  

**Answer: D**  
Explanation: `emptyDir` is tied to the Pod's lifetime, not the container's. It is removed when the Pod is removed.

---

**Question 2.** Which access mode guarantees that only one Pod in the cluster can use the volume for writing?

A) `ReadWriteOncePod`  
B) `ReadWriteOnce`  
C) `ReadOnlyMany`  
D) `ReadWriteMany`  

**Answer: A**  
Explanation: `ReadWriteOnce` is limited to one node, where several Pods can still use it. `ReadWriteOncePod` limits it to one Pod.

---

**Question 3.** A PVC is `Pending` with the event "waiting for first consumer to be created before binding". What should you do?

A) Delete the StorageClass  
B) Change the access mode to RWX  
C) Create a Pod that uses the PVC  
D) Set the PV reclaim policy to `Retain`  

**Answer: C**  
Explanation: The class uses `WaitForFirstConsumer`, so binding happens once a Pod using the claim is scheduled.

---

**Question 4.** Where does a Pod refer to persistent storage?

A) `spec.containers[].persistentVolume.name`  
B) `spec.volumes[].persistentVolumeClaim.claimName`  
C) `spec.volumeClaims[].pvName`  
D) `metadata.annotations.volume`  

**Answer: B**  
Explanation: The Pod declares a volume that names the PVC, then each container mounts it with `volumeMounts`.

---

**Question 5.** A ConfigMap key is mounted with `subPath`, and the ConfigMap is then updated. What does the container see?

A) The new value within seconds  
B) An empty file  
C) The old value until the Pod is recreated or the container restarts  
D) A mount error, after which the kubelet deletes the Pod and schedules a new one  

**Answer: C**  
Explanation: `subPath` mounts do not receive automatic updates from ConfigMaps or Secrets.
