# Day 3 - Shared File Storage: EFS, FSx, and S3 Files

An EBS volume usually belongs to one instance at a time. The moment two servers, a hundred containers, or a fleet of Lambda functions need to read and write **the same files**, block storage stops being the answer and you need a shared file system. AWS has several, and they look similar on a diagram while behaving very differently when something is slow. Skill 1.3.4 of the CloudOps exam asks you to choose among them and to tune the one you chose. The new name in that list is **Amazon S3 Files**, which lets you mount an S3 bucket as a file system.

## Choosing: Start With the Protocol and the Workload

The fastest way to eliminate choices is to ask what the clients speak.

| Service | Protocol and clients | Choose it when |
|---------|---------------------|----------------|
| **Amazon EFS** | NFS, Linux | Shared, elastic storage for many Linux instances, containers or Lambda |
| **FSx for Windows File Server** | SMB, Windows (and SMB clients) | Windows applications, NTFS permissions, Active Directory |
| **FSx for Lustre** | Lustre, Linux | High-performance computing, ML training, fast processing of S3 data |
| **FSx for NetApp ONTAP** | NFS, SMB, iSCSI | Lift-and-shift of NetApp workloads, multiprotocol, snapshots and clones |
| **FSx for OpenZFS** | NFS | Migrating ZFS or Linux file servers that rely on snapshots and clones |
| **S3 Files** | NFS over an S3 bucket | File-based tools that need to work on data that already lives in S3 |

"Windows" plus "SMB" or "Active Directory" points to FSx for Windows. "HPC", "ML training" or "hundreds of GB per second from S3" points to Lustre. "Linux shared storage that grows on its own" points to EFS. "The data is in S3 and the application only understands files" points to S3 Files.

![Diagram choosing between EFS, FSx and S3 Files by protocol and workload](/diagrams/en/soa-c02-w11-shared-fs-choice.svg)

## EFS: Performance Is a Setting, Not Just a Size

EFS grows and shrinks with your data, so there is no capacity to provision. What you do choose is how throughput behaves.

| Throughput mode | Behavior | Fits |
|-----------------|----------|------|
| **Elastic** (recommended default) | Scales up and down with the workload; you pay for data read and written | Spiky or unpredictable traffic |
| **Provisioned** | You set a throughput level independent of size | A known, steady requirement |
| **Bursting** | Baseline of 50 KiB/s per GiB in Standard storage, plus burst credits | Throughput that grows with stored data |

Bursting mode has a familiar failure: a **small** file system gets a small baseline, a batch job consumes the burst credits, and then everything slows down. The evidence is `BurstCreditBalance` falling toward zero and `PermittedThroughput` dropping. The fix is switching to Elastic or Provisioned.

```bash
aws efs update-file-system --file-system-id fs-0123456789abcdef0 \
  --throughput-mode elastic

aws cloudwatch get-metric-statistics --namespace AWS/EFS \
  --metric-name PercentIOLimit --dimensions Name=FileSystemId,Value=fs-0123456789abcdef0 \
  --start-time 2026-12-01T00:00:00Z --end-time 2026-12-01T06:00:00Z \
  --period 300 --statistics Maximum
```

The other metrics worth knowing:

- `PercentIOLimit`: how close a General Purpose file system is to its I/O limit
- `MeteredIOBytes` compared with `PermittedThroughput`: whether you are using all the throughput you are allowed
- `ClientConnections`: how many clients are mounted

There are also two **performance modes**. General Purpose has the lowest latency and is the right choice for almost everything. **Max I/O** is a previous-generation mode with higher per-operation latency, and it is not available with Elastic throughput or One Zone file systems. If an exam answer proposes Max I/O to fix latency, it is wrong.

After switching to Provisioned throughput, or changing the provisioned amount, you must wait 24 hours before decreasing it or leaving Provisioned mode.

**Storage classes** also affect latency. Standard is SSD with first-byte latency around a millisecond; Infrequent Access and Archive cost less but have first-byte latencies in the tens of milliseconds. Lifecycle management moves files between them.

Connectivity is the other half of EFS troubleshooting. Clients reach EFS through **mount targets**, one per Availability Zone in your VPC, and the mount target's security group must allow **NFS, TCP 2049**, from the clients. A mount that hangs and times out is a security group or network problem far more often than a performance problem.

## FSx: Reading the Right Gauge

For **FSx for Windows File Server**, the lever is **throughput capacity**, which also determines IOPS and cache memory on the file server. CloudWatch metrics such as `NetworkThroughputUtilization`, `FileServerDiskThroughputUtilization`, `FileServerDiskIopsUtilization`, `CPUUtilization` and `FreeStorageCapacity` tell you which side is saturated. AWS recommends keeping average throughput utilization under about 50% to leave room for spikes and background tasks.

