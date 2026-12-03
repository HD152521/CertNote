# Claude Certified Architect 트랙 추가 — 논의·조사 기록 (2026-12-02)

**아직 코드는 바꾸지 않았다. 계획서도 아직 쓰지 않았다.** 이 문서는 지금까지 합의한 방향과 조사 결과, 남은 확인 항목만 기록한다.

## 1. 합의한 방향 (사용자 결정)
- 사용자가 직접 Claude Certified Architect(Professional)를 준비 중이라, CertNote 에 같은 자격증 트랙을 만든다.
- 사이트 목적이 "자격증 학습"이므로 **자격증 느낌으로 간다**: Foundations 와 Professional **2개**를 만든다(레벨 라벨 foundational / professional).
- 내용에 기본적인 AI 아키텍처가 있어 AI 입문자에게도 도움이 된다는 판단(입문 층은 범위 미정).
- 조사는 낮은 모델(Haiku)로 수행했다.

## 2. 공식 사이트 (12-02 확인)
| 구분 | 주소 | 비고 |
|---|---|---|
| 파트너 아카데미 | `anthropic-partners.skilljar.com` | 시험 가이드·등록. 자동 열람 시 HTTP 403, 로그인 필요. **로그인은 사용자가 직접** |
| Foundations 접근 요청 | `anthropic.skilljar.com/claude-certified-architect-foundations-access-request` | 검색 결과에만 나옴 |
| Professional 페이지 | `anthropic-partners.skilljar.com/claude-certified-architect-professional-certification` | 사용자가 알려 준 주소. 403 으로 못 읽음 |
| 역할별 자격증 소개 | `claude.com/resources/articles/four-role-based-claude-certifications` | 공개 페이지일 가능성, **아직 읽지 않음** |
| FAQ | `anthropic-partners.skilljar.com/page/faq-certifications` | 시험 범위는 시험 가이드가 정본이라고 안내(검색 요약) |

검색 요약 기준으로 공식 쪽에서 보인 것: Foundations 응시료 $125(파트너 인증 페이지), 응시는 Claude Partner Network 회원이 회사 계정으로 등록. 원문은 직접 읽지 못했다.

## 3. 다음 단계
1. 사용자가 로그인된 브라우저에서 Professional·Foundations 페이지의 **도메인 전체와 비중, 문항 수·시간·합격 점수·응시료, 응시 자격, 시험 가이드 버전·날짜**를 붙여 준다(시험 가이드 PDF 전체나 문제 원문은 붙이지 않는다).
2. 그 값으로 "공식 확인 필요" 칸을 채워 계획서(`docs/P10-...` 또는 이 문서 후속)를 쓴다.
3. 계획서 승인 후 구현. 구현 쟁점: 새 "AI" 섹션 vs 기존 섹션(`src/lib/category.ts`), `scripts/sync-content.mjs` CERTS, exam-info 스키마, 허브·사이드바·사이트맵.
4. 콘텐츠 원칙: 실제 시험 문제·유출 자료 사용 금지, 공개된 도메인·과업 범위만 쓰고 자체 작성 문제는 `docs/exam-style-guide.md` 를 따른다.

---

# 부록: 조사 원문 (Haiku 에이전트 결과)

- 조사일: 2026-12-02
- 방식: 읽기 전용 WebSearch + 일부 WebFetch. 로그인·가입·결제·파일 다운로드 없음.
- 핵심 한계: Anthropic 공식 페이지(anthropic-partners.skilljar.com)는 WebFetch 시 HTTP 403. 공식 시험 가이드 PDF는 제3자 사이트에 호스팅된 사본만 검색으로 확인했고, 본문은 열지 않았다(다운로드 회피). 따라서 아래 수치 대부분은 **공식 미확인**이다.

## (a) Foundations 요약

