# Day 2 - CustomResourceDefinitions and Operators

## 📌 Key Takeaways

- A **CRD** adds a new resource type to the API; a **custom resource** is an object of that type.
- A CRD only stores and validates data. A **controller** must act on it; a custom resource plus its controller is the **operator** pattern.
- The CRD name is `<plural>.<group>`, and exactly one version is the **storage** version.
- Every version needs a **structural OpenAPI v3 schema**; unknown fields are pruned.
- In the exam, discover CRDs with `kubectl get crd` and their fields with `kubectl explain`.

## CustomResourceDefinitions

### A complete example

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
    shortNames: ["bk"]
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
            required: ["schedule"]
            properties:
              schedule:
                type: string
              retention:
                type: integer
                minimum: 1
                maximum: 30
          status:
            type: object
            properties:
              lastBackup:
                type: string
    subresources:
      status: {}
    additionalPrinterColumns:
    - name: Schedule
      type: string
      jsonPath: .spec.schedule
    - name: Age
      type: date
      jsonPath: .metadata.creationTimestamp
```

```yaml
apiVersion: ops.example.com/v1
kind: Backup
metadata:
  name: nightly
spec:
  schedule: "0 2 * * *"
  retention: 7
```

### Field meanings

| Field | Meaning |
|---|---|
| `group`, `versions[].name` | Form the `apiVersion` of the objects |
| `scope` | `Namespaced` or `Cluster` |
| `served` | The version is available through the API |
| `storage` | The version written to etcd; exactly one |
| `subresources.status` | `/status` is updated separately from the spec |
| `subresources.scale` | Lets `kubectl scale` and autoscalers work |
| `additionalPrinterColumns` | Extra columns in `kubectl get` |

- Cross-field rules can be written with `x-kubernetes-validations` (CEL).
- Deleting a CRD deletes **all** its custom resources.
- A finalizer on an object blocks deletion until a controller removes it. A stuck object in `Terminating` usually means the controller is gone.

### Working with CRDs

```bash
kubectl get crd
kubectl describe crd backups.ops.example.com
kubectl api-resources --api-group=ops.example.com
kubectl explain backup.spec
kubectl get bk -A
kubectl get crd -o name | grep example
```

RBAC applies to custom resources like any other:

```bash
kubectl create role backup-editor --verb=get,list,create,update,delete --resource=backups.ops.example.com
```

## Operators

### What an operator is

An operator is a controller that manages custom resources. It runs the usual **control loop**: watch the object, compare desired and actual state, act, update status.

![Diagram of an operator loop: watch, compare, act and update status](/diagrams/en/cka-w2-operator-loop.svg)

Operators automate tasks such as deploying an application, taking and restoring backups, handling upgrades with schema changes, and choosing a leader.

### Installing one

The most common way is to add the CRDs and the controller, which normally runs as a Deployment in the cluster.

| Method | Example |
|---|---|
| Plain manifests | `kubectl apply -f operator.yaml` |
| Helm chart | `helm install <release> <chart> -n <ns> --create-namespace` |

The controller needs a ServiceAccount with RBAC permissions for the objects it manages.

### Troubleshooting order

1. Does the CRD exist? (`kubectl get crd`)
2. Is the controller Pod running? (`kubectl -n <ns> get pods`)
3. What do its logs say? (`kubectl -n <ns> logs deploy/<operator>`)
4. Is it forbidden from doing something? (`kubectl auth can-i ... --as=system:serviceaccount:<ns>:<sa>`)
5. What do the custom resource's status and events say?

## Going Further with Custom Resources

### Cross-field validation with CEL

```yaml
spec:
  type: object
  x-kubernetes-validations:
  - rule: "self.minReplicas <= self.maxReplicas"
    message: "minReplicas must not exceed maxReplicas"
  properties:
    minReplicas:
      type: integer
    maxReplicas:
      type: integer
  required: ["minReplicas", "maxReplicas"]
