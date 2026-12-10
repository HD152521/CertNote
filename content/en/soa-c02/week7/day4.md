# Day 4 - OpsWorks EOL and Launch Template: Mixed Instances Policy's True Value

Operations automation history swings like pendulum. Initially SSH scripts, then Chef/Puppet, Docker rejected mutable config itself, Kubernetes brought back declarative. AWS followed. OpsWorks for Chef Automate (2017) and Puppet Enterprise once provided "AWS-managed Chef/Puppet," but **OpsWorks Stacks reached EOL May 26, 2024**, AWS recommending Systems Manager migration.

This article examines why OpsWorks ceded ground to SSM; Launch Configuration → Launch Template succession and fundamental differences; Mixed Instances Policy + Spot cost pattern. AWS Proton and Service Catalog position. Goal: trend awareness "why pendulum swung to SSM" rather than tool name memorization.

## Why OpsWorks Gave Ground to SSM

2013 OpsWorks launch: AWS infrastructure automation was CloudFormation alone. CloudFormation strong on provisioning (VPC/EC2/RDS), weak on "install/configure OS/app/middleware inside EC2." OpsWorks filled that gap—Chef recipe-based OS/app/middleware-config managed service.

Problem: post-2014 AWS deployed multiple tools same responsibility. Systems Manager Run Command (2015), State Manager (2017), Patch Manager (2017), Session Manager (2018) launched, all atop SSM Agent. SSM advantage: **language-agnostic + AWS-native + single agent all functions**. OpsWorks forced Chef DSL, required separate Chef/Puppet Server nodes; SSM needs only SSM Agent, no infra overhead.

| Item | OpsWorks Stacks | SSM (Run + State + Patch) |
|------|---|---|
| **Language** | Chef DSL (Ruby) | Bash/PowerShell/Python |
| **Agent** | Chef Client | SSM Agent (default AL2+) |
| **Extra Infrastructure** | Chef Server node | None |
| **AWS Integration** | Separate | Native (IAM, CloudWatch Logs, S3) |
| **Stateful Apply** | Chef Solo periodic | State Manager association |
| **On-Premises** | Possible (license) | Hybrid Activation |
| **Status** | 2024.5.26 EOL | Primary tool |

Core trend: "tool consolidation." Single EC2 running Chef + SSM + CloudWatch agents = high complexity. Converging to SSM agent alone simplifies debugging, security, updates.

> 💡 **Related Theory**: Same "sidecar proliferation" problem in distributed systems. Early Service Mesh: Envoy + Istio + Prometheus + Jaeger sidecar overhead exploded. Answer: eBPF-based unified data plane (Cilium, Pixie). AWS same answer: SSM Agent alone handles command execution, state management, patching, session access, inventory, vulnerability reporting.

> 🔍 **Deeper Dive**: SSM State Manager does exactly OpsWorks "Chef Solo periodic" model. Connect SSM Document (JSON/YAML) as "association" to EC2 group; SSM runs every 30min maintaining desired state. AWS provides ready-made documents such as `AWS-RunShellScript`, `AWS-ApplyAnsiblePlaybooks`, and `AWS-ApplyChefRecipes`—existing Chef cookbooks work through SSM. OpsWorks → SSM progressive migration enabled.

## OpsWorks Stacks EOL Signals

OpsWorks EOL ≠ simple discontinuation—**symbolizes mutable infrastructure paradigm retreat**. Chef/Puppet core: "converge existing server to desired state." New package needed? Modify cookbook, Chef Client applies change. Instance lives, transforms.

Immutable infrastructure (Day 3 Image Builder): opposite. Never modify instance; change needed → build new AMI, replace instance wholesale. Configuration drift impossible.

AWS migration paths reflect paradigm difference. Two options:

1. **Run Command + State Manager + Patch Manager**: maintain mutable infrastructure, tool-swap to SSM. Teams large Chef asset base select.
2. **EC2 Image Builder + Launch Template + ASG Instance Refresh**: convert immutable infrastructure. New instance replacement applies changes. Long-term recommended.

> 📚 **Case Study**: Slack ran tens-of-thousands EC2 via Chef since 2014; ~2020 switched Spotify Backstage + EC2 Image Builder-based immutable infrastructure. Post-report: "configuration drift incidents dropped 90%"; security patch time averaged 7 days → 1 day. Lyft, Pinterest, Airbnb followed.

## Launch Configuration vs Launch Template: Why LC Dead

