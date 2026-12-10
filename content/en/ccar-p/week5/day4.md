# Day 4 - Capacity, Limits, and Service Tiers

## 📌 Key Takeaways

- From today it is the **EVAL (evaluation, testing, optimization) domain**. First we lay down the operational basics of "how much can you use": limits, tiers, and capacity.
- A limit is not one thing — limits apply on different axes such as **requests per minute and tokens per minute**, and which axis you hit first differs by workload.
- Responding to a rate limit error (429) was covered in Day 1. Today covers the step before that — **capacity planning, knowing in advance that you are approaching a limit**.
- Service tiers are tied to reliability requirements — latency-sensitive workloads and batch-style workloads need not use the same limit strategy.
- Exact limit figures and per-tier differences change often. The text is written around **concepts and verification procedures**; check the numbers in the official documentation.

## Limits Apply on Multiple Axes

| Limit axis | What it restricts | Workloads likely to hit it |
|---|---|---|
| Requests per minute | The number of calls crowding into a short time | Real-time services with many users, retry storms |
| Tokens per minute | The sum of input and output tokens | Workloads that often send long context (document summarization, etc.) |
| Concurrent requests | The number of requests being processed at once | Launching many slow tasks in parallel |

- If you do not know which of the three axes you hit first and only see "we hit the limit," you will reduce the wrong axis and fail to fix the problem. First check which axis it is from the information included in the 429 response.

## See Limits Approaching in Advance

![Monthly usage shown as bars grows steadily toward the limit line, and once it passes the buffer zone, action is needed](/diagrams/en/ccar-p-w5-capacity-planning.svg)

- The metrics covered in Days 1-2 (usage trends) are used not only for response after an outage but also for **capacity planning before an outage**.
- The basic flow of capacity planning:
  1. Track the headroom (buffer zone) between current usage and the limit through metrics.
  2. Once you enter the buffer zone — request a higher limit, spread the workload (across time windows and paths), or move over the parts that can move to batch (covered in Day 5).
  3. Set the width of the buffer zone generously to match the speed of usage growth, so that the response is finished before you touch the limit line.
- For workloads whose usage spikes seasonally or around events (month-end aggregation, specific event periods), plan based on the **peak**, not the average.

## Service Tiers and Reliability Requirements

- A service tier is a distinction under which processing priority and limits are applied differently. Even for the same request, processing speed and stability can differ by tier.
- The criterion for choosing a tier is not cost but the **workload's reliability requirements**.
  - Interactive services where users wait immediately are more sensitive to latency and stability.
  - Workloads that need no immediate response, such as nightly batches and report generation, may be fine with a more flexible tier.
- Check the exact benefits and prices per tier in the official pricing and tier documentation. If you pin numbers into this document, wrong information remains every time the tier policy changes.

> ⚠️ **Trap**: The judgment that "we have never exceeded the limit, so we don't need capacity planning" is risky for a growing service. Usage often does not grow linearly but jumps suddenly (due to events or new feature launches), so without a buffer zone, rate limit errors arrive all at once.

## 📖 Glossary

- **Service tier** : A grade distinction under which request processing priority and limits differ.
- **Concurrent requests** : A limit axis that caps the number of requests being processed at a given moment.
- **Buffer zone** : Headroom secured in advance between current usage and the limit.
- **Peak-based planning** : A way of planning capacity based on the moment of heaviest usage rather than average usage.

## 📝 Practice Questions

**Question 1.** When a workload that often summarizes long documents hits a limit, which limit axis should you suspect first?

A) Requests per minute  
B) Tokens per minute  
C) Concurrent requests  
D) Service tier  

**Answer: B**  
Explanation: A workload that often sends long documents uses a lot of tokens, so it is likely to hit the tokens-per-minute limit first. If the request count itself is not high, checking the token limit before the requests-per-minute limit is correct.

---

**Question 2.** What is the most appropriate reason to have a "buffer zone" in capacity planning?

A) To create the room to finish the response (requesting an increase, spreading load, switching to batch) before touching the limit line  
B) To always minimize cost  
C) To be able to skip metric collection  
D) To raise the service tier automatically  

**Answer: A**  
Explanation: The buffer zone is headroom that lets you see usage approaching the limit in advance and buys time to finish the needed response before actually touching the limit.

---

**Question 3.** Why is the judgment "we have never exceeded the limit, so we don't need capacity planning" risky for a growing service?

A) Because limits increase on their own over time  
B) Because the service tier is automatically lowered  
C) Because the token limit is unrelated to the request limit  
D) Because usage can suddenly jump due to events or new features, and without a buffer zone, rate limit errors can all arrive at once  

**Answer: D**  
Explanation: Usage does not grow only linearly and can surge around events. If you feel reassured only by past records of having passed without a buffer zone, you will have no room to respond when a surge comes.

---

**Question 4.** What is the most appropriate criterion for choosing a service tier?

A) Once chosen, a tier can never be changed, so don't worry about it  
B) Always choose the cheapest tier  
C) Choose according to the workload's reliability and latency requirements (does it need an immediate response, or can it be handled flexibly)  
D) Using the highest tier for every workload is always safe  

**Answer: C**  
Explanation: Choosing a tier is not only a matter of cost; it should match the level of reliability and latency the workload demands. An interactive service that needs an immediate response and a batch job that can be handled flexibly have different needs.