```bash
aws fsx update-file-system --file-system-id fs-0123456789abcdef0 \
  --windows-configuration ThroughputCapacity=64
```

Changing throughput capacity replaces the file server underneath. A **Multi-AZ** file system fails over and back and stays available; a **Single-AZ** file system is **unavailable for a few minutes**. Schedule it for a quiet period.

**FSx for Lustre** comes in two deployment families. **Scratch** is for temporary, processing-heavy work: data is not replicated and a file server failure can lose it. **Persistent** replicates data (within the AZ for SSD and HDD storage) and replaces failed servers automatically. Lustre can link to an S3 bucket through a data repository association, so a compute cluster processes S3 data at file system speed.

## S3 Files: A File System View of a Bucket

S3 Files, generally available since April 2026, is built using Amazon EFS and lets EC2, Lambda, EKS and ECS mount an S3 bucket (or a prefix) with NFS 4.1/4.2 semantics, including file locking and POSIX permissions. Your data stays in S3 as the authoritative copy. The file system keeps actively used data on a **high-performance storage** layer: small files (under 128 KiB by default) are loaded for low latency, large reads of 1 MiB or more stream straight from S3, and data not read for a while (30 days by default) is evicted from the fast layer.

Requirements and setup:

- A general purpose bucket with **S3 Versioning enabled**, encrypted with SSE-S3 or SSE-KMS
- An IAM role that S3 Files assumes to read and write the bucket, plus permissions on the compute role
- At least one **mount target** (one per AZ at most), with TCP 2049 open in the security groups
- `amazon-efs-utils` 3.0.0 or later on the client

```bash
aws s3files create-file-system --region us-east-1 \
  --bucket arn:aws:s3:::my-data-bucket --role-arn arn:aws:iam::111122223333:role/S3FilesSyncRole
aws s3files create-mount-target --file-system-id <fs-id> --subnet-id <subnet-id>

sudo mount -t s3files <fs-id>:/ /mnt/s3files
```

Operators need to understand the synchronization behavior, because it explains most "the file is not there yet" tickets:

- Changes written through the file system are exported to S3 after about **60 seconds without further writes**, as new object versions
- Changes made directly in the bucket are picked up through S3 event notifications
- If both sides change the same file, **the bucket wins**. Your file system version is moved to a `.s3files-lost+found-<file-system-id>` directory
- Renaming a large directory means copying and deleting every object, because S3 has no atomic rename

Metrics live in the `AWS/S3/Files` namespace: `PendingExports`, `ExportAge`, `ImportAge`, `ExportFailures`, `ImportFailures` and `LostAndFoundFiles`. A rising `ExportAge` means the bucket is falling behind the file system; export failures often point to missing IAM permissions.

Choose S3 Files over EFS when the data belongs in S3 and both S3 API users and file-based tools must see it. Choose EFS when you simply need a shared Linux file system.

## A Worked Diagnosis: "The Shared Folder Is Slow"

Twenty web servers share an EFS file system, and page rendering has become slow. Separate the possibilities before touching anything.

1. **Is it throughput?** Compare `MeteredIOBytes` (converted to a per-second rate) with `PermittedThroughput`. If they are close, the file system is using everything it is allowed. In Bursting mode, check `BurstCreditBalance` too.
2. **Is it the I/O limit?** A `PercentIOLimit` near 100 on a General Purpose file system means operations are being queued.
3. **Is it the access pattern?** A template engine that checks thousands of tiny files on every request pays network latency for each metadata operation. `MetadataIOBytes` high relative to data bytes is the hint. The fix is in the application: cache locally, or deploy static code onto the instance and share only what must be shared.
4. **Is it one client?** A single client has its own throughput ceiling. Spreading the work across more clients or threads raises the total.

The mount options matter for reliability as well as speed. The `amazon-efs-utils` mount helper applies recommended NFS settings and can encrypt traffic in transit:

```bash
sudo mount -t efs -o tls fs-0123456789abcdef0:/ /mnt/shared
```

To make the mount survive a reboot, add it to `/etc/fstab` with the `_netdev` option so the system waits for the network before mounting. Instances launched by an Auto Scaling group should do this in user data or the AMI, not by hand.

The same method applies to FSx: first decide whether the file server's network, disk or CPU is the saturated part, then change the matching setting. Raising storage capacity will not help a file system that is out of network throughput.

> ⚠️ **Pitfall**: A shared file system is not a faster EBS volume. Workloads with very many small synchronous operations on one server usually perform better on local block storage; use shared storage because files must be shared.

## Summary

Pick by protocol and workload first, then tune the lever that service actually exposes: throughput mode for EFS, throughput capacity for FSx for Windows, deployment type for Lustre, and synchronization awareness for S3 Files.

Next we look at database and cache performance: Database Insights, DynamoDB, DAX and ElastiCache.

---

## 📝 Practice Questions

