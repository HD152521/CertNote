# Day 4 - Adoption Planning and Consolidating Open Risks

## 📌 Key Takeaways

- This day also has two layers: **the open risk items themselves (permissions, sandbox, injection, cost limits) and their controls** are backed by official documentation, but **the methodology for designing a phased rollout and a user feedback channel** has no official source.
- The risk list is an **input** to hand over to security review — this book does not do the security review itself.
- All four core risks were covered once in the previous block (D1, agent architecture): permission scope, sandbox, prompt injection, and runaway cost. Here they are regrouped as a **pre-adoption checklist**.
- Distinguish that permission/approval policy and cost caps are different controls for different risks.
- The concrete design of a phased rollout (for example, what percentage to expand by each step) is an area where the methodology is withheld, so it is covered only at the level of the principle of "why expand in phases."

## Four Open Risks and Their Controls (Official Grounding Exists)

![Pairs four risks — excessive permissions, untrusted input, prompt injection, and runaway cost — with controls: least privilege, sandbox, input trust boundary, and spending cap](/diagrams/en/ccar-f-w11-risk-controls.svg)

| Risk | Control | Where it was covered before |
|---|---|---|
| Permissions are broader than necessary | Least privilege — allow only the tools and scope that are truly needed | D1 (agent safety) |
| It reads untrusted input (web, files) | Sandbox — isolate the execution environment to limit the blast radius | D1 (agent safety) |
| Hidden instructions in tool results (prompt injection) | Treat tool results as untrusted input + approval before sensitive actions | D1 (agent safety) |
| Cost runs away from repeated or unlimited calls | Spending cap + usage monitoring | D2 (non-interactive execution and cost operations) |

- These four are not "new concepts" but **controls you have already learned, regrouped as a pre-adoption checklist**. If a term is unfamiliar, review the corresponding D1 and D2 days first.

## Permission/Approval Policy and Cost Caps Are Different Problems

> ⚠️ **Trap**: The idea that "if a cost cap is in place, the permission problem is solved too" is wrong. A cost cap limits **how much is spent**, while permission/approval policy limits **what can be done**. You need both, and neither replaces the other.

- When handing over to security review, write these two separately. Distinguish "Permissions: which tools were allowed, to what scope" from "Cost: what cap was set and what happens when it is exceeded."

## Phased Rollout and Feedback Channel (General Practice — No Official Source)

> The principles below are not in official materials; they are a summary of general adoption practice. This book does not set specific percentages or schedules.

- Only the principle is covered: rather than opening to all users at once, **widen the scope gradually** so problems are found early.
- Decide in advance the **channel** through which user feedback arrives (where to report) — without a channel, problems go unreported even when they are noticed.
- What to look at in each phase before moving to the next applies the same way of thinking as Day 3's exit criteria (condition-based, not schedule-based).

## 📖 Glossary

- **Open risk** : a risk item that remains unresolved and must be handed over to security review.
- **Least privilege** : the principle of granting permissions only up to the tools and scope that are truly necessary.
- **Spending cap** : a limit set in advance so that cost does not exceed a certain level.
- **Phased rollout** : a deployment approach that widens scope gradually instead of opening to all users at once.

## 📝 Practice Questions

**Question 1.** Which best describes the relationship between a cost cap and permission/approval policy?

A) Setting a cost cap automatically solves the permission problem too  
B) They are separate controls that guard against different risks (how much is spent vs. what can be done)  
C) With permission/approval policy alone, a cost cap is unnecessary  
D) Both guard against the same risk, so applying only one is enough  

**Answer: B**  
Explanation: A cost cap limits usage and spending, while permission/approval policy limits the range of actions that can be performed. They are different controls for different risks, and neither replaces the other.

---

**Question 2.** What is the most appropriate control for the risk of "hidden instructions in tool results"?

A) Treat tool results as untrusted input and add an approval step before sensitive actions  
B) Raise the spending cap  
C) Turn off the sandbox  
D) Allow broader permissions  

**Answer: A**  
Explanation: This is the prompt injection risk, and the control is to treat tool results as untrusted input and put an approval step before sensitive actions. Widening permissions or turning off the sandbox actually increases the risk.

---

**Question 3.** In a phased rollout, which is the better way to decide whether to move to the next phase?

A) A feedback channel is not needed  
B) Move on unconditionally when a pre-set date arrives  
C) Always deploy to everyone at once, regardless of the number of participants  
D) Move on when a pre-set condition (for example, the error rate stays at or below the threshold) is met  

**Answer: D**  
Explanation: Condition-based decisions (the same way of thinking as Day 3's exit criteria) are actually followed better than decisions based on schedule alone. Without a feedback channel, problems go unreported even when they are found.
