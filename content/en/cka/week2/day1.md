# Day 1 - Installing Cluster Components with Helm and Kustomize

## 📌 Key Takeaways

- **Helm** installs a parameterized **chart** as a named **release** with a revision history you can roll back.
- **Kustomize** layers **overlays** on plain YAML without templates and is built into kubectl (`-k`).
- Read a chart's settings with `helm show values` before overriding them with `-f` or `--set`.
- Preview before applying: `helm template`, `kubectl kustomize`, `kubectl diff -k`.
- In the exam you may open `helm.sh/docs` and `kubernetes.io/docs`.

## Helm

### Vocabulary

| Term | Meaning |
|---|---|
| Chart | Package of templates, default values and metadata |
| Repository | Server or OCI registry that stores charts |
| Release | One installation of a chart in a namespace |
| Revision | Version number of a release; grows with each upgrade or rollback |

### Commands

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo
helm repo update
helm search repo podinfo --versions

helm show values podinfo/podinfo > values.yaml
helm install web podinfo/podinfo -n web --create-namespace --version <chart-version> -f values.yaml
helm upgrade web podinfo/podinfo -n web --set replicaCount=3 --reuse-values

helm list -A
helm status web -n web
helm get values web -n web
helm get manifest web -n web
helm history web -n web
helm rollback web 1 -n web
helm uninstall web -n web
```

- `--set` overrides win over `-f` files; a later `-f` wins over an earlier one.
- `helm upgrade --install` installs the release if it does not exist yet.
- Without `--reuse-values`, pass your overrides again when you upgrade with new ones.
- `--version` selects the **chart** version, not the application version.

### Manifests without installing

```bash
helm template web podinfo/podinfo -n web -f values.yaml > web.yaml
```

`helm template` renders locally, without server-side validation. A task such as "generate the manifest but do not install CRDs" is solved by checking the chart's values for a CRD switch or by using `helm install --skip-crds`.

To clean up a failed change automatically, Helm 4 offers `--rollback-on-failure` (Helm 3 called it `--atomic`). Check `helm version` on the exam host.

## Kustomize

### Layout

```text
app/
  base/
    deployment.yaml
    kustomization.yaml
  overlays/prod/
    kustomization.yaml
```

`base/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
configMapGenerator:
- name: app-config
  literals:
  - MODE=base
```

`overlays/prod/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: prod
namePrefix: prod-
resources:
- ../../base
images:
- name: nginx
  newTag: "1.29"
replicas:
- name: web
  count: 4
patches:
- target:
    kind: Deployment
    name: web
  patch: |-
    - op: add
      path: /spec/template/spec/containers/0/env
      value:
      - name: TIER
        value: production
```

### Fields to know

| Field | Effect |
|---|---|
| `resources` | Files or directories to include |
| `namespace`, `namePrefix`, `nameSuffix` | Rename or move everything |
| `labels` with `pairs` | Add labels; selectors only if `includeSelectors: true` |
| `images` | Change image name, tag or digest |
| `replicas` | Change replica counts by resource name |
| `patches` | Strategic merge or JSON 6902 patches |
| `configMapGenerator`, `secretGenerator` | Generate objects with a content hash suffix |

The hash suffix makes a changed ConfigMap a new object, so referencing Deployments roll out. `generatorOptions.disableNameSuffixHash: true` turns it off.

```bash
kubectl kustomize overlays/prod
kubectl diff -k overlays/prod
kubectl apply -k overlays/prod
kubectl delete -k overlays/prod
```

### Which one?

| Need | Tool |
|---|---|
| Install third-party software with options | Helm |
| Adjust your own YAML per environment | Kustomize |
| Release history and rollback | Helm |

![Diagram comparing the Helm release flow with the Kustomize overlay flow](/diagrams/en/cka-w2-helm-kustomize.svg)

## Troubleshooting Releases and Patches

### Chart structure

```text
mychart/
  Chart.yaml        # name, chart version, appVersion
  values.yaml       # defaults
  templates/        # manifests with template expressions
  crds/             # CRDs installed before templates
```

### Value precedence

| Source | Priority |
|---|---|
| Chart `values.yaml` | Lowest |
| `-f first.yaml` | Overrides chart defaults |
| `-f second.yaml` | Overrides the first file |
| `--set key=value` | Highest |

Nested keys use dots, for example `--set resources.limits.cpu=200m`.

### A release that fails

```bash
helm list -n web                    # check the STATUS column (failed, pending)
helm status web -n web
helm history web -n web
kubectl -n web get events --sort-by=.metadata.creationTimestamp
helm upgrade web podinfo/podinfo -n web --dry-run=client
```

"Release not found" usually means the wrong namespace; check `helm list -A`.

### Strategic merge patches

Besides JSON 6902 operations, a patch can be a partial manifest. Kustomize merges containers by name.

```yaml
# patch-resources.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  template:
    spec:
      containers:
      - name: nginx
        resources:
          limits:
            memory: 128Mi
