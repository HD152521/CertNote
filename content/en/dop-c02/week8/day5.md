# Day 5 - Week 8 Integrated Scenarios: Where IaC Tools Meet Inside a Single Incident

Going through Week 8, we looked at seven tools: CloudFormation's Nested/Cross-Stack, Service-managed StackSets, the Custom Resource ResponseURL protocol, Hooks' pre-deployment validation, the CDK's Construct Levels and Pipelines self-mutation, and Terraform tfstate locking. The hard questions on the exam do not feature these tools separately. **Three or four of them are tangled together in one scenario, and the question asks "where, and with which tool, should this be solved?"** Today we build that integrated sense.

Before solving the questions, let's organize once more. IaC tools are distinguished along three axes: **abstraction layer**, **governance scope**, and **change timing**. Abstraction rises from CFN (YAML) → SAM (macro) → CDK (code); governance expands from a single stack → multiple stacks in a single account → multi-account (StackSets/Pipelines); and change timing has four stages: synthesis time (Aspects/cdk-nag) → before deployment (Hooks) → during deployment (ChangeSet) → after deployment (Drift/Config). Exam scenarios ask where on these three axes the answer lies.

## Integrated Comparison Table — All Week 8 Tools

| Tool | Abstraction | Governance | Change timing | One-line summary |
|------|--------|----------|-----------|------------|
| **CloudFormation** | Declarative YAML | Per stack | At deployment | The foundation engine, 13 years of accumulated governance assets |
| **SAM** | CFN macro + serverless DSL | Stack | Synthesis → deployment | Condenses serverless boilerplate |
| **CDK** | Code (TS/Py/Java) | Stack | Synthesis → deployment | The LLVM IR pattern, code reusability |
| **CDK Pipelines** | Code | Multi-environment | Self-mutating CI | The pipeline is code too, the GitOps principle |
| **StackSets** | CFN synchronization | Multi-account, multi-Region | OU-level fan-out | The single source of truth for 1000+ accounts |
| **Custom Resource** | Lambda Provider | Extension inside a stack | Invoked during deployment | Extends CFN as a lifecycle engine |
| **CFN Hooks** | Resource Type Provider | Stack or Org | Pre-blocks changes | The K8s ValidatingAdmissionWebhook pattern |
| **CFN Drift** | Detection mechanism | Stack/StackSet | Post-deployment comparison | Detection only, no automatic fix |
| **Change Set** | Change preview | Stack | Review before deployment | Replacement=True is the danger signal |
| **Terraform** | HCL | Per tfstate | plan → apply | Multi-cloud, self-managed tfstate |
| **CDKTF** | Code → HCL | tfstate | Synthesis | CDK constructs + Terraform Providers |

Keep this table in mind as you look at the scenarios. Each scenario is built to resemble a real operational situation a company has faced, and the options other than the correct answer are partly correct as well, so you must pick "the most appropriate."

---

## 📝 Practice Questions

**Question 1.** A fintech wants to deploy the same GuardDuty/CloudTrail/Config baseline to 200 child accounts in an AWS Organizations environment, and the same baseline must be applied automatically to new accounts added every week. The security team also requires minimizing day-to-day use of the Management Account. What is the most appropriate configuration?

A) Deploy with Self-managed StackSets, with an operator manually adding the account ID and a pre-created IAM execution role for each new account
B) Trigger a Lambda from the EventBridge account-creation event to apply the baseline to each account with boto3
C) Register the Tooling account as Delegated Administrator + Service-managed StackSets + AutoDeployment Enabled, targeting OUs
D) Have operators configure GuardDuty, CloudTrail, and Config directly in every account over SSH/console

**Answer: C**

