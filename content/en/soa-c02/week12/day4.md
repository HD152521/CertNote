# Day 4 - The Full 50-Question Mock Exam, and What Your Wrong Answers Tell You

The value of a mock exam is not the score but the **pattern in your wrong answers**. The ways people miss questions on SOA-C03 are consistent: confusing two similar services (CloudTrail/Config, SG/NACL), overlooking a qualifier ("MOST cost-effective", "LEAST operational overhead"), or failing to tell apart an option that "works" from the option that is "the most suitable." These 50 questions deliberately lay out those traps. Do not just get them right and move on; check which pattern each missed question falls into. The short note at the start of each domain group points to "where wrong answers cluster."

---

## 🧩 Exam-Taking Guide

- **Recommended time**: 100 minutes (the real exam gives 130 minutes for 65 questions, about 2 minutes each). **Scoring**: correct/50×100, with around 80% as the sense of a passing line
- **Marking**: if you are unsure, mark with a star (★) and review later, which practices the real exam's flag feature. **Handling wrong answers**: classify each missed question as "confusion / missed qualifier / trap" and record it

---

## 📝 50-Question Mock Exam

### Domain 1: Monitoring, Logging, Analysis, Remediation, and Performance Optimization (11 questions)

The 2019 Capital One breach is a representative incident showing the value of this domain. A former AWS employee launched an SSRF attack through a misconfigured WAF, stole the IAM credentials from the EC2 metadata, and used those permissions to pull data on about 106 million people out of S3. In the post-incident investigation, the abnormal `ListBuckets` and bulk `GetObject` patterns in the CloudTrail logs became the key evidence for sizing the breach. If CloudTrail had been off, tracing would have been impossible, and if GuardDuty had been in place, it would have caught this pattern while the attack was in progress. Almost all wrong answers in this domain come from confusing "types of records" (CloudTrail = actions, Config = state, Logs = application logs, Flow Logs = traffic), so the order of business is to first classify "what is the question asking a record of."

**Question 1.** How do you collect the EC2 memory utilization metric?

A) It is included in the default metrics  
B) The CloudWatch Agent must be installed  
C) CloudTrail  
D) Config  

**Answer: B**  
Explanation: The hypervisor cannot see inside the guest OS, so memory and disk utilization are not in the standard metrics. You must install the CloudWatch Agent on the OS and push `mem_used_percent`. "Memory = Agent" is the reflex answer.

---

**Question 2.** Which feature combines multiple alarms to prevent an alarm storm?

A) Anomaly Detection  
B) Dashboard  
C) Metric Math  
D) Composite Alarm  

**Answer: D**  
Explanation: A Composite Alarm combines multiple alarms with AND/OR so that it fires only when, say, "CPU is high AND memory is high," preventing an alarm storm. Anomaly Detection is a dynamic threshold, and Metric Math is metric arithmetic.

---

**Question 3.** Which service tracks the history of API calls?

A) CloudTrail  
B) CloudWatch Logs  
C) Config  
D) VPC Flow Logs  

**Answer: A**  
Explanation: CloudTrail is the audit service that leaves an event stream of "who called what API and when." Logs = application logs, VPC Flow Logs = network metadata, Config = resource state.

---

**Question 4.** How do you view the change history of a security group in chronological order?

A) Look up the `AuthorizeSecurityGroupIngress` events in CloudTrail  
B) The trend in the number of rules in CloudWatch metrics  
C) Config (the configuration history timeline)  
D) Analyze the rejected-traffic logs in VPC Flow Logs  

**Answer: C**  
Explanation: A trap question. CloudTrail also records SG change APIs (`AuthorizeSecurityGroupIngress` and so on), but showing "what rule set was in place at each point in time" as a timeline is Config, because it is a state-based model that stacks configuration snapshots in chronological order. "Who changed it" is CloudTrail, and "what was the state at that time" is Config.

---

**Question 5.** Which query in Logs Insights aggregates a specific error log in 5-minute buckets?

A) `select count(*)`  
B) `count(*) by error`  
C) `stats count(*) by @message`  
D) `filter @message like /ERROR/ | stats count() as cnt by bin(5m)`  

