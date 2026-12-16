// soa-c02 · cka week1-2 다이어그램
import { flowDown, cycle, fanout, columns, merge, compareStacks, branch } from './render.mjs';

export const specs = {};
const C = (key, src, fn, ko, en) => {
  specs[key] = { src, svg: () => fn(ko) };
  specs[`en/${key}`] = { src, svg: () => fn(en) };
};

C('soa-c02-w11-ebs-limit', 'soa-c02/week11/day2', (o) => fanout({ ...o, w: 760 }),
  {
    title: '지연과 큐가 높을 때 EBS 한계를 찾는 분기',
    desc: '볼륨 check, 인스턴스 check, gp2 버스트 잔고, 그 외의 순서로 원인과 조치가 갈린다.',
    source: { label: '지연 높음 + VolumeQueueLength 높음', sub: '어느 한계에 부딪혔나' },
    targets: [
      { label: '볼륨 check = 1', lines: ['Volume...', 'ExceededCheck', '→ IOPS·처리량 증설'] },
      { label: '인스턴스 check = 1', lines: ['InstanceEBS...', 'ExceededCheck', '→ 더 큰 인스턴스'] },
      { label: 'gp2 크레딧 소진', lines: ['BurstBalance', '0 근처', '→ gp3로 전환'] },
      { label: '모두 아니면', lines: ['앱 점검', 'I/O 크기', '파일 시스템·초기화'] },
    ],
  },
  {
    title: 'Finding the EBS limit when latency and queue length are high',
    desc: 'The cause and fix branch on the volume check, the instance check, the gp2 burst balance, or none of them.',
    source: { label: 'High latency + high VolumeQueueLength', sub: 'Which limit is being hit?' },
    targets: [
      { label: 'Volume check = 1', lines: ['Volume...', 'ExceededCheck', '→ add IOPS/throughput'] },
      { label: 'Instance check = 1', lines: ['InstanceEBS...', 'ExceededCheck', '→ bigger instance'] },
      { label: 'gp2 credits gone', lines: ['BurstBalance', 'near 0', '→ move to gp3'] },
      { label: 'None of these', lines: ['Check the app:', 'I/O size, file system,', 'initialization'] },
    ],
  });

C('soa-c02-w11-shared-fs-choice', 'soa-c02/week11/day3', (o) => fanout({ ...o, w: 760 }),
  {
    title: '프로토콜과 워크로드로 공유 파일 시스템 고르기',
    desc: '클라이언트 프로토콜과 워크로드에 따라 EFS, FSx for Windows, FSx for Lustre, S3 Files 로 갈린다.',
    source: { label: '클라이언트가 어떤 언어를 쓰는가', sub: '프로토콜과 워크로드부터' },
    targets: [
      { label: 'Amazon EFS', lines: ['NFS · Linux', '늘어나는', '공유 스토리지'] },
      { label: 'FSx for Windows', lines: ['SMB · NTFS', 'Active Directory'] },
      { label: 'FSx for Lustre', lines: ['HPC · ML 학습', 'S3 데이터 고속 처리'] },
      { label: 'S3 Files', lines: ['S3 버킷 위의 NFS', '파일 기반 도구로', 'S3 데이터 사용'] },
    ],
  },
  {
    title: 'Choosing a shared file system by protocol and workload',
    desc: 'Client protocol and workload lead to EFS, FSx for Windows, FSx for Lustre or S3 Files.',
    source: { label: 'What does the client speak?', sub: 'Start from protocol and workload' },
    targets: [
      { label: 'Amazon EFS', lines: ['NFS · Linux', 'elastic shared', 'storage'] },
      { label: 'FSx for Windows', lines: ['SMB · NTFS', 'Active Directory'] },
      { label: 'FSx for Lustre', lines: ['HPC · ML training', 'fast S3 processing'] },
      { label: 'S3 Files', lines: ['NFS over a bucket', 'file-based tools', 'on S3 data'] },
    ],
  });

