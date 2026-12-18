<!-- layout: steps -->
# Day 5 - Week 7 종합, 시나리오로 다시 보는 배포·프로비저닝 선택의 감각

7주차를 복습한다. 배포 도구의 책임과 되돌리는 속도를 기준으로 다시 묶는다.

## 1. 다섯 가지 결정 축

| 결정 축 | 질문 | Week 7 도구 매핑 |
|---------|------|------------------|
| **다운타임 허용?** | 0초여야 하나, 몇 분 OK인가 | ECS 롤링과 블루/그린, CodeDeploy 배포 구성 |
| **임시 용량 비용?** | 여분 용량이 가능한가, 최소화해야 하나 | `minimumHealthyPercent`·`maximumPercent`, 블루/그린 |
| **롤백 속도?** | 트래픽 즉시 전환인가, 재배포인가 | 블루/그린·카나리와 롤링 |
| **인프라 소유?** | 누가 컴퓨트를 만들고 관리하나 | CloudFormation, CodeDeploy, 관리형 서비스 |
| **변경 단위?** | 이미지, 코드, AMI, 용량 중 무엇인가 | ECR/ECS, CodeDeploy, Image Builder, 확장 정책 |

<!-- more -->
Week 7은 "어떻게 안전하게 배포할 것인가"를 다섯 면에서 봤다. ECR 이미지를 쓰는 ECS·EKS 컨테이너 배포, 코드와 트래픽만 맡는 CodeDeploy, immutable infrastructure를 강제하는 EC2 Image Builder, 시작 템플릿·ECS·Lambda의 확장, 그리고 가볍게 본 PaaS형·셀프 서비스 프로비저닝이다. 다룬 도구는 달라도 공통 질문은 하나다. **"이 워크로드에 어떤 trade-off가 맞는가"**.

이 글에서는 다섯 결정 축을 다시 모으고 12개의 시나리오 문제로 확인한다. 표 암기가 아니라 "왜 이것이 정답이고 저것은 함정인가"를 가르는 감각이 목표다.

> 💡 **관련 이론**: 이 결정 축 접근은 Architecture Decision Record(ADR)의 표준 양식과 정확히 같다. Michael Nygard가 2011년 제안한 ADR 템플릿은 Context → Decision → Consequences 구조인데, 각 결정에 대한 trade-off를 명시한다. 시험 시나리오를 ADR처럼 분해하는 습관이 클라우드 아키텍트의 핵심 사고 패턴이다.
<!-- /more -->

## 2. 책임 경계

| 결정 기준 | CloudFormation | CodeDeploy | ECS 배포 컨트롤러 |
|----------|----------------|------------|---------------------------|
| **관리 대상** | 스택의 모든 리소스 | 기존 컴퓨트에 코드·트래픽 전환 | 서비스의 태스크 교체 |
| **롤백 단위** | 스택 전체 | 이전 리비전 | 이전 서비스 리비전 |
| **실패 감지** | 스택 이벤트, Rollback Trigger | hook 실패, 알람 | 서킷 브레이커, 배포 알람 |
| **주 용도** | 인프라 코드 | EC2·온프레미스·Lambda·ECS | 컨테이너 서비스 |

```check
q: 인프라와 리소스 생성을 담당하는 것은?
+ CloudFormation
- CodeDeploy
- DLM
why: CodeDeploy는 코드 배포만 합니다.
```

## 3. ECS와 ECR

| 전략 | 트래픽 동작 | 롤백 |
|------|------|------|
| **롤링**(기본) | 두 비율 안에서 태스크 교체 | 이전 리비전 재배포 |
| **블루/그린** | 새 태스크 세트를 올린 뒤 전체 전환 | 옛 태스크가 남아 있는 동안 빠름 |
| **리니어** | 같은 비율씩 증가 | 전환·bake 시간 동안 빠름 |
| **카나리** | 소량 먼저, 이후 나머지 | 카나리 구간에서 빠름 |

