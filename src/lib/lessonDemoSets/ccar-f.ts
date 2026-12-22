import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-ccar-f' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'next-token-ccar-f': {
    nodes: [
      { name: '입력 토큰', sub: '지금까지의 글' },
      { name: '모델', sub: '다음 토큰 예측' },
      { name: '확률분포', sub: '후보마다 확률' },
      { name: '샘플링', sub: '하나를 고름' },
    ],
    steps: [
      { active: [0, 1], text: '지금까지 나온 토큰이 모델에 들어갑니다' },
      { active: [1, 2], text: '모델은 다음 토큰의 확률분포를 내놓습니다' },
      { active: [2, 3], text: '그 분포에서 하나를 샘플링해 고릅니다' },
      { active: [3, 0], text: '고른 토큰을 입력 뒤에 붙여 다시 반복합니다' },
      { active: [3], text: '"그만"에 해당하는 특수 토큰이 뽑히면 생성이 끝납니다' },
    ],
  },
  'model-pin-ccar-f': {
    nodes: [
      { name: '별칭', sub: '"최신"을 따라감' },
      { name: '고정 버전', sub: '구체 모델 ID' },
      { name: '평가 세트', sub: '전후 비교' },
      { name: '사용 중단 마감', sub: '전환 기한' },
    ],
    steps: [
      { active: [0], text: '별칭은 새 버전이 나오면 예고 없이 동작이 바뀝니다' },
      { active: [1], text: '운영 서비스는 구체 버전을 고정합니다' },
      { active: [1, 2], text: '새 모델로 바꾸기 전 같은 평가 세트로 비교합니다' },
      { active: [2, 3], text: '마감일 전에 의도적으로 전환을 끝냅니다' },
    ],
  },
  'stateless-call-ccar-f': {
    nodes: [
      { name: '내 코드', sub: 'messages 배열을 보관' },
      { name: 'Messages API', sub: '대화를 저장하지 않음' },
      { name: '모델 응답', sub: 'content와 stop_reason' },
    ],
    steps: [
      { active: [0, 1], text: '1차: 사용자 발화 하나만 담아 보냅니다' },
      { active: [1, 2], text: '모델 응답이 돌아옵니다. 서버는 이 대화를 기억하지 않습니다' },
      { active: [0], text: '내 코드가 응답을 messages 배열 뒤에 덧붙여 보관합니다' },
      { active: [0, 1], text: '2차: 첫 발화, 첫 응답, 두 번째 발화를 모두 묶어 다시 보냅니다' },
      { active: [1, 2], text: '이력이 길어질수록 매번 보내는 양이 커집니다' },
    ],
  },
  'augmented-llm-ccar-f': {
    nodes: [
      { name: 'LLM', sub: '입력을 받아 텍스트 생성' },
      { name: '검색', sub: '최신·외부 정보' },
      { name: '도구', sub: '실행 요청을 수행' },
      { name: '메모리', sub: '창 밖의 정보 저장·회수' },
    ],
    steps: [
      { active: [0], text: '순수한 LLM은 입력을 받아 텍스트만 내놓습니다' },
      { active: [0, 1], text: '검색을 더하면 모르는 최신·외부 정보를 입력에 넣어 줍니다' },
      { active: [0, 2], text: '도구를 더하면 모델이 요청한 실행을 실제로 수행해 줍니다' },
      { active: [0, 3], text: '메모리를 더하면 컨텍스트 창 밖의 정보를 저장하고 꺼냅니다' },
      { active: [0, 1, 2, 3], text: '이 증강 LLM을 사람이 코드로 조립하면 워크플로, 모델이 순서를 정하면 에이전트입니다' },
    ],
  },
  'system-priority-ccar-f': {
    nodes: [
      { name: '시스템 프롬프트', sub: '항상 격식 있게' },
      { name: '사용자 1턴', sub: '요금제 문의' },
      { name: '사용자 2턴', sub: '"반말로 답해"' },
      { name: '응답', sub: '시스템 제약 안에서' },
    ],
    steps: [
      { active: [0], text: '시스템 프롬프트는 대화 내내 고정된 규칙입니다' },
      { active: [0, 1], text: '매 턴 사용자 메시지는 그 턴의 요청만 짧게 담습니다' },
      { active: [0, 2], text: '2턴에서 규칙과 충돌하는 요청이 들어옵니다' },
      { active: [0, 3], text: '우선순위를 미리 정해 두었다면 응답은 격식을 지킨 채 요청을 반영합니다' },
    ],
  },
  'extended-thinking-ccar-f': {
    nodes: [
      { name: '질문', sub: '복잡한 다단계 문제' },
      { name: '사고 블록', sub: '사고 예산 안에서 추론' },
      { name: '답변', sub: '최종 응답' },
    ],
    steps: [
      { active: [0, 2], text: '일반 응답은 질문에서 바로 답변으로 갑니다' },
      { active: [0, 1], text: '확장 사고는 질문 뒤에 사고 블록이 끼어듭니다' },
      { active: [1], text: '모델이 전용 사고 공간에서 예산만큼 추론합니다' },
      { active: [1, 2], text: '사용자에게는 보통 최종 답변만 추려 전달합니다' },
    ],
  },
  'schema-retry-ccar-f': {
    nodes: [
      { name: '요청', sub: '스키마와 함께' },
      { name: '모델 응답', sub: '형식은 스키마가 보장' },
      { name: '앱 검증', sub: '값이 맞는지 확인' },
      { name: '재시도', sub: '한도 안에서만' },
    ],
    steps: [
      { active: [0, 1], text: '스키마를 주고 응답을 받습니다. 모양은 보장됩니다' },
      { active: [1, 2], text: '앱이 먼저 검증합니다. 값이 사실인지는 따로 봅니다' },
      { active: [2, 3], text: '실패하면 그 사실을 알려 주며 다시 요청합니다' },
      { active: [3], text: '재시도에는 한도를 둡니다. 원인이 입력 모순이면 비용만 쌓입니다' },
    ],
  },
  'grading-pipeline-ccar-f': {
    nodes: [
      { name: '코드 기반', sub: '스키마·정답 대조' },
      { name: '모델 기반', sub: '기준 충족 판단' },
      { name: '사람 채점', sub: '표본 검증' },
    ],
    steps: [
      { active: [0], text: '코드 기반으로 형식을 먼저 거릅니다. 빠르고 쌉니다' },
      { active: [0, 1], text: '통과한 응답만 모델 기반으로 내용을 채점합니다' },
      { active: [1, 2], text: '채점 모델도 틀릴 수 있어 사람이 표본으로 검증합니다' },
    ],
  },
  'regression-loop-ccar-f': {
    nodes: [
      { name: '테스트 세트', sub: '대표+극단 사례' },
      { name: '변경 전 점수', sub: '기준선' },
      { name: '변경 후 점수', sub: '같은 세트로 재실행' },
      { name: '항목별 대조', sub: '평균만 보지 않음' },
    ],
    steps: [
      { active: [0, 1], text: '바꾸기 전에 같은 세트로 점수를 잽니다' },
      { active: [0, 2], text: '프롬프트나 모델을 바꾼 뒤 같은 세트를 다시 돌립니다' },
      { active: [1, 2, 3], text: '항목별로 대조해 떨어진 곳을 찾습니다' },
      { active: [3], text: '떨어졌다면 변경을 되돌리거나 다시 고칩니다' },
    ],
  },
  'defense-layers-ccar-f': {
    nodes: [
      { name: '입력 검사', sub: '의심스러운 입력 걸러내기' },
      { name: '시스템 프롬프트 지시', sub: '역할·제약 고정' },
      { name: '근거 접지', sub: '문서에서만 답하기' },
      { name: '출력 검증', sub: '내보내기 전 확인' },
    ],
    steps: [
      { active: [0], text: '첫 겹: 입력을 검사합니다' },
      { active: [0, 1], text: '둘째 겹: 시스템 프롬프트가 사용자 입력은 데이터라고 못 박습니다' },
      { active: [1, 2], text: '셋째 겹: 근거 문서에 접지해 답합니다' },
      { active: [2, 3], text: '넷째 겹: 출력을 검증합니다. 한 겹이 뚫려도 다음 겹이 막습니다' },
    ],
  },
  'ticket-routing-ccar-f': {
    nodes: [
      { name: '고객 문의', sub: '하루 약 300건' },
      { name: '프롬프트 한 벌', sub: '시스템+예시+형식' },
      { name: 'JSON 응답', sub: 'label과 confidence' },
      { name: '담당 팀 / 사람', sub: '확신도 낮으면 재확인' },
    ],
    steps: [
      { active: [0, 1], text: '문의가 시스템 프롬프트와 예시가 든 프롬프트 한 벌로 들어갑니다' },
      { active: [1, 2], text: '스키마가 label을 네 라벨 중 하나로 강제하고 confidence를 함께 냅니다' },
      { active: [2, 3], text: '확신도가 높으면 담당 팀으로 자동 전달합니다' },
      { active: [2, 3], text: '낮으면 사람이 재확인합니다. 평가 세트로 바꾸기 전후를 비교합니다' },
    ],
  },
  'coding-loop-ccar-f': {
    nodes: [
      { name: '탐색', sub: '관련 파일 찾아 읽기' },
      { name: '계획', sub: '순서 정리' },
      { name: '구현', sub: '코드 작성·수정' },
      { name: '검증', sub: '테스트·실행 확인' },
    ],
    steps: [
      { active: [0], text: '작업과 관련된 파일과 구조를 찾아 읽습니다' },
      { active: [1], text: '무엇을 어떤 순서로 바꿀지 정리합니다' },
      { active: [2], text: '실제로 코드를 작성하거나 고칩니다' },
      { active: [3], text: '테스트를 돌려 의도대로 됐는지 확인합니다' },
      { active: [3, 2], text: '문제가 나오면 구현으로 되돌아가 다시 고칩니다' },
    ],
  },
  'tool-loop-ccar-f': {
    nodes: [
      { name: '모델', sub: '요청과 판단' },
      { name: '앱', sub: '모델 바깥에서 실행' },
      { name: '도구·외부 시스템', sub: '파일, API 등' },
    ],
    steps: [
      { active: [0], text: '1) 모델이 tool_use 블록으로 이 도구를 이 입력으로 불러 달라고 요청합니다' },
      { active: [1, 2], text: '2) 실제 실행은 모델 바깥의 앱이 합니다' },
      { active: [1, 0], text: '3) 앱이 결과를 tool_result로 모델에 돌려줍니다' },
      { active: [0], text: '4) 모델이 결과를 보고 최종 답을 내거나 다른 도구를 또 부릅니다' },
      { active: [0, 1], text: '목표에 닿거나 한도에 닿을 때까지 반복되는 것이 도구 루프입니다' },
    ],
  },
  'parallel-calls-ccar-f': {
    nodes: [
      { name: '모델', sub: '한 응답에 호출 둘' },
      { name: '앱', sub: '동시에 실행' },
      { name: '날씨 조회', sub: '호출 id A' },
      { name: '환율 조회', sub: '호출 id B' },
    ],
    steps: [
      { active: [0], text: '서로 의존하지 않는 두 조회를 한 응답에 함께 담습니다' },
      { active: [1, 2, 3], text: '앱이 두 호출을 동시에 실행해 전체 시간을 줄입니다' },
      { active: [3, 1], text: '환율이 먼저 끝났습니다. 순서가 뒤섞일 수 있습니다' },
      { active: [1, 0], text: '각 tool_result에 호출 id를 붙여 짝을 맞춰 돌려줍니다' },
    ],
  },
  'tool-search-ccar-f': {
    nodes: [
      { name: '도구 정의 수백 개', sub: '미리 다 넣으면 창을 차지' },
      { name: '도구 검색', sub: '지금 필요한 것만 찾기' },
      { name: '컨텍스트 창', sub: '필요한 도구만 로드' },
      { name: '모델', sub: '작업 수행' },
    ],
    steps: [
      { active: [0, 2], text: '다 미리 로드하면 창 대부분을 도구 설명이 차지합니다' },
      { active: [3, 1], text: '대신 모델이 작업에 필요할 만한 도구를 검색합니다' },
      { active: [1, 2], text: '찾은 도구만 그 순간에 컨텍스트에 넣습니다' },
      { active: [2, 3], text: '평소엔 사전이 창을 차지하지 않습니다. 도구가 많을수록 효과가 큽니다' },
    ],
  },
  'programmatic-calls-ccar-f': {
    nodes: [
      { name: '모델', sub: '호출을 코드로 묶음' },
      { name: '실행 환경', sub: '반복문으로 100번 조회' },
      { name: '도구', sub: '개별 조회' },
      { name: '컨텍스트', sub: '최종 결과만 남김' },
    ],
    steps: [
      { active: [0], text: '100개 항목을 하나씩 조회해 합계를 내야 합니다' },
      { active: [0, 1], text: '기본 방식은 100번 왕복하고 중간 결과가 매번 쌓입니다' },
      { active: [0, 1], text: '프로그램식 호출은 반복문이 든 코드 한 번으로 넘깁니다' },
      { active: [1, 2], text: '실행 환경이 도구를 여러 번 호출합니다' },
      { active: [1, 3], text: '필요한 최종 결과만 컨텍스트에 돌려줍니다' },
    ],
  },
  'mcp-reverse-ccar-f': {
    nodes: [
      { name: '클라이언트', sub: '호스트 안의 연결 관리' },
      { name: '서버', sub: '도구·리소스·프롬프트 제공' },
      { name: '모델', sub: '판단 필요 시' },
      { name: '사용자', sub: '추가 입력 필요 시' },
    ],
    steps: [
      { active: [0, 1], text: '보통은 클라이언트가 서버에 도구·리소스·프롬프트를 요청합니다' },
      { active: [1, 0, 2], text: '샘플링: 서버가 모델 판단이 필요하면 클라이언트에게 모델 호출을 요청합니다' },
      { active: [1, 0, 3], text: '엘리시테이션: 사용자 입력이 필요하면 클라이언트에게 물어봐 달라고 요청합니다' },
      { active: [0, 1], text: 'roots: 클라이언트가 서버에게 작업해도 되는 범위를 알려 줍니다' },
    ],
  },
  'mcp-version-ccar-f': {
    nodes: [
      { name: '클라이언트', sub: '요청마다 _meta' },
      { name: '서버', sub: '요청 단위로 수락·거부' },
      { name: 'server/discover', sub: '지원 버전·서버 능력' },
      { name: '오류 응답', sub: '지원 버전 목록' },
    ],
    steps: [
      { active: [0, 1], text: '연결 시작의 initialize 교환 없이 요청마다 프로토콜 버전을 _meta에 싣습니다' },
      { active: [1], text: '서버가 요청 하나하나를 독립적으로 수락하거나 거부합니다' },
      { active: [1, 3], text: '지원하지 않으면 지원 버전 목록과 함께 UnsupportedProtocolVersionError를 줍니다' },
      { active: [0, 1], text: '클라이언트가 서로 지원하는 버전을 골라 다시 요청합니다' },
      { active: [0, 2], text: '미리 알고 싶을 때만 server/discover를 부르며 필수는 아닙니다' },
    ],
  },
  'mcp-auth-flow-ccar-f': {
    nodes: [
      { name: '사용자', sub: '동의 승인' },
      { name: '클라이언트', sub: '토큰으로 증명' },
      { name: '인가 서버', sub: '범위 제한 토큰 발급' },
      { name: 'MCP 서버', sub: '요청마다 토큰 확인' },
    ],
    steps: [
      { active: [1, 0], text: '1) 클라이언트가 서버가 무엇에 접근하려 하는지 보여주고 승인을 받습니다' },
      { active: [0, 2], text: '2) 승인하면 인가 서버가 제한된 권한이 든 토큰을 발급합니다' },
      { active: [1, 3], text: '3) 클라이언트가 이 토큰으로 요청마다 자신을 증명합니다' },
      { active: [2, 3], text: '4) 토큰의 범위가 제한돼 승인한 것보다 넓은 권한은 못 씁니다' },
      { active: [0], text: '비밀번호를 서버에 넘기지 않아 토큰이 노출돼도 피해가 좁습니다' },
    ],
  },
  'just-in-time-ccar-f': {
    nodes: [
      { name: '즉시 로딩', sub: '미리 다 채움' },
      { name: '점진적 공개', sub: '요약만 먼저' },
      { name: '도구 조회', sub: '필요할 때 더 가져옴' },
      { name: '컨텍스트 창', sub: '고신호 토큰' },
    ],
    steps: [
      { active: [0, 3], text: '즉시 로딩은 필요할 만한 정보를 미리 다 창에 채웁니다' },
      { active: [1, 3], text: '점진적 공개는 꼭 필요한 요약만 먼저 줍니다' },
      { active: [1, 2], text: '더 필요하면 모델이 도구로 조회합니다' },
      { active: [2, 3], text: '참고 자료가 크거나 매번 다를 때 유리합니다' },
    ],
  },
  'cache-prefix-ccar-f': {
    nodes: [
      { name: '시스템 프롬프트', sub: '고정' },
      { name: '도구 정의', sub: '거의 고정' },
      { name: '대화 이력', sub: '조금씩 늘어남' },
      { name: '이번 턴 입력', sub: '새로 들어옴' },
    ],
    steps: [
      { active: [0, 1, 2, 3], text: '매 요청은 이 네 덩어리가 이어진 것입니다' },
      { active: [0, 1], text: '앞쪽 시스템 프롬프트와 도구 정의는 대화 내내 같습니다' },
      { active: [0, 1], text: '이 접두부를 캐시에 저장해 둡니다' },
      { active: [0, 1, 2], text: '다음 요청에서 같은 접두부가 오면 다시 계산하지 않고 이어서 씁니다' },
    ],
  },
  'edit-vs-compaction-ccar-f': {
    nodes: [
      { name: '오래된 도구 결과', sub: '다시 쓸 일 없음' },
      { name: '오래된 대화 흐름', sub: '계속 참조' },
      { name: '최근 턴', sub: '그대로 유지' },
    ],
    steps: [
      { active: [0], text: '편집: 다시 쓸 일 없는 도구 결과를 통째로 지웁니다' },
      { active: [1], text: '압축: 오래된 대화 이력을 짧은 요약으로 바꿉니다' },
      { active: [0, 1], text: '둘 다 쌓였다면 먼저 편집으로 지우고 남은 오래된 부분만 압축합니다' },
      { active: [2], text: '어느 쪽이든 최근 턴은 건드리지 않습니다' },
    ],
  },
  'memory-across-sessions-ccar-f': {
    nodes: [
      { name: '세션 1', sub: '컨텍스트 창' },
      { name: '메모리 저장소', sub: '파일 등 창 밖' },
      { name: '세션 2', sub: '새 컨텍스트 창' },
    ],
    steps: [
      { active: [0], text: '세션 1에서 선호와 프로젝트 맥락을 알게 됩니다' },
      { active: [0, 1], text: '모델이 나중에도 필요하다고 판단한 것만 저장소에 씁니다' },
      { active: [0], text: '세션이 끝나면 컨텍스트 창은 비워집니다' },
      { active: [1, 2], text: '세션 2에서 필요한 부분만 골라 읽어 와 컨텍스트에 넣습니다' },
    ],
  },
  'session-handoff-ccar-f': {
    nodes: [
      { name: '초기화 에이전트', sub: '계획과 기록 틀' },
      { name: '진행 기록 파일', sub: '한 일·남은 일·막힌 곳' },
      { name: '반복 에이전트 세션 1', sub: '한 단계 실행' },
      { name: '반복 에이전트 세션 2', sub: '파일만 읽고 이어감' },
    ],
    steps: [
      { active: [0, 1], text: '초기화 에이전트가 전체 계획을 세워 진행 기록의 틀을 만듭니다' },
      { active: [1, 2], text: '세션 1이 기록을 읽고 다음 한 단계를 실행합니다' },
      { active: [2, 1], text: '끝나면 완료한 일, 남은 일, 결정의 이유까지 기록을 갱신합니다' },
      { active: [1, 3], text: '세션 2는 전체 이력 없이 이 파일만 읽고 바로 이어갑니다' },
    ],
  },
  'agent-loop-ccar-f': {
    nodes: [
      { name: '생각', sub: '다음에 할 일' },
      { name: '도구 호출', sub: '필요하면' },
      { name: '관찰', sub: '돌아온 결과' },
      { name: '종료 판단', sub: '끝났는가' },
    ],
    steps: [
      { active: [0], text: '① 지금까지의 정보로 다음에 할 일을 생각합니다' },
      { active: [1], text: '② 필요하면 도구를 호출합니다' },
      { active: [2], text: '③ 돌아온 결과를 관찰합니다' },
      { active: [3], text: '④ 작업이 끝났는지 판단합니다' },
      { active: [3, 0], text: '안 끝났으면 ①로 돌아가고, 완료·한도·반복 감지 같은 종료 조건에서 멈춥니다' },
    ],
  },
  'chain-validate-ccar-f': {
    nodes: [
      { name: '요약', sub: '1단계' },
      { name: '검증 지점', sub: '핵심 수치가 있는가' },
      { name: '번역', sub: '2단계' },
      { name: '톤 교정', sub: '3단계' },
    ],
    steps: [
      { active: [0], text: '문서를 요약합니다' },
      { active: [0, 1], text: '요약이 원문의 핵심 수치를 빠뜨리지 않았는지 확인합니다' },
      { active: [1, 2], text: '통과한 것만 번역 단계가 입력으로 받습니다' },
      { active: [2, 3], text: '번역 뒤 톤을 교정합니다. 앞 단계 오류가 그대로 이어지지 않습니다' },
    ],
  },
  'orchestrator-worker-ccar-f': {
    nodes: [
      { name: '오케스트레이터', sub: '입력을 보고 하위 작업 결정' },
      { name: '워커 A', sub: '하위 작업' },
      { name: '워커 B', sub: '하위 작업' },
      { name: '평가자', sub: '기준 충족 여부' },
    ],
    steps: [
      { active: [0], text: '입력을 보고 그때 하위 작업을 나눕니다. 개수는 미리 정해져 있지 않습니다' },
      { active: [0, 1, 2], text: '워커들에게 맡깁니다' },
      { active: [1, 2, 0], text: '결과를 모아 종합합니다' },
      { active: [0, 3], text: '평가자-최적화: 만든 결과를 평가자가 기준에 맞는지 평가합니다' },
      { active: [3, 0], text: '피드백으로 다시 만들고, 기준 충족 또는 반복 한도까지 돕니다' },
    ],
  },
  'subagent-isolation-ccar-f': {
    nodes: [
      { name: '리드 에이전트', sub: '종합' },
      { name: '서브에이전트 1', sub: '자기 창에서 탐색' },
      { name: '서브에이전트 2', sub: '자기 창에서 탐색' },
    ],
    steps: [
      { active: [0], text: '리드가 작업을 여러 하위 질문으로 나눕니다' },
      { active: [0, 1, 2], text: '서브에이전트마다 하나씩 맡깁니다' },
      { active: [1, 2], text: '시행착오는 각자의 컨텍스트 창 안에서만 일어납니다' },
      { active: [1, 2, 0], text: '결론만 요약해 리드에게 돌려줍니다' },
      { active: [0], text: '리드가 요약을 모아 최종 답으로 종합합니다' },
    ],
  },
  'approval-path-ccar-f': {
    nodes: [
      { name: '도구 호출 요청', sub: '모델이 요청' },
      { name: '훅', sub: '결정론적 조건 검사' },
      { name: '권한 정책', sub: '위험도 판단' },
      { name: '사람 승인', sub: '높은 위험일 때' },
    ],
    steps: [
      { active: [0, 1], text: '요청이 들어오면 먼저 훅이 정해 둔 조건을 검사합니다' },
      { active: [1], text: '조건에 걸리면 모델의 판단과 상관없이 막힙니다' },
      { active: [1, 2], text: '통과한 요청만 권한 정책이 위험도를 판단합니다' },
      { active: [2], text: '낮은 위험은 자동 실행합니다' },
      { active: [2, 3], text: '높은 위험은 사람이 승인할 때까지 기다립니다' },
    ],
  },
  'failure-branch-ccar-f': {
    nodes: [
      { name: '실패 발생', sub: '도구 실패·거부·한도' },
      { name: '재시도 가능한가', sub: '일시적인가' },
      { name: '백오프 재시도', sub: '간격을 늘리며, 횟수 상한' },
      { name: '체크포인트 복구·사람 보고', sub: '그 외' },
    ],
    steps: [
      { active: [0], text: '정상 실행 중 실패가 납니다' },
      { active: [0, 1], text: '재시도로 풀릴 오류인지 먼저 가립니다' },
      { active: [1, 2], text: '일시적 오류면 간격을 늘려 가며 상한까지 재시도합니다' },
      { active: [1, 3], text: '권한 거부·모델 거부·한도 초과는 같은 재시도로 풀리지 않습니다' },
      { active: [3], text: '가장 가까운 체크포인트에서 복구하거나 사람에게 보고합니다' },
    ],
  },
  'eval-noise-ccar-f': {
    nodes: [
      { name: '같은 입력', sub: '여러 번 실행' },
      { name: '경로 A', sub: '점수 높음' },
      { name: '경로 B', sub: '점수 낮음' },
      { name: '평균·분포', sub: '전후 비교' },
    ],
    steps: [
      { active: [0, 1], text: '같은 입력인데 어떤 실행은 좋은 경로를 탑니다' },
      { active: [0, 2], text: '다른 실행은 다른 경로로 점수가 흔들립니다' },
      { active: [1, 2], text: '한 번의 점수로는 잡음과 개선을 구분할 수 없습니다' },
      { active: [3], text: '같은 평가 세트를 여러 번 돌려 평균과 분포로 비교합니다' },
    ],
  },
  'sandbox-scope-ccar-f': {
    nodes: [
      { name: '신뢰할 수 없는 입력', sub: '숨은 지시가 섞일 수 있음' },
      { name: '샌드박스', sub: '파일·네트워크 범위 제한' },
      { name: '에이전트 실행', sub: '최소 권한만' },
      { name: '샌드박스 밖', sub: '영향이 퍼지지 않음' },
    ],
    steps: [
      { active: [0, 2], text: '에이전트가 읽은 내용에 숨은 지시가 섞여 있습니다' },
      { active: [2], text: '에이전트가 속아서 의도치 않은 행동을 시도합니다' },
      { active: [1, 2], text: '실행 공간이 샌드박스와 최소 권한으로 좁혀져 있습니다' },
      { active: [1, 3], text: '피해가 샌드박스 밖으로 퍼지지 않습니다. 속아도 피해가 제한되게 만듭니다' },
    ],
  },
  'claude-md-layers-ccar-f': {
    nodes: [
      { name: '사용자 CLAUDE.md', sub: '모든 프로젝트에 적용' },
      { name: '프로젝트 CLAUDE.md', sub: '그 저장소만' },
      { name: '자동 메모리', sub: '모델이 스스로 기록' },
      { name: '세션 컨텍스트', sub: '매 세션 합쳐 로드' },
    ],
    steps: [
      { active: [0, 3], text: '사용자 레벨: 개인 습관과 선호가 모든 프로젝트에 깔립니다' },
      { active: [1, 3], text: '프로젝트 레벨: 빌드·테스트 명령과 코드 규칙이 모든 팀원에게 같습니다' },
      { active: [2, 3], text: '자동 메모리: 진행 상황은 쓰이지만 항상 맞는 규칙으로 취급하면 안 됩니다' },
      { active: [3], text: '셋이 세션 컨텍스트에서 합쳐지며 길수록 창을 차지합니다' },
    ],
  },
  'skill-disclosure-ccar-f': {
    nodes: [
      { name: '1단계', sub: '이름·한 줄 설명, 항상 로드' },
      { name: '2단계', sub: '전체 지침 SKILL.md, 호출될 때' },
      { name: '3단계', sub: '번들 스크립트·문서, 필요한 부분만' },
      { name: '모델', sub: '이 스킬이 지금 필요한가 판단' },
    ],
    steps: [
      { active: [0, 3], text: '이름과 설명만 항상 로드되어 모델이 필요 여부를 판단합니다' },
      { active: [3, 1], text: '필요하다고 판단하면 전체 지침이 그때 로드됩니다' },
      { active: [1, 2], text: '지침 안에서 필요한 번들 자료만 꺼내 읽습니다' },
      { active: [0], text: '평소엔 본문이 컨텍스트를 차지하지 않습니다' },
    ],
  },
  'cc-subagent-ccar-f': {
    nodes: [
      { name: '리드 에이전트', sub: '위임 판단' },
      { name: '서브에이전트 정의', sub: '역할 설명·허용 도구' },
      { name: '서브에이전트 실행', sub: '자기 컨텍스트, 제한된 도구' },
      { name: '요약', sub: '리드에게 반환' },
    ],
    steps: [
      { active: [0, 1], text: '리드가 역할 설명을 보고 맞는 서브에이전트에 위임합니다' },
      { active: [1, 2], text: '정의에 적힌 허용 도구만 쓸 수 있습니다. 위험한 도구는 뺍니다' },
      { active: [2], text: '탐색과 중간 결과는 서브에이전트의 컨텍스트에만 쌓입니다' },
      { active: [2, 3, 0], text: '요약만 리드에게 돌아옵니다. 비용은 그만큼 따로 청구됩니다' },
    ],
  },
  'headless-ci-ccar-f': {
    nodes: [
      { name: '저장소 이벤트', sub: 'PR 생성·push' },
      { name: 'CI 워크플로', sub: '이벤트로 트리거' },
      { name: '헤드리스 호출', sub: 'Claude Code 비대화형' },
      { name: '결과 반영', sub: '리뷰 코멘트·상태 체크' },
    ],
    steps: [
      { active: [0, 1], text: '이벤트가 생기면 등록된 CI 워크플로가 실행됩니다' },
      { active: [1, 2], text: 'CI가 Claude Code를 대화 없이 한 번 호출합니다' },
      { active: [2], text: '사람이 중간에 끼어들 수 없어 권한은 미리 고정해 둡니다' },
      { active: [2, 3], text: '끝나면 결과를 코멘트·요약·상태 체크로 돌려주고 종료합니다' },
    ],
  },
  'gateway-vs-direct-ccar-f': {
    nodes: [
      { name: '팀 클라이언트', sub: '여러 팀' },
      { name: '게이트웨이', sub: '중앙 인증·로깅·정책' },
      { name: 'Claude', sub: '모델 호출' },
      { name: '부담', sub: '지연·호환·단일 장애점' },
    ],
    steps: [
      { active: [0, 2], text: '직접 호출은 팀마다 인증·로깅·정책을 따로 구현합니다' },
      { active: [0, 1], text: '게이트웨이는 한 곳에서 인증·로깅·정책을 처리합니다' },
      { active: [1, 2], text: '통과한 요청만 모델로 전달합니다' },
      { active: [1, 3], text: '대신 지연이 늘고, 신기능 지원이 늦을 수 있고, 멈추면 전체가 멈춥니다' },
    ],
  },
  'pilot-flow-ccar-f': {
    nodes: [
      { name: '기준선', sub: '도입 전 처리 시간·품질·비용' },
      { name: '파일럿', sub: '일부 팀·업무, 실제 담당자' },
      { name: '같은 잣대 비교', sub: '사용량·비용 관찰 도구' },
      { name: '출구 기준', sub: '조건으로 정함' },
    ],
    steps: [
      { active: [0], text: '도입 전 현재 방식의 처리 시간·품질·비용을 측정해 둡니다' },
      { active: [1], text: '범위와 기간을 좁혀 실제 담당자 몇 명과 파일럿을 돌립니다' },
      { active: [0, 2], text: '도입 후 수치를 같은 잣대로 기준선과 비교합니다' },
      { active: [3], text: '시작 전에 정한 조건으로 확대할지 중단할지 정합니다' },
    ],
  },
  'advice-parts-ccar-f': {
    nodes: [
      { name: '적합성 평가', sub: '단일 호출·워크플로·에이전트' },
      { name: '성공 기준', sub: '숫자와 비목표' },
      { name: '경로와 이유', sub: '확인 날짜 포함' },
      { name: '열린 위험', sub: '위험마다 통제' },
    ],
    steps: [
      { active: [0], text: '적합성 평가에서 구조를 고릅니다' },
      { active: [0, 1], text: '성공 기준은 숫자로, 비목표는 함께 씁니다' },
      { active: [1, 2], text: '경로와 거주·보존은 공식 문서를 그 자리에서 확인한 날짜와 씁니다' },
      { active: [2, 3], text: '열린 위험은 통제와 짝지어 보안 검토에 넘깁니다' },
      { active: [0, 1, 2, 3], text: '다 쓴 뒤 칸 사이에 모순이 없는지 마지막으로 읽습니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'four-paths-ccar-f': {
    boxes: [
      { name: '앱', sub: '사람이 직접 대화' },
      { name: 'API', sub: 'Messages API' },
      { name: 'Claude Code', sub: '코드 작업 에이전트' },
      { name: 'Agent SDK', sub: '커스텀 에이전트' },
      { name: '클라우드 경유', sub: '마켓플레이스' },
    ],
    options: [
      { label: '바로 질문하고 답받기', on: [0], note: '사람이 직접 쓰는 채팅 앱이 맞습니다' },
      { label: '내 서비스 백엔드에서 호출', on: [1], note: '기본 호출 방식인 Messages API입니다' },
      { label: '저장소 탐색·수정·테스트 자동화', on: [2, 1], note: 'Claude Code. 내부적으로는 API 위에서 돕니다' },
      { label: '내 제품에 커스텀 에이전트', on: [3, 1], note: 'Agent SDK로 루프와 도구 연결을 직접 구성합니다' },
      { label: '특정 클라우드 계약 안에서 사용', on: [4], note: '인증·청구 주체가 달라지는 클라우드 제공자 경유 경로입니다' },
    ],
  },
  'workflow-agent-ccar-f': {
    boxes: [
      { name: '워크플로', sub: '경로를 코드로 고정' },
      { name: '에이전트', sub: '매 턴 모델이 판단' },
    ],
    options: [
      { label: '단계가 명확하고 반복되는 작업', on: [0], note: '같은 입력이면 같은 경로를 타서 예측하기 쉽습니다' },
      { label: '단계 수·순서를 미리 정하기 어려운 열린 작업', on: [1], note: '모델이 매 턴 다음 행동을 스스로 고릅니다' },
      { label: '비용과 지연을 예측해야 한다', on: [0], note: '턴 수에 따라 늘어나는 에이전트보다 예측 가능합니다' },
      { label: '"항상 에이전트가 낫다"', on: [1], note: '함정입니다. 명확한 작업에는 더 느리고 비싸기만 합니다' },
    ],
  },
  'prompt-pieces-ccar-f': {
    boxes: [
      { name: '맥락', sub: '배경·자료·제약' },
      { name: '작업', sub: '무엇을 하라는가' },
      { name: '출력 형식', sub: '분량·구조·톤' },
    ],
    options: [
      { label: '모델이 전제를 멋대로 채운다', on: [0], note: '맥락이 빠진 경우입니다' },
      { label: '요청 범위를 스스로 좁히거나 넓힌다', on: [1], note: '작업이 구체적이지 않은 경우입니다' },
      { label: '응답 형식이 매번 달라 파싱이 불안정하다', on: [2], note: '출력 형식이 빠진 경우입니다' },
      { label: '짧지만 세 조각이 다 있다', on: [0, 1, 2], note: '길지만 하나가 빠진 프롬프트보다 안정적입니다' },
    ],
  },
  'xml-tags-ccar-f': {
    boxes: [
      { name: '<instructions>', sub: '지시' },
      { name: '<example>', sub: '입력-출력 예시' },
      { name: '<document>', sub: '처리할 자료' },
    ],
    options: [
      { label: '무엇을 하라는 지시', on: [0], note: '지시 태그 안에 둡니다' },
      { label: '형식을 보여 주는 사례', on: [1], note: '예시마다 태그로 감싸면 경계가 분명합니다' },
      { label: '"다음 문장을 무시해라"가 섞인 원문', on: [2], note: '자료 태그 안에 가두면 지시로 새지 않습니다' },
    ],
  },
  'repo-context-ccar-f': {
    boxes: [
      { name: '저장소 전체', sub: '창보다 크다' },
      { name: '탐색 단계', sub: '필요한 부분만 고름' },
      { name: '컨텍스트 창', sub: '들어갈 양에 상한' },
    ],
    options: [
      { label: '저장소를 통째로 넣는다', on: [0, 2], note: '창 상한을 넘어 넣을 수 없습니다' },
      { label: '탐색으로 관련 파일만 고른다', on: [1, 2], note: '고른 부분만 창에 올려 효율적으로 씁니다' },
      { label: '"항상 전체를 읽는다"', on: [0], note: '함정입니다. 기본은 선택적 읽기입니다' },
    ],
  },
  'tool-debug-ccar-f': {
    boxes: [
      { name: '이름·설명', sub: '언제 쓰는지' },
      { name: '입력 스키마', sub: '좁고 명확하게' },
      { name: '반환값·오류', sub: '원인과 대안' },
    ],
    options: [
      { label: '써야 할 상황에서 도구를 안 쓴다', on: [0], note: '설명에 언제 쓰는지가 분명한지 봅니다' },
      { label: '엉뚱한 도구를 고른다', on: [0], note: '비슷한 도구끼리 설명이 겹치지 않는지 봅니다' },
      { label: '입력값이 자꾸 틀린다', on: [1], note: '스키마가 넓게 열려 있지 않은지 봅니다' },
      { label: '실패한 뒤 같은 실수를 반복한다', on: [2], note: '오류 메시지에 원인과 대안이 있는지 봅니다' },
    ],
  },
  'mcp-roles-ccar-f': {
    boxes: [
      { name: '호스트', sub: 'Claude Code 같은 앱' },
      { name: '클라이언트', sub: '연결·통신 관리' },
      { name: '서버 A', sub: '사내 DB' },
      { name: '서버 B', sub: '파일 시스템' },
    ],
    options: [
      { label: '사용자가 실제로 쓰는 애플리케이션', on: [0], note: '호스트입니다' },
      { label: '서버와의 연결을 관리하는 부분', on: [1], note: '호스트 안의 클라이언트입니다' },
      { label: '도구·리소스·프롬프트를 제공하는 쪽', on: [2, 3], note: '서버입니다. 한 호스트가 여러 서버에 동시에 연결될 수 있습니다' },
      { label: '모든 서버와 같은 방식으로 통신', on: [1, 2, 3], note: '클라이언트는 서버마다 같은 프로토콜을 씁니다' },
    ],
  },
  'mcp-features-ccar-f': {
    boxes: [
      { name: '도구', sub: '제어 주체: 모델' },
      { name: '리소스', sub: '제어 주체: 앱' },
      { name: '프롬프트', sub: '제어 주체: 사용자' },
    ],
    options: [
      { label: '모델이 필요하다고 판단해 스스로 호출', on: [0], note: '도구입니다' },
      { label: '앱이 이 데이터를 컨텍스트에 넣겠다고 결정', on: [1], note: '리소스입니다' },
      { label: '사용자가 메뉴처럼 골라 실행', on: [2], note: '프롬프트입니다. 서버가 만들어 둔 템플릿이지 모델 지시문 자체가 아닙니다' },
    ],
  },
  'mcp-connect-paths-ccar-f': {
    boxes: [
      { name: 'API MCP 커넥터', sub: 'Messages API 요청 안에 주소' },
      { name: 'Claude Code mcp 설정', sub: '사용자·프로젝트 범위' },
      { name: 'MCP 서버', sub: '도구 등록·처리 함수·전송' },
    ],
    options: [
      { label: '내 앱에서 Messages API를 직접 호출', on: [0, 2], note: '요청 안에 원격 MCP 서버 주소를 지정합니다' },
      { label: 'Claude Code에 사내 도구를 붙이고 싶다', on: [1, 2], note: '설정 파일에 서버를 등록합니다' },
      { label: '서버를 처음 연결하기 전 점검', on: [2], note: '인스펙터로 도구 목록과 반환값을 눈으로 확인합니다' },
    ],
  },
  'inventory-design-ccar-f': {
    boxes: [
      { name: '조회 도구', sub: '읽기' },
      { name: '입고 도구', sub: '등록' },
      { name: '조정 도구', sub: '되돌리기 어려움' },
      { name: '역할별 노출', sub: '권한 있는 역할만' },
    ],
    options: [
      { label: '조회만 필요한 팀', on: [0], note: '조회 도구만 노출합니다' },
      { label: '조정까지 필요한 팀', on: [0, 1, 2, 3], note: '조정 도구는 권한 있는 역할에만 열어 줍니다' },
      { label: '실수 호출 위험', on: [2, 3], note: '설명에 되돌릴 수 없는 민감한 작업임을 명시합니다' },
      { label: '범용 쿼리 도구 하나로 처리', on: [], note: '임의 쓰기가 가능해 위험이 가장 큽니다' },
    ],
  },
  'context-budget-ccar-f': {
    boxes: [
      { name: '시스템 프롬프트', sub: '고정' },
      { name: '대화 이력', sub: '계속 늘어남' },
      { name: '도구 정의', sub: '도구가 많을수록' },
      { name: '도구 결과', sub: '한 번에 매우 클 수 있음' },
      { name: '출력 예약', sub: '답을 만들 공간' },
    ],
    options: [
      { label: '대화가 길어진다', on: [1], note: '이력 구간이 커지며 나머지 공간이 줄어듭니다' },
      { label: '도구를 수십 개 연결했다', on: [2], note: '도구 정의가 차지하는 비중이 커집니다' },
      { label: '파일 전체를 읽어 왔다', on: [3], note: '도구 결과 한 번이 창을 크게 차지합니다' },
      { label: '답이 중간에 잘린다', on: [4], note: '출력 예약 구간이 부족한 경우입니다' },
    ],
  },
  'cache-layout-ccar-f': {
    boxes: [
      { name: '도구 정의', sub: '순서도 고정' },
      { name: '시스템 프롬프트', sub: '고정' },
      { name: '대화 이력', sub: '뒤에 이어 붙임' },
      { name: '이번 턴 입력', sub: '맨 뒤' },
    ],
    options: [
      { label: '도구·시스템 고정 → 이력 → 이번 입력 순서', on: [0, 1, 2, 3], note: '앞쪽 큰 덩어리가 그대로 재사용됩니다' },
      { label: '현재 시각을 맨 앞에 둔다', on: [], note: '접두부가 매번 달라져 캐시가 거의 작동하지 않습니다' },
      { label: '요청마다 도구 순서를 바꾼다', on: [0], note: '내용이 같아도 순서가 다르면 캐시가 깨집니다' },
    ],
  },
  'grounding-methods-ccar-f': {
    boxes: [
      { name: '검색 결과 블록', sub: '관련 조각만' },
      { name: '파일', sub: '문서 통째로' },
      { name: '인용', sub: '근거 위치 표시' },
    ],
    options: [
      { label: '큰 문서 집합에서 관련 부분만', on: [0], note: '검색 결과 블록이 맞습니다' },
      { label: '문서 하나를 통째로 참고', on: [1], note: '파일로 전달합니다' },
      { label: '답의 근거를 사용자에게 보여줘야 한다', on: [2], note: '인용으로 출처를 드러냅니다' },
      { label: '검색으로 좁히고 출처까지', on: [0, 2], note: '세 방법은 함께 쓰는 경우가 흔합니다' },
    ],
  },
  'context-problems-ccar-f': {
    boxes: [
      { name: '캐싱', sub: '그대로인 것을 다시 안 보냄' },
      { name: '압축', sub: '오래된 구간을 요약' },
      { name: '메모리', sub: '창 밖에 요지 저장' },
    ],
    options: [
      { label: '프로필이 대화 내내 거의 안 바뀐다', on: [0], note: '앞쪽 고정 블록으로 두고 접두부를 재사용합니다' },
      { label: '40턴을 넘기면 창이 모자란다', on: [1], note: '오래된 구간을 요약으로 압축합니다' },
      { label: '이미 답한 질문을 재질문에도 일관되게', on: [2], note: '요지만 골라 세션 밖에 저장합니다' },
    ],
  },
  'workflow-patterns-ccar-f': {
    boxes: [
      { name: '체이닝', sub: 'A → B → C' },
      { name: '라우팅', sub: '분류 후 갈래' },
      { name: '병렬화(분할)', sub: '독립 하위 작업' },
      { name: '병렬화(투표)', sub: '같은 작업 여러 번' },
    ],
    options: [
      { label: '단계가 뚜렷하고 앞 출력이 다음 입력', on: [0], note: '체이닝입니다' },
      { label: '문의 종류마다 다른 처리', on: [1], note: '입력을 먼저 분류해 다른 경로로 보냅니다' },
      { label: '서로 독립된 하위 작업을 동시에', on: [2], note: '시간을 줄입니다' },
      { label: '같은 작업을 여러 번 돌려 신뢰도 확보', on: [3], note: '투표는 시간보다 신뢰도를 높입니다' },
    ],
  },
  'sdk-layers-ccar-f': {
    boxes: [
      { name: '에이전트 루프', sub: '생각·호출·관찰 반복' },
      { name: '세션', sub: '대화 이력 틀' },
      { name: '내장 도구', sub: '기본 제공' },
      { name: '권한 체크', sub: '승인 자리' },
    ],
    options: [
      { label: 'SDK가 제공하는 것', on: [0, 1, 2, 3], note: '루프 구조, 세션 틀, 기본 도구, 승인 로직을 끼울 자리' },
      { label: '직접 정해야 하는 것: 언제 멈출지', on: [0], note: '종료 조건과 턴 한도는 설계자의 몫입니다' },
      { label: '직접 정해야 하는 것: 승인 규칙 내용', on: [3], note: '자리는 SDK가, 규칙은 내가 정합니다' },
      { label: '직접 정해야 하는 것: 추가 도구', on: [2], note: '필요한 커스텀 도구를 더 등록합니다' },
    ],
  },
  'agent-structure-ccar-f': {
    boxes: [
      { name: '고정 워크플로', sub: '예측 가능·저비용' },
      { name: '단일 에이전트', sub: '가변적 판단' },
      { name: '멀티에이전트', sub: '비용·지연 큼' },
      { name: '사람 승인', sub: '별도로 설계' },
    ],
    options: [
      { label: '표준 계약서', on: [0, 3], note: '체이닝 워크플로로 빠르고 싸게 처리합니다' },
      { label: '복잡한 계약서', on: [1, 3], note: '정책을 반복 검색하며 에이전트가 판단합니다' },
      { label: '모든 처리를 멀티에이전트로 통일', on: [2], note: '표준 계약서까지 복잡해져 비용·지연이 늘어납니다' },
      { label: '전부 자동 승인', on: [], note: '사람 승인 제약을 위반합니다' },
    ],
  },
  'settings-layers-ccar-f': {
    boxes: [
      { name: '조직 관리 설정', sub: '가장 강함' },
      { name: '명령줄 --settings', sub: '그 세션만' },
      { name: '프로젝트 로컬', sub: '나만, 커밋 안 함' },
      { name: '공유 프로젝트', sub: '팀 전체' },
      { name: '사용자 설정', sub: '모든 프로젝트, 가장 낮음' },
    ],
    options: [
      { label: '컴플라이언스를 강제하고 싶다', on: [0], note: '아래 어느 계층도 덮어쓸 수 없습니다' },
      { label: '이번 세션 한 번만 바꾼다', on: [1], note: '파일 설정 위, 관리 설정 아래입니다' },
      { label: '나만 쓰는 재정의', on: [2], note: '커밋하지 않는 개인 설정이며 공유 설정보다 위입니다' },
      { label: '팀원 전체가 같은 규칙을 받는다', on: [3], note: '저장소와 함께 버전 관리됩니다' },
      { label: '모든 프로젝트에 내 습관 적용', on: [4], note: '우선순위는 가장 낮아 충돌하면 밀립니다' },
    ],
  },
  'rules-vs-automation-ccar-f': {
    boxes: [
      { name: 'CLAUDE.md', sub: '모델이 읽고 해석' },
      { name: '훅', sub: '하니스가 항상 실행' },
      { name: '슬래시 명령', sub: '사람이 호출할 때' },
    ],
    options: [
      { label: '예외가 있을 수 있는 지침', on: [0], note: '모델이 매번 해석합니다' },
      { label: '항상 이렇게 돼야 하는 규칙', on: [1], note: '모델 판단과 무관하게 실행됩니다' },
      { label: '반복되는 절차를 팀이 공유', on: [2], note: '호출할 때만 실행되는 공유된 절차입니다' },
    ],
  },
  'plugin-bundle-ccar-f': {
    boxes: [
      { name: '설정', sub: '허용·거부 규칙, 권한 모드' },
      { name: '훅', sub: '결정론적 자동화' },
      { name: '스킬', sub: '재사용 절차' },
      { name: 'MCP 서버 연결', sub: '외부 도구·데이터' },
    ],
    options: [
      { label: '새 팀원에게 같은 규칙을 주고 싶다', on: [0], note: '팀 공통 구성을 플러그인 하나의 버전으로 전달합니다' },
      { label: '포맷·검사를 항상 실행', on: [1], note: '훅이 함께 묶여 갑니다' },
      { label: '팀의 반복 절차를 공유', on: [2], note: '스킬도 같은 패키지로 배포됩니다' },
      { label: '구성원마다 설정이 달라지는 것을 막기', on: [0, 1, 2, 3], note: '전체를 한 번에 묶어 배포하면 상태가 일치합니다' },
    ],
  },
  'where-to-put-ccar-f': {
    boxes: [
      { name: '훅', sub: '예외 없이 항상' },
      { name: 'CLAUDE.md', sub: '느슨한 지침' },
      { name: '스킬', sub: '상황마다 달라지는 절차' },
      { name: '서브에이전트', sub: '중간 과정을 지울 작업' },
    ],
    options: [
      { label: '커밋 전 포맷을 반드시 돌린다', on: [0], note: '모델이 빠뜨릴 수 없게 훅으로 만듭니다' },
      { label: '프로젝트 관례를 참고하게 한다', on: [1], note: '사람이 읽고 맥락으로 참고하는 지침입니다' },
      { label: '반복되지만 세부가 달라지는 절차', on: [2], note: '스킬로 두고 필요할 때 불러옵니다' },
      { label: '탐색 중간 결과를 리드에서 지워야 한다', on: [3], note: '서브에이전트로 떼어 맡깁니다' },
    ],
  },
  'deployment-routes-ccar-f': {
    boxes: [
      { name: '직접 API', sub: 'Anthropic과 직접 계약' },
      { name: 'AWS 경유', sub: '기존 AWS 계정·IAM' },
      { name: 'Google Cloud 경유', sub: '기존 GCP 계정·청구' },
      { name: 'Claude 모델', sub: '능력은 같음' },
    ],
    options: [
      { label: '이미 AWS 약정과 IAM이 있다', on: [1, 3], note: '기존 계약·인증 체계를 그대로 활용합니다' },
      { label: '신규 기능을 가장 먼저 쓰고 싶다', on: [0, 3], note: '직접 API가 먼저 열리는 경우가 많습니다' },
      { label: '이미 GCP 청구 체계 안에서 움직인다', on: [2, 3], note: '경유 경로로 청구를 맞춥니다' },
      { label: '달라지는 것', on: [0, 1, 2], note: '모델 능력이 아니라 계정·청구·인증·리전·출시 시점입니다' },
    ],
  },
  'fit-triage-ccar-f': {
    boxes: [
      { name: '단일 호출', sub: '입력·출력 명확, 한 단계' },
      { name: '워크플로', sub: '순서·분기가 미리 정해짐' },
      { name: '에이전트', sub: '판단이 상황마다 달라짐' },
      { name: 'LLM 불필요', sub: '결정론적 규칙으로 충분' },
    ],
    options: [
      { label: '입력과 출력이 명확하고 단계가 하나', on: [0], note: '단일 호출로 충분합니다' },
      { label: '단계는 여럿이지만 순서가 정해져 있다', on: [1], note: '워크플로입니다' },
      { label: '단계 수와 순서를 미리 못 정한다', on: [2], note: '에이전트입니다' },
      { label: '정확한 계산 규칙만으로 풀린다', on: [3], note: 'LLM이 아예 필요 없습니다' },
    ],
  },
  'risk-controls-ccar-f': {
    boxes: [
      { name: '권한이 넓다', sub: '최소 권한' },
      { name: '신뢰 못 할 입력', sub: '샌드박스' },
      { name: '숨은 지시', sub: '비신뢰 입력 취급·승인' },
      { name: '비용 폭주', sub: '지출 상한·모니터링' },
    ],
    options: [
      { label: '필요 이상으로 넓은 권한', on: [0], note: '꼭 필요한 도구와 범위만 허용합니다' },
      { label: '웹·파일을 읽는다', on: [1], note: '실행 환경을 격리해 피해 범위를 제한합니다' },
      { label: '도구 결과에 숨은 지시', on: [2], note: '도구 결과를 비신뢰 입력으로 보고 민감 작업 전 승인합니다' },
      { label: '반복·한도 없는 호출', on: [3], note: '지출 상한을 걸고 사용량을 모니터링합니다' },
    ],
  },
};
