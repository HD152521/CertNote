# Day 2 - Cost Governance

## 📌 Key Takeaways

- Cost accumulates not per request but per **organization → workspace → user/key**. A limit can be set at each level.
- The purpose of reviewing usage and cost data regularly is not "how much did we spend" but finding **where and why we spent it**.
- Agents run in loops, so a poor design can make costs run away silently — iteration limits and turn limits are the safeguards.
- Usage analytics are used not only for cost control but also to see **whether adoption is actually being used and where waste occurs**.
- A cost cap is a device to avoid being shocked by the bill after the fact; it does not replace design — design-stage levers (caching, model selection, batching) come first.

## Viewing Cost at the Organization Level

![Structure in which an organization has several workspaces, each workspace has users and API keys, and spend limits can be set at the organization and workspace levels](/diagrams/en/ccar-p-w6-cost-governance.svg)

| Unit | What you see | What you set |
|---|---|---|
| Organization | Total usage and cost across the company | Company-wide spend cap |
| Workspace | Usage by team or project | Per-team spend limit |
| User/API key | Individual call patterns | The unit for anomaly detection |

- Splitting by workspace lets you compare "which team spends the most" right away. Looking only at the organization-wide total makes the cause hard to find.
- A spend limit is the **last safety net** that prevents going over budget. Requests getting blocked by a limit should itself be treated as a sign that design and monitoring came too late.

## How Agent Costs Run Away

- An agent runs a "think → call tool → observe result → repeat" loop. If the termination condition is sloppy, this loop can run far more times than expected.
- Common paths by which costs quietly grow:
  - No iteration limit (turn limit) is set, so the same task is retried many times.
  - Tool results are large, so the context keeps growing and the input to process grows with every request.
  - Failed calls are retried indefinitely.
- The response is a design-stage guard — set a turn limit, context compression, and a cap on retries first, and keep the spend limit as the last line of defense for when those guards are breached.

## Using Usage Analytics to See Adoption and Waste Patterns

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

- **Workspace** : A usage unit under an organization, divided by team or project. Usage and cost can be viewed by this unit.
- **Spend limit** : A cost ceiling set at the organization or workspace level.
- **Context waste** : A state where input that has grown longer than necessary (history, tool results, etc.) is reprocessed on every request, increasing cost and latency.
- **Cache hit rate** : The share of all requests that reused cached input. A metric for the effect of the caching design.
- **Turn limit** : The maximum number of iterations an agent loop may run. One of the guards against runaway cost.

## 📝 Practice Questions

**Question 1.** What is the most common problem that arises when you look only at the organization-wide cost total and do not break it down by workspace?

A) The total cost is aggregated lower than it actually is  
B) It is hard to find which team or project is spending the most  
C) API keys are automatically disabled  
D) A spend limit can no longer be set  

**Answer: B**  
Explanation: The organization-wide total shows only "how much we spent". Which team or project is spending the most can be known only by breaking it down at the workspace level.

---

**Question 2.** Which of the following is the least related to the ways agent cost silently runs away because of design flaws?

A) Repeating the same task without a turn limit  
B) Tool results keep piling up and the context grows longer  
C) Retrying failed calls indefinitely  
D) Splitting workspaces by team  

**Answer: D**  
Explanation: Splitting workspaces by team builds a system for "viewing" cost; it is not a cause of runaway cost. The other three are all paths by which cost grows when termination conditions and retry design are sloppy.

---

**Question 3.** Which statement best describes the approach of adjusting spend limits before design-stage levers (caching, model selection, etc.)?

A) Correct. Just set a spend limit and you do not need to worry about design  
B) Keep the spend limit as the last line of defense after the design is done, and apply the design levers that actually reduce cost first  
C) A spend limit does not affect user experience, so it can be set at any time  
D) Once you set a spend limit, designs like caching and model selection are unnecessary  

**Answer: B**  
Explanation: A spend limit does not reduce cost; it only prevents going over a ceiling. After actually reducing cost with design levers such as caching, model selection, and iteration limits, keep the spend limit as the last line of defense against unexpected runaway.