운영의 기준점: 이미지를 받고 로그를 쓰는 것은 **태스크 실행 역할**, 애플리케이션 코드가 쓰는 것은 **태스크 역할**이다. **태그 불변성**은 태그가 항상 같은 이미지를 가리키게 한다. NAT 없는 프라이빗 태스크에는 `ecr.api`, `ecr.dkr`, S3 gateway endpoint가 필요하고, EKS에서는 **readiness probe**가 Pod에 트래픽을 보낼 시점을 정한다.

## 4. Beanstalk

현재 시험 범위에서 Beanstalk의 비중은 작지만 trade-off 용어는 여전히 유용하다.

| 정책 | 다운타임 | 임시 용량 | 롤백 속도 |
|------|----------|-----------|-----------|
| **All at once** | **있음** | 없음 | 재배포 필요 |
| **Rolling** | 없음 | 일시 **감소** | 재배포 필요 |
| **Rolling with batch** | 없음 | 유지 | 재배포 필요 |
| **Immutable** | 없음 | 유지(최대 2배) | 빠름(구 인스턴스 유지) |
| **Blue/Green (URL Swap)** | 없음 | 유지(2배) | URL 재교체(DNS TTL 영향) |

## 5. CodeDeploy

EC2 in-place hook 순서:
```
ApplicationStop → DownloadBundle(auto) → BeforeInstall → Install(auto) →
AfterInstall → ApplicationStart → ValidateService
```
로드 밸런서를 쓰면 `BeforeBlockTraffic → BlockTraffic(auto) → AfterBlockTraffic`이 이 hook들 앞에, `BeforeAllowTraffic → AllowTraffic(auto) → AfterAllowTraffic`이 뒤에 실행된다.

```demo
w7d5-1-soa-c02
```

<!-- more -->
Compute platform별 배포 방식:
- **EC2/온프레미스**: In-place 또는 Blue/Green
- **Lambda**: 별칭 트래픽 전환(Canary, Linear, AllAtOnce)
- **ECS**: 타깃 그룹 2개를 쓰는 Blue/Green. 트래픽은 한 번에, 선형, 카나리 중에서 옮긴다

자동 롤백을 일으키는 조건:
- **DEPLOYMENT_FAILURE**: 배포 실패·타임아웃
- **DEPLOYMENT_STOP_ON_ALARM**: CloudWatch Alarm(지표 평가를 거치므로 더 느림)
<!-- /more -->

## 6. Golden AMI 패턴

이 패턴의 우아함은 **참조의 간접화**다. Launch Template이 AMI ID를 직접 가리키지 않고 SSM Parameter를 거쳐 가리키면, AMI가 바뀔 때마다 Launch Template 새 버전을 만들 필요가 없다. SSM Parameter만 업데이트하면 다음 인스턴스 생성 시 자동으로 새 AMI가 사용된다.

<!-- more -->
```
[Image Builder Pipeline] (매월 cron)
        ↓
   새 AMI 생성
        ↓ (EventBridge)
[Lambda] → SSM Parameter 업데이트
        /golden-ami/al2023/latest = ami-XXXX
        ↓
[Launch Template]
   ImageId: '{{resolve:ssm:/golden-ami/al2023/latest}}'
        ↓
[Auto Scaling Group]
   다음 Instance Refresh 또는 scale-out 시 새 AMI 사용
```
<!-- /more -->

## 7. Launch Template 옮기기

| 항목 | LC (deprecated) | LT (표준) |
|------|-----------------|-----------|
| 버전 관리 | 없음 | $Latest, $Default 등 alias |
| 부분 수정 | 불가 (재생성) | 가능 |
| Mixed Instances | 불가 | 지원 |
| SSM Parameter 참조 | 불가 | 가능 (`{{resolve:ssm:...}}`) |
| 신규 EC2 기능 | 미지원 (동결) | 지원 |
| Console 신규 생성 | 2022.12 이후 불가 | 표준 |

## 8. Spot 전략

Spot Allocation Strategy 권장 순위:
1. **capacity-optimized** — 회수 가능성 최소 (대부분의 워크로드)
2. **price-capacity-optimized** — 비용 + capacity 균형 (2022년 추가)
3. ~~lowest-price~~ — 회수 위험 높음 (사용 비권장)

