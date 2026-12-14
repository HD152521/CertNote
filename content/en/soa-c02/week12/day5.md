# Day 5 - D-Day: Running the Exam and the Last System Check

We have reached the end of 12 weeks. The job on the last day is not to cram new knowledge but to **arrange what you already have so it is easy to pull out**. The exam is something to operate too: a limited resource called time, a queue called flagging, and infrastructure called your physical condition.

This post contains the facts of the exam, a checklist from D-7 to D-Day, question-solving strategy, final memory cards, and 20 questions for a last condition check.

---

## 🧩 Exam Facts (SOA-C03)

| Item | Value |
|------|------|
| Name | AWS Certified CloudOps Engineer - Associate (SOA-C03) |
| Questions | 65 (50 scored, 15 unscored), multiple choice and multiple response |
| Time | 130 minutes |
| Passing score | 720 on a scale of 100 to 1,000 |
| Fee | USD 150 |
| Validity | 3 years |
| Languages | English and Japanese. The Korean and Simplified Chinese versions were retired after November 19, 2026 |
| Delivery | Pearson VUE test center or online proctoring |

| Domain | Weight |
|------|------|
| 1. Monitoring, Logging, Analysis, Remediation, and Performance Optimization | 22% |
| 2. Reliability and Business Continuity | 22% |
| 3. Deployment, Provisioning, and Automation | 22% |
| 4. Security and Compliance | 16% |
| 5. Networking and Content Delivery | 18% |

