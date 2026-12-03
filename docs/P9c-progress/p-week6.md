# CCAR-P Week 6 (EVAL 도메인) — 진행 노트

- 작성: `content/claude/ccar-p/week6/day1.md`~`day5.md` — P16(지연·처리량 최적화), P18(비용 거버넌스), P20(프로덕션 평가·회귀 방지), P55(평가 데이터셋·지표 설계와 개발 표준), P56(모델 간·버전 간 출력 차이 진단).
- 다이어그램 4개(하우스 다크카드 SVG, `public/diagrams/ccar-p-w6-*.svg`): `latency-breakdown`, `cost-governance`, `release-gate-flow`, `output-diff-diagnosis`. Day4(P55)는 표 위주라 다이어그램 없음(기존 week1 선례와 동일한 패턴 — 표가 더 적합한 날은 건너뛴다).
- **P56 그라운딩 처리**: 커리큘럼 본문의 "주의" 메모를 그대로 따랐다 — "모델 불일치"는 사용자 제공 표의 표현이고 공식 정의를 확인하지 못했다는 점을 본문·📖 용어에 명시하고, 용어 자체를 "모델 간·버전 간 출력 차이"로 풀어 썼다. 출처(P25/P23/P32/E5/R7)로 뒷받침되는 진단 절차(네 갈래 분류, 변수 고정)만 사실처럼 쓰고, 공식 용어로 단정하지 않았다.
- 용어집 제안(공유 glossary는 직접 건드리지 않음 — 범위 밖): 지연(latency), 처리량(throughput), 입력 처리(prefill), 토큰 생성(decode), 지출 한도(spend limit), 컨텍스트 낭비, 캐시 적중률, 릴리스 게이트, 카나리, 회귀 세트, 포스트모템, 대표·극단·적대 사례, 채점기(scorer), 결과 채점/과정 검토, 접지(grounding), 변수 고정.
- 판단: Day4는 "모델 불일치" 용어를 자연스럽게 미리 쓰지 않도록 작성 순서(Day4 작성 후 Day5)를 그대로 지켰다. Day5의 🧪 실습은 B-3 표의 6주차 과제(평가셋 20행 + 가격 시트)를 그대로 가져와 적용했다.
- 검사: `node scripts/audit-style.mjs content/claude/ccar-p/week6 --detail` → 5개 파일, 위반 0건. 헤딩 순서(📌 바로 다음 제목, 🧪→📖→📝 순서) 수동 확인, 단일 별표 용어 줄 0건 확인(awk 스크립트), SVG 4개 태그 균형 확인.
- 범위 준수: git/`.claude/settings.json`/`src/**`/`content/claude/index.json`/`meta.json` draft 플래그 전부 손대지 않았다.
