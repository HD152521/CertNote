# 시각 자료 작업 중 발견한 본문 오류 의심 목록 (2026-12-07)

사실 확인이 필요해서 보류했던 그림 후보를 공식 문서로 검증하는 과정에서, 일차 본문과 공식 문서가 다른 곳이 발견됐다.
**본문은 고치지 않았다.** 아래는 에이전트가 공식 문서와 비교한 결과이며 모두 사람이 최종 확인해야 한다. 이 불일치 때문에 해당 그림은 그리지 않았다(그림이 틀리면 글보다 해롭다).

심각도: **높음** = 시험 대비에서 틀린 내용을 외우게 됨, **중간** = 서술이 부정확, **낮음** = 보완 필요.

## 높음
| 위치 | 본문 | 공식 문서 | 근거 |
|---|---|---|---|
| clf-c02 week5/day3, soa-c02 week11/day2 | 지원 플랜 Basic·Developer·Business·Enterprise(Trusted Advisor 100+ 점검을 플랜에 연결) | 플랜은 Basic·Business Support+·Enterprise Support·Unified Operations. Developer·Business·Enterprise On-Ramp 는 2027-01-01 종료. Basic 도 일부 내결함성 점검 포함 | https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html, .../trusted-advisor.html. **시험 문구가 옛 이름일 수 있어 편집 판단 필요(옛·새 이름 병기 권장)** |
| sap-c02 week8/day2 | Standard "최소 1회+멱등", Express Sync "최소 1회", 첫 열에 "정확히 1회(at-most-once)" | Standard 정확히 1회, Async Express 최소 1회, Sync Express 최대 1회 (표기 자체도 모순) | https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html |
| sap-c02 week1/day2, dva-c02 week1/day3, saa-c03 week1/day3 | IAM 평가를 선형 순서로 서술, Deny 를 마지막에 평가, SCP·경계를 "거부 전용", SCP 가 root 포함 적용, VPC 엔드포인트 정책을 평가 단계로 포함, RCP 누락 | 명시적 Deny 를 먼저 확인(모든 정책 대상), SCP·경계는 Allow 를 제한하는 필터(Allow 필요), 관리 계정에는 SCP 미적용, 같은 계정 리소스 기반 Allow 는 경계·세션 정책의 암묵적 거부를 우회 가능 | https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html |
| dva-c02 week2/day4 | 대상 상태에 `registering` 포함, unhealthy 에서 draining 으로 바로 전이, 헬스 체크 프로토콜 HTTP/HTTPS/TCP | 공식 ALB 상태에 해당 상태·전이 없음, ALB 는 HTTP·HTTPS 만 | https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html |
| mls-c01 week10/day3 | Elastic Inference 를 선택지로 가르침 | 2023-04-15 부터 신규 고객 불가(검색 결과 기준, 공식 페이지 직접 확인 못 함) | SageMaker ei 문서 재확인 필요 |
| mls-c01 week6/day4 | Kinesis Data Analytics `RANDOM_CUT_FOREST` SQL | 2025-10-15 부터 신규 생성 불가, 2026-01-27 삭제(검색 결과 기준) | https://docs.aws.amazon.com/kinesisanalytics/latest/dev/discontinuation.html 재확인 필요 |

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
| soa-c02 week9/day1 (KMS) | "Key Policy → IAM → Grant → Encryption Context 순으로 누적 검토" | 공식 문서에 순서 서술 없음 |
| scs-c03 week5/day4 (KMS 회전) | BYOK(EXTERNAL) 키는 자동 회전 불가라며 수동 별칭 회전만 안내 | 온디맨드 회전은 EXTERNAL 키에도 가능 — 안내가 불완전 |
| saa-c03 week8/day1·day2 (KMS 흐름 ASCII) | IAM 은 키 정책이 위임할 때만 평가, IAM Allow 없으면 DENY | 키 정책이 주체를 직접 지정하면 IAM Allow 불필요 |
| saa-c03 week1/day4 (Control Tower) | Control Tower 가 Management·Security OU·Sandbox OU 를 자동 생성 | Sandbox OU 는 선택, 랜딩 존 4.0 부터 Security OU 필수 아님 |

## 낮음 / 확인 필요
- dea-c01 week5/day4 코덱 표: Zstd "분할 가능: 예", Snappy·LZO 조건부 — 공식 AWS 문서로 확인 못 함(Hadoop 계열에서 Zstd 는 일반적으로 분할 불가). **시험 출제 가능성이 있어 우선 확인**.
- mla-c01 week6/day2 트래픽 전환 표의 "Rolling" 행 — 공식 블루/그린 표(all at once·canary·linear)에 없음(별도 롤링 문서일 수 있음).

## 보류한 그림 (본문과 공식 문서 불일치 또는 검증 불가)
sap-c02 w1-iam-eval-layers, sap-c02 w8-sf-standard-vs-express, dop-c02 w8-stacksets-operation-prefs, dop-c02 w3-buildspec-phase-order(검증 불가), dva-c02 w1-policy-eval-order, dva-c02 w2-target-health-states, saa-c03 w1-landing-zone, saa-c03 w8-key-access-3way, clf-c02 w5-support-plans-ladder, soa-c02 w11-ta-support-tiers, aif-c01 w4-q-rename-map, dea-c01 w5-splittable-compression, mls-c01 w6-realtime-vs-batch-anomaly, mls-c01 w10-optimization-three-paths.
본문이 고쳐지면 같은 방식으로 그린다.
