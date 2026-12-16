# Day 4 - AWS CDK, Terraform, and Git: Infrastructure Code Beyond the Template

A platform team maintains forty CloudFormation templates. Each one repeats the same VPC, the same logging settings, and the same tags, copied and slightly edited. A security change means forty edits. Meanwhile another team in the same company writes Terraform, and someone once fixed a production security group in the console at midnight and told nobody.

These are three versions of one question: how do you keep infrastructure code reusable, predictable, and truthful? The AWS Cloud Development Kit (CDK) lets you write infrastructure in a programming language. Terraform is a widely used third-party tool with its own state model. Git is what makes either of them reviewable and reversible. The CloudOps exam expects you to use and troubleshoot all three at an operator's level, not to be a software developer.

## AWS CDK: Code That Produces CloudFormation

A CDK app is a program, written in TypeScript, Python, Java, C#, or Go, that **synthesizes CloudFormation templates**. CDK does not replace CloudFormation. Deployment still happens through stacks, so change sets, rollback, stack events, and drift detection all still apply.

The building blocks are **constructs**, which come in three levels:

| Level | Name | What it is | Example |
|------|------|------|------|
| **L1** | CFN resources | One-to-one mapping to a CloudFormation resource, no added defaults | `CfnBucket` |
| **L2** | Curated constructs | One resource with sensible defaults and helper methods | `s3.Bucket` |
| **L3** | Patterns | Several resources wired together for a use case | `ApplicationLoadBalancedFargateService` |

```typescript
import { Stack, StackProps, Duration, RemovalPolicy } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';

export class LogStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new s3.Bucket(this, 'AuditLogs', {
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      lifecycleRules: [{ expiration: Duration.days(365) }],
      removalPolicy: RemovalPolicy.RETAIN,
    });
  }
}
```

A dozen lines produce a template with the bucket, its encryption, versioning, and lifecycle settings. Put this construct in a shared library and forty stacks get the security change from one edit.

### The CDK workflow

```bash
cdk init app --language typescript   # create a project
cdk bootstrap aws://123456789012/ap-northeast-2   # prepare the account and Region
cdk synth            # generate the CloudFormation template
cdk diff             # compare the code with the deployed stack
cdk deploy LogStack  # deploy through CloudFormation
cdk drift LogStack   # detect changes made outside CDK
cdk destroy LogStack # delete the stack
```

**Bootstrapping** creates the resources CDK needs to deploy: an S3 bucket for assets, an ECR repository for container images, and IAM roles. They live in a stack named `CDKToolkit`. Every environment (each account and Region pair) must be bootstrapped separately. A deployment that fails in a new Region with a complaint about missing bootstrap resources needs exactly this step.

For a pipeline account that deploys into a production account, bootstrap the target so that it trusts the pipeline account:

```bash
cdk bootstrap aws://222233334444/ap-northeast-2 \
  --trust 111122223333 \
  --cloudformation-execution-policies arn:aws:iam::aws:policy/PowerUserAccess
```

Choose the execution policy deliberately: it defines what CloudFormation may create in the target account.

### Operational traps

**Logical IDs come from the construct path.** CDK builds each CloudFormation logical ID from the IDs along the construct tree plus a hash. Rename `'AuditLogs'` to `'Logs'`, or move it inside another construct, and the logical ID changes. CloudFormation then sees one new resource and one deleted resource, which means replacement and possible data loss. Always read `cdk diff` before deploying a refactor. CDK provides `cdk refactor` to map old logical IDs to new ones.

**Removal policy defaults differ.** For stateful resources such as S3 buckets and databases, CDK's default is to **retain** them when the stack is destroyed, which is the opposite of CloudFormation's usual default of deleting. A retained bucket with a fixed name also causes a name conflict if you redeploy. For disposable environments set `RemovalPolicy.DESTROY`, and for a bucket that contains objects also set `autoDeleteObjects: true`.

**Context values must be committed.** When CDK looks up account information, such as the latest AMI or the Availability Zones of a VPC, it caches the answer in `cdk.context.json`. Commit that file. Without it, a pipeline may synthesize a different template from your laptop, for example picking a newer AMI and replacing instances. Use `cdk context --reset` when you want a fresh value on purpose.

> ⚠️ **Trap**: "Nobody changed the code, but the deployment wants to replace the EC2 instances" often means a lookup returned a newer value because the context file was not committed.

## Terraform: Plan, State, Apply

Terraform by HashiCorp describes resources in its own language (HCL) and uses **providers** to call APIs, AWS among many others. It does not create CloudFormation stacks. Instead it records what it manages in a **state** file and compares three things: your configuration, the state, and the real resources.

```hcl
terraform {
  backend "s3" {
    bucket       = "company-tfstate"
    key          = "prod/network/terraform.tfstate"
    region       = "ap-northeast-2"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "ap-northeast-2"
}

resource "aws_s3_bucket" "audit" {
  bucket = "company-audit-logs-123456789012"

  lifecycle {
    prevent_destroy = true
  }
}
```

