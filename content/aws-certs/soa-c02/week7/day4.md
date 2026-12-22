<!-- layout: steps -->
# Day 4 - Launch Template, Mixed Instances Policy, 그리고 EC2·ECS·Lambda 스케일링

오늘은 늘리고 줄이는 장치를 본다. Launch Template, 혼합 인스턴스, 확장 정책, ECS와 Lambda다.

## 1. OpsWorks

**OpsWorks Stacks는 2024년 5월 26일 지원이 종료됐다.** Chef recipe로 서버를 관리하던 서비스였고, AWS가 권장하는 대체 수단은 Systems Manager(Run Command, State Manager, Patch Manager)다. 이전하는 동안에는 `AWS-ApplyChefRecipes` 문서로 기존 cookbook을 재사용할 수 있다. 장기적인 대안은 immutable infrastructure다. EC2 Image Builder로 새 AMI를 만들고 Launch Template과 Instance Refresh로 교체하며, 이 글의 나머지가 그 위에 서 있다.

<!-- more -->
용량은 신뢰성과 비용이 만나는 지점이다. 모자라면 요청이 실패하고, 넘치면 청구서가 늘어난다. AWS는 서로 다른 세 가지를 서로 다른 방식으로 확장한다. EC2 인스턴스는 Auto Scaling group으로, ECS 태스크는 Service Auto Scaling으로, Lambda 실행 환경은 동시성으로 확장한다.

이 글에서는 Launch Configuration이 Launch Template으로 대체된 이유, Mixed Instances Policy + Spot 비용 절감 패턴, Auto Scaling 정책과 Warm Pool·Lifecycle Hook을 본 다음 ECS와 Lambda의 스케일링을 다룬다. 마지막에 OpsWorks, Service Catalog, Proton을 짧게 정리한다.
<!-- /more -->

## 2. Launch Template

Launch Configuration(LC)은 2009년 ASG와 함께 출시됐고, Launch Template(LT)은 2017년 11월에 나왔다. 두 개가 비슷한 일을 하지만 LT가 LC의 거의 모든 단점을 해결했다.

> ⚠️ **함정**: LC는 단계적으로 막히고 있다. 2023-01-01부터 새 EC2 인스턴스 타입이 LC에서 지원되지 않고, 2023-06-01 이후 생성된 계정은 콘솔에서 새 LC를 만들 수 없으며, 2024-10-01 이후 생성된 계정은 어떤 방법(콘솔·API·CLI·CloudFormation)으로도 새 LC를 만들 수 없다. 시험에서 "기존 LC 기반 ASG를 어떻게 현대화할까"라는 시나리오가 나오면 답은 "LT로 마이그레이션"이다. AWS CLI `create-launch-template` + `update-auto-scaling-group --launch-template`로 전환 가능.

<!-- more -->
| 항목 | Launch Configuration | Launch Template |
|------|----------------------|-----------------|
| **버전 관리** | ❌ (수정 = 새 LC 생성) | ✅ (v1, v2, v3, ... + $Latest, $Default) |
| **부분 수정** | ❌ | ✅ (필드만 바꿔 새 버전 생성) |
| **ASG 외 사용** | ❌ (ASG only) | ✅ (EC2 Fleet, Spot Fleet, run-instances) |
| **Mixed Instances** | ❌ | ✅ |
| **T2/T3 Unlimited** | ❌ | ✅ |
| **Placement Group 변경** | ❌ | ✅ |
| **Tag specification** | 제한적 | ✅ (인스턴스·볼륨 모두) |
| **IMDS v2 강제** | ❌ | ✅ |
| **신규 EC2 기능 지원** | ❌ (동결) | ✅ |
| **2022년 이후 AWS 권장** | 사용 중단 | 표준 |

