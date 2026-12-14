// kubectl 연습장의 데이터 모양. 모든 리소스는 한 인터페이스에 담고 kind 로 구분한다.
export type Kind =
  | 'Node' | 'Namespace' | 'Pod' | 'Deployment' | 'Service' | 'ConfigMap' | 'Secret' | 'ServiceAccount'
  | 'Role' | 'ClusterRole' | 'RoleBinding' | 'ClusterRoleBinding' | 'Job' | 'CronJob' | 'DaemonSet';

export type StringMap = Record<string, string>;

export interface Container {
  name: string;
  image: string;
  port?: number;
  env?: StringMap;
  command?: string[];
  requests?: StringMap;
  limits?: StringMap;
}

export interface PodTemplate {
  labels: StringMap;
  containers: Container[];
  serviceAccount: string;
}

export interface Revision {
  revision: number;
  template: PodTemplate;
}

export interface Rule {
  verbs: string[];
  resources: string[];
}

export interface Subject {
  kind: 'User' | 'Group' | 'ServiceAccount';
  name: string;
  namespace?: string;
}

export interface Taint {
  key: string;
  value: string;
  effect: string;
}

export interface Resource {
  kind: Kind;
  name: string;
  /** 클러스터 범위 리소스는 '' */
  namespace: string;
  labels: StringMap;
  annotations: StringMap;
  created: number;
  // Pod
  containers?: Container[];
  serviceAccount?: string;
  restartPolicy?: 'Always' | 'Never' | 'OnFailure';
  nodeName?: string;
  ip?: string;
  /** STATUS 열에 찍는 값: Running, Pending, Completed, ImagePullBackOff, CrashLoopBackOff */
  status?: string;
  restarts?: number;
  owner?: { kind: Kind; name: string };
  templateHash?: string;
  logs?: string[];
  cpu?: number;
  memory?: number;
  // Deployment
  replicas?: number;
  template?: PodTemplate;
  revision?: number;
  history?: Revision[];
  // Service
  serviceType?: 'ClusterIP' | 'NodePort' | 'LoadBalancer';
  selector?: StringMap;
  ports?: { port: number; targetPort: number; nodePort?: number }[];
  clusterIP?: string;
  // ConfigMap · Secret(base64)
  data?: StringMap;
  secretType?: string;
  // RBAC
  rules?: Rule[];
  roleRef?: { kind: 'Role' | 'ClusterRole'; name: string };
  subjects?: Subject[];
  // CronJob
  schedule?: string;
  // Node
  role?: string;
  unschedulable?: boolean;
  taints?: Taint[];
}

export interface Note {
  ko: string;
  en: string;
}

export type Flags = Record<string, string[]>;

/** 실행 기록 — 랩 목표 판정에 쓴다. */
export interface CommandRecord {
  raw: string;
  verb?: string;
  /** rollout status 의 status, auth can-i 의 can-i 처럼 두 번째 동사 */
  sub?: string;
  kind?: Kind;
  names: string[];
  namespace: string;
  allNamespaces: boolean;
  flags: Flags;
  exitCode: number;
}

export interface Outcome {
  /** 바뀐 리소스 목록. 없으면 그대로 */
  resources?: Resource[];
  stdout?: string;
  stderr?: string;
  exitCode?: number;
  note?: Note;
}
