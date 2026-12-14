// create · run · expose: 리소스를 만들어 저장하거나(--dry-run=client 면) 매니페스트만 보여 준다.
import { toYaml } from '../format';
import { manifest } from '../manifest';
import { KINDS, exists, notFound, typeName } from '../resources';
import { findResource } from '../state';
import type { Outcome, Resource } from '../types';
import { buildCreate, buildExpose, buildRun, type Built } from './build';
import { fail, flag, isDryRun, targets, type Context } from './context';

function save(ctx: Context, built: Built, verb: 'created' | 'exposed'): Outcome {
  if ('error' in built) return fail(built.error);
  const r: Resource = built.resource;
  if (KINDS[r.kind].namespaced && !findResource(ctx.resources, 'Namespace', r.namespace)) {
    return fail(notFound('Namespace', r.namespace));
  }
  if (findResource(ctx.resources, r.kind, r.name, r.namespace)) return fail(exists(r.kind, r.name));
  if (!/^[a-z0-9]([a-z0-9.:-]*[a-z0-9])?$/.test(r.name)) {
    return fail(`The ${r.kind} "${r.name}" is invalid: metadata.name: Invalid value: "${r.name}"`);
  }
  const dry = isDryRun(ctx);
  const output = flag(ctx, 'output');
  const shown = r.kind === 'Pod' ? { ...r, status: undefined } : r;
  let stdout = `${typeName(r.kind)}/${r.name} ${verb}${dry ? ' (dry run)' : ''}`;
  if (output === 'yaml') stdout = toYaml(manifest(shown));
  else if (output === 'json') stdout = JSON.stringify(manifest(shown), null, 4);
  else if (output === 'name') stdout = `${typeName(r.kind)}/${r.name}`;
  if (dry) return { stdout };
  const namespaceDefaults: Resource[] =
    r.kind === 'Namespace' ? [{ kind: 'ServiceAccount', name: 'default', namespace: r.name, labels: {}, annotations: {}, created: ctx.now }] : [];
  return { stdout, resources: [...ctx.resources, r, ...namespaceDefaults] };
}

export const create = (ctx: Context): Outcome => save(ctx, buildCreate(ctx), 'created');

export const run = (ctx: Context): Outcome => save(ctx, buildRun(ctx), 'created');

export function expose(ctx: Context): Outcome {
  const list = targets(ctx.positionals);
  if ('error' in list) return fail(list.error);
  const { kind, name } = list[0];
  if (!name) return fail('error: resource name is required');
  const source = findResource(ctx.resources, kind, name, ctx.namespace);
  if (!source) return fail(notFound(kind, name));
  if (!['Pod', 'Deployment', 'Service'].includes(kind)) return fail(`error: cannot expose a ${kind}`);
  return save(ctx, buildExpose(ctx, source), 'exposed');
}
