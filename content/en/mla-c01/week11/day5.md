# Day 5 - New in MLA-C02 ⑤ Operating, Securing, and Costing FMs: Guardrails, Credentials, Monitoring, and Caching

> Day 5 covers the new Domain 4 (24%) items 4.1.5, 4.1.6, 4.2.7-4.2.10, 4.3.1, 4.3.8, and 4.3.9. Guardrails, API keys, and prompt caching were checked against the official user guide.

## 📌 Key Takeaways

- **Bedrock Guardrails** are safeguards applied to inputs and responses. They consist of content filters, prompt attack defense, denied topics, word filters, a **sensitive information filter (block or mask)**, a **contextual grounding check (hallucination detection)**, and automated reasoning checks (detect-only).
- Access credentials for FMs default to **IAM credentials**. Bedrock **API keys** are either **short-term (up to 12 hours, recommended for production)** or **long-term (create an IAM user, for exploration only)**.
- Operational monitoring splits into **invocation logging, CloudWatch, and Bedrock evaluations** for models, and **AgentCore Observability (OTEL traces)** for agents (coordination failures, tool failures, truncated streaming).
- FM cost is driven by **tokens**. The levers are **prompt caching** (reusing a fixed prefix), **batch inference**, **smaller models and distillation**, and managing embedding and vector storage cost.

## 1. Bedrock Guardrails (4.3.9)

A guardrail is built from **at least one filter plus a message for blocked content**, and can apply to both model inputs and outputs.

| Filter | What it does |
|---|---|
| Content filters | Detect harmful content (hate, insults, sexual, violence, misconduct) with **adjustable strength**. Supports text and images |
| Prompt attack | A category within content filters. Detects inputs meant to bypass instructions, such as jailbreaks and prompt injection |
| Denied topics | Define topics the app must not discuss (for example, illegal investment advice) |
| Word filters | Block custom words and phrases (exact match) and a profanity list |
| **Sensitive information filter** | Detects PII (standard formats) and **custom regex** and **blocks or masks** it. It is context-based ML, so probabilistic |
| **Contextual grounding check** | Treats a RAG response as a hallucination and blocks or flags it if it is **not grounded** in the retrieved source or is irrelevant to the question |
| Automated reasoning checks | Verify that a response is consistent with a **formal-logic policy extracted from a source document of rules**. **Detect mode only** (returns findings and feedback, does not block), currently **English (US) only**, no streaming APIs |

- **Where it applies**: You can attach it to model invocation and to knowledge base RetrieveAndGenerate (`guardrailConfiguration`), and there is also an **ApplyGuardrail** API that checks text independently of model invocation.
- Blocked content appears **in plain text in the logs** if invocation logging is on. To keep sensitive content out of logs, review the logging settings.
- "Hide national ID numbers in responses" = sensitive information filter (mask). "The RAG answer says things not in the documents" = contextual grounding check. "Never mention competitors" = word filter or denied topic.

![Guardrails check both the model input and the response, using content filters, denied topics, word filters, prompt attack defense, sensitive information, and contextual grounding checks.](/diagrams/en/mla-c01-w11-guardrails-flow.svg)

## 2. Credentials for Accessing FMs (4.3.8)

| Method | Traits | Recommendation |
|---|---|---|
| IAM credentials (roles, temporary credentials) | The default. The SDK signs (SigV4) the call | The default for production |
| **Short-term API key** | A bearer token. **Up to 12 hours** (or the session duration, whichever is shorter), inherits the permissions of the IAM principal that created it, usable **only in the Region where it was generated** | When production needs a key-based method |
| **Long-term API key** | Valid until its expiration date. **Creates an IAM user** with attached policies | **Exploration only** |

- Pass the key through the `AWS_BEARER_TOKEN_BEDROCK` environment variable or an `Authorization: Bearer` header.
- Controls: `bedrock:CallWithBearerToken` (permission to use, with the `bedrock:bearerTokenType` condition to separate short-term from long-term) and `iam:CreateServiceSpecificCredential` (creating long-term keys, with the validity period capped by a condition). If a key leaks, deactivate, reset, or delete a long-term key, and for a short-term key invalidate the session or attach a policy that denies `CallWithBearerToken`.
- Pipeline security (4.3.1): In CI/CD, scan **code with CodeGuru** and **container images with Inspector** for vulnerabilities before deployment. (Note: CodeGuru Reviewer no longer accepts new repository associations since 2025-11-07, and CodeGuru Security reached end of support on 2025-11-20. The name remains in the exam guide example for 4.3.1, so learn it as a concept, but in practice look at replacements such as Inspector.)

