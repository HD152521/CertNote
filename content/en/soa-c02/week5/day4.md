# Day 4 - SSM Advanced Automation and Event-Driven Operations: Parameter Store, Session Manager, Runbooks, EventBridge

In July 2019, security researcher Paige Thompson stole over 106 million credit card application records from Capital One. The attack path was this: via an SSRF vulnerability in WAF, she accessed `http://169.254.169.254/latest/meta-data/iam/security-credentials/` to steal EC2's temporary IAM credentials, then used those credentials to extract 30TB of data from 700+ S3 buckets. One of the root causes was **IMDSv1 (metadata access without authentication)**. Today's Session Manager provides a way to access instances securely without SSH keys or IMDSv1, and Parameter Store provides a way to keep credentials out of hardcoded code.

Today we cover the "advanced automation" triple of SSM and what starts it. Centralize configuration with Parameter Store, replace SSH/RDP with Session Manager, automate complex operational workflows with Automation Runbook, and connect events to those actions with EventBridge and S3 event notifications. We finish with the AI-assisted tools that SOA-C03 adds, AWS DevOps Agent and Kiro.

## Parameter Store: Centralized Repository for Configuration and Secrets

Parameter Store appears as a simple key-value store, but from an operational perspective plays a crucial role. "Separation of code and configuration" (12-Factor App, Factor III) is a foundational principle of modern applications. Storing DB passwords or API keys in environment variables or config files risks exposing secrets in version control. Parameter Store solves this problem.

**Design Principles for Parameter Hierarchy:**

```
Recommended pattern: /app-name/environment/component/key

Example:
/myapp/prod/database/host
/myapp/prod/database/port
/myapp/prod/database/password     ← SecureString (KMS encrypted)
/myapp/prod/api/stripe-key        ← SecureString
/myapp/prod/feature/new-search    ← String (Feature Flag)
/shared/global/slack-webhook-url  ← String (shared config)
```

Using hierarchical structure enables `GetParametersByPath` to fetch all parameters under a path in one call. A Lambda function or EC2 User Data can load the entire `/myapp/prod/` subtree with a single API call.

**Standard vs Advanced Comparison:**

| Item | Standard | Advanced |
|------|----------|----------|
| Max parameters per account/region | 10,000 | 100,000 |
| Max value size | 4KB | 8KB |
| Parameter Policies | Not supported | Expiration, change notification, NoChange notification |
| Throughput (TPS) | 40 TPS (default) | 1,000 TPS (additional charge) |
| Cost | Free | $0.05/parameter/month + API charges |

**Parameter Policies (Advanced tier only):**

```bash
# Create Advanced parameter + expiration policy
aws ssm put-parameter \
  --name "/myapp/prod/temp-access-token" \
  --value "$(openssl rand -base64 32)" \
  --type SecureString \
  --key-id "alias/myapp-key" \
  --tier Advanced \
  --policies '[
    {
      "Type": "Expiration",
      "Version": "1.0",
      "Attributes": {
        "Timestamp": "2026-12-31T00:00:00Z"
      }
    },
    {
      "Type": "ExpirationNotification",
      "Version": "1.0",
      "Attributes": {
        "Before": "14",
        "Unit": "days"
      }
    },
    {
      "Type": "NoChangeNotification",
      "Version": "1.0",
      "Attributes": {
        "After": "30",
        "Unit": "days"
      }
    }
  ]'
```

- `Expiration`: Auto-delete parameter on specified date (useful for temporary credential management)
- `ExpirationNotification`: Send EventBridge → SNS → operator alert N days before expiration
- `NoChangeNotification`: Alert if value unchanged for N days (detect forgotten parameters)

> 💡 **Related Theory**: Parameter Store's hierarchical structure and Policy concept resemble Linux filesystem inode structure. Files (parameters) carry metadata (Policies), and directories (path hierarchies) provide logical grouping. Like POSIX's "everything is a file" philosophy, AWS unifies operational configuration as "everything is Parameter." Version management (all changes automatically preserved) follows Git's commit history model, enabling rollback.

**Integration with Multiple Services:**

