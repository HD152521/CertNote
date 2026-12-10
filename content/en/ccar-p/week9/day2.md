# Day 2 - Synthesis Scenario: Adopting Agents in a Development Organization

## 📌 Key Takeaways

- An adoption plan in the DEV domain must tie three threads, rollout stages, security and approval policy, and cost metrics, into **one plan**. If you handle only one and defer the rest to "later", then even when the pilot ends you have no basis for deciding whether to expand company-wide.
- For organizations with regulatory or security requirements, audit logs and approval policy are not "nice to have" but **constraints that must be settled in advance**.
- A cost cap works only when designed not as after-the-fact tallying but as an **operational metric that alerts when exceeded**.
- Agree on success criteria as measurable numbers **before** starting the rollout, so that when the pilot ends you can decide "expand or not" on evidence rather than subjective impression.

## Tying the Four Elements into One Plan

Combine the pieces covered separately on the earlier days this week (P37, P12, P36) into a single adoption plan table.

| Element | What must be settled | When it is settled |
|---|---|---|
| Rollout stages | Pilot scope (people and tasks), expansion conditions | Before starting |
| Audit and permission policy | Which actions are logged, which tools require approval | Before starting |
| Cost metrics | Cap value, alert path when exceeded | Before starting, keep observing during operation |
| Success criteria | Measurable metrics (processing time, error rate, and so on) and thresholds | Before starting |

> ⚠️ **Trap**: If you defer even one of the four elements with "let's decide while rolling out", that element goes into operation effectively uncontrolled. In particular, setting success criteria afterward means fitting the criteria to the results.

![Rollout stages, audit policy, cost metrics, and success criteria are settled before the start line, and after the start the expansion decision is made on the pre-set numbers](/diagrams/en/ccar-p-w9-d2-before-start-line.svg)

## Scenario

The platform team at a financial services company wants to adopt a Claude Code-based agent for its payment dispute handling team (50 people). Until now, staff have handled disputes by manually digging through logs and transaction records.

**Constraints**
1. Under regulation, every action of the agent must be left in an audit log.
2. A tool that accesses customers' sensitive financial information must not run without prior approval.
3. A cost cap is set for the pilot period, and the team must be alerted automatically as usage nears the cap.
4. A decision on company-wide expansion must be made within 6 months, so measurable success criteria must be set before adoption.

**Question**: Which adoption plan best satisfies all four constraints?

A) Let every tool run automatically without approval, and review only the logs afterward if a problem occurs
B) Fully enable audit logs, configure tools that access financial information to require approval, set up cost usage alerts, and agree before the pilot on measurable success criteria such as processing-time reduction rate and error rate
C) Set only a cost cap alert, and decide audit, approval, and success criteria while running the pilot
D) Apply only audit logs and approval policy, and have the responsible executive judge success criteria from their impressions after the pilot ends

**Answer: B**
Explanation: B satisfies all four constraints before the start: fully enabled audit logs (constraint 1), prior approval for tools that access financial information (constraint 2), a cost alert path (constraint 3), and measurable, pre-agreed success criteria (constraint 4). A has no prior approval and violates constraint 2. C defers audit, approval, and success criteria all to later, violating constraints 1, 2, and 4. D leaves success criteria to subjective judgment afterward, so it does not meet constraint 4's "measurable, pre-set criteria".

## 📖 Glossary

- **Adoption plan** : A document that ties together rollout stages, security and approval policy, cost metrics, and success criteria.
- **Expansion condition** : A condition that must be met to move from a pilot to company-wide application.
- **Success criteria** : Judgment criteria set before adoption, expressed as measurable numbers and thresholds.

## 📝 Practice Questions

**Question 1.** In an agent adoption plan, what is the biggest problem that arises if you set success criteria after the pilot ends?

A) Costs inevitably increase
B) Audit logs are deleted automatically
C) You end up fitting the criteria to the results, making it hard to decide on expansion based on evidence
D) The approval policy becomes invalid

**Answer: C**
Explanation: If you set success criteria afterward, you set them to match results that have already come out, so you cannot objectively judge whether the pilot actually succeeded.

---

**Question 2.** When a regulated industry has a constraint that every agent action must be left in an audit log, what is the most appropriate handling?

A) Omit logs for unimportant actions
B) Turn on log collection after the rollout, when needed
C) Turn on audit logs only when the security team requests it
D) Fully enable audit logs before the rollout starts

**Answer: D**
Explanation: If the regulatory requirement demands "every action", it must be fully enabled before the start. Turning on only part of it, or turning it on afterward, does not meet the requirement.
