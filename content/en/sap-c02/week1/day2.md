# Day 2 - IAM, STS, and Federation: Splitting the Word "Permission" into Six Layers

On SAA, IAM could be summarized in four words: "User, Group, Role, Policy." On Pro, that doesn't cut it. A single scenario features an IAM User policy, an IAM Role policy, a resource-based policy, a Permission Boundary, an SCP, and a session policy all at once — and questions asking "**can this user call this action**" appear frequently. To get the answer right, you must know the **6-level priority order** of permission evaluation.

In this article we peel back IAM's surface one more layer and look at the evaluation engine where decisions actually happen underneath. We'll also cover why STS and Federation are "the spine of enterprise multi-account environments," and what broke in incidents like Capital One and Uber.

## IAM's 6-Layer Permission Evaluation: The Internals the AWS Console Doesn't Show

When you type `aws s3 ls s3://my-bucket`, AWS evaluates the following 6 policy types simultaneously. The numbering below isn't a pipeline you pass through in order — **an explicit Deny in any one of the six ends the request immediately, regardless of order.** The list below just groups them by what role each plays.

```
[1. SCP (Service Control Policy)]   ← Organizations level; ceiling on what identity-based
                                        policies can grant (does not apply to the
                                        management account)
[2. RCP (Resource Control Policy)]  ← Organizations level; ceiling on what resource-based
                                        policies can grant (launched 2024, data perimeters)
       ↓
[3. Permission Boundary]            ← Maximum permission ceiling for an IAM entity (User/Role)
       ↓
[4. Identity-based Policy]          ← Policies attached to Users, Groups, Roles
       ↓
[5. Resource-based Policy]          ← S3 bucket policies, KMS key policies, etc.
       ↓
[6. Session Policy]                 ← Attached inline during AssumeRole/GetFederationToken
```

(VPC Endpoint Policy is a separate mechanism from this IAM evaluation chain. It restricts access to services like S3 or DynamoDB to traffic that goes **through that specific VPC Endpoint**, so it has no bearing on calls that don't go through an endpoint.)

![Explicit Deny is checked first across all six policy types, and only then do SCP/RCP → Resource/Identity Policy → Permission Boundary → Session Policy apply as ceiling filters — only Resource/Identity Policy can actually grant an Allow](/diagrams/en/sap-c02-w1-iam-eval-layers.svg)

The evaluation rules are simple but exact.

1. **An explicit Deny is checked first, across all six policy types above, and beats every Allow wherever it appears** (explicit deny wins, and it comes first in evaluation order)
2. **If no relevant policy Allows, the default is Deny** (implicit deny)
3. **SCPs, RCPs, and Permission Boundaries grant no permissions — they only set a ceiling** — not "deny-only": if the applicable scope contains no Allow for the action, that alone is a denial (a ceiling filter, not a grant)
4. **For cross-account access, both sides of the trust must Allow via resource-based policy** (within the same account, either one Allowing is sufficient)

> 🔍 **Deeper dive**: SCPs/RCPs and Permission Boundaries are both guardrails that set a "maximum ceiling of permissions," but their scopes differ. An **SCP** attaches at the OU or Account level in Organizations and applies to **every IAM entity** inside the **member account** it's applied to (including that account's root) — but **the management account itself is exempt from SCPs.** A **Permission Boundary** attaches only to a specific IAM User or Role. That is, an SCP enforces "this account can never use regions other than us-east-1," while a Permission Boundary enforces "this developer Role can never call IAM or Organizations APIs." Both are **permission ceilings**, not Allows.

> 💡 **Related theory**: This evaluation structure is a hybrid of **Role-Based Access Control (RBAC, NIST RBAC standard INCITS 359-2004)** and **Attribute-Based Access Control (ABAC, NIST SP 800-162)**. The `Condition` clause in IAM Policies implements ABAC (`aws:RequestTag/Project=Phoenix`), and policy attachment implements RBAC. The reason AWS fully embraced ABAC in 2018 is that **when account counts explode, RBAC alone causes policy management to explode**. 100 projects × 4 environments (dev/stg/prod/test) = 400 Roles needed, but with ABAC it's done with 1 Role + tag-based conditions.