```bash
# Dynamic reference in CloudFormation
# template.yaml
DBPassword:
  !Sub '{{resolve:secretsmanager:${SecretArn}:SecretString:password}}'
  
# Or from Parameter Store
DBHost:
  !Sub '{{resolve:ssm:/myapp/prod/database/host}}'

# Use in EC2 User Data
#!/bin/bash
DB_HOST=$(aws ssm get-parameter \
  --name "/myapp/prod/database/host" \
  --query 'Parameter.Value' --output text)
echo "DB_HOST=$DB_HOST" >> /etc/environment

# Use in Lambda (safer than environment variables)
import boto3
ssm = boto3.client('ssm')

def get_config(path):
    params = ssm.get_parameters_by_path(
        Path=path,
        Recursive=True,
        WithDecryption=True
    )
    return {p['Name'].split('/')[-1]: p['Value'] 
            for p in params['Parameters']}

config = get_config('/myapp/prod/')
db_password = config['password']  # No hardcoding in code
```

## Parameter Store vs Secrets Manager: When to Use What

These two services are frequently confused. The decision criteria are clear.

| Criterion | Parameter Store | Secrets Manager |
|-----------|-----------------|-----------------|
| **Automatic Rotation** | No | Yes (RDS, Redshift, DocumentDB, Lambda integration) |
| **Cross-Region Replication** | No | Yes |
| **Cross-Account Sharing** | Advanced + Resource Policy | Yes (native support) |
| **Cost** | Free/cheap | $0.40/secret/month + $0.05 per 10,000 API |
| **Value Size** | 4KB/8KB | 64KB |
| **Primary Use Cases** | App config, Feature Flags, static secrets | DB password auto-rotation, OAuth tokens |

**Decision Flow:**

```
Is automatic rotation needed?
    ├── Yes → Secrets Manager
    └── No
         │
         Is cross-region replication needed?
         ├── Yes → Secrets Manager
         └── No → Parameter Store
                  │
                  Is value > 4KB or do you need Policies?
                  ├── Yes → Parameter Store Advanced
                  └── No → Parameter Store Standard (free)
```

> 📚 **Case Study**: Startup D initially stored RDS password in Parameter Store SecureString. Three months later, security audit required "DB password rotation every 90 days." Parameter Store lacks auto-rotation, requiring manual password change and Parameter update every 90 days. Eventually migrated to Secrets Manager with RDS and Lambda integration for auto-rotation. Initial architecture choice matters.

## Session Manager: Access Instances Without Port 22

Session Manager is AWS managed access tool that completely replaces SSH and RDP. Internally, SSM Agent creates a WebSocket-based Session Channel, forming an encrypted tunnel between operator CLI and EC2 instance.

**Traditional Bastion vs Session Manager Architecture:**

```
Traditional SSH/Bastion approach:
Operator → [Internet] → Bastion(port 22 open) → SSH key auth → EC2(port 22 open)
                                              ↑ 2 attack surfaces

Session Manager approach:
Operator → AWS API(HTTPS) → SSM Service → SSM Agent(outbound 443 only) → EC2
                                       ↑ 0 inbound ports
```

**Session Manager Security Layers:**

1. **IAM Authentication**: Only users/roles with `ssm:StartSession` permission can connect
2. **Resource Conditions**: IAM policy restricts access to specific instances by tag
3. **MFA Enforcement**: Add `aws:MultiFactorAuthPresent: true` condition to IAM policy
4. **Auto Logging**: All session input/output automatically saved to S3/CloudWatch Logs
5. **Session Timeout**: `idleSessionTimeout`, `maxSessionDuration`
6. **KMS Encryption**: Session logs encrypted with KMS

**Granular Access Control (IAM Policy):**

```json
// "Allow access to dev tag instances, deny prod" policy
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": {
        "StringEquals": {
          "ssm:resourceTag/Environment": ["dev", "stage"]
        },
        "BoolIfExists": {
          "aws:MultiFactorAuthPresent": "true"
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "ssm:DescribeSessions",
        "ssm:GetConnectionStatus",
        "ssm:DescribeInstanceInformation"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": "ssm:TerminateSession",
      "Resource": "arn:aws:ssm:*:*:session/${aws:username}-*"
    }
  ]
}
```

**Session Manager Practical Usage:**

