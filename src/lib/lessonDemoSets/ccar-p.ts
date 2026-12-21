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
};
