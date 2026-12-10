# Day 5 - Bulk and Batch Pipelines

## 📌 Key Takeaways

- Batch is the processing method that fits work that is **both large in volume and needs no real-time response** — if either one does not fit (small volume, or an immediate response is needed), the reason to use batch weakens.
- The core flow of batch is four steps: **group requests → submit → join results → handle partial failures**. The biggest difference from real-time calls is that "you receive the results later, all at once."
- If you leave out the **result join** that re-pairs results with the original requests, you will not be able to tell which result belongs to which request among thousands.
- Even if some items in a batch fail, you need a structure that identifies and reprocesses **only the failed items** without rerunning the whole batch.
- The batch covered here is from the **cost and throughput optimization** perspective. The use of batch from the perspective of "joining with existing systems," covered under the integration patterns of Days 1-2, was covered in P06 — it is the same feature seen from a different perspective.

## The Four Stages of a Batch Pipeline

![Large non-real-time work is processed in the order of grouping requests, submitting, joining results, and handling partial failures](/diagrams/en/ccar-p-w5-batch-pipeline.svg)

| Stage | What it does | What is easy to miss in the design |
|---|---|---|
| Group requests | Collects individual requests into batch units | If the batch size is too large, it takes a long time until the whole thing completes |
| Submit | Submitting as a batch means it is processed asynchronously | Code paths that still expect results right after submission will malfunction |
| Join results | Maps results back to the original request IDs | If you do not put a traceable identifier in each request from the start, joining is impossible |
| Handle partial failures | Identifies and reprocesses only the failed items | Retrying the whole batch as a unit and processing already successful items twice |

## When Batch Is the Right Fit

- Conditions where batch fits:
  - Work whose results may arrive **minutes to hours later** (nightly reports, bulk classification and tagging, content preprocessing).
  - Work where requests of the same kind arrive in **large volume**.
- Conditions where batch does not fit:
  - Interactive requests where the user waits for an immediate answer at the screen.
  - Cases where the count is small and the operational complexity of grouping into batches outweighs the gain.
- Batch also helps with the **limit management** covered in Day 4 — if you move the part that can tolerate delay out of the requests crowding the real-time path to the point of hitting per-minute limits, the real-time path gains headroom.

## Using Caching and Batch Together

- If **identical or similar inputs** repeat within a batch request (for example, thousands of items with the same template and only the values different), separating the repeating fixed part into a cacheable form adds the benefit of caching to the cost advantage of batch.
- However, batch processing itself presupposes asynchrony and tolerance for delay, while caching presupposes a repeating fixed prefix — confirm that both conditions hold (that a repeating pattern actually exists) before combining them.

> ⚠️ **Trap**: Do not assume batch is always cheaper. Applying batch to a workload that cannot tolerate delay costs more in lost user experience than it saves in cost. The criterion for choosing batch is first **whether delay can be tolerated**, not cost.

## 🧪 Hands-on

This is a hands-on exercise that ties together the concepts covered this week (Day 1 failure handling and Day 2 observability).

- For each of three hypothetical failure types (refusal, rate limit exceeded, server error), build a **fallback decision table** — write one line each for whether to retry, the response method (backoff, queuing, circuit breaker, human review, and so on), and the degraded mode to show the user.
- Write a **log field definition sheet** needed for incident analysis — include at minimum the actor, the tool called and its input, the resource accessed, the result (success or failure type), and the timestamp. Also mark which fields are sensitive and need masking.
- No accounts or API keys are needed. It is a hands-on exercise that ends when you have written two tables (the decision table and the log field definition sheet).

## 📖 Glossary

- **Result join** : The process of mapping the results of requests submitted as a batch back to the original request IDs.
- **Partial failure handling** : A way of identifying and reprocessing only the failed items rather than the whole batch.
- **Bulk and batch pipeline** : A four-stage structure (group, submit, join, handle failures) for processing large volumes of non-real-time requests together.

## 📝 Practice Questions

**Question 1.** What is the most appropriate condition for a workload suited to batch processing?

A) A large job whose results may arrive minutes to hours later  
B) An interactive request where the user waits for an immediate response at the screen  
C) A job so small in count that handling items one at a time is enough  
D) A real-time notification feature that is the most latency-sensitive  

**Answer: A**  
Explanation: Batch fits work that is large in volume and needs no immediate response. It is not suitable for interactive or real-time notification work that needs an immediate response.

---

**Question 2.** What is the most common reason the "result join" fails in a batch pipeline design?

A) The batch size is too small  
B) Caching is not used at all  
C) A traceable identifier was not included in each request from the start  
D) The service tier is low  

**Answer: C**  
Explanation: The result join is the stage that maps results back to the original requests. Without an identifiable ID on each request, you cannot tell which request a result belongs to even when it arrives, making the join impossible.

---

**Question 3.** What is the correct response when some items in a batch fail?

A) Resubmit the whole batch from the beginning and reprocess all items  
B) Identify only the failed items and reprocess just those  
C) Ignore the failed items and move on  
D) Stop the batch feature itself and switch everything to real-time calls  

**Answer: B**  
Explanation: Rerunning the whole batch risks processing already successful items twice. Identifying and reprocessing only the failed items is correct partial failure handling.

---

**Question 4.** What is the first criterion to look at when deciding whether to apply batch?

A) First look at whether the workload can tolerate delay (receiving responses late)  
B) Look only at whether caching is possible  
C) Look only at whether it is always cheaper  
D) Look only at what the service tier is  

**Answer: A**  
Explanation: Batch has a cost advantage, but using it for a workload that cannot tolerate delay worsens the user experience. Judge first by whether delay is tolerable, before cost.
