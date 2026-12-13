# Day 5 - SLAs, Value Reporting, ADRs, and Operational Handoff

## 📌 Key Takeaways

**Setting Expectations and SLAs, and Reporting Value**

- The **methodology itself is not officially prescribed by Anthropic** for explaining nondeterminism to non-technical stakeholders and translating success criteria into business metrics. The framework below is general expectation-management practice.
- What Anthropic officially provides are facts about "what you can promise" (service tiers, rate limits, usage and cost data). Write SLA statements on top of these facts, and do not promise anything that is not in the facts.
- Nondeterminism is not hidden but **presented as a range**. Not "always accurate" but "maintains N% accuracy on this evaluation set".
- Reporting by stakeholder is the work of translating the same metrics into different languages. Show engineers tokens and latency, and show executives processing-time reduction and cost savings.

**Writing an ADR: Documenting Design Decisions and Trade-offs**

- An ADR (Architecture Decision Record) is **not a method Anthropic presents but a general practice used across the software industry**. This day covers only how to apply that general practice to architecture decisions built on Claude.
- The core of an ADR is not "what we chose" but recording "**which alternatives we rejected and why**". If you write only the reason for the choice, you have no basis for re-deciding when the premises change.
- If you write down risks, assumptions, and open items at the time of the decision, you can later use them as a signal that "this decision needs another look" when an assumption breaks.
- An ADR is not a document you write once and finish. Mark its status (proposed, accepted, superseded) to track its history.

**Lifecycle and Operational Handoff (Synthesis): From PoC to Production**

- Each transition from PoC → pilot → production should happen not on a "feeling" but on **measurable exit criteria such as passing the evaluation set**. This part applies the evaluation principles covered in F12, F41, and the EVAL domain as they are, so it has official backing.
- When the model changes (a new version, deprecation), **re-run the same evaluation set to check for regressions**. The procedure for verifying the impact of a model change is officially supported, but the organizational procedure of "who gets notified and when" is general operations practice.
- **Anthropic does not officially present a specific methodology for operational handoff (writing runbooks, postmortem templates, transfer checklists).** The framework below is general operations (ops) practice, and only the usage monitoring data and the evaluation procedure have official backing.
- Operational handoff is not "it's all done, so we hand it over" but handing over, together, **what the receiving side must re-check and when**.

## Setting Expectations and SLAs, and Reporting Value

### What You Can Verify Officially

There is a temptation to write an SLA "with confidence", but what you can actually promise is limited to the facts Anthropic has published below.

| What to verify | Where to verify it | Caution when using it in an SLA |
|---|---|---|
| Service tiers (differences in priority and availability) | Official service tier documentation | Convey the differences between tiers as they are, and do not invent a higher guarantee |
| Rate limits (per-minute and per-day request and token limits) | Official rate limits documentation | Use peak-hour throughput promises only within these limits |
| Usage and cost data | Official usage and cost API | Use it as the primary data for cost reporting, and label it separately from estimates |
| Usage analytics | Claude Code analytics feature | Use it to show team-level usage quantitatively |

> ⚠️ **Trap**: Do not write specific figures that are not in the official documentation, such as "Anthropic guarantees 99.9% availability", into an SLA. Write only on the basis of the date you checked and the document, and leave anything that document does not guarantee as "needs verification".

### A Framework for Explaining Nondeterminism (General Practice)

The following is not official Anthropic guidance but a general framework widely used when explaining LLM-based systems to customers.

| What is being explained | Expression to avoid | Expression to use instead |
|---|---|---|
| Accuracy | "It is always accurate" | "N% accuracy on this evaluation set, with the remainder going through human review" |
| Response time | "It is processed instantly" | "X seconds on average, Y seconds at most (within rate limits)" |
| Failure handling | "It never fails" | "On failure there is a retry and escalation path" |

### Reporting by Stakeholder (General Practice)

- Show the same usage and cost data in different units for each role.

