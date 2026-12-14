# Day 2 - Rereading Domains 1 to 3: See It, Survive It, Ship It Safely

Domains 1 to 3 carry 22% each, two thirds of the exam. Domain 1 (Monitoring, Logging, Analysis, Remediation, and Performance Optimization) asks whether you can see a problem and act on it. Domain 2 (Reliability and Business Continuity) asks whether the system survives when something breaks. Domain 3 (Deployment, Provisioning, and Automation) asks whether you can change the system without breaking it yourself. They form one loop: a change goes out (3), a signal shows its effect (1), and scaling, failover, or recovery keeps users served (2). This article rereads that loop instead of listing services.

## Domain 1 - From Signal to Action

Every monitoring question has three parts: **which record, which trigger, which action**.

| You want to know | Record |
|------|------|
| Is a metric out of range? | CloudWatch metrics and alarms (memory and disk need the CloudWatch agent; containers need Container Insights) |
| What did the application say? | CloudWatch Logs, Logs Insights, metric filters |
| Who called which API? | CloudTrail |
| What did the resource look like, and does it comply? | AWS Config |
| Which request failed at the load balancer or the edge? | ALB access logs, CloudFront standard logs |

Triggers decide how fast you hear about it. A static alarm suits a known limit, **anomaly detection** suits a metric with daily or weekly patterns, and a **composite alarm** cuts noise. **EventBridge** reacts to events rather than thresholds: a rule matches an event pattern and sends it to targets, an **input transformer** reshapes it, and a **dead-letter queue** keeps events that could not be delivered. When a rule seems silent, check the pattern, the Region and bus, the target's permissions, and then `FailedInvocations`.

Actions are SNS for people, Lambda for custom logic, and **SSM Automation runbooks** for repeatable fixes. Config rules use runbooks for remediation.

Performance belongs to this domain too. The method from Week 11 applies: find the ceiling first. `VolumeQueueLength` and the exceeded-check metrics for EBS, request distribution for S3, throughput mode for EFS, **Database Insights** for database waits, evictions and hit rate for caches.

## Domain 2 - Scale, Fail Over, Recover

Reliability questions separate three goals that sound alike.

| Goal | Mechanism | What it does not do |
|------|------|------|
| Handle more load | Auto Scaling, ECS service scaling, Lambda concurrency, read replicas, DAX, ElastiCache, CloudFront | Protect data from deletion |
| Survive an AZ failure | Multi-AZ, ELB across AZs, health checks | Survive a Region failure or a bad DELETE |
| Get data or a Region back | Snapshots, AWS Backup, point-in-time recovery, versioning, cross-Region copies | Happen instantly without preparation |

Health checks connect the layers. ELB stops sending traffic to an unhealthy target, but the Auto Scaling group replaces it only if **ELB health checks** are enabled. Route 53 health checks move traffic between endpoints or Regions.

For disaster recovery, read the RPO and RTO in the question. **Backup and restore** is cheapest and slowest; **pilot light** keeps data replicating while compute stays off; **warm standby** runs a scaled-down but working copy; **multi-site active/active** serves from both Regions. Point-in-time backups are needed under every strategy, because replication copies mistakes too.

## Domain 3 - Change Without Surprise

Declarative tools describe the desired state and compute the difference. **CloudFormation** shows it as a change set and reports manual edits as drift. **CDK** synthesizes CloudFormation, so stack behavior is the same, with the extra trap that moving a construct changes its logical ID. **Terraform** keeps its own state, which you protect with a remote backend, locking, and versioning; it does not roll back a half-finished apply. **Git** is the record that makes any of them reviewable and reversible (`git revert`, not a force push). **StackSets** carry a template to many accounts and Regions.

Deployment strategies trade extra capacity against rollback speed.

| Strategy | Extra capacity | Rollback |
|------|------|------|
| Rolling (ECS percentages, ASG rolling update) | None to small | Redeploy the previous version |
| Blue/green | A second full set | Switch traffic back |
| Canary or linear | A second set during the shift | Stop and return traffic |

On ECS, the **deployment circuit breaker** covers tasks that cannot start, and **deployment alarms** cover tasks that start and misbehave. **CodeDeploy** shifts EC2, Lambda, and ECS deployments with hooks and alarm-based rollback.

Operations automation completes the domain: **Run Command** (once), **State Manager** (keep it that way), **Patch Manager** with a maintenance window (scheduled patching), and **Session Manager** for shell access with no inbound port.

![SSH needs inbound port 22 while Session Manager only uses the agent outbound connection](/diagrams/en/soa-c02-w12-session-vs-ssh.svg)

The SSM Agent opens an outbound HTTPS connection to the service, so no inbound rule or key pair is needed. Private subnets reach it through interface endpoints, IAM decides who may start a session, and CloudTrail records the API calls.

## Wrapping Up

