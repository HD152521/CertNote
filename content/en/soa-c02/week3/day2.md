# Day 2 - CloudWatch Dashboards: Cross-Account Aggregation, Variables, Observability Design

Conference room TV shows rotating CloudWatch dashboard. Someone asks "shouldn't you understand service status glance at that screen?" Honest operator answers: "Theoretically yes, but even seeing something odd, don't know where to start." Dashboard existence ≠ dashboard meaning.

Today covers CloudWatch Dashboard widget structure, JSON body, cross-account/region Observability, Dashboard Variables. Simultaneously, based on the Google SRE **Golden Signals** and a layered observability hierarchy, design dashboards where "seeing screen → understanding."

## Observability's Three Pillars and CloudWatch's Position

Observability originated control theory. Kalman (1960) first used "completely estimate internal system state from external outputs" as control theory term. Modern operations engineering: estimate system internals via three signals — Logs, Metrics, Traces.

CloudWatch covers all three. CloudWatch Metrics (quantifiable numbers), CloudWatch Logs (structured/unstructured text), X-Ray Traces (request paths) integrate as dashboard widgets. Dashboard = "observability entry point" cross-referencing three signals.

> 💡 **Related theory**: Cindy Sridharan's *Distributed Systems Observability* (O'Reilly, 2018) defines modern observability as ability to explore "unknown unknowns." Traditional monitoring detects known failure patterns via threshold; observability tracks novel failure types through clues. CloudWatch dashboard should be visual exploration start.

## Widget Types: When Use What?

Dashboard arranges widgets on 24-column grid. Each widget type suits different scenarios.

| Widget | Best use | Antipattern |
|--------|----------|-------------|
| **Line** | Time-series trend, comparison | Instantaneous values, poor readability |
| **Stacked Area** | Component-by-component sum | Vastly different values hide small ones |
| **Number** | Current single KPI | Multiple numbers, contextless confusion |
| **Gauge** | 0-100% utilization | Absolute values poorly suited |
| **Bar** | Category comparison (by region, service) | Time-series, pattern invisible |
| **Pie** | Ratios (5 items max) | Similar values, difference imperceptible |
| **Logs Insights** | Real-time query results, error samples | Large queries, slow widget load |
| **Alarm Status** | Alarm state grid, service status board | Too many, readability collapses |
| **Text** | Section titles, descriptions, links | Excessive explanation text, space wasted |
| **Custom (iframe)** | Grafana panels, external viz | CORS, security policy constraints |

> 💡 **Related theory**: Edward Tufte's *The Visual Display of Quantitative Information* (1983) classic. Tufte's "data-ink ratio" principle: maximum ink representing actual data. Unnecessary gridlines, excessive 3D, decoration impede data transmission. Same applies CloudWatch. Widget title, unit, Y-axis range must be clear.

## Dashboard JSON Structure and IaC Management

Dashboard fully represented by JSON. Managing this JSON as CloudFormation `AWS::CloudWatch::Dashboard` resource versions dashboard code.

```json
{
  "widgets": [
    {
      "type": "metric",
      "x": 0, "y": 0, "width": 12, "height": 6,
      "properties": {
        "title": "ALB Requests & 5xx Error Rate (1min aggregate)",
        "metrics": [
          ["AWS/ApplicationELB", "RequestCount",
           "LoadBalancer", "app/prod-alb/abc123",
           {"stat": "Sum", "label": "Requests", "yAxis": "right"}],
          [{"expression": "errors/requests*100",
            "label": "5xx Error Rate (%)", "id": "errorRate", "yAxis": "left"}],
          ["AWS/ApplicationELB", "HTTPCode_Target_5XX_Count",
           "LoadBalancer", "app/prod-alb/abc123",
           {"id": "errors", "visible": false, "stat": "Sum"}],
          ["AWS/ApplicationELB", "RequestCount",
           "LoadBalancer", "app/prod-alb/abc123",
           {"id": "requests", "visible": false, "stat": "Sum"}]
        ],
        "period": 60,
        "view": "timeSeries",
        "yAxis": {
          "left": {"min": 0, "max": 100, "label": "Error Rate (%)"},
          "right": {"min": 0, "label": "Request Count"}
        },
        "annotations": {
          "horizontal": [{"value": 5, "color": "#ff6600", "label": "5% Error Threshold"}]
        },
        "region": "ap-northeast-2"
      }
    },
    {
      "type": "log",
      "x": 12, "y": 0, "width": 12, "height": 6,
      "properties": {
        "title": "Recent Errors (Real-time)",
        "query": "SOURCE '/aws/lambda/order-service' | fields @timestamp, @message | filter @message like /ERROR|FATAL/ | sort @timestamp desc | limit 20",
        "region": "ap-northeast-2",
        "view": "table"
      }
    }
  ]
}
```

