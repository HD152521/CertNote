# Day 3 - Observability, the Integration Capstone, and Capacity and Limits

## 📌 Key Takeaways

**Observability and Audit Records: Logs, Traces, Usage Metrics**

- Observability is not a single layer — **logs** (what happened), **traces** (what path it took), and **metrics** (how often and how much) answer different questions.
- You must decide **what to record** before an incident occurs. Discovering "there's no log from that time" in the middle of incident analysis is already too late.
- Session and tool call records also serve **auditing** (proving who accessed what) — set the retention period and access permissions together.
- Logs can contain the raw text of prompts and responses. You need a masking and filtering policy so that **sensitive data does not leak into logs**.
- This week's Day 1 (fallbacks) and Day 2 (observability) are a pair — if fallbacks are "what to do when something fails," observability is "how to notice and analyze that failure."

**Integration Design Synthesis (Scenario: Internal Knowledge and Search Agent)**

- Today is the INT domain synthesis day — you do not learn a new concept, but weave the integration design elements so far (P06-P09, P17, P19) into **a single design document**.
- We practice with an internal knowledge and search agent scenario. The key is **whether access control propagates all the way to search results** — telling the model "don't show this" is not enough.
- A good integration design document includes at least three things: **authentication and permissions, failure paths, and evaluation criteria**. If any one is missing, you get a design that "works but cannot be operated."
- The practice question below is the substance of the day — instead of writing a design document in prose, you practice by choosing the design that satisfies all the given constraints.

**Capacity, Limits, and Service Tiers**

- From today it is the **EVAL (evaluation, testing, optimization) domain**. First we lay down the operational basics of "how much can you use": limits, tiers, and capacity.
- A limit is not one thing — limits apply on different axes such as **requests per minute and tokens per minute**, and which axis you hit first differs by workload.
- Responding to a rate limit error (429) was covered in Day 1. Today covers the step before that — **capacity planning, knowing in advance that you are approaching a limit**.
- Service tiers are tied to reliability requirements — latency-sensitive workloads and batch-style workloads need not use the same limit strategy.
- Exact limit figures and per-tier differences change often. The text is written around **concepts and verification procedures**; check the numbers in the official documentation.

## Observability and Audit Records: Logs, Traces, Usage Metrics

### Three Layers Answer Different Questions

![One request is recorded from three different viewpoints. A log is an event, a trace is the call path, and a metric is an aggregated number](/diagrams/en/ccar-p-w5-observability-layers.svg)

| Layer | Question it asks | When to use it |
|---|---|---|
| Log | What exactly happened to that request? | When reconstructing a single specific incident |
| Trace | In what path and order did the agent loop and tool calls proceed? | When finding out at which step things slowed down or stopped |
| Metric | Overall, how often and how long does it take? | When setting alarms or planning capacity |

- Having only one is not enough. With only metrics you know "the error rate went up" but not "why." You need traces to narrow down which step, and logs to see exactly what passed through that step.

### What You Must Record for Auditing

- Session and tool call logs are not only for debugging but also audit material to **prove** "who accessed what data, with which tool, and when."
- Items that must not be missing from an audit perspective:
  - **Actor**: Which user or service account initiated the request?
  - **Tool call**: Which tool was called, with what input, and when?
  - **Resource accessed**: Which data or system was accessed?
  - **Result**: Success or failure, and if failure, which type (the three types from Day 1)?
- Audit requirements often demand a **longer retention period** than ordinary operational logs. It varies by industry and regional regulations, so set the retention policy together with the log design.

### The Problem of Sensitive Data Leaking into Logs

- If you log prompts and responses as is, the personal and confidential information users entered piles up in the log store as is.
- A log store is usually accessible to many operations engineers, so its **access scope is wider** than that of the original API call.
- Directions for response:
  - **Masking**: Hide known patterns (emails, card-number shapes) before storage.
  - **Separate storage**: Separate the metadata needed for analysis (time, token count, success or failure) from the raw content, under different access permissions.
  - **Selective logging**: Do not keep the raw text of every request; sample, or set up a procedure to access raw text only when an incident investigation requires it.

> ⚠️ **Trap**: The approach of "log everything because it's convenient for debugging" makes incident investigation easier but widens the exposure of sensitive data. It is safer for the logging policy to define "the minimum needed for debugging" and "the minimum needed for auditing" separately and then combine them.

### What Usage Metrics Show