**Answer: D**  
Explanation: Logs Insights uses a pipe (|) based language, not SQL. You filter for ERROR with `filter` and aggregate into 5-minute buckets with `stats count() by bin(5m)`, and `bin(5m)` is the key function. The rest are not valid syntax.

---

**Question 6.** How can a Config Rule automatically fix a non-compliant resource?

A) Redeploy the resource with a CloudFormation stack update  
B) Remediation Action (SSM Automation Document)  
C) Directly attach a Lambda ARN to the Config Rule and invoke it  
D) Receive the non-compliance event with an EventBridge rule and run a workflow  

**Answer: B**  
Explanation: Config's Remediation invokes an SSM Automation Document to return the resource to its standard state. It is idempotent ("make it be in this state"), so it is safe against duplicate execution. EventBridge could also do it, but Config's built-in mechanism is the Remediation Action.

---

**Question 7.** How do you set an alarm on a metric where a static threshold is hard to define (strong day-of-week and time-of-day patterns)?

A) Anomaly Detection (ML-trained band)  
B) Composite Alarm  
C) Metric Filter  
D) A standard Alarm  

**Answer: A**  
Explanation: Anomaly Detection trains on historical data with ML to draw a dynamic "normal band" and alarms when the metric leaves it. For metrics whose normal values change, such as weekday/weekend and day/night, a fixed threshold produces many false positives and false negatives, whereas a band follows the pattern and fits well.

---

**Question 8.** How do you view CloudWatch metrics and logs from multiple accounts on a single dashboard?

A) Keep each account separate  
B) CloudTrail  
C) Cross-Account Observability (Source + Monitoring accounts)  
D) Config Aggregator  

**Answer: C**  
Explanation: CloudWatch Cross-Account Observability lets one monitoring account view the metrics, logs, and traces of multiple source accounts in an integrated way. Config Aggregator (D) consolidates configuration compliance, so it is a different kind of thing.

---

**Question 9.** How do you turn the number of occurrences of the word "ERROR" in a Log Group into a metric and set an alarm on it?

A) Subscription Filter  
B) Metric Filter  
C) Insights Query  
D) EMF  

**Answer: B**  
Explanation: A Metric Filter matches a log pattern (ERROR), converts it into a CloudWatch metric, and lets you set an alarm. A Subscription Filter is real-time delivery to Kinesis/Lambda, Insights is an interactive query, and EMF is a metric-embedding format. "Log → metric + alarm" is a Metric Filter.

---

**Question 10.** An RDS for PostgreSQL database slows down at peak times. The operator needs to see which wait events and SQL statements make up the database load. What should be used?

A) CloudTrail event history  
B) VPC Flow Logs on the DB subnet  
C) AWS Config configuration timeline  
D) CloudWatch Database Insights  

**Answer: D**  
Explanation: Database Insights breaks database load down by wait event, SQL, host, and user. It replaces RDS Performance Insights, which reached end of life on July 31, 2026. CloudTrail records API calls, Flow Logs record network metadata, and Config records configuration.

---

**Question 11.** An application on EC2 shows high disk latency. `VolumeIOPSExceededCheck` is 0 and `InstanceEBSIOPSExceededCheck` is 1. What should be changed?

A) The instance type or size  
B) The provisioned IOPS of the volume  
C) The volume's Availability Zone  
D) The snapshot schedule of the volume  

**Answer: A**  
Explanation: The metrics show that the instance's EBS limit, not the volume's, is being hit, so a type or size with higher EBS limits is needed. More volume IOPS would only add cost.

---

### Domain 2: Reliability and Business Continuity (11 questions)

> 🔍 **Going deeper**: Replication wrong answers come from confusing "purpose." Multi-AZ (synchronous, HA, zero loss) and Read Replica (asynchronous, read scaling, lag) differ starting from the replication method. Underneath is the **CAP theorem**: synchronous replication prioritizes consistency (C) so there is zero loss but write latency grows, while asynchronous prioritizes availability and performance and tolerates weak consistency during replication lag. So if you send a read-after-write workload ("read what was just written right away") to a Read Replica, you get a bug where it reads old data. The four DR strategies are RTO/RPO coordinates, and the boundary between Pilot Light (app tier turned off, RTO tens of minutes) and Warm Standby (a scaled-down full stack always running, RTO within minutes) is a perennial trap.