LC가 죽은 결정적 이유는 **버전 관리의 부재**다. LC를 수정하려면 새 LC를 만들어 ASG에 연결해야 했는데, 이 과정에서 "이전 버전으로 되돌리기" 같은 기본 동작이 어려웠다. LT는 같은 LT 안에 여러 버전을 보관하고 `$Latest`나 `$Default` 같은 alias로 가리킬 수 있어 롤백이 자연스럽다.

또 하나는 **신규 EC2 기능 지원 중단**이다. AWS는 LC의 새 기능 개발을 사실상 중단했고, 모든 신규 기능(IMDS v2 강제, capacity reservation 우선 사용, hibernation 등)은 LT에만 추가된다. LC를 계속 쓰면 신기능을 못 쓰는 상태가 누적된다.
<!-- /more -->

## 3. Mixed Instances Policy

Mixed Instances Policy는 같은 ASG 안에서 **여러 인스턴스 타입 + On-demand/Spot 혼합**을 허용한다. 핵심 가치는 두 가지다.

| Strategy | 동작 | 권장 사용 |
|----------|------|----------|
| **capacity-optimized** | 현재 capacity가 가장 많은 풀에서 launch — 회수 가능성 최소화 | 대부분의 워크로드 |
| **capacity-optimized-prioritized** | 위 + Overrides 순서대로 우선순위 | 특정 타입 선호 시 |
| **price-capacity-optimized** | 가격 + capacity 균형 (2022년 추가) | 비용 최적화 강조 |
| **lowest-price** (legacy) | 가장 싼 풀 N개 — 회수 위험 높음 | 단순 비용 최적 (권장 X) |

```demo
w7d4-1-soa-c02
```

<!-- more -->
**비용 절감**: Spot은 On-demand 대비 최대 90% 할인. 일부 워크로드를 Spot으로 옮기면 월 수천만 원 절감 가능.

**가용성 강화**: 단일 인스턴스 타입에 의존하면 그 타입이 부족할 때 ASG가 scale-out에 실패한다. 여러 타입을 후보로 두면 AWS가 가용한 것으로 채워준다.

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
      - InstanceType: m6a.large
  InstancesDistribution:
    OnDemandBaseCapacity: 2              # 항상 On-demand 최소 2대 보장
    OnDemandPercentageAboveBaseCapacity: 30   # 그 위로는 30% On-demand, 70% Spot
    SpotAllocationStrategy: capacity-optimized
```

`SpotAllocationStrategy`가 의외로 중요한 옵션이다.

`capacity-optimized` 또는 `price-capacity-optimized`가 보통 알맞다. `lowest-price`는 가장 싼 풀에 몰리면 그 풀의 capacity가 빨리 소진되어 Spot 회수율이 폭증한다.

Pinterest가 2021년 ML 학습 워크로드를 lowest-price → capacity-optimized로 전환한 후 Spot 회수율이 12%에서 1.4%로 줄었다는 보고가 있다. 같은 비용 절감을 유지하면서 학습 작업의 평균 완료 시간이 4시간에서 1.5시간으로 단축됐다. 회수가 줄어드니 재시작 비용이 사라진 효과다. ["Capacity-Optimized Allocation Strategy"](https://aws.amazon.com/blogs/compute/introducing-the-capacity-optimized-allocation-strategy-for-amazon-ec2-spot-instances/) AWS 공식 블로그.

Spot 회수 2분 알림은 EC2 메타데이터 서비스(IMDS)에 `/latest/meta-data/spot/instance-action` 경로로도 노출된다. 인스턴스 내부에서 `curl http://169.254.169.254/latest/meta-data/spot/instance-action`를 1초 polling하면 회수 예정을 가장 빨리 감지할 수 있다. EventBridge는 약 10초 지연이 있어 시간이 critical한 경우 IMDS polling이 더 빠르다. 컨테이너 스케줄러는 이 신호를 받아 Pod를 다른 노드로 미리 옮길 수 있다.
<!-- /more -->

## 4. 네 가지 확장 정책

Auto Scaling 정책 4종은 표면적으로 비슷해 보이지만 내부 알고리즘이 다르다.

