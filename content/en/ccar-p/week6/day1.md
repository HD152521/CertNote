# Day 1 - Performance: Optimizing Latency and Throughput

## 📌 Key Takeaways

- Latency is not a single number. It is the sum of **network round trip, input processing (prefill), token generation (decode), and tool-call waiting**.
- Streaming, caching, model selection, and parallelization shrink different segments — they are **different levers**. Pulling only one may not reduce total latency.
- Throughput (requests per unit time) and latency (response time of a single request) are **different metrics**, so the directions of optimization can diverge.
- Choices that cut latency usually create a trade-off with quality and cost — for example, switching to a smaller model, a shorter reasoning process, or fewer tool calls.
- If you pull a lever without first measuring which segment is slow, you leave the actually slow segment untouched and tinker with the wrong place.

## Break Latency into Segments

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

## Comparing the Four Levers

![Diagram showing which latency segment each of the four levers (streaming, caching, model selection, parallelization) reduces](/diagrams/en/ccar-p-w6-latency-breakdown.svg)

| Lever | What it reduces | What it does not change | Cost |
|---|---|---|---|
| Streaming | The **perceived** wait until the first token | The total generation time itself | Implementation burden: the client must handle partial output |
| Prompt caching | Processing time for repeated input (system prompt, tool definitions, long history) | Variable input that is not cached, output generation time | Vulnerable to changes that break the cache; management complexity |
| Model selection | Token generation speed, cost | Network round trip, input processing structure | A smaller model may have lower quality and reasoning ability |
| Parallel tool calls | Total waiting time of multiple independent tool calls | Calls that depend on each other (sequential) | Misjudging dependencies between calls scrambles the order |

> ⚠️ **Trap**: "Latency is slow, so switch to a smaller model" works only for the token generation segment. For requests dominated by input processing (long system prompt, long history), changing the model barely reduces perceived latency, and caching is far more effective.

## Latency vs Quality vs Cost

- The three usually sit at opposite ends of the same axis — cutting latency typically sacrifices either quality or cost.
- In practice, first decide "how fast does it need to be" as a number. The acceptable trade-off depends on how many seconds the user can wait (a synchronous response, or a background job).
- Synchronous responses (the user waits at the screen) and asynchronous jobs (run in the background and deliver results later) have different latency targets — for asynchronous jobs there is more room to prioritize accuracy over latency.

## 📖 Glossary

- **Latency** : The time from sending one request to receiving its response. The sum of network, input processing, output generation, and tool waiting.
- **Throughput** : The number of requests that can be processed per unit time. A different metric from latency, so the direction of optimization may differ.
- **Input processing (prefill)** : The stage where the model reads the entire input, including the system prompt, history, and tool definitions.
- **Token generation (decode)** : The stage where the model produces output token by token.
- **Prompt caching** : A feature that stores repeated input segments so the next request does not process them again.
- **Parallel tool calls** : Running multiple tool calls that do not depend on each other at the same time to reduce waiting time.

## 📝 Practice Questions

**Question 1.** Which lever is most effective for reducing latency of a request with a very long system prompt and tool definitions and a short output of one or two sentences?

A) Use prompt caching to shrink the repeated input processing segment  
B) Impose a stricter output length limit  
C) Switch to a smaller model  
D) Use streaming to send the first token sooner  

**Answer: A**  
Explanation: This request is dominated by the input processing (prefill) segment. Swapping the model or limiting output length acts on the token generation segment, so the effect is small, and streaming only reduces perceived waiting without reducing total processing time. Caching the repeated long input is what actually reduces processing time.

---

**Question 2.** Which statement most accurately describes the relationship between latency and throughput?

A) They are the same metric, so measuring one is enough  
B) If latency is low, throughput is always high  
C) They are different metrics, so the directions of optimization can diverge  
D) Throughput is determined solely by network round-trip time  

**Answer: C**  
Explanation: Latency is the response time of a single request, and throughput is the number of requests that can be processed per unit time. Because they are different metrics, a choice that optimizes one can work against the other.

---

**Question 3.** An agent runs three independent tool calls in sequence. What is the most appropriate approach to reduce its latency?

A) Switch to a smaller model  
B) Cache the tool results and reuse them in the next request  
C) Run the three calls in parallel  
D) Merge the tool calls into one and force the model to call it only once  

**Answer: C**  
Explanation: Calls that do not depend on each other produce the same results when run at the same time, so parallelizing reduces the total waiting time to that of the slowest single call. Caching helps only when the same call repeats, and changing the model does not act on the tool-waiting segment.
