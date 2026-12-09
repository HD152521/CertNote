# Day 1 - Scenario Synthesis: Evaluation and Optimization Plan

## 📌 Key Takeaways

- An evaluation and optimization plan must satisfy the cost cap, latency target, and accuracy floor **at the same time**. Optimizing only one tends to break the others.
- Optimization candidates (model routing, caching, batching, parallelization) touch different axes — rank which constraint is most urgent first, then choose.
- Decide the pre-change regression set pass and the canary deployment up front, so that optimization does not silently erode quality.
- Writing down in a trade-off table "which axis this change moves and by how much" in advance makes it prior justification rather than after-the-fact explanation.

## Rank the Constraints First

| Constraint type | Example | Optimization candidates it touches |
|---|---|---|
| Cost cap | $0.05 or less per request | Model routing, caching, batching |
| Latency target | Within 3 seconds at the 95th percentile | Caching, streaming — parallelization lowers latency but trades off against cost |
| Accuracy floor | At or above the current level on the evaluation set | Model selection, routing criteria design |
| Change safety | No deployment without passing the regression set | Release gate, canary |

## Four Optimization Candidates and Prioritization

- **Model routing**: When the criteria that separate easy requests from hard ones are clear, it can lower cost and latency together.
- **Prompt caching**: If there is a repeated fixed prefix (system prompt, tool definitions), it lowers cost and latency at the same time. It has no effect on accuracy.
- **Batching**: On paths that do not need real-time responses (after-the-fact analysis, overnight processing), it lowers cost significantly, but it cannot be used on paths that have a latency target.
- **Parallelization**: It can lower latency but increases cost — use it only when latency is most urgent and there is cost headroom.

![Arrows show the direction in which model routing, caching, batching, and parallelization affect cost, latency, and accuracy, and each one passes through the regression set and canary one at a time](/diagrams/en/ccar-p-w7-d1-optimization-effects.svg)

> ⚠️ **Trap**: If you apply all four candidates at once, you cannot tell which change produced which effect. Add them one at a time and measure with the regression set.

## Pre-Change Gate and Canary Criteria

| Stage | What it checks | Pass criterion |
|---|---|---|
| Offline regression set | Does it keep the existing correct answers after the change? | Accuracy drop of 0; deployment halts if below the floor |
| Canary deployment | Real latency, cost, and failure rate on a portion of traffic | Operates stably within the target latency and cost |
| Full rollout | After the canary passes | Monitoring metrics stay within criteria |

## Recording Decisions in a Trade-off Table

| Change | Cost impact | Latency impact | Accuracy impact | Apply? |
|---|---|---|---|---|
| Introduce model routing (lightweight model for easy requests only) | Decrease | Decrease | Maintained | Apply |
| Prompt caching | Decrease | Decrease | No effect | Apply |
| Switch to batching (non-real-time paths only) | Large decrease | No latency constraint on that path | No effect | Apply (that path only) |
| Expand parallel tool calls | Increase | Decrease | No effect | Hold if there is no cost headroom |

- The "Apply?" column depends on the constraints of that scenario — an organization with cost headroom might apply parallelization. The table itself is not the answer; the procedure for building the table is the reusable asset.

## 📖 Glossary

- **Release gate** : A verification stage a change must pass before being applied to production.
- **Canary deployment** : A gradual deployment method that applies a change to only a portion of traffic first to check real metrics.
- **Regression set** : A fixed collection of evaluation inputs and expected outputs used repeatedly to compare before and after a change.
- **Model routing** : A method of distributing requests to different models by difficulty to meet cost and latency goals.
- **Trade-off table** : A table that lists side by side the impact of several proposed changes on each axis, such as cost, latency, and accuracy.
- **Postmortem** : An after-the-fact analysis that summarizes the cause and preventive measures after an outage or quality incident.

## 📝 Practice Questions

**Question 1.** Read the following scenario and choose the most appropriate approach.

Situation: At one company, a customer support Claude agent receives daily requests of which 70% are simple FAQs and 30% are complex policy interpretations. As request volume has grown recently, cost and latency have both become problems.

Constraints:
① Average cost per request must be lowered by at least 30% from the current level.
② 95th percentile response latency must not exceed 3 seconds.
③ The correct-answer rate on policy interpretation requests (on the internal evaluation set, currently 92%) must not drop.
④ No change may be applied to all traffic before passing the regression set.

A) Use only the cheapest model for all requests, quickly check only whether the regression set passes, and then apply to everything immediately
B) Route FAQ requests to a lightweight model and apply prompt caching to the fixed prefix to lower cost and latency, keep the existing model for policy interpretation requests, and apply both changes to a portion of traffic first through a canary after passing the regression set
C) Switch all requests to batching to lower cost
D) Add parallel tool calls to all requests to lower latency

**Answer: B**
Explanation: Since 70% of requests are easy FAQs, routing only this segment to a lightweight model can lower cost and latency together, and caching lowers them further without side effects. Policy interpretation requests have an accuracy floor (constraint ③), so the model must not be changed. All changes must be applied gradually through a canary after passing the regression set, per constraint ④. A has a high risk of breaking the accuracy floor, and applying everything immediately violates constraint ④. C cannot use batching for real-time FAQ responses, which conflicts with the latency constraint (②). D increases cost, which conflicts with constraint ①, and does not solve the accuracy issue.