Dual Y-axes (error rate % + request count absolute) useful viewing different-scale metrics' correlation. Traffic increase → error rate also rise? Or error rate fixed, error count increases?

## Cross-Account/Cross-Region Observability: Internals

Multi-account CloudWatch per-account console = operational inefficiency. AWS GA'd 2022 **CloudWatch Cross-Account Observability (OAM)**. OAM = **Observability Access Manager**.

Simple architecture: **Sink** in Monitoring Account, Source Accounts create **Link** toward Sink. Link connected → Source Account Metrics, Logs, Traces transparently visible Monitoring Account CloudWatch console.

```bash
# 1. Create Sink in Monitoring Account
SINK_ARN=$(aws oam create-sink \
  --name "prod-observability-sink" \
  --query 'Arn' --output text)

# 2. Set access policy (which accounts can Link)
aws oam put-sink-policy \
  --sink-identifier "$SINK_ARN" \
  --policy '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {
        "AWS": ["arn:aws:iam::111122223333:root",
                "arn:aws:iam::444455556666:root",
                "arn:aws:iam::777788889999:root"]
      },
      "Action": ["oam:CreateLink", "oam:UpdateLink"],
      "Resource": "*"
    }]
  }'

# 3. Create Link in each Source Account
aws oam create-link \
  --label-template '$AccountName-$AccountId' \
  --resource-types \
    AWS::CloudWatch::Metric \
    AWS::Logs::LogGroup \
    AWS::XRay::Trace \
  --sink-identifier "$SINK_ARN"
```

