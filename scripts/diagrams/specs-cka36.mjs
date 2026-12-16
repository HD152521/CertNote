import { flowDown, cycle, columns, merge, branch, fanout, boxedStack, T } from './render.mjs';

export const specs = {};
const add = (name, src, tpl, ko, en) => {
  specs[`cka-${name}`] = { src, svg: () => tpl(ko) };
  specs[`en/cka-${name}`] = { src, svg: () => tpl(en) };
};
const steps = (arr) => arr.map(([label, sub, note, color]) => ({ label, sub, note, color }));

add('w3-admission-order', 'cka/week3/day1', flowDown,
  { title: 'API 요청이 저장되기까지', desc: '인증, 인가, 변형 어드미션, 스키마 검증, 검증 어드미션 순서로 거쳐 저장된다.',
    steps: steps([['인증'], ['인가'], ['변형 어드미션', 'mutating'], ['스키마 검증'], ['검증 어드미션', 'validating'], ['저장', null, null, T.ok]]) },
  { title: 'How an API request gets stored', desc: 'Authentication, authorization, mutating admission, schema validation and validating admission run in order before storage.',
    steps: steps([['Authentication'], ['Authorization'], ['Mutating admission'], ['Schema validation'], ['Validating admission'], ['Persisted', null, null, T.ok]]) });

add('w3-hpa-loop', 'cka/week3/day2', cycle,
  { title: 'HPA 제어 루프', desc: '지표를 읽어 원하는 replica를 계산하고 워크로드를 바꾼 뒤 다시 측정한다.',
    steps: ['Pod 사용량', 'Metrics API', 'HPA 계산', 'replica 변경'], back: '기본 15초마다 다시 계산' },
  { title: 'HPA control loop', desc: 'The HPA reads metrics, computes the desired replicas, scales the workload and measures again.',
    steps: ['Pod usage', 'Metrics API', 'HPA computes', 'Set replicas'], back: 'Recalculated every 15s by default' });

add('w3-reclaim-policy', 'cka/week3/day3', branch,
  { title: 'PVC 삭제 후 회수 정책', desc: 'Retain은 PV를 Released로 남기고 Delete는 PV와 저장소를 지운다.',
    input: { label: 'PVC 삭제', sub: 'Bound 상태이던 PV' }, condition: 'persistentVolumeReclaimPolicy',
    yes: { edge: 'Retain', label: 'PV는 Released', sub: '데이터 남음, 수동 정리' }, no: { edge: 'Delete', label: 'PV 삭제', sub: '뒤의 저장소도 삭제' } },
  { title: 'Reclaim policy after a PVC is deleted', desc: 'Retain leaves the PV Released with its data, while Delete removes the PV and its storage.',
    input: { label: 'PVC deleted', sub: 'its PV was Bound' }, condition: 'persistentVolumeReclaimPolicy',
    yes: { edge: 'Retain', label: 'PV becomes Released', sub: 'Data kept, clean up manually' }, no: { edge: 'Delete', label: 'PV is deleted', sub: 'Backing storage deleted too' } });

add('w3-placement-layers', 'cka/week3/day5', columns,
  { title: '배치가 결정되는 층', desc: '어드미션이 객체를 받고 스케줄러가 노드를 거른 뒤 kubelet이 limits를 강제한다.',
    columns: [
      { label: '어드미션', items: ['객체를 받을지 결정', 'LimitRange', 'ResourceQuota'], color: T.violet },
      { label: '스케줄러', items: ['노드를 거름', 'requests·셀렉터', '어피니티·테인트'] },
      { label: 'kubelet', items: ['limits 강제', 'CPU: 스로틀링', '메모리: OOM 종료'], color: T.warn },
    ] },
  { title: 'Layers that decide placement', desc: 'Admission accepts the object, the scheduler filters nodes, then the kubelet enforces limits.',
    columns: [
      { label: 'Admission', items: ['Accepts the object', 'LimitRange', 'ResourceQuota'], color: T.violet },
      { label: 'Scheduler', items: ['Filters nodes', 'requests, selectors', 'affinity, taints'] },
      { label: 'kubelet', items: ['Enforces limits', 'CPU: throttling', 'Memory: OOM kill'], color: T.warn },
    ] });