**Question 12.** What is the main purpose of RDS Multi-AZ?

A) Improving read performance  
B) Backup  
C) HA (automatic failover)  
D) Cost reduction  

**Answer: C**  
Explanation: Multi-AZ is a high-availability feature that replicates synchronously to a standby in another AZ and fails over automatically when the primary fails. The standby receives no traffic in normal operation, so it is not for improving read performance (A); read scaling is a Read Replica.

---

**Question 13.** How do you scale RDS read performance?

A) Read Replica  
B) Multi-AZ  
C) Snapshot  
D) RI  

**Answer: A**  
Explanation: A Read Replica sets up multiple asynchronous replicas and distributes read traffic. Because it is asynchronous, though, there is replication lag, so reads that must see just-written data right away (read-after-write) and where consistency matters should go to the primary.

---

**Question 14.** What is the global Aurora deployment for protection against a Region failure?

A) RDS Proxy  
B) Multi-AZ  
C) Cross-Region Snapshot  
D) Aurora Global Database  

**Answer: D**  
Explanation: Aurora Global Database replicates from the primary Region to secondary Regions over dedicated infrastructure (RPO is typically within 1 second), and on a Region failure you promote a secondary to recover. Multi-AZ (B) is single-Region HA, so it cannot protect against a whole-Region failure.

---

**Question 15.** What is the lightest way to implement daily automatic EBS snapshots with a retention policy?

A) Configure an AWS Backup plan and retention rule for EBS backups  
B) Data Lifecycle Manager (DLM)  
C) Define a snapshot resource in CloudFormation and deploy it daily  
D) EventBridge schedule + Lambda manually calling `CreateSnapshot`  

**Answer: B**  
Explanation: A trap question. AWS Backup (A) is also possible, but if the requirement is "EBS only, the lightest way," DLM is the direct answer, a dedicated lightweight tool that automates EBS snapshots, AMIs, and retention based on tags. AWS Backup is for integration across multiple services (RDS, EFS, DynamoDB).

---

**Question 16.** Which DR strategy keeps data replicating continuously to the recovery Region while application servers stay switched off until a disaster?

A) Backup and restore  
B) Warm standby  
C) Multi-site active/active  
D) Pilot light  

**Answer: D**  
Explanation: Pilot light keeps the data layer live and starts compute only during recovery. Warm standby already runs a scaled-down working copy, backup and restore has no live data layer, and active/active serves traffic from both Regions.

---

**Question 17.** How do you automatically replicate S3 objects to another Region?

A) S3 Lifecycle  
B) Snowball  
C) Cross-Region Replication (CRR)  
D) Storage Gateway  

**Answer: C**  
Explanation: CRR asynchronously and automatically replicates the objects in one bucket to a bucket in another Region (for Region-failure protection, lower latency, and regulatory requirements). Lifecycle (A) is storage class transition and expiration, not replication.

---

**Question 18.** In Route 53, which gives an Active/Passive setup (Primary normally, Secondary on failure)?

A) Weighted  
B) Failover (Primary + Secondary + Health Check)  
C) Latency  
D) Geolocation  

**Answer: B**  
Explanation: Failover routing attaches a health check to the Primary record and sends traffic to the Primary if it is healthy and to the Secondary if it is not, which is the classic Active/Passive. Weighted (A) is weighted distribution (A/B tests, canaries), and Latency (C) is nearest Region.

---

**Question 19.** What is the purpose of AWS Backup Vault Lock?

A) Preventing backup deletion (WORM, regulatory requirement)  
B) Encryption  
C) Cost reduction  
D) Compression  