## 3. Monitoring FMs and Agents (4.1.5, 4.1.6)

| Target | Tool |
|---|---|
| Model quality and performance | **Bedrock evaluations** (automatic, judge model, human), periodic regression evaluations |
| Invocation records | **Model invocation logging** (CloudWatch Logs, S3), CloudWatch metrics, CloudTrail (API audit) |
| Agents | **AgentCore Observability**: OTEL-compatible tracing shows the step-by-step execution path, tool calls, and model interactions |
| RAG | Evaluate retrieval accuracy on a representative query set (Day 3) |

- Agent monitoring (4.1.5) means catching and automatically responding to **coordination failures** (collaboration between agents goes wrong), **truncated streaming**, and **tool failures**. Put alarms on trace data and design retries and fallbacks.
- AgentCore Evaluations evaluates agent quality at the session, trace, and span level and integrates the results into Observability.

## 4. Managing Cost (4.2.7-4.2.10)

FM inference cost is proportional to **input and output tokens**. The levers are:

| Lever | Description |
|---|---|
| Model size | The **smallest model** that clears the quality target. Use distillation to move quality to a smaller model |
| **Prompt caching** | Cache the **repeated prefix**, such as a long system prompt or document, to cut latency and input token cost |
| Batch inference | Asynchronous bulk processing when real time is not needed |
| Prompt and output length | Trim needless instructions and examples, and cap `maxTokens` |
| Number of retrieved results | In RAG, `numberOfResults` and chunk size drive prompt length |
| Embeddings and vector storage | Embedding computation cost, dimension reduction, S3 Vectors for infrequent queries |
| Agents | AgentCore uses usage-based pricing. Billing centers on active processing time, and the I/O wait while the agent waits for model responses is billed less |

### Prompt caching essentials

- **Implicit caching**: Without any setting in the request, Bedrock tries to reuse suitable prefixes (not guaranteed). **Explicit caching**: you specify cache checkpoints yourself.
- Put static content (tool definitions, system prompt, reference documents) **first** and variable content (the user's question) **last**, with the checkpoint at the end of the static part. If the prefix changes, the cache misses.
- Each checkpoint has a **minimum token count** (512 to 4,096 depending on the model). If the prefix is too short, the call succeeds but is not cached. Claude models allow up to 4 checkpoints per request.
- The TTL resets on each cache hit, and many models use **5 minutes** (some offer 1 hour). Cache writes can cost more than the standard input rate, and cache reads have a separate lower rate.
- Check `cacheReadInputTokens` and `cacheWriteInputTokens` in the response to see whether it hit. It **cannot be used with batch inference.**

![Prompt caching: static content first, variable content last, with the checkpoint at the end of the static part gives hits, and a changing front part causes misses.](/diagrams/en/mla-c01-w11-prompt-cache-layout.svg)

This week skimmed all of the new scope. See the gap document (`docs/MLA-C02-gap.md`) for the items not yet filled in.

## 📖 Glossary

- **Guardrails** : The Bedrock feature that applies safety policy (filters) to model input and output.
- **Contextual grounding check** : A filter that checks whether a response is grounded in the supplied source and screens out hallucinations.
- **Sensitive information filter** : A filter that detects PII and regex patterns and blocks or masks them.
- **ApplyGuardrail** : The API that applies only the guardrail to text without invoking a model.
- **Short-term API key** : A bearer token valid for up to 12 hours. Recommended for production.
- **Long-term API key** : A key valid until an expiration date that creates an IAM user. For exploration.
- **Prompt caching** : A feature that stores a repeated prompt prefix to avoid reprocessing it.
- **Cache checkpoint** : A marker for the end of the prompt section to cache.
- **OTEL (OpenTelemetry)** : An observability specification that exports traces and metrics in a standard format.
- **Model invocation logging** : A feature that records Bedrock call inputs and outputs to CloudWatch Logs or S3.

---

## 📝 Practice Questions

**Question 1.** A knowledge base chatbot hallucinates, stating things as fact that are not in the retrieved documents. You want to block or flag responses that are not grounded in the source. Which guardrail feature fits best?

A) Word filter  
B) Denied topics  
C) The violence category of content filters  
D) Contextual grounding check  

**Answer: D**  
Explanation: The contextual grounding check is a RAG hallucination defense designed to screen out responses that are not grounded in the retrieved source or are irrelevant to the question. A blocks only specified words, B only specified topics, and C is for harmful content categories.

