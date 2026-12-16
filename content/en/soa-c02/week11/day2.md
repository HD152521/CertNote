# Day 2 - EBS and S3 Performance: Finding the Real Ceiling Before Buying More

"The application is slow and the disk looks busy." Most storage tickets start with a sentence like that, and most bad fixes start right after it: someone makes the volume bigger, or upgrades the instance, or retries harder. Storage performance has more than one ceiling, and you only move the needle by raising the one you are actually hitting. A volume has its own IOPS and throughput limits, the instance it is attached to has separate limits, and S3 has request-rate behavior that has nothing to do with either. This article walks through how to read the evidence for each, which is what Skill 1.3 of CloudOps Engineer (SOA-C03) asks of you.

## Two Numbers Per Volume, and a Third One Above It

Every EBS volume is described by **IOPS** (how many I/O operations per second) and **throughput** (how many MiB per second). Small random I/O, such as an OLTP database, runs out of IOPS first. Large sequential I/O, such as log processing or backups, runs out of throughput first. Knowing which pattern the workload has tells you which number to look at.

| Volume type | Baseline and ceiling | Typical use |
|------------|----------------------|-------------|
| **gp3** | 3,000 IOPS and 125 MiB/s included at any size; provisionable up to 80,000 IOPS and 2,000 MiB/s; up to 64 TiB | Default for most workloads, boot volumes |
| **gp2** | 3 IOPS per GiB (100 to 16,000), bursts to 3,000 IOPS below 1 TiB; up to 16 TiB | Legacy; migrate to gp3 |
| **io2 (Block Express)** | Up to 256,000 IOPS and 4,000 MiB/s; average latency under 500 microseconds for 16 KiB I/O | Latency-sensitive databases |
| **st1 / sc1** | HDD, throughput-oriented | Large sequential or cold data |

Two details in that table drive exam questions. First, gp3 does **not** burst: it delivers what you provision, indefinitely, and you raise IOPS or throughput without adding capacity (up to 500 IOPS per GiB, and 0.25 MiB/s per provisioned IOPS). Second, gp2 ties performance to size and lives on **I/O credits**. A 100 GiB gp2 volume has a baseline of 300 IOPS and can burst to 3,000 only while credits last. The classic symptom is "fast in the morning, crawling in the afternoon", and the evidence is the `BurstBalance` metric falling to zero.

The third number is above the volume: **the instance has its own EBS limits**. You can provision 40,000 IOPS on a volume and attach it to an instance that can only push a fraction of that. The volume looks underused while the application waits. Check the instance's EBS bandwidth and IOPS specification, not just the volume's.

## Reading the Metrics: Which Ceiling Are You Hitting?

EBS publishes volume metrics to CloudWatch at 1-minute intervals at no charge. The useful ones, with the question each answers:

| Metric | Question it answers |
|--------|--------------------|
| `VolumeReadOps` / `VolumeWriteOps` | How many IOPS are we actually driving? (Sum divided by the period in seconds) |
| `VolumeReadBytes` / `VolumeWriteBytes` | How much throughput? |
| `VolumeQueueLength` | How many requests are waiting? |
| `VolumeAvgReadLatency` / `VolumeAvgWriteLatency` | How long does an operation take? (Nitro instances) |
| `VolumeIOPSExceededCheck` / `VolumeThroughputExceededCheck` | Did the application keep asking for more than the **volume** provides? (0 or 1) |
| `InstanceEBSIOPSExceededCheck` / `InstanceEBSThroughputExceededCheck` (`AWS/EC2`) | Did it ask for more than the **instance** provides? |
| `BurstBalance` | How many credits are left (gp2, st1, sc1)? |
| `VolumeStalledIOCheck` | Is the volume failing to complete I/O? |

`VolumeQueueLength` is the one people misread. A queue is not bad by itself; it is pressure. A sustained high queue together with rising latency means requests are arriving faster than something can serve them. The "exceeded check" metrics then tell you **where**: volume or instance. If the volume check is 1, provision more IOPS or throughput on the volume. If the instance check is 1, move to an instance with more EBS bandwidth; changing the volume does nothing.

