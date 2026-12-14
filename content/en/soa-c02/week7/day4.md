# Day 4 - Launch Template, Mixed Instances Policy and Scaling: EC2, ECS and Lambda

Capacity is where reliability and cost meet. Too little and requests fail; too much and the bill grows. AWS scales three different things in three different ways: EC2 instances through Auto Scaling groups, ECS tasks through Service Auto Scaling, and Lambda execution environments through concurrency.

This article covers why Launch Template replaced Launch Configuration, the Mixed Instances Policy + Spot cost pattern, Auto Scaling policies, warm pools and lifecycle hooks, and then ECS and Lambda scaling. It closes with short notes on OpsWorks, Service Catalog and Proton.

## OpsWorks: A Short Note

**OpsWorks Stacks reached end of life on May 26, 2024.** It managed servers with Chef recipes; the AWS-recommended replacement is Systems Manager (Run Command, State Manager, Patch Manager), where the `AWS-ApplyChefRecipes` document can reuse existing cookbooks while you migrate. The longer-term alternative is immutable infrastructure: build a new AMI with EC2 Image Builder and roll it out with a launch template and Instance Refresh, which is what the rest of this day builds on.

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

> 🔍 **Deeper Dive**: Spot 2-min warning exposed via IMDS `/latest/meta-data/spot/instance-action` too. Instance `curl http://169.254.169.254/latest/meta-data/spot/instance-action` 1s polling catches soonest. EventBridge ~10s delay; critical timing → IMDS polling faster. A container scheduler can use this signal to move Pods to another node in advance.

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

## ECS Service Auto Scaling

An ECS service keeps a **desired count** of tasks. ECS Service Auto Scaling, built on Application Auto Scaling, changes that number for you.

| Policy | Use it when |
|--------|-------------|
| **Target tracking** | You want to hold a metric such as average CPU, memory or ALB requests per task at a target |
| **Step scaling** | Larger breaches should add proportionally more tasks |
| **Scheduled scaling** | Load changes at known times |
| **Predictive scaling** | Daily or weekly patterns repeat and tasks take a while to start |

```bash
# Register the service as a scalable target, then track average CPU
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

For queue workers, CPU is often the wrong signal; scale on **backlog per task** (visible messages divided by running tasks). During a deployment ECS turns scale-in off while scale-out continues.

Service scaling adds tasks, but on the EC2 launch type tasks also need somewhere to run. A **capacity provider** with **managed scaling** links the cluster to an Auto Scaling group: ECS publishes `CapacityProviderReservation` and a target tracking policy grows or shrinks the group to meet the `targetCapacity` you set. **Managed termination protection** stops scale-in from terminating instances that still run tasks (it requires scale-in protection on the group). On Fargate there are no instances to scale.

> ⚠️ **Pitfall**: If tasks sit in `PENDING` while the service wants more of them, adjusting the service policy does not help. Look at cluster capacity: the capacity provider settings and the Auto Scaling group maximum.

## Lambda Concurrency and Scaling

Lambda scales by running more execution environments. The number in use at once is its **concurrency**:

`concurrency = requests per second × average duration (seconds)`

By default an account has **1,000 concurrent executions per Region**, shared by all functions (the quota can be raised). Each function can add up to 1,000 execution environments every 10 seconds. Requests beyond the available concurrency are **throttled** (HTTP 429).

| Control | What it does | Cost |
|---------|--------------|------|
| **Reserved concurrency** | Guarantees capacity for a function and also caps it; Lambda keeps at least 100 unreserved for the rest | No extra charge |
| **Provisioned concurrency** | Keeps environments initialized to avoid cold starts; set on a version or alias, not `$LATEST`; can be auto scaled | Additional charge |

```bash
# Cap and guarantee concurrency for one function
aws lambda put-function-concurrency \
  --function-name order-processor \
  --reserved-concurrent-executions 200

# Keep environments initialized on an alias
aws lambda put-provisioned-concurrency-config \
  --function-name order-processor \
  --qualifier live \
  --provisioned-concurrent-executions 50

