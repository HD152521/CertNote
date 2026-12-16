# Day 5 - Week 11 Review: Find the Ceiling Before You Pay to Raise It

Week 11 looked like four separate topics: right sizing and placement on Day 1, EBS and S3 on Day 2, shared file systems on Day 3, and databases and caches on Day 4. They are one habit applied four times. A performance complaint arrives, you find **which limit is actually being hit**, and only then do you choose the change that raises that limit. Adding capacity to a resource that is not the bottleneck costs money and changes nothing. This review puts the four days into one decision flow and then tests it with 12 scenario questions. Cost appears only briefly, because SOA-C03 no longer treats cost and billing analysis as a task, although the services still show up as options.

## One Sentence per Day

| Day | Area | One sentence |
|-----|------|--------------|
| Day 1 | Compute | Compute Optimizer finds the right size; placement groups, ENA, and EFA decide how instances talk to each other |
| Day 2 | EBS and S3 | A volume and its instance each have a ceiling; S3 scales per partitioned prefix |
| Day 3 | Shared storage | Pick by protocol and workload, then tune the lever that service exposes |
| Day 4 | Databases and caches | Find the wait (or the hot key) before choosing capacity, replicas, or a cache |

## Symptom to Evidence to Action

| Symptom | Evidence to read | Likely action |
|---------|------------------|---------------|
| Instance always nearly idle or saturated | Compute Optimizer finding (memory needs the CloudWatch agent) | Change type or family |
| T instance slows every afternoon | CPU credit metrics | Move to a fixed-performance family |
| Volume latency with a high queue | `VolumeQueueLength`, `Volume...ExceededCheck`, `InstanceEBS...ExceededCheck` | Raise volume IOPS or throughput, or change the instance |
| gp2 fast in the morning, slow later | `BurstBalance` | Change to gp3 with `modify-volume` |
| First reads slow after a snapshot restore | New volume from a snapshot | Fast snapshot restore or a provisioned initialization rate |
| S3 `503 Slow Down` on a suddenly busy prefix | Request metrics | Backoff and retry, spread across prefixes |
| Large uploads from far away are slow | Upload distance and size | Multipart upload, Transfer Acceleration |
| Small EFS file system slows mid-job | `BurstCreditBalance`, `PermittedThroughput` | Elastic throughput |
| EFS mount hangs | Security groups | Allow TCP 2049 to the mount target |
| RDS slow at peak | Database Insights: DB load by wait and SQL | Tune SQL, scale class, RDS Proxy, or replicas as the wait dictates |
| DynamoDB throttles below provisioned capacity | Key range throttle events, Contributor Insights | Fix the hot key, or cache the reads |
| Cache evictions and falling hit rate | `Evictions`, memory, `CacheHitRate` | Scale up or add shards, review TTLs |

> 💡 **Related theory**: This is the USE method in operator form (utilization, saturation, errors). Utilization alone misleads: a volume can look comfortable while the instance behind it is saturated, and host CPU can look low while the single Redis engine thread is full. Always look for the metric that shows **waiting or rejection**.

## Two Ceilings, Two Owners

The pattern that repeats all week is that a limit can belong to a different component from the one you are looking at. EBS volume limits and instance EBS limits are separate. An EFS file system has both a throughput mode and an I/O limit. A DynamoDB table has provisioned capacity and a per-partition limit of 3,000 read units and 1,000 write units per second. A Valkey or Redis OSS node has host CPU and a single engine thread (`EngineCPUUtilization`). In each case the wrong fix is the one that raises the visible number while the hidden limit stays where it is.

![Side-by-side diagram of the visible limit and the separate hidden limit for each service](/diagrams/en/soa-c02-w11-hidden-limits.svg)

Instance placement is the same kind of question. A **cluster** placement group lowers latency between nodes within one AZ, **partition** separates racks for distributed stores, and **spread** keeps a few critical instances on distinct hardware. **EFA** is for HPC and ML communication, **ENA** for general enhanced networking.

## Shared Storage and Data Services at a Glance

| Need | Choose |
|------|--------|
| Linux shared files that grow on demand | EFS |
| SMB, NTFS, Active Directory | FSx for Windows File Server |
| HPC and ML over S3 data at high speed | FSx for Lustre |
| File-system access to data that stays in an S3 bucket | S3 Files (the bucket needs versioning) |
| Connection storms against RDS | RDS Proxy |
| Read-heavy SQL | Read replicas (mind `ReplicaLag`) |
| Microsecond, eventually consistent DynamoDB reads | DAX |
| SQL results and sessions | ElastiCache |

