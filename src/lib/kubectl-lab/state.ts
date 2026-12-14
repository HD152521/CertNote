// 시뮬레이터 클러스터 상태. 명령은 읽기만 하고, 바꿀 때는 새 객체를 돌려준다(원본 불변).
// 시각은 가상 시계라 같은 입력이면 늘 같은 출력이 나온다.
import { reconcile } from './reconcile';
import { stableId } from './stableId';
import type { Kind, Resource } from './types';

export interface ClusterState {
  clock: number;
  resources: Resource[];
}

export const VERSION = 'v1.37.0';
export const SIM_START = Date.UTC(2026, 11, 1, 9, 0, 0);
const DAY_MS = 86_400_000;
export const SEEDED_AT = SIM_START - 30 * DAY_MS;
export const TICK_MS = 9_000;

export function make(kind: Kind, name: string, namespace: string, extra: Partial<Resource> = {}): Resource {
  return { kind, name, namespace, labels: {}, annotations: {}, created: SEEDED_AT, ...extra };
}

const node = (name: string, role: string, ip: string): Resource =>
  make('Node', name, '', {
    role,
    ip,
    labels: { 'kubernetes.io/hostname': name, ...(role === 'control-plane' ? { 'node-role.kubernetes.io/control-plane': '' } : {}) },
    taints: role === 'control-plane' ? [{ key: 'node-role.kubernetes.io/control-plane', value: '', effect: 'NoSchedule' }] : [],
  });

function systemPod(name: string, image: string, nodeName: string, ip: string, owner?: Resource['owner']): Resource {
  const app = name.replace(/(-[a-z0-9]{10})?-[a-z0-9]{5}$|-controlplane$/, '');
  return make('Pod', name, 'kube-system', {
    labels: { 'k8s-app': app },
    containers: [{ name: app, image }],
    serviceAccount: 'default',
    restartPolicy: 'Always',
    nodeName,
    ip,
    status: 'Running',
    restarts: 0,
    owner,
  });
}

export function baseResources(): Resource[] {
  const namespaces = ['default', 'kube-node-lease', 'kube-public', 'kube-system'];
  const proxy: Resource['owner'] = { kind: 'DaemonSet', name: 'kube-proxy' };
  const control: Resource['owner'] = { kind: 'Node', name: 'controlplane' };
  const cpIp = '192.168.10.10';
  return [
    node('controlplane', 'control-plane', cpIp),
    node('node01', '', '192.168.10.11'),
    node('node02', '', '192.168.10.12'),
    ...namespaces.map((n) => make('Namespace', n, '')),
    ...namespaces.map((n) => make('ServiceAccount', 'default', n)),
    make('ClusterRole', 'cluster-admin', '', { rules: [{ verbs: ['*'], resources: ['*'] }] }),
    make('ClusterRole', 'view', '', { rules: [{ verbs: ['get', 'list', 'watch'], resources: ['pods', 'services', 'deployments', 'configmaps'] }] }),
    make('Service', 'kubernetes', 'default', { serviceType: 'ClusterIP', clusterIP: '10.96.0.1', ports: [{ port: 443, targetPort: 6443 }] }),
    systemPod('coredns-7c65d6cfc9-qn4wd', 'registry.k8s.io/coredns/coredns:v1.13.1', 'controlplane', '10.244.0.2'),
    systemPod('etcd-controlplane', 'registry.k8s.io/etcd:3.6.5-0', 'controlplane', cpIp, control),
    systemPod('kube-apiserver-controlplane', 'registry.k8s.io/kube-apiserver:v1.37.0', 'controlplane', cpIp, control),
    make('DaemonSet', 'kube-proxy', 'kube-system'),
    systemPod('kube-proxy-4kzrt', 'registry.k8s.io/kube-proxy:v1.37.0', 'controlplane', cpIp, proxy),
    systemPod('kube-proxy-8mhqs', 'registry.k8s.io/kube-proxy:v1.37.0', 'node01', '192.168.10.11', proxy),
    systemPod('kube-proxy-tv2lx', 'registry.k8s.io/kube-proxy:v1.37.0', 'node02', '192.168.10.12', proxy),
  ];
}

export function createInitialState(extra: Resource[] = []): ClusterState {
  return { clock: SIM_START, resources: reconcile([...baseResources(), ...extra], SEEDED_AT) };
}

export function findResource(resources: Resource[], kind: Kind, name: string, namespace = ''): Resource | undefined {
  return resources.find((r) => r.kind === kind && r.name === name && r.namespace === namespace);
}

export function replaceResource(resources: Resource[], target: Resource, next: Resource): Resource[] {
  return resources.map((r) => (r === target ? next : r));
}

export { stableId };