```bash
terraform init                  # download providers, configure the backend
terraform plan -out=tfplan      # show and save the intended changes
terraform apply tfplan          # apply exactly that plan
terraform plan -refresh-only    # see changes made outside Terraform
terraform state list            # list managed resources
```

### State is the part that operators must protect

| Concern | Practice |
|------|------|
| Teams sharing one state | Store it in a remote backend such as S3, never on a laptop |
| Two people applying at once | Enable state locking (`use_lockfile = true`); DynamoDB-based locking is deprecated |
| Accidental deletion or corruption | Turn on S3 bucket versioning so earlier state can be restored |
| Secrets | State and saved plan files can contain sensitive values in cleartext, so encrypt them and restrict access |
| Resource created by hand | Bring it under management with an `import` block instead of creating a duplicate |

If an apply fails halfway, Terraform does **not** roll back the resources it already created the way a CloudFormation stack does. The state records what exists; you fix the cause and run `apply` again. A common cause is a permissions error: the IAM role running Terraform needs permissions for every resource type it manages, plus access to the state bucket and lock file.

> 💡 **Credentials**: Do not put access keys in `.tf` files or in the CI system's variables if you can avoid it. Have the pipeline assume an IAM role with temporary credentials, for example through OpenID Connect federation.

## Choosing Between Them

| Question | CloudFormation | CDK | Terraform |
|------|------|------|------|
| Language | YAML/JSON | TypeScript, Python, and others | HCL |
| Who keeps track of resources | CloudFormation stacks | CloudFormation stacks | The state file that you manage |
| Failed deployment | Stack rolls back by default | Stack rolls back by default | Partial changes remain; rerun apply |
| Beyond AWS | Limited (registry extensions) | AWS through CloudFormation | Many providers |
| Preview | Change set | `cdk diff` | `terraform plan` |

Whatever you choose, do not let two tools manage the same resource. Each will try to undo the other's changes.

![Diagram comparing how CDK and Terraform deploy and track resources](/diagrams/en/soa-c02-w6-cdk-terraform.svg)

## Git: The Record Behind Every Change

Infrastructure code is useful only if the repository matches what is deployed. The basic discipline is:

1. Work on a branch, open a pull request, and have someone review the `diff` or `plan` output.
2. Merge to the main branch, and let a pipeline deploy. People do not deploy from laptops.
3. To undo a bad change, use `git revert`, which adds a new commit that reverses it and keeps history intact. `git reset` plus a force push rewrites shared history.
4. Never commit secrets or state files. Add `terraform.tfstate`, `.terraform/`, and `cdk.out/` to `.gitignore`. If a secret is committed, rotate it, because removing the file in a later commit does not remove it from history.

```bash
git switch -c fix/alb-idle-timeout
git add lib/web-stack.ts
git commit -m "fix: raise ALB idle timeout"
git push -u origin fix/alb-idle-timeout

# After a bad merge reaches production
git revert -m 1 <merge-commit-sha>
git push
```

The repository itself can live in GitHub, GitLab, Bitbucket, or AWS CodeCommit, which has been available to new customers again since November 2025. AWS services connect to third-party providers through AWS CodeConnections.

### CloudFormation Git sync

With **Git sync**, CloudFormation monitors a repository for two files: the template and a stack deployment file that holds the stack's configuration. When a commit changes either one, CloudFormation updates the stack automatically. It can also comment on a pull request to show what would change. It supports GitHub, GitHub Enterprise, GitLab (including self-managed), and Bitbucket.

This is the simplest GitOps model for plain CloudFormation: the merge is the deployment. A manual console edit remains drift, so run drift detection and bring the fix back into the repository.

## Operating These Tools in a Pipeline

### Read the failure where it happens

A CDK deployment has two stages, and each fails differently. **Synthesis** errors come from your program: a type error, a missing context value, or a lookup the role cannot perform. Nothing has reached AWS yet. **Deployment** errors come from CloudFormation, so the place to look is the stack events, exactly as with a hand-written template. The first `CREATE_FAILED` or `UPDATE_FAILED` event carries the reason. Common ones are missing IAM permissions, a name that already exists, a service quota, and a subnet without enough free IP addresses.

```bash
aws cloudformation describe-stack-events \
  --stack-name LogStack \
  --query "StackEvents[?contains(ResourceStatus,'FAILED')].[LogicalResourceId,ResourceStatusReason]" \
  --output table
```

The logical ID in the event includes the construct name, which leads you back to the line of code. To see the exact template that was sent, open the synthesized files in `cdk.out/`.

Do not repair a failed CDK stack by editing the template in the console. The next `cdk deploy` synthesizes from code again and your edit disappears. Fix the construct, commit, and deploy.

### Schedule a drift check

`terraform plan -detailed-exitcode` returns a different exit code for each outcome, which makes it easy to automate:

| Exit code | Meaning |
|------|------|
| 0 | Succeeded, no changes |
| 1 | Error |
| 2 | Succeeded, there are changes |

A scheduled pipeline job can run it against the main branch and notify the team on code 2. The changes mean that either reality moved (someone edited by hand) or a merged change was never applied. For CloudFormation and CDK stacks, run drift detection on a schedule for the same purpose.