<!-- more -->
```yaml
MixedInstancesPolicy:
  LaunchTemplate:
    LaunchTemplateSpecification:
      LaunchTemplateName: web-lt
      Version: $Latest
    Overrides:
      - InstanceType: m5.large
      - InstanceType: m5a.large
      - InstanceType: m6i.large
  InstancesDistribution:
    OnDemandBaseCapacity: 2           # 최소 On-demand 보장
    OnDemandPercentageAboveBaseCapacity: 30
    SpotAllocationStrategy: capacity-optimized   # 또는 price-capacity-optimized
```

Spot 회수 graceful shutdown:
- EventBridge Rule (`EC2 Spot Instance Interruption Warning`) → Lambda → ALB deregister + SSM Run Command로 graceful shutdown 신호
- 또는 ASG Lifecycle Hook으로 종료 전 시간 확보
- IMDS `/latest/meta-data/spot/instance-action`은 EventBridge보다 빠르게(약 10초) 감지
<!-- /more -->

## 9. EC2 밖의 확장

| 워크로드 | 무엇이 늘어나는가 | 운영 함정 |
|------|------|------|
| ECS 서비스 | 원하는 태스크 수(target tracking, step, scheduled, predictive) | `PENDING` 태스크는 클러스터 용량 부족: capacity provider 확인 |
| Lambda | 동시성 = 초당 요청 수 x 실행 시간 | 한도에 닿으면 스로틀(429). 예약 동시성은 상한이자 보장, 프로비저닝 동시성은 콜드 스타트 방지 |

## 10. 비중이 준 도구

OpsWorks Stacks는 2024년에 수명이 끝났고, Systems Manager(Run Command, State Manager, Patch Manager)와 불변 이미지가 대체한다. 셀프 서비스에는 **Service Catalog**가 승인된 CloudFormation 제품을 제공한다.

<!-- more -->
> **참고: 지원 종료(2026-10-07)** - AWS Proton은 2026-10-07에 지원이 종료되었다(배포된 CloudFormation 스택과 리소스는 유지). AWS는 대안으로 CloudFormation Git sync, AWS CodePipeline·CodeBuild, GitHub Actions, Harmonix on AWS를 안내한다.
<!-- /more -->

## 📝 시나리오 12문제

**문제 1.** ECS 서비스가 태스크 6개를 실행 중이고 클러스터에는 태스크를 더 올릴 여유가 있다. 정상 태스크가 6개 아래로 떨어지지 않게 새 태스크 정의를 배포하려면 어떤 배포 구성이 맞는가?

A) `minimumHealthyPercent=50`, `maximumPercent=100`  
B) `minimumHealthyPercent=100`, `maximumPercent=200`  
C) `minimumHealthyPercent=0`, `maximumPercent=100`  
D) `minimumHealthyPercent=100`, `maximumPercent=100`  

**정답: B**  
해설: 하한 100%는 6개를 계속 유지하고, 상한 200%는 옛 태스크를 멈추기 전에 새 태스크를 올릴 수 있게 한다. `50`/`100`과 `0`/`100`은 먼저 멈춰 용량이 줄고, `100`/`100`은 멈추지도 시작하지도 못해 배포가 정체된다.

---

**문제 2.** 새 Lambda 버전을 10% 트래픽으로 5분간 검증 후 100%로 전환하려 한다. 운영팀이 자동 검증/롤백까지 원한다면?

A) ASG Lifecycle Hook으로 신규 인스턴스를 pending 상태에 두고 10% 가중치 검증 후 InService 전환  
B) Lambda 환경 변수에 ACTIVE_VERSION 플래그를 두고 핸들러 코드에서 분기 + 5분 후 운영자가 수동으로 값 변경 + CloudWatch 메트릭 육안 확인  
C) CodeDeploy Lambda + Deployment Config `CodeDeployDefault.LambdaCanary10Percent5Minutes` + BeforeAllowTraffic/AfterAllowTraffic Hook + CloudWatch Alarm 기반 자동 롤백  
D) API Gateway Stage variable로 lambdaAlias를 지정하고 Canary deployment를 Stage에 설정 + 10% 트래픽을 5분간 흘린 뒤 promote  