Explanation: The three requirements each point to a different tool. (1) Automatic application to 200 accounts = Service-managed (Self-managed's chicken-and-egg problem), (2) automatic for new accounts = AutoDeployment Enabled, (3) protecting the Management Account = delegating to a Delegated Administrator. The combination satisfying all three is C. Self-managed (A) needs pre-created IAM and is impractical for 200 accounts, direct Lambda invocation (B) burdens you with implementing idempotency, failure handling, and concurrency policy yourself, and D ignores infrastructure automation. On the exam, when the keywords "OU-level + automatic" appear together, the answer is almost always Service-managed + AutoDeployment.

---

**Question 2.** A SaaS company deployed an RDS DBInstance change to a prod CloudFormation Stack, and the database was unintentionally replaced, causing 6 hours of downtime. To strengthen the standard change procedure so the same incident does not recur, what is the most appropriate combination?

A) Run `aws cloudformation deploy` as a single command identically in all environments and apply the template changes directly
B) 3-step CodePipeline: CreateChangeSet → ManualApproval on the Replacement information → ExecuteChangeSet, plus Snapshot policies on prod RDS and a Stack Policy denying Replace/Delete
B-alt) Add only the `--require-approval=any-change` option — it merely adds a confirmation on every change, with no data backup (UpdateReplacePolicy) on RDS replacement and no Replace blocking (Stack Policy), so it is a single line of defense
C) Tighten the deployment role's IAM permissions to restrict which RDS change actions the pipeline can perform
D) Add automated Drift Detection runs on a schedule to report differences between the Stack and the template

**Answer: B**

Explanation: The root cause of the incident was three overlapping flaws: (1) deploying directly without a Change Set review, (2) UpdateReplacePolicy not set, and (3) no Stack Policy. With only one line of defense, the same incident recurs. With defense in depth: (1) Change Set + Manual Approval forces human review (a SOC 2/PCI governance requirement), (2) UpdateReplacePolicy=Snapshot backs up data on replacement, and (3) the Stack Policy blocks Replace/Delete itself. `aws cloudformation deploy` (A) does not show the Change Set information, IAM (C) is weak against changes that pass through CFN, and Drift (D) is post-hoc detection, after the incident.

---

**Question 3.** In a CloudFormation environment run by a game company, the network Stack's `VpcId` Export is used as an ImportValue by 50 other Stacks. When they tried to update the network Stack to expand the VPC, the entire deployment stopped with a "Cannot update Export" error. Which answer satisfies both an immediate fix and long-term improvement?

A) Delete the network Stack and recreate it with the expanded VPC definition, then redeploy the dependent Stacks
B) Immediate: temporarily remove ImportValue from the 50 dependent Stacks → update the network Stack → re-add it. Long term: move to SSM Parameter Store with dynamic references
C) Merge the 51 Stacks into a single Nested Stack tree with the network Stack as the parent so they deploy together
D) Migrate all 51 Stacks to Terraform and manage the VPC and dependent resources through a shared Terraform state

**Answer: B**

Explanation: An Export is locked while in use (the same pattern as the 2022 incident where a game company's prod deployment was paralyzed for 12 hours). For the immediate fix there is no method other than the 3-step deployment, since removing ImportValue on the dependent side is the condition for releasing the lock. For the long term, preventing recurrence means moving to Parameter Store, as AWS Best Practices recommend. A dynamic reference with an explicit version controls the impact of unintended changes. Deleting and recreating the Stack (A) breaks all 50 dependent Stacks too, Nested consolidation (C) tightly couples all 50 Stacks and enlarges the blast radius, and Terraform (D) is costly without solving the essence.

---

**Question 4.** A company wants to codify a newly released AWS Bedrock model in CloudFormation but found that some deep features are not yet supported by CFN. They plan to handle only that part with a Custom Resource Lambda. What is the most important design element for operational stability?

A) PUT a response to the ResponseURL on every path (including exceptions), keep PhysicalResourceId stable across Updates, and use the CDK Provider isComplete pattern for long-running work
B) Optimize the Lambda invocation cost by choosing an architecture and provisioning that minimizes per-request charges
C) Choose the deployment Region of the Provider Lambda to place it close to the Bedrock endpoint and the Stack's other resources
D) Allocate generous memory to the Provider Lambda so the handler runs faster and has ample resources for API calls

**Answer: A**

