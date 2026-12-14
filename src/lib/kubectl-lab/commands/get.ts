import { age, pairs, table, toYaml } from '../format';
import { manifest } from '../manifest';
import { KINDS, notFound, typeName } from '../resources';
import { VERSION } from '../state';
import type { Kind, Outcome, Resource } from '../types';
import { fail, flag, matches, targets, type Context } from './context';

export function endpoints(svc: Resource, all: Resource[]): string[] {
  if (!svc.selector || !Object.keys(svc.selector).length) return [];
  const selector = pairs(svc.selector);
  return all
    .filter((p) => p.kind === 'Pod' && p.namespace === svc.namespace && p.status === 'Running' && matches(p.labels, selector))
    .flatMap((p) => (svc.ports ?? []).map((port) => `${p.ip}:${port.targetPort}`));
}

export const nodeStatus = (n: Resource) => (n.unschedulable ? 'Ready,SchedulingDisabled' : 'Ready');
export const readyCount = (p: Resource) => (p.status === 'Running' ? (p.containers?.length ?? 1) : 0);

export function ownedPods(owner: Resource, all: Resource[]): Resource[] {
  return all.filter((p) => p.kind === 'Pod' && p.namespace === owner.namespace && p.owner?.kind === owner.kind && p.owner.name === owner.name);
}

interface Columns {
  head: string[];
  row: (r: Resource, ctx: Context) => string[];
  wide?: { head: string[]; row: (r: Resource) => string[] };
}

const images = (r: Resource) => (r.template?.containers ?? r.containers ?? []).map((c) => c.image).join(',');
const roleRef = (r: Resource) => `${r.roleRef?.kind}/${r.roleRef?.name}`;
const stamp = (ms: number) => new Date(ms).toISOString().replace('.000', '');
const named = (head: string): Columns => ({ head: ['NAME', head], row: (r, c) => [r.name, age(r.created, c.now)] });
const createdAt: Columns = { head: ['NAME', 'CREATED AT'], row: (r) => [r.name, stamp(r.created)] };
const binding: Columns = { head: ['NAME', 'ROLE', 'AGE'], row: (r, c) => [r.name, roleRef(r), age(r.created, c.now)] };

const COLUMNS: Record<Kind, Columns> = {
  Pod: {
    head: ['NAME', 'READY', 'STATUS', 'RESTARTS', 'AGE'],
    row: (p, c) => [p.name, `${readyCount(p)}/${p.containers?.length ?? 1}`, p.status ?? 'Pending', String(p.restarts ?? 0), age(p.created, c.now)],
    wide: { head: ['IP', 'NODE'], row: (p) => [p.nodeName ? (p.ip ?? '<none>') : '<none>', p.nodeName ?? '<none>'] },
  },
  Deployment: {
    head: ['NAME', 'READY', 'UP-TO-DATE', 'AVAILABLE', 'AGE'],
    row: (d, c) => {
      const pods = ownedPods(d, c.resources);
      const ready = pods.filter((p) => p.status === 'Running').length;
      const template = JSON.stringify(d.template?.containers);
      const updated = pods.filter((p) => JSON.stringify(p.containers) === template).length;
      return [d.name, `${ready}/${d.replicas}`, String(updated), String(ready), age(d.created, c.now)];
    },
    wide: { head: ['CONTAINERS', 'IMAGES', 'SELECTOR'], row: (d) => [d.template?.containers.map((x) => x.name).join(',') ?? '', images(d), pairs(d.selector)] },
  },
  Service: {
    head: ['NAME', 'TYPE', 'CLUSTER-IP', 'EXTERNAL-IP', 'PORT(S)', 'AGE'],
    row: (s, c) => [
      s.name, s.serviceType ?? 'ClusterIP', s.clusterIP ?? '<none>', s.serviceType === 'LoadBalancer' ? '<pending>' : '<none>',
      (s.ports ?? []).map((p) => `${p.port}${p.nodePort ? `:${p.nodePort}` : ''}/TCP`).join(','), age(s.created, c.now),
    ],
    wide: { head: ['SELECTOR'], row: (s) => [pairs(s.selector) || '<none>'] },
  },
  Node: {
    head: ['NAME', 'STATUS', 'ROLES', 'AGE', 'VERSION'],
    row: (n, c) => [n.name, nodeStatus(n), n.role || '<none>', age(n.created, c.now), VERSION],
    wide: { head: ['INTERNAL-IP', 'OS-IMAGE', 'CONTAINER-RUNTIME'], row: (n) => [n.ip ?? '', 'Ubuntu 24.04 LTS', 'containerd://2.2.0'] },
  },
  Namespace: { head: ['NAME', 'STATUS', 'AGE'], row: (n, c) => [n.name, 'Active', age(n.created, c.now)] },
  ConfigMap: { head: ['NAME', 'DATA', 'AGE'], row: (r, c) => [r.name, String(Object.keys(r.data ?? {}).length), age(r.created, c.now)] },
  Secret: { head: ['NAME', 'TYPE', 'DATA', 'AGE'], row: (r, c) => [r.name, r.secretType ?? 'Opaque', String(Object.keys(r.data ?? {}).length), age(r.created, c.now)] },
  ServiceAccount: named('AGE'),
  Role: createdAt,
  ClusterRole: createdAt,
  RoleBinding: binding,
  ClusterRoleBinding: binding,
  Job: {
    head: ['NAME', 'STATUS', 'COMPLETIONS', 'DURATION', 'AGE'],
    row: (j, c) => {
      const done = ownedPods(j, c.resources).some((p) => p.status === 'Completed');
      return [j.name, done ? 'Complete' : 'Running', `${done ? 1 : 0}/1`, done ? '4s' : age(j.created, c.now), age(j.created, c.now)];
    },
  },
  CronJob: {
    head: ['NAME', 'SCHEDULE', 'TIMEZONE', 'SUSPEND', 'ACTIVE', 'LAST SCHEDULE', 'AGE'],
    row: (r, c) => [r.name, r.schedule ?? '', '<none>', 'False', '0', '<none>', age(r.created, c.now)],
  },
  DaemonSet: {
    head: ['NAME', 'DESIRED', 'CURRENT', 'READY', 'AGE'],
    row: (d, c) => {
      const n = String(ownedPods(d, c.resources).length);
      return [d.name, n, n, n, age(d.created, c.now)];
    },
  },
};