**정답: C**  
해설: CodeDeploy의 사전 정의 Lambda Canary Config가 정확히 이 패턴이다. Alias 가중치가 자동으로 V1:90%/V2:10% → 5분 후 V2:100%로 조정. BeforeAllowTraffic Lambda hook으로 트래픽 받기 전 사전 검증, AfterAllowTraffic으로 사후 검증. CloudWatch Alarm을 Deployment Group에 등록하면 알람 발생 시 자동 롤백. 함정 — Linear와 Canary의 차이를 잡아야 한다. Canary는 "고정 비율 → 100%"의 2단계, Linear는 다단계 점진 증가.

---

**문제 3.** AppSpec.yml의 hook 중 새 버전 파일이 destination 디렉터리에 복사된 직후, 권한 설정·심볼릭 링크 생성·환경별 config 파일 치환을 수행할 단계는?

A) AfterInstall  
B) BeforeInstall  
C) ValidateService  
D) ApplicationStart  

**정답: A**  
해설: hook 순서 ApplicationStop → DownloadBundle(auto) → BeforeInstall → Install(auto) → AfterInstall → ApplicationStart → ValidateService. AfterInstall이 정확히 "파일 복사 직후" 시점. BeforeInstall은 "파일 복사 전" — 백업, 시스템 패키지 설치. 두 hook이 분리된 이유는 "파일이 없는 상태에서 해야 할 일"과 "파일이 있어야 가능한 일"이 본질적으로 다르기 때문이다.

---

**문제 4.** 회사가 매월 새 Golden AMI를 빌드해 신규 ASG 인스턴스가 별도 작업 없이 자동 사용하길 원한다. AWS 권장 표준 패턴은?

A) 운영팀이 매월 수동으로 AMI를 생성하고 Launch Template ImageId를 직접 수정 + 새 버전 발행 후 ASG의 Default 버전을 갱신하는 절차를 런북으로 문서화, 계정마다 같은 절차를 반복해 수행하고 결과를 점검표에 기록  
B) Lambda가 SSM Run Command로 운영 중인 모든 인스턴스에 `yum update`를 실행해 in-place로 패키지 최신화  
C) CloudFormation StackSet으로 전체 ASG를 매월 재생성 + ChangeSet으로 새 AMI ID를 파라미터 주입 + 모든 리전에 동시 롤아웃  
D) Image Builder Pipeline cron으로 새 AMI 생성 → EventBridge + Lambda로 SSM Parameter Store 업데이트 → Launch Template ImageId를 `{{resolve:ssm:/golden-ami/al2023/latest}}`로 참조 → Instance Refresh 또는 자연 교체로 적용  

**정답: D**  
해설: Golden AMI 운영 표준. Image Builder + SSM Parameter + Launch Template의 간접 참조 패턴이 핵심. AMI가 바뀔 때마다 Launch Template 새 버전을 만들 필요가 없다. 함정 — B는 mutable infrastructure 안티패턴이라 configuration drift 누적, C는 over-engineering.

---

**문제 5.** 새 ECS 리비전이 정상 시작하고 상태 확인도 통과하지만 5xx 비율이 높다. ECS가 자동으로 이전 리비전으로 돌아가게 하려면 무엇을 구성해야 하는가?

A) 이미지를 저장하는 ECR 리포지토리의 태그 불변성  
B) 서비스에 CloudWatch 배포 알람을 걸고 롤백을 켠다  
C) 서비스 정의의 상태 확인 유예 시간을 늘린다  
D) 클러스터의 Container Insights를 enhanced로 켠다  

**정답: B**  
해설: 서킷 브레이커는 시작에 실패하거나 상태 확인을 통과하지 못하는 태스크를 다룬다. 실행은 되지만 동작이 나쁜 경우는 배포 알람이 배포를 실패로 표시하고 롤백한다. 태그 불변성, 유예 시간, Container Insights는 아무것도 롤백하지 않는다.

---

**문제 6.** Auto Scaling Group에서 On-demand 2대 최소 보장 + 그 위로는 30% On-demand + 70% Spot으로 비용 절감을 자동화하려 한다. 또 Spot 회수율을 최소화하고 싶다.