> ⚠️ **함정**: Predictive Scaling은 최소 24시간(권장 14일) 메트릭이 누적돼야 forecast가 의미 있다. 새 ASG에서 즉시 활성화하면 첫 며칠은 Target Tracking과 똑같이 reactive하게 동작한다. 또 `Mode=ForecastOnly`로 두면 예측만 하고 capacity는 안 바꾼다 — 실제 변경 전 예측 품질을 검증하는 단계로 권장된다.

```demo
w7d4-2-soa-c02
```

```check
q: 평균 CPU를 일정하게 유지하는 가장 간단한 정책은?
- Scheduled
+ Target tracking
- Predictive
why: 목표값만 정하면 됩니다.
```

<!-- more -->
**Target Tracking**은 PID controller(industrial control system의 표준 알고리즘) 기반이다. 목표값과 현재값의 차이(error)를 보고 비례·적분·미분 항을 계산해 capacity를 조정한다. AWS가 두 개의 CloudWatch Alarm(scale-out, scale-in)을 자동 생성한다. 단순하고 직관적이라 90% 케이스에서 정답이다.

**Step Scaling**은 임계값 단계별 capacity 변경량을 정의한다. 예: CPU 60% → +1, CPU 80% → +3, CPU 90% → +10. trafic spike가 급격한 워크로드에서 Target Tracking보다 빠르게 반응한다.

**Simple Scaling**은 Step Scaling의 단순화 버전(임계값 하나). cooldown 동안 다음 스케일링을 막는다. 새 워크로드에는 권장되지 않으며 Target Tracking 또는 Step Scaling이 대체.

**Predictive Scaling**은 ML 모델(2018년 출시, AWS 자체 forecasting 모델)이 과거 14일 메트릭을 학습해 미래 48시간 capacity를 예측한다. 매일 02:00 UTC에 forecast를 재계산한다. 일정한 daily/weekly 패턴이 있는 워크로드(예: 평일 09:00 트래픽 spike)에 강력하다.

```bash
# Target Tracking (가장 흔함)
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name web-asg \
  --policy-name cpu-tracking \
  --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{
    "PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"},
    "TargetValue":50.0,
    "DisableScaleIn":false
  }'

# Predictive Scaling (일정 패턴 워크로드)
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name web-asg \
  --policy-name predictive-cpu \
  --policy-type PredictiveScaling \
  --predictive-scaling-configuration '{
    "MetricSpecifications":[{
      "TargetValue":50,
      "PredefinedMetricPairSpecification":{"PredefinedMetricType":"ASGCPUUtilization"}
    }],
    "Mode":"ForecastAndScale",
    "SchedulingBufferTime":300
  }'
```

Target Tracking의 PID controller는 1890년대부터 industrial control system에서 쓰던 알고리즘이다. 자동차 cruise control, HVAC 온도 조절, 비행기 autopilot 모두 PID 기반이다. AWS는 이를 클라우드 capacity 관리에 그대로 적용했고, 같은 패러다임을 Kubernetes Horizontal Pod Autoscaler가 채택했다. control theory의 안정성 정리(stability theorem)가 cooldown period의 수학적 정당화다 — 너무 짧으면 oscillation, 너무 길면 response delay.
<!-- /more -->

## 5. Warm Pool

Warm Pool은 2021년 출시된 기능으로, ASG가 stopped 상태의 인스턴스를 미리 만들어두고 scale-out 시 빠르게 booting only로 활성화한다. 콜드 스타트(AMI fetch + cloud-init + 앱 시작)가 3-5분 걸리는 워크로드에서 30-60초로 단축 가능하다.

<!-- more -->
```bash
aws autoscaling put-warm-pool \
  --auto-scaling-group-name web-asg \
  --min-size 5 \
  --max-group-prepared-capacity 20 \
  --pool-state Stopped \
  --instance-reuse-policy 'ReuseOnScaleIn=true'
```