Explanation: Three core pitfalls of operating Custom Resources. (1) If the response is missing, CFN waits up to 1 hour and the Stack is stuck, (2) a changed PhysicalResourceId triggers automatic resource replacement (the pattern of the 2020 fintech payment API key incident), (3) CDK Provider's isComplete is used to work around Lambda's timeout limit (now 30 minutes; exams may still assume 15). All three come up repeatedly on the exam and in practice. AWS recommends using the `cfn-response` Python module and the CDK Provider, whose boilerplate abstracts the three pitfalls above. Custom Resources that fill the CFN lag for newly launched services are a common pattern, so operational stability is itself the measure of the company's credibility. Why the others are wrong: D) it affects processing speed but has nothing to do with the core risk that if the ResponseURL response is missing, the Stack is stuck for up to 1 hour / B) merely a side cost item, not an operational stability factor like the Custom Resource's response protocol or PhysicalResourceId stability / C) only a factor deciding resource location, with no direct relation to the failure modes where CFN halts the Stack or replaces resources

---

**Question 5.** A SaaS deploys the same pattern (Lambda + DynamoDB + API Gateway + X-Ray + CloudWatch Alarm) to 200 microservices with the CDK. The security team wants to apply a new policy ("all Lambdas must have reserved concurrency of 100 or less, and all DynamoDB tables must have point-in-time recovery enabled"). How can you enforce it consistently without modifying the code of the 200 services?

A) Register the stack as an approved product in Service Catalog so teams launch it through a self-service portfolio
B) Have each of the 200 service teams modify its own code manually to add the reserved concurrency and PITR settings
C) Attach IAM policies to the deployment roles that restrict which Lambda and DynamoDB configuration APIs can be called
D) Build your own L3 Construct (`StandardLambdaApiPattern`) used by every service, validate the tree with CDK Aspects and cdk-nag at synthesis, and block at deployment with CFN Hooks

**Answer: D**

Explanation: Multi-layered defense in governance: (1) concentrate the policy in one place in code with your own L3 Construct, (2) block violations at synthesis (synth) time with Aspects/cdk-nag, giving early feedback in the CI pipeline, (3) pre-block changes at deployment time with Hooks, which also stops changes that bypass the policy. B single layer can be bypassed (for example, using L2 directly without the L3 → Aspects catches it). IAM (C) is irrelevant, and Service Catalog (A) is self-service registration, not policy enforcement. It is the same pattern as K8s OPA Gatekeeper admission control + Helm chart standardization.

---

**Question 6.** A game company deploys to three environments, Dev/Staging/Prod, with CDK Pipelines, but after adding the Prod account the build fails with a "KMS access denied" error. The Pipeline is in the Tooling account and Prod is a separate account. What is the most accurate cause and fix?

A) Insufficient IAM permissions on the build-stage Lambda — the error being specifically "KMS access denied" and occurring right after adding the Prod account points to a cross-account key sharing problem, not Lambda permissions
B) `crossAccountKeys: true` is not set — the CodePipeline artifact S3 objects are encrypted with an AWS managed KMS key, so the other account's cfn-exec-role cannot decrypt them. Enabling `crossAccountKeys: true` in the CDK automatically creates an operator-defined CMK and adds permissions for all target accounts in the Key Policy
C) A Region mismatch between the Pipeline and Prod accounts — a Region mismatch produces resource-not-found type errors, not a specific KMS decryption denial
D) Insufficient timeout on the deployment Lambda — an execution time limit problem shows up as a timeout error, not as KMS access denied

**Answer: B**

Explanation: The most common pitfall of multi-account CDK Pipelines. AWS managed KMS keys cannot be shared with other accounts, so decrypting artifacts across multiple accounts requires an operator-defined CMK. `crossAccountKeys: true` abstracts this infrastructure in the CDK (CMK creation, automatic Key Policy updates, S3 SSE-KMS configuration). In addition, the `--trust TOOLING-ACCT` option is needed in each target account's bootstrap (adding the Tooling account to the deploy role's trust policy). It costs an extra $1/month/key, but turning it on from the start is the standard.

---

**Question 7.** A SaaS introduced CDK Aspects and applied 30 cdk-nag rules to prod all at once, including forcing encryption on all S3 buckets, multi-AZ on all RDS, a dead letter queue on all Lambdas, and WAF association on all ALBs. The build failed with 1200 violations and all deployments stopped. What is an appropriate adoption strategy?

A) Enforce the 30 rules only in the prod account and leave dev and staging without any cdk-nag checks
B) Disable all 30 rules and remove the cdk-nag Aspects from the build pipeline so deployments can resume immediately
C) Graceful rollout: set all rules to warning, measure the baseline, enforce the 5 highest-impact rules first, then add 5 to 10 rules each quarter over 6 months
D) Keep all 30 rules enforced at once and have the teams fix all 1200 violations in bulk before redeploying

