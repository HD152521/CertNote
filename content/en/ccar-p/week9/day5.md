# Day 5 - Lifecycle and Operational Handoff (Synthesis): From PoC to Production

## 📌 Key Takeaways

- Each transition from PoC → pilot → production should happen not on a "feeling" but on **measurable exit criteria such as passing the evaluation set**. This part applies the evaluation principles covered in F12, F41, and the EVAL domain as they are, so it has official backing.
- When the model changes (a new version, deprecation), **re-run the same evaluation set to check for regressions**. The procedure for verifying the impact of a model change is officially supported, but the organizational procedure of "who gets notified and when" is general operations practice.
- **Anthropic does not officially present a specific methodology for operational handoff (writing runbooks, postmortem templates, transfer checklists).** The framework below is general operations (ops) practice, and only the usage monitoring data and the evaluation procedure have official backing.
- Operational handoff is not "it's all done, so we hand it over" but handing over, together, **what the receiving side must re-check and when**.

## Evaluation-Based Release Flow (Officially Backed)

| Stage | Condition to advance | Means of verification |
|---|---|---|
| PoC | Only checks whether the concept works | Manual checks, a small evaluation set |
| Pilot | Exceeds the evaluation set bar, and real-user feedback is positive | Evaluation set + user feedback |
| Production | Maintains the pilot bar, and cost and latency stay within budget | Evaluation set + usage and cost data |

- When you change the model (a new version release, an announced deprecation), re-run the **same evaluation set** and compare scores with the previous model. If the score drops, postpone the promotion.
- Reflect deprecation dates in the calendar based on the official deprecation notice. If you start planning the replacement only after the notice appears, the transition period will be too short.

![A staircase of PoC, pilot, and production climbed on evaluation set criteria, the same evaluation set re-run when the model changes, and an operational handoff box holding status, risks, notices, and incident response](/diagrams/en/ccar-p-w9-d5-poc-to-prod-stairs.svg)

## What to Observe During Operation (Officially Backed)

- The Claude Code analytics feature and the usage and cost API show team-level usage and cost trends. Use this data as is in the "current status" section of the operational handoff package.
- Set up in advance the path that alerts when a threshold is crossed. If you only tally after the fact, you learn about problems late.

## Operational Handoff and Postmortems (General Practice - No Official Methodology)

> ⚠️ **Trap**: The items below are widely used as good operations practice, but they are not a framework Anthropic has set. Read them not as "you must do it this way" but as "many organizations do it this way".

| Handoff item | What it holds |
|---|---|
| Current status | Recent trends in usage, cost, and evaluation scores (based on official data) |
| Exit criteria history | What was used as the basis for judging each stage transition |
| Known risks | Problems not yet resolved, and signals to monitor |
| Change notification path | Who is told, and how, when the model or prompt changes |
| Incident response procedure | Who does what when an outage or error spike occurs, and how the post-incident analysis is recorded |

- A postmortem is a general incident analysis practice of recording an incident's cause, impact, and recurrence-prevention measures in a structured way. Anthropic has published post-incident analyses of its own service incidents, but the specific internal template of those write-ups has not been made public, so here we reference only the general skeleton of "cause - impact - recurrence prevention".

## Scenario

An e-commerce company wants to promote to production a product recommendation explanation agent that it has run as a PoC for 3 months. During the PoC, the model in charge was swapped once, and the quality of explanations was uneven each time it was swapped.

**Constraints**
1. Before promotion to production, the current model's performance must be re-confirmed with the evaluation set.
2. If the model in charge is scheduled for deprecation, a replacement plan must already be in place before promotion.
3. Usage and cost data must be monitored, with an automatic alert when a given threshold is crossed.
4. A procedure for leaving a post-incident analysis (postmortem) when an outage occurs must be agreed in advance.

**Question**: Which plan best satisfies all the conditions that must be in place before promotion to production?

A) Promote right away without re-running the evaluation set, and decide the response plan when a problem occurs
B) Re-verify the current model's performance with the evaluation set, check the deprecation schedule and make a replacement plan, set up usage and cost alerts, and agree in advance on a postmortem procedure for incidents
C) Set only cost alerts and decide the rest when needed after operation starts
D) Put in place the evaluation re-verification and the postmortem procedure, but do not check the model's deprecation schedule

**Answer: B**
Explanation: B satisfies all four constraints before promotion. A has no evaluation re-verification or advance response procedure, so it violates constraints 1 and 4. C defers three things all to later, violating constraints 1, 2, and 4. D omits checking the deprecation schedule (constraint 2), so it is unprepared for the model being suddenly deprecated.

## 🧪 Hands-on

- Write one ADR, one runbook page, and three lines of SLA statements for one hypothetical service (write the formats yourself).
  - ADR: Take one decision made in the hypothetical service (for example, whether to build an MCP server yourself or use an off-the-shelf one, see P08) and write it in five boxes: context, alternatives considered, decision, reason, and consequences.
  - Runbook: Assume one common outage (for example, a sudden spike in model response latency) and write the metrics to check (see P16 and P19), the first response, and the escalation criteria.
  - Three lines of SLA statements: Following the "only verifiable facts" principle covered in this day, write only statements grounded in the Anthropic service tiers (P36) and rate limits (P35). Do not use words like "always" or "guarantee".
- As you write, remind yourself that all three are general practice, not official methodology. What you need: an editor. No secrets or paid assumptions.

## 📖 Glossary

- **Exit criteria** : Measurable conditions that must be met to move from one stage (PoC, pilot) to the next.
- **Operational handoff** : Conveying current status, risks, and procedures together when handing a running system to another owner or team.
- **Postmortem (post-incident analysis)** : A general incident analysis practice of recording an incident's cause, impact, and recurrence-prevention measures in a structured way.
- **Change notification path** : The procedure for telling affected people when the model or prompt changes.
- **ADR (Architecture Decision Record)** : A documentation practice that records one design decision as context, alternatives, decision, reason, and consequences. There is no official Anthropic format; it is general industry practice.

## 📝 Practice Questions

**Question 1.** What is the most appropriate criterion for moving from PoC to pilot and from pilot to production?

A) The personal satisfaction of the person in charge
B) Measurable exit criteria such as passing the evaluation set
C) The time elapsed since the project start date
D) Whether a competitor has released a similar feature

**Answer: B**
Explanation: Stage transitions should be judged on measurable criteria such as evaluation set scores, so that the basis for moving to the next stage is clear.

---

**Question 2.** When a notice appears that a model is scheduled for deprecation, what should you do first?

A) Ignore the notice and keep using the existing model
B) Make a replacement plan and reflect the deprecation schedule in the operations calendar
C) Start responding after the deprecation date has passed
D) Take no action and only tell the operations team verbally

**Answer: B**
Explanation: When a deprecation notice appears, you should immediately make a replacement plan and put it on the schedule, to buy the time needed for the transition.

---

**Question 3.** Between a "postmortem template" and "current usage and cost trends" in an operational handoff document, which can be grounded in official data?

A) Only the postmortem template has official backing
B) Current usage and cost trends can be grounded in official usage and cost data, while the specific postmortem template is general practice
C) Both have official backing
D) Neither has official backing

**Answer: B**
Explanation: Usage and cost data is official data that Anthropic provides, but the template in which to write a postmortem is not set by Anthropic and follows general incident analysis practice.