```

`self` is the object at the level where the rule is declared. Rules that use `oldSelf` check updates.

### Versions

| Situation | Setting |
|---|---|
| Add a new version | `served: true` on both, `storage: true` on only one |
| Retire a version | `served: false` after clients have moved |
| Different field layouts | A conversion webhook |

### Status and scale

With the `status` subresource, a write to the main resource ignores `status`, and a write to `/status` ignores `spec`. Controllers report progress there, so read it first when something looks stuck.

```bash
kubectl get bk nightly -o jsonpath='{.status}'
kubectl describe bk nightly
```

### Stuck deletion

```bash
kubectl get bk nightly -o jsonpath='{.metadata.finalizers}'
```

Restore the controller so it can finish its cleanup. Removing the finalizer by hand skips that cleanup and can leave external resources behind.

```bash
kubectl patch bk nightly --type=merge -p '{"metadata":{"finalizers":null}}'
```

## Before You Install an Operator

- Read which CRDs it brings and whether they already exist: `kubectl get crd | grep <group>`.
- Check its permissions; an operator often needs ClusterRole access across namespaces.

```bash
kubectl get clusterrolebinding -o wide | grep <operator>
kubectl describe clusterrole <name>
```

- Remove custom resources **before** the operator, so it can clean up what it created. Then remove the operator, and the CRDs last if you no longer need the data.
- Helm installs CRDs from a chart's `crds/` directory on first install but does not upgrade or delete them.

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Write a CRD | custom resource definitions |
| Version a CRD | CRD versioning |
| CEL validation rules | validation rules |
| Understand operators | operator pattern |
| Permissions for a controller | RBAC authorization |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: "Extend the Kubernetes API with CustomResourceDefinitions" and "Operator pattern".

### Task 1: List CRDs and save them

Write the names of all CRDs in group `cert-manager.io` to `/opt/crds.txt` (on a cluster where the operator is installed).

```bash
kubectl get crd -o name | grep cert-manager.io > /opt/crds.txt
```

Verify:

```bash
cat /opt/crds.txt
```

### Task 2: Extract field documentation

Save the description of `spec.subject` of the `Certificate` resource to `/opt/subject.txt`.

```bash
kubectl explain certificate.spec.subject > /opt/subject.txt
```

Verify:

```bash
head /opt/subject.txt
```

### Task 3: Create a CRD and an object

Apply the `backups` CRD and the `nightly` object above from files.

```bash
kubectl apply -f crd.yaml
kubectl wait --for=condition=Established crd/backups.ops.example.com --timeout=30s
kubectl apply -f nightly.yaml
```

Verify, including a rejected value:

```bash
kubectl get bk nightly
kubectl patch bk nightly --type=merge -p '{"spec":{"retention":99}}'   # must be rejected
```

## 📖 Glossary

- **CRD** : The object that registers a new resource type.
- **Custom resource** : An instance of a type defined by a CRD.
- **Controller** : A loop that moves actual state toward desired state.
- **Operator** : A controller plus custom resources that encode operational knowledge.
- **Structural schema** : A schema that types every field of the object.
- **Pruning** : Dropping fields the schema does not declare.
- **Finalizer** : A marker that delays deletion until cleanup is done.

## 📝 Practice Questions

**Question 1.** You create a CRD and a custom resource, but nothing happens in the cluster. Why?

A) CRDs take 24 hours to become active  
B) Custom resources must be namespaced to run  
C) No controller is watching the custom resource  
D) The scheduler must be restarted for new types  

**Answer: C**  
Explanation: The API only stores and validates the object. Behavior comes from a controller, such as the one an operator installs.

---

**Question 2.** What must the `metadata.name` of a CRD be?

A) `<plural>.<group>`  
B) `<kind>.<version>`  
C) `<group>/<version>`  
D) `<singular>-<scope>`  

**Answer: A**  
Explanation: The name combines the plural resource name and the group, for example `backups.ops.example.com`.

---

**Question 3.** Which command documents the fields of an installed custom resource?

A) `kubectl describe backup --schema`  
B) `kubectl get crd backup --fields`  
C) `kubectl api-versions backup.spec`  
D) `kubectl explain backup.spec`  

**Answer: D**  
Explanation: `kubectl explain` reads the published OpenAPI schema, including descriptions from the CRD.

---

**Question 4.** What happens when you delete a CRD?

A) Existing custom resources are kept as ConfigMaps  
B) All custom resources of that type are deleted  
C) Only the controller Deployment is removed  
D) The deletion is refused while objects exist  

**Answer: B**  
Explanation: Removing the type removes its objects from storage, so back them up first.

---

**Question 5.** An operator logs `forbidden` when creating a StatefulSet. What is the fix?

A) Add a `status` subresource to the CRD  
B) Grant its ServiceAccount the needed RBAC permission  
C) Set `served: false` on the old CRD version  
D) Run the operator as a static Pod on a worker  

**Answer: B**  
Explanation: The controller acts with its ServiceAccount's permissions, so that account needs a role and binding for StatefulSets.