```
High latency + high VolumeQueueLength
   │
   ├─ VolumeIOPSExceededCheck / ThroughputExceededCheck = 1  → raise volume IOPS or throughput
   ├─ InstanceEBS...ExceededCheck = 1                        → bigger or EBS-faster instance
   ├─ gp2 and BurstBalance near 0                            → move to gp3
   └─ none of the above                                      → check the app: I/O size, file system, initialization
```

![Diagram of finding the EBS limit by volume check, instance check and burst balance when latency and queue are high](/diagrams/en/soa-c02-w11-ebs-limit.svg)

## Fixing Without Downtime: Elastic Volumes

EBS lets you change size, type, IOPS and throughput while the volume stays attached and in use.

```bash
# gp2 to gp3 with explicit performance
aws ec2 modify-volume --volume-id vol-0123456789abcdef0 \
  --volume-type gp3 --iops 6000 --throughput 500

# Watch the modification: modifying -> optimizing -> completed
aws ec2 describe-volumes-modifications --volume-ids vol-0123456789abcdef0
```

Three operational facts matter here. A volume can be modified **up to four times in a rolling 24-hour period**, and the previous change must be `completed` first. You can only **increase** size; to shrink, create a smaller volume and copy the data. And after growing a volume you still have to **extend the partition and file system** inside the OS, which is why "I resized the volume but `df` shows the old size" is a familiar ticket.

## The First-Read Penalty of Snapshot Restores

A volume created from a snapshot is usable immediately, but its blocks are downloaded from S3 as they are touched, so early reads are slow. This hurts during a restore or a scale-out from an AMI, exactly when you want speed. There are three remedies: **fast snapshot restore (FSR)**, which makes volumes fully initialized at creation in the Availability Zones where you enable it; a **provisioned rate for volume initialization** (100 to 300 MiB/s) that you specify when creating the volume, so completion time is predictable; or reading every block yourself with `fio` or `dd`.

## S3 Performance: Request Rate, Big Objects, and Distance

S3 does not have volumes to provision. It scales on its own, and your job is to use it in a shape that lets it scale. S3 supports at least **3,500 PUT/COPY/POST/DELETE** and, in the current documentation, **11,000 GET/HEAD** requests per second per partitioned prefix (older material quotes 5,500 for reads). Scaling is gradual, so a sudden jump in traffic to a new prefix can return **503 Slow Down** while S3 catches up. The answers are retries with exponential backoff (the AWS SDKs do this), and spreading keys across several prefixes so S3 can partition them in parallel. A prefix is just the leading characters of the key; creating folder-like paths alone does not raise the limit if all requests still hit one prefix.

| Problem | Technique |
|---------|----------|
| Uploading large objects is slow or fails halfway | **Multipart upload**: recommended from about 100 MB; parts of 5 MiB to 5 GiB, up to 10,000 parts; only failed parts are retried |
| Downloading large objects is slow | **Byte-range fetches** in parallel |
| Users far from the bucket's Region upload slowly | **S3 Transfer Acceleration**, which enters AWS at a CloudFront edge location |
| Same objects read repeatedly worldwide | **CloudFront** in front of the bucket |
| Very low latency for hot data in one AZ | **S3 Express One Zone** (directory buckets) |

Transfer Acceleration is a bucket setting with a separate endpoint, `bucketname.s3-accelerate.amazonaws.com`, and the bucket name must be DNS-compliant with **no periods**.

```bash
aws s3api put-bucket-accelerate-configuration --bucket my-upload-bucket \
  --accelerate-configuration Status=Enabled
aws configure set default.s3.use_accelerate_endpoint true
```

Do not mix up Transfer Acceleration and CloudFront: acceleration is about the **path to the bucket** (mostly uploads and large transfers over long distances), while CloudFront is about **not going back to the bucket** because a copy is already at the edge.

Multipart upload has a housekeeping trap. Parts of an upload that never completes stay stored, and you are billed for them. A lifecycle rule with `AbortIncompleteMultipartUpload` removes them.

```json
{"Rules":[{"ID":"abort-mpu","Status":"Enabled","Filter":{},
  "AbortIncompleteMultipartUpload":{"DaysAfterInitiation":7}}]}
```