C('soa-c02-w11-slow-checkout', 'soa-c02/week11/day4', flowDown,
  {
    title: '느린 결제 화면을 증거로 좁혀 가는 순서',
    desc: '계층을 좁히고 캐시, 데이터베이스, DynamoDB 순으로 지표를 확인한다.',
    steps: [
      { label: '1. 계층을 좁힌다', sub: '트레이스 · 대상 응답 시간', note: '앱 안인가, 그 뒤인가' },
      { label: '2. 캐시를 본다', sub: 'CacheHitRate · Evictions', note: '읽기가 DB로 새는가' },
      { label: '3. 데이터베이스를 본다', sub: 'Database Insights 대기 이벤트', note: '잠금 · I/O · CPU' },
      { label: '4. DynamoDB를 본다', sub: '테이블과 GSI 스로틀 메트릭', note: 'GSI가 쓰기를 막는가' },
    ],
  },
  {
    title: 'Narrowing down a slow checkout page with evidence',
    desc: 'Narrow the tier, then check the cache, the database and DynamoDB in order.',
    steps: [
      { label: '1. Narrow the tier', sub: 'traces · target response time', note: 'in the app or behind it?' },
      { label: '2. Check the cache', sub: 'CacheHitRate · Evictions', note: 'reads leaking to the DB?' },
      { label: '3. Check the database', sub: 'Database Insights wait events', note: 'locks · I/O · CPU' },
      { label: '4. Check DynamoDB', sub: 'table and GSI throttle metrics', note: 'is a GSI blocking writes?' },
    ],
  });

C('soa-c02-w11-hidden-limits', 'soa-c02/week11/day5', compareStacks,
  {
    title: '눈에 보이는 한계와 숨은 한계',
    desc: 'EBS, EFS, DynamoDB, Valkey·Redis OSS 마다 보이는 한계와 별개인 또 하나의 한계가 있다.',
    left: { label: '지금 보고 있는 것', layers: [
      { label: 'EBS 볼륨 한도' }, { label: 'EFS 처리량 모드' }, { label: 'DynamoDB 테이블 용량' }, { label: 'Redis 노드의 호스트 CPU' } ] },
    right: { label: '따로 있는 한계', layers: [
      { label: '인스턴스의 EBS 한도', color: '#f0a35e' }, { label: 'EFS I/O 한도', color: '#f0a35e' }, { label: '파티션당 읽기 3,000·쓰기 1,000', color: '#f0a35e' }, { label: '단일 엔진 스레드', color: '#f0a35e' } ] },
  },
  {
    title: 'Visible limits and hidden limits',
    desc: 'EBS, EFS, DynamoDB and Valkey or Redis OSS each have a second limit separate from the visible one.',
    left: { label: 'What you are looking at', layers: [
      { label: 'EBS volume limit' }, { label: 'EFS throughput mode' }, { label: 'DynamoDB table capacity' }, { label: 'Redis node host CPU' } ] },
    right: { label: 'The other limit', layers: [
      { label: "Instance's EBS limit", color: '#f0a35e' }, { label: 'EFS I/O limit', color: '#f0a35e' }, { label: 'Per partition: 3,000 R / 1,000 W', color: '#f0a35e' }, { label: 'Single engine thread', color: '#f0a35e' } ] },
  });

C('soa-c02-w12-cache-key', 'soa-c02/week12/day1', branch,
  {
    title: '캐시 키에 따른 CloudFront 적중과 미스',
    desc: '키가 같은 요청은 엣지의 사본을 나눠 쓰고, 키가 다르면 오리진까지 간다.',
    input: { label: '뷰어 요청 → 캐시 키', sub: 'URL 경로 + 캐시 정책의 헤더·쿠키·쿼리 문자열' },
    condition: '같은 키의 사본이 엣지에 있는가?',
    yes: { label: 'Hit: 엣지에서 응답', sub: '사본 하나를 나눠 쓴다' },
    no: { label: 'Miss: 오리진까지 간다', sub: '오리진 요청 정책 값도 전달' },
  },
  {
    title: 'CloudFront hit and miss by cache key',
    desc: 'Requests with the same key share the edge copy; a different key goes to the origin.',
    input: { label: 'Viewer request → cache key', sub: 'URL path + headers, cookies, query strings in the cache policy' },
    condition: 'Is a copy with this key at the edge?',
    yes: { label: 'Hit: served at the edge', sub: 'one copy is shared' },
    no: { label: 'Miss: goes to the origin', sub: 'origin request policy values too' },
  });