Launch Configuration (2009 with ASG), Launch Template (November 2017). Similar job, LT solved almost LC's every weakness.

| Item | LC | LT |
|------|---|---|
| **Versioning** | ❌ (modify = new LC) | ✅ (v1, v2, v3, $Latest, $Default) |
| **Partial Edit** | ❌ | ✅ (change field = new version) |
| **ASG-Only** | ❌ (ASG exclusive) | ✅ (EC2 Fleet, Spot Fleet, run-instances) |
| **Mixed Instances** | ❌ | ✅ |
| **T2/T3 Unlimited** | ❌ | ✅ |
| **Placement Group** | ❌ | ✅ |
| **Tag Specification** | Limited | ✅ (instances, volumes) |
| **IMDS v2 Enforce** | ❌ | ✅ |
| **Post-2022 New Features** | ❌ (frozen) | ✅ |
| **AWS Recommendation** | Deprecated | Standard |

LC's fatal flaw: **no versioning**. Modify LC? Create new LC, reattach to ASG—"rollback to previous" basic operation hard. LT stores multiple versions in single LT, references via `$Latest`, `$Default` aliases making rollback natural.

**New feature support halt**: AWS effectively stopped LC development. All new features (IMDS v2 enforcement, capacity reservation priority, hibernation) added to LT only. LC usage accumulates feature debt.

> ⚠️ **Gotcha**: LC is being phased out in stages. Since January 1, 2023, new EC2 instance types are not supported in LC; accounts created on or after June 1, 2023 cannot create new LC in the console; accounts created on or after October 1, 2024 cannot create new LC by any method (console, API, CLI, or CloudFormation). Exam scenario "modernize existing LC-based ASG" → "migrate to LT." AWS CLI `create-launch-template` + `update-auto-scaling-group --launch-template` enables.

## Mixed Instances Policy: Simultaneous Cost + Availability

Mixed Instances Policy allows **multiple instance types + On-demand/Spot mix** same ASG. Two core values.

**Cost Saving**: Spot to 90% discount vs On-demand. Workload partly Spot-shifting saves millions monthly.

**Availability Boost**: Single type dependency = scale-out fails when type unavailable. Multiple candidates: AWS fills from available.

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
    OnDemandBaseCapacity: 2              # Always ≥2 On-demand
    OnDemandPercentageAboveBaseCapacity: 30   # Above: 30% On-demand, 70% Spot
    SpotAllocationStrategy: capacity-optimized
    SpotInstancePools: 4
```

`SpotAllocationStrategy` unexpectedly critical.

| Strategy | Behavior | Recommended |
|---|---|---|
| **capacity-optimized** | Launch from pool with most capacity—minimize interruption | Most workloads |
| **capacity-optimized-prioritized** | Above + Overrides priority | Prefer type |
| **price-capacity-optimized** | Price + capacity balance (2022+) | Cost optimization |
| **lowest-price** (legacy) | Cheapest N pools—high interruption risk | NOT recommended |

`capacity-optimized` or `price-capacity-optimized` nearly always correct. `lowest-price` concentrates demand on cheapest pool, exhausting capacity fast → Spot interruption spike.

> 📚 **Case Study**: Pinterest 2021 ML training workload lowest-price → capacity-optimized: Spot interruption rate 12% → 1.4%. Maintaining same cost savings, avg training completion 4h → 1.5h. Fewer interruptions = fewer restarts = cost vanishes. [Capacity-Optimized Allocation Strategy](https://aws.amazon.com/blogs/compute/introducing-the-capacity-optimized-allocation-strategy-for-amazon-ec2-spot-instances/) AWS official.

> 🔍 **Deeper Dive**: Spot 2-min warning exposed via IMDS `/latest/meta-data/spot/instance-action` too. Instance `curl http://169.254.169.254/latest/meta-data/spot/instance-action` 1s polling catches soonest. EventBridge ~10s delay; critical timing → IMDS polling faster. Netflix container scheduler detects via IMDS, pre-migrates Pod to different node.

## Auto Scaling Algorithms: 4 Policy Internal Operations

Auto Scaling 4 policies surface-similar; internals differ.

**Target Tracking** PID controller (industrial control system standard). Error (goal - current) → proportional/integral/derivative → capacity adjust. AWS auto-generates two Alarms (scale-out, scale-in). Simple, intuitive—90% default answer.

