# Day 1 - Failure Handling and Fallbacks

## 📌 Key Takeaways

- Request failure is not one kind — **refusal** (policy or safety rejection), **rate limit exceeded** (429), and **server error** (5xx) have different causes, so the responses must differ too.
- A refusal is not resolved by retrying. Sending the same input again usually gets refused again — route it to an **alternative path or human review**.
- Respond to rate limit and server errors with **exponential backoff**, and if they persist, use a **circuit breaker** to cut off the calls themselves for a while and prevent cascading failure.
- Service tiers and multi-provider paths are an availability design question of **"is there an alternative during an outage,"** not "how fast do you get a response."
- If you define **degraded modes** in advance (slow but working, only some features working) rather than only complete success or complete failure, the service does not stop entirely during an outage.

## Three Types of Failure, Three Kinds of Response

![When a request failure comes in, it is split into three types (refusal, rate limit exceeded, server error), and each is sent down a different response path](/diagrams/en/ccar-p-w5-fallback-decision.svg)

| Type | Cause | Effect of retrying | Appropriate response |
|---|---|---|---|
| Refusal | Hit a policy or safety standard | Almost none (refused again for the same reason) | Change the input, or switch to human review or an alternative path |
| Rate limit exceeded (429) | Request volume exceeded the limit within a short time | Yes (it clears given time) | Exponential backoff, queuing, spreading out via batch if needed |
| Server error (5xx) | Transient server or network failure | Yes (usually recovers quickly) | Short retries plus a circuit breaker |

- If you lump the three types into one retry logic, you either keep retrying refusals and waste resources, or fail a rate limit error immediately without retrying.

## Exponential Backoff and Queuing

- **Exponential backoff**: Lengthen the retry interval each time (1 second → 2 seconds → 4 seconds ...). Retrying continuously at short intervals can actually delay limit recovery.
- **Queuing**: Instead of sending requests right away, stack them in a queue and release them at the rate the limit allows. This suits work that does not need an immediate response to the user (notification generation, batch-style processing).
- Put a cap on backoff. Making users wait endlessly is the same as "frozen" from their point of view — after a certain number of failures, hand off to a fallback path.

## Circuit Breaker: Cut Off Calls for a While if They Keep Failing

- If you keep attempting calls while server errors repeat, the failed calls themselves pile up and eat into the whole system's resources (connections, threads).
- The **circuit breaker** concept: when the failure rate exceeds a threshold, cut off calls for a set time (open state) and return failure immediately. After that time, send only some requests as a trial (half-open), and if they succeed, return to normal calls (closed).
- This prevents cascading failure, in which "while hammering the failed service, even healthy features slow down."

## Service Tiers and Multiple Paths

- Anthropic has the concept of a **service tier** for request handling — depending on the tier, processing priority and limits can differ. Exact per-tier figures can change, so check the official documentation each time.
- For workloads where reliability matters especially, you can consider a **multi-provider path** (such as keeping both the direct API and a cloud provider route open). If the "delivery path choice" covered in Foundations F51 and Professional P02 is the everyday choice, here the perspective is to use that path as an **alternative during an outage**.

## Define Degraded Modes in Advance

- If you design outages only as "everything works" or "everything stops," a small outage spreads into a full service shutdown.
- Examples of degraded modes to define in advance:
  - **Reduced features**: If a tool call fails, respond only within the range that can be answered without the tool.
  - **Lower quality**: Temporarily switch to a faster or cheaper model (tell the user about the quality drop).
  - **Switch to queue**: Give up immediate response and change to a "processing, you'll be notified when done" approach.

> ⚠️ **Trap**: If you handle a refusal with the same retry logic as a rate limit error, you keep retrying a policy-blocked request while neglecting the delay actually caused by the rate limit. Splitting by type first is the starting point of response design.

## 📖 Glossary

- **Fallback** : An alternative path or behavior used instead when the primary path fails.
- **Exponential backoff** : A method of increasing the wait time exponentially with each retry.
- **Circuit breaker** : A pattern that cuts off calls for a set time when failures repeat, preventing cascading failure.
- **Service tier** : A grade distinction under which request processing priority and limits differ.
- **Multi-provider path** : A setup that keeps different access routes open together, such as the direct API and a cloud provider route.
- **Degraded mode** : An intermediate state between complete success and complete failure in which only some features work.

## 📝 Practice Questions

**Question 1.** What is the most appropriate response when the model refuses a request for policy reasons?

A) Retry the identical request repeatedly with exponential backoff  
B) Change the input, or switch to human review or an alternative path  
C) Open the circuit breaker to cut off all calls  
D) Raise the service tier and request again  

**Answer: B**  
Explanation: A refusal occurs because a policy or safety standard was hit, so retrying the same input will usually be refused again for the same reason. Changing the input, or routing to human review or an alternative path, is the right response.

---

**Question 2.** What is the main purpose of having a circuit breaker pattern?

A) To process requests faster  
B) To prevent cascading failure, in which repeated failing calls eat resources and slow down other features  
C) To raise the service tier automatically  
D) To make refused requests succeed immediately without retrying  

**Answer: B**  
Explanation: A circuit breaker cuts off calls for a set time when the failure rate exceeds a threshold, preventing the cascading failure in which failed calls pile up and slow down the whole system.

---

**Question 3.** What is the most appropriate response to a request that failed with a rate limit error (429)?

A) Change the input to a completely different topic and retry  
B) Retry with exponentially increasing intervals, or regulate the rate with queuing  
C) Handle it only through human review and do not retry  
D) Cut off calls permanently with a circuit breaker  

**Answer: B**  
Explanation: A rate limit error is a failure that clears over time, so regulating request rate through exponential backoff or queuing is appropriate. Permanent blocking or human review is an excessive response.

---

**Question 4.** What is the most appropriate reason for defining "degraded modes" in advance?

A) To simplify the design by treating every outage as a complete shutdown  
B) To keep the service going, even with reduced features, so a small outage does not spread into a full service shutdown  
C) To save money by lowering the service tier  
D) To increase the number of retries  

**Answer: B**  
Explanation: If you define degraded modes in advance (reduced features, lower quality, switching to a queue, and so on), the service does not stop entirely when an outage occurs and can keep running in a reduced form.