**Answer: C**

Explanation: The general principle of introducing governance tools: enforcing all policies at once paralyzes operations, and phased adoption is the standard. (1) Measure with warnings, (2) enforce priority rules gradually, (3) give time to resolve existing violations. Security priority runs in the order of data (encryption), availability (multi-AZ), and exposure (public access). Never 30 rules at once. It is the same pattern as the 2022 incident where a SaaS hit 1200 violations from the cdk-nag NIST 800-53 Rev5 rule set. Aspects, Hooks, Config Rules, and OPA all recommend the same graceful rollout. Why the others are wrong: B) the build passes but it gives up security governance such as encryption, multi-AZ, and WAF wholesale, the opposite of the original purpose / D) forcing broad simultaneous fixes while all deployments are stopped carries a high risk of regressions and downtime / A) this amounts to forcing everything at once on prod, where violations are the most numerous, so prod deployments are paralyzed all the same

---

**Question 8.** A fintech removed 5 child AWS accounts from Organizations because of a subsidiary sale, and the baseline Stacks deployed by StackSets were automatically deleted, so the CloudTrail Trail inside them disappeared and 90 days of audit logs from just before the sale were lost. What is the most accurate combination to prevent recurrence?

A) Set `RetainStacksOnAccountRemoval=true`, set `DeletionPolicy: Retain` on the CloudTrail and S3 log resources, and stream logs to a central Log Archive account
B) Have an operator manually export and back up the audit logs to storage when each account is sold
C) Disable the baseline StackSet so that it no longer deploys or manages stacks in member accounts
D) Stop using AWS Organizations and manage every former member account as a separate standalone account

**Answer: A**

Explanation: Defense in depth. (1) RetainStacksOnAccountRemoval=true: preserves the Stack itself when leaving an OU, (2) DeletionPolicy: Retain: preserves resources whatever the path of Stack deletion, (3) central Log Archive: preserves logs even if the member account disappears. All three must be done together to be safe. Any one alone has a bypass path (if you turn on only RetainStacksOnAccountRemoval and the resources in the Stack have the default DeletionPolicy=Delete, the resources vanish when the Stack is deleted). Control Tower's Log Archive account pattern is the implementation of this recommendation. Audit logs must not depend on a single account. Why the others are wrong: D) the automatic cleanup trigger disappears, but it is an excessive response that gives up multi-account governance itself and does not solve the audit log retention problem either / B) a one-off procedure where logs are lost if a person forgets or misses the timing, so it does not prevent recurrence / C) it avoids the automatic deletion but stops baseline deployment to new accounts, creating a governance gap

---

**Question 9.** A company adds a new environment (5 per-customer sandboxes) every week, and each time an operator edits the CodePipeline definition by hand and redeploys the pipeline with CFN. What is the most appropriate tool to automate this?

A) Trigger a Lambda function on each new environment that rewrites the CodePipeline definition through the API
B) CDK Pipelines `selfMutation: true` with the environment list generated dynamically in CDK code; committing a new environment to Git lets UpdatePipeline add the Stage
C) Manage the pipeline and each customer sandbox environment as Terraform resources with a separate state
D) Keep a plain CodePipeline and run an operations script that updates the pipeline definition for each new environment

**Answer: B**

Explanation: Self-mutation = the pipeline updates itself in its first Stage. If the environment list is handled dynamically in CDK code, adding a new environment is reflected automatically with a single code commit. Plain CodePipeline (D) separates definition and execution, so modifying the pipeline needs a separate tool. Lambda self-update (A) is possible but burdens you with implementing idempotency and failure handling yourself. Terraform (C) is also possible, but CDK Pipelines' self-mutation is the most native. It is the cleanest AWS implementation of the GitOps principle "the pipeline is code too."

---

**Question 10.** In a 500-account environment, the security team requires evaluating in real time which accounts have GuardDuty disabled and automatically re-enabling it. What is the most appropriate multi-layered configuration?

