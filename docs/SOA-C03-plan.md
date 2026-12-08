# SOA-C02 트랙 → SOA-C03(CloudOps Engineer – Associate) 갱신 계획

작성 2026-12-08. 계획만이며 콘텐츠·코드는 고치지 않았다.
## 0. 근거와 먼저 정할 것
- 공식 [시험 안내](https://docs.aws.amazon.com/aws-certification/latest/sysops-administrator-associate-03/sysops-administrator-associate-03.html)(도메인 1~5, 범위 내·외 서비스), 같은 폴더의 비교표(`…-comparison.html`), 개정 이력(`soa-03-revisions.html`).
- 개정 이력: 1.0(2025-09-30), 1.1(2026-06-01), 1.2(2026-10-29). Skill 변경표는 1.0→1.1 만 있고, 서비스 목록 변경에는 버전 표시가 없다. **v1.2 에서 무엇이 바뀌었는지는 확인하지 못했다.** 아래 대조는 현재 게시된 본문 기준이다.
- **한국어 시험**: [인증 페이지](https://aws.amazon.com/certification/certified-cloudops-engineer-associate/)는 한국어·중국어 간체판이 2026-11-19 이후 종료라고 안내한다. 한국어 노트 독자는 영어·일본어로 응시해야 한다. 이 트랙에 아래 분량을 쓸지 먼저 정한다.
- 시험: 65문항(채점 50 + 비채점 15), 130분, 720/1000, $150.
- 도메인: D1 모니터링·성능 22 / D2 안정성 22 / D3 배포·자동화 22 / D4 보안 16 / D5 네트워킹 18. 옛 D6(비용·성능 12)은 Task 1.3 으로 흡수. 비용 분석·청구 관리는 범위 밖 업무다.
## 1. Skill 별 대조
판정: O 충분 / △ 일부 / X 없음. `w3d3` = week3/day3. 용어 검색과 목차 기준이며 전 본문 정독은 아니다.

| Skill | 판정 | 현재 위치 | 빠진 것·할 일 |
|---|---|---|---|
| 1.1.1 모니터링·로깅 구성(서버리스·컴퓨트·AI) | △ | w2, w3, w4d1 | Managed Prometheus·Grafana 는 비교 언급뿐, AI 워크로드(Bedrock) 없음 |
| 1.1.2 CloudWatch 에이전트(EC2·ECS·EKS) | △ | w3d3, w3d4 | ECS·EKS 에이전트 설치·구성 |
| 1.1.3 알람·복합 알람·호출 가능 작업 | O | w3d1 | 복합 알람의 작업 종류 확인 |
| 1.1.4 대시보드(멀티 계정·리전) | O | w3d2 | |
| 1.1.5 SNS 알림 | △ | w3d1, w4d1 | 서비스별 SNS 연동 정리표 |
| 1.2.1 지표 분석·자동 교정 | △ | w3d5, w4d3 | Kiro, AWS DevOps Agent 없음 |
| 1.2.2 EventBridge 라우팅·가공·문제 해결 | △ | w4d1, w4d2, w11d2 | 입력 변환기, 규칙 실패·DLQ·재시도 |
| 1.2.3 Automation 런북 | O | w5d4 | SDK·스크립트 실행 단계 보강 |
| 1.3.1 컴퓨트 최적화(지표·태그) | O | w11d1 | |
| 1.3.2 EBS 성능 | △ | w11d1 | VolumeQueueLength 등 지표 기반 진단 |
| 1.3.3 S3 성능 | △ | w10d4(DataSync) | Transfer Acceleration, 멀티파트 업로드 |
| 1.3.4 공유 스토리지(EFS·FSx·S3 Files) | X | 백업 대상 나열뿐 | 신규 |
| 1.3.5 RDS 성능 | △ | w10d3(Proxy) | Performance Insights·권장 사항 |
| 1.3.6 EC2·스토리지·네트워킹(배치 그룹) | X | w7d4 한 줄 | 배치 그룹, ENA·EFA |
| 2.1.1 컴퓨트 확장 | O | w7d4 | ECS 서비스·Lambda 동시성 조정 |
| 2.1.2 캐싱(CloudFront·ElastiCache) | X | w12d3 비교뿐 | 신규 |
| 2.1.3 DB 확장(RDS·DynamoDB) | △ | w10d3 | DynamoDB 용량 모드·Auto Scaling·DAX, Aurora Serverless v2 |
| 2.2.1 ELB·Route 53 상태 확인 | △ | w8d4(R53) | ELB 상태 확인·장애 진단 전용 설명 |
| 2.2.2 내결함성 | O | w10d3 | ARC 는 w8d4 한 줄 |
| 2.3.1 백업 자동화 | O | w10d1, w10d2 | |
| 2.3.2 DB 복원(PITR) | O | w10d2, w10d3 | |
| 2.3.3 버전 관리(S3·FSx) | △ | w10d4 | FSx 쪽 |
| 2.3.4 DR 전략 4종 | △ | w12d1, w8d4 | 복습일에만 모여 있음. w10d5 로 본문화 |
| 3.1.1 AMI·컨테이너 이미지 | △ | w7d3, w8d3 | ECR 이미지 빌드·수명 주기 |
| 3.1.2 CloudFormation·CDK | △ | w6 | CDK 는 비교표 언급뿐 |
| 3.1.3 배포 문제 해결 | O | w6d1, w6d5 | 서브넷 크기 부족 사례 |
| 3.1.4 RAM·StackSets | O | w1d4, w6d3 | |
| 3.1.5 배포 전략 | O | w7d1, w7d2 | Beanstalk 편중 → ECS·Lambda·ASG 중심 |
| 3.1.6 Terraform·Git | X | 비교 언급뿐 | 신규 |
| 3.2.1 운영 자동화(SSM) | O | w5 | |
| 3.2.2 이벤트 기반 자동화 | △ | w4d1, w5d4 | S3 이벤트 알림, Lambda, DevOps Agent |
| 4.1.1 IAM 기능 | O | w1d2, w1d3 | 암호 정책 |
| 4.1.2 접근 문제 감사 | O | w1d5, w9d3 | |
| 4.1.3 멀티 계정 | O | w1d3, w1d4 | |
| 4.1.4 Trusted Advisor 보안 점검 교정 | O | w9d3, w11d2 | w11d2 의 EventBridge 대응을 w9d3 로 |
| 4.1.5 규정 준수(리전·서비스 제한, 적합성 팩) | O | w1d3, w4d3 | |
| 4.2.1 데이터 분류 | X | w9d4(Macie 탐지)만 | 분류 체계·태그·강제 |
| 4.2.2 저장 시 암호화 | O | w9d1 | |
| 4.2.3 전송 중 암호화(ACM) | X | 단순 언급 2곳 | 신규 |
| 4.2.4 비밀 저장 | O | w9d2, w5d4 | |
| 4.2.5 결과 보고·교정 | △ | w9d4 | AWS Security Agent |
| 5.1.1 VPC 구성 | O | w8d1 | |
| 5.1.2 엔드포인트·PrivateLink·피어링 | O | w8d3, w8d4 | |
| 5.1.3 네트워크 보호 서비스 감사 | X | w9d4 소량 | WAF, Shield, Network Firewall, DNS Firewall |
| 5.1.4 네트워크 비용 최적화 | O | w8d3, w12d3 | |
| 5.2.1~2 DNS·라우팅 정책·쿼리 로깅 | △ | w8d4 | 쿼리 로깅 |
| 5.2.3 CloudFront·Global Accelerator | △ | w12d3 | 전용 일차 없음 |
| 5.3.1 VPC 문제 해결 | O | w8d2, w8d4 | |
| 5.3.2 네트워크 로그(Flow·ELB·WAF·CloudFront·컨테이너) | △ | w8d2, w2d3 | ELB·WAF·CloudFront 로그 |
| 5.3.3 CloudFront 캐시 문제 | X | 없음 | 신규 |
| 5.3.4 하이브리드·프라이빗 연결 | O | w8d4 | VPN 은 옛 4.2 에서 5.1 로 이동 |
| 5.3.5 CloudWatch 네트워크 모니터링 | X | 없음 | 신규 |
### 빼거나 줄일 것
- 범위 밖 명시: AppConfig(w5d4, w6d4), CloudHSM(w9d1 비교 한 줄로), Transfer Family(w10d4).
- S3 정적 웹 사이트 호스팅은 삭제 대상(비교표). 전용 절은 없고 w12d3 문제 6 지문만 고친다.
- 비용 청구: Cost Explorer·Budgets·CUR·Cost Anomaly(w11d3), 약정 경제학(w11d4)은 요약 한 절로. 범위 내 목록에 Cost Explorer·CUR·Savings Plans 는 남아 있어 전부 지우지는 않는다.
- 범위 내 목록에 없음(밖이라고 명시되지도 않음): Audit Manager·License Manager(w4d4), Beanstalk(w7d1), OpsWorks·Proton(w7d4), AppRegistry(w6d4), Direct Connect(w8d4), Elastic DR(w10d4). 목록은 비전수이므로 비중만 낮춘다.
## 2. 일차 작업 목록(60일 구조 유지, 한·영 동일)
| 구분 | 일차 | 새 내용 |
|---|---|---|
| 교체 | w4d4 | ELB 상태 확인·장애 진단·액세스 로그 |
| 교체 | w6d4 | CDK, Terraform, Git(Service Catalog 는 w6d3 에 한 절) |
| 교체 | w7d1 | ECS·EKS 배포, ECR 이미지, 에이전트·Container Insights |
| 교체 | w11d2 | EBS·S3 성능 |
| 교체 | w11d3 | EFS·FSx·S3 Files |
| 교체 | w11d4 | DB·캐시 성능과 확장(Performance Insights, DynamoDB, DAX, ElastiCache) |
| 교체 | w12d1 | CloudFront(캐시 키·적중률·무효화·로그), Global Accelerator |
| 보강 | w3d2, w3d3 | Prometheus·Grafana / ECS·EKS 에이전트 |
| 보강 | w5d4 | EventBridge 문제 해결, S3 이벤트, DevOps Agent·Kiro |
| 보강 | w7d4 | OpsWorks·Proton 축소, ECS·Lambda 확장 |
| 보강 | w8d2, w8d4 | 네트워크 모니터링·로그 / DNS 쿼리 로깅, VPN |
| 보강 | w9d1, w9d3, w9d4 | ACM / 데이터 분류, Trusted Advisor 대응 / WAF·Shield·Network Firewall·Security Agent |
| 보강 | w10d5, w11d1 | DR 4종 / 배치 그룹·ENA, 비용 요약 |
| 재작성 | w4d5, w6d5, w7d5, w11d5 | 바뀐 주차의 복습·문제 |
| 재작성 | w12d2~d5 | D1~D3·D4~D5 복습, 50문항(5도메인), D-Day |
| 문구 | 약 26개 파일 | "SOA-C02", "도메인 6", `soa-c02/README.md`(180분 표기 등) |

신규 AI 항목(Kiro, DevOps Agent, Security Agent, Bedrock 모니터링, S3 Files)은 서비스 기능을 확인하지 않았다. 집필 전에 공식 문서로 확인한다.
## 3. 시험 정보·모의고사
### exam-info(`content/exam-info/`, `exam-info-en/`)
- `examCode` SOA-C03, `fullName` AWS Certified CloudOps Engineer – Associate, 도메인 5개(영어판은 같은 순서), `officialUrl`·`source`·`syncedAt`.
- `retired` 제거(작업 트리에 이 파일의 미커밋 수정이 있으니 겹치지 않게), `revision`(previousCode SOA-C02, newSince 2025-09-30, 변경점, 출처) 추가.
- `languages` 와 FAQ 5개: 한국어 응시 종료를 반영(현재 FAQ 는 "한국어 가능").
- 테스트: `src/lib/examRetired.test.ts` 의 soa-c02 단언 수정, `examInfoEn.test.ts`, `examRevision.test.ts` 통과 확인.
### 모의고사(`content/exams/`, `exams-en/`)
`src/lib/exam/examRealism.test.ts` 의 `DOMAIN_MAP` 을 5개로 바꾼다. 목표는 14/14/14/11/12(±1 허용).

| 도메인 | 현재 | 처리 | 이후 |
|---|---|---|---|
| D1 | 12 | 24·35번을 비용에서 이동 | 14 |
| D2 | 11 | 8번 이동 + 신규 2(캐싱, DynamoDB 확장) | 14 |
| D3 | 12 | 신규 2(CDK, Terraform·서브넷 크기) | 14 |
| D4 | 11 | 유지 | 11 |
| D5 | 11 | 신규 1(CloudFront 캐시 또는 네트워크 모니터링) | 12 |
| 비용·성능 | 8 | 8·24·35 이동, 29·39·41·43·63 교체 | 0 |

- 도메인 문자열은 한·영 은행 모두 바꾼다. 교체 문항도 정답 최장 40%·정답 글자 35% 제한을 지킨다. 모의고사 튜터 캐시는 자동 갱신된다.
## 4. slug: `soa-c02` 유지 vs `soa-c03`
| | 유지 | 변경 |
|---|---|---|
| 작업 | 표시 코드만 교체 | 디렉터리·참조 이동, 리다이렉트, DB·브라우저 데이터 이전 |
| 사용자·검색 | URL 과 시험 코드 불일치 | 일치. 308 로 이전, 재색인 동안 변동 가능 |
| 진도 | 영향 없음 | 이전하지 않으면 끊긴다 |

**권장: `soa-c03` 으로 변경하되, 콘텐츠 갱신이 끝난 뒤 별도 PR 하나로.** 다른 트랙이 모두 slug=시험 코드이고, 새 시험을 옛 코드 URL 로 두면 혼동된다. 애드센스 검토가 진행 중이면 결과가 나온 뒤에 한다.
변경 시 필요한 것:
- 리다이렉트(`next.config.ts`, 308): `/aws/soa-c02[/:path*]`, `/en/soa-c02[/:path*]`, `/aws-certs/soa-c02/:path*`(2홉 방지를 위해 일반 규칙보다 앞), `/aws/reviews?cert=soa-c02` 처리 확인.
- DB(트랜잭션 SQL, 백업 후): `quiz_attempts.question_id`, `review_items.question_id`, `question_reports.question_id`, `tutor_explanations.question_id` 의 접두사(`soa-c02-…`, `exam-soa-c02-…`), `study_plans.cert_slug`, `reviews.cert_slug`. 그 밖의 slug 저장 컬럼은 이전 전에 스키마 전체로 재확인.
- 브라우저: `cert-notes:progress`(slug 키), `cert-notes:reading-position`(경로 키)를 읽을 때 옛 키를 새 키로 옮기는 코드.
- 코드·데이터: `content/{aws-certs,en}/…`, `exam-info(-en)`, `exams(-en)`, `meta.json`, `content/roadmaps.json`, `changelog.json`, `src/lib/enPages/roadmapEn.ts`, 테스트 3곳, `scripts/audit-content.mjs`, `sync-content.mjs`, `diagrams/specs.mjs`, `src/data/*` 재생성(`quiz-baseline` 포함).
- 그림 파일명 `soa-c02-*` 는 그대로 둔다. `sync-content.mjs` 는 실행하지 않는다(보강한 본문을 덮어쓴다).

**slug 와 무관한 주의:** 일차 문제 id 는 `slug-wN-dN-qN` 위치 기반이다. 문제를 갈아끼운 일차는 옛 복습 큐·오답 기록이 다른 문제를 가리킨다. 교체·재작성 일차의 `review_items` 는 삭제하고, 고친 id 는 `src/lib/tutor/cacheKey.ts` 의 `REVISED_DAY_QUESTIONS` 에 넣는다(slug 이전보다 먼저 정리).
## 5. 작업 순서와 분량(추정)
작업일은 사람 검토를 포함한 집중 작업 1일 기준의 어림값이다.

| 단계 | 내용 | 분량 | 추정 |
|---|---|---|---|
| 0 | 진행 여부 결정(한국어 시험 종료), v1.2 차이·신규 서비스 확인 | – | 0.5일 |
| 1 | exam-info·모의고사 재분류와 5문항 교체, 테스트 | JSON 4개 | 1일 |
| 2 | 교체 7일차(한) | 7파일 | 3일 |
| 3 | 보강 약 13일차(한) | 13파일 | 2.5일 |
| 4 | 복습·50문항 8일차 + 문구 정리(한) | 약 30파일 | 2일 |
| 5 | 영어판 반영(w7d4 의 빠진 해설 포함) | 약 45파일 | 3일 |
| 6 | 퀴즈 계약 테스트·baseline·manifest 갱신, 검수 | – | 1일 |
| 7 | slug 변경·리다이렉트·DB 이전(별도 PR) | – | 1일 |
| 8 | 새 일차 그림, 남은 그림 | 약 10~15개 ×2언어 | 1.5일 |

합계 약 15.5일. 한국어 우선순위를 낮추면 1단계 → 영어판 중심으로 순서를 바꿀 수 있다.
공개 시점: 1단계만 먼저 배포하면 본문이 C02 인데 C03 로 보인다. `retired` 안내는 2~5단계가 끝날 때까지 유지하고 1단계와 함께 배포한다.
검증: `npx vitest run src/lib/content src/lib/quiz src/lib/navTree src/lib/exam src/lib/examInfo`, 이후 전체 `npm test`.
## 6. 지금 다시 그려도 되는 그림
- 기준: `public/diagrams/soa*.svg` 88개 중 한글이 없는 79개에서, 이번 갱신으로 내용·존속이 흔들리는 14개를 뺀 **65개**. 목록은 세션 scratchpad 의 `redraw-soa.txt`.
- 보류 14개: w3-incident-flow, w4-audit-manager-flow, w4-audit-stack, w4-lake-vs-athena, w7-deploy-policies, w7-worker-tier, w8-flowlogs-vs-mirror, w8-hybrid-links, w10-drs-flow, w11-budget-actions, w11-cost-order, w11-cost-tooling, w11-spot-interruption, w11-three-layers.
- 65개는 라벨 텍스트를 일부만 확인하고 일차 계획으로 판정했다. 그리기 전에 해당 본문과 대조한다.
- 참고: `docs/HANDOFF-2026-12-08.md` 는 SOA 그림 재작업을 "건너뛰기 권장"으로 적었다. 트랙을 갱신하기로 한 경우에만 진행한다.
