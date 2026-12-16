// CKAD 다이어그램 스펙 (KO + EN)
import { flowDown, cycle, stack, fanout, boxedStack, columns, nest, branch, T } from './render.mjs';

export const specs = {};

// 같은 템플릿에 ko/en 데이터를 넣어 두 장을 만든다
function add(key, src, tpl, ko, en) {
  specs[key] = { src, svg: () => tpl(ko) };
  specs[`en/${key}`] = { src, svg: () => tpl(en) };
}

add('ckad-w1-command-args', 'ckad/week1/day1', stack,
  { title: 'Pod 의 command·args 가 이미지를 덮어쓰는 규칙', desc: 'Pod 스펙에 command 와 args 중 무엇을 적었는지에 따라 실행되는 것이 달라진다.',
    layers: [
      { label: '둘 다 없음', note: 'ENTRYPOINT 뒤에 CMD', color: T.muted },
      { label: 'args 만', note: '이미지 ENTRYPOINT 뒤에 args' },
      { label: 'command 만', note: 'command 만 실행 (CMD 무시)', color: T.warn },
      { label: 'command + args', note: 'command 뒤에 args', color: T.ok },
    ] },
  { title: 'How Pod command and args override the image', desc: 'What runs depends on whether the Pod spec sets command, args, both or neither.',
    layers: [
      { label: 'Neither set', note: 'ENTRYPOINT followed by CMD', color: T.muted },
      { label: 'args only', note: 'Image ENTRYPOINT followed by args' },
      { label: 'command only', note: 'Only command runs (CMD ignored)', color: T.warn },
      { label: 'command + args', note: 'command followed by args', color: T.ok },
    ] });

add('ckad-w1-controller-choice', 'ckad/week1/day2', fanout,
  { title: '작업의 모양으로 컨트롤러 고르기', desc: '계속 도는 복제본, 노드마다 하나, 끝까지 실행, 일정 실행에 따라 컨트롤러를 고른다.',
    source: { label: '작업의 모양은?' },
    targets: [
      { label: 'Deployment', lines: ['계속 도는 복제본', '롤링 업데이트'] },
      { label: 'DaemonSet', lines: ['대상 노드마다 1개', '로그 수집기 등'] },
      { label: 'Job', lines: ['끝까지 실행', '배치 작업'] },
      { label: 'CronJob', lines: ['일정 실행', 'Job 을 생성'] },
    ] },
  { title: 'Choose a controller by the shape of the work', desc: 'Long-running replicas, one per node, run to completion and scheduled work each map to a controller.',
    source: { label: 'What shape is the work?' },
    targets: [
      { label: 'Deployment', lines: ['Running replicas', 'Rolling updates'] },
      { label: 'DaemonSet', lines: ['One per node', 'e.g. log agents'] },
      { label: 'Job', lines: ['Run to finish', 'Batch work'] },
      { label: 'CronJob', lines: ['On a schedule', 'Creates Jobs'] },
    ] });

add('ckad-w1-pvc-binding', 'ckad/week1/day4', flowDown,
  { title: 'Pod 가 영구 저장 공간을 쓰는 연결', desc: 'Pod 는 PVC 를 참조하고 PVC 는 조건을 만족하는 PV 에 바인딩된다.',
    steps: [
      { label: 'Pod', sub: 'volumes + volumeMounts', edge: 'claimName 으로 참조' },
      { label: 'PersistentVolumeClaim', sub: '저장 공간 요청 (네임스페이스)', edge: '용량·접근 모드·StorageClass 일치', color: T.warn },
      { label: 'PersistentVolume', sub: '클러스터의 저장 공간', color: T.ok },
    ] },
  { title: 'How a Pod reaches persistent storage', desc: 'The Pod references a PVC, and the PVC binds to a PV that satisfies it.',
    steps: [
      { label: 'Pod', sub: 'volumes + volumeMounts', edge: 'refers by claimName' },
      { label: 'PersistentVolumeClaim', sub: 'Storage request (namespaced)', edge: 'size, access mode, StorageClass match', color: T.warn },
      { label: 'PersistentVolume', sub: 'Storage in the cluster', color: T.ok },
    ] });

add('ckad-w1-task-loop', 'ckad/week1/day5', cycle,
  { title: '과제 하나를 푸는 반복 순서', desc: '컨텍스트와 네임스페이스를 맞추고 YAML 생성, 수정, 적용, 확인을 거쳐 다음 과제로 간다.',
    steps: ['컨텍스트 전환', 'YAML 생성', '수정', '적용', '확인'], back: '다음 과제', w: 760 },
  { title: 'The loop for solving one task', desc: 'Set context and namespace, generate YAML, edit, apply, verify, then move to the next task.',
    steps: ['Set context', 'Generate YAML', 'Edit', 'Apply', 'Verify'], back: 'Next task', w: 760 });