> 🎯 **Scenario**: "A data analyst complains they cannot access an S3 bucket. The IAM policy Allows `s3:*`, and the bucket policy also Allows. What's the cause?" — The answer is usually that an **SCP restricts the region or service**, or a **Permission Boundary allows only s3:GetObject**, or **the bucket is KMS-encrypted and the KMS key policy Denies**. The Pro exam frequently asks these "why doesn't it work" debugging scenarios.

### Cross-Account Access: Both Sides Must Agree

Within the same account, either the Identity Policy OR the Resource Policy Allowing is sufficient, but **when accessing from another account, both sides must Allow**.

```
[Account A: user Alice]                  [Account B: S3 Bucket]
    Identity Policy: Allow s3:GetObject       Bucket Policy: Allow Alice from A
              ↓                                          ↓
         Both sides Allow → access granted
```

This is where incidents frequently happen in fintech and financial-sector multi-account environments. Allow only one side and access is blocked; Allow both sides and the risk of permission leakage grows. That's why **IAM Access Analyzer** launched in 2019 to automatically check "can an external account access this resource."

## STS's Real Role: The Issuer of Temporary Credentials

You saw the word `AssumeRole` in SAA too, but on Pro you must distinguish all **5 STS APIs**.

| API | Caller | Credential validity | Use case |
|-----|-----------|------------------------|--------|
| `AssumeRole` | IAM User/Role | 15 min - 12 hours | Cross-account access, EC2 Instance Role |
| `AssumeRoleWithSAML` | SAML IdP (AD FS, Okta) | 15 min - 12 hours | Enterprise SSO |
| `AssumeRoleWithWebIdentity` | OIDC (Google, Facebook, GitHub Actions) | 15 min - 12 hours | Mobile apps, CI/CD |
| `GetFederationToken` | IAM User | 15 min - 36 hours | Temporary permissions for external users |
| `GetSessionToken` | IAM User | 15 min - 36 hours | MFA-based session hardening |

> 🔍 **Deeper dive**: The heart of temporary credentials is the **session token**. Calling with only a regular `AccessKeyId` + `SecretAccessKey` gives you indefinitely valid credentials, but adding a `SessionToken` enforces the expiration STS issued. Temporary credentials are also a **JWT-like structure** issued internally by STS, transmitted by including the SessionToken as an extra header in the AWS Signature V4 signature. This ties directly into the mechanism by which IMDSv2 blocks SSRF attacks (the EC2 metadata service issues only temporary credentials, and IMDSv2 mandates a PUT token).

