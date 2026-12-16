# Day 2 - Helm and Kustomize

## 📌 Key Takeaways

- Helm installs a chart as a named release, and keeps a revision history you can roll back.
- Values are overridden with `-f values.yaml` or `--set key=value`; `--set` has the higher priority.
- Kustomize layers changes on plain YAML through `kustomization.yaml`, with no templating.
- `kubectl apply -k DIR` applies a Kustomize directory; `kubectl kustomize DIR` only prints the result.
- In the exam you may open `helm.sh/docs` and `kubernetes.io/docs`.

## Helm Basics

| Term | Meaning |
|---|---|
| Chart | A package of templates and default values |
| Repository | A place charts are published |
| Release | One installed instance of a chart in a namespace |
| Revision | A numbered state of a release |

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm search repo nginx
helm search repo nginx --versions
helm show values bitnami/nginx > values.yaml
helm install my-web bitnami/nginx -n web --create-namespace --set replicaCount=2
helm list -n web
helm list -A
```

## Changing and Removing a Release

```bash
helm upgrade my-web bitnami/nginx -n web --reuse-values --set replicaCount=3
helm upgrade --install my-web bitnami/nginx -n web -f values.yaml
helm history my-web -n web
helm rollback my-web 1 -n web
helm get values my-web -n web
helm get manifest my-web -n web
helm uninstall my-web -n web
```

| Task | Command |
|---|---|
| Install a specific chart version | add `--version X.Y.Z` |
| Preview rendered YAML without installing | `helm template NAME CHART` |
| Get a chart's files | `helm pull CHART --untar` |
| See settings you overrode | `helm get values RELEASE` |

- A plain `helm upgrade` with new `--set` or `-f` flags does not keep earlier overrides unless you ask for it with `--reuse-values`.
- `rollback` creates a new revision that copies an old one.
- Releases are namespaced. If a release seems missing, try `helm list -A`.

![Install and upgrade add revisions, and rollback creates a new revision that copies an old one.](/diagrams/en/ckad-w2-helm-revisions.svg)

## Kustomize Basics

```text
app/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  overlays/
    prod/
      kustomization.yaml
      replicas.yaml
```

`base/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
- service.yaml
```

`overlays/prod/kustomization.yaml`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
namespace: prod
namePrefix: prod-
labels:
- pairs:
    env: prod
images:
- name: nginx
  newTag: "1.29"
replicas:
- name: web
  count: 3
configMapGenerator:
- name: app-config
  literals:
  - LOG_LEVEL=warn
patches:
- path: replicas.yaml
```

| Field | Effect |
|---|---|
| `resources` | Files or directories to include |
| `namespace`, `namePrefix`, `nameSuffix` | Rewrite metadata on every object |
| `images` | Change image name or tag |
| `replicas` | Change replica counts by object name |
| `configMapGenerator`, `secretGenerator` | Generate objects with a content hash in the name |
| `patches` | Strategic merge or JSON 6902 patches |

- The hash suffix changes when the content changes, which triggers a rollout of the Pods that reference it.
- `commonLabels` is deprecated in favor of `labels`, which by default does not add the label to selectors.

```bash
kubectl kustomize overlays/prod
kubectl apply -k overlays/prod
kubectl delete -k overlays/prod
```

## Helm or Kustomize

| Question | Helm | Kustomize |
|---|---|---|
| Method | Templates with values | Patches over plain YAML |
| Release history | Yes | No |
| Built into kubectl | No | Yes |

## Inspecting Before You Change

```bash
helm list -A
helm status my-web -n web
helm get all my-web -n web
helm template my-web bitnami/nginx --set replicaCount=2 > rendered.yaml
helm install my-web bitnami/nginx -n web --dry-run=client
```

| Question | Command |
|---|---|
| Which chart and version is installed? | `helm list -n NS` |
| What did this release override? | `helm get values NAME -n NS` |
| All values including defaults | `helm get values NAME -n NS --all` |
| Which repositories are configured? | `helm repo list` |

- Nested values use dots: `--set image.tag=1.29`. Lists use an index: `--set ports[0]=80`.
- A values file is easier to review than a long `--set` chain.

## Kustomize Patches

A strategic merge patch names the object and states only what changes.

```yaml
# overlays/prod/replicas.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: nginx
        resources:
          limits:
            memory: 256Mi
```

- The patch must match `kind` and `name` of the base object. Container entries are matched by `name`.
- If the build says `no such file or directory`, check the relative paths in `resources` and `patches`.
- Run `kubectl kustomize` first and read the output before applying.

## Hands-on Tasks

