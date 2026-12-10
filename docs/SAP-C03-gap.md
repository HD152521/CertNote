# SAP-C03 갭 분석 (C02 → C03 변경분만)

기준일 2026-12-09. SAP-C02는 2026-11-16까지, SAP-C03은 2026-11-17부터다.
출처: 공식 시험 가이드/비교 페이지(`docs.aws.amazon.com/.../solutions-architect-professional-03/...`). 2026-12-09 초판은 WebSearch 스니펫과 제3자 글에 의존했으나, **2026-12-10 갱신에서 공식 페이지 전문을 직접 읽어 미확인 항목을 확정했다**(§6, §8). 근거 URL: 시험 가이드 `.../solutions-architect-professional-03/solutions-architect-professional-03.html`, 비교표 `.../solutions-architect-professional-03/sap-03-comparison.html`.
노트 경로는 `content/aws-certs/sap-c02/` 기준이다(슬러그는 유지, 표시만 C03). `content/en/sap-c02/`도 함께 확인했다.
판정: **있음 / 부분 / 없음**. 전체 80일 통독은 아니고 grep 기반 표본 확인이다.

**중요**: 이 문서를 쓰기 전에 노트 상태를 먼저 확인했는데, **5개 도메인 구조·비중·모의고사 도메인 라벨이 이미 C03 기준으로 반영되어 있었다**(다른 세션이 이미 작업한 것으로 보인다). 아래는 "이미 끝난 것"과 "이번에 채운 것"을 구분해서 적는다.

## 1. 비중 — 이미 반영됨 (조치 없음)

| 도메인 | C02(4개) | C03(5개) | 비중 | 모의고사 75문항 분배(실제) |
|---|---|---|---|---|
| 1 클라우드 기반 아키텍처 설계 및 구현 | 해당 | 신규 구성 | 25% | 19 (25.3%) |
| 2 보안·규정 준수·거버넌스 | 해당 | 신규 구성 | 25% | 19 (25.3%) |
| 3 비용 최적화 아키텍처 설계 | 해당 | 신규 구성 | 15% | 11 (14.7%) |
| 4 복원력·마이그레이션·비즈니스 연속성 | 해당 | 신규 구성 | 15% | 11 (14.7%) |
| 5 운영 우수성 및 자동화 | 해당 | 신규 구성 | 20% | 15 (20%) |

`meta.json`(`code: "SAP-C03"`), `README.md`, `week1/day1.md`가 이미 이 5개 도메인·비중 표를 쓰고 있고, `content/exams/sap-c02.json`의 `domain` 필드도 이 5개 이름으로 이미 맞춰져 있다(총 75문항, 비중과 거의 정확히 일치). **조치 불필요** — DVA-C03-gap.md가 권장한 "옛 비중 표기 교체" 단계가 SAP는 이미 끝난 상태였다.

> **2026-12-10 정정**: 위 "이미 반영"은 시험 정보·README 비중표·모의고사 라벨에 한정된 서술이었다. 마지막 주 종합 5일(`week16/day1~5`)과 README 주차표는 여전히 옛 SAP-C02 4도메인(26/29/25/20) 구조였고, 앞 단계 노트 곳곳(week1·2·5·6·7·8)에도 "SAP-C02 도메인 N" 서술이 남아 있었다. 이번 갱신에서 제목·도입·표·주차 안내를 C03 5도메인 기준 대응(공식 비교표의 재분류 목록)으로 정리했다(본문 내용 신규 작성 없음). 또 옛 노트의 번호가 공식과 달랐다(공식 C02: 도메인 3 = 지속적 개선 25%, 도메인 4 = 마이그레이션 20%인데 노트는 3 = 마이그레이션, 4 = 지속 개선으로 뒤바뀌어 있었다) — 번호 대신 이름으로 서술하도록 바꿨다.

## 2. 새로 추가된 내용 — 이번에 채움

노트 전체를 grep해서 이미 있는 것과 없는 것을 구분했다.