> 📚 **Case study**: The Capital One incident of July 2019. An attacker exploited an SSRF vulnerability to access `http://169.254.169.254/latest/meta-data/iam/security-credentials/` and **stole the temporary credentials** of an EC2 Instance Role. Those credentials had broad access to S3 buckets, and data of 106 million people was exfiltrated. As a direct result of this incident, AWS launched **IMDSv2** (November 2019) and **IAM Access Analyzer** (December 2019), and since 2024 has enforced IMDSv2 by default on new EC2 instances. [DOJ indictment](https://www.justice.gov/usao-edva/press-release/file/1188626/download).

### AssumeRole's Trust Policy

When creating a Role, you define two policies at once.

```json
// Trust Policy (who can assume this Role)
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {
      "AWS": "arn:aws:iam::123456789012:root"
    },
    "Action": "sts:AssumeRole",
    "Condition": {
      "StringEquals": {
        "sts:ExternalId": "unique-external-id-xyz"
      }
    }
  }]
}

// Permission Policy (what the holder of this Role can do)
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::data-bucket/*"
  }]
}
```

`ExternalId` is **a mechanism to prevent the "confused deputy" attack**. If Company A allows Company B (a SaaS provider) to assume a Role in A's account, a malicious C, another customer of B, could register A's Role ARN with B as if it were its own and get B to access A's resources on its behalf (B becomes the "confused deputy"). ExternalId is an identifier that B assigns uniquely to each customer. B calls AssumeRole with the ExternalId of the customer it is acting for, so a call made on behalf of C does not match the condition in A's trust policy and fails. ExternalId is not a password, and AWS does not treat it as a secret.

> ⚠️ **Pitfall**: On the Pro exam, when a scenario says "**we need to let a third-party SaaS access our AWS account**," the answer is almost always **Cross-Account Role + ExternalId**. Creating an IAM User and handing out access keys is a wrong answer (access keys are static and hard to revoke). SaaS providers like Datadog, Snowflake, and Splunk all use this pattern.

![Sequence where a third-party SaaS calls AssumeRole with an ExternalId, STS checks the trust policy, and returns temporary credentials](/diagrams/en/sap-c02-w1-sts-externalid-flow.svg)

## The Two Branches of Federation: SAML and OIDC

Enterprises have their own identity systems (Active Directory, Okta, Azure AD). Rather than recreating these in AWS each time, you **federate** them.

![Two flows: SAML uses a signed SAMLResponse and OIDC uses an id_token (JWT) to get temporary credentials from STS](/diagrams/en/sap-c02-w1-federation-saml-oidc.svg)

### SAML 2.0-Based Federation

SAML (Security Assertion Markup Language) 2.0 is an XML-based authentication and authorization protocol adopted as an OASIS standard in 2005.

```
[User] → [AD FS / Okta]
              ↓ SAMLResponse (XML, signed)
         [AWS Sign-in Endpoint]
              ↓ AssumeRoleWithSAML
         [STS: issues temporary credentials]
              ↓
         [Use AWS Console / API]
```

> 💡 **Related theory**: SAML 2.0 is based on **XML Digital Signature** (W3C XMLDSIG) and **XML Encryption** (W3C XMLENC). The IdP signs the SAMLResponse with the private key of an X.509 certificate, and the SP (AWS) verifies with the public key. However, due to the complexity of XML parsing, SAML has a security issue unique to it called the **XML Signature Wrapping attack**. At USENIX in 2012, this vulnerability was found in 11 SaaS/SAML implementations, and AWS was one of them. AWS subsequently patched it with strict XML schema validation.

### OIDC (OpenID Connect)-Based Federation

OIDC is a standard that layers authentication on top of OAuth 2.0. Being JSON-based, it's lighter than SAML and well-suited for mobile and SPAs.

```
[User] → [Google / GitHub / Cognito]
                  ↓ id_token (JWT)
            [AssumeRoleWithWebIdentity]
                  ↓
            [STS: temporary credentials]
```

GitHub Actions uses this method to deploy to AWS. Once you configure the **OIDC trust**, GitHub Actions workflows obtain a temporary token each time and deploy without any long-lived AWS credentials. Since GitHub launched OIDC in 2021, the practice of "storing AWS Access Keys in GitHub Secrets" has rapidly disappeared.

> 📚 **Case study**: The 2017 Uber data breach was caused by an employee pushing an AWS Access Key to a public GitHub repository. Data of 57 million users was leaked. GitHub subsequently introduced secret scanning, and AWS automatically detects exposed keys with IAM Access Analyzer. Today, using OIDC with GitHub Actions makes this kind of incident outright impossible (there are no static credentials at all).

### IAM Identity Center (formerly AWS SSO)

AWS Identity Center is a SAML-based multi-account SSO solution. Integrated with Organizations, one login lets you freely switch among multiple accounts and multiple Roles in the console.

```
[Employee] → [Identity Center login]
              ↓
        [Select Permission Set]
              ↓
        [AssumeRole into target account with temporary credentials]
              ↓
        [Use Console / CLI]
```

A **Permission Set** is a concept unique to Identity Center — a template that "deploys the same IAM Role to multiple accounts in bulk." For example, define a "Developer Permission Set" and Identity Center automatically creates and maintains the identical Role in every dev account.

> 🔍 **Deeper dive**: Internally, Identity Center supports **two identity sources**: ① **Identity Center's own directory** (small scale) ② **an external IdP** (AD/Okta/Azure AD via SAML or SCIM). SCIM (System for Cross-domain Identity Management, RFC 7644) is a standard protocol that automatically synchronizes user additions and deletions from an external IdP like Azure AD into AWS. Without it, you get the ghost-user problem where an employee leaves the company but their permissions stay alive in AWS.

## Permission Boundary: The Safety Valve of Delegation

A scenario large organizations frequently face: "We want developers to create their own Lambda Roles directly. But granting developers IAM Admin permissions is dangerous."

The answer is Permission Boundary. The administrator attaches a constraint alongside: "you may create IAM Roles, but **you can never grant permissions beyond this boundary**."

```json
// Policy granted to developers
{
  "Effect": "Allow",
  "Action": "iam:CreateRole",
  "Resource": "*",
  "Condition": {
    "StringEquals": {
      "iam:PermissionsBoundary": "arn:aws:iam::123456789012:policy/DevBoundary"
    }
  }
}
```

This forces developers to attach `DevBoundary` whenever they create an IAM Role, and permissions beyond that boundary are automatically blocked.

> 🎯 **Scenario**: A game company wants to give 100 developers a free-form Lambda development environment. Developers create Roles and grant permissions themselves, but **IAM Admin, Organizations, and Billing permissions are absolutely off-limits**. — The answer is to force-attach a Permission Boundary that denies IAM, Organizations, and Billing APIs. SCP alone is insufficient because a developer might grant admin permissions to their own Role. The orthodox approach is the dual guardrail of SCP + Permission Boundary.

## 6-Layer Permission Evaluation in Practice: The Debugging Matrix

| Symptom | Policy to suspect | Diagnosis method |
|------|------------------|-----------|
| All API calls blocked | SCP | Check SCPs in the Organizations console |
| Only a specific service blocked | Permission Boundary, SCP | IAM simulator, Access Analyzer |
| Only a specific region blocked | SCP's `Condition: aws:RequestedRegion` | Inspect the SCP JSON directly |
| Cross-account access blocked | Both sides' policies | CloudTrail's `errorMessage` |
| Cannot read KMS-encrypted objects | KMS Key Policy | KMS console, `kms:Decrypt` policy |
| AssumeRole fails | Trust Policy, ExternalId | CloudTrail's `sts:AssumeRole` events |

You can simulate policies from the CLI.

```bash
# Simulate whether a specific user can call a specific action
aws iam simulate-principal-policy \
  --policy-source-arn arn:aws:iam::123456789012:user/Alice \
  --action-names s3:GetObject \
  --resource-arns arn:aws:s3:::data-bucket/file.txt
```

## ABAC vs RBAC: Choosing by Organization Size

| Item | RBAC | ABAC |
|------|------|------|
| Definition | Grant policies per Role | Grant policies per attribute (tag) |
| Suitable scale | Small (< 50 Roles) | Large |
| Policy count | Explodes with roles × environments | Single policy + tags |
| Permission leakage risk | Mistakes when duplicating policies | When tags are missing |
| AWS adoption | From the beginning | ABAC capability added in 2018 |

> 🔍 **Deeper dive**: The core Condition Keys of AWS ABAC are `aws:RequestTag/key` (tags of the resource the requester is about to create), `aws:ResourceTag/key` (tags of an already-existing resource), and `aws:PrincipalTag/key` (tags of the requester themselves). Combining these three, you can express "a user tagged Project=Phoenix can start/stop only EC2 instances tagged Project=Phoenix" in a single policy. Even with 100 projects, the policy stays the same. However, a missing tag means blocked permissions, so it must be enforced together with Tag Policies (an Organizations feature).

## Amazon Verified Permissions — Moving Authorization Out of Application Code (New in SAP-C03)

**Definition**: Amazon Verified Permissions is a scalable, fine-grained permissions management and authorization service for custom applications you build. It externalizes authorization and centralizes policy management. Permissions are expressed in the open source policy language **Cedar**, and the application calls an authorization API to get an allow or deny decision for whether a principal may perform an action on a resource. It is a service newly added by the official comparison page and should be read together with Task 2.1, "design application authentication and authorization solutions (for example, Amazon Cognito user pools, OAuth 2.0)".

![The user authenticates with Cognito, the application calls the authorization API, and Cedar policies in the tenant store return allow or deny](/diagrams/en/sap-c02-w1-verified-permissions-flow.svg)

**Key concepts**
- **Policy store**: a container for policies and templates. Each store has a schema used to validate policies. In a multi-tenant application you can keep a separate store per tenant to isolate policies
- **RBAC**: Cedar supports role-based decisions through principal groups. **ABAC**: policy conditions that reference attributes of the principal or resource support attribute-based decisions. Both can be combined in one policy
- **Evaluation result**: among the satisfied policies, if one is a deny it becomes the determining policy. If no policy matches, the decision is deny
- **Authentication is separate**: Verified Permissions presumes the principal was already identified and authenticated, for example through OpenID Connect or Amazon Cognito. When creating a policy store you can build principals and groups from an Amazon Cognito user pool and actions and resources from an API Gateway API
- Pricing is tiered by the number of authorization requests per month

**Exam scenario**: A SaaS application has different rules per tenant ("only managers in the document owner's department can edit"), and the authorization logic is scattered through if statements across service code. To externalize authorization as policy and isolate it per tenant, use Verified Permissions.

**Selection criteria**
- Access to AWS resources: IAM. Authorization for resources and actions **inside the application you built**: Verified Permissions
- Split the design: authentication (who is this) goes to an identity provider such as Cognito, and authorization (what can they do) goes to Verified Permissions
- If tenants need isolated policies, consider a separate policy store per tenant

**Traps**
- Verified Permissions does not authenticate users
- A deny policy wins over a permit policy, and with no matching policy the default is deny
- Verified Access, whose name is similar, is network-layer application access control (a VPN alternative), while Verified Permissions is authorization inside the application

## Wrapping Up

IAM was roughly "policy = JSON" on SAA, but on Pro you must handle it at the depth of a **6-layer evaluation engine**. SCP, RCP, Permission Boundary, Identity Policy, Resource Policy, and Session Policy operate simultaneously; an explicit deny is checked first across all six and beats every allow; and cross-account requires consent from both sides.

STS is the issuer of temporary credentials, and you must distinguish the five variants of AssumeRole (AssumeRole, WithSAML, WithWebIdentity, GetFederationToken, GetSessionToken) by scenario keywords. Federation splits into SAML (enterprise) and OIDC (mobile/CI-CD), and Identity Center is the standard answer for multi-account SSO. Finally, Permission Boundary is the safety valve of delegation, providing developers "freedom and safety at the same time."

In the next article we look at the channels where traffic flows on top of the permissions IAM decided — VPC, subnets, routing, and security groups — at Pro depth.

---

## 📝 Practice Questions

**Question 1.** A company operates 50 accounts in Organizations. In one developer account, IAM User Alice was granted a policy with `s3:GetObject` permission but cannot retrieve objects. CloudTrail records `AccessDenied`. What is the most likely cause?

A) The Identity Policy is wrong
B) The S3 bucket is in another account and the bucket policy does not explicitly allow
C) MFA is disabled on the IAM User
D) The Organizations SCP does not directly grant `s3:GetObject` to Alice