**Step Scaling** per-threshold capacity delta definition. Example: CPU 60% → +1, 80% → +3, 90% → +10. Traffic-spike workloads faster than Target Tracking.

**Simple Scaling** Step simplified (single threshold). cooldown prevents next scaling. legacy; Target/Step replacement.

**Predictive Scaling** ML model (2018+, AWS proprietary forecasting) learns 14-day history, predicts 48h capacity. Daily 02:00 UTC forecast recalc. Daily/weekly patterns (e.g., weekday 09:00 spike) powerful.

```bash
# Target Tracking (most common)
aws autoscaling put-scaling-policy \
  --auto-scaling-group-name web-asg \
  --policy-name cpu-tracking \
  --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{
    "PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"},
    "TargetValue":50.0,
    "DisableScaleIn":false
  }'

# Predictive Scaling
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

> 💡 **Related Theory**: Target Tracking PID 1890s+ industrial control standard. Auto cruise control, HVAC temperature, airplane autopilot all PID. AWS applied to cloud capacity; Kubernetes HPA adopts same. Control theory stability theorems justify cooldown period—too short: oscillation, too long: response delay.

> ⚠️ **Gotcha**: Predictive needs ≥24h (recommend 14d) metric history for meaningful forecast. New ASG immediate enable = first days reactive like Target Tracking. `Mode=ForecastOnly` predicts only, capacity unchanged—validates quality pre-change recommended.

## Warm Pool: Cold-Start Alternative

Warm Pool (2021) enables ASG pre-create stopped instances; scale-out boot-only-activate. Cold start (AMI fetch + cloud-init + app) 3-5m → 30-60s possible.

```bash
aws autoscaling put-warm-pool \
  --auto-scaling-group-name web-asg \
  --min-size 5 \
  --max-group-prepared-capacity 20 \
  --pool-state Stopped \
  --instance-reuse-policy 'ReuseOnScaleIn=true'