add('ckad-w2-helm-revisions', 'ckad/week2/day2', flowDown,
  { title: 'Helm 릴리스의 리비전 기록', desc: '설치와 업그레이드가 리비전을 쌓고 롤백은 예전 리비전을 복사한 새 리비전을 만든다.',
    steps: [
      { label: '리비전 1', sub: 'helm install', edge: 'helm upgrade' },
      { label: '리비전 2', sub: '값 또는 차트 변경', edge: 'helm rollback 릴리스 1', color: T.warn },
      { label: '리비전 3', sub: '리비전 1 을 복사한 새 리비전', color: T.ok },
    ] },
  { title: 'Revision history of a Helm release', desc: 'Install and upgrade add revisions, and rollback creates a new revision that copies an old one.',
    steps: [
      { label: 'Revision 1', sub: 'helm install', edge: 'helm upgrade' },
      { label: 'Revision 2', sub: 'Values or chart changed', edge: 'helm rollback RELEASE 1', color: T.warn },
      { label: 'Revision 3', sub: 'New revision copying revision 1', color: T.ok },
    ] });

add('ckad-w2-probe-roles', 'ckad/week2/day3', fanout,
  { title: '세 프로브의 순서와 실패 효과', desc: 'startup 프로브가 성공해야 readiness 와 liveness 프로브가 돌고, 실패 효과는 서로 다르다.',
    source: { label: 'startupProbe 성공', sub: '그전에는 대기, 임계치를 넘으면 컨테이너 재시작' },
    targets: [
      { label: 'readinessProbe', lines: ['트래픽을 받을 수 있나?', '실패: 엔드포인트에서 제외', '재시작 없음'], color: T.warn },
      { label: 'livenessProbe', lines: ['여전히 정상인가?', '실패: 컨테이너 재시작'], color: T.danger },
    ] },
  { title: 'Order and failure effects of the three probes', desc: 'Readiness and liveness probes run only after the startup probe succeeds, and they fail differently.',
    source: { label: 'startupProbe succeeds', sub: 'Others wait until then; past the threshold, restart' },
    targets: [
      { label: 'readinessProbe', lines: ['Can it take traffic now?', 'Fail: out of endpoints', 'No restart'], color: T.warn },
      { label: 'livenessProbe', lines: ['Is it still healthy?', 'Fail: container restarts'], color: T.danger },
    ] });

add('ckad-w2-debug-order', 'ckad/week2/day4', flowDown,
  { title: '바깥에서 안으로 좁히는 문제 해결 순서', desc: '상태, 이벤트, 로그, 의존 객체, 컨테이너 안 시험의 순서로 원인을 좁힌다.',
    steps: [
      { label: 'kubectl get pod -o wide', sub: '상태, 노드, 재시작 횟수' },
      { label: 'kubectl describe pod', sub: '이벤트, 컨테이너 상태' },
      { label: 'kubectl logs', sub: '재시작했다면 --previous' },
      { label: '의존 객체 확인', sub: 'ConfigMap, Secret, PVC, SA' },
      { label: '안에서 시험', sub: 'exec, debug, 임시 busybox Pod', color: T.ok },
    ] },
  { title: 'Troubleshooting from the outside in', desc: 'Narrow the cause by status, events, logs, dependencies and then tests from inside.',
    steps: [
      { label: 'kubectl get pod -o wide', sub: 'Status, node, restart count' },
      { label: 'kubectl describe pod', sub: 'Events, container states' },
      { label: 'kubectl logs', sub: 'Use --previous after a restart' },
      { label: 'Check dependencies', sub: 'ConfigMap, Secret, PVC, SA' },
      { label: 'Test from inside', sub: 'exec, debug, temp busybox Pod', color: T.ok },
    ] });

add('ckad-w2-broken-release', 'ckad/week2/day5', branch,
  { title: '업데이트 뒤 고장 난 릴리스 되돌리기', desc: '실패한 Pod 를 확인한 뒤 Helm 릴리스인지에 따라 되돌리는 방법을 고른다.',
    input: { label: '업데이트 뒤 릴리스 고장', sub: '실패한 ReplicaSet 과 Pod 를 describe·logs 로 확인' },
    condition: 'Helm 릴리스인가?',
    yes: { edge: '예\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0', label: 'helm history · rollback', sub: '릴리스 기록을 정확히 유지' },
    no: { edge: '아니오\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0', label: 'kubectl rollout undo', sub: '이미지·설정 오류, 문제가 허용하면' },
    tail: 'rollout status 와 임시 Pod 의 HTTP 요청으로 확인' },
  { title: 'Reverting a release broken by an update', desc: 'After inspecting the failing Pod, pick the way back based on whether it is a Helm release.',
    input: { label: 'Release broken after an update', sub: 'Find the failing ReplicaSet and Pod; describe and logs' },
    condition: 'Is it a Helm release?',
    yes: { edge: 'Yes\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0', label: 'helm history · rollback', sub: 'Keeps release history accurate' },
    no: { edge: 'No\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0', label: 'kubectl rollout undo', sub: 'Bad image/config, if task allows' },
    tail: 'Verify with rollout status and an HTTP request from a temp Pod' });

