# Day 4 - Database and Cache Performance: Database Insights, DynamoDB, DAX, and ElastiCache

When an application slows down, the database gets blamed first, and often unfairly. A CPU graph at 40% says nothing about queries waiting on a lock, and a table that is "within capacity" on average can still throttle one hot key. The job here is to find **what the database is waiting for** and then choose the scaling move that addresses that wait, whether that is a better query, more capacity, a replica or a cache. This covers Skills 1.3.5, 2.1.2 and 2.1.3 of the CloudOps exam.

## RDS and Aurora: CloudWatch Database Insights

For years the tool was **RDS Performance Insights**. AWS set its end of life for July 31, 2026 and moved users to **CloudWatch Database Insights**, so that is the name to use now. Its central idea remains: **DB load**, the number of sessions actively working or waiting, broken down by **wait events, SQL statements, hosts and users**. When load is higher than the number of vCPUs and dominated by one wait event, you know where to look.

Database Insights has two modes. **Standard** is the default and keeps 7 days of detailed metrics at no extra cost. **Advanced** adds longer retention (15 months), fleet-wide views, slow query analysis, on-demand analysis, and lock and execution plan analysis on supported engines.

```bash
aws rds modify-db-instance --db-instance-identifier orders-db \
  --database-insights-mode advanced --enable-performance-insights \
  --performance-insights-retention-period 465
```

Combine it with standard CloudWatch metrics:

| Symptom and metric | Likely direction |
|--------------------|------------------|
| High `CPUUtilization`, load dominated by CPU | Tune the top SQL, then scale the instance class |
| Low `FreeableMemory`, rising `ReadIOPS` | Working set no longer fits in memory |
| High `DatabaseConnections`, connection storms from Lambda | **RDS Proxy** to pool and reuse connections |
| High `ReadLatency` / `DiskQueueDepth` | Storage limits |
| Read-heavy and primary saturated | **Read replicas** (watch `ReplicaLag`) |
| `FreeStorageSpace` shrinking | Storage autoscaling |

RDS **storage autoscaling** grows storage when free space is at or below 10% for at least five minutes, up to a maximum threshold you set. It only grows, and it cannot keep up with every large data load, so alarm on free space anyway.

```bash
aws rds modify-db-instance --db-instance-identifier orders-db --max-allocated-storage 1000
```

For Aurora, you can add readers (with Aurora Auto Scaling) or use **Aurora Serverless v2**, which adjusts capacity within a minimum and maximum you choose.

## DynamoDB: Capacity Mode, Throttling, and Hot Keys

DynamoDB offers two throughput modes. **On-demand** is the default and recommended for most workloads: no capacity planning, pay per request. **Provisioned** suits steady, predictable traffic where you can forecast capacity, usually with **auto scaling**.

```bash
aws application-autoscaling register-scalable-target --service-namespace dynamodb \
  --resource-id table/Orders --scalable-dimension dynamodb:table:ReadCapacityUnits \
  --min-capacity 100 --max-capacity 2000

aws application-autoscaling put-scaling-policy --service-namespace dynamodb \
  --resource-id table/Orders --scalable-dimension dynamodb:table:ReadCapacityUnits \
  --policy-name orders-read-tracking --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration '{"TargetValue":70,"PredefinedMetricSpecification":{"PredefinedMetricType":"DynamoDBReadCapacityUtilization"}}'
```

Auto scaling **reacts**: it triggers after consumption breaches the target for a couple of minutes, and the update itself takes a few more. Sharp, short spikes can throttle before it moves. DynamoDB keeps up to **five minutes of unused capacity** as burst capacity, which absorbs small bursts but is not a plan.

The most important troubleshooting idea is the **partition limit**: a single partition serves at most **3,000 read units and 1,000 write units** per second. Adaptive capacity shifts throughput to busy partitions automatically, but it cannot make one item exceed that. A table can therefore throttle while its total consumption is far below what you provisioned. Read the throttle metrics to see why:

| Metric family | Meaning |
|---------------|---------|
| `ReadThrottleEvents` / `WriteThrottleEvents` | Throttled read or write events (check GSIs too) |
| `...ProvisionedThroughputThrottleEvents` | Provisioned capacity too low |
| `...KeyRangeThroughputThrottleEvents` | Partition limit: a **hot key** |
| `...AccountLimitThrottleEvents` | Account quota |
| `...MaxOnDemandThroughputThrottleEvents` | Your on-demand maximum is too low |

**Contributor Insights for DynamoDB** shows the most accessed and most throttled keys, which turns "something is hot" into "this customer ID is hot".

```bash
aws dynamodb update-contributor-insights --table-name Orders \
  --contributor-insights-action ENABLE
```

A hot key is a data model problem: spread writes across more partition key values (for example by adding a suffix), or cache hot reads.

## DAX: A Cache That Speaks DynamoDB