If you are not a native English speaker and take the exam in English, AWS offers an extra 30 minutes (**ESL +30**). Request it in your AWS Certification account **before** you schedule the exam; see the [AWS policy page](https://aws.amazon.com/certification/policies/before-testing/).

> 💡 **Related theory**: The result is a **scaled score**, not a plain percentage, so that candidates who receive slightly different question sets are judged by the same standard. You cannot tell which 15 questions are unscored, so treat every question the same. There is no penalty for guessing, so never leave a blank.

---

## 1. D-7 to D-Day Checklist

Operations make risky changes early and keep the last stretch for stabilization. Exam preparation is the same.

### D-7: Integrated Review

- [ ] Re-read this week's Day 1, 2, and 3
- [ ] Return to the weekly lessons for the weak domains found in the Day 4 mock exam
- [ ] Read the official SOA-C03 exam guide and its list of in-scope services
- [ ] Confirm your booking: date, time, language, and the ESL +30 accommodation if you use it
- [ ] Check the test center location or your online proctoring environment

### D-3: Focus on Traps

- [ ] Sort out the confusing pairs: security group and NACL, CloudTrail and Config, Multi-AZ and read replica, CloudFront and Global Accelerator, task role and task execution role
- [ ] Redo only the mock questions you missed
- [ ] If you studied in another language, review the English service and feature terms

### D-1: Stabilization Only

- [ ] No new topics, only a light pass over the cards below
- [ ] Prepare the identification your booking confirmation asks for, and check that the name matches
- [ ] For online proctoring, run the system test and clear your desk
- [ ] Sleep 7 to 8 hours

### D-Day: Execution

- [ ] Arrive or check in early
- [ ] Eat lightly and keep caffeine moderate
- [ ] Use the first few questions to settle your pace
- [ ] If you are unsure, pick a tentative answer, flag it, and move on
- [ ] Keep the last 10 minutes for flagged and unanswered questions

> ⚠️ **Pitfall**: A topic learned the night before comes back half-formed and shakes answers you already knew. Treat D-1 as a change freeze.

---

## 2. Exam-Taking Strategy: Allocating Time

| Phase | Time | Task |
|------|------|------|
| 1st pass | About 90 min | Answer all 65, flagging the doubtful ones (about 80 seconds each) |
| Review | About 30 min | Return to flagged questions |
| Final check | About 10 min | No blanks, correct number of choices on multiple response |

### The 5 Steps of Solving a Question

1. **Read to the end.** Qualifiers such as "MOST cost-effective" or "LEAST operational overhead" decide the answer. Check how many choices a multiple response question wants.
2. **Catch the keywords**: "automatically," "auditable," "private," "near real time."
3. **Eliminate** the clearly wrong options.
4. **Compare what is left against the qualifier.** Both may work; one fits better.
5. **Flag if unsure**, with a tentative answer already selected.

![Five question-solving steps from reading to flagging unsure answers](/diagrams/en/soa-c02-w12-solving-steps.svg)

### Qualifier and Answer Direction

| Qualifier | Direction |
|--------|------|
| "LEAST operational overhead" | Managed features (AWS Backup, Session Manager, SSM Automation) |
| "automatically" | Auto Scaling, EventBridge rules, Config remediation, lifecycle policies |
| "highly available" | Multiple AZs; multiple Regions only if a Region failure is stated |
| "who changed it" | CloudTrail (what it looked like over time: Config) |
| "without exposing to the internet" | VPC endpoints, PrivateLink, Session Manager |
| "lowest RTO" | Active/active, then warm standby, pilot light, backup and restore |

---

## 3. Final Memory Cards

### Domain 1: Monitoring and Performance
- Memory and disk = **CloudWatch agent**; containers = **Container Insights**
- Alarm noise = **composite alarm**; patterns = **anomaly detection**; log to metric = **metric filter**
- Database waits = **Database Insights**; EBS = queue length and the exceeded checks

### Domain 2: Reliability
- AZ failure = **Multi-AZ**; read scaling = **read replica**; Region = **Aurora Global Database** or cross-Region copies
- ASG replaces ALB-unhealthy instances only with **ELB health checks**
- Mistaken deletes = backups, **PITR**, versioning, not replication

### Domain 3: Deployment and Automation
- Preview = **change set**, `cdk diff`, `terraform plan`; many accounts = **StackSets**
- ECS rollback = **circuit breaker** (cannot start) or **deployment alarms** (misbehaves)
- Patch = **Patch Manager**; shell = **Session Manager**; repeatable fix = **Automation runbook**

### Domain 4: Security
- **Explicit deny** wins; SCPs and boundaries only limit
- Threats = **GuardDuty**, vulnerabilities = **Inspector**, S3 data = **Macie**, HTTP attacks = **WAF**
- Rotation = **Secrets Manager**; public certificates = **ACM** with DNS validation

### Domain 5: Networking
- **SG stateful**, **NACL stateless**
- S3 and DynamoDB = **gateway endpoint**; most others = **interface endpoint**
- Path diagnosis = **Reachability Analyzer**; caching = **CloudFront**; static anycast IPs for TCP/UDP = **Global Accelerator**

---

## 📝 Short 20-Question Mock Exam (Condition Check)

Recalling an answer yourself strengthens memory far more than rereading it. Treat these as retrieval practice.

**Question 1.** A team wants one alarm notification only when both CPU and request latency are high. What should be configured?

A) Two separate alarms that each publish to the same SNS topic  
B) An anomaly detection band on the CPU metric alone  
C) A composite alarm that combines the two alarms with AND  
D) A metric filter on the application's log group  

**Answer: C**  
Explanation: A composite alarm fires on a rule over other alarms, which cuts noise. Separate alarms notify on either condition, a band covers one metric, and a metric filter only creates a metric from logs.

---

**Question 2.** Which record answers who deleted a security group yesterday?

A) CloudTrail event history  
B) VPC Flow Logs  
C) CloudWatch agent metrics  
D) ALB access logs  

**Answer: A**  
Explanation: CloudTrail records API calls with the identity and time. The other sources record network flows, host metrics, and HTTP requests.

---

**Question 3.** An EC2 instance fails its system status check. What recovers it automatically while keeping the instance ID and private IP?

