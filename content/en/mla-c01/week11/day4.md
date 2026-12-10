# Day 4 - New in MLA-C02 ④ Deploying FMs and Agents: AgentCore, Prompt Management, and Deployment Automation

> Day 4 covers the new Domain 3 (24%) items 3.1.4, 3.1.6, 3.1.7, 3.2.9-3.2.11, and 3.3.7-3.3.10. AgentCore and Prompt Management were checked against the official developer guides.

## 📌 Key Takeaways

- Choose FM deployment from **Bedrock on-demand (serverless)**, **batch inference (asynchronous, S3)**, **Custom Model Import**, and **SageMaker AI endpoints (self-hosted)** according to latency, scale, and control needs.
- **Amazon Bedrock AgentCore** is a set of modular services for building and operating agents. It is framework- and model-agnostic, and you use **Runtime, Memory, Gateway, Identity, Observability**, and more separately or together.
- Agent **state management** belongs to Memory (short and long term), and **session isolation** to Runtime (one microVM per session). Gateway turns your APIs into **MCP tools**.
- Do not hard-code prompts. Manage versions and variants with **Prompt Management**, and make evaluation a gate in the deployment pipeline.

## 1. Choosing an FM Deployment Option (3.1.4, 3.1.7)

| Option | Traits | Fits when |
|---|---|---|
| Bedrock on-demand | Serverless, billed per token | Most starting points, widely varying traffic |
| Bedrock batch inference | Upload JSONL to S3 for **asynchronous** processing, results go to S3. Not supported for provisioned models, and no prompt caching | Overnight jobs of tens of thousands of requests where real time is unnecessary (check the pricing page for rates) |
| Custom Model Import | Call an externally built model on demand | An open-weight model you customized yourself |
| SageMaker AI endpoint | Full control of instances, containers, and weights, GPU instances | Models not in Bedrock, fine-grained control, VPC isolation |

- The deciding questions are (1) latency requirement, (2) traffic pattern, (3) whether you must control the model, and (4) operations staffing. If you do not want to manage servers, use the Bedrock options. If you need control, use SageMaker AI.
- **Scaling GPU workloads (3.2.10)**: A SageMaker endpoint adjusts its instance count with an Application Auto Scaling **target tracking policy** (for example, on invocations per instance). GPU instances are expensive, so the minimum instance count and idle time drive cost.

## 2. Amazon Bedrock AgentCore (3.1.6, 3.2.9, 3.2.11)

AgentCore is a bundle of services for building agents securely and operating them at scale. The services can be used **together or independently**, and work with open-source frameworks such as CrewAI, LangGraph, LlamaIndex, and Strands Agents and with any foundation model.

| Service | Role |
|---|---|
| Runtime | A serverless environment for hosting agents and tools. Each session gets **its own microVM** for isolation, and memory is sanitized when the session ends. Sessions run up to 8 hours on microVMs. Supports the MCP and A2A protocols and offers versions and endpoints |
| Memory | **Short-term** (multi-turn conversation) and **long-term** (persists across sessions) memory. The core of agent state management (3.2.9) |
| Gateway | Converts existing APIs and Lambda functions into **MCP-compatible tools** and connects existing MCP servers |
| Identity | Authentication for agents and users. Integrates with existing IdPs such as Cognito, Okta, Entra ID, and Auth0 |
| Code Interpreter / Browser | Sandboxed code execution / a browser for working with web apps |
| Observability | OpenTelemetry (OTEL)-compatible tracing that visualizes and debugs agent steps and tool calls |
| Evaluations | Automated, consistent evaluation of agent sessions and traces |
| Policy | Intercepts **tool calls before execution** at the Gateway and deterministically controls what is allowed (Cedar-compatible policy language) |