**Answer: A**  
Explanation: Vault Lock applies a WORM (Write Once Read Many) policy to a backup vault so that backups cannot be deleted or changed during the retention period (defense against ransomware, insiders, and mistakes, and a regulatory requirement). As a side note, retaining S3 objects themselves is S3 Object Lock, while retaining backup resources is Vault Lock, so do not confuse the two.

---

**Question 20.** Instances behind an Application Load Balancer are marked unhealthy, but the Auto Scaling group does not replace them. What is missing?

A) A larger maximum size on the Auto Scaling group  
B) ELB health checks enabled on the Auto Scaling group  
C) Cross-zone load balancing on the load balancer  
D) A lifecycle hook for instance termination  

**Answer: B**  
Explanation: By default the group acts on EC2 status checks only. Enabling ELB health checks makes it replace instances that the load balancer finds unhealthy. The other settings do not change what counts as unhealthy.

---

**Question 21.** An operator ran a wrong DELETE on an RDS database twenty minutes ago. Automated backups are enabled. How is the data recovered?

A) Fail over the Multi-AZ deployment to the standby instance  
B) Promote a read replica that is fully caught up  
C) Reboot the instance with failover to roll back the transaction  
D) Restore to a new DB instance at a point in time just before the DELETE  

**Answer: D**  
Explanation: Point-in-time recovery creates a new instance at the chosen time. The Multi-AZ standby and an up-to-date replica have already applied the DELETE, and a reboot does not undo committed changes.

---

**Question 22.** A read-heavy DynamoDB application needs microsecond read latency for repeatedly requested items and can tolerate eventually consistent reads. What should be added?

A) A global secondary index on the table  
B) A higher provisioned read capacity  
C) DynamoDB Accelerator (DAX)  
D) DynamoDB Streams with a Lambda consumer  

**Answer: C**  
Explanation: DAX is an in-memory cache for DynamoDB that serves eventually consistent reads in microseconds. An index changes access patterns, more capacity reduces throttling rather than latency, and Streams capture changes.

---

### Domain 3: Deployment, Provisioning, and Automation (11 questions)

> 🔍 **Going deeper**: SSM components split into one-shot (Run), maintain (State), scheduled (Patch + MW), and connect (Session). The mechanism by which Session Manager replaces SSH is a perennial topic, and the key point is that **it opens no inbound ports at all**: the SSM Agent opens an outbound connection to the SSM endpoint and the session flows over it (authentication = IAM, auditing = CloudTrail/Logs, key management disappears). In a private subnet you need the ssm, ssmmessages, and ec2messages Interface Endpoints. And automatic remediation must be **idempotent**: as RFC 9110 defines, EventBridge and SQS deliver at-least-once so duplicates are possible, which means it is safe only if it is declarative ("ensure this state") rather than "append."

**Question 23.** How do you review changes before applying them in CloudFormation?

A) Use Drift Detection to compare actual resources against the template beforehand  
B) Isolate the change's impact by module with a Nested Stack  
C) Configure automatic rollback on failure with a Rollback Configuration  
D) Change Set  

**Answer: D**  
Explanation: A Change Set shows in advance, before applying, which resources a template change will actually add, modify, or delete. It is a safeguard that catches unintended deletions (for example, data loss caused by resource replacement) beforehand. Drift Detection (A) looks at the difference between actual resources and the template after the fact.

---

**Question 24.** How do you deploy the same IaC to multiple accounts/Regions in bulk?

A) Nested Stack  
B) StackSets  
C) Cross-Stack Reference  
D) Change Set  

**Answer: B**  
Explanation: StackSets deploys and manages one template across multiple accounts and multiple Regions at once (for example, applying the same security baseline across an entire organization). A Nested Stack (A) is modularization within one stack, and a Cross-Stack Reference (C) is referencing outputs between stacks.

---

**Question 25.** Which deployment offers zero downtime and instant rollback if there is a problem?

A) In-place  
B) All at once  
C) Blue/Green  
D) Rolling  

**Answer: C**  
Explanation: Blue/Green keeps the old environment (blue) while bringing up the new environment (green), switches traffic over, and rolls back instantly with a single switch back to blue if there is a problem. The traps are TTL delay if the switch is DNS-based, and schema compatibility if the DB is shared.

