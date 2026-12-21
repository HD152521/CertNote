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
};
