# Day 4 - ELB Health Checks, Troubleshooting, and Access Logs: Reading What the Load Balancer Knows

It is 2 a.m. and the on-call phone rings: "The site shows 502 for some users." The application team says nothing was deployed. The EC2 status checks are green, CPU is at 30%, and yet the load balancer is returning errors. Where do you look first?

The load balancer sits between every client and every target, so it knows things nobody else does: which targets it considers alive, why it gave up on one, whether an error was produced by itself or passed through from the application, and how long each step of a request took. Today covers the three places that knowledge lives: target health, HTTP error codes, and access logs.

## How a Target Becomes Healthy

A load balancer node sends periodic health check requests to every registered target. A new target must pass the initial health check before it receives traffic. After that, consecutive failures take it out of service and consecutive successes bring it back.

**Application Load Balancer (ALB) health check settings:**

| Setting | Default (`instance`/`ip` targets) | Range |
|------|------|------|
| Protocol | HTTP (HTTPS also possible) | HTTP, HTTPS |
| Path | `/` | A valid URI |
| Port | The traffic port | Any port |
| Timeout | 5 seconds | 2-120 seconds |
| Interval | 30 seconds | 5-300 seconds |
| Healthy threshold | 5 consecutive successes | 2-10 |
| Unhealthy threshold | 2 consecutive failures | 2-10 |
| Success codes (Matcher) | 200 | 200-499 |

Work out what these numbers mean in practice. With the defaults, a broken target is removed after roughly 2 x 30 = 60 seconds, but a repaired target needs 5 x 30 = 150 seconds to come back. If instances are healthy yet slow to return to service after a restart, lower the healthy threshold or the interval.

**Network Load Balancer (NLB) differences:**

| Item | ALB | NLB |
|------|------|------|
| Health check protocol | HTTP, HTTPS | TCP (default), HTTP, HTTPS |
| Default success codes | 200 | 200-399 (HTTP/HTTPS checks) |
| Default timeout | 5 seconds | 6 seconds for HTTP, 10 seconds for TCP and HTTPS |

A TCP check only proves that the port accepts a connection. A web server that returns 500 for every request still passes it. If you need to know whether the application works, use an HTTP or HTTPS check.

```bash
# Tighten the health check of a target group
aws elbv2 modify-target-group \
  --target-group-arn "$TG_ARN" \
  --health-check-path /health \
  --health-check-interval-seconds 15 \
  --health-check-timeout-seconds 5 \
  --healthy-threshold-count 3 \
  --unhealthy-threshold-count 2 \
  --matcher HttpCode=200

# Ask the load balancer what it thinks of each target, and why
aws elbv2 describe-target-health \
  --target-group-arn "$TG_ARN" \
  --query 'TargetHealthDescriptions[*].[Target.Id,TargetHealth.State,TargetHealth.Reason,TargetHealth.Description]' \
  --output table
```

> 💡 **Design tip**: Keep the health check path shallow. If `/health` queries the database, one slow database makes every target fail at once, and replacing instances will not fix it. Check "can this process serve requests?" on the health check path, and watch dependencies with separate alarms.

### Fail open: why all-unhealthy targets still receive traffic

If a target group contains only unhealthy targets, the load balancer routes requests to all of them regardless of health status. This is called **fail open**. So "every target is unhealthy but users still get responses" is not a contradiction. It also means that a wrong health check path does not necessarily cause an outage immediately, and the problem can stay hidden until someone looks at `HealthyHostCount`.

## Target States and Reason Codes

| State | Meaning | Typical reason codes |
|------|------|------|
| `initial` | Registering or running the first checks | `Elb.RegistrationInProgress`, `Elb.InitialHealthChecking` |
| `healthy` | Passing | none |
| `unhealthy` | Not responding or failing | `Target.Timeout`, `Target.ResponseCodeMismatch`, `Target.FailedHealthChecks`, `Elb.InternalError` |
| `unused` | Not receiving traffic by configuration | `Target.NotRegistered`, `Target.NotInUse`, `Target.InvalidState`, `Target.IpUnusable` |
| `draining` | Deregistering, finishing in-flight requests | `Target.DeregistrationInProgress` |
| `unavailable` | Health checks disabled | `Target.HealthCheckDisabled` |

The reason code tells you where to start.

