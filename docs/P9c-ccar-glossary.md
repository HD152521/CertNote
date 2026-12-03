# CCAR 콘텐츠 한글 용어 일람 (작성 중 누적)

> `docs/content-style-guide.md`의 AWS 한영 용어집은 Claude/Anthropic 용어를 다루지 않는다. 이 문서가 CCAR-F/CCAR-P day*.md 전체에서 같은 용어를 같은 표기로 쓰도록 묶는 단일 출처다. 새 용어를 쓰기 전에 이 표를 먼저 확인하고, 없으면 추가한다.

| 용어 | 쓸 표기 | 메모 |
|---|---|---|
| token | 토큰 | 음역 그대로 |
| context window | 컨텍스트 창 | "컨텍스트 윈도우"는 쓰지 않는다 |
| sampling | 샘플링 | |
| hallucination | 환각 | |
| agent | 에이전트 | |
| workflow | 워크플로 | |
| augmented LLM | 증강 LLM | |
| tool use | 도구 사용 | |
| tool | 도구 | |
| MCP (Model Context Protocol) | MCP | 영문 약어 그대로, 풀어 쓸 때는 "모델 컨텍스트 프로토콜" |
| prompt caching | 프롬프트 캐싱 | |
| context engineering | 컨텍스트 엔지니어링 | "prompt engineering(프롬프트 엔지니어링)"과 구분 |
| sub-agent | 서브에이전트 | 붙여 쓴다 |
| skill (Agent Skills) | 스킬 | |
| hook | 훅 | |
| sandbox | 샌드박스 | |
| permission mode | 권한 모드 | |
| deprecation | 사용 중단 | 첫 등장에 "(deprecation)" 괄호 병기 가능 |
| routing (model routing) | 라우팅 | |
| stateless | 상태 없음(stateless) | 첫 등장에 영문 병기 |
| stop_reason | stop_reason | 필드명이므로 영문 그대로(코드 서체) |
| streaming | 스트리밍 | |
| extended thinking | 확장 사고 | |
| structured output | 구조화 출력 | |
| guardrail | 가드레일 | |
| human-in-the-loop (HITL) | 사람 개입(HITL) | |
| orchestrator-worker | 오케스트레이터-워커 | |
| evaluator-optimizer | 평가자-최적화 | |
| lead agent / subagent | 리드 에이전트 / 서브에이전트 | |
| headless mode | 헤드리스 모드 | |

## 적용 범위

- Week 1 (F01~F05) 작성 완료 — 위 표의 토큰, 컨텍스트 창, 샘플링, 환각, 에이전트, 워크플로, 증강 LLM, 에이전트 프레임워크까지 썼다.
- 남은 97일 분량은 이 표를 계속 늘리며 작성해야 한다. 특히 블록 D4(MCP 용어)·D1(에이전트 아키텍처 세부)·D2(Claude Code 고유 용어)·DX(배포 용어) 진입 시 신규 용어가 많이 늘어난다.
