// 홈 첫 화면의 장애 한 건: 이미지 태그 오타로 죽은 web 을 kubectl 로 살린다. 명령은 /lab 과 같은 시뮬레이터가 실행한다.
import { deployment, runningPods } from './kubectl-lab/labs/shared';
import { runCommand, type LabLang } from './kubectl-lab/run';
import { createInitialState, type ClusterState } from './kubectl-lab/state';
import type { Incident, IncidentPod } from './homeIncidentView';

export { nextCommands } from './homeIncidentView';

const REPLICAS = 3;
const LOG_LIMIT = 40;

const podsOf = (cluster: ClusterState): IncidentPod[] =>
  cluster.resources
    .filter((r) => r.kind === 'Pod' && r.namespace === 'default')
    .map((r) => ({ name: r.name, status: r.status ?? 'Pending' }));

export function startIncident(): Incident {
  const cluster = createInitialState([deployment('web', 'default', 'nginx:1.27-alpne', REPLICAS)]);
  return { cluster, pods: podsOf(cluster), log: [], stage: 0, solved: false, count: 0 };
}

export function runIncident(incident: Incident, input: string, lang: LabLang): Incident {
  const line = input.trim();
  if (!line) return incident;
  if (line === 'reset') return startIncident();
  if (line === 'clear') return { ...incident, log: [] };
  const result = runCommand(line, incident.cluster ?? startIncident().cluster!, lang);
  const lastId = incident.log.at(-1)?.id ?? 0;
  const entries = ([['cmd', line], ['out', result.stdout], ['err', result.stderr], ['note', result.note ?? '']] as const)
    .filter(([, text]) => text)
    .map(([kind, text], i) => ({ id: lastId + i + 1, kind, text }));
  const solved = runningPods(result.state, 'web').length >= REPLICAS;
  const { verb, kind, exitCode } = result.record;
  const aboutWeb = kind === 'Pod' || kind === 'Deployment';
  const reached = exitCode !== 0 || !aboutWeb ? 0 : verb === 'describe' || verb === 'logs' ? 2 : verb === 'get' ? 1 : 0;
  return {
    cluster: result.state,
    pods: podsOf(result.state),
    log: [...incident.log, ...entries].slice(-LOG_LIMIT),
    stage: solved ? 3 : Math.max(incident.stage === 3 ? 2 : incident.stage, reached),
    solved,
    count: incident.count + 1,
  };
}