| C03 신규 항목(제3자 비교 기준) | 노트 상태(작업 전) | 조치 |
|---|---|---|
| 생성형 AI 에이전트 실행 기반(AgentCore: Runtime·Identity·Memory·Gateway) | 없음(Bedrock 자체는 `week10`에 충분) | **추가함** → `week10/day5` "Bedrock / 생성형 AI 핵심" 뒤에 신규 절 |
| 복원력 엔지니어링(FIS, Resilience Hub) | **이미 있음** (`week13/day5`에 FIS·Resilience Hub 서술, `week14/day3`에도 등장) | 조치 없음 |
| 데이터 레이크 현대화(Lake Formation + Apache Iceberg) | **이미 있음** (`week8/day5`, `week9/day1·3·5`에 Iceberg 언급) | 조치 없음 |
| 데이터 협업(AWS Clean Rooms, 원본 비공개 분석) | 없음 | **추가함** → `week9/day4` Lake Formation/거버넌스 절 뒤, "정리" 앞 |
| KMS 포스트 퀀텀(ML-KEM 하이브리드 TLS) | 없음 | **추가함** → `week11/day1`(KMS 심화) "CloudHSM" 절 뒤, "정리" 앞 |

세 가지 모두 한국어·영문(`content/en/sap-c02/`) 동일 위치에 추가했고, 기존 day 파일의 `## 📝 연습 문제`/`## Practice Questions` 앞에 새 day·새 파일을 만들지 않고 `##` 절만 추가했다.

## 3. 위치·구성만 바뀐 것

확인 범위 내에서 SAP-C02→C03은 DVA처럼 "같은 내용이 다른 도메인 번호로 재배치"된 사례가 뚜렷이 보이지 않았다(공식 세부 task statement 전문을 못 읽어 확정은 아니다). 복습 노트(`week13`~`week16`)의 도메인 라벨은 이미 새 5개 체계를 쓰고 있어 추가 조치 없음.

## 4. 서비스 목록 변화

| 변화 | 서비스 | 노트 상태·조치 |
|---|---|---|
| 신규 | Bedrock AgentCore | 2절에서 추가 |
| 신규 | AWS Clean Rooms | 2절에서 추가 |
| 신규(세부 기능) | KMS ML-KEM 포스트 퀀텀 TLS | 2절에서 추가 |
| 신규 표기(이미 반영) | Bedrock, Lake Formation(Iceberg), FIS, Resilience Hub | 이미 있음, 조치 없음 |
| **공식 확정 제거**(비교표 "Services removed") | IoT 전체, AWS Batch, AWS Service Catalog | 노트에서 전부 "보기 중 하나(오답 디스트랙터)"나 "다른 서비스 내부 구성 요소 설명"으로만 등장(`week8/day5`의 IoT Core·Batch 오답, `week2/day3·5`의 Service Catalog는 Control Tower 내부 메커니즘 설명). 독립 주제로 가르치는 곳이 없어 **조치 불필요**. 공식 제거가 확정됐으므로 새 문항에서 이들을 정답으로 쓰지 않는다 |
| **공식 확정**: 미디어 제거 | Media Services 범주(Elastic Transcoder·Kinesis Video Streams) 제거, MediaConvert·MediaLive·IVS 는 out-of-scope 로 신규 추가 | **`week15/day4` 전체가 미디어 전용 day다.** 공식 비교표로 시험 가치가 낮다는 근거가 확정됐다(5절). 삭제는 하지 않고 5절 메모를 "범위 밖 확정"으로 승격 |

## 5. 빼거나 덜 강조할 것

- **`week15/day4`(미디어: MediaConvert/MediaLive/MediaPackage/MediaTailor/MediaConnect, DRM/SPEKE)**: **(2026-12-10 확정)** 공식 비교표의 in-scope 제거 목록에 `Media Services`(Elastic Transcoder, Kinesis Video Streams) 범주가 있고, MediaConvert·MediaLive·IVS 는 out-of-scope 목록에 신규로 올랐다. 즉 이 day 는 SAP-C03 시험 범위 밖에 가깝다. (초판 서술: "공식 확인 전" — 아래 문장은 당시 기록이다.) 초판 근거: 제3자 자료는 미디어 서비스를 뺐다고 하지만 당시 읽은 공식 스니펫의 제거 항목은 "애플리케이션 업그레이드 경로, AWS에 위임, 마이그레이션 도구 보안"뿐이었다. 그 항목들은 "콘텐츠(task 서술) 삭제" 목록이고 서비스 제거는 별도 목록이었다. CDN(CloudFront)·DRM 암호 체계는 네트워크·보안 도메인과도 겹쳐 완전히 무관하지 않다. 삭제·재배치 대신 파일 상단에 범위 미확인 메모를 추가했다(한국어·영문 동일). 공식 task statement 원문을 읽을 수 있게 되면 이 메모를 근거로 삭제 여부를 다시 판단할 것.
- IoT Core, AWS Batch, AWS Service Catalog: 위 4절에서 설명했듯 독립 주제로 가르치지 않으므로 추가 조치 없음.
- AppSync, Amazon Q Developer 등 DVA 쪽 갭 항목은 SAP 노트와 무관해 다루지 않음.