**Question 1.** A company is moving a Windows application to EC2. Several instances need a shared folder that supports SMB, NTFS permissions and integration with Active Directory. Which service fits best?

A) Amazon EFS with a lifecycle policy that moves older files to Infrequent Access

B) Amazon EBS Multi-Attach on an io2 volume

C) Amazon FSx for Windows File Server

D) Amazon S3 Files mounted on each Windows instance

**Answer: C**

Explanation: SMB, NTFS and Active Directory integration are what FSx for Windows File Server provides. EFS and S3 Files are NFS file systems for Linux-style clients. Multi-Attach gives shared block access and requires a cluster-aware file system; it is not a managed SMB share.

---

**Question 2.** A small EFS file system in Bursting mode serves a nightly batch job. Recently the job takes several times longer, and `BurstCreditBalance` reaches zero partway through. What should the operator change?

A) Switch the throughput mode to Elastic

B) Switch the performance mode to Max I/O to get more throughput

C) Move all files to the EFS Archive storage class

D) Add mount targets in additional Availability Zones

**Answer: A**

Explanation: In Bursting mode the baseline depends on the amount of data in Standard storage, so a small file system that exhausts its credits is limited to a low rate. Elastic throughput scales with the workload. Max I/O does not add throughput, Archive lowers the baseline and adds latency, and mount targets provide network access only.

---

**Question 3.** New EC2 instances in a private subnet hang when mounting an EFS file system and eventually time out. A mount target exists in the same Availability Zone. What should be checked first?

A) Whether the file system uses Elastic or Provisioned throughput, since Bursting mode blocks new clients

B) Whether `PercentIOLimit` has reached its maximum

C) Whether the file system has a lifecycle policy that moved the data to Infrequent Access

D) Whether the mount target's security group allows TCP 2049 from the instances

**Answer: D**

Explanation: A hanging mount is usually a network path problem. EFS is reached over NFS on TCP 2049, and the mount target security group must allow it from the clients. Throughput mode, I/O limits and storage class affect performance, not whether a new client can connect.

---

**Question 4.** An operator plans to raise the throughput capacity of a Single-AZ FSx for Windows File Server file system during working hours. What should they expect?

A) No impact, because FSx applies throughput changes to the file server in place

B) The file system is unavailable for a few minutes while the file server is replaced

C) A new file system is created and clients must be remapped to a new DNS name

D) Data is re-created from the most recent automatic backup, and newer changes are lost

**Answer: B**

Explanation: Changing throughput capacity switches to a different file server. Single-AZ file systems are unavailable for a few minutes during the switch, while Multi-AZ file systems fail over and remain available. The file system, its DNS name and its data are retained.

---

**Question 5.** A research team stores a large dataset in S3. Their tools only read and write POSIX files, and other applications keep using the S3 API on the same bucket. They want to avoid maintaining a separate copy pipeline. Which approach fits?

A) Copy the dataset to EBS volumes each morning with a scheduled script and copy results back at night

B) Create an EFS file system and run AWS DataSync hourly in both directions

C) Use FSx for Windows File Server with the bucket as a backup target

D) Create an S3 Files file system on the bucket and mount it on the compute instances

**Answer: D**

Explanation: S3 Files presents the bucket as a file system while the data stays in S3, and it synchronizes changes both ways automatically. The other options maintain a second copy that the team has to schedule and reconcile themselves. The bucket needs versioning enabled.

---

**Question 6.** With S3 Files, a file is edited through the mounted file system, and before the change is exported another application overwrites the same object directly in S3. What happens?

A) The bucket version wins and the file system's version is moved to the lost and found directory

B) The file system version wins because it is newer on the compute side, and the S3 upload is rejected

C) Both versions are merged into one new object

D) The file system becomes read-only until an operator resolves the conflict manually

**Answer: A**

Explanation: S3 Files treats the bucket as the source of truth. The conflicting file system copy is moved to `.s3files-lost+found-<file-system-id>`, and the bucket version is imported. The `LostAndFoundFiles` metric shows that this is happening. Nothing is merged, and the file system stays writable.

---

## 📌 Today's Summary

1. Choose by protocol first: EFS (NFS, Linux), FSx for Windows (SMB, AD), Lustre (HPC and ML with S3), ONTAP and OpenZFS (migrating those file systems), S3 Files (file access to S3 data)
2. EFS tuning is mostly throughput mode; a small file system in Bursting mode can run out of credits, and Elastic is the recommended default
3. Watch `PercentIOLimit`, `PermittedThroughput` versus `MeteredIOBytes`, and remember that a hanging mount usually means TCP 2049 is blocked
4. FSx for Windows throughput capacity changes replace the file server: Multi-AZ fails over, Single-AZ is briefly unavailable
5. S3 Files needs versioning, exports changes after a short quiet period, and lets the bucket win conflicts