- **Communication protocols**: **MCP** (Model Context Protocol) is the standard for an agent to reach tools and data, and **A2A** (Agent to Agent) is the standard for agents talking to each other.
- Deploying agentic infrastructure (3.2.11) means hosting the agent on Runtime, exposing tools through Gateway, and attaching Identity, Memory, and Observability.
- Note: **Bedrock Agents (Classic)** was classified in the AWS service availability announcement (2026-06) as moving to maintenance, no longer accessible to new customers from 2026-07-30. Existing customers can keep using it. The exam guide's service list includes Bedrock AgentCore.

![AgentCore parts: Runtime hosts the agent at the center while Memory, Gateway, Identity, and Observability handle memory, tool connection, authentication, and tracing.](/diagrams/en/mla-c01-w11-agentcore-parts.svg)

## 3. Prompt Management (3.3.7)

Bedrock **Prompt Management** lets you save and reuse prompts across workflows.

- **Variables**: Put placeholders in the prompt and fill them with test values or runtime values.
- **Variants**: Create alternatives with a different message, model, or inference settings and **compare outputs**.
- **Versions**: Save a refined prompt as a version and deploy it. Applications call a specific version, so rollback is easy.
- Use: Specify the prompt when running model inference, or connect it through a prompt node in **Flows**. It also supports **prompt optimization** and enabling prompt caching.

## 4. Automating Agent and FM Deployment (3.3.8-3.3.10)

The skeleton of the pipeline is the same as ordinary CI/CD, plus **AI-specific gates**.

1. **Source**: Keep agent code, prompts, and IaC (CDK, CloudFormation) in Git.
2. **Build and security checks**: Scan code and images for vulnerabilities (CodeGuru, Inspector, 4.3.1; CodeGuru is closed to new use or discontinued and remains only as an exam guide example).
3. **Test**: Confirm quality thresholds with **prompt testing** (comparing variants) and evaluations (Bedrock evaluations, AgentCore Evaluations) (3.3.9).
4. **Deploy**: Promote an agent as a **version plus an endpoint (or alias)** (3.3.8). Expose a new version to a small share of traffic first and roll back to the previous version if something is wrong.
5. **Fine-tuned model versioning (3.3.10)**: Training data, then fine-tuning, then evaluation, then **version record** (SageMaker Model Registry, for example), then deployment. You must be able to trace which data and hyperparameters produced each version.
6. **RAG refresh pipeline (3.3.11)**: Document change event, knowledge base sync, then regression evaluation on representative queries.

Tomorrow we cover FM operations as a whole: guardrails, access methods, cost, and monitoring.

## 📖 Glossary

- **AgentCore** : Bedrock's collection of modular services for building and operating agents.
- **microVM** : A lightweight virtual machine with its own CPU, memory, and filesystem per session. It prevents cross-session contamination.
- **MCP (Model Context Protocol)** : An open standard for agents to access tools and data.
- **A2A (Agent to Agent)** : A protocol for agents to talk to each other.
- **Gateway** : The AgentCore service that turns APIs and Lambda functions into MCP tools for agents.
- **Agent memory** : Storage for conversation context (short term) and memory across sessions (long term).
- **Prompt variant** : An alternative configuration of the same prompt, used for comparison testing.
- **Batch inference** : Processing many prompts asynchronously by uploading them to S3.
- **Target tracking policy** : An auto scaling policy that adjusts instance count to keep a metric at its target.
- **Model registry** : A store that records and approves model versions and metadata.

---

## 📝 Practice Questions

**Question 1.** You want to deploy an agent built with LangGraph without managing servers, and memory and filesystems must never mix between user sessions. Which service fits best?

A) A single EC2 instance shared by all users  
B) Amazon Bedrock AgentCore Runtime  
C) Amazon S3 static website hosting  
D) An AWS Glue job  

**Answer: B**  
Explanation: AgentCore Runtime is a framework-agnostic serverless environment that isolates each session in its own microVM. A means server management and the risk of shared sessions, and C and D are not meant for hosting agents.

---