---

**Question 2.** A call-summary app's model responses can include customers' national ID numbers and emails, and you want to show the responses with that information masked. Which configuration is most appropriate?

A) Write "do not use personal information" in the prompt  
B) Tell users not to enter personal information  
C) Configure the guardrail's sensitive information filter to mask the PII and regex entries  
D) Limit the response length  

**Answer: C**  
Explanation: The sensitive information filter detects PII and custom regex patterns and blocks or masks them. A is only a request the model may not follow, B cannot stop information the model draws from documents, and D has nothing to do with exposing personal information.

---

**Question 3.** A third-party client can call Bedrock only with a bearer token instead of an AWS signature. Which key is most appropriate for a production environment?

A) A short-term API key generated when needed, with a short expiry  
B) A long-term API key with an expiration several years away, embedded in code  
C) The root account access key  
D) Calling with no authentication  

**Answer: A**  
Explanation: A short-term API key is valid for up to 12 hours, inherits the permissions of the IAM principal that created it, and is recommended for production. Long-term keys are recommended for exploration only, C is a serious security violation, and D is not possible.

---

**Question 4.** Every request starts with an 8,000-token fixed system prompt and a policy document, and only the user question changes. Requests arrive at dozens per minute. What is the most appropriate way to cut input cost and latency?

A) Put the user question first and append the fixed content after it  
B) Put the fixed system prompt and document first and set a cache checkpoint at the end of them  
C) Vary the prompt slightly on every request to avoid the cache  
D) Turn on prompt caching in the batch inference API  

**Answer: B**  
Explanation: Setting a cache checkpoint on the unchanging prefix lets later requests read from the cache without reprocessing, which cuts cost and latency. A makes the prefix different every time so the cache misses, C prevents cache hits, and D is wrong because prompt caching is not supported with batch inference.

---

**Question 5.** In the CI/CD pipeline that deploys an agent, you want to check application code and container images for vulnerabilities before deployment. Which combination fits best?

A) CloudTrail for code and Config for images  
B) Find vulnerabilities with CloudWatch Logs Insights  
C) Macie for code and Trusted Advisor for images  
D) CodeGuru for code and Inspector for container images  

**Answer: D**  
Explanation: The exam guide gives securing CI/CD by checking code and image vulnerabilities with tools such as CodeGuru and Inspector as its example. The services in A, B, and C are for auditing, logs, sensitive data discovery, and recommendations, not code or image vulnerability scanning. Note that CodeGuru is currently closed to new use or discontinued and remains only as an exam guide example.

---

**Question 6.** In a system where multiple agents collaborate, tool call failures and response streaming that cuts off midway occur intermittently. You want to see the step-by-step execution path and find the cause. Which tool fits best?

A) AgentCore Observability's OTEL-compatible traces  
B) Reviewing the S3 bucket policy  
C) Route 53 health checks  
D) Checking the vector index dimension  

**Answer: A**  
Explanation: AgentCore Observability traces each agent step, tool call, and model interaction so you can visualize the execution path and debug bottlenecks and failures. B, C, and D do not show the cause of tool call or streaming failures step by step.

---

**Question 7.** Which two statements about Bedrock API keys are correct? (Select two.)

A) Long-term API keys are recommended for production  
B) Short-term API keys work in any Region  
C) A short-term API key is valid for up to 12 hours and inherits the permissions of the IAM principal that created it  
D) A long-term API key attaches directly to an IAM role  
E) The key is passed through the AWS_BEARER_TOKEN_BEDROCK environment variable or an Authorization: Bearer header  

**Answer: C, E**  
Explanation: Short-term keys last up to 12 hours, inherit the permissions of the principal that created them, and work only in the Region where they were created. Keys are passed through the environment variable or the Bearer header. Long-term keys are recommended only for exploration and create an IAM user.

---

**Question 8.** Prompt caching is on, but cacheReadInputTokens stays at 0. A timestamp that changes on every request sits at the very start of the system prompt. What is the most appropriate fix?

A) Put static content (system prompt, reference documents) first and variable content last, with the checkpoint at the end of the static part  
B) Switch to batch inference to use caching  
C) Set more than four checkpoints per request  
D) Shorten the cache TTL below five minutes  

**Answer: A**  
Explanation: If the beginning of the prompt changes, the cache misses, so static content must come first and variable content last. Prompt caching cannot be used with batch inference, and Claude models allow at most four checkpoints per request.

---