```bash
# Start basic session
aws ssm start-session --target i-0123456789abcdef0

# Execute specific command (without Interactive)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartInteractiveCommand \
  --parameters '{"command":["sudo journalctl -u nginx --no-pager -n 50"]}'

# Port forwarding: access RDS via local port (no inbound SG on RDS needed!)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters '{
    "host": ["mydb.cluster-abc.ap-northeast-2.rds.amazonaws.com"],
    "portNumber": ["5432"],
    "localPortNumber": ["5432"]
  }'
# Then locally: psql -h localhost -p 5432 -U admin mydb

# Remote host forwarding (using EC2 as relay)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["80"],"localPortNumber":["8080"]}'
```

**Session Manager Audit Configuration:**

```bash
# Update Session Preferences Document (account-wide)
aws ssm update-document \
  --name "SSM-SessionManagerRunShell" \
  --content '{
    "schemaVersion": "1.0",
    "description": "SSM Session Manager Preferences",
    "sessionType": "Standard_Stream",
    "inputs": {
      "s3BucketName": "session-audit-logs",
      "s3KeyPrefix": "sessions",
      "s3EncryptionEnabled": true,
      "cloudWatchLogGroupName": "/ssm/sessions",
      "cloudWatchEncryptionEnabled": true,
      "kmsKeyId": "alias/ssm-sessions",
      "idleSessionTimeout": "20",
      "maxSessionDuration": "60",
      "runAsEnabled": true,
      "runAsDefaultUser": "ssm-user"
    }
  }' \
  --document-version '$LATEST'
```

> 🔍 **Deeper Dive**: Session Manager's `runAsEnabled` and `runAsDefaultUser` are important security features. When enabled, all sessions run as `ssm-user` (or specified user). The `RunAsUser` tag also supports mapping IAM User to Linux OS User. If IAM User sets `SessionManagerRunAs` tag to `ec2-user`, that user's session executes as `ec2-user`. This makes it possible to track in session logs who (IAM User) connected as which OS user.

**Session Manager in Private VPC:**

```bash
# Create 3 Interface Endpoints (Session Manager without internet)
for service in ssm ssmmessages ec2messages; do
  aws ec2 create-vpc-endpoint \
    --vpc-id vpc-0123456789abcdef0 \
    --vpc-endpoint-type Interface \
    --service-name com.amazonaws.ap-northeast-2.$service \
    --subnet-ids subnet-abc subnet-xyz \
    --security-group-ids sg-ssm-endpoints \
    --private-dns-enabled
done
# After this, can completely remove port 22/3389 security group rules
```

## Automation Runbook: Codify Complex Operational Tasks

Automation Runbook (SSM Document Type: Automation) bundles multi-step tasks with sequencing, conditionals, and loops into a workflow engine. It transforms complex manual work like "patch EC2, reboot, health check post-reboot, rollback on failure" into code.

![Several triggers starting an SSM Automation runbook that runs step by step](/diagrams/en/soa-c02-w5-automation-runbook.svg)

**Runbook Action Types:**

| Action | Purpose |
|--------|---------|
| `aws:runCommand` | Execute Run Command |
| `aws:executeAwsApi` | Call arbitrary AWS API |
| `aws:waitForAwsResourceProperty` | Wait for resource state (polling) |
| `aws:assertAwsResourceProperty` | Validate resource property |
| `aws:createStack` | Create CloudFormation Stack |
| `aws:sleep` | Wait |
| `aws:branch` | Conditional branch |
| `aws:loop` | Iteration |
| `aws:approve` | Wait for human approval |
| `aws:invokeLambdaFunction` | Invoke Lambda |
| `aws:changeInstanceState` | Change EC2 state |

**Practical Runbook: Zero-Downtime Patch Sequence:**

