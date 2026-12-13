# Day 4 - Batch Pipelines, Performance, and Cost Governance

## 📌 Key Takeaways

**Bulk and Batch Pipelines**

- Batch is the processing method that fits work that is **both large in volume and needs no real-time response** — if either one does not fit (small volume, or an immediate response is needed), the reason to use batch weakens.
- The core flow of batch is four steps: **group requests → submit → join results → handle partial failures**. The biggest difference from real-time calls is that "you receive the results later, all at once."
- If you leave out the **result join** that re-pairs results with the original requests, you will not be able to tell which result belongs to which request among thousands.
- Even if some items in a batch fail, you need a structure that identifies and reprocesses **only the failed items** without rerunning the whole batch.
- The batch covered here is from the **cost and throughput optimization** perspective. The use of batch from the perspective of "joining with existing systems," covered under the integration patterns of Days 1-2, was covered in P06 — it is the same feature seen from a different perspective.

**Performance: Optimizing Latency and Throughput**

- Latency is not a single number. It is the sum of **network round trip, input processing (prefill), token generation (decode), and tool-call waiting**.
- Streaming, caching, model selection, and parallelization shrink different segments — they are **different levers**. Pulling only one may not reduce total latency.
- Throughput (requests per unit time) and latency (response time of a single request) are **different metrics**, so the directions of optimization can diverge.
- Choices that cut latency usually create a trade-off with quality and cost — for example, switching to a smaller model, a shorter reasoning process, or fewer tool calls.
- If you pull a lever without first measuring which segment is slow, you leave the actually slow segment untouched and tinker with the wrong place.

**Cost Governance**

- Cost accumulates not per request but per **organization → workspace → user/key**. A limit can be set at each level.
- The purpose of reviewing usage and cost data regularly is not "how much did we spend" but finding **where and why we spent it**.
- Agents run in loops, so a poor design can make costs run away silently — iteration limits and turn limits are the safeguards.
- Usage analytics are used not only for cost control but also to see **whether adoption is actually being used and where waste occurs**.
- A cost cap is a device to avoid being shocked by the bill after the fact; it does not replace design — design-stage levers (caching, model selection, batching) come first.

## Bulk and Batch Pipelines

### The Four Stages of a Batch Pipeline

![Large non-real-time work is processed in the order of grouping requests, submitting, joining results, and handling partial failures](/diagrams/en/ccar-p-w5-batch-pipeline.svg)

| Stage | What it does | What is easy to miss in the design |
|---|---|---|
| Group requests | Collects individual requests into batch units | If the batch size is too large, it takes a long time until the whole thing completes |
| Submit | Submitting as a batch means it is processed asynchronously | Code paths that still expect results right after submission will malfunction |
| Join results | Maps results back to the original request IDs | If you do not put a traceable identifier in each request from the start, joining is impossible |
| Handle partial failures | Identifies and reprocesses only the failed items | Retrying the whole batch as a unit and processing already successful items twice |

### When Batch Is the Right Fit

- Conditions where batch fits:
  - Work whose results may arrive **minutes to hours later** (nightly reports, bulk classification and tagging, content preprocessing).
  - Work where requests of the same kind arrive in **large volume**.
- Conditions where batch does not fit:
  - Interactive requests where the user waits for an immediate answer at the screen.
  - Cases where the count is small and the operational complexity of grouping into batches outweighs the gain.
- Batch also helps with the **limit management** covered in Day 4 — if you move the part that can tolerate delay out of the requests crowding the real-time path to the point of hitting per-minute limits, the real-time path gains headroom.

### Using Caching and Batch Together

- If **identical or similar inputs** repeat within a batch request (for example, thousands of items with the same template and only the values different), separating the repeating fixed part into a cacheable form adds the benefit of caching to the cost advantage of batch.
- However, batch processing itself presupposes asynchrony and tolerance for delay, while caching presupposes a repeating fixed prefix — confirm that both conditions hold (that a repeating pattern actually exists) before combining them.

> ⚠️ **Trap**: Do not assume batch is always cheaper. Applying batch to a workload that cannot tolerate delay costs more in lost user experience than it saves in cost. The criterion for choosing batch is first **whether delay can be tolerated**, not cost.

### 🧪 Hands-on

This is a hands-on exercise that ties together the concepts covered this week (Day 1 failure handling and Day 2 observability).

- For each of three hypothetical failure types (refusal, rate limit exceeded, server error), build a **fallback decision table** — write one line each for whether to retry, the response method (backoff, queuing, circuit breaker, human review, and so on), and the degraded mode to show the user.
- Write a **log field definition sheet** needed for incident analysis — include at minimum the actor, the tool called and its input, the resource accessed, the result (success or failure type), and the timestamp. Also mark which fields are sensitive and need masking.
- No accounts or API keys are needed. It is a hands-on exercise that ends when you have written two tables (the decision table and the log field definition sheet).

