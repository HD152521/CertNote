# Day 4 - Custom Resources and Operators

## 📌 Key Takeaways

- A CustomResourceDefinition (CRD) adds a new resource type to the API. Objects of that type are custom resources.
- A CRD stores data only. Behaviour comes from a controller watching those objects.
- An operator is a controller plus custom resources that encodes how to run an application.
- CKAD asks you to discover, read and use existing CRDs more than to write controllers.
- `kubectl api-resources` and `kubectl explain` are the fastest way to learn an unknown type.

## Discovering what is installed

```bash
kubectl get crd
kubectl api-resources --api-group=stable.example.com
kubectl explain crontabs.spec
kubectl describe crd crontabs.stable.example.com
```

- `kubectl api-resources` shows the short names, the API group, whether the type is namespaced and the kind.
- `kubectl explain` reads the CRD's schema, so it lists the fields you may set.
- After that, custom resources behave like built-in ones: `get`, `describe`, `edit`, `delete`, RBAC.

## Anatomy of a CRD

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: crontabs.stable.example.com   # <plural>.<group>
spec:
  group: stable.example.com
  scope: Namespaced                   # or Cluster
  names:
    plural: crontabs
    singular: crontab
    kind: CronTab
    shortNames: ["ct"]
  versions:
  - name: v1
    served: true
    storage: true
    schema:
      openAPIV3Schema:
        type: object
        properties:
          spec:
            type: object
            required: ["cronSpec"]
            properties:
              cronSpec:
                type: string
              replicas:
                type: integer
                minimum: 1
                default: 1
    additionalPrinterColumns:
    - name: Schedule
      type: string
      jsonPath: .spec.cronSpec
```

| Field | Rule |
|---|---|
| `metadata.name` | must equal `<plural>.<group>` |
| `versions[].served` | whether the version is offered by the API |
| `versions[].storage` | exactly one version is `true` |
| `versions[].schema` | structural OpenAPI v3 schema that validates objects |
| `additionalPrinterColumns` | extra columns in `kubectl get` |
| `subresources` | optional `status` and `scale` endpoints, per version |

## A custom resource

```yaml
apiVersion: stable.example.com/v1     # group/version from the CRD
kind: CronTab
metadata:
  name: nightly
spec:
  cronSpec: "0 2 * * *"
```

- Fields that the schema does not declare are rejected by `kubectl` with the default strict validation.
- Schema violations such as `replicas: 0` are rejected by the API server.
- A `default` in the schema is filled in when the field is omitted.

## Operators

| Part | Role |
|---|---|
| CRD | the vocabulary, for example `Database` |
| Custom resource | your desired state |
| Controller | usually a Deployment that reconciles reality with that state |
| RBAC | the permissions its ServiceAccount needs |

- Installation is normally a manifest or a Helm chart containing all four.
- If a custom resource is accepted but nothing happens, check that the controller Pod is running and read its logs.
- Deleting a CRD deletes every custom resource of that type. Treat it as destructive.

| Symptom | Check |
|---|---|
| `no matches for kind` | CRD not installed, or wrong `apiVersion` |
| Object created, no effect | controller Deployment, its logs, the object's `status` and events |
| `forbidden` from the controller | its ServiceAccount's RoleBinding |

![A CRD, custom resources, a controller and RBAC together encode how to run an application.](/diagrams/en/ckad-w3-operator-parts.svg)

## Status, scale and permissions

```yaml
    subresources:
      status: {}
      scale:
        specReplicasPath: .spec.replicas
        statusReplicasPath: .status.replicas
```

- With `status` enabled, updates to the main resource ignore `status` changes, and the controller writes status through its own endpoint.
- With `scale` enabled, `kubectl scale crontab nightly --replicas=3` works on the custom resource.
- The `openAPIV3Schema` must also declare the fields these paths use, such as `status.replicas`. Undeclared fields are pruned, and the example schema above declares only `spec`.
- RBAC treats a custom resource like any other: use the CRD's group in `apiGroups` and the plural in `resources`.

```bash
kubectl create role cron-view --verb=get,list --resource=crontabs.stable.example.com
kubectl get crd crontabs.stable.example.com -o jsonpath='{.spec.versions[*].name}'
```

## Objects stuck in Terminating

- A custom resource may carry a finalizer in `metadata.finalizers`. Its controller removes it after cleanup.
- If the controller is gone, deletion waits forever. Check the controller before touching the finalizer, because removing it by hand skips the cleanup.

## Hands-on Tasks

Allowed documentation page: kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/

### Task 1 — Define a type

Create a namespaced CRD for kind `Backup` (plural `backups`, group `ops.example.com`, version `v1`) with a string field `spec.source`.

Solution (copy the example from the documentation and trim it):

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: backups.ops.example.com
spec:
  group: ops.example.com
  scope: Namespaced
  names:
    plural: backups
    singular: backup
    kind: Backup
  versions:
  - name: v1
    served: true
    storage: true
    schema:
      openAPIV3Schema:
        type: object
        properties:
          spec:
            type: object
            properties:
              source:
                type: string
```

