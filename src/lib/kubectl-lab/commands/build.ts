// create · run · expose 가 만들 리소스 객체를 만든다. 저장 여부(dry-run)는 create.ts 가 정한다.
import { stableId } from '../stableId';
import { findResource } from '../state';
import { kindOf, notFound } from '../resources';
import type { Container, Kind, PodTemplate, Resource, Rule, Subject } from '../types';
import { flag, keyValues, type Context } from './context';

export type Built = { resource: Resource } | { error: string };

export function base(ctx: Context, kind: Kind, name: string, extra: Partial<Resource>, clusterScoped = false): Resource {
  return { kind, name, namespace: clusterScoped ? '' : ctx.namespace, labels: {}, annotations: {}, created: ctx.now, ...extra };
}

const need = (name: string) => ({ error: `error: required flag(s) "${name}" not set` });
const list = (ctx: Context, name: string) => (ctx.flags[name] ?? []).flatMap((v) => v.split(','));

function ports(spec: string): { port: number; targetPort: number } {
  const [port, target] = spec.split(':');
  return { port: Number(port), targetPort: Number(target ?? port) };
}

function service(ctx: Context, name: string, type: string, selector: Record<string, string>, pairs: { port: number; targetPort: number }[]): Built {
  const types = { clusterip: 'ClusterIP', nodeport: 'NodePort', loadbalancer: 'LoadBalancer' } as const;
  const key = type.toLowerCase();
  const serviceType = Object.hasOwn(types, key) ? types[key as keyof typeof types] : undefined;
  if (!serviceType) return { error: `error: invalid service type "${type}"` };
  if (pairs.some((p) => [p.port, p.targetPort].some((n) => !Number.isInteger(n) || n <= 0))) return { error: 'error: invalid port' };
  const n = [...stableId(`${ctx.namespace}/${name}`, 6)].reduce((s, c) => s * 31 + c.charCodeAt(0), 3) % 60000;
  return {
    resource: base(ctx, 'Service', name, {
      labels: { ...selector },
      serviceType,
      selector,
      clusterIP: `10.${96 + (n % 8)}.${Math.floor(n / 250)}.${(n % 250) + 2}`,
      ports: pairs.map((p, i) => ({ ...p, nodePort: serviceType === 'ClusterIP' ? undefined : 30000 + ((n + i * 7) % 2767) })),
    }),
  };
}

function containerFrom(ctx: Context, name: string, image: string): Container {
  const port = flag(ctx, 'port');
  const env = keyValues(ctx.flags.env, false);
  const useCommand = ctx.command?.length ? ctx.command : undefined;
  return {
    name,
    image,
    ...(port ? { port: Number(port) } : {}),
    ...(Object.keys(env).length ? { env } : {}),
    ...(useCommand ? { command: useCommand } : {}),
  };
}

const imageName = (image: string) => image.split(':')[0].split('/').pop() as string;

function workload(ctx: Context, kind: 'Deployment' | 'Job' | 'CronJob', name: string): Built {
  const image = flag(ctx, 'image');
  if (!image) return need('image');
  if (kind === 'CronJob' && !flag(ctx, 'schedule')) return need('schedule');
  const labels: Record<string, string> = kind === 'Deployment' ? { app: name } : { 'job-name': name };
  const containerName = kind === 'Deployment' ? imageName(image) : name;
  const template: PodTemplate = { labels, containers: [containerFrom(ctx, containerName, image)], serviceAccount: 'default' };
  if (kind === 'Deployment') {
    const replicas = Number(flag(ctx, 'replicas') ?? 1);
    if (!Number.isInteger(replicas) || replicas < 0 || replicas > 50) return { error: 'error: --replicas must be a number from 0 to 50 in this simulator' };
    return { resource: base(ctx, kind, name, { labels, selector: labels, replicas, template, revision: 1, history: [{ revision: 1, template }] }) };
  }
  return { resource: base(ctx, kind, name, { template, ...(kind === 'CronJob' ? { schedule: flag(ctx, 'schedule') } : {}) }) };
}

function jobFromCronJob(ctx: Context, name: string, from: string): Built {
  const [type, source] = from.split('/');
  if (kindOf(type) !== 'CronJob' || !source) return { error: 'error: from must be in the format cronjob/NAME' };
  const cron = findResource(ctx.resources, 'CronJob', source, ctx.namespace);
  if (!cron?.template) return { error: notFound('CronJob', source) };
  const template = { ...cron.template, labels: { 'job-name': name } };
  return { resource: base(ctx, 'Job', name, { template, annotations: { 'cronjob.kubernetes.io/instantiate': 'manual' } }) };
}

function secret(ctx: Context, type: string, name: string | undefined): Built {
  if (type !== 'generic') return { error: `error: secret type "${type}" is not supported in this simulator (use generic)` };
  if (!name) return { error: 'error: exactly one NAME is required, got 0' };
  const data = Object.fromEntries(
    Object.entries(keyValues(ctx.flags['from-literal'], false)).map(([k, v]) => [k, btoa(String.fromCharCode(...new TextEncoder().encode(v)))]),
  );
  return { resource: base(ctx, 'Secret', name, { data, secretType: 'Opaque' }) };
}

