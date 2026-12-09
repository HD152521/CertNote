# Day 2 - Observability and Audit Records: Logs, Traces, Usage Metrics

## 📌 Key Takeaways

- Observability is not a single layer — **logs** (what happened), **traces** (what path it took), and **metrics** (how often and how much) answer different questions.
- You must decide **what to record** before an incident occurs. Discovering "there's no log from that time" in the middle of incident analysis is already too late.
- Session and tool call records also serve **auditing** (proving who accessed what) — set the retention period and access permissions together.
- Logs can contain the raw text of prompts and responses. You need a masking and filtering policy so that **sensitive data does not leak into logs**.
- This week's Day 1 (fallbacks) and Day 2 (observability) are a pair — if fallbacks are "what to do when something fails," observability is "how to notice and analyze that failure."

## Three Layers Answer Different Questions

![One request is recorded from three different viewpoints. A log is an event, a trace is the call path, and a metric is an aggregated number](/diagrams/en/ccar-p-w5-observability-layers.svg)

| Layer | Question it asks | When to use it |
|---|---|---|
| Log | What exactly happened to that request? | When reconstructing a single specific incident |
| Trace | In what path and order did the agent loop and tool calls proceed? | When finding out at which step things slowed down or stopped |
| Metric | Overall, how often and how long does it take? | When setting alarms or planning capacity |

- Having only one is not enough. With only metrics you know "the error rate went up" but not "why." You need traces to narrow down which step, and logs to see exactly what passed through that step.

## What You Must Record for Auditing

- Session and tool call logs are not only for debugging but also audit material to **prove** "who accessed what data, with which tool, and when."
- Items that must not be missing from an audit perspective:
  - **Actor**: Which user or service account initiated the request?
  - **Tool call**: Which tool was called, with what input, and when?
  - **Resource accessed**: Which data or system was accessed?
  - **Result**: Success or failure, and if failure, which type (the three types from Day 1)?
- Audit requirements often demand a **longer retention period** than ordinary operational logs. It varies by industry and regional regulations, so set the retention policy together with the log design.

## The Problem of Sensitive Data Leaking into Logs

- If you log prompts and responses as is, the personal and confidential information users entered piles up in the log store as is.
- A log store is usually accessible to many operations engineers, so its **access scope is wider** than that of the original API call.
- Directions for response:
  - **Masking**: Hide known patterns (emails, card-number shapes) before storage.
  - **Separate storage**: Separate the metadata needed for analysis (time, token count, success or failure) from the raw content, under different access permissions.
  - **Selective logging**: Do not keep the raw text of every request; sample, or set up a procedure to access raw text only when an incident investigation requires it.

> ⚠️ **Trap**: The approach of "log everything because it's convenient for debugging" makes incident investigation easier but widens the exposure of sensitive data. It is safer for the logging policy to define "the minimum needed for debugging" and "the minimum needed for auditing" separately and then combine them.

## What Usage Metrics Show

- Metrics such as call count, latency distribution, token usage, and failure rate show **aggregated trends** rather than individual events.
- What you can do with these metrics:
  - Set an alarm when the failure rate is higher than usual (this also reveals how often Day 1's fallback paths actually trigger).
  - Plan capacity and cost from token usage trends.
  - See ahead of time whether a particular user or workload is approaching its limit.

## 📖 Glossary

- **Observability** : The ability to look into a system's internal state through logs, traces, and metrics.
- **Trace** : A record of the path a single request takes through multiple steps (agent loop, tool calls).
- **Audit log** : A record kept to prove who accessed what and when.
- **Retention policy** : The rules that decide how long logs and records are stored and when they are deleted.
- **Masking** : Processing that hides or replaces sensitive values so they do not remain as is in logs.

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

A) The actor that initiated the request (user or service account)  
B) The tool called, its input, and the resource accessed  
C) The success or failure result and the failure type  
D) The user's entire past search history (even what is unrelated to this request)  

**Answer: D**  
Explanation: Auditing needs the actor, tool calls, resources accessed, and results. Including the user's entire past history, unrelated to this request, is excessive collection beyond the purpose of auditing.

---

**Question 3.** What is the main risk of logging the raw text of prompts and responses?

A) Storage space runs short  
B) Sensitive data accumulates in the log store, and log stores often allow a wider range of access  
C) Response speed slows down  
D) Token usage increases  

**Answer: B**  
Explanation: If you log raw text as is, personal and confidential information remains in the log store, and since more people can access a log store than the original API, the exposure scope widens.

---

**Question 4.** What is the main use of usage metrics (call count, latency, token usage, and so on)?

A) Reconstructing a single individual event precisely  
B) Looking at overall trends to decide on alarms, capacity planning, and cost trends  
C) Masking sensitive data  
D) Setting the retention period to match audit requirements  

**Answer: B**  
Explanation: Metrics are aggregated numbers, so rather than the details of individual events, they are used to watch trends and set alarms or plan capacity and cost.
