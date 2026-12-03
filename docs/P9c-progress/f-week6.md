# CCAR-F Week 6 진행 노트 (D5 컨텍스트 관리: 캐싱·압축·메모리·세션 인계·외부 접지)

- 작성 완료: `content/claude/ccar-f/week6/day1.md`~`day5.md` (F27 프롬프트 캐싱, F28 컨텍스트 편집과 압축, F29 에이전트 메모리, F30 세션 인계, F31 외부 지식 접지).
- 이 주차는 no-write-without-grounding 목록에 없음. F27은 지시대로 캐시 만료 시간·비용 배율 수치를 본문에 쓰지 않고 "공식 문서 확인"으로 돌렸다.
- 다이어그램 4개(day1~4): `ccar-f-w6-cache-prefix-reuse.svg`, `ccar-f-w6-context-edit-vs-compaction.svg`, `ccar-f-w6-memory-outside-context.svg`, `ccar-f-w6-session-handoff.svg`. day5(F31)는 비교표 3개로 충분하다고 판단해 신규 다이어그램 생략(week3 선례와 동일 패턴).
- 🧪 실습 박스: day5(마지막 날)에 A-2 표의 6주차 과제(컨텍스트 예산표 작성, 캐시 가능 구간 표시)를 그대로 가져와 적용. 📖 용어 바로 앞, 📝 연습 문제 바로 앞 순서 확인함.
- 신규 글로서리 제안 용어(공유 glossary 파일은 직접 안 건드림): 캐시 접두부/캐시 쓰기/캐시 읽기/캐시 만료(이미 week1 범위 밖, 신규), 컨텍스트 편집, 압축(compaction), 요약 손실, 메모리(에이전트 메모리)/메모리 도구/파일 기반 메모리/사실·선호, 장기 실행 하네스/진행 기록/체크포인트/세션 재개/멱등성, 접지(grounding)/검색 결과 콘텐츠/인용/RAG/컨텍스트 예산표.
- 자체 2차 검토: 제목 번호(Day1~5)·헤딩 순서(📌 바로 다음, 🧪→📖→📝 순서)·용어 리스트 형식(`- **용어** : 설명`) 수동 확인. 콜아웃(⚠️ 함정)은 파일당 1개로 제한 유지.
- `node scripts/audit-style.mjs content/claude/ccar-f/week6 --detail` 결과: **파일 5개 중 위반 0개, 총 0건**.
- SVG 4개 모두 `<svg>...</svg>` 단일 루트로 well-formed 확인. `^\*[^*]`(금지된 단일 별표 용어 줄) 잔여 0건(파일 5개 전부).
