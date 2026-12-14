# Day 5 - Week 7 Comprehensive Review: Scenario-Based Deployment and Provisioning Decision-Making

Week 7 looked at "how to deploy safely" from five angles: container deployments on ECS and EKS with ECR images, CodeDeploy's narrow responsibility (code and traffic only), EC2 Image Builder's enforcement of immutable infrastructure, scaling with Launch Templates, ECS and Lambda, and a lighter look at PaaS-style and self-service provisioning. Though each day covered different tools, they share one question: **"What trade-off is right for this workload?"**

This review brings together the five decision axes and then tests them with 12 problem scenarios. The goal is not to memorize tables but to build the intuition for why one option is correct and another is a trap.

## Five Decision Axes from Week 7, Reconsidered

| Decision Axis | Question | Week 7 Tool Mapping |
|---------|------|------------------|
| **Downtime allowed?** | Must it be zero, or is a few minutes acceptable? | ECS rolling vs blue/green; CodeDeploy configurations |
| **Temporary capacity cost?** | Is extra capacity acceptable, or must overhead be minimal? | `minimumHealthyPercent`/`maximumPercent`, blue/green |
| **Rollback speed?** | Immediate traffic switch, or redeploy? | Blue/green and canary vs rolling |
| **Infrastructure ownership** | Who creates and keeps the compute? | CloudFormation vs CodeDeploy vs managed services |
| **Change scope** | Image, code, AMI, or capacity? | ECR/ECS vs CodeDeploy vs Image Builder vs scaling policies |

> 💡 **Related Theory**: This decision-axis approach mirrors the Architecture Decision Record (ADR) standard template. Michael Nygard's 2011 ADR format follows Context → Decision → Consequences, explicitly documenting trade-offs for each decision. Practicing scenario decomposition like an ADR is a core cloud architect thought pattern for both exams and real-world work.

## Who Is Responsible for What

| Decision Criteria | CloudFormation | CodeDeploy | ECS deployment controller |
|----------|----------------|------------|---------------------------|
| **What it manages** | All resources as a stack | Code or traffic shift onto existing compute | Task replacement for a service |
| **Rollback scope** | Entire stack | Previous revision | Previous service revision |
| **Failure detection** | Stack events, rollback triggers | Hook failures, alarms | Circuit breaker, deployment alarms |
| **Typical use** | Infrastructure as code | EC2, on-premises, Lambda, ECS | Container services |

## ECS Deployment Strategies and ECR (Day 1)

| Strategy | Traffic behavior | Rollback |
|------|------|------|
| **Rolling** (default) | Tasks replaced within the two percentages | Redeploys the previous revision |
| **Blue/green** | New task set scaled up, then all traffic shifts | Fast while old tasks are kept |
| **Linear** | Equal increments | Fast during the shift and bake time |
| **Canary** | A small share first, then the rest | Fast during the canary period |

Operational anchors: the **task execution role** pulls images and writes logs, the **task role** is what application code uses; **tag immutability** keeps a tag pointing at one image; a private task without NAT needs `ecr.api`, `ecr.dkr`, and an S3 gateway endpoint; on EKS a **readiness probe** decides when a Pod gets traffic.

## Elastic Beanstalk Deployment Policies in Brief

Beanstalk has a smaller place in the current exam scope, but the trade-off vocabulary is still useful.

| Policy | Downtime | Temp Capacity | Rollback Speed |
|------|----------|-----------|-----------|
| **All at once** | **Present** | None | Redeploy required |
| **Rolling** | None | Temporarily **reduced** | Redeploy required |
| **Rolling with batch** | None | Maintained | Redeploy required |
| **Immutable** | None | Maintained (up to 2x) | Fast (old instances survive) |
| **Blue/green (URL swap)** | None | Maintained (2x) | Swap back (subject to DNS TTL) |

![How each deployment policy from all at once to blue/green replaces instances](/diagrams/en/soa-c02-w7-deploy-policies.svg)

## CodeDeploy Core Summary

EC2 in-place hook sequence:
```
ApplicationStop → DownloadBundle(auto) → BeforeInstall → Install(auto) →
AfterInstall → ApplicationStart → ValidateService
```
With a load balancer, `BeforeBlockTraffic → BlockTraffic(auto) → AfterBlockTraffic` run before these hooks and `BeforeAllowTraffic → AllowTraffic(auto) → AfterAllowTraffic` run after them.