**Answer: B**
Explanation: The Identity Policy is set to Allow, so A is out. MFA (C) is irrelevant unless specified as a Condition. D misunderstands SCPs: an SCP never grants permissions, it is a filter that sets the maximum (an SCP can still cause a denial if it denies the action or leaves it outside the allowed set). **Cross-account access requires Allow on both the Identity Policy and the Resource Policy**, so B is most likely. Additionally, if the bucket is KMS-encrypted, the KMS Key Policy is also required. Diagnosis: CloudTrail's `errorMessage` explicitly states "explicit deny in a resource policy" or "deny in a service control policy," which identifies it.

---

**Question 2.** A SaaS company needs to collect data from its customers' AWS accounts. What is the safest and most standard method?

A) The customer creates an IAM User and provides the Access Key to the SaaS
B) Create a Cross-Account Role in the customer account and grant the SaaS account AssumeRole + ExternalId
C) Share the customer's root credentials
D) Create the SaaS's IAM User directly inside the customer account

**Answer: B**
Explanation: The keywords are "standard" + "SaaS accessing customer accounts." A's Access Key is static and hard to revoke if leaked. B's Cross-Account Role + ExternalId is the standard pattern that prevents the confused deputy attack (adopted by Datadog, Snowflake, and CloudHealth alike). The ExternalId is a value (AWS does not treat it as a secret) that the SaaS generates uniquely per customer and includes in the Trust Policy's Condition, preventing one customer from assuming another customer's Role with their own ID.