A) Mixed Instances Policy + InstancesDistribution.OnDemandBaseCapacity=2 + OnDemandPercentageAboveBaseCapacity=30 + SpotAllocationStrategy=capacity-optimized  
B) On-demand 전용 ASG와 Spot 전용 ASG를 따로 만들고 같은 Target Group에 붙인 뒤 각 ASG의 desired capacity를 2:5 비율로 수동 조정  
C) Spot Fleet를 직접 정의해 target capacity와 On-demand base를 지정하고 diversified allocation으로 풀을 분산 + 별도 Lambda로 desired capacity를 스케일링  
D) EC2 Fleet API를 단일 호출로 실행해 On-demand 2대와 Spot 인스턴스를 type=instant 모드로 한 번에 프로비저닝  

**정답: A**  
해설: Mixed Instances Policy의 InstancesDistribution이 정확히 이 trade-off를 위한 설정. OnDemandBaseCapacity로 최소 보장(2) + OnDemandPercentageAboveBaseCapacity로 그 위 비율(30%) + SpotAllocationStrategy=capacity-optimized로 현재 capacity가 가장 많은 풀에서 launch해 회수 위험 최소. lowest-price는 가장 싼 풀에 몰려 회수율 폭증하므로 비권장. Overrides에 여러 인스턴스 타입(m5, m5a, m6i 등)을 두어 가용성 강화.

---

**문제 7.** CodeDeploy 배포 중 CloudWatch HighErrorRate Alarm이 발생하면 자동으로 이전 버전으로 롤백되도록 구성하려 한다. 어떻게 설정하는가?

A) IAM Identity-based 정책으로 배포 역할에 조건을 걸어 에러율이 높을 때 deploy 액션을 거부하도록 통제  
B) CloudWatch Events 규칙으로 HighErrorRate Alarm 상태 변화를 받아 별도 Lambda를 트리거하고, 그 Lambda가 StopDeployment + 직전 revision으로 CreateDeployment를 호출해 수동 롤백 구현  
C) CloudWatch Synthetics Canary로 엔드포인트를 1분마다 모니터링하고 실패 시 Alarm을 통해 SNS로 운영팀에 통지해 수동 개입  
D) Deployment Group의 auto-rollback-configuration에 `DEPLOYMENT_STOP_ON_ALARM` events 추가 + alarm-configuration에 해당 Alarm 등록 + ignorePollAlarmFailure=false로 안전한 보수적 동작 보장  

**정답: D**  
해설: CodeDeploy 내장 기능. AutoRollbackConfiguration.events에 `DEPLOYMENT_FAILURE`(hook 실패), `DEPLOYMENT_STOP_ON_ALARM`(외부 알람), `DEPLOYMENT_STOP_ON_REQUEST`(수동) 셋이 있다. AlarmConfiguration에는 모니터링할 Alarm ARN 등록. ignorePollAlarmFailure=false면 CloudWatch가 일시적으로 응답 안 할 때 안전하게 배포 중단. 함정 — Alarm 기반 롤백은 메트릭 평가 주기(1분 × 3 datapoint) 때문에 최소 3분 지연이 있어 1차 방어선이 아니라 안전망이다.

---

**문제 8.** Spot 인스턴스가 회수되기 2분 전 graceful shutdown(ALB Target Group deregister, 진행 중 요청 완료, 로그 백업)을 자동화하려 한다. 가장 표준적인 패턴은?

A) Spot 인스턴스의 CPU·네트워크 메트릭에 CloudWatch Alarm을 걸어 임계치 초과 시 SNS → Lambda로 graceful shutdown을 트리거  
B) 인스턴스 내부 Cron job이 5초마다 Spot 상태 API를 호출해 회수 임박을 감지하고, 감지 시 스크립트로 ALB deregister와 로그 백업을 수행 뒤 Auto Scaling 그룹에 대체 인스턴스 기동을 요청하도록 모든 인스턴스에 구성  
C) EventBridge Rule (source=aws.ec2, detail-type="EC2 Spot Instance Interruption Warning") → Lambda 또는 ASG Lifecycle Hook → ALB deregister + SSM Run Command graceful shutdown 신호. 더 빠른 감지가 필요하면 인스턴스 내부에서 IMDS `/latest/meta-data/spot/instance-action` polling 병행  
D) 인스턴스 내부 데몬이 IMDS `/latest/meta-data/spot/instance-action`만 폴링해 404가 아닌 응답이 오면 즉시 종료 절차 수행  

