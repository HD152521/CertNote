# CCAR-P Week 2 진행 노트 (P05, P11, P41, P03, P32)

- day1 = P05 참조 아키텍처 스케치 실습(새 출처 없음, 실습 중심). day2 = P11 Agent SDK 호스팅·세션(S15/S05/S16/R4 — R4는 커리큘럼상 L-only/미확인 표시, 본문에서 과도한 구체 주장 없이 일반 원칙만 씀). day3 = P41 SOL 종합(합성일) — 상황→5개 제약→질문 구조의 자체 작성 시나리오, 블라인드로 먼저 풀어 정답 B 하나만 성립함을 확인. day4 = P03 모델 선택·비용. day5 = P32 버전 관리·마이그레이션 + 이번 주 🧪 실습 박스(B-3 표의 "호스팅 대안 비교 + 모델 3종 가격 비교" 과제를 그대로 적용).
- 그라운딩 보류 목록(F53-56, P29/31/33/44/48/50/56)에 이번 주 날짜는 없음.
- 다이어그램 3개 신규: `ccar-p-w2-hosting-session.svg`(격리 환경·세션 저장소 분리), `ccar-p-w2-model-routing.svg`(난이도별 모델 라우팅), `ccar-p-w2-deprecation-migration.svg`(사용중단→재검증 5단계). day1·day3은 표 위주로 충분하다고 판단해 신규 다이어그램 생략(day3은 Foundations F60 선례와 동일하게 종합일은 체크리스트 표로 대체).
- 신규 용어 제안(공유 glossary에는 손대지 않음 — 총괄이 병합): 호스팅 레이어, 샌드박스 컨테이너, 세션 저장소, 관리형 호스팅, 모델 라우팅, 배치 처리, 실패 비용, 사용 중단(deprecation, 기존 glossary에 이미 있음 — 재확인), 모델 ID 고정, 회귀 평가, 기준선(baseline), 단계적 롤아웃, 승인 게이트, 건당 비용.
- `node scripts/audit-style.mjs content/claude/ccar-p/week2 --detail` → 파일 5개, 위반 0건. 제목/📌/📖/📝 순서 수동 확인 완료, 단일 별표 잔여 0, SVG 3개 well-formed(open/close 태그·엔티티 확인).
- git/`.claude/settings.json`/`src/**`/`content/claude/index.json`/`meta.json` draft 플래그 손대지 않음.
