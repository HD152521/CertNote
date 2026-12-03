# CCAR-P Week 4 진행 노트 (INT 도메인 — 통합)

## 작성한 것

- `content/claude/ccar-p/week4/day1.md` — P06 통합 패턴 개관 (동기/비동기 큐/배치/이벤트, 결정론적 래퍼)
- `content/claude/ccar-p/week4/day2.md` — P07 기업 데이터 연결(검색·문서·파일), 접근 제어는 검색 단계에서 거른다는 원칙
- `content/claude/ccar-p/week4/day3.md` — P08 MCP를 사내 통합 계층으로 (구 P10 흡수: extensions/tasks 협상 가능 기능)
- `content/claude/ccar-p/week4/day4.md` — P09 원격 MCP 인증·인가·멀티테넌시 (F23의 2차 학습)
- `content/claude/ccar-p/week4/day5.md` — P50 에이전트 간 연동과 호출 경로 선택 + 이번 주 🧪 실습(B-3 표의 "API 3개 분류 + MCP 인가 흐름 시퀀스 다이어그램" 그대로 적용)

## 다이어그램 (4개, house dark-card SVG 스타일)

- `public/diagrams/ccar-p-w4-deterministic-wrapper.svg`
- `public/diagrams/ccar-p-w4-rag-access-control.svg`
- `public/diagrams/ccar-p-w4-mcp-integration-layer.svg`
- `public/diagrams/ccar-p-w4-remote-mcp-auth.svg`
- Day5(P50)는 의도적으로 다이어그램 없음 — 비교표 위주로 가고, week1 day4(P48)의 선례(근거 약한 날은 "공식처럼 보이는 다이어그램"을 안 그린다)를 따름.

## P50 그라운딩 처리

커리큘럼이 명시한 대로 "에이전트 간 통신만을 위한 별도 공식 사양은 미확인"이라는 한계를 본문 맨 위(📌)와 본문 중간(⚠️ 함정)에서 두 번 명시했다. 다루는 범위를 MCP·직접 API 도구 호출·서브에이전트 위임 세 가지로만 한정했고, 어떤 이름 붙은 "에이전트 프로토콜"도 지어내지 않았다.

## 신규 글로스리 용어 제안 (공유 파일은 직접 안 건드림)

- 결정론적 래퍼, 멱등성 키, 접근 제어 전달(이미 F31/P07 개념), 권한 위임, 최소 권한, 멀티테넌시, 경계 계약, 능력 협상

## 검사 결과

- `node scripts/audit-style.mjs content/claude/ccar-p/week4 --detail` → 최초 1건(day2 frequency 표현) 발견 후 수정, 재실행 0건.
- 수동 확인: 5개 파일 모두 `## 📌 핵심 정리`가 제목 바로 다음, `## 📖 용어`가 `## 📝 연습 문제` 바로 앞(day5는 `🧪 실습 → 📖 용어 → 📝 연습 문제` 순서), 단일 별표 용어 줄 0건.
- 4개 SVG 모두 `<svg>`/`</svg>` 짝 맞음, 이스케이프 안 된 `&` 없음.

## 판단 콜

- P08은 "서버 책임 범위를 먼저 정한다"를 핵심 정리 맨 앞에 두고, extensions는 사양 범위로만 서술(사례 미기재).
- Day2와 Day4는 모두 "접근 제어/토큰 범위는 지시가 아니라 필터/검증으로 막는다"는 같은 원칙을 반복해 연결했다 — 사용자가 주 전체를 하나의 메시지로 느끼게 하려는 의도.
