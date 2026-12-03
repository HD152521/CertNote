# CCAR-F Week 10 — 진행 기록

작성: 2026-12-03 · 작성자: 단일 포크(서브에이전트 호출 없음)

## 쓴 파일

- `content/claude/ccar-f/week10/day1.md` — F49 서브에이전트 in Claude Code (F36 개념 한 줄 복습 후 Claude Code 구체화)
- `content/claude/ccar-f/week10/day2.md` — F58 플러그인과 MCP 연결 (MCP 개념은 F20·F24 참조로 한 줄만 복습, 범위·컨텍스트 비용·관리형 MCP 중심)
- `content/claude/ccar-f/week10/day3.md` — F50 비대화형 실행·CI·비용 운영 (정확한 플래그명은 안 쓰고 개념 수준으로, "공식 문서 확인" 절차로 돌림)
- `content/claude/ccar-f/week10/day4.md` — F59 시나리오 종합: 팀의 Claude Code 워크플로 설계 (**합성일** — 연습문제는 상황→제약(3개)→질문 구조 1문항, 블라인드로 재확인)
- `content/claude/ccar-f/week10/day5.md` — F51 배포 경로: 직접 API·클라우드 제공자·기업 앞단 (DX 블록 시작, 표가 아니라 "확인 절차"로 서술 — 커리큘럼의 명시적 경고 반영. 이 주 마지막 일차라 `🧪 실습` 포함, A-2 week10 실습 박스 텍스트를 그대로 채택)

## 다이어그램

- `public/diagrams/ccar-f-w10-subagent-delegate.svg` (day1)
- `public/diagrams/ccar-f-w10-plugin-bundle.svg` (day2)
- `public/diagrams/ccar-f-w10-headless-ci-flow.svg` (day3)
- day4(합성일)는 체크리스트/표로만 구성, 새 다이어그램 없음 — week3/day3(F60) 선례와 동일한 판단.
- `public/diagrams/ccar-f-w10-access-paths.svg` (day5) — 경로별 기능 차이는 표로 박지 않고 "경로가 존재한다"는 구조만 그림.

## 제안 용어 (공유 글로스터리에는 직접 안 넣음 — 총괄이 병합)

서브에이전트 정의, 격리된 컨텍스트, 허용 도구 목록, 위임 오버헤드, 합산 토큰 비용, 플러그인, 사용자 범위/프로젝트 범위, 관리형 MCP, 도구 정의 컨텍스트 비용, 헤드리스 모드, 비대화형 실행, 코드 리뷰 자동화, 턴당 토큰량, CLAUDE.md, 결정론적 자동화, 위험도, 역할별 권한 분리, 설계서, 직접 API, 클라우드 제공자 경유, 데이터 거주, 확인 절차.
(서브에이전트·헤드리스 모드는 기존 글로스터리에 이미 있어 그 표기를 그대로 따랐다.)

## 판단 사항

- F49는 "2차 학습" 지시대로 F36 개념을 한 줄 복습만 하고 Claude Code 구체화(정의 구성 요소, 도구 제한, 컨텍스트 비용)에 집중했다.
- F58도 MCP 개념 재설명 없이 Claude Code 설정 관점(범위, 컨텍스트 비용, 관리형 MCP)만 썼다.
- F50은 커리큘럼이 개념으로 `headless(-p)`를 명시했지만, 변동 리스크를 줄이려 본문에서는 정확한 플래그 표기를 쓰지 않고 "플래그 기반 비대화형 호출"로만 서술했다.
- F51은 "표를 외우지 않는다" 경고를 따라 기능 비교표 대신 5단계 확인 절차 표로 썼다. 연습 문제도 절차 선택 중심으로 설계.
- F59(day4) 연습문제는 10인 스타트업 시나리오 + 3제약(온보딩 시간, 포맷 무결성, 기계적 권한 분리)로 썼고, 블라인드로 다시 풀어 B만 세 제약을 모두 만족함을 확인했다.
- 처음 작성 때 day4에 `📖 용어` 섹션을 빠뜨렸다가(5,882자로 하한 3,000자 초과) self-review에서 발견해 5개 추가 — content-format.md 4절 위반을 직접 잡은 사례.
- 근거 불충분 보류 목록(F53~F56)에는 이번 주 어느 날도 해당하지 않는다.

## 검증

- `node scripts/audit-style.mjs content/claude/ccar-f/week10 --detail` → 초안에서 day5의 "가장 흔한 실수"(frequency 위반) 1건 발견·수정 후 위반 0건.
- 포맷 계약(헤딩 순서, `📖 용어` 리스트 형식, 단일 별표 잔여 0건) 5개 파일 전부 `awk` 스크립트 + 수동 확인으로 재검증 통과.
- `npx tsc --noEmit` 클린.
- SVG 4개 모두 `xml.dom.minidom`으로 파싱 성공(정상 XML).

## 남은 일

- Foundations 주차 4~9, 11 / Professional 주차 2~9 아직 미작성(다른 포크가 나머지를 맡을 수 있음).
- 공유 글로스터리 병합과 전체 2차 리뷰는 총괄 몫.
