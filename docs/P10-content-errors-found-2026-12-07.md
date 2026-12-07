# 시각 자료 작업 중 발견한 본문 오류 의심 목록 (2026-12-07)

사실 확인이 필요해서 보류했던 그림 후보를 공식 문서로 검증하는 과정에서, 일차 본문과 공식 문서가 다른 곳이 발견됐다.
**본문은 고치지 않았다.** 아래는 에이전트가 공식 문서와 비교한 결과이며 모두 사람이 최종 확인해야 한다. 이 불일치 때문에 해당 그림은 그리지 않았다(그림이 틀리면 글보다 해롭다).

심각도: **높음** = 시험 대비에서 틀린 내용을 외우게 됨, **중간** = 서술이 부정확, **낮음** = 보완 필요.

## 높음
| 위치 | 본문 | 공식 문서 | 근거 |
|---|---|---|---|
| clf-c02 week5/day3, soa-c02 week11/day2 | 지원 플랜 Basic·Developer·Business·Enterprise(Trusted Advisor 100+ 점검을 플랜에 연결) | 플랜은 Basic·Business Support+·Enterprise Support·Unified Operations. Developer·Business·Enterprise On-Ramp 는 2027-01-01 종료. Basic 도 일부 내결함성 점검 포함 | https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html, .../trusted-advisor.html. **시험 문구가 옛 이름일 수 있어 편집 판단 필요(옛·새 이름 병기 권장)** — ✅ 2026-12-07 수정함(두 파일 ko/en, 옛 이름 유지하고 새 체계 안내 콜아웃 추가) |
| sap-c02 week8/day2 | Standard "최소 1회+멱등", Express Sync "최소 1회", 첫 열에 "정확히 1회(at-most-once)" | Standard 정확히 1회, Async Express 최소 1회, Sync Express 최대 1회 (표기 자체도 모순) | https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html — ✅ 2026-12-07 수정함(content/aws-certs/sap-c02/week8/day2.md + content/en/sap-c02/week8/day2.md — SAP-C02도 영어판이 있었다, 처음에 "없다"고 잘못 가정했던 걸 발견 후 영어판도 수정) |
| sap-c02 week1/day2, dva-c02 week1/day3, saa-c03 week1/day3 | IAM 평가를 선형 순서로 서술, Deny 를 마지막에 평가, SCP·경계를 "거부 전용", SCP 가 root 포함 적용, VPC 엔드포인트 정책을 평가 단계로 포함, RCP 누락 | 명시적 Deny 를 먼저 확인(모든 정책 대상), SCP·경계는 Allow 를 제한하는 필터(Allow 필요), 관리 계정에는 SCP 미적용, 같은 계정 리소스 기반 Allow 는 경계·세션 정책의 암묵적 거부를 우회 가능 | https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html | — ✅ 2026-12-07 수정함(세 파일 + 영어판: 명시적 Deny 를 가장 먼저 확인하도록 ASCII 재구성, SCP/RCP 를 "허용 필터"로 재설명, 관리 계정 SCP 예외 명시, VPC Endpoint Policy 를 평가 체인에서 분리) |
| dva-c02 week2/day4 | 대상 상태에 `registering` 포함, unhealthy 에서 draining 으로 바로 전이, 헬스 체크 프로토콜 HTTP/HTTPS/TCP | 공식 ALB 상태에 해당 상태·전이 없음, ALB 는 HTTP·HTTPS 만 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html — ✅ 2026-12-07 수정함(content/aws-certs/dva-c02/week2/day4.md, content/en/dva-c02/week2/day4.md) |
| mls-c01 week10/day3 | Elastic Inference 를 선택지로 가르침 | 2023-04-15 부터 신규 고객 불가(검색 결과 기준, 공식 페이지 직접 확인 못 함) | SageMaker ei 문서 재확인 필요 — ✅ 2026-12-07 수정함(content/aws-certs/mls-c01/week10/day3.md, content/en/mls-c01/week10/day3.md) |
| mls-c01 week6/day4 | Kinesis Data Analytics `RANDOM_CUT_FOREST` SQL | 2025-10-15 부터 신규 생성 불가, 2026-01-27 삭제(검색 결과 기준) | https://docs.aws.amazon.com/kinesisanalytics/latest/dev/discontinuation.html 재확인 필요 — ✅ 2026-12-07 수정함(content/aws-certs/mls-c01/week6/day4.md, content/en/mls-c01/week6/day4.md — SageMaker RCF 빌트인 자체는 단종이 아니라는 구분도 명시) |

