// 랩 정의가 같이 쓰는 타입·판정 도우미·초기 리소스 생성기.
import { canPull } from '../reconcile';
import type { RunResult } from '../run';
import { findResource, make, type ClusterState } from '../state';
import type { CommandRecord, PodTemplate, Resource, StringMap } from '../types';

export interface StepCheckInput {
  state: ClusterState;
  record: CommandRecord;
  result: RunResult;
}

export interface LabStep {
  id: string;
  title: string;
  task: string;
  hint: string;
  answer: string;
  /** 통과 뒤에 보여 주는 시험 포인트 */
  takeaway: string;
  isDone: (input: StepCheckInput) => boolean;
}

export interface KubeLab {
  id: string;
  cert: 'CKA' | 'CKAD' | 'CKS';
  code: string;
  service: string;
  title: string;
  source: string;
  /** 시작할 때 이미 있는 리소스 */
  setup?: () => Resource[];
  steps: LabStep[];
}

export const find = (state: ClusterState, ...args: Parameters<typeof findResource> extends [unknown, ...infer R] ? R : never) =>
  findResource(state.resources, ...args);

export const ran = (r: CommandRecord, verb: string, sub?: string) => r.verb === verb && r.exitCode === 0 && (sub === undefined || r.sub === sub);

export const runningPods = (state: ClusterState, deployment: string, namespace = 'default') =>
  state.resources.filter((p) => p.kind === 'Pod' && p.namespace === namespace && p.owner?.name === deployment && p.status === 'Running');

export const imagesOk = (dep?: Resource) => Boolean(dep?.template?.containers.every((c) => canPull(c.image)));

export function deployment(name: string, namespace: string, image: string, replicas: number, extraLabels: StringMap = {}): Resource {
  const labels = { app: name, ...extraLabels };
  const template: PodTemplate = { labels, containers: [{ name: image.split(':')[0], image }], serviceAccount: 'default' };
  return make('Deployment', name, namespace, { labels, selector: { app: name }, replicas, template, revision: 1, history: [{ revision: 1, template }] });
}

export const namespace = (name: string): Resource[] => [make('Namespace', name, ''), make('ServiceAccount', 'default', name)];