```yaml
schemaVersion: '0.3'
description: Zero-downtime patch sequence with ELB deregistration
assumeRole: '{{ AutomationAssumeRole }}'
parameters:
  InstanceId:
    type: String
    description: EC2 Instance ID to patch
  TargetGroupArn:
    type: String
    description: ALB Target Group ARN
  AutomationAssumeRole:
    type: String

mainSteps:
  # Step 1: Deregister from ELB
  - name: DeregisterFromTargetGroup
    action: aws:executeAwsApi
    inputs:
      Service: elbv2
      Api: DeregisterTargets
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
    outputs:
      - Name: DeregisterStatus
        Selector: $.ResponseMetadata.HTTPStatusCode

  # Step 2: Wait for draining to complete (max 300s)
  - name: WaitForDraining
    action: aws:waitForAwsResourceProperty
    timeoutSeconds: 300
    inputs:
      Service: elbv2
      Api: DescribeTargetHealth
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
      PropertySelector: '$.TargetHealthDescriptions[0].TargetHealth.State'
      DesiredValues:
        - unused
        - ''

  # Step 3: Create EBS snapshot
  - name: CreateSnapshot
    action: aws:executeAwsApi
    inputs:
      Service: ec2
      Api: CreateSnapshot
      VolumeId: '{{ getVolumeId.VolumeId }}'
      Description: 'Pre-patch snapshot {{ InstanceId }}'
    outputs:
      - Name: SnapshotId
        Selector: $.SnapshotId

  # Step 4: Apply patches
  - name: ApplyPatches
    action: aws:runCommand
    inputs:
      DocumentName: AWS-RunPatchBaseline
      InstanceIds:
        - '{{ InstanceId }}'
      Parameters:
        Operation:
          - Install
        RebootOption:
          - RebootIfNeeded

  # Step 5: Wait for reboot to complete
  - name: WaitForReboot
    action: aws:waitForAwsResourceProperty
    timeoutSeconds: 600
    inputs:
      Service: ec2
      Api: DescribeInstanceStatus
      InstanceIds:
        - '{{ InstanceId }}'
      PropertySelector: '$.InstanceStatuses[0].InstanceStatus.Status'
      DesiredValues:
        - ok

  # Step 6: Application health check
  - name: ApplicationHealthCheck
    action: aws:runCommand
    inputs:
      DocumentName: AWS-RunShellScript
      InstanceIds:
        - '{{ InstanceId }}'
      Parameters:
        commands:
          - 'curl -sf http://localhost/health || exit 1'

  # Step 7: Re-register with ELB
  - name: RegisterToTargetGroup
    action: aws:executeAwsApi
    inputs:
      Service: elbv2
      Api: RegisterTargets
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
```

**Automation Trigger Patterns:**

| Trigger | Use Case |
|---------|----------|
| **Manual (console/CLI)** | Ad-hoc operations, testing |
| **EventBridge → Automation** | Auto-remediation based on CloudTrail events |
| **Config Auto Remediation** | Auto-fix non-compliant resources |
| **CloudWatch alarm → EventBridge** | Auto-remediate on metric anomaly |
| **Change Manager** | Change with approval workflow |

## EventBridge: From Event to Action

EventBridge is the switchboard between "something happened" and "something runs". A **rule** matches events on an event bus with an event pattern and sends each match to one or more **targets** such as Lambda, SNS, SQS or an SSM Automation runbook.

**Auto-Block S3 Bucket Public Access via EventBridge.** API events such as `PutBucketAcl` arrive through CloudTrail, so a trail must be logging management events.

```bash
aws events put-rule \
  --name "AutoBlockS3PublicAccess" \
  --event-pattern '{
    "source": ["aws.s3"],
    "detail-type": ["AWS API Call via CloudTrail"],
    "detail": {
      "eventSource": ["s3.amazonaws.com"],
      "eventName": ["PutBucketAcl", "PutBucketPolicy"]
    }
  }' \
  --state ENABLED

cat > targets.json <<'JSON'
[{
  "Id": "BlockS3Public",
  "Arn": "arn:aws:ssm:ap-northeast-2:123456789012:automation-definition/AWS-DisableS3BucketPublicReadWrite",
  "RoleArn": "arn:aws:iam::123456789012:role/EventBridgeSSMRole",
  "InputTransformer": {
    "InputPathsMap": {"bucket": "$.detail.requestParameters.bucketName"},
    "InputTemplate": "{\"S3BucketName\": [<bucket>], \"AutomationAssumeRole\": [\"arn:aws:iam::123456789012:role/AutomationRole\"]}"
  },
  "RetryPolicy": {"MaximumRetryAttempts": 8, "MaximumEventAgeInSeconds": 3600},
  "DeadLetterConfig": {"Arn": "arn:aws:sqs:ap-northeast-2:123456789012:eventbridge-dlq"}
}]
JSON
aws events put-targets --rule "AutoBlockS3PublicAccess" --targets file://targets.json
```

