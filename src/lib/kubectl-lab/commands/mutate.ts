// scale · set · label · annotate · delete
import { KINDS, notFound, typeName } from '../resources';
import { findResource } from '../state';
import type { Container, Outcome, PodTemplate, Resource, StringMap } from '../types';
import { fail, flag, keyValues, matches, targets, type Context, type Target } from './context';

/** 대상 리소스를 찾는다. 이름이 없으면 --all 이나 -l 이 있어야 한다. */
export function select(ctx: Context, list: Target[]): Resource[] | { error: string } {
  const out: Resource[] = [];
  const selector = flag(ctx, 'selector');
  for (const { kind, name } of list) {
    const ns = KINDS[kind].namespaced ? ctx.namespace : '';
    if (name) {
      const found = findResource(ctx.resources, kind, name, ns);
      if (!found) return { error: notFound(kind, name) };
      out.push(found);
    } else if (ctx.flags.all || selector) {
      out.push(...ctx.resources.filter((r) => r.kind === kind && (!ns || r.namespace === ns) && matches(r.labels, selector)));
    } else {
      return { error: 'error: resource(s) were provided, but no name was specified' };
    }
  }
  return out;
}

const swap = (all: Resource[], changes: Map<Resource, Resource>) => all.map((r) => changes.get(r) ?? r);

/** 템플릿이 바뀌면 새 리비전을 남긴다(롤아웃 이력). */
export function withTemplate(dep: Resource, template: PodTemplate): Resource {
  if (JSON.stringify(template) === JSON.stringify(dep.template)) return dep;
  if (dep.kind !== 'Deployment') return { ...dep, template };
  const revision = (dep.revision ?? 1) + 1;
  return { ...dep, template, revision, history: [...(dep.history ?? []), { revision, template }] };
}

export function scale(ctx: Context): Outcome {
  const replicas = Number(flag(ctx, 'replicas'));
  if (flag(ctx, 'replicas') === undefined) return fail('error: required flag(s) "replicas" not set');
  if (!Number.isInteger(replicas) || replicas < 0 || replicas > 50) return fail('error: --replicas must be a number from 0 to 50 in this simulator');
  const list = targets(ctx.positionals);
  if ('error' in list) return fail(list.error);
  const found = select(ctx, list);
  if ('error' in found) return fail(found.error);
  const other = found.find((r) => r.kind !== 'Deployment');
  if (other) return fail(`error: no objects of kind ${other.kind} can be scaled in this simulator`);
  return {
    stdout: found.map((r) => `${typeName(r.kind)}/${r.name} scaled`).join('\n'),
    resources: swap(ctx.resources, new Map(found.map((r) => [r, { ...r, replicas }]))),
  };
}

function updateContainers(ctx: Context, rest: string[], change: (containers: Container[]) => Container[] | string, done: string): Outcome {
  const list = targets(rest);
  if ('error' in list) return fail(list.error);
  const found = select(ctx, list);
  if ('error' in found) return fail(found.error);
  const changes = new Map<Resource, Resource>();
  for (const r of found) {
    const containers = change(r.template?.containers ?? r.containers ?? []);
    if (typeof containers === 'string') return fail(containers);
    if (r.kind === 'Pod') changes.set(r, { ...r, containers });
    else if (r.template) changes.set(r, withTemplate(r, { ...r.template, containers }));
    else return fail(`error: ${typeName(r.kind)} has no containers`);
  }
  return { stdout: found.map((r) => `${typeName(r.kind)}/${r.name} ${done}`).join('\n'), resources: swap(ctx.resources, changes) };
}

function setImage(ctx: Context, rest: string[]): Outcome {
  const assignments = keyValues(rest.filter((w) => w.includes('=')), false);
  if (!Object.keys(assignments).length) return fail('error: at least one image update is required');
  return updateContainers(
    ctx,
    rest.filter((w) => !w.includes('=')),
    (containers) => {
      const missing = Object.keys(assignments).find((n) => n !== '*' && !containers.some((c) => c.name === n));
      if (missing) return `error: unable to find container named "${missing}"`;
      return containers.map((c) => ({ ...c, image: assignments[c.name] ?? assignments['*'] ?? c.image }));
    },
    'image updated',
  );
}

function setResources(ctx: Context, rest: string[]): Outcome {
  const limits = keyValues(ctx.flags.limits);
  const requests = keyValues(ctx.flags.requests);
  if (!Object.keys(limits).length && !Object.keys(requests).length) return fail('error: you must specify an update to requests or limits');
  const only = flag(ctx, 'container');
  return updateContainers(
    ctx,
    rest,
    (containers) =>
      containers.map((c) => {
        if (only && c.name !== only) return c;
        return {
          ...c,
          ...(Object.keys(limits).length ? { limits: { ...c.limits, ...limits } } : {}),
          ...(Object.keys(requests).length ? { requests: { ...c.requests, ...requests } } : {}),
        };
      }),
    'resource requirements updated',
  );
}