## 중간
| 위치 | 본문 | 공식 문서 |
|---|---|---|
| dop-c02 week8/day2 (StackSets) | 실패 허용치를 "누적"이라 서술, MaxConcurrent 가 스택 인스턴스 수 | 허용치는 리전별 적용(초과 시 남은 리전 취소), MaxConcurrent 는 계정 수이고 리전은 한 번에 하나. https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html |
| dop-c02 week9/day3 (AppConfig 확장) | 45초 타이머로 폴링 | 호출마다 경과 시간을 확인(타이머 아님). **같은 페이지에서 그림은 공식 방식으로 그려져 글과 어긋남** |
| sap-c02 week15/day5 (GovCloud) | "시민권자·영주권자만", DoD SRG IL2~5 | 시민권자만, IL4·IL5(두 공식 페이지가 IL4+5 / IL5 로 서로 다름) |
| sap-c02 week6/day2 (MGN) | Replication Status 목록 Not Started·Initial Sync·Healthy·Stalled·Disconnected | 공식 데이터 복제 상태명과 다름(전체 공식 목록 확인 못 함). 그림은 수명주기 상태로 그림 |
| dva-c02 week6/day3 (글로벌 테이블) | "Streams 필수, 프로비저닝 용량 동일", MRSC 언급 없음 | 현재 문서와 불일치, 다중 리전 강한 일관성(MRSC)도 존재 |
| dva-c02 week1/day4 (SigV4) | "5단계 HMAC" | 나열된 HMAC 연산은 4개 |
| dva-c02 week7/day2, saa-c03 week8/day2 (시크릿 로테이션) | MySQL `RETAIN CURRENT PASSWORD`, setSecret 단계에서 DB 가 옛+새 비밀번호를 모두 받음 | 공식 로테이션 문서의 기본 단일 사용자 흐름에 없음(교대 사용자 전략의 동작) |
| soa-c02 week9/day1 (KMS) | "Key Policy → IAM → Grant → Encryption Context 순으로 누적 검토" | 공식 문서에 순서 서술 없음 | — ✅ 2026-12-07 수정함(+영어판: Encryption Context 를 권한 평가 체인에서 분리, 권한 통과 후의 별도 암호학적 검사로 재설명) |
| scs-c03 week5/day4 (KMS 회전) | BYOK(EXTERNAL) 키는 자동 회전 불가라며 수동 별칭 회전만 안내 | 온디맨드 회전은 EXTERNAL 키에도 가능 — 안내가 불완전 | — ✅ 2026-12-07 수정함(+영어판: `rotate-key-on-demand` 가 EXTERNAL 대칭 키에도 가능함을 추가) |
| saa-c03 week8/day1·day2 (KMS 흐름 ASCII) | IAM 은 키 정책이 위임할 때만 평가, IAM Allow 없으면 DENY | 키 정책이 주체를 직접 지정하면 IAM Allow 불필요 | — ✅ day1 + 영어판 수정함(키 정책이 주체를 직접 지정하면 IAM 단계 자체가 불필요하도록 ASCII 재구성). day2 는 이 오류가 실제로 없어 손대지 않음 |
| saa-c03 week1/day4 (Control Tower) | Control Tower 가 Management·Security OU·Sandbox OU 를 자동 생성 | Sandbox OU 는 선택, 랜딩 존 4.0 부터 Security OU 필수 아님 |