C('soa-c02-w4-elb-error-source', 'soa-c02/week4/day4', branch,
  {
    title: '4xx·5xx 를 누가 만들었는지 가르기',
    desc: 'ELB 지표가 오르면 로드 밸런서, 대상 지표만 오르면 애플리케이션을 본다.',
    input: { label: '4xx / 5xx 에러', sub: 'CloudWatch 는 둘을 나눠 센다' },
    condition: '어느 지표가 오르는가?',
    yes: { label: 'HTTPCode_ELB_*', sub: '로드 밸런서가 생성: 502·503·504 확인' },
    no: { label: 'HTTPCode_Target_* 만', sub: '대상이 반환: 애플리케이션 로그' },
    tail: '액세스 로그에서 대상·상태 코드·처리 시간 확인',
  },
  {
    title: 'Who produced the 4xx or 5xx',
    desc: 'If ELB metrics rise look at the load balancer; if only target metrics rise look at the application.',
    input: { label: '4xx / 5xx errors', sub: 'CloudWatch counts the two separately' },
    condition: 'Which metric is rising?',
    yes: { label: 'HTTPCode_ELB_*', sub: 'load balancer made it: 502/503/504' },
    no: { label: 'HTTPCode_Target_* only', sub: 'target returned it: app logs' },
    tail: 'Access logs: target, status codes, processing times',
  });

C('soa-c02-w6-cdk-terraform', 'soa-c02/week6/day4', compareStacks,
  {
    title: 'CDK 와 Terraform 이 배포하고 추적하는 방식',
    desc: 'CDK 는 CloudFormation 템플릿을 합성해 스택이 추적하고, Terraform 은 상태 파일로 직접 추적한다.',
    left: { label: 'AWS CDK', layers: [
      { label: '프로그래밍 언어 코드' }, { label: 'synth: CloudFormation 템플릿' }, { label: 'CloudFormation 스택이 추적' }, { label: '배포 실패: 기본적으로 롤백', color: '#8ddb8c' } ] },
    right: { label: 'Terraform', layers: [
      { label: 'HCL 설정', color: '#dcbdfb' }, { label: 'plan 후 apply: 프로바이더 API', color: '#dcbdfb' }, { label: '상태(state) 파일이 추적', color: '#dcbdfb' }, { label: '배포 실패: 일부 변경이 남음', color: '#f0a35e' } ] },
  },
  {
    title: 'How CDK and Terraform deploy and track resources',
    desc: 'CDK synthesizes CloudFormation templates tracked by stacks; Terraform tracks resources in its own state file.',
    left: { label: 'AWS CDK', layers: [
      { label: 'Programming language code' }, { label: 'synth: CloudFormation template' }, { label: 'Tracked by CloudFormation stack' }, { label: 'Failure: rolls back by default', color: '#8ddb8c' } ] },
    right: { label: 'Terraform', layers: [
      { label: 'HCL configuration', color: '#dcbdfb' }, { label: 'plan, apply: provider APIs', color: '#dcbdfb' }, { label: 'Tracked by the state file', color: '#dcbdfb' }, { label: 'Failure: partial changes remain', color: '#f0a35e' } ] },
  });