stopped 상태의 EC2는 compute 시간 청구는 없고 EBS 비용만 발생하므로(GB·월 단위) 비용 효과가 크다. `pool-state`를 `Running`으로 두면 더 빠른 부팅이 가능하지만 compute 시간도 청구된다. 흔한 절충은 `Stopped` + Lifecycle Hook으로 미리 워밍업한 후 stop하는 방식.

`instance-reuse-policy.ReuseOnScaleIn=true`는 흥미로운 옵션이다. ASG가 scale-in할 때 인스턴스를 종료하지 않고 Warm Pool에 반납한다. 다음 scale-out 시 그 인스턴스를 재사용해 더 빠르다. 단 디스크 상태가 그대로 남으므로 application이 idempotent해야 안전하다.
<!-- /more -->

## 6. Lifecycle Hook

ASG Lifecycle Hook은 인스턴스 시작·종료 시점에 외부 시스템이 개입할 시간을 준다. Hook이 활성화되면 인스턴스가 `Pending:Wait` 또는 `Terminating:Wait` 상태로 멈춰 있다가 `complete-lifecycle-action` API 호출 또는 timeout 후 다음 단계로 진행한다.

1. ASG가 인스턴스 종료 결정
2. Lifecycle Hook이 SNS에 알림 → Lambda 트리거
3. Lambda가 ALB Target Group에서 deregister → 새 요청 차단
4. Lambda가 인스턴스에 SSM Run Command로 graceful shutdown 신호 전송
5. 앱이 진행 중인 요청 완료 + 로그/메트릭 flush + 로컬 캐시 cloud sync
6. Lambda가 `complete-lifecycle-action`을 호출해 종료 진행
7. 또는 heartbeat-timeout(예: 5분)이 지나면 자동 진행

```demo
w7d4-3-soa-c02
```

<!-- more -->
```bash
aws autoscaling put-lifecycle-hook \
  --auto-scaling-group-name web-asg \
  --lifecycle-hook-name terminate-graceful \
  --lifecycle-transition autoscaling:EC2_INSTANCE_TERMINATING \
  --heartbeat-timeout 300 \
  --default-result CONTINUE \
  --notification-target-arn arn:aws:sns:ap-northeast-2:123:terminate-topic \
  --role-arn arn:aws:iam::123:role/ASGNotificationRole
```

흔한 사용 패턴은 다음 순서다.

`default-result`는 timeout(또는 예기치 않은 실패) 시의 동작을 정한다. 종료 훅에서는 `CONTINUE`·`ABANDON` 모두 인스턴스가 종료되며, 차이는 `CONTINUE`는 다른 라이프사이클 훅 등 남은 작업을 이어서 처리하고 `ABANDON`은 남은 작업을 건너뛰고 즉시 종료한다는 점이다. 시작(launch) 훅에서는 `CONTINUE`면 InService로 진행하고, `ABANDON`이면 인스턴스를 즉시 종료한다(운영 상태로 되돌리지 않는다). graceful shutdown이 timeout 안에 끝나지 않을 때 다른 훅을 계속 실행해야 하는지에 따라 선택.

Datadog Agent는 ASG Lifecycle Hook을 적극 활용한다. 종료 hook에서 Datadog Agent가 인스턴스 내 누적된 메트릭을 강제 flush한 후 종료 신호를 보낸다. Hook 없이 SIGTERM만 받으면 최근 1분 메트릭이 손실되는 문제가 있었다. AWS Well-Architected Framework의 Operational Excellence Pillar에서 "Graceful instance termination"이 명시되어 있는 이유.
<!-- /more -->

## 7. ECS Service Auto Scaling

ECS 서비스는 **원하는 태스크 수(desired count)** 를 유지한다. Application Auto Scaling 기반의 ECS Service Auto Scaling이 이 숫자를 대신 조정한다.