## Performance: Optimizing Latency and Throughput

### Break Latency into Segments

The "responses are slow" feeling users report is really the sum of several segments. Splitting it up shows where to fix.

| Segment | What takes time | Lever to reduce it |
|---|---|---|
| Network round trip | Physical time for the request and response to travel | Regional endpoints, connection reuse |
| Input processing (prefill) | Time for the model to read the entire input: system prompt, history, tool definitions | Prompt caching skips the repeated input segment |
| Token generation (decode) | Time to produce the output one token at a time | Smaller, faster model; output length limit |
| Tool-call waiting | Time the agent waits for tool execution results | Call independent tools in parallel |

- A request with long input and short output is dominated by the **input processing** segment — caching has a large effect.
- A request with long output (long-form writing, etc.) is dominated by the **token generation** segment — model choice and output length matter more.
- An agent that calls several tools in sequence accumulates **tool-call waiting** — parallelize calls that do not depend on each other.

### Comparing the Four Levers

![Diagram showing which latency segment each of the four levers (streaming, caching, model selection, parallelization) reduces](/diagrams/en/ccar-p-w6-latency-breakdown.svg)

| Lever | What it reduces | What it does not change | Cost |
|---|---|---|---|
| Streaming | The **perceived** wait until the first token | The total generation time itself | Implementation burden: the client must handle partial output |
| Prompt caching | Processing time for repeated input (system prompt, tool definitions, long history) | Variable input that is not cached, output generation time | Vulnerable to changes that break the cache; management complexity |
| Model selection | Token generation speed, cost | Network round trip, input processing structure | A smaller model may have lower quality and reasoning ability |
| Parallel tool calls | Total waiting time of multiple independent tool calls | Calls that depend on each other (sequential) | Misjudging dependencies between calls scrambles the order |

> ⚠️ **Trap**: "Latency is slow, so switch to a smaller model" works only for the token generation segment. For requests dominated by input processing (long system prompt, long history), changing the model barely reduces perceived latency, and caching is far more effective.

### Latency vs Quality vs Cost

- The three usually sit at opposite ends of the same axis — cutting latency typically sacrifices either quality or cost.
- In practice, first decide "how fast does it need to be" as a number. The acceptable trade-off depends on how many seconds the user can wait (a synchronous response, or a background job).
- Synchronous responses (the user waits at the screen) and asynchronous jobs (run in the background and deliver results later) have different latency targets — for asynchronous jobs there is more room to prioritize accuracy over latency.

## Cost Governance

### Viewing Cost at the Organization Level

![Structure in which an organization has several workspaces, each workspace has users and API keys, and spend limits can be set at the organization and workspace levels](/diagrams/en/ccar-p-w6-cost-governance.svg)

| Unit | What you see | What you set |
|---|---|---|
| Organization | Total usage and cost across the company | Company-wide spend cap |
| Workspace | Usage by team or project | Per-team spend limit |
| User/API key | Individual call patterns | The unit for anomaly detection |

- Splitting by workspace lets you compare "which team spends the most" right away. Looking only at the organization-wide total makes the cause hard to find.
- A spend limit is the **last safety net** that prevents going over budget. Requests getting blocked by a limit should itself be treated as a sign that design and monitoring came too late.

### How Agent Costs Run Away

- An agent runs a "think → call tool → observe result → repeat" loop. If the termination condition is sloppy, this loop can run far more times than expected.
- Common paths by which costs quietly grow:
  - No iteration limit (turn limit) is set, so the same task is retried many times.
  - Tool results are large, so the context keeps growing and the input to process grows with every request.
  - Failed calls are retried indefinitely.
- The response is a design-stage guard — set a turn limit, context compression, and a cap on retries first, and keep the spend limit as the last line of defense for when those guards are breached.

### Using Usage Analytics to See Adoption and Waste Patterns

- Cost and usage data are used not only for "control" but also to see "**whether it is actually being used**".
- Signals you can view at the team level:

| Signal | What it shows |
|---|---|
| Request count trend | Whether usage is actually growing after adoption, or has cooled after initial interest |
| Average input token count | Whether context is piling up excessively (context waste) |
| Cache hit rate | Whether the caching design is actually paying off |
| Failure/retry rate | Whether cost is being spent in vain because of design flaws |

- Context waste (resending more history and tool results than necessary on every request) affects not only cost but also latency — this connects to the input processing (prefill) segment learned a day earlier.

