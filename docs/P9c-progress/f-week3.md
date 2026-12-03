# CCAR-F Week 3 — 진행 기록

작성: 2026-12-03 · 작성자: 단일 포크(서브에이전트 호출 없음)

## 쓴 파일

- `content/claude/ccar-f/week3/day1.md` — F12 평가부터: 성공 기준·테스트 세트·모델 변경 회귀
- `content/claude/ccar-f/week3/day2.md` — F13 신뢰성 높이기: 일관성·환각·탈옥 방어
- `content/claude/ccar-f/week3/day3.md` — F60 시나리오 종합: 프롬프트 한 벌 설계하기 (**합성일** — 연습문제는 상황→제약(3개)→질문 구조 1문항)
- `content/claude/ccar-f/week3/day4.md` — F45 Claude Code 개요 맛보기: 에이전트식 코딩 루프 (명령어·플래그·패키지명 등 변동 잦은 세부는 쓰지 않고 개념 수준으로만 서술)
- `content/claude/ccar-f/week3/day5.md` — F15 도구 사용이 무엇인가: 한 바퀴 돌려 보기 (이 주의 마지막 일차라 `🧪 실습` 포함, A-2 week3 실습 박스 텍스트를 그대로 채택)

## 다이어그램

- `public/diagrams/ccar-f-w3-eval-regression-loop.svg` (day1)
- `public/diagrams/ccar-f-w3-layered-defense.svg` (day2)
- `public/diagrams/ccar-f-w3-explore-plan-implement-verify.svg` (day4)
- `public/diagrams/ccar-f-w3-tool-use-roundtrip.svg` (day5)
- day3(합성일)은 새 구조 개념이 아니라 체크리스트 적용 연습이라 다이어그램 없이 표로만 구성 — 의도적 판단.

## 제안 용어(공유 글로스터리에는 직접 안 넣음 — 총괄이 병합)

성공 기준, 테스트 세트, 대표 사례, 극단 사례, 회귀, 모델 기반 채점, 일관성, 탈옥, 프롬프트 누출, 다층 방어, 프롬프트 한 벌, 확신도, 설계서, 에이전트식 코딩, 표면, 공유 설정, tool_use 블록, tool_result, 클라이언트 도구, 서버 도구, 도구 루프.
(근거 접지·사용 중단은 기존 글로스터리에 이미 있어 그대로 사용.)

## 판단 사항

- F60(day3) 연습문제는 지시대로 상황→제약→질문 구조로 썼고, 제시한 4개 선택지를 블라인드로 다시 풀어 B만 세 제약을 전부 만족함을 확인했다.
- F45(day4)는 Claude Code 세부 문서가 자주 바뀐다는 커리큘럼의 경고에 따라 설정 파일 이름·명령·플래그를 전혀 적지 않고 "공유 설정"처럼 개념어로만 썼다. 세부는 F46~ 날짜에서 다룬다고 본문에 명시.
- 근거 불충분 보류 목록(F53~F56, Professional 쪽)에는 이번 주 어느 날도 해당하지 않는다.

## 검증

- `node scripts/audit-style.mjs content/claude/ccar-f/week3 --detail` → 위반 0건.
- 포맷 계약(헤딩 순서, `📖 용어` 리스트 형식, 단일 별표 잔여 0건) 5개 파일 전부 수동 확인 통과.
- SVG 4개 모두 `<svg>`로 시작·`</svg>`로 끝나는 구조 확인(간이 점검, 전체 XML 파서 검증은 아님).

## 남은 일

- Foundations 주차 2, 4~11 / Professional 전체 9주 아직 미작성.
- 공유 글로스터리(`docs/P9c-ccar-glossary.md`) 병합과 전체 2차 리뷰는 총괄 몫.
