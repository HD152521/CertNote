# Day 3 - Setting Expectations and SLAs, and Reporting Value

## 📌 Key Takeaways

- The **methodology itself is not officially prescribed by Anthropic** for explaining nondeterminism to non-technical stakeholders and translating success criteria into business metrics. The framework below is general expectation-management practice.
- What Anthropic officially provides are facts about "what you can promise" (service tiers, rate limits, usage and cost data). Write SLA statements on top of these facts, and do not promise anything that is not in the facts.
- Nondeterminism is not hidden but **presented as a range**. Not "always accurate" but "maintains N% accuracy on this evaluation set".
- Reporting by stakeholder is the work of translating the same metrics into different languages. Show engineers tokens and latency, and show executives processing-time reduction and cost savings.

## What You Can Verify Officially

There is a temptation to write an SLA "with confidence", but what you can actually promise is limited to the facts Anthropic has published below.

| What to verify | Where to verify it | Caution when using it in an SLA |
|---|---|---|
| Service tiers (differences in priority and availability) | Official service tier documentation | Convey the differences between tiers as they are, and do not invent a higher guarantee |
| Rate limits (per-minute and per-day request and token limits) | Official rate limits documentation | Use peak-hour throughput promises only within these limits |
| Usage and cost data | Official usage and cost API | Use it as the primary data for cost reporting, and label it separately from estimates |
| Usage analytics | Claude Code analytics feature | Use it to show team-level usage quantitatively |

> ⚠️ **Trap**: Do not write specific figures that are not in the official documentation, such as "Anthropic guarantees 99.9% availability", into an SLA. Write only on the basis of the date you checked and the document, and leave anything that document does not guarantee as "needs verification".

## A Framework for Explaining Nondeterminism (General Practice)

The following is not official Anthropic guidance but a general framework widely used when explaining LLM-based systems to customers.

| What is being explained | Expression to avoid | Expression to use instead |
|---|---|---|
| Accuracy | "It is always accurate" | "N% accuracy on this evaluation set, with the remainder going through human review" |
| Response time | "It is processed instantly" | "X seconds on average, Y seconds at most (within rate limits)" |
| Failure handling | "It never fails" | "On failure there is a retry and escalation path" |

## Reporting by Stakeholder (General Practice)

- Show the same usage and cost data in different units for each role.

![One set of usage and cost data is translated into different metrics for engineering, finance, and business teams, and converges into a one-page summary for executives](/diagrams/en/ccar-p-w9-d3-prism-reports.svg)

| Stakeholder | Reporting unit | Data source |
|---|---|---|
| Engineering | Token usage, latency, error rate | Usage analytics |
| Finance | Monthly cost, actual vs forecast | Usage and cost API |
| Business unit | Processing-time reduction rate, throughput increase | Own measurement (compared with the pre-adoption baseline) |
| Executives | A one-page trend summary of the metrics above | Synthesis of the three above |

- In the scope agreement document, write both "the work covered in this phase" and "the work not covered". If you do not write down the scope, an expectation mismatch of "I thought this was covered too" arises later.

## 📖 Glossary

- **SLA (service level agreement)** : An agreement that specifies the level of service a provider guarantees to a customer. Here it is used only within the range that official documentation guarantees.
- **Scope agreement document** : A document that specifies the work covered and not covered in this phase.
- **Success metric translation** : Expressing technical metrics (tokens, latency) as business metrics (cost, processing time).
- **Baseline** : The current processing time, quality, and cost figures before adoption. The reference point against which success is compared.

## 📝 Practice Questions

**Question 1.** Before writing a specific figure such as "guarantees 99.9% availability" into an SLA statement, what is the first thing to do?

A) Write the figure the customer wants as is
B) Check whether Anthropic's official documentation actually guarantees that figure
C) Copy a competitor's SLA
D) Write only "we do our best" with no figure

**Answer: B**
Explanation: If you write a figure that official documentation does not guarantee into an SLA, it becomes a promise you cannot keep. Use figures only within the range confirmed by the official service tier and rate limits documentation.

---

**Question 2.** What is the most appropriate way to explain nondeterminism to non-technical stakeholders?

A) "The model always gives accurate answers"
B) "It maintains N% accuracy on this evaluation set, and the remainder goes through human review"
C) "The accuracy is unknown"
D) Say only "it depends on the question" and move on

**Answer: B**
Explanation: Rather than hiding nondeterminism or glossing over it vaguely, presenting the measured accuracy range together with a procedure (human review) that covers its limits builds trust.

---

**Question 3.** When reporting the same adoption results to the finance team and a business unit, how is it appropriate to translate them for each?

A) Show both only token usage
B) Translate into each one's own metric of interest, such as monthly cost for finance and processing-time reduction rate for the business unit
C) Have both see only the same one-page summary used for executive reporting
D) Do not share data and convey it only verbally

**Answer: B**
Explanation: Even the same usage and cost data interests each role differently, so reporting translated into a cost view for finance and a work-efficiency view for the business unit is what conveys meaning to each.