### A worked example

Fictional case: during an outage, an engineer widens a security group rule in the console, and the service recovers. A week later an unrelated release runs `terraform apply`, the rule is narrowed back, and the outage returns. The fix at night was reasonable. What failed was the follow-up: the change never reached the repository. A good rule for the team is that an emergency console edit opens a pull request before the incident is closed, and the scheduled drift check catches the ones that are forgotten.

## Troubleshooting Guide

| Symptom | Likely cause | Action |
|------|------|------|
| `cdk deploy` fails in a new Region about bootstrap resources | Environment not bootstrapped | `cdk bootstrap` for that account and Region |
| A refactor plans to replace a database | Logical ID changed | Check `cdk diff`, use `cdk refactor` or restore the IDs |
| Terraform cannot acquire the state lock | Another run is active or a previous one was interrupted | Confirm no run is active, then use `terraform force-unlock` |
| `terraform plan` shows changes nobody coded | Someone changed the resource outside Terraform | Inspect with `-refresh-only`, then update code or reapply |
| Deployment succeeds locally, fails in the pipeline | The pipeline role lacks permissions | Compare the role's policy with the resources being created |

---

## 📝 Practice Questions

**Question 1.** A developer moves an existing S3 bucket definition into a new construct class in a CDK app. `cdk diff` shows one bucket being added and another being removed. Why?

A) CDK replaces all resources whenever the app is synthesized again  
B) The account needs to be bootstrapped again after code changes  
C) The construct path changed, so the generated logical ID changed  
D) Drift detection is turned off for the stack that owns the bucket  

**Answer: C**  
Explanation: Logical IDs are derived from the construct path, so wrapping a resource in a new construct gives it a new ID, which CloudFormation treats as a different resource. Re-synthesizing unchanged code produces the same IDs. Bootstrapping and drift detection have nothing to do with logical IDs.

---

**Question 2.** Two engineers occasionally run `terraform apply` against the same environment, and the state file was once corrupted. Which configuration addresses this?

A) An S3 backend with state locking through `use_lockfile` and bucket versioning  
B) A local state file that each engineer commits to the Git repository after applying  
C) A separate copy of the state file for each engineer, merged once a week  
D) CloudFormation termination protection on the resources Terraform manages  

**Answer: A**  
Explanation: A shared remote backend with locking prevents concurrent writes, and versioning allows recovery of an earlier state. B and C create diverging copies of the truth and can leak sensitive values into Git. D concerns CloudFormation stacks, which Terraform does not create.

---

**Question 3.** A CDK pipeline that deploys to a second Region for the first time fails because required staging resources do not exist. What should the operator do?

A) Copy the template from `cdk.out` into the console and create the stack by hand  
B) Add the Region to `cdk.context.json` and commit the file  
C) Turn on CloudFormation Git sync for the existing stack  
D) Run `cdk bootstrap` for that account and Region, then deploy again  

**Answer: D**  
Explanation: Each account and Region environment must be bootstrapped so that the asset bucket, ECR repository, and IAM roles exist. A bypasses the pipeline and still lacks the assets. The context file caches lookup results and does not create resources. Git sync is a separate deployment method.

---

**Question 4.** A security group managed by Terraform was edited by hand in the console during an incident. The team wants to see what differs without changing any infrastructure. Which command helps?

A) `terraform apply -auto-approve`  
B) `terraform plan -refresh-only`  
C) `terraform init -upgrade`  
D) `terraform destroy`  

**Answer: B**  
Explanation: A refresh-only plan shows how the real resources differ from the recorded state without proposing infrastructure changes. A would immediately apply the configuration and could revert the emergency fix. C updates providers, and D deletes managed resources.

---

**Question 5.** A merged pull request changed an instance type and caused performance problems. The team deploys from the main branch and must keep the history of what happened. What is the best way to undo it?

A) Edit the instance type in the console and leave the repository unchanged  
B) Run `git reset --hard` to the earlier commit and force push the main branch  
C) Revert the merge with `git revert` and let the pipeline deploy the result  
D) Delete the repository branch that the pull request came from  

**Answer: C**  
Explanation: `git revert` records the reversal as a new commit, so history stays complete and the pipeline brings the environment back in line with the code. A creates drift that the next deployment may overwrite. B rewrites shared history. Deleting the source branch does not change the main branch.

---

**Question 6.** A company wants a CloudFormation stack to update automatically whenever the template or its parameters are changed in a GitHub repository, without building a separate pipeline. Which feature fits?

A) CloudFormation StackSets with automatic deployment  
B) CloudFormation Git sync with a stack deployment file  
C) CloudFormation drift detection run on a schedule  
D) A Service Catalog portfolio shared with the repository owners  

**Answer: B**  
Explanation: Git sync monitors the template and deployment file in the repository and updates the stack when they change. StackSets distributes a template across accounts and Regions but does not watch a Git repository in this way. Drift detection only reports differences, and Service Catalog offers self-service provisioning.