Verify:

```bash
kubectl apply -f backup-crd.yaml
kubectl api-resources --api-group=ops.example.com
```

### Task 2 — Create an object

Create a `Backup` named `db-nightly` with source `/var/lib/db`.

Solution:

```yaml
apiVersion: ops.example.com/v1
kind: Backup
metadata:
  name: db-nightly
spec:
  source: /var/lib/db
```

Verify:

```bash
kubectl get backups
kubectl get backup db-nightly -o jsonpath='{.spec.source}'
```

### Task 3 — Report on an installed operator

Write the names of all CRDs in the group `ops.example.com` to `/tmp/crds.txt`.

Solution:

```bash
kubectl get crd -o name | grep ops.example.com > /tmp/crds.txt
```

Verify:

```bash
cat /tmp/crds.txt
```

### Task 4 — Find a custom resource and change it

An operator provides a type in the group `ops.example.com`. Find it, list its objects in all namespaces and change `spec.source` of `db-nightly`.

Solution:

```bash
kubectl api-resources --api-group=ops.example.com
kubectl get backups -A
kubectl patch backup db-nightly --type=merge -p '{"spec":{"source":"/var/lib/pg"}}'
```

Verify:

```bash
kubectl get backup db-nightly -o jsonpath='{.spec.source}'
```

`kubectl patch` on a custom resource needs `--type=merge` or `--type=json`, because strategic merge patch is not supported for it.

## 📖 Glossary

- **CRD** : The object that registers a new resource type with the API server.
- **custom resource** : An instance of a type added by a CRD.
- **controller** : A loop that compares desired and actual state and acts on the difference.
- **operator** : A controller that uses custom resources to manage an application.
- **reconcile** : To bring actual state in line with the declared state.
- **structural schema** : The OpenAPI v3 definition that validates custom objects.
- **served / storage** : Whether a version is offered by the API, and which one is persisted.
- **printer column** : An extra column shown by `kubectl get`.

## 📝 Practice Questions

**Question 1.** What is the required form of a CRD's `metadata.name`?

A) `<plural>.<group>`  
B) `<kind>.<group>`  
C) `<singular>.<version>`  
D) `<group>.<version>.<kind>`  

**Answer: A**  
Explanation: The name is the plural resource name followed by the group, such as `crontabs.stable.example.com`. Kind, singular name and version are not part of it.

---

**Question 2.** A custom resource was created successfully, but nothing happens in the cluster. What do you check first?

A) Whether the CRD's `scope` is set to `Cluster` instead of `Namespaced`  
B) Whether the object lists the CRD name in its `ownerReferences`  
C) Whether the controller that watches this type is running  
D) Whether the API server has stored the object in etcd yet  

**Answer: C**  
Explanation: The API accepting an object only means it was stored. Acting on it is the controller's job. Scope does not affect behaviour, custom resources need no owner reference, and a successful create means it is stored.

---

**Question 3.** Which command shows the fields you may set on an unfamiliar custom resource?

A) `kubectl api-versions --fields crontabs`  
B) `kubectl explain crontabs.spec`  
C) `kubectl get crontabs -o name`  
D) `kubectl config view --resource=crontabs`  

**Answer: B**  
Explanation: `kubectl explain` reads the published schema. `api-versions` lists group versions only, `get -o name` lists objects, and `config view` shows kubeconfig.

---

**Question 4.** What happens when you delete a CRD?

A) The type disappears from discovery but its objects stay readable  
B) The deletion is refused while any object of the type exists  
C) The objects are converted into ConfigMaps in the same namespace  
D) All custom resources of that type are deleted with it  

**Answer: D**  
Explanation: Removing the definition removes its REST endpoint and every object stored under it. Kubernetes does not preserve or convert them.

---

**Question 5.** In a CRD with two versions, how many may have `storage: true`?

A) Every served version  
B) None, storage is chosen automatically  
C) Exactly one  
D) At least two  

**Answer: C**  
Explanation: Objects are persisted in one version, so exactly one entry is the storage version, while several may be served.