Deployment methods by compute platform:
- **EC2/on-premises**: in-place or blue/green
- **Lambda**: alias traffic shifting (canary, linear, all-at-once)
- **ECS**: blue/green with two target groups, shifting traffic all at once, linearly, or as a canary

Automatic rollback can be triggered by:
- **DEPLOYMENT_FAILURE**: a failed or timed-out deployment
- **DEPLOYMENT_STOP_ON_ALARM**: a CloudWatch alarm (slower, because the metric must be evaluated first)

## Image Builder + Golden AMI + SSM Parameter Pattern

```
[Image Builder Pipeline] (monthly cron)
        ↓
   Create new AMI
        ↓ (EventBridge)
[Lambda] → Update SSM Parameter
        /golden-ami/al2023/latest = ami-XXXX
        ↓
[Launch Template]
   ImageId: '{{resolve:ssm:/golden-ami/al2023/latest}}'
        ↓
[Auto Scaling Group]
   Next Instance Refresh or scale-out uses new AMI
```

The elegance of this pattern: **reference indirection**. If the Launch Template refers to an AMI via SSM Parameter instead of directly, you don't need to create a new Launch Template version each time the AMI changes. Just update the SSM Parameter; the next instance creation automatically uses the new AMI.

## Launch Configuration → Launch Template Migration

| Item | LC (deprecated) | LT (standard) |
|------|-----------------|-----------|
| Version management | None | $Latest, $Default, etc. aliases |
| Partial updates | Impossible (recreate) | Possible |
| Mixed Instances | Not supported | Supported |
| SSM Parameter reference | Not supported | Supported (`{{resolve:ssm:...}}`) |
| New EC2 features | Unsupported (frozen) | Supported |
| New console creation | Impossible after 2022.12 | Standard |

## Mixed Instances Policy + Spot Strategy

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
    OnDemandBaseCapacity: 2           # Minimum on-demand guaranteed
    OnDemandPercentageAboveBaseCapacity: 30
    SpotAllocationStrategy: capacity-optimized   # or price-capacity-optimized