---

**Question 26.** How do you automatically apply OS patches to 100 EC2 instances on a monthly schedule with SSM?

A) Patch Manager + Maintenance Window  
B) Run Command manually  
C) State Manager only  
D) Automation only  

**Answer: A**  
Explanation: Patch Manager defines the patch baseline (approval delay by classification and severity), and the Maintenance Window runs the task on a recurring schedule such as "a specific time each month." Run Command (B) is one-shot immediate execution, so it has no recurrence.

---

**Question 27.** How do you connect to EC2 securely without SSH keys or port 22?

A) Bastion  
B) Session Manager  
C) VPN  
D) Direct Connect  

**Answer: B**  
Explanation: Session Manager opens a shell through the SSM Agent's outbound connection, so inbound ports can be zero, authorizes through IAM, and audits every session through CloudTrail. A Bastion (A) is one more thing to manage and expose, so the operational load is large.

---

**Question 28.** How do you automatically rotate a DB master password periodically with no downtime?

A) Parameter Store SecureString  
B) IAM  
C) KMS only  
D) Secrets Manager + Lambda Rotation  

**Answer: D**  
Explanation: Automatic rotation is a core feature of Secrets Manager (built-in for RDS, or Lambda rotation). Parameter Store SecureString (A) stores encrypted values but has no automatic rotation. "DB password rotation = Secrets Manager" is the reflex answer.

---

**Question 29.** How do you detect differences between a CloudFormation template and the actual resources?

A) Drift Detection  
B) Use a Change Set to preview the resource impact of the next change  
C) Trigger an automatic rollback with a Rollback Trigger when a threshold is exceeded  
D) Compare Nested Stack output values against actual resource IDs  

**Answer: A**  
Explanation: Drift Detection reports the difference (drift) when someone modified a resource outside the stack through the console or CLI so that the actual state no longer matches the template. It is the feature that exposes the diff between desired (template) and actual (real). A Change Set (B) is a preview of changes before applying.

---

**Question 30.** Developers without broad IAM permissions must deploy only approved infrastructure by themselves. What should be used?

A) StackSets with self-managed permissions  
B) A CloudFormation change set shared with the team  
C) AWS Service Catalog with a launch constraint  
D) An IAM user that has administrator access  

**Answer: C**  
Explanation: Service Catalog publishes approved products, and a launch constraint lets the product be provisioned with a role other than the user's own permissions. StackSets distributes stacks, a change set previews changes, and administrator access removes the control.

---

**Question 31.** How do you immediately run a one-time command on 100 EC2 instances?

A) Maintenance Window  
B) State Manager  
C) Patch Manager  
D) Run Command  

**Answer: D**  
Explanation: Run Command runs an immediate one-shot command on many instances. State Manager (B) continuously maintains a desired state (applied periodically), and Patch Manager (C) is patch-specific. "Immediate, one-shot" is Run Command.

---

**Question 32.** A team defines infrastructure with AWS CDK and wants to see what will change in the deployed stack before applying it. Which command fits?

A) `cdk diff`  
B) `cdk synth`  
C) `cdk bootstrap`  
D) `cdk destroy`  

**Answer: A**  
Explanation: `cdk diff` compares the synthesized template with the deployed stack. `synth` only produces the template, `bootstrap` prepares the account and Region, and `destroy` deletes stacks.

---

**Question 33.** A new ECS task definition cannot start: tasks keep stopping during deployment. The service should return to the last working version automatically. What should be enabled?

A) ECR image scanning on push  
B) The deployment circuit breaker with rollback  
C) Service Auto Scaling with target tracking  
D) A longer deregistration delay  

**Answer: B**  
Explanation: The circuit breaker detects that tasks of the new deployment fail to reach a steady state and, with rollback enabled, returns to the previous deployment. The other settings do not roll back.

---

### Domain 4: Security and Compliance (8 questions)

> 💡 **Related theory**: Security service wrong answers happen from not asking "what does it look at?": GuardDuty = behavior (logs), Inspector = vulnerabilities, Macie = data (S3), Security Hub = aggregation. Permissions are the AND intersection of SCP (ceiling), Permission Boundary (ceiling), and Identity (grant), and an explicit Deny beats all of them.

