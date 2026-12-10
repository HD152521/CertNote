# MLA-C02 갭 분석 (C01 → C02 변경분만)

기준일 2026-12-10. 트랙 경로는 `content/aws-certs/mla-c01/`(영문 `content/en/mla-c01/`)이고 URL·문항 id 때문에 slug 는 `mla-c01` 그대로다(DVA·SAP 와 같은 방식). 표시 코드·시험 정보는 MLA-C02 로 바꿨다.
판정: **있음 / 부분 / 없음 / 이번 PR 에서 채움(W11)**. 관련 구절을 grep 으로 확인한 판정이며 50일 전문 통독은 아니다.

## 1. 확정한 시험 사실과 근거

| 항목 | 값 | 근거 |
|---|---|---|
| 도메인과 비중 | C02: 28 / 24 / 24 / 24 (이전 C01: 28 / 26 / 22 / 24) | [비교표](https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-02/mla-02-comparison.html), [시험 가이드](https://docs.aws.amazon.com/aws-certification/latest/machine-learning-engineer-associate-02/machine-learning-engineer-associate-02.html) |
| 도메인 이름 | 1 ML·AI를 위한 데이터 준비 / 2 ML 모델 및 FM 개발 / 3 ML·AI 워크플로 배포·오케스트레이션 / 4 ML·AI 솔루션 운영·모니터링·보안 | 같음 |
| 문항 수 | 65문항 = 채점 50 + 비채점 15 | 시험 가이드 "Exam content" |
| 합격 점수 | 100~1,000 스케일, 최소 720 | 시험 가이드 "Exam results" |
| MLA-C01 사용 기간 | "2026-09-28까지"(영어), MLA-C02 는 "2026-09-29부터" | 비교표 첫 문단 |
| 영어 C01 마지막 응시일 | 2026-09-28 | [AWS 시험 페이지](https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/) |
| 한국어·일본어·중국어(간체) C01 | **C02 정식 출시(GA) 때까지 응시 가능**, GA 날짜는 시험 페이지에 "TBD" | 같음 |
| C02 현재 상태 | **영어 베타**, 시험 코드 **ME1-C02**, 등록 2026-09-01 시작·응시 2026-09-29 시작, 베타 85문항·170분·$75 | 같음 |

### 확인하지 못한 값 (단정하지 않음)
- **GA 날짜**: 감사 보고서가 적은 "MLA-C01 은 2027-01-14 에 모든 언어에서 종료"는 2차 출처(검색 결과·제3자 사이트)에서만 반복되고, AWS 시험 페이지는 GA 를 TBD 로 적는다. 공식 블로그 본문(`aws.amazon.com/blogs/training-and-certification/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/`)은 자동 수집으로는 본문을 읽지 못했다. 따라서 **2027-01-14 는 "확인 필요"** 이며 사이트에는 쓰지 않았다. 보고서의 두 서술(2027-01-14 vs 2026-09-28)은 언어별 일정 차이로 둘 다 설명된다(영어 C01 은 09-28 종료, 나머지 언어는 GA 까지).
- **GA 시점 시험 시간·응시료·지원 언어**: 가이드에 시간이 없고, 페이지의 170분·$75 는 베타 값이다. 사이트 시험 정보의 130분·$150 은 C01 값을 그대로 둔 것이며 형식 필드와 FAQ 에 "확인 필요"로 밝혔다(스키마가 숫자 필드를 요구해 비울 수 없다).
- 베타 문항 수(85)와 가이드(65)의 차이: 베타 형식이라는 해석이 자연스럽지만 공식 설명은 못 찾았다.

## 2. 신규 항목 vs 노트 상태

작업 번호는 시험 가이드 비교표의 "Additions" 목록이다.

### 도메인 1 (28%)

| 항목 | 노트 상태 | 조치 |
|---|---|---|
| 1.1.7 벡터 DB 구성(OpenSearch·pgvector·S3) | 없음 | **W11D1 채움** |
| 1.1.8 다양한 데이터 유형(텍스트·이미지·오디오) 수집·저장 | 부분: 텍스트·정형 중심(`week2`) | W11D1 에서 흐름만, 심화 남음 |
| 1.2.5 임베딩 모델 구성·사용 | 없음 | **W11D1 채움** |
| 1.2.6 고급 텍스트 전처리(토큰화·도메인 증강) | 부분: 특성 공학의 텍스트 변환(`week3/day1`) | W11D1 에서 언급, 심화 남음 |
| 1.2.7 RAG 문서 준비(청킹·메타데이터) | 없음 | **W11D1 채움** |
| 1.2.8 마스킹·삭제·익명화 | 부분: Macie 언급(`week5/day3`) | W11D1 채움(Macie·Comprehend) |
| 1.2.9 FM 파인튜닝·지속 사전 학습·증류용 데이터 | 없음 | **W11D1 채움** (지속 사전 학습의 Bedrock 지원 모델은 확인 필요) |
| 1.3.4 멀티모달 편향 지표 | 부분: Clarify 편향(`week3/day4`, 표 형식 위주) | 남음 |
| 1.3.6 AI 학습 데이터 무결성(쌍 검증·안전성 선별) | 없음 | **W11D1 채움** |
| 1.3.7 정제(이상치·결측·중복 제거) | 있음: DataBrew·Glue(`week2`, `week3`) | 없음 |

### 도메인 2 (24%)

| 항목 | 노트 상태 | 조치 |
|---|---|---|
| 2.1.1 Bedrock FM 평가·선택 | 부분: Bedrock 한 줄 소개(`week1/day3`) | **W11D2 채움** |
| 2.1.2 FM 파인튜닝 전략 | 부분: JumpStart 전이학습(`week4/day4`). 모의고사 #25·#39 에 Bedrock·JumpStart 파인튜닝 문항 | **W11D2 채움** |
| 2.1.4 맞춤 vs 관리형 vs 사전학습 vs FM 절충 | 부분: AI 서비스 vs SageMaker(`week1/day3`) | **W11D2 채움** |
| 2.1.5 RAG 아키텍처 패턴 선택 | 없음 | **W11D3 채움** |
| 2.1.7 성능·지연·비용 절충 | 부분: 추론 옵션 비용(`week6`) | W11D2·D5 에서 FM 관점 채움 |
| 2.2.8 맞춤화 기법(프롬프트·파인튜닝) | 없음 | **W11D2 채움** |
| 2.2.9 검색 컴포넌트·임베딩 최적화 | 없음 | **W11D3 채움** |
| 2.3.7 사람 평가(HITL) | 부분: Ground Truth 언급(`week7`)(신규 고객 마감) | W11D3 에서 Bedrock 평가 관점 |
| 2.3.8 NLP 지표(BLEU·ROUGE·BERTScore) | 없음 | **W11D3 채움** |
| 2.3.9 AI 평가(LLM-as-a-judge·편향 탐지) | 없음 | **W11D3 채움** |
| 2.3.10 RAG 모니터링·검색 정확도 | 없음 | **W11D3 채움** |

### 도메인 3 (24%)

| 항목 | 노트 상태 | 조치 |
|---|---|---|
| 3.1.4 FM 배포 옵션 선택 | 부분: 추론 4옵션(`week6`)은 SageMaker 만 | **W11D4 채움** |
| 3.1.5 외부 모델 가져오기(SageMaker·Custom Model Import) | 없음 | **W11D2 채움** |
| 3.1.6 에이전트 배포·통신 프로토콜(MCP·A2A) | 없음 | **W11D4 채움** |
| 3.1.7 FM 호스팅·자원 할당 | 없음 | W11D4 채움 |
| 3.1.8 RAG 구성(검색 전략·재순위화) | 없음 | **W11D3 채움** |
| 3.2.7 Bedrock 지식 기반(벡터 DB·인덱싱·검색 최적화) | 없음 | **W11D3 채움** |
| 3.2.8 검색 파이프라인 | 없음 | W11D3 채움 |
| 3.2.9 에이전트 상태 관리 | 없음 | **W11D4 채움** (AgentCore Memory) |
| 3.2.10 GPU 워크로드 스케일링 | 부분: 엔드포인트 오토스케일링(`week6/day2`) | W11D4 에서 GPU 관점 언급 |
| 3.2.11 에이전트 워크플로 인프라 | 없음 | W11D4 채움 |
| 3.3.7 프롬프트 관리 | 없음 | **W11D4 채움** |
| 3.3.8 에이전트 배포 파이프라인·버전 | 없음 | W11D4 채움(개념 수준. AgentCore 배포 절차 상세는 남음) |
| 3.3.9 프롬프트 테스트 | 없음 | W11D4 채움 |
| 3.3.10 파인튜닝 모델 버전 배포 자동화 | 부분: Model Registry·Pipelines(`week7`) | W11D4 에서 연결 |
| 3.3.11 RAG 갱신 파이프라인 | 없음 | W11D3·D4 채움 |

### 도메인 4 (24%)

| 항목 | 노트 상태 | 조치 |
|---|---|---|
| 4.1.5 에이전트 성능·조정 실패·도구 실패 모니터링 | 없음 | **W11D5 채움** |
| 4.1.6 FM 성능 모니터링(Bedrock 평가) | 없음 | W11D5 채움 |
| 4.2.7 FM 추론 비용 평가 | 없음 | **W11D5 채움** |
| 4.2.8 에이전트 자원 소비 | 없음 | W11D5 에서 요금 구조만 언급 |
| 4.2.9 FM 추론 비용 관리(사용 최적화) | 없음 | W11D5 채움(캐싱·배치) |
| 4.2.10 AI 비용 패턴(토큰·임베딩·벡터 저장) | 없음 | W11D5 채움 |
| 4.3.1 CI/CD 보안(CodeGuru·Inspector) | 없음 | W11D5 채움 |
| 4.3.8 FM 자격 증명 유형(API 키·IAM) | 없음 | **W11D5 채움** |
| 4.3.9 안전장치·민감 정보 보호(Guardrails) | 부분: SageMaker 쪽 보안만(`week9`) | **W11D5 채움** |

## 3. 삭제된 항목 (덜 강조할 것)

| C01 항목 | 노트 위치 | 조치 |
|---|---|---|
| 학습용 데이터 로드 구성(EFS·FSx) 1.3 | `week4/day1`, `week5/day2` 등 | 삭제하지 않음. 공식 삭제 항목이라 비중만 낮추는 것을 권장(미조치) |
| 사용자 지정 데이터셋으로 사전학습 모델 파인튜닝(Bedrock·JumpStart) 2.2 | `week4/day4` | C02 에서는 FM 파인튜닝 항목(2.1.2·2.2.8)으로 대체됨. 내용은 유효 |
| 모델 크기 줄이기(가지치기·압축) 2.2 | `week4`·`week6` 곳곳 | 미조치, 비중 낮춤 권장 |
| 엣지 모델 최적화(SageMaker Neo) 3.1 | `week6/day3` | 미조치 |
| SageMaker BYOC 3.2 | `week5/day1` | 미조치. 커스텀 학습 스크립트 모드는 계속 유효 |
| EventBridge 인프라 모니터링 4.2 | `week8` | 미조치 |
| 용량 문제 해결(프로비저닝된 동시성·쿼터·오토스케일링) 4.2 | `week6/day1·day4` | 미조치 |

삭제 항목은 "시험에 안 나온다"는 보증이 아니라 가이드의 작업 목록에서 빠졌다는 뜻이다(서비스 목록은 비포괄적). 출제 가능성은 미확인이다.

## 4. 서비스 목록 변화

- 신규: **Amazon Bedrock**, **Amazon Bedrock AgentCore**, Amazon Quick(목록에 `AWS Quick`), Amazon CodeGuru·Amazon Inspector(4.3.1 의 예시).
- 목록에 있는 기타: OpenSearch Service, Aurora·RDS(pgvector), Neptune, DocumentDB, ElastiCache, Comprehend·Comprehend Medical, DevOps Guru, HealthLake, Lex, Personalize, Polly, Rekognition, Textract, Transcribe, Translate. C01 노트에서 FM·RAG 관점으로 다시 보지 않았다.
- 참고: **Bedrock Agents(클래식)** 는 2026-06 서비스 가용성 공지에서 2026-07-30 부터 신규 고객 접근 불가(유지보수)로 분류됐다. 가이드 목록은 Bedrock AgentCore 를 올렸다([공지](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-service-availability/)). 노트는 AgentCore 중심으로 썼다.

## 5. 이번 PR 에서 한 일

- 시험 정보(ko·en): 코드·도메인·비중·FAQ·`revision`·`updating`(언어별 일정 설명 `note` 필드 추가)을 C02 기준으로 갱신. `updating.note` 는 이번에 추가한 선택 필드이며 영어 C01 종료와 타 언어 지속을 구분하려는 것이다.
- 인덱스·메타(ko·en)·`certLabel`: 표시 코드를 MLA-C02 로 변경, 11주·55일.
- 모의고사: 도메인 라벨을 C02 이름으로 바꾸고 1문항(#53, MLflow 추적·모델 버전)을 모델 개발 → 배포·오케스트레이션으로 재분류해 도메인 배분을 18/16/16/15 로 맞춤(비중 28/24/24/24 환산 18.2/15.6/15.6/15.6). **신규 FM 문항으로의 교체는 하지 않았다.**
- 노트: Week 11 신규 5일(한·영, 각 6문항, 정답 분포 A8·B6·C8·D8) 작성. `week1/day1`, `week10/day5` 상단에 C01 기준 안내 추가.

## 6. 남은 일 (우선순위 순)

1. ~~모의고사 문항 교체~~ **후속 PR 에서 8문항 교체**(#11·#16·#23·#31·#37·#46·#51·#63, 한·영). 도메인 문항 수 18/16/15/16 유지. 삭제 항목(EFS/FSx·Neo·EventBridge 모니터링 등) 문항을 FM·RAG·에이전트·Guardrails·비용 문항으로 바꿨다. 남은 C01 전용 문항(#10·#27·#30·#52 등)은 그대로다.
2. ~~W11 퀴즈 확장~~ **후속 PR 에서 일차당 8문항으로 확장**하고 복수 응답 문항 일차당 1개를 추가했다. 더 늘릴지는 미정이다.
3. ~~그림~~ **후속 PR 에서 7개 추가**(RAG 데이터 준비 흐름, 계층형 청킹, 맞춤화 사다리, 지식 기반 질의 흐름, AgentCore 구성, Guardrails 흐름, 프롬프트 캐싱 배치). 한·영 짝.
4. **1.3.4 멀티모달 편향**, **1.1.8 멀티모달 수집**, **1.2.6 고급 텍스트 전처리**: 별도 일차나 `week3` 보강.
5. **3.3.8 에이전트 배포 파이프라인** 실제 절차(AgentCore Runtime 버전·엔드포인트 승격, CDK/CloudFormation 예시) — 지금은 개념 수준.
6. **기존 일차 정합**: `week1/day1` 도메인 표(28/26/22/24)·`week10` 복습의 C01 비중, `week10/day5` 의 130분은 C01 값이다. 시험 시간 확인 후 정리.
7. **삭제 항목 축약**: Neo·BYOC·가지치기를 "참고" 수준으로.
8. **GA 후 재확인**: GA 날짜, 시험 시간, 응시료, 언어. 확인되면 `exam-info`의 `format`·FAQ·`updating.note` 를 고치고, 모든 언어에서 C01 이 끝나면 `updating` 문구를 "마지막 응시일" 로 정리한다.
9. **확인 필요**: 지속 사전 학습의 Bedrock 지원 모델, 맞춤화 모델의 호출 방식(온디맨드 vs 프로비저닝 처리량), Bedrock 평가 RAG 지표 이름, SageMaker JumpStart·Feature Store 의 가용성(2026-06 공지에는 A2I·Clarify·Debugger·Ground Truth·Model Monitor 등이 신규 고객 마감, JumpStart·Neo·Feature Store 는 목록에 없음).

## 7. 3차 감사 후속 정정 (2026-12-10)

- 자동 추론 검사: 원본 문서 규칙에서 추출한 형식 논리 정책, 탐지 전용(차단 안 함), 영어(US)만, 스트리밍 불가로 정정(week11/day5, 한·영). 근거 https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html
- CodeGuru: Reviewer 2025-11-07 신규 리포지토리 연결 불가(https://docs.aws.amazon.com/codeguru/latest/reviewer-ug/welcome.html), Security 2025-11-20 지원 종료(https://docs.aws.amazon.com/codeguru/latest/security-ug/end-of-support.html 안내, 검색 결과로만 확인 — 해당 URL 은 직접 열리지 않았다). 시험 가이드 4.3.1 예시로 남아 있어 정답 유지, 주석만 추가(week11/day4·day5, 한·영).
- Comprehend PII: 영어·스페인어만, 한국 주민등록번호 유형 없음(https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html). week11/day1 서술에 단서 추가, 모의 #31 보기 B 를 일반화(한·영). 정답 글자 B·D 불변.
- exam-info: 구조화 필드(시험 시간·응시료·언어)는 C01 값 유지, `format` 안내문에 C02 영어 베타(85문항·170분·$75·영어만)와 정식 출시 후 확정 예정을 명시(https://aws.amazon.com/certification/certified-machine-learning-engineer-associate/).
- 확인 필요(이번에 고치지 않음): Bedrock 가드레일 기본 PII 유형·언어 범위(Classic/Standard), AgentCore I/O 대기 과금·캐싱 서술, Policy "Cedar 호환" 표기, S3 Vectors 에서의 계층형 청킹, `UpdatingExamNotice` 의 "마지막 응시일" 영어 기준 한정, `mla-c01/meta.json` syncedAt.