# Let Application Auto Scaling adjust provisioned concurrency
aws application-autoscaling register-scalable-target \
  --service-namespace lambda \
  --scalable-dimension lambda:function:ProvisionedConcurrency \
  --resource-id function:order-processor:live \
  --min-capacity 10 --max-capacity 100
```

Use reserved concurrency to protect a downstream system (a database with few connections) or to stop one function from consuming the whole account quota. Use provisioned concurrency when startup latency matters. Watch `Throttles` and `ConcurrentExecutions` in CloudWatch.

## Self-Service Provisioning: Service Catalog (and Proton)

**AWS Service Catalog** lets a platform team publish approved CloudFormation-based products that users launch themselves, with permissions and constraints controlled centrally.

> **Note: support ended (2026-10-07)** - AWS ended support for AWS Proton on October 7, 2026, so the Proton console and Proton resources are no longer accessible (already deployed CloudFormation stacks and their resources remain intact). AWS lists these alternatives: CloudFormation Git sync, AWS CodePipeline and CodeBuild, GitHub Actions, and the AWS Partner solution Harmonix on AWS (Backstage-based).

## Summary

Three insights: First, Launch Template replaces Launch Configuration with versioning, Mixed Instances and newer features. Second, Mixed Instances Policy + capacity-optimized Spot is a near-standard cost and availability pattern. Third, each compute type scales its own unit: instances in an Auto Scaling group, tasks in an ECS service (plus cluster capacity on EC2), and concurrency in Lambda.

Next: SOA-C03 scenarios focus. Exam trade-off scenarios—Beanstalk, CodeDeploy, Image Builder, Launch Template, ASG judgment sense refined.

---

## 📝 Practice Questions

**Question 1.** An ECS service on the EC2 launch type has a target tracking policy on average CPU. During traffic peaks the desired count rises, but the new tasks stay in `PENDING`. What should be done?

A) Lower the CPU target value of the service policy so that ECS requests even more tasks at once
B) Use a capacity provider with managed scaling on the Auto Scaling group and check its maximum size
C) Switch the service to a step scaling policy that adds a larger number of tasks on each breach
D) Turn on Container Insights, which adds container instances when tasks cannot be placed

**Answer: B**
Explanation: `PENDING` tasks mean the cluster lacks room. A capacity provider with managed scaling publishes `CapacityProviderReservation` and grows the Auto Scaling group, within its maximum size. Changing the service policy only asks for more tasks, and Container Insights observes without adding capacity.

---

**Question 2.** In an Auto Scaling group, you want to always guarantee 2 On-Demand instances and, above that, cut costs with 30% On-Demand and 70% Spot. Which setting?

A) Mixed Instances Policy + InstancesDistribution.OnDemandBaseCapacity=2 + OnDemandPercentageAboveBaseCapacity=30 + SpotAllocationStrategy=capacity-optimized  
B) Launch Spot Instances only, with a maximum price set high enough that AWS never reclaims the capacity  
C) Run two separate ASGs, one On-Demand only and one Spot only, behind the same target group, and adjust the desired capacity of each by hand whenever the ratio drifts  
D) Manage it directly with EC2 Fleet only  

**Answer: A**  
Explanation: InstancesDistribution in a Mixed Instances Policy exists exactly for this trade-off: OnDemandBaseCapacity guarantees the minimum (2 instances) and OnDemandPercentageAboveBaseCapacity sets the share above it (30%). For SpotAllocationStrategy, capacity-optimized or price-capacity-optimized is recommended (lowest-price carries a higher interruption risk). Two separate ASGs would work but add operational complexity and awkward ALB target group management; Mixed Instances achieves the same result with one ASG.

---

**Question 3.** You have an ASG based on a launch configuration. You want to gradually replace instances with a new AMI (golden AMI), and frequent AMI updates are expected in the future. What is the most recommended approach?

A) Modify the launch configuration to use the new AMI  
B) Create a new launch configuration for every AMI release, attach it to the Auto Scaling group in place of the old one, then terminate the old instances by hand one at a time  
C) Migrate to a launch template (versioning, SSM parameter references, Mixed Instances support), then replace instances gradually with Instance Refresh  
D) Create a new ASG and rebuild all instances from scratch  

**Answer: C**  
Explanation: A launch configuration cannot be modified (you must create a new one and swap it) and does not support newer features: no new instance types since January 2023, and accounts created on or after October 1, 2024 cannot create launch configurations at all. A launch template supports versioning, SSM parameter references for the AMI ID (`resolve:ssm:...`), Mixed Instances, enforcing IMDSv2, and other new features. With frequent AMI updates expected, versioning is especially valuable. After migrating, replace instances gradually with Instance Refresh and use CheckpointPercentages for a safe rollout.

---

**Question 4.** You want to automate a graceful shutdown that, in the 2 minutes before a Spot Instance is reclaimed, deregisters it from the ALB target group, completes in-flight requests, and backs up logs. What is the most standard pattern?

A) A cron job on each instance checks the Spot status every 5 seconds and writes the result to a local log file for later review by an operator  
B) A CloudWatch alarm on CPU utilization that sends an email to an operator, who then signs in to the console, deregisters the instance from the target group, waits for connections to drain and copies the application logs off the instance by hand  
C) IMDS polling alone is enough  
D) Create an EventBridge rule (source=aws.ec2, detail-type="EC2 Spot Instance Interruption Warning") that triggers Lambda, which deregisters from the ALB and sends a graceful shutdown signal with SSM Run Command; or use an ASG lifecycle hook to hold termination  

**Answer: D**  
Explanation: The standard patterns are EventBridge plus Lambda, or an ASG lifecycle hook. EventBridge receives the interruption warning two minutes ahead (on a best-effort basis). An instance can also detect it itself by polling `/latest/meta-data/spot/instance-action` in IMDS, which AWS recommends checking every 5 seconds, but detection alone does not deregister the target or back up logs. With an ASG, a lifecycle hook gives more consistent handling, although it cannot extend the two-minute Spot notice.

---

**Question 5.** A Lambda function behind an API opens database connections. Traffic spikes push it past the connection limit of the database, while other functions in the account are then throttled. What is the simplest fix?

A) Set provisioned concurrency on `$LATEST` to the account quota so that every environment stays warm
B) Set reserved concurrency on the function to a value that the database connections can support
C) Raise the function memory to the maximum so that each request opens fewer database connections
D) Request a higher account concurrency quota so that all functions can scale without any limit

**Answer: B**
Explanation: Reserved concurrency caps the function, which protects the database, and keeps the rest of the account concurrency for other functions, at no extra charge. Provisioned concurrency addresses cold starts and cannot be set on `$LATEST`; memory size does not limit connections; a higher quota lets the function open even more.

---

**Question 6.** ASG scale-out has a 3-5 minute cold start, so it responds late to traffic spikes. How can you shorten boot to 30-60 seconds without greatly increasing cost?

A) Rely on predictive scaling alone, which forecasts every unexpected spike and so removes the boot time of new instances  
B) Always run many extra On-Demand instances so that no scale-out is ever needed during a spike in traffic  
C) Enable an ASG warm pool that keeps initialized instances in the Stopped state and boots them on scale-out  
D) Rewrite the whole application as Lambda functions, which have no instances to boot and no start-up delay at all  

**Answer: C**  
Explanation: Warm pools are built for this scenario. Instances that have already finished initialization (AMI fetch and cloud-init) are kept in the Stopped state, so scale-out takes about 30-60 seconds. Stopped instances incur no compute charges, only EBS storage, which keeps costs low. Predictive scaling is strong for regular patterns but limited for unexpected spikes; ideally use both, predictive scaling to forecast capacity and a warm pool to shorten boot time.

---

**Question 7.** Which Auto Scaling policy best suits a workload with a regular daily/weekly traffic pattern (for example, a spike at 09:00 on weekdays)?

A) Predictive scaling  
B) Target tracking  
C) Simple scaling  
D) Step scaling  

**Answer: A**  
Explanation: Predictive scaling uses a machine learning model that analyzes up to 14 days of metric history and forecasts capacity for the next 48 hours. For regular patterns it adds capacity ahead of time, so spikes are handled without cold-start delay. Target tracking is recommended for general workloads but is reactive and takes time to catch up once a spike starts. Using both is standard: predictive scaling for the expected baseline and target tracking for variation beyond the forecast.