---

**Question 3.** A company wants to let developers "freely create their team's Lambda Roles but never be able to grant IAM or Organizations permissions." What is the most suitable method?

A) Grant developers IAM Admin permissions + monitoring
B) Force-attach a Permission Boundary that denies IAM and Organizations APIs
C) Deny IAM and Organizations APIs with an SCP
D) A security-team approval workflow for every Role creation

**Answer: B**
Explanation: B's Permission Boundary sets the permission ceiling for Roles the developer creates. Even if the developer tries to grant admin permissions to their own Role, the boundary blocks it. C's SCP applies to the entire account, blocking not only developers but the security team as well. D carries heavy operational overhead. Typically you apply both — **SCP (account level) + Permission Boundary (delegation level)** — as a double layer.

---

**Question 4.** A company deploys to AWS Lambda from GitHub Actions. The security team demands "do not store long-lived AWS Access Keys in GitHub Secrets." What should they do?

A) Upload a ZIP to an S3 bucket and have Lambda trigger
B) Deploy Lambda manually from the console
C) Configure an AWS OIDC Identity Provider and have GitHub Actions call AssumeRoleWithWebIdentity
D) Create an IAM User and rotate the Access Key every 90 days

**Answer: C**
Explanation: C is the standard pattern where GitHub Actions receives an OIDC id_token each time and obtains temporary credentials from STS. AWS only needs the OIDC Provider registered once. D still carries key-rotation burden and leakage risk. Trade-off: when configuring the OIDC trust, you must restrict the GitHub repo and branch via Conditions (another organization could masquerade with the same repo name).