| 항목 | 내용 | 출처 종류 / 확인 상태 |
|---|---|---|
| 정식 이름 | Claude Certified Architect — Foundations | 제3자 다수 일치. 공식 페이지 403으로 원문 확인 못 함 |
| 시험 코드 | CCAR-F (CCA-F는 통용 약칭) | 제3자 다수. 한 제3자 사이트는 가이드 표지에 CCAR-F 표기 있다고 함(원본 미확인) |
| 대상 | 실무 6개월 이상 Claude API·Agent SDK·Claude Code·MCP 경험자 (가이드 대상자 서술) | 제3자 요약. 공식 문구 미확인 |
| 문항 수 / 시간 | 60문항 / 120분 (다수 제3자). 한 출처는 문항 수가 Anthropic FAQ·Pearson 페이지에 없다고 주장 | 공식 미확인 |
| 문제 유형 | 객관식(정답 1 + 오답 3 형태, 한 후기 설명), 6개 시나리오 중 4개에 문항 연결 | 제3자 |
| 합격 점수 | 720 / 1,000 | 제3자 다수 |
| 감독 | Pearson VUE, 온라인(OnVUE) 또는 시험장. 한 후기: closed book, AI 도구 사용 불가 | 제3자. Pearson 측 확인 못 함 |
| 응시료 | $125 (제3자 다수). 한국어 후기 1건은 "당시 무료"라고 기술 (상충) | 공식 미확인 |
| 유효기간 | 12개월 (제3자 1건, 다른 출처는 재인증 조건 언급) | 공식 미확인 |
| 재응시 규정 | 확인 못 함 | — |
| 언어 | 확인 못 함 (영문 자료만 확인) | — |

## (b) Professional 요약

| 항목 | 내용 | 출처 종류 / 확인 상태 |
|---|---|---|
| 정식 이름 | Claude Certified Architect — Professional (CCAR-P) | 제3자 다수 |
| 대상 | 기업 규모 Claude 시스템 설계·거버넌스 담당 시니어 아키텍트 (Anthropic 측 설명이라고 제3자가 인용) | 공식 미확인 |
| 문항 수 / 시간 | 상충: (1) 63문항 standalone, 7 도메인 / (2) 2026-12-07부터 70문항(60 채점 + 10 비채점), 120분 | 공식 미확인. 상충 |
| 합격 점수 | 720 / 1,000 (제3자 1건) | 공식 미확인 |
| 응시료 | $175 (파트너 할인 전), 제3자 다수 | 공식 미확인 |
| 감독 | Pearson VUE | 제3자 |
| 선행 요건 | 없음 (제3자 1건 명시). 권장 경력: 아키텍처/플랫폼 엔지니어링 3년 이상 + 프로덕션 Claude 6개월 이상 (제3자 비교표) | 공식 미확인 |

## (c) 도메인·비중

| 시험 | 도메인 | 비중 | 출처 | 공식 여부 |
|---|---|---|---|---|
| Foundations | Agentic Architecture & Orchestration | 27% | 제3자 다수 일치 (studytech.ai, digitalstrategy-ai 등 계열) | 공식 미확인 |
| Foundations | Claude Code Configuration & Workflows | 20% | 동일 | 공식 미확인 |
| Foundations | Prompt Engineering | 20% | 동일 | 공식 미확인 |
| Foundations | Tool Design & MCP | 18% | 동일 | 공식 미확인 |
| Foundations | Context Management | 15% | 동일 | 공식 미확인 |
| Foundations | 합계 100%. 과업(task statement) 30개 (제3자 1건) | — | 공식 미확인 |
| Professional | Integration | 19% (제3자 1건) | 공식 미확인 |
| Professional | 나머지 도메인 비중 | 확인 못 함 | — |
| Professional | 7개 도메인 중 Professional 전용 도메인: 거버넌스·리스크, 이해관계자 커뮤니케이션·수명주기, 개발자 역량화 (제3자 1건) | 공식 미확인 |

Foundations 도메인 명칭은 여러 제3자가 같은 이름·비중을 반복하지만 독립 출처가 아니라 같은 원문을 베낀 것일 가능성이 있다. 공식 PDF로 대조하기 전까지 "공식 미확인"으로 둔다.

## (d) 응시 자격 결론

- **결론: 확인 못 함 (단, 파트너 전용 경향이 강하게 보고됨).**
- 근거(제3자): 여러 사이트가 "Claude Partner Network 소속 조직 직원만 응시"라고 쓰고, 한 출처는 Pearson 등록 페이지 문구를 인용하며 "개인은 직접 등록하지 않고 조직을 통해 등록"이라고 함. 반면 한 출처는 "파트너 조직 소속 18세 이상 개인"이라고 함 → 상충.
- 한국어 후기(velog): 파트너사 소속이어야 신청 가능, 회사 이메일로 로그인 필요. 응시 자격 제한 명시.
- 한국 응시 가능 여부: 확인 못 함 (Pearson 지역 정책 미확인).
- 등록 경로(제3자): claude.com/partners → Anthropic Partner Academy/Skilljar → Pearson VUE 결제·예약. 공식 페이지 미확인.
- 선행 요건: Foundations → Professional 선행 필요 없음 (제3자 1건). 상충 없음 확인 못 함.

## (e) 확인 못 한 것