A) A composite alarm that sends an email to the operator  
B) A Trusted Advisor refresh scheduled with EventBridge  
C) A lifecycle hook on an Auto Scaling group  
D) A CloudWatch alarm with the EC2 recover action  

**Answer: D**  
Explanation: The recover action moves a supported instance to healthy hardware and keeps its identity. The other choices notify, check best practices, or run steps during scaling.

---

**Question 4.** A gp2 volume slows down after hours of load and `BurstBalance` is near zero. What is the fix?

A) Reboot the instance to refill the credits  
B) Change the volume to gp3 with the needed IOPS  
C) Copy the latest snapshot to another Region  
D) Enable detailed monitoring on the instance  

**Answer: B**  
Explanation: gp3 does not depend on burst credits and can be changed online. The other actions do not change the volume's performance model.

---

**Question 5.** Which RDS feature gives automatic failover when the primary's Availability Zone fails?

A) Multi-AZ deployment  
B) Manual DB snapshot  
C) Performance parameter group  
D) Storage autoscaling  

**Answer: A**  
Explanation: Multi-AZ keeps a synchronous standby and fails over automatically. The others cover backups, settings, and capacity.

---

**Question 6.** A company must be able to recover from a complete Region failure of an Aurora database with low data loss. What fits?

A) An Aurora replica in another AZ of the same Region  
B) A daily manual snapshot kept in the same Region  
C) A larger writer instance class with more memory  
D) Aurora Global Database with a secondary Region  

**Answer: D**  
Explanation: A global database replicates to another Region with typically about a second of lag. The other options stay in one Region.

---

**Question 7.** Objects in an S3 bucket are sometimes overwritten by mistake. What allows earlier content to be restored?

A) A lifecycle rule that moves objects to Glacier  
B) Default encryption with a KMS key  
C) S3 Versioning on the bucket  
D) Transfer Acceleration on the bucket  

**Answer: C**  
Explanation: Versioning keeps previous versions. Lifecycle changes storage class, encryption protects confidentiality, and acceleration speeds transfers.

---

**Question 8.** A web application's load rises every weekday at 09:00 and new instances take several minutes to be ready. What helps most?

A) A higher health check interval on the target group  
B) Predictive or scheduled scaling, with a warm pool  
C) A larger deregistration delay on the load balancer  
D) Cross-Region replication of the instance logs  

**Answer: B**  
Explanation: Scaling ahead of the known peak, with pre-initialized instances, removes the startup lag. The other settings do not add capacity in time.

---

**Question 9.** Backups of EBS, RDS, and EFS must follow one schedule and retention rule. What is the best choice?

A) An AWS Backup plan  
B) A separate cron script per service  
C) A CloudFormation change set  
D) An S3 lifecycle configuration  

**Answer: A**  
Explanation: AWS Backup manages schedules and retention centrally across services. Scripts add maintenance, change sets preview stacks, and lifecycle rules apply to objects.

---

**Question 10.** How can an operator see which resources a CloudFormation update would replace before applying it?

A) Run drift detection on the stack  
B) Enable termination protection  
C) Create and review a change set  
D) Read the stack's outputs  

**Answer: C**  
Explanation: A change set lists additions, changes, and replacements. Drift detection compares current resources with the current template, and the others do not preview.

---

**Question 11.** The same baseline template must be deployed to every account in an OU, including new ones. What should be used?

A) Nested stacks in the management account  
B) Cross-stack references between accounts  
C) A change set shared with each account  
D) StackSets with service-managed permissions and auto-deployment  

**Answer: D**  
Explanation: Service-managed StackSets integrate with Organizations and deploy to new accounts in the OU. The others do not distribute across accounts automatically.

---

**Question 12.** Monthly OS patching must run on tagged instances in a defined time window. What should be configured?

A) Run Command executed by hand each month  
B) Patch Manager with a maintenance window  
C) An AMI copied to each instance manually  
D) A CloudWatch alarm on the CPU metric  

