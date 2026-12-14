# Day 3 - Rereading Domains 4 and 5: Who May Act, and Which Road the Packet Takes

Domain 4 (Security and Compliance, 16%) and Domain 5 (Networking and Content Delivery, 18%) are both about checkpoints. A request to AWS passes a chain of permission checks; a packet passes a chain of network checks. In both cases one failed checkpoint is enough to stop it, and troubleshooting means walking the chain in order and not guessing.

## IAM - A Decision, Not a List

The default is **implicit deny**. An **explicit deny** beats every allow. Organizations **SCPs** and **permission boundaries** set ceilings and grant nothing; identity or resource policies do the granting. So "the SCP allows S3 but access is denied" means no policy granted it, and "an admin is denied" means a ceiling or an explicit deny is in the way.

For diagnosis, use the CloudTrail error event, the IAM policy simulator, and **IAM Access Analyzer**, which also finds resources shared outside your zone of trust and unused access. An **account password policy** applies to IAM users' console passwords, not to access keys or the root user; require MFA on top.

## Data and Secrets

**KMS** protects data at rest, with access governed by the key policy. **ACM** issues and renews TLS certificates: with DNS validation renewal is automatic, imported certificates are not renewed, and CloudFront needs its certificate in us-east-1. Enforcing TLS is a separate step, for example an HTTPS redirect on the load balancer or an `aws:SecureTransport` condition on a bucket.

![Choose Secrets Manager if automatic rotation is needed, otherwise Parameter Store](/diagrams/en/soa-c02-w12-secrets-vs-parameter.svg)

**Secrets Manager** is the answer when rotation is required; **Parameter Store** SecureString suits configuration and secrets without rotation.

Classification turns discovery into control: **Macie** finds sensitive data, tags record the level, and policies or Config rules enforce it. A tag alone protects nothing.

## Detect or Block

| Service | Job |
|------|------|
| GuardDuty | Detects threats in progress from account activity and network data |
| Inspector | Finds known vulnerabilities in EC2, container images, and Lambda |
| Macie | Finds sensitive data in S3 |
| Security Hub | Gathers findings and scores standards |
| Trusted Advisor | Best-practice checks; an EventBridge rule can drive remediation |
| AWS WAF | Blocks malicious HTTP requests at CloudFront, ALB, API Gateway |
| Shield | DDoS protection |
| Network Firewall | Stateful inspection of VPC traffic, once route tables send traffic to it |
| Route 53 Resolver DNS Firewall | Blocks domain lookups from a VPC |

## The Packet's Road

An inbound packet meets the internet gateway, the route table, the network ACL, the security group, and finally the operating system firewall.

![Inbound packet checkpoints: IGW, route table, NACL, security group, OS firewall](/diagrams/en/soa-c02-w12-inbound-checkpoints.svg)

A **security group** is stateful and allow-only. A **network ACL** is stateless, so the return traffic on ephemeral ports must be allowed explicitly, and it can deny. **Reachability Analyzer** checks a path from configuration without sending packets; **VPC Flow Logs** record what was accepted or rejected.

Reaching AWS services privately: **gateway endpoints** serve S3 and DynamoDB at no extra charge, **interface endpoints** serve most other services through ENIs, and a NAT gateway is for general outbound traffic. Between networks: peering is not transitive, **Transit Gateway** is the hub, **Site-to-Site VPN** and **Direct Connect** reach on premises.

## Names and the Edge

Route 53 chooses the answer by routing policy and health check. **Public DNS query logging** records queries for a public hosted zone; **Resolver query logging** records what your VPCs ask.

**CloudFront** caches: the cache key and TTLs decide the hit ratio, versioned names beat repeated invalidation, and origin access control keeps an S3 origin private. **Global Accelerator** caches nothing; it gives static anycast IPs and carries TCP and UDP over the AWS network with fast failover.

When a request fails, read the layers from the viewer inward: CloudFront logs, WAF logs, ALB access logs, then the application. For network health beyond one VPC, use CloudWatch **Internet Monitor**, **Network Synthetic Monitor** (hybrid paths), and **Network Flow Monitor** (workload TCP flows).

## Wrapping Up

Permissions and packets both fail at a specific checkpoint. Name the checkpoint the evidence points to, then change only that. Tomorrow is a 50-question mock exam across all five domains.

---

## 📝 Practice Questions

**Question 1.** An account's SCP allows `s3:*`, yet a user in that account is denied access to a bucket. No policy contains an explicit deny. What is the most likely cause?