```

```yaml
patches:
- path: patch-resources.yaml
```

The patch refers to the **base** name; `namePrefix` is applied to the result.

## Exam Patterns

| Task wording | Approach |
|---|---|
| "Add the repository and install version X" | `helm repo add`, `helm repo update`, `helm install --version` |
| "Upgrade the release and keep its settings" | `helm get values` first, then `helm upgrade --reuse-values` |
| "Save the rendered manifest to a file" | `helm template ... > file.yaml` |
| "Find the release using an old chart" | `helm list -A` and read the CHART column |
| "Change the image only in the overlay" | `images` entry, then `kubectl kustomize` to check |

Always confirm the namespace in the task. A release installed into the wrong namespace is not found by the grader.

```bash
helm get values web -n web -o yaml > current-values.yaml
```

## Where to Look in the Documentation

Search the allowed documentation with short terms like these, and know which page you expect to open.

| Need | Search term or page |
|---|---|
| Install, upgrade, roll back a release | helm.sh: Using Helm |
| Flags of one Helm command | helm.sh: Helm commands |
| Base and overlay layout | kustomization |
| Generate ConfigMaps and Secrets | configMapGenerator |
| Patch a Deployment | kustomize patches |

Open the page, copy the closest example, and change only the names and values the task gives you.

## Hands-on Tasks

Docs to open: `helm.sh/docs` (Using Helm) and "Declarative Management of Kubernetes Objects Using Kustomize".

### Task 1: Install a chart with a value override

Install release `web` from `podinfo/podinfo` into namespace `web` with 2 replicas.

```bash
helm repo add podinfo https://stefanprodan.github.io/podinfo && helm repo update
helm install web podinfo/podinfo -n web --create-namespace --set replicaCount=2
```

Verify:

```bash
helm list -n web && kubectl -n web get deploy
```

### Task 2: Upgrade and roll back

```bash
helm upgrade web podinfo/podinfo -n web --set replicaCount=3
helm history web -n web
helm rollback web 1 -n web
```

Verify (history now has revision 3, a copy of revision 1):

```bash
helm history web -n web && kubectl -n web get deploy
```

### Task 3: Apply an overlay

Apply `overlays/prod` and confirm the image tag. Assume the base holds a Deployment `web` with a container named `nginx`.

```bash
kubectl create namespace prod
kubectl apply -k app/overlays/prod
```

Verify:

```bash
kubectl -n prod get deploy prod-web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

## 📖 Glossary

- **Chart** : A packaged set of Kubernetes templates.
- **Release** : A running installation of a chart.
- **Values** : Settings that fill in a chart's templates.
- **Base** : The shared set of YAML that overlays build on.
- **Overlay** : A directory that changes a base for one environment.
- **Patch** : A partial change applied to an existing object definition.

## 📝 Practice Questions

**Question 1.** Which command shows the configurable settings of a chart before installation?

A) `helm get values <release>`  
B) `helm show values <chart>`  
C) `helm status <release>`  
D) `helm history <release>`  

**Answer: B**  
Explanation: `show values` prints the chart's default values file. The other commands need a release that already exists.

---

**Question 2.** A Helm upgrade broke the application. Which command returns it to the previous revision?

A) `helm uninstall web`  
B) `helm repo update`  
C) `helm rollback web <revision>`  
D) `helm template web --previous`  

**Answer: C**  
Explanation: `rollback` applies an earlier revision from the release history as a new revision. Uninstalling removes the release instead of restoring it.

---

**Question 3.** How do you apply a directory that contains a `kustomization.yaml`?

A) `kubectl apply -f ./overlay --kustomize-only`  
B) `helm install overlay ./overlay`  
C) `kubectl create --overlay ./overlay`  
D) `kubectl apply -k ./overlay`  

**Answer: D**  
Explanation: The `-k` flag builds the kustomization and applies the result. Helm expects a chart, not a kustomization directory.

---

**Question 4.** In a production overlay you want a different image tag without editing the base. What do you use?

A) The `images` field with `newTag`  
B) The `namePrefix` field with the tag  
C) The `resources` field with `image:tag`  
D) The `labels` field with `version`  

**Answer: A**  
Explanation: `images` rewrites image names, tags or digests during the build. Labels and name prefixes do not change what is pulled.

---

**Question 5.** Why does Kustomize add a hash to generated ConfigMap names?

A) To encrypt the data at rest  
B) To keep the ConfigMap out of etcd  
C) So a content change creates a new name and triggers a rollout  
D) So that Helm can manage the ConfigMap  

**Answer: C**  
Explanation: References are rewritten to the new name, which changes the Pod template and rolls the workload. The hash provides no encryption.