### Input transformer

By default the target receives the whole event. An **input transformer** reshapes it in two steps: `InputPathsMap` pulls values out of the event with JSON paths into variables (up to 100), and `InputTemplate` places those variables, written as `<name>`, into the text or JSON the target receives. In the example above, the bucket name is lifted out of the event and passed as the runbook's `S3BucketName` parameter.

- Writing a JSON path as a literal string inside a constant input does **not** substitute anything; the target receives the path text itself.
- If a path does not exist in the event, that variable is not created, so test the pattern and template against a sample event.
- Reserved variables such as `<aws.events.event.ingestion-time>` and `<aws.events.rule-name>` are available without declaring them.

## When a Rule Does Not Deliver: Retries, DLQ and Troubleshooting

EventBridge retries a failed delivery with exponential backoff and jitter, by default for **up to 24 hours and 185 attempts**. When the retries are exhausted the event is **dropped**, unless the target has a **dead-letter queue**.

- The DLQ is a **standard** SQS queue (FIFO is not supported) in the same Region as the rule.
- Errors that retrying cannot fix, such as missing permissions or a target that no longer exists, are not retried and go straight to the DLQ.
- Messages carry attributes such as `ERROR_CODE`, `ERROR_MESSAGE`, `RULE_ARN`, `TARGET_ARN` and `RETRY_ATTEMPTS`, which usually name the cause.
- If you attach the DLQ with the CLI or API, add a queue resource policy allowing `events.amazonaws.com` to call `sqs:SendMessage`, restricted by `aws:SourceArn` to the rule.

| Symptom (`AWS/Events` metrics) | Likely cause |
|--------------------------------|--------------|
| `MatchedEvents` stays empty | Pattern does not match, wrong event bus or Region, or the source event is not emitted (for example no CloudTrail trail) |
| `TriggeredRules` present, `FailedInvocations` rising | Target permission (role or resource policy), deleted target, or wrong ARN |
| Invocations succeed, target does the wrong thing | Input transformer output does not match what the target expects |
| `InvocationsSentToDlq` rising | Delivery is failing permanently; read the message attributes |
| `InvocationsFailedToBeSentToDlq` rising | The DLQ itself is misconfigured, usually the queue policy |
| `ThrottledRules` / retry attempts rising | Target or account limits; retries are absorbing the load |

## S3 Event Notifications

S3 can announce object-level changes on its own, without CloudTrail. Destinations are **SNS, SQS, Lambda**, and **Amazon EventBridge**.

| Need | Use |
|------|-----|
| One simple reaction per prefix or suffix (for example thumbnail every `.jpg`) | Direct notification to Lambda, SQS or SNS |
| Filtering on more fields, many targets, or targets S3 cannot call | Send to EventBridge and write rules |
| FIFO queue as the destination | EventBridge (S3 cannot notify an SQS FIFO queue directly) |

```bash
# Turn on EventBridge delivery for a bucket (this call replaces the whole notification configuration)
aws s3api put-bucket-notification-configuration \
  --bucket my-upload-bucket \
  --notification-configuration '{"EventBridgeConfiguration": {}}'
```

Enabling EventBridge sends all supported event types for the bucket, and rules do the filtering. For direct notifications the destination needs a resource policy that lets S3 publish or invoke. Changes usually take about five minutes to apply, and delivery is **at least once**, so handlers should be idempotent. A function that writes back to the triggering bucket and prefix can loop on itself.

## AWS DevOps Agent and Kiro

The SOA-C03 exam guide adds AI-assisted operations. Both tools below help an operator investigate and fix; neither removes the need for alarms, runbooks and least-privilege IAM.

**AWS DevOps Agent** (the current user guide calls it **AWS Ops Agent**) investigates incidents on your behalf. It can start when an alarm or support ticket arrives, correlate telemetry, code and deployment data, and propose a mitigation plan with the steps to apply, validate and revert. It also studies past incidents to suggest preventive improvements and answers operational questions in natural language.

- An **Agent Space** defines what the agent can access and investigate: AWS account configuration, third-party integrations and permissions.
- Administrators configure it in the AWS console; operators work in its web app.
- It integrates with CloudWatch and with tools such as Datadog, Splunk, Grafana, GitHub, GitLab, PagerDuty, ServiceNow and Slack, and with MCP servers.

