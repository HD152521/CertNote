import { pairs } from '../format';
import { KINDS, notFound } from '../resources';
import { VERSION } from '../state';
import type { Container, Outcome, Resource } from '../types';
import { fail, flag, matches, targets, type Context } from './context';
import { endpoints, nodeStatus, ownedPods, readyCount } from './get';

const INDENT = ' '.repeat(20);
const line = (label: string, value: string) => `${`${label}:`.padEnd(20)}${value}`;
const map = (label: string, value: Record<string, string>, sep: string) =>
  line(label, Object.entries(value).map(([k, v]) => `${k}${sep}${v}`).join(`\n${INDENT}`) || '<none>');

function containerLines(c: Container, state?: string): string[] {
  const block = (title: string, v?: Record<string, string>) =>
    v ? [`    ${title}:`, ...Object.entries(v).map(([k, x]) => `      ${`${k}:`.padEnd(9)}${x}`)] : [];
  return [
    `  ${c.name}:`,
    `    Image:      ${c.image}`,
    `    Port:       ${c.port ? `${c.port}/TCP` : '<none>'}`,
    ...(c.command ? ['    Command:', ...c.command.map((x) => `      ${x}`)] : []),
    ...(state ? [`    State:      ${state}`] : []),
    ...block('Limits', c.limits),
    ...block('Requests', c.requests),
    ...(c.env ? ['    Environment:', ...Object.entries(c.env).map(([k, v]) => `      ${k}:  ${v}`)] : []),
  ];
}

function events(p: Resource): string[] {
  const image = p.containers?.[0]?.image;
  if (!p.nodeName) return ['  Warning  FailedScheduling  default-scheduler  0/3 nodes are available: check node taints, cordon status and resource requests.'];
  if (p.status === 'ImagePullBackOff') {
    return [`  Warning  Failed     kubelet  Failed to pull image "${image}": not found`, '  Warning  Failed     kubelet  Error: ImagePullBackOff'];
  }
  const ok = [
    `  Normal   Scheduled  default-scheduler  Successfully assigned ${p.namespace}/${p.name} to ${p.nodeName}`,
    `  Normal   Pulled     kubelet            Container image "${image}" already present on machine`,
  ];
  return p.status === 'CrashLoopBackOff' ? [...ok, '  Warning  BackOff    kubelet            Back-off restarting failed container'] : ok;
}

function podBody(r: Resource, ctx: Context): string[] {
  const state = r.status === 'Running' ? 'Running' : r.status === 'Completed' ? 'Terminated' : `Waiting (${r.status})`;
  const nodeIp = ctx.resources.find((n) => n.kind === 'Node' && n.name === r.nodeName)?.ip;
  return [
    line('Service Account', r.serviceAccount ?? 'default'),
    line('Node', r.nodeName ? `${r.nodeName}/${nodeIp}` : '<none>'),
    line('Status', r.status === 'Running' ? 'Running' : r.status === 'Completed' ? 'Succeeded' : 'Pending'),
    line('IP', r.nodeName ? (r.ip ?? '') : ''),
    ...(r.owner ? [line('Controlled By', `${r.owner.kind}/${r.owner.name}`)] : []),
    'Containers:',
    ...(r.containers ?? []).flatMap((c) => containerLines(c, state)),
    line('Ready', readyCount(r) ? 'True' : 'False'),
    'Events:',
    ...events(r),
  ];
}

function deploymentBody(r: Resource, ctx: Context): string[] {
  const pods = ownedPods(r, ctx.resources);
  const ready = pods.filter((p) => p.status === 'Running').length;
  return [
    line('Selector', pairs(r.selector)),
    line('Replicas', `${r.replicas} desired | ${pods.length} total | ${ready} available | ${pods.length - ready} unavailable`),
    line('StrategyType', 'RollingUpdate'),
    'Pod Template:',
    `  Service Account:  ${r.template?.serviceAccount}`,
    '  Containers:',
    ...(r.template?.containers ?? []).flatMap((c) => containerLines(c)),
  ];
}