| 정책 | 쓰는 경우 |
|------|-----------|
| **Target tracking** | 평균 CPU, 메모리, 태스크당 ALB 요청 수 같은 메트릭을 목표값에 유지 |
| **Step scaling** | 초과 폭이 클수록 태스크를 더 많이 늘려야 할 때 |
| **Scheduled scaling** | 부하가 바뀌는 시각을 미리 알 때 |
| **Predictive scaling** | 일·주 단위 패턴이 반복되고 태스크 시작이 오래 걸릴 때 |

> ⚠️ **함정**: 서비스가 태스크를 더 원하는데 `PENDING`에 머문다면 서비스 정책을 고쳐도 소용없다. 클러스터 용량, 즉 capacity provider 설정과 Auto Scaling group의 최댓값을 본다.

<!-- more -->
```bash
# 서비스를 scalable target으로 등록한 뒤 평균 CPU를 추적
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --scalable-dimension ecs:service:DesiredCount \
  --resource-id service/prod-cluster/web-service \
  --min-capacity 2 --max-capacity 20

aws application-autoscaling put-scaling-policy \
  --service-namespace ecs \
  --scalable-dimension ecs:service:DesiredCount \
  --resource-id service/prod-cluster/web-service \
  --policy-name cpu50 \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration '{
    "PredefinedMetricSpecification": {"PredefinedMetricType": "ECSServiceAverageCPUUtilization"},
    "TargetValue": 50.0
  }'
```

큐를 처리하는 워커는 CPU가 맞는 신호가 아닌 경우가 많다. **태스크당 백로그**(대기 메시지 수 ÷ 실행 중인 태스크 수)로 확장한다. 배포가 진행되는 동안 ECS는 scale-in을 끄고 scale-out은 계속한다.

서비스 스케일링은 태스크를 늘리지만, EC2 launch type에서는 태스크가 올라갈 자리도 필요하다. **managed scaling**을 켠 **capacity provider**는 클러스터를 Auto Scaling group에 연결한다. ECS가 `CapacityProviderReservation`을 발행하고, target tracking 정책이 지정한 `targetCapacity`에 맞춰 그룹을 늘리거나 줄인다. **Managed termination protection**은 태스크가 돌고 있는 인스턴스가 scale-in으로 종료되지 않게 막는다(그룹에 scale-in protection이 켜져 있어야 한다). Fargate에는 확장할 인스턴스가 없다.
<!-- /more -->

## 8. Lambda 동시성

Lambda는 실행 환경을 더 띄워서 확장한다. 동시에 사용 중인 환경 수가 **동시성(concurrency)** 이다.

| 설정 | 하는 일 | 비용 |
|------|---------|------|
| **Reserved concurrency** | 함수에 용량을 보장하면서 동시에 상한을 건다. 나머지 함수를 위해 최소 100개는 예약 없이 남는다 | 추가 요금 없음 |
| **Provisioned concurrency** | 실행 환경을 미리 초기화해 cold start를 없앤다. `$LATEST`가 아닌 버전·alias에 설정하며 자동 조정 가능 | 추가 요금 |

<!-- more -->
`동시성 = 초당 요청 수 × 평균 실행 시간(초)`

기본적으로 계정은 **리전당 동시 실행 1,000개**를 모든 함수가 함께 쓴다(quota는 상향 가능). 함수마다 10초당 최대 1,000개의 실행 환경을 늘릴 수 있다. 가용 동시성을 넘는 요청은 **스로틀**된다(HTTP 429).

```bash
# 함수 하나의 동시성 상한과 보장
aws lambda put-function-concurrency \
  --function-name order-processor \
  --reserved-concurrent-executions 200

# alias의 실행 환경을 미리 초기화
aws lambda put-provisioned-concurrency-config \
  --function-name order-processor \
  --qualifier live \
  --provisioned-concurrent-executions 50

# Application Auto Scaling이 provisioned concurrency를 조정
aws application-autoscaling register-scalable-target \
  --service-namespace lambda \
  --scalable-dimension lambda:function:ProvisionedConcurrency \
  --resource-id function:order-processor:live \
  --min-capacity 10 --max-capacity 100
```