**Kiro** is an AI development environment available as an IDE and a CLI. For operations work it helps write and change runbooks, infrastructure templates and scripts. **Specs** capture requirements, design and tasks; **Steering** files hold team standards; **Hooks** automate actions on events such as file changes; and **MCP** servers connect external tools, for example a CloudWatch MCP server for reading metrics, logs and alarms. What Kiro can reach in AWS is limited by the IAM credentials it uses.

| Need | Tool |
|------|------|
| Investigate a production alarm and propose mitigation | AWS DevOps Agent |
| Write or fix a runbook, template or script with AI help | Kiro |
| Execute a known, repeatable fix deterministically | SSM Automation runbook |

## Change Manager: Change Control with Approval Workflow

> **Note: closed to new customers (2025-11-07)** - AWS Systems Manager Change Manager has not been open to new customers since November 7, 2025 (existing customers can keep using it). For enterprise-grade change management, AWS recommends AWS Partner Network (ITSM) solutions. The Automation `aws:approve` approval step is a separate feature.

Change Manager adds RFC (Request for Change) approval workflow to Automation Runbook. It's AWS's implementation of ITIL (IT Infrastructure Library) change management process.

```bash
# Create change request via Change Manager
aws ssm start-change-request-execution \
  --change-request-name "patch-prod-db-2026-05-26" \
  --document-name "AWS-RunPatchBaseline" \
  --parameters '{"InstanceId":["i-0abc123"],"Operation":["Install"]}' \
  --scheduled-time "2026-05-26T02:00:00Z" \
  --runbooks '[{
    "DocumentName": "MyApp-SafePatchSequence",
    "DocumentVersion": "$LATEST",
    "Parameters": {"InstanceId":["i-0abc123"],"TargetGroupArn":["arn:aws:elasticloadbalancing:..."]}
  }]' \
  --tags '[{"Key":"ChangeType","Value":"Patch"},{"Key":"Environment","Value":"prod"}]'
```

Approvers receive change request notifications via Slack or email (SNS → external notifications) and approve/reject in Change Manager console. After approval, automatically executes at scheduled time.

## Complete Integration Picture

```
SSM Advanced Automation Integrated Architecture
============================================================

[Parameter Store]
  /myapp/prod/db/password (SecureString, KMS)
  /myapp/prod/feature/new-search (String, Feature Flag)
       │
       ├── Fetch at Lambda/EC2 runtime (code separation)
       └── CloudFormation: {{resolve:ssm:/path/to/param}}

[Session Manager]
  Operator (IAM auth) → SSM → Agent → EC2
       │ without port 22
       ├── Auto-save all sessions to S3/CW Logs
       ├── Port forwarding for RDS/Redis access
       └── Private VPC: 3 VPC Endpoints

[Automation Runbook]
  EventBridge → Config Auto Remediation
  CloudWatch Alarm → 
  Change Manager (approval) →
  Manual execution →
       │
       └── Runbook execution:
           Step 1: ELB Deregister
           Step 2: Snapshot
           Step 3: Patch
           Step 4: Health Check
           Step 5: ELB Register
           (auto-rollback on failure)
```

## 📝 Practice Questions

**Question 1.** An EventBridge rule invokes a Lambda function. During an outage some events were never processed, and there is no record of them. The team wants failed events kept, with the reason for the failure. What should they do?

A) Raise the Lambda reserved concurrency and rely on the default retries, which keep events until they succeed
B) Configure a standard SQS dead-letter queue on the rule target and allow EventBridge to send to it
C) Configure an SQS FIFO dead-letter queue on the event bus so that failed events keep their order
D) Enable CloudTrail data events, which store the payload of every event that a rule failed to deliver

**Answer: B**
Explanation: EventBridge retries for up to 24 hours and 185 attempts and then drops the event unless the target has a DLQ. The DLQ must be a standard SQS queue, and its messages carry attributes such as the error code and message. With the API or CLI the queue policy must allow `events.amazonaws.com` to send.

---

**Question 2.** Under the company's security policy, all EC2 access must be kept as audit logs, and port 22 must be removed completely from security groups. Developers need to connect to EC2 to check logs and debug. What is the most appropriate solution?

