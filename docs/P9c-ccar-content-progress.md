# CCAR day*.md 작성 진행 기록

> 총괄(supervisor) 작업 로그. 작성 기준은 `docs/P9b-claude-architect-curriculum.md`, 형식은 `docs/content-format.md`+`docs/content-style-guide.md`, 용어는 `docs/P9c-ccar-glossary.md`.
> 이 세션은 서브에이전트 병렬화가 금지된 단일 실행으로 진행됐다 — 배치가 순차적이고 느리다.

## 완료

- **Foundations Week 1 (D0 입문, F01~F05)** — `content/claude/ccar-f/week1/day1~5.md` 5개 전부 작성 완료.
  - day1(F01 생성형 AI·LLM), day2(F02 모델 계열·선택 기준), day3(F03 네 가지 접근 경로), day4(F04 API 호출 해부), day5(F05 워크플로·에이전트 용어 지도 + 주차 실습 박스).
  - 다이어그램 2개 신설: `public/diagrams/ccar-next-token-loop.svg`(day1), `public/diagrams/ccar-workflow-vs-agent.svg`(day5).
  - 리뷰: 같은 실행 안에서 자체 재검토(형식·용어·톤)만 거쳤다. 독립 리뷰어 패스는 수행하지 못했다(서브에이전트 금지로 2인 검수 체계를 못 돌렸다) — **사람 검수 전 게이트가 비어 있다는 뜻이니, 공개 전 별도 검수가 필요하다.**
  - 금지 소스 항목(F53~F56) 해당 없음 — Week 1은 전부 공식 출처(P01·P03·P16·P25·P27·P30·P31·P33·P34·K01·S01·P53·P54·P56·E1) 범위 안.

## 남음 (미시작)

- Foundations Week 2~11 (F06~F61, 50일)
- Professional Week 1~9 전체 (P01~P57, 45일)
- 미시작 분량에 대해서는 파일을 하나도 쓰지 않았다 — 존재하지 않는 파일을 쓴 것처럼 보고하지 않는다.

## 다음 실행자에게

1. 이 문서와 `docs/P9c-ccar-glossary.md`를 먼저 읽고 이어서 쓴다.
2. Week 2부터는 서브에이전트 병렬화가 허용된 세션에서 진행하면(이 실행은 금지됐다) "주 단위 작성 + 독립 리뷰어 1패스" 구조를 그대로 쓸 수 있다.
3. `node scripts/audit-style.mjs content/claude --detail`, `node scripts/audit-content.mjs`, `npx tsc --noEmit`을 주 단위로 돌려 누적 오류를 조기에 잡는다.
4. 섹션/라우팅 등록(`src/lib/category.ts`, `src/lib/levels.ts`, `src/app/(ko)/claude/**`)과 `content/claude/index.json` 등록, `meta.json`의 `draft` 해제는 **100일이 다 끝난 뒤** 사람이 한 번에 처리한다. 지금 건드리지 않는다.
