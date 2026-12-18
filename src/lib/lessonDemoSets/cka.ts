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
};