function setServiceAccount(ctx: Context, rest: string[]): Outcome {
  const account = rest[rest.length - 1];
  const list = targets(rest.slice(0, -1));
  if ('error' in list) return fail(list.error);
  const found = select(ctx, list);
  if ('error' in found) return fail(found.error);
  if (!found.length || found.some((r) => !r.template)) return fail('error: serviceaccount can only be set on workloads with a pod template');
  if (!findResource(ctx.resources, 'ServiceAccount', account, ctx.namespace)) return fail(notFound('ServiceAccount', account));
  const changes = new Map(found.map((r) => [r, withTemplate(r, { ...(r.template as PodTemplate), serviceAccount: account })]));
  return { stdout: found.map((r) => `${typeName(r.kind)}/${r.name} serviceaccount updated`).join('\n'), resources: swap(ctx.resources, changes) };
}

export function set(ctx: Context): Outcome {
  const [sub, ...rest] = ctx.positionals;
  if (sub === 'image') return setImage(ctx, rest);
  if (sub === 'resources') return setResources(ctx, rest);
  if (sub === 'serviceaccount' || sub === 'sa') return setServiceAccount(ctx, rest);
  return fail(`error: unknown command "${sub ?? ''}" for "kubectl set" (this simulator supports image, resources, serviceaccount)`);
}

function meta(ctx: Context, field: 'labels' | 'annotations', done: string): Outcome {
  const isChange = (w: string) => w.includes('=') || w.endsWith('-');
  const changesAt = ctx.positionals.findIndex(isChange);
  if (changesAt < 0) return fail(`error: at least one ${field === 'labels' ? 'label' : 'annotation'} update is required`);
  const list = targets(ctx.positionals.slice(0, changesAt));
  if ('error' in list) return fail(list.error);
  const found = select(ctx, list);
  if ('error' in found) return fail(found.error);
  const words = ctx.positionals.slice(changesAt);
  const added = keyValues(words.filter((w) => w.includes('=')), false);
  const removed = words.filter((w) => !w.includes('=') && w.endsWith('-')).map((w) => w.slice(0, -1));
  const changes = new Map<Resource, Resource>();
  for (const r of found) {
    const current: StringMap = r[field];
    const clash = Object.keys(added).find((k) => k in current && current[k] !== added[k]);
    if (clash && !ctx.flags.overwrite) return fail(`error: '${clash}' already has a value (${current[clash]}), and --overwrite is false`);
    const next = Object.fromEntries(Object.entries({ ...current, ...added }).filter(([k]) => !removed.includes(k)));
    changes.set(r, { ...r, [field]: next });
  }
  return { stdout: found.map((r) => `${typeName(r.kind)}/${r.name} ${done}`).join('\n'), resources: swap(ctx.resources, changes) };
}

export const label = (ctx: Context) => meta(ctx, 'labels', 'labeled');
export const annotate = (ctx: Context) => meta(ctx, 'annotations', 'annotated');

/** 지운 대상에 딸린 것(Deployment 의 Pod, 네임스페이스 안의 것)도 함께 사라진다. */
function survivors(all: Resource[], gone: Resource[]): Resource[] {
  return all.filter(
    (r) =>
      !gone.includes(r) &&
      !gone.some(
        (g) =>
          (g.kind === 'Namespace' && r.namespace === g.name) ||
          (r.kind === 'Pod' && r.owner?.kind === g.kind && r.owner.name === g.name && r.namespace === g.namespace),
      ),
  );
}

export function remove(ctx: Context): Outcome {
  const list = targets(ctx.positionals);
  if ('error' in list) return fail(list.error);
  const found = select(ctx, list);
  if ('error' in found) return fail(found.error);
  if (!found.length) return { stdout: 'No resources found' };
  const system = found.find((r) => r.kind === 'Node' || r.namespace === 'kube-system' || (r.kind === 'Namespace' && /^(default|kube-)/.test(r.name)));
  if (system) return fail(`Error from server (Forbidden): deleting ${system.kind} "${system.name}" is blocked in this simulator`);
  const force = ctx.flags.force && flag(ctx, 'grace-period') === '0';
  const warning = force ? 'Warning: Immediate deletion does not wait for confirmation that the running resource has been terminated.' : '';
  const lines = found.map((r) => {
    const { aliases, group, namespaced } = KINDS[r.kind];
    const where = namespaced && r.kind !== 'Pod' ? ` from ${r.namespace} namespace` : '';
    return `${group ? `${aliases[0]}.${group}` : aliases[0]} "${r.name}" ${force ? 'force deleted' : 'deleted'}${where}`;
  });
  return { stdout: lines.join('\n'), stderr: warning, resources: survivors(ctx.resources, found) };
}
