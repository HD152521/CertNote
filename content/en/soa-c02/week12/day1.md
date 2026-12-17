# Day 1 - CloudFront and Global Accelerator: Cache Keys, Hit Ratio, Invalidation, and Logs

A CloudFront distribution that "is not caching" is one of the most common tickets an operator sees, and the cause is rarely CloudFront itself. It is usually the **cache key** (too many things make each request look unique), the **TTL** (the origin says not to cache), or a stale copy that someone expects to have disappeared. This article covers how to control what is cached, how to prove whether it is working, how to remove content, where the logs are, and when the right answer is not a cache at all but **AWS Global Accelerator**. It maps to Skills 2.1.2, 5.2.3, 5.3.2 and 5.3.3.

## The Cache Key Decides Everything

CloudFront's **cache key** is the identifier of a cached object. Two requests with the same key share one copy; different keys mean a separate copy and a trip to the origin. By default the key is essentially the URL path on your distribution. A **cache policy** adds headers, cookies or query strings to it and sets the TTLs.

An **origin request policy** is different: it controls what CloudFront **sends to the origin** without adding it to the cache key. That separation is the main tuning tool.

| Setting | Changes the cache key? | Reaches the origin? |
|---------|----------------------|---------------------|
| Value listed in the cache policy | Yes | Yes |
| Value listed only in the origin request policy | No | Yes |
| Not listed in either | No | Usually no (CloudFront forwards a default set) |

![Diagram showing a matching cache key served at the edge and a different key going to the origin](/diagrams/en/soa-c02-w12-cache-key.svg)

If a marketing team adds `?utm_source=...` to every link and the whole query string is in the cache key, each campaign link becomes a separate object. The fix is to include **only the parameters that change the response**. The same applies to cookies and headers: never key on `User-Agent`, which has an enormous number of values, and do not forward all cookies on static files.

Static and dynamic content want different rules, so use separate **cache behaviors** by path pattern, for example `/static/*` with a long TTL and no cookies, and `/api/*` with caching disabled and the needed headers passed through.

## TTL: Who Wins, the Origin or CloudFront?

The cache policy has a **minimum, default and maximum TTL**, and the origin sends `Cache-Control` (or `Expires`).

- `max-age` within the min/max range is honored; outside it, CloudFront clamps to the minimum or maximum
- `s-maxage` applies to CloudFront, `max-age` then applies to the browser
- With no cache headers from the origin, the **default TTL** applies
- If the **minimum TTL is above 0**, CloudFront caches even responses marked `no-cache`, `no-store` or `private` for that minimum. This is a classic cause of "users see each other's old data"
- `stale-while-revalidate` and `stale-if-error` let CloudFront serve an expired copy while it refreshes or when the origin fails

Errors are cached too. By default CloudFront caches error responses for an **error caching minimum TTL of 10 seconds**, so a fixed origin may keep returning the old error briefly. Custom error pages let you change that value.

## Measuring and Raising the Cache Hit Ratio

CloudFront publishes default metrics such as `Requests`, `4xxErrorRate` and `5xxErrorRate` at no extra cost. **`CacheHitRate`** and `OriginLatency` are **additional metrics** that you must turn on. CloudFront metrics are read from **us-east-1**.

```bash
aws cloudfront create-monitoring-subscription --distribution-id E1ABCDEF2GHIJK \
  --monitoring-subscription "RealtimeMetricsSubscriptionConfig={RealtimeMetricsSubscriptionStatus=Enabled}"
```

For one request, look at the **`x-cache`** response header (`Hit from cloudfront`, `Miss from cloudfront`). To raise the ratio:

1. Trim the cache key: fewer query strings, cookies and headers
2. Raise TTLs with `Cache-Control` on the origin
3. Use consistent parameter order and casing
4. Enable **Origin Shield**, an extra caching layer through which all edge requests to the origin pass, so the origin sees fewer duplicate requests

## Invalidation and Versioning

An invalidation removes objects before their TTL ends.

```bash
aws cloudfront create-invalidation --distribution-id E1ABCDEF2GHIJK \
  --paths "/index.html" "/images/*"
```

The first **1,000 invalidation paths per month** are free across the account; a wildcard path counts as one. Invalidation clears CloudFront only, so **browser caches keep their copy** until it expires. For routine releases, **versioned file names** (`app.3f2a1c.js`) are better: new URL, new object, no invalidation, instant rollback.

CloudFront also supports **invalidation by cache tag** (added in 2026). You configure the distribution with the name of the response header that carries tags, the origin sends comma-separated tags, and you invalidate with a `#` prefix such as `--paths "#product:1234"`, which removes every object carrying that tag regardless of its URL.

Remember that changing a TTL does not affect objects **already cached**; they keep the lifetime they were stored with.

## Logs and Origin Protection

