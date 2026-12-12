# Day 4 - Service Mesh Anatomy — App Mesh, Service Connect, Cloud Map Divergence

Spin up 10 microservices, new problems begin. How does service-a know service-b's IP? When service-b suddenly returns 5xx, how fast should service-a retry? To encrypt all comms with mTLS, who issues and rotates certificates? For canary-deploying new versions to 10% traffic, where does routing split? Solving all in application code bloats it with infrastructure logic. Service mesh moves this problem to sidecar proxies outside code. SAP exams frequently ask scenarios distinguishing AWS' three options: Cloud Map, ECS Service Connect, App Mesh.

This article examines why service mesh emerged, how sidecar proxies intercept traffic, responsibility division. Then mTLS, canary, circuit breaker implementation; App Mesh EOL announcement (2024) and successor standards. After spinning up 10 microservices on ECS/EKS/Fargate yesterday, the next question naturally asks "how make inter-service communication safe and observable?"—today answers it.

## Why Service Mesh Was Needed — Library Analogy

In monolithic apps, function calls happen in-process. Library calls and business logic blur together. Microservices split via network calls. Same call now traverses DNS lookup, TCP handshake, TLS handshake, HTTP request, retries, timeouts, circuit breaker, metric collection.

Initially, libraries solved all. Netflix Hystrix (2012), Ribbon, Eureka fit this. Problem: reinvent per language; version upgrade means simultaneous service redeployment. Go and Python services on the same mesh require bit-level library behavior alignment.

2016, Lyft unveiled Envoy, flipping the model: **"Spin up a sidecar proxy per container; application calls localhost only."** All policies—retries, metrics—Envoy handles. App code works language-agnostic, identical behavior. This foundation underpins Istio, Linkerd, AWS App Mesh.

```
[Traditional library pattern]
[App] ──Hystrix·Ribbon──► [Network] ──► [Other App]
   Language-specific libs

[Sidecar mesh pattern]
[App] ──localhost──► [Envoy sidecar] ──mTLS·retries·metrics──► [Envoy] ──► [Other App]
   Language-agnostic, sidecar handles all policies
```

> 💡 **Related Theory**: Sidecar pattern applies **separation of concerns** to infrastructure. Separating business logic (app) from cross-cutting concerns (auth, retries, observability), you solve them once and apply everywhere. Same idea appears in Spring AOP, K8s Init Containers, JavaScript middleware. Academically, Gregor Hohpe's *Enterprise Integration Patterns* (2003) formalized it as "Channel Adapter" pattern.

> 🔍 **Deeper Dive**: **xDS API** (Envoy Data Service) standardization made Envoy dominant. Control planes (Istio, App Mesh, Consul) push routing rules, certs, discovery via xDS gRPC to Envoy. Swap control planes while keeping data plane (Envoy)—multi-control-plane migration becomes possible. xDS becomes CNCF standard.

## Three Services' Responsibility Map

AWS offers three service mesh options. Similar names, different responsibilities.

```
[Manual, basic]                    [Automatic, rich]
   │                                  │
   ▼                                  ▼
[Cloud Map]   [ECS Service Connect]    [App Mesh]
Pure registry  ECS standard discovery +  Full service mesh
DNS + API      light mesh              (Envoy sidecar)
               (Envoy auto-injected)    Routing, mTLS, circuit
                                       breaker, observability
```

![Capability ladder from the Cloud Map registry to the lightweight Service Connect and the full App Mesh](/diagrams/en/sap-c02-w7-mesh-responsibility-ladder.svg)

| Aspect | Cloud Map | Service Connect | App Mesh |
|--------|-----------|-----------------|----------|
| Essence | Service Registry | ECS-integrated mesh (lightweight) | Full Service Mesh |
| Envoy sidecar | None | Auto-injected | Auto-injected |
| Discovery | DNS or HTTP API | Client-side LB | xDS-based routing |
| mTLS | None | No mTLS; automatic ACM Private CA-based TLS encryption since January 2024 | ACM Private CA integration |
| Weighted routing (canary) | None | No declared route weights; supports traffic shifting in ECS built-in blue/green, linear, and canary deployments | Virtual Router weight |
| Circuit breaker | None | Partial (retries, timeout, outlier detection) | Full support |
| Observability | None | CloudWatch metrics auto | X-Ray, CloudWatch integration |
| Use when | Simple discovery only | ECS standard, low ops | Full mesh features needed |
| EOL status | Active | Active (2022 GA) | Support ended 2026-09-30 |