function role(ctx: Context, kind: 'Role' | 'ClusterRole', name: string): Built {
  const verbs = list(ctx, 'verb');
  const resources = list(ctx, 'resource');
  if (!verbs.length) return { error: 'error: at least one verb must be specified' };
  if (!resources.length) return { error: 'error: at least one resource must be specified' };
  const unknown = resources.find((r) => !kindOf(r) && r !== '*');
  if (unknown) return { error: `error: the server doesn't have a resource type "${unknown}"` };
  const rules: Rule[] = [{ verbs, resources: resources.map((r) => (r === '*' ? r : resourcePlural(r))) }];
  return { resource: base(ctx, kind, name, { rules }, kind === 'ClusterRole') };
}

export function resourcePlural(word: string): string {
  const [type, sub] = word.split('/');
  const kind = kindOf(type);
  const plural = kind ? `${kind.toLowerCase()}s` : type;
  return sub ? `${plural}/${sub}` : plural;
}

function binding(ctx: Context, kind: 'RoleBinding' | 'ClusterRoleBinding', name: string): Built {
  const roleName = flag(ctx, 'role');
  const clusterRole = flag(ctx, 'clusterrole');
  if (kind === 'ClusterRoleBinding' && !clusterRole) return need('clusterrole');
  if (!roleName === !clusterRole) return { error: 'error: exactly one of clusterrole or role must be specified' };
  const subjects: Subject[] = [
    ...list(ctx, 'user').map((u): Subject => ({ kind: 'User', name: u })),
    ...list(ctx, 'group').map((g): Subject => ({ kind: 'Group', name: g })),
  ];
  for (const sa of list(ctx, 'serviceaccount')) {
    const [ns, account] = sa.split(':');
    if (!ns || !account) return { error: 'error: serviceaccount must be <namespace>:<name>' };
    subjects.push({ kind: 'ServiceAccount', namespace: ns, name: account });
  }
  const roleRef = clusterRole ? { kind: 'ClusterRole' as const, name: clusterRole } : { kind: 'Role' as const, name: roleName as string };
  return { resource: base(ctx, kind, name, { roleRef, subjects }, kind === 'ClusterRoleBinding') };
}

/** `kubectl create <type> <name>` */
export function buildCreate(ctx: Context): Built {
  const [type, ...rest] = ctx.positionals;
  if (!type) return { error: 'error: must specify one of -f and -k' };
  if (type === 'secret') return secret(ctx, rest[0], rest[1]);
  if (type === 'service' || type === 'svc') {
    const [serviceType, name] = rest;
    if (!name) return { error: 'error: exactly one NAME is required, got 0' };
    const tcp = list(ctx, 'tcp');
    if (!tcp.length) return { error: 'error: at least one tcp port specifier must be provided' };
    return service(ctx, name, serviceType, { app: name }, tcp.map(ports));
  }
  const kind = kindOf(type);
  if (!kind) return { error: `error: unknown command "${type}" for "kubectl create"` };
  const name = rest[0];
  if (!name) return { error: 'error: exactly one NAME is required, got 0' };
  switch (kind) {
    case 'Namespace':
    case 'ServiceAccount':
      return { resource: base(ctx, kind, name, {}, kind === 'Namespace') };
    case 'ConfigMap':
      return { resource: base(ctx, kind, name, { data: keyValues(ctx.flags['from-literal'], false) }) };
    case 'Deployment':
    case 'CronJob':
      return workload(ctx, kind, name);
    case 'Job':
      return flag(ctx, 'from') ? jobFromCronJob(ctx, name, flag(ctx, 'from') as string) : workload(ctx, kind, name);
    case 'Role':
    case 'ClusterRole':
      return role(ctx, kind, name);
    case 'RoleBinding':
    case 'ClusterRoleBinding':
      return binding(ctx, kind, name);
    default:
      return { error: `error: unknown command "${type}" for "kubectl create"` };
  }
}

/** `kubectl run <name> --image=...` */
export function buildRun(ctx: Context): Built {
  const name = ctx.positionals[0];
  const image = flag(ctx, 'image');
  if (!name) return { error: 'error: NAME is required for run' };
  if (!image) return need('image');
  const restart = (flag(ctx, 'restart') ?? 'Always') as 'Always' | 'Never' | 'OnFailure';
  if (!['Always', 'Never', 'OnFailure'].includes(restart)) return { error: `error: invalid restart policy: ${restart}` };
  const labels = flag(ctx, 'labels') ? keyValues(ctx.flags.labels) : { run: name };
  const container = containerFrom(ctx, name, image);
  return {
    resource: base(ctx, 'Pod', name, {
      labels,
      containers: [container],
      serviceAccount: 'default',
      restartPolicy: restart,
      status: 'Pending',
      restarts: 0,
      logs: [],
    }),
  };
}

/** `kubectl expose <type> <name> --port=...` */
export function buildExpose(ctx: Context, source: Resource): Built {
  const containers = source.template?.containers ?? source.containers ?? [];
  const port = Number(flag(ctx, 'port') ?? containers[0]?.port);
  if (!port) return { error: "error: couldn't find port via --port flag or introspection" };
  const selector = source.kind === 'Deployment' || source.kind === 'Service' ? (source.selector ?? {}) : source.labels;
  if (!Object.keys(selector).length) return { error: "error: couldn't retrieve selectors via --selector flag or introspection" };
  const target = Number(flag(ctx, 'target-port') ?? port);
  return service(ctx, flag(ctx, 'name') ?? source.name, flag(ctx, 'type') ?? 'ClusterIP', { ...selector }, [{ port, targetPort: target }]);
}
