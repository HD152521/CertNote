// logs · top · auth can-i
import { table } from '../format';
import { notFound } from '../resources';
import { findResource } from '../state';
import type { Outcome, Resource, Subject } from '../types';
import { resourcePlural } from './build';
import { fail, flag, matches, targets, type Context } from './context';
import { ownedPods } from './get';

export function logs(ctx: Context): Outcome {
  const word = ctx.positionals[0];
  if (!word) return fail("error: expected 'logs [-f] [-p] (POD | TYPE/NAME) [-c CONTAINER]'.");
  let pod: Resource | undefined;
  if (word.includes('/')) {
    const list = targets([word]);
    if ('error' in list) return fail(list.error);
    const { kind, name } = list[0];
    const owner = findResource(ctx.resources, kind, name ?? '', ctx.namespace);
    if (!owner) return fail(notFound(kind, name ?? ''));
    pod = kind === 'Pod' ? owner : ownedPods(owner, ctx.resources)[0];
  } else {
    pod = findResource(ctx.resources, 'Pod', word, ctx.namespace);
  }
  if (!pod) return fail(notFound('Pod', word));
  if (pod.status === 'Pending' || pod.status === 'ImagePullBackOff') {
    return fail(`Error from server (BadRequest): container "${pod.containers?.[0]?.name}" in pod "${pod.name}" is waiting to start: ${pod.status === 'Pending' ? 'ContainerCreating' : 'trying and failing to pull image'}`);
  }
  const tail = flag(ctx, 'tail');
  const lines = pod.logs ?? [];
  return { stdout: (tail === undefined ? lines : lines.slice(Math.max(lines.length - Number(tail), 0))).join('\n') };
}

const usage = (p: Resource) => ({
  cpu: p.cpu ?? 1 + (p.name.length % 9),
  memory: p.memory ?? 12 + ((p.name.length * 7) % 90),
});

export function top(ctx: Context): Outcome {
  const type = ctx.positionals[0];
  if (['node', 'nodes', 'no'].includes(type)) {
    const rows = ctx.resources
      .filter((r) => r.kind === 'Node')
      .map((n) => {
        const pods = ctx.resources.filter((p) => p.kind === 'Pod' && p.nodeName === n.name && p.status === 'Running');
        const cpu = 120 + pods.reduce((s, p) => s + usage(p).cpu, 0);
        const memory = 900 + pods.reduce((s, p) => s + usage(p).memory, 0);
        return [n.name, `${cpu}m`, `${Math.round(cpu / 40)}%`, `${memory}Mi`, `${Math.round(memory / 80)}%`];
      });
    return { stdout: table([['NAME', 'CPU(cores)', 'CPU(%)', 'MEMORY(bytes)', 'MEMORY(%)'], ...rows]) };
  }
  if (!['pod', 'pods', 'po'].includes(type)) return fail('error: use "kubectl top node" or "kubectl top pod"');
  const pods = ctx.resources.filter(
    (p) => p.kind === 'Pod' && p.status === 'Running' && (ctx.allNamespaces || p.namespace === ctx.namespace) && matches(p.labels, flag(ctx, 'selector')),
  );
  if (!pods.length) return { stderr: `No resources found in ${ctx.namespace} namespace.` };
  const rows = [...pods]
    .sort((a, b) => a.namespace.localeCompare(b.namespace) || a.name.localeCompare(b.name))
    .map((p) => [...(ctx.allNamespaces ? [p.namespace] : []), p.name, `${usage(p).cpu}m`, `${usage(p).memory}Mi`]);
  return { stdout: table([[...(ctx.allNamespaces ? ['NAMESPACE'] : []), 'NAME', 'CPU(cores)', 'MEMORY(bytes)'], ...rows]) };
}

function subjectMatches(subject: Subject, who: string): boolean {
  if (subject.kind === 'ServiceAccount') return who === `system:serviceaccount:${subject.namespace}:${subject.name}`;
  return subject.name === who;
}

export function canI(ctx: Context, who: string, verb: string, resource: string, name?: string): boolean {
  if (who === 'kubernetes-admin') return true;
  return ctx.resources.some((binding) => {
    const clusterWide = binding.kind === 'ClusterRoleBinding';
    if (!clusterWide && !(binding.kind === 'RoleBinding' && binding.namespace === ctx.namespace && !ctx.allNamespaces)) return false;
    if (!binding.subjects?.some((s) => subjectMatches(s, who))) return false;
    const ref = binding.roleRef;
    const role = ref && findResource(ctx.resources, ref.kind, ref.name, ref.kind === 'Role' ? binding.namespace : '');
    return Boolean(
      role?.rules?.some(
        (rule) =>
          (rule.verbs.includes('*') || rule.verbs.includes(verb)) &&
          (rule.resources.includes('*') || rule.resources.includes(name ? `${resource}/${name}` : resource) || rule.resources.includes(resource)),
      ),
    );
  });
}

export function auth(ctx: Context): Outcome {
  const [sub, verb, resource, name] = ctx.positionals;
  if (sub !== 'can-i') return fail(`error: unknown command "${sub ?? ''}" for "kubectl auth" (this simulator supports can-i)`);
  if (!verb || !resource) return fail('error: you must specify two arguments: verb resource or verb resource/resourceName.');
  const [type, resourceName] = resource.split('/');
  const who = flag(ctx, 'as') ?? 'kubernetes-admin';
  const yes = canI(ctx, who, verb, resourcePlural(type), resourceName ?? name);
  return { stdout: yes ? 'yes' : 'no', exitCode: yes ? 0 : 1 };
}