**Question 34.** How do you apply a permission guardrail to all accounts at the organization (Organizations) level?

A) SCP  
B) Permission Boundary  
C) IAM Policy  
D) Identity Center  

**Answer: A**  
Explanation: An SCP is a permission ceiling (guardrail) applied to OUs/accounts in Organizations. However, an SCP does not grant permissions, it only restricts; the actual permissions must be granted separately through each account's IAM policies. A Permission Boundary (B) works at the level of an individual IAM entity, so its scope is different.

---

**Question 35.** How do you individually set a ceiling on the maximum permissions an IAM role or user can have?

A) SCP  
B) Resource Policy  
C) Permission Boundary  
D) Session Policy  

**Answer: C**  
Explanation: A Permission Boundary defines the permission ceiling for a specific IAM entity (role/user). For example, it lets you delegate permissions to a developer while preventing the roles they create from ever exceeding administrator permissions. An SCP (A) works on a whole-account basis, so its granularity is different.

---

**Question 36.** How do you automatically detect PII (sensitive information) stored in S3?

A) Inspector  
B) Macie  
C) GuardDuty  
D) Security Hub  

**Answer: B**  
Explanation: Macie scans the contents of S3 objects with ML to find where PII such as national ID numbers and card numbers is located and whether it is exposed. Inspector (A) is software vulnerabilities and GuardDuty (C) is behavior-based threats, so neither looks at data contents. "S3 data contents = Macie."

---

**Question 37.** How do you scan EC2, ECR images, and Lambda for known vulnerabilities (CVEs)?

A) Macie  
B) GuardDuty  
C) Detective  
D) Inspector  

**Answer: D**  
Explanation: Inspector compares the software packages of EC2, container images, and Lambda against the CVE database to find unpatched vulnerabilities. "Vulnerability scanning = Inspector" is the reflex answer.

---

**Question 38.** How do you detect in-progress threats by analyzing VPC Flow Logs, DNS, and CloudTrail?

A) Macie  
B) Inspector  
C) GuardDuty  
D) Config  

**Answer: C**  
Explanation: GuardDuty correlates these three log streams to detect in-progress threats such as communication with malicious IPs, abnormal API patterns, and credential theft. It is a service that looks at behavior (logs), so it catches "the attack happening now."

---

**Question 39.** How do you collect findings from multiple security services in one place and score them against standards (CIS, PCI)?

A) Security Hub  
B) Config  
C) GuardDuty  
D) Detective  

**Answer: A**  
Explanation: Security Hub aggregates the findings from GuardDuty, Inspector, Macie, and Config and assigns compliance scores against security standards such as CIS, PCI-DSS, and NIST. The key is the "consolidated dashboard," not individual detection.

---

**Question 40.** How do you automatically detect IAM and resource access that is unintentionally exposed externally (other accounts or the public)?

A) Trusted Advisor  
B) GuardDuty  
C) Config  
D) IAM Access Analyzer  

**Answer: D**  
Explanation: IAM Access Analyzer analyzes resource policies (S3, roles, KMS) with automated reasoning (formal logic) to find access paths exposed externally. GuardDuty (B) is behavioral threats, so it is a different kind of thing.

---

**Question 41.** A public certificate on a load balancer was issued by ACM. What lets ACM keep renewing it without manual work?

A) Importing the certificate into ACM again each year  
B) DNS validation, with the validation CNAME record left in place  
C) Email validation approved once when it was requested  
D) Storing the private key in Parameter Store  

**Answer: B**  
Explanation: With DNS validation ACM can revalidate and renew as long as the CNAME record remains and the certificate is in use. Imported certificates are not renewed, and email validation needs action again.

---

### Domain 5: Networking and Content Delivery (9 questions)

> ⚠️ **Pitfall**: Networking wrong answers cluster around confusing SG/NACL stateful/stateless and around Endpoint types. Packets are inspected in the order IGW → Route → NACL → SG, the NACL is stateless so you must explicitly allow outbound ephemeral ports (1024-65535), and the free Gateway Endpoint is for S3/DDB only.