Read a scenario by asking which part of the loop is broken: you cannot see it (Domain 1), it did not survive (Domain 2), or the change caused it (Domain 3). Then pick the managed feature that closes exactly that gap. Tomorrow covers Domain 4 (Security and Compliance) and Domain 5 (Networking and Content Delivery).

---

## 📝 Practice Questions

**Question 1.** An EC2-based application must raise an alarm when memory use is high. No memory metric appears in CloudWatch. What should the operator do?

A) Turn on detailed monitoring so that memory metrics are published every minute  
B) Create a metric filter on CloudTrail events for the instance's API calls  
C) Install and configure the CloudWatch agent to publish memory metrics  
D) Enable AWS Config recording for the EC2 instance resource type  

**Answer: C**  
Explanation: Memory is inside the guest operating system, so EC2 does not publish it. The CloudWatch agent collects it as a custom metric that an alarm can use. Detailed monitoring only changes the frequency of the standard metrics, and CloudTrail and Config record API calls and configuration.

---

**Question 2.** An EventBridge rule should invoke a Lambda function, but some events are lost after repeated delivery failures. What keeps those events for later analysis?

A) A dead-letter queue (a standard SQS queue) configured on the rule's target  
B) A longer CloudWatch Logs retention period on the Lambda function's log group  
C) An input transformer that shortens the event before it is delivered  
D) A second rule with the same event pattern on a FIFO SQS queue  

**Answer: A**  
Explanation: EventBridge retries and then drops the event unless the target has a dead-letter queue, which must be a standard SQS queue. Log retention stores only what the function logged, an input transformer changes the shape, and a second rule does not capture failed deliveries.

---

**Question 3.** A web tier's instances sometimes hang: the ALB marks them unhealthy, but the Auto Scaling group keeps them. What should be changed?

A) Raise the maximum size of the Auto Scaling group to add spare capacity  
B) Enable ELB health checks on the Auto Scaling group with a suitable grace period  
C) Enable cross-zone load balancing on the load balancer  
D) Create a scheduled scaling action that replaces instances every night  

**Answer: B**  
Explanation: The group looks only at EC2 status checks unless ELB health checks are enabled. Adding capacity or cross-zone balancing leaves the broken instances in place, and nightly replacement does not react when a failure happens.

---

**Question 4.** A company must recover in a second Region within minutes and accepts paying for some running capacity there. The DR Region must be able to serve requests immediately at reduced scale. Which strategy fits?

A) Backup and restore with cross-Region snapshot copies  
B) Pilot light with data replication and compute switched off  
C) Multi-AZ deployment in the primary Region only  
D) Warm standby with a scaled-down but working copy  

**Answer: D**  
Explanation: Warm standby already serves traffic and only needs scaling up. A pilot light cannot serve until compute is started, backup and restore takes much longer, and Multi-AZ does not protect against a Region failure.

---

**Question 5.** A team keeps Terraform state on a shared drive, and concurrent runs have corrupted it. Which setup solves the problem?

A) An S3 backend with state locking and bucket versioning  
B) A change set created before every Terraform apply run  
C) CloudFormation drift detection scheduled every hour  
D) A separate state file committed to Git by each engineer  

**Answer: A**  
Explanation: A remote backend with locking blocks concurrent writes and versioning allows recovery. Change sets and drift detection belong to CloudFormation, and per-engineer state files in Git diverge and can leak secrets.

---

**Question 6.** An ECS service's new revision starts successfully but returns errors. Which mechanism rolls it back automatically?

A) ECR tag immutability on the image repository  
B) A longer load balancer deregistration delay  
C) CloudWatch deployment alarms with rollback enabled  
D) Container Insights enhanced observability  

**Answer: C**  
Explanation: Deployment alarms fail the deployment when the alarm fires and, with rollback enabled, return to the previous revision. The circuit breaker covers tasks that cannot start. The other options do not trigger a rollback.

---

**Question 7.** An operator needs shell access to instances in private subnets without opening inbound ports or managing SSH keys. What should be used?

A) A bastion host in a public subnet with key rotation  
B) Session Manager with the required VPC interface endpoints  
C) A Site-to-Site VPN with port 22 open to the office range  
D) Run Command scheduled through a maintenance window  

**Answer: B**  
Explanation: The SSM Agent connects outbound, so no inbound rule or key is needed, and interface endpoints let private subnets reach the service. A bastion or VPN still needs keys and port 22, and Run Command runs commands rather than giving an interactive shell.

---

## 📌 Today's Summary

1. Monitoring = record + trigger + action; choose the record before the tool
2. Performance work starts by finding the limit that is actually hit
3. Scaling, AZ resilience, and recovery are different goals with different tools; DR choice follows RPO, RTO, and cost
4. Declarative tools show the difference before and after a change; deployment strategies trade capacity for rollback speed
5. Session Manager, Run Command, State Manager, and Patch Manager cover the everyday operations automation