1. 공식 시험 가이드 원문(도메인·비중·문항 수). 공식 Skilljar 403, 제3자 사본 버전 상충(v1.0 2026-07 vs v1.1 2026-11).
2. Foundations 문항 수(60 주장) 과 시험 시간, 합격 점수의 공식 확인.
3. 응시료 ($125 / $175 / "무료" 상충), 유효기간, 재응시 규정, 취소 정책 (48시간 vs 1시간 상충).
4. Professional 문항 수(63 vs 70), 도메인 전체 목록과 비중.
5. 응시 자격: 파트너 전용 여부, 개인 응시, 한국 응시 가능 여부.
6. 공식 학습 자료(Anthropic Academy 강의 목록·무료 여부), 권장 사전 지식의 공식 문구.
7. 출시일. Foundations 출시 시점과 "Pearson 이관 2026-06", "Credly 배지 2026" 주장은 제3자 1건씩이라 미확인.
8. 한국어 공식 지원 여부: 확인 못 함.
9. 2026-12-07 변경 예정 내용의 실제 공지 여부: 확인 못 함.

## (f) 어긋나는 정보 표

| 항목 | 주장 A | 주장 B | 비고 |
|---|---|---|---|
| Foundations 응시료 | $125 (다수) | 무료 (한국어 후기, 과거 시점) | 시점 차이 가능 |
| Professional 문항 | 63 문항, standalone (제3자 1) | 70 문항(60+10), 2026-12-07~ (제3자 2) | 공식 미확인 |
| 시험 종류 수 | 4종 (Associate, Developer Foundations, Architect Foundations, Architect Professional) | 5종 (제3자) | 목록 구성 차이 |
| 응시 자격 | 파트너 조직 소속만 | 파트너 소속 18세 이상 개인 | 상충 |
| 가이드 버전 | v1.1, 2026-11 효력, CCAR-F | v1.0, 2026-07 | 공식 PDF 미확인 |
| 취소 정책 | 48시간 (Pearson 페이지) | 온라인 시험 1시간 (가이드) | 공식 미확인 |
| Foundations 난이도 | 가장 어렵고 암기량 많음 (한국어 후기) | Professional보다 쉬움 (다른 후기) | 주관 평가 |
| 감독 방식 | 온라인 감독 closed book | 확인 못 함 | — |
| Foundations 문항 수 | 60 문항 | 문항 수 FAQ·Pearson에 없음 | 상충 |

## 출처 (구분: 공식 / 제3자)

공식 (실제 열람은 못 함, 검색 결과 메타에만 나옴):
- https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification (WebFetch 403, 원문 미확인)
- https://claude.com/partners (제3자가 등록 경로로 언급, 직접 확인 못 함)

제3자:
- https://github.com/dnacenta/claude-certified-architect (비공식 스터디 가이드, 제휴 아님 명시)
- https://claudearchitectcertification.com/exam-guide (60문항·720점)
- https://www.whizlabs.com/blog/cca-f-exam-guide/
- https://www.nbh.co/learn/claude-certified-architect-foundations-exam/
- https://aicertguides.com/blog/claude-certified-architect-foundations-exam-guide
- https://passitexams.com/articles/claude-certified-architect-foundations-exam-guide/
- https://dev.to/aws-builders/the-claude-certified-architect-exam-5-domains-6-scenarios-and-everything-you-need-to-know-4le3
- https://trainingcamp.com/articles/claude-certifications-explained-all-four-anthropic-exams-costs-and-who-can-take-them/
- https://yu-wenhao.com/en/blog/anthropic-claude-certifications/
- https://aicertguides.com/blog/claude-certified-architect-professional-exam-guide
- https://preporato.com/blog/claude-certified-architect-professional-complete-guide-2026
- https://www.educative.io/courses/claude-certified-architect-professional-exam/what-this-exam-tests
- https://vanja.io/claude-certification/
- https://youraidept.com/network/claude-certification
- https://claudearchitectcertification.com/claude-certification
- https://www.claudecertifiedarchitects.com/register/
- https://brunch.co.kr/@hanjoongil-dev/4 (한국어 후기)
- https://velog.io/@railgunofpku/claudeCertAllClear (한국어 후기)
- https://aiwithsachin.substack.com/p/i-passed-the-claude-certified-architect
- https://studytech.ai/blog/claude-certified-architect-exam-guide
- https://digitalstrategy-ai.com/claude-certified-architect-guide
- https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf (호스팅 PDF 사본, 열지 않음, 공식 여부 미확인)

한국어 자료: 후기 2건 (위 brunch, velog). 한국어 공식 지원 및 한국어 강의는 확인 못 함.