![Each source account creates a Link pointing at the monitoring account's Sink; once linked, the source account's Metrics, Logs and Traces become visible, read-only, in the monitoring account's CloudWatch console](/diagrams/en/soa-c02-w3-cross-account-obs.svg)

Dashboard widget referencing other-account metrics specifies `accountId` and `region`.

```json
{
  "metrics": [
    ["AWS/EC2", "CPUUtilization", "InstanceId", "i-aaa111bbb",
     {"accountId": "111122223333", "region": "ap-northeast-2",
      "label": "Prod EC2 CPU (Account A)"}],
    ["AWS/EC2", "CPUUtilization", "InstanceId", "i-ccc333ddd",
     {"accountId": "444455556666", "region": "us-east-1",
      "label": "DR EC2 CPU (Account B, us-east-1)"}]
  ]
}
```

> 🔍 **Deeper context**: OAM internal = IAM role-based delegation. Monitoring Account CloudWatch service Assumes pre-created service-linked role in Source Account, reads data. No actual replication — instead Monitoring Account CloudWatch console directly calls Source Account CloudWatch API. So Source Account data stays Source Account; Monitoring Account provides "read-only transparent view." Key difference: Metric Stream (physically copies data) vs OAM (read delegation).

> 📚 **Case study**: Large Korean e-commerce platform operates 30+ AWS accounts. Operations team previously logged each account separately; 2021 migrated to unified Monitoring Account. Post-OAM MTTD (Mean Time To Detect) dropped average 8min→3min per internal talk. Single dashboard cross-account alarms, incident spreading between accounts detected much faster.

## Comparison with Other Platforms

| Item | CloudWatch Dashboard | Grafana (OSS) | Datadog |
|------|---------------------|---------------|---------|
| Data source | CloudWatch native | Multi-source | Datadog native + integrations |
| Cross-account | OAM support | IAM role config | Account integration |
| Pricing | 3 free, then $3/month | OSS free, hosted paid | Usage-based |
| Code definition | JSON (CloudFormation) | JSON (Grafana API) | Terraform Provider |
| Alarm overlay | Alarm Status widget | Annotation | Monitor Alert |
| Logs integration | Logs Insights widget | External source | Log Management |

GCP Cloud Monitoring uses MQL (Monitoring Query Language), more flexible than CloudWatch but steeper learning. Azure Monitor introduces Workbooks (interactive report concept), closer analysis than dashboard. CloudWatch strength = AWS native integration.

## Golden Signals and Hierarchical Dashboard Design

Google SRE Book (2016) Chapter 4 proposes **Four Golden Signals**: Latency (delay), Traffic (throughput), Errors (error rate), Saturation (saturation). Well-showing these four captures 90% service state.

Practical dashboard design effective at three-level structure:

**Level 1 — Executive Dashboard (Business KPI)**
- Visitor count, payment completion, revenue (business metrics)
- Whole service availability (single number)
- 1 dashboard, <10 widgets

**Level 2 — Service Dashboard (Golden Signals)**
- Per-service p50/p95/p99 latency
- Request count & error rate
- Key resource saturation (CPU, memory, queue depth)
- 1 dashboard per service

**Level 3 — Operational Dashboard (drill-down)**
- Specific instance/Lambda/RDS detail metrics
- Opened during incident analysis

Most operations teams display Level 2 dashboard on TV. Level 1 for executive reports, Level 3 for per-incident review.

## Dashboard Variables: One Dashboard, Multiple Environments

Variables make dashboard dynamic. Dropdown selecting environment (dev/stage/prod) or instance changes all widgets simultaneously.

```json
{
  "variables": [
    {
      "type": "property",
      "property": "InstanceId",
      "inputType": "select",
      "id": "InstanceId",
      "label": "EC2 Instance",
      "visible": true,
      "search": {
        "expression": "SEARCH('{AWS/EC2,InstanceId} MetricName=\"CPUUtilization\"', 'Average', 60)",
        "populateFrom": "InstanceId"
      }
    },
    {
      "type": "property",
      "property": "FunctionName",
      "inputType": "select",
      "id": "FunctionName",
      "label": "Lambda Function",
      "visible": true,
      "values": [
        {"label": "order-service", "value": "order-service"},
        {"label": "payment-service", "value": "payment-service"},
        {"label": "notification-service", "value": "notification-service"}
      ]
    }
  ],
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/EC2", "CPUUtilization", "InstanceId", "${InstanceId}"]
        ]
      }
    }
  ]
}
```

Insert variables like `${InstanceId}` into metric Dimension values. SEARCH expressions auto-populate Variables; new instances auto-add dropdown without dashboard modification.

> 🔍 **Deeper context**: Variable `search` type leverages CloudWatch SEARCH function dynamically populating metric Dimension values current account/region. Pattern type makes metric name itself variable. E.g., `{AWS/EC2,InstanceId}` namespace MetricName pattern → dropdown selecting CPUUtilization/NetworkIn/DiskReadOps creates "universal EC2 dashboard." Caveat: SEARCH-based Variables dynamically fetch results, slightly longer dashboard load.

## Amazon Managed Service for Prometheus and Amazon Managed Grafana

Container teams often arrive with Prometheus exporters and Grafana dashboards already in place. The operational question is not "CloudWatch or Prometheus" but "who runs the Prometheus server and the Grafana server". AWS offers a managed version of each, and the two solve different halves of the problem: one **stores and queries** metrics, the other **visualizes** them.

**Amazon Managed Service for Prometheus (AMP)** is a serverless, Prometheus-compatible metrics service. You query it with PromQL, data is replicated across three Availability Zones, and there are no servers or storage volumes to size. Metrics are retained for 150 days by default, and retention can be raised to 1,095 days. It works with Amazon EKS as well as self-managed Kubernetes.

Metrics get into a workspace in one of two ways:

- **Remote write**: a Prometheus server or an OpenTelemetry collector that you already run sends samples to the workspace endpoint. You keep operating the collector.
- **AWS managed collector (scraper)**: an agentless scraper pulls metrics from an EKS cluster, so there is nothing to install or patch in the cluster. The cluster needs private endpoint access enabled, the scraper must be in the same Region, and the minimum scrape interval is 30 seconds.

```bash
# 1. Create a workspace
aws amp create-workspace --alias prod-metrics

# 2. Let the managed collector scrape an EKS cluster
aws amp create-scraper \
  --source eksConfiguration="{clusterArn=$CLUSTER_ARN,subnetIds=[$SUBNET_1,$SUBNET_2]}" \
  --scrape-configuration configurationBlob="$BASE64_SCRAPE_CONFIG" \
  --destination ampConfiguration="{workspaceArn=$WORKSPACE_ARN}"
```

**Amazon Managed Grafana (AMG)** runs Grafana workspaces for you. A workspace can read from CloudWatch, Amazon Managed Service for Prometheus, X-Ray, Amazon OpenSearch Service and third-party sources, so one panel can sit next to another even though the data lives in different systems. Users sign in through **IAM Identity Center or SAML 2.0**, and pricing is per active user.

| Requirement | Choose |
|-------------|--------|
| AWS service metrics and alarms, little setup | CloudWatch metrics and Dashboards |
| Existing PromQL queries and exporters, no Prometheus servers to run | Amazon Managed Service for Prometheus |
| One view across several data sources, access through corporate SSO | Amazon Managed Grafana |
| Both of the above | AMP as the store, AMG as the screen |

> ⚠️ **Pitfall**: AMP is not a dashboard. It stores and answers PromQL queries, so a team that says "we enabled AMP but see no graphs" still needs Grafana (managed or self-hosted) pointed at the workspace. In the other direction, AMG stores no application metrics of its own; deleting the data source leaves empty panels.

## Automatic Dashboards and Container Insights

Enabling service auto-creates default dashboard. EC2, Lambda, RDS, DynamoDB, API Gateway main targets. Auto-dashboard unmodifiable but useful "starting point." Add missing metrics, connections in custom dashboard.

Container Insights = automatic dashboard for ECS/EKS. Cluster, service, Task, Pod-level CPU/memory/network auto-collected, pre-configured dashboard. On EKS the CloudWatch agent is deployed to the nodes (typically through the CloudWatch Observability add-on). On ECS, Container Insights is switched on with a cluster or account setting; an agent daemon is needed only when you also want EC2 instance-level metrics. Day 3 covers both installations.

## Dashboard Sharing and Security

- **IAM user sharing**: Grant dashboard read permission account IAM users
- **SSO/Identity Center**: Federation users org-wide
- **Public Sharing**: URL access without auth

> ⚠️ **Pitfall**: Public Sharing convenient but risky. Dashboard-displayed EC2 IDs, traffic patterns, error messages, IP addresses exposed externally. Single instance ID lets attacker know "which instance externally exposed," "peak traffic timing." Public Sharing limited "demo" or "completely non-sensitive data only."

## Cost Structure

- First 3 dashboards free
- 4th dashboard onward $3/month each
- 500 dashboard limit/account (default)
- Auto-dashboards not counted

50 teams each creating dashboard = $141/month dashboard cost. Negligible amount, but "dashboard governance" absent → often hundreds duplicate dashboards. CloudFormation JSON management → prevent duplication, cost tracking.

> 💡 **Related theory**: Amazon "Two-Pizza Team" principle like (Jeff Bezos), dashboard similarly "one service dashboard + one operational dashboard per team" appropriate. Dashboard fatigue = Alert fatigue phenomenon. Too many dashboards → "which dashboard view" unknown. A useful rule: build a dashboard to answer a question, not just to have one.

## Summary

Dashboard = "observability tool," not "resolution tool." Find issue in dashboard → alarms and automation respond, dashboard adds context. Operator waking 3am directly watching TV dashboard unsustainable. Alarms detect "something wrong," dashboard shows "how wrong, what correlates" — proper design division.

---

## 📝 Practice Problems

**Problem 1.** Company 5 AWS accounts (Dev/Stage/Prod/DR/Log). Operations wants single dashboard viewing Prod+DR EC2 CPU simultaneously. Correct sequence?

A) CloudFormation StackSet that deploys an identical dashboard into every one of the five accounts, each reading its own metrics
B) OAM Sink in Monitoring Account → Link in Prod/DR → dashboard widget specifies accountId
C) Cross-Region auto-supported, no setup needed
D) Each account separate dashboard, switch tabs

