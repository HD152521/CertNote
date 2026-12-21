import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-sap-c02' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d1-2-sap-c02": {
    nodes: [{"name": "WHO", "sub": "조직·사용자"}, {"name": "WHAT", "sub": "현재 상태"}, {"name": "WHY", "sub": "비즈니스 목표"}, {"name": "CONSTRAINTS", "sub": "RTO/RPO·비용·규제"}, {"name": "KEYWORD", "sub": "우선순위 키워드"}],
    steps: [{"active": [0, 1], "text": "먼저 누가, 지금 무엇을 운영하는지 적습니다"}, {"active": [2], "text": "왜 바꾸려는지 목표를 적습니다"}, {"active": [3], "text": "지켜야 할 제약을 적습니다"}, {"active": [4], "text": "마지막 문장의 형용사·부사가 정답을 가릅니다. 보기 4개는 거의 모두 동작하기 때문입니다"}],
  },
  "w1d2-1-sap-c02": {
    nodes: [{"name": "명시적 Deny", "sub": "어디든 하나라도"}, {"name": "SCP·RCP", "sub": "조직의 상한"}, {"name": "Permission Boundary", "sub": "엔터티의 상한"}, {"name": "Identity·Resource 정책", "sub": "실제 Allow"}, {"name": "Session 정책", "sub": "세션의 상한"}],
    steps: [{"active": [0], "text": "먼저 여섯 종류 정책 전체에서 명시적 Deny를 찾습니다. 하나라도 있으면 즉시 거부입니다"}, {"active": [1], "text": "SCP·RCP 범위 밖이면 Allow가 있어도 거부됩니다"}, {"active": [3], "text": "Identity 또는 Resource 정책에 Allow가 있어야 합니다(교차 계정은 양쪽 모두)"}, {"active": [2, 4], "text": "Permission Boundary와 Session 정책 안에 들어야 최종 허용입니다"}],
  },
  "w1d2-3-sap-c02": {
    nodes: [{"name": "사용자", "sub": "직원 또는 앱"}, {"name": "IdP", "sub": "AD FS·Okta·Google"}, {"name": "STS", "sub": "임시 자격 증명"}, {"name": "AWS 콘솔·API", "sub": ""}],
    steps: [{"active": [0, 1], "text": "사용자가 IdP에서 로그인합니다"}, {"active": [1, 2], "text": "SAML은 서명된 SAMLResponse, OIDC는 id_token(JWT)을 STS로 보냅니다"}, {"active": [2], "text": "STS가 AssumeRoleWithSAML 또는 AssumeRoleWithWebIdentity로 임시 자격 증명을 발급합니다"}, {"active": [2, 3], "text": "그 자격 증명으로 콘솔·API를 사용합니다"}],
  },
  "w1d2-8-sap-c02": {
    nodes: [{"name": "사용자", "sub": "Cognito에서 인증"}, {"name": "애플리케이션", "sub": "인가 API 호출"}, {"name": "Verified Permissions", "sub": "정책 저장소"}, {"name": "Cedar 정책", "sub": "허용·거부 결정"}],
    steps: [{"active": [0], "text": "인증은 Cognito 같은 ID 공급자가 합니다. Verified Permissions는 인증하지 않습니다"}, {"active": [1, 2], "text": "애플리케이션이 \"이 주체가 이 리소스에 이 행동을 해도 되는가\"를 묻습니다"}, {"active": [2, 3], "text": "정책 저장소의 Cedar 정책을 평가합니다. 거부 정책이 우선이고, 맞는 정책이 없으면 거부입니다"}, {"active": [1], "text": "허용 또는 거부가 애플리케이션으로 돌아옵니다"}],
  },
  "w1d3-3-sap-c02": {
    nodes: [{"name": "클라이언트", "sub": ""}, {"name": "NACL (서브넷)", "sub": "stateless"}, {"name": "Security Group (ENI)", "sub": "stateful"}, {"name": "EC2:80", "sub": ""}],
    steps: [{"active": [0, 1], "text": "요청이 NACL inbound 규칙을 통과해야 합니다"}, {"active": [1, 2], "text": "SG inbound에서 허용되면 들어갑니다"}, {"active": [2, 3], "text": "EC2가 응답합니다. SG는 stateful이라 응답 허용 규칙이 필요 없습니다"}, {"active": [3, 1], "text": "NACL은 stateless라 응답 포트(1024-65535)를 outbound에서 허용해야 나갈 수 있습니다"}],
  },
  "w1d3-7-sap-c02": {
    nodes: [{"name": "인터넷", "sub": ""}, {"name": "SG-Web", "sub": "ALB·웹"}, {"name": "SG-App", "sub": "애플리케이션"}, {"name": "SG-DB", "sub": "데이터베이스"}],
    steps: [{"active": [0, 1], "text": "인터넷은 SG-Web의 443만 열려 있습니다"}, {"active": [1, 2], "text": "SG-App은 출발지로 SG-Web의 ID만 허용합니다"}, {"active": [2, 3], "text": "SG-DB는 출발지로 SG-App의 ID만 허용합니다"}, {"active": [1, 2, 3], "text": "인스턴스가 늘어도 IP를 관리할 필요가 없습니다"}],
  },
  "w1d5-2-sap-c02": {
    nodes: [{"name": "Layer 1: IAM", "sub": "누가 접근하나"}, {"name": "Layer 2: VPC", "sub": "어디로 흐르나"}, {"name": "Layer 3: Compute", "sub": "무엇이 처리하나"}],
    steps: [{"active": [0], "text": "SCP·Boundary·정책·연합·Cross-Account Role로 접근 권한을 정합니다"}, {"active": [1], "text": "CIDR·라우팅·SG/NACL·Endpoint·PrivateLink로 경로를 정합니다"}, {"active": [2], "text": "EC2 패밀리·EBS·ELB·ASG로 처리 방식을 정합니다"}, {"active": [0, 1, 2], "text": "한 게이트가 뚫려도 다른 게이트가 막아 줍니다(Defense in Depth)"}],
  },
  "w2d2-1-sap-c02": {
    nodes: [{"name": "SCP", "sub": "계정의 천장"}, {"name": "Permission Boundary", "sub": "엔터티의 천장"}, {"name": "Identity·Resource 정책", "sub": "실제 Allow"}, {"name": "실제 권한", "sub": "교집합"}],
    steps: [{"active": [2], "text": "IAM 정책이 s3:GetObject를 Allow합니다"}, {"active": [1, 2], "text": "Permission Boundary에 없으면 정책에 있어도 쓸 수 없습니다"}, {"active": [0, 2], "text": "SCP가 그 액션을 빠뜨리면 마찬가지로 거부됩니다"}, {"active": [0, 1, 2, 3], "text": "실제 권한은 모든 층의 교집합입니다. SCP는 권한을 주지 않고 상한만 정합니다"}],
  },
  "w2d2-5-sap-c02": {
    nodes: [{"name": "Root SCP", "sub": "조직 전체"}, {"name": "상위 OU SCP", "sub": "상속"}, {"name": "계정 SCP", "sub": "직접 부착"}, {"name": "IAM 정책", "sub": "Identity·Resource·Boundary"}],
    steps: [{"active": [0], "text": "Root의 SCP를 통과해야 합니다"}, {"active": [1], "text": "상위 OU의 SCP가 더 엄격하면 하위에서 풀 수 없습니다"}, {"active": [2], "text": "계정에 직접 붙은 SCP도 통과해야 합니다"}, {"active": [3], "text": "모두 통과해야 IAM 정책이 평가됩니다. 위에서 아래로 좁아지기만 합니다"}],
  },
  "w2d3-5-sap-c02": {
    nodes: [{"name": "Git 저장소", "sub": "계정 요청 PR"}, {"name": "CodePipeline", "sub": "AFT 모듈"}, {"name": "Account Factory", "sub": "Control Tower"}, {"name": "신규 계정", "sub": "커스텀 베이스라인"}],
    steps: [{"active": [0], "text": "계정 요청을 Git에 PR로 올리고 머지합니다"}, {"active": [1], "text": "CodePipeline이 AFT 모듈을 실행합니다"}, {"active": [2], "text": "Control Tower의 Account Factory가 계정을 만듭니다"}, {"active": [3], "text": "Terraform으로 커스텀 베이스라인(VPC stub·Role·태그)이 적용됩니다"}],
  },
  "w2d4-2-sap-c02": {
    nodes: [{"name": "외부 IdP", "sub": "Okta·Entra ID"}, {"name": "IAM Identity Center", "sub": "Permission Set"}, {"name": "계정 A", "sub": "AWSReservedSSO_* Role"}, {"name": "계정 B", "sub": "AWSReservedSSO_* Role"}],
    steps: [{"active": [0, 1], "text": "IdP가 SAML로 인증하고 SCIM으로 사용자·그룹을 동기화합니다"}, {"active": [1], "text": "Permission Set에 권한을 묶어 계정과 그룹에 매핑합니다"}, {"active": [1, 2, 3], "text": "매핑한 계정마다 IAM Role이 자동으로 만들어집니다"}, {"active": [2], "text": "사용자는 임시 자격 증명으로 대상 계정에 들어갑니다"}],
  },
  "w2d5-4-sap-c02": {
    nodes: [{"name": "Layer 1: Org", "sub": "계정을 어떻게 묶나"}, {"name": "Layer 2: SCP", "sub": "OU 차원 금지"}, {"name": "Layer 3: Control Tower", "sub": "가드레일"}, {"name": "Layer 4: IDC", "sub": "직원 접근"}],
    steps: [{"active": [0], "text": "OU 설계, Management 계정 격리, 신규 계정 자동화를 봅니다"}, {"active": [1], "text": "리전 제한·root 차단·로그 보호 같은 OU 단위 금지 사항을 봅니다"}, {"active": [2], "text": "Preventive·Detective·Proactive 가드레일을 봅니다"}, {"active": [3], "text": "외부 IdP + SCIM, Permission Set, ABAC로 직원 접근을 봅니다"}],
  },
  "w3d1-3-sap-c02": {
    nodes: [{"name": "VPC-Dev", "sub": "RT-Workload에 Association"}, {"name": "VPC-Prod", "sub": "RT-Workload에 Association"}, {"name": "VPC-Shared", "sub": "RT-Shared에 Association"}, {"name": "RT-Workload", "sub": "Shared CIDR만 Propagation"}],
    steps: [{"active": [0, 1], "text": "Dev와 Prod는 서로의 CIDR을 RT-Workload에 Propagation하지 않습니다"}, {"active": [0, 3], "text": "Dev가 Prod로 가는 경로가 없어 통신이 차단됩니다"}, {"active": [3, 2], "text": "RT-Workload에는 Shared의 CIDR만 들어 있어 Shared에는 갑니다"}, {"active": [2, 0, 1], "text": "Shared는 RT-Shared에서 모든 워크로드 CIDR을 알고 응답합니다"}],
  },
  "w3d1-5-sap-c02": {
    nodes: [{"name": "us-east-1 TGW", "sub": ""}, {"name": "eu-west-1 TGW", "sub": ""}, {"name": "ap-northeast-1 TGW", "sub": ""}],
    steps: [{"active": [0, 1], "text": "us-east-1과 eu-west-1을 피어링합니다"}, {"active": [1, 2], "text": "eu-west-1과 ap-northeast-1을 피어링합니다"}, {"active": [0, 2], "text": "us-east-1에서 ap-northeast-1은 직접 라우팅되지 않습니다(비전이적)"}, {"active": [0, 2], "text": "필요하면 두 리전 사이 피어링을 별도로 구성합니다"}],
  },
  "w3d1-7-sap-c02": {
    nodes: [{"name": "네트워크 계정", "sub": "TGW 생성"}, {"name": "AWS RAM", "sub": "Org 전체에 공유"}, {"name": "워크로드 계정 80개", "sub": "VPC Attach"}, {"name": "네트워크 팀", "sub": "중앙에서 라우팅 제어"}],
    steps: [{"active": [0], "text": "네트워크 계정이 TGW를 하나 만듭니다"}, {"active": [0, 1], "text": "RAM으로 Organizations에 공유합니다"}, {"active": [2], "text": "워크로드 계정의 VPC가 공유된 TGW에 Attach합니다"}, {"active": [3], "text": "라우팅은 네트워크 팀이 중앙에서 제어합니다"}],
  },
  "w3d2-3-sap-c02": {
    nodes: [{"name": "온프레미스", "sub": "DX 한 회선"}, {"name": "DX Gateway", "sub": "글로벌, 리전 귀속 없음"}, {"name": "리전 A TGW", "sub": "VPC들"}, {"name": "리전 B TGW", "sub": "VPC들"}],
    steps: [{"active": [0, 1], "text": "하나의 DX 연결을 DXGW에 붙입니다"}, {"active": [1, 2], "text": "DXGW를 통해 리전 A의 TGW에 연결됩니다"}, {"active": [1, 3], "text": "같은 DXGW로 리전 B의 TGW에도 연결됩니다"}, {"active": [0, 2, 3], "text": "단일 물리 회선으로 여러 리전의 VPC에 닿습니다"}],
  },
  "w3d2-6-sap-c02": {
    nodes: [{"name": "온프레미스", "sub": "BGP 라우터"}, {"name": "Direct Connect", "sub": "우선 경로"}, {"name": "Site-to-Site VPN", "sub": "백업 경로"}, {"name": "BFD", "sub": "빠른 장애 감지"}],
    steps: [{"active": [0, 1], "text": "평상시 DX 경로로 트래픽이 흐릅니다(동일 접두사면 DX가 VPN보다 우선)"}, {"active": [1, 3], "text": "DX 장애가 나면 BFD가 1초 미만에 감지합니다(BGP만으론 hold 타이머 기본 약 90초)"}, {"active": [0, 2], "text": "경로가 VPN으로 전환됩니다"}, {"active": [0, 1], "text": "DX가 복구되면 다시 DX로 돌아옵니다"}],
  },
  "w3d3-4-sap-c02": {
    nodes: [{"name": "온프레미스 CGW", "sub": "같은 BGP ASN"}, {"name": "VPN 연결 1", "sub": "2터널"}, {"name": "VPN 연결 2", "sub": "2터널"}, {"name": "Transit Gateway", "sub": "ECMP 활성화"}],
    steps: [{"active": [0, 1], "text": "VPN 터널 하나는 최대 1.25Gbps이고, 연결 하나에 터널이 2개입니다(ECMP 없이는 터널을 합쳐 쓰지 못합니다)"}, {"active": [0, 2], "text": "같은 ASN으로 VPN 연결을 더 만듭니다"}, {"active": [1, 2, 3], "text": "TGW가 ECMP로 여러 터널에 트래픽을 분산합니다"}, {"active": [3], "text": "연결을 늘릴수록 대역폭이 선형으로 늘어납니다"}],
  },
  "w3d3-13-sap-c02": {
    nodes: [{"name": "사용자·기기", "sub": "외주 인력, 직원"}, {"name": "Verified Access", "sub": "요청마다 평가"}, {"name": "신뢰 제공자", "sub": "IdP·기기 상태"}, {"name": "내부 웹 애플리케이션", "sub": "필요한 앱만"}],
    steps: [{"active": [0, 1], "text": "사용자가 앱에 접근을 요청합니다. VPN은 필요하지 않습니다"}, {"active": [1, 2], "text": "ID와 기기 상태를 신뢰 제공자로 확인하고 정책을 평가합니다"}, {"active": [1, 3], "text": "조건을 만족한 요청만 해당 앱에 연결됩니다"}, {"active": [3], "text": "내부망 전체가 아니라 허용한 애플리케이션만 보입니다"}],
  },
  "w3d4-1-sap-c02": {
    nodes: [{"name": "Consumer VPC", "sub": "Interface Endpoint(ENI)"}, {"name": "PrivateLink", "sub": "AWS 백본"}, {"name": "Endpoint Service", "sub": "Producer 등록"}, {"name": "Producer VPC", "sub": "NLB 뒤의 서비스"}],
    steps: [{"active": [3, 2], "text": "Producer가 NLB 앞에 Endpoint Service를 만듭니다"}, {"active": [0], "text": "Consumer가 자기 VPC에 Interface Endpoint(ENI)를 만듭니다"}, {"active": [0, 1, 2], "text": "요청이 AWS 백본을 따라 Endpoint Service로 갑니다(인터넷·라우팅 불필요)"}, {"active": [2, 3], "text": "트래픽은 단방향이고 Consumer는 지정된 서비스에만 닿습니다"}],
  },
  "w3d5-5-sap-c02": {
    nodes: [{"name": "Association", "sub": "어느 RT의 결정을 따르나"}, {"name": "Propagation", "sub": "어느 RT에 CIDR을 알리나"}, {"name": "RT-Workload", "sub": "Dev·Prod"}, {"name": "RT-Shared", "sub": "공유 서비스"}],
    steps: [{"active": [0], "text": "Attachment는 하나의 RT에만 Association됩니다"}, {"active": [1, 2], "text": "Dev와 Prod는 서로의 CIDR을 RT-Workload에 Propagation하지 않습니다"}, {"active": [1, 3], "text": "Shared의 CIDR만 RT-Workload에 전파해 공유 서비스로만 갑니다"}, {"active": [2, 3], "text": "격리와 공유를 같은 TGW에서 함께 달성합니다"}],
  },
  "w4d1-1-sap-c02": {
    nodes: [{"name": "고객 데이터센터", "sub": "Outposts 랙(Nitro)"}, {"name": "Service Link", "sub": "항상 연결되어야 함"}, {"name": "부모 리전", "sub": "제어 평면"}, {"name": "Local Gateway", "sub": "온프레미스 LAN 통합"}],
    steps: [{"active": [0], "text": "AWS가 Nitro 기반 랙을 고객 건물에 설치합니다"}, {"active": [0, 1, 2], "text": "Service Link로 부모 리전과 항상 연결됩니다(Disconnected Mode 미지원)"}, {"active": [0, 3], "text": "Local Gateway가 Outposts와 온프레미스 LAN을 잇습니다"}, {"active": [2, 0], "text": "AWS 콘솔·API로 운영하고 데이터는 고객 건물 안에 있습니다"}],
  },
  "w4d1-3-sap-c02": {
    nodes: [{"name": "5G 디바이스", "sub": "센서·차량·AR"}, {"name": "기지국", "sub": "통신사 5G"}, {"name": "Wavelength Zone", "sub": "통신사 MEC에 배치"}, {"name": "5G 코어·인터넷", "sub": "통과하지 않음"}],
    steps: [{"active": [0, 1], "text": "디바이스가 5G 기지국에 데이터를 보냅니다"}, {"active": [1, 2], "text": "코어망을 거치지 않고 기지국 근처의 Wavelength Zone으로 갑니다"}, {"active": [2], "text": "10ms 이내의 응답으로 자율주행·AR/VR 처리를 합니다"}, {"active": [3], "text": "일반 경로는 코어망과 인터넷을 거쳐 지연이 큽니다"}],
  },
  "w4d2-2-sap-c02": {
    nodes: [{"name": "온프레미스 서버", "sub": "NFS·SMB 마운트"}, {"name": "S3 File Gateway", "sub": "캐시 + 변환"}, {"name": "S3 버킷", "sub": "네이티브 객체"}, {"name": "Athena·EMR", "sub": "S3를 직접 읽음"}],
    steps: [{"active": [0, 1], "text": "서버가 NFS 또는 SMB로 게이트웨이를 마운트해 파일을 씁니다"}, {"active": [1, 2], "text": "게이트웨이가 파일을 S3 객체(PutObject)로 변환해 저장합니다"}, {"active": [2, 3], "text": "저장된 객체는 게이트웨이를 거치지 않고도 Athena·EMR이 읽을 수 있습니다"}, {"active": [1, 2], "text": "파일 메타데이터는 S3 객체의 사용자 정의 메타데이터로 저장됩니다"}],
  },
  "w4d3-4-sap-c02": {
    nodes: [{"name": "센서 수백 개", "sub": "실시간 데이터"}, {"name": "Snowball Edge", "sub": "EC2·Lambda 로컬 실행"}, {"name": "위성 회선 5Mbps", "sub": "대역폭 제한"}, {"name": "S3", "sub": "나중에 적재"}],
    steps: [{"active": [0, 1], "text": "센서 데이터가 현장의 Snowball Edge로 들어갑니다"}, {"active": [1], "text": "장비 안의 EC2·Lambda가 로컬에서 분석·필터링합니다"}, {"active": [1, 2], "text": "결과만 줄여 위성 회선으로 보냅니다"}, {"active": [1, 3], "text": "장비를 반환하면 전체 데이터가 S3로 적재됩니다"}],
  },
  "w4d4-3-sap-c02": {
    nodes: [{"name": "AWS 리전", "sub": "ECS 제어 평면(관리형)"}, {"name": "SSM Agent·ECS Agent", "sub": "주기적 통신"}, {"name": "온프레미스 서버", "sub": "EXTERNAL 런치 타입"}, {"name": "CloudWatch", "sub": "컨테이너 인사이트"}],
    steps: [{"active": [0], "text": "제어 평면은 AWS가 관리하는 ECS입니다"}, {"active": [1, 2], "text": "온프레미스 서버에 SSM Agent와 ECS Agent를 설치합니다"}, {"active": [0, 2], "text": "run-task --launch-type EXTERNAL로 태스크를 온프레미스에 실행합니다"}, {"active": [1, 3], "text": "에이전트가 AWS와 계속 통신해야 합니다(연결 필수)"}],
  },
  "w5d3-1-sap-c02": {
    nodes: [{"name": "사용자", "sub": ""}, {"name": "PoP", "sub": "수백 곳 엣지"}, {"name": "Regional Edge", "sub": "대형 캐시"}, {"name": "Origin Shield", "sub": "선택 계층"}, {"name": "Origin", "sub": "S3/ALB"}],
    steps: [{"active": [0, 1], "text": "사용자가 가까운 PoP에 요청합니다. 캐시 적중이면 여기서 끝납니다"}, {"active": [1, 2], "text": "PoP에서 miss가 나면 Regional Edge Cache를 거칩니다"}, {"active": [2, 3], "text": "Origin Shield가 요청을 한 번 더 모읍니다"}, {"active": [3, 4], "text": "Origin에는 합쳐진 소수의 요청만 도달합니다"}],
  },
  "w5d3-3-sap-c02": {
    nodes: [{"name": "CloudFront", "sub": ""}, {"name": "Primary", "sub": "S3/ALB"}, {"name": "Secondary", "sub": "S3/ALB"}],
    steps: [{"active": [0, 1], "text": "요청은 먼저 Primary로 갑니다"}, {"active": [1], "text": "Primary가 5xx 응답을 반환합니다"}, {"active": [0, 2], "text": "같은 요청을 즉시 Secondary로 재시도합니다"}, {"active": [0, 1], "text": "다음 요청은 다시 Primary부터 시도합니다. 상태를 기억하지 않습니다"}],
  },
  "w5d4-2-sap-c02": {
    nodes: [{"name": "Resolver", "sub": ""}, {"name": "Route 53 서명", "sub": "KSK/ZSK"}, {"name": "Parent Zone", "sub": "DS 레코드"}],
    steps: [{"active": [0, 1], "text": "Resolver가 서명된 응답을 받습니다"}, {"active": [1, 2], "text": "Parent Zone의 DS 레코드로 신뢰 체인을 검증합니다"}, {"active": [0], "text": "서명이 맞지 않으면 위조 응답으로 보고 거부합니다"}],
  },
  "w5d4-4-sap-c02": {
    nodes: [{"name": "온프레 DNS", "sub": ""}, {"name": "Inbound", "sub": "온프레→AWS"}, {"name": "VPC", "sub": ""}, {"name": "Outbound", "sub": "AWS→온프레"}],
    steps: [{"active": [0, 1, 2], "text": "온프레가 AWS 도메인을 해석할 때는 Inbound Endpoint로 질의합니다"}, {"active": [2, 3, 0], "text": "VPC가 온프레 도메인을 해석할 때는 Outbound Endpoint와 포워딩 규칙을 씁니다"}],
  },
  "w6d1-6-sap-c02": {
    nodes: [{"name": "Assess", "sub": "MRA·비즈니스 케이스"}, {"name": "Mobilize", "sub": "Landing Zone·PoC"}, {"name": "Migrate & Modernize", "sub": "이전·최적화"}],
    steps: [{"active": [0], "text": "준비도를 평가하고 비즈니스 케이스를 만듭니다. 파트너 펀딩이 붙습니다"}, {"active": [1], "text": "Landing Zone을 갖추고 PoC를 합니다. 마이그레이션 크레딧이 붙습니다"}, {"active": [2], "text": "실제로 이전하고 최적화합니다. 사용량 환급을 받습니다"}],
  },
  "w6d2-2-sap-c02": {
    nodes: [{"name": "원본 서버", "sub": "커널 드라이버"}, {"name": "Replication Agent", "sub": "443·1500 아웃바운드"}, {"name": "Staging Area", "sub": "t3.small + EBS"}, {"name": "복제 데이터", "sub": "EBS 스냅샷"}],
    steps: [{"active": [0], "text": "커널 드라이버가 디스크 쓰기를 블록 단위로 가로챕니다"}, {"active": [0, 1], "text": "Agent가 443(제어)과 TCP 1500(데이터 복제)으로 변경 블록을 보냅니다"}, {"active": [1, 2], "text": "Staging Area의 EBS에 연속으로 기록됩니다"}, {"active": [2, 3], "text": "Cutover 때 스냅샷으로 EC2를 만듭니다"}],
  },
  "w6d2-3-sap-c02": {
    nodes: [{"name": "Initial Sync", "sub": "전체 복사"}, {"name": "Continuous Replication", "sub": "변경분 복제"}, {"name": "Test Cutover", "sub": "원본 유지"}, {"name": "Cutover", "sub": "실제 전환"}],
    steps: [{"active": [0], "text": "Agent 등록 직후 시작합니다. 원본은 정상 운영합니다"}, {"active": [1], "text": "초기 동기화 이후 변경분을 연속 복제합니다"}, {"active": [2], "text": "테스트 인스턴스로 검증합니다. 원본은 그대로입니다"}, {"active": [3], "text": "원본을 중지하고 최종 동기화 후 EC2로 전환합니다"}],
  },
  "w6d3-2-sap-c02": {
    nodes: [{"name": "Source DB", "sub": ""}, {"name": "Replication Instance", "sub": "EC2 기반"}, {"name": "Target DB", "sub": ""}],
    steps: [{"active": [0, 1], "text": "Replication Instance가 소스에서 읽습니다"}, {"active": [1], "text": "변환 작업의 CPU·메모리를 이 인스턴스가 씁니다"}, {"active": [1, 2], "text": "변환한 데이터를 대상에 적재합니다. 양쪽 모두 네트워크로 연결되어야 합니다"}],
  },
  "w6d3-3-sap-c02": {
    nodes: [{"name": "Full Load", "sub": "전체 복사"}, {"name": "CDC", "sub": "변경 적용"}, {"name": "Lag < 1초", "sub": "따라잡음"}, {"name": "Cutover", "sub": "앱 전환"}],
    steps: [{"active": [0], "text": "원본은 계속 운영하면서 전체를 복사합니다"}, {"active": [1], "text": "복사 중 쌓인 변경분을 적용합니다"}, {"active": [2], "text": "CDC Lag이 허용 RPO 이하가 되면 준비 완료입니다"}, {"active": [3], "text": "짧게 멈추고 앱을 새 DB로 전환합니다"}],
  },
  "w6d4-1-sap-c02": {
    nodes: [{"name": "실행 중인 앱", "sub": "Java / .NET IIS"}, {"name": "분석", "sub": "A2C analyze"}, {"name": "컨테이너화", "sub": "Docker 이미지"}, {"name": "배포", "sub": "ECS / EKS"}],
    steps: [{"active": [0, 1], "text": "소스 코드 없이 실행 중인 앱을 분석합니다"}, {"active": [1, 2], "text": "Dockerfile과 이미지를 생성합니다"}, {"active": [2, 3], "text": "ECR에 올리고 ECS나 EKS에 배포합니다"}],
  },
  "w6d4-4-sap-c02": {
    nodes: [{"name": "Discovery", "sub": ""}, {"name": "Not Ready", "sub": ""}, {"name": "Ready", "sub": ""}, {"name": "Testing", "sub": ""}, {"name": "Cutover Complete", "sub": ""}],
    steps: [{"active": [0], "text": "ADS로 서버를 발견합니다"}, {"active": [1, 2], "text": "준비 상태를 서버·앱별로 갱신합니다"}, {"active": [3], "text": "테스트 단계입니다"}, {"active": [4], "text": "컷오버가 끝나면 통합 대시보드에 반영됩니다"}],
  },
  "w6d4-7-sap-c02": {
    nodes: [{"name": "사용자", "sub": ""}, {"name": "Proxy", "sub": "Refactor Spaces"}, {"name": "모놀리식", "sub": "기존"}, {"name": "신규 서비스", "sub": "점진 추가"}],
    steps: [{"active": [0, 1, 2], "text": "모든 요청이 프록시를 거쳐 기존 모놀리식으로 갑니다"}, {"active": [1, 3], "text": "기능을 하나씩 새 서비스로 만들고 경로를 돌립니다"}, {"active": [1, 3], "text": "모놀리식이 비워지면 제거합니다"}],
  },
  "w6d5-7-sap-c02": {
    nodes: [{"name": "ADS", "sub": "발견"}, {"name": "Migration Evaluator", "sub": "TCO"}, {"name": "MAP", "sub": "자금·계획"}, {"name": "MGN / DMS", "sub": "실행"}, {"name": "Migration Hub", "sub": "추적"}],
    steps: [{"active": [0, 1], "text": "ADS로 기술 인벤토리, Evaluator로 TCO를 구합니다"}, {"active": [2], "text": "MAP로 자금과 전문가를 확보합니다"}, {"active": [3], "text": "MGN과 DMS로 서버와 DB를 옮깁니다"}, {"active": [4], "text": "Migration Hub에서 진행률을 통합 추적합니다"}],
  },
  "w7d1-3-sap-c02": {
    nodes: [{"name": "Cluster", "sub": ""}, {"name": "Service", "sub": "원하는 개수 유지"}, {"name": "Task", "sub": "실행 단위"}, {"name": "Task Definition", "sub": "이미지·CPU·Role"}],
    steps: [{"active": [0, 1], "text": "Cluster 안에 Service를 만듭니다"}, {"active": [1, 2], "text": "Service가 Task 개수를 유지합니다"}, {"active": [2, 3], "text": "Task는 Task Definition(JSON)을 따라 실행됩니다"}],
  },
  "w7d2-2-sap-c02": {
    nodes: [{"name": "Pod", "sub": ""}, {"name": "ServiceAccount", "sub": "IAM Role 주석"}, {"name": "OIDC Provider", "sub": "클러스터별"}, {"name": "STS", "sub": "AssumeRoleWithWebIdentity"}, {"name": "AWS 서비스", "sub": "S3/DynamoDB"}],
    steps: [{"active": [0, 1], "text": "Pod이 ServiceAccount 토큰을 받습니다"}, {"active": [1, 2], "text": "OIDC Provider가 토큰을 서명으로 증명합니다"}, {"active": [2, 3], "text": "STS가 토큰을 검증하고 임시 자격 증명을 발급합니다"}, {"active": [0, 4], "text": "Pod이 해당 Role 권한만으로 서비스를 호출합니다"}],
  },
  "w7d2-6-sap-c02": {
    nodes: [{"name": "컨트롤 플레인", "sub": "한 마이너씩"}, {"name": "Addon", "sub": "호환 버전"}, {"name": "노드 그룹", "sub": "CP보다 새 버전 불가"}, {"name": "검증", "sub": ""}],
    steps: [{"active": [0], "text": "컨트롤 플레인을 한 마이너 버전만 올립니다 (1.27 → 1.28)"}, {"active": [1], "text": "Addon을 호환 버전으로 갱신합니다"}, {"active": [2], "text": "노드 그룹을 따라 올립니다. 노드는 컨트롤 플레인보다 새 버전일 수 없고, 허용된 버전 차이 안에 둡니다"}, {"active": [3], "text": "검증 후 다음 마이너로 반복합니다"}],
  },
  "w7d3-3-sap-c02": {
    nodes: [{"name": "Fargate Spot Task", "sub": ""}, {"name": "용량 회수", "sub": "AWS"}, {"name": "SIGTERM", "sub": "2분 전"}, {"name": "종료", "sub": ""}],
    steps: [{"active": [0], "text": "약 70% 저렴하게 실행합니다"}, {"active": [1], "text": "AWS가 용량을 회수하기로 합니다"}, {"active": [2], "text": "2분 전에 SIGTERM으로 알립니다. 정리 작업을 마칩니다"}, {"active": [3], "text": "종료됩니다. 중단 허용 작업에만 맞습니다"}],
  },
  "w7d3-6-sap-c02": {
    nodes: [{"name": "x86 On-Demand", "sub": "~$200"}, {"name": "+ Graviton", "sub": "~$160"}, {"name": "+ Compute SP", "sub": "~$108"}, {"name": "+ Spot 일부", "sub": "~$60"}],
    steps: [{"active": [0], "text": "기준선은 월 약 $200입니다"}, {"active": [0, 1], "text": "Graviton으로 약 20%를 줄입니다"}, {"active": [1, 2], "text": "Compute SP 1년 약정으로 더 줄입니다"}, {"active": [2, 3], "text": "base=2는 안정 용량, 나머지는 Spot으로 합쳐 약 70%를 절감합니다"}],
  },
  "w7d4-4-sap-c02": {
    nodes: [{"name": "서비스 A", "sub": "클라이언트"}, {"name": "Envoy 사이드카", "sub": "자동 주입"}, {"name": "Cloud Map", "sub": "디스커버리"}, {"name": "서비스 B", "sub": ""}],
    steps: [{"active": [0, 1], "text": "A가 http://서비스이름 으로 호출하면 사이드카가 받습니다"}, {"active": [1, 2], "text": "사이드카가 Cloud Map 기반으로 대상을 찾습니다"}, {"active": [1, 3], "text": "클라이언트 사이드 로드 밸런싱으로 B에 전달합니다. 재시도·메트릭도 사이드카가 맡습니다"}],
  },
  "w7d4-6-sap-c02": {
    nodes: [{"name": "클라이언트", "sub": "인증서"}, {"name": "ACM Private CA", "sub": "발급"}, {"name": "서버", "sub": "인증서"}],
    steps: [{"active": [0, 2], "text": "일반 TLS는 서버만 인증서를 제시합니다"}, {"active": [1], "text": "ACM Private CA가 양쪽에 인증서를 발급합니다"}, {"active": [0, 2], "text": "mTLS는 서버와 클라이언트가 서로 검증합니다. Zero Trust의 핵심입니다"}],
  },
  "w7d4-11-sap-c02": {
    nodes: [{"name": "서비스 네트워크", "sub": "논리 경계"}, {"name": "VPC 연결", "sub": "다른 계정도 가능"}, {"name": "서비스", "sub": "리스너·규칙·대상"}, {"name": "인증 정책", "sub": "IAM 기반"}],
    steps: [{"active": [0], "text": "서비스 네트워크가 경계를 만듭니다"}, {"active": [0, 1], "text": "VPC를 연결하면 그 VPC의 클라이언트가 서비스를 호출합니다"}, {"active": [2], "text": "EC2·ECS·EKS·Lambda 대상을 서비스로 묶습니다"}, {"active": [3], "text": "서비스나 네트워크 단위로 접근을 제어합니다"}],
  },
  "w8d1-1-sap-c02": {
    nodes: [{"name": "함수 코드", "sub": ""}, {"name": "micro VM", "sub": "Firecracker"}, {"name": "KVM", "sub": "하드웨어 격리"}, {"name": "호스트", "sub": "멀티테넌트"}],
    steps: [{"active": [0, 1], "text": "각 함수 인스턴스는 자기 micro VM에서 실행됩니다"}, {"active": [1, 2], "text": "컨테이너(cgroups)보다 강한 하드웨어 수준 격리를 씁니다"}, {"active": [2, 3], "text": "같은 호스트의 다른 고객과도 격리됩니다"}],
  },
  "w8d1-3-sap-c02": {
    nodes: [{"name": "AWS 측", "sub": "다운로드·Slot·런타임 100~600ms"}, {"name": "Init", "sub": "라이브러리 로딩"}, {"name": "Handler", "sub": "첫 호출"}],
    steps: [{"active": [0], "text": "코드 다운로드, 슬롯 할당, 런타임 부팅은 AWS 몫입니다"}, {"active": [1], "text": "Init 단계의 라이브러리·연결 초기화가 시간을 더합니다"}, {"active": [2], "text": "SnapStart는 Init 결과의 스냅샷을 복원해 이 구간을 줄입니다. 대신 init의 UUID 같은 값이 공유되는 점에 주의합니다"}],
  },
  "w8d2-1-sap-c02": {
    nodes: [{"name": "결제", "sub": ""}, {"name": "재고", "sub": ""}, {"name": "배송 실패", "sub": "보상 시작"}, {"name": "재고 복구", "sub": ""}, {"name": "결제 취소", "sub": ""}],
    steps: [{"active": [0, 1], "text": "결제와 재고가 차례로 성공합니다"}, {"active": [2], "text": "배송 단계에서 실패합니다"}, {"active": [3], "text": "재고 차감을 되돌리는 보상을 실행합니다"}, {"active": [4], "text": "결제를 취소하는 보상으로 마무리합니다. 분산에서는 롤백 대신 Saga 보상을 씁니다"}],
  },
  "w8d2-5-sap-c02": {
    nodes: [{"name": "Task 실패", "sub": ""}, {"name": "Retry", "sub": "같은 state 재실행"}, {"name": "Catch", "sub": "다른 state로 분기"}, {"name": "보상·종료", "sub": ""}],
    steps: [{"active": [0], "text": "Task가 에러를 냅니다"}, {"active": [1], "text": "먼저 Retry가 간격을 늘리며 재실행합니다"}, {"active": [2], "text": "재시도를 소진하면 Catch가 에러를 잡아 다른 state로 보냅니다"}, {"active": [3], "text": "보상 단계나 Fail로 이어집니다"}],
  },
  "w8d3-3-sap-c02": {
    nodes: [{"name": "이벤트 발행", "sub": ""}, {"name": "Bus", "sub": ""}, {"name": "Rule", "sub": "패턴 매칭"}, {"name": "Target", "sub": "최대 5개"}],
    steps: [{"active": [0, 1], "text": "발행자가 Bus에 이벤트를 넣습니다"}, {"active": [1, 2], "text": "Rule이 source·detail-type·필드 조건으로 매칭합니다"}, {"active": [2, 3], "text": "매칭되면 Target으로 보냅니다. 한 Rule에 최대 5개이며 더 필요하면 Step Functions를 씁니다"}],
  },
  "w8d3-4-sap-c02": {
    nodes: [{"name": "Source", "sub": "SQS·Kinesis·DDB Streams"}, {"name": "Filter", "sub": ""}, {"name": "Enrich", "sub": "Lambda·API"}, {"name": "Target", "sub": "Step Functions 등"}],
    steps: [{"active": [0], "text": "큐나 스트림에서 이벤트를 읽습니다"}, {"active": [1], "text": "필터로 필요한 이벤트만 남깁니다"}, {"active": [2], "text": "선택적으로 Lambda나 API로 데이터를 보강합니다"}, {"active": [3], "text": "대상으로 보냅니다. 코드 없이 1:1로 연결합니다"}],
  },
  "w8d4-5-sap-c02": {
    nodes: [{"name": "Publisher", "sub": ""}, {"name": "SNS Topic", "sub": ""}, {"name": "SQS 큐 A", "sub": "트랜스코딩"}, {"name": "SQS 큐 B", "sub": "썸네일"}, {"name": "SQS 큐 C", "sub": "알림"}],
    steps: [{"active": [0, 1], "text": "비디오 업로드 이벤트를 SNS에 한 번 발행합니다"}, {"active": [1, 2, 3, 4], "text": "Topic이 모든 SQS 큐로 동시에 전달합니다"}, {"active": [2, 3, 4], "text": "각 소비자가 자기 속도로 처리하므로 느린 소비자가 발행자를 막지 않습니다"}],
  },
  "w8d4-10-sap-c02": {
    nodes: [{"name": "AppSync", "sub": "클라이언트"}, {"name": "DynamoDB", "sub": "source of truth"}, {"name": "DDB Streams", "sub": ""}, {"name": "EventBridge", "sub": "분배"}, {"name": "SNS/Kinesis/Step Functions", "sub": ""}],
    steps: [{"active": [0, 1], "text": "클라이언트가 AppSync로 데이터를 씁니다"}, {"active": [1, 2], "text": "DynamoDB 변경이 Streams로 나옵니다"}, {"active": [2, 3], "text": "Pipes나 EventBridge가 이벤트를 받아 분배합니다"}, {"active": [3, 4], "text": "알맞은 대상(Step Functions, SNS, Kinesis)으로 전달합니다"}],
  },
  "w9d1-2-sap-c02": {
    nodes: [{"name": "Raw / Bronze", "sub": "원본 그대로"}, {"name": "Curated / Silver", "sub": "Parquet + 파티션"}, {"name": "Trusted / Gold", "sub": "검증·집계"}, {"name": "소비자", "sub": "BI·ML"}],
    steps: [{"active": [0], "text": "Firehose 로그, RDS export 같은 원본을 변환 없이 받습니다"}, {"active": [1], "text": "정제하고 Parquet과 파티션으로 바꿉니다"}, {"active": [2], "text": "품질을 검증한 신뢰 계층입니다"}, {"active": [3], "text": "분석가와 BI는 Curated 이상을 씁니다. Raw에 직접 쿼리하지 않습니다"}],
  },
  "w9d1-4-sap-c02": {
    nodes: [{"name": "쿼리", "sub": ""}, {"name": "Glue Catalog", "sub": "파티션 메타데이터"}, {"name": "S3 prefix", "sub": "year=/month=/day="}],
    steps: [{"active": [0, 1], "text": "쿼리가 파티션 조건을 Catalog에서 조회합니다"}, {"active": [1, 2], "text": "파티션이 수만 개면 메타데이터 조회가 병목입니다"}, {"active": [0, 2], "text": "Partition Projection은 규칙으로 계산해 Catalog 조회를 건너뜁니다"}],
  },
  "w9d1-7-sap-c02": {
    nodes: [{"name": "Day 1 실행", "sub": "신규 파일 처리"}, {"name": "Bookmark 저장", "sub": "처리 위치 기록"}, {"name": "Day 2 실행", "sub": "신규분만"}],
    steps: [{"active": [0], "text": "첫 실행은 쌓인 데이터를 처리합니다"}, {"active": [1], "text": "Job Bookmark가 처리한 위치를 기록합니다"}, {"active": [2], "text": "다음 실행은 새로 쌓인 데이터만 읽어 증분 처리합니다"}],
  },
  "w9d2-1-sap-c02": {
    nodes: [{"name": "리더 노드", "sub": "쿼리 계획"}, {"name": "컴퓨트 노드 1", "sub": "슬라이스"}, {"name": "컴퓨트 노드 2", "sub": "슬라이스"}, {"name": "결과 취합", "sub": ""}],
    steps: [{"active": [0], "text": "리더 노드가 쿼리를 계획하고 나눕니다"}, {"active": [1, 2], "text": "컴퓨트 노드의 슬라이스가 각자 데이터 조각을 병렬로 처리합니다"}, {"active": [0, 3], "text": "리더가 부분 결과를 합쳐 반환합니다"}],
  },
  "w9d2-4-sap-c02": {
    nodes: [{"name": "컴퓨트", "sub": "노드"}, {"name": "로컬 SSD 캐시", "sub": "핫 데이터"}, {"name": "RMS", "sub": "S3 기반 스토리지"}],
    steps: [{"active": [0, 2], "text": "데이터는 RMS(S3 기반)에 영속 저장됩니다"}, {"active": [0, 1], "text": "자주 쓰는 블록만 로컬 SSD 캐시에 둡니다"}, {"active": [0], "text": "컴퓨트와 스토리지를 따로 늘립니다. 데이터만 늘 때 노드를 안 사도 됩니다"}],
  },
  "w9d2-6-sap-c02": {
    nodes: [{"name": "Redshift", "sub": "리더"}, {"name": "Spectrum 레이어", "sub": "S3 스캔·필터·집계"}, {"name": "S3", "sub": "Parquet 등"}],
    steps: [{"active": [0], "text": "COPY 없이 외부 테이블을 SQL로 조회합니다"}, {"active": [1, 2], "text": "Spectrum 레이어가 S3를 스캔하고 필터·집계를 맡습니다"}, {"active": [0, 1], "text": "줄어든 결과만 클러스터로 올라와 조인됩니다"}],
  },
  "w9d3-2-sap-c02": {
    nodes: [{"name": "Primary", "sub": "YARN·NameNode"}, {"name": "Core", "sub": "HDFS + 컴퓨트"}, {"name": "Task", "sub": "컴퓨트 전용"}],
    steps: [{"active": [0], "text": "Primary 노드가 클러스터와 잡 스케줄을 관리합니다"}, {"active": [1], "text": "Core 노드는 HDFS 데이터와 컴퓨트를 함께 갖습니다"}, {"active": [2], "text": "Task 노드는 데이터가 없는 컴퓨트 전용이라 Spot에 알맞습니다"}],
  },
  "w9d3-6-sap-c02": {
    nodes: [{"name": "수집", "sub": ""}, {"name": "저장", "sub": ""}, {"name": "처리", "sub": ""}, {"name": "적재", "sub": ""}, {"name": "분석", "sub": ""}],
    steps: [{"active": [0, 1], "text": "DAG가 순환 없는 순서로 단계를 연결합니다"}, {"active": [2], "text": "Operator로 EMR·Glue 같은 외부 시스템을 호출합니다"}, {"active": [3, 4], "text": "실패 시 재시도와 의존성 순서를 Airflow가 관리합니다"}],
  },
  "w9d4-2-sap-c02": {
    nodes: [{"name": "태그 부여", "sub": "sensitivity=PII"}, {"name": "정책", "sub": "태그 기준 권한"}, {"name": "새 테이블", "sub": "태그 자동 상속"}],
    steps: [{"active": [0], "text": "테이블·컬럼에 LF Tag를 붙입니다"}, {"active": [1], "text": "\"이 태그 값의 리소스는 이 역할이 읽는다\"로 한 번만 권한을 정의합니다"}, {"active": [2], "text": "새 테이블에 태그가 붙으면 권한이 자동 적용됩니다. 수천 개에도 확장됩니다"}],
  },
  "w9d4-3-sap-c02": {
    nodes: [{"name": "Producer 계정", "sub": "중앙 데이터 레이크"}, {"name": "AWS RAM", "sub": "리소스 공유"}, {"name": "Consumer 계정", "sub": "부서·자회사"}],
    steps: [{"active": [0], "text": "데이터는 한 계정에 모읍니다"}, {"active": [0, 1], "text": "Lake Formation 권한을 RAM으로 다른 계정에 공유합니다"}, {"active": [1, 2], "text": "Consumer는 복사 없이 Athena 등으로 조회합니다"}],
  },
  "w9d4-5-sap-c02": {
    nodes: [{"name": "Producer", "sub": ""}, {"name": "Topic", "sub": "논리 채널"}, {"name": "Partition", "sub": "병렬 단위"}, {"name": "Consumer Group", "sub": ""}],
    steps: [{"active": [0, 1], "text": "Producer가 Topic에 이벤트를 씁니다"}, {"active": [1, 2], "text": "Topic은 Partition으로 나뉘어 병렬 처리됩니다"}, {"active": [2, 3], "text": "Consumer Group이 파티션을 나눠 읽습니다. 파티션 안에서 순서가 보장됩니다"}],
  },
  "w9d4-9-sap-c02": {
    nodes: [{"name": "회사 A 데이터", "sub": "원본 비공유"}, {"name": "Clean Rooms", "sub": "분석 규칙"}, {"name": "회사 B 데이터", "sub": "원본 비공유"}, {"name": "결과", "sub": "집계만"}],
    steps: [{"active": [0, 2], "text": "각자 자기 데이터를 그대로 둡니다"}, {"active": [1], "text": "분석 규칙이 허용하는 쿼리 형태(집계만, 특정 컬럼 제외)를 강제합니다"}, {"active": [3], "text": "원본 행이 아닌 집계 결과만 공유됩니다"}],
  },
  "w9d5-1-sap-c02": {
    nodes: [{"name": "S3", "sub": "Parquet+파티션"}, {"name": "Glue Catalog", "sub": "중앙 허브"}, {"name": "Athena / Redshift Spectrum / EMR", "sub": "같은 파일을 질의"}, {"name": "Lake Formation", "sub": "권한"}],
    steps: [{"active": [0], "text": "데이터는 S3에 표준 포맷으로 한 번만 저장합니다"}, {"active": [0, 1], "text": "Glue Data Catalog가 스키마를 중앙에서 관리합니다"}, {"active": [1, 2], "text": "Athena·Spectrum·EMR이 같은 카탈로그와 파일을 공유합니다"}, {"active": [1, 3], "text": "Lake Formation이 카탈로그 위에서 행·열 단위 권한을 겁니다"}],
  },
  "w10d1-1-sap-c02": {
    nodes: [{"name": "데이터·피처", "sub": "Processing / Data Wrangler"}, {"name": "학습", "sub": "Training Job"}, {"name": "배포", "sub": "Endpoint"}, {"name": "모니터링", "sub": "Model Monitor"}],
    steps: [{"active": [0], "text": "피처를 만들고 정제합니다"}, {"active": [1], "text": "학습해 모델 아티팩트를 만듭니다"}, {"active": [2], "text": "엔드포인트로 서빙합니다"}, {"active": [3], "text": "데이터 드리프트를 감지하면 다시 학습합니다. 배포가 끝이 아닙니다"}],
  },
  "w10d1-4-sap-c02": {
    nodes: [{"name": "Spot 인스턴스", "sub": "최대 90% 할인"}, {"name": "체크포인트", "sub": "S3에 주기적 저장"}, {"name": "중단", "sub": "회수됨"}, {"name": "재개", "sub": "체크포인트부터"}],
    steps: [{"active": [0], "text": "Managed Spot Training이 Spot으로 학습합니다"}, {"active": [1], "text": "체크포인트를 S3에 저장해 둡니다"}, {"active": [2], "text": "Spot이 회수되면 학습이 중단됩니다"}, {"active": [3], "text": "새 인스턴스가 체크포인트부터 이어서 학습합니다"}],
  },
  "w10d2-2-sap-c02": {
    nodes: [{"name": "문서", "sub": "청킹"}, {"name": "임베딩", "sub": "벡터화"}, {"name": "벡터 DB", "sub": "유사도 검색"}, {"name": "LLM", "sub": "컨텍스트로 답변"}],
    steps: [{"active": [0, 1], "text": "문서를 청크로 나눠 임베딩 벡터로 바꿉니다 (색인)"}, {"active": [1, 2], "text": "질문도 벡터로 바꿔 가장 가까운 청크를 찾습니다"}, {"active": [2, 3], "text": "찾은 청크를 프롬프트에 넣어 LLM이 근거 있는 답을 만듭니다"}],
  },
  "w10d4-5-sap-c02": {
    nodes: [{"name": "Model Monitor", "sub": "드리프트 감지"}, {"name": "EventBridge", "sub": "알림"}, {"name": "Pipelines", "sub": "재학습"}, {"name": "Registry", "sub": "승인"}, {"name": "Endpoint", "sub": "재배포"}],
    steps: [{"active": [0], "text": "Model Monitor가 드리프트를 감지합니다"}, {"active": [0, 1], "text": "CloudWatch/EventBridge가 이벤트를 발생시킵니다"}, {"active": [2], "text": "SageMaker Pipelines가 재학습 DAG를 실행합니다"}, {"active": [3], "text": "평가를 통과한 모델이 Registry의 승인 게이트를 거칩니다"}, {"active": [4], "text": "승인되면 엔드포인트에 자동 배포됩니다. 자가 치유 루프입니다"}],
  },
  "w10d5-2-sap-c02": {
    nodes: [{"name": "이미 풀린 문제?", "sub": "Managed AI"}, {"name": "생성형?", "sub": "Bedrock"}, {"name": "커스텀 모델?", "sub": "SageMaker"}, {"name": "전체 통제?", "sub": "EC2"}],
    steps: [{"active": [0], "text": "OCR·음성·감정·번역이면 Managed AI 서비스를 씁니다"}, {"active": [1], "text": "생성·요약·RAG면 Bedrock을 씁니다"}, {"active": [2], "text": "자체 데이터로 학습해야 하면 SageMaker를 씁니다"}, {"active": [3], "text": "특수한 이유가 있을 때만 직접 구축합니다"}],
  },
  "w10d5-7-sap-c02": {
    nodes: [{"name": "Runtime", "sub": "격리된 서버리스 실행"}, {"name": "Memory", "sub": "단기·장기 기억"}, {"name": "Gateway", "sub": "도구 연결"}, {"name": "Identity", "sub": "자격 증명"}],
    steps: [{"active": [0], "text": "에이전트를 격리된 환경에서 서버리스로 실행합니다. 세션 상태는 휘발성입니다"}, {"active": [1], "text": "Memory는 한 대화의 단기 기억과 여러 세션이 공유하는 장기 기억을 나눠 제공합니다"}, {"active": [2], "text": "Gateway는 기존 API·Lambda·사내 시스템을 에이전트가 쓰는 도구로 등록합니다"}, {"active": [3], "text": "Identity는 누가 에이전트를 호출할 수 있는지와 에이전트가 쓸 외부 자격 증명을 다룹니다"}],
  },
  "w11d1-1-sap-c02": {
    nodes: [{"name": "앱", "sub": ""}, {"name": "KMS", "sub": "CMK, HSM 밖으로 안 나감"}, {"name": "DEK", "sub": "데이터 키"}, {"name": "암호화된 데이터 + 암호화된 DEK", "sub": ""}],
    steps: [{"active": [0, 1], "text": "앱이 GenerateDataKey를 호출합니다"}, {"active": [1, 2], "text": "KMS가 평문 DEK와 CMK로 암호화한 DEK를 돌려줍니다"}, {"active": [0, 2], "text": "앱은 평문 DEK로 큰 데이터를 빠르게 암호화하고 평문 키는 버립니다"}, {"active": [3], "text": "암호화된 데이터와 암호화된 DEK를 함께 저장합니다. 복호화할 때 KMS가 DEK를 풀어 줍니다"}],
  },
  "w11d1-3-sap-c02": {
    nodes: [{"name": "Key Policy", "sub": "기본, 필수"}, {"name": "IAM Policy", "sub": "Key Policy가 허용해야"}, {"name": "Grant", "sub": "임시 위임"}],
    steps: [{"active": [0], "text": "Key Policy가 없으면 아무 것도 되지 않습니다"}, {"active": [0, 1], "text": "Key Policy가 IAM 위임을 허용하면 IAM 정책도 유효합니다"}, {"active": [2], "text": "Grant는 서비스에 임시로 권한을 위임합니다"}],
  },
  "w11d1-5-sap-c02": {
    nodes: [{"name": "us-east-1", "sub": "Primary 키"}, {"name": "복제", "sub": "replicate-key"}, {"name": "ap-northeast-2", "sub": "Replica 키"}, {"name": "데이터", "sub": "재암호화 없이 복호화"}],
    steps: [{"active": [0], "text": "Primary 키를 만듭니다"}, {"active": [0, 1, 2], "text": "같은 키 머터리얼을 다른 리전에 복제합니다"}, {"active": [2, 3], "text": "암호화된 스냅샷을 DR 리전으로 복사해도 같은 키로 복호화됩니다"}],
  },
  "w11d2-5-sap-c02": {
    nodes: [{"name": "Macie / GuardDuty / Inspector", "sub": ""}, {"name": "Security Hub", "sub": "Finding 집계"}, {"name": "EventBridge", "sub": "규칙"}, {"name": "자동 대응", "sub": "Lambda·SSM"}],
    steps: [{"active": [0], "text": "각 서비스가 Finding을 냅니다"}, {"active": [1], "text": "Security Hub가 한곳에 모읍니다. 멀티 계정은 위임 관리자가 맡습니다"}, {"active": [2], "text": "EventBridge가 심각도·유형으로 매칭합니다"}, {"active": [3], "text": "Lambda나 SSM으로 격리·키 비활성화 같은 대응을 자동 실행합니다"}],
  },
  "w11d3-2-sap-c02": {
    nodes: [{"name": "Finding", "sub": "악성 IP와 통신"}, {"name": "데이터 수집", "sub": "Flow Logs·CloudTrail·EKS"}, {"name": "행동 그래프", "sub": "엔터티 관계"}, {"name": "원인 분석", "sub": "무슨 일이 있었나"}],
    steps: [{"active": [0], "text": "GuardDuty가 의심 Finding을 던집니다"}, {"active": [1], "text": "Detective가 로그를 자동 수집합니다"}, {"active": [2], "text": "IP·역할·인스턴스의 관계를 그래프로 연결합니다"}, {"active": [3], "text": "시간 순서로 사건의 인과를 추적합니다"}],
  },
  "w11d3-7-sap-c02": {
    nodes: [{"name": "여러 소스", "sub": "CloudTrail·VPC Flow·Route 53"}, {"name": "OCSF 정규화", "sub": "공통 스키마"}, {"name": "내 계정 S3", "sub": "Parquet"}, {"name": "구독자", "sub": "Athena·SIEM"}],
    steps: [{"active": [0], "text": "AWS·SaaS·온프레미스 로그를 수집합니다"}, {"active": [1], "text": "OCSF 공통 스키마로 정규화합니다"}, {"active": [2], "text": "내 계정의 S3에 Parquet로 저장합니다"}, {"active": [3], "text": "데이터 접근이나 쿼리 접근으로 구독자가 사용합니다"}],
  },
  "w11d4-2-sap-c02": {
    nodes: [{"name": "요청", "sub": "HTTP(S)"}, {"name": "Web ACL", "sub": ""}, {"name": "Rule", "sub": "Statement"}, {"name": "Action", "sub": "Allow/Block/Count/CAPTCHA"}],
    steps: [{"active": [0, 1], "text": "요청이 Web ACL에 도착합니다"}, {"active": [1, 2], "text": "Rule을 우선순위대로 평가합니다"}, {"active": [2, 3], "text": "매칭되면 Action을 실행합니다. 새 룰은 먼저 Count로 시험합니다"}],
  },
  "w11d4-4-sap-c02": {
    nodes: [{"name": "Organization", "sub": "정책 정의"}, {"name": "FMS", "sub": "자동 배포"}, {"name": "계정 500개", "sub": "모든 ALB에 WAF"}, {"name": "신규 계정", "sub": "자동 적용"}],
    steps: [{"active": [0], "text": "관리자가 정책을 한 번 정의합니다"}, {"active": [1, 2], "text": "전 계정·전 리전에 WAF 등을 자동 배포합니다"}, {"active": [3], "text": "새로 생긴 계정과 리소스에도 자동 적용합니다"}],
  },
  "w11d4-7-sap-c02": {
    nodes: [{"name": "사용자", "sub": ""}, {"name": "CloudFront + Shield", "sub": ""}, {"name": "WAF", "sub": ""}, {"name": "ALB", "sub": ""}, {"name": "Network Firewall / DNS Firewall", "sub": "VPC 내부"}],
    steps: [{"active": [0, 1], "text": "엣지에서 Shield가 L3/L4 DDoS를 흡수합니다"}, {"active": [1, 2], "text": "WAF가 L7 악성 요청을 거릅니다"}, {"active": [2, 3], "text": "정상 요청만 ALB로 전달됩니다"}, {"active": [4], "text": "VPC 안에서는 Network Firewall과 DNS Firewall이 내부·아웃바운드를 검사합니다"}],
  },
  "w11d5-1-sap-c02": {
    nodes: [{"name": "1 암호화", "sub": "KMS · CloudHSM"}, {"name": "2 탐지", "sub": "Macie · GuardDuty · Inspector"}, {"name": "3 통합 관제", "sub": "Security Hub · Detective · Audit Manager"}, {"name": "4 엣지 방어", "sub": "WAF · Shield · FMS"}],
    steps: [{"active": [0], "text": "데이터를 암호화하고 키를 통제합니다"}, {"active": [1], "text": "내용·행동·결함을 탐지합니다"}, {"active": [2], "text": "현재·과거·증명으로 모아 관제합니다"}, {"active": [3], "text": "엣지에서 DDoS와 웹 공격을 막습니다. 한 겹이 뚫려도 다음 겹이 막는 다층 방어입니다"}],
  },
  "w12d1-4-sap-c02": {
    nodes: [{"name": "Zonal RI", "sub": "가장 구체적"}, {"name": "Regional RI", "sub": ""}, {"name": "EC2 Instance SP", "sub": ""}, {"name": "Compute SP", "sub": "가장 넓음"}],
    steps: [{"active": [0], "text": "가장 구체적이고 좁은 약정부터 소진합니다"}, {"active": [1], "text": "다음으로 Regional RI가 적용됩니다"}, {"active": [2], "text": "그다음 EC2 Instance SP입니다"}, {"active": [3], "text": "마지막에 가장 넓은 Compute SP가 남은 사용량을 덮습니다"}],
  },
  "w12d2-4-sap-c02": {
    nodes: [{"name": "Compute Optimizer", "sub": "권고"}, {"name": "EventBridge", "sub": "주기"}, {"name": "Lambda / SSM", "sub": "stop→modify→start"}, {"name": "검증", "sub": "CloudWatch"}],
    steps: [{"active": [0], "text": "권고가 생성됩니다"}, {"active": [1], "text": "EventBridge가 정기적으로 작업을 시작합니다"}, {"active": [2], "text": "중단이 필요한 변경은 점검 창에서 Lambda/SSM이 수행합니다"}, {"active": [3], "text": "지표로 결과를 검증하고 문제가 있으면 되돌립니다"}],
  },
  "w12d3-3-sap-c02": {
    nodes: [{"name": "임계치 초과", "sub": "$5,000"}, {"name": "Budgets Action", "sub": "자동 실행"}, {"name": "IAM/SCP 적용", "sub": "새 EC2 시작 거부"}, {"name": "알림", "sub": "SNS"}],
    steps: [{"active": [0], "text": "개발 계정 월 비용이 임계치를 넘습니다"}, {"active": [1], "text": "Budgets Action이 자동으로 동작합니다"}, {"active": [2], "text": "IAM 정책이나 SCP를 붙여 새 EC2 시작을 막습니다"}, {"active": [3], "text": "동시에 SNS로 알립니다. CloudWatch Alarm만으로는 막을 수 없습니다"}],
  },
  "w12d4-2-sap-c02": {
    nodes: [{"name": "Standard", "sub": "생성"}, {"name": "IA", "sub": "30일"}, {"name": "Glacier", "sub": "90일"}, {"name": "삭제", "sub": "365일"}],
    steps: [{"active": [0], "text": "객체가 Standard에 생성됩니다"}, {"active": [1], "text": "N일 후 IA로 전환합니다"}, {"active": [2], "text": "M일 후 Glacier로 보냅니다"}, {"active": [3], "text": "K일 후 삭제합니다. 비현행 버전과 미완료 멀티파트 업로드도 함께 정리합니다"}],
  },
  "w12d4-4-sap-c02": {
    nodes: [{"name": "프라이빗 서브넷", "sub": ""}, {"name": "NAT Gateway", "sub": "시간당 + GB당 처리"}, {"name": "인터넷 / S3", "sub": ""}, {"name": "Gateway Endpoint", "sub": "무료 우회"}],
    steps: [{"active": [0, 1], "text": "프라이빗 리소스가 NAT Gateway를 거칩니다"}, {"active": [1, 2], "text": "시간당 요금과 처리한 GB 요금이 모두 붙어 이중 과금됩니다"}, {"active": [0, 3], "text": "S3·DynamoDB 트래픽은 Gateway Endpoint로 돌리면 NAT 처리 요금이 사라집니다"}],
  },
  "w12d4-8-sap-c02": {
    nodes: [{"name": "측정", "sub": ""}, {"name": "무료", "sub": "Gateway EP"}, {"name": "선별 유료", "sub": "Interface EP"}, {"name": "배치", "sub": ""}, {"name": "구조", "sub": "중앙 egress"}],
    steps: [{"active": [0], "text": "먼저 어디서 비용이 나는지 측정합니다"}, {"active": [1], "text": "위험이 가장 낮은 무료 Gateway Endpoint부터 적용합니다"}, {"active": [2], "text": "트래픽이 큰 서비스에만 Interface Endpoint를 씁니다"}, {"active": [3], "text": "워크로드를 같은 AZ·리전에 배치합니다"}, {"active": [4], "text": "마지막에 구조를 바꿉니다"}],
  },
  "w13d1-3-sap-c02": {
    nodes: [{"name": "워크로드 정의", "sub": ""}, {"name": "Lens 선택", "sub": ""}, {"name": "질문 답변", "sub": "기둥별"}, {"name": "Milestone", "sub": "시점 스냅샷"}, {"name": "개선 계획", "sub": "HRI 해소"}],
    steps: [{"active": [0], "text": "워크로드를 정의합니다"}, {"active": [1], "text": "기본 Lens에 도메인 Lens를 더합니다"}, {"active": [2], "text": "기둥별 질문에 답하면 고위험(HRI)이 식별됩니다"}, {"active": [3], "text": "Milestone으로 특정 시점 상태를 저장합니다"}, {"active": [4], "text": "개선하고 다시 측정해 추세를 비교합니다"}],
  },
  "w13d2-7-sap-c02": {
    nodes: [{"name": "무엇을 만드는가", "sub": "데이터 흐름도"}, {"name": "무엇이 잘못될 수 있나", "sub": "STRIDE"}, {"name": "어떻게 대응하나", "sub": "완화책"}, {"name": "잘했나", "sub": "검증"}],
    steps: [{"active": [0], "text": "데이터 흐름도로 시스템을 그립니다"}, {"active": [1], "text": "신뢰 경계마다 위협을 식별합니다"}, {"active": [2], "text": "위험이 큰 순서로 완화책을 정합니다"}, {"active": [3], "text": "구현 후 완화책이 작동하는지 검증합니다. 설계 단계에서 시작합니다"}],
  },
  "w13d3-2-sap-c02": {
    nodes: [{"name": "요청", "sub": ""}, {"name": "타임아웃", "sub": "재시도"}, {"name": "백오프 + 지터", "sub": "분산"}, {"name": "멱등 처리", "sub": "중복 무해"}],
    steps: [{"active": [0], "text": "요청을 보냅니다"}, {"active": [1], "text": "타임아웃이면 재시도합니다. 무작정 재시도하면 장애가 커집니다"}, {"active": [2], "text": "지수 백오프에 지터를 더해 재시도 폭주를 흩어 놓습니다"}, {"active": [3], "text": "멱등 키로 같은 요청을 여러 번 실행해도 결과가 한 번과 같게 합니다"}],
  },
  "w13d3-4-sap-c02": {
    nodes: [{"name": "브라우저/CloudFront", "sub": "엣지"}, {"name": "API Gateway 캐시", "sub": ""}, {"name": "ElastiCache / DAX", "sub": "애플리케이션"}, {"name": "DB", "sub": "원본"}],
    steps: [{"active": [0], "text": "가장 가까운 계층에서 응답하면 원본까지 가지 않습니다"}, {"active": [1], "text": "API 응답을 캐시합니다"}, {"active": [2], "text": "DynamoDB 읽기는 DAX, 일반 DB는 ElastiCache입니다"}, {"active": [3], "text": "캐시를 빗나간 요청만 원본에 닿습니다. 지역성 원리를 이용합니다"}],
  },
  "w13d5-3-sap-c02": {
    nodes: [{"name": "1차 리뷰", "sub": "HRI 도출"}, {"name": "개선 계획", "sub": "우선순위"}, {"name": "Milestone", "sub": "스냅샷"}, {"name": "재리뷰", "sub": "추세 비교"}],
    steps: [{"active": [0], "text": "분기마다 리뷰해 고위험(HRI)을 도출합니다"}, {"active": [1], "text": "위험이 큰 순서로 개선 계획을 세웁니다"}, {"active": [2], "text": "개선 후 Milestone을 저장합니다"}, {"active": [3], "text": "다음 리뷰에서 HRI 감소 추세를 비교합니다"}],
  },
  "w14d1-1-sap-c02": {
    nodes: [{"name": "장애 발생", "sub": ""}, {"name": "RPO", "sub": "손실 허용 데이터량"}, {"name": "RTO", "sub": "복구까지 허용 시간"}, {"name": "복구 완료", "sub": ""}],
    steps: [{"active": [0], "text": "장애가 납니다"}, {"active": [1], "text": "RPO: 마지막 복구 지점 이후 잃어도 되는 데이터의 시간입니다"}, {"active": [2], "text": "RTO: 서비스가 멈춰 있어도 되는 시간입니다"}, {"active": [3], "text": "둘 다 IT가 임의로 정하지 않고 BIA(업무 영향 분석)가 정합니다"}],
  },
  "w14d1-5-sap-c02": {
    nodes: [{"name": "Health Check", "sub": ""}, {"name": "Failover 레코드", "sub": ""}, {"name": "DNS TTL", "sub": ""}, {"name": "DR 리전", "sub": ""}],
    steps: [{"active": [0], "text": "Health Check가 Primary 장애를 감지합니다"}, {"active": [1], "text": "Failover 레코드가 Secondary로 응답을 바꿉니다"}, {"active": [2], "text": "클라이언트 캐시의 TTL이 지나야 새 응답을 받습니다"}, {"active": [3], "text": "TTL을 낮춰 두면 전환이 빨라집니다"}],
  },
  "w14d2-1-sap-c02": {
    nodes: [{"name": "Backup Plan", "sub": "일정·보존·복사"}, {"name": "Backup Vault", "sub": "KMS 암호화 저장소"}, {"name": "Recovery Point", "sub": "백업 산출물"}, {"name": "Backup Policy", "sub": "Org 전체 배포"}],
    steps: [{"active": [0], "text": "Backup Plan이 일정과 보존, 복사 규칙을 정의합니다"}, {"active": [0, 1], "text": "태그로 선택한 리소스를 Vault에 백업합니다"}, {"active": [1, 2], "text": "결과물이 Recovery Point로 저장됩니다"}, {"active": [3], "text": "Organizations Backup Policy가 모든 계정에 Plan을 배포합니다"}],
  },
  "w14d3-1-sap-c02": {
    nodes: [{"name": "워크로드 등록", "sub": "스택·Terraform·RG"}, {"name": "복원력 정책", "sub": "RTO/RPO 목표"}, {"name": "평가", "sub": "예상 RTO/RPO"}, {"name": "권고", "sub": "격차 해소"}],
    steps: [{"active": [0], "text": "CloudFormation 스택 등 워크로드를 등록합니다"}, {"active": [1], "text": "목표 RTO/RPO를 정책으로 정의합니다"}, {"active": [2], "text": "현재 구성으로 달성 가능한 RTO/RPO를 평가합니다"}, {"active": [3], "text": "격차가 있으면 권고하고 CI/CD에서 반복 평가합니다"}],
  },
  "w14d3-3-sap-c02": {
    nodes: [{"name": "실험 시작", "sub": ""}, {"name": "CloudWatch Alarm", "sub": "임계값 감시"}, {"name": "Stop Condition", "sub": "알람 발동"}, {"name": "실험 중단", "sub": "롤백"}],
    steps: [{"active": [0], "text": "FIS 실험이 장애를 주입합니다"}, {"active": [1], "text": "연결된 CloudWatch Alarm이 사용자 영향을 감시합니다"}, {"active": [2], "text": "알람이 발동하면 Stop Condition이 작동합니다"}, {"active": [3], "text": "실험을 즉시 중단해 의도적 장애가 진짜 사고가 되지 않게 합니다"}],
  },
  "w14d3-5-sap-c02": {
    nodes: [{"name": "Health Check", "sub": "자동 감지"}, {"name": "Routing Control", "sub": "수동 ON/OFF"}, {"name": "Safety Rule", "sub": "안전장치"}, {"name": "Active-Active", "sub": "양쪽"}],
    steps: [{"active": [0], "text": "자동 Health Check는 빠르지만 오탐 위험이 있습니다"}, {"active": [1], "text": "Routing Control은 자동 감지와 분리된 명시적 토글입니다"}, {"active": [2], "text": "Safety Rule이 둘 다 꺼지는 사고를 막습니다"}, {"active": [3], "text": "미션 크리티컬 Active-Active에서 운영자가 의도적으로 전환합니다"}],
  },
  "w14d4-3-sap-c02": {
    nodes: [{"name": "Writer", "sub": "컴퓨트"}, {"name": "스토리지 볼륨", "sub": "3 AZ 6 사본"}, {"name": "Reader 최대 15", "sub": "같은 볼륨"}, {"name": "Global DB", "sub": "리전 간 스토리지 복제"}],
    steps: [{"active": [0, 1], "text": "Writer는 데이터 페이지가 아니라 redo 로그를 스토리지로 보냅니다"}, {"active": [1], "text": "스토리지가 3 AZ에 6 사본을 유지합니다"}, {"active": [1, 2], "text": "Reader는 같은 볼륨을 읽으므로 복제 지연이 거의 없습니다"}, {"active": [1, 3], "text": "Global Database는 스토리지 계층에서 리전 간 복제하고 지연은 보통 1초 미만입니다"}],
  },
  "w14d4-4-sap-c02": {
    nodes: [{"name": "리전 A 쓰기", "sub": ""}, {"name": "리전 B 쓰기", "sub": ""}, {"name": "복제", "sub": "양방향"}, {"name": "충돌 해결", "sub": "last-writer-wins"}],
    steps: [{"active": [0, 1], "text": "모든 리전이 쓰기를 받습니다"}, {"active": [2], "text": "변경이 리전 간 비동기로 복제됩니다"}, {"active": [3], "text": "같은 항목을 동시에 쓰면 마지막 쓰기가 이깁니다. 진짜 Active-Active입니다"}],
  },
  "w15d1-1-sap-c02": {
    nodes: [{"name": "Organizations", "sub": ""}, {"name": "OU", "sub": "Prod / Dev"}, {"name": "SCP", "sub": "상한 필터"}, {"name": "계정", "sub": "격리 단위"}],
    steps: [{"active": [0], "text": "Organizations로 계정을 묶습니다"}, {"active": [1], "text": "OU별로 환경을 나눕니다"}, {"active": [2], "text": "SCP가 OU의 권한 상한을 정합니다. 관리 계정에는 적용되지 않습니다"}, {"active": [3], "text": "계정 경계가 가장 강한 격리 단위입니다"}],
  },
  "w15d1-4-sap-c02": {
    nodes: [{"name": "온프레", "sub": "SAP/Oracle"}, {"name": "DX 2개", "sub": "서로 다른 로케이션"}, {"name": "Direct Connect Gateway", "sub": ""}, {"name": "TGW", "sub": "리전별 VPC"}],
    steps: [{"active": [0, 1], "text": "온프레에서 서로 다른 DX 로케이션으로 이중 연결합니다"}, {"active": [1, 2], "text": "Direct Connect Gateway가 여러 리전을 한 번에 잇습니다"}, {"active": [2, 3], "text": "리전별 TGW가 여러 VPC를 허브로 묶습니다"}, {"active": [0, 3], "text": "BGP 경로 우선순위로 평시 경로와 장애 경로를 정합니다"}],
  },
  "w15d2-3-sap-c02": {
    nodes: [{"name": "트래픽 100배", "sub": ""}, {"name": "Lambda", "sub": "동시성 한도"}, {"name": "하류 DB", "sub": "연결 한도"}, {"name": "보호 장치", "sub": "큐·RDS Proxy"}],
    steps: [{"active": [0], "text": "마케팅 캠페인으로 트래픽이 급증합니다"}, {"active": [1], "text": "Lambda는 요청마다 실행 환경을 띄워 동시성이 늘고 콜드 스타트가 겹칩니다"}, {"active": [2], "text": "하류 DB가 그 동시성을 못 견디는 것이 흔한 실수입니다"}, {"active": [3], "text": "SQS로 완충하고 RDS Proxy나 DynamoDB로 하류를 보호합니다"}],
  },
  "w15d3-1-sap-c02": {
    nodes: [{"name": "인터넷", "sub": ""}, {"name": "WAF/ALB", "sub": "DMZ"}, {"name": "앱 계층", "sub": "일반 계정"}, {"name": "CDE", "sub": "카드 데이터, 별도 OU/계정"}],
    steps: [{"active": [0, 1], "text": "공개 구간은 WAF와 ALB로 보호합니다"}, {"active": [1, 2], "text": "앱 계층은 일반 워크로드 계정에 둡니다"}, {"active": [2, 3], "text": "카드 데이터 환경(CDE)은 별도 OU·계정으로 세그먼테이션합니다"}, {"active": [3], "text": "범위가 작을수록 PCI 감사 대상이 줄고 폭발 반경도 작아집니다"}],
  },
  "w15d3-3-sap-c02": {
    nodes: [{"name": "워크로드 VPC", "sub": ""}, {"name": "TGW", "sub": ""}, {"name": "Inspection VPC", "sub": "Network Firewall"}, {"name": "인터넷/온프레", "sub": ""}],
    steps: [{"active": [0, 1], "text": "모든 VPC의 트래픽이 Transit Gateway로 모입니다"}, {"active": [1, 2], "text": "TGW 라우팅으로 Inspection VPC를 반드시 거칩니다"}, {"active": [2], "text": "Network Firewall이 Suricata 룰로 IDS/IPS 검사를 합니다"}, {"active": [2, 3], "text": "검사를 통과한 트래픽만 나갑니다"}],
  },
  "w15d4-1-sap-c02": {
    nodes: [{"name": "원본 영상", "sub": ""}, {"name": "인코딩", "sub": "여러 화질 240p~4K"}, {"name": "세그먼트 + 매니페스트", "sub": "HLS/DASH"}, {"name": "플레이어", "sub": "대역폭에 따라 전환"}],
    steps: [{"active": [0, 1], "text": "같은 영상을 여러 화질로 미리 인코딩합니다"}, {"active": [1, 2], "text": "짧은 세그먼트로 자르고 목록(매니페스트)을 만듭니다. 평범한 HTTP라 CDN에 올릴 수 있습니다"}, {"active": [2, 3], "text": "플레이어가 네트워크 상태에 맞춰 화질을 바꿉니다. 이것이 ABR입니다"}],
  },
  "w15d4-5-sap-c02": {
    nodes: [{"name": "시청 이벤트", "sub": "Kinesis"}, {"name": "실시간 갱신", "sub": "Personalize"}, {"name": "추천 API", "sub": ""}, {"name": "시청자", "sub": ""}],
    steps: [{"active": [0], "text": "시청 이벤트를 Kinesis Data Streams로 수집합니다"}, {"active": [1], "text": "Personalize가 이벤트로 추천을 즉시 갱신합니다"}, {"active": [2, 3], "text": "API가 개인화 추천을 반환합니다. 배치 추천도 지원합니다"}],
  },
  "w16d1-1-sap-c02": {
    nodes: [{"name": "Organizations", "sub": ""}, {"name": "Control Tower", "sub": "가드레일"}, {"name": "Identity Center", "sub": "SSO"}, {"name": "SCP", "sub": "권한 상한"}],
    steps: [{"active": [0], "text": "계정은 가장 강한 격리 경계입니다"}, {"active": [1], "text": "Control Tower와 Account Factory로 신규 계정에 베이스라인을 자동 적용합니다"}, {"active": [2], "text": "IAM Identity Center로 Okta 등과 SSO하고 부서별 권한을 줍니다"}, {"active": [3], "text": "SCP는 관리 계정에는 적용되지 않습니다"}],
  },
  "w16d3-3-sap-c02": {
    nodes: [{"name": "모놀리스", "sub": ""}, {"name": "프록시/파사드", "sub": "Strangler"}, {"name": "새 서비스", "sub": "점진 추가"}, {"name": "분리된 DB", "sub": "공유 DB 분해"}],
    steps: [{"active": [0], "text": "빅뱅 재작성은 고위험입니다"}, {"active": [1], "text": "앞단에 프록시를 두고 요청을 나눕니다"}, {"active": [2], "text": "기능을 하나씩 새 서비스로 옮깁니다"}, {"active": [3], "text": "어려운 부분은 공유 데이터베이스 분해입니다"}],
  },
  "w16d5-2-sap-c02": {
    nodes: [{"name": "시험 전 1주", "sub": "핵심 키워드 순회"}, {"name": "시험 전 1일", "sub": "가볍게 정리"}, {"name": "1차 패스", "sub": "쉬운 문제"}, {"name": "2차 패스", "sub": "표시한 문제"}],
    steps: [{"active": [0], "text": "각 day의 정리 키워드를 빠르게 훑고 약점 도메인 시나리오를 집중합니다"}, {"active": [1], "text": "새 내용을 늘리지 않고 정리합니다"}, {"active": [2], "text": "확신 있는 문제부터 풀어 시간을 확보합니다"}, {"active": [3], "text": "남은 시간에 어려운 문제를 풉니다. 지문의 노이즈를 걸러 냅니다"}],
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d1-3-sap-c02": {
    boxes: [{"name": "과잉 설계", "sub": "요구보다 큼"}, {"name": "과소 설계", "sub": "요구에 못 미침"}, {"name": "자체 구현", "sub": "운영 부담 증가"}, {"name": "잘못된 조합", "sub": "직접 통합 안 됨"}],
    options: [{"label": "100명 사내 인트라넷을 Multi-Region Active-Active로", "on": [0], "note": "요구사항에 비해 과합니다"}, {"label": "글로벌 100만 사용자 SaaS를 단일 AZ에", "on": [1], "note": "가용성·확장성을 깎는 표현은 함정입니다"}, {"label": "Lambda로 SCP 효과를 흉내", "on": [2], "note": "관리형 기능이 있으면 직접 만든 답은 오답입니다"}, {"label": "DynamoDB Stream을 SQS Standard로 직접 연결", "on": [3], "note": "직접 통합되지 않아 Lambda 등을 거쳐야 합니다"}],
  },
  "w1d2-2-sap-c02": {
    boxes: [{"name": "AssumeRole", "sub": "IAM 주체"}, {"name": "AssumeRoleWithSAML", "sub": "SAML IdP"}, {"name": "AssumeRoleWithWebIdentity", "sub": "OIDC"}, {"name": "GetSessionToken", "sub": "IAM User + MFA"}],
    options: [{"label": "다른 계정의 Role 사용", "on": [0], "note": "크로스 계정 접근의 기본 API입니다"}, {"label": "AD FS·Okta 직원 SSO", "on": [1], "note": "엔터프라이즈 SAML 연합입니다"}, {"label": "GitHub Actions 배포", "on": [2], "note": "OIDC 토큰으로 장기 키 없이 받습니다"}, {"label": "MFA로 세션 강화", "on": [3], "note": "IAM User가 MFA를 붙여 임시 자격 증명을 받습니다"}],
  },
  "w1d2-4-sap-c02": {
    boxes: [{"name": "개발자 정책", "sub": "iam:CreateRole 허용"}, {"name": "DevBoundary", "sub": "권한의 상한"}, {"name": "새 Lambda Role", "sub": "개발자가 만든 Role"}, {"name": "IAM·Billing API", "sub": "경계 밖"}],
    options: [{"label": "Boundary를 붙여 Role 생성", "on": [0, 1, 2], "note": "개발자는 Role을 만들 수 있고 권한은 경계 안으로 제한됩니다"}, {"label": "Boundary 없이 Role 생성 시도", "on": [0, 3], "note": "조건(iam:PermissionsBoundary)이 맞지 않아 거부됩니다"}],
  },
  "w1d3-2-sap-c02": {
    boxes: [{"name": "NAT GW (AZ-a)", "sub": "AZ-a에만 존재"}, {"name": "NAT GW (AZ-b)", "sub": "AZ-b에만 존재"}, {"name": "프라이빗 서브넷 A", "sub": ""}, {"name": "프라이빗 서브넷 B", "sub": ""}],
    options: [{"label": "NAT를 AZ-a 하나만 둔다", "on": [0, 2, 3], "note": "두 서브넷이 모두 AZ-a에 기댑니다. AZ-a가 멈추면 B의 outbound도 끊깁니다"}, {"label": "AZ마다 NAT를 둔다", "on": [0, 1, 2, 3], "note": "한 AZ가 멈춰도 다른 AZ는 자기 NAT로 계속 나갑니다"}],
  },
  "w1d3-4-sap-c02": {
    boxes: [{"name": "Gateway Endpoint", "sub": "라우팅 테이블, 무료"}, {"name": "Interface Endpoint", "sub": "ENI + PrivateLink"}, {"name": "Gateway LB Endpoint", "sub": "보안 어플라이언스"}, {"name": "S3·DynamoDB", "sub": ""}],
    options: [{"label": "S3를 사설 경로로", "on": [0, 3], "note": "Gateway Endpoint는 S3와 DynamoDB만 지원하고 무료입니다"}, {"label": "SQS·SSM 등 100+ 서비스", "on": [1], "note": "Interface Endpoint는 시간당 요금이 있습니다"}, {"label": "방화벽 어플라이언스 삽입", "on": [2], "note": "GWLB 엔드포인트로 트래픽을 검사 장비에 보냅니다"}],
  },
  "w1d4-1-sap-c02": {
    boxes: [{"name": "Nitro Card for VPC", "sub": "네트워크(ENA)"}, {"name": "Nitro Card for EBS", "sub": "NVMe 스토리지"}, {"name": "Nitro Security Chip", "sub": "부팅 무결성"}, {"name": "Nitro Hypervisor", "sub": "KVM 변형"}],
    options: [{"label": "네트워크 I/O 처리", "on": [0], "note": "ENA·SR-IOV 카드가 맡아 호스트 CPU를 쓰지 않습니다"}, {"label": "EBS 볼륨 접근", "on": [1], "note": "NVMe 컨트롤러 카드가 EBS와 통신합니다"}, {"label": "부팅 무결성·Enclaves 기반", "on": [2], "note": "measured boot의 해시를 기록하고 변조를 감지합니다"}, {"label": "vCPU·메모리 분배", "on": [3], "note": "하이퍼바이저는 최소한만 남았습니다"}],
  },
  "w1d4-2-sap-c02": {
    boxes: [{"name": "m 계열", "sub": "범용 1:4"}, {"name": "c 계열", "sub": "CPU 최적 1:2"}, {"name": "r 계열", "sub": "메모리 1:8"}, {"name": "inf2", "sub": "추론 전용 ASIC"}],
    options: [{"label": "웹·앱 서버 기본값", "on": [0], "note": "가장 무난한 균형형입니다"}, {"label": "배치 처리·게임 서버", "on": [1], "note": "CPU 비중이 큽니다"}, {"label": "인메모리 DB·캐시", "on": [2], "note": "vCPU당 메모리가 큽니다"}, {"label": "LLM 추론 비용 절감", "on": [3], "note": "GPU 대비 추론당 비용이 낮고 Neuron SDK로 컴파일합니다"}],
  },
  "w1d4-3-sap-c02": {
    boxes: [{"name": "gp3", "sub": "범용 SSD"}, {"name": "io2 Block Express", "sub": "고성능 SSD"}, {"name": "st1", "sub": "처리량 HDD"}, {"name": "sc1", "sub": "콜드 HDD"}],
    options: [{"label": "일반적인 부팅·앱 볼륨", "on": [0], "note": "IOPS와 크기를 독립적으로 프로비저닝합니다"}, {"label": "초고 IOPS·저지연 DB", "on": [1], "note": "최대 256,000 IOPS입니다"}, {"label": "빅데이터 순차 읽기", "on": [2], "note": "처리량 중심의 저가 HDD입니다"}, {"label": "거의 안 쓰는 자료 보관", "on": [3], "note": "가장 저렴한 HDD입니다"}],
  },
  "w1d4-4-sap-c02": {
    boxes: [{"name": "ALB", "sub": "L7"}, {"name": "NLB", "sub": "L4, 정적 IP"}, {"name": "GWLB", "sub": "L3, GENEVE"}, {"name": "Global Accelerator", "sub": "Anycast IP"}],
    options: [{"label": "HTTP 경로·호스트 기반 라우팅", "on": [0], "note": "ALB는 L7 규칙으로 라우팅합니다"}, {"label": "MQTT(TCP) + 정적 IP 2개", "on": [1, 3], "note": "NLB가 L4를 처리하고 GA가 정적 Anycast IP를 줍니다"}, {"label": "보안 어플라이언스 삽입", "on": [2], "note": "GLB가 GENEVE로 트래픽을 어플라이언스에 보냅니다"}],
  },
  "w1d4-5-sap-c02": {
    boxes: [{"name": "Scheduled", "sub": "정해진 시간"}, {"name": "Target Tracking", "sub": "목표값 유지"}, {"name": "Predictive", "sub": "ML 예측"}, {"name": "Warm Pool", "sub": "미리 준비"}],
    options: [{"label": "매일 09:09 타임 세일", "on": [0, 3], "note": "09:05에 미리 늘리고 Warm Pool로 부팅을 줄입니다"}, {"label": "CPU 50% 유지", "on": [1], "note": "일반 케이스의 기본 정책입니다"}, {"label": "정기 패턴 + spike", "on": [2], "note": "과거 데이터로 미래 부하를 예측합니다"}],
  },
  "w1d4-6-sap-c02": {
    boxes: [{"name": "Cluster", "sub": "한 곳에 밀집"}, {"name": "Spread", "sub": "서로 다른 rack"}, {"name": "Partition", "sub": "partition 단위 분리"}],
    options: [{"label": "HPC·분산 학습의 저지연", "on": [0], "note": "같은 AZ의 고대역폭 구간에 모읍니다"}, {"label": "핵심 인스턴스 몇 개를 격리", "on": [1], "note": "AZ당 7개까지입니다"}, {"label": "HDFS·Cassandra·Kafka", "on": [2], "note": "partition이 rack처럼 장애 단위가 됩니다"}],
  },
  "w1d5-3-sap-c02": {
    boxes: [{"name": "IAM", "sub": "SCP·Cross-Account Role"}, {"name": "VPC", "sub": "Endpoint·PrivateLink"}, {"name": "Compute", "sub": "IMDSv2·KMS·Multi-AZ"}],
    options: [{"label": "리전 제한(ap-northeast-2만)", "on": [0], "note": "SCP로 다른 리전 사용을 deny합니다"}, {"label": "외부 SaaS가 데이터를 읽음, 키 금지", "on": [0, 1], "note": "Cross-Account Role + ExternalId, PrivateLink로 노출합니다"}, {"label": "감사·암호화", "on": [0, 2], "note": "조직 Trail, KMS CMK, RDS 감사 로그를 내보냅니다"}],
  },
  "w2d1-1-sap-c02": {
    boxes: [{"name": "격리", "sub": "폭발 반경 차단"}, {"name": "청구", "sub": "계정 = 청구 단위"}, {"name": "규제·감사", "sub": "감사 범위 좁힘"}, {"name": "운영", "sub": "IAM 단순화"}],
    options: [{"label": "Dev와 Prod를 분리", "on": [0, 3], "note": "IAM이 아니라 계정 분리로 강제합니다"}, {"label": "부서별 비용 추적", "on": [1], "note": "계정이 자연스러운 청구 단위입니다"}, {"label": "PCI·HIPAA 데이터", "on": [2], "note": "데이터 분류별로 계정을 나눠 감사 범위를 줄입니다"}],
  },
  "w2d1-2-sap-c02": {
    boxes: [{"name": "Management 계정", "sub": "결제·Org 관리"}, {"name": "Security OU", "sub": "Log Archive·Audit"}, {"name": "Workloads OU", "sub": "Prod / Non-Prod"}, {"name": "Sandbox OU", "sub": "제한된 실험"}],
    options: [{"label": "조직 로그 보관·보안 도구", "on": [1], "note": "Security OU에 둡니다"}, {"label": "실제 비즈니스 워크로드", "on": [2], "note": "Prod와 Non-Prod를 분리해 둡니다"}, {"label": "개발자 개인 실험", "on": [3], "note": "비용·서비스를 제한한 SCP로 격리합니다"}, {"label": "워크로드 배포", "on": [0], "note": "Management 계정에는 워크로드를 배포하지 않습니다(SCP도 적용되지 않음)"}],
  },
  "w2d1-6-sap-c02": {
    boxes: [{"name": "콘솔 수동", "sub": "클릭 몇 번"}, {"name": "Account Factory", "sub": "Control Tower"}, {"name": "AFT", "sub": "Terraform GitOps"}, {"name": "CreateAccount API", "sub": "자체 vending machine"}],
    options: [{"label": "계정 20개 미만 소규모", "on": [0], "note": "수동으로도 충분합니다"}, {"label": "표준 가드레일을 자동 적용", "on": [1], "note": "중대형 조직에 알맞습니다"}, {"label": "Terraform을 쓰는 조직", "on": [2], "note": "IaC와 GitOps로 계정을 만듭니다"}, {"label": "사용자 정의 자동화", "on": [3], "note": "API는 비동기라 상태를 polling해야 합니다"}],
  },
  "w2d2-3-sap-c02": {
    boxes: [{"name": "FullAWSAccess", "sub": "기본으로 붙어 있음"}, {"name": "Deny 규칙", "sub": "위험한 액션만"}, {"name": "Allow 규칙", "sub": "명시한 것만"}],
    options: [{"label": "Deny-list 전략", "on": [0, 1], "note": "FullAWSAccess를 두고 Deny만 추가하므로 새 서비스는 자동 허용됩니다"}, {"label": "Allow-list 전략", "on": [2], "note": "FullAWSAccess를 떼고 Allow만 두므로 새 서비스마다 SCP를 고쳐야 합니다"}],
  },
  "w2d2-4-sap-c02": {
    boxes: [{"name": "리전 제한", "sub": "Deny + NotAction 예외"}, {"name": "root 차단", "sub": "PrincipalArn 조건"}, {"name": "MFA 강제", "sub": "BoolIfExists"}, {"name": "로그 보호", "sub": "CloudTrail·GuardDuty·Config"}],
    options: [{"label": "데이터 주권", "on": [0], "note": "글로벌 서비스는 NotAction으로 빼야 합니다"}, {"label": "root 사용 금지", "on": [1], "note": "root도 SCP로 막을 수 있습니다"}, {"label": "MFA 없는 삭제 차단", "on": [2], "note": "Bool은 키가 없으면 매칭되지 않으므로 BoolIfExists를 씁니다"}, {"label": "로그 변조 방지", "on": [3], "note": "StopLogging·DeleteTrail 등을 Deny합니다"}],
  },
  "w2d2-7-sap-c02": {
    boxes: [{"name": "SCP", "sub": "Principal 쪽 제한"}, {"name": "RCP", "sub": "Resource 쪽 제한"}],
    options: [{"label": "OU의 어떤 Role도 허용 리전 밖을 못 씀", "on": [0], "note": "SCP: 우리 Principal이 무엇을 할 수 있는가"}, {"label": "OU의 S3 버킷은 Org 밖 Principal이 못 봄", "on": [1], "note": "RCP: 누가 우리 리소스에 닿을 수 있는가"}],
  },
  "w2d2-12-sap-c02": {
    boxes: [{"name": "SCP", "sub": "천장, Org 전체"}, {"name": "RCP", "sub": "리소스 천장"}, {"name": "Permission Boundary", "sub": "엔터티 천장"}, {"name": "Identity Policy", "sub": "실제 부여"}],
    options: [{"label": "회사 차원 절대 금지", "on": [0], "note": "가장 운영 부담이 낮습니다"}, {"label": "외부 노출 구조적 차단", "on": [1], "note": "리소스 쪽에서 막습니다"}, {"label": "팀 리드가 Role을 만들되 관리자 권한 금지", "on": [2], "note": "권한 위임의 안전장치입니다"}, {"label": "실제 업무 권한 부여", "on": [3], "note": "권한을 주는 것은 Identity·Resource 정책뿐입니다"}],
  },
  "w2d3-2-sap-c02": {
    boxes: [{"name": "Management 계정", "sub": "Org·Control Tower 본부"}, {"name": "Log Archive", "sub": "Org Trail·Config 적재"}, {"name": "Audit", "sub": "감사 접근·SNS 알림"}, {"name": "Account Factory", "sub": "신규 계정 생성"}],
    options: [{"label": "조직의 모든 로그를 모으기", "on": [1], "note": "Log Archive 계정이 받습니다. 손으로 정책을 바꾸면 drift가 생깁니다"}, {"label": "보안 도구의 중앙 허브", "on": [2], "note": "Audit 계정이 감사용 접근과 알림(SNS)을 맡고, 보안 서비스의 위임 관리자로 지정해 쓰기도 합니다"}, {"label": "새 워크로드 계정 만들기", "on": [3, 0], "note": "Account Factory가 가드레일을 붙여 계정을 만듭니다"}],
  },
  "w2d3-3-sap-c02": {
    boxes: [{"name": "Proactive", "sub": "CloudFormation Hook, 배포 전"}, {"name": "Preventive", "sub": "SCP, API 호출 시"}, {"name": "Detective", "sub": "Config Rule, 사후"}],
    options: [{"label": "IaC 배포 단계에서 비암호화 EBS 거부", "on": [0], "note": "리소스가 아예 생성되지 않습니다"}, {"label": "콘솔·CLI 어느 경로든 생성 차단", "on": [1], "note": "SCP가 API 시점에 거부합니다"}, {"label": "이미 있는 비암호화 EBS 찾기", "on": [2], "note": "예방 정책은 기존 리소스를 보지 못합니다"}, {"label": "PCI-DSS 암호화 증적까지", "on": [0, 1, 2], "note": "세 가드레일을 모두 켭니다"}],
  },
  "w2d3-10-sap-c02": {
    boxes: [{"name": "Control Tower", "sub": "기본 선택"}, {"name": "CT + AFT/CfCT", "sub": "IaC 흐름"}, {"name": "LZA", "sub": "엄격 규제·GovCloud"}, {"name": "직접 구축", "sub": "최후의 수단"}],
    options: [{"label": "LEAST operational overhead", "on": [0], "note": "관리형이라 운영 부담이 가장 낮습니다"}, {"label": "이미 Terraform 파이프라인이 있음", "on": [1], "note": "CT 위에 AFT를 얹습니다"}, {"label": "공공·금융 규제와 YAML 전면 제어", "on": [2], "note": "Landing Zone Accelerator를 씁니다"}, {"label": "CT가 지원하지 않는 요건", "on": [3], "note": "직접 구축이 정답인 경우는 드뭅니다"}],
  },
  "w2d4-5-sap-c02": {
    boxes: [{"name": "SCIM", "sub": "생애주기 자동 동기화"}, {"name": "JIT", "sub": "로그인 시 동기화"}, {"name": "AD Connector", "sub": "AD 프록시"}, {"name": "AWS Managed AD", "sub": "AWS에 새 AD"}],
    options: [{"label": "퇴사자를 가장 빨리 회수", "on": [0], "note": "IdP에서 비활성화하면 SCIM 동기화로 곧 반영됩니다"}, {"label": "로그인 시점에만 반영", "on": [1], "note": "다음 로그인까지 지연됩니다"}, {"label": "온프레 AD를 원본으로 유지", "on": [2], "note": "AD를 옮기지 않고 연결만 합니다"}, {"label": "AD를 AWS로 이전", "on": [3], "note": "마이그레이션이 필요할 때입니다"}],
  },
  "w2d4-8-sap-c02": {
    boxes: [{"name": "IAM Identity Center", "sub": "직원·관리자 SSO"}, {"name": "Cognito", "sub": "고객 인증"}],
    options: [{"label": "직원이 80개 계정 콘솔에 접속", "on": [0], "note": "멀티 계정 SSO는 IDC입니다"}, {"label": "B2C 앱 회원가입·소셜 로그인", "on": [1], "note": "고객 인증은 Cognito입니다"}],
  },
  "w2d4-12-sap-c02": {
    boxes: [{"name": "IAM Identity Center", "sub": "직원"}, {"name": "IAM Roles Anywhere", "sub": "온프레 서버·장비"}, {"name": "OIDC 페더레이션", "sub": "CI/CD"}, {"name": "IAM User + 장기 키", "sub": "안티패턴"}],
    options: [{"label": "사람이 콘솔·CLI로 접근", "on": [0], "note": "사람은 IDC입니다"}, {"label": "온프레 백업 에이전트 200대", "on": [1], "note": "X.509 인증서로 임시 자격 증명을 받습니다"}, {"label": "GitHub Actions 배포", "on": [2], "note": "잡 단위 임시 토큰을 씁니다"}, {"label": "계정마다 IAM User", "on": [3], "note": "어느 경우에도 정답이 아닙니다"}],
  },
  "w2d5-5-sap-c02": {
    boxes: [{"name": "SCP", "sub": "Principal 천장"}, {"name": "RCP", "sub": "Resource 천장"}, {"name": "Preventive", "sub": "사전 차단"}, {"name": "Detective", "sub": "사후 탐지"}],
    options: [{"label": "OU의 Role이 쓸 수 있는 범위 제한", "on": [0], "note": "SCP는 Allow를 주지 않습니다"}, {"label": "Org 밖 Principal의 접근 차단", "on": [1], "note": "SCP와 보완 관계입니다"}, {"label": "리전 제한을 막아야 함", "on": [2], "note": "막아야 하는 규칙은 Preventive나 Proactive입니다"}, {"label": "이미 있는 위반을 찾기", "on": [3], "note": "Config Rule은 사후 탐지입니다"}],
  },
  "w2d5-6-sap-c02": {
    boxes: [{"name": "OU = 부서 조직도", "sub": "SCP가 쪼개짐"}, {"name": "Management에 워크로드", "sub": "SCP 보호 없음"}, {"name": "계정마다 IAM User", "sub": "관리 부담 폭증"}, {"name": "Config만으로 거버넌스", "sub": "사후 탐지뿐"}],
    options: [{"label": "재무팀·인사팀으로 OU 분할", "on": [0], "note": "OU는 공통 SCP 단위여야 합니다"}, {"label": "Management 계정에 앱 운영", "on": [1], "note": "침해되면 SCP 보호가 없는 계정이 뚫립니다"}, {"label": "50개 계정에 IAM User 수동 관리", "on": [2], "note": "IDC + SCIM이 표준입니다"}, {"label": "암호화 강제를 Config Rule로만", "on": [3], "note": "막아야 하면 SCP나 CFN Hook입니다"}],
  },
  "w3d1-1-sap-c02": {
    boxes: [{"name": "VPC Peering", "sub": "직접 연결, 비전이적"}, {"name": "Transit Gateway", "sub": "허브-앤-스포크"}, {"name": "Cloud WAN", "sub": "글로벌 정책"}],
    options: [{"label": "CIDR이 안 겹치는 VPC 두 개", "on": [0], "note": "지연이 가장 낮고 추가 비용이 없습니다"}, {"label": "VPC 3개 이상 + 격리 + VPN·DX", "on": [1], "note": "허브에 모아 Route Table로 격리합니다"}, {"label": "멀티 리전 글로벌 네트워크", "on": [2], "note": "정책 기반으로 운영 복잡성을 줄입니다"}],
  },
  "w3d2-2-sap-c02": {
    boxes: [{"name": "Private VIF", "sub": "단일 VGW(VPC)"}, {"name": "Public VIF", "sub": "AWS 공개 서비스"}, {"name": "Transit VIF", "sub": "DX Gateway → TGW"}],
    options: [{"label": "온프레미스에서 한 VPC의 사설 IP로 접근", "on": [0], "note": "VGW와 BGP 세션을 맺습니다"}, {"label": "S3·DynamoDB 같은 공개 서비스를 사설망으로", "on": [1], "note": "공개 서비스 엔드포인트에 닿습니다"}, {"label": "멀티 VPC·멀티 리전 엔터프라이즈", "on": [2], "note": "DXGW를 거쳐 여러 리전의 TGW에 연결합니다"}],
  },
  "w3d2-5-sap-c02": {
    boxes: [{"name": "Maximum Resiliency", "sub": "99.99% SLA"}, {"name": "High Resiliency", "sub": "99.9% SLA"}, {"name": "Development", "sub": "SLA 없음 + VPN 백업"}],
    options: [{"label": "공장 자동화 실시간 분석", "on": [0], "note": "서로 다른 두 Location과 독립 장비를 씁니다"}, {"label": "중요하지만 약간의 위험은 허용", "on": [1], "note": "High Resiliency입니다"}, {"label": "개발·테스트 환경", "on": [2], "note": "단일 연결에 VPN을 백업으로 둡니다"}],
  },
  "w3d3-5-sap-c02": {
    boxes: [{"name": "일반 Site-to-Site VPN", "sub": "공개 인터넷 경로"}, {"name": "Accelerated VPN", "sub": "Global Accelerator Anycast"}],
    options: [{"label": "한국에서 us-east-1로 인터넷 경유", "on": [0], "note": "경로가 길고 지연·손실이 변동됩니다"}, {"label": "가장 가까운 엣지에서 AWS 백본으로", "on": [1], "note": "Anycast IP로 가까운 엣지에 들어가 AWS 글로벌 백본을 탑니다"}],
  },
  "w3d3-7-sap-c02": {
    boxes: [{"name": "단일 CGW + 2터널", "sub": "AWS 측 AZ 장애 방어"}, {"name": "2 CGW + 4터널 + BGP", "sub": "온프레미스 장비 장애도 방어"}, {"name": "DX Primary + VPN Backup", "sub": "DX 장애 시 자동 전환"}],
    options: [{"label": "온프레미스 라우터 하나가 죽을 때", "on": [1], "note": "두 번째 CGW가 계속 연결을 유지합니다"}, {"label": "저렴하게 AWS 측만 방어", "on": [0], "note": "CGW 장애에는 취약합니다"}, {"label": "DX를 주로 쓰는 하이브리드", "on": [2], "note": "DX 장애 시 VPN이 이어받습니다"}],
  },
  "w3d3-9-sap-c02": {
    boxes: [{"name": "VGW", "sub": "단일 VPC, 낮은 비용"}, {"name": "TGW", "sub": "다중 VPC, ECMP, Accelerated"}],
    options: [{"label": "단일 VPC, 대역폭 무관", "on": [0], "note": "VGW로 충분합니다"}, {"label": "다중 VPC 연결", "on": [1], "note": "TGW가 허브가 됩니다"}, {"label": "ECMP 또는 Accelerated VPN 필요", "on": [1], "note": "둘 다 TGW에서만 지원합니다"}],
  },
  "w3d4-2-sap-c02": {
    boxes: [{"name": "Gateway Endpoint", "sub": "S3·DynamoDB, 무료"}, {"name": "Interface Endpoint", "sub": "ENI, 130+ 서비스"}, {"name": "GWLB Endpoint", "sub": "보안 어플라이언스 체인"}],
    options: [{"label": "VPC에서 S3를 사설로", "on": [0], "note": "라우팅 테이블에 prefix list가 추가됩니다. 온프레미스는 사용할 수 없습니다"}, {"label": "온프레미스에서 AWS 서비스를 사설로", "on": [1], "note": "Interface Endpoint의 ENI는 DX·VPN을 통해 접근됩니다"}, {"label": "인터넷 트래픽을 보안팀 어플라이언스로", "on": [2], "note": "Gateway Load Balancer 엔드포인트로 검사합니다"}],
  },
  "w3d4-5-sap-c02": {
    boxes: [{"name": "IAM 정책", "sub": "주체의 권한"}, {"name": "Endpoint Policy", "sub": "Endpoint를 통과하는 요청의 상한"}],
    options: [{"label": "팀 버킷만 접근 허용", "on": [1], "note": "Endpoint Policy로 허용 리소스를 제한합니다"}, {"label": "사용자별 권한 부여", "on": [0], "note": "IAM 정책의 영역입니다"}],
  },
  "w3d4-6-sap-c02": {
    boxes: [{"name": "PrivateLink", "sub": "서비스 단위, 단방향"}, {"name": "VPC Peering", "sub": "네트워크 전체, 양방향"}, {"name": "Transit Gateway", "sub": "허브, 양방향"}],
    options: [{"label": "CIDR이 겹치는 두 회사", "on": [0], "note": "PrivateLink만 CIDR 겹침을 허용합니다"}, {"label": "상대 VPC 전체와 통신", "on": [1], "note": "CIDR이 겹치지 않을 때 가장 단순합니다"}, {"label": "수십 개 VPC를 중앙 연결", "on": [2], "note": "RAM으로 공유합니다"}],
  },
  "w3d5-1-sap-c02": {
    boxes: [{"name": "VPC Peering", "sub": "두 VPC, 최저 지연"}, {"name": "Transit Gateway", "sub": "다수 VPC·하이브리드"}, {"name": "Cloud WAN", "sub": "글로벌 정책"}, {"name": "PrivateLink", "sub": "서비스 단위"}],
    options: [{"label": "CIDR이 안 겹치는 VPC 두 개", "on": [0], "note": "가장 단순하고 지연이 낮습니다"}, {"label": "수십 개 VPC + 격리 + VPN·DX", "on": [1], "note": "Route Table로 격리합니다"}, {"label": "멀티 리전을 한 정책으로", "on": [2], "note": "JSON 정책 문서로 운영합니다"}, {"label": "CIDR이 겹치는 두 회사의 API 공유", "on": [3], "note": "단방향으로 서비스만 노출합니다"}],
  },
  "w3d5-4-sap-c02": {
    boxes: [{"name": "AS Path Prepending", "sub": "AWS → 온프레미스 제어"}, {"name": "Local Preference", "sub": "온프레미스 → AWS 제어"}],
    options: [{"label": "AWS가 온프레미스로 보낼 때 DX를 선호하게", "on": [0], "note": "AS Path를 늘려 덜 선호하는 경로를 만듭니다"}, {"label": "온프레미스가 AWS로 보낼 때 DX를 선호하게", "on": [1], "note": "Local Preference는 AS 내부에서 쓰는 속성입니다"}],
  },
  "w3d5-8-sap-c02": {
    boxes: [{"name": "PrivateLink", "sub": "CIDR 겹침"}, {"name": "TGW", "sub": "전이적 라우팅"}, {"name": "Cloud WAN", "sub": "글로벌 단일 정책"}, {"name": "BFD", "sub": "DX 1초 페일오버"}, {"name": "MACsec", "sub": "회선 L2 암호화"}],
    options: [{"label": "CIDR 겹침", "on": [0], "note": "PrivateLink(Interface Endpoint)"}, {"label": "전이적 라우팅 필요", "on": [1], "note": "Peering은 제외하고 TGW"}, {"label": "글로벌 단일 정책", "on": [2], "note": "Cloud WAN"}, {"label": "DX 1초 페일오버", "on": [3], "note": "BFD"}, {"label": "회선 암호화", "on": [4], "note": "MACsec(10G·100G Dedicated)"}],
  },
  "w4d1-4-sap-c02": {
    boxes: [{"name": "Outposts", "sub": "고객 건물 안"}, {"name": "Local Zones", "sub": "AWS의 도시 시설"}, {"name": "Wavelength", "sub": "통신사 5G"}],
    options: [{"label": "법적으로 데이터가 건물 밖으로 못 나감", "on": [0], "note": "완전한 데이터 주권 충족입니다"}, {"label": "게임·미디어를 대도시 사용자에게", "on": [1], "note": "일반 EC2 요금 + 추가로 쓰고 도시 내 지연이 한 자릿수 ms입니다"}, {"label": "5G 모바일 기기 초저지연", "on": [2], "note": "통신사 5G MEC에서 10ms 이내입니다"}],
  },
  "w4d1-6-sap-c02": {
    boxes: [{"name": "Outposts", "sub": "규제·주권"}, {"name": "Local Zones", "sub": "도시 사용자"}, {"name": "Wavelength", "sub": "5G 장치"}],
    options: [{"label": "부산항 크레인을 5G로 원격 제어", "on": [2], "note": "5G 링크의 초저지연이 필요합니다"}, {"label": "공장 LAN의 장비와 밀착 통합", "on": [0], "note": "LAN 수준 지연을 얻습니다"}, {"label": "LA 영화 후반 작업", "on": [1], "note": "도시 내 짧은 지연이 필요합니다"}],
  },
  "w4d2-4-sap-c02": {
    boxes: [{"name": "Cached Mode", "sub": "주 저장소 S3, 로컬은 캐시"}, {"name": "Stored Mode", "sub": "주 저장소 로컬, S3는 비동기 백업"}],
    options: [{"label": "50TB 데이터, 로컬 5TB, 최근 영상만 자주 읽음", "on": [0], "note": "로컬 디스크가 작아도 되고 캐시 미스는 느립니다"}, {"label": "전체 데이터에 항상 낮은 지연이 필요", "on": [1], "note": "전체 크기의 로컬 디스크가 필요합니다"}],
  },
  "w4d2-6-sap-c02": {
    boxes: [{"name": "Storage Gateway", "sub": "상시 하이브리드 접근"}, {"name": "DataSync", "sub": "일회성·정기 대량 전송"}, {"name": "Transfer Family", "sub": "SFTP/FTP 엔드포인트"}],
    options: [{"label": "온프레미스 앱이 지속적으로 클라우드 스토리지 사용", "on": [0], "note": "NFS·SMB·iSCSI·VTL을 제공합니다"}, {"label": "NAS 데이터를 S3로 마이그레이션", "on": [1], "note": "에이전트가 차이를 계산해 전송합니다"}, {"label": "외부 파트너가 SFTP로 업로드", "on": [2], "note": "S3·EFS를 SFTP로 노출합니다"}],
  },
  "w4d3-1-sap-c02": {
    boxes: [{"name": "네트워크 전송", "sub": "회선 유효 처리량 50~70%"}, {"name": "Snow 물리 전송", "sub": "장비 왕복"}, {"name": "DataSync", "sub": "증분 동기화"}],
    options: [{"label": "페타바이트급 초기 마이그레이션", "on": [1], "note": "회선으로 보내면 수개월이 걸려 장비를 물리적으로 옮깁니다"}, {"label": "이후 지속적인 변경분", "on": [2], "note": "DataSync로 증분 동기화합니다"}, {"label": "소량 데이터, 넉넉한 회선", "on": [0], "note": "네트워크 전송이 단순합니다"}],
  },
  "w4d3-5-sap-c02": {
    boxes: [{"name": "DX·VPN 네트워크", "sub": "수 TB, 지속 회선"}, {"name": "Snow", "sub": "수십 TB~PB, 회선 부족"}, {"name": "DataSync", "sub": "증분·정기 동기화"}, {"name": "Transfer Family", "sub": "SFTP 파트너"}],
    options: [{"label": "이미 10Gbps DX가 있고 수 TB", "on": [0], "note": "네트워크로 충분합니다"}, {"label": "수백 TB, 회선이 느리거나 불안정", "on": [1], "note": "Snow로 물리 이동합니다"}, {"label": "매일 변경분 동기화", "on": [2], "note": "DataSync를 씁니다"}, {"label": "외부 파트너가 SFTP로 전송", "on": [3], "note": "관리형 SFTP 서버를 둡니다"}],
  },
  "w4d4-4-sap-c02": {
    boxes: [{"name": "Extended Cluster", "sub": "제어 평면은 AWS 리전"}, {"name": "Local Cluster", "sub": "제어 평면도 Outposts"}],
    options: [{"label": "Service Link 연결이 안정적이고 관리가 단순해야 함", "on": [0], "note": "워커만 Outposts에 두므로 관리가 쉽습니다"}, {"label": "네트워크 단절에도 클러스터가 동작해야 함", "on": [1], "note": "제어 평면이 Outposts에 있어 단절 내성이 높습니다"}],
  },
  "w4d4-5-sap-c02": {
    boxes: [{"name": "EKS Anywhere", "sub": "CP 고객 운영, 에어갭 가능"}, {"name": "ECS Anywhere", "sub": "CP는 AWS, 연결 필수"}, {"name": "EKS on Outposts", "sub": "AWS 하드웨어"}],
    options: [{"label": "표준 K8s + 에어갭", "on": [0], "note": "운영 복잡성이 높지만 인터넷 없이도 동작합니다"}, {"label": "운영 부담을 줄이고 ECS API로 통일", "on": [1], "note": "CP는 AWS가 관리합니다"}, {"label": "AWS 관리형 K8s를 고객 시설에서", "on": [2], "note": "Outposts 하드웨어 위에서 실행합니다"}],
  },
  "w4d4-8-sap-c02": {
    boxes: [{"name": "Fargate", "sub": "AWS 리전, 서버리스"}, {"name": "ECS Anywhere", "sub": "온프레미스, 연결 필요"}, {"name": "EKS Anywhere", "sub": "온프레미스, 에어갭"}],
    options: [{"label": "운영 부담 최소, 데이터 주권 제약 없음", "on": [0], "note": "노드 관리 없이 CPU·메모리만 지정합니다"}, {"label": "규제로 온프레미스 필요, ECS 사용", "on": [1], "note": "데이터 주권을 충족할 수 있습니다"}, {"label": "규제 + 에어갭", "on": [2], "note": "인터넷 없는 환경에서도 가능합니다"}],
  },
  "w4d5-1-sap-c02": {
    boxes: [{"name": "Outposts", "sub": "고객 시설, LAN 수준 지연"}, {"name": "Local Zones", "sub": "도시, 1-5ms"}, {"name": "Wavelength", "sub": "5G MEC, 1-10ms"}, {"name": "퍼블릭 리전", "sub": "거리에 따라 큼"}],
    options: [{"label": "데이터 반출 금지", "on": [0], "note": "완전한 데이터 주권을 충족합니다"}, {"label": "대도시 사용자의 게임·렌더링", "on": [1], "note": "AWS가 운영하는 도시 시설입니다"}, {"label": "5G 디바이스 초저지연", "on": [2], "note": "통신사 MEC에 배치됩니다"}, {"label": "일반 워크로드", "on": [3], "note": "지연이 커도 되면 리전으로 충분합니다"}],
  },
  "w4d5-3-sap-c02": {
    boxes: [{"name": "S3 File Gateway", "sub": "NFS·SMB → S3 객체"}, {"name": "FSx File Gateway", "sub": "AD·ACL·OpLock"}, {"name": "Volume Gateway", "sub": "iSCSI 블록"}, {"name": "Tape Gateway", "sub": "iSCSI VTL"}],
    options: [{"label": "앱을 바꾸지 않고 데이터 레이크로", "on": [0], "note": "파일이 네이티브 S3 객체가 됩니다"}, {"label": "Windows AD 파일 공유와 동시 편집", "on": [1], "note": "NTFS OpLock과 AD 통합이 필요합니다"}, {"label": "블록 볼륨을 온프레미스에", "on": [2], "note": "Cached 또는 Stored 모드를 고릅니다"}, {"label": "Veeam·NetBackup 그대로", "on": [3], "note": "테이프를 S3·Glacier로 대체합니다"}],
  },
  "w4d5-5-sap-c02": {
    boxes: [{"name": "ECS Anywhere", "sub": "CP AWS, 항상 연결"}, {"name": "EKS Anywhere", "sub": "CP 고객, 에어갭"}, {"name": "EKS on Outposts Extended", "sub": "CP AWS 리전"}, {"name": "EKS on Outposts Local", "sub": "CP Outposts"}],
    options: [{"label": "군 네트워크 완전 차단", "on": [1], "note": "로컬 미러로 에어갭이 가능합니다"}, {"label": "ECS 팀, 운영 부담 최소", "on": [0], "note": "연결이 항상 필요합니다"}, {"label": "AWS 관리형 K8s, 연결 안정", "on": [2], "note": "Service Link에 의존합니다"}, {"label": "AWS 관리형 K8s, 단절에도 동작", "on": [3], "note": "제어 평면이 Outposts에 있습니다"}],
  },
  "w5d1-1-sap-c02": {
    boxes: [{"name": "DR", "sub": "리전 전체 장애 대비"}, {"name": "지연 최소화", "sub": "글로벌 사용자"}, {"name": "데이터 주권", "sub": "GDPR·레지던시"}, {"name": "컴플라이언스", "sub": "리전 격리"}],
    options: [{"label": "\"RTO/RPO 명시, 리전 장애 대비\"", "on": [0], "note": "DR 4전략 중 하나를 고릅니다"}, {"label": "\"가장 가까운 리전으로 응답\"", "on": [1], "note": "Active-Active + 지연 기반 라우팅입니다"}, {"label": "\"EU 데이터는 EU에\"", "on": [2], "note": "리전별 독립 스택과 Geolocation 라우팅입니다"}, {"label": "\"금융 규제, 리전 격리\"", "on": [3], "note": "리전별 계정 + SCP입니다"}],
  },
  "w5d1-2-sap-c02": {
    boxes: [{"name": "Backup & Restore", "sub": "RTO 시간~일, ~5%"}, {"name": "Pilot Light", "sub": "RTO 30분~2시간"}, {"name": "Warm Standby", "sub": "RTO 수분~30분"}, {"name": "Active-Active", "sub": "RTO ~0, ~100%+"}],
    options: [{"label": "RTO 4시간·RPO 1시간, 비용 최소화", "on": [0], "note": "백업과 복구로 충분하고 가장 저렴합니다"}, {"label": "DB는 복제, 앱 서버는 꺼 둠", "on": [1], "note": "핵심만 켜 두고 장애 시 확장합니다"}, {"label": "축소한 풀 스택을 상시 운영", "on": [2], "note": "수분 안에 확장해 전환합니다"}, {"label": "즉시 전환, 데이터 손실 0에 가깝게", "on": [3], "note": "양 리전이 동시에 트래픽을 처리합니다"}],
  },
  "w5d1-3-sap-c02": {
    boxes: [{"name": "S3 CRR", "sub": "비동기, RTC 15분"}, {"name": "DynamoDB Global Tables", "sub": "마스터-마스터, 1~2초"}, {"name": "Aurora Global DB", "sub": "스토리지 레벨, <1초"}, {"name": "RDS 교차 리전 복제본", "sub": "수초, 수동 promote"}],
    options: [{"label": "양 리전에서 쓰기", "on": [1], "note": "마스터-마스터이며 충돌은 last-writer-wins입니다"}, {"label": "RPO 1초 미만의 관계형 DR", "on": [2], "note": "Primary 하나가 쓰고 스토리지 레벨로 복제합니다"}, {"label": "객체 복제 15분 SLA", "on": [0], "note": "Replication Time Control을 씁니다"}, {"label": "저렴한 DR 복제본", "on": [3], "note": "장애 때 promote해야 합니다"}],
  },
  "w5d1-5-sap-c02": {
    boxes: [{"name": "Route 53", "sub": "DNS, TTL 의존"}, {"name": "CloudFront", "sub": "HTTP 엣지 캐시"}, {"name": "Global Accelerator", "sub": "Anycast, L4"}],
    options: [{"label": "지연 기반 리전 선택", "on": [0], "note": "DNS 응답을 바꿉니다. 전환은 TTL을 따릅니다"}, {"label": "정적·동적 HTTP 가속과 캐싱", "on": [1], "note": "엣지에서 즉시 처리합니다"}, {"label": "TCP/UDP 가속, 빠른 리전 전환", "on": [2], "note": "정적 Anycast IP를 쓰고 수십 초 안에 전환합니다"}],
  },
  "w5d2-2-sap-c02": {
    boxes: [{"name": "Weighted", "sub": "가중치 비율"}, {"name": "Latency", "sub": "실측 지연"}, {"name": "Failover", "sub": "Primary/Secondary"}, {"name": "Geolocation", "sub": "국가·대륙"}, {"name": "Geoproximity", "sub": "거리+Bias"}],
    options: [{"label": "카나리 배포 5%", "on": [0], "note": "가중치로 비율을 나눕니다. TTL 때문에 정확한 비율은 아닙니다"}, {"label": "글로벌 사용자에게 가장 빠른 리전", "on": [1], "note": "실측 지연 기준입니다"}, {"label": "Active-Passive DR", "on": [2], "note": "Primary Health Check 실패 시 Secondary로 갑니다"}, {"label": "데이터 주권, 국가별 콘텐츠", "on": [3], "note": "사용자 위치(국가) 기준입니다"}, {"label": "경계를 세밀하게 조정", "on": [4], "note": "Traffic Flow가 필요하고 추가 과금됩니다"}],
  },
  "w5d2-3-sap-c02": {
    boxes: [{"name": "서울", "sub": "ap-northeast-2"}, {"name": "버지니아", "sub": "us-east-1"}],
    options: [{"label": "동아시아 → 서울, 북미 → 버지니아", "on": [0, 1], "note": "Geolocation 또는 Latency로 지역별 분기합니다"}, {"label": "서울 장애 시 버지니아로", "on": [1], "note": "Failover 또는 Health Check 연동으로 우회합니다"}],
  },
  "w5d2-4-sap-c02": {
    boxes: [{"name": "Alias", "sub": "Apex 가능, 무료 쿼리"}, {"name": "CNAME", "sub": "Apex 불가"}],
    options: [{"label": "example.com → ALB", "on": [0], "note": "Zone Apex에는 CNAME을 쓸 수 없어 Alias를 씁니다"}, {"label": "www.example.com → 임의 외부 도메인", "on": [1], "note": "CNAME을 씁니다"}],
  },
  "w5d2-5-sap-c02": {
    boxes: [{"name": "Endpoint", "sub": "HTTP/TCP 폴링"}, {"name": "Calculated", "sub": "Child 조합"}, {"name": "CloudWatch Alarm", "sub": "지표 기반"}, {"name": "ARC Routing Control", "sub": "수동 스위치"}],
    options: [{"label": "웹 서버 상태 직접 확인", "on": [0], "note": "10초 또는 30초 간격으로 폴링합니다"}, {"label": "여러 체크를 AND/OR로 묶기", "on": [1], "note": "Child 체크를 조합합니다"}, {"label": "프라이빗 리소스, 지표로 판단", "on": [2], "note": "엔드포인트가 비공개일 때 씁니다"}, {"label": "안전한 수동 전환", "on": [3], "note": "사람이 제어합니다"}],
  },
  "w5d3-4-sap-c02": {
    boxes: [{"name": "CloudFront Functions", "sub": "Viewer 이벤트, 1ms 미만"}, {"name": "Lambda@Edge", "sub": "4개 이벤트, 네트워크 가능"}],
    options: [{"label": "URL 재작성, 헤더 조작", "on": [0], "note": "가볍고 가장 저렴합니다"}, {"label": "외부 API 호출·동적 렌더링", "on": [1], "note": "네트워크 호출이 가능합니다"}, {"label": "Origin Request 단계 로직", "on": [1], "note": "Origin 이벤트는 Lambda@Edge만 지원합니다"}],
  },
  "w5d3-5-sap-c02": {
    boxes: [{"name": "Signed URL", "sub": "파일 하나 단위"}, {"name": "Signed Cookies", "sub": "여러 파일 한 번에"}],
    options: [{"label": "개별 파일 보호, 쿠키를 못 쓰는 클라이언트", "on": [0], "note": "URL마다 서명합니다"}, {"label": "HLS 스트리밍처럼 다수 파일", "on": [1], "note": "쿠키 한 번으로 여러 파일을 허용합니다"}],
  },
  "w5d4-1-sap-c02": {
    boxes: [{"name": "Endpoint", "sub": "공개 엔드포인트 폴링"}, {"name": "Calculated", "sub": "Child 조합"}, {"name": "CloudWatch Alarm", "sub": "OK=Healthy, ALARM=Unhealthy"}],
    options: [{"label": "공개 웹 서버 상태 확인", "on": [0], "note": "여러 리전의 Health Checker가 폴링합니다"}, {"label": "여러 체크를 AND/OR로 종합", "on": [1], "note": "Child Health Check를 조합합니다"}, {"label": "Private Endpoint 상태 확인", "on": [2], "note": "Checker가 닿지 못하니 알람 상태로 판단합니다"}],
  },
  "w5d4-3-sap-c02": {
    boxes: [{"name": "Geolocation", "sub": "결정적 규칙, 정책"}, {"name": "Geoproximity", "sub": "거리 + Bias, 성능"}],
    options: [{"label": "GDPR: EU 사용자는 EU 리전만", "on": [0], "note": "국가 기준의 결정적 매핑입니다"}, {"label": "트래픽 비율을 서서히 이동", "on": [1], "note": "Bias 값으로 영역을 넓히거나 줄입니다"}],
  },
  "w5d5-1-sap-c02": {
    boxes: [{"name": "Backup & Restore", "sub": "~5%"}, {"name": "Pilot Light", "sub": "~15-25%"}, {"name": "Warm Standby", "sub": "~30-50%"}, {"name": "Active-Active", "sub": "~100%+"}],
    options: [{"label": "RTO 수시간~수일 허용", "on": [0], "note": "가장 저렴합니다"}, {"label": "RTO 30분~2시간", "on": [1], "note": "DB 복제는 상시, 앱은 AMI로 대기합니다"}, {"label": "RTO 수분~30분", "on": [2], "note": "축소한 풀 스택이 상시 동작합니다"}, {"label": "RTO·RPO 모두 ~0", "on": [3], "note": "양 리전이 동시에 서빙합니다"}],
  },
  "w5d5-2-sap-c02": {
    boxes: [{"name": "CloudFront", "sub": "HTTP(S) 캐시·엣지 로직"}, {"name": "Global Accelerator", "sub": "TCP/UDP, 고정 Anycast IP"}],
    options: [{"label": "정적 콘텐츠 캐싱, 전송량 절감", "on": [0], "note": "캐시로 Origin 부하와 비용을 줄입니다"}, {"label": "게임·IoT 등 비HTTP 트래픽", "on": [1], "note": "L4 가속을 제공합니다"}, {"label": "고정 IP 허용 목록 필수", "on": [1], "note": "정적 Anycast IP 2개를 제공합니다"}],
  },
  "w5d5-3-sap-c02": {
    boxes: [{"name": "Endpoint", "sub": "퍼블릭 직접 폴링"}, {"name": "CloudWatch Alarm", "sub": "프라이빗·메트릭 기반"}, {"name": "Calculated", "sub": "다계층 종합"}],
    options: [{"label": "퍼블릭 ALB 상태", "on": [0], "note": "단순하고 직접적입니다"}, {"label": "Private 리소스", "on": [1], "note": "Endpoint 방식은 도달할 수 없습니다"}, {"label": "웹·앱·DB 전체 상태", "on": [2], "note": "하위 Health Check를 묶어 판정합니다"}],
  },
  "w6d1-1-sap-c02": {
    boxes: [{"name": "Retire", "sub": "폐기"}, {"name": "Retain", "sub": "온프레 유지"}, {"name": "Relocate", "sub": "VMware 그대로"}, {"name": "Rehost", "sub": "Lift-and-Shift"}, {"name": "Repurchase", "sub": "SaaS 교체"}, {"name": "Replatform", "sub": "일부 매니지드"}, {"name": "Refactor", "sub": "클라우드 네이티브"}],
    options: [{"label": "사용되지 않는 시스템을 정리", "on": [0], "note": "ADS로 사용 현황을 확인하고 폐기합니다"}, {"label": "규제로 지금은 이전 불가", "on": [1], "note": "온프레에 그대로 둡니다"}, {"label": "vSphere 환경을 그대로 이전", "on": [2], "note": "VMware Cloud on AWS를 씁니다"}, {"label": "서버를 빠르게 EC2로", "on": [3], "note": "AWS MGN을 씁니다"}, {"label": "자체 CRM을 Salesforce로", "on": [4], "note": "플랫폼을 SaaS로 교체합니다"}, {"label": "EC2 MySQL을 Aurora MySQL로", "on": [5], "note": "엔진은 그대로 두고 관리형으로만 바꿉니다"}, {"label": "모놀리식을 Lambda+DynamoDB로", "on": [6], "note": "ROI도 리스크도 가장 큽니다"}],
  },
  "w6d1-5-sap-c02": {
    boxes: [{"name": "ADS", "sub": "인벤토리·의존성"}, {"name": "Migration Evaluator", "sub": "TCO"}, {"name": "MGN", "sub": "서버 Rehost"}, {"name": "DMS+SCT", "sub": "DB 이전"}, {"name": "App2Container", "sub": "컨테이너화"}, {"name": "MAP", "sub": "프로그램"}, {"name": "Migration Hub", "sub": "통합 추적"}],
    options: [{"label": "온프레 인벤토리 자동 수집", "on": [0], "note": "에이전트로 사용량과 의존성을 모읍니다"}, {"label": "5년 TCO 리포트", "on": [1], "note": "임원 보고용 재무 분석입니다"}, {"label": "VM을 EC2로 lift-and-shift", "on": [2], "note": "지속 복제 후 컷오버합니다"}, {"label": "Oracle을 Aurora로", "on": [3], "note": "이종 엔진은 SCT가 스키마를 변환합니다"}, {"label": "Tomcat/IIS를 컨테이너로", "on": [4], "note": "애플리케이션을 컨테이너화합니다"}, {"label": "AWS 자금·파트너 지원", "on": [5], "note": "도구가 아니라 프로그램입니다"}, {"label": "진행률 통합 대시보드", "on": [6], "note": "홈 리전에 모아 추적합니다"}],
  },
  "w6d2-4-sap-c02": {
    boxes: [{"name": "MGN", "sub": "1회성 이전"}, {"name": "DRS", "sub": "상시 재해 복구"}],
    options: [{"label": "온프레를 AWS로 이전", "on": [0], "note": "Cutover 후 종료합니다"}, {"label": "RPO 수 초, 상시 보호", "on": [1], "note": "DR 리전에서 지속 복제하고 훈련합니다"}, {"label": "온프레를 AWS 데이터의 DR 사이트로", "on": [1], "note": "Failback 시나리오를 지원합니다"}],
  },
  "w6d3-1-sap-c02": {
    boxes: [{"name": "Oracle", "sub": "Redo Log, 보충 로깅"}, {"name": "SQL Server", "sub": "CDC 기능"}, {"name": "MySQL", "sub": "binlog ROW"}, {"name": "PostgreSQL", "sub": "WAL logical"}],
    options: [{"label": "ARCHIVELOG 모드와 보충 로깅", "on": [0], "note": "LogMiner로 Redo Log를 읽습니다"}, {"label": "CDC 기능 활성화", "on": [1], "note": "트랜잭션 로그 기반입니다"}, {"label": "binlog_format=ROW", "on": [2], "note": "행 단위 바이너리 로그가 필요합니다"}, {"label": "wal_level=logical, 복제 슬롯", "on": [3], "note": "WAL을 논리 복제로 읽습니다"}],
  },
  "w6d3-5-sap-c02": {
    boxes: [{"name": "SCT + DMS", "sub": "수동 변환 30-40%"}, {"name": "Babelfish", "sub": "T-SQL 부분 호환"}],
    options: [{"label": "Oracle을 Aurora PostgreSQL로", "on": [0], "note": "스키마 변환 후 Full Load + CDC를 합니다"}, {"label": "SQL Server 앱 코드 변경 최소", "on": [1], "note": "Aurora PG가 T-SQL을 일부 이해합니다"}, {"label": "장기 이식성(완전 PostgreSQL)", "on": [0], "note": "완전 변환 후에는 T-SQL 의존이 없습니다"}],
  },
  "w6d3-6-sap-c02": {
    boxes: [{"name": "Aurora PG", "sub": "OLTP"}, {"name": "S3", "sub": "데이터 레이크"}, {"name": "Kinesis", "sub": "실시간 분석"}, {"name": "Redshift", "sub": "DW"}, {"name": "DynamoDB", "sub": "NoSQL"}],
    options: [{"label": "Oracle → Aurora", "on": [0], "note": "Full Load + CDC"}, {"label": "MySQL → 데이터 레이크", "on": [1], "note": "Parquet로 저장하면 Athena가 쿼리합니다"}, {"label": "PostgreSQL → 실시간 분석", "on": [2], "note": "CDC를 스트림으로 보냅니다"}, {"label": "SQL Server → 웨어하우스", "on": [3], "note": "Full Load + CDC"}, {"label": "MongoDB → NoSQL", "on": [4], "note": "Full Load"}],
  },
  "w6d3-10-sap-c02": {
    boxes: [{"name": "EC2에 Oracle", "sub": "가장 빠름"}, {"name": "RDS for Oracle", "sub": "짧음"}, {"name": "RDS Custom", "sub": "OS 접근"}, {"name": "SCT+DMS → Aurora PG", "sub": "가장 길고 절감 최대"}, {"name": "Babelfish", "sub": "SQL Server 한정"}],
    options: [{"label": "as quickly as possible", "on": [0], "note": "코드 변경이 없고 가장 빨리 옮깁니다"}, {"label": "운영 부담 낮추면서 빠르게", "on": [1], "note": "관리형이고 앱 변경이 거의 없습니다"}, {"label": "OS 접근이 필요한 커스텀", "on": [2], "note": "BYOL로 OS까지 접근합니다"}, {"label": "라이선스를 제거해 장기 비용 최소", "on": [3], "note": "가장 오래 걸리고 위험이 높습니다"}, {"label": "SQL Server 앱 변경 최소", "on": [4], "note": "T-SQL 호환 계층을 씁니다"}],
  },
  "w6d3-13-sap-c02": {
    boxes: [{"name": "Full Load + CDC", "sub": "downtime"}, {"name": "Aurora PG", "sub": "cost"}, {"name": "Snowball", "sub": "bandwidth"}, {"name": "DMS only", "sub": "동종"}],
    options: [{"label": "MINIMAL downtime", "on": [0], "note": "원본을 운영하며 따라잡습니다"}, {"label": "LOWEST long-term cost", "on": [1], "note": "라이선스를 제거합니다"}, {"label": "대역폭 제한, 수십 TB", "on": [2], "note": "초기 적재는 물리 장치로 합니다"}, {"label": "동종 엔진", "on": [3], "note": "스키마 변환이 필요 없어 SCT를 뺍니다"}],
  },
  "w6d4-2-sap-c02": {
    boxes: [{"name": "App2Container", "sub": "코드 변경 없음"}, {"name": "Porting Assistant", "sub": "코드 포팅"}],
    options: [{"label": "OS 그대로 컨테이너로 패키징", "on": [0], "note": "Docker 이미지가 결과물입니다"}, {"label": ".NET Framework를 .NET 8로 현대화", "on": [1], "note": "API와 NuGet 패키지를 교체합니다"}],
  },
  "w6d4-3-sap-c02": {
    boxes: [{"name": "EMP + MGN", "sub": "호환 패키지"}, {"name": "Porting Assistant", "sub": "코드 포팅 먼저"}, {"name": "A2C", "sub": "Windows Container"}],
    options: [{"label": "Win 2008 앱을 Win 2019로", "on": [0], "note": "호환성 패키지를 적용해 옮깁니다"}, {"label": "Win 2008 앱을 Linux 컨테이너로", "on": [1], "note": "코드를 먼저 포팅합니다"}, {"label": "Win 2008 .NET 앱을 ECS로", "on": [2], "note": "Windows Container로 만듭니다"}],
  },
  "w6d4-5-sap-c02": {
    boxes: [{"name": "Agentless Collector", "sub": "vCenter 어플라이언스"}, {"name": "Discovery Agent", "sub": "OS별 에이전트"}],
    options: [{"label": "VMware 환경, 에이전트 설치 곤란", "on": [0], "note": "vCenter에서 무에이전트로 수집합니다"}, {"label": "물리 서버, 상세 의존성", "on": [1], "note": "TCP 연결과 프로세스까지 봅니다"}],
  },
  "w6d4-8-sap-c02": {
    boxes: [{"name": "ADS", "sub": "기술 인벤토리"}, {"name": "Migration Evaluator", "sub": "재무"}, {"name": "MGN", "sub": "Rehost"}, {"name": "DMS+SCT", "sub": "이종 DB"}, {"name": "DMS만", "sub": "동종 DB"}, {"name": "Babelfish", "sub": "TDS 호환"}],
    options: [{"label": "서버 인벤토리 자동 수집", "on": [0], "note": "기술 인벤토리입니다"}, {"label": "5년 TCO 비교 리포트", "on": [1], "note": "재무 분석입니다"}, {"label": "VM을 EC2로", "on": [2], "note": "블록 레벨 복제입니다"}, {"label": "Oracle → Aurora", "on": [3], "note": "스키마 변환이 필요합니다"}, {"label": "MySQL → RDS MySQL", "on": [4], "note": "SCT가 필요 없습니다"}, {"label": "SQL Server → Aurora, 코드 변경 최소", "on": [5], "note": "T-SQL 호환 계층을 씁니다"}],
  },
  "w6d5-1-sap-c02": {
    boxes: [{"name": "Replatform", "sub": "코드 그대로"}, {"name": "Refactor", "sub": "코드·아키텍처 변경"}],
    options: [{"label": "Oracle → Aurora(코드 미수정)", "on": [0], "note": "인프라 일부만 교체합니다"}, {"label": "EC2 앱 → ECS(Docker)", "on": [0], "note": "코드는 그대로입니다"}, {"label": "모놀리식 → Lambda+DynamoDB", "on": [1], "note": "아키텍처를 재설계합니다"}, {"label": "PL/SQL을 PostgreSQL 함수로 변환", "on": [1], "note": "SCT가 자동 변환해도 코드 변경이면 Refactor에 가깝습니다"}],
  },
  "w6d5-2-sap-c02": {
    boxes: [{"name": "MGN", "sub": "서버 전체"}, {"name": "DMS", "sub": "동종 DB"}, {"name": "DMS+SCT", "sub": "이종 DB"}, {"name": "Babelfish+MGN", "sub": "T-SQL"}, {"name": "Porting Assistant", "sub": ".NET 포팅"}, {"name": "A2C", "sub": "컨테이너화"}, {"name": "VMware Cloud on AWS", "sub": "Relocate"}],
    options: [{"label": "서버 전체를 빠르게", "on": [0], "note": "블록 레벨 복제입니다"}, {"label": "MySQL → Aurora MySQL", "on": [1], "note": "스키마 변환이 필요 없습니다"}, {"label": "Oracle → Aurora PG", "on": [2], "note": "스키마·코드 변환이 필요합니다"}, {"label": "SQL Server T-SQL 유지", "on": [3], "note": "T-SQL 그대로 씁니다"}, {"label": ".NET Framework → .NET", "on": [4], "note": "코드 호환성을 분석합니다"}, {"label": "Java/.NET 앱 컨테이너화", "on": [5], "note": "Dockerfile과 task def를 생성합니다"}, {"label": "vCenter 그대로 AWS로", "on": [6], "note": "vCenter API를 유지합니다"}],
  },
  "w6d5-4-sap-c02": {
    boxes: [{"name": "MGN", "sub": "서버 전체(OS+앱)"}, {"name": "DMS", "sub": "DB 데이터만"}],
    options: [{"label": "OS까지 통째로 이전", "on": [0], "note": "이전 단위가 서버입니다"}, {"label": "DB 데이터만 이전", "on": [1], "note": "스키마·데이터만 옮깁니다"}],
  },
  "w6d5-6-sap-c02": {
    boxes: [{"name": "EKS Anywhere", "sub": "고객 하드웨어, 직접 운영"}, {"name": "Outposts", "sub": "AWS 랙, AWS 관리"}],
    options: [{"label": "기존 온프레 서버에 쿠버네티스", "on": [0], "note": "콘솔에서 통합 관리합니다"}, {"label": "환자 데이터는 병원 안, 그래도 RDS 사용", "on": [1], "note": "EC2·RDS 등을 온프레에서 씁니다"}, {"label": "금융권 국내 처리 규제", "on": [0, 1], "note": "규제 상세에 따라 둘 다 가능합니다"}],
  },
  "w7d1-2-sap-c02": {
    boxes: [{"name": "ECS", "sub": "AWS 독자, 컨트롤 플레인 무료"}, {"name": "EKS", "sub": "Kubernetes, $0.10/시간"}, {"name": "Fargate", "sub": "데이터 플레인, 서버리스"}],
    options: [{"label": "AWS·온프레·GCP 이식성 중요", "on": [1], "note": "Kubernetes 표준이라 멀티 클라우드가 가능합니다"}, {"label": "학습 곡선 낮고 AWS 전용 OK", "on": [0], "note": "개념 4개로 끝납니다"}, {"label": "노드 관리 없이 실행", "on": [2], "note": "오케스트레이터가 아니라 ECS/EKS의 실행 계층입니다"}],
  },
  "w7d1-5-sap-c02": {
    boxes: [{"name": "EC2 Launch Type", "sub": "노드 직접 관리"}, {"name": "Fargate", "sub": "vCPU-초 과금, micro VM"}],
    options: [{"label": "GPU·고밀도·Daemon Set 필요", "on": [0], "note": "노드를 직접 다뤄야 합니다"}, {"label": "운영 부담 최소", "on": [1], "note": "AWS가 노드를 관리합니다"}, {"label": "Task마다 하드웨어 격리", "on": [1], "note": "Firecracker micro VM으로 격리합니다"}],
  },
  "w7d1-8-sap-c02": {
    boxes: [{"name": "ECS Anywhere", "sub": "컨트롤 플레인 AWS"}, {"name": "EKS Anywhere", "sub": "컨트롤 플레인 온프레"}],
    options: [{"label": "AWS의 ECS와 함께 관리, 인터넷 연결 있음", "on": [0], "note": "컨트롤 플레인 호출을 위해 연결이 필요합니다"}, {"label": "인터넷이 끊겨도 K8s 운영(에어갭)", "on": [1], "note": "온프레에서 EKS-D로 완전 격리 운영합니다"}],
  },
  "w7d1-9-sap-c02": {
    boxes: [{"name": "FARGATE", "sub": "On-Demand"}, {"name": "FARGATE_SPOT", "sub": "최대 약 70% 절감"}, {"name": "EC2 ASG", "sub": "노드 용량"}],
    options: [{"label": "중단되면 안 되는 핵심 Task", "on": [0], "note": "안정적인 기본 용량입니다"}, {"label": "중단 허용 배치 작업", "on": [1], "note": "Spot이라 중단될 수 있지만 저렴합니다"}, {"label": "GPU·특수 인스턴스", "on": [2], "note": "ASG 기반 capacity provider를 씁니다"}],
  },
  "w7d2-1-sap-c02": {
    boxes: [{"name": "Managed Node Group", "sub": "AWS가 노드 수명 주기 관리"}, {"name": "Self-managed", "sub": "직접 ASG·AMI 관리"}, {"name": "Fargate Profile", "sub": "노드 없음"}],
    options: [{"label": "표준 운영, 패치·교체 자동화", "on": [0], "note": "가장 흔한 선택입니다"}, {"label": "커스텀 AMI·완전한 제어", "on": [1], "note": "운영 부담이 가장 큽니다"}, {"label": "노드 관리를 아예 없앰", "on": [2], "note": "Pod 단위로 실행합니다"}],
  },
  "w7d2-3-sap-c02": {
    boxes: [{"name": "Cluster Autoscaler", "sub": "ASG 경유, 1~3분"}, {"name": "Karpenter", "sub": "EC2 Fleet 직접, 30초~1분"}],
    options: [{"label": "Pending Pod에 맞는 인스턴스를 매번 최적 선택", "on": [1], "note": "ASG에 묶이지 않습니다"}, {"label": "이미 ASG 기반으로 운영", "on": [0], "note": "스케일다운 중심입니다"}, {"label": "노드 통합으로 비용 절감", "on": [1], "note": "재배치와 통합을 합니다"}],
  },
  "w7d2-5-sap-c02": {
    boxes: [{"name": "VPC CNI", "sub": "Pod 네트워킹"}, {"name": "CoreDNS", "sub": "내부 DNS"}, {"name": "EBS CSI", "sub": "PV 프로비저닝"}, {"name": "LB Controller", "sub": "ALB/NLB 생성"}],
    options: [{"label": "Pod IP가 VPC IP", "on": [0], "note": "VPC CNI 입니다"}, {"label": "클러스터 내부 이름 해석", "on": [1], "note": "CoreDNS 입니다"}, {"label": "PVC로 EBS를 동적 생성", "on": [2], "note": "1.23부터 사실상 필수입니다"}, {"label": "Ingress로 ALB 생성", "on": [3], "note": "AWS Load Balancer Controller입니다"}],
  },
  "w7d3-2-sap-c02": {
    boxes: [{"name": "0.25 vCPU", "sub": "0.5~2 GB"}, {"name": "1 vCPU", "sub": "2~8 GB"}, {"name": "4 vCPU", "sub": "8~30 GB"}, {"name": "16 vCPU", "sub": "32~120 GB"}],
    options: [{"label": "가벼운 사이드카", "on": [0], "note": "가장 작은 조합입니다"}, {"label": "일반 API 서버", "on": [1], "note": "메모리를 1GB 단위로 고릅니다"}, {"label": "중대형 서비스", "on": [2], "note": "8~30GB 범위입니다"}, {"label": "메모리 집약 대형 Task", "on": [3], "note": "32~120GB, 8GB 단위입니다"}],
  },
  "w7d3-4-sap-c02": {
    boxes: [{"name": "EC2 Instance SP", "sub": "~72%, family·region 고정"}, {"name": "Compute SP", "sub": "~66%, 서비스 자유"}],
    options: [{"label": "EC2만 쓰고 구성이 고정", "on": [0], "note": "할인율은 더 높지만 유연성이 낮습니다"}, {"label": "EC2·Fargate·Lambda를 섞어 사용", "on": [1], "note": "서비스를 옮겨도 약정이 적용됩니다"}, {"label": "Fargate로 갈아탈 계획", "on": [1], "note": "Instance SP는 Fargate에 적용되지 않습니다"}],
  },
  "w7d3-8-sap-c02": {
    boxes: [{"name": "Lambda", "sub": "짧고 빈번"}, {"name": "Fargate", "sub": "중간·가변"}, {"name": "EC2", "sub": "장시간·GPU"}],
    options: [{"label": "100ms × 1만 회/일", "on": [0], "note": "짧고 잦으면 Lambda가 최적입니다"}, {"label": "5분 × 100회/일", "on": [1], "note": "Lambda 한도에 가깝고 EC2는 유휴가 큽니다"}, {"label": "24/7 일정 부하", "on": [2], "note": "RI/SP를 적용하면 가장 쌉니다"}, {"label": "GPU 추론", "on": [2], "note": "G/P 시리즈입니다"}],
  },
  "w7d4-2-sap-c02": {
    boxes: [{"name": "Cloud Map", "sub": "레지스트리"}, {"name": "Service Connect", "sub": "ECS 통합 경량 메시"}, {"name": "App Mesh", "sub": "풀 서비스 메시"}],
    options: [{"label": "서비스 이름 → IP 조회만", "on": [0], "note": "DNS나 HTTP API로 조회합니다"}, {"label": "ECS 서비스 간 호출에 재시도·관찰성", "on": [1], "note": "Envoy 사이드카를 자동 주입합니다"}, {"label": "세밀한 가중치 라우팅·서킷 브레이커", "on": [2], "note": "완전한 기능이지만 지원이 종료되었습니다"}],
  },
  "w7d4-7-sap-c02": {
    boxes: [{"name": "App Mesh Router", "sub": "1% 임의"}, {"name": "ALB Weighted TG", "sub": "1% 단위"}, {"name": "CodeDeploy Blue/Green", "sub": "정해진 비율"}],
    options: [{"label": "헤더로 내부 직원만 v2", "on": [0], "note": "메시 단에서 가장 세밀하게 제어합니다"}, {"label": "로드 밸런서에서 5% 보내기", "on": [1], "note": "Target Group 가중치를 씁니다"}, {"label": "자동 전환과 롤백", "on": [2], "note": "Linear/Canary 정해진 비율로 전환합니다"}],
  },
  "w7d4-8-sap-c02": {
    boxes: [{"name": "API Gateway+Cognito+WAF", "sub": "외부 인증"}, {"name": "ALB", "sub": "외부 단순 라우팅"}, {"name": "NLB", "sub": "TCP/UDP·정적 IP"}, {"name": "Service Mesh", "sub": "내부 East-West"}],
    options: [{"label": "외부 HTTPS, 인증·WAF", "on": [0], "note": "North-South 입구입니다"}, {"label": "외부 HTTPS 단순 라우팅", "on": [1], "note": "ALB로 충분합니다"}, {"label": "외부 TCP + 정적 IP", "on": [2], "note": "초고성능이 필요할 때 씁니다"}, {"label": "내부 서비스 간 gRPC", "on": [3], "note": "메시가 East-West를 맡습니다"}],
  },
  "w7d5-1-sap-c02": {
    boxes: [{"name": "App Runner", "sub": "운영 0"}, {"name": "EKS", "sub": "K8s·멀티 클라우드"}, {"name": "ECS", "sub": "AWS 단순"}, {"name": "Fargate", "sub": "운영 최소"}, {"name": "EC2 Launch", "sub": "고밀도"}, {"name": "Karpenter", "sub": "빠른 노드"}, {"name": "Pod Identity / IRSA", "sub": "Pod 권한"}, {"name": "Service Connect", "sub": "ECS 경량 메시"}],
    options: [{"label": "배포 단순, 운영 0 최우선", "on": [0], "note": "신규 고객 제한 안내가 있으니 본문을 확인합니다"}, {"label": "K8s 표준·멀티 클라우드 이식성", "on": [1], "note": "K8s API 호환이 핵심입니다"}, {"label": "AWS 안에서 단순하게", "on": [2], "note": "학습 곡선이 낮고 컨트롤 플레인이 무료입니다"}, {"label": "노드 관리 부담 최소", "on": [3], "note": "서버리스 데이터 플레인입니다"}, {"label": "빈 패킹·고밀도·GPU", "on": [4], "note": "노드를 직접 다룹니다"}, {"label": "빠른 스케일·Spot 자동 선택", "on": [5], "note": "ASG를 건너뛰고 직접 프로비저닝합니다"}, {"label": "Pod별 권한, 다중 클러스터 재사용", "on": [6], "note": "노드 Instance Profile은 안티패턴입니다"}, {"label": "ECS 서비스 간 가벼운 메시", "on": [7], "note": "Envoy 사이드카가 자동 주입됩니다"}],
  },
  "w8d1-2-sap-c02": {
    boxes: [{"name": "계정 동시성", "sub": "리전 공유 풀 기본 1,000"}, {"name": "Reserved", "sub": "특정 함수 예약 + 상한"}, {"name": "Provisioned", "sub": "미리 따뜻한 N개"}],
    options: [{"label": "한 함수가 폭주해 다른 함수까지 영향", "on": [0], "note": "풀을 공유하므로 서로 영향을 줍니다"}, {"label": "중요 함수에 격리와 상한", "on": [1], "note": "예약한 만큼만 쓰고 그 이상은 못 씁니다"}, {"label": "콜드 스타트 0", "on": [2], "note": "비용이 발생합니다"}],
  },
  "w8d1-4-sap-c02": {
    boxes: [{"name": "2019 이전", "sub": "호출마다 ENI 생성"}, {"name": "Hyperplane ENI", "sub": "공유 ENI"}],
    options: [{"label": "VPC 안의 Lambda가 느리게 시작", "on": [0], "note": "호출마다 ENI를 만들어 지연이 컸습니다"}, {"label": "초당 수백 건 쿼리, 동시 실행 증가", "on": [1], "note": "ENI를 서브넷·SG 조합으로 공유해 폭증에도 안정적입니다"}],
  },
  "w8d1-5-sap-c02": {
    boxes: [{"name": "동기", "sub": "호출자가 재시도"}, {"name": "비동기", "sub": "Lambda 자동 2회"}, {"name": "스트림 폴", "sub": "ESM 재시도"}],
    options: [{"label": "API Gateway, ALB 호출", "on": [0], "note": "Lambda는 재시도하지 않습니다"}, {"label": "S3 이벤트, SNS, EventBridge", "on": [1], "note": "총 3회 시도 후 DLQ나 Destination으로 보냅니다"}, {"label": "SQS·Kinesis", "on": [2], "note": "Event Source Mapping이 재시도하고 Partial Batch를 씁니다"}],
  },
  "w8d1-7-sap-c02": {
    boxes: [{"name": "zip + Layer", "sub": "50MB / 250MB unzipped"}, {"name": "Container Image", "sub": "10GB"}],
    options: [{"label": "일반 함수 + 공통 라이브러리", "on": [0], "note": "Layer는 5개까지 붙입니다"}, {"label": "ML 모델, ffmpeg, headless Chrome", "on": [1], "note": "큰 바이너리는 컨테이너 이미지로 담습니다"}],
  },
  "w8d2-2-sap-c02": {
    boxes: [{"name": "Standard", "sub": "최대 1년, 전이당 과금"}, {"name": "Express", "sub": "최대 5분, 호출·시간 과금"}],
    options: [{"label": "주문 처리, 사람 승인, 장기 ETL", "on": [0], "note": "정확히 1회 실행과 90일 이력을 줍니다"}, {"label": "IoT 이벤트, 고빈도 짧은 처리", "on": [1], "note": "Lambda처럼 호출과 시간으로 과금합니다"}, {"label": "실행 그래프를 콘솔에서 확인", "on": [0], "note": "Express는 CloudWatch Logs 기반입니다"}],
  },
  "w8d2-3-sap-c02": {
    boxes: [{"name": "Task", "sub": "호출"}, {"name": "Choice", "sub": "분기"}, {"name": "Parallel", "sub": "고정 N개 병렬"}, {"name": "Map", "sub": "배열 병렬"}, {"name": "Wait", "sub": "대기"}, {"name": "Pass", "sub": "그대로 전달"}, {"name": "Succeed/Fail", "sub": "종료"}],
    options: [{"label": "Lambda나 서비스 API 호출", "on": [0], "note": "가장 자주 쓰입니다"}, {"label": "조건에 따라 다른 길", "on": [1], "note": "if/switch 입니다"}, {"label": "서로 다른 3개 작업을 동시에", "on": [2], "note": "분기 수가 고정입니다"}, {"label": "배열의 각 요소를 병렬로", "on": [3], "note": "분기 수가 데이터에 따라 달라집니다"}, {"label": "10분 뒤 재개", "on": [4], "note": "시간이나 타임스탬프를 기다립니다"}, {"label": "테스트용 스텁", "on": [5], "note": "입력을 그대로 넘깁니다"}, {"label": "흐름 종료", "on": [6], "note": "성공 또는 실패로 끝냅니다"}],
  },
  "w8d2-4-sap-c02": {
    boxes: [{"name": "Request-Response", "sub": "호출 후 바로 다음"}, {"name": ".sync", "sub": "Job 완료까지 대기"}, {"name": ".waitForTaskToken", "sub": "외부 콜백 대기"}],
    options: [{"label": "Lambda를 호출하고 응답만 받는다", "on": [0], "note": "응답이 오면 즉시 다음 state입니다"}, {"label": "Glue·Batch Job이 끝날 때까지", "on": [1], "note": "완료까지 동기로 기다립니다"}, {"label": "사람 승인 같은 외부 응답", "on": [2], "note": "토큰을 넘기고 콜백을 기다립니다"}],
  },
  "w8d2-7-sap-c02": {
    boxes: [{"name": "Map", "sub": "인라인, 동시 40"}, {"name": "Distributed Map", "sub": "S3 입력, 10,000 병렬"}],
    options: [{"label": "수십 개 항목", "on": [0], "note": "동시성이 작은 일반 Map이면 충분합니다"}, {"label": "S3의 100만 개 파일 일괄 처리", "on": [1], "note": "child execution으로 대규모 병렬 처리합니다"}],
  },
  "w8d2-8-sap-c02": {
    boxes: [{"name": "Step Functions", "sub": "범용"}, {"name": "Glue Workflows", "sub": "ETL 전용"}, {"name": "EventBridge Pipes", "sub": "1:1 연결"}],
    options: [{"label": "복잡 분기·보상·외부 콜백", "on": [0], "note": "범용 워크플로우 엔진입니다"}, {"label": "Crawler + Job 시퀀스", "on": [1], "note": "Spark ETL 전용입니다"}, {"label": "SQS → 필터 → 대상", "on": [2], "note": "코드 없이 필터·변환합니다"}],
  },
  "w8d2-12-sap-c02": {
    boxes: [{"name": "durable functions", "sub": "코드로 작성"}, {"name": "Step Functions", "sub": "시각적, 서비스 통합"}],
    options: [{"label": "일반 언어로 쓰고 로직이 Lambda 안", "on": [0], "note": "최대 1년 실행하는 복원력 있는 코드입니다"}, {"label": "여러 서비스를 시각적으로 엮기", "on": [1], "note": "비기술 이해관계자 검토가 쉽습니다"}],
  },
  "w8d3-2-sap-c02": {
    boxes: [{"name": "Default Bus", "sub": "AWS 서비스 이벤트"}, {"name": "Custom Bus", "sub": "도메인 이벤트"}, {"name": "Partner Bus", "sub": "SaaS 이벤트"}],
    options: [{"label": "EC2 상태 변경, S3 객체 생성", "on": [0], "note": "계정마다 자동으로 하나 있습니다"}, {"label": "OrderPlaced, UserRegistered", "on": [1], "note": "PutEvents API로 발행합니다"}, {"label": "Shopify, Datadog, Auth0", "on": [2], "note": "SaaS 이벤트를 직접 수신합니다"}],
  },
  "w8d3-8-sap-c02": {
    boxes: [{"name": "SNS", "sub": "Pub/Sub, 고처리량"}, {"name": "EventBridge", "sub": "콘텐츠 기반 라우팅"}],
    options: [{"label": "초고처리량 팬아웃·SMS·Email", "on": [0], "note": "Topic당 처리량이 매우 높습니다"}, {"label": "JSON 깊은 필드 필터, SaaS 연동", "on": [1], "note": "스키마·Archive·API Destination을 지원합니다"}, {"label": "과거 이벤트를 다시 재생", "on": [1], "note": "Archive와 Replay가 있습니다"}],
  },
  "w8d3-10-sap-c02": {
    boxes: [{"name": "EventBridge", "sub": "이벤트 라우팅"}, {"name": "Kinesis Data Streams", "sub": "순서 있는 스트림"}, {"name": "Kafka (MSK)", "sub": "분산 로그"}],
    options: [{"label": "이벤트 한 건씩 라우팅", "on": [0], "note": "순서는 보장하지 않습니다"}, {"label": "실시간 분석, 샤드 내 순서", "on": [1], "note": "샤드당 1MB/s 입니다"}, {"label": "로그 집계, 이벤트 소싱, 무제한 보존", "on": [2], "note": "오프셋을 재설정해 재처리합니다"}],
  },
  "w8d4-1-sap-c02": {
    boxes: [{"name": "REST", "sub": "엔드포인트 여러 개"}, {"name": "GraphQL", "sub": "쿼리 하나"}],
    options: [{"label": "필요한 필드가 일부인데 30개가 옴 (Overfetching)", "on": [1], "note": "클라이언트가 필요한 필드만 요청합니다"}, {"label": "화면 하나에 호출 여러 번 (Underfetching)", "on": [1], "note": "한 번의 쿼리로 관련 데이터를 가져옵니다"}],
  },
  "w8d4-2-sap-c02": {
    boxes: [{"name": "API Key", "sub": "식별, 최대 1년"}, {"name": "IAM", "sub": "SigV4 서비스 간"}, {"name": "Cognito User Pool", "sub": "사용자·그룹"}, {"name": "OIDC", "sub": "외부 IdP"}, {"name": "Lambda Authorizer", "sub": "커스텀"}],
    options: [{"label": "공개 데모·익명 읽기", "on": [0], "note": "인증이 아니라 식별이며 보안용이 아닙니다"}, {"label": "서비스 간 호출", "on": [1], "note": "SigV4 서명으로 인가합니다"}, {"label": "사용자 로그인과 그룹 인가", "on": [2], "note": "Cognito 그룹 기반입니다"}, {"label": "Google·Okta 로그인", "on": [3], "note": "외부 IdP 토큰을 검증합니다"}, {"label": "레거시 JWT·커스텀 로직", "on": [4], "note": "Lambda가 인가를 결정합니다"}],
  },
  "w8d4-3-sap-c02": {
    boxes: [{"name": "Standard", "sub": "수만 TPS, at-least-once"}, {"name": "FIFO", "sub": "300 TPS, 순서·중복 제거"}],
    options: [{"label": "일반 작업 큐, 최대 처리량", "on": [0], "note": "순서와 중복을 보장하지 않습니다"}, {"label": "결제·회계처럼 순서가 중요", "on": [1], "note": "MessageGroupId 안에서 순서를 보장합니다"}, {"label": "FIFO 처리량 확장", "on": [1], "note": "High Throughput FIFO로 수천 TPS까지 늘립니다"}],
  },
  "w8d4-6-sap-c02": {
    boxes: [{"name": "SQS", "sub": "1회 소비 후 삭제"}, {"name": "Kinesis", "sub": "재처리 가능한 스트림"}],
    options: [{"label": "작업 큐, 백그라운드 처리", "on": [0], "note": "한 메시지는 한 워커만 처리합니다"}, {"label": "실시간 분석과 아카이브를 동시에", "on": [1], "note": "소비자마다 각자 offset으로 읽습니다"}, {"label": "과거 데이터를 다시 읽기", "on": [1], "note": "24시간~365일 보존 안에서 재읽기합니다"}],
  },
  "w8d5-1-sap-c02": {
    boxes: [{"name": "Lambda", "sub": "동시성·콜드 스타트"}, {"name": "Step Functions", "sub": "상태 머신·Saga"}, {"name": "EventBridge", "sub": "이벤트 라우팅"}, {"name": "AppSync", "sub": "GraphQL"}, {"name": "SQS/SNS/Kinesis", "sub": "메시징"}],
    options: [{"label": "콜드 스타트 줄이기, 동시성 격리", "on": [0], "note": "Provisioned·SnapStart·Reserved를 씁니다"}, {"label": "장기 워크플로우 + 보상", "on": [1], "note": "Standard와 Catch/Compensate입니다"}, {"label": "도메인 이벤트 + 풍부한 필터", "on": [2], "note": "Custom Bus + Rule입니다"}, {"label": "클라이언트 데이터 계약, 실시간 구독", "on": [3], "note": "Subscription은 WebSocket입니다"}, {"label": "작업 큐 vs 스트림 vs 팬아웃", "on": [4], "note": "1회 소비는 SQS, 재처리는 Kinesis, 팬아웃은 SNS입니다"}],
  },
  "w9d1-1-sap-c02": {
    boxes: [{"name": "Schema-on-Write", "sub": "웨어하우스: 변환 후 적재"}, {"name": "Schema-on-Read", "sub": "레이크: 원본 저장, 읽을 때 해석"}],
    options: [{"label": "스키마가 자주 바뀌는 로그·JSON", "on": [1], "note": "원본을 그대로 두고 읽을 때 스키마를 적용합니다"}, {"label": "정제된 BI 리포트", "on": [0], "note": "적재 전에 구조를 강제합니다"}],
  },
  "w9d1-3-sap-c02": {
    boxes: [{"name": "CSV/JSON", "sub": "행 지향, 전부 스캔"}, {"name": "Parquet", "sub": "열 지향, 필요한 열만"}],
    options: [{"label": "SELECT user_id 한 열", "on": [1], "note": "열만 읽어 스캔량이 크게 줄어듭니다"}, {"label": "Athena 비용 절감", "on": [1], "note": "스캔한 바이트로 과금하므로 직결됩니다"}, {"label": "1MB 미만 파일이 수백만 개", "on": [0], "note": "작은 파일이 많으면 Parquet이어도 느립니다"}],
  },
  "w9d1-8-sap-c02": {
    boxes: [{"name": "일반 레이크", "sub": "트랜잭션 없음"}, {"name": "Iceberg/Hudi/Delta", "sub": "테이블 포맷"}],
    options: [{"label": "GDPR로 특정 사용자 레코드 삭제", "on": [1], "note": "행 단위 업데이트·삭제를 지원합니다"}, {"label": "쓰는 도중 읽는 쿼리의 일관성", "on": [1], "note": "ACID 트랜잭션과 스냅샷을 줍니다"}, {"label": "단순한 append 전용 로그", "on": [0], "note": "굳이 필요 없습니다"}],
  },
  "w9d2-2-sap-c02": {
    boxes: [{"name": "KEY", "sub": "컬럼 해시"}, {"name": "ALL", "sub": "전체 복제"}, {"name": "EVEN", "sub": "라운드 로빈"}, {"name": "AUTO", "sub": "Redshift 선택"}],
    options: [{"label": "큰 fact와 조인하는 키", "on": [0], "note": "같은 키로 분산하면 조인이 로컬에서 끝납니다"}, {"label": "1만 행 작은 dimension", "on": [1], "note": "모든 노드에 복제해 네트워크 이동을 없앱니다"}, {"label": "조인이 없는 단독 큰 테이블", "on": [2], "note": "균등하게 흩뿌립니다"}, {"label": "잘 모를 때", "on": [3], "note": "크기에 따라 자동 조정합니다"}],
  },
  "w9d2-3-sap-c02": {
    boxes: [{"name": "COMPOUND", "sub": "순서대로 정렬"}, {"name": "INTERLEAVED", "sub": "여러 컬럼 동등"}],
    options: [{"label": "첫 번째 컬럼으로 주로 필터", "on": [0], "note": "Zone Map으로 블록을 건너뜁니다"}, {"label": "여러 컬럼을 번갈아 필터", "on": [1], "note": "컬럼 동등 가중치로 정렬합니다"}],
  },
  "w9d2-5-sap-c02": {
    boxes: [{"name": "DC2", "sub": "로컬 SSD, 소량"}, {"name": "RA3", "sub": "RMS 분리, 대량"}, {"name": "Serverless", "sub": "RPU 자동"}],
    options: [{"label": "수백 GB 미만 고정 워크로드", "on": [0], "note": "로컬 SSD 결합형입니다"}, {"label": "대량·예측 가능한 정상 부하", "on": [1], "note": "스토리지와 컴퓨트를 분리합니다"}, {"label": "가변·간헐적 부하", "on": [2], "note": "노드 관리가 없고 RPU-시간으로 과금합니다"}],
  },
  "w9d2-7-sap-c02": {
    boxes: [{"name": "Federated Query", "sub": "실시간 직접 조회"}, {"name": "Zero-ETL", "sub": "CDC로 자동 복제"}],
    options: [{"label": "Aurora 데이터를 지금 이 순간 조회", "on": [0], "note": "ETL 없이 운영 DB를 직접 읽습니다. 운영 DB에 부하를 줄 수 있습니다"}, {"label": "OLTP를 거의 실시간으로 분석", "on": [1], "note": "변경이 자동으로 Redshift에 복제됩니다"}],
  },
  "w9d3-3-sap-c02": {
    boxes: [{"name": "EMR on EC2", "sub": "최대 통제"}, {"name": "EMR on EKS", "sub": "K8s 통합"}, {"name": "EMR Serverless", "sub": "운영 부담 최소"}],
    options: [{"label": "커스텀 AMI·부트스트랩 필요", "on": [0], "note": "가장 많은 통제력을 줍니다"}, {"label": "이미 EKS로 컨테이너 표준화", "on": [1], "note": "같은 클러스터를 공유합니다"}, {"label": "간헐적 잡, 클러스터 관리 싫음", "on": [2], "note": "워커 실행 시간만 과금합니다. 항상 더 싼 것은 아닙니다"}],
  },
  "w9d3-4-sap-c02": {
    boxes: [{"name": "EMR", "sub": "5~10분 시작, 최대 통제"}, {"name": "Glue", "sub": "서버리스 Spark, DPU"}, {"name": "Athena", "sub": "즉시, 스캔량 과금"}],
    options: [{"label": "애드혹 SQL 질의", "on": [2], "note": "SQL로 충분하면 Athena입니다"}, {"label": "정형 ETL, 클러스터 운영 싫음", "on": [1], "note": "서버리스 Spark입니다"}, {"label": "무겁고 반복적, 커스텀 튜닝", "on": [0], "note": "특수 컴포넌트까지 쓸 수 있습니다"}],
  },
  "w9d3-7-sap-c02": {
    boxes: [{"name": "MWAA", "sub": "Python DAG, 환경 상시 비용"}, {"name": "Step Functions", "sub": "ASL, 서버리스"}],
    options: [{"label": "이미 Airflow 사용·멀티클라우드 이식", "on": [0], "note": "복잡한 Python 로직과 풍부한 Operator가 강점입니다"}, {"label": "이벤트 기반 서버리스, 운영 0", "on": [1], "note": "200+ AWS 서비스를 네이티브로 통합합니다"}, {"label": "가끔 도는 소규모 워크플로", "on": [1], "note": "MWAA 환경은 상시 비용이 듭니다"}],
  },
  "w9d4-1-sap-c02": {
    boxes: [{"name": "IAM·버킷 정책", "sub": "객체(prefix) 수준"}, {"name": "Lake Formation", "sub": "DB·테이블·컬럼·행·셀"}],
    options: [{"label": "이 S3 prefix만 읽기", "on": [0], "note": "객체 단위 권한입니다"}, {"label": "PII 컬럼은 제외하고 조회", "on": [1], "note": "컬럼 수준 보안(CLS)입니다"}, {"label": "특정 지역 행만 노출", "on": [1], "note": "행 수준 보안(데이터 필터)입니다"}],
  },
  "w9d4-7-sap-c02": {
    boxes: [{"name": "MSK", "sub": "Kafka 표준, 이식성"}, {"name": "Kinesis", "sub": "AWS 네이티브, 단순"}],
    options: [{"label": "기존 Kafka 자산·멀티클라우드", "on": [0], "note": "Kafka 커넥터 생태계를 그대로 씁니다"}, {"label": "빠른 시작, Lambda·Firehose 통합", "on": [1], "note": "AWS 서비스와 깊게 통합됩니다"}, {"label": "온프레 Kafka로 이전 가능성", "on": [0], "note": "표준 Kafka라 이식이 쉽습니다"}],
  },
  "w9d5-2-sap-c02": {
    boxes: [{"name": "Glue vs EMR", "sub": "운영 직접 할 것인가"}, {"name": "Athena vs Redshift", "sub": "애드혹 vs 정형 고성능"}, {"name": "Spectrum vs Federated", "sub": "S3 vs 운영 DB"}, {"name": "Federated vs Zero-ETL", "sub": "실시간 직접 vs CDC 복제"}, {"name": "MSK vs Kinesis", "sub": "이식성 vs 단순"}, {"name": "Lake Formation vs IAM", "sub": "행·열 vs 객체"}, {"name": "MWAA vs Step Functions", "sub": "Airflow vs 서버리스"}],
    options: [{"label": "클러스터 운영 싫다", "on": [0], "note": "Glue(서버리스 ETL)입니다"}, {"label": "S3에 대한 애드혹 질의", "on": [1], "note": "Athena입니다"}, {"label": "Redshift에서 S3 데이터 조회", "on": [2], "note": "Spectrum입니다. 운영 DB는 Federated Query입니다"}, {"label": "운영 DB 부하 없이 거의 실시간 분석", "on": [3], "note": "Zero-ETL이 CDC로 복제합니다"}, {"label": "기존 Kafka 자산", "on": [4], "note": "MSK입니다"}, {"label": "테이블 내부 입도 권한", "on": [5], "note": "Lake Formation입니다"}, {"label": "이식성 있는 복잡한 DAG", "on": [6], "note": "MWAA입니다"}],
  },
  "w10d1-2-sap-c02": {
    boxes: [{"name": "Real-Time", "sub": "수십 ms, 25MB"}, {"name": "Serverless", "sub": "간헐적, 4MB"}, {"name": "Asynchronous", "sub": "큰 페이로드·긴 추론"}, {"name": "Batch Transform", "sub": "데이터셋 전체"}],
    options: [{"label": "항상 낮은 지연, 안정적 트래픽", "on": [0], "note": "항상 켜져 있는 인스턴스에 동기 요청을 보냅니다"}, {"label": "트래픽이 드문드문, 유휴 비용 싫음", "on": [1], "note": "콜드 스타트가 있고 페이로드가 작아야 합니다"}, {"label": "500MB 이미지, 추론에 수 분", "on": [2], "note": "요청을 큐에 두고 결과를 S3에 씁니다"}, {"label": "수백만 건 일괄 점수 계산", "on": [3], "note": "엔드포인트 없이 작업으로 처리합니다"}],
  },
  "w10d1-3-sap-c02": {
    boxes: [{"name": "Multi-Model Endpoint", "sub": "같은 컨테이너, 모델 동적 로드"}, {"name": "Multi-Container", "sub": "서로 다른 프레임워크"}],
    options: [{"label": "고객사별 맞춤 모델 수천 개", "on": [0], "note": "모델을 S3에서 필요할 때 로드해 인스턴스를 공유합니다"}, {"label": "TensorFlow와 PyTorch 모델을 한 엔드포인트에", "on": [1], "note": "컨테이너를 나란히 올립니다"}],
  },
  "w10d1-6-sap-c02": {
    boxes: [{"name": "A/B", "sub": "가중치로 비교"}, {"name": "Canary", "sub": "일부부터 점진"}, {"name": "Shadow", "sub": "복제 트래픽, 응답 미사용"}],
    options: [{"label": "두 모델 성능을 실사용으로 비교", "on": [0], "note": "Production Variant에 가중치를 줍니다"}, {"label": "작게 시작해 문제가 없으면 확대", "on": [1], "note": "위험을 제한합니다"}, {"label": "새 모델이 실제 트래픽에서 어떨지 사용자 영향 없이 확인", "on": [2], "note": "요청을 복제해 보내고 응답은 버립니다"}],
  },
  "w10d2-1-sap-c02": {
    boxes: [{"name": "멀티 벤더", "sub": "한 API로 모델 교체"}, {"name": "서버리스", "sub": "GPU 관리 없음"}, {"name": "프라이빗", "sub": "데이터 학습 비사용"}],
    options: [{"label": "모델을 바꿔 비교", "on": [0], "note": "같은 API로 Claude·Titan 등을 바꿉니다"}, {"label": "GPU 인스턴스 운영 부담 제거", "on": [1], "note": "토큰 단위로 과금합니다"}, {"label": "사내 데이터 보호", "on": [2], "note": "입력이 기본 모델 학습에 쓰이지 않습니다"}],
  },
  "w10d2-3-sap-c02": {
    boxes: [{"name": "RAG", "sub": "지식 주입, 최신, 출처"}, {"name": "Fine-tuning", "sub": "행동·스타일 조정"}],
    options: [{"label": "사내 정책 문서 챗봇", "on": [0], "note": "문서만 갱신하면 즉시 반영되고 출처를 인용합니다"}, {"label": "출력 형식·말투를 고정", "on": [1], "note": "행동을 학습시킵니다"}, {"label": "최신 지식을 계속 반영", "on": [0], "note": "파인튜닝은 매번 재학습이 필요합니다"}],
  },
  "w10d2-4-sap-c02": {
    boxes: [{"name": "Knowledge Bases", "sub": "RAG 자동 구성"}, {"name": "Agents", "sub": "도구 사용·다단계"}, {"name": "Guardrails", "sub": "입출력 안전장치"}],
    options: [{"label": "S3 문서로 RAG를 빠르게", "on": [0], "note": "청킹·임베딩·검색을 자동화합니다"}, {"label": "주문 조회 API를 호출해 처리", "on": [1], "note": "함수 호출로 다단계 작업을 합니다"}, {"label": "PII 마스킹, 유해 주제 차단", "on": [2], "note": "프롬프트 인젝션 방어에도 쓰입니다"}],
  },
  "w10d2-5-sap-c02": {
    boxes: [{"name": "OpenSearch Serverless", "sub": "기본, 운영 최소"}, {"name": "Aurora + pgvector", "sub": "SQL+벡터 통합"}, {"name": "Neptune Analytics", "sub": "그래프+벡터"}, {"name": "Kendra", "sub": "권한·커넥터 사내 검색"}],
    options: [{"label": "일반 RAG, 운영 부담 최소", "on": [0], "note": "Bedrock KB의 기본 선택입니다"}, {"label": "이미 Aurora를 쓰고 관계형과 함께", "on": [1], "note": "한 DB에서 SQL과 벡터를 씁니다"}, {"label": "지식 그래프 기반 GraphRAG", "on": [2], "note": "관계를 활용해 검색합니다"}, {"label": "권한이 걸린 사내 문서 검색", "on": [3], "note": "커넥터와 ACL을 지원합니다"}],
  },
  "w10d2-8-sap-c02": {
    boxes: [{"name": "자동 평가", "sub": "데이터셋 기반"}, {"name": "사람 평가", "sub": "전문가 평점"}, {"name": "LLM-as-a-judge", "sub": "판정 모델"}, {"name": "RAG 평가", "sub": "검색+생성 품질"}],
    options: [{"label": "대규모를 빠르게 점검", "on": [0], "note": "빌트인·직접 만든 프롬프트 데이터셋을 씁니다"}, {"label": "도메인 전문가의 평가가 필요", "on": [1], "note": "지표별 평점과 선호를 입력합니다"}, {"label": "사람 없이 규모 있게 채점", "on": [2], "note": "두 번째 LLM이 응답을 점수화합니다"}, {"label": "청크 전략이 다른 두 KB 비교", "on": [3], "note": "검색 관련도와 응답 품질을 측정합니다"}],
  },
  "w10d3-2-sap-c02": {
    boxes: [{"name": "Comprehend", "sub": "텍스트 이해"}, {"name": "Translate", "sub": "번역"}, {"name": "Transcribe", "sub": "음성→텍스트"}, {"name": "Polly", "sub": "텍스트→음성"}, {"name": "Textract", "sub": "문서 OCR"}, {"name": "Rekognition", "sub": "이미지·영상"}],
    options: [{"label": "고객 리뷰의 감정·엔티티 분석", "on": [0], "note": "감정·엔티티·PII 탐지입니다"}, {"label": "다국어 실시간 번역", "on": [1], "note": "텍스트 번역입니다"}, {"label": "콜센터 통화를 텍스트로", "on": [2], "note": "화자 분리와 자막까지 제공합니다"}, {"label": "글을 음성으로 읽어 주기", "on": [3], "note": "Neural TTS입니다"}, {"label": "영수증·양식·표 추출", "on": [4], "note": "레이아웃 구조를 이해합니다"}, {"label": "객체·얼굴·부적절 콘텐츠 검수", "on": [5], "note": "이미지와 영상을 분석합니다"}],
  },
  "w10d3-3-sap-c02": {
    boxes: [{"name": "DetectDocumentText", "sub": "단순 OCR"}, {"name": "AnalyzeDocument", "sub": "양식·표"}, {"name": "AnalyzeExpense", "sub": "청구서·영수증"}],
    options: [{"label": "스캔한 글자만 필요", "on": [0], "note": "기본 OCR입니다"}, {"label": "양식의 키-값, 표 추출", "on": [1], "note": "구조를 이해합니다"}, {"label": "월 수만 건 청구서에서 품목·금액·세금", "on": [2], "note": "비동기 API로 대량 처리합니다"}],
  },
  "w10d3-4-sap-c02": {
    boxes: [{"name": "Comprehend", "sub": "임의 텍스트의 PII"}, {"name": "Macie", "sub": "S3 저장 데이터의 PII"}],
    options: [{"label": "API로 보낸 텍스트에서 PII 마스킹", "on": [0], "note": "DetectPiiEntities 입니다"}, {"label": "S3 버킷에 PII가 있는지 점검", "on": [1], "note": "저장된 데이터를 스캔합니다"}],
  },
  "w10d3-5-sap-c02": {
    boxes: [{"name": "Kendra", "sub": "시맨틱, 자연어 질의"}, {"name": "OpenSearch", "sub": "키워드·로그 검색"}],
    options: [{"label": "\"작년 4분기 휴가 정책이 뭐야?\"", "on": [0], "note": "자연어 질문에 답을 찾습니다"}, {"label": "로그와 키워드 검색, 대시보드", "on": [1], "note": "정확 일치와 집계에 강합니다"}],
  },
  "w10d3-6-sap-c02": {
    boxes: [{"name": "동기", "sub": "작고 빠른 입력"}, {"name": "비동기", "sub": "큰 문서·긴 처리"}, {"name": "배치", "sub": "대량 일괄"}],
    options: [{"label": "짧은 문장 감정 분석", "on": [0], "note": "바로 결과를 받습니다"}, {"label": "수백 쪽 PDF", "on": [1], "note": "작업을 시작하고 완료를 폴링하거나 알림을 받습니다"}, {"label": "수만 건 문서를 한꺼번에", "on": [2], "note": "S3 입력을 일괄 처리합니다"}],
  },
  "w10d3-7-sap-c02": {
    boxes: [{"name": "Lex", "sub": "대화 봇"}, {"name": "Connect", "sub": "콜센터"}, {"name": "Personalize", "sub": "추천"}, {"name": "Fraud Detector", "sub": "사기 탐지"}],
    options: [{"label": "음성·텍스트 챗봇, 인텐트·슬롯", "on": [0], "note": "Alexa와 같은 엔진입니다"}, {"label": "클라우드 콜센터", "on": [1], "note": "Lex·Transcribe와 결합합니다"}, {"label": "상품·콘텐츠 추천", "on": [2], "note": "사용자 행동으로 개인화합니다"}, {"label": "거래 사기 점수", "on": [3], "note": "제공 현황은 본문을 확인합니다"}],
  },
  "w10d4-1-sap-c02": {
    boxes: [{"name": "코드", "sub": "Git 버전"}, {"name": "데이터", "sub": "분포가 변함"}, {"name": "모델", "sub": "학습 결과물"}],
    options: [{"label": "코드는 그대로인데 정확도가 떨어짐", "on": [1], "note": "입력 데이터의 분포가 변했기 때문입니다"}, {"label": "재현을 위해 추적할 것", "on": [0, 1, 2], "note": "코드·데이터·모델 조합을 lineage로 묶습니다"}],
  },
  "w10d4-2-sap-c02": {
    boxes: [{"name": "Data Quality", "sub": "입력 분포, 라벨 불필요"}, {"name": "Model Quality", "sub": "정확도, 라벨 필요"}, {"name": "Bias Drift", "sub": "편향 변화"}, {"name": "Feature Attribution Drift", "sub": "기여도 변화"}],
    options: [{"label": "라벨 없이 드리프트 조기 감지", "on": [0], "note": "기준선과 입력 통계를 비교합니다"}, {"label": "실제 정답과 비교한 정확도", "on": [1], "note": "라벨 지연 때문에 어렵습니다"}, {"label": "특정 그룹에 불공정해지는지", "on": [2], "note": "Clarify 지표로 봅니다"}, {"label": "모델이 보는 피처 중요도가 바뀌는지", "on": [3], "note": "SHAP 기반입니다"}],
  },
  "w10d4-3-sap-c02": {
    boxes: [{"name": "Online Store", "sub": "DynamoDB, 밀리초"}, {"name": "Offline Store", "sub": "S3+Glue, 대량 이력"}],
    options: [{"label": "실시간 추론에서 단건 피처 조회", "on": [0], "note": "저지연으로 가져옵니다"}, {"label": "학습·배치·분석용 과거 이력", "on": [1], "note": "대량 데이터를 읽습니다"}, {"label": "학습과 추론의 피처 불일치(skew) 방지", "on": [0, 1], "note": "같은 정의를 한 곳에서 공유합니다"}],
  },
  "w10d5-1-sap-c02": {
    boxes: [{"name": "AI Services", "sub": "결과 API, 운영 0"}, {"name": "생성형 FM API", "sub": "Bedrock"}, {"name": "ML 플랫폼", "sub": "SageMaker"}, {"name": "자체 구축", "sub": "EC2+OSS"}],
    options: [{"label": "OCR·음성·번역 같은 해결된 문제", "on": [0], "note": "Textract·Transcribe 등을 호출만 합니다"}, {"label": "텍스트 생성·요약·사내 RAG", "on": [1], "note": "모델 API만 호출합니다"}, {"label": "커스텀 모델 학습·MLOps", "on": [2], "note": "모델과 인프라를 통제합니다"}, {"label": "특수 프레임워크 전체 통제", "on": [3], "note": "운영 부담이 가장 큽니다"}],
  },
  "w10d5-4-sap-c02": {
    boxes: [{"name": "Real-Time", "sub": "동기, 상시"}, {"name": "Serverless", "sub": "유휴 비용 0"}, {"name": "Async", "sub": "큐, 큰 페이로드"}, {"name": "Batch", "sub": "데이터셋 일괄"}],
    options: [{"label": "실시간 저지연", "on": [0], "note": "상시 인스턴스 비용이 듭니다"}, {"label": "드문 트래픽·콜드 OK", "on": [1], "note": "요청 시 컨테이너를 띄웁니다"}, {"label": "큰 입력·긴 추론, 요청별", "on": [2], "note": "SQS 큐에 적재하고 0까지 스케일다운도 가능합니다"}, {"label": "데이터셋 전체 일괄", "on": [3], "note": "작업 단위로 처리하고 상시 서빙이 아닙니다"}],
  },
  "w11d1-2-sap-c02": {
    boxes: [{"name": "AWS Owned", "sub": "보이지 않음"}, {"name": "AWS Managed", "sub": "계정별, 1년 자동"}, {"name": "CMK", "sub": "완전 통제"}, {"name": "Imported (BYOK)", "sub": "자동 로테이션 불가"}, {"name": "Custom Key Store", "sub": "CloudHSM, 단일 테넌트"}],
    options: [{"label": "서비스 기본 암호화, 신경 안 씀", "on": [0], "note": "AWS가 공유 키로 처리합니다"}, {"label": "서비스 통합 기본 키", "on": [1], "note": "정책 통제가 제한적입니다"}, {"label": "정책·감사·로테이션 직접 통제", "on": [2], "note": "가장 일반적인 선택입니다"}, {"label": "키 출처를 직접 통제", "on": [3], "note": "자동 로테이션이 불가합니다"}, {"label": "FIPS 140-2 L3, 단일 테넌트", "on": [4], "note": "KMS API와 CloudHSM을 결합합니다"}],
  },
  "w11d1-4-sap-c02": {
    boxes: [{"name": "자동", "sub": "1년마다 새 머터리얼"}, {"name": "수동", "sub": "새 키+별칭 교체"}, {"name": "BYOK", "sub": "자동 불가"}],
    options: [{"label": "대칭 CMK, 관리 부담 최소", "on": [0], "note": "키 ID가 유지되고 옛 머터리얼도 복호화에 남습니다"}, {"label": "비대칭·외부 키", "on": [1], "note": "새 키를 만들고 별칭을 바꿉니다"}, {"label": "Imported Key Material", "on": [2], "note": "직접 교체해야 합니다"}],
  },
  "w11d1-6-sap-c02": {
    boxes: [{"name": "KMS", "sub": "멀티 테넌트, 관리형 HSM"}, {"name": "CloudHSM", "sub": "단일 테넌트, Level 3"}],
    options: [{"label": "관리 부담 없이 암호화", "on": [0], "note": "완전 관리형입니다"}, {"label": "FIPS 140-2 Level 3·전용 HSM 규제", "on": [1], "note": "클러스터와 사용자를 직접 관리합니다"}, {"label": "SSL 오프로드·Oracle TDE", "on": [1], "note": "CloudHSM의 추가 용도입니다"}],
  },
  "w11d2-1-sap-c02": {
    boxes: [{"name": "Macie", "sub": "S3 객체 내용"}, {"name": "GuardDuty", "sub": "계정·네트워크 행동"}, {"name": "Inspector", "sub": "EC2·ECR·Lambda 취약점"}],
    options: [{"label": "S3에 카드 번호·SSN이 있는가", "on": [0], "note": "ML로 민감 데이터를 분류합니다"}, {"label": "이상 로그인, 악성 통신", "on": [1], "note": "로그와 위협 인텔을 분석합니다"}, {"label": "알려진 CVE가 있는가", "on": [2], "note": "CVE 데이터베이스와 매칭합니다"}],
  },
  "w11d2-3-sap-c02": {
    boxes: [{"name": "Recon", "sub": "포트 스캔·정찰"}, {"name": "UnauthorizedAccess", "sub": "비정상 로그인·탈취"}, {"name": "Backdoor·Trojan", "sub": "악성 통신"}],
    options: [{"label": "외부에서 포트 스캔", "on": [0], "note": "정찰 단계입니다"}, {"label": "탈취된 자격 증명 사용", "on": [1], "note": "평소와 다른 접근을 탐지합니다"}, {"label": "C2 서버로의 통신", "on": [2], "note": "위협 인텔과 매칭됩니다"}],
  },
  "w11d3-1-sap-c02": {
    boxes: [{"name": "CSPM", "sub": "설정 점검"}, {"name": "표준", "sub": "CIS·PCI·FSBP"}, {"name": "Finding 집계", "sub": "통합 창구"}],
    options: [{"label": "계정의 리소스 설정이 표준에 맞는가", "on": [0], "note": "자동 점검으로 점수를 냅니다"}, {"label": "여러 계정에 CIS·PCI 적용", "on": [1], "note": "표준을 켜면 통제를 평가합니다"}, {"label": "GuardDuty·Macie·Inspector 결과를 한곳에서", "on": [2], "note": "위임 관리자로 멀티 계정을 모읍니다"}],
  },
  "w11d3-4-sap-c02": {
    boxes: [{"name": "Config", "sub": "리소스 설정 변경·규칙 평가"}, {"name": "CloudTrail", "sub": "API 호출 기록"}, {"name": "CloudTrail Lake", "sub": "이벤트 SQL 쿼리"}],
    options: [{"label": "S3가 퍼블릭으로 바뀌었나", "on": [0], "note": "설정 변경을 기록하고 규칙으로 평가합니다"}, {"label": "누가 언제 무엇을 호출했나", "on": [1], "note": "감사 로그입니다"}, {"label": "몇 달 치 이벤트를 SQL로 분석", "on": [2], "note": "분석 가능한 저장소입니다"}],
  },
  "w11d4-1-sap-c02": {
    boxes: [{"name": "Volumetric", "sub": "L3/L4, UDP/ICMP flood"}, {"name": "Protocol", "sub": "L3/L4, SYN flood"}, {"name": "Application", "sub": "L7, HTTP flood"}],
    options: [{"label": "UDP flood·증폭 공격", "on": [0], "note": "Shield가 자동 흡수합니다"}, {"label": "SYN flood", "on": [1], "note": "Shield가 자동 완화합니다"}, {"label": "HTTP flood, Slowloris", "on": [2], "note": "Shield Advanced와 WAF Rate-Based를 씁니다"}],
  },
  "w11d4-3-sap-c02": {
    boxes: [{"name": "Standard", "sub": "무료, L3/L4"}, {"name": "Advanced", "sub": "$3,000/월~, L3/L4+L7"}],
    options: [{"label": "모든 고객 기본 보호", "on": [0], "note": "SYN/UDP flood를 자동 완화합니다"}, {"label": "DDoS로 스케일 아웃 비용 폭증", "on": [1], "note": "Cost Protection으로 청구를 보호합니다"}, {"label": "24/7 대응 팀 지원", "on": [1], "note": "SRT를 지원합니다"}],
  },
  "w11d4-5-sap-c02": {
    boxes: [{"name": "WAF", "sub": "엣지 L7 웹"}, {"name": "Network Firewall", "sub": "VPC 내부 L3~L7 IDS/IPS"}],
    options: [{"label": "SQL 인젝션 차단", "on": [0], "note": "HTTP 요청을 검사합니다"}, {"label": "VPC 간·아웃바운드 트래픽 검사", "on": [1], "note": "방화벽 엔드포인트로 경로를 강제합니다"}],
  },
  "w11d5-2-sap-c02": {
    boxes: [{"name": "AWS Managed", "sub": "운영 부담 0"}, {"name": "CMK", "sub": "정책·감사 통제"}, {"name": "MRK", "sub": "Cross-Region"}, {"name": "BYOK", "sub": "자동 로테이션 불가"}, {"name": "CloudHSM", "sub": "FIPS L3"}],
    options: [{"label": "서비스 기본 암호화", "on": [0], "note": "정책 통제는 제한적입니다"}, {"label": "정책·로테이션·감사를 직접", "on": [1], "note": "가장 일반적입니다"}, {"label": "DR 리전에서 같은 키로 복호화", "on": [2], "note": "키 머터리얼을 복제합니다"}, {"label": "외부 생성 키·만료", "on": [3], "note": "직접 교체해야 합니다"}, {"label": "단일 테넌트 HSM", "on": [4], "note": "운영 부담이 큽니다"}],
  },
  "w11d5-3-sap-c02": {
    boxes: [{"name": "Macie", "sub": "내용"}, {"name": "GuardDuty", "sub": "행동"}, {"name": "Inspector", "sub": "결함"}],
    options: [{"label": "S3에 신용카드 번호가 저장된 적이 있는가", "on": [0], "note": "콘텐츠 검사입니다"}, {"label": "비정상 로그인·악성 통신", "on": [1], "note": "로그 분석입니다"}, {"label": "EC2·ECR의 CVE", "on": [2], "note": "탐지만 하고 패치는 하지 않습니다"}],
  },
  "w11d5-4-sap-c02": {
    boxes: [{"name": "Security Hub", "sub": "현재"}, {"name": "Detective", "sub": "과거"}, {"name": "Audit Manager", "sub": "증명"}],
    options: [{"label": "지금 표준을 지키는가", "on": [0], "note": "CSPM과 Finding 통합입니다"}, {"label": "이 사건이 어떻게 일어났나", "on": [1], "note": "그래프로 근본 원인을 찾습니다"}, {"label": "감사에 낼 증거", "on": [2], "note": "증거를 자동 수집합니다"}],
  },
  "w11d5-5-sap-c02": {
    boxes: [{"name": "WAF", "sub": "L7"}, {"name": "Shield Standard", "sub": "L3/L4 무료"}, {"name": "Shield Advanced", "sub": "L7+비용 보호"}, {"name": "Firewall Manager", "sub": "일괄 정책"}, {"name": "Network Firewall", "sub": "VPC 내부"}, {"name": "DNS Firewall", "sub": "악성 도메인"}],
    options: [{"label": "OWASP·Rate-Based", "on": [0], "note": "웹 요청을 검사합니다"}, {"label": "기본 DDoS", "on": [1], "note": "자동 완화입니다"}, {"label": "L7 HTTP flood + 스케일 아웃 요금 + 전문가 부재", "on": [2], "note": "Cost Protection과 SRT 24/7을 씁니다"}, {"label": "전 계정에 정책 강제", "on": [3], "note": "자동 배포와 드리프트 시정입니다"}, {"label": "VPC 내부 IDS/IPS", "on": [4], "note": "Suricata 기반입니다"}, {"label": "이름 기반 차단", "on": [5], "note": "VPC 출발 DNS 쿼리를 막습니다"}],
  },
  "w12d1-2-sap-c02": {
    boxes: [{"name": "Compute SP", "sub": "~66%, 가장 유연"}, {"name": "EC2 Instance SP", "sub": "~72%, family·리전 고정"}, {"name": "SageMaker SP", "sub": "~64%, ML 전용"}],
    options: [{"label": "EC2+Fargate+Lambda를 섞어 사용", "on": [0], "note": "리전·OS·family에 상관없이 적용됩니다"}, {"label": "특정 family를 3년 최대 할인", "on": [1], "note": "같은 family 안의 size·OS·AZ는 자유입니다"}, {"label": "SageMaker 학습·추론", "on": [2], "note": "ML 워크로드 전용입니다"}],
  },
  "w12d1-3-sap-c02": {
    boxes: [{"name": "Standard RI", "sub": "~72%"}, {"name": "Convertible RI", "sub": "~54%, 교환 가능"}, {"name": "Zonal RI", "sub": "용량 예약 포함"}, {"name": "Regional RI", "sub": "AZ 유연, 용량 보장 없음"}],
    options: [{"label": "변경 없이 최대 할인", "on": [0], "note": "size만 일부 변경할 수 있습니다"}, {"label": "family·OS를 바꿀 가능성", "on": [1], "note": "동등 가치 이상으로 교환합니다"}, {"label": "특정 AZ에서 용량 보장", "on": [2], "note": "할인과 용량을 함께 얻습니다"}, {"label": "AZ 유연성", "on": [3], "note": "할인만 있고 용량은 보장하지 않습니다"}],
  },
  "w12d2-2-sap-c02": {
    boxes: [{"name": "EC2", "sub": "타입·세대"}, {"name": "EBS", "sub": "gp2→gp3"}, {"name": "Lambda", "sub": "메모리"}, {"name": "Fargate", "sub": "Task CPU/메모리"}, {"name": "RDS", "sub": "DB 크기"}],
    options: [{"label": "m5를 m6i로 현대화", "on": [0], "note": "family·세대 변경 권고입니다"}, {"label": "gp2를 gp3로, IOPS 조정", "on": [1], "note": "비용과 성능을 함께 봅니다"}, {"label": "Lambda 메모리 설정", "on": [2], "note": "비용·성능을 동시에 최적화합니다"}, {"label": "ECS on Fargate Task", "on": [3], "note": "CPU·메모리를 권고합니다"}, {"label": "RDS 인스턴스 크기", "on": [4], "note": "2024년에 추가되었습니다"}],
  },
  "w12d2-3-sap-c02": {
    boxes: [{"name": "Compute Optimizer", "sub": "ML, 정밀"}, {"name": "Trusted Advisor", "sub": "룰 기반, 넓고 얕게"}, {"name": "Cost Explorer", "sub": "비용 영향 가시화"}],
    options: [{"label": "구체적 타입·IOPS 액션", "on": [0], "note": "14일 메트릭을 ML로 분석합니다"}, {"label": "미사용·저활용 광범위 점검", "on": [1], "note": "6개 카테고리를 요약합니다"}, {"label": "절감액을 보며 우선순위", "on": [2], "note": "Compute Optimizer 데이터를 재사용합니다"}],
  },
  "w12d3-1-sap-c02": {
    boxes: [{"name": "Cost Explorer", "sub": "눈으로 빠르게"}, {"name": "Budgets", "sub": "임계치로 자동"}, {"name": "CUR", "sub": "SQL로 깊게"}],
    options: [{"label": "지난달 서비스별 비용을 대화형으로", "on": [0], "note": "일 단위 시각화와 예측입니다"}, {"label": "초과하면 알림·자동 통제", "on": [1], "note": "분석 도구는 아닙니다"}, {"label": "시간 단위 모든 청구 항목, Athena SQL", "on": [2], "note": "약 200개 컬럼의 원본 데이터입니다"}],
  },
  "w12d3-5-sap-c02": {
    boxes: [{"name": "Cost Allocation Tag", "sub": "태그별 비용"}, {"name": "Cost Categories", "sub": "규칙 조합"}],
    options: [{"label": "팀 태그로 비용 분리", "on": [0], "note": "활성화한 시점 이후의 비용만 분리합니다"}, {"label": "계정+태그+서비스 조합으로 팀 A", "on": [1], "note": "규칙으로 그룹을 만듭니다"}],
  },
  "w12d3-6-sap-c02": {
    boxes: [{"name": "Budgets", "sub": "임계치 규칙"}, {"name": "Anomaly Detection", "sub": "ML 학습"}],
    options: [{"label": "월 $5,000 한도 관리", "on": [0], "note": "미리 정한 기준을 넘으면 동작합니다"}, {"label": "평소와 다른 급증을 자동으로", "on": [1], "note": "평소 패턴을 학습해 이상을 탐지합니다"}],
  },
  "w12d4-1-sap-c02": {
    boxes: [{"name": "Standard", "sub": "빈번"}, {"name": "Intelligent-Tiering", "sub": "패턴 불명"}, {"name": "Standard-IA", "sub": "월 몇 회, 30일"}, {"name": "One Zone-IA", "sub": "단일 AZ"}, {"name": "Glacier Instant", "sub": "분기 1회, 즉시"}, {"name": "Glacier Flexible", "sub": "연 1회, 분~시간"}, {"name": "Deep Archive", "sub": "장기 규제, 180일"}],
    options: [{"label": "자주 읽는 데이터", "on": [0], "note": "검색 비용이 없습니다"}, {"label": "접근 패턴을 모르는 큰 객체", "on": [1], "note": "자동 계층 이동, 모니터링 fee가 있습니다"}, {"label": "월 몇 번 읽는 백업", "on": [2], "note": "최소 보관 30일입니다"}, {"label": "재생성 가능한 보조 데이터", "on": [3], "note": "AZ가 소실되면 데이터가 사라집니다"}, {"label": "분기 1회지만 즉시 필요", "on": [4], "note": "즉시 검색됩니다"}, {"label": "연 1회, 기다려도 됨", "on": [5], "note": "분~시간 걸립니다"}, {"label": "규제용 장기 보관", "on": [6], "note": "12시간~48시간 걸립니다"}],
  },
  "w12d4-3-sap-c02": {
    boxes: [{"name": "같은 AZ", "sub": "무료"}, {"name": "다른 AZ", "sub": "양방향 과금"}, {"name": "Gateway Endpoint", "sub": "무료"}, {"name": "인터넷 egress", "sub": "가장 비쌈"}, {"name": "Cross-Region", "sub": "과금"}],
    options: [{"label": "같은 AZ 사설 IP 통신", "on": [0], "note": "무료입니다"}, {"label": "AZ 간 트래픽", "on": [1], "note": "보내고 받는 쪽 모두 과금됩니다"}, {"label": "VPC에서 S3/DynamoDB", "on": [2], "note": "Gateway Endpoint는 무료입니다"}, {"label": "인터넷으로 내보내기", "on": [3], "note": "ingress는 대체로 무료지만 egress는 과금입니다"}, {"label": "리전 간 복제", "on": [4], "note": "과금되며 반복 전송은 피합니다"}],
  },
  "w12d4-6-sap-c02": {
    boxes: [{"name": "NAT Gateway", "sub": "관리형, 이중 과금"}, {"name": "NAT Instance", "sub": "처리 요금 없음, 직접 운영"}, {"name": "Gateway Endpoint", "sub": "무료, 온프레 불가"}, {"name": "Interface Endpoint", "sub": "온프레 가능"}, {"name": "Egress-only IGW", "sub": "IPv6 전용"}, {"name": "중앙 egress", "sub": "TGW + NAT"}],
    options: [{"label": "관리 편의 우선", "on": [0], "note": "AZ마다 둡니다"}, {"label": "소규모 비용 절감", "on": [1], "note": "대역폭과 가용성은 직접 책임입니다"}, {"label": "VPC 안에서 S3", "on": [2], "note": "비용이 없습니다"}, {"label": "온프레미스에서 DX 경유 접근", "on": [3], "note": "Gateway Endpoint는 온프레에서 쓸 수 없습니다"}, {"label": "IPv6 outbound", "on": [4], "note": "트래픽 요금만 듭니다"}, {"label": "수십 VPC 정리", "on": [5], "note": "항상 싸지는 않습니다. TGW 처리 요금이 더해집니다"}],
  },
  "w12d4-10-sap-c02": {
    boxes: [{"name": "Gateway EP", "sub": "VPC 안, 무료"}, {"name": "Interface EP", "sub": "온프레 접근"}, {"name": "CloudFront", "sub": "인터넷 배포"}, {"name": "Requester Pays", "sub": "egress를 요청자에게"}],
    options: [{"label": "MOST cost-effective, VPC 내부에서만", "on": [0], "note": "완전 무료입니다"}, {"label": "온프레미스에서 DX 경유 사설 접근", "on": [1], "note": "Gateway Endpoint는 온프레에서 못 씁니다"}, {"label": "글로벌 사용자에게 대량 배포", "on": [2], "note": "origin fetch는 무료이고 캐시로 줄입니다"}, {"label": "대용량 데이터셋 외부 공개", "on": [3], "note": "다운로드 비용을 요청자가 냅니다"}],
  },
  "w12d5-1-sap-c02": {
    boxes: [{"name": "On-Demand", "sub": "0%"}, {"name": "Convertible RI", "sub": "변경 가능"}, {"name": "Compute SP", "sub": "가장 유연"}, {"name": "EC2 Instance SP", "sub": "~72%"}, {"name": "Zonal RI", "sub": "용량 보장"}],
    options: [{"label": "약정 없이 유연", "on": [0], "note": "AWS가 위험을 모두 집니다"}, {"label": "family 변경이 예상되는 RI", "on": [1], "note": "교환할 수 있습니다"}, {"label": "EC2·Fargate·Lambda 혼용", "on": [2], "note": "가장 유연한 SP입니다"}, {"label": "m5 family를 24시간 3년", "on": [3], "note": "family·리전을 고정하는 대가로 할인이 큽니다"}, {"label": "용량 보장이 꼭 필요", "on": [4], "note": "특정 AZ 용량을 예약합니다"}],
  },
  "w12d5-2-sap-c02": {
    boxes: [{"name": "lowest-price", "sub": "가장 싼 풀"}, {"name": "diversified", "sub": "균등 분산"}, {"name": "capacity-optimized", "sub": "회수 위험 최저"}, {"name": "price-capacity-optimized", "sub": "가격·용량 균형"}],
    options: [{"label": "가격만 보고 선택", "on": [0], "note": "회수 위험이 높습니다"}, {"label": "여러 풀에 분산", "on": [1], "note": "위험이 낮습니다"}, {"label": "중단에 견뎌야 하는 EKS 워커", "on": [2], "note": "회수 위험이 가장 낮은 풀을 고릅니다"}, {"label": "최신 권장 기본값", "on": [3], "note": "가격과 용량을 함께 봅니다"}],
  },
  "w12d5-3-sap-c02": {
    boxes: [{"name": "Compute Optimizer", "sub": "ML 정밀"}, {"name": "Trusted Advisor", "sub": "룰, 광범위"}, {"name": "Cost Explorer", "sub": "시각화·Forecast"}, {"name": "CUR", "sub": "원본, SQL"}],
    options: [{"label": "정밀 rightsizing", "on": [0], "note": "EC2·EBS·Lambda·RDS 등입니다"}, {"label": "6개 카테고리 점검", "on": [1], "note": "넓고 얕게 봅니다"}, {"label": "12개월 Forecast와 Coverage", "on": [2], "note": "대화형 시각화입니다"}, {"label": "시간 단위 SQL 분석", "on": [3], "note": "Athena로 단가를 분석합니다"}],
  },
  "w12d5-4-sap-c02": {
    boxes: [{"name": "Budgets", "sub": "임계치 알림"}, {"name": "Budgets Action", "sub": "자동 액션"}, {"name": "Anomaly Detection", "sub": "ML 탐지, 알림만"}],
    options: [{"label": "월 $1000 초과 알림", "on": [0], "note": "미리 정한 기준입니다"}, {"label": "초과 시 새 EC2 거부", "on": [1], "note": "IAM Deny나 SCP를 적용합니다"}, {"label": "평소와 다른 급증", "on": [2], "note": "탐지만 하고 차단하지 않습니다"}],
  },
  "w12d5-5-sap-c02": {
    boxes: [{"name": "NAT Gateway", "sub": "시간 + GB"}, {"name": "AZ 간 트래픽", "sub": "양방향 과금"}, {"name": "CloudFront", "sub": "오리진→CF 무료"}, {"name": "Intelligent-Tiering", "sub": "모니터링 fee"}],
    options: [{"label": "프라이빗 서브넷 outbound", "on": [0], "note": "월 약 $32에 처리량 요금이 더해집니다"}, {"label": "AZ를 넘나드는 호출", "on": [1], "note": "보내고 받는 쪽 모두 과금됩니다"}, {"label": "글로벌 정적 콘텐츠", "on": [2], "note": "전송 비용과 지연을 함께 줄입니다"}, {"label": "패턴 불명 큰 객체", "on": [3], "note": "무료 자동 전환이 아니라 객체당 모니터링 비용이 있습니다"}],
  },
  "w13d1-1-sap-c02": {
    boxes: [{"name": "운영 우수성", "sub": ""}, {"name": "보안", "sub": ""}, {"name": "안정성", "sub": ""}, {"name": "성능 효율", "sub": ""}, {"name": "비용 최적화", "sub": ""}, {"name": "지속 가능성", "sub": "2021 추가"}],
    options: [{"label": "Runbook 자동화, 지속 개선", "on": [0], "note": "운영을 코드로 다룹니다"}, {"label": "최소 권한·암호화", "on": [1], "note": "감지와 대응도 포함합니다"}, {"label": "장애 복구·변경 관리", "on": [2], "note": "DR과 한도 관리가 속합니다"}, {"label": "올바른 리소스 선택", "on": [3], "note": "워크로드에 맞는 타입을 고릅니다"}, {"label": "불필요한 지출 제거", "on": [4], "note": "약정과 rightsizing입니다"}, {"label": "환경 영향 최소화", "on": [5], "note": "5개에서 6개로 늘어난 기둥입니다"}],
  },
  "w13d1-4-sap-c02": {
    boxes: [{"name": "Serverless Lens", "sub": "Lambda·API GW"}, {"name": "SaaS Lens", "sub": "멀티테넌트"}, {"name": "ML Lens", "sub": "SageMaker"}, {"name": "Data Analytics Lens", "sub": "레이크·DW"}, {"name": "HPC Lens", "sub": "시뮬레이션"}],
    options: [{"label": "콜드 스타트·동시성 한도", "on": [0], "note": "서버리스 특화 점검입니다"}, {"label": "한 테넌트의 과부하가 다른 테넌트에", "on": [1], "note": "테넌트 격리와 noisy neighbor를 봅니다"}, {"label": "모델 거버넌스·드리프트", "on": [2], "note": "재학습 파이프라인을 점검합니다"}, {"label": "쿼리 비용·데이터 거버넌스", "on": [3], "note": "분석 워크로드에 특화됩니다"}, {"label": "노드 간 통신·병렬 파일시스템", "on": [4], "note": "HPC 특화입니다"}],
  },
  "w13d2-1-sap-c02": {
    boxes: [{"name": "운영을 코드로", "sub": "CloudFormation·CDK·SSM"}, {"name": "작고 빈번한 가역 변경", "sub": "CodeDeploy"}, {"name": "절차 정기 개선", "sub": "Game Day"}, {"name": "장애 예상·학습", "sub": "FIS·포스트모템"}, {"name": "모든 운영 자동화", "sub": "EventBridge·Lambda"}],
    options: [{"label": "콘솔 수작업 금지", "on": [0], "note": "GitOps로 Git이 진실의 원천입니다"}, {"label": "큰 배포 대신 작게, 롤백 가능", "on": [1], "note": "Canary·Blue/Green입니다"}, {"label": "회고와 훈련으로 개선", "on": [2], "note": "WA Review와 Game Day입니다"}, {"label": "실패를 전제하고 사후 학습", "on": [3], "note": "Fault Injection Service로 시험합니다"}, {"label": "반복 작업에서 사람 제거", "on": [4], "note": "이벤트로 자동 대응합니다"}],
  },
  "w13d2-2-sap-c02": {
    boxes: [{"name": "CloudFormation·CDK", "sub": "IaC"}, {"name": "Service Catalog", "sub": "승인된 제품만"}, {"name": "Systems Manager", "sub": "SSH 없이"}, {"name": "CloudWatch", "sub": "관측성"}, {"name": "X-Ray", "sub": "분산 트레이싱"}, {"name": "Health Dashboard", "sub": "AWS 측 장애"}],
    options: [{"label": "인프라를 코드로", "on": [0], "note": "선언적 IaC입니다"}, {"label": "임의 인프라 생성 금지, 셀프서비스", "on": [1], "note": "승인된 제품만 배포합니다"}, {"label": "패치·세션·Automation", "on": [2], "note": "운영의 스위스 군용 칼입니다"}, {"label": "합성 모니터링", "on": [3], "note": "Synthetics도 포함합니다"}, {"label": "마이크로서비스 지연 추적", "on": [4], "note": "ServiceLens와 ADOT도 있습니다"}, {"label": "AWS 측 장애 알림", "on": [5], "note": "계정별 헬스 이벤트입니다"}],
  },
  "w13d2-3-sap-c02": {
    boxes: [{"name": "EC2 (IaaS)", "sub": "OS 패치까지 고객"}, {"name": "RDS (PaaS)", "sub": "OS는 AWS, 데이터는 고객"}, {"name": "Lambda", "sub": "코드와 권한만 고객"}, {"name": "S3 (SaaS 성격)", "sub": "데이터·접근 설정만 고객"}],
    options: [{"label": "게스트 OS 패치", "on": [0], "note": "고객 책임입니다"}, {"label": "DB 엔진 OS 패치", "on": [1], "note": "AWS가 합니다. 데이터와 접근 제어는 고객입니다"}, {"label": "런타임 관리", "on": [2], "note": "AWS 책임이고 코드와 IAM은 고객입니다"}, {"label": "버킷 공개 설정", "on": [3], "note": "추상화가 높아도 데이터와 접근 설정은 고객입니다"}],
  },
  "w13d2-4-sap-c02": {
    boxes: [{"name": "ID", "sub": "IAM·Identity Center"}, {"name": "탐지", "sub": "GuardDuty·Macie·Inspector"}, {"name": "인프라 보호", "sub": "WAF·Shield·Firewall"}, {"name": "데이터 보호", "sub": "KMS·Secrets Manager"}, {"name": "사고 대응", "sub": "EventBridge·SSM Incident Manager"}, {"name": "컴플라이언스", "sub": "Artifact·Audit Manager"}],
    options: [{"label": "인증·인가·임시 자격 증명", "on": [0], "note": "IAM과 STS입니다"}, {"label": "위협·민감정보·취약점", "on": [1], "note": "내용·행동·결함입니다"}, {"label": "방화벽·DDoS", "on": [2], "note": "엣지와 VPC를 보호합니다"}, {"label": "키·비밀·인증서", "on": [3], "note": "자동 로테이션은 Secrets Manager입니다"}, {"label": "자동 격리·페이저", "on": [4], "note": "이벤트 기반으로 대응합니다"}, {"label": "증빙 문서·감사 증거", "on": [5], "note": "Artifact가 AWS 보고서를 제공합니다"}],
  },
  "w13d3-1-sap-c02": {
    boxes: [{"name": "Multi-AZ", "sub": "동기 복제, CP 성향"}, {"name": "Multi-Region", "sub": "비동기, AP 성향"}, {"name": "Auto Scaling", "sub": "부하 변동"}, {"name": "재시도·백오프·지터", "sub": "일시적 장애"}, {"name": "큐잉·디커플링", "sub": "버퍼"}, {"name": "백업·DR", "sub": "복구"}],
    options: [{"label": "단일 AZ 장애 대비", "on": [0], "note": "ALB·RDS Multi-AZ·EFS입니다"}, {"label": "리전 장애, 낮은 RTO/RPO", "on": [1], "note": "Aurora Global·DynamoDB Global Table입니다"}, {"label": "트래픽 변동", "on": [2], "note": "ASG·Karpenter입니다"}, {"label": "일시적 오류 흡수", "on": [3], "note": "지수 백오프에 지터를 더합니다"}, {"label": "생산자가 소비자보다 빠름", "on": [4], "note": "SQS로 완충합니다"}, {"label": "데이터·시스템 복구", "on": [5], "note": "AWS Backup·DRS입니다"}],
  },
  "w13d3-5-sap-c02": {
    boxes: [{"name": "Cluster Placement Group", "sub": "저지연·고대역폭"}, {"name": "EFA", "sub": "OS 우회 통신"}, {"name": "Spread / Partition", "sub": "장애 분리"}],
    options: [{"label": "노드 간 그래디언트 교환", "on": [0], "note": "같은 AZ의 가까운 구간에 배치합니다"}, {"label": "MPI·분산 학습의 낮은 지연", "on": [1], "note": "Elastic Fabric Adapter입니다"}, {"label": "중요 인스턴스를 서로 다른 하드웨어에", "on": [2], "note": "장애 영향을 분리합니다"}],
  },
  "w13d4-1-sap-c02": {
    boxes: [{"name": "약정 할인", "sub": "SP·RI, 최대 72%"}, {"name": "스팟", "sub": "최대 90%"}, {"name": "유휴 제거", "sub": "Auto Scaling·서버리스"}, {"name": "스토리지 계층화", "sub": "Lifecycle"}, {"name": "Right-sizing", "sub": "Compute Optimizer"}, {"name": "전송 절감", "sub": "VPC Endpoint·CloudFront"}, {"name": "비용 가시성", "sub": "Tag·Budgets·Anomaly"}],
    options: [{"label": "24시간 안정 베이스라인", "on": [0], "note": "약정으로 줄입니다"}, {"label": "중단 허용 배치", "on": [1], "note": "Spot을 씁니다"}, {"label": "쓰지 않는 시간 비용 0", "on": [2], "note": "서버리스와 스케일 인입니다"}, {"label": "콜드 데이터", "on": [3], "note": "저비용 클래스로 보냅니다"}, {"label": "과대 프로비저닝", "on": [4], "note": "메트릭 기반 권고를 적용합니다"}, {"label": "NAT·egress 비용", "on": [5], "note": "엔드포인트와 CDN으로 우회합니다"}, {"label": "팀별 귀속, 이상 급증", "on": [6], "note": "측정 없이는 최적화도 없습니다"}],
  },
  "w13d4-2-sap-c02": {
    boxes: [{"name": "Cost Explorer", "sub": "추세·예측"}, {"name": "CUR", "sub": "가장 상세"}, {"name": "Budgets", "sub": "임계치·액션"}, {"name": "Cost Anomaly Detection", "sub": "ML 급증 탐지"}, {"name": "Trusted Advisor", "sub": "유휴 체크"}],
    options: [{"label": "비용 추세와 SP 추천", "on": [0], "note": "시각화 도구입니다"}, {"label": "시간·리소스 단위 분석", "on": [1], "note": "SQL로 깊게 봅니다"}, {"label": "예산 초과 시 자동 액션", "on": [2], "note": "IAM/SCP를 적용합니다"}, {"label": "비정상적 비용 급증 자동 탐지", "on": [3], "note": "ML로 평소 패턴을 학습합니다"}, {"label": "유휴 리소스·미사용 RI", "on": [4], "note": "자동 체크입니다"}],
  },
  "w13d4-3-sap-c02": {
    boxes: [{"name": "유휴 0", "sub": "Cost와 일치"}, {"name": "저전력 칩", "sub": "Graviton·Inferentia"}, {"name": "콜드 저전력", "sub": "Storage Class"}, {"name": "재생에너지 리전", "sub": "비용은 별개"}, {"name": "탄소 측정", "sub": "CCFT"}],
    options: [{"label": "사용률 최대화", "on": [0], "note": "비용과 탄소가 함께 줄어듭니다"}, {"label": "동급 성능에 낮은 전력", "on": [1], "note": "Cost도 줄어드는 전형적 정답입니다"}, {"label": "콜드 데이터", "on": [2], "note": "스토리지 클래스로 줄입니다"}, {"label": "재생에너지 리전으로 이전", "on": [3], "note": "탄소는 줄지만 비용은 리전 단가와 지연에 따라 변합니다"}, {"label": "탄소 배출을 보고 싶다", "on": [4], "note": "가시화 도구입니다"}],
  },
  "w13d4-4-sap-c02": {
    boxes: [{"name": "Graviton 전환", "sub": "Cost ↓ Sust ↓"}, {"name": "FSx Lustre(HPC)", "sub": "Cost ↑"}, {"name": "재생에너지 리전 이전", "sub": "Cost 변동"}, {"name": "과도한 Multi-Region", "sub": "둘 다 ↑"}],
    options: [{"label": "비용과 탄소를 동시에", "on": [0], "note": "전형적 정답입니다"}, {"label": "처리량을 위해 비용 수용", "on": [1], "note": "성능이 우선입니다"}, {"label": "탄소만 개선", "on": [2], "note": "비용은 단가와 지연에 달렸습니다"}, {"label": "안정성 위해 감수", "on": [3], "note": "비용과 자원 사용이 늘어납니다"}],
  },
  "w13d5-1-sap-c02": {
    boxes: [{"name": "운영 우수성", "sub": "자동화·관측성"}, {"name": "보안", "sub": "ID·암호화·감사"}, {"name": "안정성", "sub": "자동 복구·DR"}, {"name": "성능 효율", "sub": "적합한 서비스·캐시"}, {"name": "비용 최적화", "sub": "소비 모델"}, {"name": "지속 가능성", "sub": "탄소·전력"}],
    options: [{"label": "콘솔 수작업을 IaC로", "on": [0], "note": "운영을 코드로 수행합니다"}, {"label": "누가 호출했나, 키 로테이션", "on": [1], "note": "추적성과 암호화입니다"}, {"label": "RTO 5분 Multi-Region", "on": [2], "note": "자동 복구와 DR입니다"}, {"label": "지연을 줄이는 캐싱", "on": [3], "note": "워크로드에 맞는 선택입니다"}, {"label": "Right-sizing·약정", "on": [4], "note": "단위 경제학으로 측정합니다"}, {"label": "Graviton·유휴 제거", "on": [5], "note": "전력 효율을 높입니다"}],
  },
  "w13d5-2-sap-c02": {
    boxes: [{"name": "운영 우수성", "sub": "운영 부담 최소"}, {"name": "안정성", "sub": "RTO 5분"}, {"name": "보안", "sub": "감사 로그"}, {"name": "비용 + 지속 가능성", "sub": "Graviton"}, {"name": "지속 가능성", "sub": "탄소 측정"}],
    options: [{"label": "\"운영 부담 최소\", \"Managed로 전환\"", "on": [0], "note": "1순위가 운영 우수성입니다"}, {"label": "\"RTO 5분·Multi-Region\"", "on": [1], "note": "2순위는 비용입니다"}, {"label": "\"감사 로그·누가 호출\"", "on": [2], "note": "보안이 1순위입니다"}, {"label": "\"Graviton·ARM 전환\"", "on": [3], "note": "비용이 1순위, 지속 가능성이 2순위입니다"}, {"label": "\"탄소 배출 측정\"", "on": [4], "note": "지속 가능성입니다"}],
  },
  "w14d1-2-sap-c02": {
    boxes: [{"name": "Backup & Restore", "sub": "RTO 수시간~수일"}, {"name": "Pilot Light", "sub": "DB만 핫"}, {"name": "Warm Standby", "sub": "축소판 상시"}, {"name": "Active-Active", "sub": "양쪽 100%"}],
    options: [{"label": "개발·스테이징, 비용 최소", "on": [0], "note": "가장 저렴합니다"}, {"label": "RTO 10분~수시간, DB는 항상 복제", "on": [1], "note": "앱은 콜드입니다"}, {"label": "수분 RTO의 미션 크리티컬", "on": [2], "note": "축소 스택을 상시 가동합니다"}, {"label": "RTO·RPO ~0, SLA 99.99%", "on": [3], "note": "가장 비쌉니다"}],
  },
  "w14d1-3-sap-c02": {
    boxes: [{"name": "동기 복제", "sub": "모든 사본 ack 후 완료"}, {"name": "비동기 복제", "sub": "primary 먼저 완료"}],
    options: [{"label": "RPO 0이 필수, 거리가 가까움", "on": [0], "note": "쓰기 지연이 거리에 비례해 커집니다"}, {"label": "리전 간 장거리", "on": [1], "note": "지연을 피하는 대신 RPO가 0이 아닙니다"}, {"label": "DynamoDB Global Tables", "on": [1], "note": "RPO를 거의 0으로 줄이지만 비동기입니다"}],
  },
  "w14d2-2-sap-c02": {
    boxes: [{"name": "Governance", "sub": "권한 있는 관리자가 해제 가능"}, {"name": "Compliance", "sub": "확정 후 root도 불가"}],
    options: [{"label": "내부 통제용 보호, 필요 시 해제", "on": [0], "note": "IAM 권한이 있으면 잠금을 변경할 수 있습니다"}, {"label": "규제상 root도 못 지우게", "on": [1], "note": "S3 Object Lock Compliance는 보존 기간 동안 root도 삭제·단축할 수 없습니다(Backup Vault Lock은 유예 기간 후 불가역)"}],
  },
  "w14d2-3-sap-c02": {
    boxes: [{"name": "Cross-Region Copy", "sub": "리전 장애 대비"}, {"name": "Cross-Account Copy", "sub": "계정 탈취 대비"}],
    options: [{"label": "리전 전체 장애", "on": [0], "note": "소스와 대상 KMS 키 권한이 필요합니다"}, {"label": "계정이 탈취되거나 랜섬웨어", "on": [1], "note": "백업을 별도 계정에 격리합니다"}],
  },
  "w14d2-5-sap-c02": {
    boxes: [{"name": "RDS", "sub": "자동 백업 최대 35일"}, {"name": "Aurora", "sub": "PITR 초 단위"}, {"name": "DynamoDB", "sub": "PITR 최대 35일"}, {"name": "S3", "sub": "Versioning + Object Lock"}],
    options: [{"label": "RDS 자동 백업 보존", "on": [0], "note": "최대 35일입니다"}, {"label": "초 단위 시점 복구", "on": [1], "note": "Continuous 백업입니다"}, {"label": "실수로 지운 테이블 복구", "on": [2], "note": "On-Demand와 PITR을 씁니다"}, {"label": "WORM 보호", "on": [3], "note": "Object Lock이 WORM입니다"}],
  },
  "w14d3-2-sap-c02": {
    boxes: [{"name": "EC2", "sub": "인스턴스 중지"}, {"name": "네트워크", "sub": "지연·단절"}, {"name": "RDS", "sub": "장애조치"}, {"name": "CPU/메모리", "sub": "스트레스"}],
    options: [{"label": "인스턴스가 사라지면 ASG가 대응하는가", "on": [0], "note": "종료·중지를 주입합니다"}, {"label": "AZ 간 연결이 끊기면", "on": [1], "note": "지연과 패킷 손실을 주입합니다"}, {"label": "DB 장애조치 시간", "on": [2], "note": "Multi-AZ failover를 시험합니다"}, {"label": "과부하에서 스케일 아웃", "on": [3], "note": "리소스 스트레스를 줍니다"}],
  },
  "w14d3-4-sap-c02": {
    boxes: [{"name": "MGN", "sub": "옮기고 끝"}, {"name": "DRS", "sub": "계속 유지"}],
    options: [{"label": "온프레 200대를 AWS로 이전 완료", "on": [0], "note": "컷오버 후 소스를 종료합니다"}, {"label": "DR 사이트를 24/7 복제, 정기 Drill", "on": [1], "note": "RPO 초, RTO 분입니다"}],
  },
  "w14d4-1-sap-c02": {
    boxes: [{"name": "동기", "sub": "RPO 0, AZ 간"}, {"name": "비동기", "sub": "RPO > 0, 리전 간"}],
    options: [{"label": "AZ 간 1~2ms", "on": [0], "note": "쓰기 지연이 작아 동기 복제가 가능합니다"}, {"label": "리전 간 수십 ms", "on": [1], "note": "지연을 피하려고 비동기를 씁니다"}],
  },
  "w14d4-2-sap-c02": {
    boxes: [{"name": "Multi-AZ Instance", "sub": "60~120초, standby 읽기 불가"}, {"name": "Multi-AZ Cluster", "sub": "약 35초, 읽기 가능"}, {"name": "Read Replica", "sub": "수동 promote"}],
    options: [{"label": "기본 고가용성", "on": [0], "note": "standby는 대기만 합니다"}, {"label": "RDS 페일오버 30초대 + standby read", "on": [1], "note": "Writer 1과 읽기 가능 Standby 2입니다"}, {"label": "다른 리전 읽기 확장·DR", "on": [2], "note": "자동 페일오버가 없고 promote해야 합니다"}],
  },
  "w14d4-5-sap-c02": {
    boxes: [{"name": "ElastiCache Global Datastore", "sub": "1 Primary 쓰기"}, {"name": "S3 CRR", "sub": "비동기 복제"}, {"name": "S3 MRAP", "sub": "글로벌 엔드포인트"}, {"name": "S3 RTC", "sub": "복제 SLA 15분"}],
    options: [{"label": "Redis 리전 간 읽기 복제", "on": [0], "note": "쓰기는 한 리전입니다. DynamoDB와 다릅니다"}, {"label": "다른 리전으로 객체 복제", "on": [1], "note": "비동기입니다"}, {"label": "여러 리전 버킷을 한 주소로", "on": [2], "note": "가까운 버킷으로 라우팅합니다"}, {"label": "복제 시간 보장", "on": [3], "note": "15분 SLA입니다"}],
  },
  "w14d5-1-sap-c02": {
    boxes: [{"name": "Backup & Restore", "sub": "★"}, {"name": "Pilot Light", "sub": "★★"}, {"name": "Warm Standby", "sub": "★★★"}, {"name": "Active-Active", "sub": "★★★★"}],
    options: [{"label": "개발·비중요 시스템", "on": [0], "note": "RTO 수시간~수일입니다"}, {"label": "RTO 10분~1시간, DB만 핫", "on": [1], "note": "앱은 콜드입니다"}, {"label": "미션 크리티컬 RTO 수분", "on": [2], "note": "축소 capacity를 상시 가동합니다"}, {"label": "금융·결제 RTO/RPO ~0", "on": [3], "note": "가장 비쌉니다"}],
  },
  "w14d5-2-sap-c02": {
    boxes: [{"name": "Backup Plan", "sub": "Org 전체 배포"}, {"name": "Governance", "sub": "권한 있으면 변경"}, {"name": "Compliance", "sub": "어떤 권한도 불가"}],
    options: [{"label": "태그로 새 리소스를 자동 포함", "on": [0], "note": "Backup Policy로 계정에 배포합니다"}, {"label": "실수 방지 수준의 보호", "on": [1], "note": "IAM 권한이 있으면 해제됩니다"}, {"label": "규제 7년 보관", "on": [2], "note": "root도 변경할 수 없습니다"}],
  },
  "w14d5-3-sap-c02": {
    boxes: [{"name": "Resilience Hub", "sub": "RTO/RPO 평가"}, {"name": "FIS", "sub": "카오스 실험"}, {"name": "MGN", "sub": "이전 후 종료"}, {"name": "DRS", "sub": "지속 DR"}, {"name": "Route 53 ARC", "sub": "수동 전환 통제"}],
    options: [{"label": "RTO/RPO 격차 자동 식별", "on": [0], "note": "Aurora Multi-AZ 같은 구체적 권고를 줍니다"}, {"label": "실제 장애로 검증", "on": [1], "note": "Stop Condition과 함께 씁니다"}, {"label": "온프레 VM 100대 영구 이전", "on": [2], "note": "Rehost입니다"}, {"label": "DR 사이트로 지속 복제", "on": [3], "note": "정기 Drill이 가능합니다"}, {"label": "정밀한 페일오버 통제", "on": [4], "note": "Routing Control입니다"}],
  },
  "w14d5-4-sap-c02": {
    boxes: [{"name": "Multi-AZ Instance", "sub": "60-120초"}, {"name": "Multi-AZ Cluster", "sub": "35초, read"}, {"name": "Aurora Global", "sub": "Secondary read-only"}, {"name": "DynamoDB Global", "sub": "모든 리전 쓰기"}],
    options: [{"label": "기본 Multi-AZ", "on": [0], "note": "standby는 트래픽을 받지 않습니다"}, {"label": "페일오버 짧게 + 읽기 분산", "on": [1], "note": "Replica 2개에 read합니다"}, {"label": "글로벌 읽기, 쓰기는 한 리전", "on": [2], "note": "Active-Active가 아닙니다"}, {"label": "양 리전에서 쓰기", "on": [3], "note": "진짜 Active-Active입니다"}],
  },
  "w15d1-2-sap-c02": {
    boxes: [{"name": "Rehost", "sub": "MGN"}, {"name": "Relocate", "sub": "VMware Cloud on AWS"}, {"name": "Repurchase", "sub": "SaaS 교체"}, {"name": "Replatform", "sub": "DMS Oracle→RDS"}, {"name": "Refactor", "sub": "DMS+SCT → Aurora"}, {"name": "Retire", "sub": "폐기"}, {"name": "Retain", "sub": "보류"}],
    options: [{"label": "서버를 빠르게 옮김", "on": [0], "note": "블록 레벨 복제입니다"}, {"label": "vSphere를 그대로", "on": [1], "note": "하이퍼바이저 통째 이전입니다"}, {"label": "SAP를 S/4HANA Cloud로", "on": [2], "note": "운영 부담이 사라집니다"}, {"label": "Oracle을 RDS로 약간 수정", "on": [3], "note": "관리형을 활용합니다"}, {"label": "Oracle을 Aurora로 재설계", "on": [4], "note": "노력과 이점이 가장 큽니다"}, {"label": "안 쓰는 시스템", "on": [5], "note": "비용이 즉시 줄어듭니다"}, {"label": "당장 안 옮김", "on": [6], "note": "노력이 0입니다"}],
  },
  "w15d1-3-sap-c02": {
    boxes: [{"name": "Data Residency", "sub": "어디 저장되나"}, {"name": "Data Sovereignty", "sub": "어느 법이 지배하나"}, {"name": "Data Localization", "sub": "특정 국가 내 보관"}],
    options: [{"label": "EU 데이터가 EU 밖으로 못 나감", "on": [0], "note": "SCP DenyRegions와 리전 고정입니다"}, {"label": "외국 법의 영향도 차단", "on": [1], "note": "Sovereign Cloud 같은 별도 파티션입니다"}, {"label": "특정 국가 안에 반드시", "on": [2], "note": "해당국 리전이나 GovCloud입니다"}],
  },
  "w15d1-5-sap-c02": {
    boxes: [{"name": "RPO 1초 미만", "sub": "Aurora Global 등"}, {"name": "7년 변경 불가", "sub": "S3 Object Lock / Vault Lock"}],
    options: [{"label": "RTO 2시간·RPO 5분", "on": [0], "note": "다중 리전 복제로 충족합니다"}, {"label": "SOX·SEC 17a-4 WORM", "on": [1], "note": "Compliance 모드로 보관합니다"}],
  },
  "w15d2-1-sap-c02": {
    boxes: [{"name": "EC2", "sub": "프로비저닝 용량에 과금"}, {"name": "Lambda", "sub": "실행에 과금"}],
    options: [{"label": "트래픽 0일 때", "on": [1], "note": "컴퓨트 비용도 0입니다"}, {"label": "트래픽과 무관하게 항상 켜 둠", "on": [0], "note": "유휴 시간에도 비용이 듭니다"}],
  },
  "w15d2-4-sap-c02": {
    boxes: [{"name": "CloudFront Functions", "sub": "750+ POP, 1ms 미만"}, {"name": "Lambda@Edge", "sub": "15곳, 최대 30초"}],
    options: [{"label": "헤더 조작·리다이렉트", "on": [0], "note": "가장 가까운 곳에서 가장 가벼운 일을 합니다"}, {"label": "외부 호출·바디 조작", "on": [1], "note": "무거운 로직을 처리합니다"}],
  },
  "w15d2-5-sap-c02": {
    boxes: [{"name": "Compute SP", "sub": "가장 유연"}, {"name": "EC2 Instance SP", "sub": "~72%"}, {"name": "Reserved Instances", "sub": "예전 방식"}],
    options: [{"label": "Lambda·Fargate까지 포함", "on": [0], "note": "성장 중에도 안전합니다"}, {"label": "특정 패밀리 안정 사용", "on": [1], "note": "할인이 더 큽니다"}, {"label": "특정 인스턴스 타입", "on": [2], "note": "유연성이 낮습니다"}],
  },
  "w15d3-2-sap-c02": {
    boxes: [{"name": "KMS AWS managed", "sub": "기본 암호화"}, {"name": "KMS CMK", "sub": "정책·로테이션 통제"}, {"name": "Custom Key Store", "sub": "KMS 편의 + HSM 통제"}, {"name": "CloudHSM", "sub": "단일 테넌트, 완전 소유"}],
    options: [{"label": "기본 암호화", "on": [0], "note": "AWS가 관리합니다"}, {"label": "대부분의 규제 요구", "on": [1], "note": "고객이 정책과 로테이션을 통제합니다"}, {"label": "KMS API를 쓰면서 전용 HSM", "on": [2], "note": "CloudHSM 백엔드입니다"}, {"label": "FIPS 140-2 L3·단일 테넌트·완전 소유", "on": [3], "note": "PIN·마스터 키 용도입니다"}],
  },
  "w15d3-4-sap-c02": {
    boxes: [{"name": "Aurora Global", "sub": "RPO 1초 미만"}, {"name": "Warm Standby/Active-Active", "sub": "RTO 15분"}, {"name": "DR 검증", "sub": "FFIEC 규제"}],
    options: [{"label": "RPO 1분", "on": [0], "note": "스토리지 계층 복제로 충족합니다"}, {"label": "RTO 15분", "on": [1], "note": "수분 안에 확장·전환합니다"}, {"label": "입증이 규제 요구", "on": [2], "note": "정기 훈련 결과를 증빙으로 남깁니다"}],
  },
  "w15d4-2-sap-c02": {
    boxes: [{"name": "롱테일", "sub": "소수 인기 콘텐츠가 대부분 트래픽"}, {"name": "Price Class", "sub": "엣지 범위 제한"}],
    options: [{"label": "인기 영상은 엣지 캐시 적중", "on": [0], "note": "origin 부하와 대역폭이 크게 줄어듭니다"}, {"label": "비용 줄이려 Price Class 제한", "on": [1], "note": "제외 지역 사용자의 지연이 늘 수 있습니다"}],
  },
  "w15d4-4-sap-c02": {
    boxes: [{"name": "VOD", "sub": "MediaConvert 배치"}, {"name": "라이브", "sub": "MediaLive 실시간"}],
    options: [{"label": "S3 업로드를 EventBridge로 트리거", "on": [0], "note": "파일이 영구히 있으니 재시도가 가능합니다"}, {"label": "경기장 카메라, MediaConnect 입력", "on": [1], "note": "단 한 번이라 인코더 이중화가 핵심입니다"}, {"label": "캐싱을 길게", "on": [0], "note": "불변 세그먼트이기 때문입니다"}, {"label": "매니페스트를 짧게 캐싱", "on": [1], "note": "매니페스트가 계속 바뀝니다"}],
  },
  "w15d4-6-sap-c02": {
    boxes: [{"name": "S3 Standard", "sub": "전부"}, {"name": "Intelligent-Tiering", "sub": "롱테일 자동 계층"}],
    options: [{"label": "50PB 전체를 Standard", "on": [0], "note": "롱테일에도 비싼 비용을 냅니다"}, {"label": "접근이 드문 대부분 콘텐츠", "on": [1], "note": "접근 패턴에 따라 자동으로 저렴한 계층으로 옮깁니다"}],
  },
  "w15d5-1-sap-c02": {
    boxes: [{"name": "BAA", "sub": "AWS와 체결"}, {"name": "HIPAA Eligible 서비스", "sub": "서비스 단위"}, {"name": "고객 책임", "sub": "구성·암호화·접근"}],
    options: [{"label": "PHI를 클라우드에서 처리", "on": [0], "note": "BAA 체결이 전제입니다"}, {"label": "\"HIPAA 인증 리전\"이 있다는 말", "on": [1], "note": "리전이 아니라 서비스 단위 자격입니다"}, {"label": "PHI 암호화·접근 로그", "on": [2], "note": "공동 책임 모델의 고객 몫입니다"}],
  },
  "w15d5-2-sap-c02": {
    boxes: [{"name": "HIPAA만", "sub": "상용 리전 + BAA"}, {"name": "FedRAMP Moderate", "sub": "상용 리전"}, {"name": "FedRAMP High / DoD IL4-5", "sub": "GovCloud"}, {"name": "ITAR", "sub": "GovCloud, 미국인 운영"}],
    options: [{"label": "PHI만 다룸", "on": [0], "note": "일반 리전에 HIPAA Eligible 서비스를 씁니다"}, {"label": "연방 Moderate", "on": [1], "note": "상용 리전에서 다수 서비스가 인증되어 있습니다"}, {"label": "FedRAMP High·DoD", "on": [2], "note": "GovCloud(US)를 씁니다"}, {"label": "무기 관련 데이터", "on": [3], "note": "인력 제한이 있는 GovCloud입니다"}],
  },
  "w15d5-3-sap-c02": {
    boxes: [{"name": "글로벌 ERP", "sub": "거버넌스·네트워크·주권"}, {"name": "스타트업", "sub": "비용·속도·확장"}, {"name": "금융", "sub": "격리·암호·감사"}, {"name": "미디어", "sub": "대역폭·지연·DRM"}, {"name": "헬스케어/정부", "sub": "컴플라이언스 제약"}],
    options: [{"label": "멀티 계정, EU 데이터, 100TB", "on": [0], "note": "착륙장과 DX·SCP를 봅니다"}, {"label": "비용 0, 빠른 출시, 3명 팀", "on": [1], "note": "Lambda와 DynamoDB입니다"}, {"label": "PCI/SOX, HSM, CDE", "on": [2], "note": "CDE OU와 CloudHSM/Custom Key Store입니다"}, {"label": "라이브·VOD·4K·DRM", "on": [3], "note": "MediaLive/Convert/Packager입니다"}, {"label": "HIPAA·BAA·FedRAMP·PHI", "on": [4], "note": "Eligible 서비스와 GovCloud입니다"}],
  },
  "w16d1-2-sap-c02": {
    boxes: [{"name": "VPC Peering", "sub": "1:1, 비전이"}, {"name": "Transit Gateway", "sub": "Hub-Spoke"}, {"name": "PrivateLink", "sub": "서비스 공유"}, {"name": "VPN", "sub": "온프레→AWS"}, {"name": "Direct Connect", "sub": "전용선"}],
    options: [{"label": "10개 미만 VPC 단순 연결", "on": [0], "note": "Mesh가 커지면 복잡해집니다"}, {"label": "100+ VPC + 온프레·멀티 리전", "on": [1], "note": "DX Gateway와 함께 씁니다"}, {"label": "SaaS→고객 VPC, IP 충돌 무관", "on": [2], "note": "NLB Endpoint Service입니다"}, {"label": "DX 백업·단독", "on": [3], "note": "TGW와 결합합니다"}, {"label": "대역폭·안정성", "on": [4], "note": "BGP + BFD로 장애를 빠르게 전환합니다"}],
  },
  "w16d1-3-sap-c02": {
    boxes: [{"name": "Security Hub", "sub": "Finding 통합"}, {"name": "GuardDuty", "sub": "위협 탐지"}, {"name": "Macie", "sub": "S3 PII"}, {"name": "Inspector", "sub": "취약점"}, {"name": "Firewall Manager", "sub": "정책 일괄"}, {"name": "Config Aggregator", "sub": "구성 단일 뷰"}],
    options: [{"label": "CIS/PCI 표준 점검", "on": [0], "note": "위임 관리자로 통합합니다"}, {"label": "VPC Flow·DNS·CloudTrail 분석", "on": [1], "note": "위협을 탐지합니다"}, {"label": "S3 개인정보", "on": [2], "note": "PII를 찾습니다"}, {"label": "EC2·ECR·Lambda 스캔", "on": [3], "note": "취약점을 찾습니다"}, {"label": "WAF·SG 일괄", "on": [4], "note": "정책을 조직 전체에 배포합니다"}, {"label": "전 계정·리전 구성", "on": [5], "note": "Conformance Pack도 씁니다"}],
  },
  "w16d1-4-sap-c02": {
    boxes: [{"name": "Outposts", "sub": "고객 DC에 AWS"}, {"name": "Local Zones", "sub": "대도시 근처"}, {"name": "Wavelength", "sub": "5G 엣지"}, {"name": "Storage Gateway", "sub": "File/Volume/Tape"}, {"name": "DataSync", "sub": "온라인 동기화"}, {"name": "Snow Family", "sub": "오프라인 운송"}],
    options: [{"label": "데이터를 DC 밖으로 못 반출", "on": [0], "note": "같은 API를 온프레에서 씁니다"}, {"label": "도시 저지연", "on": [1], "note": "메인 리전과 연결합니다"}, {"label": "모바일 ms 지연", "on": [2], "note": "통신사 엣지입니다"}, {"label": "NFS/SMB를 S3로", "on": [3], "note": "온프레와 클라우드를 잇습니다"}, {"label": "회선이 충분", "on": [4], "note": "온라인으로 옮깁니다"}, {"label": "50TB ÷ 100Mbps ≈ 50일", "on": [5], "note": "대역폭 수학으로 Snow를 고릅니다"}],
  },
  "w16d1-5-sap-c02": {
    boxes: [{"name": "SCP Deny aws:RequestedRegion", "sub": "리전 차단"}, {"name": "Control Tower + Account Factory", "sub": "가드레일"}, {"name": "TGW + DX Gateway", "sub": "대규모"}, {"name": "BGP + BFD", "sub": "빠른 전환"}, {"name": "VPN over DX / MACsec", "sub": "암호화"}],
    options: [{"label": "비인가 리전 차단, root도", "on": [0], "note": "SCP는 root에도 적용됩니다"}, {"label": "신규 계정 자동 베이스라인", "on": [1], "note": "가드레일을 자동 적용합니다"}, {"label": "100+ VPC + 온프레", "on": [2], "note": "허브 구조입니다"}, {"label": "DX 장애 1초 내 전환", "on": [3], "note": "BFD가 빠르게 감지합니다"}, {"label": "DX인데 암호화 필요", "on": [4], "note": "DX는 기본 암호화가 아닙니다"}],
  },
  "w16d2-1-sap-c02": {
    boxes: [{"name": "EC2", "sub": "가상 머신"}, {"name": "Fargate", "sub": "서버리스 컨테이너, 장시간"}, {"name": "Lambda", "sub": "이벤트·짧은 작업"}, {"name": "Provisioned Concurrency", "sub": "콜드 스타트 제거"}, {"name": "RDS Proxy", "sub": "커넥션 풀링"}],
    options: [{"label": "운영 부담 최소, 짧은 작업", "on": [2], "note": "함수 단위이고 유휴 비용이 0입니다"}, {"label": "서버리스 컨테이너, 장시간", "on": [1], "note": "Lambda의 실행 시간 제한이 없습니다"}, {"label": "Lambda 지연 변동 제거", "on": [3], "note": "미리 워밍해 둡니다"}, {"label": "Lambda + RDS 커넥션 폭발", "on": [4], "note": "커넥션을 풀링합니다"}, {"label": "OS 제어가 필요한 워크로드", "on": [0], "note": "가장 낮은 추상화입니다"}],
  },
  "w16d2-2-sap-c02": {
    boxes: [{"name": "RDS", "sub": "Multi-AZ, 다양한 엔진"}, {"name": "Aurora / Global", "sub": "RPO<1s"}, {"name": "Aurora Serverless v2", "sub": "ACU 증분 스케일"}, {"name": "DynamoDB", "sub": "Key-Value 초고TPS"}, {"name": "DocumentDB", "sub": "Mongo 호환"}, {"name": "Neptune", "sub": "그래프"}, {"name": "Timestream", "sub": "시계열"}],
    options: [{"label": "RDB 표준", "on": [0], "note": "동기 복제 Multi-AZ입니다"}, {"label": "RDB 확장·글로벌 DR", "on": [1], "note": "스토리지를 분리했습니다"}, {"label": "변동 큰 관계형", "on": [2], "note": "세밀하게 스케일합니다"}, {"label": "무제한 수평 확장", "on": [3], "note": "파티션 키 카디널리티가 중요합니다"}, {"label": "MongoDB API", "on": [4], "note": "문서 DB입니다"}, {"label": "관계 탐색", "on": [5], "note": "Gremlin·SPARQL입니다"}, {"label": "IoT·메트릭", "on": [6], "note": "자동 티어링입니다"}],
  },
  "w16d2-3-sap-c02": {
    boxes: [{"name": "SQS Standard", "sub": "At-Least-Once"}, {"name": "SQS FIFO", "sub": "그룹 내 순서"}, {"name": "SNS", "sub": "fan-out"}, {"name": "EventBridge", "sub": "룰 기반 라우팅"}, {"name": "Kinesis", "sub": "재생·샤드 순서"}, {"name": "Step Functions", "sub": "상태 머신"}],
    options: [{"label": "무제한 처리량 큐", "on": [0], "note": "순서 보장은 없습니다"}, {"label": "순서가 필요한 큐", "on": [1], "note": "MessageGroupId 단위입니다"}, {"label": "다수 구독자에 동시 전달", "on": [2], "note": "Pub/Sub입니다"}, {"label": "다중 소스→다중 대상, 필터", "on": [3], "note": "SaaS 소스도 받습니다"}, {"label": "다중 컨슈머 + 재처리 + 순서", "on": [4], "note": "보존 1~365일입니다"}, {"label": "장시간·복잡 워크플로", "on": [5], "note": "에러 처리가 명시적입니다"}],
  },
  "w16d2-4-sap-c02": {
    boxes: [{"name": "Multi-AZ", "sub": "데이터센터 장애"}, {"name": "Multi-Region", "sub": "리전 전체 장애"}, {"name": "Multi-Account", "sub": "침해·블래스트 반경"}],
    options: [{"label": "단일 AZ 장애", "on": [0], "note": "RDS Multi-AZ, ASG 다중 AZ입니다"}, {"label": "리전 장애·재해", "on": [1], "note": "Aurora Global, DDB Global Tables입니다"}, {"label": "침해 격리", "on": [2], "note": "Organizations로 워크로드를 분리합니다"}],
  },
  "w16d3-1-sap-c02": {
    boxes: [{"name": "Retire", "sub": "Discovery Service"}, {"name": "Retain", "sub": "유지"}, {"name": "Relocate", "sub": "VMware HCX"}, {"name": "Rehost", "sub": "MGN"}, {"name": "Replatform", "sub": "관리형 호스팅"}, {"name": "Repurchase", "sub": "SaaS 교체"}, {"name": "Refactor", "sub": "클라우드 네이티브"}],
    options: [{"label": "사용 안 되는 시스템", "on": [0], "note": "폐기합니다"}, {"label": "우선순위 낮음·라이선스 묶임", "on": [1], "note": "일단 유지합니다"}, {"label": "VMware를 그대로", "on": [2], "note": "VMware Cloud on AWS입니다"}, {"label": "시간 제약이 있을 때", "on": [3], "note": "코드 변경이 최소입니다"}, {"label": "DB 엔진 유지 + 관리형", "on": [4], "note": "lift-tinker-shift입니다"}, {"label": "ERP→Workday", "on": [5], "note": "SaaS로 바꿉니다"}, {"label": "모놀리스→마이크로서비스", "on": [6], "note": "노력이 가장 큽니다"}],
  },
  "w16d3-2-sap-c02": {
    boxes: [{"name": "MGN", "sub": "블록 레벨 연속 복제"}, {"name": "DMS + SCT", "sub": "이기종 변환 + CDC"}, {"name": "DMS만", "sub": "동종"}, {"name": "DataSync", "sub": "온라인"}, {"name": "Snow", "sub": "오프라인"}],
    options: [{"label": "200대 VM Lift & Shift", "on": [0], "note": "에이전트가 디스크를 지속 복제합니다"}, {"label": "Oracle → Aurora PostgreSQL", "on": [1], "note": "스키마 변환이 필요합니다"}, {"label": "MySQL → RDS MySQL", "on": [2], "note": "SCT는 불필요합니다"}, {"label": "회선이 충분", "on": [3], "note": "온라인으로 동기화합니다"}, {"label": "1PB + 100Mbps + 1개월", "on": [4], "note": "대역폭 수학상 운송이 빠릅니다"}],
  },
  "w16d4-1-sap-c02": {
    boxes: [{"name": "Metrics", "sub": "CloudWatch Metrics·Alarms"}, {"name": "Logs", "sub": "Logs·Insights"}, {"name": "Traces", "sub": "X-Ray·ADOT"}],
    options: [{"label": "CPU·지연·에러율이 얼마인가", "on": [0], "note": "시계열 수치입니다"}, {"label": "무슨 에러가 났나", "on": [1], "note": "ad-hoc 쿼리는 스캔 GB당 과금입니다"}, {"label": "요청이 어느 서비스에서 느려졌나", "on": [2], "note": "분산 추적입니다"}],
  },
  "w16d4-2-sap-c02": {
    boxes: [{"name": "Patch Manager", "sub": "OS 패치"}, {"name": "Session Manager", "sub": "SSH 없이 접속"}, {"name": "Run Command", "sub": "일괄 실행"}, {"name": "Automation Document", "sub": "워크플로"}, {"name": "Incident Manager", "sub": "런북·페이저"}],
    options: [{"label": "500대 EC2 월간 보안 패치", "on": [0], "note": "그룹별 룰과 Maintenance Window를 씁니다"}, {"label": "SSH 키·Bastion 없이", "on": [1], "note": "접속 로그를 감사합니다"}, {"label": "다수 EC2에 명령", "on": [2], "note": "일괄 실행합니다"}, {"label": "복잡 운영 절차", "on": [3], "note": "자동화합니다"}, {"label": "사고 대응", "on": [4], "note": "escalation과 런북을 통합합니다"}],
  },
  "w16d4-3-sap-c02": {
    boxes: [{"name": "Rolling", "sub": "일부씩 교체"}, {"name": "Blue/Green", "sub": "전체 전환"}, {"name": "Canary", "sub": "10% 먼저"}, {"name": "Linear", "sub": "N분마다 N%"}],
    options: [{"label": "빠른 롤백 불필요, 소규모", "on": [0], "note": "인스턴스를 일부씩 교체합니다"}, {"label": "미션 크리티컬, 즉시 롤백", "on": [1], "note": "새 환경을 만들어 한 번에 전환합니다"}, {"label": "Lambda 점진 트래픽·자동 롤백", "on": [2], "note": "일부 트래픽으로 먼저 검증합니다"}, {"label": "시간 기반 점진", "on": [3], "note": "일정 간격으로 늘립니다"}],
  },
  "w16d4-4-sap-c02": {
    boxes: [{"name": "Compute Optimizer", "sub": "right-size"}, {"name": "Budgets Action", "sub": "자동 액션"}, {"name": "Cost Anomaly Detection", "sub": "ML 탐지"}, {"name": "Trusted Advisor", "sub": "6영역 체크"}],
    options: [{"label": "EC2 right-size 권고", "on": [0], "note": "ML 기반입니다"}, {"label": "예산 초과 자동 정지", "on": [1], "note": "IAM 거부 등을 적용합니다"}, {"label": "비정상 비용", "on": [2], "note": "급증을 탐지합니다"}, {"label": "다영역 점검", "on": [3], "note": "비용·성능·보안·내결함성·한도·운영입니다"}],
  },
  "w16d4-6-sap-c02": {
    boxes: [{"name": "Latency", "sub": "응답 시간"}, {"name": "Traffic", "sub": "처리량"}, {"name": "Errors", "sub": "실패율"}, {"name": "Saturation", "sub": "자원 포화"}],
    options: [{"label": "CloudWatch Metrics·X-Ray", "on": [0], "note": "응답 시간을 봅니다"}, {"label": "ELB·API GW 메트릭", "on": [1], "note": "처리량입니다"}, {"label": "CloudWatch·RUM", "on": [2], "note": "실패율입니다"}, {"label": "Container Insights", "on": [3], "note": "자원 포화입니다"}],
  },
  "w16d5-3-sap-c02": {
    boxes: [{"name": "Managed/Serverless", "sub": "운영 부담 최소"}, {"name": "SCP", "sub": "root도 막아야"}, {"name": "Compliance 모드", "sub": "변경 절대 불가"}, {"name": "Aurora Global", "sub": "RPO 초/분 + 글로벌 SQL"}, {"name": "EventBridge·SSM Automation", "sub": "자동 복구"}],
    options: [{"label": "\"운영 부담 최소\"", "on": [0], "note": "Lambda·Fargate·Aurora 계열입니다"}, {"label": "\"root 사용자도 막아야\"", "on": [1], "note": "IAM 정책이 아니라 SCP입니다"}, {"label": "\"변경 절대 불가·규제\"", "on": [2], "note": "Governance가 아니라 Compliance입니다"}, {"label": "\"RPO 초/분·글로벌 SQL\"", "on": [3], "note": "스토리지 계층 복제입니다"}, {"label": "\"사람 개입 없이 자동 복구\"", "on": [4], "note": "이벤트 기반 자동화입니다"}],
  },
};