![One set of usage and cost data is translated into different metrics for engineering, finance, and business teams, and converges into a one-page summary for executives](/diagrams/en/ccar-p-w9-d3-prism-reports.svg)

| Stakeholder | Reporting unit | Data source |
|---|---|---|
| Engineering | Token usage, latency, error rate | Usage analytics |
| Finance | Monthly cost, actual vs forecast | Usage and cost API |
| Business unit | Processing-time reduction rate, throughput increase | Own measurement (compared with the pre-adoption baseline) |
| Executives | A one-page trend summary of the metrics above | Synthesis of the three above |

- In the scope agreement document, write both "the work covered in this phase" and "the work not covered". If you do not write down the scope, an expectation mismatch of "I thought this was covered too" arises later.

## Writing an ADR: Documenting Design Decisions and Trade-offs

### The Structure of an ADR

The template below adapts the general ADR format widely used in industry to Claude architecture decisions. To restate: it is not an official Anthropic template.

| Item | What it holds |
|---|---|
| Status | Proposed / Accepted / Superseded - if superseded, which ADR replaced it |
| Context | The situation and constraints that made this decision necessary |
| Alternatives considered | Two or more options that were considered |
| Decision | The chosen alternative and the key reason |
| Rejected alternatives and reasons | Why each alternative was not chosen, one line each |
| Consequences | The effects of this decision (what you gain and what you accept) |
| Risks and assumptions | The conditions under which this decision breaks, and signals that call for review |
| Open items | What could not yet be decided and is passed to the next decision |

### Example: Build Your Own MCP Server or Use an Off-the-Shelf One

> **ADR-012: Use a custom MCP server for the internal ticket system integration**
>
> - **Status**: Accepted
> - **Context**: The support team's agent needs to read and update the internal ticket system. There is no off-the-shelf connector, and the internal API is reachable only from the internal network.
> - **Alternatives considered**: (A) Build a custom MCP server that wraps the internal API. (B) Attach a custom tool to the agent that calls the internal API directly. (C) Postpone the integration and have people move things over manually.
> - **Decision**: (A) a custom MCP server.
> - **Rejected alternatives and reasons**: (B) is faster for this one task, but every time another agent or another framework reuses the same internal API, the call logic would have to be duplicated. (C) has the lowest cost, but the support team's size has already exceeded the limit of manual handling.
> - **Consequences**: The initial build cost is higher than (B), but other agents can later reuse the same MCP server. The server's authentication, auditing, and scope limits are managed in one place.
> - **Risks and assumptions**: If the internal API changes significantly, the server must change with it. Only internal network access is assumed for now, so if remote access becomes necessary, the authentication approach must be reviewed again.
> - **Open items**: The server hosting location (internal server vs managed hosting) will be decided in the next ADR.

> ⚠️ **Trap**: If you leave out "rejected alternatives and reasons" and write only the decision, months later you cannot answer "why didn't we use (B) back then?" and end up repeating the same discussion.

![An ADR leaves the reasons for rejected alternatives alongside the chosen one, and its status changes from proposed to accepted to superseded](/diagrams/en/ccar-p-w9-d4-adr-signpost.svg)

### When to Write an ADR

- Use it for decisions that are hard to reverse (they change an architectural premise) or that affect multiple teams.
- If you leave every small, easily reversible choice (a variable name, a log format) as an ADR, the documents multiply and end up unread.

## Lifecycle and Operational Handoff (Synthesis): From PoC to Production

### Evaluation-Based Release Flow (Officially Backed)

| Stage | Condition to advance | Means of verification |
|---|---|---|
| PoC | Only checks whether the concept works | Manual checks, a small evaluation set |
| Pilot | Exceeds the evaluation set bar, and real-user feedback is positive | Evaluation set + user feedback |
| Production | Maintains the pilot bar, and cost and latency stay within budget | Evaluation set + usage and cost data |