**Question 42.** What is a characteristic of a Security Group?

A) Supports Deny rules  
B) Subnet-level  
C) Stateful (responses automatically allowed)  
D) Stateless  

**Answer: C**  
Explanation: An SG is stateful, so it uses a connection tracking table to automatically allow the responses to outbound connections. That is why you only need to write inbound rules, it supports only allow rules (no deny), and it applies at the instance (ENI) level, not the subnet.

---

**Question 43.** Which option gives free private connectivity to S3 and DynamoDB only?

A) Gateway Endpoint  
B) Interface Endpoint  
C) PrivateLink  
D) NAT Gateway  

**Answer: A**  
Explanation: A Gateway Endpoint is dedicated to S3 and DynamoDB and is free; it sends traffic straight into AWS through a route table entry. Interface Endpoints/PrivateLink (B, C) support most services but charge per hour plus per GB.

---

**Question 44.** How do you statically analyze the network path between two resources without actual traffic?

A) VPC Flow Logs  
B) Network Access Analyzer  
C) Traffic Mirroring  
D) Reachability Analyzer  

**Answer: D**  
Explanation: Reachability Analyzer statically analyzes the configuration of SGs, NACLs, routes, and so on, and reports whether the destination is reachable and where it is blocked (no actual packets needed). VPC Flow Logs (A) are a record after actual traffic has occurred.

---

**Question 45.** How do you accelerate UDP game traffic globally?

A) CloudFront  
B) Global Accelerator  
C) Route 53  
D) ALB  

**Answer: B**  
Explanation: CloudFront is dedicated to HTTP/S caching, so it cannot handle UDP. Global Accelerator accelerates TCP and UDP over the AWS private backbone and provides static Anycast IPs. "UDP / non-HTTP global acceleration = Global Accelerator."

---

**Question 46.** What is the current standard for blocking direct S3 access in CloudFront?

A) Bucket Policy only  
B) Signed URL only  
C) OAI (legacy)  
D) OAC (Origin Access Control)  

**Answer: D**  
Explanation: OAC is the standard that replaced OAI in 2022, is based on SigV4 signing, and supports even KMS-encrypted objects. You keep S3 private and force access through CloudFront only via OAC. OAI is classified as legacy.

---

**Question 47.** How do you connect many VPCs in a hub-and-spoke topology?

A) Transit Gateway  
B) VPC Peering  
C) Direct Connect  
D) VPN  

**Answer: A**  
Explanation: VPC Peering is 1:1 and not transitive (even with A↔B and B↔C, A↔C is not possible). Transit Gateway connects many VPCs, VPNs, and DX through a central hub and manages N:N. At multi-VPC scale, TGW is the standard.

---

**Question 48.** How do you route users to the nearest (lowest-latency) Region?

A) Simple  
B) Weighted  
C) Latency-based Routing  
D) Failover  

**Answer: C**  
Explanation: Latency-based Routing sends users to the fastest Region based on measured latency from the user to each Region. Do not confuse it with Geolocation (which country/continent); Latency is based on "lowest measured latency."

---

**Question 49.** What is a limitation of VPC Flow Logs?

A) They fully capture every packet including payloads, so the cost is high  
B) They record only metadata of allowed/rejected traffic, not packet payloads  
C) They have no real-time stream and are aggregated only in 24-hour batches  
D) They support only IPv4 and cannot record IPv6 ENI traffic  

**Answer: B**  
Explanation: VPC Flow Logs keep only metadata such as the 5-tuple (source and destination IP/port, protocol) and the allow/reject outcome, not the actual packet contents (payload). If you need to see the payload, use Traffic Mirroring. "What communicated" is Flow Logs, and "what was exchanged" is Mirroring.

---

**Question 50.** What is commonly used as a backup connection for Direct Connect?

A) Another DX  
B) TGW  
C) NAT  
D) Site-to-Site VPN  