C('soa-c02-w7-image-to-service', 'soa-c02/week7/day1', flowDown,
  {
    title: '이미지가 실행 중인 서비스가 되기까지',
    desc: '이미지를 만들어 ECR 에 저장하고 ECS 나 EKS 가 배포하며 Container Insights 가 지켜본다.',
    steps: [
      { label: '이미지 빌드', sub: 'docker build · tag', color: '#768390' },
      { label: 'Amazon ECR', sub: '저장 · 스캔 · 수명 주기', note: '태그 불변성', edge: 'docker push' },
      { label: 'Amazon ECS / EKS', sub: '롤링 업데이트 등으로 배포', note: '롤백 수단을 켠다', color: '#f0a35e' },
      { label: 'CloudWatch', sub: '에이전트 · Container Insights', note: '장애 전에 켠다', color: '#8ddb8c' },
    ],
  },
  {
    title: 'From image to running service',
    desc: 'An image is built, stored in ECR, deployed by ECS or EKS and watched by Container Insights.',
    steps: [
      { label: 'Build the image', sub: 'docker build · tag', color: '#768390' },
      { label: 'Amazon ECR', sub: 'store · scan · lifecycle', note: 'tag immutability', edge: 'docker push' },
      { label: 'Amazon ECS / EKS', sub: 'deploy, e.g. rolling update', note: 'have a rollback ready', color: '#f0a35e' },
      { label: 'CloudWatch', sub: 'agent · Container Insights', note: 'enable before trouble', color: '#8ddb8c' },
    ],
  });

C('cka-w1-deployment-chain', 'cka/week1/day1', flowDown,
  {
    title: 'Deployment 를 만들면 벌어지는 순서',
    desc: 'API 서버 저장, 컨트롤러의 ReplicaSet·Pod 생성, 스케줄러의 노드 배정, kubelet 의 컨테이너 실행 순이다.',
    steps: [
      { label: 'API 서버', sub: '인증·인가·어드미션 후 etcd 저장', note: 'kubectl 이 보냄' },
      { label: '컨트롤러', sub: 'ReplicaSet, 이어서 Pod 생성', note: 'controller-manager' },
      { label: '스케줄러', sub: 'Pod 마다 노드를 정한다', note: '안 되면 Pending' },
      { label: 'kubelet', sub: '런타임에 컨테이너 실행 요청', note: '상태 보고', color: '#8ddb8c' },
    ],
  },
  {
    title: 'What happens when you create a Deployment',
    desc: 'The API server stores it, controllers create the ReplicaSet and Pods, the scheduler assigns nodes and the kubelet runs containers.',
    steps: [
      { label: 'API server', sub: 'authn, authz, admission, etcd', note: 'sent by kubectl' },
      { label: 'Controllers', sub: 'create ReplicaSet, then Pods', note: 'controller-manager' },
      { label: 'Scheduler', sub: 'picks a node for each Pod', note: 'if not: Pending' },
      { label: 'kubelet', sub: 'asks runtime to run containers', note: 'reports status', color: '#8ddb8c' },
    ],
  });

C('cka-w1-kubeadm-order', 'cka/week1/day2', columns,
  {
    title: 'kubeadm 클러스터 설치 순서',
    desc: '노드를 준비하고 첫 컨트롤 플레인에서 init 한 뒤 CNI 를 설치하고 나머지 노드를 join 한다.',
    columns: [
      { label: '1. 노드 준비', items: ['swap · 포워딩', 'CRI 런타임', '패키지 설치'] },
      { label: '2. kubeadm init', items: ['첫 컨트롤 플레인', 'kubeconfig 설정'] },
      { label: '3. CNI 설치', items: ['설치 전에는', '노드 NotReady', 'CoreDNS 대기'] },
      { label: '4. kubeadm join', items: ['나머지 노드', '토큰 24시간'] },
    ],
    footer: '모든 노드 준비가 먼저다',
  },
  {
    title: 'Order of a kubeadm cluster installation',
    desc: 'Prepare the nodes, init the first control plane, install a CNI, then join the other nodes.',
    columns: [
      { label: '1. Prepare', items: ['swap, forwarding', 'CRI runtime', 'install packages'] },
      { label: '2. kubeadm init', items: ['first control plane', 'set up kubeconfig'] },
      { label: '3. Install CNI', items: ['until then node', 'is NotReady and', 'CoreDNS waits'] },
      { label: '4. kubeadm join', items: ['remaining nodes', 'token lasts 24h'] },
    ],
    footer: 'Every node is prepared first',
  });