- **`Target.Timeout`**: nothing answered in time. Check the target's security group (it must allow the load balancer's security group on the health check port), the network ACLs (the target subnet needs inbound on the health check port and outbound on ephemeral ports 1024-65535), whether the process is listening, and whether the instance is overloaded.
- **`Target.ResponseCodeMismatch`**: the target answered, but not with a success code. A `301` redirect from HTTP to HTTPS or a `401` on an authenticated page are the usual culprits. Point the check at an unauthenticated path or adjust the matcher.
- **`Target.NotInUse`**: the target group is not attached to a listener rule, or the target's Availability Zone is not enabled on the load balancer. Health checks are not the problem here.

The ALB health check request uses the `User-Agent` `ELB-HealthChecker/2.0`, and its `Host` header contains the target's private IP address (plus the port if it is not the default). A web server configured to answer only its domain name can therefore fail health checks while browsers work fine.

## ELB Health Checks and Auto Scaling

Marking a target unhealthy stops traffic to it. It does not replace the instance. By default an Auto Scaling group looks only at EC2 status checks and scheduled events, so an instance whose application has crashed stays in the group forever. You have to turn on ELB health checks:

```bash
aws autoscaling update-auto-scaling-group \
  --auto-scaling-group-name web-asg \
  --health-check-type ELB \
  --health-check-grace-period 300
```

The **health check grace period** is the minimum time a new instance is kept before it can be terminated for failing a health check. The console sets 300 seconds by default when you create a group, but the default is **0 seconds** with the AWS CLI or an SDK. A group created by script with ELB health checks and no grace period can get stuck in a loop: launch, fail while still booting, terminate, launch again.

![Auto Scaling replaces an instance the ALB marks unhealthy only with ELB health checks; with EC2 checks it stays](/diagrams/en/soa-c02-w4-elb-vs-ec2-health-check.svg)

> ⚠️ **Trap**: "Instances show unhealthy in the target group but Auto Scaling does not replace them" means the group still uses EC2 health checks only. "New instances are terminated repeatedly right after launch" means the grace period is shorter than the startup time.

### Where Route 53 fits

ELB health checks choose between targets inside one Region. To move traffic between load balancers, for example to another Region, use Route 53. For an alias record that points to a load balancer, turn on **Evaluate Target Health** so that Route 53 takes the load balancer's health into account in failover or weighted routing. Week 8 covers Route 53 health checks in detail.

## Reading HTTP Errors: Who Produced Them?

The first question for any 4xx or 5xx is whether the load balancer generated it or the target did. CloudWatch separates the two:

- `HTTPCode_ELB_4XX_Count`, `HTTPCode_ELB_5XX_Count`: generated by the load balancer
- `HTTPCode_Target_4XX_Count`, `HTTPCode_Target_5XX_Count`: returned by targets and passed through

If only the target metric rises, look at application logs. If the ELB metric rises, use this table.

![Diagram separating load balancer errors from target errors by CloudWatch metric](/diagrams/en/soa-c02-w4-elb-error-source.svg)

| Code | Meaning on an ALB | What to check |
|------|------|------|
| **460** | The client closed the connection before the idle timeout elapsed | Client timeout shorter than the response time |
| **463** | `X-Forwarded-For` header has too many IP addresses (limit 30) | Proxy chain |
| **464** | Request protocol incompatible with the target group protocol version | gRPC/HTTP/2 settings |
| **502** | Bad gateway: the target reset or closed the connection, sent a malformed response, or the TLS handshake failed | Target keep-alive shorter than the ALB idle timeout, application crashes, Lambda errors |
| **503** | No registered targets, or all of them are `unused` | Target registration, listener rules, enabled Availability Zones |
| **504** | Gateway timeout: connection not established within 10 seconds, or no response within the idle timeout | Slow queries, security group or NACL, ephemeral ports |
| **561** | The identity provider returned an error during listener authentication | IdP configuration, `error_reason` in access logs |

Two of these deserve a note. An intermittent **502** with healthy targets is often a keep-alive mismatch: the ALB reuses a connection that the web server has just closed. Set the server's keep-alive timeout longer than the ALB idle timeout (60 seconds by default). A **503** is about registration, not health. Unhealthy targets alone lead to fail open, while an empty target group has nowhere to send the request.

## Access Logs

Metrics tell you how many errors there were. **Access logs** tell you which request, from which client, to which target, and where the time went.

Key facts for an ALB:

- **Disabled by default.** You cannot analyze last night's incident if the logs were off last night.
- Delivered to S3 as compressed files, one file per load balancer node every 5 minutes. Delivery is eventually consistent and best effort, so do not treat the logs as a complete accounting of every request.
- The bucket must be in the **same Region** as the load balancer. It may belong to another account.
- The only supported bucket encryption is **SSE-S3**. A bucket with SSE-KMS default encryption causes an access denied error.
- The bucket policy must allow the log delivery service principal to write.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "logdelivery.elasticloadbalancing.amazonaws.com"
      },
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::company-alb-logs/prod/AWSLogs/123456789012/*"
    }
  ]
}
```

```bash
aws elbv2 modify-load-balancer-attributes \
  --load-balancer-arn "$ALB_ARN" \
  --attributes \
      Key=access_logs.s3.enabled,Value=true \
      Key=access_logs.s3.bucket,Value=company-alb-logs \
      Key=access_logs.s3.prefix,Value=prod
```

### The fields that solve incidents

| Field | What it tells you |
|------|------|
| `target:port` | Which target handled the request (`-` if it never reached one) |
| `request_processing_time` | From receiving the request to sending it to a target |
| `target_processing_time` | From sending to the target until the response headers start |
| `response_processing_time` | From the target's response headers until the ALB starts sending to the client |
| `elb_status_code` / `target_status_code` | Status the client got / status the target returned |
| `actions_executed` | `forward`, `redirect`, `waf`, `authenticate` and so on |
| `error_reason` | Cause code for authentication, Lambda, or WAF failures |

A processing time of **-1** means the step never completed: the load balancer could not dispatch the request, or no response arrived. A high `target_processing_time` points at the application. An `elb_status_code` of 502 with a `target_status_code` of `-` means the target never produced a usable response.

To search large volumes, query the files in S3 with Athena. Assuming a table `alb_logs` created with the statement from the Athena documentation:

```sql
SELECT target_ip,
       elb_status_code,
       target_status_code,
       count(*) AS requests,
       avg(target_processing_time) AS avg_target_seconds
FROM alb_logs
WHERE elb_status_code >= 500
GROUP BY target_ip, elb_status_code, target_status_code
ORDER BY requests DESC
LIMIT 20;
```

If one `target_ip` stands out, you have a bad instance. If errors spread evenly, suspect a shared dependency or configuration.

> 🔍 **Other logs**: NLB access logs are created **only for TLS listeners** and contain only TLS requests, so a plain TCP listener produces none (use VPC Flow Logs for network-level records). ALB also offers health check logs for troubleshooting failed checks, and newer log delivery options through CloudWatch Logs.

## Removing Targets Without Breaking Requests

Health is only half of the story during deployments and scale-in. When a target is deregistered, it enters `draining`: the load balancer stops sending it new requests but lets in-flight requests finish. The wait is the target group's **deregistration delay**, 300 seconds by default and adjustable from 0 to 3600.

```bash
aws elbv2 modify-target-group-attributes \
  --target-group-arn "$TG_ARN" \
  --attributes Key=deregistration_delay.timeout_seconds,Value=60
```

A very long delay makes every deployment and scale-in slow. A very short one cuts off long requests, and clients see 5xx errors exactly while instances are being replaced. Set it a little above the longest normal request. A burst of errors that lines up with deployment times is a reason to check this value together with the application's own shutdown handling: the process must keep serving until draining ends.

## A Worked Example

Fictional case: every weekday around 9 a.m., an online shop reports a few seconds of errors.

1. CloudWatch shows `HTTPCode_ELB_5XX_Count` rising, while `HTTPCode_Target_5XX_Count` stays flat. The load balancer is producing the errors.
2. `UnHealthyHostCount` is 0, but `TargetResponseTime` climbs just before the errors.
3. The access logs for those minutes show `elb_status_code` 504, `target_status_code` `-`, and one URL, a sales report, on every failed line.
4. The report takes longer than the 60-second idle timeout when the morning batch loads the database.

Adding instances would not help, because each request is slow by itself. The fix belongs to the application (speed up the query or generate the report asynchronously). Raising the idle timeout is a stopgap. Notice the order: metrics narrowed the time and the side, and the logs named the request.

## Alarms Worth Having

```bash
# Alarm when any target stays unhealthy
aws cloudwatch put-metric-alarm \
  --alarm-name "web-unhealthy-hosts" \
  --namespace AWS/ApplicationELB \
  --metric-name UnHealthyHostCount \
  --dimensions Name=TargetGroup,Value=targetgroup/web/0123456789abcdef \
               Name=LoadBalancer,Value=app/web-alb/abcdef0123456789 \
  --statistic Maximum \
  --period 60 \
  --evaluation-periods 3 \
  --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold \
  --alarm-actions "arn:aws:sns:ap-northeast-2:123456789012:ops-alert"
```

Pair it with `HealthyHostCount` (capacity left), `TargetResponseTime` (latency), and the two 5XX metrics. Because of fail open, an alarm on unhealthy hosts may be the only sign that something is wrong while users still get answers.

## Troubleshooting Order

1. **Which side produced the error?** ELB metric or target metric.
2. **What do the targets look like?** `describe-target-health` and the reason code.
3. **Which requests failed?** Access logs: target, status codes, processing times.
4. **Why?** Application logs, security groups, NACLs, keep-alive, and timeouts.

---

## 📝 Practice Questions

**Question 1.** Targets behind an ALB show `unhealthy` with the reason `Target.ResponseCodeMismatch`. Users report no errors. The health check path is `/`, which the application now redirects to a login page with a 302. What should be done?

A) Open the health check port in the network ACL of the load balancer subnets for all sources  
B) Use a path that returns 200 without login, or add 302 to the matcher  
C) Increase the health check timeout from 5 seconds to 120 seconds  
D) Turn on cross-zone load balancing for the target group  

**Answer: B**  
Explanation: The reason code says the target answered with a code outside the matcher. A dedicated unauthenticated path is the cleanest fix, and widening the matcher also works. A and C address connectivity and slowness, which would appear as `Target.Timeout`. D does not change health check results. Users see no errors because a group with only unhealthy targets fails open.

---

**Question 2.** An Auto Scaling group behind an ALB keeps instances whose web process has crashed. The target group marks them unhealthy, but they are never replaced. What is the fix?

A) Lower the unhealthy threshold and interval of the target group health check  
B) Enable EC2 detailed monitoring on the launch template  
C) Add a lifecycle hook for instance termination  
D) Turn on ELB health checks for the Auto Scaling group  

**Answer: D**  
Explanation: By default the group considers only EC2 status checks and scheduled events, which stay green when just the application fails. Turning on ELB health checks lets the group replace those instances. A only changes how quickly the target is marked. B affects metric frequency. C runs actions during termination but never triggers it.

---

**Question 3.** Users intermittently receive 502 errors. Targets are healthy, and `HTTPCode_Target_5XX_Count` is zero. The web server's keep-alive timeout is 5 seconds and the ALB idle timeout is 60 seconds. What is the most likely fix?

A) Raise the web server keep-alive timeout above the ALB idle timeout  
B) Register more targets so that the load balancer stops returning 503  
C) Raise the ALB idle timeout to 300 seconds  
D) Lower the health check interval to 5 seconds  

**Answer: A**  
Explanation: The server closes idle connections that the ALB still intends to reuse, so requests sent on them fail with 502. The server must keep connections open longer than the load balancer does. C makes the mismatch worse. B and D do not address connection reuse.

---

**Question 4.** An operator enables ALB access logs to a bucket that uses SSE-KMS default encryption and receives an access denied error, although the bucket policy grants `logdelivery.elasticloadbalancing.amazonaws.com` permission to write. What is the cause?

A) The bucket must be in a different Region from the load balancer  
B) Access logs require S3 versioning on the bucket  
C) ALB access logs support only SSE-S3 for bucket encryption  
D) The policy must name the Auto Scaling service-linked role instead  

**Answer: C**  
Explanation: For ALB access logs, SSE-S3 is the only supported server-side encryption option. The bucket must be in the same Region as the load balancer, so A is backwards. Versioning is not required, and the Auto Scaling role plays no part in log delivery.

---

**Question 5.** Requests to an ALB return 503. The team recently replaced the Auto Scaling group. What should be checked first?

A) Whether the application takes longer than the idle timeout to respond  
B) Whether the client sends more than 30 addresses in `X-Forwarded-For`  
C) Whether the health check success code is 200  
D) Whether any targets are registered in the target group used by the listener rule  

**Answer: D**  
Explanation: An ALB returns 503 when the target group has no registered targets or all of them are `unused`. A new Auto Scaling group that is not attached to the target group is a classic cause. A would give 504, B gives 463, and C would make targets unhealthy, which leads to fail open rather than 503.

---

**Question 6.** A few requests are very slow. Which information in ALB access logs shows whether the delay is in the application?

A) `target_processing_time` for those requests, grouped by target  
B) `chosen_cert_arn` for those requests, grouped by domain name  
C) `matched_rule_priority` for those requests, grouped by rule  
D) `received_bytes` for those requests, grouped by client  

**Answer: A**  
Explanation: `target_processing_time` measures the time from sending the request to the target until the response headers start, which is essentially application time, and grouping by target exposes a single slow instance. The certificate, rule priority, and request size may be useful context but do not measure delay.