A) The SCP must be attached to the user directly before it grants anything  
B) No identity or resource policy grants the permission, and SCPs grant nothing  
C) S3 ignores SCPs, so the bucket owner must disable them for the account  
D) The user's password policy has expired the permissions attached to the user  

**Answer: B**  
Explanation: An SCP only sets the maximum permissions available in an account. Without an allow in an identity or resource policy the request ends in an implicit deny. SCPs are not attached to users, S3 is subject to them, and password policies do not affect permissions.

---

**Question 2.** A certificate that was imported into ACM is about to expire on an Application Load Balancer. What should the operator expect and do?

A) ACM renews it automatically as long as it stays attached to the load balancer  
B) ACM renews it if a DNS validation CNAME record is created for the domain  
C) The load balancer switches to a default AWS certificate at expiry  
D) Obtain a new certificate from the issuer and re-import it into ACM  

**Answer: D**  
Explanation: ACM does not renew imported certificates. Automatic renewal applies to ACM-issued public certificates, best with DNS validation, and a load balancer does not substitute a certificate of its own. Expiry events in EventBridge can warn in advance.

---

**Question 3.** A company wants to find personal data in S3, label it, and restrict who can read the labeled objects. Which combination does this?

A) Macie for discovery, object tags for labels, and policies with tag conditions  
B) GuardDuty for discovery, security groups for labels, and network ACL rules  
C) Inspector for discovery, AMI tags for labels, and a lifecycle policy  
D) Trusted Advisor for discovery, Cost Explorer for labels, and Budgets  

**Answer: A**  
Explanation: Macie finds sensitive data, tags record the classification, and IAM or bucket policy conditions enforce it. The other sets use services that do not discover S3 data content or cannot restrict object reads.

---

**Question 4.** An SQL injection attack is reaching an application behind an Application Load Balancer. What should be used to block it?

A) A network ACL deny rule for the database port  
B) A Route 53 Resolver DNS Firewall rule group  
C) An AWS WAF web ACL with managed rules on the load balancer  
D) A GuardDuty detector with an SNS notification  

**Answer: C**  
Explanation: SQL injection is in the HTTP request content, which WAF inspects; start new rules in Count mode, then block. Network ACLs see addresses and ports, DNS Firewall sees domain lookups, and GuardDuty detects rather than blocks.

---

**Question 5.** A web server in a public subnet receives requests but clients get no response. The security group allows inbound 443 and the subnet's network ACL allows inbound 443. What should be checked?

A) Whether the security group also allows outbound ephemeral ports  
B) Whether the instance has an IAM role with network permissions  
C) Whether the route table has a route to a NAT gateway  
D) Whether the network ACL allows outbound ephemeral ports  

**Answer: D**  
Explanation: A network ACL is stateless, so the response to the client's ephemeral port needs its own outbound rule. Security groups are stateful and allow responses automatically, IAM does not control packets, and a public subnet uses an internet gateway, not a NAT gateway.

---

**Question 6.** A security team wants to see every domain name that instances in a VPC try to resolve. What should be enabled?

A) Route 53 public DNS query logging on the company's hosted zone  
B) Route 53 Resolver query logging associated with the VPC  
C) VPC Flow Logs on every subnet with the default log format  
D) CloudTrail data events for the Route 53 service  

**Answer: B**  
Explanation: Resolver query logging records queries from associated VPCs, including name, type, answer, and source instance. Public query logging only sees queries for a public zone, Flow Logs do not record domain names, and CloudTrail records API calls.

---

**Question 7.** A CloudFront distribution has a very low cache hit ratio. Every link carries a unique tracking parameter that the origin ignores, and the cache policy includes all query strings. What is the fix?

A) Include only the needed query strings in the cache policy  
B) Raise the maximum TTL while keeping the same cache key  
C) Replace CloudFront with AWS Global Accelerator  
D) Invalidate `/*` every hour to refresh the edge copies  

**Answer: A**  
Explanation: Each unique parameter creates a new cache key, so requests miss. Keying only on values that change the response fixes it. TTLs do not help when keys differ, Global Accelerator does not cache, and invalidation lowers the hit ratio further.

---

## 📌 Today's Summary

1. Implicit deny by default, explicit deny wins, SCPs and boundaries are ceilings
2. KMS at rest, ACM in transit, Secrets Manager for rotation, classification needs enforcement
3. GuardDuty, Inspector, and Macie detect; WAF, Shield, Network Firewall, and DNS Firewall block
4. Walk the packet path in order; NACLs are stateless; endpoints keep service traffic private
5. CloudFront caches, Global Accelerator routes, and logs from each layer show where a request failed