## 낮음 / 확인 필요
- dea-c01 week5/day4 코덱 표: Zstd "분할 가능: 예", Snappy·LZO 조건부 — 공식 AWS 문서로 확인 못 함(Hadoop 계열에서 Zstd 는 일반적으로 분할 불가). **시험 출제 가능성이 있어 우선 확인**.
- mla-c01 week6/day2 트래픽 전환 표의 "Rolling" 행 — 공식 블루/그린 표(all at once·canary·linear)에 없음(별도 롤링 문서일 수 있음).

## 보류한 그림 (본문과 공식 문서 불일치 또는 검증 불가)
sap-c02 w1-iam-eval-layers, sap-c02 w8-sf-standard-vs-express, dop-c02 w8-stacksets-operation-prefs, dop-c02 w3-buildspec-phase-order(검증 불가), dva-c02 w1-policy-eval-order, dva-c02 w2-target-health-states, saa-c03 w1-landing-zone, saa-c03 w8-key-access-3way, clf-c02 w5-support-plans-ladder, soa-c02 w11-ta-support-tiers, aif-c01 w4-q-rename-map, dea-c01 w5-splittable-compression, mls-c01 w6-realtime-vs-batch-anomaly, mls-c01 w10-optimization-three-paths.
본문이 고쳐지면 같은 방식으로 그린다.

---

# 2차 라운드 추가 발견 (그림이 없던 일차 412개를 채우며)

에이전트 15개가 일차 본문을 읽으며 찾은 불일치다. **본문은 고치지 않았다.** 신뢰도 표기: [확인] = 공식 문서로 확인함, [추정] = 에이전트 기억/추론이라 사람이 공식 문서로 확인해야 함. 그림은 이 항목들을 피해 그렸다(본문과 그림이 어긋나는 경우는 비고에 적음).