| Log | What it gives | Delivery |
|-----|--------------|----------|
| **Standard logs (v2)** | Every request, selectable fields | CloudWatch Logs, Data Firehose or S3 |
| **Standard logs (legacy)** | Every request | S3 |
| **Real-time logs** | Selected fields, sampling rate | Kinesis Data Streams |

Standard logs can take from minutes to hours to arrive, so they are for analysis, not live alerting. The fields to know are **`x-edge-result-type`** (`Hit`, `Miss`, `RefreshHit`, `Error`, `LimitExceeded`, `CapacityExceeded`), `x-edge-detailed-result-type` (for example `OriginShieldHit`, `OriginDnsError`, `OriginConnectError`), `x-edge-location`, `sc-status` and `time-taken`. In Athena, grouping misses by `cs-uri-query` quickly shows which parameter is fragmenting the cache.

Two related checks: if the origin is S3, keep the bucket private and use **origin access control (OAC)** so users cannot bypass CloudFront, and use an **origin group** when you need failover to a second origin.

## Global Accelerator: When the Answer Is Not a Cache

**AWS Global Accelerator** does not cache anything. It gives you **two static anycast IPv4 addresses** (four for dual-stack), takes traffic into the AWS network at the nearest edge, and routes it over that network to healthy endpoints: ALBs, NLBs, EC2 instances or Elastic IP addresses, in one or more Regions.

![CloudFront answering from edge cache versus Global Accelerator carrying traffic from anycast IPs over the AWS network](/diagrams/en/soa-c02-w12-cloudfront-vs-global-accelerator.svg)

- **Traffic dial** (per endpoint group, that is, per Region): how much of the traffic directed at that Region it accepts, useful for gradual shifts
- **Endpoint weights** (within a group): proportion among endpoints, default 128, maximum 255
- **Health checks**: new connections move away from unhealthy endpoints without waiting for DNS caches
- Works for TCP and UDP, and can preserve the client IP address for supported endpoints

```bash
aws globalaccelerator update-endpoint-group --region us-west-2 \
  --endpoint-group-arn <endpoint-group-arn> --traffic-dial-percentage 20
```

| Requirement | CloudFront | Global Accelerator |
|------------|-----------|--------------------|
| Cache HTTP content at the edge | Yes | No |
| Static IP addresses for allow lists | Not by default | Yes |
| Non-HTTP protocols (TCP, UDP) such as gaming or VoIP | No | Yes |
| Fast Regional failover without DNS TTL delays | Origin failover for HTTP | Yes |

## A Troubleshooting Order for Cache and Delivery Problems

When a user reports stale content, slow pages or errors through CloudFront, work from the viewer inward.

1. **Reproduce and read the headers.** `curl -I https://d111111abcdef8.cloudfront.net/app.css` shows `x-cache`, `age` and `cache-control`. An `age` that grows between requests means the object is being served from cache.
2. **Stale content?** Decide whether the old copy is in the browser or in CloudFront. A request from `curl` or a private window that returns the new version points at the browser cache.
3. **Always a miss?** Check for `Cache-Control: no-cache` or a `max-age=0` from the origin, a `Set-Cookie` with cookies in the key, and query strings or headers that vary per request.
4. **5xx errors?** Use `x-edge-detailed-result-type` in the logs. `OriginDnsError` and `OriginConnectError` mean CloudFront could not reach the origin: check DNS, security groups and the TLS certificate on the origin. A 503 with capacity or limit result types points to the distribution or edge side.
5. **403 errors from an S3 origin?** Check the bucket policy that allows the origin access control, and remember that a missing object can also appear as 403 when the caller is not allowed to list the bucket.

Alarm on `5xxErrorRate` and, if you enabled additional metrics, on `CacheHitRate` dropping below its normal level. A sudden drop in hit ratio right after a deployment usually means the cache key or the origin headers changed, and it shows up as extra load on the origin before users complain.

> ⚠️ **Pitfall**: Invalidating `/*` is the reflex fix for stale content. It empties the whole cache, sends a wave of misses to the origin, and does not clear browser copies. Find out which copy is stale first.

## Summary

Caching problems are cache key and TTL problems. Keep the key small, let the origin state freshness, prefer versioned names over invalidation, and use logs and `x-cache` to prove what happens. When the need is fixed IPs, non-HTTP traffic or fast multi-Region failover, use Global Accelerator.

The remaining days of this week are review and practice.

---

## 📝 Practice Questions

**Question 1.** A distribution's cache hit ratio is very low. Every link in email campaigns carries a unique `?trackingId=` value that the origin ignores, and the cache policy includes all query strings. What should the operator do?

A) Remove `trackingId` from the cache key by listing only the needed parameters in the cache policy

B) Increase the maximum TTL and leave the cache key unchanged

C) Turn on real-time logs so that the edge locations share their cached copies

D) Create an invalidation for `/*` once a day so that fresh copies are fetched

**Answer: A**