C('cka-w1-rbac-binding', 'cka/week1/day4', merge,
  {
    title: 'RBAC 에서 권한이 부여되는 구조',
    desc: '바인딩이 subject 와 Role 또는 ClusterRole 을 연결해 누가 어디에서 무엇을 할지 정한다.',
    sources: [
      { label: 'subject (누가)', lines: ['User · Group', 'ServiceAccount'] },
      { label: 'Role / ClusterRole (무엇을)', lines: ['API 그룹 · 리소스', '동사 · 허용만 누적'] },
    ],
    result: { label: 'RoleBinding / ClusterRoleBinding', sub: '어디에서: 한 네임스페이스 또는 클러스터 전체' },
  },
  {
    title: 'How RBAC grants permissions',
    desc: 'A binding connects subjects to a Role or ClusterRole and decides who can do what, and where.',
    sources: [
      { label: 'Subject (who)', lines: ['User · Group', 'ServiceAccount'] },
      { label: 'Role / ClusterRole (what)', lines: ['API groups · resources', 'verbs · allow rules only'] },
    ],
    result: { label: 'RoleBinding / ClusterRoleBinding', sub: 'Where: one namespace or the whole cluster' },
  });

C('cka-w1-notready-path', 'cka/week1/day5', flowDown,
  {
    title: 'NotReady 노드를 API 에서 노드 안으로 진단하기',
    desc: 'API 에서 노드 상태를 보고 접속해 kubelet 과 런타임을 확인한 뒤 Ready 를 다시 확인한다.',
    steps: [
      { label: 'kubectl describe node', sub: '조건 · heartbeat · 이벤트', note: '관리 호스트에서' },
      { label: 'kubelet 확인', sub: 'systemctl status · journalctl', note: '노드에 SSH 접속', edge: 'ssh' },
      { label: '런타임 확인', sub: 'systemctl status containerd', note: '소켓 없으면 재시작' },
      { label: 'Ready 확인', sub: 'kubectl get nodes', note: '관리 호스트로 복귀', color: '#8ddb8c' },
    ],
  },
  {
    title: 'Diagnosing a NotReady node from the API inward',
    desc: 'Read node status through the API, log in to check kubelet and runtime, then confirm Ready.',
    steps: [
      { label: 'kubectl describe node', sub: 'conditions · heartbeat · events', note: 'on the admin host' },
      { label: 'Check the kubelet', sub: 'systemctl status · journalctl', note: 'SSH to the node', edge: 'ssh' },
      { label: 'Check the runtime', sub: 'systemctl status containerd', note: 'no socket: restart' },
      { label: 'Confirm Ready', sub: 'kubectl get nodes', note: 'back on admin host', color: '#8ddb8c' },
    ],
  });

C('cka-w2-helm-kustomize', 'cka/week2/day1', compareStacks,
  {
    title: 'Helm 과 Kustomize 의 흐름 비교',
    desc: 'Helm 은 차트와 values 로 릴리스를 만들고, Kustomize 는 base 에 overlay 를 덧입혀 적용한다.',
    left: { label: 'Helm', layers: [
      { label: '차트 + values' }, { label: 'helm install: 릴리스' }, { label: '리비전 이력과 롤백' } ] },
    right: { label: 'Kustomize', layers: [
      { label: 'base (순수 YAML)', color: '#dcbdfb' }, { label: 'overlay 덧입히기', color: '#dcbdfb' }, { label: 'kubectl apply -k', color: '#dcbdfb' } ] },
  },
  {
    title: 'Helm and Kustomize flows',
    desc: 'Helm turns a chart and values into a release; Kustomize layers an overlay on a base and applies it.',
    left: { label: 'Helm', layers: [
      { label: 'Chart + values' }, { label: 'helm install: release' }, { label: 'Revision history, rollback' } ] },
    right: { label: 'Kustomize', layers: [
      { label: 'base (plain YAML)', color: '#dcbdfb' }, { label: 'apply an overlay on top', color: '#dcbdfb' }, { label: 'kubectl apply -k', color: '#dcbdfb' } ] },
  });