## 높음 (시험 대비에서 틀린 내용을 외우게 될 수 있음)
| 위치 | 내용 | 신뢰도 |
|---|---|---|
| sap-c02 week5/day1·day5 | 재해 복구 표 숫자가 두 일차에서 서로 다름(Pilot Light RTO 30분~2시간, Active-Active 비용 50~100배 vs 약 100%+). 기존 week14 그림(10분~수 시간, 약 2배)과도 다름 | 본문 내부 모순 확인 — ✅ 2026-12-07 수정함(ko+en 네 파일 비용 열을 같은 %기준으로 통일 + "공식 고정값 아님" 각주 추가. week14 그림은 범위 밖, 손대지 않음) |
| sap-c02 week5/day5 | ARC 안전 규칙 예시가 CloudWatch 지표("Aurora Lag < 3초")를 단언 조건으로 사용. ARC 안전 규칙은 라우팅 컨트롤 상태에 작동 | [추정] — ✅ 2026-12-07 수정함(ko+en, Assertion/Gating Rule 구분 정확화, CloudWatch 알람→Lambda→별도 Routing Control→Gating Rule로 연결하는 올바른 패턴으로 교체. **단 ko·en 둘 다 연습 문제 중 하나(ko: 문제, "SafetyRule의 Assertion Control로 Lag 조건을 설정" / en: "SafetyRule Assertion Control sets Lag condition")의 해설이 이 틀린 서술에 의존해 본문과 어긋난 채로 남음 — 지시에 따라 문제 자체는 건드리지 않았다, 사람이 문제를 고칠지 결정 필요**) |
| sap-c02 week5/day5 | "Global Accelerator 앞, CloudFront 오리진" 조합. GA 엔드포인트는 ALB·NLB·EC2·EIP | [추정] — ✅ 2026-12-07 수정함(ko+en, 같은 ALB를 오리진으로 공유하는 AGA·CloudFront 병렬 경로로 교체, 결정 트리 문구도 수정) |
| sap-c02 week5/day5 | 계획 외 Aurora 장애 조치 명령 `promote-read-replica-db-cluster`가 현재 관리형 장애 조치 API와 다름 | [추정] — ✅ 2026-12-07 수정함(ko+en, 2023-08 관리형 `failover-global-cluster --allow-data-loss`로 교체, 구 방식은 레거시로 각주 처리) |
| mls-c01 week5/day2 | U자형 관계는 Spearman 이 Pearson 보다 잘 잡는다고 서술. Spearman 은 단조 관계 측정이라 U자형에서 둘 다 0 근처 | 통계 일반론 |
| dop-c02 week12/day4·day5, week15/day4, week16/day3 | Incident Manager 를 현재 선택지로 가르침. 2025-11-07 부터 신규 고객 불가(기존 고객 사용 가능) | [확인] https://docs.aws.amazon.com/incident-manager/latest/userguide/incident-manager-availability-change.html — ✅ 2026-12-07 수정함(4개 파일 + 영어판) |
| mls-c01 week8/day4, week9/day4, week12/day2 | SageMaker Debugger 를 현재 기능으로 가르침. 신규 고객 불가, 기능이 MLflow·TensorBoard·CloudWatch 로 이동 | [추정] 검색 결과 기준 — ✅ 2026-12-07 수정함(AWS 공식 debugger-availability-change 문서로 확인, 3개 파일 + 영어판) |
| scs-c03 week12/day3 | SCP + `aws:PrincipalOrgID` 로 "바깥으로 나가는 문"을 막는다고 서술. 데이터 경계 패턴에서 SCP 는 `aws:ResourceOrgID`, `aws:PrincipalOrgID` 는 RCP·리소스 정책 쪽 | [추정] — ✅ 2026-12-07 수정함(+영어판: IAM 조건 키 문서의 `aws:ResourceOrgID`/`aws:PrincipalOrgID` 설명과 S3 예제 정책으로 확인 후 SCP 쪽을 `aws:ResourceOrgID`로 교체) |
| dop-c02 week12/day2 vs week14/day1 | 침해 대응 순서가 서로 모순(격리 먼저 vs 스냅샷 먼저, 14-1 은 먼저 격리하면 포렌식이 망가진다고 경고). scs-c03 week10/day2·day5 는 증거 보존(메모리 덤프)을 격리보다 먼저 서술 | 본문 간 모순 — ✅ 2026-12-07 수정함(두 순서 다 AWS 공식 런북에 실재함을 확인 — GuardDuty 수동 격리 가이드는 격리 먼저, Automated Forensics Orchestrator는 스냅샷 먼저. "종료만 증거를 지운다, 격리는 안 지운다"는 부정확한 전제를 바로잡고 두 파일에 상호 참조 추가. 두 파일 다 영어판도 수정. **scs-c03 week10/day2·day5는 이번에 손대지 않음 — 범위 밖**) |
| soa-c02 week12/day5 | 시험 180분·100/60/20 배분. SOA-C02 는 130분으로 기억(MLS·DEA 와 혼동 가능) | [추정] — ✅ 2026-12-07 수정함(130분 확인: AWS 공식 65문항/130분. 본문 자체에 이미 13행에 130분이라고 써 있어 내부 모순이었음. 180/100/60/20 → 130/70/45/15로 교정, ko/en 둘 다. **별도 중요 발견: SOA-C02 시험은 2025-09-29 응시 마감, 2025-09-30부터 SOA-C03(AWS Certified CloudOps Engineer - Associate)로 대체됨 — 현재 실제로 응시 불가능한 자격증이다. 이건 날짜 하나 고치는 문제가 아니라 트랙 전체의 방향 결정이 필요한 사안이라 본문 구조는 건드리지 않고 여기 기록만 남긴다.** https://aws.amazon.com/blogs/training-and-certification/exam-update-and-new-name-for-operations-certification) |

## 중간
| 위치 | 내용 | 신뢰도 |
|---|---|---|
| dop-c02 week2/day1 | CodeCommit 저장소에 리소스 기반 정책을 달아 교차 계정 접근을 준다고 서술. CodeCommit 은 리소스 기반 정책이 없고 저장소 계정의 역할을 맡는 방식 | [추정] |
| mla-c01 week9/day3 | KMS 접근에 IAM 정책과 키 정책이 "둘 다" 필요하다고 서술(키 정책이 주체를 직접 지정하면 IAM Allow 불필요). saa-c03 week8 과 같은 문제 | [추정] — ✅ 2026-12-07 수정함(+영어판: 핵심 정리·ASCII·마무리 문단 세 곳 모두 "기본 위임 유지 시 IAM만으로 충분" 조건부로 교체. 문제 1 번 해설은 연습문제 섹션이라 그대로 둠 — 답 자체는 안 바뀌지만 "항상 양쪽 다 필요"라는 설명이 남아있어 사람 확인 권장) |
| mla-c01 week1/day3, week7/day3·day5 | Amazon Forecast(2024 신규 고객 불가)를 AI 서비스로 나열, CodeCommit 제공 상태가 여러 번 변경됨 | [추정] — ✅ 2026-12-07 확인: Forecast는 2024-07-29부터 신규 고객 불가 맞음, week1/day3 수정함(+영어판). CodeCommit은 2024-06-06 신규 고객 중단 후 2025-11-25 재개됐고 week7/day3·day5 본문은 가용성을 주장하지 않아 수정 불필요 |
| dop-c02 week12/day4 | AWS Chatbot 이 "Amazon Q Developer in chat applications"로 이름 변경 | [추정] — ✅ 2026-12-07 확인(공식 2025-02-19 발표) 및 수정함(+영어판) |
| sap-c02 week7/day4 | Service Connect "mTLS 없음(2024년 기준)". 이후 TLS 지원 추가 | [추정] |
| sap-c02 week3/day2 | Direct Connect Development 99% SLA, Max Resiliency 99.99% 설명이 느슨함 | [추정] |
| sap-c02 week6/day3 | "전체 로드가 끝난 뒤 CDC 시작". DMS 는 전체 로드 중 변경을 캐시했다가 적용 | [추정] |
| sap-c02 week12/day5, week15/day2 | Convertible RI 할인 "약 54%". 공식은 최대 66% 로 기억 | [추정] |
| sap-c02 week16/day4, week15/day2, week16/day2 | 카나리 "1%/10%/100%", 엣지 "218+ 위치·13 리전 엣지 캐시", Lambda 한도(15분·10GB·6MB/256KB) 확인 못 함 | [추정] |
| sap-c02 week2/day1 | "관리 계정 루트만 조직 삭제 가능", OU 깊이 한도 서술이 느슨함 | [추정] |
| dva-c02 week6/day1 | 파티션 배치에 SHA-256 해시 사용. 공식은 "내부 해시 함수"라고만 함 | [추정] |
| dva-c02 week8/day2 | 제목은 "10단계"인데 in-place 이벤트는 7개, Blue/Green "1~7 + BlockTraffic" 줄이 CodeDeploy 이벤트 모델과 다름 | 본문 내부 불일치 |
| dva-c02 week8/day5 | ECS Blue/Green 배포에 Lambda 용 구성명 `LambdaCanary10Percent10Minutes` 사용(ECS 는 `ECSCanary…`) | [추정] |
| dva-c02 week4/day4 | "REST API VPC Link 는 NLB 만". ALB 프라이빗 통합 지원이 추가됐을 수 있음 | [추정] |
| dva-c02 week13/day1 | API Gateway 통합 타임아웃 29초를 고정 한도로 서술. 리전 REST API 는 상향 가능해졌을 수 있음 | [추정] |
| dva-c02 week5/day3 | S3 접근 제어를 엄격한 선형 평가 순서로 서술(IAM 평가 순서 문제와 같은 유형) | [추정] — 2026-12-07 검토: 실제로는 BPA→명시적 Deny→Allow 순으로 이미 deny-wins 를 올바르게 설명하고 있어 손대지 않음(과도한 오탐으로 판단) |
| dop-c02 week1/day3 | 제목 "SDLC 6단계"인데 표와 ASCII 는 7단계 | 본문 내부 불일치 |
| dop-c02 week7/day3 | 모니터링 "5/30분" 서술(그림은 예시 비율만 사용) | 확인 못 함 |
| dop-c02 week3/day2, week5/day3 | 캐시 모드의 호스트 로컬 비교, Step Functions "최대 365일" | 확인 못 함 |
| soa-c02 week11/day2 | Trusted Advisor EventBridge 규칙 생성에는 Business Support+ 이상 필요(본문에 없음) | [확인] |
| soa-c02 week5/day3·day5 | 기본 패치 베이스라인이 "Security/Critical 만 승인"이라는 서술이 OS 에 따라 다름 | [추정] |
| soa-c02 week4/day2·day5 | Lake 쿼리 1,000행·$5/TB·보존 7년 확인 못 함 | 확인 못 함 |
| scs-c03 week6/day3, week2/day5, week11/day1 | S3 접근/평가를 엄격한 번호 순서로 서술, 관리 계정이 "OU 트리 밖" | [추정] — 2026-12-07 검토: "OU 트리 밖" 문구는 세 파일 어디에도 없음(오탐으로 판단). week2/day5·week11/day1 은 이미 "0. Explicit Deny 어디든 있나"를 맨 앞에 두는 올바른 구조라 손대지 않음. week6/day3 ASCII 에만 "파이프라인이 아니라 Deny 는 순서와 무관하게 즉시 거부"라는 안내 문장 추가(+영어판) |
| aif-c01 week6/day5 | Kendra·Forecast·Q Business·Bedrock Agents 신규 고객 불가 문구 확인 못 함 | 확인 못 함 — ✅ 2026-12-07 확인: 본문에 이미 "현재 신규 고객에게 닫혀 있고 AgentCore·Amazon Quick·Kiro가 최신 가이드"라는 정확한 안내가 있음(line 114, ko/en 둘 다). 수정 불필요 |
| dea-c01 week8/day4 | EMR 관리형 스케일링 예시 한도값(2/100/10/17)이 내부적으로 어색 | 본문 내부 의심 |

## 구현 시 주의 (그림 관련)
- `dop-c02-w10-active-vs-passive.svg`, `sap-c02-w9-redshift-diststyle.svg`, `sap-c02-w14-dr-strategies-spectrum.svg` 등 한국어 글자가 있는 기존 그림은 `public/diagrams/en/` 영어판이 없다. 영어 일차 페이지가 이 그림을 가리키면 영어 페이지에 한글이 보인다(#117 과 같은 종류). 이번 라운드의 새 그림은 영어 페이지가 가리키는 모든 링크를 점검해 한글 그림 노출이 없음을 확인했다.

## 3차 라운드 추가 발견 (에이전트 보고, 공식 문서 재확인 전 — 본문은 고치지 않음)

| 위치 | 의심 내용 | 확신 |
|---|---|---|
| soa-c02 week7/day2.md:40-60 | AppSpec 훅 목록에서 Block/AllowTraffic 훅 위치·"Blue-Green만" 표기가 공식 문서와 다름 | 높음 |
| soa-c02 week10/day3.md:55 | Aurora 쿼럼 "읽기 4/6, 쓰기 3/6" — 실제는 쓰기 4/6, 읽기 3/6 | 중간 |
| soa-c02 week2/day2.md:28 | PutLogEvents 시퀀스 토큰이 현재도 필요한 것처럼 서술(2023년 변경) | 중간 |
| soa-c02 week8/day3.md:134 | PrivateLink 서비스 앞단에 ALB 지원 서술 — NLB/GWLB 기준 확인 필요 | 낮음 |
| dop-c02 week6/day3.md:295 | Pod Identity 신뢰 주체 `eks.amazonaws.com` → `pods.eks.amazonaws.com` 의심 | 중간 |
| saa-c03 week6/day2.md:91-97 | 인증기 표가 Cognito=REST, JWT=HTTP로만 한정(HTTP API도 JWT로 Cognito 토큰 가능) | 중간 |
| saa-c03 week10/day1.md | Graviton "40% 저렴" — 공식은 "최대 40% 가격 대비 성능" | 중간 |
| saa-c03 week7/day1.md:14 | Standard vs FIFO 처리량·가격 수치 미검증 | 낮음 |
| saa-c03 week5/day4.md:82 | "Cluster Mode Disabled 최대 250GB"는 노드 크기에 따라 다름 | 낮음 |
| sap-c02 week3/day2.md:122-131 | Direct Connect Development "99% SLA + VPN 백업" 수치 미검증 | 낮음 |
| sap-c02 week5/day4.md:9-20 | 헬스체커 "18% 이상" → 공식은 "18% 초과" 가능성 | 낮음 |
| sap-c02 week6/day4.md:31-38 | 제목 "5단계"인데 목록은 6단계 | 중간 |
| dva-c02 week6/day4 (~12) | DynamoDB 트랜잭션 "2PC로 항목 잠금" 서술은 문서화된 내용이 아님 | 낮음 |
| dva-c02 week7/day1 | Multi-AZ "60-120초", "10-15% 페널티" 출처 없음 | 낮음 |
| dva-c02 week11/day3 (~66) | Firehose "최소 60초 버퍼" — 0초 버퍼 지원으로 낡았을 수 있음 | 중간 |
| dva-c02 week4/day3 (~329) | API Gateway 스로틀링 계층 순서가 공식과 다를 수 있음 | 낮음 |
| mla-c01 week2/day1 | Kinesis Data Firehose/Analytics 옛 이름(현재 Amazon Data Firehose / Managed Service for Apache Flink) | 중간 — ✅ 2026-12-07 수정함(옛 이름 유지하고 현재 이름 괄호 병기, +영어판) |
| dea-c01 week3/day4 en | 영어판만 SNS 이메일을 언급(ko와 불일치) | 낮음 |

## 4차 라운드 추가 발견 (에이전트 보고, 공식 문서 재확인 전 — 본문은 고치지 않음)

| 위치 | 의심 내용 | 확신 |
|---|---|---|
| saa-c03 week10/day1.md:15-17 | "Savings Plans 는 RDS 미포함"과 "2025-12 Database Savings Plans 출시"가 같은 문단에서 충돌 | 중간 |
| dop-c02 week6/day1.md:56-60 | ECR 기본 스캔이 Clair 엔진이라는 서술 — 현재는 AWS 네이티브 스캔으로 바뀜 | 중간 — ✅ 2026-12-07 수정함(+영어판) |
| dop-c02 week10/day4 | CloudWatch Evidently 사용 — 서비스 지원 종료 공지(2025-10) 확인 필요 | 중간 — ✅ 2026-12-07 확인(2025-10-16 종료 확정) 및 기존 "예고" 문구를 "종료됨"으로 수정(+영어판) |
| scs-c03 week8/day1.md:~292-300 | `missing` 처리 설명이 `ignore` 동작 문구와 섞여 있음 | 낮음 |
| scs-c03 week9/day3.md:~57-61 | Inspector 우선순위 "CVSS × 도달 가능성 × 악용 가능성" 곱셈식은 공식 산식이 아님 | 중간 |
| dva-c02 week6/day1.md:~33 | DynamoDB 파티셔닝에 SHA-256 단정 — 공식은 "내부 해시 함수" | 낮음 |
| dva-c02 week8/day3.md | CodeBuild/Pipeline 수동 승인 7일 타임아웃을 고정값으로 서술 | 낮음 |
