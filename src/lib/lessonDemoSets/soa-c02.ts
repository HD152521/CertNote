import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-soa-c02' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d1-2-soa-c02": {
    nodes: [
      { name: "계정 A", sub: "ap-northeast-2a" },
      { name: "계정 B", sub: "ap-northeast-2a" },
      { name: "물리 위치", sub: "ZoneId (apne2-az1 등)" },
    ],
    steps: [
      { active: [0, 1], text: "두 계정의 ZoneName이 같아도 같은 장소라는 보장은 없습니다" },
      { active: [0, 2], text: "ZoneName은 계정마다 다른 물리 AZ에 연결될 수 있습니다" },
      { active: [1, 2], text: "계정 사이에서 같은 장소를 맞출 때는 ZoneId를 비교합니다" },
    ],
  },
  "w1d2-2-soa-c02": {
    nodes: [
      { name: "명시적 Deny", sub: "하나라도 있으면 거부" },
      { name: "SCP", sub: "조직의 상한" },
      { name: "자격 증명·리소스 정책", sub: "Allow를 주는 곳" },
      { name: "권한 경계·세션 정책", sub: "범위를 줄임" },
    ],
    steps: [
      { active: [0], text: "먼저 모든 정책에서 명시적 Deny를 찾습니다" },
      { active: [1], text: "SCP 범위 밖이면 거부합니다" },
      { active: [2], text: "Allow가 있어야 합니다. 교차 계정은 양쪽 모두 필요합니다" },
      { active: [3], text: "경계와 세션 정책 안에 들어야 최종 허용입니다" },
    ],
  },
  "w1d3-1-soa-c02": {
    nodes: [
      { name: "SCP", sub: "계정의 상한" },
      { name: "Permission Boundary", sub: "User·Role의 상한" },
      { name: "Identity Policy", sub: "실제 Allow" },
      { name: "결과", sub: "세 가지의 교집합" },
    ],
    steps: [
      { active: [2], text: "정책이 액션을 허용합니다" },
      { active: [1, 2], text: "경계 밖이면 정책에 있어도 쓸 수 없습니다" },
      { active: [0, 2], text: "SCP 밖이면 마찬가지로 쓸 수 없습니다" },
      { active: [0, 1, 2, 3], text: "세 곳이 모두 허용하고 Deny가 없어야 됩니다" },
    ],
  },
  "w1d4-2-soa-c02": {
    nodes: [
      { name: "관리 계정", sub: "Trail 한 번 생성" },
      { name: "멤버 계정들", sub: "" },
      { name: "로그 보관 S3 버킷", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "조직 Trail을 만들면 모든 멤버 계정에 적용됩니다" },
      { active: [1, 2], text: "각 계정의 API 기록이 한 버킷에 모입니다" },
      { active: [1, 2], text: "새로 들어온 계정도 따로 설정하지 않아도 됩니다" },
    ],
  },
  "w1d5-1-soa-c02": {
    nodes: [
      { name: "알람·Health", sub: "무슨 일인가" },
      { name: "IAM·SCP", sub: "누가 막는가" },
      { name: "리전·AZ", sub: "어디의 문제인가" },
      { name: "조치·기록", sub: "CloudTrail" },
    ],
    steps: [
      { active: [0], text: "먼저 내 문제인지 AWS 문제인지 확인합니다" },
      { active: [2], text: "영향 범위가 AZ인지 리전인지 좁힙니다" },
      { active: [1], text: "거부 오류라면 IAM과 SCP를 따라갑니다" },
      { active: [3], text: "조치한 뒤 CloudTrail로 변경을 확인합니다" },
    ],
  },
  "w2d1-2-soa-c02": {
    nodes: [
      { name: "60초 미만 해상도", sub: "3시간" },
      { name: "60초", sub: "15일" },
      { name: "5분", sub: "63일" },
      { name: "1시간", sub: "455일" },
    ],
    steps: [
      { active: [0], text: "고해상도 데이터는 3시간만 그대로 남습니다" },
      { active: [1], text: "그 뒤에는 1분 단위로 15일 조회합니다" },
      { active: [2], text: "다음은 5분 단위로 63일입니다" },
      { active: [3], text: "가장 오래된 것은 1시간 단위로 455일까지입니다" },
    ],
  },
  "w2d2-2-soa-c02": {
    nodes: [
      { name: "Log Group", sub: "" },
      { name: "Subscription Filter", sub: "패턴에 맞는 새 로그" },
      { name: "Lambda·Kinesis·Firehose", sub: "" },
      { name: "S3·OpenSearch", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "새로 들어오는 로그만 필터를 거칩니다" },
      { active: [1, 2], text: "맞는 이벤트를 거의 실시간으로 넘깁니다" },
      { active: [2, 3], text: "Firehose를 쓰면 S3 같은 저장소에 쌓을 수 있습니다" },
    ],
  },
  "w2d3-1-soa-c02": {
    nodes: [
      { name: "fields", sub: "볼 필드" },
      { name: "filter", sub: "줄 고르기" },
      { name: "stats", sub: "집계" },
      { name: "sort·limit", sub: "정렬과 자르기" },
    ],
    steps: [
      { active: [0], text: "필요한 필드를 고릅니다" },
      { active: [1], text: "조건에 맞는 로그만 남깁니다" },
      { active: [2], text: "개수·평균·백분위수로 묶어 계산합니다" },
      { active: [3], text: "많은 것부터 몇 줄만 봅니다" },
    ],
  },
  "w2d4-1-soa-c02": {
    nodes: [
      { name: "새 로그 이벤트", sub: "" },
      { name: "필터 패턴", sub: "" },
      { name: "사용자 지정 메트릭", sub: "" },
      { name: "알람", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "필터는 들어오는 로그를 패턴과 비교합니다" },
      { active: [1, 2], text: "맞으면 메트릭 값을 냅니다" },
      { active: [2, 3], text: "그 메트릭에 알람을 겁니다" },
    ],
  },
  "w2d4-2-soa-c02": {
    nodes: [
      { name: "과거 값", sub: "2주 정도" },
      { name: "학습한 밴드", sub: "시간대·요일 반영" },
      { name: "현재 값", sub: "" },
      { name: "알람", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "과거 패턴에서 예상 범위를 만듭니다" },
      { active: [1, 2], text: "지금 값이 범위 안인지 비교합니다" },
      { active: [2, 3], text: "밴드를 벗어나면 알람이 울립니다" },
    ],
  },
  "w2d5-1-soa-c02": {
    nodes: [
      { name: "메트릭", sub: "무엇이" },
      { name: "로그", sub: "왜" },
      { name: "알람", sub: "언제 알릴까" },
      { name: "조치", sub: "" },
    ],
    steps: [
      { active: [0], text: "먼저 메트릭에서 증상을 확인합니다" },
      { active: [1], text: "로그에서 원인을 찾습니다" },
      { active: [3], text: "조치한 뒤 지표가 돌아오는지 봅니다" },
      { active: [2], text: "같은 일이 반복되지 않게 알람을 겁니다" },
    ],
  },
  "w3d1-1-soa-c02": {
    nodes: [
      { name: "1분: 위반", sub: "" },
      { name: "2분: 정상", sub: "" },
      { name: "3분: 위반", sub: "" },
      { name: "4분: 위반", sub: "3 of 4 충족" },
    ],
    steps: [
      { active: [0], text: "위반 한 번만으로는 알람이 아닙니다" },
      { active: [0, 1], text: "정상 값이 섞여도 창 안의 개수를 셉니다" },
      { active: [0, 2], text: "위반이 두 번이 됐지만 아직 M에 못 미칩니다" },
      { active: [0, 1, 2, 3], text: "창 안의 위반이 M개가 되면 ALARM입니다" },
    ],
  },
  "w3d1-4-soa-c02": {
    nodes: [
      { name: "CPU 알람", sub: "" },
      { name: "5xx 알람", sub: "" },
      { name: "Composite", sub: "A AND B" },
      { name: "알림", sub: "" },
    ],
    steps: [
      { active: [0], text: "CPU만 높으면 조용합니다" },
      { active: [1], text: "오류만 늘어도 조용합니다" },
      { active: [0, 1, 2], text: "둘 다 ALARM이면 상위 알람이 켜집니다" },
      { active: [2, 3], text: "알림은 상위 알람 하나만 보냅니다" },
    ],
  },
  "w3d2-2-soa-c02": {
    nodes: [
      { name: "소스 계정들", sub: "" },
      { name: "OAM 링크", sub: "" },
      { name: "모니터링 계정", sub: "" },
      { name: "대시보드 하나", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "소스 계정이 모니터링 계정의 sink에 연결합니다" },
      { active: [1, 2], text: "메트릭·로그·트레이스를 공유합니다" },
      { active: [2, 3], text: "한 계정에서 모두 봅니다" },
    ],
  },
  "w3d3-2-soa-c02": {
    nodes: [
      { name: "Parameter Store", sub: "설정 JSON" },
      { name: "State Manager", sub: "연결" },
      { name: "EC2 여러 대", sub: "" },
      { name: "CloudWatch", sub: "" },
    ],
    steps: [
      { active: [0], text: "설정 파일을 한 곳에 둡니다" },
      { active: [0, 1], text: "State Manager가 주기적으로 적용합니다" },
      { active: [1, 2], text: "태그로 고른 인스턴스에 같은 설정이 들어갑니다" },
      { active: [2, 3], text: "Agent가 지정한 지표를 보냅니다" },
    ],
  },
  "w3d4-1-soa-c02": {
    nodes: [
      { name: "스케줄", sub: "" },
      { name: "Canary", sub: "가상 사용자" },
      { name: "내 엔드포인트", sub: "" },
      { name: "알람", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "정해진 주기로 Canary가 실행됩니다" },
      { active: [1, 2], text: "시나리오대로 요청을 보냅니다" },
      { active: [2, 3], text: "실패하거나 느리면 알람이 울립니다" },
    ],
  },
  "w3d4-3-soa-c02": {
    nodes: [
      { name: "클라이언트", sub: "" },
      { name: "API Gateway", sub: "" },
      { name: "Lambda", sub: "" },
      { name: "DynamoDB", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "요청 하나에 trace ID가 붙습니다" },
      { active: [1, 2], text: "서비스마다 segment를 남깁니다" },
      { active: [2, 3], text: "하위 호출은 subsegment로 기록됩니다" },
      { active: [1, 2, 3], text: "Service Map에서 어느 구간이 느린지 봅니다" },
    ],
  },
  "w3d5-1-soa-c02": {
    nodes: [
      { name: "Canary·RUM", sub: "증상 발견" },
      { name: "알람", sub: "알림" },
      { name: "대시보드", sub: "범위 확인" },
      { name: "X-Ray·Logs", sub: "원인" },
    ],
    steps: [
      { active: [0], text: "밖에서 먼저 이상을 잡습니다" },
      { active: [1], text: "알람이 사람을 부릅니다" },
      { active: [2], text: "어느 서비스의 문제인지 좁힙니다" },
      { active: [3], text: "느린 구간과 로그를 따라갑니다" },
    ],
  },
  "w4d1-2-soa-c02": {
    nodes: [
      { name: "CloudTrail", sub: "" },
      { name: "S3의 로그 파일", sub: "" },
      { name: "digest 파일", sub: "해시" },
      { name: "검증 명령", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "로그 파일이 S3에 저장됩니다" },
      { active: [1, 2], text: "파일의 해시를 담은 digest가 만들어집니다" },
      { active: [2, 3], text: "validate-logs 로 바뀌거나 지워졌는지 확인합니다" },
    ],
  },
  "w4d1-3-soa-c02": {
    nodes: [
      { name: "API 호출", sub: "" },
      { name: "CloudTrail", sub: "" },
      { name: "EventBridge default bus", sub: "" },
      { name: "SNS·Lambda·SSM", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "호출이 CloudTrail에 기록됩니다" },
      { active: [1, 2], text: "규칙과 비교할 수 있게 기본 버스로 전달됩니다" },
      { active: [2, 3], text: "패턴이 맞으면 타겟이 실행됩니다" },
    ],
  },
  "w4d2-2-soa-c02": {
    nodes: [
      { name: "지난 7일", sub: "baseline" },
      { name: "현재 호출률·오류율", sub: "" },
      { name: "Insights 이벤트", sub: "" },
      { name: "EventBridge", sub: "" },
    ],
    steps: [
      { active: [0], text: "평소의 호출 패턴을 학습합니다" },
      { active: [0, 1], text: "지금 값과 비교합니다" },
      { active: [1, 2], text: "크게 벗어나면 Insights 이벤트를 만듭니다" },
      { active: [2, 3], text: "EventBridge로 알림이나 자동 대응을 겁니다" },
    ],
  },
  "w4d3-2-soa-c02": {
    nodes: [
      { name: "Config Rule", sub: "" },
      { name: "NON_COMPLIANT", sub: "" },
      { name: "SSM Automation", sub: "" },
      { name: "리소스 수정", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "규칙이 위반을 찾습니다" },
      { active: [1, 2], text: "연결된 Runbook을 실행합니다" },
      { active: [2, 3], text: "AutomationAssumeRole 권한으로 고칩니다" },
      { active: [0, 3], text: "다시 평가해 COMPLIANT인지 확인합니다" },
    ],
  },
  "w4d4-1-soa-c02": {
    nodes: [
      { name: "LB 노드", sub: "" },
      { name: "상태 확인 요청", sub: "" },
      { name: "대상", sub: "" },
      { name: "healthy·unhealthy", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "주기적으로 확인 요청을 보냅니다" },
      { active: [1, 2], text: "대상이 시간 안에 기대한 코드로 응답해야 합니다" },
      { active: [2, 3], text: "연속 성공·실패 횟수가 임계값에 닿으면 상태가 바뀝니다" },
      { active: [0, 3], text: "모두 비정상이면 fail open 으로 전체에 보냅니다" },
    ],
  },
  "w4d5-1-soa-c02": {
    nodes: [
      { name: "CloudTrail", sub: "행위 기록" },
      { name: "Config", sub: "상태 평가" },
      { name: "EventBridge·알람", sub: "감지" },
      { name: "SSM Automation", sub: "교정" },
    ],
    steps: [
      { active: [0], text: "누가 무엇을 했는지 남습니다" },
      { active: [1], text: "리소스가 규칙에 맞는지 평가합니다" },
      { active: [2], text: "위반이나 위험한 호출을 알립니다" },
      { active: [3], text: "Runbook으로 되돌립니다" },
    ],
  },
  "w5d1-1-soa-c02": {
    nodes: [
      { name: "SSM Agent", sub: "인스턴스 안" },
      { name: "SSM 서비스 엔드포인트", sub: "" },
      { name: "명령·세션", sub: "" },
      { name: "결과", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "Agent가 먼저 바깥으로 연결합니다(443)" },
      { active: [1, 2], text: "기다리던 명령이나 세션 요청을 받아옵니다" },
      { active: [0, 2], text: "인스턴스 안에서 실행합니다" },
      { active: [1, 3], text: "결과를 서비스에 보고합니다" },
    ],
  },
  "w5d2-1-soa-c02": {
    nodes: [
      { name: "send-command", sub: "" },
      { name: "SSM 서비스", sub: "" },
      { name: "대상 Agent들", sub: "" },
      { name: "출력", sub: "S3·CloudWatch Logs" },
    ],
    steps: [
      { active: [0, 1], text: "명령과 대상(태그나 ID)을 보냅니다" },
      { active: [1, 2], text: "각 Agent가 명령을 가져갑니다" },
      { active: [2, 3], text: "결과와 출력을 남깁니다" },
    ],
  },
  "w5d2-3-soa-c02": {
    nodes: [
      { name: "Association", sub: "문서+대상+주기" },
      { name: "처음 적용", sub: "" },
      { name: "누가 설정을 바꿈", sub: "" },
      { name: "다음 주기에 다시 적용", sub: "" },
    ],
    steps: [
      { active: [0], text: "원하는 상태를 Association으로 정합니다" },
      { active: [0, 1], text: "대상에 적용합니다" },
      { active: [2], text: "시간이 지나며 설정이 어긋납니다" },
      { active: [0, 3], text: "다음 실행에서 원래대로 되돌립니다" },
    ],
  },
  "w5d3-1-soa-c02": {
    nodes: [
      { name: "인스턴스 태그", sub: "Patch Group" },
      { name: "Patch Baseline", sub: "" },
      { name: "승인된 패치", sub: "" },
      { name: "설치 대상", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "태그 값으로 Baseline이 정해집니다" },
      { active: [1, 2], text: "Baseline의 규칙이 패치를 승인합니다" },
      { active: [2, 3], text: "그 그룹의 인스턴스에만 적용됩니다" },
    ],
  },
  "w5d4-2-soa-c02": {
    nodes: [
      { name: "1단계: 스냅샷", sub: "" },
      { name: "2단계: 인스턴스 중지", sub: "" },
      { name: "3단계: 변경", sub: "" },
      { name: "4단계: 시작·확인", sub: "" },
    ],
    steps: [
      { active: [0], text: "단계마다 정해진 action을 실행합니다" },
      { active: [0, 1], text: "앞 단계가 끝나야 다음으로 갑니다" },
      { active: [1, 2], text: "API 호출과 명령을 섞을 수 있습니다" },
      { active: [2, 3], text: "마지막에 상태를 확인합니다" },
    ],
  },
  "w5d4-3-soa-c02": {
    nodes: [
      { name: "이벤트 발생", sub: "" },
      { name: "규칙의 패턴", sub: "" },
      { name: "입력 변환", sub: "" },
      { name: "대상", sub: "Lambda·SSM·SNS" },
    ],
    steps: [
      { active: [0, 1], text: "이벤트를 패턴과 비교합니다" },
      { active: [1, 2], text: "필요한 필드만 뽑아 모양을 바꿉니다" },
      { active: [2, 3], text: "대상을 실행합니다" },
    ],
  },
  "w5d5-1-soa-c02": {
    nodes: [
      { name: "관리 노드", sub: "Agent+권한+네트워크" },
      { name: "실행", sub: "Run Command·State Manager" },
      { name: "패치", sub: "Patch Manager" },
      { name: "자동화", sub: "Automation·EventBridge" },
    ],
    steps: [
      { active: [0], text: "먼저 SSM이 인스턴스를 알아야 합니다" },
      { active: [1], text: "명령을 보내거나 상태를 유지합니다" },
      { active: [2], text: "패치를 승인하고 적용합니다" },
      { active: [3], text: "이벤트에 맞춰 자동으로 조치합니다" },
    ],
  },
  "w6d1-1-soa-c02": {
    nodes: [
      { name: "템플릿", sub: "" },
      { name: "검증", sub: "" },
      { name: "의존 그래프", sub: "" },
      { name: "리소스 생성", sub: "" },
      { name: "실패 시 롤백", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "템플릿 형식과 권한을 확인합니다" },
      { active: [1, 2], text: "참조 관계로 순서를 정합니다" },
      { active: [2, 3], text: "서로 무관한 리소스는 함께 만듭니다" },
      { active: [3, 4], text: "하나라도 실패하면 기본으로 되돌립니다" },
    ],
  },
  "w6d2-1-soa-c02": {
    nodes: [
      { name: "새 템플릿", sub: "" },
      { name: "Change Set", sub: "바뀔 목록" },
      { name: "검토", sub: "" },
      { name: "execute", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "실행하지 않고 변경 목록만 만듭니다" },
      { active: [1, 2], text: "Replacement 여부를 확인합니다" },
      { active: [2, 3], text: "괜찮으면 그대로 실행합니다" },
    ],
  },
  "w6d2-3-soa-c02": {
    nodes: [
      { name: "스택 업데이트", sub: "" },
      { name: "CloudWatch 알람", sub: "" },
      { name: "모니터링 시간", sub: "" },
      { name: "자동 롤백", sub: "" },
    ],
    steps: [
      { active: [0], text: "배포를 시작합니다" },
      { active: [0, 1], text: "배포 중 지정한 알람을 지켜봅니다" },
      { active: [1, 2], text: "끝난 뒤에도 정한 시간 동안 봅니다" },
      { active: [1, 3], text: "알람이 울리면 이전 상태로 되돌립니다" },
    ],
  },
  "w6d3-1-soa-c02": {
    nodes: [
      { name: "루트 스택", sub: "" },
      { name: "네트워크 하위 스택", sub: "" },
      { name: "DB 하위 스택", sub: "" },
      { name: "함께 관리", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "루트가 하위 스택을 리소스로 만듭니다" },
      { active: [1, 2], text: "Outputs를 다음 스택의 Parameters로 넘깁니다" },
      { active: [0, 3], text: "루트를 업데이트하면 함께 바뀝니다" },
    ],
  },
  "w6d3-3-soa-c02": {
    nodes: [
      { name: "관리·위임 계정", sub: "" },
      { name: "StackSet", sub: "템플릿 하나" },
      { name: "계정 A·리전들", sub: "" },
      { name: "계정 B·리전들", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "템플릿 하나를 정의합니다" },
      { active: [1, 2], text: "대상 계정과 리전에 스택을 만듭니다" },
      { active: [1, 3], text: "OU에 새 계정이 들어오면 자동 배포할 수 있습니다" },
    ],
  },
  "w6d4-1-soa-c02": {
    nodes: [
      { name: "CDK 코드", sub: "" },
      { name: "cdk synth", sub: "" },
      { name: "CloudFormation 템플릿", sub: "" },
      { name: "스택 배포", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "코드를 합성합니다" },
      { active: [1, 2], text: "템플릿이 만들어집니다" },
      { active: [2, 3], text: "CloudFormation이 배포와 롤백을 맡습니다" },
    ],
  },
  "w6d5-1-soa-c02": {
    nodes: [
      { name: "템플릿", sub: "" },
      { name: "Change Set", sub: "미리 보기" },
      { name: "배포·Rollback Trigger", sub: "" },
      { name: "Drift", sub: "이후 점검" },
    ],
    steps: [
      { active: [0], text: "코드로 정의합니다" },
      { active: [1], text: "바뀔 것을 먼저 봅니다" },
      { active: [2], text: "알람을 걸고 배포합니다" },
      { active: [3], text: "손으로 바뀐 것을 찾습니다" },
    ],
  },
  "w7d1-2-soa-c02": {
    nodes: [
      { name: "새 태스크 정의", sub: "" },
      { name: "새 태스크 시작", sub: "" },
      { name: "상태 확인 통과", sub: "" },
      { name: "옛 태스크 종료", sub: "" },
      { name: "서킷 브레이커", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "새 버전 태스크를 띄웁니다" },
      { active: [1, 2], text: "상태 확인을 기다립니다" },
      { active: [2, 3], text: "통과한 만큼 옛 태스크를 내립니다" },
      { active: [0, 4], text: "계속 실패하면 서킷 브레이커가 이전 배포로 되돌립니다" },
    ],
  },
  "w7d2-2-soa-c02": {
    nodes: [
      { name: "ApplicationStop", sub: "" },
      { name: "BeforeInstall", sub: "" },
      { name: "AfterInstall", sub: "" },
      { name: "ApplicationStart", sub: "" },
      { name: "ValidateService", sub: "" },
    ],
    steps: [
      { active: [0], text: "기존 앱을 멈춥니다" },
      { active: [1], text: "설치 전 준비를 합니다" },
      { active: [2], text: "파일을 둔 뒤 설정합니다" },
      { active: [3], text: "앱을 시작합니다" },
      { active: [4], text: "정상인지 확인합니다. 실패하면 배포가 실패합니다" },
    ],
  },
  "w7d3-1-soa-c02": {
    nodes: [
      { name: "Component", sub: "설치·설정 단계" },
      { name: "Recipe", sub: "베이스 이미지+Component" },
      { name: "Pipeline", sub: "일정에 따라 빌드" },
      { name: "AMI", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "할 일을 Component로 만듭니다" },
      { active: [1, 2], text: "Recipe를 Pipeline에 연결합니다" },
      { active: [2, 3], text: "빌드하고 테스트한 AMI를 배포합니다" },
    ],
  },
  "w7d3-2-soa-c02": {
    nodes: [
      { name: "새 AMI", sub: "" },
      { name: "Launch Template 새 버전", sub: "" },
      { name: "옛 인스턴스 교체", sub: "" },
      { name: "모두 새 AMI", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "템플릿이 새 AMI를 가리킵니다" },
      { active: [1, 2], text: "ASG가 정해진 비율씩 교체합니다" },
      { active: [2, 3], text: "최소 정상 비율을 지키며 끝까지 바꿉니다" },
    ],
  },
  "w7d4-3-soa-c02": {
    nodes: [
      { name: "ASG 축소 결정", sub: "" },
      { name: "Terminating:Wait", sub: "" },
      { name: "마무리 작업", sub: "" },
      { name: "종료", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "바로 끄지 않고 대기 상태로 둡니다" },
      { active: [1, 2], text: "로그 올리기 같은 작업을 합니다" },
      { active: [2, 3], text: "완료를 알리거나 시간이 지나면 종료합니다" },
    ],
  },
  "w7d5-1-soa-c02": {
    nodes: [
      { name: "ApplicationStop", sub: "" },
      { name: "BeforeInstall", sub: "" },
      { name: "AfterInstall", sub: "" },
      { name: "ApplicationStart", sub: "" },
      { name: "ValidateService", sub: "" },
    ],
    steps: [
      { active: [0], text: "멈추고" },
      { active: [1, 2], text: "설치 앞뒤를 처리한 다음" },
      { active: [3], text: "시작하고" },
      { active: [4], text: "확인합니다" },
    ],
  },
  "w8d1-2-soa-c02": {
    nodes: [
      { name: "요청", sub: "" },
      { name: "NACL 인바운드", sub: "" },
      { name: "SG", sub: "" },
      { name: "인스턴스", sub: "" },
      { name: "NACL 아웃바운드", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "먼저 서브넷 경계의 NACL을 거칩니다" },
      { active: [1, 2], text: "그다음 SG를 거칩니다" },
      { active: [2, 3], text: "인스턴스에 도착합니다" },
      { active: [3, 4], text: "응답은 SG가 기억하지만 NACL은 다시 검사합니다" },
    ],
  },
  "w8d2-2-soa-c02": {
    nodes: [
      { name: "ENI", sub: "" },
      { name: "트래픽 요약 기록", sub: "" },
      { name: "CloudWatch Logs 또는 S3", sub: "" },
      { name: "Logs Insights·Athena", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "ENI를 지나는 흐름을 요약합니다" },
      { active: [1, 2], text: "정한 저장소로 보냅니다" },
      { active: [2, 3], text: "쿼리로 REJECT를 찾습니다" },
    ],
  },
  "w8d3-2-soa-c02": {
    nodes: [
      { name: "프라이빗 EC2", sub: "" },
      { name: "라우팅 테이블 또는 ENI", sub: "" },
      { name: "VPC Endpoint", sub: "" },
      { name: "AWS 서비스", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "Gateway형은 라우팅, Interface형은 사설 IP를 씁니다" },
      { active: [1, 2], text: "트래픽이 Endpoint로 갑니다" },
      { active: [2, 3], text: "인터넷을 거치지 않고 서비스에 닿습니다" },
    ],
  },
  "w8d4-2-soa-c02": {
    nodes: [
      { name: "온프레미스 라우터", sub: "" },
      { name: "터널 1", sub: "" },
      { name: "터널 2", sub: "" },
      { name: "VGW·TGW", sub: "" },
    ],
    steps: [
      { active: [0, 1, 3], text: "터널 1로 암호화 통신을 합니다" },
      { active: [0, 2, 3], text: "터널 1이 끊기면 터널 2를 씁니다" },
      { active: [1, 2], text: "터널 상태를 각각 감시해야 이중화가 유지되는지 압니다" },
    ],
  },
  "w8d5-1-soa-c02": {
    nodes: [
      { name: "VPC·서브넷", sub: "" },
      { name: "라우팅", sub: "" },
      { name: "SG·NACL", sub: "" },
      { name: "외부 연결", sub: "" },
    ],
    steps: [
      { active: [0], text: "주소 범위를 나눕니다" },
      { active: [1], text: "경로가 어디로 가는지 정합니다" },
      { active: [2], text: "무엇을 허용할지 정합니다" },
      { active: [3], text: "NAT·Endpoint·TGW로 잇습니다" },
    ],
  },
  "w9d1-1-soa-c02": {
    nodes: [
      { name: "KMS 키", sub: "" },
      { name: "데이터 키", sub: "평문+암호문" },
      { name: "데이터 암호화", sub: "" },
      { name: "저장", sub: "암호문+암호화된 키" },
    ],
    steps: [
      { active: [0, 1], text: "GenerateDataKey 로 데이터 키를 받습니다" },
      { active: [1, 2], text: "평문 키로 데이터를 암호화합니다" },
      { active: [2, 3], text: "평문 키는 버리고 암호화된 키를 함께 저장합니다" },
      { active: [0, 3], text: "읽을 때는 KMS Decrypt 로 키를 되찾습니다" },
    ],
  },
  "w9d1-3-soa-c02": {
    nodes: [
      { name: "삭제 예약", sub: "" },
      { name: "대기 7~30일", sub: "" },
      { name: "취소 가능", sub: "" },
      { name: "영구 삭제", sub: "" },
    ],
    steps: [
      { active: [0], text: "바로 지워지지 않습니다" },
      { active: [1], text: "대기 중에는 키를 쓸 수 없습니다" },
      { active: [2], text: "기간 안에는 취소할 수 있습니다" },
      { active: [3], text: "지워지면 그 키로 암호화한 데이터는 복구할 수 없습니다" },
    ],
  },
  "w9d2-1-soa-c02": {
    nodes: [
      { name: "createSecret", sub: "새 값 준비" },
      { name: "setSecret", sub: "DB에 적용" },
      { name: "testSecret", sub: "새 값 확인" },
      { name: "finishSecret", sub: "현재 버전으로 전환" },
    ],
    steps: [
      { active: [0], text: "새 비밀번호를 AWSPENDING 으로 만듭니다" },
      { active: [1], text: "DB에 새 비밀번호를 설정합니다" },
      { active: [2], text: "새 값으로 접속해 봅니다" },
      { active: [3], text: "AWSCURRENT 라벨을 옮깁니다" },
    ],
  },
  "w9d3-2-soa-c02": {
    nodes: [
      { name: "넓은 권한으로 시작", sub: "" },
      { name: "CloudTrail 활동 기록", sub: "" },
      { name: "정책 생성", sub: "" },
      { name: "좁힌 정책 적용", sub: "" },
    ],
    steps: [
      { active: [0], text: "처음에는 필요한 권한을 다 모릅니다" },
      { active: [0, 1], text: "실제로 호출한 API가 남습니다" },
      { active: [1, 2], text: "기록을 바탕으로 정책을 만듭니다" },
      { active: [2, 3], text: "검토한 뒤 바꿔 답니다" },
    ],
  },
  "w9d4-1-soa-c02": {
    nodes: [
      { name: "CloudTrail·Flow Logs·DNS 로그", sub: "" },
      { name: "GuardDuty", sub: "" },
      { name: "finding", sub: "" },
      { name: "EventBridge", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "에이전트 없이 로그를 분석합니다" },
      { active: [1, 2], text: "의심스러운 행동을 finding으로 만듭니다" },
      { active: [2, 3], text: "EventBridge로 알림이나 조치를 겁니다" },
    ],
  },
  "w9d5-1-soa-c02": {
    nodes: [
      { name: "KMS", sub: "키" },
      { name: "Secrets Manager", sub: "비밀 값" },
      { name: "Access Analyzer", sub: "노출 점검" },
      { name: "GuardDuty·Inspector·Macie", sub: "탐지" },
    ],
    steps: [
      { active: [0], text: "데이터는 키로 보호합니다" },
      { active: [1], text: "비밀은 코드 밖에 두고 회전합니다" },
      { active: [2], text: "누가 접근할 수 있는지 확인합니다" },
      { active: [3], text: "행동·취약점·데이터를 나눠 탐지합니다" },
    ],
  },
  "w10d1-1-soa-c02": {
    nodes: [
      { name: "스냅샷 1", sub: "전체 블록" },
      { name: "스냅샷 2", sub: "바뀐 블록" },
      { name: "스냅샷 3", sub: "바뀐 블록" },
      { name: "중간 것 삭제", sub: "" },
    ],
    steps: [
      { active: [0], text: "첫 스냅샷은 쓰인 블록을 모두 담습니다" },
      { active: [0, 1], text: "다음부터는 바뀐 블록만 저장합니다" },
      { active: [0, 1, 2], text: "각 스냅샷은 필요한 블록을 가리킵니다" },
      { active: [2, 3], text: "중간 것을 지워도 뒤 스냅샷은 그대로 복원됩니다" },
    ],
  },
  "w10d1-3-soa-c02": {
    nodes: [
      { name: "스냅샷", sub: "" },
      { name: "새 볼륨", sub: "" },
      { name: "처음 읽는 블록", sub: "" },
      { name: "이후 읽기", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "볼륨은 금방 만들어집니다" },
      { active: [0, 2], text: "블록은 처음 읽을 때 가져옵니다" },
      { active: [3], text: "한 번 가져온 뒤에는 정상 속도입니다" },
    ],
  },
  "w10d2-1-soa-c02": {
    nodes: [
      { name: "Selection", sub: "대상" },
      { name: "Plan", sub: "언제·얼마나" },
      { name: "Vault", sub: "보관 장소" },
      { name: "복구 지점", sub: "" },
    ],
    steps: [
      { active: [0], text: "태그 등으로 대상을 고릅니다" },
      { active: [0, 1], text: "계획의 일정대로 백업합니다" },
      { active: [1, 2], text: "금고에 저장합니다" },
      { active: [2, 3], text: "복구 지점에서 복원합니다" },
    ],
  },
  "w10d2-3-soa-c02": {
    nodes: [
      { name: "운영 계정", sub: "" },
      { name: "백업 복사", sub: "" },
      { name: "백업 전용 계정의 금고", sub: "" },
      { name: "복원", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "운영 계정에서 백업을 만듭니다" },
      { active: [1, 2], text: "다른 계정의 금고로 복사합니다" },
      { active: [2, 3], text: "운영 계정이 침해돼도 사본이 남습니다" },
    ],
  },
  "w10d3-1-soa-c02": {
    nodes: [
      { name: "Primary", sub: "" },
      { name: "Standby", sub: "다른 AZ" },
      { name: "커밋 응답", sub: "" },
      { name: "페일오버", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "쓰기를 Standby에도 함께 기록합니다" },
      { active: [1, 2], text: "둘 다 저장돼야 커밋이 끝납니다" },
      { active: [1, 3], text: "장애 때 Standby가 Primary가 됩니다" },
    ],
  },
  "w10d3-4-soa-c02": {
    nodes: [
      { name: "Lambda 다수", sub: "" },
      { name: "RDS Proxy", sub: "연결 풀" },
      { name: "DB", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "함수들이 Proxy에 연결합니다" },
      { active: [1, 2], text: "Proxy가 적은 수의 DB 연결을 나눠 씁니다" },
      { active: [1, 2], text: "장애 조치 때도 연결 처리를 도와줍니다" },
    ],
  },
  "w10d4-1-soa-c02": {
    nodes: [
      { name: "원본 버킷", sub: "Versioning" },
      { name: "새 객체", sub: "" },
      { name: "복제 규칙", sub: "" },
      { name: "대상 버킷", sub: "Versioning" },
    ],
    steps: [
      { active: [0, 3], text: "양쪽 모두 Versioning이 필요합니다" },
      { active: [0, 1], text: "객체가 올라옵니다" },
      { active: [1, 2], text: "규칙에 맞는 객체를 고릅니다" },
      { active: [2, 3], text: "비동기로 대상에 복사합니다" },
    ],
  },
  "w11d1-1-soa-c02": {
    nodes: [
      { name: "CloudWatch 지표", sub: "최근 14일" },
      { name: "Compute Optimizer", sub: "" },
      { name: "판정", sub: "과다·부족·적정" },
      { name: "권장 타입", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "지난 사용 기록을 분석합니다" },
      { active: [1, 2], text: "지금 크기가 맞는지 판정합니다" },
      { active: [2, 3], text: "다른 타입을 추천합니다" },
    ],
  },
  "w11d2-2-soa-c02": {
    nodes: [
      { name: "사용 중인 볼륨", sub: "" },
      { name: "modify-volume", sub: "" },
      { name: "최적화 진행", sub: "" },
      { name: "새 성능", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "분리하지 않고 변경을 요청합니다" },
      { active: [1, 2], text: "상태가 optimizing 이 됩니다" },
      { active: [2, 3], text: "완료되면 새 설정이 적용됩니다" },
      { active: [0], text: "크기를 늘렸다면 OS에서 파일시스템도 확장합니다" },
    ],
  },
  "w11d4-2-soa-c02": {
    nodes: [
      { name: "애플리케이션", sub: "" },
      { name: "DAX", sub: "캐시" },
      { name: "DynamoDB", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "DynamoDB API 그대로 DAX에 읽기를 보냅니다" },
      { active: [1], text: "있으면 캐시에서 바로 답합니다" },
      { active: [1, 2], text: "없으면 테이블에서 읽어 캐시에 둡니다" },
    ],
  },
  "w11d5-1-soa-c02": {
    nodes: [
      { name: "증상", sub: "" },
      { name: "지표", sub: "증거" },
      { name: "한계의 주인", sub: "" },
      { name: "조치", sub: "" },
    ],
    steps: [
      { active: [0], text: "무엇이 느린지 정합니다" },
      { active: [1], text: "지표로 확인합니다" },
      { active: [2], text: "볼륨인지 인스턴스인지처럼 한계의 위치를 찾습니다" },
      { active: [3], text: "그 한계를 바꿉니다" },
    ],
  },
  "w12d1-2-soa-c02": {
    nodes: [
      { name: "새 파일 배포", sub: "" },
      { name: "파일 이름에 버전", sub: "" },
      { name: "새 URL", sub: "" },
      { name: "캐시 새로 채움", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "내용이 바뀌면 이름을 바꿉니다" },
      { active: [1, 2], text: "HTML이 새 URL을 가리킵니다" },
      { active: [2, 3], text: "옛 캐시를 지우지 않아도 새 파일이 나갑니다" },
    ],
  },
  "w12d2-1-soa-c02": {
    nodes: [
      { name: "기록", sub: "지표·로그·API" },
      { name: "트리거", sub: "알람·규칙" },
      { name: "조치", sub: "Automation·SNS" },
      { name: "확인", sub: "" },
    ],
    steps: [
      { active: [0], text: "무엇이 남는지 정합니다" },
      { active: [1], text: "무엇이 사람이나 자동화를 깨울지 정합니다" },
      { active: [2], text: "조치를 실행합니다" },
      { active: [3], text: "지표가 돌아왔는지 봅니다" },
    ],
  },
  "w12d3-1-soa-c02": {
    nodes: [
      { name: "암묵적 거부", sub: "기본" },
      { name: "Allow", sub: "" },
      { name: "상한", sub: "SCP·경계" },
      { name: "명시적 Deny", sub: "" },
    ],
    steps: [
      { active: [0], text: "아무 허용이 없으면 거부입니다" },
      { active: [1], text: "Allow가 있어야 합니다" },
      { active: [2], text: "상한 밖이면 거부합니다" },
      { active: [3], text: "Deny는 모든 허용을 이깁니다" },
    ],
  },
  "w12d3-2-soa-c02": {
    nodes: [
      { name: "인터넷 게이트웨이", sub: "" },
      { name: "라우팅 테이블", sub: "" },
      { name: "NACL", sub: "" },
      { name: "Security Group", sub: "" },
      { name: "인스턴스", sub: "" },
    ],
    steps: [
      { active: [0, 1], text: "들어온 패킷의 경로를 정합니다" },
      { active: [1, 2], text: "서브넷 경계에서 검사합니다" },
      { active: [2, 3], text: "인터페이스에서 검사합니다" },
      { active: [3, 4], text: "인스턴스에 도착합니다" },
    ],
  },
  "w12d5-1-soa-c02": {
    nodes: [
      { name: "D-7", sub: "통합 복습" },
      { name: "D-3", sub: "함정 집중" },
      { name: "D-1", sub: "안정화" },
      { name: "D-Day", sub: "실행" },
    ],
    steps: [
      { active: [0], text: "전체를 한 번 훑습니다" },
      { active: [1], text: "자주 틀리는 곳만 봅니다" },
      { active: [2], text: "새 내용을 넣지 않고 쉽니다" },
      { active: [3], text: "계획한 순서대로 풉니다" },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d1-1-soa-c02": {
    boxes: [
      { name: "AZ-a의 NAT GW", sub: "AZ-a에만 존재" },
      { name: "AZ-c의 NAT GW", sub: "AZ-c에만 존재" },
      { name: "프라이빗 서브넷 a", sub: "" },
      { name: "프라이빗 서브넷 c", sub: "" },
    ],
    options: [
      { label: "NAT를 AZ-a 하나만 둔다", on: [0, 2, 3], note: "두 AZ의 서브넷이 모두 AZ-a에 기댑니다. AZ-a가 멈추면 AZ-c도 인터넷이 끊깁니다." },
      { label: "AZ마다 NAT를 둔다", on: [0, 1, 2, 3], note: "한 AZ가 멈춰도 다른 AZ는 자기 NAT로 계속 나갑니다." },
    ],
  },
  "w1d2-1-soa-c02": {
    boxes: [
      { name: "User", sub: "사람, 장기 키" },
      { name: "Group", sub: "사용자 묶음" },
      { name: "Role", sub: "임시 자격 증명" },
      { name: "Policy", sub: "권한 문서" },
    ],
    options: [
      { label: "EC2에서 S3를 읽는다", on: [2, 3], note: "앱에 키를 저장하지 않고 Role의 임시 자격 증명을 씁니다." },
      { label: "팀원 여럿에게 같은 권한", on: [1, 3], note: "그룹에 정책을 붙입니다." },
      { label: "한 사람의 콘솔 접속", on: [0, 3], note: "가능하면 IAM Identity Center로 대신합니다." },
    ],
  },
  "w1d2-3-soa-c02": {
    boxes: [
      { name: "IAM 정책", sub: "" },
      { name: "버킷 정책", sub: "" },
      { name: "SCP", sub: "" },
      { name: "Block Public Access", sub: "" },
      { name: "KMS 키 정책", sub: "" },
    ],
    options: [
      { label: "내 역할에 권한이 있는지", on: [0], note: "Simulator나 정책 문서로 확인합니다." },
      { label: "버킷이 거부하는지", on: [1, 3], note: "버킷 정책과 Block Public Access를 봅니다." },
      { label: "조직이 막는지", on: [2], note: "SCP의 Deny는 계정 안에서 풀 수 없습니다." },
      { label: "암호화 객체만 실패", on: [4], note: "KMS 키에 대한 권한이 따로 필요합니다." },
    ],
  },
  "w1d3-2-soa-c02": {
    boxes: [
      { name: "개발자", sub: "Role 생성 권한" },
      { name: "새 Role", sub: "" },
      { name: "Boundary", sub: "넘을 수 없는 선" },
    ],
    options: [
      { label: "경계 없이 위임", on: [0, 1], note: "개발자가 자기보다 큰 권한의 Role을 만들 수 있습니다." },
      { label: "경계를 붙이는 조건으로 위임", on: [0, 1, 2], note: "새 Role의 권한이 경계를 넘지 못합니다." },
    ],
  },
  "w1d3-3-soa-c02": {
    boxes: [
      { name: "Role 태그: team", sub: "a" },
      { name: "리소스 team", sub: "a" },
      { name: "리소스 team", sub: "b" },
    ],
    options: [
      { label: "태그가 같은 리소스", on: [0, 1], note: "주체 태그와 리소스 태그가 일치하면 허용합니다." },
      { label: "태그가 다른 리소스", on: [0], note: "일치하지 않으면 허용되지 않습니다." },
    ],
  },
  "w1d4-1-soa-c02": {
    boxes: [
      { name: "관리 계정", sub: "SCP가 적용되지 않음" },
      { name: "멤버 계정(Prod OU)", sub: "" },
      { name: "멤버 계정(Sandbox OU)", sub: "" },
    ],
    options: [
      { label: "루트에 SCP를 붙인다", on: [1, 2], note: "멤버 계정은 제한되지만 관리 계정은 영향이 없습니다." },
      { label: "Sandbox OU에만 붙인다", on: [2], note: "그 OU 아래 계정만 제한됩니다." },
      { label: "관리 계정을 SCP로 막는다", on: [], note: "막을 수 없습니다. 그래서 관리 계정에는 워크로드를 두지 않습니다." },
    ],
  },
  "w2d1-1-soa-c02": {
    boxes: [
      { name: "Namespace", sub: "AWS/EC2" },
      { name: "MetricName", sub: "CPUUtilization" },
      { name: "Dimension", sub: "InstanceId" },
      { name: "메트릭 하나", sub: "조합마다 따로" },
    ],
    options: [
      { label: "인스턴스별 CPU", on: [0, 1, 2, 3], note: "Dimension 값이 다르면 다른 메트릭입니다." },
      { label: "user_id를 Dimension에", on: [2, 3], note: "사용자 수만큼 메트릭이 생겨 비용이 폭증합니다." },
    ],
  },
  "w2d1-3-soa-c02": {
    boxes: [
      { name: "하이퍼바이저가 보는 값", sub: "CPU·네트워크" },
      { name: "게스트 OS 안의 값", sub: "메모리·디스크 사용률" },
      { name: "CloudWatch Agent", sub: "" },
    ],
    options: [
      { label: "CPUUtilization", on: [0], note: "기본으로 나옵니다. Detailed는 주기가 1분입니다." },
      { label: "메모리 사용률", on: [1, 2], note: "Agent를 설치해야 보입니다." },
      { label: "디스크 사용률(%)", on: [1, 2], note: "파일시스템은 OS 안에서만 알 수 있습니다." },
    ],
  },
  "w2d1-4-soa-c02": {
    boxes: [
      { name: "요청 99개: 100ms", sub: "" },
      { name: "요청 1개: 10초", sub: "" },
      { name: "Average", sub: "" },
      { name: "p99·p99.9", sub: "" },
    ],
    options: [
      { label: "평균만 본다", on: [0, 1, 2], note: "평균은 느린 요청 하나를 흐리게 만듭니다." },
      { label: "백분위수를 본다", on: [0, 1, 3], note: "꼬리 지연은 높은 백분위수에서 드러납니다." },
    ],
  },
  "w2d2-1-soa-c02": {
    boxes: [
      { name: "Ingestion", sub: "" },
      { name: "Storage", sub: "" },
      { name: "Insights 스캔", sub: "" },
      { name: "S3로 직접 전송", sub: "" },
    ],
    options: [
      { label: "로그를 덜 찍는다", on: [0], note: "들어오는 양이 줄면 가장 큰 항목이 줄어듭니다." },
      { label: "보존 기간을 줄인다", on: [1], note: "저장 비용만 줄어듭니다." },
      { label: "조회 시간 범위를 좁힌다", on: [2], note: "스캔한 양만큼 청구됩니다." },
      { label: "큰 VPC의 Flow Logs", on: [3], note: "장기 보관이 목적이면 S3로 바로 보내는 편이 쌉니다." },
    ],
  },
  "w2d2-3-soa-c02": {
    boxes: [
      { name: "CreateExportTask", sub: "일괄" },
      { name: "Subscription+Firehose", sub: "연속" },
      { name: "S3", sub: "" },
    ],
    options: [
      { label: "지난달 로그를 한 번만", on: [0, 2], note: "수동 Export 작업을 만듭니다." },
      { label: "앞으로 계속 S3에", on: [1, 2], note: "구독 필터와 Firehose를 둡니다." },
    ],
  },
  "w2d3-2-soa-c02": {
    boxes: [
      { name: "애플리케이션", sub: "" },
      { name: "로그 한 줄", sub: "JSON" },
      { name: "CloudWatch Logs", sub: "" },
      { name: "CloudWatch Metrics", sub: "" },
    ],
    options: [
      { label: "PutMetricData 호출", on: [0, 3], note: "메트릭마다 API를 부릅니다. 호출이 많으면 비용이 큽니다." },
      { label: "EMF 로그", on: [0, 1, 2, 3], note: "로그로 남기면 CloudWatch가 메트릭을 뽑아 줍니다." },
    ],
  },
  "w2d4-3-soa-c02": {
    boxes: [
      { name: "Metric Filter", sub: "" },
      { name: "EMF", sub: "" },
      { name: "PutMetricData", sub: "" },
      { name: "Anomaly Detection", sub: "" },
    ],
    options: [
      { label: "기존 로그에서 에러 수", on: [0], note: "코드를 고치지 않고 시작합니다." },
      { label: "코드에서 메트릭을 많이 낸다", on: [1], note: "로그에 실어 API 호출을 줄입니다." },
      { label: "로그 없이 값 하나 발행", on: [2], note: "API로 직접 보냅니다." },
      { label: "정상 범위를 정하기 어렵다", on: [3], note: "기준선을 학습시킵니다." },
    ],
  },
  "w3d1-2-soa-c02": {
    boxes: [
      { name: "데이터 없음", sub: "" },
      { name: "ALARM으로 취급", sub: "" },
      { name: "OK로 취급", sub: "" },
      { name: "직전 상태 유지", sub: "" },
    ],
    options: [
      { label: "breaching", on: [0, 1], note: "데이터가 끊기는 것 자체가 문제일 때 씁니다." },
      { label: "notBreaching", on: [0, 2], note: "오류가 있을 때만 값이 나오는 메트릭에 맞습니다." },
      { label: "ignore", on: [0, 3], note: "알람 상태를 바꾸지 않습니다." },
    ],
  },
  "w3d1-3-soa-c02": {
    boxes: [
      { name: "StatusCheckFailed_System", sub: "AWS 인프라" },
      { name: "StatusCheckFailed_Instance", sub: "내 OS·설정" },
      { name: "recover", sub: "" },
      { name: "reboot", sub: "" },
    ],
    options: [
      { label: "호스트 하드웨어 장애", on: [0, 2], note: "recover 로 다른 호스트로 옮깁니다." },
      { label: "OS가 멈췄다", on: [1, 3], note: "호스트를 옮겨도 소용없고 재부팅이 먼저입니다." },
    ],
  },
  "w3d2-1-soa-c02": {
    boxes: [
      { name: "Line", sub: "" },
      { name: "Number", sub: "" },
      { name: "Alarm Status", sub: "" },
      { name: "Logs Insights", sub: "" },
    ],
    options: [
      { label: "시간에 따른 추세", on: [0], note: "선 그래프가 맞습니다." },
      { label: "지금 값 하나", on: [1], note: "큰 숫자로 보여 줍니다." },
      { label: "여러 알람의 상태", on: [2], note: "색으로 한눈에 봅니다." },
      { label: "로그 쿼리 결과", on: [3], note: "쿼리를 위젯에 담습니다." },
    ],
  },
  "w3d3-1-soa-c02": {
    boxes: [
      { name: "하이퍼바이저", sub: "CPU·네트워크·블록 I/O" },
      { name: "게스트 OS", sub: "메모리·파일시스템·프로세스" },
      { name: "Agent", sub: "OS 안에서 실행" },
    ],
    options: [
      { label: "CPU 사용률", on: [0], note: "바깥에서도 보입니다." },
      { label: "메모리 사용률", on: [1, 2], note: "OS 안에서 읽어야 합니다." },
      { label: "프로세스 생존 여부", on: [1, 2], note: "procstat 플러그인으로 봅니다." },
    ],
  },
  "w3d4-2-soa-c02": {
    boxes: [
      { name: "Synthetics", sub: "가상 요청" },
      { name: "RUM", sub: "실제 브라우저" },
      { name: "가용성", sub: "" },
      { name: "사용자 체감", sub: "" },
    ],
    options: [
      { label: "배포 직후 확인", on: [0, 2], note: "트래픽이 없어도 경로를 확인합니다." },
      { label: "Core Web Vitals", on: [1, 3], note: "실제 사용자 브라우저에서 측정합니다." },
    ],
  },
  "w4d1-1-soa-c02": {
    boxes: [
      { name: "Management", sub: "설정 변경" },
      { name: "Data", sub: "객체·함수 호출" },
      { name: "Insights", sub: "이상 탐지" },
    ],
    options: [
      { label: "보안 그룹을 바꿨다", on: [0], note: "관리 이벤트이며 기본으로 기록됩니다." },
      { label: "S3 객체를 누가 읽었나", on: [1], note: "Data Events를 켜야 남습니다." },
      { label: "API 호출량이 갑자기 늘었다", on: [2], note: "Insights가 평소와 비교합니다." },
    ],
  },
  "w4d2-1-soa-c02": {
    boxes: [
      { name: "Trail", sub: "S3에 파일 저장" },
      { name: "Athena", sub: "파일 위에 SQL" },
      { name: "Lake", sub: "저장과 SQL을 함께" },
    ],
    options: [
      { label: "장기 보관이 목적", on: [0], note: "S3에 쌓습니다." },
      { label: "S3의 옛 로그 분석", on: [0, 1], note: "Athena로 조회합니다." },
      { label: "바로 SQL로 조사", on: [2], note: "Lake에서 직접 질의합니다." },
    ],
  },
  "w4d3-1-soa-c02": {
    boxes: [
      { name: "리소스 변경", sub: "" },
      { name: "주기 일정", sub: "" },
      { name: "Rule 평가", sub: "" },
    ],
    options: [
      { label: "Configuration change", on: [0, 2], note: "리소스가 바뀔 때 평가합니다." },
      { label: "Periodic", on: [1, 2], note: "바뀌지 않아도 정한 주기로 평가합니다." },
    ],
  },
  "w4d3-3-soa-c02": {
    boxes: [
      { name: "CloudTrail", sub: "누가 무엇을 호출" },
      { name: "Config", sub: "상태가 어떻게 변했나" },
    ],
    options: [
      { label: "누가 버킷 정책을 바꿨나", on: [0], note: "API 기록을 봅니다." },
      { label: "지금 퍼블릭인가", on: [1], note: "현재 구성과 평가 결과를 봅니다." },
      { label: "언제부터, 누구 때문에", on: [0, 1], note: "Config 타임라인과 CloudTrail을 함께 봅니다." },
    ],
  },
  "w4d4-2-soa-c02": {
    boxes: [
      { name: "클라이언트", sub: "" },
      { name: "로드 밸런서", sub: "" },
      { name: "대상", sub: "" },
    ],
    options: [
      { label: "HTTPCode_ELB_502", on: [1, 2], note: "대상의 응답이 잘못되었거나 연결이 끊긴 경우입니다." },
      { label: "HTTPCode_ELB_503", on: [1], note: "보낼 수 있는 대상이 없는 경우입니다." },
      { label: "HTTPCode_Target_500", on: [2], note: "애플리케이션이 만든 에러입니다." },
    ],
  },
  "w5d1-2-soa-c02": {
    boxes: [
      { name: "SSM Agent 실행", sub: "" },
      { name: "IAM 권한", sub: "" },
      { name: "엔드포인트까지의 네트워크", sub: "" },
    ],
    options: [
      { label: "역할에 정책이 없다", on: [0, 2], note: "AmazonSSMManagedInstanceCore 권한이 없으면 등록되지 않습니다." },
      { label: "프라이빗 서브넷에 경로가 없다", on: [0, 1], note: "NAT나 VPC 엔드포인트가 필요합니다." },
      { label: "셋 다 갖췄다", on: [0, 1, 2], note: "Fleet Manager에 관리 노드로 나타납니다." },
    ],
  },
  "w5d2-2-soa-c02": {
    boxes: [
      { name: "max-concurrency", sub: "한 번에 몇 대" },
      { name: "max-errors", sub: "몇 번 실패하면 중단" },
    ],
    options: [
      { label: "10대씩 나눠 적용", on: [0], note: "동시에 실행할 수를 제한합니다." },
      { label: "첫 실패에 멈춤", on: [1], note: "max-errors를 0으로 둡니다." },
      { label: "위험한 작업", on: [0, 1], note: "작게 시작하고 실패 허용을 낮춥니다." },
    ],
  },
  "w5d2-4-soa-c02": {
    boxes: [
      { name: "Run Command", sub: "지금 한 번" },
      { name: "State Manager", sub: "계속 유지" },
      { name: "Maintenance Window", sub: "정한 시간대" },
    ],
    options: [
      { label: "긴급 점검 명령", on: [0], note: "바로 실행합니다." },
      { label: "Agent가 항상 켜져 있어야 한다", on: [1], note: "주기적으로 상태를 맞춥니다." },
      { label: "일요일 새벽에만 패치", on: [2], note: "창을 정해 그 안에서 실행합니다." },
    ],
  },
  "w5d3-2-soa-c02": {
    boxes: [
      { name: "Scan", sub: "확인만" },
      { name: "Install", sub: "설치" },
      { name: "RebootIfNeeded", sub: "" },
      { name: "NoReboot", sub: "" },
    ],
    options: [
      { label: "무엇이 빠졌는지 보기", on: [0], note: "바꾸지 않고 보고만 합니다." },
      { label: "설치하고 필요하면 재부팅", on: [1, 2], note: "기본 재부팅 옵션입니다." },
      { label: "재부팅은 나중에", on: [1, 3], note: "적용 대기 상태가 남습니다." },
    ],
  },
  "w5d4-1-soa-c02": {
    boxes: [
      { name: "Parameter Store", sub: "" },
      { name: "Secrets Manager", sub: "" },
      { name: "자동 회전", sub: "" },
    ],
    options: [
      { label: "일반 설정 값", on: [0], note: "간단하고 비용 부담이 적습니다." },
      { label: "DB 비밀번호를 자동으로 바꾸기", on: [1, 2], note: "회전 기능이 필요합니다." },
    ],
  },
  "w6d1-2-soa-c02": {
    boxes: [
      { name: "CREATE_COMPLETE", sub: "" },
      { name: "ROLLBACK_COMPLETE", sub: "" },
      { name: "UPDATE_ROLLBACK_FAILED", sub: "" },
    ],
    options: [
      { label: "정상 생성", on: [0], note: "업데이트할 수 있습니다." },
      { label: "첫 생성이 실패해 되돌림", on: [1], note: "업데이트할 수 없어 삭제 후 다시 만듭니다." },
      { label: "업데이트 롤백까지 실패", on: [2], note: "원인을 고치고 continue-update-rollback 을 실행합니다." },
    ],
  },
  "w6d1-3-soa-c02": {
    boxes: [
      { name: "Delete", sub: "" },
      { name: "Retain", sub: "" },
      { name: "Snapshot", sub: "" },
    ],
    options: [
      { label: "기본값", on: [0], note: "스택을 지우면 리소스도 지워집니다." },
      { label: "버킷을 남기기", on: [1], note: "스택에서 빠지고 리소스는 남습니다." },
      { label: "DB를 지우되 백업 남기기", on: [2], note: "스냅샷을 만든 뒤 삭제합니다." },
    ],
  },
  "w6d2-2-soa-c02": {
    boxes: [
      { name: "템플릿의 값", sub: "" },
      { name: "실제 리소스", sub: "" },
      { name: "판정", sub: "" },
    ],
    options: [
      { label: "IN_SYNC", on: [0, 1, 2], note: "템플릿과 실제가 같습니다." },
      { label: "MODIFIED", on: [1, 2], note: "누가 콘솔에서 바꿨습니다." },
      { label: "DELETED", on: [0, 2], note: "실제 리소스가 없어졌습니다." },
    ],
  },
  "w6d3-2-soa-c02": {
    boxes: [
      { name: "Stack A", sub: "Export" },
      { name: "Stack B", sub: "ImportValue" },
    ],
    options: [
      { label: "값을 가져와 쓴다", on: [0, 1], note: "독립된 스택끼리 값을 공유합니다." },
      { label: "쓰는 중에 A를 삭제", on: [0], note: "Import가 남아 있으면 삭제되지 않습니다." },
    ],
  },
  "w6d4-2-soa-c02": {
    boxes: [
      { name: "CloudFormation", sub: "" },
      { name: "CDK", sub: "" },
      { name: "Terraform", sub: "" },
    ],
    options: [
      { label: "템플릿을 그대로 관리", on: [0], note: "AWS가 스택 상태를 관리합니다." },
      { label: "프로그래밍 언어로 작성", on: [1, 0], note: "결과는 CloudFormation 스택입니다." },
      { label: "AWS 밖의 리소스도 함께", on: [2], note: "상태 파일을 직접 지켜야 합니다." },
    ],
  },
  "w7d1-1-soa-c02": {
    boxes: [
      { name: "태그", sub: "" },
      { name: "다이제스트", sub: "" },
      { name: "스캔", sub: "" },
      { name: "수명 주기 정책", sub: "" },
    ],
    options: [
      { label: "같은 태그를 덮어쓰지 못하게", on: [0], note: "태그 불변성을 켭니다." },
      { label: "정확히 그 이미지를 가리키기", on: [1], note: "다이제스트는 내용으로 정해집니다." },
      { label: "취약점 찾기", on: [2], note: "기본 스캔과 Inspector 향상 스캔이 있습니다." },
      { label: "오래된 이미지 정리", on: [3], note: "규칙으로 자동 삭제합니다." },
    ],
  },
  "w7d2-1-soa-c02": {
    boxes: [
      { name: "현재 인스턴스", sub: "" },
      { name: "새 인스턴스", sub: "" },
      { name: "로드 밸런서", sub: "" },
    ],
    options: [
      { label: "In-place", on: [0, 2], note: "같은 인스턴스에 덮어씁니다. 되돌리려면 다시 배포합니다." },
      { label: "Blue/Green", on: [0, 1, 2], note: "새 그룹을 만들고 트래픽을 옮깁니다. 옛 그룹이 남아 있으면 빨리 되돌립니다." },
    ],
  },
  "w7d2-3-soa-c02": {
    boxes: [
      { name: "Alias", sub: "" },
      { name: "버전 1(기존)", sub: "" },
      { name: "버전 2(새)", sub: "" },
    ],
    options: [
      { label: "AllAtOnce", on: [0, 2], note: "한 번에 전부 옮깁니다." },
      { label: "Canary 10% 5분", on: [0, 1, 2], note: "10%를 먼저 보내고 5분 뒤 나머지를 옮깁니다." },
      { label: "Linear 10% 1분", on: [0, 1, 2], note: "1분마다 10%씩 늘립니다." },
    ],
  },
  "w7d4-1-soa-c02": {
    boxes: [
      { name: "On-Demand 기본분", sub: "" },
      { name: "Spot 추가분", sub: "" },
      { name: "여러 인스턴스 타입", sub: "" },
    ],
    options: [
      { label: "항상 필요한 용량", on: [0], note: "중단되지 않는 On-Demand로 둡니다." },
      { label: "저렴하게 늘리기", on: [1, 2], note: "Spot을 여러 타입에서 받습니다." },
      { label: "Spot 중단 줄이기", on: [1, 2], note: "capacity-optimized 계열로 여유 있는 풀을 고릅니다." },
    ],
  },
  "w7d4-2-soa-c02": {
    boxes: [
      { name: "Target tracking", sub: "" },
      { name: "Step scaling", sub: "" },
      { name: "Scheduled", sub: "" },
      { name: "Predictive", sub: "" },
    ],
    options: [
      { label: "CPU를 50%로 유지", on: [0], note: "목표값을 정하면 알아서 늘리고 줄입니다." },
      { label: "초과 정도에 따라 다르게", on: [1], note: "구간마다 늘릴 양을 정합니다." },
      { label: "매일 9시에 몰린다", on: [2], note: "시간을 정해 미리 늘립니다." },
      { label: "반복되는 패턴을 학습", on: [3], note: "예측해서 먼저 준비합니다." },
    ],
  },
  "w8d1-1-soa-c02": {
    boxes: [
      { name: "서브넷", sub: "" },
      { name: "라우팅 테이블", sub: "" },
      { name: "인터넷 게이트웨이", sub: "" },
      { name: "퍼블릭 IP", sub: "" },
    ],
    options: [
      { label: "퍼블릭 서브넷", on: [0, 1, 2, 3], note: "IGW로 가는 경로가 있고 인스턴스에 퍼블릭 IP가 있어야 통신합니다." },
      { label: "프라이빗 서브넷", on: [0, 1], note: "IGW로 가는 직접 경로가 없습니다." },
    ],
  },
  "w8d2-1-soa-c02": {
    boxes: [
      { name: "Flow Logs", sub: "연결 요약" },
      { name: "Traffic Mirroring", sub: "패킷 복사" },
      { name: "Reachability Analyzer", sub: "설정 분석" },
    ],
    options: [
      { label: "누가 누구에게 접속했고 거부됐나", on: [0], note: "주소·포트·ACCEPT/REJECT가 남습니다." },
      { label: "패킷 내용을 봐야 한다", on: [1], note: "패킷 자체를 복사합니다." },
      { label: "왜 닿지 않는지 설정을 확인", on: [2], note: "패킷을 보내지 않고 경로를 따집니다." },
    ],
  },
  "w8d3-1-soa-c02": {
    boxes: [
      { name: "NAT Gateway", sub: "" },
      { name: "Gateway Endpoint", sub: "" },
      { name: "Interface Endpoint·PrivateLink", sub: "" },
    ],
    options: [
      { label: "임의의 인터넷 URL", on: [0], note: "NAT를 거쳐 나갑니다." },
      { label: "S3·DynamoDB", on: [1], note: "라우팅 테이블에 경로를 더합니다. 추가 요금이 없습니다." },
      { label: "다른 AWS 서비스", on: [2], note: "서브넷에 ENI가 생깁니다." },
    ],
  },
  "w8d4-1-soa-c02": {
    boxes: [
      { name: "VPC A", sub: "" },
      { name: "VPC B", sub: "" },
      { name: "VPC C", sub: "" },
      { name: "Transit Gateway", sub: "" },
    ],
    options: [
      { label: "A-B, B-C Peering", on: [0, 1], note: "A는 B를 거쳐 C에 갈 수 없습니다." },
      { label: "TGW에 모두 연결", on: [0, 1, 2, 3], note: "라우팅 테이블이 허용하면 서로 통신합니다." },
    ],
  },
  "w8d4-3-soa-c02": {
    boxes: [
      { name: "Weighted", sub: "" },
      { name: "Latency", sub: "" },
      { name: "Geolocation", sub: "" },
      { name: "Failover", sub: "" },
    ],
    options: [
      { label: "새 버전에 10%만", on: [0], note: "가중치로 나눕니다." },
      { label: "가장 빠른 리전으로", on: [1], note: "지연 시간 기준입니다." },
      { label: "국가별로 다른 페이지", on: [2], note: "사용자 위치 기준입니다." },
      { label: "주 리전이 죽으면 예비로", on: [3], note: "Health Check와 함께 씁니다." },
    ],
  },
  "w9d1-2-soa-c02": {
    boxes: [
      { name: "Key Policy", sub: "" },
      { name: "IAM 정책", sub: "" },
      { name: "접근 허용", sub: "" },
    ],
    options: [
      { label: "키 정책이 IAM 위임을 허용", on: [0, 1, 2], note: "그때 IAM 정책이 효력을 가집니다." },
      { label: "키 정책에 아무 허용이 없다", on: [0], note: "IAM 정책만으로는 쓸 수 없습니다." },
    ],
  },
  "w9d2-2-soa-c02": {
    boxes: [
      { name: "사용자 A", sub: "" },
      { name: "사용자 B", sub: "" },
      { name: "애플리케이션", sub: "" },
    ],
    options: [
      { label: "Single User", on: [0, 2], note: "같은 사용자의 비밀번호를 바꿉니다. 잠깐 실패할 수 있습니다." },
      { label: "Alternating Users", on: [0, 1, 2], note: "두 사용자를 번갈아 바꿔 쓰는 중인 값이 남습니다." },
    ],
  },
  "w9d3-1-soa-c02": {
    boxes: [
      { name: "내 계정·조직", sub: "신뢰 영역" },
      { name: "외부 계정", sub: "" },
      { name: "버킷·역할", sub: "" },
    ],
    options: [
      { label: "조직 안 계정에 공유", on: [0, 2], note: "신뢰 영역 안이라 발견으로 올리지 않습니다." },
      { label: "조직 밖 계정에 공유", on: [1, 2], note: "External access 발견이 생깁니다." },
    ],
  },
  "w9d4-2-soa-c02": {
    boxes: [
      { name: "WAF", sub: "HTTP 요청" },
      { name: "Shield", sub: "DDoS" },
      { name: "Network Firewall", sub: "VPC 트래픽" },
      { name: "DNS Firewall", sub: "DNS 질의" },
    ],
    options: [
      { label: "SQL 인젝션 차단", on: [0], note: "웹 요청 내용을 봅니다." },
      { label: "대량 트래픽 공격", on: [1], note: "Shield가 담당합니다." },
      { label: "VPC에서 나가는 트래픽 검사", on: [2], note: "VPC 경로에 방화벽을 둡니다." },
      { label: "악성 도메인 조회 차단", on: [3], note: "Resolver에서 막습니다." },
    ],
  },
  "w9d4-3-soa-c02": {
    boxes: [
      { name: "GuardDuty", sub: "" },
      { name: "Inspector", sub: "" },
      { name: "Macie", sub: "" },
      { name: "Security Hub", sub: "" },
    ],
    options: [
      { label: "채굴 서버와 통신", on: [0, 3], note: "GuardDuty가 행동을 잡고 Security Hub에 모입니다." },
      { label: "취약한 패키지", on: [1, 3], note: "Inspector가 CVE를 찾습니다." },
      { label: "S3의 카드 번호", on: [2, 3], note: "Macie가 민감 데이터를 찾습니다." },
    ],
  },
  "w10d1-2-soa-c02": {
    boxes: [
      { name: "디스크에 쓴 것", sub: "" },
      { name: "파일시스템 정리", sub: "" },
      { name: "애플리케이션 정리", sub: "" },
    ],
    options: [
      { label: "Crash-consistent", on: [0], note: "전원이 갑자기 꺼진 것과 비슷합니다." },
      { label: "Filesystem-consistent", on: [0, 1], note: "파일시스템을 잠깐 멈추고 찍습니다." },
      { label: "Application-consistent", on: [0, 1, 2], note: "DB가 메모리의 내용을 내린 뒤 찍습니다." },
    ],
  },
  "w10d2-2-soa-c02": {
    boxes: [
      { name: "Governance", sub: "" },
      { name: "Compliance", sub: "" },
      { name: "복구 지점", sub: "" },
    ],
    options: [
      { label: "권한자가 해제 가능", on: [0, 2], note: "Governance 모드입니다." },
      { label: "아무도 해제 불가", on: [1, 2], note: "Compliance 모드는 유예 기간이 지나면 루트도 풀 수 없습니다." },
    ],
  },
  "w10d3-2-soa-c02": {
    boxes: [
      { name: "Multi-AZ", sub: "" },
      { name: "Read Replica", sub: "" },
      { name: "Primary", sub: "" },
    ],
    options: [
      { label: "가용성을 높인다", on: [0, 2], note: "동기 복제와 자동 장애 조치입니다." },
      { label: "읽기 부하를 나눈다", on: [1, 2], note: "비동기라 잠깐 뒤처질 수 있습니다." },
    ],
  },
  "w10d3-3-soa-c02": {
    boxes: [
      { name: "PITR", sub: "" },
      { name: "Backtrack", sub: "" },
      { name: "새 클러스터", sub: "" },
      { name: "같은 클러스터", sub: "" },
    ],
    options: [
      { label: "특정 시점으로 복원", on: [0, 2], note: "새 인스턴스·클러스터를 만듭니다." },
      { label: "방금 실수를 제자리에서", on: [1, 3], note: "Aurora MySQL의 Backtrack은 클러스터를 되감습니다." },
    ],
  },
  "w10d4-2-soa-c02": {
    boxes: [
      { name: "Standard", sub: "" },
      { name: "Standard-IA", sub: "" },
      { name: "Glacier Flexible", sub: "" },
      { name: "Deep Archive", sub: "" },
    ],
    options: [
      { label: "자주 읽는다", on: [0], note: "접근 비용이 없습니다." },
      { label: "가끔 읽지만 바로 필요", on: [1], note: "저장은 싸고 읽을 때 요금이 붙습니다." },
      { label: "몇 시간 기다려도 된다", on: [2], note: "보관용입니다." },
      { label: "거의 안 읽는 장기 보관", on: [3], note: "가장 쌉니다." },
    ],
  },
  "w10d5-1-soa-c02": {
    boxes: [
      { name: "데이터 백업", sub: "" },
      { name: "핵심 DB 상시", sub: "" },
      { name: "축소판 상시", sub: "" },
      { name: "전체 상시", sub: "" },
    ],
    options: [
      { label: "Backup and restore", on: [0], note: "가장 싸고 복구가 가장 느립니다." },
      { label: "Pilot light", on: [0, 1], note: "핵심만 켜 두고 나머지는 재해 때 올립니다." },
      { label: "Warm standby", on: [0, 1, 2], note: "작은 규모로 늘 돌립니다." },
      { label: "Multi-site active/active", on: [0, 1, 2, 3], note: "두 곳이 함께 서비스합니다." },
    ],
  },
  "w11d1-2-soa-c02": {
    boxes: [
      { name: "C", sub: "컴퓨팅" },
      { name: "R", sub: "메모리" },
      { name: "T", sub: "버스트" },
      { name: "I", sub: "스토리지 I/O" },
    ],
    options: [
      { label: "CPU 위주 인코딩", on: [0], note: "CPU 비율이 높습니다." },
      { label: "대형 인메모리 DB", on: [1], note: "메모리 비율이 높습니다." },
      { label: "가끔만 바쁜 서버", on: [2], note: "credit으로 순간 부하를 처리합니다." },
      { label: "로컬 디스크 IOPS", on: [3], note: "NVMe 로컬 스토리지가 있습니다." },
    ],
  },
  "w11d2-1-soa-c02": {
    boxes: [
      { name: "볼륨 IOPS", sub: "" },
      { name: "볼륨 처리량", sub: "" },
      { name: "인스턴스의 EBS 대역폭", sub: "" },
    ],
    options: [
      { label: "작은 I/O가 아주 많다", on: [0], note: "IOPS 한계에 먼저 닿습니다." },
      { label: "큰 파일을 순차로 읽는다", on: [1], note: "처리량 한계에 먼저 닿습니다." },
      { label: "볼륨을 키워도 그대로", on: [2], note: "인스턴스 쪽 한계일 수 있습니다." },
    ],
  },
  "w11d3-1-soa-c02": {
    boxes: [
      { name: "EFS", sub: "NFS" },
      { name: "FSx for Windows", sub: "SMB" },
      { name: "FSx for Lustre", sub: "HPC" },
      { name: "S3 Files", sub: "버킷을 파일로" },
    ],
    options: [
      { label: "Linux 여러 대의 공유 파일", on: [0], note: "NFS로 함께 마운트합니다." },
      { label: "Windows와 Active Directory", on: [1], note: "SMB와 NTFS를 지원합니다." },
      { label: "S3 데이터를 고속 처리", on: [2], note: "HPC·ML에 맞습니다." },
      { label: "버킷을 파일 시스템처럼", on: [3], note: "데이터는 S3에 남습니다." },
    ],
  },
  "w11d4-1-soa-c02": {
    boxes: [
      { name: "파티션 A", sub: "" },
      { name: "파티션 B", sub: "" },
      { name: "파티션 C", sub: "" },
    ],
    options: [
      { label: "키가 고르게 퍼진다", on: [0, 1, 2], note: "용량을 나눠 씁니다." },
      { label: "한 키에 몰린다", on: [0], note: "전체 용량이 남아도 그 파티션에서 스로틀이 날 수 있습니다." },
    ],
  },
  "w12d1-1-soa-c02": {
    boxes: [
      { name: "캐시 키", sub: "" },
      { name: "오리진으로 전달", sub: "" },
      { name: "CloudFront 캐시", sub: "" },
    ],
    options: [
      { label: "캐시 정책에 넣은 값", on: [0, 1, 2], note: "키가 나뉘고 오리진에도 전달됩니다." },
      { label: "오리진 요청 정책에만", on: [1], note: "전달하지만 키는 나누지 않습니다." },
      { label: "어느 쪽에도 없다", on: [], note: "키에 영향이 없고 그 값은 전달되지 않습니다." },
    ],
  },
  "w12d4-1-soa-c02": {
    boxes: [
      { name: "1차 풀이", sub: "" },
      { name: "표시한 문제 검토", sub: "" },
      { name: "마지막 점검", sub: "" },
    ],
    options: [
      { label: "확실한 문제", on: [0], note: "바로 답하고 넘어갑니다." },
      { label: "헷갈리는 문제", on: [0, 1], note: "답을 고르고 표시한 뒤 넘어갑니다." },
      { label: "남은 시간", on: [2], note: "빈 답이 없는지 확인합니다." },
    ],
  },
  'fix-chain-w4d5-soa-c02': {
    boxes: [
      { name: 'Config Rule', sub: '비준수 판정' },
      { name: 'Remediation', sub: 'SSM Automation 문서 연결' },
      { name: '파라미터·역할', sub: '대상 ID 와 실행 권한' },
      { name: '대상 리소스', sub: '실제 수정 대상' },
    ],
    options: [
      { label: '판정이 시작점', on: [0, 1], note: 'Config Rule 의 비준수 결과가 Remediation 을 부릅니다.' },
      { label: '권한이 모자람', on: [2], note: '실행 역할에 권한이 없으면 문서는 시작돼도 수정에 실패합니다.' },
      { label: '리소스가 이미 삭제됨', on: [3], note: '고칠 대상이 없으면 실행이 실패합니다.' },
    ],
  },
  'ecs-listener-w7d2-soa-c02': {
    boxes: [
      { name: '운영 리스너 80', sub: '사용자 트래픽' },
      { name: '테스트 리스너 8080', sub: '검증 트래픽' },
      { name: 'Blue 태스크', sub: '현재 버전' },
      { name: 'Green 태스크', sub: '새 버전' },
    ],
    options: [
      { label: '전환 전 운영', on: [0, 2], note: '사용자는 계속 Blue 를 씁니다.' },
      { label: '전환 전 검증', on: [1, 3], note: '테스트 리스너로 Green 을 먼저 확인합니다.' },
      { label: '전환 후', on: [0, 3], note: '운영 리스너가 Green 으로 바뀝니다.' },
    ],
  },
  'edge-logs-w8d2-soa-c02': {
    boxes: [
      { name: 'CloudFront', sub: '엣지' },
      { name: 'WAF', sub: '웹 방화벽' },
      { name: 'ALB', sub: '로드 밸런서' },
      { name: '컨테이너', sub: '애플리케이션' },
    ],
    options: [
      { label: '엣지에서 무슨 요청이 왔나', on: [0], note: 'CloudFront 액세스 로그를 봅니다.' },
      { label: '어떤 규칙이 막았나', on: [1], note: 'WAF 로그에서 일치한 규칙을 확인합니다.' },
      { label: '백엔드 응답 시간과 상태 코드', on: [2], note: 'ALB 액세스 로그를 봅니다.' },
      { label: '앱 내부 오류', on: [3], note: '컨테이너가 남긴 로그를 봅니다.' },
    ],
  },
  'privatelink-w8d3-soa-c02': {
    boxes: [
      { name: '소비자 VPC', sub: '인터페이스 엔드포인트' },
      { name: 'AWS 백본', sub: '사설 연결' },
      { name: 'Endpoint Service', sub: '허용 주체 지정' },
      { name: 'NLB', sub: '제공자 서비스 앞단' },
    ],
    options: [
      { label: '제공자가 준비', on: [2, 3], note: 'NLB 앞에 Endpoint Service 를 등록하고 허용할 주체를 지정합니다.' },
      { label: '소비자가 연결', on: [0, 1, 2], note: '소비자 VPC 는 인터페이스 엔드포인트의 사설 IP 로 접속합니다.' },
    ],
  },
  'tgw-route-w8d4-soa-c02': {
    boxes: [
      { name: 'Prod 첨부', sub: '운영 VPC' },
      { name: 'Dev 첨부', sub: '개발 VPC' },
      { name: 'Shared 첨부', sub: '공용 서비스' },
    ],
    options: [
      { label: 'Prod 에서 갈 수 있는 곳', on: [0, 2], note: 'Prod 는 Shared 에만 닿고 Dev 와는 격리됩니다.' },
      { label: 'Dev 에서 갈 수 있는 곳', on: [1, 2], note: 'Dev 도 Shared 에만 닿습니다.' },
      { label: 'Shared 에서 갈 수 있는 곳', on: [0, 1, 2], note: 'Shared 는 양쪽 모두에 도달합니다.' },
    ],
  },
  'cross-secret-w9d2-soa-c02': {
    boxes: [
      { name: 'IAM 정책', sub: '요청 계정의 역할' },
      { name: 'Resource Policy', sub: '시크릿에 붙는 정책' },
      { name: 'KMS Key Policy', sub: '암호화 키의 정책' },
    ],
    options: [
      { label: '세 곳 모두 허용', on: [0, 1, 2], note: '세 관문을 모두 통과해야 시크릿을 읽습니다.' },
      { label: '키 정책이 빠짐', on: [0, 1], note: '복호화할 수 없어 실패합니다.' },
      { label: '리소스 정책이 빠짐', on: [0, 2], note: '다른 계정의 역할이 시크릿에 접근하지 못합니다.' },
    ],
  },
};