C('cka-w2-operator-loop', 'cka/week2/day2', cycle,
  {
    title: '오퍼레이터의 컨트롤 루프',
    desc: '객체를 감시하고 원하는 상태와 실제 상태를 비교해 조치한 뒤 status 를 갱신하는 반복이다.',
    steps: ['객체 감시', '원하는·실제 비교', '조치', 'status 갱신'],
    back: '계속 반복',
  },
  {
    title: "An operator's control loop",
    desc: 'Watch the object, compare desired with actual state, act, update status, and repeat.',
    steps: ['Watch objects', 'Compare states', 'Act', 'Update status'],
    back: 'repeat',
  });

C('cka-w2-config-update', 'cka/week2/day4', fanout,
  {
    title: 'ConfigMap·Secret 변경이 Pod 에 반영되는 방식',
    desc: '볼륨은 결국 갱신되지만 subPath 마운트와 환경 변수는 갱신되지 않는다.',
    source: { label: 'ConfigMap · Secret 을 바꾸면', sub: '사용 방식에 따라 다르다' },
    targets: [
      { label: '볼륨 마운트', lines: ['subPath 없음', '파일이 결국', '갱신된다'], color: '#8ddb8c' },
      { label: 'subPath 마운트', lines: ['갱신되지 않는다'], color: '#f47067' },
      { label: '환경 변수', lines: ['갱신되지 않는다', 'Pod 재시작 필요'], color: '#f47067' },
    ],
  },
  {
    title: 'How ConfigMap and Secret changes reach a Pod',
    desc: 'Mounted volumes eventually update, but subPath mounts and environment variables do not.',
    source: { label: 'A ConfigMap or Secret changes', sub: 'the effect depends on how it is used' },
    targets: [
      { label: 'Volume mount', lines: ['without subPath', 'files eventually', 'update'], color: '#8ddb8c' },
      { label: 'subPath mount', lines: ['not updated'], color: '#f47067' },
      { label: 'Environment variable', lines: ['not updated', 'restart the Pod'], color: '#f47067' },
    ],
  });

C('cka-w2-app-not-up', 'cka/week2/day5', flowDown,
  {
    title: '올라오지 않는 애플리케이션을 사슬 따라 진단하기',
    desc: 'Pod 생성, 설정과 이미지, 컨테이너 실행, Ready 순으로 막힌 곳을 찾는다.',
    steps: [
      { label: 'Pod 생성', sub: 'Deployment → ReplicaSet → Pod', note: '쿼터·어드미션 오류' },
      { label: '설정과 이미지', sub: 'Secret·키, 이미지 태그', note: 'ConfigError · PullBackOff' },
      { label: '컨테이너 실행', sub: '명령, 설정값, liveness', note: 'CrashLoopBackOff' },
      { label: 'Ready', sub: 'readiness 경로와 포트', note: 'Running, 준비 안 됨', color: '#8ddb8c' },
    ],
  },
  {
    title: 'Following the chain for an application that will not come up',
    desc: 'Find where it stops: Pod creation, config and image, container run, then Ready.',
    steps: [
      { label: 'Pod creation', sub: 'Deployment → ReplicaSet → Pod', note: 'quota / admission errors' },
      { label: 'Config and image', sub: 'Secret keys, image tag', note: 'ConfigError · PullBackOff' },
      { label: 'Container run', sub: 'command, config, liveness', note: 'CrashLoopBackOff' },
      { label: 'Ready', sub: 'readiness path and port', note: 'Running, not Ready', color: '#8ddb8c' },
    ],
  });