A) Have an operator sign in to each of the 500 accounts in the console every day and check the GuardDuty status
B) Run StackSets Drift Detection across all 500 accounts and review the drift results to find accounts where GuardDuty is disabled
C) Write one scheduled Lambda function that iterates over all 500 accounts, checks GuardDuty status, and re-enables it directly
D) StackSets Service-managed deployment (prevention) + Org Conformance Pack with `guardduty-enabled-centralized` (detection) + SSM Automation remediation + Security Hub aggregation

**Answer: D**

Explanation: The three tools have separated roles: StackSets (prevention, resource deployment), Config Rules (detection, evaluation), SSM Automation (remediation, automatic restoration), and Security Hub (visibility, aggregation). StackSets Drift (B) is non-periodic/manually triggered and does not fix automatically, so it cannot be a standalone real-time solution. A single Lambda (C) means implementing idempotency, scale, and failure handling yourself. A Conformance Pack is a bundle that deploys Config Rules consistently across the entire Org and is the standard for multi-account evaluation. The four-part configuration is the implementation of NIST SP 800-204C's recommendation of "policy-as-code with continuous monitoring and remediation." Why the others are wrong: A) real-time evaluation is impossible and it depends on people, so the exposure window between disabling and re-enabling is long

---

**Question 11.** A company injected an RDS password into a prod CloudFormation Stack with `'{{resolve:secretsmanager:prod/db:SecretString:password}}'`. After the security team rotated the password in Secrets Manager, they found it was not applied to RDS and was reflected only at the next Stack update. To synchronize automatically, what should be done?

A) Have the security team manually synchronize the RDS password at every rotation — a procedure where people align two systems, so omissions and timing delays are inevitable and zero-downtime is not guaranteed either
B) Invoke a Lambda temporarily on rotation to update RDS — the direction is right, but without the SecretTargetAttachment connection and managed rotation configuration, a one-off invocation does not establish continuous automatic synchronization
C) A dynamic reference is a fetch mechanism, not synchronization. Connect RDS and Secrets Manager with `AWS::SecretsManager::SecretTargetAttachment` + configure Secrets Manager Rotation Lambda (`enable-rotation`) — on rotation the Lambda updates RDS directly through the MasterUserPassword API and switches to the new secret version. CloudFormation only defines the rotation infrastructure
D) Change the dynamic reference syntax to a different pattern — `{{resolve:...}}` is a fetch mechanism at deployment time, so no variant can automatically reflect a rotated secret in RDS

**Answer: C**

Explanation: A question about understanding the essence of dynamic references. `{{resolve:...}}` is a mechanism that fetches from an external system at Stack deployment time and injects temporarily; it is not a tool that automatically tracks secret changes. Automatic rotation of the RDS password needs separate infrastructure: (1) connect secret to DB with SecretTargetAttachment, (2) rotate periodically with a Rotation Lambda (or Secrets Manager managed rotation), (3) the Lambda applies the new password through the RDS API. Drift Detection also does not catch secret changes, so track rotation events separately with EventBridge. The dynamic reference itself remains valid from the plaintext-protection standpoint.

---

**Question 12.** A company wants to set an IaC operating standard that satisfies all of the following requirements: (1) a human confirmation step on every prod change, (2) blocking unintended RDS replacement, (3) automatic baseline for new member accounts, (4) pre-blocking of security policy violations in prod CFN changes, (5) quickly codifying newly released AWS services, (6) consistently enforcing the common pattern across 200 microservices. What is the most appropriate tool mapping for each requirement?

A) Unify all 6 requirements under Terraform, using plan review, remote state, Sentinel policies, and shared modules
B) Implement all 6 requirements as custom Lambda functions triggered by EventBridge rules across every account and Region
C) Cover all 6 requirements with IAM policies and SCPs, restricting the actions available to each team and account
D) (1) ChangeSet + ManualApproval, (2) UpdateReplacePolicy + Stack Policy, (3) Service-managed StackSets, (4) CloudFormation Hooks, (5) Custom Resource Provider, (6) CDK L3 Construct + Aspects

**Answer: D**