## 6. 미확인 (후속 작업 시 공식 문서로 재확인)

- 이 포크는 WebFetch 도구가 없어 `docs.aws.amazon.com`의 SAP-C03 공식 시험 가이드·도메인별 task statement 전문을 읽지 못했다. WebSearch 스니펫(AI 요약 포함)에만 의존했다 — 특히 도메인 3~5의 세부 task statement 목록은 전문을 못 봤다.
- 도메인 비중(25/25/15/15/20%)과 도메인 이름 5개는 WebSearch로 교차 확인했고 노트의 기존 표와도 일치해 신뢰도가 높다.
- 합격 점수: 노트는 750점으로 이미 기재돼 있다(`content/exam-info/sap-c02.json`, `README.md`). 제3자 자료 일부가 720점을 주장하나, SAP 계열은 역사적으로 750점이었고(SAA·DVA는 720점) 노트 쪽이 더 신뢰성 있어 **변경하지 않았다**. 공식 가이드로 재확인 권장.
- 문항 수(75, 채점 65)·시험 시간(180분)·응시료($300)·유효기간(3년)은 이번에 재검증하지 않았다(기존 노트 값을 그대로 신뢰).
- "범위에서 제거됐다"는 제3자 주장(미디어, IoT, Batch, Service Catalog) 중 AWS 공식 문서로 직접 확인한 것은 없다. 공식 비교 페이지가 명시한 제거 항목은 "애플리케이션 업그레이드 경로·AWS에 위임·마이그레이션 도구 보안"뿐이다.
- Bedrock AgentCore의 구성 요소 이름(Runtime/Identity/Memory/Gateway)과 설명은 AWS 공식 devguide 스니펫 기반이라 신뢰도가 높지만, 최신 릴리스 노트에 Policy·Harness 같은 추가 구성 요소가 언급돼 있어 이 노트가 완전한 최신 목록은 아닐 수 있다.
- AWS Clean Rooms의 "최대 5개 멤버" 등 수치는 공식 FAQ/문서 스니펫 기준이며 문서 버전에 따라 바뀔 수 있다.
- KMS 포스트 퀀텀 TLS의 "기본 비활성, 클라이언트가 업데이트해야 적용" 설명은 공식 KMS 개발자 가이드 기준이다. 일부 글은 2026-04부터 기본 활성화됐다고 주장하지만 공식 문서로 교차 확인되지 않아 노트에는 반영하지 않았다(수동 업데이트 필요 쪽으로 서술).

## 7. 변경 파일

- `content/aws-certs/sap-c02/week10/day5.md`, `content/en/sap-c02/week10/day5.md` — AgentCore 절 추가
- `content/aws-certs/sap-c02/week9/day4.md`, `content/en/sap-c02/week9/day4.md` — Clean Rooms 절 추가
- `content/aws-certs/sap-c02/week11/day1.md`, `content/en/sap-c02/week11/day1.md` — 포스트 퀀텀 TLS 절 추가
- `content/aws-certs/sap-c02/week15/day4.md`, `content/en/sap-c02/week15/day4.md` — 범위 미확인 메모만 추가(본문 삭제 없음)
- 연습 문제(`## 📝 연습 문제`/`## Practice Questions`) 섹션, `content/exams/sap-c02.json`, `content/exams-en/sap-c02.json`은 건드리지 않음

> **2026-12-10 3차(feat/sap-c03-gap2)**: §8-2 의 "없음" 6건과 내구성 Lambda 가 §9 에서 채워졌다. 아래 §8-2 표는 2차 점검 시점 기록이다.

## 8. 2026-12-10 2차 점검 — 공식 비교표 기준 (갱신)