- When you change the model (a new version release, an announced deprecation), re-run the **same evaluation set** and compare scores with the previous model. If the score drops, postpone the promotion.
- Reflect deprecation dates in the calendar based on the official deprecation notice. If you start planning the replacement only after the notice appears, the transition period will be too short.

![A staircase of PoC, pilot, and production climbed on evaluation set criteria, the same evaluation set re-run when the model changes, and an operational handoff box holding status, risks, notices, and incident response](/diagrams/en/ccar-p-w9-d5-poc-to-prod-stairs.svg)

### What to Observe During Operation (Officially Backed)

- The Claude Code analytics feature and the usage and cost API show team-level usage and cost trends. Use this data as is in the "current status" section of the operational handoff package.
- Set up in advance the path that alerts when a threshold is crossed. If you only tally after the fact, you learn about problems late.

### Operational Handoff and Postmortems (General Practice - No Official Methodology)

> ⚠️ **Trap**: The items below are widely used as good operations practice, but they are not a framework Anthropic has set. Read them not as "you must do it this way" but as "many organizations do it this way".

| Handoff item | What it holds |
|---|---|
| Current status | Recent trends in usage, cost, and evaluation scores (based on official data) |
| Exit criteria history | What was used as the basis for judging each stage transition |
| Known risks | Problems not yet resolved, and signals to monitor |
| Change notification path | Who is told, and how, when the model or prompt changes |
| Incident response procedure | Who does what when an outage or error spike occurs, and how the post-incident analysis is recorded |

- A postmortem is a general incident analysis practice of recording an incident's cause, impact, and recurrence-prevention measures in a structured way. Anthropic has published post-incident analyses of its own service incidents, but the specific internal template of those write-ups has not been made public, so here we reference only the general skeleton of "cause - impact - recurrence prevention".

### Scenario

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

### 🧪 Hands-on

- Write one ADR, one runbook page, and three lines of SLA statements for one hypothetical service (write the formats yourself).
  - ADR: Take one decision made in the hypothetical service (for example, whether to build an MCP server yourself or use an off-the-shelf one, see P08) and write it in five boxes: context, alternatives considered, decision, reason, and consequences.
  - Runbook: Assume one common outage (for example, a sudden spike in model response latency) and write the metrics to check (see P16 and P19), the first response, and the escalation criteria.
  - Three lines of SLA statements: Following the "only verifiable facts" principle covered in this day, write only statements grounded in the Anthropic service tiers (P36) and rate limits (P35). Do not use words like "always" or "guarantee".
- As you write, remind yourself that all three are general practice, not official methodology. What you need: an editor. No secrets or paid assumptions.

## 📖 Glossary

- **SLA (service level agreement)** : An agreement that specifies the level of service a provider guarantees to a customer. Here it is used only within the range that official documentation guarantees.
- **Scope agreement document** : A document that specifies the work covered and not covered in this phase.
- **Success metric translation** : Expressing technical metrics (tokens, latency) as business metrics (cost, processing time).
- **Baseline** : The current processing time, quality, and cost figures before adoption. The reference point against which success is compared.
- **ADR (Architecture Decision Record)** : A document recording a design decision, its reasons, and the rejected alternatives. A general industry practice, not an official Anthropic format.
- **Rejected alternative** : An option that was considered but not chosen. Recording why it was not chosen is the core of an ADR.
- **Review signal** : A concrete condition that indicates the decision must be discussed again when its premises break.
- **Exit criteria** : Measurable conditions that must be met to move from one stage (PoC, pilot) to the next.
- **Operational handoff** : Conveying current status, risks, and procedures together when handing a running system to another owner or team.
- **Postmortem (post-incident analysis)** : A general incident analysis practice of recording an incident's cause, impact, and recurrence-prevention measures in a structured way.
- **Change notification path** : The procedure for telling affected people when the model or prompt changes.

## 📝 Practice Questions

**Question 1.** Before writing a specific figure such as "guarantees 99.9% availability" into an SLA statement, what is the first thing to do?