Relationship summary: "Cloud Map simplest registry, Service Connect Envoy auto-stacked lightweight mesh, App Mesh full-featured mesh."

## AWS Cloud Map — Discovery's Foundation

Cloud Map (2018) is **service name → resource mapping** basic layer. Two namespace types:

- **DNS Namespace** (Public or Private): Route 53 Hosted Zone integration. Querying `service-a.internal` returns ECS Task IP list. Most common pattern.
- **HTTP Namespace**: No DNS; HTTP API queries instance list. Users poll or SDK-integrate.

Creating ECS Service, add `serviceRegistries` option auto-registering Cloud Map. Task startup registers IP+port; termination auto-deregisters. EKS can match via ExternalDNS controller, but K8s Service' native discovery overshadows Cloud Map's role in EKS.

Cloud Map's limitation: **no functionality beyond that**. Pure name → IP; load-balancing defers to client DNS cache and random selection. Retries, circuit breaker, mTLS—mesh features absent.

> ⚠️ **Trap**: Creating Private DNS Namespace auto-creates internal Route 53 Private Hosted Zone. Must connect to VPC for queries—VPC detail often forgotten. TTL defaults 10s (fast IP propagation), but clients caching DNS can call stale IPs. SDK-level short TTL setting is standard.

## ECS Service Connect — ECS's Standardized Lightweight Mesh

ECS Service Connect (2022 GA) builds on Cloud Map discovery, **auto-injecting Envoy sidecars**, providing client-side load-balancing, CloudWatch metrics, retries, timeouts by default. Enable with single ECS Service block.

```bash
aws ecs update-service \
  --cluster prod --service myapp \
  --service-connect-configuration '{
    "enabled": true,
    "namespace": "prod.local",
    "services": [
      {
        "portName": "http",
        "clientAliases": [{"port": 80, "dnsName": "myapp"}]
      }
    ]
  }'
```

After, other ECS Services in same namespace call `http://myapp/...`, Envoy automatically load-balances service-a → service-b. Microservice comms work without ALB.

```
[Service A Task]
   │
   ├─ App Container (calls localhost:80)
   │     ↓
   └─ Envoy Sidecar (auto-injected)
         │
         ├─ Auto Cloud Map query (Service B Task IPs)
         ├─ Client-side load-balancing
         ├─ Retries, timeouts
         └─ CloudWatch metrics auto-emit
              │
              ▼
        [Service B Tasks (multiple)]
              │ Auto Cloud Map register/deregister
```

Service Connect advantage: **low operational burden**. No need writing Virtual Service, Router, Node manifests like App Mesh; ECS Service option block suffices. Metrics auto-flowing to CloudWatch (traffic, error rate, latency) come as default dashboard.

Downside: **no full-mesh features**. There are no declared route weights, App Mesh-style circuit breaker policies, or mTLS. ECS built-in canary, linear, and blue/green deployments, outlier detection, and TLS encryption (since January 2024) are supported. For full-mesh features the answer used to be App Mesh; now that its support has ended, the pattern is EKS + Istio.

> 💡 **Related Theory**: Client-side load-balancing has **no extra hop** vs. server-side (ALB). ALB adds hop: client → ALB → server (2 hops); client-side: client → server (1 hop). Deep call chains (5-10 services) accumulate latency. gRPC's Round Robin and xDS resolvers use same thinking. Downside: client knows server list directly. Cloud Map auto-refresh solves this.

## AWS App Mesh — Full-Featured Mesh and Its EOL

> ⚠️ **End of support**: App Mesh support ended on September 30, 2026; the console and App Mesh resources are no longer accessible. What follows is for understanding the concepts.

App Mesh (2019) is full service mesh using Envoy as data plane. Abstraction model: 4 layers.

```
[Mesh]
  │ Entire mesh unit
  ▼
[Virtual Service]   "Payment Service" logical name
  │
  ▼
[Virtual Router]    Traffic split (weighted, header-based)
  │
  ├──[Virtual Node v1, weight=90]──► [ECS Service v1]
  └──[Virtual Node v2, weight=10]──► [ECS Service v2]
```