**정답: C**  
해설: 표준은 EventBridge + Lambda 또는 ASG Lifecycle Hook 조합. EventBridge는 약 10초 지연 후 알림 전달하므로 대부분 충분. 시간이 critical하면 인스턴스 내부 IMDS polling이 더 빠름(직접 메타데이터 폴링). ASG와 Mixed Instances를 함께 쓰면 Lifecycle Hook이 더 일관된 처리를 제공. 함정 — Cron 5초 polling은 IMDS rate limit 위험과 비용 낭비.

---

**문제 9.** ECR 리포지토리에 매일 수십 개의 이미지가 쌓여 저장 용량이 계속 늘어난다. `1.*` 태그의 릴리스 이미지는 최신 20개까지만 남기고 오래된 태그 없는 이미지는 지우려 한다. 가장 좋은 방법은?

A) ECR 수명 주기 정책을 만들고, 적용 전에 미리 보기로 확인한다  
B) EC2에서 하루 지난 이미지를 모두 지우는 야간 스크립트를 실행한다  
C) 향상된 스캔을 켜서 취약점이 있는 이미지가 자동 삭제되게 한다  
D) 리포지토리 레이어를 저장하는 S3 버킷에 수명 주기 규칙을 건다  

**정답: A**  
해설: 수명 주기 정책은 태그 패턴, 개수, 경과 시간으로 이미지를 만료하거나 보관하며, 미리 보기로 지워질 대상을 먼저 확인할 수 있다. 직접 만든 스크립트는 관리할 코드가 늘고, 스캔은 취약점을 알려줄 뿐이며, ECR 레이어 저장소는 사용자가 관리하는 버킷이 아니다.

---

**문제 10.** EC2 시작 유형의 ECS 서비스가 target tracking으로 태스크 수를 늘리지만, 인스턴스가 가득 차 새 태스크가 `PENDING`에 머문다. 무엇을 추가해야 하는가?

A) 서비스의 CPU 추적 정책의 목표값을 더 높인다  
B) Auto Scaling 그룹에 연결한 capacity provider의 managed scaling  
C) 서비스 뒤의 함수에 프로비저닝된 동시성을 설정한다  
D) 같은 클러스터에 같은 태스크 정의의 서비스를 하나 더 만든다  

**정답: B**  
해설: Service Auto Scaling은 태스크만 늘린다. EC2 시작 유형에서는 태스크를 올릴 인스턴스도 필요하며, managed scaling을 켠 capacity provider가 `CapacityProviderReservation`으로 Auto Scaling 그룹을 늘린다. 목표값 변경은 용량을 늘리지 않고, 프로비저닝된 동시성은 Lambda 기능이며, 두 번째 서비스는 같은 가득 찬 인스턴스를 두고 경쟁한다.

---

**문제 11.** 기존 ASG에 새 Launch Template 버전(새 Golden AMI 참조)을 적용했다. 운영 중인 모든 인스턴스를 안전하게 점진 교체하면서, 중간에 CloudWatch Alarm이 울리면 자동 롤백되도록 하려 한다.

A) ASG의 desired-capacity를 0으로 내려 모든 구 인스턴스를 종료한 뒤 다시 원래 수치로 올려 새 Launch Template 버전으로 일괄 재생성  
B) CodeDeploy In-place 배포로 기존 인스턴스에 새 AMI 기반 애플리케이션 번들을 순차 설치하고 ALB 헬스 체크로 검증, 모든 인스턴스가 갱신될 때까지 배포 그룹 실행을 배치별로 반복  
C) EC2 Auto Scaling Instance Refresh — Rolling 전략 + MinHealthyPercentage=90 + CheckpointPercentages=[20,50,100] + CheckpointDelay=600 + 자동 롤백을 위한 CloudWatch Alarm 연동  
D) CloudFormation 스택에서 ASG 리소스의 UpdatePolicy를 AutoScalingRollingUpdate로 설정하고 스택 전체를 재배포해 인스턴스를 교체  