Allowed reference: `helm.sh/docs` and the "Declarative Management of Kubernetes Objects Using Kustomize" page on `kubernetes.io/docs`.

**Task 1.** Install release `cache` from `bitnami/nginx` in namespace `cache` with 2 replicas, then upgrade to 3.

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami && helm repo update
helm install cache bitnami/nginx -n cache --create-namespace --set replicaCount=2
helm upgrade cache bitnami/nginx -n cache --reuse-values --set replicaCount=3
# verify
helm history cache -n cache
kubectl get deploy -n cache
```

**Task 2.** Roll the release back to revision 1.

```bash
helm rollback cache 1 -n cache
helm get values cache -n cache
```

**Task 3.** Create an overlay that sets the namespace `staging` and image tag `1.29` for a base Deployment, and apply it.

```bash
mkdir -p overlays/staging
# write kustomization.yaml with resources: [../../base], namespace: staging, images: [{name: nginx, newTag: "1.29"}]
kubectl create ns staging
kubectl kustomize overlays/staging     # inspect first
kubectl apply -k overlays/staging
kubectl get deploy -n staging -o wide
```

**Task 4.** Render a chart to a file without installing it, and count the Deployments in the output.

```bash
helm template demo bitnami/nginx --set replicaCount=4 > /tmp/demo.yaml
grep -c '^kind: Deployment' /tmp/demo.yaml
grep 'replicas:' /tmp/demo.yaml
helm list -A | grep demo || echo "not installed"
```

### Release Troubleshooting

| Symptom | Check |
|---|---|
| Install fails: name already in use | `helm list -n NS`, or use `upgrade --install` |
| Pods not ready after install | `helm status`, then `kubectl describe pod` |
| Value had no effect | The key name in `helm show values` |
| Wrong namespace | Pass `-n` on every command |

- A successful `helm install` only means the objects were submitted; check the Pods yourself.

## Exam Habits for Packaging Tasks

- Read the task for the release name, namespace, chart and version before typing.
- Add the repository only if `helm repo list` does not already show it.
- After a change, record proof: `helm list -n NS` and `kubectl get pods -n NS`.
- For Kustomize, never edit the base when the task asks for an overlay change.
- A removed line in an overlay does not delete an object already applied; delete it explicitly.

## 📖 Glossary

- **Chart** : A Helm package of Kubernetes templates and default values.
- **Release** : An installed instance of a chart, with its own name and history.
- **Values** : The settings that fill a chart's templates.
- **Overlay** : A Kustomize directory that changes a base for one environment.
- **Base** : The shared set of manifests that overlays build on.
- **Patch** : A partial object that changes selected fields.
- **Generator** : A Kustomize feature that creates ConfigMaps or Secrets from literals or files.

## 📝 Practice Questions

**Question 1.** Which command shows the configurable settings of a chart before you install it?

A) `helm get values bitnami/nginx`  
B) `helm status bitnami/nginx`  
C) `helm show values bitnami/nginx`  
D) `helm list values bitnami/nginx`  

**Answer: C**  
Explanation: `show values` reads the chart's defaults. `get values` works on an installed release.

---

**Question 2.** A release `api` is at revision 3 and revision 3 is broken. How do you return to revision 2?

A) `helm rollback api 2`  
B) `helm undo api --to-revision=2`  
C) `kubectl rollout undo release/api`  
D) `helm upgrade api --revision 2`  

**Answer: A**  
Explanation: `helm rollback RELEASE REVISION` restores that state as a new revision.

---

**Question 3.** Which command applies the Kustomize directory `./prod`?

A) `kubectl apply -f ./prod`  
B) `kubectl kustomize apply ./prod`  
C) `kustomize install ./prod`  
D) `kubectl apply -k ./prod`  

**Answer: D**  
Explanation: `-k` builds the Kustomization and applies it. `-f` would treat the files as plain manifests.

---

**Question 4.** Why does a `configMapGenerator` append a hash to the ConfigMap name?

A) To encrypt the data  
B) So that a content change produces a new name and triggers a rollout  
C) To make the ConfigMap immutable in etcd, so that no user can edit its data afterwards  
D) To allow two namespaces to share it  

**Answer: B**  
Explanation: References are rewritten to the new name, so Pods using it are replaced when the content changes.

---

**Question 5.** `helm list` shows nothing, but you know a release was installed in namespace `ops`. What should you run?

A) `helm repo list`  
B) `helm search repo ops`  
C) `helm list -n ops`  
D) `helm history --all`  

**Answer: C**  
Explanation: Releases are namespaced and `list` looks at the current namespace unless `-n` or `-A` is given.