add('ckad-w3-config-consumption', 'ckad/week3/day1', fanout,
  { title: 'ConfigMap·Secret 사용 방법과 갱신', desc: '개별 env, envFrom, 볼륨 마운트의 세 방법이 있고 변경 반영 여부가 다르다.',
    source: { label: 'ConfigMap · Secret' },
    targets: [
      { label: 'env', lines: ['키를 하나씩', '컨테이너 시작 때 고정'], color: T.accent },
      { label: 'envFrom', lines: ['전체 키 가져오기', '컨테이너 시작 때 고정'], color: T.violet },
      { label: '볼륨 마운트', lines: ['키가 파일이 됨', '지연 후 갱신', 'subPath 는 갱신 안 됨'], color: T.warn },
    ] },
  { title: 'Ways to consume a ConfigMap or Secret', desc: 'Single env entries, envFrom and volume mounts differ in how changes are picked up.',
    source: { label: 'ConfigMap · Secret' },
    targets: [
      { label: 'env', lines: ['One key at a time', 'Fixed at container start'], color: T.accent },
      { label: 'envFrom', lines: ['Imports all keys', 'Fixed at container start'], color: T.violet },
      { label: 'Volume mount', lines: ['Keys become files', 'Updates after a delay', 'subPath never updates'], color: T.warn },
    ] });

add('ckad-w3-resource-stages', 'ckad/week3/day2', columns,
  { title: 'requests 와 limits 가 작용하는 단계', desc: '어드미션에서 기본값과 쿼터를 검사하고, 스케줄러는 requests 를 보며, 실행 중에는 limits 가 강제된다.',
    columns: [
      { label: '어드미션', items: ['LimitRange 기본값 주입', 'LimitRange 상·하한', 'ResourceQuota 총량'] },
      { label: '스케줄링', items: ['requests 를 비교', '실제 사용량은 안 봄', '자리 없으면 Pending'], color: T.violet },
      { label: '실행 중', items: ['limits 를 강제', 'CPU 초과: 스로틀', '메모리 초과: OOM'], color: T.warn },
    ] },
  { title: 'Where requests and limits take effect', desc: 'Admission applies defaults and quotas, the scheduler looks at requests, and limits are enforced at run time.',
    columns: [
      { label: 'Admission', items: ['LimitRange adds defaults', 'LimitRange min and max', 'ResourceQuota totals'] },
      { label: 'Scheduling', items: ['Compares requests', 'Ignores actual usage', 'No room: Pending'], color: T.violet },
      { label: 'Run time', items: ['Limits are enforced', 'Over CPU: throttled', 'Over memory: OOM kill'], color: T.warn },
    ] });

add('ckad-w3-operator-parts', 'ckad/week3/day4', boxedStack,
  { title: 'Operator 의 네 가지 구성', desc: 'CRD, 커스텀 리소스, 컨트롤러, RBAC 가 함께 애플리케이션 운영을 코드화한다.',
    container: 'Operator',
    layers: [
      { label: 'CRD', note: '어휘 — 새 타입 정의' },
      { label: '커스텀 리소스', note: '원하는 상태' },
      { label: '컨트롤러', note: '실제 상태를 원하는 상태에 맞춤' },
      { label: 'RBAC', note: '컨트롤러 ServiceAccount 의 권한' },
    ] },
  { title: 'The four parts of an Operator', desc: 'A CRD, custom resources, a controller and RBAC together encode how to run an application.',
    container: 'Operator',
    layers: [
      { label: 'CRD', note: 'Vocabulary: defines a new type' },
      { label: 'Custom resource', note: 'Desired state' },
      { label: 'Controller', note: 'Drives actual state to desired' },
      { label: 'RBAC', note: "Permissions for the controller's ServiceAccount" },
    ] });