Explanation: The comprehensive answer for exam scenarios. Each requirement points to a different tool, and attempts to solve everything with one tool (C/B/A) show governance immaturity. The tool mapping from all of Week 8: (1) ChangeSet + Approval = change control, (2) DeletionPolicy/UpdateReplacePolicy/StackPolicy = multi-layered change protection, (3) StackSets Service-managed AutoDeployment = multi-account fan-out, (4) Hooks (or Control Tower Proactive Guardrails) = pre-blocking (admission control), (5) Custom Resource = extending the lifecycle engine, (6) CDK L3 + Aspects = code reuse + synthesis-time validation. The tool differs by problem, and you pick the most appropriate tool along the three axes of abstraction layer × governance scope × change timing.

---

## A Meta-Strategy for Solving Scenarios

Rather than memorizing the answer to each question, approach them with the following flow and any new scenario can be solved.

![Eight exam keywords and the IaC tool that matches each one](/diagrams/en/dop-c02-w8-keyword-to-tool.svg)

**Step 1: Map keywords to axes**
- "OU-level / multi-account automatic" → StackSets or Control Tower
- "Pre-block / prevent violations" → Hooks or Aspects/cdk-nag
- "Change preview / human approval" → Change Set + Manual Approval
- "Not supported by CFN / external system" → Custom Resource
- "Long wait / polling" → CDK Provider isComplete
- "Pipeline updates itself" → CDK Pipelines self-mutation
- "Replacement / downtime" → Review Replacement=True, protect with UpdateReplacePolicy
- "tfstate / multi-cloud" → Terraform

**Step 2: Judge single tool vs multi-layered defense**
- If keywords like "prevent recurrence," "security team standard," or "PCI/SOC 2" are present, the multi-layered defense is the answer
- Even if an answer that picks a single tool is attractive, go with the multi-layered one if it is more accurate

**Step 3: Check operational realism**
- Answers like "by hand across 200 accounts" or "daily in the console" are traps
- The answer where operators do not have to touch things every time in practice is correct
- Prefer tools that automate with a one-time setup

**Step 4: Exam trap patterns**
- A single-tool cure-all like "do everything with ~" is almost always a trap
- Options that put a side effect like "cost reduction" as the main answer are traps
- "Solve everything with IAM" is almost always a trap in IaC governance

---

## 📌 Week 8 Integrated Summary

Today's integrated scenarios are the settlement of all of Week 8's learning. To summarize, there are five principles.

First, **choose the abstraction layer appropriately**. CFN (low-level) → SAM (serverless macro) → CDK (code) each have their pros and cons, and the higher abstraction is not automatically the answer. For prod security policy, precise control with CDK L1 or direct CFN is recommended, and for repeated standard patterns, concentrating them in your own L3 Construct is the standard.

Second, **expand governance scope step by step**. Start from a single Stack and expand to multiple Stacks in one account (Cross-Stack/Nested), multi-account (StackSets), multi-account multi-environment (CDK Pipelines), and the Org level (Conformance Pack/Hooks). Adopt in stages to fit the company's size.

Third, **multi-layered validation across change timing**. All four stages, synthesis time (Aspects/cdk-nag/cfn-lint), pre-deployment (Change Set + Manual Approval, Hooks), and post-deployment (Drift Detection, Config Rules), prevent different incidents. A single layer has bypass paths.

Fourth, **multi-layered protection of stateful resources**. DeletionPolicy (on Stack deletion), UpdateReplacePolicy (on replacement from property changes), Stack Policy (on entering the Update API), Termination Protection (on DeleteStack API calls), and even separate backups (AWS Backup), a five-layer defense. A single policy can always be bypassed.

Fifth, **graceful rollout of governance tools**. Phased adoption of Hooks WARN→FAIL, cdk-nag warning→error, Config Rule notify→remediate, and OPA dryrun→warn→deny is the standard. Enforcing all policies at once causes operational paralysis.

## 🔜 Coming Up in Week 9

Next week we move into the area of configuration management: **SSM Parameter Store, AppConfig, Secrets Manager, EC2 Image Builder, Patch Manager**. If IaC defined the "shape of the infrastructure," configuration management handles "the values that infrastructure needs to operate." As Week 8's dynamic reference `{{resolve:ssm:...}}` meets Week 9's Parameter Store operating principles, the same mechanism is revealed in greater depth.

---

> Week 8 complete. From CloudFormation's 13 years of accumulated governance assets to CDK Pipelines self-mutation, we have passed once through the whole realm of modern IaC operations. In your final check before the exam, if you re-solve this article's 12 scenarios again, where you are weak will become clear.