**DynamoDB Accelerator (DAX)** is a managed in-memory cache that sits in your VPC. The application uses a DAX client and calls the same DynamoDB API. It keeps an **item cache** (`GetItem`, `BatchGetItem`) and a **query cache** (`Query`, `Scan`), with a default item TTL of 5 minutes. Writes are **write-through**.

The exam distinction is consistency. **Eventually consistent** reads can be served from the cache. **Strongly consistent** reads are passed through to DynamoDB and are not cached, so DAX gives them no benefit. DAX helps read-heavy, repetitive access, including hot keys. It does not help write-heavy workloads.

## ElastiCache: General-Purpose Caching

**ElastiCache** (Valkey, Redis OSS or Memcached) is what you put in front of a relational database or for session data. Your application controls what is cached. In **lazy loading** (cache-aside), the app reads the cache, and on a miss reads the database and fills the cache; data can be stale, so use a TTL. In **write-through**, every write updates the cache too; data is fresh, but writes cost more and rarely read data fills memory.

![Lazy loading filling the cache on a read miss versus write-through updating it on every write](/diagrams/en/soa-c02-w11-elasticache-lazy-vs-write-through.svg)

| Metric | What it tells you | Typical action |
|--------|------------------|----------------|
| `EngineCPUUtilization` | The single engine thread (Valkey/Redis OSS) is busy | Replicas for reads, more shards for writes |
| `CPUUtilization` | Whole host; watch it on small nodes | Larger node type |
| `Evictions` | Memory limit forces keys out | Scale up or out, review TTLs |
| `DatabaseMemoryUsagePercentage` | Memory in use | Add capacity before evictions |
| `CacheHitRate` | Below about 80% means keys are evicted, expired or absent | Review TTL and caching strategy |
| `CurrConnections` | Client connections | Look for leaks, use connection pooling |
| `SwapUsage`, `ReplicationLag` | Memory pressure, replica health | Investigate the node |

Because Valkey and Redis OSS run commands on one thread, a node can be saturated while host `CPUUtilization` looks low on a large instance. That is why `EngineCPUUtilization` exists.

Scaling options: **ElastiCache Serverless** scales without node management. Node-based clusters scale **vertically** (bigger nodes) or **horizontally**: replicas for read traffic, and shards (cluster mode enabled) for writes and data size, using online resharding. **Auto scaling** of shards and replicas is available for cluster mode enabled Valkey/Redis OSS on supported node types.

## Choosing the Cache

| Need | Answer |
|------|--------|
| Microsecond DynamoDB reads with no application cache logic | DAX |
| Caching SQL results, sessions, leaderboards | ElastiCache |
| Read scaling with full SQL | Read replicas |
| Content at the edge | CloudFront (next lesson) |

## A Worked Diagnosis: Slow Checkout

The checkout page is slow at lunchtime. The stack is an application tier, an ElastiCache cluster, an Aurora database and a DynamoDB table for shopping carts. Guessing which to scale is expensive; follow the evidence.

1. **Narrow the layer.** Application traces or load balancer target response time tell you whether the delay is in the application or behind it.
2. **Check the cache.** A falling `CacheHitRate` with rising `Evictions` at lunchtime means the database is receiving reads it did not receive in the morning.
3. **Check the database.** In Database Insights, compare DB load by wait event between the quiet and busy periods. Lock waits on an inventory row need a transaction fix, not a bigger instance. I/O waits and CPU waits point to different remedies.
4. **Check DynamoDB.** Look at the throttle metrics for the table **and its global secondary indexes**. A throttled GSI can cause writes to the base table to be throttled, which surprises people who only watch the table.

![Flow of checking tier, cache, database and DynamoDB for a slow checkout page](/diagrams/en/soa-c02-w11-slow-checkout.svg)

Latency metrics need care. DynamoDB `SuccessfulRequestLatency` measures time inside the service only, so a slow client, a distant Region or retries after throttling do not show in it. If the metric is low but the application is slow, look at the client side.

```bash
aws cloudwatch get-metric-statistics --namespace AWS/DynamoDB \
  --metric-name WriteThrottleEvents --dimensions Name=TableName,Value=Carts \
  --start-time 2026-12-01T11:00:00Z --end-time 2026-12-01T14:00:00Z \
  --period 60 --statistics Sum
```

If the spike is predictable, such as lunchtime every day, **scheduled scaling** raises the minimum before the traffic arrives, instead of waiting for target tracking to react.

> ⚠️ **Pitfall**: Adding read replicas does nothing for a write bottleneck or a lock wait, and replicas can lag. Do not send reads that must see the latest write to a lagging replica.

## Summary

Find the wait before you scale. Database Insights shows what relational sessions wait on; DynamoDB throttle metrics say whether the problem is capacity or one hot key; cache metrics say whether the cache is doing its job or running out of memory.

Next week starts with CloudFront and Global Accelerator, where caching moves to the edge.

---

## 📝 Practice Questions

**Question 1.** An operator needs to find which SQL statements and wait events are driving load on an RDS for PostgreSQL instance during a daily slowdown. Which tool is the right starting point?

A) AWS CloudTrail event history filtered to the RDS API calls made during that window