- Metrics such as call count, latency distribution, token usage, and failure rate show **aggregated trends** rather than individual events.
- What you can do with these metrics:
  - Set an alarm when the failure rate is higher than usual (this also reveals how often Day 1's fallback paths actually trigger).
  - Plan capacity and cost from token usage trends.
  - See ahead of time whether a particular user or workload is approaching its limit.

## Integration Design Synthesis (Scenario: Internal Knowledge and Search Agent)

### What an Integration Design Document Must Contain

| Component | Question to check | Related days this week |
|---|---|---|
| Data access | Does the search tool know the caller's permissions and never return documents outside them in the first place? | Foundations F23 (authentication, least privilege), P09 (remote MCP authorization) |
| Citations | Are source documents shown in the answer, distinguishing it from unsupported claims? | P07 (connecting enterprise data) |
| Failure path | When the search store is down, what degraded mode does it respond in rather than a complete shutdown? | Day 1 (failure handling and fallbacks) |
| Observability | Can you track which documents were cited and how often, and how often failures occur? | Day 2 (observability and audit records) |
| Scope | Does it reuse the existing system (document store) without rebuilding, and fit the budget and schedule? | P46 (translating requirements into workflows) |

- If even one of the five cells is missing, the design becomes "only partly operable." Missing access control means a security incident, missing citations means a trustworthiness problem, and missing failure paths and observability means nobody knows during an outage.

![Five legs support an operable integration design, and a missing leg leads to a security incident, a trustworthiness problem, or a failure to notice outages](/diagrams/en/ccar-p-w5-d3-five-legs.svg)

> ⚠️ **Trap**: A design that has the search tool return all documents and only puts the instruction "do not use content the user lacks permission for in the answer" in the prompt is not access control. A model's compliance with instructions is not regarded as a security control — filtering must be enforced at the tool and search layer.

## Capacity, Limits, and Service Tiers

### Limits Apply on Multiple Axes

| Limit axis | What it restricts | Workloads likely to hit it |
|---|---|---|
| Requests per minute | The number of calls crowding into a short time | Real-time services with many users, retry storms |
| Tokens per minute | The sum of input and output tokens | Workloads that often send long context (document summarization, etc.) |
| Concurrent requests | The number of requests being processed at once | Launching many slow tasks in parallel |

- If you do not know which of the three axes you hit first and only see "we hit the limit," you will reduce the wrong axis and fail to fix the problem. First check which axis it is from the information included in the 429 response.

### See Limits Approaching in Advance

![Monthly usage shown as bars grows steadily toward the limit line, and once it passes the buffer zone, action is needed](/diagrams/en/ccar-p-w5-capacity-planning.svg)

- The metrics covered in Days 1-2 (usage trends) are used not only for response after an outage but also for **capacity planning before an outage**.
- The basic flow of capacity planning:
  1. Track the headroom (buffer zone) between current usage and the limit through metrics.
  2. Once you enter the buffer zone — request a higher limit, spread the workload (across time windows and paths), or move over the parts that can move to batch (covered in Day 5).
  3. Set the width of the buffer zone generously to match the speed of usage growth, so that the response is finished before you touch the limit line.
- For workloads whose usage spikes seasonally or around events (month-end aggregation, specific event periods), plan based on the **peak**, not the average.

### Service Tiers and Reliability Requirements

- A service tier is a distinction under which processing priority and limits are applied differently. Even for the same request, processing speed and stability can differ by tier.
- The criterion for choosing a tier is not cost but the **workload's reliability requirements**.
  - Interactive services where users wait immediately are more sensitive to latency and stability.
  - Workloads that need no immediate response, such as nightly batches and report generation, may be fine with a more flexible tier.
- Check the exact benefits and prices per tier in the official pricing and tier documentation. If you pin numbers into this document, wrong information remains every time the tier policy changes.

> ⚠️ **Trap**: The judgment that "we have never exceeded the limit, so we don't need capacity planning" is risky for a growing service. Usage often does not grow linearly but jumps suddenly (due to events or new feature launches), so without a buffer zone, rate limit errors arrive all at once.

## 📖 Glossary

- **Observability** : The ability to look into a system's internal state through logs, traces, and metrics.
- **Trace** : A record of the path a single request takes through multiple steps (agent loop, tool calls).
- **Audit log** : A record kept to prove who accessed what and when.
- **Retention policy** : The rules that decide how long logs and records are stored and when they are deleted.
- **Masking** : Processing that hides or replaces sensitive values so they do not remain as is in logs.
- **Integration design document** : A document that explains the integration architecture, including data access, citations, failure paths, observability, and operational scope.
- **Access control propagation** : Applying the user's permissions all the way through the search and tool call stages so that data outside their permissions is never returned in the first place.
- **Degraded mode response** : A reduced form of response (for example, cached results) provided instead of a complete shutdown when a normal response is difficult.
- **Service tier** : A grade distinction under which request processing priority and limits differ.
- **Concurrent requests** : A limit axis that caps the number of requests being processed at a given moment.
- **Buffer zone** : Headroom secured in advance between current usage and the limit.
- **Peak-based planning** : A way of planning capacity based on the moment of heaviest usage rather than average usage.

## 📝 Practice Questions

**Question 1.** Among logs, traces, and metrics, which most directly shows "at which step the request slowed down"?

A) Logs  
B) Traces  
C) Metrics  
D) None of the three tell you  

**Answer: B**  
Explanation: A trace records the steps and order a request passed through, so it directly shows where the delay occurred. Logs show individual events and metrics show aggregated numbers.

---

**Question 2.** When using session and tool call logs for auditing, which of the following is NOT an item that must be included?