**정답: C**  
해설: Instance Refresh가 정확히 이 시나리오를 위한 기능. CheckpointPercentages로 단계별 검증(예: 20% 교체 후 10분 대기 → 50% 후 또 대기 → 100%)으로 같은 ASG 내에서 canary-like 배포 가능. MinHealthyPercentage로 가용 인스턴스 비율 보장. 자동 롤백은 CloudWatch Alarm과 연동되어 메트릭 이상 시 이전 Launch Template 버전으로 자동 되돌림. 함정 — Instance Refresh 없이 그냥 Launch Template만 바꿔도 자연 교체로 시간 지나면 수렴하지만 강제력은 없다. desired-capacity 0은 다운타임 발생.

---

**문제 12.** ASG의 scale-out 시 콜드 스타트(AMI fetch + cloud-init + 앱 시작)가 3-5분 걸려 트래픽 spike에 늦게 대응한다. 비용을 크게 늘리지 않으면서 부팅 시간을 30-60초로 단축하려면? 또 평일 09:00 같은 일정한 패턴이 있다면 추가로 적용할 정책은?

A) Predictive Scaling만 적용해 14일 학습 기반 forecast로 spike 이전에 capacity를 선제 확보 (부팅 시간 단축 자체는 다루지 않음)  
B) min capacity를 평소 최대치로 높여 On-demand 인스턴스를 항상 충분히 띄워두고 spike 시 즉시 흡수 (대신 유휴 compute 비용 폭증), 확장 정책 없이 고정 용량으로 운영하며 주기적으로 최대치를 재산정  
C) 워크로드를 Lambda로 재작성해 provisioned concurrency를 미리 확보하고 스케일링을 서버리스에 위임해 콜드 스타트 자체를 제거  
D) ASG Warm Pool 활성화 (미리 만든 인스턴스를 Stopped 상태로 보관, scale-out 시 boot만 진행) + 일정 패턴에는 Predictive Scaling 추가 적용. Warm Pool의 stopped 인스턴스는 compute 청구 없고 EBS만 청구되어 비용 효율적  

**정답: D**  
해설: Warm Pool(2021년 출시)이 콜드 스타트 단축의 표준 도구. AMI fetch + cloud-init을 미리 끝낸 인스턴스를 stopped로 보관하므로 부팅이 30-60초로 단축. stopped는 compute 청구 없고 EBS만(GB·월 단위) 청구되어 비용 효율. 일정 패턴(평일 09:00 spike 등)에는 Predictive Scaling(ML 기반 14일 학습 + 48시간 forecast)이 reactive scaling보다 먼저 capacity 확보. 두 도구를 함께 쓰는 게 이상적 — Predictive로 capacity 예측 + Warm Pool로 부팅 단축. unexpected spike에는 Target Tracking이 추가 안전망.

---

## 마무리하며

Week 7은 서로 다른 도구를 다뤘지만 핵심 질문은 같았다. 다운타임 허용도, 임시 용량, 롤백 속도, 소유 모델, 변경 단위의 trade-off다. 시험장에서는 도구 이름과 hook 순서를 외우는 것보다 "이 시나리오를 결정하는 축은 무엇인가"를 묻는 편이 강하다.

다음 주(Week 8)는 네트워킹 운영이다. VPC 트러블슈팅, Flow Logs, VPC Endpoint, Transit Gateway를 다루며 네트워킹·콘텐츠 전송 도메인(18%)에 속한다. 배포가 "어떻게 안전하게 코드를 올리나"였다면 네트워킹은 "어떻게 안전하게 트래픽을 흐르게 하나"다.

---

## 🔮 다음 주 예고 (Week 8 - VPC 네트워킹 운영)

- **Day 1**: VPC 기초: 서브넷, 라우팅 테이블, NACL과 보안 그룹, IPv6
- **Day 2**: VPC Flow Logs, Traffic Mirroring, Reachability Analyzer, 네트워크 모니터링과 로그
- **Day 3**: NAT Gateway, VPC Endpoint, PrivateLink
- **Day 4**: Transit Gateway, VPN, Direct Connect, Route 53 라우팅과 쿼리 로깅
- **Day 5**: Week 8 복습과 시나리오 문제
