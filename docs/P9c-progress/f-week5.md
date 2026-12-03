# CCAR-F Week 5 — 진행 기록

작성: 2026-12-03 · 작성자: 단일 포크(서브에이전트 호출 없음)

## 쓴 파일

- `content/claude/ccar-f/week5/day1.md` — F22 전송과 연결 수명주기 (**심화**, 상단에 건너뛰기 안내 콜아웃)
- `content/claude/ccar-f/week5/day2.md` — F23 MCP 인증과 보안 (**심화**)
- `content/claude/ccar-f/week5/day3.md` — F24 MCP를 Claude에 연결하기와 MCP 서버 만들어 보기 (F22·F23 없이도 읽히게 전송·인가를 한 줄로 재요약)
- `content/claude/ccar-f/week5/day4.md` — F61 시나리오 종합: 도구 세트와 MCP 설계하기 (**합성일** — 연습문제는 상황→제약(3개)→질문 1문항, 인증은 "역할별 접근 분리" 요건 수준으로만 다뤄 F22·F23 생략 경로에서도 풀림)
- `content/claude/ccar-f/week5/day5.md` — F25 컨텍스트 창·토큰 예산과 컨텍스트 엔지니어링 원칙 (이 주 마지막 일차라 `🧪 실습` 포함, A-2 week5 실습 박스 텍스트 채택)

## 다이어그램

- `public/diagrams/ccar-f-w5-mcp-lifecycle.svg` (day1)
- `public/diagrams/ccar-f-w5-remote-auth-flow.svg` (day2)
- `public/diagrams/ccar-f-w5-context-budget.svg` (day5)
- day3·day4는 표 위주로 구성(day4는 week3/day3 합성일 선례와 동일하게 체크리스트형 표를 써서 새 다이어그램 없음).

## 제안 용어(공유 글로스터리에는 직접 안 넣음 — 총괄이 병합)

전송(transport), stdio, streamable HTTP, 초기화(initialize), 능력 협상, 진행률, 취소, OAuth 기반 인가, 사용자 동의, 범위(scope), 도구 어노테이션, 프롬프트 인젝션, MCP 커넥터, mcp 설정, 인스펙터, 도구 등록, 컨텍스트 열화, 토큰 예산, 고신호 토큰, 점진적 공개(just-in-time), 하이브리드 검색, 컨텍스트 오염.

## 판단 사항

- F22의 "주의" 메모대로 MCP 사양 **2026-07-28판** 기준임을 본문에 명시하고, 2025-11-25판과의 구체적 차이는 서술하지 않고 "사양 본문으로 직접 확인" 절차로 돌렸다(수치·세부를 박아 넣지 않음).
- F22·F23 상단에 "심화/건너뛰기 가능" 콜아웃을 하나씩 넣었다(페이지당 이모지 콜아웃 2개 제한 안에서 F22는 콜아웃 1개만 썀, F23은 함정 콜아웃 1개만 써서 제한을 지켰다).
- F24는 지시대로 F22·F23 없이도 읽히도록 전송·인가를 각각 한 문장으로 재정의했다.
- F61(day4)은 블라인드로 다시 풀어 B만 세 제약을 모두 만족함을 확인했다. D(조정 기능 자체 미노출)를 "과한 설계" 오답으로 명시했다.
- 근거 불충분 보류 목록(F53~F56)에는 이번 주 어느 날도 해당하지 않는다. R4·R5 같은 미확인(L-only) 출처도 이번 주 범위에는 없다.
- 작성 중 day2에 오타("읻기만"→"읽기만")를 발견해 수정했다.

## 검증

- `node scripts/audit-style.mjs content/claude/ccar-f/week5 --detail` → 위반 0건.
- 포맷 계약(헤딩 순서, `📖 용어` 리스트 형식, 단일 별표 잔여 0건) 5개 파일 전부 수동 확인 통과. day5는 `🧪 실습`이 `📖 용어` 바로 앞에 정확히 위치.
- SVG 3개 모두 `<svg>`로 시작·`</svg>`로 끝나는 구조 확인(간이 점검).

## 남은 일

- Foundations 주차 2, 4, 6~11 / Professional 전체 9주 아직 미작성(이 포크 범위 밖).