add('w4-service-path', 'cka/week4/day1', flowDown,
  { title: 'Service 트래픽 경로', desc: '클라이언트 요청이 Service의 포트에서 kube-proxy 규칙을 거쳐 준비된 Pod의 targetPort로 간다.',
    steps: steps([['클라이언트', null, null, T.muted], ['Service IP : port', '고정된 이름과 가상 IP'], ['kube-proxy 전달 규칙', '각 노드', 'EndpointSlice의 주소', T.violet], ['Pod : targetPort', 'selector에 맞고 Ready', null, T.ok]]) },
  { title: 'Service traffic path', desc: 'A client request hits the Service port, follows kube-proxy rules and reaches the targetPort of a ready Pod.',
    steps: steps([['Client', null, null, T.muted], ['Service IP : port', 'Stable name and virtual IP'], ['kube-proxy rules', 'On every node', 'Addresses: EndpointSlice', T.violet], ['Pod : targetPort', 'Matches selector and Ready', null, T.ok]]) });

add('w4-dns-debug-order', 'cka/week4/day2', flowDown,
  { title: 'DNS 장애 점검 순서', desc: 'Pod의 resolv.conf, CoreDNS Pod, kube-dns Service, Corefile과 네트워크 정책 순으로 확인한다.',
    steps: steps([['Pod의 /etc/resolv.conf', 'DNS 서버와 search 목록'], ['CoreDNS Pod', 'kube-system의 Deployment'], ['kube-dns Service', 'EndpointSlice 포함'], ['Corefile·네트워크 정책', 'ConfigMap, 53 포트 egress', null, T.warn]]) },
  { title: 'DNS troubleshooting order', desc: 'Check the Pod resolv.conf, the CoreDNS Pods, the kube-dns Service, then the Corefile and network policy.',
    steps: steps([['Pod /etc/resolv.conf', 'DNS server and search list'], ['CoreDNS Pods', 'Deployment in kube-system'], ['kube-dns Service', 'and its EndpointSlice'], ['Corefile and network policy', 'ConfigMap, port 53 egress', null, T.warn]]) });

add('w4-netpol-both-sides', 'cka/week4/day3', merge,
  { title: '연결이 성립하는 조건', desc: '출발지의 egress와 목적지의 ingress가 모두 허용해야 연결된다.',
    sources: [{ label: '출발지 Pod의 egress', lines: ['비격리거나', '규칙이 허용'] }, { label: '목적지 Pod의 ingress', lines: ['비격리거나', '규칙이 허용'] }],
    result: { label: '둘 다 허용해야 연결 성립', sub: '허용된 연결의 응답은 자동 허용' } },
  { title: 'When a connection is allowed', desc: 'Both the source egress and the destination ingress must allow the connection.',
    sources: [{ label: 'Source Pod egress', lines: ['Non-isolated, or', 'a rule allows it'] }, { label: 'Destination Pod ingress', lines: ['Non-isolated, or', 'a rule allows it'] }],
    result: { label: 'Connects only if both allow it', sub: 'Replies to allowed connections are allowed' } });

add('w4-network-layers', 'cka/week4/day5', boxedStack,
  { title: '네트워킹 계층', desc: '진입점, 이름, Service, Pod 네트워크 계층을 NetworkPolicy가 가로질러 거른다.',
    container: 'NetworkPolicy가 가로질러 트래픽을 거름',
    layers: [{ label: '진입점', note: 'Ingress · Gateway' }, { label: '이름', note: 'CoreDNS' }, { label: 'Service', note: 'kube-proxy' }, { label: 'Pod 네트워크', note: 'CNI' }] },
  { title: 'Networking layers', desc: 'Entry point, names, Services and the Pod network, with NetworkPolicy filtering across them.',
    container: 'NetworkPolicy filters traffic across the layers',
    layers: [{ label: 'Entry point', note: 'Ingress / Gateway' }, { label: 'Names', note: 'CoreDNS' }, { label: 'Service', note: 'kube-proxy' }, { label: 'Pod network', note: 'CNI' }] });