This structure enables:

- **Weighted canary**: Virtual Router weight 90:10 → 70:30 → 0:100 gradual shift
- **Header-based routing**: `x-canary: true` header routes to v2
- **Retries, circuit breaker**: Virtual Node policies, Envoy auto-executes
- **mTLS**: ACM Private CA short-lived cert issuance, auto-rotation, Envoy applies all comms
- **X-Ray integration**: Sidecar auto-emits traces

```yaml
# Virtual Router weighted routing (abbreviated)
{
  "spec": {
    "httpRoute": {
      "match": {"prefix": "/"},
      "action": {
        "weightedTargets": [
          {"virtualNode": "checkout-v1", "weight": 90},
          {"virtualNode": "checkout-v2", "weight": 10}
        ]
      }
    }
  }
}
```

**App Mesh EOL**: On September 24, 2024, AWS announced that support for App Mesh would end on **September 30, 2026**, and from that day new customers could no longer onboard to App Mesh. AWS points to ECS Service Connect as the migration target (on EKS, an open-source mesh such as Istio is the common choice). The SAP-C03 exam guide's service list does not include App Mesh; it does include Amazon VPC Lattice, ECS and EKS. The practice questions in this note keep App Mesh as the answer so you learn the full-mesh features (mTLS, weighted canary, circuit breaker), but on the real exam, first check whether a currently supported service meets the same requirement.

> 📚 **Case Study**: App Mesh EOL's causes: First, AWS data showed ECS Service Connect covers 70%+ ECS users' needs. Second, EKS users de facto adopted Istio/Linkerd. App Mesh occupied vague middle ground; new feature investment stalled. Similar pattern: 2023 AWS X-Ray + OpenTelemetry integration—AWS pivoting from proprietary toward CNCF standards.

> 🔍 **Deeper Dive**: Istio's control plane (istiod) tightly integrates K8s; poor ECS fit. EKS users can adopt Istio via Add-on (2024 EKS Marketplace) lightly. Linkerd is lighter but feature-reduced. Multi-cloud standardization priority → Istio; simplicity priority → Linkerd is typical recommendation.

## mTLS and ACM Private CA — Zero Trust Core

Service mesh's largest security value: mTLS (Mutual TLS). Standard TLS, server has cert; mTLS, client+server bilateral verification. Zero Trust model's (distrust network location, authenticate all requests) core implementation.

App Mesh integrates ACM Private CA, implementing mTLS nearly automatic.

```
[ACM Private CA]   ← Company's private authority
       │
       ├─ Every 24h short-lived cert issuance
       │
[Envoy sidecar A] ───mTLS─── [Envoy sidecar B]
         │                       │
         └─ Bilateral cert verify│
         └─ SAN confirms service ID
```

Three value points:

1. **Short-lived cert auto-rotation**: ACM Private CA issues 24h certs, auto-rotate on expiry. Key exposure minimized.
2. **Service ID verification**: Certificate's SAN (Subject Alternative Name) embeds service ID, enabling "only Payment Service calls Order Service" policies.
3. **Application code unchanged**: TLS handled by Envoy sidecar. App calls plain HTTP; sidecar encrypts.

> 💡 **Related Theory**: mTLS trust model uses **PKI (Public Key Infrastructure)** X.509 cert chain validation. CA roots trust at top; issued certs beneath carry CA signature proving authenticity. Private CAs within company: ACM Private CA (AWS), HashiCorp Vault, Google CA (GCP). Short cert lifetime concept mirrors SPIFFE/SPIRE (CNCF) same direction; auto-rotation eliminates manual key management burden.

> 🎯 **Scenario**: "A financial company mTLS-encrypts all 50-microservice comms. Manual cert rotation is ops burden. Fitting combo?" — this note's answer is **App Mesh + ACM Private CA**, kept for concept study because it shows the full-mesh features in one combination. App Mesh support ended on 2026-09-30 and it is not on the SAP-C03 service list, so don't expect App Mesh to be the correct answer on the real exam. For a new build today, Istio + cert-manager + ACM Private CA on EKS, or Service Connect (with TLS) on ECS, are the common choices.

## Canary Deployment — Weighted Routing and CodeDeploy Blue/Green