---

**Question 5.** A company operates 200 accounts in Organizations, and employees must access multiple accounts via SSO. Active Directory is the identity source. What is the most appropriate solution?

A) Create IAM Users in each account
B) IAM Identity Center + AD Connector + Permission Sets
C) Configure a SAML IdP in each account
D) Consolidate with a Cognito User Pool

**Answer: B**
Explanation: In B, Identity Center integrates with Organizations, so a single setup automatically deploys Permission Sets to all accounts. AD Connector (or AWS Managed AD) uses the existing AD as the identity source. C requires configuring each of the 200 accounts individually — extreme operational overhead. Trade-off: Identity Center itself is free, but Managed AD has an hourly cost, so for small organizations AD Connector is cheaper.

---

**Question 6.** A company wants to find every external Principal that can access its S3 buckets cross-account. What is the most efficient method?

A) Enable IAM Access Analyzer and review External Findings
B) Grep the CloudTrail logs
C) Manually review all bucket policies
D) Write an AWS Config Custom Rule

**Answer: A**
Explanation: Since its 2019 launch, Access Analyzer uses a formal verification engine called Zelkova to analyze all Resource Policies and automatically identify external access possibilities. Enabled at the Organizations level, results from all accounts can be viewed in one place.

---

**Question 7.** In a system, a user cannot retrieve an S3 object. Identity Policy is `s3:*`, the bucket policy Allows, and the KMS key policy is missing. CloudTrail shows an `AccessDenied` error on the KMS `Decrypt` call. What is the problem?