add('w5-node-ready-condition', 'cka/week5/day1', branch,
  { title: 'Ready 컨디션 읽기', desc: 'Ready가 Unknown이면 하트비트가 끊긴 것이고 False면 kubelet이 문제를 보고한 것이다.',
    input: { label: '노드 NotReady', sub: 'kubectl describe node' }, condition: 'Ready 컨디션 값',
    yes: { edge: 'Unknown', label: '하트비트가 오지 않음', sub: '컨트롤 플레인이 소식을 못 받음' }, no: { edge: 'False', label: 'kubelet이 문제를 보고', sub: 'Message 열에서 원인 확인' },
    tail: '노드에 SSH 접속해 kubelet과 런타임 확인' },
  { title: 'Reading the Ready condition', desc: 'Unknown means heartbeats stopped, False means the kubelet itself reports a problem.',
    input: { label: 'Node NotReady', sub: 'kubectl describe node' }, condition: 'Value of the Ready condition',
    yes: { edge: 'Unknown', label: 'No heartbeat arriving', sub: 'Control plane hears nothing' }, no: { edge: 'False', label: 'kubelet reports a problem', sub: 'Read the Message column' },
    tail: 'SSH to the node: check kubelet and runtime' });

add('w5-static-pod-symptoms', 'cka/week5/day2', fanout,
  { title: '정적 Pod 컴포넌트와 증상', desc: 'kubelet이 매니페스트 디렉터리에서 컨트롤 플레인 컴포넌트를 실행하며 컴포넌트마다 증상이 다르다.',
    source: { label: 'kubelet이 감시하는 매니페스트 디렉터리', sub: '/etc/kubernetes/manifests' },
    targets: [{ label: 'API 서버', lines: ['6443 연결', '거부'] }, { label: 'etcd', lines: ['요청이 느림', '또는 타임아웃'] }, { label: '스케줄러', lines: ['이벤트 없는', 'Pending'] }, { label: '컨트롤러 매니저', lines: ['레플리카가', '안 생김'] }] },
  { title: 'Static Pod components and their symptoms', desc: 'The kubelet runs control plane components from the manifest directory, and each fails with its own symptom.',
    source: { label: 'Manifest directory watched by the kubelet', sub: '/etc/kubernetes/manifests' },
    targets: [{ label: 'API server', lines: ['Port 6443', 'refused'] }, { label: 'etcd', lines: ['Slow requests', 'or timeouts'] }, { label: 'Scheduler', lines: ['Pending with', 'no events'] }, { label: 'Controller mgr', lines: ['Replicas are', 'not created'] }] });

add('w5-logs-or-events', 'cka/week5/day3', branch,
  { title: '로그가 있는지에 따른 점검', desc: '컨테이너가 시작했으면 로그를, 시작하지 못했으면 describe와 이벤트를 본다.',
    input: { label: '컨테이너 문제' }, condition: '컨테이너가 시작했는가?',
    yes: { edge: '예', label: 'kubectl logs', sub: '재시작했다면 --previous' }, no: { edge: '아니오 (로그 없음)', label: 'kubectl describe pod', sub: '이벤트에서 이유 확인' } },
  { title: 'Where to look with or without logs', desc: 'If the container started, read its logs; if it never started, read describe output and events.',
    input: { label: 'Container problem' }, condition: 'Did the container start?',
    yes: { edge: 'Yes', label: 'kubectl logs', sub: '--previous after a restart' }, no: { edge: 'No (no logs)', label: 'kubectl describe pod', sub: 'Events show the reason' } });