RDS Performance Insights reached end of life on July 31, 2026; the tool to name now is **CloudWatch Database Insights**.

## Cost in Brief

| Question | Service |
|------|------|
| Where did the money go? | Cost Explorer (activate cost allocation tags) |
| Warn or act when spend crosses a threshold | AWS Budgets (actions can apply IAM or SCP policies, or stop EC2 and RDS) |
| Unusual spend without fixed thresholds | Cost Anomaly Detection |
| Commit to steady usage | Savings Plans or Reserved Instances |
| Interruptible work | Spot (two-minute notice) |

The order still matters: right size first, then commit to the baseline, then use Spot for the interruptible part.

## Wrap-Up

On the exam, read the scenario for the evidence it gives you. A metric named in the question usually identifies the ceiling, and the right choice is the one that raises exactly that ceiling with the least operational work.

---

## 📝 Scenario Practice Questions (Week 11 Comprehensive, 12 Questions)

**Question 1.** An operator must find over-provisioned instances across 200 EC2 instances, including ones that are short of memory. What should be done first and then used?

A) Turn on EC2 detailed monitoring, then compare CPU graphs on a dashboard by hand  
B) Activate cost allocation tags, then treat the most expensive instances as over-provisioned  
C) Create a Config Rule for allowed instance types, then list the noncompliant instances  
D) Install the CloudWatch agent for memory metrics, then use Compute Optimizer recommendations  

**Answer: D**  
Explanation: Compute Optimizer analyzes metric history and recommends types per instance, but memory is not an EC2 standard metric, so the agent is needed for an accurate judgement. Dashboards are manual, spend does not show utilization, and a Config Rule only checks configuration.

---

**Question 2.** Tightly coupled HPC nodes exchange many MPI messages and need the lowest latency between instances. Which combination fits?

A) A spread placement group across three Availability Zones with ENA on each instance  
B) A cluster placement group in one Availability Zone with EFA on supported instances  
C) A partition placement group with one instance per partition and S3 Transfer Acceleration  
D) Instances in different Regions joined by a transit gateway peering connection  

**Answer: B**  
Explanation: A cluster placement group packs instances close together, and EFA provides OS-bypass for MPI and NCCL traffic, which cannot cross Availability Zones. Spread and partition placement favor fault isolation, not proximity, and cross-Region paths add latency.

---

**Question 3.** An application shows high write latency. `VolumeIOPSExceededCheck` on the io2 volume is 0 and `InstanceEBSIOPSExceededCheck` is 1. What is the fix?

A) Move to an instance type or size with higher EBS IOPS limits  
B) Raise the provisioned IOPS of the io2 volume to its maximum  
C) Convert the volume to st1 to gain more sequential throughput  
D) Enable fast snapshot restore for the volume's latest snapshot  

**Answer: A**  
Explanation: The checks show that the instance, not the volume, is the ceiling. More volume IOPS would only add cost, st1 is a throughput-oriented HDD, and fast snapshot restore addresses initialization of new volumes.

---

**Question 4.** A 100 GiB gp2 volume slows sharply a few hours into each business day while `BurstBalance` falls toward zero. What should the operator do?

A) Take a snapshot each morning and restore it to refill the burst credits  
B) Raise the EBS-optimized bandwidth by stopping and starting the instance  
C) Modify the volume to gp3 and provision the IOPS the workload needs  
D) Move the volume to another Availability Zone with a copied snapshot  

**Answer: C**  
Explanation: A small gp2 volume has a low baseline and depends on I/O credits. gp3 has a 3,000 IOPS baseline without credits, can provision more independently of size, and can be changed online with `modify-volume`. The other actions do not remove the credit model.

---

**Question 5.** A new job sends a very high GET rate to a prefix that had little traffic, and some requests return `503 Slow Down`. What is the most appropriate response?

A) Enable S3 Transfer Acceleration on the bucket to raise its request limit  
B) Retry with exponential backoff and spread requests across more prefixes  
C) Move the objects to S3 Standard-IA so that reads are distributed  
D) Delete and recreate the bucket so that new partitions are assigned  

**Answer: B**  
Explanation: S3 scales per partitioned prefix and does so gradually, so backoff handles the transient and spreading keys lets partitions work in parallel. Acceleration addresses network distance, storage class does not change request limits, and recreating the bucket does not help.

---

**Question 6.** Several Windows servers need a managed shared folder with SMB, NTFS permissions, and Active Directory integration. Which service fits?

