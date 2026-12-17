// 홈 장애 화면이 처음 그릴 때 필요한 것만 둔다. 시뮬레이터는 첫 명령 때 homeIncident.ts 로 불러온다.
import type { ClusterState } from './kubectl-lab/state';

export type IncidentLogKind = 'cmd' | 'out' | 'err' | 'note';

export interface IncidentLog {
  id: number;
  kind: IncidentLogKind;
  text: string;
}

export interface IncidentPod {
  name: string;
  status: string;
}

export interface Incident {
  /** 첫 명령 전에는 아직 만들지 않는다. */
  cluster: ClusterState | null;
  pods: IncidentPod[];
  log: IncidentLog[];
  /** 0 시작, 1 상태 확인함, 2 원인 확인함, 3 복구 */
  stage: number;
  solved: boolean;
  count: number;
}

export const INITIAL_INCIDENT: Incident = {
  cluster: null,
  pods: ['web-1', 'web-2', 'web-3'].map((name) => ({ name, status: 'ImagePullBackOff' })),
  log: [],
  stage: 0,
  solved: false,
  count: 0,
};

/** 버튼으로 보여 줄 다음 명령. 첫 번째가 권장이다(휴대폰에서 타자 없이 끝낼 수 있어야 한다). */
export function nextCommands(incident: Incident): string[] {
  const describe = `kubectl describe pod ${incident.pods[0]?.name ?? 'web'}`;
  if (incident.stage === 0) return ['kubectl get pods'];
  if (incident.stage === 1) return [describe, 'kubectl get pods'];
  return ['kubectl set image deployment/web nginx=nginx:1.27', describe];
}