Routing new versions to partial traffic deploys via mesh, load balancer, or CodeDeploy.

| Option | Weight granularity | Traffic split location |
|--------|---------------------|----------------------|
| **App Mesh Virtual Router** | Arbitrary 1% | Mesh (Envoy sidecar) |
| **ALB Weighted Target Group** | 1% unit | Load balancer |
| **CodeDeploy Blue/Green** | Predefined Linear/Canary ratios | ALB Target Group auto-switch |

App Mesh offers finest control. Combined with header-routing: "internal employees only use v2" patterns. ALB simple 90:10 weighted target group matches roughly; header splits limited. CodeDeploy overlays deploy automation on ALB, auto-executing "10% → 30% → 100%" preset patterns.

ECS Service Connect doesn't let you declare route weights the way App Mesh does, but it can carry the traffic shift in ECS built-in deployment strategies (deployment controller `ECS`): blue/green, linear, and canary. Conversely, services using CodeDeploy-based blue/green don't support Service Connect. Older material and exam items may still assume "Service Connect has no canary." The flow below is CodeDeploy Blue/Green with an ALB, without Service Connect.

```
[CodeDeploy Blue/Green + ALB]
   │
[Blue Target Group (v1, 90%)]  ──► ECS Service v1
   │
[Green Target Group (v2, 10%)] ──► ECS Service v2
   │
   ▼ Gradual shift (10% → 50% → 100%)
   ▼ Auto-rollback on alarm
```

> 📚 **Case Study**: 2022, Airbnb standardized payment service canary with Istio weight routing + Prometheus metric-based auto-rollback. New version's 5xx ratio over 2× baseline instantly zeroes weight. Pattern called **Progressive Delivery**, tools like Flagger and Argo Rollouts standardizing it on K8s.

## ALB, NLB, API Gateway and Mesh Responsibility Division

Mesh handles East-West (inter-service), ALB/NLB/API Gateway handle North-South (external ingress). Confusing this division costs SAP wrong answers.

```
[Internet]
   │
   ▼
[CloudFront]            ← Global CDN, edge caching
   │
   ▼
[API Gateway / ALB]    ← N-S ingress, auth, WAF
   │
   ▼
[Service A (Envoy)]   ← Mesh entry
   │ E-W mesh comms (mTLS, canary)
[Service B (Envoy)]
   │
[Service C (Envoy)]
   │
   ▼
[RDS / DynamoDB / S3]
```

| Traffic | Recommended |
|---------|-----------|
| External HTTPS + auth + WAF | **API Gateway + Cognito + WAF** |
| External HTTPS + simple routing | **ALB** |
| External TCP/UDP + static IP + high perf | **NLB** |
| Internal East-West HTTP, gRPC | **Service Mesh** (Service Connect / App Mesh) |
| External + internal mesh both | **API Gateway + mesh combo** |

> ⚠️ **Trap**: "Use ALB Target Group for microservice comms" works small-scale; full mTLS, canary, circuit breaker insufficient. ALB dominates N-S, mesh dominates E-W—remember responsibility division for right answers.

## Service Mesh Comparison Across Clouds

| Dimension | AWS | GCP | Azure |
|-----------|-----|-----|-------|
| Managed mesh | App Mesh (support ended 2026-09-30), Service Connect | Anthos Service Mesh (Istio-based) | Service Mesh (Open Service Mesh, OSM) |
| Discovery | Cloud Map | Service Directory | Azure Service Fabric |
| Envoy integration | Available (App Mesh, Service Connect) | Standard | Standard |
| Managed Istio | EKS Add-on | Anthos Service Mesh | AKS OSM (Deprecated 2024) |

GCP early-adopted Istio as managed mesh standard (Anthos Service Mesh). AWS built proprietary App Mesh; market adoption insufficient, EOL decided. Azure also deprecated Open Service Mesh 2024, pivoting to Istio Add-on. Cloud mesh market trend: clear **Istio + Envoy single standardization**.

> 🔍 **Deeper Dive**: Service Mesh Interface (SMI) was K8s SIG's attempted mesh standard API; 2023 archived. Standardization attempt failed because Istio became de facto standard, making abstract layers unnecessary. Cloud-native ecosystem "standardization" often happens via one implementation's de facto dominance, not abstract standards. K8s itself follows this pattern, as does Envoy.

