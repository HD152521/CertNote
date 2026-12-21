import * as cka from './lessonDemoSets/cka';
import * as ckad from './lessonDemoSets/ckad';
import * as cks from './lessonDemoSets/cks';
import * as deaC01 from './lessonDemoSets/dea-c01';
import * as dopC02 from './lessonDemoSets/dop-c02';
import * as dvaC02 from './lessonDemoSets/dva-c02';
import * as linuxMaster1 from './lessonDemoSets/linux-master-1';
import * as linuxMaster2 from './lessonDemoSets/linux-master-2';
import * as mlaC01 from './lessonDemoSets/mla-c01';
import * as mlsC01 from './lessonDemoSets/mls-c01';
import * as sapC02 from './lessonDemoSets/sap-c02';
import * as scsC03 from './lessonDemoSets/scs-c03';
import * as soaC02 from './lessonDemoSets/soa-c02';
import * as sqld from './lessonDemoSets/sqld';
import * as ccarF from './lessonDemoSets/ccar-f';
import * as ccarP from './lessonDemoSets/ccar-p';
import * as clfC02 from './lessonDemoSets/clf-c02';
import * as aifC01 from './lessonDemoSets/aif-c01';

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

const SAA_FLOWS: Record<string, FlowData> = {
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
  'nitro-io': {
    nodes: [
      { name: '게스트 VM', sub: '내 EC2 인스턴스' },
      { name: 'Nitro Card', sub: '네트워크·EBS I/O 전용 칩' },
      { name: '물리 하드웨어', sub: 'NIC, 스토리지' },
      { name: 'KVM 마이크로 하이퍼바이저', sub: '메모리 보호, vCPU 스케줄링만' },
    ],
    steps: [
      { active: [0, 2], text: '예전 Xen에서는 I/O마다 소프트웨어 하이퍼바이저(Dom0)가 끼어 CPU를 5~30% 썼습니다' },
      { active: [0, 1], text: 'Nitro는 네트워크와 EBS I/O를 전용 하드웨어 칩이 직접 처리합니다' },
      { active: [1, 2], text: 'VM의 CPU는 I/O 처리에서 풀려나 오버헤드가 거의 0에 가까워집니다' },
      { active: [0, 3], text: '남은 하이퍼바이저는 아주 작아서 공격 면적이 작고 검증이 쉽습니다' },
    ],
  },
  'spot-timeline': {
    nodes: [
      { name: 'AWS 용량 회수 결정', sub: 'On-Demand 수요 증가' },
      { name: '2분 전 통지', sub: 'IMDS 폴링 + EventBridge' },
      { name: '내 인스턴스', sub: '체크포인트, 메시지 반환, 드레인' },
      { name: '회수', sub: 'T-0, 인스턴스 종료' },
    ],
    steps: [
      { active: [0], text: 'AWS가 그 용량이 필요해지면 회수를 결정합니다. 종료 권한은 AWS에 있습니다' },
      { active: [0, 1], text: '회수 2분 전에 IMDS의 spot/termination-time과 EventBridge 이벤트로 알립니다' },
      { active: [1, 2], text: '인스턴스는 2분 안에 작업을 S3에 저장하고 SQS 메시지를 돌려보내고 드레인합니다' },
      { active: [2, 3], text: '2분 뒤 회수됩니다. 2분 안에 못 끝나는 일은 애초에 Spot에 올리지 않습니다' },
    ],
  },
  'imds-v2': {
    nodes: [
      { name: 'SSRF 공격자', sub: '보통 GET만 보낼 수 있음' },
      { name: 'IMDSv2', sub: '169.254.169.254' },
      { name: '세션 토큰', sub: 'PUT으로만 발급' },
      { name: 'IAM 임시 자격 증명', sub: '지키려는 대상' },
    ],
    steps: [
      { active: [0, 1], text: 'IMDSv1은 GET 한 번으로 자격 증명을 내어 줘서 Capital One 사고가 났습니다' },
      { active: [1, 2], text: 'IMDSv2는 먼저 PUT으로 토큰을 받아야 합니다. SSRF 공격자는 보통 PUT을 못 보냅니다' },
      { active: [0, 1], text: '토큰 없이 요청하면 401로 거부됩니다' },
      { active: [2, 3], text: '정상 SDK는 토큰을 헤더에 담아 자격 증명을 받습니다. TTL이 1이라 라우터를 넘어가면 응답도 닿지 않습니다' },
    ],
  },
  'snapshot-chain': {
    nodes: [
      { name: 'snap-001', sub: '전체 복사 A B C D E' },
      { name: 'snap-002', sub: 'B, E만 변경 저장' },
      { name: 'snap-003', sub: 'C만 변경 저장' },
      { name: '복원', sub: 'snap-003 하나로' },
    ],
    steps: [
      { active: [0], text: '첫 스냅샷은 볼륨 전체를 복사합니다' },
      { active: [0, 1], text: '두 번째부터는 바뀐 블록(B와 E)만 저장합니다' },
      { active: [1, 2], text: '세 번째도 바뀐 블록(C)만 저장해서 용량이 적게 듭니다' },
      { active: [0, 1, 2, 3], text: 'snap-003 하나만 골라도 AWS가 이전 스냅샷의 블록을 모아 전체를 복원합니다. 가운데 것을 지워도 안전합니다' },
    ],
  },
  'glb-chain': {
    nodes: [
      { name: '앱 VPC', sub: '검사받을 트래픽' },
      { name: 'GWLB 엔드포인트', sub: '앱 VPC 안' },
      { name: '보안 VPC의 GWLB', sub: 'GENEVE로 캡슐화' },
      { name: '방화벽 어플라이언스', sub: 'IDS/IPS, DPI' },
    ],
    steps: [
      { active: [0, 1], text: '라우팅이 앱 VPC의 트래픽을 GWLB 엔드포인트로 보냅니다' },
      { active: [1, 2], text: 'GWLB가 GENEVE 터널로 패킷을 감싸 어플라이언스에 전달합니다' },
      { active: [2, 3], text: '어플라이언스가 검사하고 통과시킨 패킷을 GWLB로 되돌립니다' },
      { active: [3, 2, 1, 0], text: '원래 경로로 전달됩니다. 클라이언트와 서버는 어플라이언스가 있는 줄 모릅니다' },
    ],
  },
  'health-check': {
    nodes: [
      { name: 'ELB', sub: '주기적으로 호출(기본 30초)' },
      { name: '타겟 인스턴스', sub: 'HTTP 200이면 정상' },
      { name: '트래픽 분배', sub: '정상 타겟에만' },
      { name: '자동 복구', sub: '연속 성공 시 복귀' },
    ],
    steps: [
      { active: [0, 1], text: 'ELB가 주기적으로 타겟의 엔드포인트를 호출합니다. 제한 시간 안에 응답이 없으면 실패입니다(기본값은 설정에 따라 다릅니다)' },
      { active: [1], text: '설정한 횟수만큼 연속 실패하면 Unhealthy가 됩니다(ALB 기본 2회)' },
      { active: [2], text: 'Unhealthy 타겟은 분배 대상에서 빠지고 정상 타겟만 요청을 받습니다' },
      { active: [1, 3], text: '설정한 횟수만큼 연속 성공하면 다시 Healthy가 되어 자동으로 복귀합니다' },
    ],
  },
  lifecycle: {
    nodes: [
      { name: 'Pending', sub: '인스턴스 시작 중' },
      { name: 'Pending:Wait', sub: '시작 훅이 개입' },
      { name: 'InService', sub: '트래픽 수신' },
      { name: 'Terminating:Wait', sub: '종료 훅이 개입' },
    ],
    steps: [
      { active: [0, 1], text: '스케일아웃으로 인스턴스가 시작되면 Pending:Wait에서 훅이 기다립니다' },
      { active: [1], text: '이 사이에 소프트웨어 설치, 설정 로드, 캐시 워밍업을 하고 CONTINUE 신호를 보냅니다' },
      { active: [1, 2], text: '완료되거나 타임아웃이 나면 InService가 되어 트래픽을 받습니다. 타임아웃 기본값은 ABANDON이라 종료됩니다' },
      { active: [2, 3], text: '스케일인 때는 Terminating:Wait에서 요청 마무리, 체크포인트 저장, 로그 업로드를 하고 종료됩니다' },
    ],
  },
  'warm-pool': {
    nodes: [
      { name: '스케일아웃 신호', sub: '트래픽 급증' },
      { name: 'Warm Pool', sub: '미리 초기화한 인스턴스' },
      { name: '새 인스턴스(콜드)', sub: '부팅부터 시작' },
      { name: 'InService', sub: '트래픽 수신' },
    ],
    steps: [
      { active: [0, 2, 3], text: 'Warm Pool이 없으면 부팅, User Data, 앱 시작, 헬스 체크까지 5~10분이 걸립니다' },
      { active: [1], text: 'Warm Pool은 이 초기화를 미리 끝낸 인스턴스를 Stopped, Running, Hibernated 상태로 대기시킵니다' },
      { active: [0, 1, 3], text: '신호가 오면 풀에서 꺼내 바로 투입하므로 30~60초로 줄어듭니다' },
      { active: [1], text: 'Stopped로 두면 EC2 비용은 없고 EBS 비용만 듭니다. 무거운 초기화는 풀에서, 훅은 짧게 둡니다' },
    ],
  },
  'week3-flow': {
    nodes: [
      { name: 'EC2', sub: '패밀리와 구매 옵션' },
      { name: '스토리지', sub: 'EBS, Instance Store, EFS, FSx' },
      { name: 'ELB', sub: 'ALB, NLB, GLB' },
      { name: 'ASG', sub: '인스턴스 수 자동 조절' },
    ],
    steps: [
      { active: [0], text: '병목 자원에 맞춰 패밀리를 고르고, 예측 가능성에 맞춰 구매 옵션을 고릅니다' },
      { active: [0, 1], text: '그 인스턴스에 붙일 스토리지를 영속성과 공유 여부로 정합니다' },
      { active: [2, 0], text: '여러 인스턴스로 트래픽을 나누려면 앞에 ELB를 둡니다' },
      { active: [3, 0, 2], text: 'ASG가 트래픽에 따라 인스턴스를 늘리고 줄이며 ELB의 헬스 체크로 교체합니다' },
    ],
  },
  versioning: {
    nodes: [
      { name: 'v1', sub: '처음 업로드, 1MB' },
      { name: 'v2', sub: '재업로드, 1.5MB' },
      { name: 'Delete Marker', sub: '내용 없는 최신 버전' },
      { name: 'GetObject', sub: '키로 읽기' },
    ],
    steps: [
      { active: [0, 3], text: '버전 관리를 켠 뒤 처음 올리면 v1이 최신이고 GetObject는 v1을 돌려줍니다' },
      { active: [0, 1, 3], text: '같은 키에 다시 올리면 v2가 최신이 되고 v1은 이전 버전으로 남아 둘 다 과금됩니다' },
      { active: [1, 2, 3], text: 'DELETE는 데이터를 지우지 않고 Delete Marker를 최신으로 올립니다. 이때 GetObject는 404입니다' },
      { active: [0, 1, 3], text: 'Delete Marker를 지우면 v2가 최신으로 복구됩니다. 버전 ID를 지정하면 이전 버전도 읽습니다' },
    ],
  },
  'presigned-flow': {
    nodes: [
      { name: '클라이언트', sub: '브라우저, 앱' },
      { name: 'API 서버', sub: '파일은 건드리지 않음' },
      { name: 'S3 버킷', sub: 'CORS 설정 필요' },
      { name: '처리 파이프라인', sub: '이벤트 알림으로 시작' },
    ],
    steps: [
      { active: [0, 1], text: '클라이언트가 API 서버에 업로드를 요청합니다' },
      { active: [1], text: 'API 서버가 자기 자격 증명으로 서명한 Presigned PUT URL만 돌려줍니다' },
      { active: [0, 2], text: '클라이언트가 그 URL로 S3에 직접 올립니다. 서버 비용과 대역폭이 줄어듭니다' },
      { active: [2, 3], text: '업로드가 끝나면 S3 이벤트 알림이 처리 파이프라인을 깨웁니다' },
    ],
  },
  'class-ladder': {
    nodes: [
      { name: 'Standard', sub: '저장 비쌈, 검색 무료' },
      { name: 'Standard-IA', sub: '30일 최소, 검색비' },
      { name: 'Glacier Instant', sub: '90일 최소, ms 검색' },
      { name: 'Glacier Flexible', sub: '90일 최소, 분~시간' },
      { name: 'Deep Archive', sub: '180일 최소, 12시간~' },
    ],
    steps: [
      { active: [0], text: 'Standard는 저장 단가가 가장 높지만 검색비와 최소 기간이 없습니다' },
      { active: [0, 1], text: 'IA로 내려가면 저장 단가가 약 55%로 줄지만 GB당 검색비와 30일 최소 과금이 붙습니다' },
      { active: [2, 3], text: 'Glacier는 저장이 더 싸지고 대신 최소 90일과 더 비싼 검색을 받아들입니다' },
      { active: [4], text: 'Deep Archive는 가장 싸고 가장 느립니다. 장기 규제 보관용입니다' },
    ],
  },
  'it-tiers': {
    nodes: [
      { name: 'Frequent', sub: '기본 티어' },
      { name: 'Infrequent', sub: '30일 미접근' },
      { name: 'Archive Instant', sub: '90일 미접근' },
      { name: 'Archive Access', sub: '옵션, 3~5시간' },
      { name: 'Deep Archive Access', sub: '옵션, 12시간' },
    ],
    steps: [
      { active: [0], text: '새 객체는 Frequent Access에서 시작합니다' },
      { active: [0, 1], text: '30일 연속으로 접근이 없으면 Infrequent로 자동 이동하고 검색비는 없습니다' },
      { active: [1, 2], text: '90일 연속 미접근이면 Archive Instant Access로 이동하고 ms로 검색합니다' },
      { active: [3, 4], text: '옵션을 켜면 더 깊은 티어로 내려가지만 검색에 시간이 걸립니다' },
      { active: [0], text: '접근이 생기면 즉시 Frequent로 돌아오고 추가 비용이 없습니다' },
    ],
  },
  'lifecycle-oneway': {
    nodes: [
      { name: 'Standard', sub: '시작점' },
      { name: 'IA 계열', sub: 'Standard-IA, One Zone-IA' },
      { name: 'Glacier', sub: 'Instant, Flexible' },
      { name: 'Deep Archive', sub: '가장 깊은 곳' },
    ],
    steps: [
      { active: [0, 1], text: 'Standard에서 IA로 내려가는 규칙을 둘 수 있습니다' },
      { active: [1, 2], text: 'IA에서 Glacier로 더 내려갈 수 있습니다' },
      { active: [2, 3], text: '더 차가운 방향으로만 흐르고 Deep Archive가 끝입니다' },
      { active: [3, 0], text: '반대 방향은 수명 주기로 안 됩니다. 복원한 뒤 CopyObject로 직접 옮겨야 합니다' },
    ],
  },
  'kms-envelope': {
    nodes: [
      { name: 'S3', sub: '데이터를 암호화하는 쪽' },
      { name: 'KMS', sub: '마스터 키는 밖으로 안 나옴' },
      { name: '평문 DEK', sub: '메모리에서만 사용' },
      { name: '암호화된 DEK', sub: '데이터와 함께 저장' },
    ],
    steps: [
      { active: [0, 1], text: 'PutObject 때 S3가 KMS의 GenerateDataKey를 호출합니다' },
      { active: [1, 2, 3], text: 'KMS가 평문 DEK와 암호화된 DEK를 함께 돌려줍니다' },
      { active: [0, 2], text: 'S3가 평문 DEK로 데이터를 암호화하고 메모리에서 평문 DEK를 지웁니다' },
      { active: [3], text: '암호화된 DEK는 암호화된 데이터와 함께 저장됩니다' },
      { active: [0, 1, 3], text: 'GetObject 때는 KMS Decrypt로 DEK를 풀고 그 DEK로 데이터를 복호화합니다. 이 호출이 CloudTrail에 남습니다' },
    ],
  },
  'oac-flow': {
    nodes: [
      { name: '사용자', sub: 'HTTPS' },
      { name: 'CloudFront', sub: '캐시' },
      { name: 'OAC', sub: 'SigV4 서명' },
      { name: 'S3 버킷', sub: 'Private, BPA 켬' },
    ],
    steps: [
      { active: [0, 1], text: '사용자는 HTTPS로 CloudFront에만 접속합니다' },
      { active: [1], text: '캐시에 있으면 CloudFront가 바로 응답합니다' },
      { active: [1, 2, 3], text: '캐시에 없으면 OAC로 서명한 요청을 S3에 보냅니다' },
      { active: [3], text: '버킷 정책은 이 CloudFront의 OAC만 허용하고, 외부 직접 접근은 BPA가 막습니다' },
    ],
  },
  'cf-tiers': {
    nodes: [
      { name: '뷰어', sub: '서울 사용자' },
      { name: 'PoP', sub: '가장 가까운 엣지' },
      { name: 'Regional Edge Cache', sub: '더 큰 캐시' },
      { name: 'Origin Shield', sub: '선택 계층' },
      { name: 'Origin', sub: 'S3, ALB, EC2' },
    ],
    steps: [
      { active: [0, 1], text: '요청은 먼저 가장 가까운 PoP로 갑니다. 캐시에 있으면 여기서 응답합니다' },
      { active: [1, 2], text: 'PoP가 미스하면 더 큰 Regional Edge Cache를 확인합니다' },
      { active: [2, 3], text: 'Origin Shield를 켰다면 모든 REC의 미스가 한 곳에 모입니다' },
      { active: [3, 4], text: '마지막에야 오리진으로 갑니다. 계층이 많을수록 오리진 부하가 줄어듭니다' },
    ],
  },
  'signed-url-flow': {
    nodes: [
      { name: '사용자', sub: '재생 버튼' },
      { name: '백엔드', sub: '구독 확인, RSA 개인키' },
      { name: 'CloudFront', sub: '공개키로 검증' },
      { name: '콘텐츠', sub: '비디오 세그먼트' },
    ],
    steps: [
      { active: [0, 1], text: '사용자가 재생하면 백엔드가 구독 상태를 확인합니다' },
      { active: [1], text: '유효하면 개인키로 서명한 Signed URL을 만들어 줍니다. 만료 시간이나 IP 제한을 넣을 수 있습니다' },
      { active: [0, 2], text: '사용자가 그 URL로 CloudFront에 요청합니다' },
      { active: [2, 3], text: 'CloudFront가 Key Group의 공개키로 서명을 검증하고 맞으면 콘텐츠를 돌려줍니다' },
    ],
  },
  'week4-hub': {
    nodes: [
      { name: '온프레미스', sub: 'Storage Gateway로 연결' },
      { name: 'S3', sub: '객체 스토리지의 중심' },
      { name: 'CloudFront', sub: '글로벌 사용자에게 배포' },
      { name: '보안', sub: 'BPA, 버킷 정책, KMS, OAC' },
      { name: '비용', sub: '수명 주기, Intelligent-Tiering' },
    ],
    steps: [
      { active: [1], text: '데이터는 S3를 중심으로 흐르고 원본은 하나로 유지됩니다' },
      { active: [0, 1], text: '온프레미스는 Storage Gateway를 하이브리드 다리로 삼아 S3와 이어집니다' },
      { active: [1, 2], text: '글로벌 사용자는 CloudFront의 PoP, REC, Origin Shield를 거쳐 S3를 읽습니다' },
      { active: [1, 3], text: '보안은 BPA, 정책, 암호화, OAC로 S3를 감쌉니다' },
      { active: [1, 4], text: '비용은 수명 주기와 클래스 선택으로 통제합니다' },
    ],
  },
  'multi-az-failover': {
    nodes: [
      { name: '애플리케이션', sub: '엔드포인트 이름 사용' },
      { name: 'CNAME', sub: 'RDS 엔드포인트' },
      { name: 'Primary', sub: 'AZ-a, 읽기와 쓰기' },
      { name: 'Standby', sub: 'AZ-b, 복제만 받음' },
    ],
    steps: [
      { active: [0, 1, 2], text: '평소에는 CNAME이 Primary를 가리키고 모든 읽기와 쓰기를 Primary가 처리합니다' },
      { active: [2, 3], text: 'Primary는 Standby의 수신 확인을 받아야 커밋합니다. 동기 복제라 RPO가 사실상 0입니다' },
      { active: [2], text: 'Primary에 장애가 나면 RDS가 감지합니다' },
      { active: [3, 1], text: 'Standby가 새 Primary로 승격되고 CNAME이 그쪽을 가리킵니다. 보통 60~120초입니다' },
      { active: [0, 1, 3], text: 'IP를 하드코딩했다면 죽은 서버로 계속 연결합니다. 엔드포인트 이름을 써야 자동 전환됩니다' },
    ],
  },
  'rds-proxy': {
    nodes: [
      { name: 'Lambda 수천 개', sub: '동시 실행' },
      { name: 'RDS Proxy', sub: '연결 풀링' },
      { name: 'Primary DB', sub: 'max_connections 한계' },
      { name: 'Secrets Manager', sub: 'DB 자격 증명' },
    ],
    steps: [
      { active: [0, 2], text: '프록시가 없으면 Lambda마다 DB 연결을 열어 Too many connections로 DB가 무너집니다' },
      { active: [0, 1], text: 'Lambda는 프록시에만 연결합니다' },
      { active: [1, 2], text: '프록시는 DB에 소수의 연결만 유지하고 쿼리가 끝나면 연결을 돌려받습니다' },
      { active: [1, 3], text: '자격 증명은 Secrets Manager에서 관리해 Lambda 환경 변수에 비밀번호가 필요 없습니다' },
      { active: [1, 2], text: '페일오버 때 프록시가 새 Primary로 연결을 옮겨 중단 시간을 줄입니다' },
    ],
  },
  'aurora-quorum': {
    nodes: [
      { name: 'Writer', sub: 'Redo Log만 전송' },
      { name: 'AZ-a', sub: '복사본 2개' },
      { name: 'AZ-b', sub: '복사본 2개' },
      { name: 'AZ-c', sub: '복사본 2개' },
    ],
    steps: [
      { active: [0, 1, 2, 3], text: 'Writer는 3개 AZ의 공유 스토리지에 쓰고 총 6개의 복사본이 유지됩니다' },
      { active: [1, 2, 3], text: '쓰기는 6개 중 4개가 응답하면 커밋됩니다 (4/6 Quorum)' },
      { active: [2, 3], text: 'AZ-a 전체가 사라져도 나머지 4개가 응답하므로 쓰기가 계속됩니다' },
      { active: [2, 3], text: '읽기는 6개 중 3개면 충분해서 AZ 하나를 잃어도 읽을 수 있습니다' },
      { active: [0], text: '스토리지가 그대로라 새 인스턴스를 붙이면 바로 시작합니다. 그래서 페일오버가 빠릅니다' },
    ],
  },
  'aurora-global': {
    nodes: [
      { name: 'Primary 리전', sub: 'Writer' },
      { name: '스토리지 복제', sub: '엔진이 아니라 스토리지 계층' },
      { name: 'Secondary 리전', sub: '읽기 전용, 최대 10개' },
    ],
    steps: [
      { active: [0, 1], text: '복제는 스토리지 계층에서 일어나 DB 인스턴스 CPU를 쓰지 않습니다' },
      { active: [1, 2], text: '복제 지연은 보통 1초 미만이라 Secondary에서 최신에 가까운 읽기를 합니다' },
      { active: [0, 2], text: 'Switchover는 계획된 전환이라 완전히 동기화한 뒤 바꿔 데이터 손실이 없습니다' },
      { active: [2], text: 'Failover는 장애 때 Secondary를 승격하며 복제 지연만큼 잃을 수 있고 RTO는 수 분입니다' },
    ],
  },
  'ddb-streams': {
    nodes: [
      { name: '주문 테이블', sub: 'INSERT, MODIFY, REMOVE' },
      { name: 'DynamoDB Streams', sub: '24시간 보존, 키별 순서 보장' },
      { name: 'Lambda', sub: '이벤트 소스 매핑' },
      { name: '소비처', sub: 'OpenSearch, SNS, 집계, S3' },
    ],
    steps: [
      { active: [0], text: '테이블의 모든 변경이 일어납니다' },
      { active: [0, 1], text: 'Streams가 변경을 시간순으로 캡처합니다. 같은 파티션 키는 같은 샤드에 순서대로 들어갑니다' },
      { active: [1, 2], text: 'Lambda가 샤드를 폴링해 배치로 처리합니다' },
      { active: [2, 3], text: '검색 색인, 알림, 집계 테이블, 데이터 레이크로 이어집니다' },
    ],
  },
  'ddb-global': {
    nodes: [
      { name: '서울 리전', sub: '읽기와 쓰기' },
      { name: 'Streams 기반 복제', sub: '보통 1초 이내' },
      { name: '버지니아 리전', sub: '읽기와 쓰기' },
    ],
    steps: [
      { active: [0, 1], text: '한 리전에서 쓰면 Streams를 통해 다른 리전으로 복제됩니다' },
      { active: [1, 2], text: '모든 리전이 쓰기를 받는 Active-Active입니다. Aurora Global은 Primary만 씁니다' },
      { active: [0, 2], text: '같은 항목을 동시에 다르게 쓰면 타임스탬프가 최신인 쓰기가 이깁니다 (LWW)' },
      { active: [2], text: '장애 시 다른 리전이 이미 서비스 중이라 RTO가 거의 0입니다' },
    ],
  },
  'redis-slots': {
    nodes: [
      { name: '키', sub: 'user:1' },
      { name: 'CRC16 해시', sub: '16384로 나눈 나머지' },
      { name: '슬롯', sub: '0 ~ 16383' },
      { name: '샤드', sub: 'Primary와 Replica' },
    ],
    steps: [
      { active: [0, 1], text: '키를 CRC16으로 해시합니다' },
      { active: [1, 2], text: '16384로 나눈 나머지가 슬롯 번호가 됩니다' },
      { active: [2, 3], text: '슬롯 범위가 샤드마다 나뉘어 배정됩니다. 3샤드면 약 5461개씩입니다' },
      { active: [3], text: '각 샤드는 서로 다른 AZ에 Primary와 Replica를 둡니다' },
      { active: [0, 3], text: '해시 태그 {user}를 쓰면 여러 키를 같은 슬롯에 두어 MGET과 트랜잭션이 가능합니다' },
    ],
  },
  'memorydb-flow': {
    nodes: [
      { name: '쓰기', sub: 'Redis API' },
      { name: 'Multi-AZ 트랜잭션 로그', sub: '동기로 영속화' },
      { name: '메모리', sub: '로그 다음에 적용' },
      { name: 'ElastiCache Redis', sub: '비동기 복제' },
    ],
    steps: [
      { active: [3], text: 'ElastiCache Redis는 DB 앞의 캐시입니다. 복제가 비동기라 장애 시 최근 쓰기를 잃을 수 있습니다' },
      { active: [0, 1], text: 'MemoryDB는 쓰기를 먼저 여러 AZ의 트랜잭션 로그에 동기로 남깁니다' },
      { active: [1, 2], text: '그다음 메모리에 적용하므로 장애가 나도 로그를 재실행해 복구합니다' },
      { active: [1], text: '그래서 MemoryDB 자체가 원본 데이터베이스입니다. 비용은 약 2~3배입니다' },
    ],
  },
  'lambda-cold': {
    nodes: [
      { name: '요청', sub: '이벤트 도착' },
      { name: 'MicroVM', sub: 'Firecracker 슬롯 할당' },
      { name: '코드와 런타임', sub: '다운로드, 초기화' },
      { name: '초기화 코드', sub: 'import, DB 연결' },
      { name: '핸들러', sub: '실제 로직' },
    ],
    steps: [
      { active: [0, 1], text: '콜드 스타트: 새 실행 환경이 필요해 MicroVM을 할당합니다' },
      { active: [2], text: '코드 패키지를 내려받고 런타임을 초기화합니다. Java는 1~3초가 걸릴 수 있습니다' },
      { active: [3], text: '핸들러 밖의 초기화 코드가 실행됩니다. 여기까지가 콜드 스타트 지연입니다' },
      { active: [4], text: '그다음에야 핸들러가 호출됩니다' },
      { active: [0, 4], text: '웜 스타트: 실행 환경을 재사용하면 준비 단계를 건너뛰고 바로 핸들러가 실행됩니다' },
    ],
  },
  'apigw-path': {
    nodes: [
      { name: '클라이언트', sub: '웹, 모바일, 파트너' },
      { name: 'API Gateway', sub: '인증, 스로틀링, 캐시' },
      { name: 'Lambda', sub: '서버리스 백엔드' },
      { name: 'VPC Link', sub: 'NLB나 ALB 너머' },
      { name: 'AWS 서비스', sub: 'DynamoDB, SQS 직접 통합' },
    ],
    steps: [
      { active: [0, 1], text: '요청이 단일 진입점인 API Gateway에 도착합니다' },
      { active: [1], text: '인증, 스로틀링, 스테이지 선택, 캐시(REST 전용)를 백엔드 코드 밖에서 처리합니다' },
      { active: [1, 2], text: '가장 흔한 경로는 Lambda 통합입니다' },
      { active: [1, 3], text: 'VPC 안의 ECS나 EC2는 VPC Link로 인터넷을 거치지 않고 호출합니다' },
      { active: [1, 4], text: 'REST API는 Lambda 없이 AWS 서비스를 직접 호출할 수도 있습니다' },
    ],
  },
  'ws-flow': {
    nodes: [
      { name: '클라이언트', sub: '영구 연결' },
      { name: 'API Gateway', sub: '$connect, $default, $disconnect' },
      { name: 'Lambda', sub: '라우트 처리' },
      { name: 'DynamoDB', sub: '연결 ID 저장' },
    ],
    steps: [
      { active: [0, 1, 2, 3], text: '연결: $connect 라우트가 실행되고 연결 ID를 DynamoDB에 저장합니다' },
      { active: [0, 1, 2], text: '메시지: 클라이언트가 보내면 $default나 커스텀 라우트가 실행됩니다' },
      { active: [2, 3, 1, 0], text: '푸시: 저장해 둔 연결 ID로 POST /@connections/{id}를 호출해 서버가 먼저 보냅니다' },
      { active: [0, 1, 2, 3], text: '해제: $disconnect 라우트에서 연결 ID를 지웁니다' },
    ],
  },
  'vpc-link-flow': {
    nodes: [
      { name: '인터넷 클라이언트', sub: '공개 API' },
      { name: 'API Gateway', sub: 'REST 또는 HTTP API' },
      { name: 'VPC Link', sub: '프라이빗 연결' },
      { name: 'NLB 또는 ALB', sub: 'VPC 안' },
      { name: 'ECS 또는 EC2', sub: '프라이빗 서브넷' },
    ],
    steps: [
      { active: [0, 1], text: '공개 API는 인터넷에서 API Gateway로 들어옵니다' },
      { active: [1, 2], text: 'VPC Link가 AWS 프라이빗 네트워크로 VPC에 연결합니다' },
      { active: [2, 3], text: 'REST는 NLB(2025-11부터 내부 ALB도), HTTP API는 ALB나 NLB에 연결합니다' },
      { active: [3, 4], text: '비즈니스 로직은 프라이빗 서비스에서 실행되고 인증은 API Gateway가 맡습니다' },
    ],
  },
  'sfn-flow': {
    nodes: [
      { name: 'Task', sub: '실제 작업 수행' },
      { name: 'Retry', sub: '지수 백오프 재시도' },
      { name: 'Catch', sub: '보상 경로로 라우팅' },
      { name: 'Choice', sub: '조건 분기' },
      { name: 'Parallel 또는 Map', sub: '동시 처리' },
    ],
    steps: [
      { active: [0], text: 'Task 상태가 Lambda, ECS, DynamoDB 등 실제 작업을 합니다' },
      { active: [0, 1], text: '일시적 오류는 Retry가 2초, 4초, 8초 간격으로 다시 시도합니다' },
      { active: [1, 2], text: '모두 실패하면 Catch가 오류를 잡아 보상 트랜잭션(Saga)으로 넘깁니다' },
      { active: [3], text: 'Choice가 값에 따라 다음 상태를 고릅니다' },
      { active: [3, 4], text: 'Parallel은 브랜치를 동시에, Map은 배열 항목마다 같은 처리를 합니다' },
    ],
  },
  'appsync-flow': {
    nodes: [
      { name: '클라이언트', sub: '쿼리, 뮤테이션, 구독' },
      { name: 'AppSync', sub: '스키마와 Resolver' },
      { name: 'DynamoDB', sub: 'Lambda 없이 직접' },
      { name: 'Lambda', sub: '복잡한 로직' },
      { name: 'OpenSearch, HTTP 등', sub: '다른 데이터 소스' },
    ],
    steps: [
      { active: [0, 1], text: '클라이언트가 필요한 필드만 골라 한 번에 요청합니다' },
      { active: [1, 2], text: 'Resolver가 DynamoDB를 직접 호출합니다' },
      { active: [1, 3], text: '복잡한 비즈니스 로직은 Lambda Resolver가 맡습니다' },
      { active: [1, 4], text: '한 쿼리에서 여러 데이터 소스를 합쳐 반환합니다' },
      { active: [1, 0], text: '구독은 WebSocket으로 변경 사항을 클라이언트에 푸시합니다' },
    ],
  },
  'ecr-pull': {
    nodes: [
      { name: '프라이빗 서브넷 태스크', sub: 'Fargate' },
      { name: 'ecr.api 엔드포인트', sub: 'ECR API 호출' },
      { name: 'ecr.dkr 엔드포인트', sub: '이미지 레이어 전송' },
      { name: 'S3 Gateway 엔드포인트', sub: '레이어 실제 저장소' },
    ],
    steps: [
      { active: [0, 1], text: '인증과 이미지 정보 조회는 ecr.api 엔드포인트로 갑니다' },
      { active: [0, 2], text: '이미지 레이어 전송은 ecr.dkr 엔드포인트로 갑니다' },
      { active: [0, 3], text: '레이어는 실제로 S3에 있어서 S3 Gateway 엔드포인트도 필요합니다' },
      { active: [0, 1, 2, 3], text: '셋 중 하나라도 빠지면 프라이빗 서브넷에서 이미지 pull이 실패합니다' },
    ],
  },
  'irsa-flow': {
    nodes: [
      { name: 'Pod', sub: 'Service Account 할당' },
      { name: 'Webhook', sub: 'OIDC 토큰 자동 주입' },
      { name: 'AWS SDK', sub: 'AssumeRoleWithWebIdentity' },
      { name: 'STS', sub: '임시 자격증명 발급' },
      { name: 'AWS 서비스', sub: '지정된 Role 권한' },
    ],
    steps: [
      { active: [0, 1], text: 'Pod에 Service Account를 할당하면 Webhook이 OIDC 토큰을 주입합니다' },
      { active: [1, 2], text: 'SDK가 그 토큰으로 STS를 호출합니다' },
      { active: [2, 3], text: 'STS가 신뢰 정책을 확인하고 임시 자격증명을 발급합니다' },
      { active: [0, 4], text: '그 Pod만 지정한 IAM Role의 권한으로 서비스를 호출합니다' },
    ],
  },
  'ops-spectrum': {
    nodes: [
      { name: 'EC2', sub: '서버와 OS까지 직접' },
      { name: 'ECS/EKS + EC2', sub: '노드 관리' },
      { name: 'ECS/EKS + Fargate', sub: '오케스트레이션만' },
      { name: 'Lambda', sub: '함수만' },
    ],
    steps: [
      { active: [0], text: 'EC2는 운영 부담이 가장 크지만 통제권도 가장 큽니다' },
      { active: [1], text: '컨테이너를 쓰되 노드는 직접 관리합니다' },
      { active: [2], text: 'Fargate는 서버를 없애고 오케스트레이션만 남깁니다' },
      { active: [3], text: 'Lambda는 함수 코드만 신경 씁니다. 다만 트래픽이 일정하고 높으면 EC2나 컨테이너가 더 쌀 수 있습니다' },
    ],
  },
  'order-flow': {
    nodes: [
      { name: 'API Gateway + Lambda', sub: '주문 생성, DynamoDB' },
      { name: 'Step Functions Standard', sub: '결제, Saga, exactly-once' },
      { name: 'Lambda + DynamoDB', sub: '재고 차감' },
      { name: 'SQS + ECS Fargate', sub: '배송 요청 배치' },
      { name: 'AppSync Subscription', sub: '실시간 배송 추적' },
    ],
    steps: [
      { active: [0], text: '주문은 API Gateway와 Lambda로 받아 DynamoDB에 저장합니다' },
      { active: [1], text: '결제는 중복이 치명적이라 Standard Step Functions와 Saga 패턴을 씁니다' },
      { active: [2], text: '재고는 Lambda가 DynamoDB에서 차감합니다' },
      { active: [3], text: '배송 요청은 배치 특성이 있어 SQS를 거쳐 Fargate가 처리합니다' },
      { active: [4], text: '배송 상태는 AppSync 구독으로 모바일 앱에 실시간 푸시합니다' },
    ],
  },
  'sqs-visibility': {
    nodes: [
      { name: '큐', sub: 'SQS' },
      { name: '컨슈머 A', sub: '메시지 수신' },
      { name: '컨슈머 B', sub: '타임아웃 뒤 수신' },
      { name: 'DLQ', sub: 'maxReceiveCount 초과' },
    ],
    steps: [
      { active: [0, 1], text: 'ReceiveMessage로 받으면 가시성 타임아웃(기본 30초) 동안 메시지가 숨겨집니다' },
      { active: [1], text: 'A가 시간 안에 DeleteMessage를 부르면 메시지가 삭제되고 끝납니다' },
      { active: [0, 2], text: '못 부르면 타임아웃 뒤 다시 보여서 B가 같은 메시지를 받습니다. 중복 처리 위험입니다' },
      { active: [0, 3], text: '받은 횟수가 maxReceiveCount를 넘으면 poison message로 보고 DLQ로 보냅니다' },
    ],
  },
  'fanout-flow': {
    nodes: [
      { name: '주문 서비스', sub: '한 번만 발행' },
      { name: 'SNS 토픽', sub: 'order-events' },
      { name: 'SQS 큐들', sub: '결제, 재고, 배송, 알림' },
      { name: '컨슈머들', sub: '각자 속도로 처리' },
    ],
    steps: [
      { active: [0, 1], text: '생산자는 토픽에 한 번만 발행하고 구독자가 누군지 모릅니다' },
      { active: [1, 2], text: 'SNS가 모든 구독으로 병렬 fanout하고 각 큐가 버퍼가 됩니다' },
      { active: [2, 3], text: '컨슈머는 자기 속도로 pull하고 큐마다 독립 DLQ와 가시성 타임아웃을 가집니다' },
      { active: [1, 2], text: '새 시스템은 큐를 만들어 구독만 추가하면 됩니다. 기존 코드 변경은 없습니다' },
    ],
  },
  'eb-flow': {
    nodes: [
      { name: 'AWS, SaaS, 내 앱', sub: '이벤트 발생' },
      { name: 'Bus', sub: 'Default, Partner, Custom' },
      { name: 'Rule', sub: '이벤트 패턴 매치' },
      { name: 'Target', sub: 'Lambda, SQS, SNS 등' },
    ],
    steps: [
      { active: [0, 1], text: '이벤트는 모두 같은 JSON envelope으로 표준화되어 bus에 들어옵니다' },
      { active: [1, 2], text: 'Rule의 패턴과 맞는 이벤트에만 반응합니다. source와 detail-type은 배열로 정확히 씁니다' },
      { active: [2, 3], text: '매치되면 rule당 최대 5개 Target으로 보냅니다' },
      { active: [3], text: 'Lambda 없이도 대부분의 AWS 동작을 Target으로 직접 실행합니다' },
    ],
  },
  'pipes-flow': {
    nodes: [
      { name: 'Source', sub: 'SQS, Kinesis, DynamoDB Streams' },
      { name: 'Filter', sub: 'JSON 패턴' },
      { name: 'Enrich', sub: 'Lambda, API Destination' },
      { name: 'Target', sub: 'Step Functions, SNS 등' },
    ],
    steps: [
      { active: [0, 1], text: 'Pipes는 소스에서 가져온 이벤트를 먼저 필터링합니다' },
      { active: [1, 2], text: '부족한 데이터는 Enrichment 단계에서 Lambda나 API로 보강합니다' },
      { active: [2, 3], text: '결과를 타깃에 보냅니다. 1:1 연결이라 fanout은 SNS나 bus가 필요합니다' },
    ],
  },
  'kds-hotshard': {
    nodes: [
      { name: '프로듀서', sub: 'PartitionKey 지정' },
      { name: 'MD5 해시', sub: '키로 샤드 결정' },
      { name: '샤드 1', sub: '쓰기 1MB/s' },
      { name: '샤드 2, 3', sub: '여유 있음' },
    ],
    steps: [
      { active: [0, 1], text: '레코드마다 PartitionKey를 주면 KDS가 MD5로 해시해 샤드를 정합니다' },
      { active: [1, 2], text: '같은 키는 항상 같은 샤드로 가고 그 안에서는 엄격한 순서가 보장됩니다' },
      { active: [2], text: '한 대형 고객이 트래픽 절반이면 그 샤드만 1MB/s를 넘어 ProvisionedThroughputExceeded가 납니다' },
      { active: [3], text: '다른 샤드는 놀고 있습니다. 키를 더 잘게 쪼개거나 split-shard로 재분배합니다' },
    ],
  },
  'kms-envelope-w8': {
    nodes: [
      { name: '앱', sub: '데이터를 직접 암호화' },
      { name: 'KMS', sub: 'CMK는 밖으로 안 나옴' },
      { name: '평문 DEK', sub: '메모리에서만 사용' },
      { name: '저장소', sub: '암호문 + 암호화된 DEK' },
    ],
    steps: [
      { active: [0, 1], text: '앱이 GenerateDataKey를 호출해 평문 DEK와 암호화된 DEK를 한 번에 받습니다' },
      { active: [0, 2], text: '평문 DEK로 데이터를 직접 암호화하고 즉시 메모리에서 지웁니다' },
      { active: [3], text: '암호문과 암호화된 DEK만 함께 저장합니다. 평문 DEK는 디스크에 없습니다' },
      { active: [1, 3], text: '복호화는 KMS Decrypt로 DEK를 풀고 데이터를 복호화합니다. 권한이 없으면 디스크가 유출돼도 못 엽니다' },
    ],
  },
  'kms-access': {
    nodes: [
      { name: '요청자', sub: 'IAM Role이 Decrypt 호출' },
      { name: '키 정책', sub: '1순위로 평가' },
      { name: 'IAM 정책', sub: 'root 위임 시에만' },
      { name: 'Grant', sub: '서비스의 임시 위임' },
    ],
    steps: [
      { active: [0, 1], text: '먼저 키 정책을 봅니다. 다른 서비스와 달리 IAM 정책만으로는 키를 쓸 수 없습니다' },
      { active: [1], text: '키 정책이 호출자를 직접 허용하면 그 자리에서 ALLOW이고 IAM Allow는 필요 없습니다' },
      { active: [1, 2], text: '키 정책이 계정 root에 위임한 경우만 IAM 정책에도 Allow가 있어야 합니다' },
      { active: [3], text: 'RDS 같은 서비스는 grant를 만들어 임시로 권한을 받습니다. CreateGrant 이벤트를 점검합니다' },
    ],
  },
  'secret-rotation-w8': {
    nodes: [
      { name: 'createSecret', sub: '새 비밀을 AWSPENDING으로' },
      { name: 'setSecret', sub: 'DB에 새 비밀번호 적용' },
      { name: 'testSecret', sub: '새 비밀번호로 접속 시험' },
      { name: 'finishSecret', sub: 'AWSCURRENT로 승격' },
    ],
    steps: [
      { active: [0], text: '랜덤한 새 비밀번호를 만들어 AWSPENDING 버전으로 저장합니다. AWSCURRENT는 아직 옛 값입니다' },
      { active: [1], text: '새 비밀번호를 DB 계정에 적용합니다' },
      { active: [2], text: '새 비밀번호로 접속을 시험합니다. 실패하면 회전이 멈추고 AWSCURRENT가 유지됩니다' },
      { active: [3], text: '성공했을 때만 AWSPENDING이 AWSCURRENT가 되고 옛 값은 AWSPREVIOUS가 됩니다' },
    ],
  },
  'secret-access-w8': {
    nodes: [
      { name: 'Lambda', sub: '환경 변수에 ARN만' },
      { name: 'ECS 태스크', sub: '태스크 정의 secrets' },
      { name: 'EC2', sub: '인스턴스 프로파일' },
      { name: '시크릿 저장소', sub: 'Secrets Manager, Parameter Store' },
    ],
    steps: [
      { active: [0, 3], text: 'Lambda는 환경 변수에 ARN만 두고 SDK나 확장으로 값을 가져옵니다. 평문을 넣지 않습니다' },
      { active: [1, 3], text: 'ECS는 태스크 정의의 secrets에 ARN을 쓰면 시작할 때 환경 변수로 주입됩니다. 실행 역할이 필요합니다' },
      { active: [2, 3], text: 'EC2는 인스턴스 프로파일로 권한을 받아 가져옵니다' },
    ],
  },
  'jwt-verify-w8': {
    nodes: [
      { name: '요청', sub: 'Authorization: Bearer' },
      { name: 'JWKS 캐시', sub: 'kid로 공개키 조회' },
      { name: '서명 검증', sub: 'RS256' },
      { name: 'claims 확인', sub: 'iss, exp, aud, token_use' },
    ],
    steps: [
      { active: [0], text: '헤더에서 토큰을 꺼내 kid를 읽습니다' },
      { active: [1], text: 'JWKS는 한 번 가져와 캐시합니다. kid를 못 찾을 때만 한 번 재조회합니다' },
      { active: [2], text: '공개키로 서명을 검증합니다' },
      { active: [3], text: 'issuer, 만료, App Client ID, token_use까지 확인해야 통과입니다' },
    ],
  },
  'cognito-triggers-w8': {
    nodes: [
      { name: 'PreSignUp', sub: '도메인 검증, 자동 confirm' },
      { name: 'PostConfirmation', sub: '사용자 DB 복제' },
      { name: 'PreAuthentication', sub: 'IP 차단 등' },
      { name: 'PreTokenGeneration', sub: 'custom claim 추가' },
    ],
    steps: [
      { active: [0], text: '가입 직전에 호출해 회사 도메인 이메일만 허용하는 식으로 막습니다' },
      { active: [1], text: '이메일이나 SMS 검증이 끝난 뒤 DynamoDB에 복제하고 환영 메일을 보냅니다' },
      { active: [2], text: '로그인 직전에 IP 차단 같은 검증을 합니다' },
      { active: [3], text: 'JWT 발급 직전에 tenant_id 같은 claim을 넣습니다. 너무 많이 넣으면 헤더 한도에 걸립니다' },
    ],
  },
  'waf-eval-w8': {
    nodes: [
      { name: '요청', sub: 'CloudFront나 ALB 앞' },
      { name: '허용 규칙', sub: '우선순위 낮은 숫자 먼저' },
      { name: '관리형 규칙', sub: 'SQLi, XSS 등 OWASP' },
      { name: 'Rate-based', sub: 'IP당 5분 임계값' },
    ],
    steps: [
      { active: [0, 1], text: '규칙은 priority 순서로 평가되고 먼저 매치된 규칙의 action이 최종 결정입니다' },
      { active: [1], text: '사내 IP 같은 allowlist는 차단 규칙보다 앞에 둡니다. 순서를 잘못 잡으면 반대로 동작합니다' },
      { active: [2], text: 'AWS 관리형 규칙만 켜도 표준적인 OWASP 공격 대부분을 막습니다' },
      { active: [3], text: 'IP당 5분 요청 수가 임계값을 넘으면 차단합니다. brute force와 스크래핑의 1차 방어선입니다' },
    ],
  },
  'guardduty-auto-w8': {
    nodes: [
      { name: '로그', sub: 'CloudTrail, VPC Flow, DNS' },
      { name: 'GuardDuty', sub: 'ML로 finding 생성' },
      { name: 'EventBridge', sub: 'severity로 필터' },
      { name: '자동 대응', sub: 'SNS, Lambda, Step Functions' },
    ],
    steps: [
      { active: [0, 1], text: '로그를 직접 켜지 않아도 GuardDuty가 내부 스트림으로 받아 행위를 분석합니다' },
      { active: [1], text: '이상 행동이 보이면 severity가 붙은 finding을 만듭니다' },
      { active: [2], text: 'finding은 EventBridge로 즉시 발행되어 high만 걸러 낼 수 있습니다' },
      { active: [3], text: 'Lambda로 의심 EC2를 격리하고 IAM 키를 비활성화하는 식으로 자동 대응합니다' },
    ],
  },
  'cw-alarm-states-w9': {
    nodes: [
      { name: 'OK', sub: '임계값 안' },
      { name: 'ALARM', sub: '임계값 초과' },
      { name: 'INSUFFICIENT_DATA', sub: '데이터포인트 없음' },
      { name: '액션', sub: 'SNS, Auto Recovery, ASG' },
    ],
    steps: [
      { active: [0], text: '평가 기간 동안 데이터포인트가 임계값을 넘지 않으면 OK입니다' },
      { active: [1, 3], text: '정해진 개수 이상이 임계값을 넘으면 ALARM이 되고 연결된 액션이 실행됩니다' },
      { active: [2], text: '트래픽이 0이라 메트릭이 보고되지 않으면 INSUFFICIENT_DATA입니다. 죽은 서비스가 조용히 넘어갈 수 있습니다' },
      { active: [2, 1], text: '가용성 알람은 missing data를 breaching으로 처리해야 트래픽 단절도 장애로 잡힙니다' },
    ],
  },
  'ct-digest-chain-w9': {
    nodes: [
      { name: '로그 파일', sub: '파일마다 SHA-256' },
      { name: '다이제스트', sub: '매시간 해시 모음' },
      { name: '서명', sub: 'AWS 개인키 RSA' },
      { name: '해시 체인', sub: '직전 다이제스트 해시 포함' },
    ],
    steps: [
      { active: [0, 1], text: '로그 파일마다 해시를 계산해 매시간 다이제스트 파일에 모읍니다' },
      { active: [2], text: '다이제스트는 AWS 개인키로 서명되어 위조할 수 없습니다' },
      { active: [3], text: '각 다이제스트가 직전 다이제스트의 해시를 담아 체인이 됩니다' },
      { active: [0, 3], text: '로그를 고치면 해시 불일치, 다이제스트를 지우면 체인 단절로 드러납니다. 탐지일 뿐 방지는 아닙니다' },
    ],
  },
  'config-remediation-w9': {
    nodes: [
      { name: '리소스 변경', sub: '예: 평문 EBS 생성' },
      { name: 'Config Rule', sub: 'NON_COMPLIANT 판정' },
      { name: 'EventBridge', sub: '또는 Remediation 설정' },
      { name: 'SSM Automation', sub: 'Runbook으로 교정' },
    ],
    steps: [
      { active: [0], text: '누군가 규칙을 어기는 리소스를 만듭니다. CloudTrail이 행위를 기록합니다' },
      { active: [1], text: 'Config가 변경을 기록하고 Rule로 평가해 위반을 찾습니다' },
      { active: [2, 3], text: '위반 이벤트가 SSM Automation Runbook을 실행합니다' },
      { active: [0, 1], text: '리소스가 desired state로 돌아오고 Config가 재평가해 COMPLIANT가 됩니다. 감지, 평가, 교정, 재감지의 닫힌 루프입니다' },
    ],
  },
  'xray-trace-w9': {
    nodes: [
      { name: '진입점', sub: 'Trace ID 발급, 샘플링 결정' },
      { name: 'API Gateway', sub: 'Segment' },
      { name: 'Lambda', sub: 'Segment' },
      { name: 'DynamoDB, 외부 API', sub: 'Subsegment' },
    ],
    steps: [
      { active: [0], text: '첫 진입점에서 Trace ID를 발급하고 추적할지 여부(Sampled)를 정합니다' },
      { active: [0, 1, 2], text: 'X-Amzn-Trace-Id 헤더로 모든 다운스트림에 전달되어 같은 결정이 일관되게 적용됩니다' },
      { active: [2, 3], text: '각 서비스는 자기 구간을 Segment로, 외부 호출을 Subsegment로 기록합니다' },
      { active: [3], text: '같은 Trace ID의 조각을 모으면 3초 중 외부 API가 2.8초라는 식으로 병목이 보입니다' },
    ],
  },
  'spot-reclaim-w10': {
    nodes: [
      { name: 'AWS', sub: 'On-Demand 수요가 늘어 회수 결정' },
      { name: 'IMDS 신호', sub: 'spot/instance-action' },
      { name: '앱', sub: '체크포인트, graceful shutdown' },
      { name: 'ASG', sub: '다른 타입으로 대체' },
    ],
    steps: [
      { active: [0], text: '회수는 가격이 입찰가를 넘어서가 아니라 정가 고객에게 용량을 돌려줘야 할 때 일어납니다' },
      { active: [1], text: '메타데이터 경로에 회수 시각이 찍히고 EventBridge로도 받을 수 있습니다. 2분 예고입니다' },
      { active: [2], text: '2분 안에 작업을 체크포인트로 저장하고 로드 밸런서에서 빠집니다' },
      { active: [3], text: 'Mixed Instances Policy라면 ASG가 다른 타입의 Spot이나 On-Demand로 채웁니다' },
    ],
  },
  'it-tiering-w10': {
    nodes: [
      { name: 'Frequent Access', sub: '기본 계층' },
      { name: 'Infrequent Access', sub: '30일 미접근' },
      { name: 'Archive Instant', sub: '90일 미접근' },
      { name: '다시 접근', sub: '즉시 Frequent로 복귀' },
    ],
    steps: [
      { active: [0], text: '객체별로 마지막 접근 시각을 추적합니다. 처음에는 Frequent Access입니다' },
      { active: [1], text: '30일 연속 접근이 없으면 자동으로 Infrequent Access로 내려갑니다' },
      { active: [2], text: '90일 미접근이면 Archive Instant Access까지 내려갑니다' },
      { active: [3, 0], text: '접근하면 Frequent로 올라옵니다. 검색 비용과 최소 보관 위약금이 없는 대신 객체당 소액의 모니터링 수수료가 있습니다' },
    ],
  },
  'nat-vs-gw-w10': {
    nodes: [
      { name: '프라이빗 EC2', sub: 'S3로 대량 읽기와 쓰기' },
      { name: 'NAT Gateway', sub: '시간당 + GB당 처리 요금' },
      { name: '라우팅 테이블', sub: 'S3 prefix list 경로' },
      { name: 'S3', sub: 'AWS 백본으로 직접' },
    ],
    steps: [
      { active: [0, 1, 3], text: 'NAT를 거치면 시간당 요금과 GB당 처리 요금이 모두 붙습니다. 대량 전송이면 폭증합니다' },
      { active: [2], text: 'Gateway Endpoint를 만들면 라우팅 테이블에 S3로 가는 특수 경로가 추가됩니다' },
      { active: [0, 2, 3], text: 'S3 트래픽이 NAT와 인터넷 게이트웨이를 거치지 않고 AWS 백본으로 직접 흐릅니다' },
      { active: [3], text: 'Gateway Endpoint는 완전 무료입니다. S3와 DynamoDB만 제공합니다' },
    ],
  },
  'budget-action-w10': {
    nodes: [
      { name: '청구 데이터', sub: '사용량과 비용' },
      { name: 'Budgets', sub: '사전 한도와 임계값' },
      { name: '알림', sub: 'SNS, 이메일, Chatbot' },
      { name: 'Budgets Actions', sub: 'IAM, SCP, 인스턴스 중지' },
    ],
    steps: [
      { active: [0, 1], text: 'Budgets가 비용, 사용량, SP와 RI의 적용률과 활용률까지 예산으로 감시합니다' },
      { active: [1, 2], text: '임계값에 도달하면 SNS, 이메일, Chatbot으로 알립니다' },
      { active: [1, 3], text: '임계 도달 시 IAM 정책을 붙이거나 SCP를 적용하거나 EC2와 RDS를 중지합니다' },
      { active: [3], text: '사람이 깨어나길 기다리지 않고 시스템이 지출을 자동으로 멈춥니다. 빌 쇼크의 방어막입니다' },
    ],
  },
  'rds-failover-w11': {
    nodes: [
      { name: '프라이머리', sub: '모든 쓰기를 동기 복제' },
      { name: '헬스 체크', sub: '연속 실패로 감지' },
      { name: '스탠바이', sub: '새 프라이머리로 승격' },
      { name: '엔드포인트', sub: 'CNAME이 새 IP를 가리킴' },
    ],
    steps: [
      { active: [0], text: '프라이머리의 쓰기가 다른 AZ의 스탠바이에 동기 복제되어 RPO는 0입니다' },
      { active: [1], text: '깜빡임에 불필요하게 페일오버하지 않도록 연속 실패를 확인한 뒤 시작합니다' },
      { active: [2], text: '스탠바이를 새 프라이머리로 승격합니다. 평소 읽기 트래픽은 받지 않던 대기 사본입니다' },
      { active: [3], text: '엔드포인트가 새 인스턴스를 가리킵니다. 클라이언트 DNS 캐시가 길면 죽은 쪽에 계속 접속하므로 TTL을 짧게 둡니다' },
    ],
  },
  'arc-failover-w11': {
    nodes: [
      { name: 'Region A', sub: '평소 100% 트래픽' },
      { name: 'ARC 라우팅 컨트롤', sub: '5개 리전 고가용 클러스터' },
      { name: 'Readiness Check', sub: '용량, 쿼터, 설정 일치' },
      { name: 'Region B', sub: '보조 리전' },
    ],
    steps: [
      { active: [0], text: 'Region A에 장애가 납니다. 헬스 체크 기반 DNS 전환은 수십 초에서 수 분이 걸립니다' },
      { active: [2, 3], text: '평소에 보조 리전이 트래픽을 받을 준비가 됐는지 지속 점검해 둡니다' },
      { active: [1], text: '운영자가 이 리전은 0%, 저 리전은 100%라고 명시적으로 전환합니다' },
      { active: [1, 3], text: '제어판 자체가 장애와 운명을 공유하지 않도록 여러 리전에 걸쳐 동작합니다' },
    ],
  },
  'health-flow-w11': {
    nodes: [
      { name: '헬스 체커', sub: '전 세계 여러 위치에서 30초마다' },
      { name: 'Primary', sub: '엔드포인트' },
      { name: 'Route 53', sub: '다수결로 판정' },
      { name: 'Secondary', sub: 'DNS 응답에 대신 포함' },
    ],
    steps: [
      { active: [0, 1], text: '여러 위치의 헬스 체커가 동시에 엔드포인트를 찔러 봅니다' },
      { active: [2], text: '정해진 비율 이상이 성공해야 정상입니다. 한 경로의 깜빡임은 무시됩니다' },
      { active: [1, 2], text: 'Primary가 비정상으로 판정되면 해당 레코드를 DNS 응답에서 뺍니다' },
      { active: [2, 3], text: 'Secondary 레코드를 돌려주어 사용자는 죽은 엔드포인트를 받지 않습니다' },
    ],
  },
  'dms-cdc-w11': {
    nodes: [
      { name: '원본 DB', sub: '계속 가동 중' },
      { name: 'Full Load', sub: '현재 데이터를 통째로 복사' },
      { name: 'CDC', sub: '트랜잭션 로그로 변경분 적용' },
      { name: '대상 DB', sub: '거의 실시간 동기화' },
    ],
    steps: [
      { active: [0, 1, 3], text: '운영을 멈추지 않고 현재 데이터를 대상으로 복사합니다' },
      { active: [0, 2], text: '복사하는 동안 쌓인 변경을 redo log, binlog, WAL에서 읽어 따라잡습니다' },
      { active: [2, 3], text: '원본과 대상이 거의 같은 상태가 되면 변경이 지속적으로 흘러갑니다' },
      { active: [3], text: '애플리케이션 연결만 대상으로 전환하면 다운타임이 수 분 이내입니다' },
    ],
  },
  'imds-w12': {
    nodes: [
      { name: '공격자', sub: '잘못 구성된 WAF로 SSRF' },
      { name: 'EC2 앱', sub: '대신 요청을 보내 줌' },
      { name: 'IMDS', sub: '169.254.169.254' },
      { name: 'IAM Role 키', sub: 'STS 임시 자격증명' },
    ],
    steps: [
      { active: [0, 1], text: '공격자가 SSRF로 서버가 내부 주소를 대신 호출하게 만듭니다' },
      { active: [1, 2], text: 'IMDSv1은 토큰 없는 단순 GET이라 그대로 응답합니다' },
      { active: [2, 3], text: '임시 자격증명이 새어 나가고, 권한이 넓으면 S3 전체를 읽습니다. Capital One 사고입니다' },
      { active: [2], text: 'IMDSv2는 PUT으로 세션 토큰을 먼저 받아야 조회되어 SSRF로 우회하기 어렵습니다' },
    ],
  },
  'asg-health-w12': {
    nodes: [
      { name: 'EC2 상태 체크', sub: '호스트와 OS만 봄' },
      { name: '앱 프로세스', sub: '행이 걸리거나 포트 무응답' },
      { name: 'ELB 헬스 체크', sub: '실제 HTTP 경로를 찔러 봄' },
      { name: 'ASG', sub: '비정상 인스턴스를 교체' },
    ],
    steps: [
      { active: [0, 1], text: '앱이 멈춰도 OS가 살아 있으면 EC2 체크는 정상으로 봅니다. 사용자는 503을 받는 침묵 장애입니다' },
      { active: [2, 1], text: 'ELB 헬스 체크가 실제 경로를 찔러 애플리케이션 장애를 비정상으로 판정합니다' },
      { active: [2, 3], text: 'ASG의 헬스 체크 유형을 ELB로 바꾸고 이 판정을 기준으로 삼습니다' },
      { active: [3], text: '비정상 인스턴스가 교체됩니다. 명시적으로 활성화하지 않으면 이 일은 일어나지 않습니다' },
    ],
  },
  'lustre-w12': {
    nodes: [
      { name: 'S3 데이터셋', sub: 'lazy load로 끌어옴' },
      { name: 'Lustre 메타데이터', sub: '파일을 잘게 스트라이핑' },
      { name: 'OST 여러 개', sub: '분산 저장, 병렬 읽기' },
      { name: '컴퓨트 노드 수백 개', sub: '동시에 읽음' },
    ],
    steps: [
      { active: [0], text: 'S3를 백엔드로 직접 연결해 학습 시점에 대용량 데이터셋을 가져옵니다' },
      { active: [1, 2], text: '파일을 여러 OST에 스트라이핑해 단일 디스크 대역폭에 막히지 않습니다' },
      { active: [2, 3], text: '수백 노드가 한 데이터셋을 동시에 읽어 수백 GB/s의 집계 처리량을 냅니다' },
      { active: [3], text: '일반 NFS인 EFS는 단일 마운트 타깃을 거쳐 이런 극한 병렬에는 못 미칩니다' },
    ],
  },
};