A) Systems Manager Session Manager - IAM authentication, no port 22 needed, automatic session logging
B) AWS VPN into the VPC plus a Bastion Host in a private subnet that keeps its own SSH session logs
C) EC2 Instance Connect - temporary SSH key approach
D) AWS Direct Connect + SSH tunnel

**Answer: A**
Explanation: Session Manager satisfies all three requirements: IAM-based access control, no port 22 needed (outbound 443 only), and all sessions automatically stored in S3/CloudWatch Logs. EC2 Instance Connect (C) still requires port 22. A Bastion Host (B) has a high management burden and requires port 22.

---

**Question 3.** An SSM Automation Runbook has the requirement "approval from the operations team leader is required before the change." During Runbook execution, it must not proceed to the next step until the leader approves. How is this implemented?

A) Create a separate Lambda function that pauses the Automation and resumes it after someone replies by email
B) Use Change Manager with auto-approval turned on, so that the change request passes without waiting for anyone
C) Manually trigger the next step through EventBridge
D) Add an `aws:approve` action at the relevant point in the Runbook and configure the approver IAM ARNs and an SNS notification

**Answer: D**
Explanation: The `aws:approve` action is a built-in human approval wait step in Automation. If you specify IAM user or role ARNs in `Approvers` and set an SNS topic in `NotificationArn`, an approval request notification is sent. If not approved within the specified time (`MinRequiredApprovals`, `Timeout`), it is automatically rejected. If a more sophisticated ITSM workflow is needed, use Change Manager.

---

**Question 4.** Every object uploaded to a bucket must be processed exactly in upload order by a consumer that reads an SQS FIFO queue. The message must contain only the bucket name and object key. What should a SysOps administrator configure?

A) An S3 event notification whose destination is the FIFO queue, with a suffix filter on the key
B) An S3 event notification to an SNS standard topic, with the FIFO queue subscribed to that standard topic
C) EventBridge delivery for the bucket, plus a rule that targets the FIFO queue with an input transformer
D) A CloudWatch alarm on the `NumberOfObjects` metric whose action sends a message to the FIFO queue

**Answer: C**
Explanation: S3 cannot send notifications directly to an SQS FIFO queue. With EventBridge enabled on the bucket, a rule can target the FIFO queue and the input transformer can reduce the event to the bucket name and key. An SNS standard topic cannot feed a FIFO queue, and a storage metric alarm carries no object information.

---

**Question 5.** You want to automate the task of creating a snapshot and replacing the volume with an encrypted one when a Config rule finds an "unencrypted EBS volume." What is the most appropriate configuration?

A) Config Auto Remediation → SSM Automation Runbook (create snapshot + create encrypted volume + replace + delete the original)
B) GuardDuty finding for the unencrypted volume, followed by a Lambda function that switches encryption on for the existing volume in place
C) Amazon Inspector scan of the volume, followed by Run Command that enables encryption from inside the operating system
D) CloudWatch alarm → SNS → email notification

**Answer: A**
Explanation: Config Auto Remediation automatically runs an SSM Automation Document when it finds a non-compliant resource. Because the task involves multiple steps (snapshot → create new volume → replace → delete original), an Automation Runbook is more suitable than Run Command. AWS provides many standard Runbooks in the `AWSConfigRemediation-*` namespace.

---

**Question 6.** On-call engineers spend hours after each alarm collecting metrics, logs and recent deployment history before they know what to do. The team wants an AI agent that starts the investigation when the alarm fires and proposes a mitigation plan. What fits?

A) Kiro Hooks, which run automatically whenever a CloudWatch alarm in the account changes its state
B) AWS DevOps Agent, with an Agent Space that grants access to the accounts and observability tools
C) A CloudWatch composite alarm, which analyzes deployment history and writes the mitigation steps
D) An SSM Automation runbook, which decides the root cause of an incident it has not seen before

**Answer: B**
Explanation: AWS DevOps Agent (called AWS Ops Agent in the current user guide) investigates incidents by correlating telemetry, code and deployment data and proposes mitigation plans, within the access defined by its Agent Space. Kiro Hooks react to events inside the development environment, a composite alarm only combines alarm states, and a runbook executes predefined steps.

---