## VPC Lattice — Tying Cross-Account, Cross-VPC Service Communication Into a Service Network (New in SAP-C03)

**Definition**: Amazon VPC Lattice is a fully managed application networking service for connecting, securing, and monitoring the services and resources of an application. It works within a single VPC or across multiple VPCs in one or more accounts. The official comparison page added it to Task 1.1 as "design service mesh architectures (for example, Amazon VPC Lattice, Amazon ECS Service Connect)".

**Key components**

| Component | Role |
|---|---|
| Service | An independently deployable unit made of listeners, rules, and target groups |
| Target group | Targets can be EC2 instances, IP addresses, Lambda functions, Application Load Balancers, ECS tasks, and Kubernetes Pods |
| Service network | A logical boundary for services and resource configurations. Associating a VPC lets clients in it reach the services |
| Resource configuration + resource gateway | Share resources such as an RDS database, an IP address, or a domain name through the service network |
| Auth policy | Fine-grained access control attached to a service or to the service network |

**Exam scenario**: Several teams run microservices (a mix of EC2, ECS, EKS, and Lambda) in different accounts and VPCs. The VPC CIDRs overlap, and service-to-service calls must be authorized with IAM. The answer that avoids a full peering mesh or hand-built Transit Gateway routing is VPC Lattice. The official documentation states that VPC Lattice supports overlapping CIDRs.

**Selection criteria**
- You want discovery, authorization, and observability for service-to-service (L7) calls in one place: service network plus auth policies
- Auth policies attach at two layers: the service network (broad scope, network administrator) and the service (narrow scope, service owner). Security groups attach to the association between a VPC and the service network
- To reach it from on premises, create a VPC endpoint of type service network (powered by PrivateLink) and connect over Direct Connect or VPN
- Clients reach VPC Lattice through DNS resolved by the Route 53 Resolver, and Availability Zone affinity returns an IP in the client's own AZ first. VPC Lattice charges no inter-AZ data transfer
- Pricing is based on the time a service is provisioned, the data transferred through it, and the number of requests

**Traps**
- Auth policies are not supported on resource configurations, and a service network's auth policy does not apply to them either. If a question tries to protect a shared RDS database with an IAM auth policy, that option is wrong
- VPC Lattice target groups resemble Elastic Load Balancing target groups but are not interchangeable
- It is not a universal replacement. If the goal is full L3/L4 connectivity between networks, choose Transit Gateway or peering instead

## Summary

Service mesh moves microservice comms' cross-cutting concerns (auth, retries, observability, encryption) to sidecar proxies. AWS offers **Cloud Map (registry) / ECS Service Connect (ECS standard mesh) / App Mesh (full mesh)**; each responsibility differs. App Mesh EOL announced; new adoption checks Istio and Service Connect as standard, but SAP exams still accept App Mesh at test authoring.

Tomorrow synthesizes Week 7 with 12-scenario questions. Knowledge accumulated—ECS, EKS, Fargate, Karpenter, IRSA, Service Connect—branches through SAP scenarios. Multi-account, hybrid, cost optimization fused with containers—that's tomorrow's lens.

---

## 📝 Practice Questions

**Question 1.** A fintech runs 30 microservices on ECS Fargate. It must satisfy all of the following. (1) mTLS for all communication. (2) A 5% traffic canary for new versions. (3) A circuit breaker per service. Which tool should it use?

A) Route 53 Weighted Routing
B) Cloud Map only
C) ALB Weighted Target Group + ACM Public Certificate
D) AWS App Mesh + ACM Private CA

**Answer: D**
Explanation: Three full-mesh features (mTLS, weighted canary, circuit breaker) = App Mesh domain. ACM Private CA short-lived certs auto-rotation, Virtual Router 5% canary weighting, Virtual Node circuit breaker policy. C: ACM Public external-domain-only, ALB lacks circuit breaker. B: discovery only, no mesh features. A: DNS-level weighting—1% granularity/circuit breaker impossible. Operations note: App Mesh support ended on 2026-09-30, so new adoption uses alternatives such as EKS + Istio; SAP exams ask era-correct answers.

---

**Question 2.** Which option automatically provides simple discovery, retries, and CloudWatch metrics between microservices in an ECS Cluster, with minimal operational burden?