A) Amazon EFS with a lifecycle policy to Infrequent Access  
B) An io2 volume attached to all servers with EBS Multi-Attach  
C) An S3 Files file system mounted from each Windows server  
D) Amazon FSx for Windows File Server  

**Answer: D**  
Explanation: SMB, NTFS, and Active Directory point to FSx for Windows File Server. EFS and S3 Files are NFS file systems for Linux-style clients, and Multi-Attach gives shared block access that needs a cluster-aware file system.

---

**Question 7.** A small EFS file system in Bursting mode slows badly during a nightly job and `BurstCreditBalance` reaches zero. What should be changed?

A) The performance mode to Max I/O for more throughput  
B) All files to the Archive storage class to save credits  
C) The throughput mode to Elastic  
D) The number of mount targets per Availability Zone  

**Answer: C**  
Explanation: In Bursting mode the baseline grows with stored data, so a small file system runs out of credits. Elastic throughput scales with the workload. Max I/O does not add throughput, archived data lowers the baseline, and mount targets provide network access only.

---

**Question 8.** A team wants EC2 tools that only understand files to work on data in an S3 bucket, while other applications keep using the S3 API, with no copy pipeline to maintain. Which approach fits?

A) Mount the bucket with S3 Files after enabling versioning on it  
B) Copy the data to EBS each morning and copy results back at night  
C) Create an EFS file system and run DataSync hourly in both directions  
D) Serve the bucket through CloudFront and mount the distribution  

**Answer: A**  
Explanation: S3 Files presents the bucket as a file system while the data stays in S3 and synchronizes changes both ways; it requires versioning. The copy approaches create a second data set to reconcile, and CloudFront is not a file system.

---

**Question 9.** Lambda functions open thousands of short connections to an RDS database during spikes, and connections run out while CPU is moderate. What is the best fix?

A) Put RDS Proxy between the functions and the database  
B) Add read replicas and send all writes to them as well  
C) Turn on storage autoscaling with a higher maximum  
D) Switch Database Insights from Standard to Advanced mode  

**Answer: A**  
Explanation: RDS Proxy pools and reuses connections, which absorbs connection storms. Replicas cannot accept writes, storage does not change connection limits, and Database Insights only observes.

---

**Question 10.** A provisioned DynamoDB table throttles writes although total consumption is well below provisioned capacity, and `WriteKeyRangeThroughputThrottleEvents` is elevated. What is the cause?

A) The table's provisioned write capacity is too low in total  
B) The account-level throughput quota for the Region is exhausted  
C) A hot partition key is exceeding the per-partition limit  
D) Auto scaling has not yet raised the read capacity of the table  

**Answer: C**  
Explanation: Key range throttle events mean that a single partition reached its limit, 1,000 write units per second. Total capacity does not help when traffic concentrates on one key; spread the writes across more key values and use Contributor Insights to find the key.

---

**Question 11.** A Redis OSS node on a large instance responds slowly, host `CPUUtilization` is about 15 percent, and commands queue. Which metric should the operator check?

A) `SwapUsage` on the database behind the cache  
B) `FreeStorageSpace` of the cache subnet group  
C) `4xxErrorRate` of the application's CloudFront distribution  
D) `EngineCPUUtilization` of the node  

**Answer: D**  
Explanation: The engine executes commands on a single thread, so one core can be saturated while the host average stays low. Replicas offload reads and shards spread writes. The other metrics do not measure the engine thread.

---

**Question 12.** A company wants an alert when actual monthly spend crosses a threshold and an automatic restriction applied to developer roles at that point. What should be used?

A) Cost Anomaly Detection with an SNS subscription  
B) AWS Budgets with a budget action that applies an IAM policy  
C) Cost Explorer reports reviewed by an operator each day  
D) A Compute Savings Plan that caps the hourly spend  

**Answer: B**  
Explanation: Budgets can alert at thresholds and run actions such as applying an IAM policy or SCP or stopping EC2 and RDS instances. Anomaly Detection only detects and alerts, Cost Explorer only analyzes, and a Savings Plan is a discount commitment, not a cap.

---

## 📌 Today's Summary

1. Find the limit that is being hit before changing anything; volume and instance, table and partition, host and engine thread are separate limits
2. EBS: queue length and latency show pressure, the exceeded checks show where, `BurstBalance` explains gp2
3. S3: scales per partitioned prefix; use backoff, multipart, and Transfer Acceleration for the matching problem
4. Shared storage: choose by protocol (NFS, SMB, Lustre, S3 Files), then tune throughput mode or capacity
5. Databases and caches: Database Insights for waits, throttle metrics for hot keys, evictions and hit rate for caches
