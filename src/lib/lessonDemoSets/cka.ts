import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-cka' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'why-k8s-cka': {
    nodes: [
      { name: '원하는 상태', sub: 'web 3개' },
      { name: 'Kubernetes', sub: '상태 유지' },
      { name: '실행 중', sub: 'web Pod' },
    ],
    steps: [
      { active: [0, 1], text: '원하는 상태를 적습니다: 이 앱은 항상 3개' },
      { active: [1, 2], text: 'Kubernetes가 Pod 3개를 띄웁니다' },
      { active: [2], text: '하나가 죽으면 2개만 남습니다' },
      { active: [1, 2], text: '적어 둔 개수에 맞춰 사람 손 없이 다시 만듭니다' },
    ],
  },
  'deploy-chain-cka': {
    nodes: [
      { name: 'API 서버', sub: '저장은 etcd' },
      { name: '컨트롤러', sub: 'ReplicaSet·Pod' },
      { name: '스케줄러', sub: '노드 선택' },
      { name: 'kubelet', sub: '컨테이너 실행' },
    ],
    steps: [
      { active: [0], text: '객체를 인증·인가·어드미션 후 etcd에 저장합니다' },
      { active: [0, 1], text: 'Deployment 컨트롤러가 ReplicaSet을, 그것이 Pod를 만듭니다' },
      { active: [1, 2], text: '스케줄러가 Pod마다 노드를 정합니다' },
      { active: [2, 3], text: 'kubelet이 런타임에 실행을 요청하고 상태를 보고합니다' },
    ],
  },
  'kubeadm-order-cka': {
    nodes: [
      { name: '노드 준비', sub: 'swap·포워딩·CRI' },
      { name: 'kubeadm init', sub: '첫 컨트롤 플레인' },
      { name: 'CNI 설치', sub: 'Pod 네트워크' },
      { name: 'kubeadm join', sub: '나머지 노드' },
    ],
    steps: [
      { active: [0], text: '모든 노드에서 런타임과 커널 설정, 패키지를 준비합니다' },
      { active: [1], text: '첫 컨트롤 플레인에서 init 후 kubeconfig를 설정합니다' },
      { active: [2], text: 'CNI를 설치합니다. 그 전에는 노드가 NotReady이고 CoreDNS가 뜨지 않습니다' },
      { active: [3], text: 'join 명령으로 나머지 노드를 붙입니다' },
    ],
  },
  'upgrade-order-cka': {
    nodes: [
      { name: '첫 컨트롤 플레인', sub: 'upgrade apply' },
      { name: '나머지 컨트롤 플레인', sub: 'upgrade node' },
      { name: '워커', sub: 'upgrade node' },
    ],
    steps: [
      { active: [0], text: '패키지 저장소를 새 마이너로 바꾸고 kubeadm부터 올립니다' },
      { active: [0], text: 'upgrade plan, upgrade apply 뒤 drain, kubelet 업그레이드, uncordon' },
      { active: [1], text: '나머지 컨트롤 플레인은 upgrade node를 씁니다' },
      { active: [2], text: '워커는 마지막에 하나씩 올립니다' },
    ],
  },
  'etcd-restore-cka': {
    nodes: [
      { name: '매니페스트 이동', sub: 'API·etcd 정지' },
      { name: '새 디렉터리 복원', sub: 'etcdutl' },
      { name: 'hostPath 수정', sub: 'etcd.yaml' },
      { name: '매니페스트 복귀', sub: '다시 실행' },
    ],
    steps: [
      { active: [0], text: '스태틱 Pod 디렉터리에서 매니페스트를 옮겨 멈춥니다' },
      { active: [1], text: '스냅샷을 새 데이터 디렉터리에 복원합니다' },
      { active: [2], text: 'etcd-data hostPath를 새 디렉터리로 바꿉니다' },
      { active: [3], text: '매니페스트를 되돌리고 컨테이너가 올라오는지 봅니다' },
    ],
  },
  'rbac-binding-cka': {
    nodes: [
      { name: 'subject', sub: 'User·Group·SA' },
      { name: 'RoleBinding', sub: '네임스페이스 dev' },
      { name: 'Role', sub: 'pod-reader' },
      { name: '리소스', sub: 'dev의 Pod' },
    ],
    steps: [
      { active: [2], text: 'Role에 할 수 있는 동사와 리소스를 적습니다' },
      { active: [0, 1], text: 'RoleBinding의 subjects에 받는 사람을 적습니다' },
      { active: [1, 2], text: 'roleRef가 Role을 가리킵니다. 바꾸려면 바인딩을 다시 만듭니다' },
      { active: [0, 3], text: 'subject는 dev의 Pod만 읽을 수 있게 됩니다' },
    ],
  },
  'notready-path-cka': {
    nodes: [
      { name: 'API에서 확인', sub: 'describe node' },
      { name: 'kubelet', sub: 'systemctl·journalctl' },
      { name: '런타임', sub: 'containerd' },
      { name: 'Ready 확인', sub: 'get nodes' },
    ],
    steps: [
      { active: [0], text: '조건, 마지막 heartbeat, 이벤트를 읽습니다' },
      { active: [1], text: '노드에 들어가 kubelet 상태와 로그를 봅니다' },
      { active: [2], text: '런타임 서비스가 살아 있는지 봅니다' },
      { active: [3], text: '고친 뒤 관리 호스트에서 Ready인지 확인합니다' },
    ],
  },
  'helm-release-cka': {
    nodes: [
      { name: 'install', sub: '리비전 1' },
      { name: 'upgrade', sub: '리비전 2' },
      { name: 'rollback 1', sub: '리비전 3' },
    ],
    steps: [
      { active: [0], text: 'install로 릴리스가 생깁니다' },
      { active: [1], text: 'upgrade하면 리비전이 올라갑니다' },
      { active: [2], text: 'rollback 1은 1번의 내용을 새 리비전 3으로 만듭니다' },
    ],
  },
  'kustomize-overlay-cka': {
    nodes: [
      { name: 'base', sub: '공통 YAML' },
      { name: 'overlays/prod', sub: '바꿀 것만' },
      { name: 'kubectl kustomize', sub: '합친 결과' },
      { name: 'kubectl apply -k', sub: '클러스터' },
    ],
    steps: [
      { active: [0], text: 'base에 공통 매니페스트를 둡니다' },
      { active: [0, 1], text: 'overlay가 base를 가리키고 네임스페이스·이미지·복제본을 바꿉니다' },
      { active: [1, 2], text: 'kustomize로 결과를 미리 봅니다' },
      { active: [2, 3], text: 'diff -k로 확인한 뒤 apply -k 합니다' },
    ],
  },
  'operator-loop-cka': {
    nodes: [
      { name: '감시', sub: '커스텀 리소스' },
      { name: '비교', sub: '원하는·실제 상태' },
      { name: '조치', sub: '생성·수정' },
      { name: 'status 갱신', sub: '진행 상황' },
    ],
    steps: [
      { active: [0], text: '컨트롤러가 객체의 변화를 감시합니다' },
      { active: [1], text: '원하는 상태와 실제 상태를 비교합니다' },
      { active: [2], text: '차이를 없애는 조치를 합니다' },
      { active: [3, 0], text: 'status를 갱신하고 다시 감시합니다' },
    ],
  },
  'rollout-rs-cka': {
    nodes: [
      { name: 'Deployment', sub: 'web' },
      { name: '이전 ReplicaSet', sub: 'nginx:1.28' },
      { name: '새 ReplicaSet', sub: 'nginx:1.29' },
    ],
    steps: [
      { active: [0, 1], text: '처음에는 이전 ReplicaSet이 Pod를 모두 가집니다' },
      { active: [0, 2], text: '템플릿이 바뀌면 새 ReplicaSet이 생깁니다' },
      { active: [1, 2], text: '새 쪽을 늘리고 이전 쪽을 줄입니다' },
      { active: [0, 1], text: 'undo하면 0으로 남아 있던 이전 ReplicaSet을 다시 키웁니다' },
    ],
  },
  'secret-storage-cka': {
    nodes: [
      { name: 'YAML', sub: 'stringData' },
      { name: 'API 서버', sub: '수신' },
      { name: 'etcd', sub: '저장' },
      { name: 'Pod', sub: 'tmpfs 볼륨' },
    ],
    steps: [
      { active: [0, 1], text: '값을 API 서버에 보냅니다. base64는 누구나 되돌릴 수 있습니다' },
      { active: [1, 2], text: '저장 시 암호화를 켜지 않으면 etcd에 평문으로 남습니다' },
      { active: [1, 3], text: 'Pod에 마운트하면 노드의 메모리에 보관됩니다' },
    ],
  },
  'app-not-up-cka': {
    nodes: [
      { name: 'ReplicaSet', sub: 'Pod 생성' },
      { name: '이미지', sub: 'pull' },
      { name: '컨테이너', sub: '시작' },
      { name: 'readiness', sub: 'Ready' },
    ],
    steps: [
      { active: [0], text: 'Pod가 아예 없으면 쿼터·어드미션 오류를 이벤트에서 봅니다' },
      { active: [1], text: 'pull에서 막히면 이미지 이름과 자격 증명을 봅니다' },
      { active: [2], text: '시작 직후 죽으면 logs --previous를 봅니다' },
      { active: [3], text: 'Running인데 Ready가 아니면 프로브를 봅니다' },
    ],
  },
  'admission-order-cka': {
    nodes: [
      { name: '인증·인가', sub: '누구, 권한' },
      { name: '변형 어드미션', sub: '기본값 주입' },
      { name: '스키마 검증', sub: '형식' },
      { name: '검증 어드미션', sub: '정책·쿼터' },
    ],
    steps: [
      { active: [0], text: '먼저 누구인지와 권한을 확인합니다' },
      { active: [1], text: 'LimitRange의 기본 requests·limits가 채워집니다' },
      { active: [2], text: '객체 형식을 검사합니다' },
      { active: [3], text: '범위를 벗어나거나 쿼터를 넘으면 거부합니다' },
    ],
  },
  'metrics-pipeline-cka': {
    nodes: [
      { name: 'kubelet', sub: 'cAdvisor' },
      { name: 'metrics-server', sub: '애드온' },
      { name: 'API 서버', sub: 'Metrics API' },
      { name: 'HPA·kubectl top', sub: '사용자' },
    ],
    steps: [
      { active: [0], text: 'kubelet이 컨테이너의 CPU·메모리를 측정합니다' },
      { active: [0, 1], text: 'metrics-server가 값을 모읍니다' },
      { active: [1, 2], text: 'Metrics API로 제공됩니다' },
      { active: [2, 3], text: 'HPA와 kubectl top이 그 값을 읽습니다' },
    ],
  },
  'reclaim-cka': {
    nodes: [
      { name: 'Available', sub: 'PV' },
      { name: 'Bound', sub: 'PVC 연결' },
      { name: 'Released', sub: 'PVC 삭제' },
      { name: '정리 후', sub: 'claimRef 제거' },
    ],
    steps: [
      { active: [0], text: 'PV가 만들어지면 Available입니다' },
      { active: [1], text: 'PVC가 바인딩되면 Bound입니다' },
      { active: [2], text: 'Retain이면 PVC를 지워도 Released로 데이터가 남습니다' },
      { active: [3, 0], text: 'claimRef를 지우면 다시 Available이 됩니다' },
    ],
  },
  'wffc-cka': {
    nodes: [
      { name: 'PVC 생성', sub: 'Pending' },
      { name: 'Pod 생성', sub: '클레임 사용' },
      { name: '스케줄러', sub: '노드 선택' },
      { name: '프로비저너', sub: 'PV 생성' },
    ],
    steps: [
      { active: [0], text: '클레임을 만들어도 바로 프로비저닝하지 않습니다' },
      { active: [1], text: '클레임을 쓰는 Pod가 생깁니다' },
      { active: [2], text: '스케줄러가 노드를 고릅니다' },
      { active: [3, 0], text: '그 노드에서 쓸 수 있는 PV를 만들어 바인딩합니다' },
    ],
  },
  'placement-layers-cka': {
    nodes: [
      { name: '어드미션', sub: '객체 수용' },
      { name: '스케줄러', sub: '노드 거르기' },
      { name: 'kubelet', sub: 'limits 강제' },
    ],
    steps: [
      { active: [0], text: 'LimitRange와 ResourceQuota를 통과해야 저장됩니다' },
      { active: [1], text: 'requests, 셀렉터, 어피니티, 테인트로 노드를 고릅니다' },
      { active: [2], text: '배치된 노드에서 kubelet과 커널이 limits를 강제합니다' },
    ],
  },
  'service-path-cka': {
    nodes: [
      { name: '클라이언트', sub: '이름·IP' },
      { name: 'Service', sub: 'port' },
      { name: 'kube-proxy 규칙', sub: '노드' },
      { name: '준비된 Pod', sub: 'targetPort' },
    ],
    steps: [
      { active: [0, 1], text: '클라이언트가 Service의 이름이나 ClusterIP로 요청합니다' },
      { active: [1, 2], text: '노드의 전달 규칙이 요청을 받습니다' },
      { active: [2, 3], text: 'EndpointSlice의 준비된 Pod 한 곳의 targetPort로 보냅니다' },
    ],
  },
  'dns-debug-cka': {
    nodes: [
      { name: 'Pod', sub: 'resolv.conf' },
      { name: 'CoreDNS Pod', sub: 'k8s-app=kube-dns' },
      { name: 'kube-dns Service', sub: 'EndpointSlice' },
      { name: 'Corefile·정책', sub: '53 포트' },
    ],
    steps: [
      { active: [0], text: 'Pod의 resolv.conf에 올바른 서버가 있는지 봅니다' },
      { active: [1], text: 'CoreDNS Pod가 실행 중인지, 로그를 봅니다' },
      { active: [2], text: 'Service 뒤에 엔드포인트가 있는지 봅니다' },
      { active: [3], text: 'Corefile과 NetworkPolicy를 확인합니다' },
    ],
  },
  'netpol-both-cka': {
    nodes: [
      { name: '출발지 Pod', sub: 'web' },
      { name: 'egress 정책', sub: '출발지 쪽' },
      { name: 'ingress 정책', sub: '목적지 쪽' },
      { name: '목적지 Pod', sub: 'api' },
    ],
    steps: [
      { active: [0], text: '정책이 없으면 모든 트래픽이 허용됩니다' },
      { active: [0, 1], text: 'egress가 격리돼 있으면 나가는 규칙이 있어야 합니다' },
      { active: [2, 3], text: '목적지의 ingress도 허용해야 합니다' },
      { active: [0, 1, 2, 3], text: '둘 다 허용해야 연결됩니다. 응답은 자동 허용됩니다' },
    ],
  },
  'ingress-route-cka': {
    nodes: [
      { name: '클라이언트', sub: 'HTTPS' },
      { name: '컨트롤러', sub: 'TLS 종료' },
      { name: '/api → api', sub: 'Service' },
      { name: '/ → web', sub: 'Service' },
    ],
    steps: [
      { active: [0, 1], text: 'shop.example.com으로 요청이 컨트롤러에 옵니다' },
      { active: [1], text: '컨트롤러가 TLS를 종료하고 호스트와 경로를 봅니다' },
      { active: [1, 2], text: '/api로 시작하면 api Service로 보냅니다' },
      { active: [1, 3], text: '나머지는 web Service로 보냅니다' },
    ],
  },
  'gateway-debug-cka': {
    nodes: [
      { name: '컨트롤러', sub: '클래스 일치' },
      { name: '객체 상태', sub: '주소·조건' },
      { name: '백엔드', sub: '엔드포인트' },
      { name: '요청', sub: 'Host 헤더' },
    ],
    steps: [
      { active: [0], text: '컨트롤러가 실행 중이고 클래스 이름이 맞는지 봅니다' },
      { active: [1], text: '객체에 주소와 정상 조건이 있는지 봅니다' },
      { active: [2], text: '백엔드 Service에 준비된 Pod가 있는지 봅니다' },
      { active: [3], text: '올바른 Host 헤더로 시험합니다' },
    ],
  },
  'net-layers-cka': {
    nodes: [
      { name: '진입점', sub: 'Gateway/Ingress' },
      { name: 'Service', sub: '가상 IP' },
      { name: 'EndpointSlice', sub: '주소 목록' },
      { name: 'Pod', sub: 'targetPort' },
    ],
    steps: [
      { active: [0], text: '바깥 요청이 진입점에 옵니다' },
      { active: [1], text: 'Service의 가상 IP로 전달됩니다. 이름은 CoreDNS가 풉니다' },
      { active: [2], text: '준비된 Pod 주소를 고릅니다' },
      { active: [3], text: 'Pod의 targetPort에 닿습니다. NetworkPolicy가 거를 수 있습니다' },
    ],
  },
  'node-triage-cka': {
    nodes: [
      { name: 'get·describe', sub: '컨트롤 플레인' },
      { name: 'kubelet', sub: 'status·journal' },
      { name: '런타임', sub: 'containerd' },
      { name: '고치고 확인', sub: 'get nodes -w' },
    ],
    steps: [
      { active: [0], text: 'Conditions와 이벤트를 먼저 읽습니다' },
      { active: [1], text: '노드에 들어가 kubelet 상태와 저널을 봅니다' },
      { active: [2], text: '런타임, 디스크, 메모리를 확인합니다' },
      { active: [3], text: '고친 뒤 재시작하고 Ready를 지켜봅니다' },
    ],
  },
  'no-kubectl-cka': {
    nodes: [
      { name: 'crictl ps -a', sub: '컨테이너 유무' },
      { name: 'crictl logs', sub: '종료 이유' },
      { name: 'kubelet 저널', sub: '생성 실패' },
      { name: '매니페스트', sub: '수정' },
    ],
    steps: [
      { active: [0], text: '컨테이너가 있는지, 계속 Exited인지 봅니다' },
      { active: [1], text: 'Exited가 반복되면 로그를 읽습니다' },
      { active: [2], text: '컨테이너가 아예 없으면 kubelet 저널을 읽습니다' },
      { active: [3], text: '매니페스트를 고치면 kubelet이 다시 띄웁니다' },
    ],
  },
  'log-sidecar-cka': {
    nodes: [
      { name: 'app', sub: '파일에 기록' },
      { name: 'emptyDir', sub: '공유 볼륨' },
      { name: '사이드카', sub: 'tail -F' },
      { name: 'kubectl logs', sub: 'stdout' },
    ],
    steps: [
      { active: [0, 1], text: '앱이 로그를 공유 볼륨의 파일에 씁니다' },
      { active: [1, 2], text: '네이티브 사이드카가 그 파일을 읽습니다' },
      { active: [2, 3], text: 'stdout으로 내보내 kubectl logs로 볼 수 있습니다' },
    ],
  },
  'svc-debug-order-cka': {
    nodes: [
      { name: 'Pod IP', sub: '앱·Pod 네트워크' },
      { name: 'Service IP', sub: 'kube-proxy' },
      { name: '이름', sub: 'DNS' },
    ],
    steps: [
      { active: [0], text: 'Pod IP로 먼저 접속합니다. 실패하면 앱이나 Pod 네트워크입니다' },
      { active: [1], text: 'Pod IP는 되고 Service IP가 안 되면 Service나 kube-proxy입니다' },
      { active: [2], text: 'Service IP는 되고 이름이 안 되면 DNS입니다' },
    ],
  },
  'evidence-order-cka': {
    nodes: [
      { name: 'get', sub: '상태' },
      { name: 'describe', sub: '조건' },
      { name: '이벤트', sub: '기록' },
      { name: '로그', sub: '원인' },
    ],
    steps: [
      { active: [0], text: 'get으로 어느 객체가 이상한지 봅니다' },
      { active: [1], text: 'describe로 조건과 메시지를 읽습니다' },
      { active: [2], text: '이벤트에서 무슨 일이 있었는지 봅니다' },
      { active: [3], text: '컨테이너가 시작했다면 로그를 봅니다' },
    ],
  },
  'time-plan-cka': {
    nodes: [
      { name: '1차', sub: '약 80분' },
      { name: '2차', sub: '약 30분' },
      { name: '최종 점검', sub: '약 10분' },
    ],
    steps: [
      { active: [0], text: '확실히 아는 과제를 모두 끝냅니다' },
      { active: [1], text: '건너뛴 과제로 돌아갑니다. 배점 큰 것부터입니다' },
      { active: [2], text: '이름, 네임스페이스, 파일을 다시 확인합니다' },
    ],
  },
  'pvc-match-cka': {
    nodes: [
      { name: '클래스', sub: 'storageClassName' },
      { name: '접근 모드', sub: 'accessModes' },
      { name: '크기', sub: 'PV ≥ 요청' },
      { name: 'Bound', sub: '1:1' },
    ],
    steps: [
      { active: [0], text: '클래스가 같아야 합니다' },
      { active: [1], text: '요청한 접근 모드를 PV가 제공해야 합니다' },
      { active: [2], text: 'PV는 요청보다 클 수는 있어도 작을 수는 없습니다' },
      { active: [3], text: '모두 맞으면 바인딩됩니다' },
    ],
  },
  'solving-order-cka': {
    nodes: [
      { name: '명령 하나 과제', sub: 'drain·HPA' },
      { name: 'YAML 과제', sub: '정책·라우트' },
      { name: '노드 복구', sub: 'SSH' },
    ],
    steps: [
      { active: [0], text: '명령 하나로 끝나는 과제부터 합니다' },
      { active: [1], text: '머리가 맑을 때 YAML 과제를 풉니다' },
      { active: [2], text: 'SSH가 필요한 복구는 끊기지 않는 시간에 둡니다' },
    ],
  },
  'mock-review-cka': {
    nodes: [
      { name: '17과제', sub: '2시간' },
      { name: '확인 명령', sub: '채점' },
      { name: '실패 정리', sub: '한 줄씩' },
      { name: '이틀 뒤', sub: '다시 풀기' },
    ],
    steps: [
      { active: [0], text: '타이머를 켜고 멈추지 않습니다' },
      { active: [1], text: '기억이 아니라 확인 명령으로 채점합니다' },
      { active: [2], text: '실패마다 증상, 확인 명령, 해결책을 적습니다' },
      { active: [3], text: '깨끗한 클러스터에서 실패한 과제만 다시 풉니다' },
    ],
  },
  'exam-routine-cka': {
    nodes: [
      { name: '과제 읽기', sub: '호스트 확인' },
      { name: 'ssh', sub: '접속' },
      { name: '변경', sub: '하나씩' },
      { name: '확인', sub: '명령' },
      { name: 'exit', sub: '다음 과제' },
    ],
    steps: [
      { active: [0], text: '과제를 끝까지 읽고 호스트를 적습니다' },
      { active: [1], text: 'ssh로 접속하고 컨텍스트를 확인합니다' },
      { active: [2], text: '요구한 변경만 합니다' },
      { active: [3], text: '요구사항이 드러나는 명령으로 확인합니다' },
      { active: [4], text: 'exit하고 다음 과제로 갑니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'components-cka': {
    boxes: [
      { name: 'kube-apiserver', sub: 'API 앞단' },
      { name: 'etcd', sub: '저장소' },
      { name: 'kube-scheduler', sub: '노드 배정' },
      { name: 'controller-manager', sub: '상태 유지' },
      { name: 'kubelet', sub: '노드 에이전트' },
    ],
    options: [
      { label: 'API 서버 멈춤', on: [0], note: 'kubectl이 동작하지 않습니다. 실행 중인 컨테이너는 계속 돕니다' },
      { label: 'etcd 멈춤', on: [0, 1], note: 'API 서버가 상태를 읽고 쓸 수 없습니다' },
      { label: '스케줄러 멈춤', on: [2], note: '새 Pod가 Pending에 머뭅니다' },
      { label: '컨트롤러 멈춤', on: [3], note: '줄어든 복제본이 채워지지 않습니다' },
      { label: 'kubelet 멈춤', on: [4], note: '그 노드의 컨테이너를 띄우고 지켜보지 못합니다' },
    ],
  },
  'request-stages-cka': {
    boxes: [
      { name: '인증', sub: '누구인가' },
      { name: '인가', sub: '해도 되는가' },
      { name: '어드미션', sub: '바꾸거나 거부' },
      { name: '검증·저장', sub: '형식 확인' },
    ],
    options: [
      { label: 'Unauthorized', on: [0], note: '누가 호출했는지 확인하지 못했습니다' },
      { label: 'Forbidden', on: [1], note: '사용자는 알지만 권한이 없습니다' },
      { label: '웹훅·쿼터 오류', on: [2], note: '어드미션 단계에서 거부됐습니다' },
      { label: 'Invalid', on: [3], note: '객체 형식이 잘못됐습니다. 필드 경로를 봅니다' },
    ],
  },
  'cri-cni-csi-cka': {
    boxes: [
      { name: 'CRI', sub: '컨테이너 실행' },
      { name: 'CNI', sub: 'Pod 네트워크' },
      { name: 'CSI', sub: '스토리지' },
    ],
    options: [
      { label: '컨테이너가 안 뜸', on: [0], note: 'containerd나 CRI-O 소켓과 런타임 상태를 봅니다' },
      { label: '노드 NotReady', on: [1], note: '/etc/cni/net.d에 설정이 있는지 봅니다' },
      { label: '볼륨 드라이버', on: [2], note: 'kubectl get csidrivers,csinodes로 확인합니다' },
    ],
  },
  'etcd-topology-cka': {
    boxes: [
      { name: '컨트롤 플레인', sub: 'API 서버 등' },
      { name: 'etcd', sub: '같은 노드' },
      { name: 'etcd 전용 호스트', sub: '별도 3대' },
    ],
    options: [
      { label: '스택형', on: [0, 1], note: 'kubeadm 기본. 최소 3대. 노드 하나를 잃으면 API 서버와 etcd 멤버를 함께 잃습니다' },
      { label: '외부 etcd', on: [0, 2], note: '장애가 분리되지만 컨트롤 플레인 3대에 etcd 3대가 더 필요합니다' },
    ],
  },
  'forbidden-parts-cka': {
    boxes: [
      { name: 'subjects', sub: '누가' },
      { name: 'verbs', sub: '무엇을' },
      { name: 'resources', sub: '어디에' },
      { name: 'apiGroups', sub: '어느 그룹' },
    ],
    options: [
      { label: '사용자 이름', on: [0], note: '바인딩의 subjects에 넣습니다' },
      { label: 'list', on: [1], note: 'Role의 verbs에 넣습니다' },
      { label: 'deployments', on: [2], note: 'Role의 resources에 넣습니다' },
      { label: 'apps', on: [3], note: 'Role의 apiGroups에 넣습니다. 코어 그룹은 빈 문자열입니다' },
    ],
  },
  'first-check-cka': {
    boxes: [
      { name: 'API 서버·etcd', sub: 'manifests' },
      { name: '스케줄러', sub: '노드 배정' },
      { name: '컨트롤러', sub: '복제본' },
      { name: 'CNI', sub: '/etc/cni/net.d' },
      { name: 'kubelet', sub: 'systemd' },
    ],
    options: [
      { label: 'kubectl 접속 안 됨', on: [0, 4], note: 'crictl ps -a, 매니페스트, journalctl -u kubelet 순으로 봅니다' },
      { label: 'Pending, 이벤트 없음', on: [1], note: 'kube-scheduler를 봅니다' },
      { label: '복제본이 안 채워짐', on: [2], note: 'kube-controller-manager를 봅니다' },
      { label: '설치 직후 NotReady', on: [3], note: 'CNI 설정이 있는지 봅니다' },
      { label: '운영 중 NotReady', on: [4], note: 'kubelet과 런타임 서비스를 봅니다' },
    ],
  },
  'helm-values-cka': {
    boxes: [
      { name: '차트 values.yaml', sub: '기본값' },
      { name: '-f first.yaml', sub: '첫 파일' },
      { name: '-f second.yaml', sub: '둘째 파일' },
      { name: '--set', sub: '명령줄' },
    ],
    options: [
      { label: '아무것도 안 줌', on: [0], note: '차트의 기본값이 그대로 쓰입니다' },
      { label: '-f 두 개', on: [2], note: '뒤의 파일이 앞의 파일을 덮어씁니다' },
      { label: '--set 추가', on: [3], note: '--set이 가장 우선합니다' },
    ],
  },
  'operator-debug-cka': {
    boxes: [
      { name: 'CRD', sub: '타입 등록' },
      { name: '컨트롤러 Pod', sub: 'Deployment' },
      { name: 'RBAC', sub: 'ServiceAccount' },
      { name: 'status·이벤트', sub: '객체' },
    ],
    options: [
      { label: '타입을 모른다는 오류', on: [0], note: 'kubectl get crd로 CRD가 있는지 봅니다' },
      { label: '객체가 그대로', on: [1], note: '컨트롤러 Pod가 실행 중인지, 로그를 봅니다' },
      { label: '로그에 forbidden', on: [2], note: 'auth can-i로 ServiceAccount 권한을 확인합니다' },
      { label: '진행이 궁금함', on: [3], note: '커스텀 리소스의 status와 이벤트를 읽습니다' },
    ],
  },
  'rollout-strategy-cka': {
    boxes: [
      { name: '이전 Pod', sub: '먼저 유지' },
      { name: '추가 Pod', sub: 'maxSurge' },
      { name: '빠지는 Pod', sub: 'maxUnavailable' },
    ],
    options: [
      { label: '1 / 0', on: [0, 1], note: '하나 더 만든 뒤 이전 것을 내립니다. 용량이 줄지 않습니다' },
      { label: '0 / 1', on: [0, 2], note: '여유 자원 없이 하나씩 내리고 다시 만듭니다' },
      { label: 'Recreate', on: [2], note: '이전 Pod를 모두 내린 뒤 새 Pod를 만듭니다. 두 버전이 겹치지 않습니다' },
    ],
  },
  'probes-cka': {
    boxes: [
      { name: 'startup', sub: '시작 확인' },
      { name: 'liveness', sub: '재시작 판단' },
      { name: 'readiness', sub: '트래픽 판단' },
    ],
    options: [
      { label: '시작이 느린 앱', on: [0], note: '성공하기 전까지 다른 프로브는 기다립니다' },
      { label: '멈춰 버린 프로세스', on: [1], note: '컨테이너를 종료하고 재시작 정책을 적용합니다' },
      { label: '아직 준비 안 됨', on: [2], note: 'Service 엔드포인트에서 뺍니다. 재시작하지 않습니다' },
    ],
  },
  'config-update-cka': {
    boxes: [
      { name: '볼륨 마운트', sub: '파일' },
      { name: 'subPath 마운트', sub: '파일 하나' },
      { name: '환경 변수', sub: '프로세스' },
    ],
    options: [
      { label: '객체를 수정한 뒤', on: [0], note: 'subPath 없는 볼륨의 파일만 결국 갱신됩니다' },
      { label: 'rollout restart', on: [0, 1, 2], note: 'Pod를 다시 만들면 세 방식 모두 새 값을 읽습니다' },
    ],
  },
  'pod-symptoms-cka': {
    boxes: [
      { name: '이미지', sub: '이름·태그·자격 증명' },
      { name: '프로세스', sub: '명령·설정' },
      { name: '참조', sub: 'ConfigMap·Secret' },
      { name: 'readiness', sub: '경로·포트' },
    ],
    options: [
      { label: 'ImagePullBackOff', on: [0], note: '이미지 이름과 태그, imagePullSecrets를 봅니다' },
      { label: 'CrashLoopBackOff', on: [1], note: 'kubectl logs --previous로 왜 끝났는지 봅니다' },
      { label: 'CreateContainerConfigError', on: [2], note: '참조하는 키나 객체가 없습니다' },
      { label: 'Running, Ready 아님', on: [3], note: 'readiness 프로브가 실패하고 있습니다' },
    ],
  },
  'over-limit-cka': {
    boxes: [
      { name: 'CPU limit', sub: '코어' },
      { name: '메모리 limit', sub: '바이트' },
      { name: '노드 여유', sub: 'requests 기준' },
    ],
    options: [
      { label: 'CPU 초과', on: [0], note: '스로틀링됩니다. 죽지 않습니다' },
      { label: '메모리 초과', on: [1], note: 'OOM 종료됩니다. OOMKilled, 종료 코드 137' },
      { label: 'request가 여유보다 큼', on: [2], note: '배치되지 못하고 Pending입니다' },
    ],
  },
  'taint-effect-cka': {
    boxes: [
      { name: '새 Pod', sub: '톨러레이션 없음' },
      { name: '실행 중 Pod', sub: '톨러레이션 없음' },
    ],
    options: [
      { label: 'NoSchedule', on: [1], note: '새 Pod는 배치되지 않고 실행 중인 Pod는 남습니다' },
      { label: 'PreferNoSchedule', on: [0, 1], note: '가능하면 피할 뿐, 새 Pod도 올 수 있습니다' },
      { label: 'NoExecute', on: [], note: '새 Pod는 못 오고 실행 중인 Pod도 축출됩니다' },
    ],
  },
  'hpa-math-cka': {
    boxes: [
      { name: '현재 replica', sub: '3개' },
      { name: '평균 CPU', sub: '측정값' },
      { name: '원하는 replica', sub: '목표 50%' },
    ],
    options: [
      { label: 'CPU 90%', on: [0, 1, 2], note: 'ceil(3 × 90 / 50) = 6개로 늘립니다' },
      { label: 'CPU 52%', on: [0, 1], note: '비율이 1.0에 가까워(tolerance 0.1) 그대로 둡니다' },
      { label: 'CPU 20%', on: [0, 1, 2], note: 'ceil(3 × 20 / 50) = 2개. 축소는 안정화 창(300초)을 거칩니다' },
    ],
  },
  'volume-life-cka': {
    boxes: [
      { name: '컨테이너', sub: '파일시스템' },
      { name: 'Pod', sub: 'emptyDir' },
      { name: '노드', sub: 'hostPath' },
      { name: 'PV', sub: '별도 저장소' },
    ],
    options: [
      { label: '컨테이너 재시작', on: [1, 2, 3], note: '컨테이너 자체 파일만 사라집니다' },
      { label: 'Pod 삭제', on: [2, 3], note: 'emptyDir도 함께 삭제됩니다' },
      { label: '다른 노드로 이동', on: [3], note: 'hostPath의 데이터는 따라가지 않습니다' },
    ],
  },
  'sc-name-cka': {
    boxes: [
      { name: '기본 클래스', sub: '(default)' },
      { name: '지정한 클래스', sub: '이름' },
      { name: '정적 PV', sub: '클래스 없음' },
    ],
    options: [
      { label: '필드 생략', on: [0], note: '기본 클래스를 받습니다' },
      { label: 'storageClassName: fast', on: [1], note: '그 클래스의 프로비저너가 만듭니다' },
      { label: 'storageClassName: ""', on: [2], note: '기본 클래스를 받지 않고 클래스 없는 정적 PV를 요청합니다' },
    ],
  },
  'failed-scheduling-cka': {
    boxes: [
      { name: 'requests', sub: '용량' },
      { name: '테인트', sub: '톨러레이션' },
      { name: '라벨', sub: '어피니티·셀렉터' },
      { name: 'PVC', sub: '바인딩' },
    ],
    options: [
      { label: 'Insufficient cpu', on: [0], note: 'requests를 줄이거나 용량을 확보합니다' },
      { label: 'untolerated taint', on: [1], note: '톨러레이션을 추가하거나 테인트를 지웁니다' },
      { label: 'didn\'t match selector', on: [2], note: '라벨이나 규칙을 고칩니다' },
      { label: 'unbound PVC', on: [3], note: 'PVC를 먼저 해결합니다' },
    ],
  },
  'svc-types-cka': {
    boxes: [
      { name: 'Pod', sub: 'targetPort' },
      { name: 'ClusterIP', sub: '내부 가상 IP' },
      { name: 'NodePort', sub: '노드 포트' },
      { name: '외부 LB', sub: '외부 주소' },
    ],
    options: [
      { label: 'ClusterIP', on: [0, 1], note: '클러스터 안에서만 접근합니다. 기본값입니다' },
      { label: 'NodePort', on: [0, 1, 2], note: '모든 노드의 IP와 30000-32767 포트로 접근합니다' },
      { label: 'LoadBalancer', on: [0, 1, 2, 3], note: '외부 구현이 주소를 줍니다. 없으면 pending입니다' },
    ],
  },
  'dns-names-cka': {
    boxes: [
      { name: 'default', sub: '호출한 네임스페이스' },
      { name: 'prod', sub: '다른 네임스페이스' },
      { name: '외부 DNS', sub: '상위 서버' },
    ],
    options: [
      { label: 'web', on: [0], note: 'search 접미사를 붙여 같은 네임스페이스의 Service만 찾습니다' },
      { label: 'web.prod', on: [1], note: '다른 네임스페이스의 Service를 찾습니다' },
      { label: 'example.com.', on: [2], note: '끝의 점이 search 목록을 건너뛰게 합니다' },
    ],
  },
  'netpol-and-or-cka': {
    boxes: [
      { name: 'team=a 네임스페이스', sub: 'namespaceSelector' },
      { name: 'role=client Pod', sub: 'podSelector' },
    ],
    options: [
      { label: '항목 두 개(OR)', on: [0, 1], note: '둘 중 하나만 맞아도 허용합니다. podSelector 단독은 정책의 네임스페이스만 봅니다' },
      { label: '항목 하나(AND)', on: [0, 1], note: 'team=a 네임스페이스에 있는 role=client Pod만 허용합니다' },
    ],
  },
  'gateway-roles-cka': {
    boxes: [
      { name: 'GatewayClass', sub: '인프라 제공자' },
      { name: 'Gateway', sub: '클러스터 운영자' },
      { name: 'HTTPRoute', sub: '개발자' },
    ],
    options: [
      { label: '어떤 컨트롤러', on: [0], note: '처리할 구현을 고릅니다. 클러스터 범위입니다' },
      { label: '포트·TLS', on: [1], note: '리스너와 연결 허용 범위를 정합니다' },
      { label: '경로·백엔드', on: [2], note: '호스트, 매칭, 필터, 백엔드를 적습니다' },
    ],
  },
  'net-symptoms-cka': {
    boxes: [
      { name: '포트', sub: 'targetPort' },
      { name: '정책', sub: 'NetworkPolicy' },
      { name: 'DNS', sub: 'CoreDNS' },
      { name: '백엔드', sub: 'selector·readiness' },
    ],
    options: [
      { label: 'connection refused', on: [0], note: 'targetPort와 프로세스가 듣는 포트를 봅니다' },
      { label: '특정 클라이언트만 타임아웃', on: [1], note: '양쪽의 NetworkPolicy를 봅니다' },
      { label: 'could not resolve host', on: [2], note: 'CoreDNS와 53 포트 egress를 봅니다' },
      { label: 'EndpointSlice가 빔', on: [3], note: 'selector 라벨과 readiness를 봅니다' },
    ],
  },
  'node-status-cka': {
    boxes: [
      { name: 'kubelet 하트비트', sub: 'Lease·status' },
      { name: 'kubelet 보고', sub: 'Ready 값' },
      { name: '스케줄', sub: 'cordon 표시' },
    ],
    options: [
      { label: 'Unknown', on: [0], note: '컨트롤 플레인이 kubelet의 소식을 받지 못합니다' },
      { label: 'False', on: [1], note: 'kubelet이 스스로 Pod를 돌릴 수 없다고 보고합니다' },
      { label: 'SchedulingDisabled', on: [2], note: '장애가 아니라 누군가 cordon한 것입니다' },
    ],
  },
  'cp-symptoms-cka': {
    boxes: [
      { name: 'API 서버', sub: '6443' },
      { name: 'kube-scheduler', sub: '배정' },
      { name: 'controller-manager', sub: '복제본' },
      { name: 'etcd', sub: '저장소' },
    ],
    options: [
      { label: 'connection refused', on: [0, 3], note: 'API 서버, 그다음 etcd와 kubelet을 봅니다' },
      { label: '이벤트 없는 Pending', on: [1], note: '스케줄러가 돌지 않을 가능성이 큽니다' },
      { label: 'scale해도 Pod 없음', on: [2], note: '컨트롤러 매니저를 봅니다' },
      { label: '요청이 느리거나 타임아웃', on: [3], note: 'etcd를 봅니다' },
    ],
  },
  'logs-or-events-cka': {
    boxes: [
      { name: 'describe·이벤트', sub: '시작 못 함' },
      { name: 'kubectl logs', sub: '시작한 뒤' },
      { name: '종료 코드', sub: 'lastState' },
    ],
    options: [
      { label: 'ImagePullBackOff', on: [0], note: '시작하지 못했으므로 로그가 없습니다. 이벤트를 봅니다' },
      { label: 'CrashLoopBackOff', on: [1, 2], note: '--previous 로그와 종료 코드를 봅니다' },
      { label: 'OOMKilled', on: [2], note: '메모리 limit 초과나 노드 메모리 압박입니다. 137' },
    ],
  },
  'svc-faults-cka': {
    boxes: [
      { name: '셀렉터', sub: '레이블 일치' },
      { name: 'EndpointSlice', sub: '주소' },
      { name: 'targetPort', sub: '컨테이너 포트' },
      { name: '네트워크', sub: '정책·CNI' },
    ],
    options: [
      { label: '엔드포인트 없음', on: [0, 1], note: '셀렉터가 안 맞거나 Ready Pod가 없습니다' },
      { label: 'connection refused', on: [2], note: '앱이 듣는 포트와 targetPort가 다릅니다' },
      { label: '타임아웃', on: [3], note: 'NetworkPolicy나 노드·CNI를 봅니다' },
    ],
  },
  'fix-patterns-cka': {
    boxes: [
      { name: '서비스', sub: 'systemd' },
      { name: '매니페스트', sub: '정적 Pod' },
      { name: '객체', sub: 'kubectl' },
      { name: '컨트롤러', sub: 'Deployment' },
    ],
    options: [
      { label: 'kubelet 중지', on: [0], note: 'systemctl enable --now로 켜고 유지되게 합니다' },
      { label: '잘못된 플래그', on: [1], note: '매니페스트를 고치고 컨테이너 복귀를 기다립니다' },
      { label: '셀렉터 불일치', on: [2], note: 'kubectl set selector나 edit svc를 씁니다' },
      { label: '잘못된 이미지', on: [3], note: 'Pod가 아니라 컨트롤러에 set image를 합니다' },
    ],
  },
  'verify-nochange-cka': {
    boxes: [
      { name: 'API 검증·어드미션', sub: '서버' },
      { name: '현재 객체와 비교', sub: '서버' },
      { name: '저장', sub: 'etcd' },
    ],
    options: [
      { label: 'apply --dry-run=server', on: [0], note: '검증과 어드미션을 거치지만 저장하지 않습니다' },
      { label: 'kubectl diff', on: [1], note: '적용하면 무엇이 바뀌는지 보여 줍니다' },
      { label: 'kubectl apply', on: [0, 2], note: '검증 후 실제로 저장합니다' },
    ],
  },
  'rbac-scope-cka': {
    boxes: [
      { name: 'Role', sub: '네임스페이스' },
      { name: 'ClusterRole', sub: '클러스터' },
      { name: 'RoleBinding', sub: '네임스페이스' },
      { name: 'ClusterRoleBinding', sub: '클러스터' },
    ],
    options: [
      { label: '한 네임스페이스 권한', on: [0, 2], note: 'Role과 RoleBinding을 씁니다' },
      { label: '전체 권한', on: [1, 3], note: 'ClusterRole과 ClusterRoleBinding을 씁니다' },
      { label: 'ClusterRole 재사용', on: [1, 2], note: 'RoleBinding이 참조하면 그 네임스페이스 안에만 적용됩니다' },
    ],
  },
  'verify-traffic-cka': {
    boxes: [
      { name: 'role=api Pod', sub: '허용 대상' },
      { name: '다른 Pod', sub: '거부 대상' },
      { name: 'db:5432', sub: 'Service' },
    ],
    options: [
      { label: 'role=api에서 접속', on: [0, 2], note: '연결되어야 합니다' },
      { label: '라벨 없이 접속', on: [1, 2], note: '타임아웃되어야 합니다. 플러그인이 정책을 적용할 때입니다' },
    ],
  },
  'mock-domains-cka': {
    boxes: [
      { name: '트러블슈팅', sub: '1~5번' },
      { name: '아키텍처', sub: '6~10번' },
      { name: '네트워킹', sub: '11~13번' },
      { name: '워크로드', sub: '14~15번' },
      { name: '스토리지', sub: '16~17번' },
    ],
    options: [
      { label: '먼저 풀 것', on: [1, 2], note: '함정이 많은 6, 8, 10, 13번이 풀이 앞쪽에 있습니다' },
      { label: '배점이 큰 도메인', on: [0, 1], note: '트러블슈팅과 클러스터 아키텍처 과제가 많습니다' },
      { label: '명령 한두 줄', on: [3, 4], note: '롤백, StorageClass, 확장은 짧게 끝납니다' },
    ],
  },
  'final-domains-cka': {
    boxes: [
      { name: '트러블슈팅', sub: '30%' },
      { name: '아키텍처', sub: '25%' },
      { name: '네트워킹', sub: '20%' },
      { name: '워크로드', sub: '15%' },
      { name: '스토리지', sub: '10%' },
    ],
    options: [
      { label: '가장 큰 두 영역', on: [0, 1], note: '합쳐 55%입니다. 여기부터 점검합니다' },
      { label: '나머지 세 영역', on: [2, 3, 4], note: '네트워킹, 워크로드, 스토리지입니다' },
    ],
  },
};