A) Cloud Map + manual client LB
B) ECS Service Connect
C) AWS App Mesh
D) ALB per Service

**Answer: B**
Explanation: Service Connect: Single ECS Service block enables Envoy auto-inject, Cloud Map auto-register, retries, CloudWatch metrics standard. C: Full mesh bigger ops burden (Virtual Service/Router/Node manifests). A: All manual integration. D: 30 services = 30 ALBs, cost and ops burden high. Trap: "Mesh = App Mesh" simple matching. Service Connect is lightweight standard mesh for ECS.

---

**Question 3.** External users enter over HTTPS, and JWT authentication and rate limiting are required. Internal East-West traffic uses a mesh. Which service is most appropriate for external ingress?

A) API Gateway + Cognito
B) Cloud Map Public Namespace
C) NLB
D) AWS App Mesh

**Answer: A**
Explanation: External ingress + auth + rate-limiting = API Gateway domain. Cognito integration JWT validates, usage plan rate-limits. D: East-West mesh, external ingress unsuitable. B: discovery, not ingress. C: L4 ingress—no HTTP auth, rate-limit. Bonus: API Gateway can act as mesh ingress gateway, substituting service mesh ingress pattern.

---

**Question 4.** In an App Mesh Virtual Router, you start with v1=100, v2=0 and raise the v2 share by 10% every hour. What is the name of this pattern?

A) Canary
B) A/B Test
C) Shadow Deployment
D) Blue/Green

**Answer: A**
Explanation: Gradual weight increase = canary. Blue/Green: 0% → 100% one switch (fast rollback advantage). A/B Test: user segment split (behavioral measurement, not performance). Shadow: traffic replicate (v2 doesn't impact responses, processes same requests for validation). Trap: Blue/Green confused with canary. CodeDeploy "Linear," "Canary" options implement gradual canary pattern.

---

**Question 5.** What is the behavior of a Cloud Map Private DNS Namespace?

A) Automatically queryable from all VPCs across AWS
B) Route 53 Private Hosted Zone is created automatically and can be queried only from within the associated VPCs
C) It can be queried from the public internet
D) IPv6 only

**Answer: B**
Explanation: Private Namespace auto-creates internal Route 53 Private Hosted Zone, connected to specified VPC only for queries within. Other VPCs need VPC Peering, Transit Gateway + Private Hosted Zone sharing. C: Public Namespace behavior. D: separate option. A: not auto. Trap: forget VPC connection → query failure hard to debug.

---

**Question 6.** You want to protect all microservice communication with mTLS and automatically rotate certificates that live for only 24 hours. What is the most appropriate combination?

A) ACM Private CA + App Mesh
B) IAM Access Key
C) ACM Public Certificate + ALB Listener
D) Manual rotation of self-signed certificates

**Answer: A**
Explanation: ACM Private CA issues short-lived certs with auto-rotation; App Mesh injects Envoy sidecar bilateral mTLS verify. C: Public cert external-domain; no short-lived rotation pattern. D: manual rotation big ops burden, human error risk. B: IAM, mTLS unrelated. Bonus: short cert lifetime core to SPIFFE/SPIRE principles. EKS + cert-manager + ACM Private CA implements same pattern. Note: App Mesh support ended on 2026-09-30; exam items may still assume it.

---

**Question 7.** Which feature does ECS Service Connect **not** support directly?

A) Automatic Cloud Map registration
B) Automatic Envoy sidecar injection
C) Canary routing by declaring route weights directly, as in an App Mesh Virtual Router
D) Automatic emission of CloudWatch metrics

**Answer: C**
Explanation: Service Connect is lightweight mesh: discovery, metrics, retries, timeouts standard; no directly declared route weights as in App Mesh. However, ECS built-in deployment strategies (canary, linear, blue/green) can shift traffic through Service Connect (not combinable with CodeDeploy). A, B, D all Service Connect auto-provides. Older material and exam items may still assume "Service Connect has no canary."

---

**Question 8.** Microservices on EC2, ECS, and Lambda in VPCs across several accounts call each other. The VPC CIDRs overlap. You want to authorize service-to-service calls with IAM policies and see request logs in one place, while avoiding a full peering mesh and routing work. Which design fits best?