> ⚠️ **Trap**: Setting a low spend limit definitely blocks cost, but it can lead to incidents where important work is cut off midway by hitting the limit. Set the limit after the design is done, as "normal usage + margin", and do not try to cover design flaws with a limit.

## 📖 Glossary

- **Result join** : The process of mapping the results of requests submitted as a batch back to the original request IDs.
- **Partial failure handling** : A way of identifying and reprocessing only the failed items rather than the whole batch.
- **Bulk and batch pipeline** : A four-stage structure (group, submit, join, handle failures) for processing large volumes of non-real-time requests together.
- **Latency** : The time from sending one request to receiving its response. The sum of network, input processing, output generation, and tool waiting.
- **Throughput** : The number of requests that can be processed per unit time. A different metric from latency, so the direction of optimization may differ.
- **Input processing (prefill)** : The stage where the model reads the entire input, including the system prompt, history, and tool definitions.
- **Token generation (decode)** : The stage where the model produces output token by token.
- **Prompt caching** : A feature that stores repeated input segments so the next request does not process them again.
- **Parallel tool calls** : Running multiple tool calls that do not depend on each other at the same time to reduce waiting time.
- **Workspace** : A usage unit under an organization, divided by team or project. Usage and cost can be viewed by this unit.
- **Spend limit** : A cost ceiling set at the organization or workspace level.
- **Context waste** : A state where input that has grown longer than necessary (history, tool results, etc.) is reprocessed on every request, increasing cost and latency.
- **Cache hit rate** : The share of all requests that reused cached input. A metric for the effect of the caching design.
- **Turn limit** : The maximum number of iterations an agent loop may run. One of the guards against runaway cost.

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

---

**Question 5.** Which lever is most effective for reducing latency of a request with a very long system prompt and tool definitions and a short output of one or two sentences?

A) Use prompt caching to shrink the repeated input processing segment  
B) Impose a stricter output length limit  
C) Switch to a smaller model  
D) Use streaming to send the first token sooner  

**Answer: A**  
Explanation: This request is dominated by the input processing (prefill) segment. Swapping the model or limiting output length acts on the token generation segment, so the effect is small, and streaming only reduces perceived waiting without reducing total processing time. Caching the repeated long input is what actually reduces processing time.

---

**Question 6.** Which statement most accurately describes the relationship between latency and throughput?

A) They are the same metric, so measuring one is enough  
B) If latency is low, throughput is always high  
C) They are different metrics, so the directions of optimization can diverge  
D) Throughput is determined solely by network round-trip time  

**Answer: C**  
Explanation: Latency is the response time of a single request, and throughput is the number of requests that can be processed per unit time. Because they are different metrics, a choice that optimizes one can work against the other.

---

**Question 7.** An agent runs three independent tool calls in sequence. What is the most appropriate approach to reduce its latency?

A) Switch to a smaller model  
B) Cache the tool results and reuse them in the next request  
C) Run the three calls in parallel  
D) Merge the tool calls into one and force the model to call it only once  

**Answer: C**  
Explanation: Calls that do not depend on each other produce the same results when run at the same time, so parallelizing reduces the total waiting time to that of the slowest single call. Caching helps only when the same call repeats, and changing the model does not act on the tool-waiting segment.

---

**Question 8.** What is the most common problem that arises when you look only at the organization-wide cost total and do not break it down by workspace?

A) It is hard to find which team or project is spending the most  
B) The total cost is aggregated lower than it actually is  
C) API keys are automatically disabled  
D) A spend limit can no longer be set  

**Answer: A**  
Explanation: The organization-wide total shows only "how much we spent". Which team or project is spending the most can be known only by breaking it down at the workspace level.

---

**Question 9.** Which of the following is the least related to the ways agent cost silently runs away because of design flaws?

A) Splitting workspaces by team  
B) Repeating the same task without a turn limit  
C) Retrying failed calls indefinitely  
D) Tool results keep piling up and the context grows longer  

**Answer: A**  
Explanation: Splitting workspaces by team builds a system for "viewing" cost; it is not a cause of runaway cost. The other three are all paths by which cost grows when termination conditions and retry design are sloppy.

---

**Question 10.** Which statement best describes the approach of adjusting spend limits before design-stage levers (caching, model selection, etc.)?

A) Correct. Just set a spend limit and you do not need to worry about design  
B) Keep the spend limit as the last line of defense after the design is done, and apply the design levers that actually reduce cost first  
C) A spend limit does not affect user experience, so it can be set at any time  
D) Once you set a spend limit, designs like caching and model selection are unnecessary  

**Answer: B**  
Explanation: A spend limit does not reduce cost; it only prevents going over a ceiling. After actually reducing cost with design levers such as caching, model selection, and iteration limits, keep the spend limit as the last line of defense against unexpected runaway.