```

Spot Allocation Strategy priority:
1. **capacity-optimized** — Minimizes interruption risk (most workloads)
2. **price-capacity-optimized** — Cost + capacity balance (added 2022)
3. ~~lowest-price~~ — High interruption risk (not recommended)

Spot interruption graceful shutdown:
- EventBridge Rule (`EC2 Spot Instance Interruption Warning`) → Lambda → ALB deregister + SSM Run Command for graceful shutdown signal
- Or ASG Lifecycle Hook to buy time before termination
- IMDS `/latest/meta-data/spot/instance-action` detects faster (~10 seconds) than EventBridge

## Scaling Beyond EC2 (Day 4)

| Workload | What scales | Operator trap |
|------|------|------|
| ECS service | Desired count (target tracking, step, scheduled, predictive) | `PENDING` tasks mean the cluster lacks capacity: check the capacity provider |
| Lambda | Concurrency = requests per second x duration | Throttles (429) when the limit is reached; reserved concurrency caps and guarantees, provisioned concurrency avoids cold starts |

## Provisioning Tools With a Smaller Role

OpsWorks Stacks reached end of life in 2024; the replacement is Systems Manager (Run Command, State Manager, Patch Manager) together with immutable images. For self-service, **Service Catalog** publishes approved CloudFormation products.

> **Note: support ended (2026-10-07)** - AWS ended support for AWS Proton on October 7, 2026 (deployed CloudFormation stacks and resources remain). AWS lists CloudFormation Git sync, AWS CodePipeline and CodeBuild, GitHub Actions, and Harmonix on AWS as alternatives.

---

## 📝 12 Scenario Practice Problems

**Problem 1.** An ECS service runs 6 tasks and the cluster has room for additional tasks. A new task definition must be rolled out without ever dropping below 6 healthy tasks. Which deployment configuration fits?

A) `minimumHealthyPercent=50` and `maximumPercent=100`  
B) `minimumHealthyPercent=100` and `maximumPercent=200`  
C) `minimumHealthyPercent=0` and `maximumPercent=100`  
D) `minimumHealthyPercent=100` and `maximumPercent=100`  

**Answer: B**  
Explanation: A floor of 100 percent keeps all 6 tasks running, and a ceiling of 200 percent lets ECS start new tasks before stopping old ones. `50`/`100` and `0`/`100` stop tasks first and lose capacity, while `100`/`100` allows neither stopping nor starting, so the deployment stalls.

---

**Problem 2.** You want to route 10% traffic to a new Lambda version for 5 minutes of validation, then 100% switchover. Operations team demands automatic validation and rollback. Best approach?

A) ASG Lifecycle Hook keeping new instances pending + 10% weight validation + InService transition  
B) Lambda environment variable ACTIVE_VERSION flag with code branching + manual value change after 5 minutes + CloudWatch metric visual inspection  
C) CodeDeploy Lambda + Deployment Config `CodeDeployDefault.LambdaCanary10Percent5Minutes` + BeforeAllowTraffic/AfterAllowTraffic Hooks + CloudWatch Alarm-based auto-rollback  
D) API Gateway Stage variable pointing to lambdaAlias with Canary deployment + 10% traffic for 5 minutes + promote  

**Answer: C**  
Explanation: CodeDeploy has exactly this Lambda Canary Config. Alias weight automatically adjusts V1:90%/V2:10% → V2:100% after 5 minutes. BeforeAllowTraffic Lambda hook performs pre-validation before accepting traffic; AfterAllowTraffic does post-validation. CloudWatch Alarm attached to Deployment Group auto-rolls back on alarm. Trap: confuse Canary (fixed ratio → 100%, two-stage) with Linear (multi-stage gradual increase).

---

**Problem 3.** In AppSpec.yml, which hook runs right after new version files are copied to the destination directory, where you set permissions, create symlinks, and substitute environment-specific config?

A) AfterInstall  
B) BeforeInstall  
C) ValidateService  
D) ApplicationStart  

**Answer: A**  
Explanation: Hook sequence: ApplicationStop → DownloadBundle(auto) → BeforeInstall → Install(auto) → AfterInstall → ApplicationStart → ValidateService. AfterInstall runs exactly after files are copied. BeforeInstall runs before — backup, install system packages. This separation exists because "tasks without files" and "tasks requiring files" are fundamentally different.

---

**Problem 4.** Company wants to build a new Golden AMI monthly; new ASG instances should auto-use it without manual intervention. What's the AWS-recommended standard pattern?

A) Operations team manually creates AMI monthly and updates Launch Template ImageId directly + publish new version + update ASG Default version in a documented runbook  
B) Lambda runs `yum update` via SSM Run Command on all live instances for in-place package update  
C) CloudFormation StackSet recreates entire ASG monthly + ChangeSet injects new AMI ID + simultaneous rollout across regions, with the pipeline schedule, parameters, and approval steps maintained by hand in each account  
D) Image Builder Pipeline cron creates new AMI → EventBridge + Lambda updates SSM Parameter Store → Launch Template ImageId references `{{resolve:ssm:/golden-ami/al2023/latest}}` → Instance Refresh or natural replacement applies it  

**Answer: D**  
Explanation: Golden AMI standard: Image Builder + SSM Parameter + Launch Template indirect reference. No need for new Launch Template version when AMI changes; just update the SSM Parameter. Next instance automatically uses the new AMI. Trap: B is mutable infrastructure anti-pattern (configuration drift accumulates); C is over-engineering.

---

**Problem 5.** A new ECS revision starts successfully and passes health checks, but its 5xx rate is high. The team wants ECS to return to the previous revision automatically. What should be configured?

A) Tag immutability on the ECR repository that stores the image  
B) CloudWatch deployment alarms on the service with rollback enabled  
C) A longer health check grace period in the service definition  
D) Container Insights with enhanced observability on the cluster  

**Answer: B**  
Explanation: The circuit breaker covers tasks that cannot start or fail health checks. For tasks that run but behave badly, deployment alarms mark the deployment as failed when the alarm fires and roll it back. Tag immutability, a grace period, and Container Insights do not roll anything back.

---

**Problem 6.** Auto Scaling Group needs minimum 2 on-demand instances guaranteed, above that 30% on-demand + 70% Spot for cost reduction, and minimize Spot interruptions.

A) Mixed Instances Policy + InstancesDistribution.OnDemandBaseCapacity=2 + OnDemandPercentageAboveBaseCapacity=30 + SpotAllocationStrategy=capacity-optimized  
B) Separate on-demand ASG and Spot-only ASG, attach to same Target Group, manually adjust desired capacity 2:5 ratio  
C) Define Spot Fleet directly with target capacity and on-demand base + diversified allocation for pool spread + separate Lambda for desired capacity scaling  
D) Single EC2 Fleet API call with type=instant mode to provision 2 on-demand + Spot instances at once  

**Answer: A**  
Explanation: Mixed Instances Policy's InstancesDistribution is exactly for this trade-off. OnDemandBaseCapacity guarantees 2 + OnDemandPercentageAboveBaseCapacity sets ratio (30%) + SpotAllocationStrategy=capacity-optimized launches from the pool with highest current capacity (minimizes interruption). lowest-price clusters on cheapest pool, spiking interruption — not recommended. Multiple instance types in Overrides (m5, m5a, m6i) enhance availability.

---

**Problem 7.** CodeDeploy deployment should auto-rollback to previous version if CloudWatch HighErrorRate Alarm triggers. Configuration?

A) IAM identity-based policy conditions deny deploy action when error rate is high  
B) CloudWatch Events rule captures HighErrorRate Alarm state change → triggers Lambda → Lambda calls StopDeployment + CreateDeployment with prior revision for manual rollback  
C) CloudWatch Synthetics Canary monitors endpoint every minute, fails trigger Alarm → SNS notifies operations for manual intervention  
D) Deployment Group's auto-rollback-configuration includes `DEPLOYMENT_STOP_ON_ALARM` events + alarm-configuration registers the Alarm + ignorePollAlarmFailure=false ensures safe conservative behavior  

**Answer: D**  
Explanation: CodeDeploy native feature. AutoRollbackConfiguration.events: `DEPLOYMENT_FAILURE` (hook failure), `DEPLOYMENT_STOP_ON_ALARM` (external alarm), `DEPLOYMENT_STOP_ON_REQUEST` (manual). AlarmConfiguration registers Alarm ARNs. ignorePollAlarmFailure=false means safe abort if CloudWatch temporarily unavailable. Trap: Alarm-based rollback has 3+ minute minimum delay (metric evaluation × 3 datapoints), so it's a safety net, not first line of defense.

---

**Problem 8.** Automate graceful shutdown (ALB Target Group deregister, complete pending requests, backup logs) 2 minutes before Spot instance interruption.

A) CloudWatch Alarm on instance CPU/network metric → threshold breach triggers SNS → Lambda for graceful shutdown  
B) Instance internal Cron polls Spot status API every 5 seconds, detects imminent interruption, executes ALB deregister + log backup script on every instance in the group, then signals the Auto Scaling group to launch a replacement  
C) EventBridge Rule (source=aws.ec2, detail-type="EC2 Spot Instance Interruption Warning") → Lambda or ASG Lifecycle Hook → ALB deregister + SSM Run Command for graceful signal. For faster detection, instance can additionally poll IMDS `/latest/meta-data/spot/instance-action`  
D) Instance daemon only polls IMDS `/latest/meta-data/spot/instance-action`, executes shutdown on non-404 response  

**Answer: C**  
Explanation: Standard: EventBridge + Lambda or ASG Lifecycle Hook. EventBridge delivers notification ~10 seconds after warning (usually sufficient). Critical timing? Instance IMDS polling is faster. ASG + Mixed Instances + Lifecycle Hook provides consistent handling. Trap: 5-second Cron polling risks IMDS rate limit and cost waste.

---

**Problem 9.** An ECR repository gains dozens of images every day and storage keeps growing. Release images tagged `1.*` must be retained up to the latest 20, and old untagged images removed. What is the best solution?

A) An ECR lifecycle policy, checked with a preview before it is applied  
B) A nightly script on an EC2 instance that deletes every image older than a day  
C) Enhanced scanning so that images with findings are removed automatically  
D) An S3 lifecycle rule on the bucket that stores the repository layers  

**Answer: A**  
Explanation: Lifecycle policies expire or archive images by tag pattern, count, or age, and the preview shows what would be removed before anything is lost. A custom script is extra code to maintain, scanning only reports vulnerabilities, and the layer storage of ECR is not a bucket you manage.

---

**Problem 10.** An ECS service on EC2 scales its desired count with target tracking, but new tasks stay in `PENDING` because the instances are full. What should be added?

A) A higher target value in the service's CPU tracking policy  
B) A capacity provider with managed scaling linked to the Auto Scaling group  
C) Provisioned concurrency on the functions behind the service  
D) A second service with the same task definition in the same cluster  

**Answer: B**  
Explanation: Service Auto Scaling only adds tasks; on the EC2 launch type they also need instances. A capacity provider with managed scaling grows the Auto Scaling group through `CapacityProviderReservation`. Changing the service target does not add capacity, provisioned concurrency is a Lambda feature, and a second service competes for the same full instances.

---

**Problem 11.** Apply new Launch Template version (new Golden AMI reference) to running ASG, safely gradually replace all instances, auto-rollback if CloudWatch Alarm triggers mid-process.

A) Set desired-capacity to 0, terminate all old instances, scale back to original count for bulk recreation  
B) CodeDeploy In-place deployment to push new AMI-based application bundle to existing instances sequentially + ALB health checks for validation, repeating the deployment group run for each batch until every instance is updated  
C) EC2 Auto Scaling Instance Refresh — Rolling strategy + MinHealthyPercentage=90 + CheckpointPercentages=[20,50,100] + CheckpointDelay=600 + CloudWatch Alarm integration for auto-rollback  
D) CloudFormation stack UpdatePolicy: AutoScalingRollingUpdate, redeploy entire stack to replace instances  

**Answer: C**  
Explanation: Instance Refresh exact use case. CheckpointPercentages enables canary-like deployment within one ASG (20% wait → 50% wait → 100%). MinHealthyPercentage ensures availability. Auto-rollback integrates CloudWatch Alarms to roll back Launch Template version on metric anomaly. Trap: Without Instance Refresh, Launch Template change alone still causes eventual replacement but isn't forced. desired-capacity = 0 causes downtime.

---

**Problem 12.** ASG scale-out cold start (AMI fetch + cloud-init + app startup) takes 3-5 minutes; too slow for traffic spikes. Reduce to 30-60 seconds without major cost increase. Also, predictable patterns (weekday 09:00 spikes) need additional policy.

A) Apply Predictive Scaling only (14-day learning + 48-hour forecast); doesn't directly address boot time reduction  
B) Raise min capacity to peak level, always maintain on-demand instances ready (extra idle compute costs spike dramatically) and absorb any spike immediately without scaling  
C) Rewrite workload as Lambda with provisioned concurrency for instant invocation (cold start eliminated by serverless model)  
D) Enable ASG Warm Pool (instances pre-created in Stopped state; scale-out only requires boot) + add Predictive Scaling for pattern-based pre-provisioning. Stopped instances incur no compute charges, only EBS, so cost-efficient  

**Answer: D**  
Explanation: Warm Pool (launched 2021) is the cold-start standard. Pre-created instances complete AMI fetch + cloud-init in Stopped state; boot is 30-60 seconds. Stopped = no compute charges, only EBS (GB/month) — cost-efficient. Predictive Scaling (ML 14-day learning + 48h forecast) handles patterns; combine with Warm Pool for optimal — Predictive pre-reserves capacity + Warm Pool speeds boot. Unexpected spikes get Target Tracking as fallback.

---

## Closing Thoughts

Week 7 covered different tools, but the core question stayed the same: trade-offs across downtime tolerance, temporary capacity, rollback speed, ownership, and change scope. In the exam room, asking "which axis decides this scenario?" is stronger than memorizing tool names and hook sequences.

Next week (Week 8) moves to networking operations: VPC troubleshooting, Flow Logs, VPC endpoints, and Transit Gateway, part of the networking and content delivery domain (18%). Deployment was about how to push code safely; networking is about how to let traffic flow safely.

---

## 🔮 Next Week Preview (Week 8 - VPC Networking Operations)

- **Day 1**: VPC fundamentals: subnets, route tables, NACL vs security group, IPv6
- **Day 2**: VPC Flow Logs, Traffic Mirroring, Reachability Analyzer, network monitoring and logs
- **Day 3**: NAT gateway, VPC endpoints, PrivateLink
- **Day 4**: Transit Gateway, VPN, Direct Connect, Route 53 routing and query logging
- **Day 5**: Week 8 review with scenario problems
