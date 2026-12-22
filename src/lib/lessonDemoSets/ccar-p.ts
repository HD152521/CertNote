import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-ccar-p' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'decompose-steps-ccar-p': {
    nodes: [
      { name: '요구사항', sub: '자동 응답 시스템' },
      { name: '문의 분류', sub: '단일 호출' },
      { name: '정책 조회', sub: '워크플로' },
      { name: '답변 작성', sub: '에이전트' },
    ],
    steps: [
      { active: [0], text: '한 문장 요구사항 안에 난이도가 다른 하위 작업이 섞여 있습니다' },
      { active: [0, 1], text: '단계로 쪼갭니다. 입출력이 불명확하면 덜 쪼개진 것입니다' },
      { active: [1, 2], text: '입력이 단순하고 한 번에 끝나면 단일 호출, 순서가 명확하면 워크플로입니다' },
      { active: [2, 3], text: '입력이 다양하고 단계 수를 모르면 에이전트입니다' },
      { active: [1, 2, 3], text: '단계 사이에 사람 개입 지점과 실패 경로를 열로 적어 둡니다' },
    ],
  },
  'brain-hands-ccar-p': {
    nodes: [
      { name: '두뇌', sub: '에이전트 루프' },
      { name: '체크포인트', sub: '계획·결정·산출물 위치·멱등성 키' },
      { name: '손', sub: '실행 환경' },
      { name: '새 세션', sub: '체크포인트만 보고 재개' },
    ],
    steps: [
      { active: [0, 2], text: '두뇌가 판단하고 손이 도구를 실행합니다' },
      { active: [0, 1], text: '세션이 끊기기 전에 재개에 필요한 상태를 체크포인트에 담습니다' },
      { active: [2, 1], text: '손이 만든 중간 산출물은 별도 저장소에 두고 위치만 가리킵니다' },
      { active: [1, 3], text: '새 세션은 이전 대화 전체 없이 체크포인트만으로 이어서 합니다' },
    ],
  },
  'doc-assistant-blocks-ccar-p': {
    nodes: [
      { name: '요청 접수', sub: '질문 형식 확인' },
      { name: '권한 확인', sub: '접근 범위 먼저 좁힘' },
      { name: '검색', sub: '관련 문서 구간' },
      { name: '응답 생성·근거 표시', sub: '근거 문서와 함께' },
    ],
    steps: [
      { active: [0], text: '직원의 질문을 받고 형식을 확인합니다' },
      { active: [0, 1], text: '검색에 앞서 그 직원이 볼 수 있는 문서 범위를 좁힙니다' },
      { active: [1, 2], text: '허용된 범위 안에서만 검색합니다' },
      { active: [2, 3], text: '찾은 구간을 근거로 답하고 문서를 함께 보여줍니다' },
    ],
  },
  'sdk-hosting-ccar-p': {
    nodes: [
      { name: '요청', sub: '사용자별' },
      { name: '격리된 실행 환경', sub: '샌드박스 컨테이너' },
      { name: '세션 저장소', sub: '대화 이력·진행 상태' },
      { name: '새 환경', sub: '저장소에서 이어받음' },
    ],
    steps: [
      { active: [0, 1], text: '요청마다(또는 사용자마다) 독립된 환경을 줍니다' },
      { active: [1, 2], text: '대화 이력과 진행 상태는 환경이 아니라 저장소에 둡니다' },
      { active: [1], text: '요청이 끝나면 환경은 버려도 됩니다' },
      { active: [2, 3], text: '새 환경이 저장소에서 상태를 이어받습니다' },
    ],
  },
  'design-four-stages-ccar-p': {
    nodes: [
      { name: '1 요구사항', sub: '다섯 영역·이해관계자 질문' },
      { name: '2 아키텍처', sub: '단일 호출·워크플로·에이전트' },
      { name: '3 통제', sub: '권한·승인·비용 상한' },
      { name: '4 운영', sub: '모니터링·장애 대응·호스팅' },
    ],
    steps: [
      { active: [0], text: '기능·비기능 요구를 다섯 영역 지도로 분류합니다' },
      { active: [0, 1], text: '단계와 결정 지점을 나누고 구조를 고릅니다' },
      { active: [1, 2], text: '승인 지점, 사람 개입 경로, 비용 상한을 정합니다' },
      { active: [2, 3], text: '모니터링 지표와 장애 대응, 세션 구조를 정합니다' },
      { active: [3, 0], text: '선택의 이유를 요구사항까지 거슬러 추적할 수 있게 한 문서로 남깁니다' },
    ],
  },
  'model-router-ccar-p': {
    nodes: [
      { name: '요청', sub: '난이도·중요도 판단' },
      { name: '라우터', sub: '기준 적용' },
      { name: '가벼운 모델', sub: '분류·추출' },
      { name: '큰 모델', sub: '복잡한 추론·결제 승인' },
    ],
    steps: [
      { active: [0, 1], text: '라우터가 작업 복잡도, 실패 비용, 속도 요구를 먼저 봅니다' },
      { active: [1, 2], text: '단순 분류·추출은 가벼운 모델로 보냅니다' },
      { active: [1, 3], text: '복잡한 추론이나 되돌리기 어려운 판단은 큰 모델로 보냅니다' },
    ],
  },
  'model-migration-ccar-p': {
    nodes: [
      { name: '공지 확인', sub: '사용 중단 일정' },
      { name: '영향 범위 파악', sub: '그 모델 ID를 쓰는 곳' },
      { name: '회귀 평가', sub: '기존 평가 세트 재실행' },
      { name: '전환·재검증', sub: '단계적 롤아웃 후 지표 관찰' },
    ],
    steps: [
      { active: [0], text: '공지 채널을 운영 캘린더에 연결해 일정을 놓치지 않습니다' },
      { active: [1], text: '모델 ID가 한 곳에 모여 있으면 검색 한 번으로 찾습니다' },
      { active: [2], text: '같은 평가 세트로 새 모델의 품질 차이를 확인합니다' },
      { active: [3], text: '일부 트래픽부터 전환하고 기준선과 비교해 재검증합니다' },
    ],
  },
  'prompt-pipeline-ccar-p': {
    nodes: [
      { name: '저장소 커밋', sub: '변경 이력' },
      { name: '리뷰', sub: '안전·정책 문구' },
      { name: '평가 세트 실행', sub: '전후 비교' },
      { name: '배포', sub: '버전 추적·롤백 가능' },
    ],
    steps: [
      { active: [0], text: '프롬프트를 저장소에서 관리하고 변경 이력을 남깁니다' },
      { active: [0, 1], text: '코드 리뷰처럼 사람이 변경을 검토합니다' },
      { active: [1, 2], text: '변경 전후를 같은 평가 세트로 돌려 회귀를 확인합니다' },
      { active: [2, 3], text: '통과하면 버전을 매겨 배포하고 이전 버전으로 되돌릴 수 있게 둡니다' },
    ],
  },
  'constraint-balance-ccar-p': {
    nodes: [
      { name: '모델·라우팅', sub: '품질·지연·비용' },
      { name: '프롬프트·기능', sub: '켜는 조건' },
      { name: '컨텍스트·캐싱', sub: '고정·가변 배치' },
      { name: '확인할 문서', sub: '바뀌는 수치·제약' },
    ],
    steps: [
      { active: [0], text: '요구에 맞는 모델 계열과 라우팅을 고릅니다' },
      { active: [0, 1], text: '필요한 곳에만 확장 사고·구조화 출력·도구를 켭니다' },
      { active: [1, 2], text: '고정 부분을 앞에 두고 규모에 맞는 압축·편집·메모리를 고릅니다' },
      { active: [3], text: '바뀌는 수치와 조합 제약은 어떤 문서로 언제 다시 확인할지 적습니다' },
      { active: [0, 1, 2, 3], text: '제약을 하나씩 풀지 말고 동시에 만족하는 조합을 찾습니다' },
    ],
  },
  'deterministic-wrapper-ccar-p': {
    nodes: [
      { name: '호출자', sub: '일반 API처럼 단순하게' },
      { name: '결정론적 래퍼', sub: '타임아웃·재시도·멱등성 키·입력 검증' },
      { name: 'LLM 호출', sub: '확률적' },
      { name: '하류 시스템', sub: '같은 키의 중복 실행 방지' },
    ],
    steps: [
      { active: [0, 1], text: '호출자는 래퍼만 부르고 확률적 호출의 복잡함을 모릅니다' },
      { active: [1, 2], text: '래퍼가 명시적 타임아웃을 걸고 호출합니다' },
      { active: [1, 2], text: '일시적 오류만 재시도하고 횟수 상한을 둡니다' },
      { active: [1, 3], text: '요청마다 멱등성 키를 붙여 재시도가 부작용을 반복하지 않게 합니다' },
    ],
  },
  'retrieval-acl-ccar-p': {
    nodes: [
      { name: '사용자 권한', sub: '볼 수 있는 문서 집합' },
      { name: '검색', sub: '질의에 권한 조건 포함' },
      { name: '권한 밖 문서', sub: '후보에서 제외' },
      { name: '모델 입력', sub: '허용된 문서만' },
    ],
    steps: [
      { active: [0, 1], text: '검색 질의에 이 사용자가 볼 수 있는 문서 집합 조건이 항상 실립니다' },
      { active: [1, 2], text: '권한 밖 문서는 후보에 오르지 않습니다' },
      { active: [1, 3], text: '허용된 문서만 모델 입력에 들어갑니다' },
      { active: [3], text: '입력에 없는 정보는 유출될 수도 없습니다' },
    ],
  },
  'mcp-layer-ccar-p': {
    nodes: [
      { name: '클라이언트들', sub: '여러 앱' },
      { name: 'MCP 서버', sub: '인증·감사·범위 제한' },
      { name: '사내 시스템 A', sub: '업무 단위로 나눈 서버' },
      { name: '사내 시스템 B', sub: '범위를 좁힘' },
    ],
    steps: [
      { active: [0, 1], text: '여러 클라이언트가 같은 서버 경계를 거칩니다' },
      { active: [1], text: '누가 호출할 수 있는지 인증하고 호출 기록을 남깁니다' },
      { active: [1, 2, 3], text: '시스템·업무 단위로 서버를 나눠 접근 범위를 좁힙니다' },
      { active: [1], text: '하나의 서버가 전체에 접근하는 설계보다 사고 피해가 좁습니다' },
    ],
  },
  'remote-mcp-token-ccar-p': {
    nodes: [
      { name: '클라이언트', sub: '인가 서버 탐색·등록' },
      { name: '인가 서버', sub: '사용자 동의 후 토큰 발급' },
      { name: '사용자', sub: '접근 허용' },
      { name: 'MCP 서버', sub: '토큰 범위 검증' },
    ],
    steps: [
      { active: [0, 1], text: '클라이언트가 어떤 인가 서버를 거쳐야 하는지 찾고 자신을 등록합니다' },
      { active: [2, 1], text: '사용자가 접근을 허용하면 그 사용자 권한 범위로 제한된 토큰이 발급됩니다' },
      { active: [0, 3], text: '클라이언트가 토큰으로 MCP 서버를 호출합니다' },
      { active: [3], text: '서버가 범위를 확인하고 벗어나는 요청은 거부합니다' },
    ],
  },
  'capacity-buffer-ccar-p': {
    nodes: [
      { name: '현재 사용량', sub: '지표로 추적' },
      { name: '완충 구간', sub: '한도와의 여유' },
      { name: '대응', sub: '한도 상향·분산·배치 이전' },
      { name: '한도선', sub: '닿기 전에 끝내기' },
    ],
    steps: [
      { active: [0, 1], text: '사용량 추세와 한도 사이의 여유를 지표로 추적합니다' },
      { active: [1, 2], text: '완충 구간에 들어서면 한도 상향 요청, 워크로드 분산, 배치 이전을 합니다' },
      { active: [2, 3], text: '한도선에 닿기 전에 대응이 끝나도록 완충 폭을 증가 속도에 맞춰 넓게 잡습니다' },
      { active: [0], text: '계절성·이벤트성 워크로드는 평균이 아니라 피크 기준으로 계획합니다' },
    ],
  },
  'batch-pipeline-ccar-p': {
    nodes: [
      { name: '요청 묶기', sub: '추적 가능한 식별자' },
      { name: '제출', sub: '비동기 처리' },
      { name: '결과 조인', sub: '요청 ID와 매핑' },
      { name: '부분 실패 처리', sub: '실패 항목만 재처리' },
    ],
    steps: [
      { active: [0], text: '개별 요청을 배치 단위로 모으며 요청마다 식별자를 넣습니다' },
      { active: [1], text: '제출 즉시 결과를 기대하는 코드 경로가 없어야 합니다' },
      { active: [2], text: '결과를 원래 요청 ID와 다시 매핑합니다' },
      { active: [3], text: '실패한 항목만 식별해 재처리해 이미 성공한 것을 중복하지 않습니다' },
    ],
  },
  'prod-eval-pipeline-ccar-p': {
    nodes: [
      { name: '오프라인 평가', sub: '배포 전 고정 세트' },
      { name: '릴리스 게이트', sub: '회귀·대표 사례·비용 확인' },
      { name: '카나리 배포', sub: '일부 트래픽 먼저' },
      { name: '프로덕션 모니터링', sub: '품질·실패율·지연' },
    ],
    steps: [
      { active: [0], text: '고정된 테스트 세트로 배포 전에 평가합니다' },
      { active: [0, 1], text: '회귀 세트, 대표 사례, 비용·지연 예산을 게이트로 확인합니다' },
      { active: [1, 2], text: '통과해도 전체가 아니라 일부에 먼저 내보냅니다' },
      { active: [2, 3], text: '문제가 없으면 범위를 넓히며 계속 모니터링합니다' },
      { active: [3, 0], text: '사고가 나면 포스트모템으로 회귀 세트에 새 사례를 추가합니다' },
    ],
  },
  'layered-defense-ccar-p': {
    nodes: [
      { name: '입력 격리', sub: '지시와 데이터 분리' },
      { name: '최소 권한', sub: '필요한 도구만' },
      { name: '민감 행동 승인', sub: '사람 확인' },
      { name: '출력 검증', sub: '최종 행동 규칙 확인' },
    ],
    steps: [
      { active: [0], text: '외부 콘텐츠를 지시로 오인하는 것을 줄입니다' },
      { active: [1], text: '인젝션이 성공해도 피해 범위를 제한합니다' },
      { active: [2], text: '삭제·결제·외부 전송은 사람 승인을 거칩니다' },
      { active: [3], text: '마지막 단계에서 이상 행동을 차단합니다' },
    ],
  },
  'governance-four-parts-ccar-p': {
    nodes: [
      { name: '위협', sub: '자산·경계·공격면' },
      { name: '통제', sub: '방어·격리·접근·감독' },
      { name: '잔여 위험', sub: '남은 위험과 수용자' },
      { name: '예외 승인', sub: '누가·얼마나·누구에게 알림' },
    ],
    steps: [
      { active: [0], text: '위협을 먼저 씁니다' },
      { active: [0, 1], text: '위협마다 통제를 짝짓습니다. 통제부터 쓰면 빈 곳을 놓칩니다' },
      { active: [2], text: '통제 후에도 남는 위험과 받아들인 이유를 적습니다' },
      { active: [3], text: '긴급 상황의 규칙 우회 절차를 미리 정합니다' },
    ],
  },
  'ci-review-flow-ccar-p': {
    nodes: [
      { name: 'PR 생성', sub: 'CI 트리거' },
      { name: '헤드리스 실행', sub: '코드를 읽음' },
      { name: '리뷰 코멘트', sub: '읽기·코멘트 권한만' },
    ],
    steps: [
      { active: [0], text: 'PR이 열리면 CI가 시작됩니다' },
      { active: [1], text: '사람 없이 한 번의 명령으로 끝납니다' },
      { active: [2], text: '코멘트·라벨만 남기는 좁은 권한으로 시작합니다' },
    ],
  },
  'poc-to-prod-ccar-p': {
    nodes: [
      { name: 'PoC', sub: '개념 검증' },
      { name: '파일럿', sub: '평가 세트 통과·피드백' },
      { name: '운영', sub: '비용·지연 예산 안' },
      { name: '모델 변경', sub: '같은 평가 세트 재실행' },
    ],
    steps: [
      { active: [0], text: '수동 확인과 소규모 평가 세트로 개념만 봅니다' },
      { active: [1], text: '평가 세트 기준을 넘고 실사용자 피드백이 긍정적이어야 합니다' },
      { active: [2], text: '파일럿 기준을 유지하며 사용량·비용을 관찰합니다' },
      { active: [3, 1], text: '모델이 바뀌면 같은 평가 세트로 다시 확인하고 점수가 떨어지면 승격을 미룹니다' },
    ],
  },
  'adr-lifecycle-ccar-p': {
    nodes: [
      { name: '제안됨', sub: '대안 2개 이상 검토' },
      { name: '승인됨', sub: '결정과 버린 이유 기록' },
      { name: '대체됨', sub: '새 ADR로 연결' },
    ],
    steps: [
      { active: [0], text: '배경과 제약을 적고 대안을 비교합니다' },
      { active: [1], text: '고른 이유와 버린 대안의 이유를 한 줄씩 남깁니다' },
      { active: [2], text: '결정이 바뀌면 어떤 ADR로 대체됐는지 적습니다' },
    ],
  },
  'adoption-four-elements-ccar-p': {
    nodes: [
      { name: '롤아웃 단계', sub: '파일럿 범위·확산 조건' },
      { name: '감사·권한 정책', sub: '로그와 승인' },
      { name: '비용 지표', sub: '상한·알림 경로' },
      { name: '성공 기준', sub: '측정 가능한 지표와 임계값' },
    ],
    steps: [
      { active: [0], text: '시작 전에 확정합니다' },
      { active: [1], text: '모든 행동 로그, 민감 도구는 사전 승인' },
      { active: [2], text: '상한과 알림을 걸고 운영 중에도 관찰합니다' },
      { active: [3], text: '사후에 정하면 결과에 기준을 끼워 맞추게 됩니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'enterprise-areas-ccar-p': {
    boxes: [
      { name: '모델', sub: '계열·비용·지연·품질' },
      { name: '플랫폼', sub: '접근 경로' },
      { name: '통합', sub: '도구·MCP·컨텍스트·패턴' },
      { name: '거버넌스', sub: '권한·감사·안전·규정' },
      { name: '운영', sub: '비용·모니터링·사고 대응' },
    ],
    options: [
      { label: '어떤 모델 계열을 쓰나', on: [0], note: 'MPC 도메인에서 깊어집니다' },
      { label: '직접 API냐 클라우드 경유냐', on: [1], note: 'INT 도메인의 제공 경로 선택입니다' },
      { label: '도구와 MCP를 어떻게 엮나', on: [2], note: 'Foundations가 거의 다룬 영역입니다' },
      { label: '감사와 규정 준수를 어떻게 보장하나', on: [3], note: 'GOV 도메인입니다' },
      { label: '장애가 나면 누가 고치나', on: [4], note: 'DEV·LIFE 도메인입니다' },
    ],
  },
  'stakeholder-questions-ccar-p': {
    boxes: [
      { name: '보안팀', sub: '데이터·권한' },
      { name: '재무', sub: '비용 구조' },
      { name: '현업 사용자', sub: '업무 효과·신뢰' },
      { name: '운영팀', sub: '장애·모델 변경' },
    ],
    options: [
      { label: '데이터가 어디로 나가나', on: [0], note: '보안팀의 질문입니다' },
      { label: '사용량이 늘면 비용이 선형으로 느나', on: [1], note: '재무의 질문입니다' },
      { label: '내 업무를 실제로 줄여 주나', on: [2], note: '현업 사용자의 질문입니다' },
      { label: '모델이 바뀌면 무엇을 다시 검증하나', on: [3], note: '운영팀의 질문입니다' },
    ],
  },
  'multiagent-structures-ccar-p': {
    boxes: [
      { name: '단일 에이전트', sub: '기준선' },
      { name: '오케스트레이터-워커', sub: '리드가 동적으로 나눔' },
      { name: '병렬화', sub: '독립 실행을 합산·투표' },
    ],
    options: [
      { label: '범위를 알고 단계가 순차적', on: [0], note: '멀티에이전트로 넘어갈 이유가 없습니다' },
      { label: '하위 작업 수를 미리 정하기 어렵다', on: [1], note: '리드와 워커의 조정 비용이 추가됩니다' },
      { label: '서로 독립적이거나 여러 관점이 필요', on: [2], note: '실행 수만큼 토큰이 늘어납니다' },
    ],
  },
  'tradeoff-matrix-ccar-p': {
    boxes: [
      { name: '대안 A', sub: '단일 모델·워크플로 고정' },
      { name: '대안 B', sub: '모델 라우팅' },
      { name: '대안 C', sub: '멀티에이전트 탐색' },
    ],
    options: [
      { label: '요구 범위가 좁고 빠르고 싸야 한다', on: [0], note: '운영 부담과 위험이 낮습니다' },
      { label: '요청 난이도 편차가 크다', on: [1], note: '라우팅 규칙 관리와 오판 위험이 따릅니다' },
      { label: '탐색 범위가 넓고 품질이 최우선', on: [2], note: '지연·비용·조정 실패 위험이 가장 큽니다' },
    ],
  },
  'cache-fixed-variable-ccar-p': {
    boxes: [
      { name: '시스템 프롬프트', sub: '고정' },
      { name: '도구 정의', sub: '고정' },
      { name: '대화 이력', sub: '가변' },
      { name: '최근 검색 결과', sub: '가변' },
    ],
    options: [
      { label: '캐시 적중에 유리한 앞쪽 배치', on: [0, 1], note: '요청마다 거의 바뀌지 않는 부분을 앞에 둡니다' },
      { label: '캐시 적중을 깨뜨리기 쉬운 부분', on: [2, 3], note: '요청마다 달라지므로 뒤에 둡니다' },
      { label: '도구 정의가 많은 시스템', on: [1], note: '고정 부분 비중이 커 캐싱 효과가 더 큽니다' },
    ],
  },
  'context-scale-ccar-p': {
    boxes: [
      { name: '장치 없음', sub: '짧은 세션' },
      { name: '편집', sub: '오래된 도구 결과 삭제' },
      { name: '압축', sub: '이력 요약' },
      { name: '메모리', sub: '창 밖 저장' },
    ],
    options: [
      { label: '세션이 짧고 사용자가 적다', on: [0], note: '창 안에서 충분히 끝납니다' },
      { label: '도구 결과가 누적된다', on: [1], note: '오래된 결과를 지우는 편집이 먼저 맞습니다' },
      { label: '세션이 매우 길어 요약이 필요', on: [2], note: '요약 손실 위험을 같이 고려합니다' },
      { label: '세션을 넘어 선호를 계속 쓴다', on: [3], note: '컨텍스트 창 밖에 저장하는 메모리입니다' },
    ],
  },
  'feature-switches-ccar-p': {
    boxes: [
      { name: '확장 사고', sub: '비용·지연 증가' },
      { name: '구조화 출력', sub: '형식만 보장' },
      { name: '도구 사용', sub: '왕복 지연' },
    ],
    options: [
      { label: '답이 여러 단계의 추론을 거쳐야 한다', on: [0], note: '확장 사고를 고려합니다' },
      { label: '결과가 바로 다른 시스템에 들어간다', on: [1], note: '스키마 제약을 씁니다' },
      { label: '최신·사내 정보나 실제 실행이 필요하다', on: [2], note: '도구 사용을 씁니다' },
      { label: '세 질문 모두 아니다', on: [], note: '기본 호출로 충분할 가능성이 큽니다' },
    ],
  },
  'route-axes-ccar-p': {
    boxes: [
      { name: '인증', sub: '자격 증명 체계' },
      { name: '지역·데이터 거주', sub: '처리 지역' },
      { name: '청구 주체', sub: '직접 결제 vs 클라우드 청구' },
      { name: '기능 가용성', sub: '시차 확인' },
    ],
    options: [
      { label: '조직이 쓰는 클라우드 계정과 통합', on: [0], note: '인증 축입니다' },
      { label: '특정 지역 밖으로 데이터가 못 나간다', on: [1], note: '이 요구를 만족하는 경로만 후보로 남습니다' },
      { label: '전사 청구 체계가 이미 있다', on: [2], note: '클라우드 경유가 통합에 유리할 수 있습니다' },
      { label: '최신 기능을 가장 먼저 쓰고 싶다', on: [3], note: '확인 시점에 시차를 다시 봅니다' },
    ],
  },
  'integration-patterns-ccar-p': {
    boxes: [
      { name: '동기 호출', sub: '바로 기다림' },
      { name: '비동기 큐', sub: '접수 후 통지' },
      { name: '배치', sub: '나중에 한꺼번에' },
      { name: '이벤트 기반', sub: '사건에 반응' },
    ],
    options: [
      { label: '사용자가 결과를 바로 기다리는 짧은 작업', on: [0], note: 'LLM 지연이 그대로 대기 시간이 됩니다' },
      { label: '처리 시간이 길거나 변동이 크다', on: [1], note: '큐가 재시도와 순서를 관리합니다' },
      { label: '실시간성이 필요 없는 대량 작업', on: [2], note: '건별 실패를 전체와 분리합니다' },
      { label: '주문 생성 같은 사건에 반응', on: [3], note: '재전달·중복 수신에 대비합니다' },
    ],
  },
  'agent-link-methods-ccar-p': {
    boxes: [
      { name: 'MCP', sub: '표준 프로토콜' },
      { name: '직접 API 도구 호출', sub: '일반 tool use' },
      { name: '서브에이전트 위임', sub: '컨텍스트 격리' },
    ],
    options: [
      { label: '여러 클라이언트가 같은 통합 지점을 재사용', on: [0], note: 'MCP가 맞습니다' },
      { label: '호출 대상이 하나뿐이고 표준화 오버헤드가 필요 없다', on: [1], note: '직접 API 도구 호출입니다' },
      { label: '격리된 하위 작업으로 나눈다', on: [2], note: '위임 지시와 요약 반환 형식이 경계 계약입니다' },
    ],
  },
  'failure-types-ccar-p': {
    boxes: [
      { name: '거부', sub: '정책·안전 기준' },
      { name: '한도 초과(429)', sub: '짧은 시간에 몰림' },
      { name: '서버 오류(5xx)', sub: '일시 장애' },
    ],
    options: [
      { label: '재시도해도 같은 이유로 또 거부', on: [0], note: '입력을 바꾸거나 사람 검토·대안 경로로 전환합니다' },
      { label: '시간을 두면 풀린다', on: [1], note: '지수 백오프, 큐잉, 배치 분산을 씁니다' },
      { label: '보통 금방 회복된다', on: [2], note: '짧은 재시도와 서킷 브레이커를 씁니다' },
    ],
  },
  'observability-layers-ccar-p': {
    boxes: [
      { name: '로그', sub: '사건 하나를 재구성' },
      { name: '트레이스', sub: '호출 경로·순서' },
      { name: '지표', sub: '집계 추세' },
    ],
    options: [
      { label: '그 요청에 정확히 무슨 일이 있었나', on: [0], note: '로그입니다' },
      { label: '어느 단계에서 느려졌나', on: [1], note: '트레이스입니다' },
      { label: '전체적으로 얼마나 자주, 얼마나 걸리나', on: [2], note: '지표입니다. 알람과 용량 계획에 씁니다' },
      { label: '에러율이 올랐다, 왜?', on: [0, 1, 2], note: '하나만으로는 부족하고 세 층을 함께 봅니다' },
    ],
  },
  'integration-doc-parts-ccar-p': {
    boxes: [
      { name: '데이터 접근', sub: '검색 계층 필터' },
      { name: '인용', sub: '출처 표시' },
      { name: '실패 경로', sub: '저하 모드' },
      { name: '관측성', sub: '인용·실패 추적' },
      { name: '범위', sub: '기존 시스템 활용' },
    ],
    options: [
      { label: '칸이 빠지면: 접근 제어', on: [0], note: '보안 사고로 이어집니다' },
      { label: '칸이 빠지면: 인용', on: [1], note: '신뢰성 문제가 생깁니다' },
      { label: '칸이 빠지면: 실패 경로·관측성', on: [2, 3], note: '장애 때 아무도 모릅니다' },
      { label: '다섯 칸이 모두 있다', on: [0, 1, 2, 3, 4], note: '운영 가능한 통합 설계입니다' },
    ],
  },
  'latency-levers-ccar-p': {
    boxes: [
      { name: '스트리밍', sub: '체감 대기' },
      { name: '프롬프트 캐싱', sub: '입력 처리' },
      { name: '모델 선택', sub: '토큰 생성' },
      { name: '병렬 도구 호출', sub: '도구 대기' },
    ],
    options: [
      { label: '첫 토큰까지 체감이 느리다', on: [0], note: '전체 생성 시간은 그대로입니다' },
      { label: '시스템 프롬프트·도구 정의가 길다', on: [1], note: '반복되는 입력 구간을 건너뜁니다' },
      { label: '장문 출력이 오래 걸린다', on: [2], note: '더 작고 빠른 모델이나 출력 길이 제한입니다' },
      { label: '독립적인 도구를 순서대로 부른다', on: [3], note: '의존이 없는 호출은 병렬로 줄입니다' },
    ],
  },
  'cost-governance-units-ccar-p': {
    boxes: [
      { name: '조직', sub: '전사 지출 상한' },
      { name: '워크스페이스', sub: '팀별 한도' },
      { name: '사용자·API 키', sub: '이상 사용 탐지' },
    ],
    options: [
      { label: '전체 비용 합계를 본다', on: [0], note: '조직 단위입니다' },
      { label: '어느 팀이 많이 쓰는지 비교', on: [1], note: '워크스페이스로 나누면 바로 보입니다' },
      { label: '개별 호출 패턴의 이상', on: [2], note: '사용자·API 키 단위로 탐지합니다' },
    ],
  },
  'grading-mix-ccar-p': {
    boxes: [
      { name: '코드 기반', sub: '형식·키워드' },
      { name: '모델 기반', sub: '자유 형식 품질' },
      { name: '사람 채점', sub: '가장 중요한 소수' },
    ],
    options: [
      { label: '정답이 정형화되어 있다', on: [0], note: '형식 일치와 키워드 포함은 코드로 채점합니다' },
      { label: '자유 형식 출력의 품질', on: [1], note: '채점기를 정답을 아는 사례로 먼저 검증합니다' },
      { label: '미묘한 판단, 기준이 불명확', on: [2], note: '느려서 전체에 매번 쓰긴 어렵습니다' },
    ],
  },
  'result-vs-process-ccar-p': {
    boxes: [
      { name: '결과 채점', sub: '도착점' },
      { name: '과정 검토', sub: '도구 호출 순서·반복' },
    ],
    options: [
      { label: '최종 출력이 기대와 맞는가', on: [0], note: '운 좋게 맞은 위험한 경로를 놓칠 수 있습니다' },
      { label: '불필요한 도구 호출을 반복했나', on: [1], note: '트랜스크립트를 검토해 봅니다' },
      { label: '에이전트 평가', on: [0, 1], note: '둘을 함께 봅니다' },
    ],
  },
  'output-diff-causes-ccar-p': {
    boxes: [
      { name: '환각', sub: '근거에 없는 단정' },
      { name: '지시 불이행', sub: '형식·제약 위반' },
      { name: '모델/버전 차이', sub: '모델만 바꾸면 달라짐' },
      { name: '컨텍스트 문제', sub: '필요한 정보가 입력에 없음' },
    ],
    options: [
      { label: '원문·인용과 대조해 본다', on: [0], note: '환각 여부를 확인합니다' },
      { label: '지시 항목을 출력과 하나씩 대조', on: [1], note: '지시 불이행입니다' },
      { label: '입력을 고정하고 모델만 바꿔 비교', on: [2], note: '모델/버전 차이를 분리합니다' },
      { label: '입력에 실제로 무엇이 들어갔는지 펼쳐 본다', on: [3], note: '가장 먼저 확인하면 효율적입니다' },
    ],
  },
  'opt-candidates-ccar-p': {
    boxes: [
      { name: '모델 라우팅', sub: '비용·지연↓' },
      { name: '프롬프트 캐싱', sub: '비용·지연↓' },
      { name: '배치', sub: '비용 크게↓' },
      { name: '병렬화', sub: '지연↓ 비용↑' },
    ],
    options: [
      { label: '쉬운·어려운 요청을 가르는 기준이 분명', on: [0], note: '경량 모델로 보냅니다' },
      { label: '고정 프리픽스가 길게 반복', on: [1], note: '정확도에는 영향이 없습니다' },
      { label: '실시간 응답이 필요 없는 야간 처리', on: [2], note: '지연 목표가 있는 경로에는 쓸 수 없습니다' },
      { label: '지연이 가장 급하고 비용 여유가 있다', on: [3], note: '그때만 씁니다' },
    ],
  },
  'trust-boundary-ccar-p': {
    boxes: [
      { name: '사용자 입력', sub: '신뢰 경계 밖' },
      { name: '도구 결과', sub: '신뢰 경계 밖' },
      { name: '원격 MCP 서버', sub: '신뢰 경계 밖' },
      { name: '에이전트의 자산', sub: '데이터·자격증명·실행 권한' },
    ],
    options: [
      { label: '경계 밖에서 들어오는 입력', on: [0, 1, 2], note: '모두 신뢰할 수 없는 입력으로 취급합니다' },
      { label: '지켜야 할 대상', on: [3], note: '데이터, 자격 증명, 실행 권한입니다' },
    ],
  },
  'org-hierarchy-ccar-p': {
    boxes: [
      { name: '조직', sub: '정책·결제' },
      { name: '워크스페이스', sub: '팀별 한도' },
      { name: '사용자', sub: '역할' },
      { name: 'API 키', sub: '권한 범위' },
    ],
    options: [
      { label: '조직 전체 정책을 건다', on: [0], note: '최상위 단위입니다' },
      { label: '팀·프로젝트별 한도', on: [1], note: '워크스페이스별 스펜드 한도' },
      { label: '관리자/멤버 역할', on: [2], note: '관리자 계정 수는 최소로 유지합니다' },
      { label: '애플리케이션 자격 증명', on: [3], note: '용도별로 나눠 발급합니다' },
    ],
  },
  'privacy-three-questions-ccar-p': {
    boxes: [
      { name: '데이터 거주', sub: '어디서' },
      { name: 'API 데이터 보존', sub: '얼마나 오래' },
      { name: '사용 정책', sub: '학습에 쓰이나' },
    ],
    options: [
      { label: '특정 지역 밖으로 나가면 안 된다', on: [0], note: '처리 리전을 확인합니다' },
      { label: 'N일 안에 삭제해야 한다', on: [1], note: '기본 보존 기간과 삭제 요청 가능 여부' },
      { label: '학습에 쓰이면 안 된다', on: [2], note: '기본 사용 정책과 옵트아웃 여부' },
    ],
  },
  'autonomy-levels-ccar-p': {
    boxes: [
      { name: '자동 실행', sub: '읽기·포맷팅·린트' },
      { name: '사후 검토', sub: '코드 수정 커밋' },
      { name: '사전 승인', sub: '삭제·결제·외부 전송·배포' },
    ],
    options: [
      { label: '쉽게 되돌릴 수 있다', on: [0], note: '사후 로그만 남깁니다' },
      { label: '되돌릴 수 있지만 비용이 든다', on: [1], note: '실행 후 사람이 검토합니다' },
      { label: '되돌리기 어렵거나 불가능', on: [2], note: '실행 전 승인이 필수입니다' },
    ],
  },
  'risk-gates-ccar-p': {
    boxes: [
      { name: '낮음', sub: '사후 로그만' },
      { name: '중간', sub: '팀 리드 검토' },
      { name: '높음', sub: '보안·법무 교차 검토' },
    ],
    options: [
      { label: '내부 문서 요약', on: [0], note: '별도 승인 없음' },
      { label: '고객 응대 보조·코드 생성', on: [1], note: '팀 리드가 검토합니다' },
      { label: '의료·법률·금융 조언성 출력', on: [2], note: '명시적 승인과 잔여 위험 기록' },
    ],
  },
  'sla-sources-ccar-p': {
    boxes: [
      { name: '서비스 등급', sub: '공식 서비스 등급 문서' },
      { name: '속도 제한', sub: '공식 속도 제한 문서' },
      { name: '사용량·비용', sub: '공식 사용량·비용 API' },
      { name: '사용 분석', sub: 'Claude Code 분석' },
    ],
    options: [
      { label: '등급별 우선순위·가용성 차이', on: [0], note: '더 높은 보장을 지어내지 않습니다' },
      { label: '피크 시간 처리량 약속', on: [1], note: '한도 안에서만 씁니다' },
      { label: '비용 보고의 1차 데이터', on: [2], note: '추정치와 구분해 표시합니다' },
      { label: '팀 단위 사용 현황', on: [3], note: '정량적으로 보여 줄 때 씁니다' },
    ],
  },
  'stakeholder-reports-ccar-p': {
    boxes: [
      { name: '엔지니어링', sub: '토큰·지연·오류율' },
      { name: '재무', sub: '월간 비용' },
      { name: '사업 부서', sub: '처리 시간 단축률' },
      { name: '임원', sub: '1장 요약' },
    ],
    options: [
      { label: '토큰 사용량과 오류율', on: [0], note: '사용 분석에서 가져옵니다' },
      { label: '예상 대비 실제 비용', on: [1], note: '사용량·비용 API가 출처입니다' },
      { label: '도입 전 기준선과 비교', on: [2], note: '자체 측정입니다' },
      { label: '추세를 한 장으로', on: [3], note: '위 세 가지를 합성합니다' },
    ],
  },
  'skill-review-ccar-p': {
    boxes: [
      { name: '권한 요구 범위', sub: '파일·네트워크·셸' },
      { name: '외부 호출', sub: '어디로 어떤 데이터' },
      { name: '작성자 신뢰', sub: '출처' },
      { name: '업데이트 경로', sub: '자동 반영 여부' },
    ],
    options: [
      { label: '이 스킬이 셸 실행을 요구하나', on: [0], note: '요구 범위를 확인합니다' },
      { label: '외부 서비스로 데이터가 나가나', on: [1], note: '목적지와 데이터를 확인합니다' },
      { label: '외부에서 가져온 스킬', on: [2], note: '출처를 신뢰할 수 있어야 합니다' },
      { label: '갱신이 재검토 없이 반영된다', on: [3], note: '자동 반영은 위험합니다' },
    ],
  },
  'settings-layers-ccar-p': {
    boxes: [
      { name: '사용자 설정', sub: '개인' },
      { name: '프로젝트 설정', sub: '프로젝트 참여자' },
      { name: '관리형 설정', sub: '조직 관리자' },
      { name: '서버 관리형', sub: '중앙 실시간 배포' },
    ],
    options: [
      { label: '개인이 끌 수 있다', on: [0, 1], note: '프로젝트 범위 안에서 가능합니다' },
      { label: '개인이 끌 수 없다', on: [2, 3], note: '개인·프로젝트 설정보다 우선합니다' },
    ],
  },
  'where-to-put-ccar-p': {
    boxes: [
      { name: 'CLAUDE.md(사용자)', sub: '개인 습관' },
      { name: 'CLAUDE.md(프로젝트)', sub: '저장소 규칙' },
      { name: '스킬', sub: '반복 절차' },
      { name: '플러그인', sub: '스킬·훅·MCP 묶음' },
      { name: '관리형 설정', sub: '조직 강제' },
    ],
    options: [
      { label: '이 저장소에서만 통하는 규칙', on: [1], note: 'PR로 변경합니다' },
      { label: '어느 저장소에서나 반복하는 절차', on: [2], note: '재사용 빈도로 가릅니다' },
      { label: '여러 구성을 한 번에 배포·롤백', on: [3], note: '버전 하나로 추적합니다' },
      { label: '조직이 강제하는 권한·정책', on: [4], note: '보안·플랫폼팀만 바꿉니다' },
    ],
  },
};
