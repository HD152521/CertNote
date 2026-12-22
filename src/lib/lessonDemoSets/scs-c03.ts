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
  "w2d1-3-scs-c03": {
    nodes: [{"name": "명시적 Deny", "sub": "어느 층이든 최종 거부"}, {"name": "SCP·RCP", "sub": "조직의 상한"}, {"name": "권한 경계·세션 정책", "sub": "주체·세션의 상한"}, {"name": "Identity·Resource 정책", "sub": "Allow를 주는 곳"}],
    steps: [{"active": [0], "text": "모든 정책을 모아 명시적 Deny부터 찾습니다. 하나라도 있으면 거부입니다"}, {"active": [1], "text": "조직 가드레일(SCP, RCP)의 범위 밖이면 거부입니다"}, {"active": [2], "text": "권한 경계와 세션 정책은 있으면 그 안에 들어야 합니다"}, {"active": [3], "text": "마지막으로 Allow가 있어야 허용입니다. 가드레일은 권한을 주지 못합니다"}],
  },
  "w2d2-1-scs-c03": {
    nodes: [{"name": "개발자", "sub": "CreateRole·Attach·PassRole 보유"}, {"name": "새 역할", "sub": "AdministratorAccess를 붙임"}, {"name": "AWS 서비스", "sub": "역할을 넘겨받아 실행"}, {"name": "결과", "sub": "자기 권한을 넘어선 권한"}],
    steps: [{"active": [0], "text": "각 권한은 합법적으로 위임받은 것입니다"}, {"active": [0, 1], "text": "개발자가 관리자 권한을 가진 새 역할을 직접 만듭니다"}, {"active": [1, 2], "text": "PassRole로 그 역할을 Lambda나 EC2에 넘깁니다"}, {"active": [2, 3], "text": "서비스 안의 코드로 관리자 권한을 쓰게 됩니다. 조합하면 권한 상승입니다"}],
  },
  "w2d2-4-scs-c03": {
    nodes: [{"name": "개발자", "sub": "dev- 접두사 역할만 생성"}, {"name": "CreateRole 호출", "sub": "경계 정책 필수"}, {"name": "경계 보호", "sub": "경계 문서 수정·교체 거부"}, {"name": "결과", "sub": "천장이 고정된 역할"}],
    steps: [{"active": [0], "text": "개발자에게 역할 생성 권한을 주되 이름을 dev-*로 제한합니다"}, {"active": [1], "text": "CreateRole은 지정한 권한 경계를 붙일 때만 허용합니다"}, {"active": [2], "text": "경계 정책 문서를 고치거나 더 느슨한 정책으로 교체하는 것도 거부합니다"}, {"active": [3], "text": "만든 역할의 권한은 경계 안에서만 유효합니다"}],
  },
  "w2d3-2-scs-c03": {
    nodes: [{"name": "SCP", "sub": "상한"}, {"name": "IAM 정책", "sub": "실제 Allow"}, {"name": "요청", "sub": "s3:GetObject"}, {"name": "결과", "sub": "허용 또는 거부"}],
    steps: [{"active": [0], "text": "SCP가 s3:*를 허용해도 그것만으로는 아무 권한도 생기지 않습니다"}, {"active": [1], "text": "IAM 정책이 s3:GetObject를 허용해야 합니다"}, {"active": [0, 1, 2], "text": "SCP가 허용하는 범위 안에서 IAM이 허용한 요청만 통과합니다"}, {"active": [3], "text": "IAM이 ec2:*를 줘도 SCP가 ec2를 허용하지 않으면 거부됩니다"}],
  },
  "w2d3-4-scs-c03": {
    nodes: [{"name": "Root", "sub": "SCP A"}, {"name": "OU", "sub": "SCP B"}, {"name": "계정", "sub": "SCP C"}, {"name": "실효 상한", "sub": "모든 계층의 교집합"}],
    steps: [{"active": [0], "text": "Root에서 허용하지 않은 액션은 아래 어디서도 허용할 수 없습니다"}, {"active": [1], "text": "OU의 SCP는 상위에서 허용된 범위를 더 좁힙니다"}, {"active": [2], "text": "계정의 SCP도 마찬가지입니다. 상속은 점점 빼기입니다"}, {"active": [3], "text": "각 계층이 모두 허용한 액션만 상한 안에 남습니다"}],
  },
  "w2d5-1-scs-c03": {
    nodes: [{"name": "정책 평가", "sub": "Deny 검색 → Allow"}, {"name": "Permission Boundary", "sub": "주체의 상한"}, {"name": "SCP", "sub": "계정의 상한"}, {"name": "페더레이션·ABAC", "sub": "임시 자격 증명과 태그"}],
    steps: [{"active": [0], "text": "요청은 먼저 명시적 Deny가 없는지, Allow가 있는지 평가를 받습니다"}, {"active": [1], "text": "권한 경계가 주체의 천장을 정합니다"}, {"active": [2], "text": "SCP가 계정 전체의 천장을 정합니다"}, {"active": [3], "text": "페더레이션과 ABAC가 누구에게 어떻게 권한이 닿는지를 정합니다. 한 층이라도 막으면 Deny입니다"}],
  },
  "w2d5-3-scs-c03": {
    nodes: [{"name": "AdministratorAccess", "sub": "Allow는 충분"}, {"name": "CloudTrail", "sub": "explicitDeny 표시"}, {"name": "SCP Deny", "sub": "범인 후보"}, {"name": "조치", "sub": "SCP 수정·예외"}],
    steps: [{"active": [0], "text": "관리자 권한이 있는데도 prod 계정에서 막힙니다"}, {"active": [1], "text": "CloudTrail 오류가 explicitDeny라면 어딘가 명시적 Deny가 있습니다"}, {"active": [2], "text": "조직의 SCP Deny가 유력합니다. IAM Allow로는 풀 수 없습니다"}, {"active": [3], "text": "답은 IAM을 넓히는 것이 아니라 SCP를 고치거나 예외를 만드는 것입니다"}],
  },
  "w3d1-3-scs-c03": {
    nodes: [{"name": "Web 서브넷", "sub": "ALB 등 공개"}, {"name": "App 서브넷", "sub": "프라이빗"}, {"name": "Data 서브넷", "sub": "인터넷 경로 없음"}, {"name": "통제", "sub": "계층 사이는 보안 그룹"}],
    steps: [{"active": [0], "text": "인터넷과 닿는 것은 Web 계층뿐입니다"}, {"active": [0, 1], "text": "App은 Web의 보안 그룹에서 오는 트래픽만 받습니다"}, {"active": [1, 2], "text": "Data는 App의 보안 그룹에서만 접근하고 IGW·NAT 경로가 없습니다"}, {"active": [3], "text": "계층을 나눈 뒤 계층 사이를 어떻게 통과시키는지가 나머지 절반입니다"}],
  },
  "w3d2-2-scs-c03": {
    nodes: [{"name": "클라이언트", "sub": "임시 포트 사용"}, {"name": "NACL 인바운드", "sub": "443 허용"}, {"name": "웹 서버", "sub": "요청 수신"}, {"name": "NACL 아웃바운드", "sub": "임시 포트 1024-65535"}],
    steps: [{"active": [0, 1], "text": "요청이 NACL 인바운드의 443 규칙으로 들어옵니다"}, {"active": [2], "text": "서버가 요청을 처리합니다. 보안 그룹은 응답을 자동 허용합니다"}, {"active": [3], "text": "NACL은 상태가 없어 응답용 임시 포트 아웃바운드도 열어야 합니다"}, {"active": [0], "text": "열지 않으면 요청은 가는데 응답이 돌아오지 않습니다"}],
  },
  "w3d4-2-scs-c03": {
    nodes: [{"name": "애플리케이션", "sub": "공용 도메인 호출"}, {"name": "VPC DNS", "sub": "Private DNS 켜짐"}, {"name": "Interface Endpoint ENI", "sub": "사설 IP"}, {"name": "AWS 서비스", "sub": "PrivateLink로 도달"}],
    steps: [{"active": [0], "text": "코드는 kms.<region>.amazonaws.com 같은 공용 도메인을 그대로 부릅니다"}, {"active": [1], "text": "Private DNS가 켜져 있으면 이 도메인이 사설 IP로 해석됩니다"}, {"active": [2, 3], "text": "트래픽이 엔드포인트 ENI를 통해 인터넷 없이 서비스로 갑니다"}, {"active": [1], "text": "enableDnsSupport와 enableDnsHostnames가 모두 켜져 있어야 합니다"}],
  },
  "w3d5-1-scs-c03": {
    nodes: [{"name": "라우팅", "sub": "경로가 없으면 못 간다"}, {"name": "NACL", "sub": "서브넷 광역 통제"}, {"name": "보안 그룹", "sub": "리소스 정밀 통제"}, {"name": "Endpoint·Flow Logs", "sub": "사설 연결과 가시성"}],
    steps: [{"active": [0], "text": "먼저 경로가 있어야 도달할 수 있습니다"}, {"active": [1], "text": "서브넷 경계에서 NACL이 통과 여부를 정합니다"}, {"active": [2], "text": "리소스 앞에서 보안 그룹이 마지막으로 거릅니다"}, {"active": [3], "text": "엔드포인트가 인터넷 경로를 없애고 Flow Logs가 흐름을 기록합니다"}],
  },
  "w3d5-4-scs-c03": {
    nodes: [{"name": "개발자 가설", "sub": "IAM 권한 문제"}, {"name": "Flow Logs", "sub": "ACCEPT·REJECT"}, {"name": "엔드포인트·DNS", "sub": "경로와 정책"}, {"name": "원인", "sub": "계층별로 갈라 확인"}],
    steps: [{"active": [0], "text": "개발자의 가설을 그대로 받아들이지 않습니다"}, {"active": [1], "text": "Flow Logs에서 REJECT가 있으면 SG/NACL, 없으면 그 위 계층입니다"}, {"active": [2], "text": "엔드포인트 정책과 Private DNS, 라우팅을 확인합니다"}, {"active": [3], "text": "timeout이면 네트워크, AccessDenied면 정책으로 계층을 먼저 가릅니다"}],
  },
  "w4d1-1-scs-c03": {
    nodes: [{"name": "요청", "sub": "HTTP 요청 도착"}, {"name": "우선순위 낮은 규칙", "sub": "먼저 평가"}, {"name": "Allow·Block", "sub": "종료 액션"}, {"name": "Count", "sub": "관측만, 계속 진행"}],
    steps: [{"active": [0], "text": "요청 하나가 들어오면 Web ACL의 규칙을 우선순위 오름차순으로 평가합니다"}, {"active": [1], "text": "숫자가 작은 규칙부터 매칭을 확인합니다"}, {"active": [2], "text": "Allow나 Block에 매칭되면 즉시 종료합니다. 이후 규칙은 보지 않습니다"}, {"active": [3], "text": "Count는 종료하지 않고 다음 규칙으로 갑니다. 아무것도 매칭되지 않으면 기본 액션이 적용됩니다"}],
  },
  "w4d1-7-scs-c03": {
    nodes: [{"name": "새 규칙 그룹", "sub": "Count로 배포"}, {"name": "로그 관측", "sub": "어떤 규칙이 매칭되나"}, {"name": "예외 설정", "sub": "해당 규칙만 Count로 내림"}, {"name": "Block 전환", "sub": "나머지 규칙은 Block"}],
    steps: [{"active": [0], "text": "새 관리형 그룹은 Count로 먼저 배포합니다"}, {"active": [1], "text": "WAF 로그에서 정상 트래픽이 어떤 규칙에 걸렸는지 찾습니다"}, {"active": [2], "text": "그 규칙 하나만 Count로 내리거나 범위를 좁힙니다"}, {"active": [3], "text": "나머지는 Block으로 올립니다. 그룹 전체를 끄지 않습니다"}],
  },
  "w4d2-5-scs-c03": {
    nodes: [{"name": "공격 트래픽", "sub": "전 세계에서 유입"}, {"name": "엣지(CloudFront·Route 53·GA)", "sub": "흡수·분산"}, {"name": "WAF·Shield", "sub": "검사·완화"}, {"name": "오리진", "sub": "정상 요청만 도달"}],
    steps: [{"active": [0], "text": "공격자는 트래픽을 대량으로 보냅니다"}, {"active": [1], "text": "글로벌 엣지가 대역폭을 분산해 흡수합니다"}, {"active": [2], "text": "WAF와 Shield가 L7과 L3/L4를 각각 완화합니다"}, {"active": [3], "text": "오리진에는 정제된 요청만 닿습니다. 오리진이 직접 노출되면 이 방어를 우회합니다"}],
  },
  "w4d3-3-scs-c03": {
    nodes: [{"name": "워크로드 서브넷", "sub": "기본 라우트 → 방화벽 엔드포인트"}, {"name": "방화벽 서브넷", "sub": "firewall endpoint"}, {"name": "IGW 또는 NAT", "sub": "인터넷"}, {"name": "귀환 경로", "sub": "같은 엔드포인트로"}],
    steps: [{"active": [0], "text": "워크로드 서브넷의 기본 경로를 방화벽 엔드포인트로 보냅니다"}, {"active": [1], "text": "엔드포인트가 트래픽을 검사합니다"}, {"active": [2], "text": "통과한 트래픽이 IGW나 NAT로 나갑니다"}, {"active": [3], "text": "귀환 트래픽도 같은 엔드포인트를 지나야 합니다. 대칭 라우팅이 어긋나면 검사가 깨집니다"}],
  },
  "w4d3-4-scs-c03": {
    nodes: [{"name": "스포크 VPC들", "sub": "계정마다 워크로드"}, {"name": "Transit Gateway", "sub": "appliance mode"}, {"name": "검사 VPC", "sub": "Network Firewall"}, {"name": "인터넷", "sub": "중앙 egress"}],
    steps: [{"active": [0, 1], "text": "스포크 VPC의 트래픽이 Transit Gateway로 모입니다"}, {"active": [1, 2], "text": "appliance mode로 같은 흐름이 같은 AZ의 방화벽 엔드포인트를 지납니다"}, {"active": [2], "text": "검사 VPC에서 IPS와 도메인 필터링을 한 번에 적용합니다"}, {"active": [2, 3], "text": "통과한 트래픽만 인터넷으로 나갑니다"}],
  },
  "w4d4-2-scs-c03": {
    nodes: [{"name": "뷰어", "sub": "CloudFront 경유"}, {"name": "CloudFront", "sub": "SigV4로 서명(OAC)"}, {"name": "S3 버킷 정책", "sub": "CloudFront 서비스 주체 + SourceArn"}, {"name": "S3 직접 접근", "sub": "Block Public Access로 차단"}],
    steps: [{"active": [0, 1], "text": "뷰어는 CloudFront를 통해서만 접근합니다"}, {"active": [1, 2], "text": "OAC가 SigV4로 서명해 오리진에 요청합니다"}, {"active": [2], "text": "버킷 정책이 해당 배포의 SourceArn만 허용해야 합니다. 정책을 갱신하지 않으면 403입니다"}, {"active": [3], "text": "버킷 URL로 직접 접근하는 경로는 닫혀 있어야 WAF와 서명 URL을 우회하지 못합니다"}],
  },
  "w5d1-1-scs-c03": {
    nodes: [{"name": "KMS 키(CMK)", "sub": "HSM 안에서만 존재"}, {"name": "데이터 키(DEK)", "sub": "데이터를 암호화"}, {"name": "암호화된 데이터", "sub": "데이터 + 암호화된 DEK"}, {"name": "키 정책·IAM", "sub": "누가 키를 쓰나"}],
    steps: [{"active": [0], "text": "KMS 키는 HSM 밖으로 나오지 않고 연산만 제공합니다"}, {"active": [0, 1], "text": "KMS가 데이터 키를 만들어 평문과 암호화된 사본을 돌려줍니다"}, {"active": [1, 2], "text": "평문 데이터 키로 데이터를 암호화하고 평문 키는 버립니다"}, {"active": [3], "text": "복호화하려면 KMS에 암호화된 키를 보내야 하고 그때 권한이 검사됩니다"}],
  },
  "w5d2-2-scs-c03": {
    nodes: [{"name": "앱", "sub": "데이터 암호화 주체"}, {"name": "KMS", "sub": "GenerateDataKey"}, {"name": "평문 데이터 키", "sub": "메모리에서만 사용"}, {"name": "암호화된 데이터 + 암호화된 키", "sub": "함께 저장"}],
    steps: [{"active": [0, 1], "text": "앱이 KMS에 GenerateDataKey를 호출합니다"}, {"active": [1, 2], "text": "KMS가 평문 키와 암호화된 키를 함께 돌려줍니다"}, {"active": [2, 3], "text": "평문 키로 데이터를 로컬에서 암호화한 뒤 평문 키를 메모리에서 지웁니다"}, {"active": [3, 1], "text": "복호화할 때는 암호화된 키를 KMS에 보내 평문 키를 다시 받습니다"}],
  },
  "w5d2-8-scs-c03": {
    nodes: [{"name": "고객별 키", "sub": "데이터를 암호화"}, {"name": "백업·아카이브", "sub": "암호문이 여러 곳에"}, {"name": "키 삭제 예약", "sub": "7~30일 대기"}, {"name": "결과", "sub": "복호화 불가 = 사실상 파기"}],
    steps: [{"active": [0], "text": "고객별로 데이터 키나 KMS 키를 따로 둡니다"}, {"active": [1], "text": "암호문은 백업과 아카이브에 퍼져 있어 일일이 지우기 어렵습니다"}, {"active": [2], "text": "키만 삭제 예약하면 대기 기간 뒤 키가 사라집니다"}, {"active": [3], "text": "암호문은 남아도 읽을 수 없어 파기와 같습니다. 되돌릴 수 없으므로 대기 기간이 있습니다"}],
  },
  "w5d3-3-scs-c03": {
    nodes: [{"name": "역할", "sub": "S3·RDS를 쓰는 주체"}, {"name": "AWS 서비스", "sub": "S3 등 대신 호출"}, {"name": "KMS", "sub": "ViaService 조건 확인"}, {"name": "직접 호출", "sub": "사람이 KMS를 부름"}],
    steps: [{"active": [0, 1], "text": "역할이 S3를 통해 객체를 읽습니다"}, {"active": [1, 2], "text": "S3가 대신 KMS를 호출하고 ViaService가 s3.<region>.amazonaws.com과 일치합니다"}, {"active": [2], "text": "조건이 맞아 키 사용이 허용됩니다"}, {"active": [0, 3], "text": "같은 역할이 KMS를 직접 호출하면 ViaService가 달라 거부됩니다"}],
  },
  "w5d5-5-scs-c03": {
    nodes: [{"name": "의심 신호", "sub": "노트북 침해, 키 유출 정황"}, {"name": "즉시 차단", "sub": "DisableKey·Grant 회수·정책 축소"}, {"name": "CloudTrail 조사", "sub": "실제로 쓰였는가"}, {"name": "후속 조치", "sub": "회전·재암호화"}],
    steps: [{"active": [0], "text": "개발자 노트북이 침해되어 키 유출이 의심됩니다"}, {"active": [1], "text": "삭제가 아니라 비활성화나 정책 축소로 즉시 막습니다. 되돌릴 수 있어야 합니다"}, {"active": [2], "text": "CloudTrail에서 Decrypt의 출처와 건수로 실제 사용을 판정합니다"}, {"active": [3], "text": "범위를 확인한 뒤 키 회전과 필요한 재암호화를 합니다"}],
  },
  "w6d1-5-scs-c03": {
    nodes: [{"name": "createSecret", "sub": "새 비밀번호로 AWSPENDING 생성"}, {"name": "setSecret", "sub": "DB에 새 비밀번호 설정"}, {"name": "testSecret", "sub": "새 자격 증명으로 접속 확인"}, {"name": "finishSecret", "sub": "AWSCURRENT로 승격"}],
    steps: [{"active": [0], "text": "회전 Lambda가 새 값을 만들어 AWSPENDING 버전으로 저장합니다"}, {"active": [1], "text": "대상 DB에 새 값을 실제로 설정합니다. 네트워크 경로가 막히면 여기서 실패합니다"}, {"active": [2], "text": "새 값으로 접속이 되는지 확인합니다"}, {"active": [3], "text": "통과하면 AWSCURRENT 라벨을 새 버전으로 옮깁니다"}],
  },
  "w6d4-3-scs-c03": {
    nodes: [{"name": "ACM", "sub": "이동 중 데이터의 신뢰"}, {"name": "Macie", "sub": "저장된 데이터의 정체 파악"}, {"name": "Security Hub", "sub": "finding 집계"}, {"name": "EventBridge", "sub": "자동 대응"}],
    steps: [{"active": [0], "text": "ACM이 전송 구간(TLS)의 신뢰를 자동으로 유지합니다"}, {"active": [1], "text": "Macie가 S3에서 민감 데이터가 어디에 얼마나 있는지 찾습니다"}, {"active": [1, 2], "text": "finding이 Security Hub로 모입니다"}, {"active": [2, 3], "text": "EventBridge가 격리나 암호화 같은 대응을 자동으로 겁니다"}],
  },
  "w6d5-1-scs-c03": {
    nodes: [{"name": "시크릿 층", "sub": "Secrets Manager·회전"}, {"name": "저장 층", "sub": "S3 암호화·Object Lock"}, {"name": "경계 층", "sub": "BPA·VPC 엔드포인트 조건"}, {"name": "탐지 층", "sub": "Macie·Access Analyzer·CloudTrail"}],
    steps: [{"active": [0], "text": "첫 층은 시크릿입니다. 값이 코드에 없고 주기적으로 회전됩니다"}, {"active": [1], "text": "두 번째는 저장입니다. 암호화와 불변성으로 읽고 지우는 것을 통제합니다"}, {"active": [2], "text": "세 번째는 노출 방지입니다. 공개 차단과 네트워크 경계 조건을 겁니다"}, {"active": [3], "text": "마지막은 탐지입니다. 앞 층이 뚫려도 알아채도록 로그와 분석을 둡니다"}],
  },
  "w6d5-11-scs-c03": {
    nodes: [{"name": "권한 차단", "sub": "역할 세션·키 비활성화"}, {"name": "시크릿 회전", "sub": "유출 가능 값 교체"}, {"name": "범위 조사", "sub": "CloudTrail·Macie"}, {"name": "복구·강화", "sub": "원인 제거"}],
    steps: [{"active": [0], "text": "먼저 의심 자격 증명의 권한을 끊습니다"}, {"active": [1], "text": "접근 가능했던 시크릿을 모두 회전합니다"}, {"active": [2], "text": "CloudTrail로 실제로 무엇을 읽었는지 범위를 조사합니다"}, {"active": [3], "text": "원인을 제거하고 재발 방지 통제를 추가합니다"}],
  },
  "w7d1-9-scs-c03": {
    nodes: [{"name": "로그 파일", "sub": "매 시간 SHA-256 해시"}, {"name": "digest 파일", "sub": "해시 목록에 서명"}, {"name": "이전 digest", "sub": "해시 체인으로 연결"}, {"name": "validate-logs", "sub": "변조·삭제 검출"}],
    steps: [{"active": [0], "text": "CloudTrail이 로그 파일마다 해시를 계산합니다"}, {"active": [1], "text": "매 시간 해시를 모아 서명한 digest 파일을 별도 위치에 씁니다"}, {"active": [2], "text": "각 digest가 직전 digest의 해시를 담아 체인이 됩니다"}, {"active": [3], "text": "validate-logs가 서명과 체인을 검증해 변조나 삭제를 알립니다"}],
  },
  "w7d2-4-scs-c03": {
    nodes: [{"name": "NON_COMPLIANT", "sub": "규칙이 위반 탐지"}, {"name": "교정 액션", "sub": "SSM Automation"}, {"name": "리소스", "sub": "원하는 상태로 수정"}, {"name": "재평가", "sub": "COMPLIANT 확인"}],
    steps: [{"active": [0], "text": "규칙이 퍼블릭 읽기 버킷 같은 위반을 탐지합니다"}, {"active": [1], "text": "자동 교정이 켜져 있으면 SSM Automation 문서가 실행됩니다"}, {"active": [2], "text": "리소스가 안전한 상태로 바뀝니다"}, {"active": [3], "text": "다시 평가해 COMPLIANT를 확인합니다. 교정 로직은 멱등해야 루프가 생기지 않습니다"}],
  },
  "w7d3-3-scs-c03": {
    nodes: [{"name": "EC2 인스턴스", "sub": "평소와 다른 외부 대량 전송"}, {"name": "Flow Log", "sub": "ACCEPT 대용량 egress"}, {"name": "Resolver Query Log", "sub": "의심 도메인 질의"}, {"name": "조치", "sub": "격리·증거 보존"}],
    steps: [{"active": [0], "text": "EC2가 평소와 달리 외부 미상 IP로 대량 데이터를 보냅니다"}, {"active": [1], "text": "Flow Log의 egress ACCEPT에서 목적지 IP와 바이트 수로 규모를 가늠합니다"}, {"active": [2], "text": "DNS 쿼리 로그에서 같은 시간대의 의심 도메인 조회를 대조합니다"}, {"active": [3], "text": "인스턴스를 격리하고 증거를 보존합니다"}],
  },
  "w7d4-5-scs-c03": {
    nodes: [{"name": "워크로드 계정", "sub": "로그를 쓰기만"}, {"name": "로깅 계정", "sub": "S3 + Object Lock + KMS"}, {"name": "SCP", "sub": "로깅 끄기 금지"}, {"name": "검증", "sub": "digest·validate-logs"}],
    steps: [{"active": [0], "text": "워크로드 계정은 로그를 쓰기만 할 수 있습니다"}, {"active": [1], "text": "로깅 계정이 Object Lock과 자기 소유 KMS 키로 보관합니다"}, {"active": [2], "text": "SCP가 StopLogging과 구성 변경을 막습니다"}, {"active": [3], "text": "validate-logs로 정기적으로 무결성을 증명합니다"}],
  },
  "w7d5-4-scs-c03": {
    nodes: [{"name": "데이터 이벤트", "sub": "누가 객체에 접근"}, {"name": "Flow Logs", "sub": "어디로 나갔나"}, {"name": "Config", "sub": "버킷 정책 변경"}, {"name": "Macie·GuardDuty", "sub": "무엇이 유출됐나"}],
    steps: [{"active": [0], "text": "데이터 이벤트로 접근 주체와 객체를 확인합니다"}, {"active": [1], "text": "Flow Logs로 외부 목적지를 확인합니다"}, {"active": [2], "text": "Config로 버킷 정책이 언제 바뀌었는지 확인합니다"}, {"active": [3], "text": "유출 데이터의 민감도를 평가합니다"}],
  },
  "w7d5-5-scs-c03": {
    nodes: [{"name": "Config", "sub": "언제 열렸나"}, {"name": "CloudTrail", "sub": "누가 호출했나"}, {"name": "Flow Logs", "sub": "실제 접근이 있었나"}, {"name": "복구", "sub": "규칙 제거·자동 교정"}],
    steps: [{"active": [0], "text": "Config 타임라인으로 규칙이 열린 시각을 찾습니다"}, {"active": [1], "text": "AuthorizeSecurityGroupIngress 호출자와 소스 IP를 확인합니다"}, {"active": [2], "text": "열려 있던 동안 실제 접속이 있었는지 확인합니다"}, {"active": [3], "text": "규칙을 닫고 재발 방지 규칙을 둡니다"}],
  },
  "w7d5-6-scs-c03": {
    nodes: [{"name": "조직 트레일", "sub": "전 계정 멀티리전"}, {"name": "로깅 계정", "sub": "S3 + Object Lock"}, {"name": "SCP", "sub": "StopLogging 금지"}, {"name": "검증", "sub": "digest validate"}],
    steps: [{"active": [0], "text": "관리 계정의 조직 트레일이 모든 계정을 기록합니다"}, {"active": [1], "text": "별도 로깅 계정에 Compliance 모드로 보관합니다"}, {"active": [2], "text": "SCP로 누구도 로깅을 끌 수 없게 합니다"}, {"active": [3], "text": "로그 파일 무결성 검증을 정기적으로 돌립니다"}],
  },
  "w7d5-7-scs-c03": {
    nodes: [{"name": "봉쇄", "sub": "키 비활성화"}, {"name": "범위 파악", "sub": "CloudTrail 조회"}, {"name": "제거", "sub": "생성된 리소스 정리"}, {"name": "재발 방지", "sub": "키 교체·탐지"}],
    steps: [{"active": [0], "text": "키는 삭제가 아니라 비활성화합니다"}, {"active": [1], "text": "키 ID로 호출 이력을 조회해 피해 범위를 파악합니다"}, {"active": [2], "text": "공격자가 만든 리소스와 세션을 제거합니다"}, {"active": [3], "text": "키 교체와 시크릿 스캔, 경보를 설정합니다"}],
  },
  "w8d1-3-scs-c03": {
    nodes: [{"name": "로그 그룹", "sub": "CloudTrail 로그"}, {"name": "Metric Filter", "sub": "패턴 매칭"}, {"name": "Metric", "sub": "커스텀 지표"}, {"name": "Alarm", "sub": "임계 평가"}, {"name": "SNS", "sub": "알림"}],
    steps: [{"active": [0], "text": "CloudTrail 로그가 로그 그룹으로 들어옵니다"}, {"active": [1], "text": "필터 패턴이 새 이벤트에서 루트 사용 같은 패턴을 찾습니다"}, {"active": [2], "text": "매칭 횟수가 커스텀 지표로 기록됩니다"}, {"active": [3], "text": "알람이 임계를 평가합니다"}, {"active": [4], "text": "SNS로 사람과 기계에 알립니다"}],
  },
  "w8d2-8-scs-c03": {
    nodes: [{"name": "결과 유입", "sub": "GuardDuty 등"}, {"name": "Automation Rules", "sub": "Hub 내부 처리"}, {"name": "EventBridge", "sub": "외부로 라우팅"}, {"name": "대응", "sub": "Lambda·SSM·티켓"}],
    steps: [{"active": [0], "text": "각 서비스의 결과가 Security Hub로 들어옵니다"}, {"active": [1], "text": "자동화 규칙이 심각도 상향이나 억제를 처리합니다"}, {"active": [2], "text": "EventBridge가 결과 이벤트를 대상으로 보냅니다"}, {"active": [3], "text": "Lambda나 SSM이 격리 같은 조치를 실행합니다"}],
  },
  "w8d4-1-scs-c03": {
    nodes: [{"name": "이벤트 소스", "sub": "GuardDuty·Hub"}, {"name": "Event Bus", "sub": "default·custom"}, {"name": "Rule", "sub": "패턴 매칭"}, {"name": "Target", "sub": "Lambda·SNS·SSM"}],
    steps: [{"active": [0], "text": "AWS 서비스가 이벤트를 보냅니다"}, {"active": [1], "text": "버스가 이벤트를 흘려보냅니다"}, {"active": [2], "text": "규칙이 이벤트 패턴으로 매칭합니다"}, {"active": [3], "text": "매칭된 이벤트가 대상으로 전달됩니다"}],
  },
  "w8d4-5-scs-c03": {
    nodes: [{"name": "멤버 계정", "sub": "이벤트 발생"}, {"name": "규칙", "sub": "중앙 버스를 대상으로"}, {"name": "중앙 보안 계정", "sub": "Event Bus"}, {"name": "대응", "sub": "중앙 규칙이 처리"}],
    steps: [{"active": [0], "text": "멤버 계정에서 이벤트가 발생합니다"}, {"active": [1], "text": "멤버 규칙의 대상을 중앙 버스 ARN으로 지정합니다"}, {"active": [2], "text": "중앙 버스 정책이 멤버의 PutEvents를 허용합니다"}, {"active": [3], "text": "중앙에서 일관되게 대응합니다"}],
  },
  "w8d5-1-scs-c03": {
    nodes: [{"name": "로그 소스", "sub": "CloudTrail·Flow·DNS"}, {"name": "탐지", "sub": "CloudWatch·GuardDuty"}, {"name": "집계", "sub": "Security Hub"}, {"name": "분석", "sub": "Athena·OpenSearch"}, {"name": "대응", "sub": "EventBridge"}],
    steps: [{"active": [0], "text": "로그와 신호의 원천입니다"}, {"active": [1], "text": "패턴과 이상을 신호로 바꿉니다"}, {"active": [2], "text": "신호를 정규화해 한곳에 모읍니다"}, {"active": [3], "text": "원인을 파고드는 질의를 합니다"}, {"active": [4], "text": "결과를 자동 대응으로 연결합니다"}],
  },
  "w8d5-6-scs-c03": {
    nodes: [{"name": "CloudTrail", "sub": "전 리전"}, {"name": "CloudWatch Logs", "sub": "지표 필터"}, {"name": "알람", "sub": "notBreaching"}, {"name": "SNS", "sub": "운영팀 알림"}],
    steps: [{"active": [0], "text": "CloudTrail이 전 리전 이벤트를 기록합니다"}, {"active": [1], "text": "로그 그룹의 지표 필터가 루트 사용을 센다"}, {"active": [2], "text": "알람이 즉시 ALARM으로 전환됩니다"}, {"active": [3], "text": "SNS가 사람과 기계에 알립니다"}],
  },
  "w8d3-2-scs-c03": {
    nodes: [{"name": "S3 로그", "sub": "CloudTrail JSON"}, {"name": "테이블 DDL", "sub": "파티션 프로젝션"}, {"name": "쿼리", "sub": "WHERE로 프루닝"}, {"name": "결과", "sub": "결과 버킷"}],
    steps: [{"active": [0], "text": "로그는 S3에 그대로 둡니다"}, {"active": [1], "text": "DDL로 스키마와 파티션 프로젝션을 정의합니다"}, {"active": [2], "text": "파티션 키로 거르지 않으면 전체를 스캔해 비용이 커집니다"}, {"active": [3], "text": "결과 버킷도 원본만큼 민감하므로 암호화·접근 통제를 합니다"}],
  },
  "w8d3-5-scs-c03": {
    nodes: [{"name": "로그 소스", "sub": "CloudWatch·S3"}, {"name": "Firehose", "sub": "전달"}, {"name": "OpenSearch", "sub": "인덱싱"}, {"name": "Dashboards", "sub": "검색·시각화"}],
    steps: [{"active": [0], "text": "로그가 여러 소스에서 나옵니다"}, {"active": [1], "text": "Firehose나 구독 필터로 전달합니다"}, {"active": [2], "text": "인덱싱해 빠른 검색을 가능하게 합니다"}, {"active": [3], "text": "대시보드로 상시 관제합니다"}],
  },
  "w9d1-3-scs-c03": {
    nodes: [{"name": "ThreatPurpose", "sub": "Recon·Exfiltration 등"}, {"name": "Resource Type", "sub": "EC2·IAMUser·S3"}, {"name": "Name", "sub": "구체적 행위"}, {"name": "Severity", "sub": "숫자 0.1~8.9"}],
    steps: [{"active": [0], "text": "위협의 목적이 먼저 나옵니다"}, {"active": [1], "text": "영향받는 리소스 종류가 이어집니다"}, {"active": [2], "text": "구체적 행위 이름이 붙습니다"}, {"active": [3], "text": "심각도는 숫자이며 라벨과는 다릅니다"}],
  },
  "w9d1-5-scs-c03": {
    nodes: [{"name": "관리 계정", "sub": "위임 관리자 지정"}, {"name": "Security Tooling 계정", "sub": "위임 관리자"}, {"name": "멤버 계정", "sub": "자동 활성화"}, {"name": "결과", "sub": "한곳으로 집계"}],
    steps: [{"active": [0], "text": "관리 계정이 위임 관리자를 지정합니다"}, {"active": [1], "text": "별도의 보안 도구 계정을 위임 관리자로 둡니다"}, {"active": [2], "text": "조직 멤버를 자동으로 활성화합니다"}, {"active": [3], "text": "모든 계정의 결과를 한곳에서 봅니다"}],
  },
  "w9d1-6-scs-c03": {
    nodes: [{"name": "GuardDuty 결과", "sub": "SSHBruteForce"}, {"name": "EventBridge", "sub": "패턴 매칭"}, {"name": "Lambda", "sub": "격리 SG 적용"}, {"name": "알림", "sub": "SNS"}],
    steps: [{"active": [0], "text": "결과가 EventBridge로 전달됩니다"}, {"active": [1], "text": "규칙이 결과 유형으로 매칭합니다"}, {"active": [2], "text": "Lambda가 인스턴스를 격리 보안 그룹으로 옮깁니다"}, {"active": [3], "text": "사람에게 알립니다"}],
  },
  "w9d2-2-scs-c03": {
    nodes: [{"name": "GuardDuty 결과", "sub": "탐지"}, {"name": "Investigate", "sub": "Detective로 이동"}, {"name": "프로파일", "sub": "엔티티 활동"}, {"name": "판단", "sub": "정상/침해"}],
    steps: [{"active": [0], "text": "GuardDuty나 Security Hub 결과에서 시작합니다"}, {"active": [1], "text": "콘솔에서 Detective로 바로 이동합니다"}, {"active": [2], "text": "엔티티 프로파일로 평소와의 차이를 봅니다"}, {"active": [3], "text": "정상 운영인지 탈취인지 판단합니다"}],
  },
  "w9d2-4-scs-c03": {
    nodes: [{"name": "멤버 계정", "sub": "데이터 제공"}, {"name": "위임 관리자", "sub": "그래프 소유"}, {"name": "단일 그래프", "sub": "계정 경계 초월"}, {"name": "횡이동 추적", "sub": "계정 간 흐름"}],
    steps: [{"active": [0], "text": "멤버 계정의 데이터가 모입니다"}, {"active": [1], "text": "위임 관리자가 그래프를 관리합니다"}, {"active": [2], "text": "하나의 동작 그래프로 합쳐집니다"}, {"active": [3], "text": "계정 경계를 넘는 횡이동을 추적합니다"}],
  },
  "w9d3-4-scs-c03": {
    nodes: [{"name": "새 리소스", "sub": "EC2·ECR·Lambda"}, {"name": "자동 스캔", "sub": "Inspector"}, {"name": "결과", "sub": "Security Hub"}, {"name": "게이트", "sub": "CI/CD 차단"}],
    steps: [{"active": [0], "text": "새 리소스가 생기면"}, {"active": [1], "text": "자동으로 스캔이 시작됩니다"}, {"active": [2], "text": "결과가 Security Hub로 집계됩니다"}, {"active": [3], "text": "critical CVE면 배포를 막습니다"}],
  },
  "w9d4-1-scs-c03": {
    nodes: [{"name": "GuardDuty", "sub": "위협"}, {"name": "Inspector", "sub": "취약점"}, {"name": "Macie·Access Analyzer", "sub": "데이터·권한"}, {"name": "ASFF", "sub": "공통 스키마"}, {"name": "Security Hub", "sub": "단일 창"}],
    steps: [{"active": [0], "text": "GuardDuty가 위협 결과를 냅니다"}, {"active": [1], "text": "Inspector가 취약점 결과를 냅니다"}, {"active": [2], "text": "Macie와 Access Analyzer도 결과를 냅니다"}, {"active": [3], "text": "모두 ASFF로 정규화됩니다"}, {"active": [4], "text": "Security Hub에서 한 화면으로 봅니다"}],
  },
  "w9d4-2-scs-c03": {
    nodes: [{"name": "Inspector", "sub": "약점 사전 표시"}, {"name": "GuardDuty", "sub": "침해 탐지"}, {"name": "Detective", "sub": "근본원인 조사"}, {"name": "Security Hub", "sub": "집계·대응 트리거"}],
    steps: [{"active": [0], "text": "Inspector가 노출 약점을 미리 표시합니다"}, {"active": [1], "text": "GuardDuty가 침해 징후를 탐지합니다"}, {"active": [2], "text": "Detective가 근본원인과 범위를 조사합니다"}, {"active": [3], "text": "Security Hub가 집계해 자동 대응을 일으킵니다"}],
  },
  "w9d4-5-scs-c03": {
    nodes: [{"name": "Security Hub 결과", "sub": "통합"}, {"name": "EventBridge", "sub": "단일 스트림"}, {"name": "Lambda", "sub": "격리·교정"}, {"name": "티켓·알림", "sub": "사람"}],
    steps: [{"active": [0], "text": "모든 결과가 Security Hub에 모입니다"}, {"active": [1], "text": "EventBridge 단일 스트림으로 발행됩니다"}, {"active": [2], "text": "Lambda가 자동으로 조치합니다"}, {"active": [3], "text": "티켓이나 알림으로 사람에게 전달합니다"}],
  },
  "w9d5-5-scs-c03": {
    nodes: [{"name": "Inspector", "sub": "노출 CVE 사전 식별"}, {"name": "GuardDuty", "sub": "SSH 무차별 대입 탐지"}, {"name": "Detective", "sub": "횡이동 조사"}, {"name": "Hub → EventBridge", "sub": "격리 자동화"}],
    steps: [{"active": [0], "text": "지속 스캔으로 노출 취약점을 미리 식별합니다"}, {"active": [1], "text": "무차별 대입과 비정상 아웃바운드를 탐지합니다"}, {"active": [2], "text": "침해 역할의 정찰 행위와 범위를 조사합니다"}, {"active": [3], "text": "ASFF로 집계해 Lambda로 격리합니다"}],
  },
  "w9d5-8-scs-c03": {
    nodes: [{"name": "워크로드 계정", "sub": "탐지를 끄려 시도"}, {"name": "SCP", "sub": "DeleteDetector 등 거부"}, {"name": "위임 관리자", "sub": "중앙 관리"}, {"name": "Log Archive", "sub": "불변 증거"}],
    steps: [{"active": [0], "text": "계정 관리자가 탐지를 끄려고 합니다"}, {"active": [1], "text": "SCP가 DeleteDetector, StopLogging을 거부합니다"}, {"active": [2], "text": "중앙 위임 관리자가 설정을 통제합니다"}, {"active": [3], "text": "증거는 별도 계정에 남습니다"}],
  },
  "w10d1-2-scs-c03": {
    nodes: [{"name": "결과 이벤트", "sub": "Hub·GuardDuty"}, {"name": "EventBridge 규칙", "sub": "패턴 매칭"}, {"name": "타깃", "sub": "SSM·Lambda·SNS"}, {"name": "중앙 허브", "sub": "다계정·다리전"}],
    steps: [{"active": [0], "text": "결과가 이벤트로 발행됩니다"}, {"active": [1], "text": "규칙이 패턴에 맞는 이벤트를 고릅니다"}, {"active": [2], "text": "하나 이상의 타깃으로 라우팅합니다"}, {"active": [3], "text": "멤버 계정·리전 이벤트를 중앙 허브로 모읍니다"}],
  },
  "w10d1-7-scs-c03": {
    nodes: [{"name": "신호원 확인", "sub": "탐지 활성화"}, {"name": "알림", "sub": "사람 먼저"}, {"name": "수동 런북", "sub": "검증"}, {"name": "자동 실행", "sub": "신뢰 등급별"}],
    steps: [{"active": [0], "text": "신호원이 제대로 나오는지 확인합니다"}, {"active": [1], "text": "알림부터 연결해 사람이 봅니다"}, {"active": [2], "text": "런북을 수동으로 실행해 검증합니다"}, {"active": [3], "text": "확신이 쌓이면 자동 실행으로 전환합니다"}],
  },
  "w10d2-2-scs-c03": {
    nodes: [{"name": "인스턴스 침해", "sub": "프로파일 자격증명 노출"}, {"name": "역할 거부 정책", "sub": "TokenIssueTime 이전 Deny"}, {"name": "기존 세션 무력화", "sub": "임시 키 사용 불가"}, {"name": "새 세션", "sub": "신뢰 회복 후 발급"}],
    steps: [{"active": [0], "text": "인스턴스 프로파일의 임시 자격증명이 위험합니다"}, {"active": [1], "text": "폐기 API가 없어 역할에 시각 조건 Deny를 붙입니다"}, {"active": [2], "text": "그 시각 이전에 발급된 세션이 거부됩니다"}, {"active": [3], "text": "안전해진 뒤 새 세션만 허용합니다"}],
  },
  "w10d2-4-scs-c03": {
    nodes: [{"name": "스냅샷 공유", "sub": "포렌식 계정"}, {"name": "볼륨 생성", "sub": "분석 VPC"}, {"name": "분석 EC2", "sub": "읽기 전용 연결"}, {"name": "결과", "sub": "타임라인"}],
    steps: [{"active": [0], "text": "스냅샷을 포렌식 계정으로 공유합니다"}, {"active": [1], "text": "분석용 볼륨을 만듭니다"}, {"active": [2], "text": "격리된 분석 인스턴스에 읽기 전용으로 붙입니다"}, {"active": [3], "text": "침해 시점과 행위를 재구성합니다"}],
  },
  "w10d2-5-scs-c03": {
    nodes: [{"name": "탐지", "sub": "GuardDuty 결과"}, {"name": "증거 보존", "sub": "스냅샷·메모리"}, {"name": "격리", "sub": "보안 그룹 교체"}, {"name": "자격증명 회수", "sub": "TokenIssueTime Deny"}, {"name": "복구", "sub": "재구축"}],
    steps: [{"active": [0], "text": "결과를 확인하고 대응을 시작합니다"}, {"active": [1], "text": "종료 전에 증거를 보존합니다"}, {"active": [2], "text": "ASG 분리 후 네트워크를 차단합니다"}, {"active": [3], "text": "인스턴스 역할 세션을 무력화합니다"}, {"active": [4], "text": "깨끗한 이미지로 다시 만듭니다"}],
  },
  "w10d3-2-scs-c03": {
    nodes: [{"name": "비활성화", "sub": "봉쇄"}, {"name": "CloudTrail 추적", "sub": "영향 범위"}, {"name": "백도어 제거", "sub": "생성된 사용자·키"}, {"name": "회전", "sub": "새 키 발급"}, {"name": "삭제", "sub": "마지막에"}],
    steps: [{"active": [0], "text": "먼저 키를 비활성화해 출혈을 멈춥니다"}, {"active": [1], "text": "accessKeyId로 CloudTrail을 추적합니다"}, {"active": [2], "text": "공격자가 만든 사용자·키·역할을 찾아 제거합니다"}, {"active": [3], "text": "정상 사용처의 키를 회전합니다"}, {"active": [4], "text": "조사가 끝난 뒤에 삭제합니다"}],
  },
  "w10d3-4-scs-c03": {
    nodes: [{"name": "토큰 탈취", "sub": "역할 세션"}, {"name": "Deny 정책", "sub": "TokenIssueTime 조건"}, {"name": "기존 세션 거부", "sub": "공격자 차단"}, {"name": "정상 재로그인", "sub": "새 세션"}],
    steps: [{"active": [0], "text": "역할 세션 토큰이 탈취됩니다"}, {"active": [1], "text": "발급 시각 조건의 Deny를 역할에 붙입니다"}, {"active": [2], "text": "그 이전 세션은 모두 거부됩니다"}, {"active": [3], "text": "정상 사용자는 다시 세션을 받습니다"}],
  },
  "w10d4-1-scs-c03": {
    nodes: [{"name": "준비", "sub": "로깅·역할·런북"}, {"name": "탐지·분석", "sub": "GuardDuty·Detective"}, {"name": "봉쇄·근절·복구", "sub": "격리·제거·재구축"}, {"name": "사후 활동", "sub": "교훈 반영"}],
    steps: [{"active": [0], "text": "사고 전에 대응 능력을 구축합니다"}, {"active": [1], "text": "탐지하고 범위와 원인을 분석합니다"}, {"active": [2], "text": "봉쇄하고 근절한 뒤 복구합니다"}, {"active": [3], "text": "교훈을 정리해 준비 단계로 되먹임합니다"}],
  },
  "w10d4-5-scs-c03": {
    nodes: [{"name": "워크로드 계정", "sub": "침해 가능"}, {"name": "보안 계정", "sub": "탐지·대응"}, {"name": "Log Archive", "sub": "불변 증거"}, {"name": "포렌식 계정", "sub": "분석"}],
    steps: [{"active": [0], "text": "워크로드 계정은 완전히 장악될 수 있습니다"}, {"active": [1], "text": "보안 계정이 별도로 탐지하고 대응합니다"}, {"active": [2], "text": "로그는 별도 계정에 불변으로 둡니다"}, {"active": [3], "text": "증거는 포렌식 계정에서 분석합니다"}],
  },
  "w10d5-2-scs-c03": {
    nodes: [{"name": "탐지", "sub": "GuardDuty"}, {"name": "자동 봉쇄", "sub": "SG 격리·증거 보존"}, {"name": "분석", "sub": "Detective"}, {"name": "근절·복구", "sub": "재구축"}, {"name": "사후", "sub": "런북 개선"}],
    steps: [{"active": [0], "text": "결과가 EventBridge로 흐릅니다"}, {"active": [1], "text": "자동화가 시간을 법니다"}, {"active": [2], "text": "사람이 원인과 범위를 판단합니다"}, {"active": [3], "text": "원인을 제거하고 복구합니다"}, {"active": [4], "text": "교훈을 런북에 반영합니다"}],
  },
  "w11d1-1-scs-c03": {
    nodes: [{"name": "Root", "sub": "최상단"}, {"name": "OU", "sub": "계층 그룹"}, {"name": "계정", "sub": "워크로드"}, {"name": "관리 계정", "sub": "SCP 적용 제외"}],
    steps: [{"active": [0], "text": "조직의 최상단 Root입니다"}, {"active": [1], "text": "OU로 계정을 묶고 정책을 상속합니다"}, {"active": [2], "text": "멤버 계정에 SCP가 적용됩니다"}, {"active": [3], "text": "관리 계정은 SCP의 영향을 받지 않습니다"}],
  },
  "w11d1-3-scs-c03": {
    nodes: [{"name": "명시적 Deny", "sub": "어느 곳이든 최우선"}, {"name": "SCP 허용?", "sub": "상한 확인"}, {"name": "경계·세션 정책", "sub": "추가 제한"}, {"name": "IAM Allow", "sub": "실제 허용"}],
    steps: [{"active": [0], "text": "어디서든 명시적 Deny가 이깁니다"}, {"active": [1], "text": "SCP가 허용 상한에 포함되는지 봅니다"}, {"active": [2], "text": "권한 경계와 세션 정책이 더 좁힙니다"}, {"active": [3], "text": "IAM이나 리소스 정책의 Allow가 있어야 실행됩니다"}],
  },
  "w11d1-5-scs-c03": {
    nodes: [{"name": "SCP Deny", "sub": "StopLogging·DeleteDetector"}, {"name": "예외 조건", "sub": "보안 관리 역할만"}, {"name": "결과", "sub": "계정 관리자도 못 끔"}, {"name": "탐지", "sub": "시도는 로그로 남음"}],
    steps: [{"active": [0], "text": "로깅과 탐지를 끄는 액션을 거부합니다"}, {"active": [1], "text": "조건으로 보안 역할만 예외를 둡니다"}, {"active": [2], "text": "워크로드 계정 관리자도 끌 수 없습니다"}, {"active": [3], "text": "거부된 시도도 CloudTrail에 남습니다"}],
  },
  "w11d2-1-scs-c03": {
    nodes: [{"name": "관리 계정", "sub": "Control Tower"}, {"name": "Log Archive", "sub": "조직 CloudTrail·Config 로그"}, {"name": "Audit", "sub": "보안·감사 도구"}, {"name": "OU", "sub": "Security·Sandbox 등"}],
    steps: [{"active": [0], "text": "Control Tower를 관리 계정에서 켭니다"}, {"active": [1], "text": "로그 아카이브 계정이 조직 로그를 받습니다"}, {"active": [2], "text": "감사 계정이 보안 도구를 운영합니다"}, {"active": [3], "text": "기본 OU 구조가 만들어집니다"}],
  },
  "w11d2-4-scs-c03": {
    nodes: [{"name": "요청", "sub": "이메일·OU 지정"}, {"name": "Account Factory", "sub": "표준 발급"}, {"name": "베이스라인", "sub": "로깅·역할·SG"}, {"name": "OU 편입", "sub": "컨트롤 상속"}],
    steps: [{"active": [0], "text": "새 계정을 요청합니다"}, {"active": [1], "text": "계정 팩토리가 표준 템플릿으로 발급합니다"}, {"active": [2], "text": "로깅과 기본 구성이 자동으로 깔립니다"}, {"active": [3], "text": "지정 OU의 컨트롤을 즉시 상속합니다"}],
  },
  "w11d3-1-scs-c03": {
    nodes: [{"name": "프레임워크", "sub": "CIS·PCI"}, {"name": "평가", "sub": "범위 지정"}, {"name": "증거 자동 수집", "sub": "지속"}, {"name": "보고서", "sub": "감사관 제출"}],
    steps: [{"active": [0], "text": "사전 구축 프레임워크를 고릅니다"}, {"active": [1], "text": "대상 계정과 서비스를 평가 범위로 둡니다"}, {"active": [2], "text": "증거를 지속적으로 자동 수집합니다"}, {"active": [3], "text": "증거를 모아 보고서로 만듭니다"}],
  },
  "w11d3-6-scs-c03": {
    nodes: [{"name": "수집", "sub": "증거 생성"}, {"name": "S3 + KMS", "sub": "암호화 보관"}, {"name": "보고서", "sub": "증거 폴더·해시"}, {"name": "감사관", "sub": "제출"}],
    steps: [{"active": [0], "text": "평가가 증거를 수집합니다"}, {"active": [1], "text": "지정한 S3 버킷에 KMS로 암호화해 저장합니다"}, {"active": [2], "text": "증거 폴더와 보고서를 만듭니다"}, {"active": [3], "text": "감사관에게 제출합니다"}],
  },
  "w11d4-1-scs-c03": {
    nodes: [{"name": "FMS 관리자", "sub": "Security 계정"}, {"name": "정책", "sub": "WAF·SG·NFW·DNS FW"}, {"name": "Config", "sub": "필수 전제"}, {"name": "자동 적용", "sub": "신규 리소스 포함"}],
    steps: [{"active": [0], "text": "위임 관리자 계정을 FMS 관리자로 지정합니다"}, {"active": [1], "text": "WAF나 보안 그룹 같은 정책을 한 번 정의합니다"}, {"active": [2], "text": "대상 계정과 리전에 Config가 켜져 있어야 합니다"}, {"active": [3], "text": "조직의 기존 및 신규 리소스에 자동 적용됩니다"}],
  },
  "w11d4-5-scs-c03": {
    nodes: [{"name": "새 계정", "sub": "생성"}, {"name": "위임 관리자", "sub": "auto-enable"}, {"name": "보안 도구", "sub": "자동 활성화"}, {"name": "비준수", "sub": "자동 교정"}],
    steps: [{"active": [0], "text": "새 계정이 조직에 편입됩니다"}, {"active": [1], "text": "위임 관리자가 자동 활성화를 설정해 둡니다"}, {"active": [2], "text": "GuardDuty·Hub·Config가 켜집니다"}, {"active": [3], "text": "비준수는 규칙으로 감지·교정합니다"}],
  },
  "w11d5-2-scs-c03": {
    nodes: [{"name": "명시적 Deny", "sub": "최우선"}, {"name": "SCP", "sub": "상한"}, {"name": "권한 경계", "sub": "상한"}, {"name": "IAM Allow", "sub": "부여"}],
    steps: [{"active": [0], "text": "모든 계층에서 명시적 Deny가 이깁니다"}, {"active": [1], "text": "SCP가 허용 범위 안이어야 합니다"}, {"active": [2], "text": "권한 경계가 한 번 더 좁힙니다"}, {"active": [3], "text": "IAM이나 리소스 정책의 Allow가 있어야 통과합니다"}],
  },
  "w11d5-5-scs-c03": {
    nodes: [{"name": "Organizations", "sub": "OU·SCP"}, {"name": "리전 잠금", "sub": "ap-northeast-2만"}, {"name": "Control Tower", "sub": "베이스라인"}, {"name": "Audit Manager", "sub": "PCI 증거"}],
    steps: [{"active": [0], "text": "OU 구조와 SCP를 설계합니다"}, {"active": [1], "text": "SCP로 허용 리전 외 사용을 거부합니다"}, {"active": [2], "text": "신규 계정에 로깅과 보안 도구를 깝니다"}, {"active": [3], "text": "PCI 프레임워크로 증거를 지속 수집합니다"}],
  },
  "w11d5-7-scs-c03": {
    nodes: [{"name": "탈취된 키", "sub": "GPU 대량 생성"}, {"name": "Cost Anomaly", "sub": "비용 이상 탐지"}, {"name": "경보", "sub": "Budgets·SNS"}, {"name": "SCP", "sub": "인스턴스 유형 제한"}],
    steps: [{"active": [0], "text": "공격자가 GPU 인스턴스를 대량 생성합니다"}, {"active": [1], "text": "비용 이상 탐지가 급증을 잡습니다"}, {"active": [2], "text": "알림으로 사람과 자동화를 깨웁니다"}, {"active": [3], "text": "SCP로 비싼 인스턴스 유형을 아예 막습니다"}],
  },
  "w12d1-4-scs-c03": {
    nodes: [{"name": "여러 탐지기", "sub": "GuardDuty·Inspector·Macie"}, {"name": "ASFF", "sub": "정규화"}, {"name": "Security Hub", "sub": "집계·점수"}, {"name": "위임 관리자", "sub": "다계정 통합"}],
    steps: [{"active": [0], "text": "각 서비스가 결과를 냅니다"}, {"active": [1], "text": "ASFF 공통 포맷으로 맞춥니다"}, {"active": [2], "text": "한곳에서 집계하고 표준을 점검합니다"}, {"active": [3], "text": "위임 관리자가 조직 전체를 봅니다"}],
  },
  "w12d1-5-scs-c03": {
    nodes: [{"name": "결과", "sub": "GuardDuty·Hub"}, {"name": "EventBridge", "sub": "패턴 매칭"}, {"name": "Lambda·SSM", "sub": "자동 교정"}, {"name": "SNS", "sub": "알림"}],
    steps: [{"active": [0], "text": "탐지 결과가 이벤트로 나옵니다"}, {"active": [1], "text": "EventBridge 규칙이 매칭합니다"}, {"active": [2], "text": "Lambda나 SSM이 조치합니다"}, {"active": [3], "text": "SNS로 사람에게 알립니다"}],
  },
  "w12d2-3-scs-c03": {
    nodes: [{"name": "명시적 Deny", "sub": "즉시 거부"}, {"name": "SCP·RCP", "sub": "조직 상한"}, {"name": "권한 경계", "sub": "개인 상한"}, {"name": "세션 정책", "sub": "세션 상한"}, {"name": "Allow", "sub": "부여"}],
    steps: [{"active": [0], "text": "어디든 명시적 Deny가 있으면 거부합니다"}, {"active": [1], "text": "조직 정책이 허용 범위여야 합니다"}, {"active": [2], "text": "권한 경계가 더 좁힙니다"}, {"active": [3], "text": "세션 정책이 한 번 더 좁힙니다"}, {"active": [4], "text": "모든 계층을 통과한 Allow만 효력이 있습니다"}],
  },
  "w12d3-1-scs-c03": {
    nodes: [{"name": "CMK", "sub": "KEK"}, {"name": "GenerateDataKey", "sub": "데이터 키 생성"}, {"name": "데이터 암호화", "sub": "평문 키 사용"}, {"name": "암호화된 데이터 키", "sub": "데이터와 함께 저장"}],
    steps: [{"active": [0], "text": "KMS의 마스터 키가 KEK 역할을 합니다"}, {"active": [1], "text": "데이터 키를 생성합니다"}, {"active": [2], "text": "평문 데이터 키로 데이터를 암호화하고 폐기합니다"}, {"active": [3], "text": "암호화된 데이터 키를 데이터 옆에 보관합니다"}],
  },
  "w12d3-3-scs-c03": {
    nodes: [{"name": "관리자", "sub": "탐지 끄기 시도"}, {"name": "SCP", "sub": "StopLogging 거부"}, {"name": "Log Archive", "sub": "불변 보관"}, {"name": "Config", "sub": "드리프트 감지"}],
    steps: [{"active": [0], "text": "관리자가 로그를 끄거나 지우려 합니다"}, {"active": [1], "text": "SCP가 호출을 거부합니다"}, {"active": [2], "text": "로그는 별도 계정에 불변으로 있습니다"}, {"active": [3], "text": "Config가 이탈을 탐지합니다"}],
  },
  "w12d4-1-scs-c03": {
    nodes: [{"name": "1패스", "sub": "150분 이내"}, {"name": "체크포인트", "sub": "33번에서 85분"}, {"name": "표시 문항", "sub": "20분 남김"}, {"name": "2패스", "sub": "표시 문항 재검토"}],
    steps: [{"active": [0], "text": "1패스를 150분 안에 끝냅니다"}, {"active": [1], "text": "중간 체크포인트로 속도를 점검합니다"}, {"active": [2], "text": "표시한 문항에 20분을 남깁니다"}, {"active": [3], "text": "남은 시간에 어려운 문항으로 돌아옵니다"}],
  },
  "w12d4-2-scs-c03": {
    nodes: [{"name": "마지막 문장", "sub": "실제 질문"}, {"name": "한정어", "sub": "가장 비용 효율·최소 운영"}, {"name": "요구 추출", "sub": "필수 조건"}, {"name": "보기 소거", "sub": "조건 위반 제거"}, {"name": "선택", "sub": "남은 것"}],
    steps: [{"active": [0], "text": "마지막 문장을 먼저 읽습니다"}, {"active": [1], "text": "한정어로 선택 기준을 정합니다"}, {"active": [2], "text": "필수 조건을 뽑습니다"}, {"active": [3], "text": "조건을 어기는 보기를 지웁니다"}, {"active": [4], "text": "남은 보기에서 고릅니다"}],
  },
  "w12d5-1-scs-c03": {
    nodes: [{"name": "1패스", "sub": "확실한 것만"}, {"name": "표시", "sub": "애매한 문항"}, {"name": "2패스", "sub": "한정어로 재판단"}, {"name": "검토", "sub": "남은 시간"}],
    steps: [{"active": [0], "text": "1패스에서 확실한 문항만 답합니다"}, {"active": [1], "text": "애매한 문항은 표시하고 넘어갑니다"}, {"active": [2], "text": "2패스에서 한정어를 기준으로 판단합니다"}, {"active": [3], "text": "남은 시간에 점검합니다"}],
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
  "w2d1-4-scs-c03": {
    boxes: [{"name": "Identity 정책", "sub": "S3 읽기·쓰기"}, {"name": "권한 경계", "sub": "S3 읽기만"}, {"name": "SCP", "sub": "S3 전체"}, {"name": "실효 권한", "sub": "교집합"}],
    options: [{"label": "정책에 PutObject가 있지만 경계에는 없다", "on": [0, 1, 3], "note": "경계가 PutObject를 허용하지 않으므로 쓸 수 없습니다. 실효 권한은 읽기뿐입니다"}, {"label": "경계와 정책은 허용하지만 SCP가 막는다", "on": [0, 1, 2, 3], "note": "SCP 밖이면 마찬가지로 쓸 수 없습니다. 모든 층의 교집합만 남습니다"}],
  },
  "w2d1-5-scs-c03": {
    boxes: [{"name": "계정 A의 Identity 정책", "sub": "호출 측"}, {"name": "계정 B의 버킷 정책", "sub": "리소스 측"}, {"name": "결과", "sub": "교차 계정 접근"}],
    options: [{"label": "같은 계정", "on": [0, 2], "note": "Identity 정책 또는 Resource 정책 중 하나만 허용해도 통과합니다"}, {"label": "교차 계정에서 양쪽 모두 허용", "on": [0, 1, 2], "note": "양쪽이 모두 허용해야 접근됩니다"}, {"label": "교차 계정에서 한쪽만 허용", "on": [0], "note": "한쪽만으로는 거부됩니다"}],
  },
  "w2d1-7-scs-c03": {
    boxes: [{"name": "allowed", "sub": "IAM 층 통과"}, {"name": "explicitDeny", "sub": "Deny 문장 존재"}, {"name": "implicitDeny", "sub": "Allow가 없음"}],
    options: [{"label": "시뮬레이터가 allowed인데 실제로는 막힌다", "on": [0], "note": "SCP·리소스 정책·VPC 엔드포인트 정책 등 다른 층을 봅니다"}, {"label": "MatchedStatements에 문장이 나온다", "on": [1], "note": "범인 Deny 문장을 특정해 고치거나 예외를 만듭니다"}, {"label": "아무도 허용하지 않는다", "on": [2], "note": "권한 자체가 없으니 정책을 추가합니다"}],
  },
  "w2d2-2-scs-c03": {
    boxes: [{"name": "신뢰 정책", "sub": "서비스를 허용해야 함"}, {"name": "PassRole 권한", "sub": "호출자의 허가"}, {"name": "서비스 호출", "sub": "역할을 받아 실행"}],
    options: [{"label": "AssumeRole 경로", "on": [0], "note": "신뢰 정책이 사람이나 역할을 허락해야 합니다"}, {"label": "PassRole 경로", "on": [0, 1, 2], "note": "신뢰 정책이 서비스를 허락하고, 호출자에게 PassRole 권한이 있어야 합니다"}],
  },
  "w2d2-6-scs-c03": {
    boxes: [{"name": "Permission Boundary", "sub": "개별 User·Role의 상한"}, {"name": "SCP", "sub": "계정 전체의 상한"}, {"name": "Identity 정책", "sub": "실제 Allow"}],
    options: [{"label": "개발자 한 명에게 위임하며 권한 상승을 막는다", "on": [0, 2], "note": "Permission Boundary가 그 주체의 상한을 정합니다"}, {"label": "계정 전체에서 특정 행위를 금지한다", "on": [1, 2], "note": "SCP가 계정의 모든 주체(멤버 계정 root 포함)에 적용됩니다"}, {"label": "두 가지를 함께 쓴다", "on": [0, 1, 2], "note": "유효 권한은 SCP, 경계, Identity 정책의 교집합입니다"}],
  },
  "w2d3-1-scs-c03": {
    boxes: [{"name": "SCP", "sub": "나가는 쪽: 우리 주체의 행동"}, {"name": "RCP", "sub": "들어오는 쪽: 우리 리소스로의 접근"}, {"name": "관리 계정", "sub": "SCP·RCP 대상 아님"}],
    options: [{"label": "우리 직원이 금지된 API를 부른다", "on": [0], "note": "SCP가 막습니다. aws:RequestedRegion 같은 조건을 씁니다"}, {"label": "조직 밖 주체가 우리 버킷에 접근한다", "on": [1], "note": "RCP가 막습니다. aws:PrincipalOrgID 조건을 씁니다. 지원 서비스가 일부로 한정됩니다"}, {"label": "관리 계정에 SCP를 붙인다", "on": [2], "note": "효과가 없습니다. 그래서 관리 계정에는 워크로드를 두지 않습니다"}],
  },
  "w2d3-3-scs-c03": {
    boxes: [{"name": "FullAWSAccess", "sub": "기본 허용"}, {"name": "명시적 Deny", "sub": "금지 목록"}, {"name": "Allow 목록", "sub": "허용 목록"}],
    options: [{"label": "Deny List 전략", "on": [0, 1], "note": "FullAWSAccess를 두고 금지할 것만 명시적으로 Deny합니다. 가장 흔하고 운영이 쉽습니다"}, {"label": "Allow List 전략", "on": [2], "note": "FullAWSAccess를 떼고 허용할 서비스만 적습니다. 엄격하지만 새 서비스마다 갱신해야 합니다"}],
  },
  "w2d4-2-scs-c03": {
    boxes: [{"name": "AssumeRole", "sub": "AWS 자격 증명 입력"}, {"name": "AssumeRoleWithSAML", "sub": "SAML Assertion 입력"}, {"name": "AssumeRoleWithWebIdentity", "sub": "OIDC JWT 입력"}, {"name": "GetSessionToken", "sub": "IAM 사용자 + MFA"}],
    options: [{"label": "AD FS·Okta 같은 엔터프라이즈 IdP", "on": [1], "note": "신뢰 정책 Principal이 Federated로 SAML provider를 가리켜야 합니다"}, {"label": "모바일 앱, Cognito, GitHub Actions", "on": [2], "note": "OIDC JWT를 AWS 자격 증명으로 교환합니다"}, {"label": "교차 계정 전환이나 역할 체이닝", "on": [0], "note": "이미 유효한 AWS 자격 증명으로 다른 역할을 맡습니다"}, {"label": "MFA가 필요한 API를 호출하려는 IAM 사용자", "on": [3], "note": "역할을 바꾸지 않고 같은 신원에 MFA가 반영된 단기 토큰을 받습니다"}],
  },
  "w2d4-3-scs-c03": {
    boxes: [{"name": "조직 전체 repo:myorg/*", "sub": "사실상 무제한"}, {"name": "레포 전체 repo:myorg/myrepo:*", "sub": "포크 PR로 전환 가능"}, {"name": "main 브랜치만", "sub": "실용적 최소선"}, {"name": "environment:production", "sub": "승인 게이트가 있는 환경"}],
    options: [{"label": "sub = repo:myorg/*", "on": [0], "note": "조직의 모든 레포와 브랜치가 역할을 맡을 수 있어 쓰면 안 됩니다"}, {"label": "sub = repo:myorg/myrepo:*", "on": [1], "note": "그 레포의 모든 브랜치와 PR이 허용되어 위험합니다"}, {"label": "sub = repo:myorg/myrepo:ref:refs/heads/main", "on": [2], "note": "main 브랜치 워크플로우만 허용하는 실용적 최소선입니다"}, {"label": "sub = repo:myorg/myrepo:environment:production", "on": [3], "note": "배포 역할에 권장하는 형태입니다"}],
  },
  "w2d4-4-scs-c03": {
    boxes: [{"name": "IAM 사용자", "sub": "계정 × 사용자로 폭발"}, {"name": "직접 SAML", "sub": "계정마다 설정 반복"}, {"name": "Identity Center", "sub": "중앙에서 할당"}],
    options: [{"label": "계정이 수백 개인 조직", "on": [2], "note": "Permission Set을 계정에 할당하는 표준 방식입니다"}, {"label": "계정이 적고 IdP 통제가 이미 강하다", "on": [1], "note": "직접 SAML도 가능하지만 계정마다 IdP와 역할을 설정합니다"}, {"label": "레거시나 특수 통합", "on": [0], "note": "장기 키가 남으므로 가급적 피합니다"}],
  },
  "w2d4-5-scs-c03": {
    boxes: [{"name": "RBAC", "sub": "역할이 곱셈으로 증가"}, {"name": "ABAC", "sub": "정책 수는 그대로"}, {"name": "태그 거버넌스", "sub": "ABAC의 실패 지점"}],
    options: [{"label": "팀 10개 × 환경 3개", "on": [0], "note": "역할 30개가 필요합니다"}, {"label": "같은 조건을 태그 한 줄로", "on": [1], "note": "PrincipalTag와 ResourceTag가 같을 때만 허용하는 정책 하나로 처리합니다"}, {"label": "태그가 누락되거나 바뀐다", "on": [1, 2], "note": "정책이 갑자기 전부 거부되거나 과도하게 열립니다. 태그를 통제해야 합니다"}],
  },
  "w2d5-2-scs-c03": {
    boxes: [{"name": "SCP", "sub": "없으면 통과"}, {"name": "권한 경계", "sub": "없으면 통과"}, {"name": "세션 정책", "sub": "없으면 통과"}, {"name": "Identity 정책", "sub": "없으면 탈락"}],
    options: [{"label": "경계가 부착되어 있다고 명시되지 않았다", "on": [0, 1, 2], "note": "경계와 세션 정책은 없으면 통과이므로 계산에서 뺍니다"}, {"label": "경계가 있는데 그 액션이 없다", "on": [1], "note": "경계에 없는 액션은 탈락입니다"}, {"label": "Identity 정책이 없고 같은 계정 리소스 정책이 직접 허용", "on": [0], "note": "리소스 정책이 Principal을 직접 지정해 허용하면 통과합니다"}],
  },
  "w2d5-7-scs-c03": {
    boxes: [{"name": "신뢰 정책 비우기", "sub": "새 전환만 차단"}, {"name": "권한 정책 Deny 부착", "sub": "발급된 세션도 즉시"}, {"name": "TokenIssueTime Deny", "sub": "특정 시점 이전 세션"}, {"name": "롤 삭제", "sub": "되돌리기 어려움"}],
    options: [{"label": "이미 발급된 세션을 즉시 무력화", "on": [1], "note": "매 요청이 정책을 다시 평가하므로 Deny를 붙이면 즉시 효과가 있습니다"}, {"label": "새 AssumeRole을 막는다", "on": [0], "note": "신뢰 정책을 고쳐도 이미 발급된 임시 자격 증명은 만료까지 유효합니다"}, {"label": "특정 시점 이전 세션만 끊는다", "on": [2], "note": "정상 세션과 신규 세션은 영향받지 않습니다"}, {"label": "의존 워크로드까지 정리한다", "on": [3], "note": "가장 강하지만 의존하는 워크로드가 깨질 수 있습니다"}],
  },
  "w3d1-1-scs-c03": {
    boxes: [{"name": "퍼블릭 IP", "sub": "외부에서 닿는 주소"}, {"name": "IGW 경로", "sub": "0.0.0.0/0 → igw"}, {"name": "보안 그룹", "sub": "인바운드 허용"}, {"name": "NACL", "sub": "서브넷 단 허용"}],
    options: [{"label": "인터넷에서 닿으려면", "on": [0, 1, 2, 3], "note": "조건이 모두(AND) 성립해야 도달합니다"}, {"label": "퍼블릭 IP를 떼면", "on": [1, 2, 3], "note": "다른 조건이 열려 있어도 도달할 수 없습니다"}, {"label": "IGW 경로를 지우면", "on": [0, 2, 3], "note": "차단은 OR입니다. 하나만 끊어도 막힙니다. 가장 근본적인 것부터 끊습니다"}],
  },
  "w3d1-5-scs-c03": {
    boxes: [{"name": "IGW", "sub": "양방향"}, {"name": "NAT Gateway", "sub": "아웃바운드만"}, {"name": "프라이빗 서브넷", "sub": "인바운드 없음"}],
    options: [{"label": "퍼블릭 서브넷의 서버가 인터넷과 양방향 통신", "on": [0], "note": "IGW 경로와 퍼블릭 IP가 있어야 합니다"}, {"label": "프라이빗 서브넷이 패치를 내려받는다", "on": [1, 2], "note": "NAT는 퍼블릭 서브넷에 두고 외부가 먼저 연결할 수 없습니다"}, {"label": "NAT를 프라이빗 서브넷에 둔다", "on": [2], "note": "NAT 자신이 IGW로 나갈 수 없어 동작하지 않습니다"}],
  },
  "w3d1-8-scs-c03": {
    boxes: [{"name": "VPC Peering", "sub": "전이 라우팅 불가"}, {"name": "Transit Gateway", "sub": "기본은 모두 서로 보임"}, {"name": "PrivateLink", "sub": "서비스 하나만 노출"}, {"name": "VPC 공유(RAM)", "sub": "같은 서브넷 사용"}],
    options: [{"label": "A-B, B-C가 피어링이고 A-C는 없다", "on": [0], "note": "A와 C는 통신하지 못합니다"}, {"label": "TGW에 VPC를 모두 연결만 했다", "on": [1], "note": "라우팅 테이블을 분리하지 않으면 전부 서로 도달 가능해집니다"}, {"label": "제공자의 서비스 하나만 열고 싶다", "on": [2], "note": "노출 표면이 가장 작습니다"}, {"label": "여러 계정이 한 VPC 서브넷을 쓴다", "on": [3], "note": "소유 계정이 라우팅과 NACL을 쥡니다"}],
  },
  "w3d2-1-scs-c03": {
    boxes: [{"name": "NACL", "sub": "서브넷 경계, Stateless"}, {"name": "보안 그룹", "sub": "ENI 단위, Stateful"}, {"name": "같은 서브넷 내 통신", "sub": "NACL 미적용"}],
    options: [{"label": "서브넷 전체에서 악성 IP 하나를 막는다", "on": [0], "note": "SG는 Deny가 없습니다. NACL의 낮은 번호 Deny 규칙을 씁니다"}, {"label": "인바운드 443을 허용했다", "on": [1], "note": "응답은 연결 추적으로 자동 허용됩니다"}, {"label": "같은 서브넷의 두 인스턴스 사이를 격리한다", "on": [2], "note": "NACL은 서브넷 경계만 검사하므로 SG로 격리합니다"}],
  },
  "w3d2-3-scs-c03": {
    boxes: [{"name": "규칙 90", "sub": "DENY 203.0.113.50"}, {"name": "규칙 100", "sub": "ALLOW 0.0.0.0/0:443"}, {"name": "규칙 *", "sub": "암묵적 Deny"}],
    options: [{"label": "203.0.113.50이 접속한다", "on": [0], "note": "규칙 90에서 먼저 DENY를 만나 차단됩니다. 100까지 가지 않습니다"}, {"label": "일반 사용자가 접속한다", "on": [1], "note": "90에는 해당하지 않고 100에서 허용됩니다"}, {"label": "어떤 규칙에도 맞지 않는다", "on": [2], "note": "마지막 *에서 암묵적으로 거부됩니다"}],
  },
  "w3d2-6-scs-c03": {
    boxes: [{"name": "라우팅", "sub": "경로가 있나"}, {"name": "보안 그룹", "sub": "인바운드 허용"}, {"name": "NACL", "sub": "임시 포트·순서"}],
    options: [{"label": "연결 자체가 timeout", "on": [0, 1, 2], "note": "Reachability Analyzer로 막은 컴포넌트를 찾습니다. timeout이면 네트워크, AccessDenied면 정책입니다"}, {"label": "요청은 가는데 응답이 없다", "on": [2], "note": "NACL 아웃바운드 임시 포트를 확인합니다"}, {"label": "간헐적으로 막힌다", "on": [2], "note": "NACL 규칙 번호 순서를 점검합니다"}],
  },
  "w3d3-1-scs-c03": {
    boxes: [{"name": "보안 그룹·NACL", "sub": "미래 트래픽의 의도"}, {"name": "VPC Flow Logs", "sub": "과거에 실제로 흐른 트래픽"}],
    options: [{"label": "\"이 포트로 들어오는 걸 막았나?\"", "on": [0], "note": "규칙을 보면 압니다"}, {"label": "\"실제로 누가 시도했나?\"", "on": [1], "note": "규칙은 답하지 못하고 Flow Logs가 답합니다"}, {"label": "\"허용된 트래픽 중 이상한 건 없나?\"", "on": [1], "note": "통제는 허용한 것을 평가하지 않습니다. 로그가 필요합니다"}],
  },
  "w3d3-4-scs-c03": {
    boxes: [{"name": "보안 그룹", "sub": "인바운드·아웃바운드 허용"}, {"name": "NACL 인바운드", "sub": "임시 포트·Deny"}, {"name": "NACL 아웃바운드", "sub": "임시 포트 1024-65535"}, {"name": "라우팅", "sub": "경로 부재"}],
    options: [{"label": "인바운드 REJECT만 있고 응답 행이 없다", "on": [0, 1], "note": "SG 인바운드 미허용 또는 NACL 인바운드 Deny입니다. 둘 다 확인합니다"}, {"label": "인바운드 ACCEPT + 아웃바운드 REJECT", "on": [2], "note": "비대칭 실패는 NACL만 만듭니다. NACL 아웃바운드 임시 포트를 엽니다"}, {"label": "로그에 아무 행도 없다", "on": [3], "note": "REJECT조차 없다면 라우팅 부재이거나 패킷이 도착하지 않은 것입니다"}],
  },
  "w3d3-6-scs-c03": {
    boxes: [{"name": "CloudWatch Logs", "sub": "실시간 알람"}, {"name": "S3", "sub": "저비용 장기 보관"}, {"name": "Kinesis Firehose", "sub": "SIEM 연동"}],
    options: [{"label": "REJECT 폭증을 바로 알람으로", "on": [0], "note": "Metric Filter와 Alarm을 씁니다"}, {"label": "대량 포렌식과 규제 보존", "on": [1], "note": "S3에 쌓고 Athena로 분석합니다"}, {"label": "Splunk나 OpenSearch로 흘려보낸다", "on": [2], "note": "Firehose로 스트리밍합니다"}],
  },
  "w3d4-1-scs-c03": {
    boxes: [{"name": "Gateway Endpoint", "sub": "S3·DynamoDB, 무료, 라우팅"}, {"name": "Interface Endpoint", "sub": "ENI + 사설 IP, 유료"}, {"name": "온프레미스 경로", "sub": "DX·VPN"}],
    options: [{"label": "VPC 안에서 S3·DynamoDB에 사설 접근", "on": [0], "note": "라우팅 테이블에 prefix list 경로를 추가합니다. 보안 그룹은 적용되지 않습니다"}, {"label": "KMS·SSM 같은 나머지 AWS 서비스", "on": [1], "note": "서브넷에 ENI가 생기고 보안 그룹을 붙일 수 있습니다"}, {"label": "온프레미스에서 Direct Connect로 S3에 사설 접근", "on": [1, 2], "note": "Gateway는 VPC 내부 전용이라 Interface Endpoint가 필요합니다"}],
  },
  "w3d4-3-scs-c03": {
    boxes: [{"name": "신뢰하는 ID", "sub": "aws:PrincipalOrgID"}, {"name": "신뢰하는 리소스", "sub": "aws:ResourceOrgID"}, {"name": "신뢰하는 네트워크", "sub": "aws:SourceVpce"}],
    options: [{"label": "외부 계정이 우리 버킷을 만진다", "on": [0], "note": "버킷 정책에서 조직 밖 Principal을 막습니다"}, {"label": "우리 주체가 외부 버킷으로 데이터를 보낸다", "on": [1], "note": "엔드포인트 정책이나 SCP로 조직 소속 리소스에만 허용합니다"}, {"label": "우리 네트워크 밖에서 버킷에 접근한다", "on": [2], "note": "버킷 정책에서 특정 VPC 엔드포인트 경유만 허용합니다"}],
  },
  "w3d4-6-scs-c03": {
    boxes: [{"name": "S3", "sub": "Gateway"}, {"name": "KMS·Logs·SSM", "sub": "Interface"}, {"name": "ECR", "sub": "api·dkr + s3"}],
    options: [{"label": "컨테이너 이미지를 pull한다", "on": [2], "note": "ecr.api, ecr.dkr에 더해 레이어가 있는 S3 엔드포인트도 필요합니다"}, {"label": "SSE-KMS 객체를 읽는다", "on": [0, 1], "note": "S3 엔드포인트만으로 끝나지 않고 kms 엔드포인트가 필요합니다"}, {"label": "로그를 CloudWatch로 보낸다", "on": [1], "note": "logs 엔드포인트가 없으면 로그 전송만 조용히 실패합니다"}],
  },
  "w3d5-2-scs-c03": {
    boxes: [{"name": "RDS PubliclyAccessible", "sub": "퍼블릭 주소 부여"}, {"name": "IGW 경로", "sub": "서브넷 라우팅"}, {"name": "SG·NACL", "sub": "허용 여부"}],
    options: [{"label": "PubliclyAccessible이 켜져 있다", "on": [0], "note": "퍼블릭 DNS·IP가 붙습니다. 끕니다"}, {"label": "서브넷 라우팅에 IGW 경로가 있다", "on": [1], "note": "IGW 경로가 없어야 인터넷에서 닿지 않습니다"}, {"label": "SG가 0.0.0.0/0을 허용한다", "on": [2], "note": "세 조건이 모두 성립해야 노출이므로 하나만 끊어도 차단됩니다"}],
  },
  "w4d1-3-scs-c03": {
    boxes: [{"name": "CAPTCHA", "sub": "사람인지 퍼즐로 검증, 마찰 큼"}, {"name": "Challenge", "sub": "정상 클라이언트인지 조용히 검증"}, {"name": "Block", "sub": "즉시 차단"}],
    options: [{"label": "봇·스크래핑을 막되 사람은 통과", "on": [0], "note": "퍼즐을 풀게 해 사람임을 검증합니다"}, {"label": "브라우저가 아닌 단순 스크립트 걸러내기", "on": [1], "note": "사용자 마찰 없이 정상 클라이언트인지 확인합니다"}, {"label": "확실한 공격 패턴", "on": [2], "note": "바로 차단합니다"}],
  },
  "w4d1-4-scs-c03": {
    boxes: [{"name": "IP별 집계", "sub": "기본 키"}, {"name": "URI·헤더 등 키 조합", "sub": "집계 키 변경"}, {"name": "한계 초과", "sub": "Block·CAPTCHA"}],
    options: [{"label": "로그인 엔드포인트의 무차별 대입", "on": [0, 2], "note": "로그인 경로에만 적용한 속도 규칙으로 IP별 요청 수를 제한합니다"}, {"label": "NAT 뒤 여러 사용자가 한 IP로 보인다", "on": [1], "note": "IP만으로는 오탐이 납니다. 다른 키 조합으로 집계합니다"}, {"label": "정상 사용자가 한계를 넘는다", "on": [2], "note": "먼저 Count로 관측해 임계값을 조정합니다"}],
  },
  "w4d2-1-scs-c03": {
    boxes: [{"name": "체적 공격 L3", "sub": "대역폭 고갈"}, {"name": "상태 고갈 L4", "sub": "연결 테이블 고갈"}, {"name": "애플리케이션 L7", "sub": "애플리케이션 자원 고갈"}],
    options: [{"label": "UDP reflection, DNS amplification", "on": [0], "note": "엣지 분산으로 대역폭을 흡수합니다"}, {"label": "SYN flood", "on": [1], "note": "SYN cookie 같은 연결 상태 완화로 막습니다"}, {"label": "HTTP flood, Slowloris", "on": [2], "note": "WAF의 속도 기반 규칙과 CAPTCHA로 막습니다. Slowloris 같은 느린 연결은 엣지(CloudFront)나 로드 밸런서의 연결 종단 쪽 완화에도 기댑니다"}],
  },
  "w4d2-2-scs-c03": {
    boxes: [{"name": "Shield Standard", "sub": "자동·무료, L3/L4"}, {"name": "Shield Advanced", "sub": "구독, 등록한 리소스"}, {"name": "SRT", "sub": "전문가 지원"}],
    options: [{"label": "아무 설정 없이 흔한 공격을 막고 싶다", "on": [0], "note": "모든 AWS 리소스에 자동 적용됩니다"}, {"label": "구독만 하고 리소스를 등록하지 않았다", "on": [1], "note": "등록한 리소스만 보호됩니다. 구독만으로 전부 보호되지 않습니다"}, {"label": "공격 중 전문가에게 도움받고 환급을 요청한다", "on": [1, 2], "note": "SRT 위임은 공격 전에 역할과 연락처를 준비해야 합니다"}],
  },
  "w4d2-6-scs-c03": {
    boxes: [{"name": "CloudFront managed prefix list", "sub": "SG에서 CloudFront만 허용"}, {"name": "비밀 헤더", "sub": "오리진이 검증"}, {"name": "오리진 직접 노출", "sub": "엣지 우회"}],
    options: [{"label": "ALB 보안 그룹이 0.0.0.0/0을 허용", "on": [2], "note": "공격자가 오리진 주소를 알면 엣지를 우회해 직접 공격합니다"}, {"label": "SG를 CloudFront prefix list로 제한", "on": [0], "note": "CloudFront IP에서 오는 트래픽만 오리진에 도달합니다"}, {"label": "CloudFront가 비밀 헤더를 붙인다", "on": [1], "note": "오리진이나 WAF가 헤더를 검증해 다른 경로의 요청을 거부합니다"}],
  },
  "w4d3-1-scs-c03": {
    boxes: [{"name": "보안 그룹", "sub": "ENI, IP·포트"}, {"name": "NACL", "sub": "서브넷, IP·포트"}, {"name": "Network Firewall", "sub": "페이로드·SNI·Host"}, {"name": "DNS Firewall", "sub": "DNS 질의 이름"}],
    options: [{"label": "특정 도메인으로의 아웃바운드를 막는다", "on": [2, 3], "note": "도메인은 SG·NACL이 보지 못합니다. TLS SNI나 DNS 질의 이름으로 통제합니다"}, {"label": "IPS 시그니처로 페이로드를 검사한다", "on": [2], "note": "Network Firewall이 Suricata 규칙으로 검사합니다"}, {"label": "IP·포트만으로 충분하다", "on": [0, 1], "note": "SG와 NACL이 우회 불가로 강제합니다"}],
  },
  "w4d3-2-scs-c03": {
    boxes: [{"name": "Default order", "sub": "pass → drop → alert"}, {"name": "Strict order", "sub": "작성한 순서대로"}, {"name": "블랙리스트", "sub": "나쁜 것만 차단"}, {"name": "화이트리스트", "sub": "허용한 것 외 전부 차단"}],
    options: [{"label": "알려진 위협 시그니처 IPS", "on": [0, 2], "note": "순서를 바꿔도 결과가 같고 매칭이 없으면 통과합니다"}, {"label": "아웃바운드 도메인 허용 목록", "on": [1, 3], "note": "Strict order에서 허용 규칙 뒤에 기본 drop 액션을 지정합니다"}],
  },
  "w4d3-5-scs-c03": {
    boxes: [{"name": "NXDOMAIN", "sub": "도메인 없음"}, {"name": "NODATA", "sub": "레코드 없음"}, {"name": "OVERRIDE", "sub": "싱크홀 IP"}, {"name": "ALERT", "sub": "관측만"}],
    options: [{"label": "명확한 악성 도메인", "on": [0], "note": "즉시 실패시켜 재시도를 줄입니다"}, {"label": "정책상 금지된 서비스", "on": [1], "note": "도메인 존재는 인정하고 레코드만 없다고 답합니다"}, {"label": "감염 호스트를 추적한다", "on": [2], "note": "싱크홀 IP로 응답하면 접속을 시도한 호스트를 역추적할 수 있습니다"}, {"label": "도입 초기 튜닝", "on": [3], "note": "정상 응답을 주고 영향 없이 관측합니다"}],
  },
  "w4d4-1-scs-c03": {
    boxes: [{"name": "OAC", "sub": "CloudFront → 오리진 접근"}, {"name": "서명 URL", "sub": "객체 하나"}, {"name": "서명 쿠키", "sub": "경로 전체"}, {"name": "OAI", "sub": "레거시"}],
    options: [{"label": "S3 오리진을 CloudFront로만 열고 싶다", "on": [0], "note": "OAC가 현행 방식입니다. OAI는 레거시입니다"}, {"label": "영화 한 편 다운로드 링크", "on": [1], "note": "한 객체에 대한 시간 제한 접근입니다"}, {"label": "/premium/ 하위 수백 개 동영상을 1시간 허용", "on": [2], "note": "객체마다 URL을 만들지 않고 쿠키 하나로 경로 패턴을 허용합니다"}],
  },
  "w4d4-4-scs-c03": {
    boxes: [{"name": "뷰어 ↔ CloudFront", "sub": "Viewer Protocol Policy"}, {"name": "CloudFront ↔ 오리진", "sub": "Origin Protocol Policy"}, {"name": "ACM 인증서", "sub": "CloudFront용은 us-east-1"}],
    options: [{"label": "뷰어 구간을 HTTPS로 강제", "on": [0], "note": "redirect-to-https를 씁니다"}, {"label": "전 구간 암호화가 요구된다", "on": [0, 1], "note": "오리진 구간도 https-only로 맞춥니다"}, {"label": "CloudFront에 쓸 인증서를 발급한다", "on": [2], "note": "글로벌 엣지 서비스이므로 us-east-1에 있어야 합니다"}],
  },
  "w4d4-6-scs-c03": {
    boxes: [{"name": "오리진 직접 접근", "sub": "ALB·EC2가 열림"}, {"name": "S3 직접 접근", "sub": "버킷이 느슨함"}, {"name": "대체 진입점", "sub": "API Gateway·Lambda URL"}, {"name": "다른 배포", "sub": "타 계정 CloudFront"}],
    options: [{"label": "ALB가 인터넷에 열려 있다", "on": [0], "note": "CloudFront prefix list SG와 X-Origin-Verify 헤더로 닫습니다"}, {"label": "버킷이 공개거나 정책이 느슨하다", "on": [1], "note": "OAC, SourceArn, Block Public Access를 함께 씁니다"}, {"label": "별도 공개 엔드포인트가 있다", "on": [2], "note": "공개 엔드포인트를 모두 목록화하고 같은 통제를 겁니다"}, {"label": "서비스 주체만 허용해 타 계정 배포가 접근", "on": [3], "note": "리소스 정책에 SourceArn을 반드시 지정합니다"}],
  },
  "w4d5-1-scs-c03": {
    boxes: [{"name": "WAF", "sub": "L7 요청 검사"}, {"name": "Shield", "sub": "L3/L4 DDoS 완화"}, {"name": "Network Firewall", "sub": "아웃바운드·IPS"}, {"name": "CAPTCHA·속도 규칙", "sub": "로그인 남용"}],
    options: [{"label": "SQLi·XSS", "on": [0], "note": "WAF 관리형 규칙과 TextTransformation으로 막습니다"}, {"label": "SYN·UDP flood", "on": [1], "note": "Shield가 엣지에서 흡수하고 완화합니다"}, {"label": "VPC 아웃바운드 도메인 통제와 IPS", "on": [2], "note": "Network Firewall stateful 규칙을 씁니다"}, {"label": "로그인 무차별 대입", "on": [0, 3], "note": "WAF 속도 기반 규칙에 CAPTCHA를 결합합니다"}],
  },
  "w4d5-2-scs-c03": {
    boxes: [{"name": "WAF", "sub": "리소스에 연결"}, {"name": "Shield", "sub": "자동 / 보호 등록"}, {"name": "Network Firewall", "sub": "라우팅으로 통과"}, {"name": "보안 그룹", "sub": "ENI에 부착"}],
    options: [{"label": "리소스를 우회하면 무력해진다", "on": [0], "note": "오리진을 직접 노출하지 않아야 합니다"}, {"label": "미등록이면 Advanced 혜택이 없다", "on": [1], "note": "보호 대상을 명시적으로 등록해야 합니다"}, {"label": "라우팅이 누락되면 검사가 일어나지 않는다", "on": [2], "note": "방화벽 서브넷을 거치도록 경로를 구성해야 합니다"}, {"label": "우회 불가능하게 강제되는 통제", "on": [3], "note": "ENI에 붙어 있어 지나치지 않을 수 없습니다"}],
  },
  "w5d1-2-scs-c03": {
    boxes: [{"name": "AWS managed key", "sub": "aws/서비스명, 정책 편집 불가"}, {"name": "Customer managed key", "sub": "고객이 완전 통제"}, {"name": "AWS owned key", "sub": "AWS 공용, 보이지 않음"}],
    options: [{"label": "키 정책을 편집하고 회전 주기를 통제하고 교차 계정 공유", "on": [1], "note": "고객 관리형 키만 가능합니다"}, {"label": "서비스가 자동으로 만든 aws/s3 같은 키", "on": [0], "note": "정책은 읽기만 가능하고 교차 계정 공유가 안 됩니다"}, {"label": "DynamoDB 기본 암호화처럼 보이지 않는 키", "on": [2], "note": "무료이고 사용자가 볼 수 없습니다"}],
  },
  "w5d1-3-scs-c03": {
    boxes: [{"name": "키 정책", "sub": "모든 키에 필수"}, {"name": "IAM 정책", "sub": "키 정책이 위임해야 의미 있음"}, {"name": "Grant", "sub": "임시·프로그래밍 권한"}],
    options: [{"label": "키 정책에 계정 root 위임 문장이 있다", "on": [0, 1], "note": "IAM 정책이 키 접근을 평가할 수 있습니다"}, {"label": "위임 문장이 없다", "on": [0], "note": "IAM 정책이 아무리 넓어도 키 정책이 허용한 주체만 씁니다"}, {"label": "서비스가 일시적으로 키를 쓰게 한다", "on": [2], "note": "CreateGrant로 만들고 RetireGrant로 거둡니다"}],
  },
  "w5d1-4-scs-c03": {
    boxes: [{"name": "SYMMETRIC_DEFAULT", "sub": "AES-256, 암복호화"}, {"name": "RSA", "sub": "암복호화 또는 서명"}, {"name": "ECC", "sub": "서명(·키 합의) 용도"}, {"name": "HMAC", "sub": "MAC 생성·검증"}],
    options: [{"label": "기본 암호화와 봉투 암호화", "on": [0], "note": "대칭 키가 기본값입니다"}, {"label": "KMS 밖의 당사자가 퍼블릭 키로 암호화한다", "on": [1], "note": "GetPublicKey로 공개 키를 내려받아 암호화합니다"}, {"label": "코드 서명", "on": [2], "note": "개인 키는 KMS 밖으로 나가지 않고 Sign/Verify만 호출합니다"}, {"label": "메시지 무결성 검증", "on": [3], "note": "대칭 MAC입니다. 암복호화가 아닙니다"}],
  },
  "w5d1-5-scs-c03": {
    boxes: [{"name": "AWS_KMS", "sub": "기본, 가장 단순"}, {"name": "EXTERNAL", "sub": "BYOK"}, {"name": "AWS_CLOUDHSM", "sub": "전용 HSM"}, {"name": "EXTERNAL_KEY_STORE", "sub": "키가 AWS 밖"}],
    options: [{"label": "운영 부담 없이 표준 암호화", "on": [0], "note": "자동 회전도 가능합니다"}, {"label": "키 자료를 우리가 생성해 반입", "on": [1], "note": "생성과 백업 책임이 고객에게 있습니다"}, {"label": "전용 single-tenant HSM", "on": [2], "note": "CloudHSM 커스텀 키 스토어를 씁니다"}, {"label": "키가 온프레미스 HSM에 있어야 한다", "on": [3], "note": "KMS는 프록시이고 실제 키는 외부에 있습니다"}],
  },
  "w5d1-6-scs-c03": {
    boxes: [{"name": "단일 리전 키", "sub": "리전에 묶임"}, {"name": "멀티 리전 키", "sub": "같은 키 ID·자료를 복제"}],
    options: [{"label": "다른 리전으로 스냅샷을 복사한다", "on": [0], "note": "대상 리전의 키로 재암호화가 필요합니다"}, {"label": "DynamoDB 글로벌 테이블 클라이언트 암호화", "on": [1], "note": "두 리전에서 같은 키 자료로 복호화할 수 있습니다"}],
  },
  "w5d2-3-scs-c03": {
    boxes: [{"name": "Encrypt", "sub": "4KB까지 직접 암호화"}, {"name": "GenerateDataKey", "sub": "평문 + 암호문 키"}, {"name": "WithoutPlaintext", "sub": "암호문 키만"}, {"name": "ReEncrypt", "sub": "평문 노출 없이 키 교체"}, {"name": "GenerateRandom", "sub": "키가 아닌 난수"}],
    options: [{"label": "작은 비밀 하나를 직접 암호화", "on": [0], "note": "4,096바이트 이하일 때만 씁니다"}, {"label": "지금 바로 큰 데이터를 암호화", "on": [1], "note": "기본 선택입니다"}, {"label": "키 생성 주체와 암호화 주체가 다르다", "on": [2], "note": "사전 발급할 때 암호문 키만 받아 둡니다"}, {"label": "키를 갈아끼우되 평문을 노출하지 않는다", "on": [3], "note": "KMS 안에서 재암호화합니다"}, {"label": "솔트나 토큰이 필요하다", "on": [4], "note": "데이터 키 생성에 쓰면 오답입니다"}],
  },
  "w5d2-4-scs-c03": {
    boxes: [{"name": "암호화 컨텍스트", "sub": "AAD, 키-값 쌍"}, {"name": "복호화", "sub": "같은 컨텍스트 필요"}, {"name": "키 정책 조건", "sub": "컨텍스트로 통제"}, {"name": "CloudTrail", "sub": "평문으로 기록됨"}],
    options: [{"label": "암호화할 때와 다른 컨텍스트로 복호화", "on": [1], "note": "복호화가 실패합니다"}, {"label": "테넌트 A의 워크로드가 테넌트 B 데이터를 못 열게", "on": [0, 2], "note": "컨텍스트에 테넌트 ID를 넣고 정책 조건으로 매칭합니다"}, {"label": "감사 로그에서 어느 객체인지 본다", "on": [3], "note": "컨텍스트는 로그에 남으므로 비밀 값을 넣지 않습니다"}],
  },
  "w5d3-1-scs-c03": {
    boxes: [{"name": "키 정책", "sub": "필수, 영구, 1차 권한"}, {"name": "IAM 정책", "sub": "키 정책이 위임해야 유효"}, {"name": "Grant", "sub": "임시·동적·취소 가능"}, {"name": "SCP", "sub": "상한선(Deny)"}],
    options: [{"label": "같은 계정 IAM에 키 권한을 맡긴다", "on": [0, 1], "note": "키 정책의 root 위임 문장이 있어야 IAM 정책이 의미를 갖습니다"}, {"label": "AWS 서비스가 키를 일시적으로 쓴다", "on": [2], "note": "Grant를 만들고 용도가 끝나면 거둡니다"}, {"label": "조직에서 키 삭제를 금지한다", "on": [3], "note": "SCP로 kms:ScheduleKeyDeletion을 Deny합니다"}],
  },
  "w5d3-4-scs-c03": {
    boxes: [{"name": "계정 A의 키 정책", "sub": "외부 계정을 허용"}, {"name": "계정 B의 IAM 정책", "sub": "자기 주체에 허용"}, {"name": "멀티 리전 키", "sub": "리전 간 같은 키 자료"}],
    options: [{"label": "A의 키 정책만 허용했다", "on": [0], "note": "B의 주체에게 IAM 정책이 없으면 사용할 수 없습니다"}, {"label": "B의 IAM 정책만 허용했다", "on": [1], "note": "키 정책이 B를 허용하지 않으면 거부됩니다"}, {"label": "양쪽 모두 허용했다", "on": [0, 1], "note": "교차 계정 키 사용이 성립합니다"}, {"label": "서울의 암호문을 도쿄에서 복호화", "on": [2], "note": "멀티 리전 키는 키 자료가 같아 가능합니다"}],
  },
  "w5d3-7-scs-c03": {
    boxes: [{"name": "DisableKey", "sub": "즉시, 가역"}, {"name": "Grant 회수·정책 축소", "sub": "해당 주체만"}, {"name": "ScheduleKeyDeletion", "sub": "7~30일 후 영구"}, {"name": "별칭 삭제", "sub": "통제 수단 아님"}],
    options: [{"label": "유출이 의심되어 즉시 무력화", "on": [0], "note": "삭제가 아니라 비활성화를 합니다. 다시 켜면 복구됩니다"}, {"label": "특정 워크로드만 막는다", "on": [1], "note": "Grant 회수나 정책 축소로 좁게 차단합니다"}, {"label": "GDPR 파기처럼 확정된 폐기", "on": [2], "note": "대기 기간 후 영구적으로 복호화할 수 없게 됩니다"}, {"label": "별칭을 지운다", "on": [3], "note": "키는 그대로 동작합니다"}],
  },
  "w5d4-1-scs-c03": {
    boxes: [{"name": "S3", "sub": "SecureTransport false를 Deny"}, {"name": "ALB", "sub": "80 → 443 리다이렉트 + TLS 정책"}, {"name": "RDS PostgreSQL", "sub": "rds.force_ssl=1"}, {"name": "RDS MySQL", "sub": "require_secure_transport=ON"}],
    options: [{"label": "S3에서 HTTP 요청을 거부", "on": [0], "note": "버킷 정책에서 aws:SecureTransport가 false이면 Deny합니다"}, {"label": "ALB가 HTTPS 리스너만 있다", "on": [1], "note": "HTTP 리스너를 리다이렉트로 바꾸고 최소 TLS 버전을 정해야 평문이 막힙니다"}, {"label": "PostgreSQL 클라이언트가 평문으로 붙는다", "on": [2], "note": "파라미터 그룹에서 SSL을 강제합니다"}, {"label": "MySQL·MariaDB", "on": [3], "note": "파라미터 그룹이나 사용자별 REQUIRE SSL로 강제합니다"}],
  },
  "w5d4-2-scs-c03": {
    boxes: [{"name": "EBS", "sub": "볼륨은 사후 변경 불가"}, {"name": "RDS/Aurora", "sub": "인스턴스 토글 불가"}, {"name": "DynamoDB", "sub": "항상 켜짐"}, {"name": "EFS", "sub": "생성 후 변경 불가"}],
    options: [{"label": "미암호화 EBS를 암호화로 전환", "on": [0], "note": "스냅샷을 복사하면서 암호화하고 새 볼륨을 만듭니다"}, {"label": "미암호화 RDS를 암호화로 전환", "on": [1], "note": "스냅샷 복사로 암호화한 뒤 복원합니다"}, {"label": "DynamoDB 암호화를 끄고 싶다", "on": [2], "note": "항상 켜져 있고 키 종류만 바꿀 수 있습니다"}, {"label": "EFS를 나중에 암호화", "on": [3], "note": "새 암호화 파일 시스템을 만들어 데이터를 옮겨야 합니다"}],
  },
  "w5d4-3-scs-c03": {
    boxes: [{"name": "자동 회전", "sub": "키 자료만 갱신, ID 유지"}, {"name": "수동 회전", "sub": "새 키로 교체, 별칭 이동"}, {"name": "ReEncrypt", "sub": "데이터 키를 새 키로 감쌈"}],
    options: [{"label": "운영 부담 없이 정기 회전", "on": [0], "note": "대칭 CMK만 지원하고 옛 데이터는 옛 키 자료로 복호화됩니다"}, {"label": "비대칭·BYOK 키를 교체", "on": [1], "note": "새 키를 만들고 별칭을 새 키로 옮깁니다. 옛 키는 복호화용으로 유지합니다"}, {"label": "옛 키 자체를 폐기하고 싶다", "on": [2], "note": "암호문을 새 키로 이전해야 옛 키를 지울 수 있습니다"}],
  },
  "w5d5-2-scs-c03": {
    boxes: [{"name": "Customer managed key", "sub": "정책·회전·교차 계정"}, {"name": "봉투 암호화", "sub": "대용량 데이터"}, {"name": "비대칭 키", "sub": "외부 암호화·서명"}, {"name": "Grant", "sub": "임시·취소 가능"}],
    options: [{"label": "키 정책을 편집하고 교차 계정으로 공유", "on": [0], "note": "AWS managed key는 정책이 고정입니다"}, {"label": "수 GB 파일이나 볼륨 전체를 암호화", "on": [1], "note": "KMS Encrypt는 4KB 한계라 GenerateDataKey로 로컬에서 암호화합니다"}, {"label": "KMS 권한이 없는 파트너가 암호화하고 서명을 검증", "on": [2], "note": "퍼블릭 키를 배포하고 SIGN_VERIFY로 서명합니다"}, {"label": "정책을 수정하지 않고 임시로 허용", "on": [3], "note": "취소 가능한 Grant를 씁니다"}],
  },
  "w6d1-2-scs-c03": {
    boxes: [{"name": "소스 코드·Git", "sub": "키·.env 커밋"}, {"name": "CI 로그", "sub": "환경변수 출력"}, {"name": "인스턴스 메타데이터", "sub": "SSRF로 탈취"}, {"name": "백업·이미지", "sub": "덤프·레이어에 잔존"}],
    options: [{"label": "Git에 액세스 키를 커밋", "on": [0], "note": "시크릿을 외부화하고 커밋 전 스캔을 합니다"}, {"label": "파이프라인 로그에 값이 찍힌다", "on": [1], "note": "로그 마스킹과 OIDC 기반 임시 자격 증명을 씁니다"}, {"label": "SSRF로 역할의 임시 자격 증명을 탈취", "on": [2], "note": "IMDSv2를 강제하고 역할 권한을 최소로 줄입니다"}, {"label": "이미지 레이어에 남은 자격 증명", "on": [3], "note": "회전하고 이미지를 스캔합니다"}],
  },
  "w6d1-6-scs-c03": {
    boxes: [{"name": "Secrets Manager", "sub": "자동 회전, 교차 계정, RDS 통합"}, {"name": "Parameter Store", "sub": "Standard 무료, 회전 없음"}],
    options: [{"label": "DB 비밀번호를 정기 회전", "on": [0], "note": "내장 Lambda 회전을 씁니다"}, {"label": "다른 계정과 시크릿 공유", "on": [0], "note": "리소스 정책을 지원합니다"}, {"label": "회전이 필요 없는 단순 설정값·API 키, 비용 최소화", "on": [1], "note": "SecureString이 더 저렴합니다"}],
  },
  "w6d1-8-scs-c03": {
    boxes: [{"name": "시크릿 리소스 정책", "sub": "계정 B 주체 허용"}, {"name": "KMS 키 정책", "sub": "계정 B 허용"}, {"name": "B의 IAM 정책", "sub": "GetSecretValue 허용"}],
    options: [{"label": "리소스 정책만 허용", "on": [0], "note": "KMS 복호화에서 AccessDenied가 납니다"}, {"label": "기본 aws/secretsmanager 키 사용", "on": [1], "note": "기본 키는 교차 계정 공유가 안 되므로 고객 관리형 키가 필요합니다"}, {"label": "모두 갖췄다", "on": [0, 1, 2], "note": "리소스 정책, KMS 키 정책, 상대 계정의 IAM 정책이 모두 있어야 읽힙니다"}],
  },
  "w6d2-1-scs-c03": {
    boxes: [{"name": "SSE-S3", "sub": "AWS 관리, 기본값"}, {"name": "SSE-KMS", "sub": "키 정책으로 통제·감사"}, {"name": "DSSE-KMS", "sub": "이중 암호화"}, {"name": "SSE-C", "sub": "고객이 키 제공"}],
    options: [{"label": "운영 단순, 기본 암호화", "on": [0], "note": "2023년부터 모든 새 객체의 기본입니다. 키 사용 로그는 없습니다"}, {"label": "키 접근을 통제하고 감사해야 한다", "on": [1], "note": "키 정책으로 누가 복호화하는지 분리하고 CloudTrail에 남습니다"}, {"label": "두 계층 암호화 규제", "on": [2], "note": "키워드가 나오면 DSSE-KMS입니다"}, {"label": "AWS에 키를 맡기지 않는다", "on": [3], "note": "키는 AWS에 저장되지 않고 요청마다 제공합니다"}],
  },
  "w6d2-3-scs-c03": {
    boxes: [{"name": "Governance", "sub": "권한자가 우회 가능"}, {"name": "Compliance", "sub": "루트도 불가, 단축 불가"}, {"name": "Legal Hold", "sub": "기간 없이 해제할 때까지"}],
    options: [{"label": "사내 정책, 랜섬웨어 완화", "on": [0], "note": "BypassGovernanceRetention 권한자는 우회할 수 있습니다"}, {"label": "SEC 17a-4 같은 법정 보존", "on": [1], "note": "루트 계정도 못 지우고 되돌릴 수 없습니다"}, {"label": "소송 대응으로 임시 보존", "on": [2], "note": "기간 없이 걸었다가 해제합니다"}],
  },
  "w6d2-6-scs-c03": {
    boxes: [{"name": "관리 이벤트", "sub": "구성 변경, 기본 켜짐"}, {"name": "데이터 이벤트", "sub": "객체 읽기·쓰기, 기본 꺼짐"}, {"name": "서버 액세스 로그", "sub": "상세 요청, 기본 꺼짐"}],
    options: [{"label": "누가 버킷 정책을 바꿨나", "on": [0], "note": "CloudTrail 관리 이벤트에 이미 있습니다"}, {"label": "누가 객체를 읽어 갔나", "on": [1], "note": "데이터 이벤트를 미리 켜 두지 않았다면 기록이 없습니다"}, {"label": "응답 코드와 바이트 수까지 본다", "on": [2], "note": "서버 액세스 로그를 켜야 합니다"}],
  },
  "w6d3-1-scs-c03": {
    boxes: [{"name": "명시적 Deny", "sub": "버킷 정책·SCP"}, {"name": "버킷 정책", "sub": "상대 계정 Allow"}, {"name": "네트워크 조건", "sub": "SourceVpce·SourceIp"}, {"name": "Block Public Access", "sub": "익명 요청"}, {"name": "KMS 키 정책", "sub": "복호화"}],
    options: [{"label": "같은 계정인데도 거부", "on": [0, 4], "note": "명시적 Deny나 KMS 키 정책을 먼저 의심합니다"}, {"label": "다른 계정에서만 거부", "on": [1], "note": "버킷 정책에 상대 계정 Allow가 빠졌습니다"}, {"label": "특정 네트워크에서만 거부", "on": [2], "note": "SourceVpce나 SourceIp 조건을 확인합니다"}, {"label": "익명 요청만 거부", "on": [3], "note": "Block Public Access가 막고 있습니다"}],
  },
  "w6d3-2-scs-c03": {
    boxes: [{"name": "IAM 정책", "sub": "주체에 부착"}, {"name": "버킷 정책", "sub": "20KB 한도"}, {"name": "ACL", "sub": "객체마다 흩어짐, 조건 키 불가"}, {"name": "Access Point", "sub": "진입점마다 정책"}],
    options: [{"label": "팀·애플리케이션이 늘어 버킷 정책이 20KB에 닿는다", "on": [1, 3], "note": "Access Point로 진입점마다 정책을 나눕니다"}, {"label": "교차 계정 업로드 객체를 소유자가 못 읽는다", "on": [2], "note": "객체 소유권을 버킷 소유자 강제로 두고 ACL을 비활성화합니다"}, {"label": "특정 VPC 안에서만 접근시키고 싶다", "on": [3], "note": "Access Point를 VPC 전용으로 만듭니다"}],
  },
  "w6d3-6-scs-c03": {
    boxes: [{"name": "aws:PrincipalOrgID", "sub": "신뢰하는 신원"}, {"name": "aws:ResourceOrgID", "sub": "신뢰하는 리소스"}, {"name": "aws:SourceVpce", "sub": "신뢰하는 네트워크"}],
    options: [{"label": "외부 계정의 주체가 우리 버킷을 읽는다", "on": [0], "note": "버킷 정책에서 조직 밖 주체를 막습니다"}, {"label": "우리 주체가 외부 버킷에 복사한다", "on": [1], "note": "SCP나 엔드포인트 정책에서 조직 소속 리소스에만 허용합니다"}, {"label": "탈취한 자격 증명으로 인터넷에서 접근한다", "on": [2], "note": "버킷 정책에서 특정 VPC 엔드포인트 경유만 허용합니다"}],
  },
  "w6d4-1-scs-c03": {
    boxes: [{"name": "퍼블릭 인증서", "sub": "무료, 자동 갱신, 기본은 키 export 불가"}, {"name": "프라이빗 인증서", "sub": "Private CA, export 가능"}, {"name": "가져온 인증서", "sub": "자동 갱신 불가"}],
    options: [{"label": "ALB·CloudFront에 쓸 공개 인증서", "on": [0], "note": "DNS 검증이면 무인으로 갱신됩니다"}, {"label": "IoT 기기마다 클라이언트 인증서", "on": [1], "note": "내부 신뢰 체인을 Private CA로 만듭니다"}, {"label": "외부 CA에서 받아 업로드했다", "on": [2], "note": "ACM이 갱신해 주지 않으니 만료를 직접 모니터링합니다"}],
  },
  "w6d4-2-scs-c03": {
    boxes: [{"name": "Policy: BPA 꺼짐", "sub": "가드레일 훼손"}, {"name": "Policy: 외부 공유", "sub": "의도 확인"}, {"name": "Sensitive: 개인·금융", "sub": "저장 위치 재검토"}, {"name": "Sensitive: 자격 증명", "sub": "즉시 회전"}],
    options: [{"label": "S3BlockPublicAccessDisabled", "on": [0], "note": "가드레일을 복구하고 누가 껐는지 CloudTrail로 추적합니다"}, {"label": "S3BucketSharedExternally", "on": [1], "note": "의도된 공유인지 확인합니다"}, {"label": "SensitiveData:S3Object/Financial", "on": [2], "note": "결제 데이터를 격리하고 보존 기간을 재검토합니다"}, {"label": "SensitiveData:S3Object/Credentials", "on": [3], "note": "액세스 키나 개인 키가 발견되면 해당 자격 증명을 즉시 회전합니다"}],
  },
  "w6d5-13-scs-c03": {
    boxes: [{"name": "Secrets Manager", "sub": "자동 회전"}, {"name": "SSE-KMS", "sub": "키 접근 분리·감사"}, {"name": "DSSE-KMS", "sub": "이중 암호화"}, {"name": "SSE-C", "sub": "AWS에 키 안 맡김"}],
    options: [{"label": "DB 비밀번호를 자동 회전", "on": [0], "note": "Lambda 회전을 씁니다"}, {"label": "키 접근을 분리하고 감사한다", "on": [1], "note": "키 정책과 CloudTrail 기록이 따라옵니다"}, {"label": "이중 암호화 규제", "on": [2], "note": "DSSE-KMS입니다"}, {"label": "AWS가 키를 저장하지 않게", "on": [3], "note": "요청마다 고객이 키를 제공합니다"}],
  },
  "w7d1-1-scs-c03": {
    boxes: [{"name": "관리 이벤트", "sub": "제어 평면, 기본 켜짐"}, {"name": "데이터 이벤트", "sub": "데이터 평면, 기본 꺼짐"}, {"name": "Insights", "sub": "이상 호출량 분석, 기본 꺼짐"}],
    options: [{"label": "누가 정책을 바꾸고 리소스를 만들었나", "on": [0], "note": "침해 경로를 재구성합니다"}, {"label": "누가 S3 객체를 내려받았나", "on": [1], "note": "피해 범위를 확정하려면 미리 켜 두어야 합니다"}, {"label": "평소와 다른 API 호출 폭증", "on": [2], "note": "침해를 발견하는 단서입니다"}],
  },
  "w7d1-2-scs-c03": {
    boxes: [{"name": "Root", "sub": "루트 직접 사용"}, {"name": "IAMUser", "sub": "장기 키·콘솔 비밀번호"}, {"name": "AssumedRole", "sub": "임시 세션"}, {"name": "AWSService", "sub": "서비스가 대신 호출"}],
    options: [{"label": "type이 Root", "on": [0], "note": "거의 항상 즉시 경보입니다. 왜 루트를 썼는지 묻습니다"}, {"label": "type이 IAMUser", "on": [1], "note": "accessKeyId가 유출·공유된 것은 아닌지 봅니다"}, {"label": "type이 AssumedRole", "on": [2], "note": "sessionContext에서 누가 그 역할을 맡았는지 추적합니다"}, {"label": "type이 AWSService", "on": [3], "note": "invokedBy로 정상 자동화인지 확인합니다"}],
  },
  "w7d2-1-scs-c03": {
    boxes: [{"name": "CloudTrail", "sub": "사건: 누가 무엇을"}, {"name": "AWS Config", "sub": "상태: 그때 어떤 모습이었나"}, {"name": "VPC Flow Logs", "sub": "트래픽: 어떤 흐름이"}],
    options: [{"label": "누가 버킷을 공개로 바꿨나", "on": [0], "note": "API 호출 1건의 행위자를 특정합니다"}, {"label": "그 버킷이 언제부터 얼마나 공개였나", "on": [1], "note": "상태가 구간으로 남아 노출 지속 기간을 산정합니다"}, {"label": "얼마나 많은 데이터가 나갔나", "on": [2], "note": "흐름의 바이트 수로 규모를 추정합니다"}],
  },
  "w7d2-2-scs-c03": {
    boxes: [{"name": "COMPLIANT", "sub": "기준 만족"}, {"name": "NON_COMPLIANT", "sub": "기준 위반"}, {"name": "NOT_APPLICABLE", "sub": "평가 대상 아님"}, {"name": "INSUFFICIENT_DATA", "sub": "평가하지 못함"}],
    options: [{"label": "규칙 결과가 초록", "on": [0], "note": "기준을 만족합니다"}, {"label": "규칙 결과가 빨강", "on": [1], "note": "위반입니다. 교정이 필요합니다"}, {"label": "규칙이 해당 리소스를 보지 않는다", "on": [2], "note": "정상입니다"}, {"label": "회색 결과가 계속된다", "on": [3], "note": "평가 자체가 실패한 것이라 실질적으로 위험입니다. 원인을 찾습니다"}],
  },
  "w7d2-5-scs-c03": {
    boxes: [{"name": "Aggregator", "sub": "모으기만 함"}, {"name": "Recorder", "sub": "각 계정·리전에서 켜져 있어야 함"}],
    options: [{"label": "집계했는데 일부 계정이 비어 있다", "on": [1], "note": "그 계정·리전의 recorder가 꺼져 있습니다"}, {"label": "40개 계정이 조직에 합류했다", "on": [0, 1], "note": "aggregator로 보되 recorder 활성화를 별도로 확인합니다"}],
  },
  "w7d3-1-scs-c03": {
    boxes: [{"name": "SYN만 다수", "sub": "포트 스캔"}, {"name": "ICMP 대량", "sub": "스캔·터널링 의심"}, {"name": "UDP 53 대량", "sub": "DNS 터널링"}, {"name": "GRE·ESP·AH", "sub": "예상 못한 VPN·터널"}],
    options: [{"label": "한 출발지에서 SYN만 수천 건", "on": [0], "note": "연결이 완성되지 않는 포트 스캔 패턴입니다"}, {"label": "ICMP가 갑자기 많다", "on": [1], "note": "스캔이나 터널링을 의심합니다"}, {"label": "UDP 53 트래픽이 비정상적으로 크다", "on": [2], "note": "데이터를 DNS에 실어 나르는 터널링일 수 있습니다"}, {"label": "프로토콜 47·50·51이 나타난다", "on": [3], "note": "승인되지 않은 터널이 서 있다는 신호입니다"}],
  },
  "w7d3-5-scs-c03": {
    boxes: [{"name": "VPC Flow Logs", "sub": "메타데이터, 차단 안 함"}, {"name": "Traffic Mirroring", "sub": "전체 패킷, 분석용"}, {"name": "Resolver Query Log", "sub": "DNS 기록"}, {"name": "DNS Firewall", "sub": "도메인 차단"}, {"name": "Network Firewall", "sub": "L3~L7 검사·차단"}],
    options: [{"label": "트래픽 메타데이터로 이상 탐지", "on": [0], "note": "페이로드는 보지 않습니다"}, {"label": "페이로드까지 봐야 한다", "on": [1], "note": "전체 패킷을 복제해 분석합니다"}, {"label": "감염 호스트가 어떤 도메인을 조회했나", "on": [2], "note": "DNS 쿼리 로그가 답합니다"}, {"label": "악성 도메인 조회를 막는다", "on": [3, 4], "note": "DNS Firewall이나 Network Firewall이 막을 수 있습니다"}],
  },
  "w7d4-1-scs-c03": {
    boxes: [{"name": "별도 로깅 계정", "sub": "운영 계정 침해 대비"}, {"name": "Object Lock Compliance", "sub": "로깅 계정 권한 탈취 대비"}, {"name": "무결성 검증", "sub": "변조 검출"}, {"name": "SSE-KMS + 키 정책", "sub": "열람 통제"}, {"name": "조직 트레일 + SCP + 경보", "sub": "로깅 끄기 대비"}],
    options: [{"label": "공격자가 운영 계정에서 로그 버킷을 지운다", "on": [0], "note": "로그를 다른 계정에 두면 운영 계정 권한으로 지울 수 없습니다"}, {"label": "로깅 계정 루트로 삭제를 시도한다", "on": [1], "note": "Compliance 모드는 루트도 우회할 수 없습니다"}, {"label": "한 줄을 조용히 수정한다", "on": [2], "note": "막지는 못하고 변조를 검출합니다"}, {"label": "로그에서 내부 구조를 파악한다", "on": [3], "note": "키 정책으로 복호화를 통제합니다"}, {"label": "침해 직후 StopLogging을 호출한다", "on": [4], "note": "SCP로 막고 즉시 경보를 겁니다"}],
  },
  "w7d4-2-scs-c03": {
    boxes: [{"name": "Governance", "sub": "우회 권한자 가능"}, {"name": "Compliance", "sub": "누구도 불가"}, {"name": "Legal Hold", "sub": "기간 없음"}],
    options: [{"label": "사내 정책, 랜섬웨어 완화", "on": [0], "note": "BypassGovernanceRetention 권한으로 풀 수 있습니다"}, {"label": "7년 규제 보존", "on": [1], "note": "기간 단축도 삭제도 불가합니다. 실수하면 되돌릴 수 없습니다"}, {"label": "소송 대응", "on": [2], "note": "해제할 때까지 보존합니다"}],
  },
  "w7d4-4-scs-c03": {
    boxes: [{"name": "S3 집계", "sub": "증거 보관, Object Lock"}, {"name": "CloudWatch Logs 구독", "sub": "실시간 탐지·SIEM"}],
    options: [{"label": "규제 대응과 증거 보관", "on": [0], "note": "사실상 무제한 보존과 불변성이 가능합니다"}, {"label": "거의 실시간 탐지와 SIEM 연동", "on": [1], "note": "스트림으로 소비합니다. 불변성은 안 됩니다"}],
  },
  "w7d5-1-scs-c03": {
    boxes: [{"name": "CloudTrail 관리 이벤트", "sub": "누가 제어 평면 API를"}, {"name": "CloudTrail 데이터 이벤트", "sub": "누가 객체·함수에"}, {"name": "AWS Config", "sub": "리소스 상태 이력"}, {"name": "VPC Flow Logs", "sub": "IP 트래픽 메타데이터"}, {"name": "Resolver 쿼리 로그", "sub": "DNS 조회"}],
    options: [{"label": "누가 보안 그룹을 바꿨나", "on": [0], "note": "제어 평면 API 호출이므로 관리 이벤트입니다"}, {"label": "누가 S3 객체를 내려받았나", "on": [1], "note": "기본으로 꺼져 있어 미리 켜 두어야 합니다"}, {"label": "언제부터 포트가 열려 있었나", "on": [2], "note": "구성 타임라인으로 답합니다"}, {"label": "어느 IP로 데이터가 나갔나", "on": [3], "note": "payload는 없고 메타데이터만 있습니다"}, {"label": "인스턴스가 어떤 도메인을 조회했나", "on": [4], "note": "Resolver를 거친 질의만 기록됩니다"}],
  },
  "w7d5-2-scs-c03": {
    boxes: [{"name": "관리 이벤트", "sub": "기본 기록"}, {"name": "데이터 이벤트", "sub": "기본 꺼짐"}],
    options: [{"label": "RunInstances, CreateBucket, AttachRolePolicy", "on": [0], "note": "관리 이벤트이고 기본으로 기록됩니다"}, {"label": "S3 GetObject, Lambda Invoke, DynamoDB PutItem", "on": [1], "note": "데이터 이벤트이고 selector로 켜야 합니다"}],
  },
  "w7d5-3-scs-c03": {
    boxes: [{"name": "예방", "sub": "SCP, Object Lock, KMS 키 정책"}, {"name": "탐지", "sub": "CloudTrail, Config, GuardDuty"}, {"name": "대응", "sub": "EventBridge, SSM 자동화"}],
    options: [{"label": "애초에 못 하게 막는다", "on": [0], "note": "SCP와 Object Lock이 대표적입니다"}, {"label": "일어난 일을 발견한다", "on": [1], "note": "이번 주 도구 대부분이 여기에 속합니다"}, {"label": "발견 즉시 조치한다", "on": [2], "note": "경보를 자동 조치로 연결합니다"}],
  },
  "w7d5-8-scs-c03": {
    boxes: [{"name": "완전성", "sub": "조직 트레일 구성"}, {"name": "불변성", "sub": "Object Lock Compliance"}, {"name": "무결성", "sub": "validate-logs 결과"}],
    options: [{"label": "빠짐없이 기록됐는가", "on": [0], "note": "멀티리전·전 계정 트레일 구성을 보여 줍니다"}, {"label": "아무도 지우지 못하는가", "on": [1], "note": "Compliance 설정과 버킷 정책을 보여 줍니다"}, {"label": "내용이 바뀌지 않았는가", "on": [2], "note": "검증 결과를 제시합니다"}],
  },
  "w8d1-1-scs-c03": {
    boxes: [{"name": "Logs", "sub": "텍스트 로그 이벤트 저장·검색"}, {"name": "Metrics", "sub": "시계열 숫자"}],
    options: [{"label": "로그 한 줄을 그대로 검색한다", "on": [0], "note": "로그 그룹과 Logs Insights가 담당합니다"}, {"label": "로그에서 패턴을 세어 임계로 경보한다", "on": [0, 1], "note": "Metric Filter가 두 평면을 잇습니다"}, {"label": "CPU 사용률 추이를 본다", "on": [1], "note": "지표는 숫자 시계열입니다"}],
  },
  "w8d1-4-scs-c03": {
    boxes: [{"name": "notBreaching", "sub": "정상 취급"}, {"name": "breaching", "sub": "위반 취급"}, {"name": "missing", "sub": "INSUFFICIENT_DATA"}, {"name": "ignore", "sub": "직전 상태 유지"}],
    options: [{"label": "루트 사용 같은 이벤트 탐지 알람", "on": [0], "note": "이벤트가 없는 시간은 정상으로 봐야 합니다"}, {"label": "로그가 계속 들어오는지 확인하는 하트비트", "on": [1], "note": "데이터가 끊기면 위반으로 봅니다"}, {"label": "기본값", "on": [2], "note": "전부 결측이면 알람이 판단 불능이 됩니다"}, {"label": "플래핑을 피하고 상태를 유지", "on": [3], "note": "직전 상태를 그대로 둡니다"}],
  },
  "w8d1-10-scs-c03": {
    boxes: [{"name": "지표 필터 + 알람", "sub": "앞으로 오는 것"}, {"name": "Logs Insights", "sub": "이미 온 것"}, {"name": "EventBridge 규칙", "sub": "지금 오는 것"}],
    options: [{"label": "임계 경보, CIS 통제", "on": [0], "note": "새 로그 이벤트를 숫자로 만들어 평가합니다"}, {"label": "사고 조사, 위협 헌팅", "on": [1], "note": "저장된 로그에 질의합니다"}, {"label": "결과 라우팅, 자동 대응", "on": [2], "note": "이벤트를 대상으로 보냅니다"}],
  },
  "w8d2-1-scs-c03": {
    boxes: [{"name": "표준 점검", "sub": "CIS·FSBP 컨트롤"}, {"name": "결과 집계", "sub": "ASFF로 정규화"}, {"name": "자동 대응", "sub": "Automation Rules·EventBridge"}],
    options: [{"label": "계정 설정이 모범 기준을 지키는가", "on": [0], "note": "Config 기반 컨트롤이 합격 여부를 판정합니다"}, {"label": "GuardDuty·Inspector·Macie 결과를 한 화면에", "on": [1], "note": "모든 결과를 같은 포맷으로 모읍니다"}, {"label": "심각도 높은 결과를 자동 티켓으로", "on": [2], "note": "결과가 들어오면 규칙이나 이벤트로 처리합니다"}],
  },
  "w8d2-2-scs-c03": {
    boxes: [{"name": "CIS", "sub": "좁고 핵심적인 베이스라인"}, {"name": "FSBP", "sub": "AWS가 정의한 폭넓은 서비스별 모범"}, {"name": "PCI DSS", "sub": "카드 데이터 환경"}, {"name": "NIST 800-53", "sub": "미국 연방 통제"}],
    options: [{"label": "최소한의 기본기를 확인", "on": [0], "note": "루트 MFA, CloudTrail 같은 핵심 항목입니다"}, {"label": "AWS 서비스 전반의 구성을 폭넓게", "on": [1], "note": "대부분의 환경에서 기본으로 켭니다"}, {"label": "카드 결제 규제 대응", "on": [2], "note": "표준을 켜는 것이 곧 준수는 아닙니다"}, {"label": "미국 연방 요구", "on": [3], "note": "해당 규제가 있을 때 켭니다"}],
  },
  "w8d2-5-scs-c03": {
    boxes: [{"name": "중앙 구성", "sub": "위임 관리자가 정책 배포"}, {"name": "로컬 구성", "sub": "각 계정이 직접"}],
    options: [{"label": "수백 개 계정에 같은 표준·컨트롤을 강제", "on": [0], "note": "정책을 만들어 OU나 계정에 연결합니다"}, {"label": "팀이 자체 설정을 바꾼다", "on": [1], "note": "일관성이 깨질 수 있습니다"}],
  },
  "w8d4-4-scs-c03": {
    boxes: [{"name": "알림", "sub": "SNS·Chatbot"}, {"name": "교정", "sub": "Lambda·SSM 자동 조치"}, {"name": "오케스트레이션", "sub": "Step Functions, 승인 게이트"}],
    options: [{"label": "사람이 판단해야 할 결과", "on": [0], "note": "알림으로 보내고 사람이 결정합니다"}, {"label": "되돌릴 수 있는 조치", "on": [1], "note": "보안 그룹 격리처럼 가역적이면 무인으로 돌립니다"}, {"label": "여러 단계와 승인이 필요한 대응", "on": [2], "note": "사람을 한 번 거치게 설계합니다"}],
  },
  "w8d4-8-scs-c03": {
    boxes: [{"name": "데이터 접근 구독자", "sub": "S3에서 직접 질의"}, {"name": "구독자 알림", "sub": "이벤트로 통지"}],
    options: [{"label": "Athena로 직접 분석하고 싶다", "on": [0], "note": "Lake Formation으로 접근 권한을 받습니다"}, {"label": "새 데이터가 오면 처리 파이프라인을 깨우고 싶다", "on": [1], "note": "새 객체 알림을 받아 처리합니다"}],
  },
  "w8d4-9-scs-c03": {
    boxes: [{"name": "EventBridge", "sub": "외부 대응 라우팅"}, {"name": "Security Hub 자동화 규칙", "sub": "결과 필드 수정·억제"}, {"name": "Config 교정", "sub": "규칙 위반 리소스 교정"}],
    options: [{"label": "GuardDuty 결과로 Lambda 격리 실행", "on": [0], "note": "이벤트를 대상으로 라우팅합니다"}, {"label": "특정 계정 결과의 심각도 상향", "on": [1], "note": "Hub 안에서 결과를 수정합니다. 리소스는 못 고칩니다"}, {"label": "공개 S3 버킷을 비공개로 되돌린다", "on": [2], "note": "구성 규칙 위반에 대한 교정입니다"}],
  },
  "w8d5-2-scs-c03": {
    boxes: [{"name": "탐지", "sub": "패턴·이상 → 신호"}, {"name": "집계", "sub": "정규화·점수"}, {"name": "분석", "sub": "저장 로그 질의"}, {"name": "대응", "sub": "자동 조치"}],
    options: [{"label": "루트 로그인 즉시 알림", "on": [0], "note": "지표 필터와 알람입니다"}, {"label": "여러 서비스 결과를 한 화면으로", "on": [1], "note": "Security Hub입니다"}, {"label": "90일 전 사건 조사", "on": [2], "note": "S3라면 Athena입니다"}, {"label": "탐지 즉시 격리", "on": [3], "note": "EventBridge → Lambda입니다"}],
  },
  "w8d5-5-scs-c03": {
    boxes: [{"name": "AWS Config", "sub": "리소스 구성 기록·규칙"}, {"name": "Security Hub", "sub": "탐지 결과 정규화·집계"}, {"name": "Security Lake", "sub": "로그 정규화 저장(OCSF)"}],
    options: [{"label": "이 보안 그룹이 언제 바뀌었나", "on": [0], "note": "구성 이력과 규칙 평가입니다"}, {"label": "조직 전체 결과를 점수로", "on": [1], "note": "ASFF 결과와 보안 점수입니다"}, {"label": "조직 전역 로그를 분석용 저장소로", "on": [2], "note": "OCSF로 정규화해 S3에 저장합니다"}],
  },
  "w8d5-7-scs-c03": {
    boxes: [{"name": "로깅 미활성", "sub": "소급 불가"}, {"name": "지표 필터 오타", "sub": "알람이 영원히 OK"}, {"name": "결측 처리 오류", "sub": "알람이 판단 불능"}, {"name": "구독 해제", "sub": "알림 도달 안 됨"}],
    options: [{"label": "사건 이전에 로그를 안 켰다", "on": [0], "note": "다른 실패와 달리 되돌릴 수 없습니다"}, {"label": "필터 패턴이 틀렸다", "on": [1], "note": "오류 없이 매칭 0건으로 조용합니다"}, {"label": "데이터가 끊겼다", "on": [2], "note": "결측 처리에 따라 침묵합니다"}, {"label": "SNS 구독이 끊겼다", "on": [3], "note": "탐지는 되지만 아무도 못 봅니다"}],
  },
  "w8d3-1-scs-c03": {
    boxes: [{"name": "Athena", "sub": "S3의 로그를 SQL로"}, {"name": "Logs Insights", "sub": "CloudWatch Logs를 즉시 질의"}, {"name": "OpenSearch", "sub": "인덱싱·대시보드"}],
    options: [{"label": "90일 전 CloudTrail을 최소 비용으로 조사", "on": [0], "note": "S3에 있는 로그를 파티션 프루닝으로 스캔합니다"}, {"label": "방금 난 알람의 원인을 5분 안에", "on": [1], "note": "별도 적재 없이 바로 질의합니다"}, {"label": "상시 검색과 대시보드", "on": [2], "note": "인덱싱해 빠른 전문검색을 제공합니다"}],
  },
  "w8d3-3-scs-c03": {
    boxes: [{"name": "S3 + Parquet", "sub": "Athena로 대량 분석"}, {"name": "CloudWatch Logs", "sub": "Logs Insights로 즉시"}],
    options: [{"label": "몇 주 치 흐름에서 유출 정황을 찾는다", "on": [0], "note": "컬럼형이라 스캔 비용이 줄어듭니다"}, {"label": "지금 진행 중인 이상을 확인", "on": [1], "note": "이미 있는 로그를 바로 질의합니다"}],
  },
  "w9d1-1-scs-c03": {
    boxes: [{"name": "CloudTrail 관리·S3 이벤트", "sub": "API 호출"}, {"name": "VPC Flow Logs", "sub": "네트워크 흐름"}, {"name": "DNS 로그", "sub": "도메인 조회"}],
    options: [{"label": "탈취된 키로 이상한 API 호출", "on": [0], "note": "CloudTrail 이벤트를 분석합니다"}, {"label": "인스턴스가 외부 C2 IP와 통신", "on": [1], "note": "흐름 패턴과 위협 인텔을 대조합니다"}, {"label": "채굴 풀 도메인 조회", "on": [2], "note": "DNS 질의를 분석합니다"}],
  },
  "w9d1-2-scs-c03": {
    boxes: [{"name": "S3 Protection", "sub": "S3 데이터 이벤트"}, {"name": "EKS·Runtime Monitoring", "sub": "컨테이너·호스트 런타임"}, {"name": "Malware Protection", "sub": "EBS·S3 악성코드"}],
    options: [{"label": "S3 객체에 대한 의심스러운 접근", "on": [0], "note": "데이터 이벤트를 분석합니다"}, {"label": "호스트 내부의 악성 프로세스", "on": [1], "note": "런타임 에이전트가 있어야 보입니다"}, {"label": "감염된 볼륨이나 업로드 파일", "on": [2], "note": "스캔으로 악성코드를 찾습니다"}],
  },
  "w9d2-1-scs-c03": {
    boxes: [{"name": "엔티티", "sub": "IAM·EC2·IP·계정"}, {"name": "동작 그래프", "sub": "관계와 시계열"}, {"name": "프로파일", "sub": "평소 대비 변화"}],
    options: [{"label": "이 역할이 지난 주에 뭘 했나", "on": [0], "note": "엔티티별 활동이 모입니다"}, {"label": "이 IP가 어느 계정과 통신했나", "on": [1], "note": "관계를 그래프로 봅니다"}, {"label": "정상 급증인가 탈취인가", "on": [2], "note": "평소 기준선과 비교합니다"}],
  },
  "w9d2-3-scs-c03": {
    boxes: [{"name": "GuardDuty", "sub": "결과 생성"}, {"name": "Detective", "sub": "결과 설명"}],
    options: [{"label": "새 위협을 알려라", "on": [0], "note": "탐지는 GuardDuty의 일입니다"}, {"label": "이 결과의 근본원인을 알려라", "on": [1], "note": "조사는 Detective의 일입니다"}],
  },
  "w9d2-5-scs-c03": {
    boxes: [{"name": "수동 조사", "sub": "분석가가 그래프 탐색"}, {"name": "자동 조사", "sub": "IAM 대상 자동 분석"}],
    options: [{"label": "깊은 맥락 파악", "on": [0], "note": "사람이 질문을 바꾸며 파고듭니다"}, {"label": "대량 IAM 의심 건 선별", "on": [1], "note": "자동으로 지표를 모아 요약합니다"}],
  },
  "w9d3-1-scs-c03": {
    boxes: [{"name": "EC2", "sub": "OS·패키지 CVE, 네트워크 도달성"}, {"name": "ECR", "sub": "이미지 on-push·continuous"}, {"name": "Lambda", "sub": "함수 코드·의존성"}],
    options: [{"label": "인스턴스 패키지의 알려진 취약점", "on": [0], "note": "CVE를 찾습니다"}, {"label": "푸시된 컨테이너 이미지", "on": [1], "note": "푸시 시와 지속적으로 스캔합니다"}, {"label": "서버리스 함수 라이브러리", "on": [2], "note": "의존성 취약점을 찾습니다"}],
  },
  "w9d3-2-scs-c03": {
    boxes: [{"name": "SSM Agent 기반", "sub": "인스턴스 내부 패키지"}, {"name": "Agentless", "sub": "EBS 스냅샷 기반"}],
    options: [{"label": "SSM이 설치되어 관리 중인 인스턴스", "on": [0], "note": "내부 패키지를 정밀하게 봅니다"}, {"label": "SSM이 없는 인스턴스", "on": [1], "note": "스냅샷으로 에이전트 없이 스캔합니다"}],
  },
  "w9d3-3-scs-c03": {
    boxes: [{"name": "CVSS 기본 점수", "sub": "취약점 자체 심각도"}, {"name": "Inspector score", "sub": "환경 반영"}, {"name": "노출·exploit 여부", "sub": "실제 위험"}],
    options: [{"label": "같은 CVSS 9.0, 인터넷 노출 + exploit", "on": [1, 2], "note": "환경 조건이 더해져 가장 먼저 패치해야 합니다"}, {"label": "같은 CVSS 9.0, 내부망 + exploit 없음", "on": [0], "note": "환경을 반영하면 우선순위가 낮아집니다"}],
  },
  "w9d3-6-scs-c03": {
    boxes: [{"name": "Inspector", "sub": "무엇이 취약한가"}, {"name": "Patch Manager", "sub": "패치 적용"}],
    options: [{"label": "취약한 패키지 목록을 찾는다", "on": [0], "note": "발견이 목적입니다"}, {"label": "찾은 취약점을 고친다", "on": [1], "note": "적용이 목적입니다"}],
  },
  "w9d4-3-scs-c03": {
    boxes: [{"name": "Insights", "sub": "그룹핑한 저장 뷰"}, {"name": "Automation rules", "sub": "심각도 조정·억제"}],
    options: [{"label": "가장 위험한 계정과 리소스를 한눈에", "on": [0], "note": "그룹화 축을 바꿔 질문으로 만듭니다"}, {"label": "하루 수천 건의 노이즈 줄이기", "on": [1], "note": "특정 결과의 심각도를 낮추거나 억제합니다"}],
  },
  "w9d4-4-scs-c03": {
    boxes: [{"name": "Security Tooling 계정", "sub": "위임 관리자"}, {"name": "Log Archive 계정", "sub": "불변 로그 보관"}, {"name": "auto-enable", "sub": "신규 계정 자동 포함"}, {"name": "aggregation Region", "sub": "멀티리전 집계"}],
    options: [{"label": "탐지 서비스 관리를 한곳에서", "on": [0], "note": "모든 탐지 서비스의 위임 관리자로 둡니다"}, {"label": "로그를 아무도 못 지우게", "on": [1], "note": "별도 계정에 write-once로 보관합니다"}, {"label": "새 계정이 빠지지 않게", "on": [2], "note": "멤버는 끌 수 없게 합니다"}, {"label": "리전마다 보지 않게", "on": [3], "note": "한 리전에서 결과를 집계합니다"}],
  },
  "w9d5-1-scs-c03": {
    boxes: [{"name": "GuardDuty", "sub": "악성 행위 탐지"}, {"name": "Inspector", "sub": "취약점 스캔"}, {"name": "Detective", "sub": "결과 조사"}, {"name": "Security Hub", "sub": "집계·표준 점검"}],
    options: [{"label": "지금 일어나는 위협을 탐지", "on": [0], "note": "행위를 분석해 결과를 생성합니다"}, {"label": "악용 가능한 약점을 사전에 찾기", "on": [1], "note": "CVE를 스캔합니다"}, {"label": "결과의 근본원인을 조사", "on": [2], "note": "그래프로 설명합니다. 탐지는 안 합니다"}, {"label": "여러 서비스 결과를 한 화면에", "on": [3], "note": "정규화하고 표준을 점검합니다"}],
  },
  "w9d5-2-scs-c03": {
    boxes: [{"name": "VPC Flow Logs 소비", "sub": "GuardDuty·Detective"}, {"name": "DNS 로그", "sub": "GuardDuty"}, {"name": "SSM 관리", "sub": "Inspector 에이전트 스캔"}, {"name": "Detective 그래프", "sub": "과거 데이터 소급 불가"}],
    options: [{"label": "네트워크 이상이 안 보임", "on": [0], "note": "흐름 데이터를 소비하는 서비스가 꺼져 있습니다"}, {"label": "채굴 도메인 조회가 안 보임", "on": [1], "note": "기본 resolver를 쓰지 않으면 결과가 안 나옵니다"}, {"label": "EC2가 스캔되지 않음", "on": [2], "note": "SSM 관리가 안 되어 있습니다"}, {"label": "켜기 전 사건을 조사할 수 없음", "on": [3], "note": "Detective는 활성화 이후만 쌓입니다"}],
  },
  "w9d5-3-scs-c03": {
    boxes: [{"name": "탐지하라", "sub": "GuardDuty·Inspector"}, {"name": "조사하라", "sub": "Detective"}, {"name": "집계하라", "sub": "Security Hub"}, {"name": "막아라", "sub": "SCP·보안 그룹·자동화"}],
    options: [{"label": "악성 행위를 찾아라", "on": [0], "note": "결과를 생성합니다"}, {"label": "원인과 범위를 파악하라", "on": [1], "note": "결과를 만들지 않고 설명합니다"}, {"label": "흩어진 결과를 모아라", "on": [2], "note": "탐지기가 아닙니다"}, {"label": "재발하지 못하게 하라", "on": [3], "note": "탐지 서비스는 차단하지 않습니다"}],
  },
  "w9d5-6-scs-c03": {
    boxes: [{"name": "Security Tooling 계정", "sub": "위임 관리자"}, {"name": "Log Archive 계정", "sub": "불변 로그"}, {"name": "조직 모드 + auto-enable", "sub": "신규 계정 자동"}, {"name": "중앙 EventBridge", "sub": "대응 단일화"}],
    options: [{"label": "도구 관리를 한곳에서", "on": [0], "note": "모든 탐지 서비스를 위임합니다"}, {"label": "로그 보호", "on": [1], "note": "별도 계정에 write-once로 둡니다"}, {"label": "신규 계정 누락 방지", "on": [2], "note": "멤버가 끌 수 없습니다"}, {"label": "대응 통일", "on": [3], "note": "결과를 하나의 버스로 모읍니다"}],
  },
  "w9d5-7-scs-c03": {
    boxes: [{"name": "Inspector ECR 스캔", "sub": "이미지 취약점"}, {"name": "EKS 감사 로그 탐지", "sub": "클러스터 API 남용"}, {"name": "Runtime Monitoring", "sub": "파드·노드 내부 행위"}],
    options: [{"label": "이미지에 critical CVE가 있다", "on": [0], "note": "on-push와 continuous로 스캔하고 CI에서 막습니다"}, {"label": "권한 있는 컨테이너·익명 접근", "on": [1], "note": "클러스터 API 활동을 탐지합니다"}, {"label": "파드 안의 악성 프로세스", "on": [2], "note": "에이전트 기반 런타임 모니터링이 필요합니다"}],
  },
  "w10d1-1-scs-c03": {
    boxes: [{"name": "GuardDuty", "sub": "위협 결과"}, {"name": "Security Hub", "sub": "ASFF 단일 진입점"}, {"name": "Config", "sub": "규칙 위반"}],
    options: [{"label": "특정 위협 유형에만 반응", "on": [0], "note": "source와 type, severity로 패턴을 좁힙니다"}, {"label": "여러 서비스 결과를 한 번에", "on": [1], "note": "ASFF로 통일되어 규칙 하나로 처리합니다"}, {"label": "구성 위반 교정", "on": [2], "note": "비준수 리소스를 교정합니다"}],
  },
  "w10d1-3-scs-c03": {
    boxes: [{"name": "SSM Automation", "sub": "멱등적 다단계 교정"}, {"name": "Lambda", "sub": "조건 분기·외부 API"}, {"name": "Step Functions", "sub": "승인 포함 오케스트레이션"}],
    options: [{"label": "보안 그룹 교체 같은 정형 교정", "on": [0], "note": "런북으로 재시도와 순서를 관리합니다"}, {"label": "외부 티켓 시스템 호출", "on": [1], "note": "복잡한 로직을 코드로 처리합니다"}, {"label": "중간에 사람 승인이 필요", "on": [2], "note": "상태 머신으로 대기합니다"}],
  },
  "w10d1-5-scs-c03": {
    boxes: [{"name": "호출 역할", "sub": "EventBridge가 타깃을 호출"}, {"name": "실행 역할", "sub": "런북·Lambda가 실제 조치"}],
    options: [{"label": "StartAutomationExecution 허용", "on": [0], "note": "EventBridge가 실행을 시작할 권한입니다"}, {"label": "ModifyInstanceAttribute 등 교정 권한", "on": [1], "note": "최소 권한으로 좁혀야 합니다"}],
  },
  "w10d2-1-scs-c03": {
    boxes: [{"name": "보안 그룹 교체", "sub": "연결 차단, 인스턴스 유지"}, {"name": "NACL 차단", "sub": "서브넷 단위"}, {"name": "인스턴스 종료", "sub": "증거 소실"}],
    options: [{"label": "인스턴스 하나만 빠르게 막는다", "on": [0], "note": "격리 보안 그룹으로 교체합니다"}, {"label": "서브넷 전체 차단", "on": [1], "note": "정상 워크로드도 영향받습니다"}, {"label": "종료해서 끝낸다", "on": [2], "note": "휘발성 증거가 사라집니다"}],
  },
  "w10d2-3-scs-c03": {
    boxes: [{"name": "EBS 스냅샷", "sub": "디스크 증거"}, {"name": "메모리 덤프", "sub": "휘발성 증거"}],
    options: [{"label": "디스크 상태를 그대로 보존", "on": [0], "note": "모든 볼륨의 스냅샷을 만듭니다"}, {"label": "실행 중인 프로세스와 연결", "on": [1], "note": "종료하면 사라지므로 먼저 확보합니다"}],
  },
  "w10d3-1-scs-c03": {
    boxes: [{"name": "IAM 사용자 키 AKIA", "sub": "Inactive로 비활성화"}, {"name": "임시 키 ASIA", "sub": "TokenIssueTime Deny"}, {"name": "루트", "sub": "MFA·키 삭제·복구"}, {"name": "페더레이션 세션", "sub": "역할 세션 Deny"}],
    options: [{"label": "장기 키가 노출됐다", "on": [0], "note": "비활성화하고 삭제하지 않아 추적 축을 남깁니다"}, {"label": "역할 임시 자격증명이 탈취됐다", "on": [1], "note": "폐기 API가 없어 시각 조건으로 무력화합니다"}, {"label": "루트가 침해됐다", "on": [2], "note": "IAM 정책으로 못 막아 별도 절차가 필요합니다"}, {"label": "SSO 세션이 유출됐다", "on": [3], "note": "세션을 거부하고 IdP도 정리합니다"}],
  },
  "w10d3-3-scs-c03": {
    boxes: [{"name": "예방", "sub": "일상 사용 금지, 키 없음, MFA"}, {"name": "탐지", "sub": "루트 사용 알람"}, {"name": "대응", "sub": "복구 절차·연락 정보 확인"}],
    options: [{"label": "루트 침해를 막는다", "on": [0], "note": "루트는 IAM 정책으로 제한할 수 없습니다(멤버 계정 루트는 SCP로 제한 가능). 그래서 일상 사용 금지·키 삭제·MFA로 막습니다"}, {"label": "루트 사용을 즉시 안다", "on": [1], "note": "어떤 사용도 비정상으로 알립니다"}, {"label": "이미 침해됐다", "on": [2], "note": "계정 복구와 모든 변경 점검을 합니다"}],
  },
  "w10d3-5-scs-c03": {
    boxes: [{"name": "활동 추적", "sub": "CloudTrail·Athena"}, {"name": "백도어 헌팅", "sub": "새 사용자·키·역할·신뢰 정책"}],
    options: [{"label": "유출된 키가 한 호출 전체", "on": [0], "note": "accessKeyId로 조회합니다"}, {"label": "공격자가 남긴 지속 수단", "on": [1], "note": "무엇을 찾아야 하는지 알아야 찾습니다"}],
  },
  "w10d4-2-scs-c03": {
    boxes: [{"name": "런북", "sub": "특정 작업의 단계별 절차"}, {"name": "플레이북", "sub": "시나리오 전체의 의사결정 흐름"}],
    options: [{"label": "EC2 격리 절차", "on": [0], "note": "정해진 단계를 순서대로 실행합니다"}, {"label": "랜섬웨어 대응 전체", "on": [1], "note": "상황에 따라 분기하는 의사결정입니다"}],
  },
  "w10d4-3-scs-c03": {
    boxes: [{"name": "자동", "sub": "가역적·명백한 위협"}, {"name": "승인 게이트", "sub": "영향이 큰 조치"}, {"name": "사람 판단", "sub": "모호하거나 비가역"}],
    options: [{"label": "보안 그룹 격리", "on": [0], "note": "되돌릴 수 있어 자동으로 돌려도 됩니다"}, {"label": "운영 중 인스턴스 중지", "on": [1], "note": "사람이 한 번 승인합니다"}, {"label": "데이터 삭제·계정 정지", "on": [2], "note": "사람이 판단합니다"}],
  },
  "w10d4-4-scs-c03": {
    boxes: [{"name": "준비", "sub": "CloudTrail·Config·IAM 역할"}, {"name": "탐지·분석", "sub": "GuardDuty·Detective·Security Hub"}, {"name": "봉쇄·복구", "sub": "SSM·Lambda·Step Functions"}],
    options: [{"label": "로깅과 대응 역할을 미리 둔다", "on": [0], "note": "없으면 사고 후에는 소급할 수 없습니다"}, {"label": "결과를 찾고 설명한다", "on": [1], "note": "탐지와 조사 서비스가 이 단계입니다"}, {"label": "격리와 교정을 실행한다", "on": [2], "note": "자동화 도구가 담당합니다"}],
  },
  "w10d5-1-scs-c03": {
    boxes: [{"name": "격리", "sub": "보안 그룹 교체"}, {"name": "증거 보존", "sub": "스냅샷·메모리"}, {"name": "자격증명 무력화", "sub": "키 비활성·세션 Deny"}, {"name": "근절·복구", "sub": "재구축"}],
    options: [{"label": "인스턴스가 C2와 통신한다", "on": [0, 1], "note": "증거 보존 후 격리합니다"}, {"label": "액세스 키가 노출됐다", "on": [2], "note": "비활성화하고 추적합니다"}, {"label": "루트 침해", "on": [2], "note": "계정 복구 절차를 따릅니다"}, {"label": "원인 제거 후 정상화", "on": [3], "note": "깨끗한 이미지로 다시 만듭니다"}],
  },
  "w10d5-3-scs-c03": {
    boxes: [{"name": "증거를 없애는 조치", "sub": "뒤로"}, {"name": "출혈을 멈추는 조치", "sub": "먼저"}, {"name": "삭제", "sub": "마지막"}],
    options: [{"label": "종료·삭제는 언제 하나", "on": [0], "note": "증거 보존이 끝난 뒤에 합니다"}, {"label": "키 비활성화·격리는 언제 하나", "on": [1], "note": "즉시 해서 피해를 멈춥니다"}, {"label": "노출 키 삭제", "on": [2], "note": "추적이 끝난 뒤 마지막입니다"}],
  },
  "w10d5-4-scs-c03": {
    boxes: [{"name": "격리", "sub": "네트워크 차단, 실행 유지"}, {"name": "종료", "sub": "증거 소실"}, {"name": "키 비활성화", "sub": "update-access-key Inactive"}, {"name": "STS 무력화", "sub": "TokenIssueTime Deny"}],
    options: [{"label": "증거를 지키며 막는다", "on": [0], "note": "휘발성 증거가 남습니다"}, {"label": "끝내 버린다", "on": [1], "note": "메모리 증거가 사라집니다"}, {"label": "AKIA 키가 노출됐다", "on": [2], "note": "키를 비활성화합니다"}, {"label": "ASIA 토큰이 탈취됐다", "on": [3], "note": "세션을 거부합니다"}],
  },
  "w10d5-5-scs-c03": {
    boxes: [{"name": "① 격리 방법", "sub": "새 SG의 아웃바운드 기본 허용에 주의"}, {"name": "② 자격증명 무력화", "sub": "키는 끄고 세션은 거부, 루트는 되찾기"}, {"name": "③ 실행 방식", "sub": "자동 vs 승인 게이트"}],
    options: [{"label": "새 SG로 교체했는데 통신이 남는다", "on": [0], "note": "아웃바운드 규칙을 제거해야 합니다"}, {"label": "유형별로 다른 API", "on": [1], "note": "유형을 먼저 구분합니다"}, {"label": "가역적이면 자동, 아니면 승인", "on": [2], "note": "영향도로 경계를 긋습니다"}],
  },
  "w10d5-6-scs-c03": {
    boxes: [{"name": "Config", "sub": "리소스 구성 변경 이력"}, {"name": "CloudTrail", "sub": "누가 API를 호출했나"}, {"name": "Detective", "sub": "관계·맥락 조사"}],
    options: [{"label": "이 보안 그룹이 언제 어떻게 바뀌었나", "on": [0], "note": "구성 타임라인입니다"}, {"label": "누가 바꿨나", "on": [1], "note": "호출자와 소스 IP를 보여 줍니다"}, {"label": "이 역할의 평소 행동과 비교", "on": [2], "note": "동작 그래프로 설명합니다"}],
  },
  "w11d1-2-scs-c03": {
    boxes: [{"name": "SCP", "sub": "허용 상한"}, {"name": "IAM 정책", "sub": "실제 부여"}, {"name": "교집합", "sub": "유효 권한"}],
    options: [{"label": "SCP가 S3를 허용하지만 IAM에 Allow가 없다", "on": [0], "note": "권한이 부여되지 않아 사용할 수 없습니다"}, {"label": "IAM은 허용하지만 SCP가 막는다", "on": [1], "note": "SCP가 상한이라 거부됩니다"}, {"label": "둘 다 허용한다", "on": [2], "note": "교집합만 유효합니다"}],
  },
  "w11d1-4-scs-c03": {
    boxes: [{"name": "us-east-1 포함", "sub": "글로벌 서비스 엔드포인트"}, {"name": "허용 리전만", "sub": "나머지 리전 Deny"}],
    options: [{"label": "IAM·CloudFront 같은 글로벌 서비스", "on": [0], "note": "리전 잠금에서 빠지면 서비스가 깨집니다"}, {"label": "데이터 주권 요구", "on": [1], "note": "허용 리전 외에는 모두 거부합니다"}],
  },
  "w11d1-7-scs-c03": {
    boxes: [{"name": "DenyLeavingOrganization", "sub": "계정이 조직을 떠남 금지"}, {"name": "aws:PrincipalOrgID", "sub": "조직 내부만 접근"}],
    options: [{"label": "멤버가 조직을 탈퇴해 통제를 벗어난다", "on": [0], "note": "LeaveOrganization을 거부합니다"}, {"label": "S3·KMS를 외부 계정이 접근한다", "on": [1], "note": "조직 ID 조건으로 내부로 한정합니다"}],
  },
  "w11d1-10-scs-c03": {
    boxes: [{"name": "관리 계정", "sub": "결제·조직 최소 사용"}, {"name": "위임 관리자", "sub": "보안 서비스 운영"}],
    options: [{"label": "GuardDuty·Hub를 운영", "on": [1], "note": "별도 보안 계정에 위임합니다"}, {"label": "조직 생성과 SCP 부착", "on": [0], "note": "관리 계정은 최소 업무만 합니다"}],
  },
  "w11d2-2-scs-c03": {
    boxes: [{"name": "예방", "sub": "SCP, 위반을 막음"}, {"name": "탐지", "sub": "Config, 위반을 평가·알림"}, {"name": "능동", "sub": "CFN Hooks, 배포 전 차단"}],
    options: [{"label": "리전 사용 자체를 막는다", "on": [0], "note": "SCP로 호출 자체를 거부합니다"}, {"label": "이미 암호화 안 된 볼륨을 찾는다", "on": [1], "note": "Config로 비준수를 알립니다"}, {"label": "템플릿 배포 전에 위반을 거른다", "on": [2], "note": "CloudFormation 단계에서 차단합니다"}],
  },
  "w11d2-3-scs-c03": {
    boxes: [{"name": "계정에 직접", "sub": "신규 계정 누락"}, {"name": "OU에 적용", "sub": "신규 계정 자동 상속"}],
    options: [{"label": "컨트롤을 개별 계정에 건다", "on": [0], "note": "새 계정은 빠져 구멍이 생깁니다"}, {"label": "OU에 건다", "on": [1], "note": "아래 모든 계정이 상속합니다"}],
  },
  "w11d2-6-scs-c03": {
    boxes: [{"name": "드리프트 원인", "sub": "OU 이동, 컨트롤 수동 변경"}, {"name": "재설정", "sub": "랜딩 존 repair"}],
    options: [{"label": "콘솔에서 직접 OU를 옮겼다", "on": [0], "note": "선언 상태와 달라집니다"}, {"label": "이를 바로잡는다", "on": [1], "note": "랜딩 존을 재설정해 맞춥니다"}],
  },
  "w11d2-8-scs-c03": {
    boxes: [{"name": "Control Tower", "sub": "빠른 모범 사례 기반"}, {"name": "수동 Organizations", "sub": "완전한 커스텀"}, {"name": "LZA", "sub": "대규모 정밀 커스터마이징"}],
    options: [{"label": "표준 베이스라인을 빨리 깔고 싶다", "on": [0], "note": "랜딩 존과 컨트롤이 기본 제공됩니다"}, {"label": "아주 독자적인 구조", "on": [1], "note": "직접 조립합니다"}, {"label": "대규모 규정 준수 코드화", "on": [2], "note": "선언형으로 세밀하게 구성합니다"}],
  },
  "w11d3-2-scs-c03": {
    boxes: [{"name": "Config 규칙 평가", "sub": "구성 준수"}, {"name": "CloudTrail", "sub": "사용자 활동"}, {"name": "Security Hub", "sub": "결과·점검"}, {"name": "수동 증거", "sub": "정책·절차 파일"}],
    options: [{"label": "EBS 암호화가 되어 있는가", "on": [0], "note": "구성 준수 결과가 증거입니다"}, {"label": "누가 정책을 바꿨는가", "on": [1], "note": "API 활동이 증거입니다"}, {"label": "보안 표준 점검 결과", "on": [2], "note": "Hub의 통제 결과가 증거입니다"}, {"label": "물리 보안·교육 이수", "on": [3], "note": "자동화할 수 없어 직접 올립니다"}],
  },
  "w11d3-3-scs-c03": {
    boxes: [{"name": "Config Rule", "sub": "리소스 평가"}, {"name": "Conformance Pack", "sub": "규칙 묶음 배포"}, {"name": "Audit Manager", "sub": "증거화·보고"}],
    options: [{"label": "개별 구성 위반 평가", "on": [0], "note": "규칙이 평가 결과를 냅니다"}, {"label": "규칙을 조직에 일괄 배포", "on": [1], "note": "컨포먼스 팩이 묶어 줍니다"}, {"label": "감사용 증거로 정리", "on": [2], "note": "평가 결과를 증거로 수집합니다"}],
  },
  "w11d3-4-scs-c03": {
    boxes: [{"name": "사전 구축", "sub": "CIS·PCI·NIST 등"}, {"name": "커스텀", "sub": "통제를 직접 선택"}],
    options: [{"label": "표준을 그대로 감사받는다", "on": [0], "note": "제공되는 프레임워크를 씁니다"}, {"label": "사내 정책에 맞춘 통제 집합", "on": [1], "note": "통제를 조합해 만듭니다"}],
  },
  "w11d3-7-scs-c03": {
    boxes: [{"name": "Audit Manager", "sub": "증거 자동 수집"}, {"name": "Config", "sub": "구성 평가"}, {"name": "Security Hub", "sub": "결과 집계"}, {"name": "Artifact", "sub": "AWS 자체 인증 보고서"}],
    options: [{"label": "감사 준비 증거를 자동으로 모은다", "on": [0], "note": "Audit Manager입니다"}, {"label": "내 리소스가 규칙을 지키는가", "on": [1], "note": "Config입니다"}, {"label": "여러 탐지 결과를 한 화면에", "on": [2], "note": "Security Hub입니다"}, {"label": "AWS의 SOC 보고서를 받는다", "on": [3], "note": "Artifact입니다"}],
  },
  "w11d4-2-scs-c03": {
    boxes: [{"name": "WAF", "sub": "웹 ACL 하나의 규칙"}, {"name": "Network Firewall", "sub": "VPC 트래픽 필터"}, {"name": "Firewall Manager", "sub": "여러 계정에 중앙 배포"}],
    options: [{"label": "웹 요청을 필터링", "on": [0], "note": "하나의 ACL이 보호합니다"}, {"label": "VPC 경계에서 L3~L7 검사", "on": [1], "note": "네트워크 방화벽이 담당합니다"}, {"label": "모든 계정에 WAF를 일관 적용하고 신규도 포함", "on": [2], "note": "정책을 배포·강제하는 계층입니다"}],
  },
  "w11d4-3-scs-c03": {
    boxes: [{"name": "Tag Policies", "sub": "태그 키·값 표준"}, {"name": "SCP", "sub": "태그 없는 생성 거부"}, {"name": "Config 규칙", "sub": "태그 누락 탐지"}],
    options: [{"label": "태그 대소문자 표준화", "on": [0], "note": "허용 키와 값을 정의합니다"}, {"label": "태그 없이 만들지 못하게", "on": [1], "note": "생성 시점에 거부합니다"}, {"label": "이미 태그 없는 리소스를 찾기", "on": [2], "note": "비준수로 평가합니다"}],
  },
  "w11d4-4-scs-c03": {
    boxes: [{"name": "Budgets", "sub": "임계 경보"}, {"name": "Cost Anomaly Detection", "sub": "이상 급증 탐지"}],
    options: [{"label": "계정별 예산 초과", "on": [0], "note": "임계를 넘으면 알립니다"}, {"label": "GPU 인스턴스 대량 생성 같은 급증", "on": [1], "note": "평소 패턴과 다른 이상을 탐지합니다"}],
  },
  "w11d5-1-scs-c03": {
    boxes: [{"name": "경계", "sub": "SCP·Organizations"}, {"name": "베이스라인", "sub": "Control Tower"}, {"name": "증명", "sub": "Audit Manager·Config"}, {"name": "운영", "sub": "Firewall Manager·태그·비용"}],
    options: [{"label": "아무도 못 하게 만든다", "on": [0], "note": "권한 상한을 건다"}, {"label": "새 계정에 표준을 깐다", "on": [1], "note": "랜딩 존과 컨트롤입니다"}, {"label": "지켰음을 증명한다", "on": [2], "note": "증거를 수집합니다"}, {"label": "일상 운영을 일관되게", "on": [3], "note": "정책 배포와 거버넌스입니다"}],
  },
  "w11d5-3-scs-c03": {
    boxes: [{"name": "SCP", "sub": "권한 상한"}, {"name": "Config", "sub": "구성 평가"}, {"name": "Control Tower", "sub": "베이스라인"}, {"name": "Audit Manager", "sub": "증거"}],
    options: [{"label": "특정 액션 자체를 금지", "on": [0], "note": "예방은 SCP입니다"}, {"label": "리소스 구성이 규칙에 맞는지", "on": [1], "note": "평가는 Config입니다"}, {"label": "신규 계정 기본 설정", "on": [2], "note": "랜딩 존입니다"}, {"label": "감사관에게 낼 자료", "on": [3], "note": "자동 수집합니다"}],
  },
  "w11d5-4-scs-c03": {
    boxes: [{"name": "\"모든 계정\"", "sub": "조직 단위 서비스"}, {"name": "\"앞으로 생성될\"", "sub": "auto-enable·OU 상속"}, {"name": "\"증명\"", "sub": "Audit Manager"}],
    options: [{"label": "조직 전체", "on": [0], "note": "위임 관리자와 조직 모드를 떠올립니다"}, {"label": "신규 계정도", "on": [1], "note": "OU 상속과 자동 활성화입니다"}, {"label": "감사 대응", "on": [2], "note": "증거를 자동 수집합니다"}],
  },
  "w11d5-6-scs-c03": {
    boxes: [{"name": "SCP", "sub": "StopLogging·DeleteDetector 거부"}, {"name": "Log Archive", "sub": "로그 별도 계정·Object Lock"}, {"name": "위임 관리자", "sub": "통제권 중앙"}],
    options: [{"label": "계정 관리자가 탐지를 끈다", "on": [0], "note": "SCP가 호출을 거부합니다"}, {"label": "로그를 지우려 한다", "on": [1], "note": "다른 계정이라 지울 수 없습니다"}, {"label": "설정을 바꾼다", "on": [2], "note": "중앙에서 강제합니다"}],
  },
  "w11d5-8-scs-c03": {
    boxes: [{"name": "나가는 문", "sub": "외부 공유 차단"}, {"name": "들어오는 문", "sub": "조직 ID 조건"}],
    options: [{"label": "스냅샷·AMI를 외부 계정에 공유", "on": [0], "note": "SCP로 공유 API를 막습니다"}, {"label": "외부 주체가 S3·KMS에 접근", "on": [1], "note": "aws:PrincipalOrgID 조건으로 한정합니다"}],
  },
  "w12d1-1-scs-c03": {
    boxes: [{"name": "탐지 중심", "sub": "어느 서비스가 알려 주나"}, {"name": "증거 중심", "sub": "어떤 로그를 켜야 하나"}, {"name": "대응 중심", "sub": "먼저 무엇을 하나"}],
    options: [{"label": "이상 징후를 발견하라", "on": [0], "note": "GuardDuty·Hub 계열입니다"}, {"label": "누가 했는지 알고 싶다", "on": [1], "note": "CloudTrail·Flow·DNS 로그입니다"}, {"label": "침해가 확인됐다", "on": [2], "note": "증거 보존 후 격리 순서입니다"}],
  },
  "w12d1-2-scs-c03": {
    boxes: [{"name": "CloudTrail", "sub": "제어 평면 API"}, {"name": "VPC Flow Logs", "sub": "네트워크 흐름"}, {"name": "DNS 쿼리 로그", "sub": "도메인 조회"}, {"name": "데이터 이벤트", "sub": "S3·Lambda 접근"}],
    options: [{"label": "누가 정책을 바꿨나", "on": [0], "note": "관리 이벤트가 기본으로 있습니다"}, {"label": "어디로 트래픽이 나갔나", "on": [1], "note": "흐름 메타데이터입니다"}, {"label": "어떤 도메인을 조회했나", "on": [2], "note": "Resolver 로그입니다"}, {"label": "누가 객체를 읽었나", "on": [3], "note": "미리 켜 두어야 합니다"}],
  },
  "w12d1-3-scs-c03": {
    boxes: [{"name": "GuardDuty", "sub": "악성 행위"}, {"name": "Macie", "sub": "S3 민감 데이터"}, {"name": "Inspector", "sub": "취약점"}, {"name": "Config", "sub": "구성 준수"}],
    options: [{"label": "채굴·C2 통신", "on": [0], "note": "로그를 분석해 결과를 냅니다"}, {"label": "S3에 신용카드 번호", "on": [1], "note": "자동 분류합니다"}, {"label": "패키지 CVE", "on": [2], "note": "스캔합니다"}, {"label": "규칙 위반 리소스", "on": [3], "note": "구성을 평가합니다"}],
  },
  "w12d2-1-scs-c03": {
    boxes: [{"name": "경로 문제", "sub": "닿는가"}, {"name": "권한 문제", "sub": "허용되는가"}],
    options: [{"label": "\"인터넷 없이\"가 지문에 있다", "on": [0], "note": "엔드포인트와 프라이빗 연결을 떠올립니다"}, {"label": "\"AccessDenied\"가 지문에 있다", "on": [1], "note": "정책 평가 순서를 점검합니다"}],
  },
  "w12d2-2-scs-c03": {
    boxes: [{"name": "보안 그룹", "sub": "stateful, 허용만"}, {"name": "NACL", "sub": "stateless, 허용·거부"}, {"name": "WAF", "sub": "L7 내용"}, {"name": "Shield", "sub": "L3/4 물량"}, {"name": "Network Firewall", "sub": "VPC 내부 흐름"}],
    options: [{"label": "인바운드만 열면 응답은 자동", "on": [0], "note": "상태를 기억합니다"}, {"label": "아웃바운드 임시 포트도 열어야 한다", "on": [1], "note": "상태를 기억하지 않습니다"}, {"label": "SQL 인젝션 패턴 차단", "on": [2], "note": "요청 내용을 검사합니다"}, {"label": "대규모 DDoS 흡수", "on": [3], "note": "계층 3·4 방어입니다"}, {"label": "VPC 간 트래픽 검사", "on": [4], "note": "규칙 기반 방화벽입니다"}],
  },
  "w12d2-4-scs-c03": {
    boxes: [{"name": "Secrets Manager", "sub": "자동 로테이션"}, {"name": "Parameter Store", "sub": "설정·간단 시크릿"}, {"name": "KMS", "sub": "키 관리"}],
    options: [{"label": "DB 자격증명 자동 교체", "on": [0], "note": "Lambda 로테이션을 지원합니다"}, {"label": "애플리케이션 설정값", "on": [1], "note": "계층적으로 저장합니다"}, {"label": "암호화 키 통제", "on": [2], "note": "키 정책이 1차 권한입니다"}],
  },
  "w12d2-5-scs-c03": {
    boxes: [{"name": "네트워크 계층", "sub": "경로 통제"}, {"name": "IAM 계층", "sub": "권한 통제"}],
    options: [{"label": "best 답은 두 계층을 동시에 건다", "on": [0, 1], "note": "심층 방어입니다"}],
  },
  "w12d3-2-scs-c03": {
    boxes: [{"name": "예방", "sub": "SCP·RCP"}, {"name": "탐지", "sub": "Config·Security Hub"}, {"name": "대응", "sub": "EventBridge·SSM"}],
    options: [{"label": "금지한다", "on": [0], "note": "권한 상한입니다"}, {"label": "발견한다", "on": [1], "note": "구성을 평가합니다"}, {"label": "고친다", "on": [2], "note": "자동으로 교정합니다"}],
  },
  "w12d4-3-scs-c03": {
    boxes: [{"name": "순서 뒤집기", "sub": "종료 → 스냅샷"}, {"name": "범위 오류", "sub": "계정 vs 조직"}, {"name": "서비스 혼동", "sub": "탐지 vs 조사"}],
    options: [{"label": "종료 후 스냅샷", "on": [0], "note": "증거를 먼저 보존해야 합니다"}, {"label": "개별 계정에 정책", "on": [1], "note": "조직 단위 요구와 어긋납니다"}, {"label": "Detective로 탐지", "on": [2], "note": "조사 도구는 탐지하지 않습니다"}],
  },
  "w12d4-4-scs-c03": {
    boxes: [{"name": "탐지", "sub": "도메인 1"}, {"name": "대응", "sub": "도메인 2"}, {"name": "인프라", "sub": "도메인 3"}, {"name": "IAM", "sub": "도메인 4"}, {"name": "데이터", "sub": "도메인 5"}, {"name": "거버넌스", "sub": "도메인 6"}],
    options: [{"label": "GuardDuty·Hub·로그", "on": [0], "note": "탐지 문항입니다"}, {"label": "격리·증거 보존", "on": [1], "note": "대응 문항입니다"}, {"label": "SG·NACL·WAF", "on": [2], "note": "인프라 문항입니다"}, {"label": "정책 평가·STS", "on": [3], "note": "IAM 문항입니다"}, {"label": "KMS·S3 암호화", "on": [4], "note": "데이터 문항입니다"}, {"label": "SCP·Control Tower", "on": [5], "note": "거버넌스 문항입니다"}],
  },
  "w12d4-5-scs-c03": {
    boxes: [{"name": "탐지 + 대응", "sub": "결과 → 자동 격리"}, {"name": "IAM + 데이터", "sub": "키 정책과 IAM"}, {"name": "거버넌스 + 탐지", "sub": "SCP로 로깅 보호"}],
    options: [{"label": "GuardDuty 결과로 인스턴스 격리", "on": [0], "note": "EventBridge 파이프라인입니다"}, {"label": "KMS 키 접근이 거부된다", "on": [1], "note": "키 정책부터 확인합니다"}, {"label": "관리자가 로그를 못 끄게", "on": [2], "note": "SCP와 별도 로그 계정입니다"}],
  },
  "w12d5-2-scs-c03": {
    boxes: [{"name": "누가 호출했나", "sub": "CloudTrail"}, {"name": "언제부터 열려 있었나", "sub": "Config"}, {"name": "IP 흐름", "sub": "VPC Flow Logs"}, {"name": "PII가 있나", "sub": "Macie"}, {"name": "취약점", "sub": "Inspector"}],
    options: [{"label": "CloudTrail", "on": [0], "note": "API 호출자와 시각입니다"}, {"label": "Config", "on": [1], "note": "구성 변경 이력입니다"}, {"label": "Flow Logs", "on": [2], "note": "IP와 포트 흐름입니다"}, {"label": "Macie", "on": [3], "note": "S3의 민감 데이터입니다"}, {"label": "Inspector", "on": [4], "note": "CVE 스캔입니다"}],
  },
  "w12d5-3-scs-c03": {
    boxes: [{"name": "SCP", "sub": "계정·OU 상한"}, {"name": "권한 경계", "sub": "주체 하나의 상한"}, {"name": "리소스 정책", "sub": "리소스 쪽 허용"}, {"name": "세션 정책", "sub": "세션의 상한"}],
    options: [{"label": "조직 전체 금지", "on": [0], "note": "범위가 계정·OU면 SCP입니다"}, {"label": "개발자 역할의 권한 상한", "on": [1], "note": "주체 하나에 거는 경계입니다"}, {"label": "S3·KMS 쪽에서 허용", "on": [2], "note": "리소스에 직접 붙입니다"}, {"label": "AssumeRole 때 더 줄인다", "on": [3], "note": "세션 범위를 좁힙니다"}],
  },
  "w12d5-4-scs-c03": {
    boxes: [{"name": "데이터 이벤트", "sub": "기본 꺼짐"}, {"name": "SCP", "sub": "권한을 부여하지 않음"}, {"name": "NACL", "sub": "임시 포트 허용 필요"}, {"name": "ACM", "sub": "CloudFront는 us-east-1"}],
    options: [{"label": "S3 GetObject를 누가 했는지 모른다", "on": [0], "note": "미리 켜지 않았기 때문입니다"}, {"label": "SCP로 허용했는데 안 된다", "on": [1], "note": "IAM Allow가 필요합니다"}, {"label": "NACL에서 응답이 막힌다", "on": [2], "note": "아웃바운드 1024~65535를 열어야 합니다"}, {"label": "CloudFront 인증서가 안 보인다", "on": [3], "note": "us-east-1에서 발급합니다"}],
  },
  "w12d5-5-scs-c03": {
    boxes: [{"name": "전날", "sub": "새 자료 금지, 요약 복습"}, {"name": "당일", "sub": "체크리스트와 시간 배분"}],
    options: [{"label": "전날 밤", "on": [0], "note": "오늘 문서의 표만 훑습니다"}, {"label": "시험장", "on": [1], "note": "절차대로 움직입니다"}],
  },
};