A) Check whether Anthropic's official documentation actually guarantees that figure
B) Write the figure the customer wants as is
C) Copy a competitor's SLA
D) Write only "we do our best" with no figure

**Answer: A**
Explanation: If you write a figure that official documentation does not guarantee into an SLA, it becomes a promise you cannot keep. Use figures only within the range confirmed by the official service tier and rate limits documentation.

---

**Question 2.** What is the most appropriate way to explain nondeterminism to non-technical stakeholders?

A) "It maintains N% accuracy on this evaluation set, and the remainder goes through human review"
B) Say only "it depends on the question" and move on
C) "The accuracy is unknown"
D) "The model always gives accurate answers"

**Answer: A**
Explanation: Rather than hiding nondeterminism or glossing over it vaguely, presenting the measured accuracy range together with a procedure (human review) that covers its limits builds trust.

---

**Question 3.** When reporting the same adoption results to the finance team and a business unit, how is it appropriate to translate them for each?

A) Show both only token usage
B) Translate into each one's own metric of interest, such as monthly cost for finance and processing-time reduction rate for the business unit
C) Have both see only the same one-page summary used for executive reporting
D) Do not share data and convey it only verbally

**Answer: B**
Explanation: Even the same usage and cost data interests each role differently, so reporting translated into a cost view for finance and a work-efficiency view for the business unit is what conveys meaning to each.

---

**Question 4.** What is the most common problem that arises when an ADR omits "rejected alternatives and reasons"?

A) The document gets shorter and easier to read
B) No problem arises
C) Decisions get made faster
D) The same discussion ("why didn't we use that alternative?") repeats months later

**Answer: D**
Explanation: If you write only the reason for the choice, you have no basis when you need to reconsider a rejected alternative, and you end up redoing a discussion already finished in the past from scratch.

---

**Question 5.** Which statement about the ADR format is correct?

A) It is a general documentation practice widely used in the software industry
B) It is a template Anthropic officially presents
C) It is a dedicated feature that applies only to Claude Code
D) It is generated automatically and cannot be edited by humans

**Answer: A**
Explanation: An ADR is not an official Anthropic deliverable but a general documentation practice used across software architecture.

---

**Question 6.** Which of the following is the decision most worth recording as an ADR?

A) What menu to test with at lunch today
B) What to name a variable
C) Whether to build a custom MCP server for an internal system integration or use an off-the-shelf tool
D) What text color to use for log output

**Answer: C**
Explanation: An ADR is for decisions that are hard to reverse or that affect multiple teams and systems. Recording easily reversible choices such as variable names or colors as ADRs only adds documents.

---

**Question 7.** What is the most appropriate criterion for moving from PoC to pilot and from pilot to production?

A) The personal satisfaction of the person in charge
B) Whether a competitor has released a similar feature
C) The time elapsed since the project start date
D) Measurable exit criteria such as passing the evaluation set

**Answer: D**
Explanation: Stage transitions should be judged on measurable criteria such as evaluation set scores, so that the basis for moving to the next stage is clear.

---

**Question 8.** When a notice appears that a model is scheduled for deprecation, what should you do first?

A) Ignore the notice and keep using the existing model
B) Take no action and only tell the operations team verbally
C) Make a replacement plan and reflect the deprecation schedule in the operations calendar
D) Start responding after the deprecation date has passed

**Answer: C**
Explanation: When a deprecation notice appears, you should immediately make a replacement plan and put it on the schedule, to buy the time needed for the transition.

---

**Question 9.** Between a "postmortem template" and "current usage and cost trends" in an operational handoff document, which can be grounded in official data?

A) Only the postmortem template has official backing
B) Current usage and cost trends can be grounded in official usage and cost data, while the specific postmortem template is general practice
C) Both have official backing
D) Neither has official backing

**Answer: B**
Explanation: Usage and cost data is official data that Anthropic provides, but the template in which to write a postmortem is not set by Anthropic and follows general incident analysis practice.