downstream 시스템(연결 수가 적은 DB 등)을 보호하거나 함수 하나가 계정 quota를 다 써 버리지 않게 하려면 reserved concurrency를, 시작 지연이 문제면 provisioned concurrency를 쓴다. CloudWatch에서는 `Throttles`와 `ConcurrentExecutions`를 본다.
<!-- /more -->

## 9. Service Catalog

**AWS Service Catalog**는 플랫폼 팀이 승인한 CloudFormation 기반 제품을 게시하고, 사용자가 직접 실행하게 하는 서비스다. 권한과 제약은 중앙에서 통제한다.

<!-- more -->
> **참고: 지원 종료(2026-10-07)** - AWS Proton은 2026-10-07에 지원이 종료되어 더 이상 콘솔과 Proton 리소스에 접근할 수 없다(이미 배포된 CloudFormation 스택과 리소스는 그대로 유지). AWS는 대안으로 CloudFormation Git sync, AWS CodePipeline·CodeBuild, GitHub Actions, AWS 파트너 솔루션 Harmonix on AWS(Backstage 기반)를 안내한다.
<!-- /more -->

## 정리

오늘 본 그림은 세 가지다. 첫째, Launch Template은 버전 관리·Mixed Instances·신규 기능 지원으로 Launch Configuration을 대체한다. 둘째, Mixed Instances Policy + capacity-optimized Spot은 비용 절감과 가용성을 함께 얻는 거의 표준 패턴이다. 셋째, 컴퓨팅 유형마다 확장하는 단위가 다르다. Auto Scaling group은 인스턴스, ECS 서비스는 태스크(EC2에서는 클러스터 용량까지), Lambda는 동시성이다.

<!-- more -->
다음 글에서는 SOA-C03 시험 시나리오 자체에 집중한다. 이번 주 다룬 Beanstalk·CodeDeploy·Image Builder·Launch Template·ASG가 실제 시험에서 어떤 trade-off 시나리오로 출제되는지 — "어느 도구가 맞는가" "왜 그 도구가 다른 것보다 나은가"를 결정하는 감각을 다시 한 번 다진다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** EC2 launch type의 ECS 서비스에 평균 CPU 기준 target tracking 정책이 있다. 트래픽이 몰리면 desired count는 늘지만 새 태스크가 `PENDING`에 머문다. 어떻게 해야 하나?

A) 서비스 정책의 CPU 목표값을 낮춰 ECS가 한 번에 더 많은 태스크를 요청하게 한다
B) Auto Scaling group에 managed scaling을 켠 capacity provider를 쓰고 그룹 최댓값을 확인한다
C) 서비스 정책을 step scaling 정책으로 바꿔, 임계값을 초과할 때마다 더 많은 태스크를 한 번에 추가하도록 단계를 정의한다
D) 태스크를 배치할 수 없을 때 컨테이너 인스턴스를 추가해 주는 Container Insights를 켠다

**정답: B**
해설: `PENDING`은 클러스터에 자리가 없다는 뜻이다. managed scaling을 켠 capacity provider는 `CapacityProviderReservation`을 발행해 최댓값 범위 안에서 Auto Scaling group을 늘린다. 서비스 정책을 바꾸면 태스크를 더 요청할 뿐이고, Container Insights는 관측만 하며 용량을 늘리지 않는다.

---

**문제 2.** Auto Scaling Group에서 항상 On-demand 2대를 보장하면서 그 위로는 30% On-demand + 70% Spot으로 비용 절감하려 한다. 어떤 설정?