A) The KMS key policy does not grant the user `kms:Decrypt` permission
B) The S3 bucket is in the wrong region
C) MFA is disabled on the IAM User
D) The S3 bucket policy does not specify the KMS key

**Answer: A**
Explanation: When an S3 object is KMS-encrypted, S3 retrieves the object and then attempts to decrypt the data key with KMS. At that point, the user's permissions must **include `kms:Decrypt`**. Cross-account KMS access requires Allow on both sides (IAM policy + KMS key policy). Without permission, KMS returns `AccessDeniedException`. `NotFoundException` is a different error, returned when the specified key or alias cannot be found (for example, a wrong ARN or Region).

---

**Question 8.** A multi-tenant SaaS application has different access rules per tenant, currently scattered across conditionals in service code. The team wants to move authorization out of code, manage it as policy, and isolate policies per tenant. Which design fits best?

A) Use Verified Permissions with a policy store per tenant and get authorization decisions from Cedar policies
B) Put the tenant ID in IAM policy conditions and create an IAM user for every application user
C) Create a Verified Access group per tenant and control feature permissions with access policies
D) Put the Cognito user pool group name in the token and compare it in service code

**Answer: A**
Explanation: Verified Permissions externalizes authorization for custom applications and manages it centrally with Cedar policies, and policy stores isolate per-tenant policies and schemas. Creating an IAM user for every application user forces a tool meant for AWS resource access into application authorization. Verified Access controls access to the application itself per request, not feature-level or data-level authorization inside it. Comparing a token group name in code leaves authorization in code. Trap: "externalize authorization logic plus tenant isolation" means Verified Permissions policy stores.

---

**Question 9.** A Verified Permissions policy store contains both a permit policy and a forbid policy that match the same request. What is the result?

A) The policy with the more recent creation time decides
B) The conflict causes an evaluation error and the request fails
C) The forbid policy becomes the determining policy and the request is denied
D) The permit policy takes priority and the request is allowed

**Answer: C**
Explanation: The official terminology explains that if there are two satisfied policies, one deny and one allow, the deny policy is the determining policy. When no policy matches, the result is also deny. Creation time does not affect evaluation, and a conflict does not produce an error.

---

**Question 10.** In a mobile app, users sign in and then need fine-grained rules on in-app documents, such as "only managers from the author's department can edit". Which division of services is most appropriate?

A) Verified Permissions handles both authentication and authorization
B) Cognito user pool groups alone handle both authentication and authorization
C) IAM users handle authentication and Cognito handles authorization
D) An identity provider such as Cognito authenticates, and Verified Permissions makes the authorization decision

**Answer: D**
Explanation: The documentation explains that Verified Permissions presumes the principal was already authenticated through OpenID Connect or Amazon Cognito. The standard split is the identity provider for authentication and Verified Permissions for fine-grained authorization decisions. Verified Permissions does not authenticate users. Groups alone cannot easily express attribute conditions such as department or owner. Using IAM users for end users of an application is an unusual design.

---

**Question 11.** Which TWO statements about Amazon Verified Permissions are correct?

A) It authenticates users directly without needing a login such as Cognito
B) It reuses IAM policies as-is and supports only JSON IAM syntax as its policy language
C) It can express RBAC through principal groups and ABAC through conditions that reference principal and resource attributes
D) When no policy matches the request, it allows the request by default
E) Policy stores can be split per tenant to isolate multi-tenant policies

**Answer: C, E**
Explanation: Cedar supports RBAC through groups and ABAC through attribute conditions, and both can be combined in one policy. A policy store isolates a set of policies, so a multi-tenant application can have one per tenant. The service does not authenticate and uses the Cedar policy language. With no matching policy the result is deny.
