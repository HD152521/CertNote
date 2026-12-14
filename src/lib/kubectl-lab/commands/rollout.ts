// rollout status · history · undo (Deployment)
import { table } from '../format';
import { NOTES } from '../messages';
import { notFound } from '../resources';
import { findResource } from '../state';
import type { Outcome, Resource } from '../types';
import { fail, flag, targets, type Context } from './context';
import { ownedPods } from './get';

function status(dep: Resource, ctx: Context): Outcome {
  const want = dep.replicas ?? 0;
  const pods = ownedPods(dep, ctx.resources);
  const template = JSON.stringify(dep.template?.containers);
  const updated = pods.filter((p) => p.status === 'Running' && JSON.stringify(p.containers) === template).length;
  if (updated >= want) return { stdout: `deployment "${dep.name}" successfully rolled out` };
  return {
    stdout: `Waiting for deployment "${dep.name}" rollout to finish: ${updated} out of ${want} new replicas have been updated...`,
    exitCode: 1,
    note: NOTES.watch,
  };
}

function history(dep: Resource): Outcome {
  const rows = (dep.history ?? []).map((h) => [String(h.revision), dep.annotations['kubernetes.io/change-cause'] ?? '<none>']);
  return { stdout: `deployment.apps/${dep.name}\n${table([['REVISION', 'CHANGE-CAUSE'], ...rows])}` };
}

function undo(dep: Resource, ctx: Context): Outcome {
  const past = dep.history ?? [];
  const to = Number(flag(ctx, 'to-revision') ?? 0);
  const target = to ? past.find((h) => h.revision === to) : past.filter((h) => h.revision !== dep.revision).pop();
  if (!target) return fail(to ? `error: unable to find specified revision ${to} in history` : `error: no rollout history found for deployment "${dep.name}"`);
  if (target.revision === dep.revision) return { stdout: `deployment.apps/${dep.name} skipped rollback (current template already matches revision ${to})` };
  const revision = (dep.revision ?? 1) + 1;
  const next: Resource = {
    ...dep,
    template: target.template,
    revision,
    history: [...past.filter((h) => h.revision !== target.revision), { revision, template: target.template }],
  };
  return { stdout: `deployment.apps/${dep.name} rolled back`, resources: ctx.resources.map((r) => (r === dep ? next : r)) };
}

export function rollout(ctx: Context): Outcome {
  const [sub, ...rest] = ctx.positionals;
  if (!['status', 'history', 'undo'].includes(sub)) {
    return fail(`error: unknown command "${sub ?? ''}" for "kubectl rollout" (this simulator supports status, history, undo)`);
  }
  const list = targets(rest);
  if ('error' in list) return fail(list.error);
  const { kind, name } = list[0];
  if (kind !== 'Deployment') return fail('error: rollout is only simulated for deployments');
  if (!name) return fail('error: required resource name not specified');
  const dep = findResource(ctx.resources, kind, name, ctx.namespace);
  if (!dep) return fail(notFound(kind, name));
  if (sub === 'status') return status(dep, ctx);
  return sub === 'history' ? history(dep) : undo(dep, ctx);
}