function body(r: Resource, ctx: Context): string[] {
  switch (r.kind) {
    case 'Pod':
      return podBody(r, ctx);
    case 'Deployment':
      return deploymentBody(r, ctx);
    case 'Service':
      return [
        map('Selector', r.selector ?? {}, '='),
        line('Type', r.serviceType ?? 'ClusterIP'),
        line('IP', r.clusterIP ?? ''),
        ...(r.ports ?? []).flatMap((p) => [
          line('Port', `<unset>  ${p.port}/TCP`),
          line('TargetPort', `${p.targetPort}/TCP`),
          ...(p.nodePort ? [line('NodePort', `<unset>  ${p.nodePort}/TCP`)] : []),
        ]),
        line('Endpoints', endpoints(r, ctx.resources).join(',') || '<none>'),
      ];
    case 'Node':
      return [
        line('Roles', r.role || '<none>'),
        line('Taints', (r.taints ?? []).map((t) => `${t.key}${t.value ? `=${t.value}` : ''}:${t.effect}`).join(`\n${INDENT}`) || '<none>'),
        line('Unschedulable', String(Boolean(r.unschedulable))),
        line('Status', nodeStatus(r)),
        line('Kubelet Version', VERSION),
        'Non-terminated Pods:',
        ...ctx.resources.filter((p) => p.kind === 'Pod' && p.nodeName === r.name && p.status !== 'Completed').map((p) => `  ${p.namespace}  ${p.name}`),
      ];
    case 'Role':
    case 'ClusterRole':
      return ['PolicyRule:', '  Resources  Verbs', ...(r.rules ?? []).map((x) => `  ${x.resources.join(',')}  [${x.verbs.join(' ')}]`)];
    case 'RoleBinding':
    case 'ClusterRoleBinding':
      return [
        'Role:', `  Kind:  ${r.roleRef?.kind}`, `  Name:  ${r.roleRef?.name}`,
        'Subjects:', ...(r.subjects ?? []).map((s) => `  ${s.kind}  ${s.name}  ${s.namespace ?? ''}`),
      ];
    case 'ConfigMap':
      return ['Data', '====', ...Object.entries(r.data ?? {}).flatMap(([k, v]) => [`${k}:`, '----', v])];
    case 'Secret':
      return [line('Type', r.secretType ?? 'Opaque'), 'Data', '====', ...Object.entries(r.data ?? {}).map(([k, v]) => `${k}:  ${atob(v).length} bytes`)];
    case 'CronJob':
    case 'Job':
      return [...(r.schedule ? [line('Schedule', r.schedule)] : []), 'Pod Template:', ...(r.template?.containers ?? []).flatMap((c) => containerLines(c))];
    default:
      return [];
  }
}

export function describe(ctx: Context): Outcome {
  const list = targets(ctx.positionals);
  if ('error' in list) return fail(list.error);
  const blocks: string[] = [];
  for (const { kind, name } of list) {
    // 실제 kubectl describe 처럼 이름이 정확히 없으면 그 접두사로 시작하는 것을 보여 준다.
    const found = ctx.resources.filter(
      (r) =>
        r.kind === kind &&
        (!KINDS[kind].namespaced || ctx.allNamespaces || r.namespace === ctx.namespace) &&
        (name ? r.name.startsWith(name) : matches(r.labels, flag(ctx, 'selector'))),
    );
    const exact = found.filter((r) => r.name === name);
    const shown = exact.length ? exact : found;
    if (name && !shown.length) return fail(notFound(kind, name));
    for (const r of shown) {
      blocks.push(
        [
          line('Name', r.name),
          ...(KINDS[kind].namespaced ? [line('Namespace', r.namespace)] : []),
          map('Labels', r.labels, '='),
          map('Annotations', r.annotations, ': '),
          ...body(r, ctx),
        ].join('\n'),
      );
    }
  }
  if (!blocks.length) return { stderr: `No resources found in ${ctx.namespace} namespace.` };
  return { stdout: blocks.join('\n\n\n') };
}
