# CCAR-P Week 3 진행 노트 (P51, P52, P53, P54, P02)

- 작성 완료: `content/claude/ccar-p/week3/day1.md`~`day5.md`.
  - day1 = P51 프롬프트 자산 관리와 버전 관리
  - day2 = P52 컨텍스트 윈도우와 캐싱 전략 설계 (만료 시간·배율 등 구체 수치는 "공식 문서 확인 절차"로 돌리고 본문에 박지 않음)
  - day3 = P53 확장 사고·구조화 출력 적용 판단
  - day4 = P54 (MPC 합성일) — 단일 상황→제약(4개: 지연·비용·정확도·규모)→질문 시나리오, 블라인드 풀이로 B만 네 제약을 모두 만족함을 확인
  - day5 = P02 제공 경로 선택 — F51 심화로 프레이밍, 고정 비교표 대신 확인 절차로 서술(주의 사항 준수). 이번 주 🧪 실습 박스(주차별 실습표의 "프롬프트 버전 관리 규칙 + 컨텍스트 예산표" 과제)를 여기 배치(🧪→📖→📝 순서, week1 선례와 동일).
- 다이어그램 3개(신규): `public/diagrams/ccar-p-w3-prompt-versioning.svg`, `ccar-p-w3-context-budget.svg`, `ccar-p-w3-provider-routes.svg`. day3·day4는 표/체크리스트로 충분하다고 판단해 다이어그램 생략.
- 새 용어(글로스리 반영 제안, 직접 편집하지 않음): 프롬프트 자산, 회귀(프롬프트 변경), 캐시 접두부, 컨텍스트 오염/열화, 형식 보장/내용 보장, 제공 경로, 데이터 거주, 청구 주체.
- `node scripts/audit-style.mjs content/claude/ccar-p/week3 --detail` 실행 결과: 아래 참고.
- 범위 준수: git/`.claude/settings.json`/`src/**`/`content/claude/index.json`/`meta.json` draft 플래그 모두 손대지 않음.
