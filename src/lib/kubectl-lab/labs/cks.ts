// CKS 랩 3개: 최소 권한 RBAC, 과한 ServiceAccount 권한 회수, 의심 Pod 대응.
import { make } from '../state';
import { deployment, find, namespace, ran, type KubeLab } from './shared';

const VIEWER = '--as=system:serviceaccount:team-a:viewer';
const DEFAULT_SA = '--as=system:serviceaccount:default:default';

export const CKS_LABS: KubeLab[] = [
  {
    id: 'k8s-cks-rbac',
    cert: 'CKS',
    code: 'LAB K7',
    service: 'CKS · Cluster Hardening',
    title: 'CKS · 최소 권한 RBAC 만들고 검증하기',
    source: 'CKS Week 1 · Day 3',
    steps: [
      {
        id: 'account',
        title: '네임스페이스와 ServiceAccount',
        task: 'team-a 네임스페이스를 만들고 그 안에 viewer ServiceAccount 를 만드세요.',
        hint: 'create namespace 다음에 create serviceaccount -n team-a',
        answer: 'kubectl create namespace team-a\nkubectl create serviceaccount viewer -n team-a',
        takeaway: '작업마다 전용 ServiceAccount 를 두면 권한을 좁게 줄 수 있어요. default 계정에 권한을 붙이면 그 네임스페이스의 모든 Pod 가 받아요.',
        isDone: ({ state }) => Boolean(find(state, 'ServiceAccount', 'viewer', 'team-a')),
      },
      {
        id: 'role',
        title: '읽기 전용 Role',
        task: 'team-a 에 pod-reader Role 을 만드세요. pods 에 get, list, watch 만 허용합니다.',
        hint: 'create role 에 --verb 와 --resource',
        answer: 'kubectl create role pod-reader --verb=get,list,watch --resource=pods -n team-a',
        takeaway: 'Role 은 네임스페이스 안에서만 유효해요. 노드처럼 클러스터 범위 리소스는 ClusterRole 이 필요해요.',
        isDone: ({ state }) => {
          const rule = find(state, 'Role', 'pod-reader', 'team-a')?.rules?.[0];
          return Boolean(rule && rule.resources.join() === 'pods' && [...rule.verbs].sort().join() === 'get,list,watch');
        },
      },
      {
        id: 'binding',
        title: 'RoleBinding 으로 연결',
        task: 'pod-reader-binding RoleBinding 으로 pod-reader Role 을 viewer 에게 연결하세요.',
        hint: '--serviceaccount=<네임스페이스>:<이름>',
        answer: 'kubectl create rolebinding pod-reader-binding --role=pod-reader --serviceaccount=team-a:viewer -n team-a',
        takeaway: 'ServiceAccount 는 --serviceaccount 로, 사람은 --user 로 지정해요. 섞어 쓰면 조용히 아무 권한도 생기지 않아요.',
        isDone: ({ state }) => Boolean(find(state, 'RoleBinding', 'pod-reader-binding', 'team-a')),
      },
      {
        id: 'allowed',
        title: '되는 것 확인',
        task: 'viewer 가 team-a 의 pods 를 list 할 수 있는지 auth can-i 로 확인하세요.',
        hint: 'kubectl auth can-i <동사> <리소스> --as=system:serviceaccount:<ns>:<이름>',
        answer: `kubectl auth can-i list pods ${VIEWER} -n team-a`,
        takeaway: '-n 을 빠뜨리면 default 네임스페이스 기준으로 답해서 no 가 나와요.',
        isDone: ({ record, result }) => ran(record, 'auth') && record.namespace === 'team-a' && result.stdout === 'yes' && record.flags.as !== undefined,
      },
      {
        id: 'denied',
        title: '안 되는 것 확인',
        task: '같은 계정이 pods 를 delete 할 수는 없는지 확인하세요.',
        hint: '동사만 delete 로 바꿔요.',
        answer: `kubectl auth can-i delete pods ${VIEWER} -n team-a`,
        takeaway: '최소 권한은 "되는 것"과 "안 되는 것"을 둘 다 확인해야 끝나요. no 일 때 종료 코드는 1 이에요.',
        isDone: ({ record, result }) => record.verb === 'auth' && record.flags.as !== undefined && result.stdout === 'no' && record.names[1] === 'pods' && record.names[0] === 'delete',
      },
    ],
  },
  {
    id: 'k8s-cks-sa',
    cert: 'CKS',
    code: 'LAB K8',
    service: 'CKS · Cluster Hardening',
    title: 'CKS · default ServiceAccount 의 과한 권한 회수',
    source: 'CKS Week 1 · Day 3',
    setup: () => [
      deployment('payment', 'default', 'nginx:1.27', 2),
      make('ClusterRoleBinding', 'default-admin', '', {
        roleRef: { kind: 'ClusterRole', name: 'cluster-admin' },
        subjects: [{ kind: 'ServiceAccount', namespace: 'default', name: 'default' }],
      }),
    ],
    steps: [
      {
        id: 'audit',
        title: '위험 확인',
        task: 'default 네임스페이스의 default ServiceAccount 가 nodes 를 delete 할 수 있는지 확인하세요.',
        hint: 'auth can-i 와 --as',
        answer: `kubectl auth can-i delete nodes ${DEFAULT_SA}`,
        takeaway: 'yes 가 나오면 이 네임스페이스의 Pod 하나만 뚫려도 클러스터 전체가 넘어가요.',
        isDone: ({ record }) => record.verb === 'auth' && record.flags.as !== undefined && record.names.includes('nodes'),
      },
      {
        id: 'unbind',
        title: '바인딩 제거',
        task: '권한을 준 ClusterRoleBinding 을 찾아 지우세요. 이름은 default-admin 입니다.',
        hint: 'kubectl get clusterrolebindings 로 찾고 delete',
        answer: 'kubectl get clusterrolebindings\nkubectl delete clusterrolebinding default-admin',
        takeaway: 'cluster-admin 을 ServiceAccount 에 묶은 바인딩은 CKS 의 단골 점검 대상이에요. ClusterRole 이 아니라 바인딩을 지워요.',
        isDone: ({ state }) => !find(state, 'ClusterRoleBinding', 'default-admin'),
      },
      {
        id: 'account',
        title: '전용 계정 만들기',
        task: 'payment 라는 ServiceAccount 를 만드세요.',
        hint: 'kubectl create serviceaccount',
        answer: 'kubectl create serviceaccount payment',
        takeaway: '전용 계정은 권한이 없는 상태로 시작해요. API 를 부르지 않는 앱이라면 automountServiceAccountToken: false 도 함께 두세요.',
        isDone: ({ state }) => Boolean(find(state, 'ServiceAccount', 'payment', 'default')),
      },
      {
        id: 'assign',
        title: 'Deployment 에 지정',
        task: 'payment Deployment 가 payment ServiceAccount 를 쓰게 하세요.',
        hint: 'kubectl set serviceaccount',
        answer: 'kubectl set serviceaccount deployment payment payment',
        takeaway: '템플릿이 바뀌므로 Pod 가 새로 만들어져요. 이미 떠 있는 Pod 의 serviceAccountName 은 바꿀 수 없어요.',
        isDone: ({ state }) =>
          state.resources.filter((p) => p.kind === 'Pod' && p.owner?.name === 'payment' && p.serviceAccount === 'payment' && p.status === 'Running').length === 2,
      },
      {
        id: 'verify',
        title: '회수 확인',
        task: 'payment 계정이 nodes 를 delete 할 수 없는지 확인하세요.',
        hint: '--as=system:serviceaccount:default:payment',
        answer: 'kubectl auth can-i delete nodes --as=system:serviceaccount:default:payment',
        takeaway: '고친 뒤에는 반드시 can-i 로 결과를 확인하세요. 다른 바인딩이 남아 있으면 여전히 yes 가 나와요.',
        isDone: ({ record, result }) => record.verb === 'auth' && result.stdout === 'no' && record.flags.as?.[0] === 'system:serviceaccount:default:payment',
      },
    ],
  },
  {
    id: 'k8s-cks-incident',
    cert: 'CKS',
    code: 'LAB K9',
    service: 'CKS · Runtime Security',
    title: 'CKS · 의심스러운 Pod 대응',
    source: 'CKS Week 4 · Day 2',
    setup: () => [
      ...namespace('prod'),
      deployment('web', 'prod', 'nginx:1.27', 2),
      make('Pod', 'web-helper', 'prod', {
        labels: { app: 'web' },
        containers: [{ name: 'helper', image: 'busybox:1.36', command: ['sh', '-c', 'while true; do /tmp/.x/miner; done'] }],
        serviceAccount: 'default',
        restartPolicy: 'Always',
        nodeName: 'node02',
        ip: '10.244.1.250',
        cpu: 1870,
        memory: 412,
        restarts: 0,
        logs: ['connecting to stratum+tcp://pool.example.invalid:3333', 'accepted share 1/1 (diff 120001)', 'speed 10s/60s/15m 2104.3 2098.7 2101.0 H/s'],
      }),
    ],
    steps: [
      {
        id: 'top',
        title: '자원을 먹는 Pod 찾기',
        task: 'prod 네임스페이스에서 CPU 를 비정상적으로 많이 쓰는 Pod 를 찾으세요.',
        hint: 'kubectl top pods',
        answer: 'kubectl top pods -n prod',
        takeaway: '실제 시험에서는 Falco 로그가 더 직접적인 단서예요. top 은 metrics-server 가 있어야 동작해요.',
        isDone: ({ record }) => ran(record, 'top') && record.kind === 'Pod' && (record.namespace === 'prod' || record.allNamespaces),
      },
      {
        id: 'logs',
        title: '무엇을 하는지 확인',
        task: '의심 Pod 의 로그를 읽으세요.',
        hint: 'kubectl logs <이름> -n prod',
        answer: 'kubectl logs web-helper -n prod',
        takeaway: '지우기 전에 증거부터 남기세요. 로그, describe 출력, 이미지 이름을 확보한 뒤에 조치해요.',
        isDone: ({ record }) => ran(record, 'logs') && record.names[0] === 'web-helper',
      },
      {
        id: 'quarantine',
        title: '트래픽에서 떼어 내기',
        task: 'web-helper 의 app 라벨을 quarantine 으로 바꿔 Service 대상에서 빼세요.',
        hint: 'label 에 --overwrite',
        answer: 'kubectl label pod web-helper app=quarantine --overwrite -n prod',
        takeaway: '라벨을 바꾸면 Service 엔드포인트에서 빠지지만 프로세스는 계속 돌아요. 네트워크까지 막으려면 NetworkPolicy 가 필요해요.',
        isDone: ({ state }) => find(state, 'Pod', 'web-helper', 'prod')?.labels.app === 'quarantine',
      },
      {
        id: 'cordon',
        title: '노드 격리',
        task: '그 Pod 가 돌던 노드에 새 Pod 가 배정되지 않게 하세요. 어느 노드인지는 직접 확인합니다.',
        hint: 'get pods -o wide 로 노드를 보고 cordon',
        answer: 'kubectl get pods -n prod -o wide\nkubectl cordon node02',
        takeaway: '노드 자체가 침해됐을 수 있으면 조사 전까지 스케줄링을 막아요. drain 은 증거를 없앨 수 있으니 신중하게.',
        isDone: ({ state }) => Boolean(find(state, 'Node', 'node02')?.unschedulable),
      },
      {
        id: 'delete',
        title: '제거',
        task: '증거를 확인했으니 web-helper Pod 를 즉시 삭제하세요.',
        hint: '--force --grace-period=0',
        answer: 'kubectl delete pod web-helper -n prod --force --grace-period=0',
        takeaway: '컨트롤러가 없는 Pod 는 지우면 다시 생기지 않아요. 컨트롤러가 있다면 Deployment 를 0 으로 줄이거나 고쳐야 해요.',
        isDone: ({ state }) => !find(state, 'Pod', 'web-helper', 'prod'),
      },
      {
        id: 'limits',
        title: '남은 워크로드에 상한 걸기',
        task: 'prod 의 web Deployment 에 limits cpu=200m, memory=128Mi 를 설정하세요.',
        hint: 'kubectl set resources deployment ... --limits=...',
        answer: 'kubectl set resources deployment web --limits=cpu=200m,memory=128Mi -n prod',
        takeaway: '상한이 있으면 침해된 컨테이너가 노드를 다 먹지 못해요. 네임스페이스 전체에는 LimitRange 와 ResourceQuota 를 써요.',
        isDone: ({ state }) => {
          const c = find(state, 'Deployment', 'web', 'prod')?.template?.containers[0];
          return c?.limits?.cpu === '200m' && c.limits.memory === '128Mi';
        },
      },
    ],
  },
];
