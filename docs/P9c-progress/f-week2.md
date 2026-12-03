# CCAR-F Week 2 진행 기록 (F06-F10, 블록 D3 — 프롬프트 엔지니어링 I)

- 작성: `content/claude/ccar-f/week2/day1.md`~`day5.md` (F06 기본 골격 / F07 시스템 프롬프트 / F08 few-shot·XML 태그 / F09 추론·확장 사고 / F10 구조화 출력).
- 다이어그램 2개 신설: `public/diagrams/ccar-f-w2-prompt-anatomy.svg`(맥락·작업·출력형식 3조각→모델), `public/diagrams/ccar-f-w2-thinking-budget.svg`(일반 응답 vs 확장 사고 2단 흐름). 기존 하우스 스타일(다크 카드, title/desc, 팔레트)을 그대로 따름. node로 태그 균형 확인함(별도 XML 파서는 환경에 python3가 없어 생략, 수동 밸런스 체크로 대체).
- day5에 주차 실습 박스(🧪 실습)를 넣음 — A-2 week2 실습 과제("모호한 판 vs 고친 판 + 5항목 체크리스트") 그대로 채택. 처음엔 📖 용어 뒤에 놓는 실수를 했다가 스펙(용어 앞)대로 재배치함.
- 연습 문제는 전부 단순 4지선다 개념 확인형(요청된 합성/종합 일차 아님 — F06~F10 중 종합일은 없음, F60이 다음 주차에 따로 있음).
- 용어 일람(`docs/P9c-ccar-glossary.md`)에 반영 제안할 신규 용어: 명시성(기재됨), 맥락 제공(기재됨), 지시 순서(기재됨), 성공 기준, 페르소나, 프롬프트 누출, few-shot 프롬프팅, zero-shot 프롬프팅, 구획 태그, 추론 유도, 사고 블록, 사고 예산, 구조화 출력, 스키마 제약 — 파일 자체는 건드리지 않음(지시대로).
- 판단: 자기 오타 두 건(경계 사례 문단, 🧪 실습 위치) 2차 검토에서 발견해 수정. 그 외 특이 판단 없음 — F06~F10은 출처 보류 목록에 없어 전부 정상 작성.
- 검사: `node scripts/audit-style.mjs content/claude/ccar-f/week2 --detail` → 위반 0건. content-format.md 구조 체크(핵심정리 위치, 용어/연습문제 순서, 단일 별표 잔여 0건) 전부 통과.