Explanation: Every unique `trackingId` produces a new cache key and therefore a miss. Keying only on parameters that change the response lets requests share one object; if the origin needs the value, an origin request policy can forward it without adding it to the key. Longer TTLs do not help when keys differ, logs do not change caching, and invalidations reduce hits.

---

**Question 2.** An origin sends `Cache-Control: no-store` on personalized pages, but users sometimes receive another user's page. The cache policy has a minimum TTL of 60 seconds. What is the cause?

A) CloudFront ignores all `Cache-Control` headers from custom origins unless Origin Shield is enabled

B) The default TTL is applied on top of `no-store`, adding 24 hours

C) With a minimum TTL above 0, CloudFront caches the response despite `no-store`

D) The invalidation quota has been exhausted

**Answer: C**

Explanation: When the minimum TTL is greater than 0, CloudFront caches for that minimum even if the origin sends `no-cache`, `no-store` or `private`. Personalized behaviors need a minimum TTL of 0 (or a caching-disabled policy), and any user-specific value the response depends on must be handled correctly. The other statements are not how CloudFront behaves.

---

**Question 3.** A team deploys a new JavaScript bundle but many browsers keep running the old one for hours, even after an invalidation of the file in CloudFront. Which release approach prevents this?

A) Submit the invalidation twice with a wildcard so that browsers are forced to refresh

B) Publish each build under a versioned file name and reference the new name from the HTML

C) Lower the maximum TTL of the distribution to zero after every deployment

D) Enable Origin Shield before each release

**Answer: B**

Explanation: Invalidation clears CloudFront's caches, not the copy already stored in a browser. A new file name is a new URL, so browsers and edges fetch it, and rollback is just a reference change. The HTML itself should have a short TTL. TTL changes do not alter objects already cached, and Origin Shield does not affect browsers.

---

**Question 4.** An e-commerce site wants to purge every page related to one product, though those pages have many unrelated URLs. What is the most direct method?

A) List every possible URL of the product in a single path invalidation

B) Disable the distribution and enable it again

C) Set the default TTL to zero for the whole distribution and wait for the old objects to expire

D) Have the origin tag those responses, configure cache tag invalidation, and invalidate the product tag

**Answer: D**

Explanation: Cache tag invalidation removes every object carrying a tag, regardless of URL. It requires the distribution to be configured with the header that carries the tags. Enumerating URLs is error prone, disabling the distribution causes an outage, and TTL changes do not affect already cached objects.

---

**Question 5.** An operator wants to analyze which URLs are missing the CloudFront cache over the past week. Which data source is most suitable?

A) The default `Requests` metric in CloudWatch, filtered to the us-east-1 Region

B) VPC Flow Logs of the origin subnet

C) CloudFront standard logs in S3, queried with Athena on `x-edge-result-type`

D) AWS CloudTrail data events for the distribution

**Answer: C**

Explanation: Standard logs record each viewer request with its path, query string and result type, so misses can be grouped by URL. Metrics are aggregates without URL detail, Flow Logs show only network connections at the origin, and CloudTrail records API activity, not viewer requests.

---

**Question 6.** A multiplayer game uses UDP, needs fixed IP addresses that partners can add to firewall allow lists, and must fail over to another Region quickly. What should be used?

A) AWS Global Accelerator with endpoint groups in two Regions

B) A CloudFront distribution with an origin group

C) Route 53 latency records with a very long TTL

D) An Application Load Balancer with cross-zone load balancing and a static DNS name

**Answer: A**

Explanation: Global Accelerator provides static anycast IP addresses, supports UDP, and moves new connections away from unhealthy endpoints without depending on client DNS caches. CloudFront serves HTTP content, long DNS TTLs slow failover, and an ALB handles HTTP within a single Region.

---

**Question 7.** During a migration, an operator wants to send only about 10% of the traffic arriving at a Global Accelerator endpoint group in a new Region to that Region and have the rest go elsewhere. Which setting is used?

A) The endpoint weight of the single load balancer in the new Region, set to 10

B) The health check interval of the endpoint group

C) Client affinity on the listener

D) The traffic dial of the new Region's endpoint group

**Answer: D**

Explanation: The traffic dial limits the share of traffic an endpoint group (a Region) accepts, with the remainder directed to other groups. Weights divide traffic among endpoints inside one group, so a single endpoint with any non-zero weight still receives all of that group's traffic.

---

## 📌 Today's Summary

1. The cache key (cache policy) decides hits; an origin request policy forwards values without fragmenting the cache
2. Origin `Cache-Control` is bounded by min and max TTL; a minimum TTL above 0 overrides `no-store`
3. Turn on additional metrics for `CacheHitRate`, check `x-cache`, and use Origin Shield and a trimmed key to raise the ratio
4. Prefer versioned names; invalidate by path or cache tag (1,000 free paths per month), and remember browsers are unaffected
5. Standard logs go to CloudWatch Logs, Firehose or S3; Global Accelerator is for static IPs, TCP/UDP and fast Regional failover, not caching
