import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-scs-c03' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d1-5-scs-c03": {
    nodes: [{"name": "워크로드 계정", "sub": "Prod·Dev"}, {"name": "Log Archive 계정", "sub": "S3 + Object Lock"}, {"name": "Security Tooling 계정", "sub": "위임 관리자"}, {"name": "관리 계정", "sub": "billing·SCP 전용"}],
    steps: [{"active": [0, 1], "text": "워크로드 계정은 CloudTrail·Config·Flow 로그를 Log Archive 계정에 쓰기만 합니다"}, {"active": [1], "text": "읽기·삭제는 막혀 있고 KMS 키도 Log Archive 계정이 소유합니다"}, {"active": [0, 2], "text": "GuardDuty·Security Hub의 결과는 Security Tooling 계정으로 모입니다"}, {"active": [3], "text": "관리 계정에는 워크로드와 보안 운영을 올리지 않습니다. 뚫리면 조직 전체가 무너지기 때문입니다"}],
  },
  "w1d2-4-scs-c03": {
    nodes: [{"name": "요청", "sub": "Principal이 액션 호출"}, {"name": "명시적 Deny", "sub": "하나라도 있으면 거부"}, {"name": "명시적 Allow", "sub": "있어야 허용"}, {"name": "결과", "sub": "Allow 또는 Deny"}],
    steps: [{"active": [0], "text": "기본값은 암묵적 Deny입니다. 아무도 허용하지 않으면 거부됩니다"}, {"active": [1], "text": "어느 정책에든 명시적 Deny가 있으면 다른 Allow가 있어도 거부입니다"}, {"active": [2], "text": "Deny가 없을 때 Allow가 하나라도 있으면 허용으로 뒤집힙니다"}, {"active": [3], "text": "SCP·권한 경계는 권한을 주지 않고 상한만 긋습니다"}],
  },
  "w1d3-3-scs-c03": {
    nodes: [{"name": "Identity 정책", "sub": "부여하는 쪽"}, {"name": "Permissions Boundary", "sub": "상한"}, {"name": "SCP", "sub": "계정의 상한"}, {"name": "실효 권한", "sub": "교집합"}],
    steps: [{"active": [0], "text": "Identity 정책이 권한을 줍니다"}, {"active": [0, 1], "text": "권한 경계 밖의 권한은 정책에 적혀 있어도 쓸 수 없습니다"}, {"active": [0, 2], "text": "SCP 밖의 권한도 마찬가지입니다"}, {"active": [3], "text": "실효 권한은 모두에서 허용되고 Deny가 없는 교집합입니다"}],
  },
  "w1d4-2-scs-c03": {
    nodes: [{"name": "호출자", "sub": "계정 A의 주체"}, {"name": "STS", "sub": "AssumeRole"}, {"name": "Trust policy", "sub": "누가 맡을 수 있나"}, {"name": "Permission policy", "sub": "맡은 뒤 무엇을 하나"}],
    steps: [{"active": [0, 1], "text": "호출자가 sts:AssumeRole을 요청합니다. 호출자 쪽 정책도 이를 허용해야 합니다"}, {"active": [1, 2], "text": "STS가 역할의 신뢰 정책에 이 호출자가 있는지 확인합니다"}, {"active": [1], "text": "통과하면 AccessKeyId, SecretAccessKey, SessionToken 세 가지를 만료 시각과 함께 돌려줍니다"}, {"active": [0, 3], "text": "그 키로 한 요청은 역할의 권한 정책 범위 안에서만 허용됩니다"}],
  },
  "w1d4-5-scs-c03": {
    nodes: [{"name": "악의적 고객 X", "sub": "남의 Role ARN을 등록"}, {"name": "SaaS(대리인)", "sub": "모든 고객의 Role을 맡음"}, {"name": "내 계정의 Role", "sub": "trust policy에 ExternalId"}],
    steps: [{"active": [1, 2], "text": "정상: SaaS가 내 고유 ExternalId를 붙여 내 Role을 맡습니다"}, {"active": [0, 1], "text": "공격: X가 내 Role ARN을 자기 계정으로 등록합니다"}, {"active": [1], "text": "SaaS는 X의 요청에 X의 ExternalId를 붙입니다"}, {"active": [2], "text": "내 신뢰 정책의 ExternalId와 달라 AssumeRole이 거부됩니다"}],
  },
  "w1d5-2-scs-c03": {
    nodes: [{"name": "요청 분해", "sub": "누가·무엇을·어디에"}, {"name": "명시적 Deny", "sub": "SCP·정책·경계 어디든"}, {"name": "가드레일", "sub": "SCP·권한 경계·세션 정책"}, {"name": "명시적 Allow", "sub": "Identity 또는 Resource"}],
    steps: [{"active": [0], "text": "먼저 Principal, Action, Resource와 같은 계정인지 교차 계정인지를 가릅니다"}, {"active": [1], "text": "어디든 명시적 Deny가 있으면 거기서 끝납니다"}, {"active": [2], "text": "가드레일(상한)을 모두 통과해야 합니다"}, {"active": [3], "text": "마지막으로 허용하는 정책이 있어야 합니다. 교차 계정은 양쪽 모두 필요합니다"}],
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d1-1-scs-c03": {
    boxes: [{"name": "데이터·IAM·암호화 결정", "sub": "어떤 서비스에서도 고객"}, {"name": "게스트 OS·엔진 패치", "sub": "서비스 유형에 따라 이동"}, {"name": "하이퍼바이저·물리 시설", "sub": "항상 AWS"}],
    options: [{"label": "EC2 (IaaS)", "on": [0, 1], "note": "게스트 OS 패치와 미들웨어까지 고객 몫입니다. AWS는 하이퍼바이저 아래만 맡습니다"}, {"label": "RDS (PaaS)", "on": [0], "note": "엔진·OS 패치는 AWS가 합니다. 고객은 데이터, 접근제어, 유지보수 윈도우를 맡습니다"}, {"label": "Lambda·Fargate", "on": [0], "note": "실행 환경 OS·런타임 패치는 AWS 몫입니다. 고객에게는 코드와 실행 역할, 데이터가 남습니다"}, {"label": "S3·DynamoDB", "on": [0], "note": "인프라 거의 전부를 AWS가 맡지만 데이터 분류와 접근제어는 여전히 고객입니다"}],
  },
  "w1d1-2-scs-c03": {
    boxes: [{"name": "예방", "sub": "일어나기 전에 막는다"}, {"name": "탐지", "sub": "일어난 일을 알아챈다"}, {"name": "대응", "sub": "일어난 뒤 피해를 줄인다"}],
    options: [{"label": "\"prevent\", \"막아야 한다\"", "on": [0], "note": "SCP, IAM Deny, 버킷 정책 Deny, 보안 그룹, Block Public Access 쪽입니다"}, {"label": "\"detect\", \"alert\", \"알아야 한다\"", "on": [1], "note": "CloudTrail, GuardDuty, Config, Security Hub, Macie 쪽입니다"}, {"label": "\"audit\", \"증거를 남겨야\"", "on": [1], "note": "기록은 탐지 통제입니다. CloudTrail과 S3 Object Lock을 떠올립니다"}, {"label": "\"automatically remediate\", \"복구\"", "on": [2], "note": "EventBridge → Lambda/SSM Automation, 백업 복원, 격리입니다"}],
  },
  "w1d2-1-scs-c03": {
    boxes: [{"name": "User", "sub": "영구 신원, 장기 키"}, {"name": "Group", "sub": "사용자 묶음"}, {"name": "Role", "sub": "임시 자격 증명"}, {"name": "Policy", "sub": "권한을 적은 JSON"}],
    options: [{"label": "EC2 위의 앱이 S3를 읽는다", "on": [2, 3], "note": "키를 인스턴스에 넣지 않고 인스턴스 프로파일(Role)을 붙입니다. 권한은 Policy로 정합니다"}, {"label": "팀원 여럿에게 같은 권한을 준다", "on": [1, 3], "note": "Group에 Policy를 붙이고 사용자를 넣습니다. Group에는 자격 증명이 없습니다"}, {"label": "다른 계정이나 외부 신원이 접근한다", "on": [2, 3], "note": "Role을 맡게(assume) 하고 신뢰 관계와 권한 정책으로 범위를 정합니다"}, {"label": "스크립트가 IAM User 키를 쓴다", "on": [0], "note": "수명이 영구라 유출 피해가 큽니다. 가급적 피하고 Role로 바꿉니다"}],
  },
  "w1d2-2-scs-c03": {
    boxes: [{"name": "Identity 정책", "sub": "User·Group·Role에 부착"}, {"name": "Resource 정책", "sub": "버킷·키·큐 등에 부착"}, {"name": "Principal 요소", "sub": "누가인지 적는 칸"}],
    options: [{"label": "IAM Role에 붙인 정책", "on": [0], "note": "Principal이 없습니다. 붙은 대상이 곧 주체입니다"}, {"label": "S3 버킷 정책", "on": [1, 2], "note": "Principal이 필수입니다. 리소스를 가진 계정이 관리합니다"}, {"label": "다른 계정의 버킷에 쓴다", "on": [0, 1, 2], "note": "호출 측 Identity 정책과 버킷의 Resource 정책이 모두 허용해야 합니다"}],
  },
  "w1d3-1-scs-c03": {
    boxes: [{"name": "Identity 정책", "sub": "주체에 붙음"}, {"name": "Resource 정책", "sub": "리소스에 붙음"}, {"name": "교차 계정", "sub": "양쪽 계정이 걸림"}],
    options: [{"label": "같은 계정 안에서 주체에게 권한을 준다", "on": [0], "note": "Identity 정책이면 충분합니다"}, {"label": "S3 버킷을 다른 계정에 연다", "on": [1, 2], "note": "Resource 정책(버킷 정책)에 상대 계정을 Principal로 적습니다. 호출 측 Identity 정책도 필요합니다"}, {"label": "다른 계정의 RDS 인스턴스를 관리한다", "on": [0, 2], "note": "RDS에는 리소스 정책이 없습니다. 상대 계정에 Role을 만들고 맡게 합니다"}],
  },
  "w1d3-2-scs-c03": {
    boxes: [{"name": "SourceIp", "sub": "출발 IP"}, {"name": "MultiFactorAuthPresent", "sub": "MFA 여부"}, {"name": "SecureTransport", "sub": "HTTPS 여부"}, {"name": "RequestedRegion", "sub": "대상 리전"}, {"name": "SourceArn / SourceAccount", "sub": "호출 서비스 출처"}],
    options: [{"label": "사내 IP에서만 허용", "on": [0], "note": "VPC 엔드포인트 경유 트래픽에는 SourceIp가 적용되지 않습니다. VpcSourceIp 등을 씁니다"}, {"label": "민감 작업에 MFA 강제", "on": [1], "note": "키가 없는 요청도 있으므로 Bool 대신 BoolIfExists를 씁니다"}, {"label": "평문 HTTP 거부", "on": [2], "note": "aws:SecureTransport가 false일 때 Deny합니다"}, {"label": "승인된 리전 밖 작업 차단", "on": [3], "note": "SCP나 정책에서 RequestedRegion 조건으로 막습니다"}, {"label": "AWS 서비스가 대신 호출할 때 confused deputy 방지", "on": [4], "note": "SourceArn과 SourceAccount로 호출 출처를 좁힙니다"}],
  },
  "w1d3-4-scs-c03": {
    boxes: [{"name": "주체 태그", "sub": "team=A"}, {"name": "리소스 태그", "sub": "team=A 또는 B"}, {"name": "조건 한 줄", "sub": "PrincipalTag == ResourceTag"}],
    options: [{"label": "주체와 리소스 태그가 같다", "on": [0, 1, 2], "note": "정책 하나로 허용됩니다. 팀이 늘어도 태그만 붙이면 됩니다"}, {"label": "주체와 리소스 태그가 다르다", "on": [0, 1], "note": "조건이 맞지 않아 허용되지 않습니다"}],
  },
  "w1d4-3-scs-c03": {
    boxes: [{"name": "계정마다 IAM User", "sub": "관리 불가"}, {"name": "허브 계정 + 체이닝", "sub": "장기 키 잔존"}, {"name": "SAML 직접", "sub": "계정마다 설정"}, {"name": "IAM Identity Center", "sub": "표준"}],
    options: [{"label": "계정 40개에 사람 100명", "on": [3], "note": "permission set을 계정 그룹에 할당합니다. 이것이 표준입니다"}, {"label": "IAM User를 계정마다 만든다", "on": [0], "note": "사용자 1명당 계정 40개분이 생겨 안티패턴입니다"}, {"label": "허브 계정 User 한 곳에서 역할 체이닝", "on": [1], "note": "사용자는 하나로 줄지만 장기 키가 남습니다"}, {"label": "IdP를 계정마다 등록한다", "on": [2], "note": "가능하지만 설정 부담이 큽니다"}],
  },
  "w1d4-4-scs-c03": {
    boxes: [{"name": "RoleSessionName", "sub": "호출 코드가 지정"}, {"name": "세션 태그", "sub": "전이 지정 시 유지"}, {"name": "sts:SourceIdentity", "sub": "최초 1회, 변경 불가"}],
    options: [{"label": "체이닝 뒤에도 최초 신원을 감사해야 한다", "on": [2], "note": "SourceIdentity는 끝까지 유지되고 바꿀 수 없어 감사 추적의 기준입니다"}, {"label": "속성을 다음 역할로 넘긴다", "on": [1], "note": "전이 태그로 지정하면 체인 안에서 유지됩니다"}, {"label": "세션 이름으로 사용자를 구분한다", "on": [0], "note": "매번 새로 지정하므로 증거로서 약합니다"}],
  },
  "w1d5-3-scs-c03": {
    boxes: [{"name": "SCP", "sub": "조직 가드레일"}, {"name": "권한 경계", "sub": "주체의 상한"}, {"name": "KMS 키 정책", "sub": "키가 먼저 문을 연다"}, {"name": "버킷 정책 Deny", "sub": "명시적 거부"}],
    options: [{"label": "FullAccess를 가진 Role이 같은 계정 버킷에서 AccessDenied", "on": [0, 1], "note": "Allow는 있으니 SCP나 권한 경계 같은 상한 층을 확인합니다"}, {"label": "버킷이 SSE-KMS이고 객체 읽기만 실패", "on": [2], "note": "키 정책이 열려 있지 않으면 IAM 정책이 넓어도 복호화할 수 없습니다"}, {"label": "버킷 정책에 특정 조건의 Deny가 있다", "on": [3], "note": "Deny가 모든 Allow를 이깁니다. 오류 메시지의 explicit deny를 단서로 삼습니다"}],
  },
};