**Answer: B**  
Explanation: Patch Manager applies a patch baseline on a schedule. Manual runs and copies are not scheduled, and an alarm does not patch.

---

**Question 13.** A Lambda function's new version should receive a small share of traffic first and roll back on errors. What fits?

A) Replacing `$LATEST` directly during business hours  
B) A new function with a different name for each release  
C) Provisioned concurrency on the old version only  
D) CodeDeploy canary deployment on an alias with a CloudWatch alarm  

**Answer: D**  
Explanation: CodeDeploy shifts alias traffic gradually and rolls back when the alarm fires. The other options move all traffic or do not shift it at all.

---

**Question 14.** An IAM policy allows an action but an SCP on the account denies it. What is the result?

A) Allowed, because identity policies override SCPs  
B) Allowed for administrators only  
C) Denied, because an explicit deny wins  
D) Denied only for the root user  

**Answer: C**  
Explanation: An explicit deny in any applicable policy ends the evaluation with deny, including an SCP applied to the account.

---

**Question 15.** Which service finds software vulnerabilities in EC2 instances and container images?

A) Amazon Inspector  
B) Amazon Macie  
C) Amazon GuardDuty  
D) AWS Shield  

**Answer: A**  
Explanation: Inspector scans for known vulnerabilities. Macie looks at S3 data, GuardDuty at threats, and Shield at DDoS.

---

**Question 16.** A database password must rotate automatically without code changes to store it. What should be used?

A) A SecureString parameter only  
B) AWS Secrets Manager rotation  
C) A KMS key with annual rotation  
D) An IAM account password policy  

**Answer: B**  
Explanation: Secrets Manager rotates the secret itself. SecureString has no rotation, KMS rotation changes key material, and the password policy covers IAM users.

---

**Question 17.** Instances in private subnets must reach S3 without using a NAT gateway. What should be added?

A) An internet gateway route in the private subnet  
B) A gateway VPC endpoint for S3  
C) A VPC peering connection to the S3 bucket  
D) An Elastic IP address on each instance  

**Answer: B**  
Explanation: A gateway endpoint adds a route to S3 at no extra charge. The other options use the internet or are not possible.

---

**Question 18.** A connection from an on-premises network times out and the operator needs to know whether packets are rejected inside the VPC. What should be checked?

A) AWS Config rules for the VPC  
B) CloudTrail management events  
C) Trusted Advisor security checks  
D) VPC Flow Logs for REJECT records  

**Answer: D**  
Explanation: Flow Logs record accepted and rejected flows on network interfaces. The other sources record configuration, API calls, and best-practice results.

---

**Question 19.** Which service gives two static anycast IP addresses and fast failover for a TCP application in several Regions?

A) Amazon CloudFront  
B) Amazon Route 53 with a simple record  
C) AWS Global Accelerator  
D) An internet-facing Network Load Balancer in one Region  

**Answer: C**  
Explanation: Global Accelerator provides static anycast IPs and routes to healthy endpoints across Regions. CloudFront is for HTTP caching, and the others do not give that combination.

---

**Question 20.** Users still receive an old file from CloudFront after it was replaced at the S3 origin. What is the best long-term approach?

A) Publish files under versioned names  
B) Set the minimum TTL to one year  
C) Disable origin access control  
D) Invalidate `/*` after every request  

**Answer: A**  
Explanation: A new name is fetched immediately and old caches stay harmless. A long TTL keeps the old file, access control is unrelated, and constant invalidation defeats caching.

---

## 📌 Final Summary

1. **CloudOps is an operator's exam**: it asks which managed tool answers which failure
2. **65 questions in 130 minutes**, passing 720; flag and move on, leave nothing blank
3. **The exam is offered in English and Japanese**; request ESL +30 before booking if it applies
4. **D-1 is a change freeze**: cards, sleep, and nothing new