const SAA_PICKS: Record<string, PickData> = {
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
  'ec2-family': {
    boxes: [
      { name: 'CPU', sub: 'C 패밀리' },
      { name: '메모리', sub: 'R·X 패밀리' },
      { name: '로컬 NVMe I/O', sub: 'I 패밀리' },
      { name: 'GPU', sub: 'G·P 패밀리' },
    ],
    options: [
      { label: '인코딩·ML 추론', on: [0], note: 'CPU 바운드라 vCPU 대비 RAM이 적은 C 패밀리가 맞습니다.' },
      { label: 'SAP HANA·인메모리 DB', on: [1], note: '메모리 바운드라 vCPU:RAM이 1:8 이상인 R, 더 크면 X 패밀리입니다.' },
      { label: 'NoSQL·스트리밍', on: [2], note: '로컬 NVMe의 높은 IOPS가 필요해 I 패밀리입니다.' },
      { label: 'LLM 학습', on: [3], note: 'GPU 학습은 P 패밀리, 추론이나 그래픽은 G 패밀리입니다.' },
      { label: '병목이 불분명', on: [0, 1], note: 'CPU와 메모리의 균형을 잡은 M 패밀리에서 시작합니다.' },
    ],
  },
  'purchase-flex': {
    boxes: [
      { name: '가장 큰 할인', sub: '3년 Standard RI 약 72%' },
      { name: '패밀리 변경', sub: '약정 중에도' },
      { name: '리전·OS 변경', sub: '약정 중에도' },
      { name: '시간당 지출 약정', sub: '인스턴스가 아니라 금액' },
    ],
    options: [
      { label: 'Standard RI', on: [0], note: '할인은 가장 크지만 타입·리전을 약정 내내 유지해야 합니다.' },
      { label: 'EC2 Instance SP', on: [3], note: '리전과 패밀리는 고정하고 크기만 자유롭게 바꿉니다.' },
      { label: 'Compute SP', on: [1, 2, 3], note: '패밀리·리전·OS까지 바꿀 수 있어 유연성이 가장 높습니다. 할인은 조금 낮습니다(약 66%).' },
    ],
  },
  dedicated: {
    boxes: [
      { name: '다른 계정과 하드웨어 공유 안 함', sub: '' },
      { name: '물리 서버가 보임', sub: '소켓·코어 수' },
      { name: 'BYOL 라이선스', sub: '소켓·코어 기준 계산' },
      { name: '용량만 확보', sub: '할인 없음' },
    ],
    options: [
      { label: 'Dedicated Instance', on: [0], note: '다른 계정과는 하드웨어를 나누지 않지만 어떤 서버인지는 보이지 않습니다.' },
      { label: 'Dedicated Host', on: [0, 1, 2], note: '서버 한 대를 점유하고 소켓·코어까지 보여서 Oracle·SQL Server BYOL에 씁니다.' },
      { label: 'Capacity Reservation', on: [3], note: '자리만 맡아 두는 것이라 할인이 없습니다. Savings Plans와 함께 쓰면 할인도 받습니다.' },
    ],
  },
  placement: {
    boxes: [
      { name: '네트워크 지연 최소', sub: '수십 μs, 100Gbps' },
      { name: '랙 장애 격리', sub: '한 랙이 죽어도 일부만' },
      { name: 'Rack Awareness', sub: '복제본을 다른 랙 그룹에' },
    ],
    options: [
      { label: 'Cluster', on: [0], note: '한 랙 근처에 모읍니다. HPC·MPI에 맞지만 하드웨어 장애가 전체에 번집니다.' },
      { label: 'Spread', on: [1], note: '인스턴스마다 다른 랙에 둡니다. AZ당 최대 7개라 소수의 핵심 인스턴스에 씁니다.' },
      { label: 'Partition', on: [1, 2], note: '파티션마다 다른 랙 집합을 씁니다. HDFS, Cassandra, HBase처럼 복제본을 랙 그룹으로 나누는 시스템에 맞습니다.' },
    ],
  },
  'gp-iops': {
    boxes: [
      { name: 'IOPS가 크기에 연동', sub: 'GB당 3 IOPS, 최대 16,000' },
      { name: 'IOPS를 따로 설정', sub: '최대 80,000' },
      { name: '기본 3,000 IOPS', sub: '크기와 무관' },
      { name: 'gp2보다 20% 저렴', sub: '' },
    ],
    options: [
      { label: 'gp2', on: [0], note: '5,000 IOPS가 필요하면 1,667GB를 사야 합니다. IOPS 때문에 볼륨이 커지는 낭비가 생깁니다.' },
      { label: 'gp3', on: [1, 2, 3], note: '10GB 볼륨에도 5,000 IOPS를 설정할 수 있고 더 쌉니다. 기존 gp2는 modify-volume으로 직접 바꿔야 하고 다운타임은 없습니다.' },
    ],
  },
  'persist-pick': {
    boxes: [
      { name: '재부팅 후', sub: 'reboot' },
      { name: '중지 후', sub: 'stop' },
      { name: '종료 후', sub: 'terminate' },
      { name: '호스트 장애 후', sub: '' },
    ],
    options: [
      { label: 'Instance Store', on: [0], note: '재부팅만 버팁니다. 중지·종료·호스트 장애·하이버네이션에서는 데이터가 사라집니다.' },
      { label: 'EBS', on: [0, 1, 2, 3], note: '인스턴스와 분리된 네트워크 스토리지라 모두 버팁니다. 종료 때 삭제하도록 설정한 루트 볼륨만 예외입니다.' },
    ],
  },
  'fsx-pick': {
    boxes: [
      { name: 'FSx for Windows', sub: 'SMB, AD, NTFS' },
      { name: 'FSx for Lustre', sub: '병렬, S3 연동' },
      { name: 'FSx for NetApp ONTAP', sub: 'NFS, SMB, iSCSI' },
      { name: 'FSx for OpenZFS', sub: '무결성, 스냅샷' },
    ],
    options: [
      { label: 'Windows 파일 서버 + AD', on: [0], note: 'SMB와 Active Directory가 보이면 EFS가 아니라 FSx for Windows입니다.' },
      { label: 'HPC·ML 학습', on: [1], note: '수백 GB/s 병렬 처리와 S3 연동이 필요하면 Lustre입니다.' },
      { label: '온프레미스 NetApp 이전', on: [2], note: '같은 ONTAP 기능과 SnapMirror로 동기화하고 멀티 프로토콜을 지원합니다.' },
      { label: 'ZFS 기반 이전', on: [3], note: '체크섬 무결성과 스냅샷이 중요한 Linux NFS 워크로드에 맞습니다.' },
    ],
  },
  'hybrid-sync': {
    boxes: [
      { name: '지속적인 하이브리드', sub: '온프레미스에서 계속 사용' },
      { name: '일회성·주기적 이전', sub: '마이그레이션, 동기화' },
      { name: '로컬 캐시', sub: '자주 쓰는 파일' },
    ],
    options: [
      { label: 'Storage Gateway', on: [0, 2], note: '온프레미스에 가상 어플라이언스를 두고 계속 AWS 스토리지를 씁니다. File, Volume, Tape 세 가지입니다.' },
      { label: 'DataSync', on: [1], note: '병렬 전송으로 데이터를 옮기거나 주기적으로 동기화합니다. 마이그레이션에 적합합니다.' },
    ],
  },
  'elb-layers': {
    boxes: [
      { name: 'L7 응용 계층', sub: 'HTTP 헤더, 경로, 쿠키' },
      { name: 'L4 전송 계층', sub: 'IP, 포트, TCP/UDP' },
      { name: 'L3 네트워크 계층', sub: 'IP 패킷 통째로' },
    ],
    options: [
      { label: '경로·호스트 라우팅, WAF', on: [0], note: 'HTTP의 의미를 이해하는 ALB입니다.' },
      { label: '게임·UDP·고정 IP', on: [1], note: '헤더만 보고 수십 μs로 처리하는 NLB입니다.' },
      { label: 'NGFW·IPS 체이닝', on: [2], note: '패킷을 어플라이언스로 투명하게 넘기는 Gateway LB입니다.' },
    ],
  },
  'alb-rules': {
    boxes: [
      { name: 'TG-API', sub: 'ECS Fargate' },
      { name: 'TG-WEB', sub: 'EC2 ASG' },
      { name: 'TG-v1', sub: '현재 버전' },
      { name: 'TG-v2', sub: '새 버전' },
    ],
    options: [
      { label: '경로 /api/*', on: [0], note: '경로 규칙으로 API 요청만 TG-API로 보냅니다.' },
      { label: '그 밖의 요청', on: [1], note: '기본 규칙이 TG-WEB으로 보냅니다.' },
      { label: 'Weighted 90 : 10', on: [2, 3], note: '새 버전에 10%만 보내다가 문제가 없으면 100%로 올리는 카나리 배포입니다.' },
    ],
  },
  'nlb-vs-alb': {
    boxes: [
      { name: '수십 μs 지연', sub: '헤더만 처리' },
      { name: 'AZ별 고정 IP', sub: 'EIP 할당 가능' },
      { name: '소스 IP 보존', sub: 'TCP 레벨까지' },
      { name: '경로 라우팅과 WAF', sub: 'HTTP를 이해' },
    ],
    options: [
      { label: 'NLB', on: [0, 1, 2], note: '게임·금융·파트너 화이트리스트처럼 지연과 고정 IP가 중요할 때 씁니다. 경로 라우팅은 못 합니다.' },
      { label: 'ALB', on: [3], note: 'DNS 이름만 있고 IP가 바뀝니다. 클라이언트 IP는 X-Forwarded-For 헤더로 받습니다.' },
    ],
  },
  'cross-zone': {
    boxes: [
      { name: 'AZ-a의 타겟 2개', sub: '' },
      { name: 'AZ-b의 타겟 8개', sub: '' },
      { name: '10개 모두 균등', sub: '각 10%' },
    ],
    options: [
      { label: 'Cross-Zone 끔', on: [0, 1], note: '각 AZ 노드가 자기 AZ 타겟에만 나눕니다. AZ-a 타겟은 각 25%, AZ-b 타겟은 각 6.25%로 불균등합니다.' },
      { label: 'Cross-Zone 켬', on: [0, 1, 2], note: '모든 타겟이 같은 몫을 받습니다. NLB·GLB는 켜면 AZ 간 데이터 전송 비용이 듭니다.' },
    ],
  },
  'elb-pick': {
    boxes: [
      { name: 'ALB', sub: 'HTTP, WAF' },
      { name: 'NLB', sub: 'TCP/UDP, 고정 IP' },
      { name: 'GLB', sub: '보안 어플라이언스' },
      { name: 'Global Accelerator', sub: 'Anycast, 글로벌' },
    ],
    options: [
      { label: '웹 + 경로 라우팅', on: [0], note: 'HTTP 경로·호스트·헤더가 나오면 ALB입니다.' },
      { label: '파트너 B2B, 고정 IP', on: [1], note: 'EIP를 화이트리스트에 등록해야 하면 NLB입니다.' },
      { label: '검사 장비 체인', on: [2], note: 'NGFW, IPS, DPI가 나오면 GLB입니다.' },
      { label: '글로벌 게임 서버(UDP)', on: [1, 3], note: 'Global Accelerator가 가까운 엣지로 끌어오고 리전의 NLB가 분배합니다.' },
    ],
  },
  'asg-health': {
    boxes: [
      { name: '물리 호스트·인스턴스 상태', sub: 'StatusCheckFailed' },
      { name: '앱 레벨 응답', sub: 'HTTP 200, 500 에러' },
    ],
    options: [
      { label: 'EC2 Health Check', on: [0], note: '기본값입니다. 인스턴스는 살아 있는데 앱이 죽은 경우는 Healthy로 봅니다.' },
      { label: 'ELB Health Check', on: [1], note: 'ALB·NLB의 앱 레벨 체크 결과를 반영해 500 에러를 내는 인스턴스도 교체합니다.' },
      { label: 'EC2 + ELB (권장)', on: [0, 1], note: '둘 다 켭니다. 새 인스턴스는 Grace Period(기본 300초) 동안 Unhealthy로 보지 않습니다.' },
    ],
  },
  'scaling-pick': {
    boxes: [
      { name: '목표값 유지', sub: 'CPU 50% 같은 목표' },
      { name: '알람 단계별', sub: '심각도에 따라 다른 크기' },
      { name: '시간 예약', sub: 'cron' },
      { name: '과거 패턴 예측', sub: 'ML, 사전 확장' },
    ],
    options: [
      { label: 'Target Tracking', on: [0], note: '기본 선택입니다. 목표를 정하면 ASG가 알아서 맞춥니다. 요청 수(ALBRequestCountPerTarget)가 가장 실용적인 메트릭입니다.' },
      { label: 'Step Scaling', on: [1], note: 'CPU 60~70%는 +1, 80% 이상은 +5처럼 구간별로 다르게 반응시킵니다.' },
      { label: 'Scheduled', on: [2], note: '매일 오전 8시 30분처럼 시간이 정해진 패턴에 맞춥니다.' },
      { label: 'Predictive', on: [3], note: '과거 2주 패턴을 학습해 부하가 오기 전에 미리 늘립니다.' },
    ],
  },
  'mixed-pick': {
    boxes: [
      { name: 'On-Demand 기본 2대', sub: 'OnDemandBaseCapacity' },
      { name: '나머지의 20%', sub: 'On-Demand' },
      { name: '나머지의 80%', sub: 'Spot' },
      { name: '타입 3종에 분산', sub: 'capacity-optimized' },
    ],
    options: [
      { label: '안정성 기반', on: [0], note: '최소 2대는 On-Demand로 항상 유지합니다.' },
      { label: '그 위의 On-Demand', on: [1], note: '기반 용량을 넘는 부분 중 20%만 On-Demand입니다.' },
      { label: 'Spot 비중', on: [2, 3], note: '나머지 80%는 Spot이고 여러 타입에 분산해 인터럽션이 몰리는 것을 줄입니다.' },
    ],
  },
  'storage-pick': {
    boxes: [
      { name: 'Instance Store', sub: '휘발성, 최고 성능' },
      { name: 'EBS gp3', sub: '기본 선택' },
      { name: 'EBS io2', sub: 'OLTP, 미션 크리티컬' },
      { name: 'EFS', sub: 'Linux NFS' },
      { name: 'FSx for Windows', sub: 'SMB, AD' },
      { name: 'FSx for Lustre', sub: 'HPC, S3 연동' },
      { name: 'FSx for ONTAP', sub: 'NetApp' },
    ],
    options: [
      { label: 'EC2 한 대, 영속성 불필요', on: [0], note: '캐시나 복제로 감내되는 분산 DB 노드처럼 데이터를 잃어도 되는 경우입니다.' },
      { label: 'EC2 한 대, 영속성 필요', on: [1], note: '기본은 gp3입니다. IOPS와 처리량을 따로 설정하고 gp2보다 20% 저렴합니다.' },
      { label: '미션 크리티컬 OLTP', on: [2], note: '수십만 IOPS와 1ms 미만 지연이 필요하면 io2입니다.' },
      { label: '여러 EC2가 Linux로 공유', on: [3], note: '자동으로 늘고 줄며 여러 AZ에서 마운트합니다.' },
      { label: 'Windows SMB + AD', on: [4], note: 'EFS가 아니라 FSx for Windows입니다.' },
      { label: 'HPC·ML 학습 + S3', on: [5], note: '병렬 I/O와 S3 연동은 FSx for Lustre입니다.' },
      { label: 'NetApp 이전·멀티 프로토콜', on: [6], note: 'NFS, SMB, iSCSI를 모두 쓰는 ONTAP 기능을 그대로 씁니다.' },
    ],
  },
  'consistency-pick': {
    boxes: [
      { name: 'PUT 직후 GET이 구버전일 수 있음', sub: '' },
      { name: 'DELETE 직후 LIST에 남을 수 있음', sub: '' },
      { name: '항상 최신', sub: 'GET, LIST 모두' },
    ],
    options: [
      { label: '2020년 12월 이전', on: [0, 1], note: '최종 일관성이라 쓰기 직후 읽기가 구버전을 줄 수 있었고, 개발자가 잠깐 기다리는 코드를 짜야 했습니다.' },
      { label: '지금', on: [2], note: '모든 작업이 강한 일관성입니다. 내부 인덱스를 재설계해 추가 지연 없이 보장합니다.' },
    ],
  },
  'object-lock': {
    boxes: [
      { name: '권한 있는 IAM이 해제', sub: 's3:BypassGovernanceRetention' },
      { name: 'root도 해제 불가', sub: '기간이 지나야 삭제' },
      { name: '날짜까지 잠금', sub: 'Retention Period' },
      { name: '날짜 없이 무기한', sub: 'Legal Hold' },
    ],
    options: [
      { label: 'Governance 모드', on: [0], note: '특별 권한이 있으면 잠금을 풀 수 있습니다.' },
      { label: 'Compliance 모드', on: [1], note: '규정 준수용입니다. root 계정을 포함해 누구도 보유 기간 동안 삭제하지 못합니다.' },
      { label: 'Retention Period', on: [2], note: '날짜나 기간을 정해 그때까지 잠급니다.' },
      { label: 'Legal Hold', on: [3], note: '소송 홀드처럼 기간 없이 잠그고 별도 권한으로 해제합니다.' },
    ],
  },
  'glacier-pick': {
    boxes: [
      { name: 'Glacier Instant', sub: 'ms, 90일 최소' },
      { name: 'Glacier Flexible', sub: '분~12시간, 90일 최소' },
      { name: 'Deep Archive', sub: '12~48시간, 180일 최소' },
    ],
    options: [
      { label: '분기에 한 번, 열면 바로 필요', on: [0], note: '의료 영상이나 뉴스 아카이브처럼 드물지만 즉시 필요한 데이터입니다.' },
      { label: '백업·DR, 미리 계획해 꺼냄', on: [1], note: 'Expedited 1~5분, Standard 3~5시간, Bulk 5~12시간 중에서 고릅니다.' },
      { label: '7~10년 규제 보관', on: [2], note: 'S3에서 가장 싸고 검색에 반나절 이상 걸려도 되는 경우입니다.' },
    ],
  },
  'class-pick': {
    boxes: [
      { name: 'Standard', sub: '자주 접근' },
      { name: 'Standard-IA', sub: '월 단위, 즉시 필요' },
      { name: 'One Zone-IA', sub: '재생성 가능한 데이터' },
      { name: 'Glacier Instant', sub: '분기 단위, 즉시 필요' },
      { name: 'Glacier Flexible', sub: '연 1~2회' },
      { name: 'Deep Archive', sub: '연 1회 미만, 규제' },
      { name: 'Intelligent-Tiering', sub: '패턴을 모름' },
    ],
    options: [
      { label: '일·주 단위로 읽는다', on: [0], note: '검색비가 없고 접근 제약이 없는 기본값입니다.' },
      { label: '월 1회쯤, 열면 바로', on: [1], note: '30일 최소 과금과 128KB 최소 크기를 확인하세요.' },
      { label: '잃어도 다시 만들 수 있다', on: [2], note: 'AZ 하나에만 저장되므로 재생성 가능이 명시될 때만 고릅니다.' },
      { label: '분기에 한 번, 바로 필요', on: [3], note: 'IA보다 싸고 ms로 열립니다.' },
      { label: '연 1~2회, 기다릴 수 있다', on: [4], note: '분에서 시간 단위로 복원합니다.' },
      { label: '7년 이상 규제 보관', on: [5], note: '가장 싸고 반나절 이상 걸립니다.' },
      { label: '접근 패턴을 모른다', on: [6], note: '자동으로 티어를 옮기고 검색비가 없습니다.' },
    ],
  },
  'access-pick': {
    boxes: [
      { name: '명시적 Deny', sub: '어느 계층이든' },
      { name: 'IAM 정책 Allow', sub: '요청자 쪽' },
      { name: '버킷 정책 Allow', sub: '리소스 쪽' },
      { name: '두 계정 모두 Allow', sub: '교차 계정' },
      { name: '상한만 정함', sub: 'SCP, VPCE 정책, BPA' },
    ],
    options: [
      { label: '어느 한 계층에 명시적 Deny', on: [0], note: '다른 곳에 Allow가 있어도 즉시 거부됩니다.' },
      { label: '같은 계정, IAM Allow만 있음', on: [1], note: '같은 계정에서는 IAM이나 리소스 정책 중 하나의 Allow면 충분합니다.' },
      { label: '같은 계정, 버킷 정책 Allow만 있음', on: [2], note: '마찬가지로 허용됩니다.' },
      { label: '다른 계정의 버킷에 접근', on: [1, 2, 3], note: '요청자 계정의 IAM과 버킷 계정의 버킷 정책이 모두 허용해야 합니다.' },
      { label: 'SCP나 VPC Endpoint 정책이 좁혀 둠', on: [4], note: '이들은 Allow를 주지 못하고 허용 범위의 상한만 정합니다.' },
    ],
  },
  'sse-pick': {
    boxes: [
      { name: 'SSE-S3', sub: 'AWS가 키 관리' },
      { name: 'SSE-KMS', sub: 'KMS 키 정책, 감사' },
      { name: 'SSE-C', sub: '요청마다 고객 키 전달' },
      { name: 'CSE', sub: '클라이언트에서 암호화' },
      { name: 'DSSE-KMS', sub: 'KMS 키로 두 번' },
    ],
    options: [
      { label: '설정 없이 기본 암호화면 충분', on: [0], note: '신규 객체에 기본 적용되고 키 감사 로그는 없습니다.' },
      { label: '누가 키를 썼는지 감사하고 싶다', on: [1], note: 'KMS API 호출이 CloudTrail에 남고 키 정책으로 접근을 세밀하게 제어합니다.' },
      { label: '키를 AWS에 두면 안 된다', on: [2], note: 'AWS는 키를 저장하지 않습니다. 키를 잃으면 데이터도 잃고 HTTPS가 필수입니다.' },
      { label: 'AWS도 평문을 볼 수 없어야 한다', on: [3], note: '가장 강력하지만 앱이 복잡해지고 서버 측 기능을 쓰기 어렵습니다.' },
      { label: '이중 암호화를 요구하는 규정', on: [4], note: '일반 기업에는 과합니다.' },
    ],
  },
  'behavior-pick': {
    boxes: [
      { name: '/api/*', sub: 'ALB, TTL 0' },
      { name: '/static/*', sub: 'S3, TTL 1일' },
      { name: '/images/*.jpg', sub: 'S3, TTL 7일' },
      { name: '기본 /', sub: 'S3 SPA, TTL 1시간' },
    ],
    options: [
      { label: '동적 API 응답', on: [0], note: '캐시하지 않고 모든 헤더와 쿠키를 오리진에 전달합니다.' },
      { label: '자주 안 바뀌는 정적 파일', on: [1], note: '헤더와 쿠키를 무시해 캐시 키를 단순하게 만듭니다.' },
      { label: '크기와 포맷을 쿼리로 받는 이미지', on: [2], note: 'width와 format 쿼리 파라미터를 캐시 키에 넣습니다.' },
      { label: '어디에도 안 맞는 요청', on: [3], note: '기본 Behavior가 받습니다.' },
    ],
  },
  'edge-fn-pick': {
    boxes: [
      { name: 'CloudFront Functions', sub: 'PoP, 경량 JS, 1ms 이내' },
      { name: 'Lambda@Edge', sub: 'REC, 전체 런타임, 최대 30초' },
    ],
    options: [
      { label: 'URL 재작성과 리다이렉트', on: [0], note: '가볍고 빨라야 하는 작업입니다. 비용은 Lambda@Edge의 약 1/6입니다.' },
      { label: '헤더 추가와 쿼리 정규화', on: [0], note: '캐시 키 최적화에 쓰기 좋습니다.' },
      { label: 'JWT 검증을 위해 외부 서버 호출', on: [1], note: '네트워크 호출이 필요하면 Lambda@Edge입니다.' },
      { label: '오리진 요청과 응답을 바꾼다', on: [1], note: 'Origin Request와 Origin Response 이벤트는 Lambda@Edge만 지원합니다.' },
      { label: '이미지 최적화', on: [1], note: '무거운 라이브러리가 필요합니다.' },
    ],
  },
  'gateway-pick': {
    boxes: [
      { name: 'S3 File Gateway', sub: 'NFS, SMB 에서 S3' },
      { name: 'FSx File Gateway', sub: 'SMB 에서 FSx, 신규 불가' },
      { name: 'Volume Gateway', sub: 'iSCSI 에서 S3와 EBS 스냅샷' },
      { name: 'Tape Gateway', sub: 'VTL 에서 S3와 Glacier' },
    ],
    options: [
      { label: '파일 서버를 S3에 자동 백업', on: [0], note: '파일이 S3 객체로 저장되고 자주 쓰는 파일은 로컬 캐시에 둡니다.' },
      { label: '지사에서 본사 FSx에 빠르게 접근', on: [1], note: 'SMB와 AD 통합을 유지합니다. 신규 고객에게는 제공되지 않습니다.' },
      { label: '온프레미스 DB의 블록 볼륨 백업', on: [2], note: 'Cached는 S3가 주 저장소이고 Stored는 로컬이 주 저장소입니다.' },
      { label: '기존 테이프 백업 소프트웨어 유지', on: [3], note: '백업 소프트웨어는 테이프 라이브러리로 인식합니다.' },
    ],
  },
  'move-pick': {
    boxes: [
      { name: 'DataSync', sub: '마이그레이션, 동기화' },
      { name: 'Storage Gateway', sub: '영구 하이브리드 접근' },
      { name: 'Snow Family', sub: '오프라인 물리 전송' },
    ],
    options: [
      { label: '파일 서버를 S3로 일괄 이전', on: [0], note: '이전(migration)이 핵심이면 DataSync입니다.' },
      { label: '온프레미스 앱이 계속 로컬처럼 사용', on: [1], note: '영구 하이브리드 운영이 핵심입니다.' },
      { label: '대역폭이 좁고 페타바이트급', on: [2], note: '1Gbps로 1PB는 약 93일이 걸립니다. 물리 장치로 옮깁니다.' },
    ],
  },
  'rr-vs-maz': {
    boxes: [
      { name: 'Multi-AZ', sub: '동기, 자동 페일오버' },
      { name: 'Read Replica', sub: '비동기, 수동 승격' },
      { name: 'Multi-AZ Cluster', sub: 'Readable Standby 2개' },
    ],
    options: [
      { label: 'AZ 장애에도 자동으로 살아남기', on: [0], note: 'Standby가 자동 승격되며 60~120초가 걸립니다.' },
      { label: '읽기 트래픽을 나누고 싶다', on: [1, 2], note: '일반 Multi-AZ의 Standby는 읽기를 받지 않습니다. Replica나 Multi-AZ Cluster를 씁니다.' },
      { label: '다른 리전으로 DR', on: [1], note: 'Cross-Region Read Replica를 수동으로 Promote합니다. RPO는 0이 아닙니다.' },
      { label: 'RPO를 0에 가깝게', on: [0], note: 'Standby 확인 없이는 커밋하지 않기 때문입니다.' },
      { label: '읽기도 받고 페일오버도 빠르게', on: [2], note: '1 Writer와 2 Readable Standby이며 페일오버가 35초 이내로 줄어듭니다.' },
    ],
  },
  'aurora-endpoint': {
    boxes: [
      { name: 'Cluster Endpoint', sub: '현재 Writer' },
      { name: 'Reader Endpoint', sub: '모든 Reader에 분산' },
      { name: 'Custom Endpoint', sub: '지정한 Reader 집합' },
      { name: 'Instance Endpoint', sub: '특정 인스턴스' },
    ],
    options: [
      { label: '쓰기와 트랜잭션', on: [0], note: '페일오버가 나면 자동으로 새 Writer를 가리킵니다.' },
      { label: '읽기를 고르게 분산', on: [1], note: '연결을 맺을 때 Round-Robin으로 고릅니다. 이미 열린 연결은 그대로입니다.' },
      { label: '분석 쿼리는 큰 Reader에만', on: [2], note: '특정 Reader 묶음을 지정해 워크로드를 분리합니다.' },
      { label: '디버깅으로 한 인스턴스만', on: [3], note: '일반 운영에서는 권장하지 않습니다.' },
    ],
  },
  'ddb-partition': {
    boxes: [
      { name: 'userId, orderId', sub: '값이 다양' },
      { name: '날짜', sub: '오늘 값에 쓰기 집중' },
      { name: 'status, boolean', sub: '값이 몇 개뿐' },
      { name: 'Write Sharding', sub: '키#1 ~ 키#N' },
    ],
    options: [
      { label: '카디널리티가 높고 고르게 분포', on: [0], note: '해시로 파티션에 고르게 퍼져 좋은 키입니다.' },
      { label: '파티션 키를 현재 날짜로 둔다', on: [1], note: '오늘 파티션에 쓰기가 몰려 파티션당 1000 WCU에서 스로틀링됩니다.' },
      { label: '값이 둘뿐인 status', on: [2], note: '두 파티션에만 몰립니다.' },
      { label: '인기 상품 하나에 쓰기가 몰린다', on: [3], note: '랜덤 접미사로 N개에 분산하되 읽을 때 N개를 모아야 합니다.' },
    ],
  },
  'lsi-gsi-pick': {
    boxes: [
      { name: 'LSI', sub: '같은 파티션 키, 다른 정렬 키' },
      { name: 'GSI', sub: '완전히 다른 키' },
    ],
    options: [
      { label: '강한 일관성 읽기가 필요', on: [0], note: 'GSI에서 ConsistentRead를 요청하면 오류가 납니다.' },
      { label: '테이블을 만든 뒤에 추가', on: [1], note: 'LSI는 테이블 생성 시에만 만들 수 있습니다.' },
      { label: '다른 속성으로 조회 (예: status)', on: [1], note: '새 파티션 키와 정렬 키로 정의합니다. 결과적 일관성만 됩니다.' },
      { label: '별도 용량과 비용', on: [1], note: 'GSI는 자체 WCU와 RCU를 가집니다. 최대 20개입니다.' },
      { label: '파티션당 10GB를 테이블과 공유', on: [0], note: '최대 5개입니다.' },
    ],
  },
  'cache-pick': {
    boxes: [
      { name: 'Cache-Aside', sub: '미스일 때 채움' },
      { name: 'Write-Through', sub: '쓸 때 캐시와 DB 함께' },
      { name: 'Write-Behind', sub: '캐시에 먼저, DB는 나중' },
      { name: 'TTL', sub: '만료 시간' },
    ],
    options: [
      { label: '읽힌 데이터만 캐시에 두고 싶다', on: [0], note: '캐시 장애 시 DB로 폴백합니다. 처음 요청은 항상 미스입니다.' },
      { label: '캐시를 항상 최신으로 유지', on: [1], note: '쓰기가 느려지고 읽히지 않는 데이터도 채워집니다.' },
      { label: '쓰기 성능이 최우선', on: [2], note: '캐시 장애 때 DB에 반영되지 않은 데이터를 잃을 수 있습니다.' },
      { label: '오래된 데이터를 시간으로 제한', on: [3], note: '짧으면 효율이 낮고 길면 Stale Data가 오래갑니다.' },
    ],
  },
  'cache-engine-pick': {
    boxes: [
      { name: 'ElastiCache Redis', sub: '범용, 풍부한 구조' },
      { name: 'Memcached', sub: '단순, 멀티스레드' },
      { name: 'MemoryDB', sub: '내구성 있는 원본 DB' },
      { name: 'DAX', sub: 'DynamoDB 전용' },
    ],
    options: [
      { label: '세션, 리더보드, 일반 캐시', on: [0], note: '시험에서 Redis와 Memcached 중 대부분은 Redis가 정답입니다.' },
      { label: '영속성과 복제가 필요 없고 멀티스레드 효율이 중요', on: [1], note: '이런 키워드가 명시될 때만 Memcached입니다.' },
      { label: '캐시가 아니라 Redis를 주 DB로, 손실 불가', on: [2], note: '트랜잭션 로그로 내구성을 보장합니다.' },
      { label: 'DynamoDB 읽기를 코드 변경 없이 가속', on: [3], note: 'SDK만 바꾸면 되지만 강한 일관성 읽기는 캐시를 거치지 않고 DynamoDB로 전달됩니다.' },
    ],
  },
  'db-pick': {
    boxes: [
      { name: 'RDS Multi-AZ', sub: '동기, 자동 페일오버' },
      { name: 'Read Replica', sub: '비동기, 읽기 분산' },
      { name: 'Aurora', sub: '공유 스토리지, Replica 15개' },
      { name: 'DynamoDB', sub: 'Key-Value, 파티션 키' },
      { name: 'DAX', sub: 'DynamoDB 전용 캐시' },
      { name: 'MemoryDB', sub: '내구성 있는 Redis' },
    ],
    options: [
      { label: '가용성, 장애 자동 복구, 다운타임 최소', on: [0], note: 'HA가 목적이면 Multi-AZ입니다.' },
      { label: '읽기 부하, 지역별 읽기', on: [1], note: '읽기 확장이 목적이면 Read Replica입니다.' },
      { label: '빠른 페일오버, Replica 15개, 리전 간 1초 미만', on: [2], note: '변동 트래픽에는 Serverless v2도 맞습니다.' },
      { label: '모든 리전에서 쓰기, NoSQL', on: [3], note: 'Global Tables가 Active-Active를 제공합니다.' },
      { label: 'DynamoDB 읽기를 코드 변경 없이 마이크로초로', on: [4], note: 'SDK만 바꿉니다.' },
      { label: '데이터 손실 불가인 Redis 메인 DB', on: [5], note: '캐시 용도로 손실을 감내할 수 있으면 ElastiCache Redis입니다.' },
    ],
  },
  'invoke-pick': {
    boxes: [
      { name: '동기', sub: '호출자가 결과를 기다림' },
      { name: '비동기', sub: '즉시 ACK, 자동 재시도 2회' },
      { name: '이벤트 소스 매핑', sub: 'Lambda가 소스를 폴링' },
    ],
    options: [
      { label: 'API Gateway나 ALB가 호출', on: [0], note: '재시도는 호출자의 책임이고 Lambda가 재시도하지 않습니다.' },
      { label: 'S3 이벤트 알림이 호출', on: [1], note: 'S3는 응답을 기다리지 않습니다. 실패하면 Lambda가 2회 재시도하고 DLQ나 Destinations로 보냅니다.' },
      { label: 'SNS, EventBridge가 호출', on: [1], note: '비동기 호출입니다.' },
      { label: 'SQS를 소비', on: [2], note: '실패한 메시지는 가시성 타임아웃 후 큐로 돌아가고 ReportBatchItemFailures로 실패 항목만 다시 처리합니다.' },
      { label: 'Kinesis나 DynamoDB Streams를 소비', on: [2], note: '샤드당 순서대로 처리하고 실패한 배치를 계속 재시도합니다. bisect로 문제 항목을 가릅니다.' },
    ],
  },
  'concurrency-pick': {
    boxes: [
      { name: 'Reserved', sub: '전용 몫 확보와 상한' },
      { name: 'Provisioned', sub: '미리 데워 둔 실행 환경' },
    ],
    options: [
      { label: '다른 함수의 폭증이 내 몫을 빼앗지 못하게', on: [0], note: '중요 함수를 보호합니다. 예약 자체는 무료입니다.' },
      { label: 'DB 과부하를 막으려 동시 실행을 제한', on: [0], note: '상한을 넘으면 429로 스로틀링합니다.' },
      { label: '콜드 스타트를 없애고 싶다', on: [1], note: '지정한 수만큼 항상 워밍업하고 요청이 없어도 과금됩니다.' },
      { label: 'P99 지연 SLA를 지켜야 한다', on: [1], note: '피크 시간만 늘리려면 Application Auto Scaling을 연동합니다.' },
      { label: 'Reserved는 콜드 스타트를 줄이는가', on: [0], note: '줄이지 않습니다. 격리와 상한만 담당합니다.' },
    ],
  },
  'lambda-net': {
    boxes: [
      { name: 'VPC 밖', sub: '기본 상태' },
      { name: 'VPC 프라이빗 서브넷', sub: 'ENI에 프라이빗 IP' },
      { name: 'NAT Gateway 추가', sub: '인터넷으로 나감' },
    ],
    options: [
      { label: '인터넷 API만 호출', on: [0], note: '기본 상태에서는 인터넷에 닿지만 VPC 안의 RDS에는 닿지 못합니다.' },
      { label: 'VPC 안의 RDS만 접근', on: [1], note: 'ENI를 통해 프라이빗 리소스에 접근합니다.' },
      { label: 'RDS와 외부 API를 모두 호출', on: [1, 2], note: '퍼블릭 서브넷에 둬도 퍼블릭 IP를 받지 못하므로 NAT Gateway가 필요합니다.' },
      { label: 'DynamoDB와 S3만 호출', on: [1], note: 'Gateway Endpoint를 쓰면 NAT 없이 접근하고 비용도 줄입니다.' },
    ],
  },
  'apigw-type-pick': {
    boxes: [
      { name: 'REST API', sub: '기능 최다, 가장 비쌈' },
      { name: 'HTTP API', sub: '단순, 약 70% 저렴' },
      { name: 'WebSocket API', sub: '영구 양방향 연결' },
    ],
    options: [
      { label: 'API Key와 Usage Plan으로 파트너 관리', on: [0], note: 'REST에서만 가능합니다.' },
      { label: '응답 캐싱이나 VTL 변환이 필요', on: [0], note: '캐싱과 매핑 템플릿은 REST 전용입니다.' },
      { label: 'Auth0, Okta 같은 외부 OIDC 토큰 검증', on: [1], note: 'JWT Authorizer는 HTTP API에서 선언적으로 설정합니다.' },
      { label: '새 마이크로서비스 API를 싸고 단순하게', on: [1], note: '기본은 HTTP API, 필요할 때만 REST로 갑니다.' },
      { label: '채팅, 알림, 실시간 시세', on: [2], note: '서버가 먼저 메시지를 푸시합니다.' },
    ],
  },
  'apigw-auth-pick': {
    boxes: [
      { name: 'IAM SigV4', sub: '서비스 간 통신' },
      { name: 'Cognito 토큰', sub: '웹, 모바일 사용자' },
      { name: 'Lambda Authorizer', sub: '커스텀 로직' },
      { name: 'API Key + Usage Plan', sub: '사용량 제어' },
      { name: 'JWT Authorizer', sub: '외부 OIDC, HTTP API' },
    ],
    options: [
      { label: '내부 서비스끼리 호출', on: [0], note: 'AWS Signature V4 서명을 씁니다.' },
      { label: '앱 사용자가 Cognito로 로그인', on: [1], note: 'HTTP API는 JWT Authorizer의 issuer를 Cognito로 지정해도 됩니다.' },
      { label: '레거시 SSO와 통합', on: [2], note: '결과를 TTL 동안 캐싱할 수 있습니다. 길면 취소가 늦게 반영됩니다.' },
      { label: '월별 호출 한도를 제한', on: [3], note: '인증이 아니라 사용량 관리 수단이며 REST만 지원합니다.' },
      { label: 'Okta 토큰을 코드 없이 검증', on: [4], note: 'Lambda 없이 선언적으로 설정합니다.' },
    ],
  },
  'sfn-pick': {
    boxes: [
      { name: 'Standard', sub: '최대 1년, exactly-once' },
      { name: 'Express', sub: '최대 5분, 초당 10만 이상' },
    ],
    options: [
      { label: '결제 처리처럼 중복 실행이 치명적', on: [0], note: '각 상태 전환이 exactly-once입니다.' },
      { label: '사람 승인을 며칠 기다리는 프로세스', on: [0], note: 'waitForTaskToken으로 최대 1년까지 무비용 대기합니다.' },
      { label: 'IoT 이벤트를 대량으로 짧게 처리', on: [1], note: '처리량이 높고 실행 수와 시간으로 과금됩니다.' },
      { label: '실행 이력을 콘솔에서 상세 추적', on: [0], note: 'Express는 CloudWatch Logs에 따로 남겨야 합니다.' },
    ],
  },
  'appsync-pick': {
    boxes: [
      { name: 'AppSync', sub: 'GraphQL, 구독' },
      { name: 'API Gateway', sub: 'REST, HTTP' },
    ],
    options: [
      { label: '모바일과 웹이 같은 API에서 다른 필드를 원함', on: [0], note: '클라이언트가 필드를 결정합니다.' },
      { label: '한 화면에서 여러 서비스 데이터를 합침', on: [0], note: '한 쿼리에서 여러 소스를 조합합니다.' },
      { label: '오프라인 동기화가 필요한 모바일 앱', on: [0], note: 'Amplify DataStore를 씁니다.' },
      { label: '파트너에게 API Key와 Usage Plan 제공', on: [1], note: 'REST API의 기능입니다.' },
      { label: '단순한 REST CRUD API', on: [1], note: '기존 REST 클라이언트와 호환됩니다.' },
    ],
  },
  'ecs-launch-pick': {
    boxes: [
      { name: 'EC2 Launch Type', sub: '인스턴스를 직접 관리' },
      { name: 'Fargate', sub: '서버 관리 없음' },
    ],
    options: [
      { label: 'GPU가 필요한 워크로드', on: [0], note: 'Fargate는 GPU를 지원하지 않습니다.' },
      { label: '운영을 단순화하고 싶다', on: [1], note: '인프라 관리를 AWS가 맡습니다.' },
      { label: '태스크별 전용 커널로 보안 격리', on: [1], note: '태스크마다 Firecracker MicroVM을 씁니다.' },
      { label: '대형 클러스터에서 높은 밀도', on: [0], note: '인스턴스 단가로 효율을 높입니다.' },
      { label: '배치 워커 비용을 더 줄이고 싶다', on: [1], note: 'Fargate Spot은 최대 70% 절감합니다.' },
    ],
  },
  'ecs-roles': {
    boxes: [
      { name: 'Task Execution Role', sub: 'ECS 에이전트가 사용' },
      { name: 'Task Role', sub: '컨테이너 안 코드가 사용' },
    ],
    options: [
      { label: 'ECR에서 이미지 pull', on: [0], note: '태스크 시작에 필요한 권한입니다.' },
      { label: 'CloudWatch Logs에 로그 전송', on: [0], note: '에이전트가 씁니다.' },
      { label: 'Secrets Manager 값을 환경변수로 주입', on: [0], note: '컨테이너 시작 전에 에이전트가 읽습니다.' },
      { label: '앱 코드가 S3와 DynamoDB를 호출', on: [1], note: '애플리케이션 권한은 Task Role에 둡니다.' },
      { label: '앱이 SQS에 메시지 전송', on: [1], note: 'Task Role을 서비스별로 최소 권한으로 설정합니다.' },
    ],
  },
  'deploy-pick': {
    boxes: [
      { name: 'Rolling', sub: '기본, 나눠서 교체' },
      { name: 'Blue/Green', sub: '병렬 배포 후 전환' },
      { name: 'Canary', sub: '일부만 먼저' },
    ],
    options: [
      { label: '일반적인 서비스 업데이트', on: [0], note: '추가 비용이 없고 복잡도가 낮습니다.' },
      { label: '결제처럼 즉시 롤백이 중요', on: [1], note: '트래픽 전환으로 빠르게 되돌립니다.' },
      { label: '새 기능의 영향이 불확실', on: [2], note: '일부 트래픽으로 실환경 검증 후 확대합니다.' },
      { label: '알람이 울리면 자동 롤백', on: [2], note: 'CodeDeploy가 CloudWatch Alarm을 감시합니다.' },
    ],
  },
  'container-pick': {
    boxes: [
      { name: 'EKS', sub: 'Kubernetes 표준' },
      { name: 'ECS + EC2', sub: 'GPU, 높은 밀도' },
      { name: 'ECS + Fargate', sub: '노드 관리 없음' },
      { name: 'EKS + Fargate Profiles', sub: '일부만 서버리스' },
    ],
    options: [
      { label: '멀티 클라우드, CRD, Operator, Helm', on: [0], note: '벤더 독립적인 Kubernetes 생태계가 필요할 때입니다.' },
      { label: 'GPU나 특수 인스턴스', on: [1], note: 'Fargate는 GPU를 지원하지 않습니다. EKS의 EC2 노드도 가능합니다.' },
      { label: '노드 관리 부담 최소, 단순한 서비스', on: [2], note: '가장 단순한 서버리스 컨테이너 조합입니다.' },
      { label: '강한 커널 격리가 필요한 규제 산업', on: [2], note: '태스크마다 Firecracker MicroVM입니다.' },
      { label: 'EKS에서 일부 워크로드만 서버리스', on: [3], note: 'DaemonSet은 Fargate에서 쓸 수 없습니다.' },
    ],
  },
  'sqs-type-pick': {
    boxes: [
      { name: '표준 큐', sub: '무제한, 최소 한 번' },
      { name: 'FIFO 큐', sub: '순서 보장, 중복 제거' },
    ],
    options: [
      { label: '처리량이 매우 높고 순서는 상관없다', on: [0], note: '무제한 처리량이 강점입니다. 중복은 멱등성으로 막습니다.' },
      { label: '같은 고객 결제를 정확히 한 번, 순서대로', on: [1], note: 'MessageGroupId 단위로 순서를 지키고 5분 dedup window로 중복을 제거합니다.' },
      { label: '큐 이름이 .fifo로 끝난다', on: [1], note: 'FIFO는 .fifo 접미사가 필수입니다.' },
      { label: '요청 100만 건당 0.40달러', on: [0], note: 'FIFO는 약 25% 비쌉니다.' },
    ],
  },
  'sqs-scale-pick': {
    boxes: [
      { name: 'EC2 Auto Scaling', sub: 'Backlog Per Instance' },
      { name: 'Lambda ESM', sub: '자동으로 폴링과 확장' },
    ],
    options: [
      { label: '인스턴스당 백로그로 목표 추적', on: [0], note: '메시지 수를 인스턴스 수로 나눈 사용자 지정 지표를 씁니다.' },
      { label: '큐가 차면 동시 실행을 점진적으로 늘림', on: [1], note: '무한히 늘지는 않아서 스파이크에서는 지연이 생깁니다.' },
      { label: 'RDS 연결을 보호하려고 동시성 상한', on: [1], note: 'Maximum Concurrency 옵션을 ESM에 겁니다.' },
      { label: '배치 중 일부만 실패했을 때 실패 건만 재시도', on: [1], note: 'Partial Batch Response를 씁니다.' },
    ],
  },
  'sns-sqs-pick': {
    boxes: [
      { name: 'SQS', sub: '1:1 작업 분배, pull' },
      { name: 'SNS', sub: '1:N 브로드캐스트, push' },
      { name: 'SNS + SQS', sub: '팬아웃과 버퍼' },
    ],
    options: [
      { label: '한 메시지를 한 컨슈머가 처리', on: [0], note: '소비되면 사라지는 큐 모델입니다.' },
      { label: '같은 이벤트를 여러 시스템이 각자 알아야 함', on: [1, 2], note: '토픽에 한 번 발행해 fanout합니다.' },
      { label: '컨슈머가 느려져도 메시지를 잃지 않게', on: [2], note: 'SQS가 push와 처리 속도 사이의 충격 흡수재입니다.' },
      { label: '이메일과 모바일 푸시를 동시에', on: [1], note: 'SNS는 다양한 프로토콜로 push합니다.' },
    ],
  },
  'sns-filter-pick': {
    boxes: [
      { name: '구독 A', sub: 'order_placed + premium' },
      { name: '구독 B', sub: 'amount 100000 이상' },
      { name: '구독 C', sub: 'refund 제외 전부' },
    ],
    options: [
      { label: '프리미엄 고객, 15만원, order_placed', on: [0, 1, 2], note: '세 구독 모두 조건에 맞습니다.' },
      { label: '일반 고객, 15만원, order_placed', on: [1, 2], note: 'premium이 아니라 A는 받지 않습니다.' },
      { label: '일반 고객, 2만원, order_placed', on: [2], note: '금액 조건과 premium 조건이 모두 안 맞습니다.' },
    ],
  },
  'eb-pick': {
    boxes: [
      { name: 'SQS', sub: '작업 큐' },
      { name: 'SNS', sub: '단순 fanout' },
      { name: 'EventBridge', sub: '라우팅, SaaS, 스케줄' },
      { name: 'Pipes', sub: '점대점 통합' },
      { name: 'Kinesis', sub: '고처리량 스트림' },
    ],
    options: [
      { label: '컨슈머가 자기 속도로 작업을 가져간다', on: [0], note: '한 메시지를 한 컨슈머가 처리합니다.' },
      { label: '매우 높은 TPS의 단순 알림 fanout', on: [1], note: '처리량과 지연은 SNS가 낫습니다.' },
      { label: 'Zendesk, Auth0 같은 SaaS 이벤트로 자동화', on: [2], note: 'Partner Bus와 rule로 통합합니다.' },
      { label: '수백만 개 스케줄을 정확한 시간에 발화', on: [2], note: 'EventBridge Scheduler를 씁니다.' },
      { label: 'DynamoDB Streams를 코드 없이 Step Functions로', on: [3], note: 'Source, Filter, Enrich, Target을 설정으로 만듭니다.' },
      { label: '초당 수십만 건 스트림과 replay', on: [4], note: 'EventBridge는 처리량이 약점입니다.' },
    ],
  },
  'kinesis-pick': {
    boxes: [
      { name: 'Data Streams', sub: '원시 스트림, replay' },
      { name: 'Firehose', sub: '자동 적재, 분 단위' },
      { name: 'Managed Flink', sub: '스트림 처리' },
      { name: 'MSK', sub: 'Kafka 호환' },
    ],
    options: [
      { label: '다중 컨슈머와 replay가 필요한 실시간 ingest', on: [0], note: '직접 컨슈머를 짜는 대신 유연합니다.' },
      { label: 'S3, Redshift, OpenSearch에 분 단위로 적재', on: [1], note: '샤드도 컨슈머 코드도 없습니다. near-real-time입니다.' },
      { label: '윈도우 집계와 실시간 이상 탐지', on: [2], note: 'event time과 watermark를 다룹니다.' },
      { label: '기존 Kafka 자산을 그대로 옮긴다', on: [3], note: 'Kafka API와 생태계를 유지합니다.' },
    ],
  },
  'efo-pick': {
    boxes: [
      { name: 'Standard Consumer', sub: '샤드당 2MB/s 공유, polling' },
      { name: 'Enhanced Fan-out', sub: '컨슈머마다 2MB/s, push' },
    ],
    options: [
      { label: '컨슈머가 1~2개이고 지연이 덜 중요', on: [0], note: '추가 비용이 거의 없습니다.' },
      { label: '한 스트림을 3개 이상이 동시에 처리', on: [1], note: '컨슈머가 늘어도 처리량이 나뉘지 않습니다.' },
      { label: '실시간 부정거래 탐지처럼 지연이 중요', on: [1], note: 'push로 평균 약 70ms입니다.' },
      { label: '비용을 최소화', on: [0], note: 'EFO는 컨슈머와 샤드 시간당 추가 비용이 듭니다.' },
    ],
  },
  'sqs-kinesis-pick': {
    boxes: [
      { name: 'SQS', sub: '작업 큐, 한 번 소비' },
      { name: 'Kinesis', sub: '로그, 다중 소비, replay' },
      { name: 'Firehose', sub: '분 단위 적재' },
    ],
    options: [
      { label: '디커플링, 작업 큐, 비동기 처리', on: [0], note: '한 메시지를 한 컨슈머가 처리합니다.' },
      { label: '여러 시스템이 같은 데이터를 독립 소비', on: [1], note: 'SNS fanout도 가능하지만 replay는 Kinesis입니다.' },
      { label: '과거 데이터를 다시 처리', on: [1], note: '최대 365일 보존합니다.' },
      { label: '엄격한 순서와 높은 TPS', on: [1], note: 'FIFO SQS는 처리량 한계가 있습니다.' },
      { label: '분 단위로 S3에 적재', on: [2], note: '초 단위 실시간은 KDS입니다.' },
    ],
  },
  'msg-decision': {
    boxes: [
      { name: 'SQS', sub: '점대점 큐' },
      { name: 'SNS', sub: '토픽 팬아웃' },
      { name: 'EventBridge', sub: '규칙 기반 라우팅' },
      { name: 'Kinesis', sub: '재생 가능한 로그' },
    ],
    options: [
      { label: '한 명이 처리하고 끝', on: [0], note: '가시성 타임아웃이 단일 소유권을 보장합니다.' },
      { label: '여러 시스템에 같은 이벤트를 배달', on: [1, 2], note: '단순 fanout은 SNS, 이벤트 모양으로 나누려면 EventBridge입니다.' },
      { label: 'SaaS나 AWS 서비스 이벤트로 자동화', on: [2], note: '스케줄과 패턴 필터링도 EventBridge입니다.' },
      { label: '과거 이벤트를 다시 읽어야 함', on: [3], note: '보관 기간 안이면 새 컨슈머도 처음부터 재생합니다.' },
      { label: '수억 건의 단순 fanout, 비용이 중요', on: [1], note: 'EventBridge는 이벤트당 비용이 훨씬 큽니다.' },
    ],
  },
  'kms-key-pick': {
    boxes: [
      { name: 'AWS Owned', sub: '무료, 노출 없음' },
      { name: 'AWS Managed', sub: 'aws/서비스, 정책 고정' },
      { name: 'Customer Managed', sub: '정책 자유, 감사 추적' },
      { name: 'CloudHSM', sub: '전용 HSM, 단일 테넌트' },
    ],
    options: [
      { label: '특정 IAM Role만 복호화하도록 세밀하게 통제', on: [2], note: '키 정책을 직접 쓸 수 있는 것은 Customer Managed부터입니다.' },
      { label: '키 생성과 사용을 CloudTrail로 감사', on: [2, 3], note: 'Owned와 Managed는 감사 요구에 답하기 어렵습니다.' },
      { label: '기본 암호화만 켜면 충분하고 비용은 0', on: [0, 1], note: '통제권이 거의 없는 대신 운영 부담도 없습니다.' },
      { label: '다른 고객과 같은 HSM에 두면 안 된다는 규제', on: [3], note: '단일 테넌트 HSM이 필요할 때만 CloudHSM입니다.' },
    ],
  },
  'secret-store-pick-w8': {
    boxes: [
      { name: 'Secrets Manager', sub: '자동 회전, 멀티 리전' },
      { name: 'Parameter Store', sub: '무료 구성 저장소' },
    ],
    options: [
      { label: '30일마다 RDS 비밀번호를 자동으로 바꾼다', on: [0], note: '회전은 Secrets Manager만 깔끔하게 처리합니다.' },
      { label: '비용 0으로 DB 호스트명과 기능 플래그 저장', on: [1], note: 'Standard tier는 무료입니다.' },
      { label: '/prod/app 아래 전체를 한 번에 로드', on: [1], note: '계층 경로와 GetParametersByPath를 씁니다.' },
      { label: '다른 리전으로 자동 복제하고 다른 계정과 공유', on: [0], note: '멀티 리전 복제와 리소스 정책이 있습니다.' },
      { label: 'SecureString이면 회전도 된다', on: [], note: '아닙니다. SecureString은 KMS 암호화만 제공합니다.' },
    ],
  },
  'hsm-pick-w8': {
    boxes: [
      { name: 'KMS CMK', sub: '다중 테넌트, 운영 부담 없음' },
      { name: 'CloudHSM', sub: '단일 테넌트, 직접 운영' },
      { name: 'KMS XKS', sub: '외부 HSM을 KMS에 연결' },
    ],
    options: [
      { label: '대부분의 암호화와 컴플라이언스', on: [0], note: 'KMS와 CMK 정책으로 충분합니다.' },
      { label: '규제가 고객 전용 단일 테넌트 HSM을 요구', on: [1], note: 'HSM과 키를 고객이 독점 제어합니다.' },
      { label: '온프레미스 HSM에서 이전, 웹 서버 SSL 키 보호', on: [1], note: 'PKCS#11, JCE로 직접 통신합니다.' },
      { label: '키는 우리 HSM에 두고 AWS 서비스 통합은 그대로', on: [2], note: '외부 HSM이 다운되면 그 키는 쓸 수 없습니다.' },
    ],
  },
  'cognito-pool-pick-w8': {
    boxes: [
      { name: 'User Pool', sub: '누구인지, JWT 발급' },
      { name: 'Identity Pool', sub: 'AWS 임시 자격증명' },
      { name: 'IAM Identity Center', sub: '직원의 AWS 콘솔 SSO' },
    ],
    options: [
      { label: '회원 가입, 로그인, MFA, 소셜 로그인', on: [0], note: '사용자 디렉터리와 JWT는 User Pool입니다.' },
      { label: '모바일 앱이 S3에 직접 업로드', on: [0, 1], note: '로그인은 User Pool, 자격증명은 Identity Pool이 맡아 둘을 조합합니다.' },
      { label: '직원이 우리가 만든 SaaS에 SSO', on: [0], note: 'User Pool과 SAML IdP입니다.' },
      { label: '직원이 AWS 콘솔과 CLI에 SSO', on: [2], note: '직원용 AWS 접근은 IAM Identity Center입니다.' },
    ],
  },
  'sec-service-pick-w8': {
    boxes: [
      { name: 'WAF', sub: 'L7 웹 공격' },
      { name: 'Shield', sub: 'L3/L4 DDoS' },
      { name: 'GuardDuty', sub: '행위 기반 위협' },
      { name: 'Inspector', sub: '취약점 스캔' },
      { name: 'Macie', sub: 'S3의 PII' },
      { name: 'Security Hub', sub: '통합과 점수' },
    ],
    options: [
      { label: 'SQL injection과 XSS 차단', on: [0], note: '응용 계층 공격은 WAF입니다.' },
      { label: '대규모 DDoS와 비용 보호', on: [1], note: 'Shield Advanced의 cost protection입니다.' },
      { label: '비정상 API 호출과 악성 IP 통신 탐지', on: [2], note: '행위 기반이라 CloudTrail과 Flow Logs를 분석합니다.' },
      { label: 'EC2와 컨테이너 이미지의 CVE 스캔', on: [3], note: '정적 취약점 스캔입니다.' },
      { label: 'S3 안의 주민번호와 카드번호 탐지', on: [4], note: '객체 콘텐츠를 ML로 분류합니다.' },
      { label: '여러 서비스 결과를 모아 컴플라이언스 점수', on: [5], note: '근본 원인 분석은 Detective입니다.' },
    ],
  },
  'cw-metric-log-pick-w9': {
    boxes: [
      { name: '메트릭', sub: '사전 집계된 시계열' },
      { name: '로그', sub: 'raw 이벤트 텍스트' },
      { name: 'CloudWatch Agent', sub: '게스트 OS 안쪽 정보' },
    ],
    options: [
      { label: '6개월 전 CPU 추세를 빠르고 싸게 보기', on: [0], note: '자동 다운샘플링되어 장기 추세에 충분합니다.' },
      { label: '그 1초에 정확히 무슨 일이 있었는지', on: [1], note: '집계되지 않은 raw 맥락이 남아 있습니다.' },
      { label: 'EC2의 메모리와 디스크 여유 공간 알람', on: [2], note: '하이퍼바이저는 게스트 안쪽을 볼 수 없어 Agent를 설치합니다.' },
    ],
  },
  'cw-subfilter-pick-w9': {
    boxes: [
      { name: 'Lambda', sub: '이벤트당 즉시 호출' },
      { name: 'Kinesis Data Streams', sub: '순서, 다중 컨슈머' },
      { name: 'Firehose', sub: '버퍼링 후 배치 적재' },
    ],
    options: [
      { label: '루트 로그인 로그를 보고 즉시 알림', on: [0], note: '저지연, 소량 처리입니다.' },
      { label: '여러 컨슈머가 같은 로그 스트림을 동시에 처리', on: [1], note: '순서 보장과 다중 읽기입니다.' },
      { label: 'S3에 모아 분석하거나 OpenSearch로 적재', on: [2], note: '배치 적재 대상입니다.' },
    ],
  },
  'ct-event-pick-w9': {
    boxes: [
      { name: '관리 이벤트', sub: '제어 평면, 90일 무료' },
      { name: '데이터 이벤트', sub: '데이터 평면, 별도 과금' },
      { name: 'Organization Trail', sub: '멤버 계정이 끌 수 없음' },
    ],
    options: [
      { label: 'IAM 사용자 생성과 보안 그룹 수정 추적', on: [0], note: '리소스의 구성과 권한을 바꾸는 행위입니다.' },
      { label: '누가 이 S3 객체를 GetObject 했는가', on: [1], note: '기본으로 꺼져 있어 켜야 합니다.' },
      { label: '수백 개 계정을 빠짐없이 감사', on: [2], note: '새 계정도 자동으로 합류합니다.' },
    ],
  },
  'ct-three-logs-w9': {
    boxes: [
      { name: 'CloudTrail', sub: '누가 무엇을 했나' },
      { name: 'Config', sub: '지금 상태와 규칙 준수' },
      { name: 'VPC Flow Logs', sub: '어떤 트래픽이 흘렀나' },
    ],
    options: [
      { label: '누가 보안 그룹을 0.0.0.0/0으로 열었나', on: [0], note: 'API 호출 행위자를 묻는 질문입니다.' },
      { label: '지금 어떤 SG들이 0.0.0.0/0을 가지고 있나', on: [1], note: '현재 구성 상태와 규칙 평가입니다.' },
      { label: '그 열린 포트로 어떤 IP가 접속을 시도했나', on: [2], note: '패킷 메타데이터입니다.' },
    ],
  },
  'config-rule-pick-w9': {
    boxes: [
      { name: 'Managed Rule', sub: 'AWS가 만든 규칙' },
      { name: 'Custom Rule', sub: 'Lambda나 Guard' },
      { name: 'Conformance Pack', sub: '규제 단위 묶음' },
      { name: 'Aggregator', sub: '멀티 계정, 리전 통합' },
    ],
    options: [
      { label: '암호화되지 않은 EBS 볼륨 탐지', on: [0], note: 'encrypted-volumes 같은 관리형 규칙이 있습니다.' },
      { label: '회사 고유의 태그 규칙을 코드로 검사', on: [1], note: 'Lambda나 Guard로 직접 작성합니다.' },
      { label: 'PCI DSS에 필요한 규칙 50개를 한 번에 배포', on: [2], note: '규제 프레임워크 단위 템플릿입니다.' },
      { label: '조직 전체의 컴플라이언스를 한 계정에서 조회', on: [3], note: '멀티 계정과 멀티 리전 데이터를 통합합니다.' },
    ],
  },
  'ssm-tool-pick-w9': {
    boxes: [
      { name: 'Session Manager', sub: '키 없는 셸 접속' },
      { name: 'Run Command', sub: '다수 인스턴스 일괄 실행' },
      { name: 'Patch Manager', sub: '패치 기준과 점검 시간' },
      { name: 'Automation', sub: 'Runbook 자동 교정' },
    ],
    options: [
      { label: '프라이빗 EC2에 SSH 키와 22번 포트 없이 접속', on: [0], note: '인바운드 포트 0개로 IAM 권한만 씁니다.' },
      { label: '태그가 production인 서버 전체에 명령 실행', on: [1], note: '동시성과 오류 임계값을 설정합니다.' },
      { label: '일요일 새벽에만 보안 패치를 점진적으로 적용', on: [2], note: 'Maintenance Windows와 함께 씁니다.' },
      { label: 'Config 위반을 자동으로 고치기', on: [3], note: 'Config Rule과 연결된 교정 단계입니다.' },
    ],
  },
  'xray-path-pick-w9': {
    boxes: [
      { name: 'Lambda', sub: 'Active Tracing만 켜기' },
      { name: 'ECS, EKS, EC2', sub: '데몬을 직접 실행' },
      { name: 'ADOT', sub: 'OpenTelemetry 배포판' },
    ],
    options: [
      { label: '별도 설치 없이 트레이싱 시작', on: [0], note: '데몬 상당 기능이 실행 환경에 내장되어 있습니다.' },
      { label: '컨테이너나 서버에서 X-Ray SDK 사용', on: [1], note: '사이드카나 호스트 프로세스로 데몬을 띄웁니다.' },
      { label: '벤더 중립으로 X-Ray와 Jaeger에 모두 보내기', on: [2], note: '한 번 OTel로 계측하면 락인을 줄입니다.' },
    ],
  },
  'ops-tool-pick-w9': {
    boxes: [
      { name: 'X-Ray', sub: '내 코드와 호출의 지연' },
      { name: 'Trusted Advisor', sub: '모범 사례 권고' },
      { name: 'Health Dashboard', sub: 'AWS 측 사고' },
      { name: 'Compute Optimizer', sub: '적정 크기 산정' },
    ],
    options: [
      { label: '느린 Lambda의 원인이 다운스트림 호출인지', on: [0], note: '트레이싱 고유의 능력입니다.' },
      { label: '열린 포트와 저활용 자원 같은 계정 점검', on: [1], note: '여섯 카테고리로 점검합니다.' },
      { label: '내 인스턴스가 도는 하드웨어의 예정된 점검', on: [2], note: 'Health API와 EventBridge로 자동 대응합니다.' },
      { label: 'm5.2xlarge를 줄여도 되는지', on: [3], note: 'ML이 구체적인 타입을 권장합니다.' },
    ],
  },
  'sp-pick-w10': {
    boxes: [
      { name: 'Compute SP', sub: '~66%, 가장 유연' },
      { name: 'EC2 Instance SP', sub: '~72%, 패밀리와 리전 고정' },
      { name: 'Reserved Instance', sub: 'RDS 등 매니지드 DB' },
    ],
    options: [
      { label: 'EC2, Fargate, Lambda를 한 약정으로 덮고 싶다', on: [0], note: '인스턴스 타입과 리전이 바뀌어도 할인이 따라옵니다.' },
      { label: '패밀리와 리전을 고정하는 대신 더 깎고 싶다', on: [1], note: '크기와 OS는 자유롭습니다.' },
      { label: 'RDS 비용을 1년 약정으로 줄인다', on: [2], note: '시험 키워드는 RDS, Redshift, ElastiCache에 RI입니다.' },
    ],
  },
  'cost-layer-pick-w10': {
    boxes: [
      { name: 'Savings Plans', sub: '24/7 안정 베이스라인' },
      { name: 'Spot', sub: '내결함성 배치와 실험' },
      { name: 'On-Demand', sub: '예측 불가능한 짧은 스파이크' },
      { name: 'Compute Optimizer', sub: '크기를 정밀화' },
    ],
    options: [
      { label: '항상 켜 둔 서비스의 기본 사용량', on: [0], note: '3년 약정이 가장 깊게 할인됩니다.' },
      { label: '중단돼도 체크포인트로 이어지는 배치 작업', on: [1], note: '최대 90% 절감하지만 2분 예고로 회수됩니다.' },
      { label: '예측할 수 없는 짧은 급증', on: [2], note: '약정하지 않고 쓴 만큼 냅니다.' },
      { label: 'CPU 5%만 쓰는 m5.4xlarge', on: [3], note: 'ML로 right-sizing 권장을 냅니다.' },
    ],
  },
  's3-class-pick-w10': {
    boxes: [
      { name: 'Standard', sub: '자주 접근, 최소 보관 없음' },
      { name: 'Standard-IA', sub: '30일, 검색료 있음' },
      { name: 'Intelligent-Tiering', sub: '패턴을 모를 때' },
      { name: 'Glacier, Deep Archive', sub: '90일, 180일 최소 보관' },
    ],
    options: [
      { label: '30일 안에 자주 바뀌거나 삭제되는 데이터', on: [0], note: 'IA로 옮기면 최소 과금 때문에 오히려 비쌉니다.' },
      { label: '자주 안 쓰지만 가끔 꺼내고 한 달 이상 둘 데이터', on: [1], note: '확실히 드물게 접근하는 데이터에 맞습니다.' },
      { label: '접근 패턴을 모르거나 변덕스럽다', on: [2], note: '불확실성을 S3에 맡기고 소액 수수료를 냅니다.' },
      { label: '규제 때문에 보관만 하고 거의 꺼내지 않는다', on: [3], note: '꺼낼 때 몇 시간을 기다릴 수 있어야 합니다.' },
    ],
  },
  'storage-cost-pick-w10': {
    boxes: [
      { name: 'Lifecycle', sub: '시간 기반 전환과 만료' },
      { name: 'Bucket Keys', sub: 'KMS 호출 99% 절감' },
      { name: 'gp3', sub: 'EBS 용량과 IOPS 분리' },
      { name: 'Storage Lens', sub: '사용량과 비용 가시화' },
    ],
    options: [
      { label: '로그를 30일 후 IA, 90일 후 Glacier로', on: [0], note: '온도 곡선이 뻔한 데이터에 맞습니다.' },
      { label: 'SSE-KMS 비용이 너무 높다', on: [1], note: '보안은 유지하고 KMS 호출만 줄입니다.' },
      { label: 'gp2에서 더 높은 IOPS를 얻으려 용량을 늘리는 중', on: [2], note: 'gp3는 용량과 IOPS를 독립 설정합니다.' },
      { label: '어떤 버킷에 미완료 멀티파트가 쌓였는지 찾기', on: [3], note: '유료 고급 메트릭이 권장까지 냅니다.' },
    ],
  },
  'transfer-path-pick-w10': {
    boxes: [
      { name: '같은 AZ', sub: '무료' },
      { name: '다른 AZ', sub: '양방향 GB당 요금' },
      { name: '다른 리전', sub: 'inter-region 전송료' },
      { name: '인터넷', sub: 'egress 요금' },
    ],
    options: [
      { label: '같은 AZ의 두 인스턴스가 통신', on: [0], note: '물리적으로 가장 가까워 요금이 없습니다.' },
      { label: 'Multi-AZ 복제와 NLB cross-zone', on: [1], note: '고가용성의 대가로 AZ 간 전송료가 붙습니다.' },
      { label: '리전 간 복제(CRR)', on: [2], note: '정말 필요한 데이터만 복제합니다.' },
      { label: '사용자에게 직접 내려받게 한다', on: [3], note: '나가는 데이터는 유료입니다. inbound는 대체로 무료입니다.' },
    ],
  },
  'transfer-fix-pick-w10': {
    boxes: [
      { name: 'Gateway Endpoint', sub: 'S3, DynamoDB 무료' },
      { name: 'CloudFront', sub: '캐시와 낮은 egress 단가' },
      { name: 'Interface Endpoint', sub: 'ENI와 GB 요금' },
      { name: 'Transit Gateway', sub: '처리 요금, 확장 편의' },
    ],
    options: [
      { label: 'NAT Gateway로 S3 트래픽이 폭증한다', on: [0], note: 'NAT와 인터넷을 우회하는 무료 경로입니다.' },
      { label: '글로벌 사용자에게 정적 콘텐츠를 배포', on: [1], note: 'origin에서 edge로 가는 구간이 무료입니다.' },
      { label: '인터넷에 노출하지 않고 다른 서비스에 사설 접근', on: [2], note: '트래픽이 적으면 NAT보다 비쌀 수 있습니다.' },
      { label: '수십 개의 VPC를 허브와 스포크로 연결', on: [3], note: '두 VPC만 잇는다면 Peering이 더 쌉니다.' },
    ],
  },
  'cost-tool-pick-w10': {
    boxes: [
      { name: 'Cost Explorer', sub: '빠른 그래프, 예측' },
      { name: 'CUR', sub: 'S3로 내보내 Athena 분석' },
      { name: 'Budgets', sub: '고정 임계값' },
      { name: 'Anomaly Detection', sub: 'ML 패턴 기반' },
    ],
    options: [
      { label: '지난달 EC2 비용이 왜 늘었는지 몇 번의 클릭으로', on: [0], note: '사전 집계된 데이터를 빠르게 탐색합니다.' },
      { label: '세분화된 청구 데이터를 Athena로 분석', on: [1], note: '시간과 리소스 단위 원본을 S3로 내보냅니다.' },
      { label: '이번 달 비용이 1000달러를 넘으면 알림', on: [2], note: '고정 한도를 넘으면 알립니다.' },
      { label: '평소와 다른 갑작스러운 급증을 잡고 싶다', on: [3], note: '시기마다 변동이 크면 고정 임계값은 무용합니다.' },
    ],
  },
  'advisor-tool-pick-w10': {
    boxes: [
      { name: 'Trusted Advisor', sub: '규칙 기반 임계값' },
      { name: 'Compute Optimizer', sub: 'ML right-sizing' },
      { name: 'Storage Lens', sub: 'S3 전용 대시보드' },
    ],
    options: [
      { label: '유휴 EIP와 미연결 EBS 같은 명백한 낭비', on: [0], note: '서비스 한도와 보안까지 폭넓게 점검합니다.' },
      { label: 'EC2의 최적 타입과 크기 추천', on: [1], note: '비용 가시화 도구가 아닙니다.' },
      { label: 'S3 클래스 분포와 미완료 멀티파트', on: [2], note: 'S3라는 특정 도메인을 깊게 봅니다.' },
    ],
  },
  'rto-rpo-pick-w11': {
    boxes: [
      { name: 'RPO', sub: '잃어도 되는 데이터의 시간 폭' },
      { name: 'RTO', sub: '허용되는 다운타임의 상한' },
    ],
    options: [
      { label: '복제 방식이 동기인가 비동기인가', on: [0], note: '동기 복제는 RPO를 0에 가깝게 만듭니다.' },
      { label: '복구 절차가 얼마나 자동화되어 있는가', on: [1], note: '스탠바이로 트래픽만 전환하면 수 분 이내입니다.' },
      { label: '데이터는 1시간치 잃어도 되지만 5분 안에 복구', on: [0, 1], note: '비동기 복제와 빠른 자동 페일오버가 정답입니다.' },
    ],
  },
  'multi-region-pick-w11': {
    boxes: [
      { name: 'Multi-AZ', sub: '같은 리전, 동기 복제' },
      { name: 'S3 CRR', sub: '비동기 객체 복제' },
      { name: 'DynamoDB Global Tables', sub: 'Active-Active 쓰기' },
      { name: 'Aurora Global', sub: '단일 라이터와 읽기 사본' },
    ],
    options: [
      { label: '단일 AZ 장애에도 RPO 0', on: [0], note: '리전 전체 장애에는 무력합니다.' },
      { label: '다른 리전 버킷으로 객체 복제', on: [1], note: '대부분 수 분 내이며 RTC를 켜면 15분 SLA입니다.' },
      { label: '여러 리전에서 모두 읽고 쓰는 NoSQL', on: [2], note: '충돌은 last-writer-wins로 해소합니다.' },
      { label: '관계형 DB의 리전 장애 대비', on: [3], note: '보조 리전을 보통 수 분 안에 쓰기로 승격합니다.' },
    ],
  },
  'dr-spectrum-pick-w11': {
    boxes: [
      { name: 'Backup & Restore', sub: '백업만, 컴퓨팅은 장애 후 생성' },
      { name: 'Pilot Light', sub: 'DB 복제, 앱은 꺼짐' },
      { name: 'Warm Standby', sub: '축소 풀스택 항상 켬' },
      { name: 'Active-Active', sub: '양쪽이 동시에 트래픽' },
    ],
    options: [
      { label: 'RTO가 시간 단위여도 되고 비용이 최우선', on: [0], note: '평소 비용은 백업 스토리지 값뿐입니다.' },
      { label: 'DB는 복제 중이지만 앱은 꺼져 있다', on: [1], note: '장애 시 앱을 켜고 스케일하는 시간이 듭니다.' },
      { label: '축소된 환경이 항상 트래픽을 받을 수 있게 떠 있다', on: [2], note: '스케일 업만 하면 되어 RTO가 수 분입니다.' },
      { label: 'RTO와 RPO가 거의 0이어야 한다', on: [3], note: '두 배 비용과 양방향 정합성을 감수합니다.' },
    ],
  },
  'backup-trust-w11': {
    boxes: [
      { name: '같은 계정의 백업', sub: '탈취되면 함께 삭제' },
      { name: 'Cross-Account', sub: '운영 계정이 뚫려도 생존' },
      { name: 'Cross-Region', sub: '리전 장애 대비' },
      { name: 'Vault Lock', sub: 'WORM, Compliance 모드는 루트도 삭제 불가' },
    ],
    options: [
      { label: '운영 계정과 같은 곳에 백업', on: [0], note: '운영을 지운 손이 백업도 지웁니다.' },
      { label: '자격 증명 탈취에 대비', on: [1], note: '백업을 별도 계정에 둡니다.' },
      { label: '리전 전체 재해에 대비', on: [2], note: '다른 리전으로 복사해 둡니다.' },
      { label: '규제 준수를 위한 변조 불가 백업', on: [3], note: 'Compliance 모드는 보존 기간 내 삭제를 막습니다.' },
    ],
  },
  'routing-pick-w11': {
    boxes: [
      { name: 'Latency', sub: '지연이 가장 낮은 리전' },
      { name: 'Geolocation', sub: '사용자의 나라와 대륙' },
      { name: 'Weighted', sub: '가중치 분배' },
      { name: 'Failover', sub: 'Health Check 결과' },
    ],
    options: [
      { label: '전 세계 사용자에게 가장 빠른 응답', on: [0], note: '네트워크 지연을 기준으로 리전을 고릅니다.' },
      { label: 'GDPR이나 언어별로 이 나라에는 이 콘텐츠', on: [1], note: 'default 레코드가 없으면 일부 사용자가 접속에 실패합니다.' },
      { label: '새 버전에 10%만 보내는 카나리', on: [2], note: 'TTL 캐싱 때문에 굵은 분배에만 맞습니다.' },
      { label: 'Active-Passive DR', on: [3], note: '주 리전이 비정상이면 보조 리전으로 돌립니다.' },
    ],
  },
  'resolver-pick-w11': {
    boxes: [
      { name: 'Alias', sub: 'zone apex를 AWS 리소스에' },
      { name: 'Private Hosted Zone', sub: 'VPC 내부 전용 이름' },
      { name: 'Inbound Endpoint', sub: '온프레미스에서 AWS로 질의' },
      { name: 'Outbound Endpoint', sub: 'AWS에서 온프레미스로 질의' },
      { name: 'DNSSEC', sub: '응답 무결성 서명' },
    ],
    options: [
      { label: 'example.com 루트를 ALB에 연결', on: [0], note: 'CNAME은 zone apex에 둘 수 없습니다.' },
      { label: 'db.internal.example.com 같은 사설 이름', on: [1], note: '인터넷에는 노출되지 않습니다.' },
      { label: '온프레미스가 AWS의 사설 이름을 해석', on: [2], note: 'VPN이나 Direct Connect가 먼저 필요합니다.' },
      { label: 'AWS 리소스가 온프레미스 DNS 이름을 해석', on: [3], note: '조건부 포워딩 규칙을 씁니다.' },
      { label: '캐시 포이즈닝을 막고 싶다', on: [4], note: '서명만 하며 질의를 암호화하지는 않습니다.' },
    ],
  },
  'sevenr-pick-w11': {
    boxes: [
      { name: 'Retire, Retain', sub: '옮기지 않는 선택' },
      { name: 'Rehost', sub: 'lift-and-shift' },
      { name: 'Replatform', sub: '약간 손봐서, 예: 관리형 RDS' },
      { name: 'Refactor', sub: '전면 재설계' },
    ],
    options: [
      { label: '더 이상 쓰지 않는 시스템', on: [0], note: '가장 좋은 마이그레이션은 옮기지 않는 것일 수 있습니다.' },
      { label: '다운타임과 노력을 최소로 데이터센터를 빠르게 비운다', on: [1], note: '부채를 그대로 옮기는 대신 속도를 얻습니다.' },
      { label: 'DB만 관리형 서비스로 바꾼다', on: [2], note: '노력과 위험이 중간입니다.' },
      { label: '서버리스와 관리형으로 클라우드 네이티브 이점을 얻는다', on: [3], note: '가장 비싸고 위험하지만 이점이 큽니다.' },
    ],
  },
  'snow-pick-w11': {
    boxes: [
      { name: 'DataSync', sub: '온라인, 네트워크가 충분할 때' },
      { name: 'Snowball Edge', sub: '오프라인 물리 장비' },
      { name: 'Snowball Compute', sub: '엣지에서 처리까지' },
      { name: 'Storage Gateway', sub: '영구 하이브리드 스토리지' },
    ],
    options: [
      { label: '10TB를 고대역폭 전용선으로 옮긴다', on: [0], note: '데이터가 크다고 무조건 Snow는 아닙니다.' },
      { label: '10TB인데 원격지라 회선이 부족하다', on: [1], note: '시간 안에 못 보내면 장비를 배송합니다.' },
      { label: '인터넷이 끊긴 선박에서 센서 데이터를 처리', on: [2], note: 'EC2, Lambda, GPU를 품고 있습니다.' },
      { label: '온프레미스와 클라우드를 영구히 잇는 캐시', on: [3], note: '일회성 마이그레이션 도구가 아닙니다.' },
    ],
  },
  'mgn-pick-w11': {
    boxes: [
      { name: 'DMS + SCT', sub: 'DB 데이터와 스키마' },
      { name: 'MGN', sub: '서버 통째로, 일회성' },
      { name: 'DRS', sub: 'DR, 상시 복제' },
    ],
    options: [
      { label: 'Oracle에서 Aurora PostgreSQL로, 다운타임 최소', on: [0], note: 'SCT로 스키마를 변환하고 Full Load + CDC를 씁니다.' },
      { label: '데이터센터의 서버를 코드 변경 없이 EC2로 영구 이전', on: [1], note: '컷오버 후 소스를 폐기합니다.' },
      { label: '운영은 그대로 두고 DR만 대비', on: [2], note: '평소 복제를 유지하다 장애 시에만 페일오버합니다.' },
    ],
  },
  'iam-eval-pick-w12': {
    boxes: [
      { name: '명시적 Deny', sub: '모든 Allow보다 우선' },
      { name: 'SCP', sub: '조직 전체의 천장' },
      { name: 'Permission Boundary', sub: '개별 주체의 천장' },
      { name: 'Block Public Access', sub: '정책 위의 최종 차단막' },
    ],
    options: [
      { label: '한 정책은 Allow, 다른 정책은 Deny', on: [0], note: '결과는 무조건 Deny입니다.' },
      { label: '계정 관리자가 Allow를 줬는데도 막힌다', on: [1], note: 'SCP가 막으면 Allow가 소용없습니다.' },
      { label: '위임받은 관리자가 자기 권한 이상을 못 주게', on: [2], note: '안전장치로 쓰입니다.' },
      { label: '버킷 정책으로 public을 허용했는데 접근이 안 된다', on: [3], note: 'BPA는 정책 평가 위에 덮입니다.' },
    ],
  },
  'net-detect-pick-w12': {
    boxes: [
      { name: 'Security Group', sub: 'stateful, Allow만' },
      { name: 'NACL', sub: 'stateless, Deny 가능' },
      { name: 'GuardDuty', sub: '위협 행동' },
      { name: 'Inspector', sub: 'CVE 취약점' },
      { name: 'Macie', sub: 'S3의 PII' },
    ],
    options: [
      { label: '특정 악성 IP를 차단하라', on: [1], note: 'SG에는 Deny 규칙이 없습니다.' },
      { label: '응답 트래픽이 규칙 없이도 자동 허용된다', on: [0], note: '연결 추적 테이블을 유지하기 때문입니다.' },
      { label: '암호화폐 채굴과 악성 IP 통신', on: [2], note: 'VPC Flow, DNS, CloudTrail 로그를 ML로 분석합니다.' },
      { label: '패치 안 된 EC2 소프트웨어', on: [3], note: 'OS와 소프트웨어 취약점을 스캔합니다.' },
      { label: 'S3에 주민번호가 있는지', on: [4], note: '개인정보를 자동 분류합니다. 셋 다 자동 차단은 하지 않습니다.' },
    ],
  },
  'repl-pick-w12': {
    boxes: [
      { name: 'RDS Multi-AZ', sub: '동기, RPO 0, 읽기 불가' },
      { name: 'Read Replica', sub: '비동기, 읽기 확장' },
      { name: 'Aurora Global', sub: '단일 라이터, 승격 필요' },
      { name: 'DynamoDB Global Tables', sub: '모든 리전에서 쓰기' },
    ],
    options: [
      { label: 'AZ 장애에도 데이터를 잃으면 안 된다', on: [0], note: '스탠바이로 자동 전환되며 약 60~120초 걸립니다.' },
      { label: '읽기를 분산하되 방금 쓴 값은 안 읽어도 된다', on: [1], note: '복제 지연이 있어 강한 일관성에는 부적합합니다.' },
      { label: '관계형 DB의 리전 장애 대비', on: [2], note: '복제 지연은 보통 1초 미만입니다.' },
      { label: '여러 리전에서 동시에 읽고 쓰는 NoSQL', on: [3], note: '충돌은 last-writer-wins로 해소합니다.' },
    ],
  },
  'decouple-pick-w12': {
    boxes: [
      { name: 'SQS', sub: '큐로 폭증 흡수, DLQ' },
      { name: 'SNS Fanout', sub: '한 이벤트를 여러 구독자에' },
      { name: 'EventBridge', sub: '규칙 기반 라우팅' },
      { name: 'Step Functions', sub: '워크플로 오케스트레이션' },
      { name: 'FIFO 큐', sub: '엄격한 순서 보장' },
    ],
    options: [
      { label: '생산자와 소비자를 분리하고 폭증을 흡수', on: [0], note: 'visibility timeout은 처리 시간보다 넉넉히 둡니다.' },
      { label: '한 이벤트를 여러 시스템에 뿌린다', on: [1], note: 'SNS에서 여러 SQS로 보냅니다.' },
      { label: '이벤트 패턴에 따라 대상을 고른다', on: [2], note: '규칙 기반으로 라우팅합니다.' },
      { label: '여러 단계의 작업 흐름을 관리', on: [3], note: '상태를 가진 워크플로를 오케스트레이션합니다.' },
      { label: '순서가 반드시 보장돼야 한다', on: [4], note: '표준 SNS와 SQS는 순서를 보장하지 않습니다.' },
    ],
  },
  'compute-pick-w12': {
    boxes: [
      { name: 'Cluster 배치', sub: '노드 간 최저 지연' },
      { name: 'Spread 배치', sub: '장애 격리' },
      { name: 'Provisioned Concurrency', sub: '콜드 스타트 제거' },
      { name: 'Reserved Concurrency', sub: '동시 실행 상한 예약' },
    ],
    options: [
      { label: 'HPC와 분산 학습, 노드 간 통신이 잦다', on: [0], note: '같은 랙과 AZ에 모읍니다.' },
      { label: '서로 다른 하드웨어에 흩어 고가용성', on: [1], note: '그룹당 AZ별 7개 제한이 있습니다.' },
      { label: 'Lambda 콜드 스타트를 없애고 싶다', on: [2], note: '실행 환경을 미리 띄워 따뜻하게 유지합니다.' },
      { label: '다른 함수가 계정 한도를 다 쓰는 것을 막는다', on: [3], note: '콜드 스타트 제거가 아니라 상한 예약입니다.' },
    ],
  },
  'db-cache-pick-w12': {
    boxes: [
      { name: 'Read Replica', sub: '읽기 분산' },
      { name: 'DAX', sub: 'DynamoDB 전용, μs' },
      { name: 'ElastiCache', sub: '휘발성 캐시, ms' },
      { name: 'MemoryDB', sub: '영속성 있는 인메모리 DB' },
    ],
    options: [
      { label: '읽기 트래픽을 프라이머리에서 떼어 낸다', on: [0], note: '복제 지연이 있어 강한 일관성 읽기는 안 됩니다.' },
      { label: 'DynamoDB를 마이크로초로 읽는다', on: [1], note: '캐시 히트 시 DynamoDB까지 가지 않습니다.' },
      { label: 'RDS 앞에서 세션과 리더보드를 캐싱', on: [2], note: 'DAX는 DynamoDB 전용입니다.' },
      { label: '인메모리 속도에 데이터 유실도 안 된다', on: [3], note: '다중 AZ 트랜잭션 로그로 primary 저장소가 됩니다.' },
    ],
  },
  'global-pick-w12': {
    boxes: [
      { name: 'CloudFront', sub: 'HTTP 캐시' },
      { name: 'Global Accelerator', sub: 'TCP/UDP 백본 가속' },
      { name: 'SQS', sub: '한 번 처리하고 삭제' },
      { name: 'Kinesis', sub: '다중 컨슈머와 재생' },
    ],
    options: [
      { label: '정적 파일과 동영상을 사용자 근처에서', on: [0], note: '왕복 거리를 물리적으로 줄입니다.' },
      { label: '게임과 VoIP, 고정 IP가 필요하다', on: [1], note: '캐시하지 못하는 비-HTTP 트래픽입니다.' },
      { label: '작업을 한 번씩만 처리하고 폭증을 흡수', on: [2], note: '메시지를 가져가면 삭제되어 재생할 수 없습니다.' },
      { label: '분석팀과 추천팀이 같은 스트림을 각자 처리', on: [3], note: 'fan-out과 replay 시나리오의 정답입니다.' },
    ],
  },
};

/** 자격증마다 파일을 나눠, 동시에 작업해도 같은 파일을 고치지 않는다. */
export const DEMO_SETS = [{ FLOWS: SAA_FLOWS, PICKS: SAA_PICKS }, clfC02, aifC01, cka, ckad, cks, deaC01, dopC02, dvaC02, linuxMaster1, linuxMaster2, mlaC01, mlsC01, sapC02, scsC03, soaC02, sqld, ccarF, ccarP];

export const FLOWS: Record<string, FlowData> = Object.assign({}, ...DEMO_SETS.map((set) => set.FLOWS));
export const PICKS: Record<string, PickData> = Object.assign({}, ...DEMO_SETS.map((set) => set.PICKS));