**Answer: B**

Explanation: OAM (CloudWatch Cross-Account Observability) standard config. Sink = Monitoring Account receives; Link = Source Accounts send. Widget metric definition accountId = multiple-account metrics single widget. StackSet each-account same dashboard = still per-account login needed.

---

**Problem 2.** Operations wants single dashboard dev/staging/production dropdown-switching. What feature?

A) Create 3 dashboards, provide URL links
B) Search Expression that draws the metrics of every environment together in a single graph widget
C) Dashboard Variables — Values environment resource IDs, widget variable reference
D) CloudFormation parameters deploy environment-specific dashboards

**Answer: C**

Explanation: Dashboard Variables designed this purpose. Dropdown-type variable environment dev/stage/prod resource IDs Values, widget metrics `${EnvironmentId}` reference. Dropdown change → all widgets change. 3 separate dashboards = 3x maintenance burden.

---

**Problem 3.** Display 100 EC2 CPUs single graph, new instances auto-included?

A) Manually list all 100 instance IDs in the widget and add each new ID by hand after launch
B) Lambda function that rewrites the dashboard body once a day with the current instance list
C) Graph the Auto Scaling group average CPU metric instead of the per-instance metrics
D) SEARCH expression: `SEARCH('{AWS/EC2,InstanceId} MetricName="CPUUtilization"', 'Average', 60)`