A) Create VPC peering between every pair of VPCs and restrict service calls with security groups
B) Create a Transit Gateway and attach each VPC with separate route tables
C) Create a VPC Lattice service network, associate each VPC, and attach auth policies to the services
D) Place a Network Load Balancer in front of each service and expose it as a PrivateLink endpoint service

**Answer: C**
Explanation: Associating VPCs with a service network gives discovery, connectivity, and observability within one boundary, and auth policies add IAM-based authorization for calls. The official documentation states that VPC Lattice supports overlapping CIDRs. Peering and Transit Gateway cannot resolve overlapping address ranges through routing and offer neither per-service authorization nor request logs. A Network Load Balancer plus PrivateLink per service multiplies endpoints and load balancers with the number of services and has no L7 auth policy. Trap: when "overlapping CIDRs plus service-to-service authorization" appear together, think application networking, not network connectivity.

---

**Question 9.** A team shared an RDS database to a VPC in another account by using a VPC Lattice resource gateway and a resource configuration. Security now requires that only specific IAM roles can reach this database. Which statement about VPC Lattice is correct?

A) The service network auth policy applies to the resource configuration as well, so list the IAM roles in that policy
B) Attach an auth policy directly to the resource configuration to restrict IAM principals
C) The resource configuration is converted into a target group, so add IAM conditions to the listener rules
D) Auth policies are not supported on resource configurations, so other layers of control must be designed as well

**Answer: D**
Explanation: The documentation states that auth policies are not supported on resource configurations and that a service network auth policy does not apply to them. You therefore need other layers such as database authentication, security groups, and network path restrictions. Auth policies attach to services, not to resource configurations, which are a separate concept. A resource configuration is not turned into a target group or listener rules. Trap: confusing "service" with "resource" leads to the false belief that an auth policy can go anywhere.

---

**Question 10.** An application in an on-premises data center must call a service in a VPC Lattice service network over Direct Connect. How should this be configured?

A) Create a VPC endpoint of type service network and reach it from on premises over Direct Connect or VPN
B) Point on-premises DNS directly at a public endpoint of the VPC Lattice service
C) Register the on-premises CIDR in the service network and route to it
D) Attach an internet gateway to each service instead of using a service network

**Answer: A**
Explanation: The documentation explains that a VPC endpoint of type service network (powered by PrivateLink) lets on-premises networks reach services and resources in the service network over Direct Connect and VPN. Traffic through VPC peering or Transit Gateway can use the endpoint as well. There is no feature to register an on-premises CIDR in a service network, and no concept of attaching an internet gateway to a service. Trap: the key for on-premises access is the service-network VPC endpoint, more than the link type.

---

**Question 11.** Which TWO statements about VPC Lattice are correct?

A) Its target groups are fully compatible with Elastic Load Balancing target groups and can be swapped for them
B) Targets can be Lambda functions, ECS tasks, Kubernetes Pods, or an ALB
C) Inter-AZ data transfer is billed separately even within VPC Lattice
D) A service network auth policy also controls access to resource configurations
E) Pricing is based on service provisioned time, data transferred, and request count

**Answer: B, E**
Explanation: Supported target types include EC2 instances, IP addresses, Lambda functions, ALBs, ECS tasks, and Kubernetes Pods, and services are billed on provisioned time, data transferred, and requests. The target groups resemble Elastic Load Balancing ones but are not interchangeable. The documentation says VPC Lattice has no inter-AZ data transfer charges. A service network auth policy does not apply to resource configurations.

---

## 📌 Today's Summary

1. **Sidecar mesh = cross-cutting concern separation**, language-agnostic, Envoy de facto standard
2. **Cloud Map = registry**, **Service Connect = ECS standard mesh** (Envoy auto), **App Mesh = full mesh** (EOL 2026.9)
3. **East-West = mesh**, **North-South = ALB/API Gateway**, clear responsibility division
4. **mTLS = ACM Private CA + App Mesh**, short-lived auto-rotation core to Zero Trust
5. **Canary = Virtual Router weight** or ALB Weighted Target Group, Service Connect works with ECS built-in canary/linear deployments (not with CodeDeploy blue/green)
6. **Post-App Mesh EOL**, new adoption = Istio + Envoy + cert-manager operational standard
7. **Cloud mesh trend = Istio single standardization**, GCP·Azure·AWS same direction