A) The success or failure result and the failure type  
B) The actor that initiated the request (user or service account)  
C) The user's entire past search history (even what is unrelated to this request)  
D) The tool called, its input, and the resource accessed  

**Answer: C**  
Explanation: Auditing needs the actor, tool calls, resources accessed, and results. Including the user's entire past history, unrelated to this request, is excessive collection beyond the purpose of auditing.

---

**Question 3.** What is the main risk of logging the raw text of prompts and responses?

A) Token usage increases  
B) Storage space runs short  
C) Response speed slows down  
D) Sensitive data accumulates in the log store, and log stores often allow a wider range of access  

**Answer: D**  
Explanation: If you log raw text as is, personal and confidential information remains in the log store, and since more people can access a log store than the original API, the exposure scope widens.

---

**Question 4.** What is the main use of usage metrics (call count, latency, token usage, and so on)?

A) Looking at overall trends to decide on alarms, capacity planning, and cost trends  
B) Masking sensitive data  
C) Reconstructing a single individual event precisely  
D) Setting the retention period to match audit requirements  

**Answer: A**  
Explanation: Metrics are aggregated numbers, so rather than the details of individual events, they are used to watch trends and set alarms or plan capacity and cost.

---

**Question 5.** A manufacturing company is introducing an internal knowledge and search agent. It searches about 50,000 internal documents, such as design, quality, and process manuals, to answer, and each answer must show its source documents. Some documents (such as design team manuals) can be viewed only by the relevant department, and search results must differ according to the asker's department permissions. All of the constraints below must be satisfied.

- Constraint 1: Documents of a department without permission must not be exposed to the asker.
- Constraint 2: Every answer must show the source documents that served as its basis.
- Constraint 3: Even if the document search store has a temporary outage, responses to the user must not be cut off entirely.
- Constraint 4: The operations team must be able to see on a monthly basis which documents are cited and how often.
- Constraint 5: The existing document store must be reused as is, and a full rebuild is not possible within the budget.

Which integration design best satisfies these requirements?

A) Have the search tool return all documents unconditionally, and add the instruction "do not use content from departments without permission in the answer" to the system prompt  
B) Have the search tool (MCP server) receive the caller's department identity and return only documents filtered by those permissions, include the sources of the returned documents in the response, give a degraded mode response from recent cached results during a store outage, and aggregate tool call and returned document logs monthly  
C) To eliminate the access permission problem, limit search targets to documents open company-wide, and exclude department-specific documents from this agent's scope  
D) Preload all 50,000 documents into a single conversation context and have every question refer to that entire context  

**Answer: B**  
Explanation: B satisfies all five constraints — it enforces permission-based filtering at the search layer (Constraint 1), includes sources in the response (Constraint 2), responds with a cache-based degraded mode during an outage (Constraint 3), secures observability through monthly citation aggregation (Constraint 4), and reuses the existing store as is without rebuilding (Constraint 5). A leaves access control to the model's compliance with instructions and fails Constraint 1. C drops department-specific documents from scope and fails the requirement itself (searching department documents). D cannot fit 50,000 documents in the context window and has no per-asker permission filtering, so it fails Constraint 1.

---

**Question 6.** When a workload that often summarizes long documents hits a limit, which limit axis should you suspect first?

A) Requests per minute  
B) Tokens per minute  
C) Concurrent requests  
D) Service tier  

**Answer: B**  
Explanation: A workload that often sends long documents uses a lot of tokens, so it is likely to hit the tokens-per-minute limit first. If the request count itself is not high, checking the token limit before the requests-per-minute limit is correct.

---

**Question 7.** What is the most appropriate reason to have a "buffer zone" in capacity planning?

A) To create the room to finish the response (requesting an increase, spreading load, switching to batch) before touching the limit line  
B) To always minimize cost  
C) To be able to skip metric collection  
D) To raise the service tier automatically  

**Answer: A**  
Explanation: The buffer zone is headroom that lets you see usage approaching the limit in advance and buys time to finish the needed response before actually touching the limit.

---

**Question 8.** Why is the judgment "we have never exceeded the limit, so we don't need capacity planning" risky for a growing service?

A) Because limits increase on their own over time  
B) Because the service tier is automatically lowered  
C) Because the token limit is unrelated to the request limit  
D) Because usage can suddenly jump due to events or new features, and without a buffer zone, rate limit errors can all arrive at once  

**Answer: D**  
Explanation: Usage does not grow only linearly and can surge around events. If you feel reassured only by past records of having passed without a buffer zone, you will have no room to respond when a surge comes.

---

**Question 9.** What is the most appropriate criterion for choosing a service tier?

A) Once chosen, a tier can never be changed, so don't worry about it  
B) Always choose the cheapest tier  
C) Choose according to the workload's reliability and latency requirements (does it need an immediate response, or can it be handled flexibly)  
D) Using the highest tier for every workload is always safe  

**Answer: C**  
Explanation: Choosing a tier is not only a matter of cost; it should match the level of reliability and latency the workload demands. An interactive service that needs an immediate response and a batch job that can be handled flexibly have different needs.