To see what S3 is doing, the free daily storage metrics are not enough. Enable **CloudWatch request metrics** (billed like custom metrics), optionally filtered by prefix, to get 1-minute request counts, errors and latency. For per-request detail, use server access logs and query them with Athena.

## A Worked Diagnosis

A ticket says: "The order database has been slow since this morning's traffic increase." The volume is gp3 at the default 3,000 IOPS and 125 MiB/s. Work through it in order.

1. **Measure what is being driven.** Sum `VolumeReadOps` and `VolumeWriteOps` over one minute and divide by 60. Do the same with the byte metrics for throughput. An average over five minutes can hide a burst, so use the 1-minute period.
2. **Look for waiting.** Check `VolumeQueueLength` and the average latency metrics against the same graph from a normal day. A baseline is what makes "high" meaningful.
3. **Locate the ceiling.** If `VolumeIOPSExceededCheck` is 1 and the instance check is 0, the volume is the limit.
4. **Change one thing.** Raise IOPS with `modify-volume`, then watch the same graphs again. If latency does not improve, the bottleneck was elsewhere, for example in a query that suddenly reads far more data.

On instance types that do not expose the newer latency metrics, you can calculate average latency yourself with CloudWatch metric math: total time divided by operations, multiplied by 1,000 for milliseconds. `TotalReadTime / ReadOps` gives the read side.

```bash
aws cloudwatch get-metric-statistics --namespace AWS/EBS \
  --metric-name VolumeQueueLength --dimensions Name=VolumeId,Value=vol-0123456789abcdef0 \
  --start-time 2026-12-01T00:00:00Z --end-time 2026-12-01T03:00:00Z \
  --period 60 --statistics Average Maximum
```

The I/O **size** matters too. A workload that switches from small random reads to large scans can stay well under its IOPS limit while hitting the throughput limit, so always read the two pairs of metrics together. Turn the findings into alarms (queue length, exceeded checks, burst balance) so that the next occurrence pages someone before users do.

> ⚠️ **Pitfall**: A volume that is "within its provisioned IOPS" is not proof that storage is fine. The instance limit and the throughput limit are separate, and either one can be the cap while the IOPS graph looks comfortable.

## Summary

Storage tuning is the discipline of identifying the ceiling before paying to raise it. For EBS, separate volume limits from instance limits, and let the exceeded-check metrics, queue length and burst balance tell you which one it is. For S3, the levers are request distribution, parallelism and distance.

Tomorrow we move from block and object storage to shared file systems: EFS, FSx and S3 Files.

---

## 📝 Practice Questions

**Question 1.** A database on a 100 GiB gp2 volume performs well after a quiet night but slows sharply a few hours into the business day. `BurstBalance` drops toward zero at the same time. What should the operator do?

A) Enable EBS encryption to reduce the number of I/O operations the instance issues

B) Change the volume to gp3 and provision the IOPS the workload needs

C) Take a snapshot each morning and restore it to refill the credit bucket

D) Move the volume to a different Availability Zone

**Answer: B**

Explanation: A 100 GiB gp2 volume has a baseline of only 300 IOPS and bursts to 3,000 on I/O credits. When the credits run out it falls back to the baseline, which is exactly the pattern described. gp3 has a 3,000 IOPS baseline with no credit system, can provision more independently of size, and can be applied with `modify-volume` while the volume is in use. Restoring snapshots or changing AZ does not address the credit model.

---

**Question 2.** An application on an EC2 instance shows high write latency. `VolumeIOPSExceededCheck` on its io2 volume is 0, but `InstanceEBSIOPSExceededCheck` is consistently 1. What is the fix?

A) Increase the provisioned IOPS on the io2 volume to the maximum the volume type allows

B) Convert the io2 volume to st1

C) Enable fast snapshot restore on the volume's snapshots

D) Move to an instance size or type with higher EBS IOPS limits

**Answer: D**

Explanation: The two checks tell you where the ceiling is. The volume is not being exceeded, but the application is driving more IOPS than the instance can deliver. Raising volume IOPS would only increase cost. st1 is a throughput-oriented HDD type, and fast snapshot restore addresses initialization of new volumes.

---

