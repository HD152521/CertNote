// -o yaml/json 과 --dry-run=client 가 쓰는 매니페스트 모양.
import { KINDS } from './resources';
import type { Container, PodTemplate, Resource } from './types';

const nonEmpty = <T extends object>(o: T | undefined) => (o && Object.keys(o).length ? o : undefined);

const RBAC_V1 = 'rbac.authorization.k8s.io/v1';
const API_VERSION: Partial<Record<Resource['kind'], string>> = {
  Deployment: 'apps/v1', DaemonSet: 'apps/v1', Job: 'batch/v1', CronJob: 'batch/v1',
  Role: RBAC_V1, ClusterRole: RBAC_V1, RoleBinding: RBAC_V1, ClusterRoleBinding: RBAC_V1,
};

function container(c: Container) {
  return {
    name: c.name,
    image: c.image,
    command: c.command,
    env: c.env && Object.entries(c.env).map(([name, value]) => ({ name, value })),
    ports: c.port ? [{ containerPort: c.port }] : undefined,
    resources: c.requests || c.limits ? { limits: c.limits, requests: c.requests } : undefined,
  };
}

const podSpec = (containers: Container[] = [], serviceAccount = 'default', restartPolicy?: string, nodeName?: string) => ({
  containers: containers.map(container),
  nodeName,
  restartPolicy,
  serviceAccountName: serviceAccount === 'default' ? undefined : serviceAccount,
});

const templateOf = (t: PodTemplate, restartPolicy?: string) => ({
  metadata: { labels: t.labels },
  spec: podSpec(t.containers, t.serviceAccount, restartPolicy),
});

function podStatus(r: Resource) {
  if (!r.status) return undefined;
  const phase = r.status === 'Running' ? 'Running' : r.status === 'Completed' ? 'Succeeded' : 'Pending';
  return { phase, podIP: r.nodeName ? r.ip : undefined };
}

function body(r: Resource): Record<string, unknown> {
  switch (r.kind) {
    case 'Pod':
      return { spec: podSpec(r.containers, r.serviceAccount, r.restartPolicy, r.nodeName), status: podStatus(r) };
    case 'Deployment':
      return { spec: { replicas: r.replicas, selector: { matchLabels: r.selector }, template: templateOf(r.template as PodTemplate) } };
    case 'Job':
      return { spec: { template: templateOf(r.template as PodTemplate, 'Never') } };
    case 'CronJob':
      return { spec: { schedule: r.schedule, jobTemplate: { spec: { template: templateOf(r.template as PodTemplate, 'OnFailure') } } } };
    case 'Service':
      return {
        spec: {
          clusterIP: r.clusterIP,
          ports: r.ports?.map((p) => ({ port: p.port, protocol: 'TCP', targetPort: p.targetPort, nodePort: p.nodePort })),
          selector: r.selector,
          type: r.serviceType,
        },
      };
    case 'ConfigMap':
      return { data: r.data };
    case 'Secret':
      return { data: r.data, type: r.secretType };
    case 'Role':
    case 'ClusterRole':
      return { rules: r.rules?.map((x) => ({ apiGroups: [''], resources: x.resources, verbs: x.verbs })) };
    case 'RoleBinding':
    case 'ClusterRoleBinding':
      return { roleRef: { apiGroup: 'rbac.authorization.k8s.io', ...r.roleRef }, subjects: r.subjects };
    case 'Node':
      return { spec: { taints: r.taints?.length ? r.taints : undefined, unschedulable: r.unschedulable || undefined } };
    default:
      return {};
  }
}

export function manifest(r: Resource): Record<string, unknown> {
  return {
    apiVersion: API_VERSION[r.kind] ?? 'v1',
    kind: r.kind,
    metadata: {
      annotations: nonEmpty(r.annotations),
      labels: nonEmpty(r.labels),
      name: r.name,
      namespace: KINDS[r.kind].namespaced ? r.namespace : undefined,
    },
    ...body(r),
  };
}