**Answer: D**  
Explanation: DX is a dedicated line and so is stable, but with a single circuit it goes down when it fails. You keep an inexpensive, quick-to-set-up Site-to-Site VPN as a backup so traffic automatically routes around a DX failure (DX in normal times). Another DX (A) is expensive and takes a long time to build.

---

## 📊 Scoring and Weakness Analysis

> 💡 **Related theory**: Read per-domain accuracy together with the weighting: a miss in a 22% domain costs more than a miss in a 16% domain. Prioritize weaknesses by "number missed x weighting."

### Per-Domain Accuracy Record

| Domain | Questions | Correct | Accuracy | Weight |
|--------|---------|---------|--------|------|
| Domain 1 (Monitoring, Performance) | 11 | __/11 | __ % | 22% |
| Domain 2 (Reliability, Business Continuity) | 11 | __/11 | __ % | 22% |
| Domain 3 (Deployment, Automation) | 11 | __/11 | __ % | 22% |
| Domain 4 (Security, Compliance) | 8 | __/8 | __ % | 16% |
| Domain 5 (Networking, Content Delivery) | 9 | __/9 | __ % | 18% |
| **Total** | **50** | **__/50** | **__ %** | 100% |

### Diagnosis by Score Band

| Accuracy | Diagnosis | Prescription |
|--------|------|------|
| ≥ 90% | Solid pass range | Time management + review only the trap questions |
| 80-89% | Passing line | Re-read the day.md files of your weak domains |
| 70-79% | At risk | Focus on 2 weak domains + extra questions |
| < 70% | Insufficient | Quickly re-read the key points of weeks 1 to 12 |

### Self-Diagnosis by Type of Wrong Answer

Classify missed questions into the three types below and the nature of your weakness becomes visible:

| Wrong-answer type | Symptom | Prescription |
|-----------|------|------|
| **Service confusion** | Swapping two similar ones (CloudTrail/Config, etc.) | Organize the confusing pairs in a table and memorize the "reason" for the difference |
| **Missed qualifier** | Ignoring a condition like "MOST cost-effective" | The habit of reading the question to the end and underlining qualifiers |
| **Trap option** | Choosing an option that "works but is not the best" | Re-evaluate every option not as "is it possible" but as "is it the most suitable" |

![Wrong answers split into service confusion, missed qualifiers and trap options, each with its own remedy](/diagrams/en/soa-c02-w12-d4-wrong-answer-types.svg)

### Prescriptions by Weak Domain

- **Weak in Domain 1** → Re-read Weeks 2, 3, 4, and 11 plus this week's Day 1: the data-model differences among CloudWatch, CloudTrail, and Config, and how to find the performance ceiling
- **Weak in Domain 2** → Week 10 and Day 2: Multi-AZ versus read replicas, Aurora Global Database, and the RTO/RPO positions of the 4 DR strategies
- **Weak in Domain 3** → Weeks 5, 6, 7 and Day 2: CloudFormation, CDK, Terraform, deployment strategies, and Systems Manager
- **Weak in Domain 4** → Weeks 1 and 9 and Day 3: the IAM decision order (explicit deny wins) and what each security service looks at
- **Weak in Domain 5** → Week 8, Week 12 Day 1, and Day 3: packet inspection order, stateful versus stateless, endpoint types, and CloudFront

---

## 📌 Today's Summary

1. Read a mock exam not by the score but by the **pattern of wrong answers**, classified into three types: service confusion / missed qualifier / trap option
2. Prioritize weaknesses by "number missed x domain weighting"; Domains 1 to 3 at 22% each outweigh Domain 4 at 16%
3. The most frequent confusion pairs: **CloudTrail (actions) / Config (state)**, **SG (stateful) / NACL (stateless)**, **Multi-AZ (synchronous) / Read Replica (asynchronous)**, **Gateway endpoint (S3, DynamoDB) / interface endpoint**
4. Scenario qualifiers ("MOST cost-effective", "LEAST operational overhead", "automatically") are clues to the answer, so read the question to the end
5. Tomorrow (Day 5), adjust your condition with the D-Day checklist + a short 20-question mock exam