출처: `.../solutions-architect-professional-03/sap-03-comparison.html`(2026-12-10 전문 확인). 노트 존재 여부는 `content/aws-certs/sap-c02/` grep 파일 수 기준이다(문장 수준 정독 아님 — 파일이 있어도 깊이가 얕을 수 있다).

### 8-1. 확정된 사실
- 도메인: C02 4개(26/29/25/20) → C03 5개(25/25/15/15/20). 번호 대응 주의: C02 도메인 3 = 지속적 개선(25%), 도메인 4 = 마이그레이션(20%).
- 콘텐츠 삭제 3건: Application upgrade path, Delegating to AWS, Migration-tool security(암시적으로 남을 수 있다고 공식이 명시).
- 서비스 in-scope 제거: IoT 전체, End User Computing(AppStream·WorkSpaces), Media Services(Elastic Transcoder·Kinesis Video Streams), CodeGuru·Lightsail·Managed Blockchain·Pinpoint·SES·Amplify·App Runner·Batch·CodeArtifact·Data Exchange·Device Farm·Health Dashboard·License Manager·Proton·Service Catalog·Wavelength. 개별 AI 서비스(Comprehend·Lex·Polly·Rekognition·Textract 등)는 Bedrock·SageMaker AI 상위 항목으로 대체.
- 서비스 in-scope 추가: Bedrock, Data Lifecycle Manager, MemoryDB, Security Lake, Verified Permissions, VPC Lattice, Application Auto Scaling, CDK, Clean Rooms, Cloud WAN, CodeCommit, Cost Categories, Data Transfer Terminal, ADOT(Distro for OpenTelemetry), FIS, Local Zones, Resilience Hub, AWS Transform, Verified Access, Reserved Instances.

### 8-2. 추가 항목의 노트 존재 여부(미점검이던 항목 채움)
| 항목 | 상태 | 비고 |
|---|---|---|
| VPC Lattice | **없음(0 파일)** | 1.1 서비스 메시. 후속 보강 후보 1순위 |
| Verified Access | **없음(0)** → §9 신설 | 2.1/네트워크 보안(시험 가이드 Skill 2.1.4 예시, 공식 가이드 확인) |
| Verified Permissions | **없음(0)** | 2.1 애플리케이션 인가 |
| Security Lake | **없음(0)** | 거버넌스·중앙 로깅 |
| Bedrock Evaluations | **없음(0)** | Task 5.2 신규. AgentCore(1)·Guardrails(3)·Knowledge Bases(3)는 있음 |
| 위협 모델링(Task 2.4 신규) | **없음(0)** | Artifact(1)는 있음 |
| 내구성 Lambda(durable) | 얕음(1) | Task 1.1 신규 |
| CloudWatch RUM | 얕음(1) | Synthetics(3)는 있음, Task 5.3 신규 |
| CodeCommit·AWS Transform·Data Lifecycle Manager·Data Transfer Terminal | 얕음(각 1) | 언급 수준 |
| Cloud WAN(3), MemoryDB(3), Application Auto Scaling(4), Cost Categories(5), ADOT(5), CDK(7), Local Zones(7), Resilience Hub(9), FIS(13) | 있음 | 깊이 미평가 |
| 멀티테넌트 격리(8), IPv6 듀얼스택(6), ECR 이미지 스캔(3), Container Insights(3), IAM Roles Anywhere(2), EKS Pod Identity(3), EKS/ECS Anywhere(9), Iceberg(4), Clean Rooms(1)·ML-KEM(1)·AgentCore(1) | 있음(일부 얕음) | Clean Rooms·ML-KEM·AgentCore 는 12-09 에 신규 절 추가 |

### 8-3. 남은 일(이번 PR 범위 밖)
- 위 "없음" 6건과 "얕음" 항목의 신규 절 작성(새 콘텐츠 작성이므로 별도 라운드).
- 삭제 3건·서비스 제거 목록에 해당하는 노트 일차(미디어 `week15/day4` 등)의 축소·재배치 결정.

## 9. 2026-12-10 3차 — 신규 항목 절 추가 (한·영, 각 4문항: 단일 3 + 복수 1)

공식 문서를 직접 열어 확인한 사실만 썼다. 추가 위치와 근거 URL:

| 항목 | 추가 위치 | 근거(공식) |
|---|---|---|
| VPC Lattice | week7/day4 (서비스 메시) | https://docs.aws.amazon.com/vpc-lattice/latest/ug/what-is-vpc-lattice.html |
| Verified Access | week3/day3 (VPN) | https://docs.aws.amazon.com/verified-access/latest/ug/what-is-verified-access.html , https://docs.aws.amazon.com/verified-access/latest/ug/auth-policies.html |
| Verified Permissions | week1/day2 (IAM·인가) | https://docs.aws.amazon.com/verifiedpermissions/latest/userguide/what-is-avp.html , .../terminology.html |
| Security Lake | week11/day3 (통합 관제) | https://docs.aws.amazon.com/security-lake/latest/userguide/what-is-security-lake.html , .../subscriber-management.html , .../manage-regions.html |
| Bedrock Evaluations | week10/day2 (Bedrock) | https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html , .../evaluation-judge.html , .../evaluation-kb.html |
| 위협 모델링 | week13/day2 (보안 기둥) | https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/sec_securely_operate_threat_model.html |
| 내구성 Lambda | week8/day2 (Step Functions) | https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html , .../durable-step-functions.html , .../durable-best-practices.html , https://docs.aws.amazon.com/durable-execution/patterns/best-practices/determinism/ , .../idempotency/ |
| 공식 도메인·신규 항목 목록 | — | .../solutions-architect-professional-03/solutions-architect-professional-03.html , .../sap-03-comparison.html |

week16 day1~4 는 #175 에서 도입부가 정합됐으나 "정리"·"내일" 문장에 옛 C02 번호(도메인 1~4 로 뒤바뀐 번호)가 남아 있어, 이름 + "옛 C02 도메인 N" 표기로 고쳤다(한·영).

### 9-1. 확인 필요 (쓰지 않은 것)
- Verified Access 의 구성 개념 페이지(인스턴스·그룹·엔드포인트 유형·지원 신뢰 제공자 벤더 목록)는 공식 페이지 본문이 도구로 열리지 않아 확인하지 못했다. 엔드포인트 유형, 특정 벤더(기기 신뢰 제공자) 이름은 본문에 쓰지 않았다.
- VPC Lattice 와 PrivateLink·Transit Gateway 의 공식 비교 문서는 확인하지 못했다. 본문의 "겹치는 CIDR 지원"은 공식 문서에 명시된 사실이고, 피어링·TGW 가 겹치는 CIDR 을 못 푼다는 서술은 기존 노트의 일반 지식이다.
- Security Lake 위임 관리자(delegated administrator)·커스텀 소스 OCSF 변환 책임·소스별 요금은 확인하지 못했다.
- Bedrock Evaluations 의 빌트인 지표 이름 전체 목록과 사람 평가 작업 팀 구성 세부는 확인하지 못했다(유형 4가지·데이터셋 요건만 기재).
- 내구성 Lambda 의 최대 대기 외 쿼터, 지원 런타임 표(SDK 문서는 7개 언어, 비교표는 JS/Python 만 표기)의 차이는 공식 문서끼리 불일치해 "SDK 가 지원하는 언어"로만 서술했다.
- Task 2.2 의 ML-DSA(서명 포스트 퀀텀)는 week11/day1 에 ML-KEM 만 있다. 후속 보강 후보.

### 9-2. 남은 일(이번 PR 범위 밖)
- §8-2 의 "얕음" 항목: CloudWatch RUM, CodeCommit, AWS Transform, Data Lifecycle Manager, Data Transfer Terminal, Container Insights·ECR 이미지 스캔 심화, API Gateway WebSocket, 멀티 클러스터 EKS/ECS DR, 관측 비용 최적화(로그 필터링·메트릭 집계).
- 그림 후보(이번 PR 제외): VPC Lattice 서비스 네트워크 구성도, Verified Access 요청 평가 흐름, Security Lake 소스-구독자-롤업 Region 흐름, 내구성 Lambda 체크포인트·리플레이 타임라인.
- week15/day4(미디어)·week7/day4 의 "App Mesh 를 시험이 여전히 정답으로 인정" 서술은 SAP-C03 서비스 목록(App Mesh 미기재, VPC Lattice·Service Connect 가 예시)과 어긋날 수 있어 별도 점검 필요.