**Answer: D**

Explanation: SEARCH expression dynamically retrieves metrics matching namespace, Dimension pattern. New instance starts → CPUUtilization metric auto-published → auto-included SEARCH result. Manual listing → update per new instance. ASG metrics only group average, no per-instance tracking.

---

**Problem 4.** Public Sharing dashboard URL external partner. Security risks?

A) Instance IDs, traffic patterns, error messages exposed without auth
B) Partner can terminate EC2 instances
C) IAM policy auto-changes
D) AWS charges reach external partner

**Answer: A**

Explanation: Public Sharing = anyone with URL sees dashboard. Instance IDs, error patterns, traffic spike patterns = useful attacker info. Read-only so can't directly modify, but information exposure risk. External sharing needs SSO users or separate read-only IAM account.

---

**Problem 5.** A platform team runs several EKS clusters. Developers already write PromQL, but the team no longer wants to operate Prometheus servers, their storage, or collector agents inside the clusters. Which setup fits?

A) Install a self-managed Prometheus on a larger EC2 instance and attach a bigger EBS volume for retention
B) Amazon Managed Service for Prometheus workspace with the AWS managed collector scraping the EKS clusters
C) Amazon Managed Grafana workspace alone, with the clusters added to it as the place where metrics are stored
D) CloudWatch dashboard with a SEARCH expression over the AWS/EC2 namespace for the worker nodes

**Answer: B**

Explanation: AMP stores the metrics and answers PromQL, and the managed collector scrapes EKS without an agent to run. Self-managed Prometheus keeps the operational work. AMG visualizes data but is not the metric store. EC2 namespace metrics do not include application metrics exposed in Prometheus format.

---

**Problem 6.** Operators want one set of panels that combines CloudWatch metrics and Amazon Managed Service for Prometheus metrics. People must sign in with the corporate identity provider, and nobody wants to patch a Grafana server. What should they use?

A) A CloudWatch dashboard shared publicly by URL so that every operator can open it without an AWS account
B) Grafana OSS on an Auto Scaling group behind an ALB, with local user accounts created for each operator
C) The Prometheus workspace on its own, since it includes dashboards and user management for operators
D) Amazon Managed Grafana with both data sources and IAM Identity Center or SAML sign-in

**Answer: D**

Explanation: Amazon Managed Grafana reads from both CloudWatch and AMP and authenticates through IAM Identity Center or SAML 2.0, with no server to maintain. Public sharing removes authentication, self-hosted Grafana brings back patching, and AMP has no dashboard layer.
