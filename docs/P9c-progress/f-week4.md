# CCAR-F Week 4 진행 노트 (F16, F18, F19, F20, F21 — 블록 D4 도구 설계와 MCP)

## 파일
- `content/claude/ccar-f/week4/day1.md` — F16 도구 정의와 설계 원칙(이름·설명·스키마·반환값, 구 F17 흡수)
- `content/claude/ccar-f/week4/day2.md` — F18 도구 호출 처리(오류·병렬·문제 해결)
- `content/claude/ccar-f/week4/day3.md` — F19 내장·서버 도구와 큰 도구 세트 다루기
- `content/claude/ccar-f/week4/day4.md` — F20 MCP란 무엇인가
- `content/claude/ccar-f/week4/day5.md` — F21 MCP 서버의 기능(도구·리소스·프롬프트) + 🧪 실습

## 다이어그램 (4개, 하우스 다크카드 스타일)
- `public/diagrams/ccar-f-w4-parallel-tool-calls.svg` (day2)
- `public/diagrams/ccar-f-w4-tool-context-crowding.svg` (day3)
- `public/diagrams/ccar-f-w4-mcp-host-client-server.svg` (day4)
- `public/diagrams/ccar-f-w4-mcp-capabilities.svg` (day5)
- day1은 표 위주라 다이어그램 없이 넘어갔다(도구 설명 비교는 표가 더 적합하다고 판단).

## 용어집 제안 (docs/P9c-ccar-glossary.md에 반영 필요, 직접 수정하지 않음)
| 용어 | 제안 표기 | 메모 |
|---|---|---|
| tool definition | 도구 정의 | |
| input schema | 입력 스키마 | |
| strict mode | 엄격 모드 | |
| namespace (tool) | 네임스페이스 | |
| is_error | is_error | 필드명, 영문 그대로 |
| parallel tool calls | 병렬 도구 호출 | |
| server tool | 서버 도구 | 기존 "클라이언트 도구"와 짝 |
| tool search | 도구 검색 | |
| programmatic tool calling | 프로그램식 도구 호출 | |
| host / client / server (MCP) | 호스트 / 클라이언트 / 서버 | |
| capability negotiation | 능력 협상 | |
| JSON-RPC | JSON-RPC | 영문 그대로 |
| resources (MCP) | 리소스 | |
| prompts (MCP) | 프롬프트(MCP 기능) | **주의**: 일반 "프롬프트(prompt engineering)"와 혼동 주의 — day5 본문에 명시적 구분 문장 넣음 |
| sampling (MCP) | 샘플링(MCP 기능) | **주의**: Day1의 "샘플링(다음 토큰)"과 동음이의 — day5 본문에 명시적 구분 문장 넣음 |
| elicitation | 엘리시테이션 | |
| roots | roots | 영문 그대로(고유 식별자 성격) |

## 판단한 것
- F21에서 "샘플링"·"프롬프트"라는 용어가 Day 1(D0)·블록 D3에서 쓴 같은 단어와 다른 뜻으로 쓰여서, 각 용어 설명에 "~와는 다른 뜻이다"를 명시적으로 넣었다. 용어집에도 동음이의 주의를 남겼다.
- F20(MCP)·F21은 "명령·플래그·버전"을 구체적으로 쓰지 않고 구조·역할 수준으로만 썼다(MCP 사양 버전 차이 등은 이 두 날이 심화 전 단계라 다루지 않음 — F22/F23이 그 몫).
- 이 주는 no-write-without-grounding 목록에 해당하는 날이 없다.

## 검증
- `node scripts/audit-style.mjs content/claude/ccar-f/week4 --detail` → 위반 0건
- 헤딩 순서(📌 제목 바로 다음, 📖→📝 직전, 🧪은 day5에서 📖 앞) 수동 확인 — 이상 없음
- `*용어 :` 단일 별표 잔여 줄 0건 (awk 검사)
- SVG 4개 모두 `<svg`로 시작, `</svg>`로 종료 확인

## 범위 준수
- git/`.claude/settings.json`/`src/**`/`content/claude/index.json`/meta.json의 draft 플래그 — 손대지 않음
