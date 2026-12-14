// 리소스 종류 이름(단수·복수·약어)과 출력에 쓰는 API 그룹 이름.
import type { Kind } from './types';

export interface KindInfo {
  plural: string;
  group: string;
  aliases: string[];
  namespaced: boolean;
}

const RBAC = 'rbac.authorization.k8s.io';
const info = (plural: string, aliases: string[], group = '', namespaced = true): KindInfo => ({ plural, aliases, group, namespaced });

export const KINDS: Record<Kind, KindInfo> = {
  Pod: info('pods', ['pod', 'po']),
  Deployment: info('deployments', ['deployment', 'deploy'], 'apps'),
  DaemonSet: info('daemonsets', ['daemonset', 'ds'], 'apps'),
  Service: info('services', ['service', 'svc']),
  Namespace: info('namespaces', ['namespace', 'ns'], '', false),
  Node: info('nodes', ['node', 'no'], '', false),
  ConfigMap: info('configmaps', ['configmap', 'cm']),
  Secret: info('secrets', ['secret']),
  ServiceAccount: info('serviceaccounts', ['serviceaccount', 'sa']),
  Role: info('roles', ['role'], RBAC),
  RoleBinding: info('rolebindings', ['rolebinding'], RBAC),
  ClusterRole: info('clusterroles', ['clusterrole'], RBAC, false),
  ClusterRoleBinding: info('clusterrolebindings', ['clusterrolebinding'], RBAC, false),
  Job: info('jobs', ['job'], 'batch'),
  CronJob: info('cronjobs', ['cronjob', 'cj'], 'batch'),
};

export function kindOf(word: string): Kind | undefined {
  const w = word.toLowerCase().split('.')[0];
  return (Object.keys(KINDS) as Kind[]).find((k) => KINDS[k].plural === w || KINDS[k].aliases.includes(w));
}

/** `deployment.apps`, `pod` 처럼 결과 메시지에 쓰는 이름 */
export function typeName(kind: Kind): string {
  const { aliases, group } = KINDS[kind];
  return group ? `${aliases[0]}.${group}` : aliases[0];
}

export function pluralName(kind: Kind): string {
  const { plural, group } = KINDS[kind];
  return group ? `${plural}.${group}` : plural;
}

export const notFound = (kind: Kind, name: string) => `Error from server (NotFound): ${pluralName(kind)} "${name}" not found`;
export const exists = (kind: Kind, name: string) => `Error from server (AlreadyExists): ${pluralName(kind)} "${name}" already exists`;
