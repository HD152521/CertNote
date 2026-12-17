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
};
