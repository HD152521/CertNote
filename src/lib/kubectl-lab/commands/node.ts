// taint · cordon · uncordon · drain
import { notFound } from '../resources';
import { findResource } from '../state';
import type { Outcome, Resource, Taint } from '../types';
import { fail, matches, flag, type Context } from './context';

function nodes(ctx: Context, names: string[]): Resource[] | { error: string } {
  const selector = flag(ctx, 'selector');
  if (!names.length) {
    if (selector || ctx.flags.all) return ctx.resources.filter((r) => r.kind === 'Node' && matches(r.labels, selector));
    return { error: 'error: at least one node name is required' };
  }
  const found: Resource[] = [];
  for (const name of names) {
    const n = findResource(ctx.resources, 'Node', name.replace(/^nodes?\//, ''));
    if (!n) return { error: notFound('Node', name) };
    found.push(n);
  }
  return found;
}

const swap = (all: Resource[], next: Resource[]) => all.map((r) => (r.kind === 'Node' ? (next.find((n) => n.name === r.name) ?? r) : r));

function mark(ctx: Context, unschedulable: boolean): Outcome {
  const found = nodes(ctx, ctx.positionals);
  if ('error' in found) return fail(found.error);
  const verb = unschedulable ? 'cordoned' : 'uncordoned';
  return {
    stdout: found.map((n) => `node/${n.name} ${Boolean(n.unschedulable) === unschedulable ? `already ${verb}` : verb}`).join('\n'),
    resources: swap(ctx.resources, found.map((n) => ({ ...n, unschedulable }))),
  };
}

export const cordon = (ctx: Context) => mark(ctx, true);
export const uncordon = (ctx: Context) => mark(ctx, false);

export function drain(ctx: Context): Outcome {
  const found = nodes(ctx, ctx.positionals);
  if ('error' in found) return fail(found.error);
  const names = found.map((n) => n.name);
  const cordoned = swap(ctx.resources, found.map((n) => ({ ...n, unschedulable: true })));
  const onNode = ctx.resources.filter((r) => r.kind === 'Pod' && r.nodeName && names.includes(r.nodeName));
  const daemon = onNode.filter((p) => p.owner?.kind === 'DaemonSet');
  const bare = onNode.filter((p) => !p.owner);
  const problems = [
    daemon.length && !ctx.flags['ignore-daemonsets']
      ? `cannot delete DaemonSet-managed Pods (use --ignore-daemonsets to ignore): ${daemon.map((p) => `${p.namespace}/${p.name}`).join(', ')}`
      : '',
    bare.length && !ctx.flags.force
      ? `cannot delete Pods that declare no controller (use --force to override): ${bare.map((p) => `${p.namespace}/${p.name}`).join(', ')}`
      : '',
  ].filter(Boolean);
  const head = names.map((n) => `node/${n} cordoned`);
  if (problems.length) {
    return {
      stdout: head.join('\n'),
      stderr: `error: unable to drain node "${names[0]}" due to error: ${problems.join(', ')}, continuing command...`,
      exitCode: 1,
      resources: cordoned,
    };
  }
  const evicted = onNode.filter((p) => p.owner?.kind !== 'DaemonSet' && p.owner?.kind !== 'Node');
  return {
    stdout: [...head, ...evicted.map((p) => `pod/${p.name} evicted`), ...names.map((n) => `node/${n} drained`)].join('\n'),
    stderr: daemon.length ? `Warning: ignoring DaemonSet-managed Pods: ${daemon.map((p) => `${p.namespace}/${p.name}`).join(', ')}` : '',
    resources: cordoned.filter((r) => !evicted.includes(r)),
  };
}

const EFFECTS = ['NoSchedule', 'PreferNoSchedule', 'NoExecute'];

export function taint(ctx: Context): Outcome {
  const words = ctx.positionals.slice(['node', 'nodes', 'no'].includes(ctx.positionals[0]) ? 1 : 0);
  const isSpec = (w: string) => w.includes(':') || w.endsWith('-') || w.includes('=');
  const names = words.filter((w) => !isSpec(w));
  const specs = words.filter(isSpec);
  if (!specs.length) return fail('error: at least one taint update is required');
  const found = nodes(ctx, names);
  if ('error' in found) return fail(found.error);
  let next = found;
  let removing = false;
  for (const spec of specs) {
    const remove = spec.endsWith('-');
    const [pair, effect] = (remove ? spec.slice(0, -1) : spec).split(':');
    const [key, value = ''] = pair.split('=');
    if (!remove && !EFFECTS.includes(effect)) return fail(`error: invalid taint effect: "${effect ?? ''}", unsupported taint effect`);
    const same = (t: Taint) => t.key === key && (!effect || t.effect === effect);
    if (remove && !next.every((n) => (n.taints ?? []).some(same))) return fail(`error: taint "${pair}${effect ? `:${effect}` : ''}" not found`);
    removing = remove;
    next = next.map((n) => ({ ...n, taints: [...(n.taints ?? []).filter((t) => !same(t)), ...(remove ? [] : [{ key, value, effect }])] }));
  }
  return { stdout: next.map((n) => `node/${n.name} ${removing ? 'untainted' : 'tainted'}`).join('\n'), resources: swap(ctx.resources, next) };
}