```

Stopped EC2 no compute billing, EBS only (GB·month), cost-effective. `pool-state: Running` faster boot but computes. Common compromise: `Stopped` + Lifecycle Hook pre-warm then stop.

`ReuseOnScaleIn=true` interesting. Scale-in returns instance to Warm Pool vs terminating. Next scale-out reuses faster. Disk state remains—app must idempotent.

![Pre-initialized warm pool instances move into the group on scale out to avoid a cold start, and with ReuseOnScaleIn they return to the pool on scale in](/diagrams/en/soa-c02-w7-warm-pool.svg)

## Lifecycle Hook: Graceful Shutdown Standard

ASG Lifecycle Hook grants external system intervention during instance start/stop. Active hook pauses instance `Pending:Wait` or `Terminating:Wait`, continues after `complete-lifecycle-action` API or timeout.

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

![An instance pauses in Pending:Wait or Terminating:Wait until complete-lifecycle-action is called or the heartbeat timeout expires, then moves on to InService or Terminated](/diagrams/en/soa-c02-w7-lifecycle-hook.svg)

Common pattern:
1. ASG terminates instance
2. Lifecycle Hook SNS → Lambda
3. Lambda deregister ALB Target Group → block new requests
4. Lambda SSM Run Command graceful-shutdown signal
5. App complete in-flight, flush logs/metrics, sync local-cache cloud
6. Lambda `complete-lifecycle-action`
7. Or heartbeat-timeout (e.g., 5m) auto-proceeds

`default-result` sets what happens when the timeout elapses (or on an unexpected failure). On a termination hook, both `CONTINUE` and `ABANDON` let the instance terminate; the difference is that `CONTINUE` proceeds with remaining actions such as other lifecycle hooks, while `ABANDON` skips them and terminates immediately. On a launch hook, `CONTINUE` moves the instance to InService, while `ABANDON` terminates the instance immediately (it is not returned to service). Choose based on whether other hooks must still run when the graceful shutdown does not finish within the timeout.

> 📚 **Case Study**: Datadog Agent leverages ASG Lifecycle Hook. Termination hook forces Agent metric flush before shutdown; without, recent 1m loses. AWS Well-Architected Operational Excellence specifies "Graceful instance termination."

## Proton vs Service Catalog: Two Self-Service Tool Position

> **Note: support ended (2026-10-07)** - AWS ended support for AWS Proton on October 7, 2026, so the Proton console and Proton resources are no longer accessible (already deployed CloudFormation stacks and their resources remain intact). AWS lists these alternatives: CloudFormation Git sync, AWS CodePipeline and CodeBuild, GitHub Actions, and the AWS Partner solution Harmonix on AWS (Backstage-based). The content below is kept as a concept explanation for the SOA-C02 exam scope.

AWS offers two in-house self-service (provisioning).

| Item | Service Catalog | AWS Proton |
|------|---|---|
| **Launch** | 2014 | 2020 |
| **Target** | IT users (includes developers) | Developers |
| **IaC Engine** | CloudFormation | CFN, Terraform |
| **CI/CD Integration** | None (separate) | Built-in (CodePipeline) |
| **Abstraction Unit** | Product (single stack) | Environment + Service |
| **Use Flow** | "Create VPC" infra requests | "Deploy microservice pipeline" |
| **Rollback** | Stack rollback | Version + auto rollout |

Service Catalog = **infrastructure request** tool. "Create standard VPC" self-service. Proton = **full-stack workflow** tool. Developer Git push → infra + build + deploy + monitor auto.

Proton abstraction core: **Environment Template** + **Service Template** separation.

- **Environment Template** (Platform Team writes): "Standard VPC + EKS + Aurora + monitoring" shared. Teams share once.
- **Service Template** (Platform Team): "Fargate + ALB + CodePipeline" per-service. Developer Git-link → instantiate.

Separation means "**Developer instantiates Service only, never Environment**." Non-standard infrastructure impossible—standardization enforced.

> 💡 **Related Theory**: Proton model = Spotify Backstage-created "Internal Developer Platform (IDP)" category AWS-native implementation. CNCF platform WG reference architecture nearly identical—Platform Engineer golden path; Developer self-service within. Humanitec, Backstage, Crossplane competitive.

## Summary

Three insights: First, OpsWorks EOL signals mutable → immutable + SSM consolidation paradigm shift final. Second, LC → LT: versioning, Mixed Instances, new feature support natural migration. Third, Mixed Instances Policy + capacity-optimized Spot nearly standard cost + availability pattern.

Next: SOA-C02 scenarios focus. Exam trade-off scenarios—Beanstalk, CodeDeploy, Image Builder, Launch Template, ASG judgment sense refined.

---

## 📝 Practice Questions

**Question 1.** A company has run Chef-based operations on OpsWorks Stacks for years, and AWS announced end of life on May 26, 2024. What is the AWS-recommended migration path?

A) Keep using OpsWorks  
B) Only containerize on ECS  
C) Move to Elastic Beanstalk  
D) Migrate to AWS Systems Manager (Run Command for one-time commands, State Manager for ongoing state management, Patch Manager for patching, and, if needed, the `AWS-ApplyChefRecipes` SSM document to reuse existing cookbooks)  

**Answer: D**  
Explanation: This follows the AWS migration guidance. Systems Manager covers the core functions of OpsWorks Stacks (periodically applying desired state, patching, running commands) with only SSM Agent and no extra infrastructure such as a Chef Server node. You do not have to throw away existing Chef cookbooks right away: the `AWS-ApplyChefRecipes` SSM document runs your recipes while you move gradually to SSM-native management. In the long term, immutable infrastructure built with Image Builder is recommended.

---

**Question 2.** In an Auto Scaling group, you want to always guarantee 2 On-Demand instances and, above that, cut costs with 30% On-Demand and 70% Spot. Which setting?

A) Mixed Instances Policy + InstancesDistribution.OnDemandBaseCapacity=2 + OnDemandPercentageAboveBaseCapacity=30 + SpotAllocationStrategy=capacity-optimized  
B) Use only Spot Instances  
C) Run 2 separate ASGs (one On-Demand only, one Spot only)  
D) Manage it directly with EC2 Fleet only  

**Answer: A**  
Explanation: InstancesDistribution in a Mixed Instances Policy exists exactly for this trade-off: OnDemandBaseCapacity guarantees the minimum (2 instances) and OnDemandPercentageAboveBaseCapacity sets the share above it (30%). For SpotAllocationStrategy, capacity-optimized or price-capacity-optimized is recommended (lowest-price carries a higher interruption risk). Two separate ASGs would work but add operational complexity and awkward ALB target group management; Mixed Instances achieves the same result with one ASG.

---

**Question 3.** You have an ASG based on a launch configuration. You want to gradually replace instances with a new AMI (golden AMI), and frequent AMI updates are expected in the future. What is the most recommended approach?

A) Modify the launch configuration to use the new AMI  
B) Create a new launch configuration and swap it on the ASG  
C) Migrate to a launch template (versioning, SSM parameter references, Mixed Instances support), then replace instances gradually with Instance Refresh  
D) Create a new ASG and rebuild all instances from scratch  

**Answer: C**  
Explanation: A launch configuration cannot be modified (you must create a new one and swap it) and does not support newer features: no new instance types since January 2023, and accounts created on or after October 1, 2024 cannot create launch configurations at all. A launch template supports versioning, SSM parameter references for the AMI ID (`resolve:ssm:...`), Mixed Instances, enforcing IMDSv2, and other new features. With frequent AMI updates expected, versioning is especially valuable. After migrating, replace instances gradually with Instance Refresh and use CheckpointPercentages for a safe rollout.

---

**Question 4.** You want to automate a graceful shutdown that, in the 2 minutes before a Spot Instance is reclaimed, deregisters it from the ALB target group, completes in-flight requests, and backs up logs. What is the most standard pattern?

A) A cron job checks the Spot status every 5 seconds  
B) A CloudWatch alarm only  
C) IMDS polling alone is enough  
D) Create an EventBridge rule (source=aws.ec2, detail-type="EC2 Spot Instance Interruption Warning") that triggers Lambda, which deregisters from the ALB and sends a graceful shutdown signal with SSM Run Command; or use an ASG lifecycle hook to hold termination  

**Answer: D**  
Explanation: The standard patterns are EventBridge plus Lambda, or an ASG lifecycle hook. EventBridge receives the interruption warning two minutes ahead (on a best-effort basis). An instance can also detect it itself by polling `/latest/meta-data/spot/instance-action` in IMDS, which AWS recommends checking every 5 seconds, but detection alone does not deregister the target or back up logs. With an ASG, a lifecycle hook gives more consistent handling, although it cannot extend the two-minute Spot notice.

---

**Question 5.** A company forms a platform engineering team to build an IDP where a developer's Git push alone provisions infrastructure and CI/CD automatically. Which AWS-native tool fits best?

A) Service Catalog only: good for general infrastructure provisioning, but no CI/CD integration  
B) OpsWorks: managed Chef, not a modern IDP  
C) Elastic Beanstalk: a single-application PaaS, not an IDP  
D) AWS Proton: environment templates (shared infrastructure) + service templates (per service, with CodePipeline integration), with CloudFormation/Terraform support  

**Answer: D**  
Explanation: Proton was designed for the internal developer platform (IDP) use case: the platform team writes environment and service templates, and developers only instantiate a service. CodePipeline integration is the key difference, since Service Catalog only provisions infrastructure and CI/CD must be set up separately. Note that AWS ended support for Proton on October 7, 2026; for new work consider CloudFormation Git sync, CodePipeline and CodeBuild, or a Backstage-based developer portal.

---

**Question 6.** ASG scale-out has a 3-5 minute cold start, so it responds late to traffic spikes. How can you shorten boot to 30-60 seconds without greatly increasing cost?

A) Predictive scaling only  
B) Always run many On-Demand instances (cost explodes)  
C) Convert to Lambda  
D) Enable an ASG warm pool: keep pre-built instances in the Stopped state and only boot them on scale-out; stopped instances have no compute charge (only EBS is billed)  

**Answer: D**  
Explanation: Warm pools are built for this scenario. Instances that have already finished initialization (AMI fetch and cloud-init) are kept in the Stopped state, so scale-out takes about 30-60 seconds. Stopped instances incur no compute charges, only EBS storage, which keeps costs low. Predictive scaling is strong for regular patterns but limited for unexpected spikes; ideally use both, predictive scaling to forecast capacity and a warm pool to shorten boot time.

---

**Question 7.** Which Auto Scaling policy best suits a workload with a regular daily/weekly traffic pattern (for example, a spike at 09:00 on weekdays)?

A) Predictive scaling  
B) Target tracking  
C) Simple scaling  
D) Step scaling  

**Answer: A**  
Explanation: Predictive scaling uses a machine learning model that analyzes up to 14 days of metric history and forecasts capacity for the next 48 hours. For regular patterns it adds capacity ahead of time, so spikes are handled without cold-start delay. Target tracking is recommended for general workloads but is reactive and takes time to catch up once a spike starts. Using both is standard: predictive scaling for the expected baseline and target tracking for variation beyond the forecast.