add('ckad-w3-field-levels', 'ckad/week3/day5', nest,
  { title: '설정 필드가 들어가는 위치', desc: '일부 설정은 Pod 수준에, 일부는 컨테이너 수준에 둔다.',
    layers: [
      { label: 'Pod spec (Deployment 는 template.spec)', note: 'serviceAccountName · securityContext(fsGroup) · volumes' },
      { label: 'containers[]', note: 'envFrom · resources · securityContext(capabilities) · volumeMounts' },
    ] },
  { title: 'Where each setting belongs', desc: 'Some settings live at Pod level and others at container level.',
    layers: [
      { label: 'Pod spec (template.spec in a Deployment)', note: 'serviceAccountName · securityContext (fsGroup) · volumes' },
      { label: 'containers[]', note: 'envFrom · resources · securityContext (capabilities) · volumeMounts' },
    ] });

add('ckad-w4-service-ports', 'ckad/week4/day1', flowDown,
  { title: 'NodePort 요청이 거치는 세 포트', desc: '외부 요청은 nodePort 로 들어와 Service 의 port 를 거쳐 컨테이너의 targetPort 에 도달한다.',
    steps: [
      { label: '외부 클라이언트', color: T.muted, sub: '노드 IP 로 접속' },
      { label: 'nodePort', sub: '각 노드에 열리는 포트' },
      { label: 'port', sub: 'Service 의 포트', note: '클러스터 내부는 여기로' },
      { label: 'targetPort', sub: '컨테이너 포트', note: '생략하면 port 와 같음', color: T.ok },
    ] },
  { title: 'The three ports on a NodePort request', desc: 'External traffic enters on nodePort, passes the Service port and reaches the container targetPort.',
    steps: [
      { label: 'External client', color: T.muted, sub: 'Connects to a node IP' },
      { label: 'nodePort', sub: 'Port opened on every node' },
      { label: 'port', sub: "The Service's port", note: 'In-cluster clients start here' },
      { label: 'targetPort', sub: 'Container port', note: 'Defaults to port', color: T.ok },
    ] });

add('ckad-w4-ingress-routing', 'ckad/week4/day2', fanout,
  { title: 'Ingress 의 호스트·경로 라우팅', desc: 'shop.example.com 으로 온 요청을 경로에 따라 api 또는 web Service 로 보낸다.',
    source: { label: 'shop.example.com', sub: 'Ingress 규칙을 Ingress 컨트롤러가 처리' },
    targets: [
      { label: '/api (Prefix)', lines: ['Service api', '포트 8080'] },
      { label: '/ (Prefix)', lines: ['Service web', '포트 80'] },
    ] },
  { title: 'Ingress routing by host and path', desc: 'Requests for shop.example.com go to the api or web Service depending on the path.',
    source: { label: 'shop.example.com', sub: 'Ingress rules, served by the Ingress controller' },
    targets: [
      { label: '/api (Prefix)', lines: ['Service api', 'port 8080'] },
      { label: '/ (Prefix)', lines: ['Service web', 'port 80'] },
    ] });

add('ckad-w4-mock-loop', 'ckad/week4/day4', cycle,
  { title: '모의 과제를 푸는 순서', desc: '지문을 읽고 네임스페이스와 이름을 확인해 풀고 검증한 뒤 다음 과제로 간다.',
    steps: ['지문 끝까지 읽기', 'NS·이름 확인', '과제 풀기', '검증'], back: '다음 과제 (막히면 건너뛰고 나중에)' },
  { title: 'How to work through each mock task', desc: 'Read the task, confirm namespace and names, solve, verify, then go on to the next one.',
    steps: ['Read it all', 'Check ns, names', 'Solve', 'Verify'], back: 'Next task (skip if stuck, return later)' });

add('ckad-w4-time-plan', 'ckad/week4/day5', columns,
  { title: '2시간 시험의 세 번 돌기', desc: '아는 과제를 먼저 풀고, 긴 과제를 비중 순으로 풀고, 마지막에 점검한다.',
    columns: [
      { label: '1차', items: ['아는 과제 풀기', '어려운 과제 표시'] },
      { label: '2차', items: ['긴 과제 풀기', '비중 큰 것부터'], color: T.violet },
      { label: '마지막', items: ['네임스페이스·이름', '실행 상태 확인'], color: T.ok },
    ],
    footer: '과제당 평균 6-7분, 10분을 넘기면 일단 넘어간다' },
  { title: 'Three passes through the two-hour exam', desc: 'Do known tasks first, then long ones by weight, then check everything.',
    columns: [
      { label: 'Pass 1', items: ['Solve what you know', 'Mark hard tasks'] },
      { label: 'Pass 2', items: ['Do the long tasks', 'Highest weight first'], color: T.violet },
      { label: 'Final', items: ['Check ns and names', 'Check running state'], color: T.ok },
    ],
    footer: 'About 6-7 minutes per task; past 10 minutes, move on' });