function render(kind: Kind, items: Resource[], ctx: Context, prefix: boolean): string {
  const wide = flag(ctx, 'output') === 'wide' ? COLUMNS[kind].wide : undefined;
  const showNs = ctx.allNamespaces && KINDS[kind].namespaced;
  const labels = ctx.flags['show-labels'] !== undefined;
  const head = [...(showNs ? ['NAMESPACE'] : []), ...COLUMNS[kind].head, ...(wide?.head ?? []), ...(labels ? ['LABELS'] : [])];
  const rows = items.map((r) => {
    const cells = COLUMNS[kind].row(r, ctx);
    const first = prefix ? `${typeName(kind)}/${cells[0]}` : cells[0];
    return [...(showNs ? [r.namespace] : []), first, ...cells.slice(1), ...(wide?.row(r) ?? []), ...(labels ? [pairs(r.labels) || '<none>'] : [])];
  });
  return table(ctx.flags['no-headers'] ? rows : [head, ...rows]);
}

const byName = (a: Resource, b: Resource) => a.namespace.localeCompare(b.namespace) || a.name.localeCompare(b.name);

export function get(ctx: Context): Outcome {
  const list = targets(ctx.positionals);
  if ('error' in list) return fail(list.error);
  const output = flag(ctx, 'output');
  if (output && !['wide', 'name', 'yaml', 'json'].includes(output)) {
    return fail(`error: unable to match a printer suitable for the output format "${output}", allowed formats are: json,name,wide,yaml`);
  }
  const groups = new Map<Kind, Resource[]>();
  const errors: string[] = [];
  for (const { kind, name } of list) {
    const scoped = ctx.resources.filter((r) => r.kind === kind && (!KINDS[kind].namespaced || ctx.allNamespaces || r.namespace === ctx.namespace));
    const found = scoped.filter((r) => (name ? r.name === name : matches(r.labels, flag(ctx, 'selector'))));
    if (name && !found.length) errors.push(notFound(kind, name));
    if (found.length) groups.set(kind, [...(groups.get(kind) ?? []), ...found].sort(byName));
  }
  const all = [...groups.values()].flat();
  if (!all.length) {
    if (errors.length) return fail(errors.join('\n'));
    const scoped = !ctx.allNamespaces && KINDS[list[0].kind].namespaced;
    return { stderr: scoped ? `No resources found in ${ctx.namespace} namespace.` : 'No resources found' };
  }
  let stdout: string;
  if (output === 'name') stdout = all.map((r) => `${typeName(r.kind)}/${r.name}`).join('\n');
  else if (output === 'yaml' || output === 'json') {
    const single = list.length === 1 && list[0].name;
    const value = single ? manifest(all[0]) : { apiVersion: 'v1', items: all.map(manifest), kind: 'List' };
    stdout = output === 'yaml' ? toYaml(value) : JSON.stringify(value, null, 4);
  } else {
    const prefix = new Set(list.map((t) => t.kind)).size > 1;
    stdout = [...groups].map(([kind, items]) => render(kind, items, ctx, prefix)).join('\n\n');
  }
  return { stdout, stderr: errors.join('\n'), exitCode: errors.length ? 1 : 0 };
}