**Question 2.** An agent must call an internal REST API and several Lambda functions as tools. How can it reach them in a standard way without rewriting existing code?

A) Expose the APIs and Lambda functions as MCP-compatible tools through AgentCore Gateway  
B) Paste each API into the prompt as code  
C) Clone the agent once per API  
D) Forbid tool calls and use only a knowledge base  

**Answer: A**  
Explanation: Gateway converts existing APIs and Lambda functions into MCP-compatible tools for the agent, so no backend changes are needed. B has large maintenance and security problems, C is inefficient, and D contradicts the requirement.

---

**Question 3.** A customer support agent must remember preferences it learned from a user's earlier conversations in the next session too. Which configuration is most appropriate?

A) Discard everything when the session ends  
B) Paste the entire conversation into the prompt every time  
C) Create a new agent for every session  
D) Use long-term memory in AgentCore Memory  

**Answer: D**  
Explanation: AgentCore Memory provides short-term memory for multi-turn conversations and long-term memory that persists across sessions. A is the opposite of the requirement, B has token cost and context limit problems, and C keeps no state.

---

**Question 4.** A team hard-codes system prompts in source code and redeploys on every change. It wants to compare prompt variants, call a validated version by specifying it, and return to the previous version when there is a problem. What is the most appropriate method?

A) Store prompts as images  
B) Merge prompts into a single environment variable  
C) Manage prompt variants and versions in Bedrock Prompt Management  
D) Ask the user to type the prompt every time  

**Answer: C**  
Explanation: Prompt Management supports variables, variants, and versions, so you compare variants, save a version, and have the application call that version. A and B have no versioning or comparison, and D loses consistency and quality control.

---

**Question 5.** Every night you want an FM to summarize 2 million documents and use the results in the morning. Real-time responses are not needed. Which approach is most appropriate?

A) Bedrock batch inference that asynchronously processes JSONL input from S3  
B) Calling the real-time API sequentially for each document  
C) Creating a Lambda function per document to train the FM  
D) Opening one agent session per document  

**Answer: A**  
Explanation: Batch inference uploads many prompts to S3, processes them asynchronously, and writes results to S3, which suits large jobs that do not need real time. B is slow and risks throttling, C is a task that needs no training, and D is an over-built configuration.

---

**Question 6.** Traffic to a SageMaker GPU endpoint is heavy in the daytime and almost nil at night, so a fixed instance count wastes money. What is the most appropriate action?

A) Always keep the largest GPU instance at the maximum count  
B) Delete the endpoint and recreate it by hand every night  
C) Use an Application Auto Scaling target tracking policy to adjust the instance count to invocations per instance  
D) Reject requests to reduce traffic  

**Answer: C**  
Explanation: Target tracking auto scaling adds and removes instances to keep a metric such as invocations per instance on target, cutting idle GPU cost. A raises cost, B adds operational burden and outage risk, and D defeats the purpose of the service.

---

**Question 7.** Which two statements about Amazon Bedrock AgentCore Runtime are correct? (Select two.)

A) Each session is isolated in its own microVM, and memory is cleaned up when the session ends  
B) It hosts only agents built with one specific open-source framework  
C) It handles long-term memory that persists across sessions  
D) It supports the MCP and A2A protocols  
E) It can be used only with models that Bedrock provides  

**Answer: A, D**  
Explanation: Runtime is a serverless environment that hosts agents and tools, uses a dedicated microVM per session, and supports MCP and A2A. It is not tied to a framework or model, and long-term memory is the job of Memory.

---

**Question 8.** A team wants to intercept an agent's tool calls before they run and deterministically control what is allowed. Which AgentCore service fits best?

A) Observability  
B) Memory  
C) Policy  
D) Code Interpreter  

**Answer: C**  
Explanation: Policy intercepts tool calls at the Gateway before execution and controls what is allowed deterministically (a Cedar-compatible policy language). Observability is tracing, Memory is memory, and Code Interpreter runs code in a sandbox.

---
