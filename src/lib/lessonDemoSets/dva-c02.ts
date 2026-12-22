import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-dva-c02' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1-endpoint-dva-c02": {
    nodes: [
      { name: "코드", sub: "boto3.client('s3', ...)" },
      { name: "SDK", sub: "리전으로 주소 결정" },
      { name: "Regional endpoint", sub: "s3.ap-northeast-2" },
      { name: "내 리소스", sub: "서울 리전의 버킷" },
    ],
    steps: [
      { active: [0], text: "코드에 region_name 을 적거나 환경·설정 파일에서 읽습니다" },
      { active: [1], text: "SDK가 그 리전의 endpoint 주소를 만듭니다" },
      { active: [2], text: "그 주소로 HTTPS 요청을 보냅니다" },
      { active: [3], text: "리전을 틀리면 다른 곳에 만들거나 리소스를 못 찾습니다" },
    ],
  },
  "w1-role-dva-c02": {
    nodes: [
      { name: "Lambda·EC2", sub: "키를 저장하지 않음" },
      { name: "STS", sub: "AssumeRole" },
      { name: "임시 자격증명", sub: "만료가 있음" },
      { name: "AWS API", sub: "S3, DynamoDB" },
    ],
    steps: [
      { active: [0], text: "함수나 인스턴스에는 Role만 연결해 둡니다" },
      { active: [1], text: "실행 환경이 STS로 Role을 빌립니다" },
      { active: [2], text: "STS가 만료 시간이 있는 키를 돌려줍니다" },
      { active: [0, 3], text: "SDK가 그 키로 서명해 호출하고, 만료 전에 새로 받습니다" },
    ],
  },
  "w1-assume-dva-c02": {
    nodes: [
      { name: "호출자", sub: "Principal" },
      { name: "STS", sub: "AssumeRole" },
      { name: "Trust Policy", sub: "누가 빌릴 수 있나" },
      { name: "임시 자격증명", sub: "ASIA... + 세션 토큰" },
    ],
    steps: [
      { active: [0, 1], text: "호출자가 AssumeRole을 요청합니다" },
      { active: [2], text: "STS가 Role의 신뢰 정책에 이 호출자가 있는지 확인합니다" },
      { active: [3], text: "통과하면 만료가 있는 키와 세션 토큰을 돌려줍니다" },
    ],
  },
  "w1-irsa-dva-c02": {
    nodes: [
      { name: "Pod", sub: "SA 토큰" },
      { name: "AWS SDK", sub: "토큰을 읽음" },
      { name: "STS", sub: "AssumeRoleWithWebIdentity" },
      { name: "EKS OIDC", sub: "공개 키" },
    ],
    steps: [
      { active: [0, 1], text: "Pod에 서비스 어카운트 토큰이 주입됩니다" },
      { active: [1, 2], text: "SDK가 토큰을 STS에 보냅니다" },
      { active: [2, 3], text: "STS가 클러스터 OIDC의 공개 키로 토큰을 검증합니다" },
      { active: [1, 2], text: "통과하면 그 Pod만의 임시 자격증명이 발급됩니다" },
    ],
  },
  "w1-chain-dva-c02": {
    nodes: [
      { name: "명령줄 옵션", sub: "가장 먼저" },
      { name: "환경 변수", sub: "AWS_ACCESS_KEY_ID" },
      { name: "설정 파일", sub: "profile" },
      { name: "컨테이너·인스턴스 역할", sub: "마지막 쪽" },
    ],
    steps: [
      { active: [0], text: "명령줄 옵션을 먼저 봅니다" },
      { active: [1], text: "없으면 환경 변수를 봅니다" },
      { active: [2], text: "없으면 설정·자격 증명 파일의 profile 을 봅니다" },
      { active: [3], text: "그래도 없으면 컨테이너나 인스턴스의 역할을 씁니다. 먼저 찾은 것에서 멈춥니다" },
    ],
  },
  "w1-sigv4-dva-c02": {
    nodes: [
      { name: "정규 요청", sub: "method, path, header" },
      { name: "서명할 문자열", sub: "요청의 해시" },
      { name: "서명 키", sub: "날짜→리전→서비스" },
      { name: "Authorization 헤더", sub: "서명을 담아 전송" },
    ],
    steps: [
      { active: [0], text: "요청을 정해진 모양으로 정리합니다" },
      { active: [1], text: "그 해시로 서명할 문자열을 만듭니다" },
      { active: [2], text: "비밀 키에서 날짜·리전·서비스를 차례로 섞어 서명 키를 유도합니다" },
      { active: [3], text: "서명을 헤더에 담아 보냅니다. 비밀 키 자체는 보내지 않습니다" },
    ],
  },
  "w1-presigned-dva-c02": {
    nodes: [
      { name: "백엔드", sub: "권한을 가진 서명자" },
      { name: "presigned URL", sub: "서명이 URL 안에" },
      { name: "제3자", sub: "자격 증명 없음" },
      { name: "S3", sub: "서명자 권한으로 검사" },
    ],
    steps: [
      { active: [0, 1], text: "백엔드가 만료 시간을 넣어 URL을 만듭니다" },
      { active: [1, 2], text: "URL을 사용자에게 건넵니다" },
      { active: [2, 3], text: "사용자가 S3에 직접 올리거나 받습니다" },
      { active: [0, 3], text: "S3는 서명자의 권한으로 판단합니다. 서명자 권한이 줄면 URL도 막힙니다" },
    ],
  },
  "w1-cross-dva-c02": {
    nodes: [
      { name: "계정 A의 Lambda", sub: "실행 역할" },
      { name: "STS", sub: "AssumeRole" },
      { name: "계정 B의 Role", sub: "신뢰 정책" },
      { name: "계정 B의 자원", sub: "S3, DynamoDB" },
    ],
    steps: [
      { active: [0, 1], text: "실행 역할에 sts:AssumeRole 권한이 있어야 합니다" },
      { active: [1, 2], text: "계정 B의 신뢰 정책이 그 역할을 받아 줘야 합니다" },
      { active: [2, 3], text: "빌린 Role의 권한으로 자원에 접근합니다" },
    ],
  },
  "w2-credit-dva-c02": {
    nodes: [
      { name: "한가한 시간", sub: "baseline 아래" },
      { name: "credit 적립", sub: "남은 만큼 쌓임" },
      { name: "바쁜 시간", sub: "baseline 위" },
      { name: "credit 소진", sub: "타입·모드별 동작" },
    ],
    steps: [
      { active: [0, 1], text: "baseline보다 덜 쓰면 credit이 쌓입니다" },
      { active: [2], text: "바쁠 때는 쌓아 둔 credit으로 더 씁니다" },
      { active: [3], text: "다 쓰면 standard 모드는 baseline으로 느려지고, unlimited 모드는 추가 요금을 내고 계속 씁니다" },
    ],
  },
  "w2-boot-dva-c02": {
    nodes: [
      { name: "Nitro", sub: "슬롯 할당, EBS 연결" },
      { name: "ENI", sub: "네트워크 연결" },
      { name: "AMI 부팅", sub: "OS 시작" },
      { name: "cloud-init", sub: "IMDS에서 user data 조회" },
      { name: "User Data", sub: "부트스트랩 실행" },
    ],
    steps: [
      { active: [0, 1], text: "호스트를 배정하고 디스크와 네트워크를 붙입니다" },
      { active: [2], text: "AMI의 운영체제가 부팅됩니다" },
      { active: [3], text: "cloud-init이 메타데이터 서비스에서 user data를 가져옵니다" },
      { active: [4], text: "스크립트를 실행합니다. 기본은 첫 부팅 한 번입니다" },
    ],
  },
  "w2-secret-dva-c02": {
    nodes: [
      { name: "EC2 부팅", sub: "user data 실행" },
      { name: "IAM Role", sub: "인스턴스 프로파일" },
      { name: "Secrets Manager", sub: "비밀번호 보관" },
      { name: "애플리케이션", sub: "실행 시점에 사용" },
    ],
    steps: [
      { active: [0], text: "user data에는 비밀 값이 아니라 가져오는 명령만 적습니다" },
      { active: [1, 2], text: "역할 권한으로 Secrets Manager를 호출합니다" },
      { active: [3], text: "가져온 값을 앱에 전달합니다. 코드와 AMI에는 남지 않습니다" },
    ],
  },
  "w2-path-dva-c02": {
    nodes: [
      { name: "Internet → IGW", sub: "Route Table" },
      { name: "NACL", sub: "서브넷 경계, stateless" },
      { name: "Security Group", sub: "ENI, stateful" },
      { name: "EC2", sub: "애플리케이션" },
    ],
    steps: [
      { active: [0], text: "요청이 IGW와 라우트 테이블을 지납니다" },
      { active: [1], text: "서브넷 입구에서 NACL이 번호 순서로 검사합니다" },
      { active: [2], text: "인스턴스의 ENI에서 SG가 검사합니다" },
      { active: [3], text: "통과하면 EC2에 닿습니다" },
      { active: [1, 2], text: "응답: SG는 연결을 기억해 통과시키고, NACL은 outbound 규칙을 다시 봅니다" },
    ],
  },
  "w2-azmove-dva-c02": {
    nodes: [
      { name: "AZ-a의 볼륨", sub: "그 AZ에서만 연결" },
      { name: "스냅샷", sub: "S3 위에 보관" },
      { name: "AZ-c의 새 볼륨", sub: "스냅샷에서 생성" },
    ],
    steps: [
      { active: [0], text: "볼륨은 만든 AZ에 묶여 있습니다" },
      { active: [0, 1], text: "스냅샷을 만듭니다" },
      { active: [1, 2], text: "원하는 AZ에 스냅샷으로 새 볼륨을 만듭니다" },
    ],
  },
  "w2-snapshot-dva-c02": {
    nodes: [
      { name: "Day 1", sub: "전체 블록" },
      { name: "Day 2", sub: "바뀐 블록만" },
      { name: "Day 3", sub: "바뀐 블록만" },
      { name: "복원", sub: "필요한 블록을 모음" },
    ],
    steps: [
      { active: [0], text: "첫 스냅샷은 사용 중인 블록을 모두 저장합니다" },
      { active: [1, 2], text: "그 뒤에는 바뀐 블록만 저장합니다" },
      { active: [3], text: "어느 스냅샷에서도 볼륨 전체를 복원할 수 있습니다. 중간 것을 지워도 안전합니다" },
    ],
  },
  "w2-ebskey-dva-c02": {
    nodes: [
      { name: "KMS 키", sub: "KMS 밖으로 안 나감" },
      { name: "암호화된 DEK", sub: "볼륨 메타데이터에 저장" },
      { name: "평문 DEK", sub: "호스트 메모리에만" },
      { name: "EBS 블록", sub: "암호화되어 저장" },
    ],
    steps: [
      { active: [0, 1], text: "볼륨을 만들 때 KMS가 암호화된 데이터 키를 돌려줍니다" },
      { active: [0, 2], text: "연결할 때 KMS가 복호화해 호스트 메모리에만 올립니다" },
      { active: [2, 3], text: "그 키로 블록을 읽고 씁니다. 디스크에 평문 키는 없습니다" },
    ],
  },
  "w2-health-dva-c02": {
    nodes: [
      { name: "initial", sub: "등록 직후" },
      { name: "healthy", sub: "트래픽 받음" },
      { name: "unhealthy", sub: "트래픽 제외" },
      { name: "draining", sub: "등록 해제 중" },
      { name: "unused", sub: "대상 아님" },
    ],
    steps: [
      { active: [0], text: "등록하면 initial 에서 검사를 시작합니다" },
      { active: [1], text: "연속 성공 횟수를 채우면 healthy 가 됩니다" },
      { active: [2], text: "연속 실패하면 unhealthy 가 되어 새 요청을 받지 않습니다" },
      { active: [3], text: "등록을 해제하면 draining: 진행 중인 요청을 마칠 시간을 줍니다" },
      { active: [4], text: "끝나면 unused 가 됩니다" },
    ],
  },
  "w2-asg-dva-c02": {
    nodes: [
      { name: "지표·정책", sub: "desired 결정" },
      { name: "ASG", sub: "N과 D 비교" },
      { name: "Pending", sub: "새 인스턴스" },
      { name: "InService", sub: "트래픽 처리" },
      { name: "Terminating", sub: "줄이거나 교체" },
    ],
    steps: [
      { active: [0, 1], text: "정책이 desired 를 정하고 ASG가 현재 수와 비교합니다" },
      { active: [1, 2], text: "적으면 새 인스턴스를 띄웁니다" },
      { active: [2, 3], text: "준비가 끝나면 InService 가 됩니다. lifecycle hook으로 기다리게 할 수 있습니다" },
      { active: [1, 4], text: "많거나 비정상이면 종료하고, 필요하면 다시 채웁니다" },
    ],
  },
  "w2-journey-dva-c02": {
    nodes: [
      { name: "Route 53", sub: "DNS" },
      { name: "CloudFront", sub: "엣지" },
      { name: "ALB", sub: "라우팅" },
      { name: "ASG의 EC2", sub: "여러 AZ" },
      { name: "RDS·캐시", sub: "데이터" },
    ],
    steps: [
      { active: [0], text: "이름을 주소로 바꿉니다" },
      { active: [1], text: "가까운 엣지가 받고, 캐시에 없으면 뒤로 넘깁니다" },
      { active: [2], text: "ALB가 healthy 대상 하나를 고릅니다" },
      { active: [3], text: "애플리케이션이 처리합니다. 부하가 늘면 ASG가 대수를 늘립니다" },
      { active: [4], text: "데이터를 읽고 씁니다" },
    ],
  },
  "w3-lifecycle-dva-c02": {
    nodes: [
      { name: "INIT", sub: "환경과 코드 준비" },
      { name: "INVOKE", sub: "핸들러 실행" },
      { name: "유휴", sub: "환경 보관" },
      { name: "SHUTDOWN", sub: "환경 정리" },
    ],
    steps: [
      { active: [0], text: "첫 호출(콜드 스타트): 환경을 만들고 핸들러 밖 코드를 실행합니다" },
      { active: [1], text: "핸들러가 이벤트를 처리합니다" },
      { active: [2, 1], text: "다음 호출(웜 스타트)은 INIT 없이 바로 실행합니다" },
      { active: [3], text: "한동안 호출이 없으면 환경을 정리합니다" },
    ],
  },
  "w3-vpc-dva-c02": {
    nodes: [
      { name: "VPC Lambda", sub: "프라이빗 서브넷" },
      { name: "Hyperplane ENI", sub: "VPC로 가는 통로" },
      { name: "VPC 안 자원", sub: "RDS 등" },
      { name: "NAT Gateway", sub: "인터넷 출구" },
      { name: "VPC Endpoint", sub: "AWS 서비스" },
    ],
    steps: [
      { active: [0, 1], text: "VPC에 연결한 함수의 트래픽은 ENI를 지납니다" },
      { active: [1, 2], text: "같은 VPC의 DB에 접근합니다" },
      { active: [1, 3], text: "인터넷에 나가려면 NAT Gateway가 필요합니다" },
      { active: [1, 4], text: "S3·DynamoDB 같은 서비스는 VPC Endpoint로도 갈 수 있습니다" },
    ],
  },
  "w3-async-dva-c02": {
    nodes: [
      { name: "S3·SNS", sub: "호출자" },
      { name: "Lambda 내부 큐", sub: "바로 202 응답" },
      { name: "함수", sub: "실행" },
      { name: "Destination·DLQ", sub: "최종 실패" },
    ],
    steps: [
      { active: [0, 1], text: "이벤트를 큐에 넣고 호출자는 바로 돌아갑니다" },
      { active: [1, 2], text: "Lambda가 큐에서 꺼내 실행합니다" },
      { active: [1, 2], text: "실패하면 기다렸다가 최대 2회 더 실행합니다" },
      { active: [3], text: "그래도 실패하면 Destination이나 DLQ로 보냅니다" },
    ],
  },
  "w3-sqs-dva-c02": {
    nodes: [
      { name: "SQS 큐", sub: "메시지 보관" },
      { name: "Lambda 서비스", sub: "롱 폴링" },
      { name: "함수", sub: "배치 처리" },
      { name: "삭제 또는 재노출", sub: "결과에 따라" },
    ],
    steps: [
      { active: [0, 1], text: "SQS가 부르는 것이 아니라 Lambda 서비스가 가져옵니다" },
      { active: [1, 2], text: "배치로 묶어 함수를 호출합니다" },
      { active: [2, 3], text: "성공하면 Lambda가 메시지를 지웁니다" },
      { active: [0, 3], text: "실패하면 visibility timeout 뒤에 다시 보입니다" },
    ],
  },
  "w3-idem-dva-c02": {
    nodes: [
      { name: "이벤트", sub: "ID를 가짐" },
      { name: "DynamoDB", sub: "처리 상태 기록" },
      { name: "비즈니스 로직", sub: "한 번만 실행" },
    ],
    steps: [
      { active: [0, 1], text: "처음이면 IN_PROGRESS 로 기록합니다" },
      { active: [2], text: "로직을 실행하고 결과를 저장합니다" },
      { active: [0, 1], text: "같은 ID가 다시 오면 저장된 결과를 돌려주고 실행을 건너뜁니다" },
    ],
  },
  "w3-alias-dva-c02": {
    nodes: [
      { name: "$LATEST", sub: "수정 가능" },
      { name: "버전 7", sub: "불변" },
      { name: "버전 8", sub: "불변" },
      { name: "prod 별칭", sub: "버전을 가리킴" },
    ],
    steps: [
      { active: [0, 1], text: "publish-version 을 하면 그 순간의 스냅샷이 버전이 됩니다" },
      { active: [1, 3], text: "별칭 prod가 버전 7을 가리킵니다" },
      { active: [0, 2], text: "코드를 고쳐 버전 8을 발행합니다" },
      { active: [2, 3], text: "별칭만 8로 옮기면 배포, 7로 되돌리면 롤백입니다" },
    ],
  },
  "w3-canary-dva-c02": {
    nodes: [
      { name: "prod 별칭", sub: "가중치 분할" },
      { name: "기존 버전", sub: "90%" },
      { name: "새 버전", sub: "10%" },
      { name: "CloudWatch 알람", sub: "오류 감시" },
    ],
    steps: [
      { active: [0, 1, 2], text: "일부 트래픽만 새 버전으로 보냅니다" },
      { active: [2, 3], text: "정해진 시간 동안 알람을 지켜봅니다" },
      { active: [0, 2], text: "문제가 없으면 새 버전이 100%를 받습니다" },
      { active: [0, 1], text: "알람이 울리면 CodeDeploy가 기존 버전으로 되돌립니다" },
    ],
  },
  "w3-layer-dva-c02": {
    nodes: [
      { name: "함수 코드", sub: "작은 ZIP" },
      { name: "Layer (최대 5개)", sub: "공용 라이브러리" },
      { name: "/opt", sub: "실행 환경에 합쳐짐" },
    ],
    steps: [
      { active: [0, 1], text: "함수 코드와 레이어를 따로 패키징합니다" },
      { active: [1, 2], text: "레이어는 /opt 아래 런타임별 경로에 풀립니다" },
      { active: [0, 2], text: "함수는 그 경로의 라이브러리를 불러 씁니다" },
    ],
  },
  "w3-buffer-dva-c02": {
    nodes: [
      { name: "트래픽 급증", sub: "요청 몰림" },
      { name: "SQS 큐", sub: "완충" },
      { name: "Lambda", sub: "감당할 만큼 처리" },
      { name: "DB", sub: "보호됨" },
    ],
    steps: [
      { active: [0, 1], text: "요청을 큐에 쌓아 둡니다" },
      { active: [1, 2], text: "함수는 자기 속도로 꺼내 처리합니다" },
      { active: [2, 3], text: "뒤의 시스템이 한꺼번에 몰리지 않습니다" },
    ],
  },
  "w4-path-dva-c02": {
    nodes: [
      { name: "Method Request", sub: "인증·검증" },
      { name: "Integration Request", sub: "변환" },
      { name: "백엔드", sub: "Lambda 등" },
      { name: "Integration Response", sub: "변환" },
      { name: "Method Response", sub: "클라이언트로" },
    ],
    steps: [
      { active: [0], text: "들어온 요청을 인증하고 형식을 검사합니다" },
      { active: [1], text: "백엔드가 받을 모양으로 바꿉니다" },
      { active: [2], text: "백엔드가 처리합니다" },
      { active: [3, 4], text: "응답을 바꿔 클라이언트에게 돌려줍니다" },
    ],
  },
  "w4-vtl-dva-c02": {
    nodes: [
      { name: "클라이언트 요청", sub: "JSON" },
      { name: "요청 VTL", sub: "변환" },
      { name: "백엔드", sub: "Lambda·AWS 서비스" },
      { name: "응답 VTL", sub: "변환" },
    ],
    steps: [
      { active: [0, 1], text: "API Gateway가 템플릿으로 요청을 바꿉니다" },
      { active: [1, 2], text: "백엔드는 필요한 값만 받습니다" },
      { active: [2, 3], text: "응답도 템플릿으로 바꿔 돌려줍니다" },
    ],
  },
  "w4-cors-dva-c02": {
    nodes: [
      { name: "브라우저", sub: "OPTIONS 먼저" },
      { name: "API Gateway", sub: "preflight 응답" },
      { name: "Lambda", sub: "실제 요청 처리" },
    ],
    steps: [
      { active: [0, 1], text: "브라우저가 OPTIONS로 허용 여부를 묻습니다" },
      { active: [1], text: "API Gateway(Mock)가 Allow-Origin 등을 돌려줍니다" },
      { active: [0, 2], text: "실제 요청을 보냅니다" },
      { active: [2, 0], text: "Proxy 통합에서는 Lambda 응답에도 CORS 헤더가 있어야 합니다" },
    ],
  },
  "w4-authz-dva-c02": {
    nodes: [
      { name: "클라이언트", sub: "토큰" },
      { name: "API Gateway", sub: "캐시 확인" },
      { name: "Authorizer Lambda", sub: "토큰 검증" },
      { name: "IAM 정책", sub: "Allow / Deny" },
      { name: "백엔드", sub: "통합" },
    ],
    steps: [
      { active: [0, 1], text: "요청에 토큰이 실려 옵니다" },
      { active: [1, 2], text: "캐시에 없으면 Authorizer를 부릅니다" },
      { active: [2, 3], text: "Authorizer가 IAM 정책 문서를 돌려줍니다" },
      { active: [3, 4], text: "Allow면 백엔드로 넘기고, Deny면 거부합니다" },
    ],
  },
  "w4-bucket-dva-c02": {
    nodes: [
      { name: "토큰 버킷", sub: "버스트 용량" },
      { name: "보충", sub: "초당 rate" },
      { name: "요청", sub: "토큰 1개 사용" },
      { name: "429", sub: "버킷이 비면" },
    ],
    steps: [
      { active: [0, 1], text: "버킷에는 정해진 속도로 토큰이 채워집니다" },
      { active: [2, 0], text: "요청마다 토큰을 하나 씁니다" },
      { active: [0], text: "순간 급증은 쌓인 토큰만큼 받아 줍니다" },
      { active: [3], text: "토큰이 없으면 429 Too Many Requests 입니다" },
    ],
  },
  "w4-ws-dva-c02": {
    nodes: [
      { name: "$connect", sub: "인증·ID 저장" },
      { name: "라우트", sub: "메시지 처리" },
      { name: "$default", sub: "맞는 라우트 없음" },
      { name: "$disconnect", sub: "정리" },
    ],
    steps: [
      { active: [0], text: "연결할 때 한 번: 인증하고 연결 ID를 저장합니다" },
      { active: [1], text: "메시지마다 route selection 값으로 라우트를 고릅니다" },
      { active: [2], text: "맞는 라우트가 없으면 $default 가 받습니다" },
      { active: [3], text: "끊길 때 정리합니다. 실행이 보장되지는 않습니다" },
    ],
  },
  "w4-broadcast-dva-c02": {
    nodes: [
      { name: "Lambda", sub: "보낼 메시지" },
      { name: "DynamoDB", sub: "방의 연결 ID" },
      { name: "@connections API", sub: "연결별 전송" },
      { name: "클라이언트들", sub: "수신" },
    ],
    steps: [
      { active: [0, 1], text: "방에 속한 연결 ID를 Query 합니다" },
      { active: [0, 2], text: "연결마다 전송 API를 호출합니다" },
      { active: [2, 3], text: "각 클라이언트가 받습니다" },
      { active: [1, 2], text: "GoneException(410)이 나면 죽은 연결 ID를 지웁니다" },
    ],
  },
  "w5-keys-dva-c02": {
    nodes: [
      { name: "버킷", sub: "전 세계 유일한 이름" },
      { name: "키", sub: "logs/2024/a.txt" },
      { name: "객체", sub: "데이터 + 메타데이터" },
    ],
    steps: [
      { active: [0], text: "버킷 이름은 전 세계에서 하나뿐입니다" },
      { active: [1], text: "키의 슬래시는 폴더가 아니라 이름의 일부입니다" },
      { active: [1, 2], text: "목록의 \"폴더\"는 prefix로 묶어 보여 주는 것입니다" },
    ],
  },
  "w5-version-dva-c02": {
    nodes: [
      { name: "v1", sub: "처음 PUT" },
      { name: "v2", sub: "덮어쓰기" },
      { name: "삭제 마커", sub: "DELETE" },
      { name: "GET 결과", sub: "최신이 결정" },
    ],
    steps: [
      { active: [0, 3], text: "PUT 하면 v1이 최신입니다" },
      { active: [1, 3], text: "같은 키에 PUT 하면 v2가 생기고 v1도 남습니다" },
      { active: [2, 3], text: "버전을 지정하지 않은 DELETE는 마커를 얹습니다. GET은 404입니다" },
      { active: [1, 3], text: "마커를 지우면 v2가 다시 최신이 됩니다" },
    ],
  },
  "w5-lifecycle-dva-c02": {
    nodes: [
      { name: "Standard", sub: "현재" },
      { name: "IA 계열", sub: "더 싸게" },
      { name: "Glacier 계열", sub: "보관" },
      { name: "만료", sub: "삭제" },
    ],
    steps: [
      { active: [0, 1], text: "오래되면 덜 쓰는 클래스로 옮깁니다" },
      { active: [1, 2], text: "더 지나면 보관 클래스로 옮깁니다" },
      { active: [3], text: "정한 기간이 지나면 지웁니다" },
      { active: [0, 2], text: "전환은 아래 방향뿐입니다. 올리려면 복원하거나 복사합니다" },
    ],
  },
  "w5-eval-dva-c02": {
    nodes: [
      { name: "Block Public Access", sub: "공개를 먼저 막음" },
      { name: "명시적 Deny", sub: "SCP·버킷·IAM" },
      { name: "Allow", sub: "버킷 정책·IAM" },
      { name: "결과", sub: "허용 또는 거부" },
    ],
    steps: [
      { active: [0], text: "공개 접근이면 Block Public Access가 가장 먼저 막습니다" },
      { active: [1], text: "어느 정책이든 명시적 Deny가 있으면 거부입니다" },
      { active: [2], text: "Deny가 없으면 Allow를 찾습니다" },
      { active: [3], text: "Allow가 없으면 거부입니다" },
    ],
  },
  "w5-multipart-dva-c02": {
    nodes: [
      { name: "Create", sub: "업로드 ID 발급" },
      { name: "UploadPart", sub: "파트 병렬 전송" },
      { name: "Complete", sub: "하나의 객체" },
      { name: "Abort", sub: "남은 파트 정리" },
    ],
    steps: [
      { active: [0], text: "업로드를 시작해 ID를 받습니다" },
      { active: [1], text: "파트를 나눠 동시에 올립니다. 실패한 파트만 다시 보냅니다" },
      { active: [2], text: "완료 요청을 보내야 객체가 됩니다" },
      { active: [3], text: "중단된 업로드의 파트는 남아 요금이 듭니다. 수명 주기로 지웁니다" },
    ],
  },
  "w5-oac-dva-c02": {
    nodes: [
      { name: "사용자", sub: "HTTPS" },
      { name: "CloudFront", sub: "캐시 + OAC 서명" },
      { name: "S3 버킷", sub: "비공개" },
    ],
    steps: [
      { active: [0, 1], text: "사용자는 CloudFront에만 접속합니다" },
      { active: [1, 2], text: "캐시에 없으면 서명한 요청으로 S3를 읽습니다" },
      { active: [2], text: "버킷 정책이 그 배포만 허용합니다. 직접 접근은 거부됩니다" },
    ],
  },
  "w5-event-dva-c02": {
    nodes: [
      { name: "S3", sub: "객체 생성·삭제" },
      { name: "직접 대상", sub: "Lambda·SQS·SNS" },
      { name: "EventBridge", sub: "필터·여러 대상" },
      { name: "처리기", sub: "멱등하게" },
    ],
    steps: [
      { active: [0, 1], text: "직접 연결: 설정이 단순합니다" },
      { active: [0, 2], text: "EventBridge 경유: 조건을 세밀하게 걸고 여러 곳에 보냅니다" },
      { active: [1, 3], text: "알림은 최소 한 번 전달됩니다" },
      { active: [3], text: "같은 이벤트가 두 번 와도 결과가 같게 만듭니다" },
    ],
  },
  "w5-upload-dva-c02": {
    nodes: [
      { name: "브라우저", sub: "업로드할 파일" },
      { name: "백엔드", sub: "권한 확인" },
      { name: "presigned URL", sub: "만료 있음" },
      { name: "S3", sub: "직접 PUT" },
    ],
    steps: [
      { active: [0, 1], text: "브라우저가 업로드 권한을 요청합니다" },
      { active: [1, 2], text: "백엔드가 PUT용 URL을 만듭니다" },
      { active: [0, 3], text: "파일은 서버를 거치지 않고 S3로 갑니다" },
    ],
  },
  "w6-partition-dva-c02": {
    nodes: [
      { name: "파티션 키", sub: "userId=U001" },
      { name: "해시 함수", sub: "내부" },
      { name: "파티션", sub: "해시 범위 담당" },
      { name: "3개 AZ 복제", sub: "내구성" },
    ],
    steps: [
      { active: [0, 1], text: "파티션 키를 해시합니다" },
      { active: [1, 2], text: "해시 값이 속한 범위의 파티션을 고릅니다" },
      { active: [2, 3], text: "그 파티션은 여러 AZ에 복제됩니다" },
    ],
  },
  "w6-backpressure-dva-c02": {
    nodes: [
      { name: "애플리케이션 쓰기", sub: "800/초" },
      { name: "기본 테이블", sub: "1,000 WCU" },
      { name: "GSI", sub: "WCU 부족" },
      { name: "스로틀", sub: "쓰기 거부" },
    ],
    steps: [
      { active: [0, 1], text: "기본 테이블 용량은 충분합니다" },
      { active: [1, 2], text: "같은 쓰기가 GSI로 복제됩니다" },
      { active: [2], text: "GSI의 WCU가 더 낮으면 밀립니다" },
      { active: [3, 0], text: "그 영향으로 기본 테이블 쓰기까지 스로틀됩니다" },
    ],
  },
  "w6-dax-dva-c02": {
    nodes: [
      { name: "애플리케이션", sub: "DAX SDK" },
      { name: "DAX", sub: "캐시 클러스터" },
      { name: "DynamoDB", sub: "원본" },
    ],
    steps: [
      { active: [0, 1], text: "읽기: 먼저 DAX에서 찾습니다" },
      { active: [1, 2], text: "없으면 DynamoDB에서 읽어 캐시에 넣습니다" },
      { active: [0, 1, 2], text: "쓰기: DAX를 거쳐 DynamoDB에 쓰고 캐시도 갱신합니다" },
      { active: [0, 2], text: "강력한 일관성 읽기는 캐시를 지나 원본에서 읽습니다" },
    ],
  },
  "w6-global-dva-c02": {
    nodes: [
      { name: "서울 테이블", sub: "읽기·쓰기" },
      { name: "미국 테이블", sub: "읽기·쓰기" },
      { name: "비동기 복제", sub: "Streams 기반" },
    ],
    steps: [
      { active: [0], text: "가까운 리전에 씁니다" },
      { active: [0, 2, 1], text: "변경이 다른 리전으로 복제됩니다" },
      { active: [0, 1], text: "같은 항목을 동시에 고치면 나중에 쓴 값이 이깁니다" },
    ],
  },
  "w6-poison-dva-c02": {
    nodes: [
      { name: "샤드", sub: "R1 R2 R3 R4" },
      { name: "Lambda", sub: "배치 처리" },
      { name: "R3 실패", sub: "계속 재시도" },
      { name: "실패 보관", sub: "On-failure 대상" },
    ],
    steps: [
      { active: [0, 1], text: "샤드의 레코드를 순서대로 넘깁니다" },
      { active: [2], text: "한 건이 계속 실패하면 뒤가 모두 밀립니다" },
      { active: [1, 2], text: "배치를 반으로 나눠 문제 레코드를 좁힙니다" },
      { active: [3], text: "재시도 횟수·기간을 정해 실패 정보를 따로 보냅니다" },
    ],
  },
  "w6-2pc-dva-c02": {
    nodes: [
      { name: "TransactWriteItems", sub: "여러 항목" },
      { name: "Prepare", sub: "조건 검사·잠금" },
      { name: "Commit", sub: "모두 반영" },
      { name: "Cancel", sub: "모두 취소" },
    ],
    steps: [
      { active: [0, 1], text: "1단계: 모든 항목의 조건과 충돌을 확인합니다" },
      { active: [2], text: "모두 통과하면 2단계에서 한꺼번에 반영합니다" },
      { active: [3], text: "하나라도 실패하면 아무것도 바뀌지 않습니다" },
    ],
  },
  "w6-race-dva-c02": {
    nodes: [
      { name: "요청 A", sub: "orderId=1 쓰기" },
      { name: "요청 B", sub: "orderId=1 쓰기" },
      { name: "조건", sub: "attribute_not_exists" },
      { name: "결과", sub: "한 건만 저장" },
    ],
    steps: [
      { active: [0, 2], text: "A가 먼저 도착합니다. 항목이 없어 성공합니다" },
      { active: [1, 2], text: "B가 도착합니다. 이미 있어 ConditionalCheckFailedException 입니다" },
      { active: [3], text: "중복 저장이 생기지 않습니다" },
    ],
  },
  "w6-lock-dva-c02": {
    nodes: [
      { name: "작업자", sub: "락 요청" },
      { name: "락 항목", sub: "소유자 + 만료" },
      { name: "작업", sub: "한 곳에서만" },
      { name: "해제", sub: "소유자 확인" },
    ],
    steps: [
      { active: [0, 1], text: "항목이 없거나 만료됐을 때만 쓰는 조건으로 락을 잡습니다" },
      { active: [2], text: "락을 잡은 작업자만 실행합니다" },
      { active: [1, 3], text: "내 소유인지 조건을 걸고 지웁니다" },
      { active: [1], text: "작업자가 죽어도 만료 시간이 지나면 다른 작업자가 잡습니다" },
    ],
  },
  "w6-map-dva-c02": {
    nodes: [
      { name: "클라이언트", sub: "SDK" },
      { name: "DAX", sub: "선택적 캐시" },
      { name: "요청 라우터", sub: "파티션 찾기" },
      { name: "파티션", sub: "3개 AZ 복제" },
      { name: "Streams", sub: "변경 기록" },
    ],
    steps: [
      { active: [0, 1], text: "DAX를 쓰면 읽기가 먼저 캐시로 갑니다" },
      { active: [1, 2], text: "캐시에 없거나 DAX가 없으면 요청 라우터로 갑니다" },
      { active: [2, 3], text: "파티션 키 해시로 담당 파티션을 찾습니다" },
      { active: [3, 4], text: "변경은 Streams에 남아 Lambda 등이 읽습니다" },
    ],
  },
  "w7-multiaz-dva-c02": {
    nodes: [
      { name: "애플리케이션", sub: "DB 엔드포인트" },
      { name: "Primary", sub: "AZ-a" },
      { name: "Standby", sub: "AZ-c" },
    ],
    steps: [
      { active: [0, 1], text: "앱은 엔드포인트로 Primary에 씁니다" },
      { active: [1, 2], text: "commit 전에 Standby에도 동기로 기록합니다" },
      { active: [2], text: "Primary에 장애가 나면 Standby가 승격합니다" },
      { active: [0, 2], text: "엔드포인트 DNS가 새 Primary를 가리킵니다. 앱은 다시 연결합니다" },
    ],
  },
  "w7-proxy-dva-c02": {
    nodes: [
      { name: "Lambda 다수", sub: "연결 요청" },
      { name: "RDS Proxy", sub: "연결 풀" },
      { name: "RDS", sub: "적은 연결" },
    ],
    steps: [
      { active: [0, 1], text: "함수들은 Proxy에 연결합니다" },
      { active: [1], text: "Proxy가 DB 연결을 만들어 두고 나눠 씁니다" },
      { active: [1, 2], text: "DB가 받는 연결 수가 줄어듭니다" },
    ],
  },
  "w7-encrypt-dva-c02": {
    nodes: [
      { name: "미암호화 DB", sub: "원본" },
      { name: "스냅샷", sub: "미암호화" },
      { name: "암호화 복사", sub: "KMS 키" },
      { name: "새 암호화 DB", sub: "복원" },
    ],
    steps: [
      { active: [0, 1], text: "스냅샷을 만듭니다" },
      { active: [1, 2], text: "복사하면서 암호화를 켭니다" },
      { active: [2, 3], text: "암호화된 스냅샷으로 새 인스턴스를 만듭니다" },
      { active: [3], text: "애플리케이션의 연결 대상을 바꿉니다" },
    ],
  },
  "w7-iamauth-dva-c02": {
    nodes: [
      { name: "앱", sub: "IAM 역할" },
      { name: "인증 토큰", sub: "15분" },
      { name: "RDS", sub: "TLS 연결" },
    ],
    steps: [
      { active: [0], text: "앱이 임시 자격 증명을 가지고 있습니다" },
      { active: [0, 1], text: "SDK로 DB 접속용 토큰을 만듭니다" },
      { active: [1, 2], text: "비밀번호 자리에 토큰을 넣어 연결합니다" },
    ],
  },
  "w7-rotate-dva-c02": {
    nodes: [
      { name: "create", sub: "새 비밀번호" },
      { name: "set", sub: "DB에 반영" },
      { name: "test", sub: "접속 확인" },
      { name: "finish", sub: "AWSCURRENT 이동" },
    ],
    steps: [
      { active: [0], text: "AWSPENDING 버전에 새 값을 만듭니다" },
      { active: [1], text: "DB의 비밀번호를 바꿉니다" },
      { active: [2], text: "새 값으로 접속되는지 확인합니다" },
      { active: [3], text: "새 버전이 AWSCURRENT 가 됩니다" },
    ],
  },
  "w7-lazy-dva-c02": {
    nodes: [
      { name: "앱", sub: "읽기 요청" },
      { name: "캐시", sub: "ElastiCache" },
      { name: "DB", sub: "원본" },
    ],
    steps: [
      { active: [0, 1], text: "Lazy Loading: 캐시에서 먼저 찾습니다" },
      { active: [0, 2], text: "없으면(miss) DB에서 읽습니다" },
      { active: [0, 1], text: "읽은 값을 TTL과 함께 캐시에 넣습니다" },
      { active: [0, 1, 2], text: "Write-Through: 쓸 때 DB와 캐시를 함께 갱신합니다" },
    ],
  },
  "w7-slots-dva-c02": {
    nodes: [
      { name: "키", sub: "user:123" },
      { name: "CRC16", sub: "mod 16384" },
      { name: "슬롯", sub: "0~16383" },
      { name: "샤드", sub: "슬롯 범위 담당" },
    ],
    steps: [
      { active: [0, 1], text: "키를 해시합니다" },
      { active: [1, 2], text: "16,384개 슬롯 중 하나가 정해집니다" },
      { active: [2, 3], text: "그 슬롯을 맡은 샤드에 저장합니다" },
    ],
  },
  "w7-quorum-dva-c02": {
    nodes: [
      { name: "AZ-a", sub: "사본 2" },
      { name: "AZ-b", sub: "사본 2" },
      { name: "AZ-c", sub: "사본 2" },
      { name: "Writer", sub: "redo log 전송" },
    ],
    steps: [
      { active: [3, 0, 1, 2], text: "쓰기는 6사본에 보내고 4곳이 응답하면 완료입니다" },
      { active: [0, 1], text: "AZ 하나를 잃어도 4사본이 남아 쓰기가 됩니다" },
      { active: [0], text: "AZ 하나와 사본 하나를 더 잃으면 3사본: 읽기는 되고 쓰기는 멈춥니다" },
    ],
  },
  "w7-global-dva-c02": {
    nodes: [
      { name: "Primary 리전", sub: "쓰기" },
      { name: "스토리지 복제", sub: "전용 인프라" },
      { name: "Secondary 리전", sub: "읽기" },
    ],
    steps: [
      { active: [0], text: "한 리전에서만 씁니다" },
      { active: [0, 1, 2], text: "스토리지 계층이 다른 리전으로 복제합니다" },
      { active: [2], text: "리전 장애 때 secondary를 승격합니다" },
    ],
  },
  "w8-phases-dva-c02": {
    nodes: [
      { name: "install", sub: "도구 준비" },
      { name: "pre_build", sub: "로그인·검사" },
      { name: "build", sub: "빌드·테스트" },
      { name: "post_build", sub: "푸시·정리" },
      { name: "artifacts", sub: "S3로" },
    ],
    steps: [
      { active: [0], text: "런타임과 도구를 설치합니다" },
      { active: [1], text: "저장소 로그인처럼 빌드 전에 할 일을 합니다" },
      { active: [2], text: "빌드하고 테스트합니다" },
      { active: [3], text: "이미지 푸시나 알림을 합니다" },
      { active: [4], text: "지정한 파일을 산출물로 올립니다" },
    ],
  },
  "w8-hooks-dva-c02": {
    nodes: [
      { name: "ApplicationStop", sub: "기존 앱 중지" },
      { name: "BeforeInstall", sub: "준비" },
      { name: "AfterInstall", sub: "설정" },
      { name: "ApplicationStart", sub: "시작" },
      { name: "ValidateService", sub: "확인" },
    ],
    steps: [
      { active: [0], text: "이전 버전의 스크립트로 앱을 멈춥니다" },
      { active: [1], text: "새 파일을 받고 설치 전 작업을 합니다" },
      { active: [2], text: "파일 복사 뒤 권한과 설정을 맞춥니다" },
      { active: [3], text: "앱을 시작합니다" },
      { active: [4], text: "정상 동작을 확인합니다. 실패하면 배포 실패입니다" },
    ],
  },
  "w8-bluegreen-dva-c02": {
    nodes: [
      { name: "로드 밸런서", sub: "트래픽 전환" },
      { name: "Blue", sub: "현재 버전" },
      { name: "Green", sub: "새 버전" },
    ],
    steps: [
      { active: [0, 1], text: "사용자는 Blue를 쓰고 있습니다" },
      { active: [2], text: "Green을 따로 띄우고 확인합니다" },
      { active: [0, 2], text: "로드 밸런서를 Green으로 돌립니다" },
      { active: [0, 1], text: "문제가 있으면 다시 Blue로 돌립니다" },
    ],
  },
  "w8-pipeline-dva-c02": {
    nodes: [
      { name: "Source", sub: "코드" },
      { name: "Build", sub: "CodeBuild" },
      { name: "Approval", sub: "사람 확인" },
      { name: "Deploy", sub: "CodeDeploy 등" },
    ],
    steps: [
      { active: [0], text: "커밋이 파이프라인을 시작합니다" },
      { active: [1], text: "빌드와 테스트를 합니다" },
      { active: [2], text: "승인할 때까지 멈춥니다" },
      { active: [3], text: "배포합니다. 앞 단계가 실패하면 여기까지 오지 않습니다" },
    ],
  },
  "w8-artifact-dva-c02": {
    nodes: [
      { name: "Source 액션", sub: "출력 아티팩트" },
      { name: "S3 버킷", sub: "KMS 암호화" },
      { name: "Build 액션", sub: "입력 → 출력" },
      { name: "Deploy 액션", sub: "입력" },
    ],
    steps: [
      { active: [0, 1], text: "소스를 압축해 S3에 올립니다" },
      { active: [1, 2], text: "빌드가 그 아티팩트를 받아 결과를 다시 올립니다" },
      { active: [1, 3], text: "배포가 빌드 결과를 받습니다" },
    ],
  },
  "w8-approval-dva-c02": {
    nodes: [
      { name: "파이프라인", sub: "대기" },
      { name: "SNS 알림", sub: "승인 요청" },
      { name: "승인자", sub: "IAM 권한 필요" },
      { name: "다음 단계", sub: "배포" },
    ],
    steps: [
      { active: [0, 1], text: "승인 액션에 도달하면 알림을 보냅니다" },
      { active: [2], text: "권한이 있는 사람이 승인하거나 거절합니다" },
      { active: [3], text: "승인하면 진행하고, 거절하거나 시간이 지나면 실패합니다" },
    ],
  },
  "w8-webworker-dva-c02": {
    nodes: [
      { name: "사용자 요청", sub: "HTTP" },
      { name: "Web 환경", sub: "ALB + ASG" },
      { name: "SQS 큐", sub: "작업 대기" },
      { name: "Worker 환경", sub: "SQS Daemon" },
    ],
    steps: [
      { active: [0, 1], text: "웹 환경이 요청을 받습니다" },
      { active: [1, 2], text: "오래 걸리는 일은 큐에 넣고 바로 응답합니다" },
      { active: [2, 3], text: "Daemon이 메시지를 가져와 앱에 HTTP POST 합니다" },
      { active: [3], text: "200을 돌려주면 메시지를 지웁니다" },
    ],
  },
  "w8-ebrds-dva-c02": {
    nodes: [
      { name: "Beanstalk 환경", sub: "CloudFormation 스택" },
      { name: "환경 안 RDS", sub: "함께 삭제" },
      { name: "외부 RDS", sub: "수명 분리" },
    ],
    steps: [
      { active: [0, 1], text: "환경을 만들며 RDS를 넣으면 같은 수명이 됩니다" },
      { active: [1], text: "환경을 지우면 DB도 지워질 수 있습니다" },
      { active: [0, 2], text: "운영은 RDS를 따로 만들고 접속 정보를 환경에 넘깁니다" },
    ],
  },
  "w8-e2e-dva-c02": {
    nodes: [
      { name: "git push", sub: "개발자" },
      { name: "EventBridge", sub: "이벤트" },
      { name: "CodePipeline", sub: "단계 진행" },
      { name: "CodeBuild", sub: "테스트·빌드" },
      { name: "CodeDeploy", sub: "점진 배포" },
    ],
    steps: [
      { active: [0, 1], text: "푸시가 이벤트를 만듭니다" },
      { active: [1, 2], text: "이벤트가 파이프라인을 시작합니다" },
      { active: [2, 3], text: "빌드가 산출물을 만듭니다" },
      { active: [2, 4], text: "배포하고, 알람이 울리면 되돌립니다" },
    ],
  },
  "w9-envelope-dva-c02": {
    nodes: [
      { name: "KMS", sub: "CMK" },
      { name: "데이터 키", sub: "평문 + 암호화본" },
      { name: "내 코드", sub: "로컬 암호화" },
      { name: "저장소", sub: "암호문 + 암호화된 DEK" },
    ],
    steps: [
      { active: [0, 1], text: "GenerateDataKey 로 평문 키와 암호화된 키를 함께 받습니다" },
      { active: [1, 2], text: "평문 키로 데이터를 암호화하고, 평문 키는 메모리에서 지웁니다" },
      { active: [2, 3], text: "암호문 옆에 암호화된 키를 저장합니다" },
      { active: [0, 3], text: "복호화: 암호화된 키를 KMS에 보내 평문 키를 받습니다" },
    ],
  },
  "w9-altuser-dva-c02": {
    nodes: [
      { name: "현재 사용자 A", sub: "앱이 사용 중" },
      { name: "대기 사용자 B", sub: "새 비밀번호" },
      { name: "Secrets Manager", sub: "AWSCURRENT" },
    ],
    steps: [
      { active: [0, 2], text: "앱은 A의 비밀번호를 쓰고 있습니다" },
      { active: [1], text: "회전 때 B의 비밀번호를 바꿉니다. A는 그대로라 끊기지 않습니다" },
      { active: [1, 2], text: "확인 뒤 AWSCURRENT 가 B를 가리킵니다" },
      { active: [0, 1], text: "다음 회전에는 A를 바꿉니다" },
    ],
  },
  "w9-extension-dva-c02": {
    nodes: [
      { name: "함수", sub: "localhost 호출" },
      { name: "Extension", sub: "캐시" },
      { name: "Secrets Manager", sub: "원본" },
    ],
    steps: [
      { active: [0, 1], text: "함수는 로컬 HTTP로 비밀을 요청합니다" },
      { active: [1, 2], text: "캐시에 없으면 원본에서 읽습니다" },
      { active: [0, 1], text: "TTL 안에서는 캐시에서 바로 답합니다" },
    ],
  },
  "w9-triggers-dva-c02": {
    nodes: [
      { name: "PreSignUp", sub: "가입 전 검사" },
      { name: "PostConfirmation", sub: "가입 확정 뒤" },
      { name: "PreAuthentication", sub: "로그인 전" },
      { name: "PreTokenGeneration", sub: "토큰 발급 전" },
    ],
    steps: [
      { active: [0], text: "가입 요청을 받아들일지 코드로 정합니다" },
      { active: [1], text: "확정 뒤 프로필 생성 같은 후속 작업을 합니다" },
      { active: [2], text: "로그인 시도를 추가로 검사합니다" },
      { active: [3], text: "토큰의 클레임을 바꿉니다" },
    ],
  },
  "w9-exchange-dva-c02": {
    nodes: [
      { name: "앱", sub: "로그인" },
      { name: "User Pool", sub: "JWT 발급" },
      { name: "Identity Pool", sub: "자격증명 교환" },
      { name: "AWS 서비스", sub: "S3 등" },
    ],
    steps: [
      { active: [0, 1], text: "User Pool에 로그인해 JWT를 받습니다" },
      { active: [0, 2], text: "JWT를 Identity Pool에 냅니다" },
      { active: [2], text: "연결된 IAM 역할의 임시 자격증명을 받습니다" },
      { active: [0, 3], text: "그 자격증명으로 AWS를 직접 호출합니다" },
    ],
  },
  "w9-edge-dva-c02": {
    nodes: [
      { name: "Shield", sub: "DDoS" },
      { name: "CloudFront + ACM", sub: "TLS 종료" },
      { name: "WAF", sub: "요청 내용 검사" },
      { name: "ALB·API", sub: "애플리케이션" },
    ],
    steps: [
      { active: [0], text: "대량 트래픽 공격을 먼저 흡수합니다" },
      { active: [1], text: "엣지에서 TLS를 풀고 캐시합니다" },
      { active: [2], text: "규칙에 걸리는 요청을 거릅니다" },
      { active: [3], text: "남은 요청만 애플리케이션에 닿습니다" },
    ],
  },
  "w9-journey-dva-c02": {
    nodes: [
      { name: "Shield·WAF", sub: "엣지" },
      { name: "ACM", sub: "TLS" },
      { name: "Cognito", sub: "신원" },
      { name: "IAM", sub: "권한" },
      { name: "KMS", sub: "데이터 암호화" },
    ],
    steps: [
      { active: [0], text: "공격 트래픽을 걸러냅니다" },
      { active: [1], text: "구간을 암호화합니다" },
      { active: [2], text: "누구인지 확인합니다" },
      { active: [3], text: "무엇을 할 수 있는지 판단합니다" },
      { active: [4], text: "저장되는 데이터를 암호화합니다" },
    ],
  },
  "w10-agent-dva-c02": {
    nodes: [
      { name: "하이퍼바이저", sub: "CPU·네트워크" },
      { name: "게스트 OS", sub: "메모리·디스크" },
      { name: "CloudWatch Agent", sub: "OS 안에서 수집" },
      { name: "CloudWatch", sub: "지표 저장" },
    ],
    steps: [
      { active: [0, 3], text: "밖에서 보이는 값은 자동으로 들어옵니다" },
      { active: [1], text: "메모리와 디스크 사용량은 OS 안에서만 알 수 있습니다" },
      { active: [1, 2, 3], text: "에이전트를 설치해 커스텀 지표로 보냅니다" },
    ],
  },
  "w10-logmetric-dva-c02": {
    nodes: [
      { name: "애플리케이션", sub: "로그 출력" },
      { name: "CloudWatch Logs", sub: "로그 그룹" },
      { name: "지표", sub: "Filter 또는 EMF" },
      { name: "알람", sub: "통지·조치" },
    ],
    steps: [
      { active: [0, 1], text: "로그가 먼저 쌓입니다" },
      { active: [1, 2], text: "Metric Filter가 패턴을 세거나, EMF 형식에서 값을 뽑습니다" },
      { active: [2, 3], text: "그 지표에 알람을 겁니다" },
    ],
  },
  "w10-trace-dva-c02": {
    nodes: [
      { name: "API Gateway", sub: "추적 시작" },
      { name: "Lambda", sub: "세그먼트" },
      { name: "DynamoDB", sub: "서브세그먼트" },
      { name: "X-Ray", sub: "한 trace로 조립" },
    ],
    steps: [
      { active: [0], text: "진입점에서 trace ID가 만들어집니다" },
      { active: [0, 1], text: "헤더로 ID를 다음 서비스에 넘깁니다" },
      { active: [1, 2], text: "하위 호출이 같은 ID 아래 기록됩니다" },
      { active: [3], text: "흩어진 기록을 ID로 묶어 지도와 시간표를 그립니다" },
    ],
  },
  "w10-xray-dva-c02": {
    nodes: [
      { name: "애플리케이션", sub: "X-Ray SDK" },
      { name: "X-Ray 데몬", sub: "UDP 2000" },
      { name: "X-Ray 서비스", sub: "저장·분석" },
    ],
    steps: [
      { active: [0, 1], text: "SDK는 기록을 데몬에게 UDP로 던집니다" },
      { active: [1, 2], text: "데몬이 모아서 X-Ray API로 올립니다" },
      { active: [0, 2], text: "Lambda는 토글만 켜면 데몬을 AWS가 운영합니다" },
    ],
  },
  "w10-bus-dva-c02": {
    nodes: [
      { name: "이벤트 소스", sub: "AWS·내 앱·SaaS" },
      { name: "이벤트 버스", sub: "모이는 곳" },
      { name: "규칙", sub: "패턴 일치" },
      { name: "대상", sub: "Lambda·SQS 등" },
    ],
    steps: [
      { active: [0, 1], text: "소스가 이벤트를 버스에 발행합니다" },
      { active: [1, 2], text: "규칙이 내용을 패턴과 비교합니다" },
      { active: [2, 3], text: "맞으면 대상에 전달합니다. 발행자는 대상을 모릅니다" },
    ],
  },
  "w10-respond-dva-c02": {
    nodes: [
      { name: "root 로그인", sub: "사건" },
      { name: "CloudTrail", sub: "기록" },
      { name: "EventBridge", sub: "규칙" },
      { name: "SNS·Lambda", sub: "알림·대응" },
    ],
    steps: [
      { active: [0, 1], text: "CloudTrail이 로그인 이벤트를 남깁니다" },
      { active: [1, 2], text: "EventBridge 규칙이 그 패턴을 잡습니다" },
      { active: [2, 3], text: "알림을 보내거나 자동 대응을 실행합니다" },
    ],
  },
  "w10-canary-dva-c02": {
    nodes: [
      { name: "스케줄", sub: "주기 실행" },
      { name: "Canary", sub: "브라우저·API 스크립트" },
      { name: "내 서비스", sub: "엔드포인트" },
      { name: "알람", sub: "실패 통지" },
    ],
    steps: [
      { active: [0, 1], text: "정해진 주기로 canary가 시작합니다" },
      { active: [1, 2], text: "사용자처럼 요청하고 화면을 확인합니다" },
      { active: [1, 3], text: "실패하거나 느리면 알람이 울립니다" },
    ],
  },
  "w10-math-dva-c02": {
    nodes: [
      { name: "SuccessCount", sub: "m1" },
      { name: "TotalCount", sub: "m2" },
      { name: "m1 / m2", sub: "성공률" },
      { name: "알람", sub: "비율 기준" },
    ],
    steps: [
      { active: [0, 1], text: "원시 지표 두 개를 가져옵니다" },
      { active: [2], text: "수식으로 비율을 만듭니다" },
      { active: [3], text: "건수가 아니라 비율에 알람을 겁니다" },
    ],
  },
  "w10-signal-dva-c02": {
    nodes: [
      { name: "애플리케이션", sub: "신호 발생" },
      { name: "CloudWatch", sub: "지표·로그" },
      { name: "X-Ray", sub: "추적" },
      { name: "CloudTrail", sub: "API 기록" },
      { name: "EventBridge", sub: "반응" },
    ],
    steps: [
      { active: [0, 1], text: "지표와 로그가 쌓입니다" },
      { active: [0, 2], text: "요청 경로가 추적됩니다" },
      { active: [0, 3], text: "AWS API 호출이 기록됩니다" },
      { active: [1, 4], text: "알람이나 이벤트가 자동 대응을 시작합니다" },
    ],
  },
  "w11-visibility-dva-c02": {
    nodes: [
      { name: "큐", sub: "대기" },
      { name: "소비자 A", sub: "받아서 처리" },
      { name: "숨김 상태", sub: "다른 소비자 안 보임" },
      { name: "삭제", sub: "처리 완료" },
    ],
    steps: [
      { active: [0, 1], text: "소비자 A가 메시지를 받습니다" },
      { active: [2], text: "타임아웃 동안 다른 소비자에게 보이지 않습니다" },
      { active: [1, 3], text: "성공하면 DeleteMessage로 지웁니다" },
      { active: [0], text: "지우지 못하고 시간이 지나면 다시 보입니다" },
    ],
  },
  "w11-dlq-dva-c02": {
    nodes: [
      { name: "원본 큐", sub: "maxReceiveCount" },
      { name: "소비자", sub: "처리 실패" },
      { name: "DLQ", sub: "격리" },
      { name: "재구동", sub: "redrive" },
    ],
    steps: [
      { active: [0, 1], text: "받고, 실패하고, 다시 보입니다" },
      { active: [1, 2], text: "받은 횟수가 한도를 넘으면 DLQ로 옮깁니다" },
      { active: [2, 3], text: "원인을 고친 뒤 원본 큐로 돌려보냅니다" },
    ],
  },
  "w11-pubsub-dva-c02": {
    nodes: [
      { name: "생산자", sub: "publish" },
      { name: "SNS 토픽", sub: "즉시 푸시" },
      { name: "구독자", sub: "Lambda·SQS·HTTP" },
    ],
    steps: [
      { active: [0, 1], text: "생산자는 토픽에만 발행합니다" },
      { active: [1, 2], text: "토픽이 모든 구독자에게 밀어 넣습니다" },
      { active: [1], text: "토픽은 메시지를 보관하지 않습니다" },
    ],
  },
  "w11-fanout-dva-c02": {
    nodes: [
      { name: "SNS 토픽", sub: "한 번 발행" },
      { name: "결제 큐", sub: "사본 1" },
      { name: "배송 큐", sub: "사본 2" },
      { name: "분석 큐", sub: "사본 3" },
    ],
    steps: [
      { active: [0], text: "주문 이벤트를 한 번 발행합니다" },
      { active: [0, 1, 2, 3], text: "구독한 큐마다 사본이 쌓입니다" },
      { active: [2], text: "한 소비자가 멈춰도 그 큐에 남아 기다립니다" },
    ],
  },
  "w11-snsdlq-dva-c02": {
    nodes: [
      { name: "SNS", sub: "전달 시도" },
      { name: "구독자", sub: "응답 실패" },
      { name: "재시도", sub: "정책대로" },
      { name: "SNS DLQ", sub: "SQS 큐" },
    ],
    steps: [
      { active: [0, 1], text: "전달에 실패합니다" },
      { active: [0, 2], text: "정책에 따라 다시 시도합니다" },
      { active: [2, 3], text: "끝내 실패하면 구독에 설정한 DLQ로 보냅니다" },
    ],
  },
  "w11-log-dva-c02": {
    nodes: [
      { name: "생산자", sub: "뒤에 추가" },
      { name: "스트림", sub: "보존 기간 동안 남음" },
      { name: "소비자 A", sub: "자기 위치" },
      { name: "소비자 B", sub: "자기 위치" },
    ],
    steps: [
      { active: [0, 1], text: "레코드를 로그 끝에 붙입니다" },
      { active: [1, 2], text: "소비자 A가 읽어도 지워지지 않습니다" },
      { active: [1, 3], text: "소비자 B는 자기 위치에서 따로 읽습니다" },
      { active: [1], text: "보존 기간 안이면 다시 읽을 수 있습니다" },
    ],
  },
  "w11-token-dva-c02": {
    nodes: [
      { name: "Step Functions", sub: "토큰 발급" },
      { name: "SQS·사람", sub: "작업·승인" },
      { name: "SendTaskSuccess", sub: "토큰 반환" },
      { name: "다음 상태", sub: "재개" },
    ],
    steps: [
      { active: [0, 1], text: "토큰을 넘기고 멈춰 기다립니다" },
      { active: [1, 2], text: "일이 끝나면 토큰을 돌려줍니다" },
      { active: [2, 3], text: "그제야 다음 상태로 갑니다" },
    ],
  },
  "w11-appsync-dva-c02": {
    nodes: [
      { name: "클라이언트", sub: "쿼리 한 번" },
      { name: "AppSync", sub: "GraphQL" },
      { name: "리졸버", sub: "필드별 연결" },
      { name: "데이터 소스", sub: "DynamoDB·Lambda·HTTP" },
    ],
    steps: [
      { active: [0, 1], text: "필요한 필드를 적어 한 번 요청합니다" },
      { active: [1, 2], text: "필드마다 리졸버가 동작합니다" },
      { active: [2, 3], text: "여러 소스에서 가져와 한 응답으로 합칩니다" },
    ],
  },
  "w12-planes-dva-c02": {
    nodes: [
      { name: "ECS 제어 평면", sub: "스케줄링" },
      { name: "원하는 개수", sub: "서비스 설정" },
      { name: "데이터 평면", sub: "EC2·Fargate" },
      { name: "태스크", sub: "실행 중" },
    ],
    steps: [
      { active: [0, 1], text: "제어 평면이 원하는 개수를 봅니다" },
      { active: [0, 2, 3], text: "부족하면 데이터 평면에 태스크를 띄웁니다" },
      { active: [1, 3], text: "태스크가 죽으면 개수를 다시 맞춥니다" },
    ],
  },
  "w12-roles-dva-c02": {
    nodes: [
      { name: "ECS 에이전트", sub: "executionRole" },
      { name: "ECR·Secrets", sub: "시작 준비" },
      { name: "컨테이너", sub: "taskRole" },
      { name: "AWS 서비스", sub: "런타임 호출" },
    ],
    steps: [
      { active: [0, 1], text: "뜨기 전에 이미지를 받고 비밀값을 읽습니다" },
      { active: [2], text: "컨테이너가 시작됩니다" },
      { active: [2, 3], text: "코드가 호출할 때는 taskRole을 씁니다" },
    ],
  },
  "w12-order-dva-c02": {
    nodes: [
      { name: "VPC", sub: "먼저" },
      { name: "서브넷·보안 그룹", sub: "동시에" },
      { name: "EC2", sub: "마지막" },
    ],
    steps: [
      { active: [0], text: "참조를 보고 VPC부터 만듭니다" },
      { active: [1], text: "서로 의존하지 않는 것은 함께 만듭니다" },
      { active: [2], text: "둘이 준비되면 EC2를 만듭니다" },
    ],
  },
  "w12-changeset-dva-c02": {
    nodes: [
      { name: "새 템플릿", sub: "수정본" },
      { name: "Change Set", sub: "미리보기" },
      { name: "검토", sub: "교체 여부" },
      { name: "실행", sub: "업데이트" },
    ],
    steps: [
      { active: [0, 1], text: "바뀔 내용을 먼저 계산합니다" },
      { active: [1, 2], text: "Replacement가 있는지 봅니다" },
      { active: [2, 3], text: "괜찮으면 실행합니다" },
    ],
  },
  "w12-rollback-dva-c02": {
    nodes: [
      { name: "생성·수정", sub: "진행" },
      { name: "실패", sub: "한 리소스" },
      { name: "롤백", sub: "이전 상태로" },
    ],
    steps: [
      { active: [0], text: "리소스를 하나씩 만듭니다" },
      { active: [0, 1], text: "하나가 실패합니다" },
      { active: [2], text: "이번 작업에서 바꾼 것을 되돌립니다" },
    ],
  },
  "w12-sam-dva-c02": {
    nodes: [
      { name: "SAM 템플릿", sub: "짧게 작성" },
      { name: "Transform", sub: "매크로" },
      { name: "CloudFormation", sub: "펼친 템플릿" },
      { name: "스택", sub: "리소스 생성" },
    ],
    steps: [
      { active: [0, 1], text: "Transform 줄이 SAM 매크로를 부릅니다" },
      { active: [1, 2], text: "함수 한 덩어리가 함수·역할·권한으로 펼쳐집니다" },
      { active: [2, 3], text: "그다음은 보통의 CloudFormation입니다" },
    ],
  },
  "w12-local-dva-c02": {
    nodes: [
      { name: "sam build", sub: "빌드" },
      { name: "Docker", sub: "Lambda 런타임 이미지" },
      { name: "함수 실행", sub: "내 컴퓨터" },
      { name: "실제 AWS", sub: "원격 리소스" },
    ],
    steps: [
      { active: [0, 1], text: "런타임을 흉내 낸 컨테이너를 띄웁니다" },
      { active: [1, 2], text: "그 안에서 함수를 실행합니다" },
      { active: [2, 3], text: "코드가 부르는 AWS 서비스는 따로 준비해야 합니다" },
    ],
  },
  "w12-cdk-dva-c02": {
    nodes: [
      { name: "CDK 코드", sub: "TypeScript 등" },
      { name: "cdk synth", sub: "템플릿 생성" },
      { name: "cdk deploy", sub: "배포" },
      { name: "CloudFormation", sub: "스택" },
    ],
    steps: [
      { active: [0, 1], text: "코드를 실행해 템플릿을 만듭니다" },
      { active: [1, 2], text: "템플릿과 자산을 올립니다" },
      { active: [2, 3], text: "실제 생성은 CloudFormation이 합니다" },
    ],
  },
  "w12-decouple-dva-c02": {
    nodes: [
      { name: "API Gateway", sub: "요청" },
      { name: "Lambda A", sub: "접수" },
      { name: "SQS", sub: "완충" },
      { name: "Lambda B", sub: "처리" },
    ],
    steps: [
      { active: [0, 1], text: "A는 요청을 받습니다" },
      { active: [1, 2], text: "큐에 넣고 바로 응답합니다" },
      { active: [2, 3], text: "B는 자기 속도로 꺼내 처리합니다" },
      { active: [2], text: "B가 실패해도 메시지는 남습니다" },
    ],
  },
  "w12-idempotent-dva-c02": {
    nodes: [
      { name: "메시지", sub: "멱등성 키" },
      { name: "저장소", sub: "조건부 쓰기" },
      { name: "처리", sub: "한 번만" },
    ],
    steps: [
      { active: [0, 1], text: "키를 조건부로 기록합니다" },
      { active: [1, 2], text: "처음이면 처리합니다" },
      { active: [0, 1], text: "같은 키가 다시 오면 건너뜁니다" },
    ],
  },
  "w12-pipeline-dva-c02": {
    nodes: [
      { name: "Git", sub: "코드·IaC" },
      { name: "CodeBuild", sub: "빌드" },
      { name: "ECR·S3", sub: "산출물" },
      { name: "CloudFormation", sub: "배포" },
      { name: "ECS·Lambda", sub: "실행" },
    ],
    steps: [
      { active: [0, 1], text: "커밋이 빌드를 시작합니다" },
      { active: [1, 2], text: "이미지와 패키지를 올립니다" },
      { active: [3], text: "템플릿이 원하는 상태를 선언합니다" },
      { active: [3, 4], text: "실행 환경이 그 상태로 맞춰집니다" },
    ],
  },
  "w13-journey-dva-c02": {
    nodes: [
      { name: "클라이언트", sub: "요청" },
      { name: "API Gateway", sub: "기본 29초 통합 한도" },
      { name: "Lambda", sub: "최대 15분" },
      { name: "AWS 서비스", sub: "IAM 역할로 호출" },
    ],
    steps: [
      { active: [0, 1], text: "인증과 스로틀링을 통과합니다" },
      { active: [1, 2], text: "동기 호출이라 더 짧은 제한이 이깁니다" },
      { active: [2, 3], text: "실행 역할의 권한으로 호출합니다" },
    ],
  },
  "w13-lifecycle-dva-c02": {
    nodes: [
      { name: "INIT", sub: "콜드 스타트에만" },
      { name: "INVOKE", sub: "요청마다" },
      { name: "재사용", sub: "환경 유지" },
      { name: "SHUTDOWN", sub: "환경 종료" },
    ],
    steps: [
      { active: [0], text: "코드를 받고 핸들러 밖 코드를 실행합니다" },
      { active: [1], text: "핸들러를 실행합니다" },
      { active: [1, 2], text: "다음 요청은 INIT 없이 시작합니다" },
      { active: [3], text: "한동안 안 쓰면 환경이 사라집니다" },
    ],
  },
  "w13-assume-dva-c02": {
    nodes: [
      { name: "호출자", sub: "사용자·서비스" },
      { name: "신뢰 정책", sub: "누가 맡을 수 있나" },
      { name: "STS", sub: "임시 자격" },
      { name: "권한 정책", sub: "무엇을 할 수 있나" },
    ],
    steps: [
      { active: [0, 1], text: "역할의 신뢰 정책이 호출자를 허용해야 합니다" },
      { active: [1, 2], text: "AssumeRole로 임시 자격을 받습니다" },
      { active: [2, 3], text: "그 자격은 권한 정책 범위에서만 동작합니다" },
    ],
  },
  "w13-presign-dva-c02": {
    nodes: [
      { name: "클라이언트", sub: "업로드 요청" },
      { name: "내 서버", sub: "권한 확인·서명" },
      { name: "S3", sub: "직접 업로드" },
    ],
    steps: [
      { active: [0, 1], text: "클라이언트가 URL을 요청합니다" },
      { active: [1, 0], text: "서버가 만료 시간이 있는 URL을 돌려줍니다" },
      { active: [0, 2], text: "파일은 서버를 거치지 않고 S3로 갑니다" },
    ],
  },
  "w13-cond-dva-c02": {
    nodes: [
      { name: "읽기", sub: "version=3" },
      { name: "조건부 쓰기", sub: "version=3이면" },
      { name: "성공", sub: "version=4" },
      { name: "충돌", sub: "다시 읽기" },
    ],
    steps: [
      { active: [0], text: "현재 버전을 읽습니다" },
      { active: [0, 1], text: "버전이 그대로일 때만 쓰도록 조건을 겁니다" },
      { active: [1, 2], text: "아무도 안 바꿨으면 성공합니다" },
      { active: [1, 3], text: "누가 바꿨으면 실패하고 다시 읽습니다" },
    ],
  },
  "w13-cache-dva-c02": {
    nodes: [
      { name: "앱", sub: "조회" },
      { name: "캐시", sub: "ElastiCache" },
      { name: "DB", sub: "원본" },
    ],
    steps: [
      { active: [0, 1], text: "캐시를 먼저 봅니다" },
      { active: [0, 2], text: "없으면 DB에서 읽습니다" },
      { active: [2, 1], text: "읽은 값을 TTL과 함께 캐시에 넣습니다" },
      { active: [0, 1], text: "다음 조회는 캐시가 답합니다" },
    ],
  },
  "w13-envelope-dva-c02": {
    nodes: [
      { name: "KMS 키", sub: "밖으로 안 나감" },
      { name: "데이터 키", sub: "평문+암호문" },
      { name: "데이터", sub: "로컬 암호화" },
      { name: "저장", sub: "암호문+암호화된 키" },
    ],
    steps: [
      { active: [0, 1], text: "GenerateDataKey로 데이터 키를 받습니다" },
      { active: [1, 2], text: "평문 키로 로컬에서 암호화하고 평문 키는 버립니다" },
      { active: [2, 3], text: "암호화된 데이터와 암호화된 키를 함께 둡니다" },
    ],
  },
  "w13-patterns-dva-c02": {
    nodes: [
      { name: "API Gateway", sub: "동기 입구" },
      { name: "Lambda", sub: "처리" },
      { name: "큐·토픽", sub: "비동기 분리" },
      { name: "DynamoDB", sub: "저장" },
    ],
    steps: [
      { active: [0, 1, 3], text: "서버리스 REST API의 기본 흐름입니다" },
      { active: [1, 2], text: "오래 걸리는 일은 큐나 토픽으로 넘깁니다" },
      { active: [2, 1], text: "다른 Lambda가 꺼내 처리합니다" },
    ],
  },
  "w13-partial-dva-c02": {
    nodes: [
      { name: "배치 10건", sub: "SQS에서" },
      { name: "Lambda", sub: "3건 실패" },
      { name: "batchItemFailures", sub: "실패 ID 반환" },
      { name: "큐", sub: "3건만 다시" },
    ],
    steps: [
      { active: [0, 1], text: "배치를 받아 처리합니다" },
      { active: [1, 2], text: "실패한 메시지 ID만 돌려줍니다" },
      { active: [2, 3], text: "성공한 7건은 삭제되고 3건만 다시 보입니다" },
    ],
  },
  "w13-saga-dva-c02": {
    nodes: [
      { name: "결제", sub: "성공" },
      { name: "재고", sub: "성공" },
      { name: "배송", sub: "실패" },
      { name: "보상", sub: "되돌리기" },
    ],
    steps: [
      { active: [0], text: "결제를 마칩니다" },
      { active: [1], text: "재고를 뺍니다" },
      { active: [2], text: "배송 요청이 재시도 뒤에도 실패합니다" },
      { active: [3], text: "Catch가 재고 복구와 환불 단계로 보냅니다" },
    ],
  },
  "w13-read-dva-c02": {
    nodes: [
      { name: "마지막 문장", sub: "무엇을 묻나" },
      { name: "제약 키워드", sub: "조건" },
      { name: "소거", sub: "안 맞는 보기" },
      { name: "비교", sub: "남은 둘" },
    ],
    steps: [
      { active: [0], text: "마지막 한 문장을 먼저 읽습니다" },
      { active: [1], text: "비용·지연·운영 부담 같은 조건을 찾습니다" },
      { active: [2], text: "조건을 어기는 보기를 지웁니다" },
      { active: [3], text: "남은 것은 최적화 기준으로 고릅니다" },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  "w1-ceiling-dva-c02": {
    boxes: [
      { name: "SCP", sub: "계정의 상한" },
      { name: "Permission Boundary", sub: "User·Role의 상한" },
      { name: "자격 증명·리소스 정책", sub: "실제로 허용" },
    ],
    options: [
      { label: "셋 다 Allow", on: [0, 1, 2], note: "상한 안에서 허용이 있으므로 통과합니다." },
      { label: "SCP가 막음", on: [1, 2], note: "계정 상한 밖이라 정책에 Allow가 있어도 거부됩니다." },
      { label: "Boundary 밖의 작업", on: [0, 2], note: "관리자 정책을 붙여도 경계 밖은 할 수 없습니다." },
      { label: "Boundary만 있음", on: [0, 1], note: "상한은 권한을 주지 않습니다. 허용 정책이 없으면 거부입니다." },
    ],
  },
  "w1-retry-dva-c02": {
    boxes: [
      { name: "Standard", sub: "지수 백오프 + jitter" },
      { name: "Adaptive", sub: "호출 속도까지 조절" },
      { name: "재시도 안 함", sub: "바로 실패" },
    ],
    options: [
      { label: "503 한 번", on: [0], note: "잠시 기다렸다 다시 시도하면 되는 오류입니다." },
      { label: "계속 throttling", on: [1], note: "클라이언트가 스스로 속도를 낮춥니다." },
      { label: "AccessDenied", on: [2], note: "다시 보내도 결과가 같습니다. 권한을 고쳐야 합니다." },
    ],
  },
  "w1-ec2s3-dva-c02": {
    boxes: [
      { name: "인스턴스 프로파일", sub: "Role 연결" },
      { name: "역할 정책", sub: "s3:GetObject" },
      { name: "버킷 정책", sub: "명시적 Deny" },
      { name: "KMS 키", sub: "kms:Decrypt" },
      { name: "네트워크 경로", sub: "VPC Endpoint" },
    ],
    options: [
      { label: "Unable to locate credentials", on: [0], note: "자격 증명 자체가 없습니다. Role 연결부터 봅니다." },
      { label: "AccessDenied", on: [1, 2], note: "역할 정책의 Allow와 버킷 쪽 Deny를 함께 봅니다." },
      { label: "암호화 객체만 실패", on: [3], note: "KMS 키 권한이 빠졌을 때의 모습입니다." },
      { label: "연결 시간 초과", on: [4], note: "권한이 아니라 네트워크 문제입니다." },
    ],
  },
  "w2-family-dva-c02": {
    boxes: [
      { name: "m", sub: "범용" },
      { name: "c", sub: "컴퓨팅" },
      { name: "r", sub: "메모리" },
      { name: "t", sub: "버스트" },
      { name: "g 접미사", sub: "Graviton ARM" },
    ],
    options: [
      { label: "일반 웹 서버", on: [0], note: "CPU와 메모리가 균형 잡힌 범용입니다." },
      { label: "영상 인코딩", on: [1], note: "CPU가 병목인 작업입니다." },
      { label: "큰 인메모리 캐시", on: [2], note: "메모리 비율이 높습니다." },
      { label: "가끔만 바쁜 개발 서버", on: [3], note: "평소엔 baseline, 바쁠 때 credit을 씁니다." },
      { label: "범용을 더 싸게", on: [0, 4], note: "m6g처럼 g가 붙으면 Graviton입니다. ARM 빌드가 필요합니다." },
    ],
  },
  "w2-placement-dva-c02": {
    boxes: [
      { name: "Cluster", sub: "가깝게 모음" },
      { name: "Spread", sub: "서로 다른 랙" },
      { name: "Partition", sub: "랙 그룹으로 분리" },
    ],
    options: [
      { label: "HPC, 낮은 지연", on: [0], note: "한 AZ 안에서 가깝게 둡니다. 랙 장애에는 함께 영향받습니다." },
      { label: "핵심 인스턴스 몇 대", on: [1], note: "한 랙이 죽어도 하나만 잃습니다." },
      { label: "Cassandra·HBase", on: [2], note: "파티션 단위로 복제본을 나눠 둡니다." },
    ],
  },
  "w2-sg-dva-c02": {
    boxes: [
      { name: "Security Group", sub: "stateful" },
      { name: "NACL", sub: "stateless" },
      { name: "conntrack", sub: "연결 기억" },
    ],
    options: [
      { label: "allow만 가능", on: [0], note: "SG는 거부 규칙을 만들 수 없습니다." },
      { label: "명시적 차단", on: [1], note: "NACL은 deny를 번호 순서로 평가합니다." },
      { label: "응답 자동 허용", on: [0, 2], note: "연결을 기억해서 돌아오는 패킷을 통과시킵니다." },
      { label: "응답 포트도 규칙 필요", on: [1], note: "ephemeral 포트를 outbound에 열어야 합니다." },
    ],
  },
  "w2-volume-dva-c02": {
    boxes: [
      { name: "gp3", sub: "범용 SSD" },
      { name: "io2 Block Express", sub: "고성능 SSD" },
      { name: "st1", sub: "처리량 HDD" },
      { name: "sc1", sub: "콜드 HDD" },
    ],
    options: [
      { label: "일반 서버 부팅·앱", on: [0], note: "크기와 상관없이 3,000 IOPS에서 시작하고 따로 늘립니다." },
      { label: "지연에 민감한 큰 DB", on: [1], note: "높은 IOPS와 내구성이 필요할 때입니다." },
      { label: "로그·빅데이터 순차 읽기", on: [2], note: "IOPS보다 처리량이 중요합니다." },
      { label: "거의 안 읽는 보관", on: [3], note: "가장 싼 HDD입니다." },
    ],
  },
  "w2-lb-dva-c02": {
    boxes: [
      { name: "ALB", sub: "L7 HTTP" },
      { name: "NLB", sub: "L4 TCP·UDP·TLS" },
      { name: "GWLB", sub: "L3 GENEVE" },
    ],
    options: [
      { label: "경로·호스트로 나누기", on: [0], note: "HTTP 내용을 읽는 것은 ALB입니다." },
      { label: "고정 IP, 초저지연", on: [1], note: "패킷 수준에서 빠르게 넘깁니다." },
      { label: "방화벽 어플라이언스 통과", on: [2], note: "보안 장비를 경로에 끼웁니다." },
      { label: "NLB 뒤에 ALB", on: [0, 1], note: "고정 IP와 HTTP 라우팅이 모두 필요할 때 조합합니다." },
    ],
  },
  "w2-rules-dva-c02": {
    boxes: [
      { name: "규칙 1", sub: "path /api/*" },
      { name: "규칙 2", sub: "host admin.*" },
      { name: "규칙 3", sub: "header 조건" },
      { name: "기본 규칙", sub: "나머지 전부" },
    ],
    options: [
      { label: "/api/users 요청", on: [0], note: "우선순위 순으로 보다가 처음 맞는 규칙에서 끝납니다." },
      { label: "admin 도메인 요청", on: [1], note: "호스트 이름 조건입니다." },
      { label: "베타 헤더가 붙은 요청", on: [2], note: "헤더 값으로 다른 대상 그룹에 보냅니다." },
      { label: "아무것도 안 맞음", on: [3], note: "기본 규칙이 받습니다." },
    ],
  },
  "w3-conc-dva-c02": {
    boxes: [
      { name: "계정 한도", sub: "기본 1,000" },
      { name: "Reserved", sub: "상한이자 전용 몫" },
      { name: "Provisioned", sub: "미리 데운 환경" },
    ],
    options: [
      { label: "설정 없음", on: [0], note: "다른 함수들과 남은 풀을 함께 씁니다." },
      { label: "Reserved 100", on: [0, 1], note: "이 함수는 100까지이고, 그만큼 다른 함수의 몫이 줄어듭니다." },
      { label: "Provisioned 50", on: [0, 2], note: "50개는 콜드 스타트 없이 응답합니다. 별도 요금이 듭니다." },
    ],
  },
  "w3-batch-dva-c02": {
    boxes: [
      { name: "메시지 A", sub: "성공" },
      { name: "메시지 B", sub: "실패" },
      { name: "메시지 C", sub: "성공" },
    ],
    options: [
      { label: "기본 설정", on: [0, 1, 2], note: "하나만 실패해도 배치 전체가 다시 처리됩니다." },
      { label: "ReportBatchItemFailures", on: [1], note: "실패한 ID만 돌려주면 그 메시지만 남습니다." },
      { label: "예외를 던짐", on: [0, 1, 2], note: "부분 응답을 켰어도 예외는 배치 전체 실패입니다." },
    ],
  },
  "w3-config-dva-c02": {
    boxes: [
      { name: "환경 변수", sub: "함수 설정" },
      { name: "Parameter Store", sub: "설정 보관" },
      { name: "Secrets Manager", sub: "비밀과 교체" },
    ],
    options: [
      { label: "로그 레벨, 테이블 이름", on: [0], note: "배포 단위의 단순 설정입니다." },
      { label: "여러 앱이 함께 쓰는 설정", on: [1], note: "한곳에서 관리하고 버전이 남습니다." },
      { label: "DB 비밀번호 자동 교체", on: [2], note: "교체 기능이 있는 것은 Secrets Manager입니다." },
    ],
  },
  "w3-math-dva-c02": {
    boxes: [
      { name: "초당 요청 수", sub: "RPS" },
      { name: "실행 시간", sub: "초" },
      { name: "동시성", sub: "두 값의 곱" },
    ],
    options: [
      { label: "100 RPS × 0.2초", on: [0, 1, 2], note: "동시성 20이면 됩니다." },
      { label: "100 RPS × 5초", on: [0, 1, 2], note: "같은 요청 수라도 실행이 길면 500이 필요합니다." },
      { label: "실행 시간 줄이기", on: [1, 2], note: "코드를 빠르게 하면 필요한 동시성도 줄어듭니다." },
    ],
  },
  "w3-pool-dva-c02": {
    boxes: [
      { name: "함수 A Reserved", sub: "전용 몫" },
      { name: "함수 B Provisioned", sub: "미리 데움" },
      { name: "공유 풀", sub: "나머지 함수" },
    ],
    options: [
      { label: "A가 몫을 다 씀", on: [0], note: "A만 스로틀되고 다른 함수는 영향이 없습니다." },
      { label: "B가 Provisioned를 넘음", on: [1, 2], note: "넘친 요청은 일반 환경(콜드 스타트 가능)으로 처리합니다." },
      { label: "설정 없는 함수가 폭주", on: [2], note: "공유 풀을 함께 쓰는 함수들이 스로틀될 수 있습니다." },
    ],
  },
  "w3-errors-dva-c02": {
    boxes: [
      { name: "호출자", sub: "재시도 책임" },
      { name: "Lambda", sub: "자동 재시도" },
      { name: "큐·스트림", sub: "다시 전달" },
      { name: "DLQ·Destination", sub: "최종 보관" },
    ],
    options: [
      { label: "동기 (API Gateway)", on: [0], note: "에러가 바로 돌아가고 호출자가 다시 시도합니다." },
      { label: "비동기 (S3, SNS)", on: [1, 3], note: "Lambda가 최대 2회 더 시도한 뒤 보관합니다." },
      { label: "SQS", on: [2, 3], note: "visibility timeout 뒤에 다시 전달되고, 큐의 DLQ로 갑니다." },
      { label: "Kinesis·DDB Streams", on: [2], note: "성공하거나 만료될 때까지 그 샤드가 막힐 수 있습니다." },
    ],
  },
  "w3-invoke-dva-c02": {
    boxes: [
      { name: "동기", sub: "호출자가 기다림" },
      { name: "비동기", sub: "내부 큐" },
      { name: "ESM 폴링", sub: "Lambda가 가져옴" },
    ],
    options: [
      { label: "API Gateway", on: [0], note: "응답을 바로 돌려줘야 합니다." },
      { label: "S3 업로드 알림", on: [1], note: "이벤트를 큐에 넣고 뒤에서 처리합니다." },
      { label: "SQS 메시지", on: [2], note: "이벤트 소스 매핑이 폴링합니다." },
      { label: "DynamoDB 변경", on: [2], note: "스트림도 폴링 방식입니다." },
    ],
  },
  "w3-coldfix-dva-c02": {
    boxes: [
      { name: "코드 줄이기", sub: "패키지·import" },
      { name: "메모리 늘리기", sub: "CPU도 증가" },
      { name: "SnapStart", sub: "스냅샷에서 시작" },
      { name: "Provisioned", sub: "미리 데움" },
    ],
    options: [
      { label: "패키지가 크다", on: [0], note: "필요 없는 의존성부터 뺍니다." },
      { label: "초기화가 CPU를 많이 씀", on: [1], note: "메모리를 올리면 CPU도 늘어납니다." },
      { label: "Java 초기화가 느림", on: [2], note: "버전을 발행해야 적용됩니다." },
      { label: "지연이 절대 안 됨", on: [3], note: "추가 요금을 내고 환경을 미리 만듭니다." },
    ],
  },
  "w4-endpoint-dva-c02": {
    boxes: [
      { name: "CloudFront 엣지", sub: "전 세계 입구" },
      { name: "리전 API", sub: "API Gateway" },
      { name: "VPC 내부", sub: "Interface Endpoint" },
    ],
    options: [
      { label: "Edge-Optimized", on: [0, 1], note: "전 세계 사용자가 가까운 엣지로 들어옵니다." },
      { label: "Regional", on: [1], note: "같은 리전 클라이언트, 또는 내 CloudFront를 앞에 둘 때입니다." },
      { label: "Private", on: [2, 1], note: "VPC 안에서만 부를 수 있습니다." },
    ],
  },
  "w4-stagevar-dva-c02": {
    boxes: [
      { name: "dev 스테이지", sub: "변수 alias=dev" },
      { name: "prod 스테이지", sub: "변수 alias=prod" },
      { name: "dev 별칭", sub: "Lambda" },
      { name: "prod 별칭", sub: "Lambda" },
    ],
    options: [
      { label: "/dev 로 호출", on: [0, 2], note: "스테이지 변수가 dev 별칭을 고릅니다." },
      { label: "/prod 로 호출", on: [1, 3], note: "같은 API 정의가 prod 별칭을 부릅니다." },
    ],
  },
  "w4-integ-dva-c02": {
    boxes: [
      { name: "AWS_PROXY", sub: "Lambda에 그대로" },
      { name: "AWS", sub: "VTL로 변환" },
      { name: "HTTP·HTTP_PROXY", sub: "HTTP 백엔드" },
      { name: "MOCK", sub: "백엔드 없음" },
    ],
    options: [
      { label: "Lambda에 요청을 통째로", on: [0], note: "가장 흔하고 설정이 적습니다." },
      { label: "Lambda 없이 DynamoDB 호출", on: [1], note: "AWS 서비스 통합에 템플릿을 씁니다." },
      { label: "기존 REST 서버 앞에 두기", on: [2], note: "HTTP 백엔드로 넘깁니다." },
      { label: "백엔드가 아직 없음", on: [3], note: "API Gateway가 정해 둔 응답을 돌려줍니다." },
    ],
  },
  "w4-cache-dva-c02": {
    boxes: [
      { name: "API Gateway 캐시", sub: "스테이지" },
      { name: "백엔드", sub: "Lambda" },
    ],
    options: [
      { label: "첫 요청 (MISS)", on: [0, 1], note: "백엔드를 부르고 응답을 저장합니다." },
      { label: "TTL 안의 같은 요청", on: [0], note: "백엔드를 부르지 않고 캐시에서 답합니다." },
      { label: "권한 있는 max-age=0", on: [0, 1], note: "캐시를 건너뛰고 새로 받아 갱신합니다." },
    ],
  },
  "w4-realtime-dva-c02": {
    boxes: [
      { name: "WebSocket", sub: "양방향" },
      { name: "SSE", sub: "서버→클라이언트" },
      { name: "Long Polling", sub: "요청 반복" },
    ],
    options: [
      { label: "채팅", on: [0], note: "양쪽이 수시로 보냅니다." },
      { label: "알림·토큰 스트리밍", on: [1], note: "서버가 한 방향으로 흘려보냅니다." },
      { label: "가장 단순한 호환성", on: [2], note: "HTTP만 되면 동작합니다." },
    ],
  },
  "w4-choose-dva-c02": {
    boxes: [
      { name: "REST API", sub: "기능 많음" },
      { name: "HTTP API", sub: "싸고 단순" },
      { name: "WebSocket API", sub: "양방향" },
    ],
    options: [
      { label: "캐시·WAF·사용량 플랜", on: [0], note: "REST API의 기능입니다." },
      { label: "JWT 인증의 단순 프록시", on: [1], note: "요금과 지연이 낮습니다." },
      { label: "실시간 채팅", on: [2], note: "연결을 유지합니다." },
    ],
  },
  "w4-latency-dva-c02": {
    boxes: [
      { name: "API Gateway 구간", sub: "인증·변환" },
      { name: "백엔드 구간", sub: "IntegrationLatency" },
    ],
    options: [
      { label: "Latency 전체", on: [0, 1], note: "요청을 받아 응답할 때까지입니다." },
      { label: "IntegrationLatency만 큼", on: [1], note: "백엔드(Lambda)를 고칩니다." },
      { label: "차이가 큼", on: [0], note: "Authorizer나 매핑 같은 API Gateway 쪽 일을 봅니다." },
    ],
  },
  "w5-class-dva-c02": {
    boxes: [
      { name: "Standard", sub: "자주 접근" },
      { name: "Standard-IA", sub: "가끔, 즉시" },
      { name: "Intelligent-Tiering", sub: "자동 이동" },
      { name: "Glacier 계열", sub: "보관" },
    ],
    options: [
      { label: "매일 읽는 정적 파일", on: [0], note: "검색 요금이 없습니다." },
      { label: "한 달에 한 번 읽는 백업", on: [1], note: "저장은 싸고 읽을 때 요금이 붙습니다. 최소 저장 기간이 있습니다." },
      { label: "접근 패턴을 모름", on: [2], note: "접근에 따라 계층을 옮겨 줍니다." },
      { label: "수년 보관 감사 자료", on: [3], note: "가장 싸지만 꺼내는 방식이 다릅니다." },
    ],
  },
  "w5-lock-dva-c02": {
    boxes: [
      { name: "Governance", sub: "특별 권한이면 해제" },
      { name: "Compliance", sub: "누구도 불가" },
      { name: "Legal Hold", sub: "기간 없음" },
    ],
    options: [
      { label: "내부 정책, 예외 허용", on: [0], note: "권한을 가진 사람은 풀 수 있습니다." },
      { label: "규제 보관", on: [1], note: "루트 계정도 기간 안에는 지울 수 없습니다." },
      { label: "소송 중 보존", on: [2], note: "해제할 때까지 유지됩니다." },
    ],
  },
  "w5-sse-dva-c02": {
    boxes: [
      { name: "AWS가 키 관리", sub: "SSE-S3" },
      { name: "KMS 키", sub: "SSE-KMS" },
      { name: "내가 키 전달", sub: "SSE-C" },
      { name: "올리기 전 암호화", sub: "CSE" },
    ],
    options: [
      { label: "설정 없이 기본 암호화", on: [0], note: "추가 작업이 없습니다." },
      { label: "감사와 키 통제", on: [1], note: "키 정책과 사용 기록이 있습니다. KMS 요청 한도를 생각합니다." },
      { label: "키를 AWS에 두지 않기", on: [2], note: "요청마다 키를 HTTPS로 보냅니다." },
      { label: "AWS가 평문을 못 보게", on: [3], note: "클라이언트에서 암호화합니다." },
    ],
  },
  "w5-endpoint-dva-c02": {
    boxes: [
      { name: "Gateway Endpoint", sub: "라우팅 테이블" },
      { name: "Interface Endpoint", sub: "ENI, 사설 IP" },
      { name: "NAT Gateway", sub: "인터넷 경유" },
    ],
    options: [
      { label: "VPC의 EC2 → S3, 비용 절감", on: [0], note: "추가 요금이 없습니다." },
      { label: "온프레미스에서 VPN으로 S3", on: [1], note: "사설 IP가 있어야 밖에서 닿습니다." },
      { label: "엔드포인트가 없음", on: [2], note: "동작은 하지만 처리 요금이 붙습니다." },
    ],
  },
  "w5-prefix-dva-c02": {
    boxes: [
      { name: "prefix a/", sub: "자기 한도" },
      { name: "prefix b/", sub: "자기 한도" },
      { name: "prefix c/", sub: "자기 한도" },
    ],
    options: [
      { label: "키를 모두 a/ 에", on: [0], note: "한 접두사의 한도 안에서만 처리합니다." },
      { label: "세 접두사로 분산", on: [0, 1, 2], note: "한도가 접두사 수만큼 늘어납니다." },
    ],
  },
  "w5-accel-dva-c02": {
    boxes: [
      { name: "CloudFront 엣지", sub: "가까운 입구" },
      { name: "AWS 백본", sub: "전용망" },
      { name: "S3 버킷", sub: "한 리전" },
      { name: "CDN 캐시", sub: "사본" },
    ],
    options: [
      { label: "먼 곳에서 업로드", on: [0, 1, 2], note: "Transfer Acceleration은 엣지로 받아 백본으로 옮깁니다." },
      { label: "같은 파일을 자주 다운로드", on: [0, 3, 2], note: "CloudFront 캐시가 맞습니다." },
    ],
  },
  "w6-hot-dva-c02": {
    boxes: [
      { name: "파티션 A", sub: "한도 있음" },
      { name: "파티션 B", sub: "한도 있음" },
      { name: "파티션 C", sub: "한도 있음" },
    ],
    options: [
      { label: "PK = status", on: [0], note: "거의 모든 쓰기가 한 곳에 몰립니다." },
      { label: "PK = 날짜", on: [2], note: "오늘 날짜의 파티션만 뜨겁습니다." },
      { label: "PK = userId", on: [0, 1, 2], note: "값이 많아 고르게 나뉩니다." },
    ],
  },
  "w6-read-dva-c02": {
    boxes: [
      { name: "리더 복제본", sub: "최신" },
      { name: "다른 복제본", sub: "잠깐 늦을 수 있음" },
    ],
    options: [
      { label: "최종 일관성 (기본)", on: [0, 1], note: "아무 복제본에서나 읽습니다. 비용이 절반입니다." },
      { label: "강력한 일관성", on: [0], note: "리더에서 읽어 최신 값을 보장합니다." },
    ],
  },
  "w6-shard-dva-c02": {
    boxes: [
      { name: "DATE#0", sub: "접미사 0" },
      { name: "DATE#1", sub: "접미사 1" },
      { name: "DATE#2", sub: "접미사 2" },
    ],
    options: [
      { label: "접미사 없이 쓰기", on: [0], note: "한 키에 몰립니다." },
      { label: "무작위 접미사로 쓰기", on: [0, 1, 2], note: "쓰기가 나뉩니다." },
      { label: "하루치 읽기", on: [0, 1, 2], note: "모든 접미사를 조회해 합쳐야 합니다." },
    ],
  },
  "w6-index-dva-c02": {
    boxes: [
      { name: "기본 테이블", sub: "PK + SK" },
      { name: "LSI", sub: "같은 PK, 다른 SK" },
      { name: "GSI", sub: "다른 PK·SK" },
    ],
    options: [
      { label: "한 사용자의 주문을 금액순", on: [0, 1], note: "파티션 키가 같고 정렬만 다릅니다." },
      { label: "상품 ID로 주문 찾기", on: [0, 2], note: "파티션 키가 달라 GSI가 필요합니다." },
      { label: "인덱스에서 강력한 읽기", on: [1], note: "LSI만 가능합니다." },
    ],
  },
  "w6-units-dva-c02": {
    boxes: [
      { name: "읽기 단위", sub: "4KB" },
      { name: "쓰기 단위", sub: "1KB" },
      { name: "최종 일관성", sub: "읽기 절반" },
      { name: "트랜잭션", sub: "2배" },
    ],
    options: [
      { label: "6KB 강력한 읽기", on: [0], note: "올림(6/4) = 2 RCU" },
      { label: "6KB 최종 일관성 읽기", on: [0, 2], note: "2의 절반 = 1 RCU" },
      { label: "6KB 쓰기", on: [1], note: "6 WCU" },
      { label: "6KB 트랜잭션 쓰기", on: [1, 3], note: "12 WCU" },
    ],
  },
  "w6-choose-dva-c02": {
    boxes: [
      { name: "조건부 쓰기", sub: "항목 1개" },
      { name: "트랜잭션", sub: "여러 항목" },
      { name: "배치 API", sub: "묶음 처리" },
    ],
    options: [
      { label: "재고 한 항목 차감", on: [0], note: "조건식 하나면 충분합니다." },
      { label: "송금: 두 계좌를 함께", on: [1], note: "모두 성공하거나 모두 취소해야 합니다." },
      { label: "대량 적재", on: [2], note: "원자성은 없고 실패한 항목을 다시 보냅니다." },
    ],
  },
  "w7-vs-dva-c02": {
    boxes: [
      { name: "Primary", sub: "쓰기" },
      { name: "Standby", sub: "대기" },
      { name: "Read Replica", sub: "읽기" },
    ],
    options: [
      { label: "장애 시 자동 전환", on: [0, 1], note: "Multi-AZ의 목적입니다." },
      { label: "읽기 부하 분산", on: [0, 2], note: "Read Replica의 목적입니다." },
      { label: "운영에서 둘 다", on: [0, 1, 2], note: "함께 쓸 수 있습니다." },
    ],
  },
  "w7-monitor-dva-c02": {
    boxes: [
      { name: "CloudWatch", sub: "하이퍼바이저 지표" },
      { name: "Enhanced Monitoring", sub: "OS 내부" },
      { name: "Performance Insights", sub: "DB 부하와 SQL" },
    ],
    options: [
      { label: "CPU·연결 수 알람", on: [0], note: "기본 지표로 충분합니다." },
      { label: "어떤 프로세스가 메모리를 쓰나", on: [1], note: "OS 수준 지표가 필요합니다." },
      { label: "어떤 SQL이 느린가", on: [2], note: "대기 이벤트와 SQL을 보여 줍니다." },
    ],
  },
  "w7-strategy-dva-c02": {
    boxes: [
      { name: "앱", sub: "요청" },
      { name: "캐시", sub: "빠름" },
      { name: "DB", sub: "원본" },
    ],
    options: [
      { label: "Lazy Loading", on: [0, 1, 2], note: "읽힌 것만 캐시. 오래된 값이 남을 수 있습니다." },
      { label: "Write-Through", on: [0, 1, 2], note: "항상 최신. 쓰기가 두 번입니다." },
      { label: "Write-Back", on: [0, 1], note: "캐시에 먼저 쓰고 DB는 나중. 캐시 장애 때 유실 위험이 있습니다." },
    ],
  },
  "w7-endpoints-dva-c02": {
    boxes: [
      { name: "Writer", sub: "쓰기 인스턴스" },
      { name: "Reader 1", sub: "복제본" },
      { name: "Reader 2", sub: "분석용" },
    ],
    options: [
      { label: "클러스터 엔드포인트", on: [0], note: "항상 현재 writer를 가리킵니다." },
      { label: "리더 엔드포인트", on: [1, 2], note: "연결 단위로 복제본에 나눕니다." },
      { label: "커스텀 엔드포인트", on: [2], note: "고른 인스턴스 묶음에만 보냅니다." },
      { label: "인스턴스 엔드포인트", on: [1], note: "특정 인스턴스에 직접 연결합니다." },
    ],
  },
  "w7-decide-dva-c02": {
    boxes: [
      { name: "RDS·Aurora", sub: "관계형" },
      { name: "DynamoDB", sub: "키-값" },
      { name: "ElastiCache", sub: "캐시" },
    ],
    options: [
      { label: "JOIN과 트랜잭션", on: [0], note: "관계형이 맞습니다." },
      { label: "키로 찾는 대규모 트래픽", on: [1], note: "파티션으로 확장합니다." },
      { label: "같은 값을 반복해서 읽음", on: [2, 0], note: "원본 앞에 캐시를 둡니다." },
    ],
  },
  "w7-combo-dva-c02": {
    boxes: [
      { name: "Aurora writer", sub: "쓰기" },
      { name: "Aurora reader", sub: "분석 격리" },
      { name: "ElastiCache", sub: "핫 데이터" },
      { name: "Global 복제", sub: "DR" },
    ],
    options: [
      { label: "주문 저장", on: [0], note: "쓰기는 writer로 갑니다." },
      { label: "무거운 리포트", on: [1], note: "커스텀 엔드포인트로 분리합니다." },
      { label: "인기 상품 조회", on: [2], note: "캐시에서 답합니다." },
      { label: "리전 장애 대비", on: [0, 3], note: "다른 리전에 복제합니다." },
    ],
  },
  "w8-gitauth-dva-c02": {
    boxes: [
      { name: "SSH 키", sub: "IAM 사용자에 등록" },
      { name: "HTTPS Git 자격 증명", sub: "사용자명·비밀번호" },
      { name: "Credential Helper", sub: "IAM 임시 자격 증명" },
    ],
    options: [
      { label: "개발자 PC, SSH에 익숙", on: [0], note: "공개 키를 IAM에 올립니다." },
      { label: "도구가 ID·비밀번호만 지원", on: [1], note: "IAM에서 Git 전용 자격 증명을 만듭니다." },
      { label: "역할·SSO 사용자", on: [2], note: "장기 비밀 없이 CLI 자격 증명으로 서명합니다." },
    ],
  },
  "w8-cache-dva-c02": {
    boxes: [
      { name: "NO_CACHE", sub: "매번 새로" },
      { name: "LOCAL", sub: "빌드 호스트" },
      { name: "S3", sub: "공유 저장" },
    ],
    options: [
      { label: "재현성이 최우선", on: [0], note: "느리지만 항상 같은 조건입니다." },
      { label: "도커 레이어 재사용", on: [1], note: "같은 호스트가 다시 잡힐 때만 도움이 됩니다." },
      { label: "여러 호스트가 의존성 공유", on: [2], note: "올리고 받는 시간이 듭니다." },
    ],
  },
  "w8-target-dva-c02": {
    boxes: [
      { name: "In-Place", sub: "같은 서버 교체" },
      { name: "Blue/Green", sub: "새 환경 전환" },
      { name: "트래픽 가중치", sub: "별칭 이동" },
    ],
    options: [
      { label: "EC2·온프레미스", on: [0, 1], note: "둘 다 가능합니다. 온프레미스는 In-Place만 됩니다." },
      { label: "Lambda", on: [2, 1], note: "별칭의 가중치로 새 버전에 옮깁니다." },
      { label: "ECS", on: [1], note: "새 task set과 Target Group을 씁니다." },
    ],
  },
  "w8-ebdeploy-dva-c02": {
    boxes: [
      { name: "All at once", sub: "한꺼번에" },
      { name: "Rolling", sub: "묶음씩" },
      { name: "Additional batch", sub: "여분 추가" },
      { name: "Immutable", sub: "새 인스턴스" },
      { name: "Blue/Green", sub: "새 환경" },
    ],
    options: [
      { label: "개발 환경, 빠르게", on: [0], note: "잠깐 중단됩니다." },
      { label: "추가 비용 없이 일부씩", on: [1], note: "배포 중 용량이 줄어듭니다." },
      { label: "용량을 유지하며", on: [2], note: "한 묶음을 더 띄운 뒤 교체합니다." },
      { label: "가장 안전한 환경 내 배포", on: [3], note: "실패하면 새 인스턴스만 지웁니다." },
      { label: "환경째 바꾸고 URL 교환", on: [4], note: "별도 환경을 만들고 CNAME을 바꿉니다." },
    ],
  },
  "w8-pick-dva-c02": {
    boxes: [
      { name: "CodeBuild", sub: "빌드" },
      { name: "CodeDeploy", sub: "배포" },
      { name: "CodePipeline", sub: "연결" },
      { name: "Beanstalk", sub: "환경 통째" },
    ],
    options: [
      { label: "테스트를 실행하고 이미지를 만든다", on: [0], note: "buildspec.yml을 씁니다." },
      { label: "트래픽을 조금씩 옮긴다", on: [1], note: "appspec.yml을 씁니다." },
      { label: "단계와 승인을 순서대로", on: [2], note: "직접 빌드하지 않고 지휘합니다." },
      { label: "코드만 올리면 인프라까지", on: [3], note: "관리형 플랫폼입니다." },
    ],
  },
  "w9-kmsperm-dva-c02": {
    boxes: [
      { name: "키 정책", sub: "키의 리소스 정책" },
      { name: "IAM 정책", sub: "자격 증명 쪽" },
      { name: "Grant", sub: "임시 위임" },
    ],
    options: [
      { label: "IAM으로 권한 관리", on: [0, 1], note: "키 정책이 계정에 위임해야 IAM 정책이 효력을 냅니다." },
      { label: "AWS 서비스가 대신 사용", on: [0, 2], note: "코드로 만들고 회수하는 세밀한 권한입니다." },
      { label: "키 정책만으로 직접 허용", on: [0], note: "키 정책에 Principal을 적으면 됩니다." },
    ],
  },
  "w9-store-dva-c02": {
    boxes: [
      { name: "Secrets Manager", sub: "회전·교차 리전" },
      { name: "Parameter Store", sub: "계층·설정" },
      { name: "KMS", sub: "암호화" },
    ],
    options: [
      { label: "DB 비밀번호 + 자동 회전", on: [0, 2], note: "비밀 전용 서비스입니다." },
      { label: "기능 플래그, 타임존", on: [1], note: "비밀이 아닌 설정입니다." },
      { label: "API 키, 비용 최소", on: [1, 2], note: "SecureString으로 암호화해 둡니다." },
    ],
  },
  "w9-pools-dva-c02": {
    boxes: [
      { name: "User Pool", sub: "인증, JWT" },
      { name: "Identity Pool", sub: "인가, AWS 자격증명" },
    ],
    options: [
      { label: "회원 가입·로그인", on: [0], note: "사용자 디렉터리입니다." },
      { label: "API Gateway 보호", on: [0], note: "User Pool 토큰을 검사합니다." },
      { label: "앱에서 S3 직접 접근", on: [0, 1], note: "로그인 뒤 토큰을 자격증명으로 바꿉니다." },
      { label: "게스트에게 읽기 허용", on: [1], note: "미인증 역할은 Identity Pool의 기능입니다." },
    ],
  },
  "w9-osi-dva-c02": {
    boxes: [
      { name: "L3·L4", sub: "Shield" },
      { name: "L7", sub: "WAF" },
      { name: "전송 암호화", sub: "ACM" },
    ],
    options: [
      { label: "SYN flood", on: [0], note: "연결 수준 공격입니다." },
      { label: "SQL 인젝션", on: [1], note: "요청 내용을 봐야 합니다." },
      { label: "HTTP 요청 폭주", on: [1, 0], note: "rate-based 규칙을 함께 씁니다." },
      { label: "도청 방지", on: [2], note: "TLS 인증서를 관리합니다." },
    ],
  },
  "w9-waf-dva-c02": {
    boxes: [
      { name: "규칙 일치 조건", sub: "IP·헤더·본문" },
      { name: "Allow", sub: "통과" },
      { name: "Block", sub: "차단" },
      { name: "Count", sub: "세기만" },
    ],
    options: [
      { label: "정상 요청", on: [0, 1], note: "어느 차단 규칙에도 걸리지 않습니다." },
      { label: "공격 패턴", on: [0, 2], note: "관리형 규칙에 일치하면 막습니다." },
      { label: "새 규칙 시험", on: [0, 3], note: "영향을 보고 나서 Block으로 바꿉니다." },
    ],
  },
  "w9-detect-dva-c02": {
    boxes: [
      { name: "Macie", sub: "S3 안의 민감 정보" },
      { name: "GuardDuty", sub: "이상 행동 탐지" },
    ],
    options: [
      { label: "카드 번호가 든 객체 찾기", on: [0], note: "데이터 내용을 분류합니다." },
      { label: "유출된 키의 낯선 호출", on: [1], note: "로그를 분석해 위협을 알립니다." },
    ],
  },
  "w10-alarm-dva-c02": {
    boxes: [
      { name: "OK", sub: "정상" },
      { name: "ALARM", sub: "임계값 위반" },
      { name: "INSUFFICIENT_DATA", sub: "판단 불가" },
    ],
    options: [
      { label: "CPU가 임계값 아래", on: [0], note: "아무 동작도 하지 않습니다." },
      { label: "평가 기간 동안 초과", on: [1], note: "상태가 바뀌는 순간 SNS·Auto Scaling 동작이 실행됩니다." },
      { label: "데이터가 안 들어옴", on: [2], note: "누락 데이터 처리 설정에 따라 달라질 수 있습니다." },
    ],
  },
  "w10-sampling-dva-c02": {
    boxes: [
      { name: "reservoir", sub: "초당 보장 수" },
      { name: "rate", sub: "나머지의 비율" },
    ],
    options: [
      { label: "그 초의 첫 요청", on: [0], note: "기본 규칙은 초당 1개를 항상 추적합니다." },
      { label: "그 뒤의 요청", on: [1], note: "기본 5%만 추적합니다." },
      { label: "결제 경로는 더 자주", on: [0, 1], note: "규칙을 만들어 두 값을 올립니다." },
    ],
  },
  "w10-planes-dva-c02": {
    boxes: [
      { name: "관리 이벤트", sub: "컨트롤 플레인" },
      { name: "데이터 이벤트", sub: "데이터 플레인" },
    ],
    options: [
      { label: "버킷 삭제", on: [0], note: "기본으로 기록됩니다." },
      { label: "객체 GetObject", on: [1], note: "따로 켜야 하고 양이 많습니다." },
      { label: "보안 그룹 변경", on: [0], note: "설정 변경은 관리 이벤트입니다." },
    ],
  },
  "w10-retention-dva-c02": {
    boxes: [
      { name: "Event history", sub: "90일 조회" },
      { name: "Trail → S3", sub: "원하는 기간" },
      { name: "CloudTrail Lake", sub: "SQL 조회" },
    ],
    options: [
      { label: "지난주 누가 지웠나", on: [0], note: "설정 없이 바로 찾습니다." },
      { label: "몇 년 보관", on: [1], note: "Trail을 만들어 S3에 남깁니다." },
      { label: "긴 기간을 질의", on: [2], note: "저장소에서 SQL로 분석합니다." },
    ],
  },
  "w10-anomaly-dva-c02": {
    boxes: [
      { name: "정적 임계값", sub: "고정된 선" },
      { name: "이상 탐지 밴드", sub: "학습한 범위" },
    ],
    options: [
      { label: "디스크 90% 경고", on: [0], note: "넘으면 안 되는 선이 분명합니다." },
      { label: "낮과 밤이 다른 트래픽", on: [1], note: "시간대별 정상 범위를 배웁니다." },
    ],
  },
  "w10-four-dva-c02": {
    boxes: [
      { name: "CloudWatch", sub: "지표·로그" },
      { name: "X-Ray", sub: "추적" },
      { name: "CloudTrail", sub: "감사" },
      { name: "EventBridge", sub: "이벤트" },
    ],
    options: [
      { label: "무엇이 느린가", on: [0], note: "지표와 알람입니다." },
      { label: "어디서 느린가", on: [1], note: "구간별 시간입니다." },
      { label: "누가 바꿨나", on: [2], note: "API 호출 기록입니다." },
      { label: "일이 생기면 무엇을 할까", on: [3], note: "규칙으로 대상에 전달합니다." },
    ],
  },
  "w11-queuetype-dva-c02": {
    boxes: [
      { name: "표준 큐", sub: "처리량 우선" },
      { name: "FIFO 큐", sub: "순서·중복 제거" },
    ],
    options: [
      { label: "이미지 썸네일 작업", on: [0], note: "순서가 상관없고 양이 많습니다." },
      { label: "계좌별 거래 순서", on: [1], note: "계좌를 메시지 그룹 ID로 둡니다." },
      { label: "같은 요청 중복 차단", on: [1], note: "중복 제거 ID를 씁니다." },
    ],
  },
  "w11-filter-dva-c02": {
    boxes: [
      { name: "프리미엄 큐", sub: "tier=premium" },
      { name: "국내 큐", sub: "region=KR" },
      { name: "감사 큐", sub: "필터 없음" },
    ],
    options: [
      { label: "premium·KR 주문", on: [0, 1, 2], note: "조건이 맞는 큐가 모두 받습니다." },
      { label: "basic·US 주문", on: [2], note: "필터 없는 구독만 받습니다." },
      { label: "premium·US 주문", on: [0, 2], note: "region 조건이 안 맞는 큐는 빠집니다." },
    ],
  },
  "w11-shard-dva-c02": {
    boxes: [
      { name: "샤드 1", sub: "순서 보장" },
      { name: "샤드 2", sub: "순서 보장" },
      { name: "샤드 3", sub: "순서 보장" },
    ],
    options: [
      { label: "키 user-A", on: [0], note: "같은 키는 항상 같은 샤드로 갑니다." },
      { label: "키 user-B", on: [2], note: "다른 키는 흩어져 병렬로 처리됩니다." },
      { label: "모두 같은 키", on: [1], note: "한 샤드만 뜨거워집니다." },
    ],
  },
  "w11-firehose-dva-c02": {
    boxes: [
      { name: "Data Streams", sub: "코드로 처리" },
      { name: "Firehose", sub: "전달만" },
    ],
    options: [
      { label: "밀리초 단위 이상 거래 탐지", on: [0], note: "직접 읽어 처리합니다." },
      { label: "로그를 S3에 적재", on: [1], note: "모아서 넣어 줍니다." },
      { label: "처리도 하고 보관도", on: [0, 1], note: "스트림 뒤에 Firehose를 연결합니다." },
    ],
  },
  "w11-orchestration-dva-c02": {
    boxes: [
      { name: "오케스트레이션", sub: "중앙이 지휘" },
      { name: "코레오그래피", sub: "이벤트에 각자 반응" },
    ],
    options: [
      { label: "단계·재시도·분기를 한눈에", on: [0], note: "Step Functions가 흐름을 가집니다." },
      { label: "발행자가 소비자를 모름", on: [1], note: "새 소비자를 붙이기 쉽습니다." },
      { label: "실패 시 되돌리기", on: [0], note: "보상 단계를 흐름에 적습니다." },
    ],
  },
  "w11-sfntype-dva-c02": {
    boxes: [
      { name: "Standard", sub: "길게·정확히" },
      { name: "Express", sub: "짧게·대량" },
    ],
    options: [
      { label: "주문 처리·감사 필요", on: [0], note: "실행 기록이 남습니다." },
      { label: "초당 수만 건 이벤트", on: [1], note: "짧고 많은 실행에 맞습니다." },
    ],
  },
  "w11-four-dva-c02": {
    boxes: [
      { name: "SQS", sub: "1:1 작업" },
      { name: "SNS", sub: "1:N 통지" },
      { name: "Kinesis", sub: "다시 읽기" },
      { name: "Step Functions", sub: "흐름" },
    ],
    options: [
      { label: "작업을 한 워커가 처리", on: [0], note: "처리하면 삭제합니다." },
      { label: "한 사건을 모두에게", on: [1], note: "밀어 넣고 보관하지 않습니다." },
      { label: "여러 분석이 같은 데이터를", on: [2], note: "보존 기간 동안 남습니다." },
      { label: "순서·분기·롤백", on: [3], note: "상태 머신에 적습니다." },
    ],
  },
  "w12-placement-dva-c02": {
    boxes: [
      { name: "binpack", sub: "꽉 채우기" },
      { name: "spread", sub: "고루 펴기" },
      { name: "random", sub: "무작위" },
    ],
    options: [
      { label: "인스턴스 비용 절감", on: [0], note: "적은 인스턴스에 몰아 넣습니다." },
      { label: "AZ 장애 대비", on: [1], note: "AZ 기준으로 나눠 놓습니다." },
    ],
  },
  "w12-rolling-dva-c02": {
    boxes: [
      { name: "100 / 200", sub: "새로 띄우고 내림" },
      { name: "50 / 100", sub: "내리고 띄움" },
    ],
    options: [
      { label: "용량을 유지하며 교체", on: [0], note: "잠시 태스크가 늘어납니다." },
      { label: "추가 비용 없이 교체", on: [1], note: "교체 중 처리량이 줄어듭니다." },
    ],
  },
  "w12-protect-dva-c02": {
    boxes: [
      { name: "DeletionPolicy", sub: "리소스 삭제 때" },
      { name: "UpdateReplacePolicy", sub: "교체 때" },
      { name: "Stack Policy", sub: "업데이트 때" },
      { name: "종료 보호", sub: "스택 삭제" },
    ],
    options: [
      { label: "스택 삭제해도 DB 보존", on: [0], note: "Retain이나 Snapshot을 둡니다." },
      { label: "교체되는 옛 DB 보존", on: [1], note: "교체 때는 따로 지정합니다." },
      { label: "운영 DB 수정 차단", on: [2], note: "업데이트 동작을 거부합니다." },
      { label: "스택 실수 삭제 차단", on: [3], note: "스택 단위 잠금입니다." },
    ],
  },
  "w12-deploy-dva-c02": {
    boxes: [
      { name: "sam deploy", sub: "스택 업데이트" },
      { name: "sam sync", sub: "빠른 반영" },
      { name: "DeploymentPreference", sub: "점진 배포" },
    ],
    options: [
      { label: "운영에 반영", on: [0], note: "CloudFormation이 추적합니다." },
      { label: "개발 중 코드 빠르게", on: [1], note: "드리프트가 생길 수 있어 개발용입니다." },
      { label: "10%부터 천천히", on: [2], note: "CodeDeploy와 알람으로 옮깁니다." },
    ],
  },
  "w12-symptom-dva-c02": {
    boxes: [
      { name: "시작 시점", sub: "executionRole" },
      { name: "런타임", sub: "taskRole" },
      { name: "네트워크", sub: "서브넷·ENI" },
    ],
    options: [
      { label: "이미지를 못 받음", on: [0, 2], note: "권한이나 경로를 봅니다." },
      { label: "코드가 DynamoDB 거부", on: [1], note: "코드가 쓰는 역할입니다." },
      { label: "태스크가 더 안 뜸", on: [2], note: "서브넷 IP가 바닥났을 수 있습니다." },
    ],
  },
  "w12-coupling-dva-c02": {
    boxes: [
      { name: "SQS", sub: "한 곳이 처리" },
      { name: "SNS", sub: "모두에게" },
      { name: "EventBridge", sub: "규칙 라우팅" },
    ],
    options: [
      { label: "주문 처리 작업", on: [0], note: "큐에 쌓고 워커가 꺼냅니다." },
      { label: "가입 알림을 여러 곳에", on: [1], note: "팬아웃합니다." },
      { label: "내용 보고 대상 고르기", on: [2], note: "패턴으로 규칙을 겁니다." },
    ],
  },
  "w13-eval-dva-c02": {
    boxes: [
      { name: "명시적 Deny", sub: "최우선" },
      { name: "SCP·경계", sub: "울타리" },
      { name: "Allow", sub: "허용" },
      { name: "기본 거부", sub: "아무것도 없음" },
    ],
    options: [
      { label: "Allow와 Deny가 함께", on: [0], note: "거부됩니다." },
      { label: "SCP에 없는 작업", on: [1], note: "정책이 허용해도 거부됩니다." },
      { label: "어디에도 Allow 없음", on: [3], note: "암묵적 거부입니다." },
      { label: "울타리 안의 Allow", on: [2], note: "허용됩니다." },
    ],
  },
  "w13-scope-dva-c02": {
    boxes: [
      { name: "리전", sub: "AMI" },
      { name: "AZ", sub: "EBS·서브넷" },
      { name: "인스턴스", sub: "인스턴스 스토어" },
    ],
    options: [
      { label: "AMI를 다른 리전에서", on: [0], note: "복사해야 합니다." },
      { label: "EBS를 다른 AZ로", on: [1], note: "스냅샷을 거칩니다." },
      { label: "중지해도 남나", on: [2], note: "인스턴스 스토어는 사라집니다." },
    ],
  },
  "w13-store-dva-c02": {
    boxes: [
      { name: "S3", sub: "객체" },
      { name: "DynamoDB", sub: "키-값" },
      { name: "RDS·Aurora", sub: "관계형" },
      { name: "ElastiCache", sub: "메모리" },
    ],
    options: [
      { label: "이미지·로그 파일", on: [0], note: "객체 저장소입니다." },
      { label: "키로 밀리초 조회", on: [1], note: "접근 패턴이 정해져 있습니다." },
      { label: "조인·트랜잭션", on: [2], note: "관계형이 맞습니다." },
      { label: "세션·순위표", on: [3], note: "메모리에서 처리합니다." },
    ],
  },
  "w13-layers-dva-c02": {
    boxes: [
      { name: "신원·권한", sub: "누가" },
      { name: "비밀·키", sub: "무엇으로" },
      { name: "경로·트래픽", sub: "어디로" },
    ],
    options: [
      { label: "IAM·Cognito", on: [0], note: "호출자를 정합니다." },
      { label: "KMS·Secrets Manager", on: [1], note: "비밀과 키를 관리합니다." },
      { label: "WAF·Shield·ACM", on: [2], note: "들어오는 길을 지킵니다." },
    ],
  },
  "w13-signals-dva-c02": {
    boxes: [
      { name: "지표", sub: "CloudWatch" },
      { name: "로그", sub: "Logs" },
      { name: "추적", sub: "X-Ray" },
    ],
    options: [
      { label: "얼마나 나쁜가", on: [0], note: "수치와 알람입니다." },
      { label: "무슨 일이 있었나", on: [1], note: "사건 기록입니다." },
      { label: "어느 구간이 느린가", on: [2], note: "구간별 시간입니다." },
    ],
  },
  "w13-strategy-dva-c02": {
    boxes: [
      { name: "한 번에", sub: "빠르고 위험" },
      { name: "Canary·Linear", sub: "조금씩" },
      { name: "Blue/Green", sub: "새 환경 교체" },
    ],
    options: [
      { label: "개발 환경", on: [0], note: "속도가 중요합니다." },
      { label: "Lambda 운영 배포", on: [1], note: "알람이 울리면 되돌립니다." },
      { label: "즉시 되돌려야 함", on: [2], note: "트래픽을 옛 환경으로 돌립니다." },
    ],
  },
  "w13-consume-dva-c02": {
    boxes: [
      { name: "SQS", sub: "삭제하면 끝" },
      { name: "SNS·EventBridge", sub: "보내고 끝" },
      { name: "Kinesis", sub: "남아 있음" },
    ],
    options: [
      { label: "한 워커가 처리", on: [0], note: "작업 큐입니다." },
      { label: "여러 곳에 알림", on: [1], note: "라우팅해서 보냅니다." },
      { label: "재처리·분석", on: [2], note: "다시 읽을 수 있습니다." },
    ],
  },
  "w13-calc-dva-c02": {
    boxes: [
      { name: "동시성", sub: "초당 요청×시간" },
      { name: "RCU·WCU", sub: "항목 크기 단위" },
      { name: "Kinesis 샤드", sub: "처리량 한도" },
    ],
    options: [
      { label: "초당 100건, 실행 0.5초", on: [0], note: "동시성 50입니다." },
      { label: "1.5KB 항목 초당 10번 쓰기", on: [1], note: "1KB 단위로 올려 20 WCU입니다." },
      { label: "초당 3MB 입력", on: [2], note: "샤드당 1MB라 3개가 필요합니다." },
    ],
  },
};
