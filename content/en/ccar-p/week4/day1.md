# Day 1 - Overview of Integration Patterns

## 📌 Key Takeaways

- There are four broad ways to put an LLM call into an existing system: **synchronous call, asynchronous queue, batch, and event-driven**.
- Where a deterministic system (the same input always gives the same output) meets a probabilistic model (the same input can give different responses), you need a **boundary design**.
- Every boundary must include **timeouts, retries, and idempotency** — LLM calls are slower than ordinary API calls and fail in more ways.
- If you wrap the LLM call in a **deterministic wrapper**, the surrounding system can concentrate the job of safely handling a "slow call that sometimes fails" in that one wrapper.
- Choosing a pattern comes down to two questions: "Is the user waiting for the response?" and "Do we need to know immediately when it fails?"

## Four Integration Patterns

| Pattern | When to use it | What the user experiences | Failure handling |
|---|---|---|---|
| Synchronous call | Short tasks where the user waits for the result | Waits until the response arrives | Timeouts and retries are handled directly in the call path |
| Asynchronous queue | Tasks that are long or highly variable in duration | Gets an "accepted" response, then is notified of the result separately | The queue manages retries and ordering |
| Batch | Large volumes of work that need no real-time response | Receives results later, all at once | Per-item failures are handled separately from the whole job |
| Event-driven | Calls triggered by events inside the system (such as order creation) | The user does not wait directly | Plan for event redelivery and duplicate receipt |

- A synchronous call is simple to implement, but LLM response latency becomes the user's wait time as is. The more erratic the response time of a task (long reasoning, many tool calls), the stronger the reason to move it to async or batch.

## Three Things to Get Right at the Boundary

![Between the caller and the LLM call sits a deterministic wrapper containing a timeout, retries, and an idempotency key](/diagrams/en/ccar-p-w4-deterministic-wrapper.svg)

- **Timeout**: When tool calls run long, LLM response time can grow considerably. Unless the caller sets an explicit upper bound, that delay spreads through the entire upstream system.
- **Retry**: Transient errors (overload, network) are recovered by retrying, but the retry itself can repeat the same side effect (such as resending an email).
- **Idempotency**: So that sending the same request twice does not corrupt the result, attach a unique **idempotency key** to each request and have the downstream system block duplicate execution of the same key.

> ⚠️ **Trap**: "LLM calls can be slow, so set a long timeout" is only half right. Instead of lengthening the timeout, moving long-running work to an async pattern from the start ties up the upstream system less.

## Concentrating the Boundary in a Deterministic Wrapper

- If you gather timeouts, retries, idempotency, and input validation in a single wrapper around the probabilistic model call, the rest of the system that calls the wrapper can be written as simply as if it were handling an ordinary API call.
- When failures inside the wrapper exceed a set count, return a clear error to the caller, and cap retries so that unbounded retrying does not pile up cost.
- This wrapper boundary shows up in the same place later in MCP server design (Day 3) and remote authorization (Day 4) — the idea of a "boundary that wraps a probabilistic call" recurs throughout integration.

## 📖 Glossary

- **Integration pattern** : The way an LLM call is fitted into an existing system's structure (synchronous, asynchronous queue, batch, event-driven).
- **Deterministic wrapper** : Boundary code that wraps a probabilistic LLM call and takes responsibility for deterministic handling such as timeouts, retries, and validation.
- **Idempotency** : The property that executing the same request multiple times does not change the result.
- **Idempotency key** : A unique identifier that identifies duplicate requests so the same operation is not executed twice.
- **Timeout** : An upper bound that forcibly stops a call that does not finish within a set time.
- **Asynchronous queue** : A way of handling requests by placing them in a queue rather than processing them immediately, then working through them in order (or in parallel).

## 📝 Practice Questions

**Question 1.** What is the most important criterion for choosing a pattern when integrating an LLM call into an existing system?

A) Synchronous calls are always the safest  
B) Decide based on whether the user must wait for the result right away and whether failures must be known immediately  
C) Always pick the cheapest pattern  
D) Event-driven cannot be used for LLM calls  

**Answer: B**  
Explanation: Choosing an integration pattern narrows down to two questions: whether the user is waiting, and how immediately failures must be detected. Synchronous calls are not always safe, and event-driven can also be used for LLM calls.

---

**Question 2.** Which three things must be included at the boundary where a probabilistic model call meets a deterministic system?

A) Logging, advertising, caching  
B) Timeouts, retries, idempotency  
C) Encryption, compression, translation  
D) Discounts, billing, notifications  

**Answer: B**  
Explanation: The boundary needs a timeout to limit response delay, retries to recover from transient errors, and idempotency to keep retries from repeating side effects.

---

**Question 3.** What is the best reason to introduce a deterministic wrapper?

A) To make LLM calls slower  
B) To gather the failure handling for probabilistic calls in one place so the rest of the system can call it as simply as an ordinary API  
C) Because it lets you skip idempotency design  
D) To replace the asynchronous queue  

**Answer: B**  
Explanation: A deterministic wrapper gathers handling such as timeouts, retries, and idempotency in one place, so the calling side can treat it as simply as an ordinary API call.

---

**Question 4.** What is the most common problem when a long LLM task with erratic response times is handled by a synchronous call?

A) Cost always goes down  
B) The entire upstream system absorbs that delay as is  
C) Idempotency is guaranteed automatically  
D) Timeouts are no longer needed  

**Answer: B**  
Explanation: In a synchronous call, LLM response latency becomes the wait time of the user (or calling system) directly. Highly variable tasks are better moved to async or batch patterns.
