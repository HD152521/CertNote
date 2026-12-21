import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-aif-c01' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "ai-nesting-aif-c01": {
    nodes: [
      { name: "AI", sub: "지능적 행동을 흉내 내는 모든 기술" },
      { name: "머신러닝", sub: "데이터에서 규칙을 학습" },
      { name: "딥러닝", sub: "여러 층의 신경망" },
      { name: "생성형 AI", sub: "새 콘텐츠를 만듦" },
    ],
    steps: [
      { active: [0], text: "가장 바깥 원이 AI입니다. 사람이 규칙을 적은 시스템도 여기에 들어갑니다" },
      { active: [1], text: "그 안의 머신러닝은 규칙을 데이터에서 배웁니다" },
      { active: [2], text: "그 안의 딥러닝은 신경망을 여러 층으로 쌓습니다" },
      { active: [3], text: "생성형 AI는 딥러닝 원 안에서 자라난 응용입니다" },
    ],
  },
  "rl-loop-aif-c01": {
    nodes: [
      { name: "에이전트", sub: "행동하며 배우는 주체" },
      { name: "행동", sub: "지금 고른 선택" },
      { name: "환경", sub: "에이전트가 만나는 세계" },
      { name: "보상과 다음 상태", sub: "행동의 점수" },
    ],
    steps: [
      { active: [0, 2], text: "에이전트가 지금 상태를 관찰합니다. 로봇 청소기 앞에 벽이 있습니다" },
      { active: [0, 1], text: "행동 하나를 고릅니다. 왼쪽으로 돕니다" },
      { active: [2, 3], text: "환경이 보상과 다음 상태를 돌려줍니다. 안 부딪히면 +1, 부딪히면 -5" },
      { active: [0, 3], text: "보상이 컸던 행동을 더 자주 고르도록 정책을 고치고 처음부터 반복합니다" },
    ],
  },
  "ml-fit-aif-c01": {
    nodes: [
      { name: "규칙을 적기 쉬운가", sub: "쉬우면 전통적 프로그래밍" },
      { name: "데이터가 충분한가", sub: "없으면 데이터부터" },
      { name: "오류를 감당할 수 있는가", sub: "아니면 신중히 검토" },
      { name: "ML 적합", sub: "머신러닝을 검토" },
    ],
    steps: [
      { active: [0], text: "먼저 규칙을 사람이 쉽고 명확하게 적을 수 있는지 봅니다. 예라면 코드로 끝냅니다" },
      { active: [1], text: "아니라면 학습에 쓸 데이터가 충분한지 봅니다" },
      { active: [2], text: "데이터가 있어도 틀린 답을 감당할 수 있어야 합니다" },
      { active: [3], text: "모두 통과하면 머신러닝이 좋은 후보입니다" },
    ],
  },
  "four-questions-aif-c01": {
    nodes: [
      { name: "① 규칙", sub: "누가 만들었나" },
      { name: "② 재료", sub: "무엇으로 배우나" },
      { name: "③ 답의 모양", sub: "범주인가 숫자인가" },
      { name: "④ 점수", sub: "학습과 테스트" },
    ],
    steps: [
      { active: [0], text: "사람이 조건을 직접 적었다면 규칙 기반이고, 머신러닝이 아닙니다" },
      { active: [1], text: "데이터에서 배운다면 레이블이 있는지, 보상을 받는지를 봅니다" },
      { active: [2], text: "레이블이 있으면 답이 범주인지 숫자인지로 분류와 회귀를 가릅니다" },
      { active: [3], text: "학습과 테스트 점수를 나란히 놓고 과적합인지 과소적합인지 봅니다" },
    ],
  },
  "lifecycle-aif-c01": {
    nodes: [
      { name: "수집", sub: "원시 데이터" },
      { name: "준비", sub: "정제와 변환" },
      { name: "학습", sub: "패턴 찾기" },
      { name: "평가", sub: "처음 보는 데이터" },
      { name: "배포", sub: "운영에 올림" },
      { name: "모니터링", sub: "성능 감시" },
    ],
    steps: [
      { active: [0], text: "문제에 맞는 원시 데이터를 모읍니다" },
      { active: [1], text: "빠진 값을 채우고 형식을 맞춥니다. 시간이 가장 많이 듭니다" },
      { active: [2], text: "알고리즘이 데이터에서 패턴을 찾습니다" },
      { active: [3], text: "학습에 쓰지 않은 데이터로 실력을 잽니다. 나쁘면 준비나 학습으로 돌아갑니다" },
      { active: [4], text: "평가를 통과한 모델을 서비스에 연결합니다" },
      { active: [5, 0], text: "드리프트로 성능이 떨어지면 다시 데이터 수집부터 돕니다" },
    ],
  },
  "rlhf-aif-c01": {
    nodes: [
      { name: "모범 답안", sub: "사람이 좋은 답을 씀" },
      { name: "언어 모델", sub: "지도 학습 미세조정" },
      { name: "순위 매기기", sub: "사람이 비교" },
      { name: "보상 모델", sub: "취향을 흉내 내는 채점기" },
    ],
    steps: [
      { active: [0, 1], text: "사람이 쓴 모범 답안으로 모델을 먼저 미세조정합니다" },
      { active: [1, 2], text: "모델이 낸 여러 답에 사람이 순위를 매깁니다" },
      { active: [2, 3], text: "그 순위로 사람의 취향을 흉내 내는 보상 모델을 학습합니다" },
      { active: [3, 1], text: "보상 점수가 높아지는 방향으로 언어 모델을 조정합니다" },
    ],
  },
  "improve-loop-aif-c01": {
    nodes: [
      { name: "라벨링", sub: "정답 붙이기" },
      { name: "학습", sub: "모델 만들기" },
      { name: "모델 응답", sub: "실제 사용" },
      { name: "사람의 평가", sub: "틀린 사례 수집" },
    ],
    steps: [
      { active: [0], text: "사람이 데이터에 정답을 붙입니다" },
      { active: [1], text: "라벨로 모델을 학습합니다" },
      { active: [2], text: "배포된 모델이 답을 내놓습니다" },
      { active: [3, 0], text: "사람이 틀린 사례를 모아 다시 라벨링하고 재학습합니다" },
    ],
  },
  "fm-reuse-aif-c01": {
    nodes: [
      { name: "방대한 데이터", sub: "인터넷 규모" },
      { name: "사전학습", sub: "한 번, 큰 비용" },
      { name: "파운데이션 모델", sub: "범용 토대" },
      { name: "여러 작업", sub: "번역, 요약, 분류, 챗봇" },
    ],
    steps: [
      { active: [0, 1], text: "방대한 데이터로 거대한 모델을 한 번 학습시킵니다" },
      { active: [1, 2], text: "특정 문제 하나가 아닌 범용 능력을 가진 모델이 나옵니다" },
      { active: [2, 3], text: "프롬프트나 파인튜닝으로 여러 작업에 다시 씁니다" },
    ],
  },
  "token-pipeline-aif-c01": {
    nodes: [
      { name: "토큰화", sub: "글을 조각으로" },
      { name: "임베딩", sub: "의미 있는 숫자로" },
      { name: "컨텍스트 윈도우", sub: "관계를 계산" },
      { name: "샘플링", sub: "temperature 적용" },
    ],
    steps: [
      { active: [0], text: "입력 문장을 토큰으로 자릅니다" },
      { active: [1], text: "각 토큰을 숫자 벡터로 바꿉니다" },
      { active: [2], text: "윈도우 안에서 Transformer가 토큰 사이의 관계를 계산합니다" },
      { active: [3], text: "다음 토큰 하나를 고릅니다" },
      { active: [3, 2], text: "고른 토큰을 붙여 다시 예측하기를 반복해 출력을 만듭니다" },
    ],
  },
  "week-map-aif-c01": {
    nodes: [
      { name: "생성형 AI와 FM", sub: "월요일" },
      { name: "작동 원리", sub: "화요일" },
      { name: "프롬프트", sub: "수요일" },
      { name: "한계와 위험", sub: "목요일" },
    ],
    steps: [
      { active: [0], text: "새 콘텐츠를 만드는 FM과 LLM을 잡았습니다" },
      { active: [1], text: "토큰, 임베딩, 컨텍스트 윈도우, 추론을 봤습니다" },
      { active: [2], text: "모델을 다시 학습시키지 않고 답을 끌어내는 법을 배웠습니다" },
      { active: [3], text: "환각, 편향, 비결정성과 사용처를 가렸습니다" },
    ],
  },
  "request-life-aif-c01": {
    nodes: [
      { name: "임베딩과 검색", sub: "가까운 규정 조각" },
      { name: "프롬프트 조립", sub: "컨텍스트 한도" },
      { name: "토큰 생성", sub: "비용" },
      { name: "가드레일과 사람", sub: "확인" },
    ],
    steps: [
      { active: [0], text: "질문을 임베딩으로 바꿔 가까운 규정 조각을 찾습니다" },
      { active: [1], text: "찾은 조각을 붙여 프롬프트를 만듭니다. 너무 많이 붙이면 한도에 걸립니다" },
      { active: [2], text: "모델이 토큰을 하나씩 만들어 답합니다" },
      { active: [3], text: "가드레일과 사람 확인을 거쳐 내보냅니다" },
    ],
  },
  "kb-flow-aif-c01": {
    nodes: [
      { name: "문서", sub: "S3 등" },
      { name: "벡터 저장소", sub: "조각의 임베딩" },
      { name: "질문", sub: "임베딩으로 검색" },
      { name: "FM", sub: "근거로 답변" },
    ],
    steps: [
      { active: [0, 1], text: "미리: 문서를 잘게 쪼개 임베딩으로 저장합니다. 문서가 바뀌면 다시 동기화합니다" },
      { active: [2, 1], text: "질문할 때: 질문을 임베딩해 가까운 조각을 찾습니다" },
      { active: [1, 3], text: "찾은 조각을 프롬프트에 첨부합니다" },
      { active: [3], text: "FM이 그 근거로 답하고 인용을 붙일 수 있습니다" },
    ],
  },
  "voice-pipeline-aif-c01": {
    nodes: [
      { name: "음성", sub: "통화 녹음" },
      { name: "Transcribe", sub: "음성 → 텍스트" },
      { name: "Comprehend·Translate", sub: "분석·번역" },
      { name: "Polly", sub: "텍스트 → 음성" },
    ],
    steps: [
      { active: [0, 1], text: "Transcribe가 음성을 글로 받아씁니다" },
      { active: [1, 2], text: "콜센터 분석: 그 글을 Comprehend에 넣어 감정을 봅니다" },
      { active: [1, 2], text: "통역: 그 글을 Translate로 번역합니다" },
      { active: [2, 3], text: "Polly가 번역된 글을 다시 음성으로 읽습니다" },
    ],
  },
  "lex-slots-aif-c01": {
    nodes: [
      { name: "사용자 발화", sub: "\"부산 가는 비행기\"" },
      { name: "인텐트", sub: "하려는 일" },
      { name: "슬롯", sub: "필요한 정보" },
      { name: "Lambda", sub: "실제 처리" },
    ],
    steps: [
      { active: [0, 1], text: "말에서 인텐트를 판별합니다. 항공편 예약입니다" },
      { active: [1, 2], text: "도착지와 날짜는 채워지고 출발지는 비어 있습니다" },
      { active: [0, 2], text: "빈 슬롯을 되묻습니다. \"어디에서 출발하시나요?\"" },
      { active: [2, 3], text: "모두 채워지면 Lambda를 호출해 예약합니다" },
    ],
  },
  "service-order-aif-c01": {
    nodes: [
      { name: "① 정해진 작업인가", sub: "예면 완성형" },
      { name: "② 입력이 무엇인가", sub: "사진, 문서, 글, 음성" },
      { name: "③ 생성·개방형인가", sub: "Bedrock 또는 Q" },
      { name: "④ 커스텀 예측인가", sub: "SageMaker" },
    ],
    steps: [
      { active: [0], text: "먼저 정해진 한 가지 작업인지 봅니다" },
      { active: [0, 1], text: "예라면 입력 종류로 완성형 서비스를 고릅니다" },
      { active: [2], text: "아니라면 생성이나 개방형 질문인지 봅니다. 직접 조립은 Bedrock, 바로 쓰기는 Q입니다" },
      { active: [3], text: "커스텀 예측 모델이면 SageMaker입니다" },
    ],
  },
  "guardrail-path-aif-c01": {
    nodes: [
      { name: "사용자 입력", sub: "프롬프트" },
      { name: "입력 필터", sub: "Guardrails" },
      { name: "FM", sub: "어떤 모델이든" },
      { name: "출력 필터", sub: "Guardrails" },
    ],
    steps: [
      { active: [0, 1], text: "입력이 먼저 Guardrails를 거칩니다. 유해 내용과 프롬프트 공격을 막습니다" },
      { active: [1, 2], text: "통과한 입력만 모델에 전달됩니다" },
      { active: [2, 3], text: "모델의 응답도 다시 검사합니다. 개인정보는 마스킹할 수 있습니다" },
      { active: [3, 0], text: "걸러진 응답이 사용자에게 돌아갑니다" },
    ],
  },
  "model-gov-aif-c01": {
    nodes: [
      { name: "개발·검증", sub: "Model Cards" },
      { name: "승인 게이트", sub: "Model Registry" },
      { name: "배포", sub: "IAM 접근 제어" },
      { name: "운영", sub: "Model Monitor" },
    ],
    steps: [
      { active: [0], text: "학습 데이터, 성능, 한계, 의도된 용도를 문서화합니다" },
      { active: [1], text: "Model Registry로 버전과 승인 상태를 관리합니다" },
      { active: [2], text: "승인된 모델만, 권한이 있는 사람이 배포합니다" },
      { active: [3], text: "운영 중에는 드리프트를 감시하고 필요하면 다시 개발로 돌아갑니다" },
    ],
  },
  "week-stack-aif-c01": {
    nodes: [
      { name: "원칙", sub: "무엇을 지키나" },
      { name: "도구", sub: "어떻게 실천하나" },
      { name: "보안", sub: "누가 건드리나" },
      { name: "거버넌스", sub: "어떻게 증명하나" },
    ],
    steps: [
      { active: [0], text: "공정성, 설명가능성, 프라이버시 같은 원칙을 세웁니다" },
      { active: [1], text: "Clarify, Guardrails 같은 도구로 실천합니다" },
      { active: [2], text: "권한, 암호화, 사설 연결로 막습니다" },
      { active: [3], text: "기록과 절차로 지켰음을 증명합니다" },
    ],
  },
  "r-token-loop-aif-c01": {
    nodes: [
      { name: "지금까지의 토큰", sub: "입력" },
      { name: "확률 예측", sub: "LLM" },
      { name: "토큰 하나 선택", sub: "샘플링" },
      { name: "이어 붙이기", sub: "출력" },
    ],
    steps: [
      { active: [0], text: "모델은 지금까지의 토큰을 봅니다" },
      { active: [1], text: "다음에 올 토큰의 확률을 예측합니다" },
      { active: [2], text: "그럴듯한 토큰 하나를 고릅니다. 그래서 답이 조금씩 달라집니다" },
      { active: [3, 0], text: "붙인 뒤 다시 반복합니다. 입력과 출력 토큰이 모두 요금이 됩니다" },
    ],
  },
  "r-rag-aif-c01": {
    nodes: [
      { name: "문서", sub: "청크로 나눔" },
      { name: "임베딩", sub: "벡터로 변환" },
      { name: "벡터 DB", sub: "저장·검색" },
      { name: "FM", sub: "답 생성" },
    ],
    steps: [
      { active: [0], text: "미리: 문서를 청크로 나눕니다" },
      { active: [1, 2], text: "미리: 청크를 벡터로 바꿔 저장합니다" },
      { active: [1, 2], text: "질문할 때: 질문도 벡터로 바꿔 가까운 청크를 찾습니다" },
      { active: [3], text: "질문할 때: 찾은 청크를 프롬프트에 붙여 답을 만듭니다" },
    ],
  },
  "r-eliminate-aif-c01": {
    nodes: [
      { name: "읽기", sub: "질문 문장부터" },
      { name: "종류 판정", sub: "무엇을 묻나" },
      { name: "소거", sub: "조건 위반 제거" },
      { name: "남은 둘 비교", sub: "조건 충족" },
      { name: "답", sub: "선택" },
    ],
    steps: [
      { active: [0], text: "질문 문장을 먼저 읽습니다" },
      { active: [1], text: "어떤 종류의 문제인지 정합니다" },
      { active: [2], text: "조건을 어기는 보기를 지웁니다" },
      { active: [3], text: "둘 다 가능하면 조건을 더 많이 채우는 쪽을 봅니다" },
      { active: [4], text: "답을 고르고 넘어갑니다" },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  "three-ways-aif-c01": {
    boxes: [
      { name: "사람이 정함", sub: "조건이나 특성" },
      { name: "기계가 배움", sub: "특성과 정답의 관계" },
      { name: "기계가 찾음", sub: "무엇을 볼지까지" },
    ],
    options: [
      { label: "규칙 기반", on: [0], note: "고양이 조건을 사람이 전부 적습니다. 각도·조명이 바뀌면 무너집니다." },
      { label: "전통적 머신러닝", on: [0, 1], note: "사람이 특성을 고르면 기계가 정답과의 관계를 학습합니다." },
      { label: "딥러닝", on: [1, 2], note: "사진과 정답만 주면 무엇을 볼지까지 스스로 찾습니다." },
    ],
  },
  "learning-type-aif-c01": {
    boxes: [
      { name: "지도학습", sub: "분류, 회귀" },
      { name: "비지도학습", sub: "군집, 차원 축소" },
      { name: "강화학습", sub: "보상으로 학습" },
    ],
    options: [
      { label: "정답이 붙은 메일 10만 통", on: [0], note: "\"스팸/정상\" 표시가 레이블입니다." },
      { label: "구매 기록만 있는 고객 목록", on: [1], note: "정답 없이 숨은 구조를 찾습니다." },
      { label: "로봇 팔 시뮬레이터", on: [2], note: "데이터셋이 아니라 시도해 볼 환경이 있습니다." },
    ],
  },
  "rules-vs-ml-aif-c01": {
    boxes: [
      { name: "넣는 것: 데이터", sub: "두 방식 공통" },
      { name: "넣는 것: 규칙", sub: "사람이 작성" },
      { name: "넣는 것: 결과", sub: "정답 예시" },
      { name: "나오는 것", sub: "결과 또는 규칙(모델)" },
    ],
    options: [
      { label: "전통적 프로그래밍", on: [0, 1, 3], note: "데이터 + 규칙 → 결과" },
      { label: "머신러닝", on: [0, 2, 3], note: "데이터 + 결과 → 규칙(모델)" },
    ],
  },
  "inference-modes-aif-c01": {
    boxes: [
      { name: "실시간", sub: "항상 켜 둔 엔드포인트" },
      { name: "배치", sub: "모아서 한꺼번에" },
      { name: "비동기", sub: "요청을 줄 세워 처리" },
      { name: "서버리스", sub: "요청이 올 때만" },
    ],
    options: [
      { label: "즉시, 낮은 지연", on: [0], note: "요청마다 바로 답해야 할 때입니다." },
      { label: "대량, 주기적, 오프라인", on: [1], note: "밤마다 쌓인 데이터를 한 번에 예측합니다." },
      { label: "큰 페이로드, 긴 처리", on: [2], note: "한 건이 크고 오래 걸릴 때입니다." },
      { label: "간헐적, 예측 불가", on: [3], note: "트래픽이 드문드문 올 때입니다." },
    ],
  },
  "fit-state-aif-c01": {
    boxes: [
      { name: "학습 데이터 점수", sub: "이미 본 문제" },
      { name: "테스트 데이터 점수", sub: "처음 보는 문제" },
    ],
    options: [
      { label: "과소적합", on: [], note: "둘 다 낮습니다. 더 표현력 있는 모델이나 충분한 학습이 필요합니다." },
      { label: "적절한 적합", on: [0, 1], note: "둘 다 높습니다. 일반화가 잘 된 상태입니다." },
      { label: "과적합", on: [0], note: "학습 점수만 높습니다. 더 오래 학습시키면 더 나빠집니다." },
    ],
  },
  "data-split-aif-c01": {
    boxes: [
      { name: "학습용", sub: "교과서로 공부" },
      { name: "검증용", sub: "모의고사" },
      { name: "테스트용", sub: "마지막 시험" },
    ],
    options: [
      { label: "패턴을 배운다", on: [0], note: "모델이 가장 많이 보는 데이터입니다." },
      { label: "설정을 비교해 고른다", on: [1], note: "학습 중에 모델을 조율하는 데 씁니다." },
      { label: "최종 실력을 잰다", on: [2], note: "숨겨 두었다가 마지막에 한 번만 씁니다." },
    ],
  },
  "data-leak-aif-c01": {
    boxes: [
      { name: "테스트 혼입", sub: "평가용이 학습에" },
      { name: "중복", sub: "같은 행이 양쪽에" },
      { name: "결과 뒤의 값", sub: "예측 시점엔 없는 특성" },
    ],
    options: [
      { label: "나누기 전에 전체로 학습", on: [0], note: "평가용 데이터가 그대로 학습에 들어갑니다." },
      { label: "같은 고객 기록이 양쪽에 있음", on: [1], note: "이미 본 것을 다시 시험 보게 됩니다." },
      { label: "해지 뒤에야 생기는 값을 특성으로", on: [2], note: "예측하는 시점에는 알 수 없는 정보입니다." },
    ],
  },
  "confusion-aif-c01": {
    boxes: [
      { name: "TP", sub: "맞게 잡음" },
      { name: "FN", sub: "놓침" },
      { name: "FP", sub: "헛잡음" },
      { name: "TN", sub: "맞게 통과" },
    ],
    options: [
      { label: "스팸을 스팸으로", on: [0], note: "잡아야 할 것을 잡았습니다." },
      { label: "스팸을 정상으로", on: [1], note: "놓친 실수입니다." },
      { label: "정상을 스팸으로", on: [2], note: "멀쩡한 것을 잡은 실수입니다." },
      { label: "정상을 정상으로", on: [3], note: "통과시켜야 할 것을 통과시켰습니다." },
    ],
  },
  "precision-recall-aif-c01": {
    boxes: [
      { name: "정밀도", sub: "잡은 것 중 진짜" },
      { name: "재현율", sub: "진짜 중 잡아낸 것" },
      { name: "F1", sub: "둘의 조화 평균" },
    ],
    options: [
      { label: "잘못 잡으면 곤란하다", on: [0], note: "헛잡음(FP)이 비싼 상황입니다." },
      { label: "놓치면 안 된다", on: [1], note: "놓침(FN)이 비싼 상황입니다." },
      { label: "둘의 균형을 본다", on: [2], note: "두 값을 함께 고려하는 하나의 지표입니다." },
    ],
  },
  "hitl-routing-aif-c01": {
    boxes: [
      { name: "자동 처리", sub: "그대로 통과" },
      { name: "사람 검토", sub: "담당자가 확인" },
    ],
    options: [
      { label: "신뢰도가 높은 예측", on: [0], note: "기준을 넘으면 자동으로 처리합니다." },
      { label: "신뢰도가 낮은 예측", on: [1], note: "기준보다 낮으면 사람에게 보냅니다." },
      { label: "품질 점검용 무작위 표본", on: [1], note: "자동 처리가 잘 되는지 확인합니다." },
    ],
  },
  "symptom-aif-c01": {
    boxes: [
      { name: "데이터 누수", sub: "평가가 거짓말" },
      { name: "드리프트", sub: "모델이 낡음" },
      { name: "과적합", sub: "학습만 잘함" },
      { name: "과소적합", sub: "둘 다 낮음" },
    ],
    options: [
      { label: "점수는 높았는데 출시 직후부터 엉망", on: [0], note: "\"처음부터\"가 단서입니다." },
      { label: "잘 되다가 서서히 나빠진다", on: [1], note: "\"점점\"이 단서입니다." },
      { label: "학습 점수 높고 테스트 점수 낮다", on: [2], note: "학습 점수가 높은 쪽입니다." },
      { label: "학습과 테스트 점수가 둘 다 낮다", on: [3], note: "패턴을 아직 못 잡았습니다." },
    ],
  },
  "trad-vs-gen-aif-c01": {
    boxes: [
      { name: "판단과 예측", sub: "숫자, 분류 라벨" },
      { name: "새 콘텐츠", sub: "문장, 이미지 등" },
    ],
    options: [
      { label: "전통 ML: 이메일이 스팸인가", on: [0], note: "있는 것을 가리고 예측합니다." },
      { label: "생성형 AI: 답장을 써 준다", on: [1], note: "없던 콘텐츠를 만듭니다." },
    ],
  },
  "embedding-near-aif-c01": {
    boxes: [
      { name: "왕", sub: "기준" },
      { name: "여왕", sub: "가까움" },
      { name: "사과", sub: "멂" },
    ],
    options: [
      { label: "왕과 여왕", on: [0, 1], note: "의미가 비슷해 벡터 공간에서 가깝습니다." },
      { label: "왕과 사과", on: [0, 2], note: "의미가 달라 멉니다." },
    ],
  },
  "context-window-aif-c01": {
    boxes: [
      { name: "입력 토큰", sub: "프롬프트와 이전 대화" },
      { name: "출력 토큰", sub: "응답" },
      { name: "잘려 나감", sub: "넘친 오래된 내용" },
    ],
    options: [
      { label: "한도 안", on: [0, 1], note: "입력과 출력을 합친 토큰이 한도 안이면 문제없습니다." },
      { label: "한도 초과", on: [0, 1, 2], note: "넘친 오래된 내용이 잘려 나가(또는 요청이 거절돼) 모델이 \"까먹은\" 것처럼 보입니다." },
    ],
  },
  "prompt-parts-aif-c01": {
    boxes: [
      { name: "지시", sub: "무엇을 할지" },
      { name: "맥락", sub: "배경과 상황" },
      { name: "입력 데이터", sub: "처리할 대상" },
      { name: "출력 형식", sub: "어떤 모양으로" },
    ],
    options: [
      { label: "지시만 있는 막연한 요청", on: [0], note: "\"이거 분석해줘\"는 결과가 들쭉날쭉합니다." },
      { label: "배경까지 준다", on: [0, 1, 2], note: "상황과 대상을 알려 주면 답이 좁혀집니다." },
      { label: "네 요소를 모두 채운다", on: [0, 1, 2, 3], note: "훨씬 안정적인 결과가 나옵니다." },
    ],
  },
  "shots-aif-c01": {
    boxes: [
      { name: "지시", sub: "해야 할 일" },
      { name: "예시", sub: "입력과 바람직한 출력" },
      { name: "진짜 질문", sub: "풀 대상" },
    ],
    options: [
      { label: "Zero-shot", on: [0, 2], note: "예시 없이 지시만 줍니다." },
      { label: "One-shot", on: [0, 1, 2], note: "예시를 정확히 1개 줍니다." },
      { label: "Few-shot", on: [0, 1, 2], note: "본보기 몇 개를 먼저 보여 줍니다. 예시는 고르게 줍니다." },
    ],
  },
  "ladder-aif-c01": {
    boxes: [
      { name: "프롬프트", sub: "지시서" },
      { name: "RAG", sub: "참고 자료철" },
      { name: "파인튜닝", sub: "연수" },
    ],
    options: [
      { label: "형식·톤만 바꾸기", on: [0], note: "가장 싸고 빠릅니다." },
      { label: "모델이 모르는 정보가 필요", on: [1], note: "가중치를 바꾸지 않고 외부 지식을 붙입니다." },
      { label: "모델 자체의 행동을 바꾸기", on: [2], note: "비용이 가장 높고 가중치를 바꿉니다." },
    ],
  },
  "temperature-aif-c01": {
    boxes: [
      { name: "1등 토큰", sub: "확률이 가장 높음" },
      { name: "2등 이하 토큰", sub: "확률이 낮음" },
    ],
    options: [
      { label: "temperature 낮음", on: [0], note: "분포가 뾰족해 거의 1등만 뽑힙니다. 분류·추출에 맞습니다." },
      { label: "temperature 높음", on: [0, 1], note: "분포가 평평해 덜 유력한 토큰도 뽑힙니다. 브레인스토밍에 맞습니다." },
    ],
  },
  "sampling-aif-c01": {
    boxes: [
      { name: "말", sub: "0.7" },
      { name: "얼룩말", sub: "0.2" },
      { name: "유니콘", sub: "0.1" },
    ],
    options: [
      { label: "Top-K 2", on: [0, 1], note: "확률이 높은 두 후보만 남깁니다." },
      { label: "Top-P 0.7", on: [0], note: "누적 확률 0.7까지라 말만 남습니다." },
      { label: "Top-P 0.9", on: [0, 1], note: "누적 확률 0.9까지라 말과 얼룩말이 남습니다." },
      { label: "temperature 높임", on: [0, 1, 2], note: "분포가 평평해져 유니콘도 뽑힐 수 있습니다." },
    ],
  },
  "bedrock-api-aif-c01": {
    boxes: [
      { name: "내 앱", sub: "API 하나" },
      { name: "Bedrock", sub: "완전관리형" },
      { name: "여러 제공사의 FM", sub: "Anthropic, Amazon, Meta 등" },
    ],
    options: [
      { label: "호출하기", on: [0, 1, 2], note: "API 호출만으로 모델을 씁니다. GPU나 호스팅이 필요 없습니다." },
      { label: "모델 바꾸기", on: [1, 2], note: "같은 API에서 용도에 맞는 모델을 고릅니다." },
      { label: "인프라 관리", on: [1], note: "관리는 Bedrock이 합니다." },
    ],
  },
  "bedrock-features-aif-c01": {
    boxes: [
      { name: "Knowledge Bases", sub: "읽기" },
      { name: "Agents", sub: "실행" },
      { name: "Guardrails", sub: "막기" },
      { name: "커스터마이징", sub: "모델 바꾸기" },
    ],
    options: [
      { label: "환불 규정을 알려 줘", on: [0], note: "모델이 모르는 사내 지식을 읽어 옵니다." },
      { label: "예약을 변경해 줘", on: [1], note: "외부 API를 호출해 실행합니다." },
      { label: "개인정보가 새지 않게", on: [2], note: "대화 전체에 안전 규칙을 겁니다." },
      { label: "특정 작업 성능을 올리자", on: [3], note: "예시 데이터로 추가 학습하거나 증류합니다." },
    ],
  },
  "inference-choose-aif-c01": {
    boxes: [
      { name: "실시간", sub: "바로 응답, 항상 켜짐" },
      { name: "서버리스", sub: "간헐적 트래픽" },
      { name: "배치 변환", sub: "쌓인 데이터를 한꺼번에" },
      { name: "비동기", sub: "크고 오래 걸림" },
    ],
    options: [
      { label: "지금 답이 필요 + 트래픽 꾸준", on: [0], note: "지연이 중요하면 실시간입니다. 트래픽이 없어도 비용이 듭니다." },
      { label: "지금 답이 필요 + 가끔 불규칙", on: [1], note: "쉬다가 첫 요청을 받을 때 준비 시간이 있습니다." },
      { label: "쌓인 데이터를 정해진 때에", on: [2], note: "매일 밤처럼 모아서 처리합니다." },
      { label: "하나씩 오고 크고 오래 걸림", on: [3], note: "대용량 페이로드와 긴 처리에 맞습니다." },
    ],
  },
  "bedrock-vs-sagemaker-aif-c01": {
    boxes: [
      { name: "Bedrock", sub: "완성된 요리를 주문" },
      { name: "SageMaker", sub: "공유 주방" },
    ],
    options: [
      { label: "기존 FM으로 충분하다", on: [0], note: "빠르게 생성형 기능을 붙입니다." },
      { label: "내 데이터로 내 모델을 통제해야 한다", on: [1], note: "알고리즘, 하이퍼파라미터, 데이터를 내가 정합니다." },
      { label: "둘 다 필요하다", on: [0, 1], note: "생성형은 Bedrock, 전통 ML은 SageMaker로 함께 운영합니다." },
    ],
  },
  "ai-services-aif-c01": {
    boxes: [
      { name: "Rekognition", sub: "이미지·영상" },
      { name: "Textract", sub: "문서" },
      { name: "Comprehend·Translate", sub: "글" },
      { name: "Transcribe", sub: "음성 → 글" },
      { name: "Polly", sub: "글 → 음성" },
    ],
    options: [
      { label: "사진·영상", on: [0], note: "객체, 얼굴, 부적절 콘텐츠를 찾습니다." },
      { label: "서류", on: [1], note: "표와 양식의 구조까지 읽습니다." },
      { label: "글", on: [2], note: "의미 분석은 Comprehend, 번역은 Translate입니다." },
      { label: "말소리", on: [3], note: "받아씁니다." },
      { label: "글을 읽어 주기", on: [4], note: "음성으로 합성합니다." },
    ],
  },
  "personalize-forecast-aif-c01": {
    boxes: [
      { name: "상호작용 기록", sub: "클릭, 구매, 시청" },
      { name: "날짜 붙은 과거 수치", sub: "시계열" },
      { name: "사용자별 아이템 목록", sub: "추천" },
      { name: "미래 숫자", sub: "예측" },
    ],
    options: [
      { label: "Personalize", on: [0, 2], note: "\"이 사람이 좋아할 만한 것\"을 내놓습니다." },
      { label: "Forecast", on: [1, 3], note: "수요처럼 앞으로의 숫자를 내놓습니다." },
    ],
  },
  "three-layers-aif-c01": {
    boxes: [
      { name: "완성형 AI 서비스", sub: "쉽고 통제 적음" },
      { name: "Bedrock·Amazon Q", sub: "중간" },
      { name: "SageMaker", sub: "어렵고 통제 큼" },
    ],
    options: [
      { label: "기능만 빨리 붙이기", on: [0], note: "모델을 신경 쓰지 않고 호출합니다." },
      { label: "생성형 앱·비서", on: [1], note: "빌딩 블록이나 완성형 비서를 씁니다." },
      { label: "커스텀 모델 만들기", on: [2], note: "데이터와 알고리즘을 내가 통제합니다." },
    ],
  },
  "pipelines-aif-c01": {
    boxes: [
      { name: "Transcribe", sub: "음성 → 글" },
      { name: "Textract", sub: "문서 → 글" },
      { name: "Comprehend", sub: "분석" },
      { name: "Translate·Polly", sub: "번역·읽기" },
    ],
    options: [
      { label: "콜센터 분석", on: [0, 2], note: "통화를 글로 바꿔 감정과 개체를 분석합니다." },
      { label: "간이 통역", on: [0, 3], note: "받아쓰고 번역해 다시 읽어 줍니다." },
      { label: "문서 자동화", on: [1, 2], note: "양식을 뽑고 민감정보를 식별합니다." },
    ],
  },
  "bias-two-aif-c01": {
    boxes: [
      { name: "사회적 편향", sub: "집단 간 결과 차이" },
      { name: "통계적 편향", sub: "모델이 너무 단순함" },
    ],
    options: [
      { label: "특정 성별에 불리한 대출 결과", on: [0], note: "공정성 맥락의 편향입니다." },
      { label: "학습·테스트 점수가 둘 다 낮음", on: [1], note: "편향-분산 맥락의 편향, 곧 과소적합입니다." },
    ],
  },
  "explain-spectrum-aif-c01": {
    boxes: [
      { name: "단순한 모델", sub: "선형 회귀, 의사결정 나무" },
      { name: "복잡한 모델", sub: "심층 신경망, LLM" },
    ],
    options: [
      { label: "설명이 중요하다", on: [0], note: "결정 과정을 사람이 따라갈 수 있습니다." },
      { label: "복잡한 패턴이 중요하다", on: [1], note: "패턴은 잘 잡지만 사후 설명이 필요합니다." },
    ],
  },
  "tool-stage-aif-c01": {
    boxes: [
      { name: "AI Service Cards", sub: "선택 단계" },
      { name: "Clarify", sub: "학습 전후" },
      { name: "Model Cards", sub: "배포 전 문서" },
      { name: "Model Monitor", sub: "운영 중 전통 ML" },
      { name: "Guardrails", sub: "운영 중 생성형" },
    ],
    options: [
      { label: "서비스의 용도와 한계 확인", on: [0], note: "AWS가 공개하는 문서입니다." },
      { label: "편향 측정과 설명", on: [1], note: "데이터와 모델 양쪽을 봅니다." },
      { label: "내 모델의 용도와 위험 등급 기록", on: [2], note: "모델을 만든 고객이 씁니다." },
      { label: "배포 후 성능 저하 감시", on: [3], note: "기준선에서 벗어나면 알립니다." },
      { label: "유해 응답과 PII 차단", on: [4], note: "입력과 출력 양쪽에 적용합니다." },
    ],
  },
  "bedrock-duty-aif-c01": {
    boxes: [
      { name: "AWS", sub: "클라우드 자체" },
      { name: "고객", sub: "클라우드 안" },
    ],
    options: [
      { label: "서버·GPU·데이터센터", on: [0], note: "기반 인프라는 AWS가 책임집니다." },
      { label: "IAM 정책 설정", on: [1], note: "누구에게 무엇을 허용할지는 고객이 정합니다." },
      { label: "프롬프트에 넣을 데이터", on: [1], note: "어떤 데이터를 넣을지는 고객 몫입니다." },
    ],
  },
  "pii-tools-aif-c01": {
    boxes: [
      { name: "Macie", sub: "S3에 저장된 데이터" },
      { name: "Comprehend", sub: "자연어 텍스트" },
      { name: "Guardrails", sub: "모델과의 대화" },
    ],
    options: [
      { label: "버킷 속 카드번호 찾기", on: [0], note: "저장된 데이터를 스캔해 알려 줍니다." },
      { label: "텍스트에서 PII 식별", on: [1], note: "글을 분석해 개인정보를 찾습니다." },
      { label: "챗봇 입력·응답의 PII 가리기", on: [2], note: "대화에서 차단하거나 마스킹합니다." },
    ],
  },
  "private-path-aif-c01": {
    boxes: [
      { name: "내 VPC", sub: "앱" },
      { name: "공용 인터넷", sub: "퍼블릭 엔드포인트" },
      { name: "인터페이스 엔드포인트", sub: "PrivateLink" },
      { name: "Bedrock", sub: "AWS 서비스" },
    ],
    options: [
      { label: "기본 경로", on: [0, 1, 3], note: "공용 인터넷을 거쳐 퍼블릭 엔드포인트로 갑니다." },
      { label: "PrivateLink", on: [0, 2, 3], note: "인터넷을 거치지 않고 연결합니다." },
    ],
  },
  "trail-vs-log-aif-c01": {
    boxes: [
      { name: "CloudTrail", sub: "누가, 언제, 어떤 모델" },
      { name: "모델 호출 로깅", sub: "요청과 응답 내용" },
    ],
    options: [
      { label: "누가 호출했나", on: [0], note: "API 활동은 CloudTrail에 남습니다." },
      { label: "무엇을 묻고 답했나", on: [1], note: "직접 켜야 남습니다. 입력 내용이 그대로 담깁니다." },
      { label: "감사에 둘 다 필요", on: [0, 1], note: "행위와 내용을 함께 증명합니다." },
    ],
  },
  "r-learning-aif-c01": {
    boxes: [
      { name: "지도학습", sub: "정답 있음" },
      { name: "비지도학습", sub: "정답 없음" },
      { name: "강화학습", sub: "보상 신호" },
    ],
    options: [
      { label: "사기/정상 표시가 있는 거래", on: [0], note: "레이블이 있으니 지도학습(분류)입니다." },
      { label: "비슷한 고객끼리 묶기", on: [1], note: "정답 없이 구조를 찾는 군집화입니다." },
      { label: "시행착오로 점수 올리기", on: [2], note: "행동의 보상을 보고 배웁니다." },
    ],
  },
  "r-params-aif-c01": {
    boxes: [
      { name: "temperature 낮춤", sub: "일관" },
      { name: "temperature 높임", sub: "다양" },
      { name: "새 지식 넣기", sub: "RAG 등" },
    ],
    options: [
      { label: "분류·추출", on: [0], note: "정답이 하나인 작업은 낮춥니다." },
      { label: "광고 문구 후보", on: [1], note: "다양한 후보가 필요하면 높입니다." },
      { label: "모델이 모르는 사내 정보", on: [2], note: "파라미터로는 지식이 생기지 않습니다." },
    ],
  },
  "r-pipeline-aif-c01": {
    boxes: [
      { name: "Transcribe", sub: "음성→글" },
      { name: "Textract", sub: "문서→글" },
      { name: "Translate", sub: "번역" },
      { name: "Comprehend", sub: "뜻 분석" },
    ],
    options: [
      { label: "통화 녹음의 감정", on: [0, 3], note: "글로 바꾼 뒤 감정을 분석합니다." },
      { label: "스캔 문서의 엔터티", on: [1, 3], note: "글자를 꺼낸 뒤 뜻을 분석합니다." },
      { label: "외국어 음성 번역", on: [0, 2], note: "받아쓴 뒤 번역합니다." },
    ],
  },
  "r-customize-aif-c01": {
    boxes: [
      { name: "프롬프트", sub: "가중치 그대로" },
      { name: "RAG", sub: "가중치 그대로" },
      { name: "파인튜닝", sub: "가중치 변경" },
      { name: "증류", sub: "작은 모델 학습" },
    ],
    options: [
      { label: "어제 바뀐 규정으로 답하기", on: [1], note: "문서만 갱신하면 됩니다." },
      { label: "예시 몇 개로 형식 맞추기", on: [0], note: "가장 싸고 빠른 방법부터 씁니다." },
      { label: "말투·형식을 일관되게 학습", on: [2], note: "가중치를 바꿔 행동을 익히게 합니다." },
      { label: "비용과 지연 줄이기", on: [3], note: "큰 모델의 응답으로 작은 모델을 가르칩니다." },
    ],
  },
  "r-layer-aif-c01": {
    boxes: [
      { name: "층 1", sub: "AI 서비스 API" },
      { name: "층 3", sub: "Bedrock · Q" },
      { name: "층 2", sub: "SageMaker" },
    ],
    options: [
      { label: "정해진 한 기능으로 충분", on: [0], note: "받아쓰기, 번역, OCR 같은 일입니다." },
      { label: "새 콘텐츠나 자유 대화", on: [1], note: "생성형 AI 층을 봅니다." },
      { label: "직접 학습·통제 필요", on: [2], note: "운영 부담이 가장 커 마지막에 고릅니다." },
    ],
  },
  "r-risk-aif-c01": {
    boxes: [
      { name: "RAG·출처·그라운딩", sub: "근거 확인" },
      { name: "데이터 점검·Clarify", sub: "편향 측정" },
      { name: "Guardrails", sub: "차단·마스킹" },
    ],
    options: [
      { label: "없는 사실을 지어냄", on: [0], note: "근거 문서를 주고 확인합니다." },
      { label: "특정 집단에 불리함", on: [1], note: "원인인 데이터를 살피고 편향을 잽니다." },
      { label: "유해한 말이 나옴", on: [2], note: "정책으로 걸러 냅니다." },
    ],
  },
  "r-records-aif-c01": {
    boxes: [
      { name: "CloudTrail", sub: "API 호출" },
      { name: "CloudWatch", sub: "지표·로그" },
      { name: "Config", sub: "리소스 설정" },
      { name: "Artifact", sub: "AWS 규정 보고서" },
    ],
    options: [
      { label: "누가 모델을 호출했나", on: [0], note: "행위의 기록입니다." },
      { label: "지연이 늘면 알림", on: [1], note: "지표를 보고 경보를 냅니다." },
      { label: "설정이 규칙에 맞나", on: [2], note: "구성 상태와 변경을 봅니다." },
      { label: "AWS의 감사 보고서 받기", on: [3], note: "AWS 쪽 증빙을 내려받습니다." },
    ],
  },
  "r-duty-aif-c01": {
    boxes: [
      { name: "AWS", sub: "클라우드 자체" },
      { name: "고객", sub: "클라우드 안" },
    ],
    options: [
      { label: "데이터센터 출입 통제", on: [0], note: "물리 인프라는 AWS 몫입니다." },
      { label: "IAM 권한 설정", on: [1], note: "누구에게 무엇을 허용할지는 고객이 정합니다." },
      { label: "데이터 암호화 설정", on: [1], note: "어떤 데이터를 어떻게 보호할지는 고객 몫입니다." },
    ],
  },
  "r-pace-aif-c01": {
    boxes: [
      { name: "25분", sub: "22번 근처" },
      { name: "50분", sub: "43번 근처" },
      { name: "75분", sub: "1차 통과 끝" },
      { name: "90분", sub: "검토 마침" },
    ],
    options: [
      { label: "첫 구간", on: [0], note: "막히면 표시하고 넘어갑니다." },
      { label: "둘째 구간", on: [1], note: "여기가 밀리면 속도를 올립니다." },
      { label: "1차 통과", on: [2], note: "모든 문항에 잠정 답이 있어야 합니다." },
      { label: "2차 검토", on: [2, 3], note: "표시해 둔 문항을 다시 봅니다." },
    ],
  },
  "r-translate-aif-c01": {
    boxes: [
      { name: "Textract", sub: "추출" },
      { name: "Comprehend", sub: "분석" },
      { name: "Transcribe", sub: "음성→글" },
      { name: "Polly", sub: "글→음성" },
      { name: "Rekognition", sub: "이미지·영상" },
    ],
    options: [
      { label: "영수증의 표 꺼내기", on: [0], note: "동사가 추출입니다." },
      { label: "리뷰의 긍정·부정", on: [1], note: "뜻을 분석합니다." },
      { label: "회의 녹음을 글로", on: [2], note: "음성을 받아씁니다." },
      { label: "안내문을 읽어 주기", on: [3], note: "글을 음성으로 만듭니다." },
      { label: "사진 속 객체 찾기", on: [4], note: "이미지를 분석합니다." },
    ],
  },
  "r-qualifier-aif-c01": {
    boxes: [
      { name: "관리형 서비스", sub: "API·Bedrock·Q" },
      { name: "직접 구축", sub: "SageMaker" },
      { name: "RAG", sub: "재학습 없음" },
    ],
    options: [
      { label: "최소한의 ML 전문 지식으로", on: [0], note: "이미 만들어진 것을 씁니다." },
      { label: "모델을 완전히 통제", on: [1], note: "직접 학습·배포합니다." },
      { label: "재학습 없이 최신 정보", on: [2], note: "문서를 검색해 붙입니다." },
    ],
  },
};