B) CloudWatch `CPUUtilization` alone, graphed at 1-second resolution

C) VPC Flow Logs for the database subnet

D) CloudWatch Database Insights, with DB load broken down by waits and SQL

**Answer: D**

Explanation: Database Insights (the successor to Performance Insights) shows DB load by wait event, SQL, host and user. CloudTrail records API calls, not SQL sessions, CPU alone cannot show lock or I/O waits, and Flow Logs record network connections.

---

**Question 2.** A serverless application opens thousands of short-lived connections to an RDS database during traffic spikes, and the database runs out of connections while CPU stays moderate. What is the best fix?

A) Add read replicas and send all of the connections, including writes, to them

B) Put RDS Proxy between the application and the database

C) Increase the allocated storage and turn on storage autoscaling

D) Switch Database Insights from Standard to Advanced mode

**Answer: B**

Explanation: RDS Proxy pools and shares connections, which absorbs connection storms from Lambda and similar clients. Read replicas cannot accept writes, storage does not affect connection limits, and Database Insights only observes.

---

**Question 3.** A provisioned DynamoDB table throttles writes, although total consumed write capacity is well below what is provisioned. `WriteKeyRangeThroughputThrottleEvents` is elevated. What is the cause?

A) A single partition is receiving more than its limit because of a hot key

B) The table's provisioned write capacity is too low for the total traffic

C) The account-level write quota has been reached

D) Auto scaling is scaling in too aggressively after each quiet period, so the table is left short

**Answer: A**

Explanation: Key range throttle events mean a partition limit (1,000 write units per second) was hit. Total capacity is irrelevant when traffic concentrates on one key. Contributor Insights can identify the key, and the fix is to distribute the writes across more partition key values.

---

**Question 4.** A read-heavy product catalog uses DynamoDB and needs microsecond read latency. Stale data for a few minutes is acceptable, and the team wants minimal code changes. What should they use?

A) DynamoDB strongly consistent reads together with a larger provisioned read capacity

B) An RDS read replica fed from DynamoDB Streams

C) DynamoDB Accelerator (DAX)

D) DynamoDB point-in-time recovery

**Answer: C**

Explanation: DAX is API-compatible with DynamoDB, so the application mainly switches to the DAX client, and it serves eventually consistent reads from memory. Strongly consistent reads bypass the cache, a relational replica adds a different data model, and point-in-time recovery is for restore.

---

**Question 5.** After deploying DAX, an application that always reads with `ConsistentRead=true` sees no latency improvement. Why?

A) DAX caches only write operations, so reads are unaffected

B) DAX forwards strongly consistent reads to DynamoDB without caching them

C) The item cache TTL of 5 minutes is too short to produce any cache hits

D) DAX requires the table to use on-demand capacity mode before it can cache

**Answer: B**

Explanation: Strongly consistent reads are passed through to DynamoDB and their results are not cached. If eventual consistency is acceptable, the application should use it. DAX caches reads, and it works with either capacity mode.

---

**Question 6.** A Redis OSS node on a large instance type has slow responses. Host `CPUUtilization` is about 15%, but commands are queuing. Which metric should the operator check?

A) `EngineCPUUtilization`

B) `SwapUsage` on the database instance behind the cache

C) `FreeStorageSpace`

D) The `4xxErrorRate` of the CloudFront distribution

**Answer: A**

Explanation: The engine executes commands on a single thread, so one core can be saturated while the host average across many cores looks low. `EngineCPUUtilization` measures the engine thread. The remedy is to add replicas for read load or shards for write load.

---

**Question 7.** An ElastiCache cluster shows steadily rising `Evictions` and a falling `CacheHitRate`, and the database behind it is becoming busy. What is the most appropriate action?

A) Delete the cache and send all reads to the database until the evictions stop

B) Disable TTLs so that keys are never removed from the cache

C) Lower the number of replicas to free network bandwidth for the primary node

D) Add memory by scaling up or adding shards, and review the key TTLs

**Answer: D**

Explanation: Evictions mean the data set no longer fits in memory, so useful keys are pushed out and misses reach the database. Adding capacity, plus sensible TTLs so that dead data does not occupy memory, fixes it. Removing TTLs makes it worse, and removing the cache increases database load.

---

## 📌 Today's Summary

1. Performance Insights has been replaced by CloudWatch Database Insights: DB load by waits and SQL; Standard includes 7 days (longer retention of 1–24 months can be paid for), Advanced adds longer included retention and deeper analysis
2. RDS levers: tune SQL, scale class, RDS Proxy for connections, replicas for reads, storage autoscaling for space
3. DynamoDB throttling: provisioned-capacity events mean raise capacity, key-range events mean a hot key; a partition serves 3,000 read and 1,000 write units per second
4. DAX is a write-through, API-compatible cache for eventually consistent reads; strongly consistent reads bypass it
5. ElastiCache: watch `EngineCPUUtilization`, `Evictions`, memory and hit rate; replicas scale reads, shards scale writes