A) Mixed Instances Policy + InstancesDistribution.OnDemandBaseCapacity=2 + OnDemandPercentageAboveBaseCapacity=30 + SpotAllocationStrategy=capacity-optimized
B) Spot Instance만으로 ASG를 구성하되, AWS가 용량을 절대 회수해 가지 않을 만큼 최대 가격을 On-demand 가격보다 훨씬 높게 정하고, 중단은 발생하지 않는다고 가정해 애플리케이션을 운영한다
C) On-demand 전용 ASG와 Spot 전용 ASG 2개를 따로 만들어 같은 Target Group에 연결하고, 비율이 어긋날 때마다 운영자가 각 ASG의 desired capacity를 직접 조정해 맞춘다
D) EC2 Fleet만으로 직접 관리

**정답: A**
해설: Mixed Instances Policy의 InstancesDistribution이 정확히 이 trade-off를 위한 설정. OnDemandBaseCapacity로 최소 보장(2대) + OnDemandPercentageAboveBaseCapacity로 그 위 추가 비율(30%). SpotAllocationStrategy는 capacity-optimized 또는 price-capacity-optimized 권장(lowest-price는 회수 위험 높음). 함정 — 별도 ASG 2개는 가능하지만 운영 복잡도가 높고 ALB Target Group 관리가 번거롭다. Mixed Instances가 같은 효과를 단일 ASG로 달성.

---

**문제 3.** 기존 Launch Configuration 기반 ASG가 있다. 새 AMI(Golden AMI)로 인스턴스를 점진 교체하려는데 향후에도 빈번한 AMI 업데이트가 예상된다. 가장 권장되는 접근은?

A) LC를 수정해서 새 AMI 적용
B) AMI를 릴리스할 때마다 새 Launch Configuration을 만들어 ASG에 교체 연결하고, 기존 인스턴스는 운영자가 콘솔에서 한 대씩 직접 종료하며 새 인스턴스가 정상인지 확인한다
C) Launch Template(버전 관리, SSM Parameter 참조, Mixed Instances 지원)으로 옮긴 뒤 Instance Refresh로 점진 교체
D) 기존 ASG를 삭제한 뒤 새 ASG를 처음부터 다시 만들고, 대상 그룹 연결과 스케일링 정책, 알람을 손으로 다시 설정해 모든 인스턴스를 한꺼번에 재생성하고 그동안의 중단은 감수한다

**정답: C**
해설: LC는 수정 불가(바꾸려면 새로 만들어 교체)이고 신규 기능을 지원하지 않는다. 2023년 1월부터 새 인스턴스 타입이 지원되지 않으며, 2024년 10월 1일 이후 생성된 계정은 LC를 아예 만들 수 없다. LT는 버전 관리, SSM Parameter 참조(`resolve:ssm:...`), Mixed Instances, IMDS v2 강제 등 모든 신기능 지원. 빈번한 AMI 업데이트가 예상되면 LT의 버전 관리가 결정적 가치를 제공. 마이그레이션 후 Instance Refresh로 점진 교체 + CheckpointPercentages로 안전한 롤아웃.

---

**문제 4.** Spot 인스턴스가 회수되기 2분 전에 ALB Target Group에서 deregister하고, 진행 중인 요청을 완료한 뒤 로그를 백업하는 graceful shutdown을 자동화하려 한다. 가장 표준적인 패턴은?

A) 인스턴스마다 cron job이 5초마다 Spot 상태를 확인해, 운영자가 나중에 검토하도록 로컬 로그 파일에 결과를 기록한다
B) CPU 사용률 CloudWatch Alarm이 운영자에게 이메일을 보내면, 운영자가 콘솔에 로그인해 해당 인스턴스를 Target Group에서 deregister하고 연결이 빠지기를 기다린 다음, 인스턴스에 접속해 애플리케이션 로그를 직접 다른 곳으로 옮긴다
C) IMDS polling만으로 충분
D) EventBridge Rule(detail-type="EC2 Spot Instance Interruption Warning")이 Lambda를 트리거해 ALB deregister와 SSM Run Command 종료 신호를 보낸다. 또는 ASG Lifecycle Hook으로 시간 확보

