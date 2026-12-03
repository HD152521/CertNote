# CCAR-F Week 7 진행 노트 (F32-F36)

- day1 = F32 (D5 컨텍스트 설계 종합, 합성일): 체크리스트 표 + 시나리오(문서 Q&A 에이전트, 제약 3개) + 상황→제약→질문 1문항(블라인드 풀이로 B 확인). 다이어그램 없음(F60 선례처럼 표로 충분).
- day2 = F33 에이전트 핵심 루프: `ccar-f-w7-agent-loop.svg` 신규.
- day3 = F34 워크플로 패턴(체이닝·라우팅·병렬화): `ccar-f-w7-workflow-patterns.svg` 신규(3패널).
- day4 = F35 오케스트레이터-워커·평가자-최적화: `ccar-f-w7-orchestrator-evaluator.svg` 신규(2패널).
- day5 = F36 멀티에이전트·서브에이전트 격리: `ccar-f-w7-subagent-isolation.svg` 신규 + 🧪 실습(A-2 표의 7주차 과제를 그대로 적용, `📖 용어` 바로 앞에 배치).

## 검사

- `node scripts/audit-style.mjs content/claude/ccar-f/week7 --detail` → 위반 0건.
- 헤딩 순서 수동 확인: `📌`가 제목 바로 다음, `📖`가 `📝` 바로 앞(day5는 `🧪`→`📖`→`📝`). 단일 별표(`^\*[^*]`) 잔여 0건, 보기 줄 끝 두 칸 트레일링 스페이스 전부 확인.
- SVG 4개 모두 `<svg>...</svg>` 형태로 정상.
- 콜아웃(⚠️ 함정)은 날마다 1개로 글당 한도(2개) 안.

## 글로서리 제안 (공유 파일은 직접 안 건드림 — 최종 통합 때 반영)

| 용어 | 제안 표기 |
|---|---|
| compaction | 압축(compaction) |
| memory tool | 메모리 도구 |
| context budget | 컨텍스트 예산(표) |
| cache prefix | 캐시 접두부 |
| termination condition | 종료 조건 |
| turn limit | 턴 한도 |
| chaining | 체이닝 |
| routing | 라우팅 |
| parallelization | 병렬화 |
| orchestrator-worker | 오케스트레이터-워커 (기존 글로서리에 이미 있음, 재확인) |
| evaluator-optimizer | 평가자-최적화 (기존 글로서리에 이미 있음, 재확인) |
| dynamic decomposition | 동적 분해 |
| lead agent | 리드 에이전트 (기존에 있음, 재확인) |
| isolated context | 격리된 컨텍스트 |
| delegation instruction | 위임 지시 |
| result synthesis | 결과 종합 |
| summary return | 요약 반환 |

## 판단 메모

- F32는 Week 6(F27~F31) 내용을 전제하는데 Week 6은 아직 다른 작업에서 작성 중일 수 있어, 캐싱·압축·메모리 용어를 이 날 처음 정의하는 셈으로 썼다. Week 6 완성본과 용어·설명이 어긋나면 최종 통합 때 맞춰야 한다.
- F36의 R4(멀티에이전트 연구 사례)는 본문에서 정확한 수치·사례를 인용하지 않고 "리드-서브 분업, 병렬 탐색, 토큰 비용 증가"라는 공식 에세이(E4)에도 나오는 일반적 패턴 수준으로만 썼다 — 과확신 방지.
- `src/**`, `.claude/settings.json`, git, `content/claude/index.json`, `meta.json`의 `draft` 플래그는 건드리지 않음.
