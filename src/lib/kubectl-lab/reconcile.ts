// 컨트롤러·스케줄러·kubelet 흉내: 변경 뒤에 Deployment·Job 의 Pod 를 맞추고 Pod 상태를 다시 계산한다.
import { stableId } from './stableId';
import type { Container, PodTemplate, Resource } from './types';

const KNOWN_IMAGES = ['nginx', 'httpd', 'redis', 'busybox', 'alpine', 'ubuntu', 'postgres', 'mysql', 'node', 'python', 'memcached'];
const GOOD_TAG = /^(latest|stable|mainline|alpine|\d+(\.\d+){0,2}(-alpine|-slim|-bookworm)?)$/;
const EXITS_AT_ONCE = ['busybox', 'alpine', 'ubuntu'];
const NODE_CPU_MILLIS = 4000;

const baseName = (image: string) => image.split(':')[0].replace(/^docker\.io\/(library\/)?/, '');

export function canPull(image: string): boolean {
  if (image.startsWith('registry.k8s.io/')) return true;
  const [, tag = 'latest'] = image.split(':');
  return KNOWN_IMAGES.includes(baseName(image)) && GOOD_TAG.test(tag);
}

export function templateHash(t: PodTemplate): string {
  return stableId(JSON.stringify(t), 10);
}

const cpuMillis = (v = '0') => (v.endsWith('m') ? Number(v.slice(0, -1)) : Number(v) * 1000);
const tooBig = (containers: Container[]) => containers.reduce((s, c) => s + cpuMillis(c.requests?.cpu), 0) > NODE_CPU_MILLIS;

export function schedulable(n: Resource): boolean {
  return !n.unschedulable && !(n.taints ?? []).some((t) => t.effect === 'NoSchedule' || t.effect === 'NoExecute');
}

function pickNode(resources: Resource[]): Resource | undefined {
  const load = (name: string) => resources.filter((r) => r.kind === 'Pod' && r.nodeName === name).length;
  return resources
    .filter((r) => r.kind === 'Node' && schedulable(r))
    .sort((a, b) => load(a.name) - load(b.name) || a.name.localeCompare(b.name))[0];
}

function statusOf(pod: Resource): string {
  const containers = pod.containers ?? [];
  if (containers.some((c) => !canPull(c.image))) return 'ImagePullBackOff';
  if (pod.owner?.kind === 'Job') return 'Completed';
  const exits = containers.some((c) => EXITS_AT_ONCE.includes(baseName(c.image)) && !/sleep|tail|while/.test(c.command?.join(' ') ?? ''));
  if (!exits) return 'Running';
  return pod.restartPolicy === 'Never' ? 'Completed' : 'CrashLoopBackOff';
}

function echoed(containers: Container[]): string[] {
  const m = /echo\s+([^;&|]+)/.exec(containers[0]?.command?.join(' ') ?? '');
  return m ? [m[1].trim().replace(/^["']|["']$/g, '')] : [];
}

const HOSTS = 240;
const SUBNETS = 250;

export function podIp(all: Resource[], seed: string): string {
  const used = new Set(all.map((r) => r.ip));
  let n = [...stableId(seed, 6)].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % HOSTS;
  // 한 서브넷이 다 차면 다음 서브넷으로 넘어간다(빈 주소를 못 찾아 도는 것을 막는다).
  const ipAt = (i: number) => `10.244.${1 + Math.floor(i / HOSTS)}.${(i % HOSTS) + 10}`;
  while (used.has(ipAt(n))) n = (n + 1) % (HOSTS * SUBNETS);
  return ipAt(n);
}

function newPod(owner: Resource, t: PodTemplate, name: string, now: number, all: Resource[]): Resource {
  return {
    kind: 'Pod', name, namespace: owner.namespace, labels: { ...t.labels }, annotations: {}, created: now,
    containers: t.containers, serviceAccount: t.serviceAccount, status: 'Pending', restarts: 0,
    restartPolicy: owner.kind === 'Job' ? 'Never' : 'Always',
    owner: { kind: owner.kind, name: owner.name }, templateHash: templateHash(t),
    logs: echoed(t.containers), ip: podIp(all, name),
  };
}

function deploymentPods(dep: Resource, current: Resource[], now: number, all: Resource[]): Resource[] {
  const t = dep.template as PodTemplate;
  const hash = templateHash(t);
  const want = dep.replicas ?? 0;
  const fresh = current.filter((p) => p.templateHash === hash);
  const old = current.filter((p) => p.templateHash !== hash);
  const broken = t.containers.some((c) => !canPull(c.image));
  // 새 이미지를 못 받으면 롤링 업데이트가 멈추고 이전 Pod 가 남는다(maxSurge 25%, maxUnavailable 25%).
  const keepOld = broken ? old.slice(0, want - Math.floor(want * 0.25)) : [];
  const newCount = keepOld.length ? Math.ceil(want * 0.25) : want;
  const next = fresh.slice(0, newCount);
  for (let i = 0; next.length < newCount; i += 1) {
    const name = `${dep.name}-${hash}-${stableId(`${dep.namespace}/${dep.name}/${hash}/${now}/${i}`, 5)}`;
    if (!current.some((p) => p.name === name)) next.push(newPod(dep, t, name, now, [...all, ...next]));
  }
  return [...keepOld, ...next];
}

const isManaged = (p: Resource) => p.kind === 'Pod' && (p.owner?.kind === 'Deployment' || p.owner?.kind === 'Job');

function controllerPods(resources: Resource[], now: number): Resource[] {
  let next = resources.filter((r) => !isManaged(r));
  for (const c of resources.filter((r) => r.kind === 'Deployment' || r.kind === 'Job')) {
    const current = resources.filter(
      (p) => isManaged(p) && p.namespace === c.namespace && p.owner?.kind === c.kind && p.owner.name === c.name,
    );
    if (c.kind === 'Deployment') next = [...next, ...deploymentPods(c, current, now, next)];
    else if (current.length) next = [...next, ...current];
    else next = [...next, newPod(c, c.template as PodTemplate, `${c.name}-${stableId(`${c.name}${now}`, 5)}`, now, next)];
  }
  return next;
}

export function reconcile(resources: Resource[], now: number): Resource[] {
  // 스케줄링: 노드가 없는 Pod 는 차례로 배정하고, 배정된 Pod 만 실행 상태가 된다.
  const desired = controllerPods(resources, now);
  return desired.reduce<Resource[]>(
    (acc, r) => {
      if (r.kind !== 'Pod' || (r.namespace === 'kube-system' && r.nodeName)) return acc;
      const nodeName = r.nodeName ?? (tooBig(r.containers ?? []) ? undefined : pickNode(acc)?.name);
      const status = nodeName ? statusOf(r) : 'Pending';
      const restarts = status === 'CrashLoopBackOff' ? Math.max(r.restarts ?? 0, 3) : (r.restarts ?? 0);
      return acc.map((x) => (x.kind === 'Pod' && x.name === r.name && x.namespace === r.namespace ? { ...r, nodeName, status, restarts } : x));
    },
    desired,
  );
}