**Question 3.** An operator grew a root volume from 50 GiB to 200 GiB with `modify-volume`, the modification completed, but `df` on the Linux instance still reports 50 GiB. What is missing?

A) Extending the partition and the file system inside the operating system

B) Stopping and starting the instance so that EBS can attach the new capacity

C) Creating a snapshot and a new volume

D) Waiting 24 hours for the change to apply

**Answer: A**

Explanation: Elastic Volumes changes the block device, not the partition table or file system on it. After the size change takes effect, the operator has to extend the partition and then the file system. No stop/start or new volume is required.

---

**Question 4.** A nightly scale-out launches instances from an AMI, and for the first several minutes each new instance has very slow disk reads. Which option makes the volumes deliver full performance as soon as they are created?

A) Increase the gp3 throughput on the running instances after launch

B) Enable S3 Transfer Acceleration on the snapshot

C) Enable fast snapshot restore for the AMI's snapshots in the Availability Zones used

D) Turn on EBS Multi-Attach

**Answer: C**

Explanation: Volumes created from snapshots load blocks from S3 on first access. With fast snapshot restore enabled for a snapshot in an AZ, volumes created there are fully initialized at creation. More provisioned throughput does not remove the initialization penalty, and Transfer Acceleration applies to S3 buckets you own, not EBS snapshots.

---

**Question 5.** A new analytics job suddenly sends a very high rate of GET requests to keys under a single prefix that had little traffic before, and some requests return 503 Slow Down. What is the most appropriate response?

A) Delete and recreate the bucket so that S3 assigns new partitions

B) Enable S3 Transfer Acceleration to raise the request limit of the bucket

C) Change the storage class of the objects to S3 Standard-IA to spread the read load

D) Retry with exponential backoff and spread requests across more prefixes

**Answer: D**

Explanation: S3 scales per partitioned prefix, and scaling is gradual, so 503s can appear while it catches up. Backoff and retry handles the transient, and distributing keys across prefixes lets S3 partition them in parallel. Transfer Acceleration addresses network distance, not request rate, and storage class has no effect on request limits.

---

**Question 6.** Users in several continents upload multi-gigabyte files directly to one S3 bucket in us-east-1, and uploads are slow and often restart from the beginning. Which combination helps most?

A) A CloudFront cache policy with a longer TTL and versioned object names

B) S3 Transfer Acceleration together with multipart upload

C) S3 Cross-Region Replication to buckets near each user

D) S3 Intelligent-Tiering with a lifecycle rule for incomplete uploads

**Answer: B**

Explanation: Transfer Acceleration takes uploads into the AWS network at a nearby edge location, and multipart upload sends parts in parallel and retries only the failed ones. Caching TTLs help downloads, not uploads. Replication copies objects after they have arrived, so it does not speed up the upload itself.

---

**Question 7.** A bucket's storage cost is higher than the total size of the objects listed in it. Many large uploads are started by a flaky client and never finish. What should the operator configure?

A) S3 Versioning so that the unfinished parts are kept as previous versions

B) S3 request metrics with a filter on the upload prefix

C) A lifecycle rule that aborts incomplete multipart uploads after a set number of days

D) A bucket policy that denies the `s3:PutObject` action

**Answer: C**

Explanation: Parts of incomplete multipart uploads are stored and billed but do not appear as objects. A lifecycle rule with `AbortIncompleteMultipartUpload` removes them automatically. Versioning would retain more data, metrics only observe, and denying uploads breaks the application.

---

## 📌 Today's Summary

1. IOPS limits small random I/O, throughput limits large sequential I/O; a volume and its instance each have their own ceiling
2. `VolumeQueueLength` and latency show pressure; `Volume...ExceededCheck` versus `InstanceEBS...ExceededCheck` shows which ceiling; `BurstBalance` explains gp2 slowdowns
3. Elastic Volumes changes type, size and performance online (four times per 24 hours, size only increases, extend the file system afterwards); FSR or a provisioned initialization rate removes the snapshot first-read penalty
4. S3 scales per partitioned prefix; handle 503 with backoff and spread keys, use multipart and byte-range for large objects
5. Transfer Acceleration shortens the long path to the bucket, CloudFront avoids the trip entirely, and a lifecycle rule cleans up abandoned multipart parts