**정답: D**
해설: 표준 패턴은 EventBridge + Lambda 조합 또는 ASG Lifecycle Hook이다. EventBridge는 중단 2분 전 경고를 받는다(best effort). 인스턴스 내부에서 IMDS `/latest/meta-data/spot/instance-action`을 polling해 직접 감지할 수도 있고 AWS는 5초 간격 확인을 권장하지만, 감지만으로는 deregister·로그 백업이 되지 않는다. ASG를 쓰면 Lifecycle Hook이 더 일관된 처리를 제공하되, Spot의 2분 통지 시간을 늘려주지는 못한다.

---

**문제 5.** API 뒤의 Lambda 함수가 데이터베이스 연결을 연다. 트래픽이 몰리면 DB의 연결 한도를 넘고, 같은 계정의 다른 함수들까지 스로틀된다. 가장 간단한 해결책은?

A) 모든 실행 환경을 웜 상태로 두도록 `$LATEST`에 계정 quota만큼 provisioned concurrency를 설정한다
B) 데이터베이스 연결이 감당할 수 있는 값으로 그 함수에 reserved concurrency를 설정한다
C) 요청 하나가 여는 DB 연결이 줄도록 함수 메모리를 최댓값으로 올린다
D) 모든 함수가 제한 없이 확장하도록 계정 동시성 quota 상향을 요청한다

**정답: B**
해설: Reserved concurrency는 함수의 상한을 걸어 DB를 보호하고, 나머지 계정 동시성을 다른 함수에 남기며, 추가 요금이 없다. Provisioned concurrency는 cold start용이고 `$LATEST`에는 설정할 수 없다. 메모리 크기는 연결 수를 제한하지 않고, quota를 올리면 연결을 더 많이 열게 된다.

---

**문제 6.** ASG의 scale-out 시 콜드 스타트가 3-5분 걸려 트래픽 spike에 늦게 대응한다. 비용을 크게 늘리지 않으면서 부팅을 30-60초로 단축하려면?

A) 예상하지 못한 spike까지 모두 예측해 새 인스턴스의 부팅 시간을 아예 없애 주는 Predictive Scaling만 켜 두고 사용한다
B) 트래픽이 몰려도 scale-out이 필요 없도록 On-demand 인스턴스를 항상 많이 띄워 둔다
C) 초기화를 마친 인스턴스를 Stopped 상태로 보관하는 ASG Warm Pool을 켜고 scale-out 때 부팅만 한다
D) 부팅할 인스턴스도 시작 지연도 전혀 없도록 애플리케이션 전체를 Lambda 함수로 다시 작성한다

**정답: C**
해설: Warm Pool(2021년 출시)이 정확히 이 시나리오를 위한 기능. AMI fetch + cloud-init 단계를 미리 끝낸 인스턴스를 stopped로 보관하므로 부팅이 30-60초로 단축. stopped는 compute 청구 없고 EBS만(GB·월) 청구되어 비용 효율. Predictive Scaling은 일정한 패턴에는 강력하지만 unexpected spike에는 한계. 두 도구를 함께 쓰는 게 이상적 — Predictive로 capacity 예측 + Warm Pool로 부팅 단축.

---

**문제 7.** Auto Scaling 정책 중 일정한 daily/weekly 트래픽 패턴(예: 평일 09:00 spike)이 있는 워크로드에 가장 적합한 것은?

A) Predictive Scaling
B) Target Tracking
C) Simple Scaling
D) Step Scaling

**정답: A**
해설: Predictive Scaling은 ML 모델이 과거 14일 메트릭을 학습해 미래 48시간 capacity를 예측한다. 일정한 패턴이 있는 워크로드에서 reactive scaling보다 먼저 capacity를 늘려둘 수 있어 콜드 스타트 영향 없이 spike에 대응. Target Tracking은 일반적인 워크로드에 권장되지만 reactive하므로 spike 시작 후 따라잡는 데 시간이 걸림. 두 정책을 함께 쓰는 게 표준 — Predictive로 baseline capacity 예측 + Target Tracking으로 예측 외 변동 대응.

---
