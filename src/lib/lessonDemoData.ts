// 개념별 강의의 움직이는 그림 내용. 이름은 마크다운의 ```demo 블록에 적는 값이다.

export interface Box {
  name: string;
  sub: string;
}

export interface FlowData {
  nodes: Box[];
  /** active: 이 동작에서 강조할 nodes 의 순번. */
  steps: { active: number[]; text: string }[];
}

export interface PickData {
  boxes: Box[];
  /** on: 이 항목을 고르면 살아나는 boxes 의 순번. */
  options: { label: string; on: number[]; note: string }[];
}

export const FLOWS: Record<string, FlowData> = {
  'instance-profile': {
    nodes: [
      { name: 'EC2의 애플리케이션', sub: 'AWS SDK, 저장한 키 없음' },
      { name: 'IMDSv2', sub: '169.254.169.254' },
      { name: 'IAM 역할', sub: '인스턴스 프로파일로 연결' },
      { name: 'S3 버킷', sub: '접근 대상' },
    ],
    steps: [
      { active: [0, 1], text: 'SDK가 PUT으로 IMDSv2 세션 토큰을 먼저 받습니다' },
      { active: [1, 2], text: 'IMDS가 연결된 역할의 임시 자격 증명을 내어 줍니다' },
      { active: [0, 3], text: 'SDK가 그 임시 키로 요청에 서명해 S3를 호출합니다' },
      { active: [0, 1], text: '만료가 가까워지면 SDK가 새 자격 증명을 다시 받습니다' },
    ],
  },
  'assume-role': {
    nodes: [
      { name: '호출자', sub: '계정 A의 사용자 또는 애플리케이션' },
      { name: 'STS', sub: 'AssumeRole' },
      { name: 'Role의 신뢰 정책', sub: '누가 빌릴 수 있는가' },
      { name: 'Role의 권한 정책', sub: '빌린 뒤 무엇을 할 수 있는가' },
    ],
    steps: [
      { active: [0, 1], text: '호출자가 sts:AssumeRole을 요청합니다(자기 계정의 IAM 정책이 허용해야 합니다)' },
      { active: [1, 2], text: 'STS가 신뢰 정책에 이 호출자가 있는지, 조건이 맞는지 확인합니다' },
      { active: [0, 1], text: '통과하면 만료가 있는 키 세 개(AccessKey, Secret, SessionToken)를 돌려줍니다' },
      { active: [0, 3], text: '그 키로 한 요청은 Role의 권한 정책 안에서만 허용됩니다' },
    ],
  },
  'confused-deputy': {
    nodes: [
      { name: '우리 계정', sub: '모니터링용 Role' },
      { name: 'SaaS(대리인)', sub: '여러 고객의 Role을 빌립니다' },
      { name: '다른 고객 X', sub: '우리 Role ARN을 알아냄' },
    ],
    steps: [
      { active: [0, 1], text: '정상: SaaS가 우리 고유 External ID를 붙여 우리 Role을 빌립니다' },
      { active: [1, 2], text: '공격: X가 우리 Role ARN을 자기 화면에 등록합니다' },
      { active: [1, 2], text: 'SaaS는 X의 요청에는 X의 External ID를 붙입니다' },
      { active: [0, 1], text: '신뢰 정책의 External ID와 달라 AssumeRole이 거부됩니다' },
    ],
  },
  'eval-order': {
    nodes: [
      { name: '명시적 Deny', sub: '하나라도 있으면 거부' },
      { name: 'SCP·RCP', sub: '조직의 상한' },
      { name: '자격 증명·리소스 정책', sub: '실제로 허용을 주는 곳' },
      { name: '권한 경계·세션 정책', sub: '범위를 줄이는 필터' },
    ],
    steps: [
      { active: [0], text: '모든 정책에서 Deny를 먼저 찾습니다. 있으면 여기서 끝입니다' },
      { active: [1], text: 'SCP·RCP 범위 밖이면 거부합니다. 이 둘은 권한을 주지 않습니다' },
      { active: [2], text: 'Allow가 있어야 합니다. 교차 계정은 원칙적으로 양쪽 모두 필요합니다' },
      { active: [3], text: '경계와 세션 정책 안에 들면 허용, 벗어나면 거부합니다' },
    ],
  },
  'create-vpc': {
    nodes: [
      { name: 'VPC', sub: '10.0.0.0/16' },
      { name: '서브넷', sub: '10.0.0.0/24, AZ-a' },
      { name: '인터넷 게이트웨이', sub: 'igw-xxx' },
      { name: '라우팅 테이블', sub: '0.0.0.0/0 → igw' },
    ],
    steps: [
      { active: [0], text: '1) create-vpc: 격리된 네트워크가 생깁니다. 아직 어디로도 나가지 못합니다' },
      { active: [0, 1], text: '2) create-subnet: VPC 안에 AZ 하나에 묶인 조각을 만듭니다' },
      { active: [0, 2], text: '3) IGW를 만들어 VPC에 attach합니다. 문만 달린 상태입니다' },
      { active: [2, 3], text: '4) 라우팅 테이블에 0.0.0.0/0 → igw 경로를 넣습니다' },
      { active: [1, 3], text: '5) 서브넷을 이 라우팅 테이블에 연결하면 비로소 Public 서브넷이 됩니다' },
    ],
  },
  'nat-path': {
    nodes: [
      { name: '프라이빗 EC2', sub: '10.0.10.5' },
      { name: 'NAT Gateway', sub: '퍼블릭 서브넷, EIP 보유' },
      { name: '인터넷 게이트웨이', sub: '0.0.0.0/0 → igw' },
      { name: '외부 API', sub: '인터넷' },
    ],
    steps: [
      { active: [0, 1], text: '프라이빗 서브넷의 라우팅 테이블이 0.0.0.0/0을 NAT GW로 보냅니다' },
      { active: [1, 2], text: 'NAT GW가 출발지 주소를 자기 EIP로 바꿔 IGW로 내보냅니다' },
      { active: [2, 3], text: '패킷이 인터넷을 지나 외부 API에 닿습니다' },
      { active: [3, 1, 0], text: '응답은 NAT GW의 연결 기록을 따라 같은 길로 돌아옵니다. 밖에서 먼저 거는 요청은 막힙니다' },
    ],
  },
  'ssm-flow': {
    nodes: [
      { name: 'SSM Agent', sub: '프라이빗 EC2 안' },
      { name: 'SSM 엔드포인트', sub: 'HTTPS 443' },
      { name: '운영자', sub: 'IAM 인증, 콘솔 또는 CLI' },
      { name: '인바운드 22', sub: '열지 않아도 됨' },
    ],
    steps: [
      { active: [0, 1], text: '에이전트가 먼저 바깥쪽으로 HTTPS 연결을 걸어 대기합니다' },
      { active: [2, 1], text: '운영자가 IAM 권한으로 세션을 요청합니다' },
      { active: [0, 1, 2], text: '이미 열려 있는 그 연결 위에 양방향 채널이 만들어집니다' },
      { active: [3], text: '들어오는 포트가 없으니 SSH 키도 22번 포트도 필요 없습니다' },
    ],
  },
  'fw-order': {
    nodes: [
      { name: '들어오는 패킷', sub: '인터넷 또는 다른 인스턴스' },
      { name: 'NACL', sub: '서브넷 경계, stateless' },
      { name: '보안 그룹', sub: 'ENI 경계, stateful' },
      { name: 'EC2', sub: '인스턴스' },
    ],
    steps: [
      { active: [0, 1], text: '패킷이 서브넷에 들어오면 NACL이 먼저 규칙을 번호 순서대로 봅니다' },
      { active: [1, 2], text: 'NACL을 통과하면 ENI 경계의 보안 그룹이 허용 규칙을 확인합니다' },
      { active: [2, 3], text: '둘 다 허용해야 EC2에 닿습니다. 하나라도 거부하면 패킷이 떨어집니다' },
      { active: [3, 2, 1], text: '나가는 패킷은 역순입니다. SG는 응답을 자동 통과시키지만 NACL은 응답 규칙도 필요합니다' },
    ],
  },
  'nacl-reply': {
    nodes: [
      { name: '클라이언트 요청', sub: '목적지 443' },
      { name: 'NACL inbound', sub: '443 허용' },
      { name: '서버 응답', sub: '임시 포트 32768~' },
      { name: 'NACL outbound', sub: '임시 포트 허용이 있어야' },
    ],
    steps: [
      { active: [0, 1], text: '요청은 inbound 443 허용 규칙을 통과합니다' },
      { active: [2], text: '서버는 요청이 온 포트가 아니라 임시(ephemeral) 포트로 응답을 보냅니다' },
      { active: [2, 3], text: 'NACL은 stateless라 이 응답도 outbound 규칙으로 따로 허용해야 합니다' },
      { active: [3], text: '표준은 임시 포트 1024-65535를 모두 허용하는 것입니다. 빠뜨리면 응답이 나가지 못합니다' },
    ],
  },
  'db-to-s3': {
    nodes: [
      { name: 'DB 서브넷 인스턴스', sub: 'S3에 백업을 쓰려는 패킷' },
      { name: 'local 라우팅', sub: 'VPC 안에서만 유효' },
      { name: 'Gateway Endpoint', sub: 'S3 prefix list' },
      { name: 'S3', sub: 'AWS 백본 안' },
    ],
    steps: [
      { active: [0, 1], text: '목적지가 VPC 밖이라 local 경로로는 갈 수 없습니다' },
      { active: [0], text: 'IGW로 보내면 인터넷에 노출됩니다. DB 서브넷에는 그 경로를 두지 않습니다' },
      { active: [0], text: 'NAT GW로 보내면 나가고 돌아오는 데이터에 처리 비용이 붙습니다' },
      { active: [0, 2, 3], text: 'S3 prefix list를 Gateway Endpoint로 보내면 인터넷 없이 백본으로 직행합니다. 무료입니다' },
    ],
  },
  'trace-5': {
    nodes: [
      { name: '1. 라우팅 테이블', sub: '목적지 경로가 있는가' },
      { name: '2. Public IP·NAT', sub: '주소 변환이 되는가' },
      { name: '3. NACL', sub: '서브넷 규칙, 임시 포트' },
      { name: '4. 보안 그룹', sub: 'ENI 규칙' },
      { name: '5. OS 방화벽·앱', sub: 'listen 포트, DNS' },
    ],
    steps: [
      { active: [0], text: '경로가 없으면 패킷은 블랙홀로 갑니다. 가장 먼저 봅니다' },
      { active: [1], text: '밖으로 나갈 주소가 있는지, NAT가 붙어 있는지 확인합니다' },
      { active: [2], text: 'stateless라서 들어오는 방향과 응답 방향, 임시 포트까지 봅니다' },
      { active: [3], text: '인스턴스 단위 허용 규칙과 SG 참조를 확인합니다' },
      { active: [4], text: '여기까지 모두 맞는데도 안 되면 인스턴스 안의 방화벽과 앱을 봅니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'iam-entities': {
    boxes: [
      { name: 'User', sub: '사람·앱의 영구 신원' },
      { name: 'Group', sub: 'User 묶음' },
      { name: 'Role', sub: '잠시 빌리는 신원' },
      { name: 'Policy', sub: '권한을 적은 JSON' },
    ],
    options: [
      { label: 'User', on: [0, 1, 3], note: 'User는 Group에 속할 수 있고 Policy를 직접 붙일 수도 있습니다. 비밀번호와 Access Key는 오래 갑니다.' },
      { label: 'Group', on: [0, 1, 3], note: 'Group은 User를 담는 통입니다. 로그인할 수 없고, Group 안에 Group을 넣을 수 없습니다.' },
      { label: 'Role', on: [2, 3], note: 'Role은 EC2·Lambda·다른 계정·IdP가 STS로 빌려 임시 자격 증명을 받습니다.' },
      { label: 'Policy', on: [0, 1, 2, 3], note: 'Policy는 User·Group·Role에 붙어 무엇을 할 수 있는지 정합니다.' },
    ],
  },
  boundary: {
    boxes: [
      { name: 's3:GetObject', sub: '읽기' },
      { name: 's3:DeleteObject', sub: '삭제' },
      { name: 'ec2:RunInstances', sub: '서버 생성' },
      { name: 'iam:CreateUser', sub: '사용자 생성' },
    ],
    options: [
      { label: '정책이 준 것', on: [0, 1, 2], note: 'Identity Policy가 S3 읽기·삭제와 EC2 생성을 허용했습니다.' },
      { label: '경계가 허용', on: [0, 3], note: 'Permissions Boundary는 S3 읽기와 IAM 사용자 생성까지를 상한으로 둡니다.' },
      { label: '실제 권한', on: [0], note: '둘의 교집합인 S3 읽기만 됩니다. 경계에만 있는 권한은 생기지 않습니다.' },
    ],
  },
  'org-tree': {
    boxes: [
      { name: 'Management 계정', sub: '조직 관리·결제' },
      { name: 'Security OU', sub: 'Log Archive, Audit' },
      { name: 'Prod OU', sub: '운영 워크로드' },
      { name: 'Sandbox OU', sub: '자유 실험' },
    ],
    options: [
      { label: 'Root에 SCP', on: [1, 2, 3], note: 'Root에 붙인 SCP는 아래 모든 OU와 계정에 상속됩니다. Management 계정에는 적용되지 않습니다.' },
      { label: 'Prod OU에 SCP', on: [2], note: 'Prod OU에 붙인 SCP는 그 아래 계정에만 적용됩니다.' },
      { label: 'Sandbox OU에 SCP', on: [3], note: '실험 계정에만 리전·비용 제한을 걸 수 있습니다.' },
    ],
  },
  controls: {
    boxes: [
      { name: '요청 전 템플릿', sub: 'CloudFormation' },
      { name: 'API 호출', sub: '계정 안의 작업' },
      { name: '만들어진 리소스', sub: '설정 상태' },
    ],
    options: [
      { label: 'Proactive', on: [0], note: 'Proactive: CloudFormation Hook이 만들기 전에 템플릿을 검사합니다.' },
      { label: 'Preventive', on: [1], note: 'Preventive: SCP 등이 위반하는 API 호출을 막습니다.' },
      { label: 'Detective', on: [2], note: 'Detective: Config Rule이 이미 만든 리소스의 위반을 찾아 알립니다.' },
    ],
  },
  'ram-share': {
    boxes: [
      { name: '서브넷 소유', sub: '네트워킹 계정' },
      { name: '라우팅·NACL', sub: '네트워크 설정' },
      { name: 'EC2·ENI 생성', sub: '서브넷 안의 리소스' },
      { name: 'NAT·TGW 비용', sub: '공용 인프라' },
    ],
    options: [
      { label: '네트워킹 계정', on: [0, 1, 3], note: '서브넷을 RAM으로 공유합니다. 라우팅과 NACL은 계속 이 계정이 관리합니다.' },
      { label: '워크로드 계정', on: [2], note: '공유받은 서브넷에 EC2와 ENI를 만들 수 있지만, 서브넷 설정은 바꾸지 못합니다.' },
    ],
  },
  'week1-map': {
    boxes: [
      { name: '리전·AZ·엣지', sub: '어디에 두는가' },
      { name: 'IAM', sub: '누가 무엇을 하는가' },
      { name: 'Organizations', sub: '계정을 어떻게 묶는가' },
      { name: '공동 책임', sub: '누가 챙기는가' },
    ],
    options: [
      { label: '1일차', on: [0, 3], note: '리전 > AZ > 데이터센터, 그리고 AWS와 고객의 책임 경계를 봤습니다.' },
      { label: '2·3일차', on: [1], note: 'User·Group·Role·Policy, STS, 신뢰 정책, Permissions Boundary를 봤습니다.' },
      { label: '4일차', on: [2], note: 'OU, SCP, Control Tower, RAM, StackSets를 봤습니다.' },
      { label: '함께 쓰면', on: [0, 1, 2], note: '어느 계정의 어느 리전 리소스에, 누가 무엇을 할 수 있는가를 묻는 문제가 나옵니다.' },
    ],
  },
  'public-check': {
    boxes: [
      { name: '라우팅 테이블', sub: '0.0.0.0/0 → IGW' },
      { name: 'Public IP', sub: '또는 EIP' },
      { name: 'SG·NACL', sub: '트래픽 허용' },
      { name: '인터넷과 통신', sub: '세 가지가 모두 있어야' },
    ],
    options: [
      { label: '셋 모두 있음', on: [0, 1, 2, 3], note: '세 조건이 모두 맞아 외부와 통신합니다.' },
      { label: 'IGW 경로 없음', on: [1, 2], note: '패킷이 나갈 길이 없습니다. 가장 먼저 의심할 곳입니다.' },
      { label: 'Public IP 없음', on: [0, 2], note: '길은 있지만 인터넷에서 이 인스턴스를 가리킬 주소가 없습니다.' },
      { label: 'SG가 막음', on: [0, 1], note: '길과 주소가 있어도 보안 그룹이 막으면 통신하지 못합니다.' },
    ],
  },
  'prefix-match': {
    boxes: [
      { name: '10.0.0.0/8', sub: '→ Transit Gateway' },
      { name: '10.0.5.0/24', sub: '→ NAT Gateway' },
      { name: '0.0.0.0/0', sub: '→ 인터넷 게이트웨이' },
    ],
    options: [
      { label: '목적지 10.0.5.9', on: [1], note: '세 경로 중 /8, /24, /0이 모두 맞지만 가장 긴 prefix인 /24가 이깁니다.' },
      { label: '목적지 10.2.3.4', on: [0], note: '/8과 /0이 맞고, 더 긴 /8이 이깁니다.' },
      { label: '목적지 8.8.8.8', on: [2], note: '기본 경로 /0만 맞으므로 IGW로 나갑니다.' },
    ],
  },
  'nat-az': {
    boxes: [
      { name: 'AZ-a 프라이빗', sub: '앱 서버' },
      { name: 'AZ-b 프라이빗', sub: '앱 서버' },
      { name: 'AZ-a NAT GW', sub: '퍼블릭 서브넷' },
      { name: 'AZ-b NAT GW', sub: '퍼블릭 서브넷' },
    ],
    options: [
      { label: 'AZ마다 NAT GW', on: [0, 1, 2, 3], note: '각 AZ가 자기 NAT GW를 씁니다. AZ-a가 죽어도 AZ-b의 outbound는 유지됩니다.' },
      { label: 'NAT GW 하나 (AZ-a)', on: [0, 1, 2], note: '비용은 줄지만 AZ-a가 죽으면 AZ-b 프라이빗까지 outbound가 막히고, AZ를 건너는 트래픽 비용도 듭니다.' },
    ],
  },
  'access-compare': {
    boxes: [
      { name: '22번 포트 열기', sub: '인바운드 SSH' },
      { name: 'SSH 키 관리', sub: '운영자 부담' },
      { name: '자동 감사 기록', sub: 'CloudTrail, CloudWatch Logs' },
      { name: '프라이빗에 직접 접근', sub: 'Bastion 없이' },
    ],
    options: [
      { label: 'Bastion + SSH', on: [0, 1], note: '22번 포트와 영구 키 관리가 필요하고, Bastion 자체가 공격 대상이 됩니다.' },
      { label: 'Session Manager', on: [2, 3], note: '포트도 키도 필요 없고 감사 기록이 자동으로 남습니다. 시험의 가장 안전한 접근 방법입니다.' },
      { label: 'EIC Endpoint', on: [3], note: 'Bastion 없이 프라이빗 인스턴스에 SSH 도구로 접근합니다. IAM으로 통제합니다.' },
    ],
  },
  'sg-chain': {
    boxes: [
      { name: '인터넷', sub: '0.0.0.0/0' },
      { name: 'ALB SG', sub: '443 허용' },
      { name: 'App SG', sub: '8080, ALB SG에서만' },
      { name: 'DB SG', sub: '5432, App SG에서만' },
    ],
    options: [
      { label: '인터넷 → ALB', on: [0, 1], note: '인터넷에서는 ALB의 443만 열려 있습니다.' },
      { label: 'ALB → App', on: [1, 2], note: 'App SG는 IP가 아니라 ALB SG에 속한 ENI를 source로 허용합니다.' },
      { label: 'App → DB', on: [2, 3], note: 'DB SG는 App SG에 속한 인스턴스만 5432로 받습니다.' },
      { label: '인터넷 → DB', on: [0], note: '허용 규칙이 없어서 닿지 못합니다. SG는 허용만 적기 때문에 나머지는 기본 거부입니다.' },
    ],
  },
  'sg-vs-nacl': {
    boxes: [
      { name: 'ENI 단위', sub: '변경 영향이 작음' },
      { name: '서브넷 단위', sub: '변경 영향이 큼' },
      { name: '응답 자동 허용', sub: 'stateful' },
      { name: 'Deny 규칙', sub: '특정 IP 차단 가능' },
    ],
    options: [
      { label: '보안 그룹', on: [0, 2], note: '인스턴스 단위로 걸고, 허용 규칙만 적고, 응답은 자동 통과합니다. 보안 규칙의 중심입니다.' },
      { label: 'NACL', on: [1, 3], note: '서브넷 전체에 걸리고 Deny가 됩니다. 의심 IP 대역 차단 같은 광역 정책에 씁니다.' },
    ],
  },
  'peering-mesh': {
    boxes: [
      { name: 'VPC A', sub: '10.0.0.0/16' },
      { name: 'VPC B', sub: '10.1.0.0/16' },
      { name: 'VPC C', sub: '10.2.0.0/16' },
    ],
    options: [
      { label: 'A와 B 피어링', on: [0, 1], note: '두 VPC가 서로의 라우팅 테이블에 pcx 경로를 넣으면 통신합니다. CIDR이 겹치면 안 됩니다.' },
      { label: 'B와 C 피어링', on: [1, 2], note: 'B와 C도 따로 연결해야 합니다.' },
      { label: 'A에서 C로', on: [0], note: 'A와 C 사이에는 피어링이 없습니다. 피어링은 전이되지 않아서 B를 거쳐 가지 못합니다.' },
    ],
  },
  'tgw-domains': {
    boxes: [
      { name: 'prod VPC', sub: 'prod 라우팅 테이블' },
      { name: 'dev VPC', sub: 'dev 라우팅 테이블' },
      { name: '공용 서비스 VPC', sub: 'AD, 로그 수집' },
      { name: '온프레미스', sub: 'VPN 또는 DX' },
    ],
    options: [
      { label: 'prod ↔ dev', on: [0], note: '두 attachment가 서로 다른 라우팅 테이블에 있어 서로 가는 경로가 없습니다. 자동으로 차단됩니다.' },
      { label: 'prod → 공용', on: [0, 2], note: '공용 VPC는 양쪽 도메인에 경로를 열어 두므로 도구는 공유하면서 워크로드는 격리됩니다.' },
      { label: 'dev → 공용', on: [1, 2], note: 'dev도 같은 공용 VPC를 씁니다.' },
      { label: 'prod → 온프레미스', on: [0, 3], note: 'VPN과 DX도 attachment로 붙어 같은 허브에서 전이 라우팅됩니다.' },
    ],
  },
  'endpoint-pick': {
    boxes: [
      { name: 'S3·DynamoDB', sub: '두 서비스만' },
      { name: '다른 AWS 서비스·SaaS', sub: '100개 이상' },
      { name: '무료', sub: '시간·GB 과금 없음' },
      { name: '라우팅 테이블 경로', sub: 'prefix list' },
      { name: 'ENI와 보안 그룹', sub: 'PrivateLink' },
    ],
    options: [
      { label: 'Gateway Endpoint', on: [0, 2, 3], note: 'S3와 DynamoDB 전용입니다. 라우팅 테이블에 경로를 넣고 무료입니다.' },
      { label: 'Interface Endpoint', on: [1, 4], note: '서브넷에 ENI를 만들어 거의 모든 서비스와 SaaS에 비공개로 닿습니다. 시간당·GB당 과금이고 SG를 붙일 수 있습니다.' },
    ],
  },
  'hybrid-pick': {
    boxes: [
      { name: 'IPsec 암호화', sub: '기본 제공' },
      { name: '빠른 설치', sub: '시간 단위' },
      { name: '일관된 latency', sub: '변동 작음' },
      { name: '대용량', sub: '1~100 Gbps' },
    ],
    options: [
      { label: 'Site-to-Site VPN', on: [0, 1], note: '공용 인터넷 위의 IPsec 터널이라 금방 만들지만 latency가 흔들리고 터널당 약 1.25 Gbps입니다.' },
      { label: 'Direct Connect', on: [2, 3], note: '물리 전용선이라 안정적이고 큽니다. 대신 설치에 주~월 단위가 걸리고 암호화는 별도입니다.' },
      { label: 'DX + VPN 백업', on: [0, 1, 2, 3], note: '평소엔 DX를 쓰고 장애 때 VPN으로 넘어가는 하이브리드 표준 구성입니다.' },
    ],
  },
  'conn-pick': {
    boxes: [
      { name: 'Peering', sub: '1:1' },
      { name: 'Transit Gateway', sub: '허브' },
      { name: 'Gateway Endpoint', sub: 'S3, DynamoDB' },
      { name: 'Interface Endpoint', sub: 'PrivateLink' },
      { name: 'Site-to-Site VPN', sub: 'IPsec' },
      { name: 'Direct Connect', sub: '전용선' },
    ],
    options: [
      { label: 'VPC 2개 직접 연결', on: [0], note: '두세 개면 Peering이 단순하고 무료입니다.' },
      { label: '다수 VPC와 온프레미스', on: [1], note: '허브-스포크와 전이 라우팅은 Transit Gateway입니다.' },
      { label: 'S3 비공개 접근', on: [2], note: '무료인 Gateway Endpoint를 먼저 떠올립니다.' },
      { label: 'SaaS 비공개 접근', on: [3], note: '다른 AWS 서비스와 SaaS는 PrivateLink입니다.' },
      { label: '빠른 온프레미스 연결', on: [4], note: '며칠이 아니라 몇 시간 안에 쓰려면 VPN입니다.' },
      { label: '대용량·저지연 하이브리드', on: [5], note: '일관된 대역과 지연이 핵심이면 Direct Connect입니다.' },
    ],
  },
  'week2-axes': {
    boxes: [
      { name: '라우팅 축', sub: '어디로 보낼까' },
      { name: '방화벽 축', sub: '통과시킬까' },
      { name: 'IGW·NAT·VGW·TGW', sub: '목적지 후보' },
      { name: 'SG·NACL', sub: '정책 엔진' },
    ],
    options: [
      { label: '패킷이 아예 안 나감', on: [0, 2], note: '보통 라우팅 경로 누락입니다. 라우팅 테이블과 게이트웨이를 봅니다.' },
      { label: '응답이 안 돌아옴', on: [1, 3], note: '보통 방화벽입니다. NACL이 stateless라 응답 방향이 열려 있는지 봅니다.' },
      { label: 'Endpoint', on: [0, 1], note: '라우팅 쪽으로는 AWS 서비스로 직행하는 경로이고, 방화벽 쪽으로는 Endpoint Policy가 걸립니다.' },
    ],
  },
};