add('w5-evidence-order', 'cka/week5/day5', columns,
  { title: '값싼 증거부터 보는 순서', desc: 'get, describe, 이벤트, 로그 순으로 증거를 모은다.',
    columns: [{ label: '1. get', items: ['상태 이름'] }, { label: '2. describe', items: ['컨디션'] }, { label: '3. 이벤트', items: ['실패 이유'] }, { label: '4. 로그', items: ['앱의 출력'] }] },
  { title: 'Cheapest evidence first', desc: 'Collect evidence in the order get, describe, events, logs.',
    columns: [{ label: '1. get', items: ['Status names'] }, { label: '2. describe', items: ['Conditions'] }, { label: '3. events', items: ['Failure reason'] }, { label: '4. logs', items: ['App output'] }] });

add('w6-pvc-binding', 'cka/week6/day2', merge,
  { title: 'PVC 바인딩 조건', desc: '스토리지 클래스, 접근 모드, 크기가 모두 맞아야 클레임이 바인딩된다.',
    sources: [{ label: '스토리지 클래스', lines: ['일치'] }, { label: '접근 모드', lines: ['일치'] }, { label: '크기', lines: ['PV ≥ 요청'] }],
    result: { label: 'PVC Bound', sub: '세 조건이 모두 맞을 때' } },
  { title: 'Conditions for PVC binding', desc: 'A claim binds only when storage class, access mode and size all fit.',
    sources: [{ label: 'Storage class', lines: ['matches'] }, { label: 'Access mode', lines: ['matches'] }, { label: 'Size', lines: ['PV ≥ request'] }],
    result: { label: 'PVC Bound', sub: 'when all three conditions hold' } });

add('w6-solving-order', 'cka/week6/day3', columns,
  { title: '과제를 푸는 순서', desc: '명령 하나짜리 과제, YAML 과제, 노드 복구 순으로 푼다.',
    columns: [{ label: '1. 빠른 과제', items: ['drain', '오토스케일러'], color: T.ok }, { label: '2. YAML 과제', items: ['머리가 맑을 때'] }, { label: '3. 노드 복구', items: ['SSH와 재확인', '끊기지 않는 시간'], color: T.warn }] },
  { title: 'Order for working the tasks', desc: 'Do one-command tasks first, then YAML tasks, then node recovery.',
    columns: [{ label: '1. Quick tasks', items: ['drain', 'autoscaler'], color: T.ok }, { label: '2. YAML tasks', items: ['While fresh'] }, { label: '3. Node repair', items: ['SSH and recheck', 'Uninterrupted time'], color: T.warn }] });

add('w6-mock-review-loop', 'cka/week6/day4', cycle,
  { title: '모의고사 복기 고리', desc: '17개 과제를 풀고 확인 명령으로 채점한 뒤 실패를 정리해 이틀 뒤 다시 푼다.',
    steps: ['17과제 2시간', '명령으로 채점', '실패 한 줄 정리', '도메인별 비교'], back: '이틀 뒤 실패한 과제만 다시' },
  { title: 'Mock exam review loop', desc: 'Solve 17 tasks, grade with verification commands, log failures and redo them two days later.',
    steps: ['17 tasks, 2h', 'Grade by command', 'Log failures', 'Group by domain'], back: 'Two days later, redo failed tasks only' });

add('w6-exam-routine', 'cka/week6/day5', flowDown,
  { title: '과제 하나의 처리 루틴', desc: '과제를 읽고 접속해 변경하고 확인한 뒤 exit하고 넘어간다.',
    steps: steps([['1. 끝까지 읽기', '호스트 적기'], ['2. ssh 접속', '필요하면 컨텍스트 확인'], ['3. 변경 수행'], ['4. 확인 명령', '요구사항이 드러나게', null, T.ok], ['5. exit', '다음 과제로', null, T.muted]]) },
  { title: 'Routine for each task', desc: 'Read the task, connect, make the change, verify it, then exit and move on.',
    steps: steps([['1. Read it fully', 'Note the host'], ['2. ssh in', 'Check context if needed'], ['3. Make the change'], ['4. Verify', 'Show the requirement is met', null, T.ok], ['5. exit', 'Move to the next task', null, T.muted]]) });
