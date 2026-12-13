# Day 5 - Pilots, Adoption Planning, and the Customer Recommendation

## 📌 Key Takeaways

**Designing a Pilot and Establishing a Baseline**

- Same structure as yesterday (F53): **the basic principles of evaluation and measurement, and how to check usage data,** are backed by official documentation, but **the procedure for designing a pilot (scope, duration, participants, exit conditions) has no official source.**
- Write confidently only the parts with official grounding, and clearly mark the pilot design framework as **general adoption practice**.
- A **baseline** records the "current state before adoption" as numbers — without a baseline you cannot prove the claim "it got better after adoption."
- Do **not** build a new evaluation set for the pilot — reuse or extend the evaluation set covered earlier (the D3 block).
- A pilot is not "try it small and be done" but **an experiment whose end conditions (exit criteria) are set in advance.**

**Adoption Planning and Consolidating Open Risks**

- This day also has two layers: **the open risk items themselves (permissions, sandbox, injection, cost limits) and their controls** are backed by official documentation, but **the methodology for designing a phased rollout and a user feedback channel** has no official source.
- The risk list is an **input** to hand over to security review — this book does not do the security review itself.
- All four core risks were covered once in the previous block (D1, agent architecture): permission scope, sandbox, prompt injection, and runaway cost. Here they are regrouped as a **pre-adoption checklist**.
- Distinguish that permission/approval policy and cost caps are different controls for different risks.
- The concrete design of a phased rollout (for example, what percentage to expand by each step) is an area where the methodology is withheld, so it is covered only at the level of the principle of "why expand in phases."

**Scenario Synthesis: Writing a Customer Recommendation**

- This is the day to gather the four pieces covered this week (F52~F55) — deployment path and data residency, fit assessment, pilot and baseline, and open risks — into **a single recommendation document**.
- The recommendation has four sections: **fit assessment → success criteria → path and rationale → open risks**.
- Remember that for F53~F55 this week, the methodology parts were presented **as general practice, without an official source** — when writing the recommendation, the honest way is to mark "this part is based on general practice" separately.
- Attach a **supporting document** to each claim in the recommendation. Mark a claim with no grounding as "needs verification" and don't assert it.
- A recommendation doesn't end as a "report" — at the end, turn it into **an evaluable question** (how will you later check whether this recommendation was right?).

## Designing a Pilot and Establishing a Baseline

### Establishing the Baseline (Official Grounding: Usage Analytics)

- Three things to measure before adoption.

| Item | What to measure now |
|---|---|
| Processing time | The current time it takes a person to handle the same task |
| Quality | Measurable indicators such as the current method's error rate and satisfaction |
| Cost | The cost of the current method (human working time, existing tool costs, and so on) |

- Only by comparing post-adoption figures with this baseline can you say "did it really get better?" If you look only at post-adoption figures without a baseline, there is nothing to compare against, so even good-looking numbers can't be judged.
- Post-adoption measurement is checked with the official **usage and cost observation tools** — do not estimate the figures.

> ⚠️ **Trap**: Do not decide on a wider rollout based only on a feeling that "the pilot went well." Without **numbers** compared against the baseline, "went well" is just a subjective impression.

### Pilot Design Framework (General Practice — No Official Source)

> The four rows below are not in official materials; they are a summary of general pilot design practice.

| Item | Content |
|---|---|
| Scope | Limit it to some teams or tasks rather than everyone |
| Duration | Set clear start and end dates (or end conditions) |
| Participants | Include a few people who actually do that work — managers alone make it hard to get realistic feedback |
| Exit conditions (exit criteria) | Decide before starting: "if this condition is met, we expand" and "if this condition is met, we stop" |

- Exit conditions are followed better when written as **conditions** rather than dates (for example, "stop if the error rate is higher than the baseline"). The same principle recurs in the later part of this book (Professional).

![A flow in which a baseline is recorded before adoption, a pilot runs on a limited scope and is compared using the same yardstick, and exit criteria for expanding or stopping are set in advance.](/diagrams/en/ccar-f-w11-d3-baseline-pilot.svg)

### Reuse the Evaluation Set

- Don't spend time building a new evaluation set. Take the "evaluation set built from representative and edge cases" covered in the D3 block and use it as is as the pilot's measurement tool.
- **Add** any new failure cases found during the pilot to that evaluation set — so the same failure isn't missed again in the next pilot or the wider rollout.

## Adoption Planning and Consolidating Open Risks

### Four Open Risks and Their Controls (Official Grounding Exists)

![Pairs four risks — excessive permissions, untrusted input, prompt injection, and runaway cost — with controls: least privilege, sandbox, input trust boundary, and spending cap](/diagrams/en/ccar-f-w11-risk-controls.svg)

| Risk | Control | Where it was covered before |
|---|---|---|
| Permissions are broader than necessary | Least privilege — allow only the tools and scope that are truly needed | D1 (agent safety) |
| It reads untrusted input (web, files) | Sandbox — isolate the execution environment to limit the blast radius | D1 (agent safety) |
| Hidden instructions in tool results (prompt injection) | Treat tool results as untrusted input + approval before sensitive actions | D1 (agent safety) |
| Cost runs away from repeated or unlimited calls | Spending cap + usage monitoring | D2 (non-interactive execution and cost operations) |

- These four are not "new concepts" but **controls you have already learned, regrouped as a pre-adoption checklist**. If a term is unfamiliar, review the corresponding D1 and D2 days first.

### Permission/Approval Policy and Cost Caps Are Different Problems

> ⚠️ **Trap**: The idea that "if a cost cap is in place, the permission problem is solved too" is wrong. A cost cap limits **how much is spent**, while permission/approval policy limits **what can be done**. You need both, and neither replaces the other.

- When handing over to security review, write these two separately. Distinguish "Permissions: which tools were allowed, to what scope" from "Cost: what cap was set and what happens when it is exceeded."

### Phased Rollout and Feedback Channel (General Practice — No Official Source)

> The principles below are not in official materials; they are a summary of general adoption practice. This book does not set specific percentages or schedules.

- Only the principle is covered: rather than opening to all users at once, **widen the scope gradually** so problems are found early.
- Decide in advance the **channel** through which user feedback arrives (where to report) — without a channel, problems go unreported even when they are noticed.
- What to look at in each phase before moving to the next applies the same way of thinking as Day 3's exit criteria (condition-based, not schedule-based).

## Scenario Synthesis: Writing a Customer Recommendation

### The Four Sections of a Recommendation

![Four sections — fit assessment, success criteria, path and rationale, and open risks — connect in order to form a single recommendation](/diagrams/en/ccar-f-w11-recommendation-structure.svg)

| Section | Where it came from this week | Note when writing |
|---|---|---|
| Fit assessment | F53 (use-case fit) | State that the screening procedure is general practice |
| Success criteria | F53 (success criteria and non-goals) | Write them as numbers and include non-goals |
| Path and rationale | F51 (deployment path), F52 (data residency, gateway) | Write data residency and retention together with the date you checked the official documentation on the spot |
| Open risks | F55 (open risks and controls) | Pair each risk with a control. State that it is an input for security review to pick up |

- The pilot and baseline (F54) are not a section of the recommendation itself, but they enter as one paragraph inside the "path and rationale" or "success criteria" section: "we will establish the pre-adoption baseline this way."

### Practicing with a Hypothetical Customer Scenario

- Pick one hypothetical customer (of your own invention) and write a draft recommendation using the template below.

| Item | What to fill in |
|---|---|
| Task | What they want to do (for example, first-pass triage of support inquiries) |
| Fit | Which one applies — single call / workflow / agent / no LLM needed — and what is the basis |
| Success criteria and non-goals | Criteria written as numbers, and the failures that will never be allowed |
| Path and rationale | The deployment path, and the results of checking data residency and retention (including the date checked) |
| Open risks | The applicable items among permissions, sandbox, injection, and cost, with their controls |

> ⚠️ **Trap**: Even if you write each of the four sections well, if the sections **contradict** one another the whole recommendation collapses. For example, if you wrote "data must not leave the country" (as a requirement), you must not recommend, in the "path and rationale" section, a deployment path with no residency guarantee. After filling in all sections, read through once more to check there are no conflicting parts.

### 🧪 Hands-on

- Pick one hypothetical customer (written by yourself). Do not use a real company name or data.
- Fill in the five items of the "Practicing with a Hypothetical Customer Scenario" table above on **a single sheet (about one A4 page)**.
- At the end, check once more that the four sections — fit, success criteria, path and rationale, and open risks — do not contradict one another.
- No account or API key is needed. This is a hands-on exercise that ends with writing a document.

## 📖 Glossary

- **Baseline** : the current state before adoption (processing time, quality, cost) recorded as numbers. It becomes the reference for comparing the effect after adoption.
- **Pilot** : a limited trial run on a subset of scope before full deployment.
- **Exit criteria** : pre-set conditions that decide whether to expand or stop the pilot.
- **Open risk** : a risk item that remains unresolved and must be handed over to security review.
- **Least privilege** : the principle of granting permissions only up to the tools and scope that are truly necessary.
- **Spending cap** : a limit set in advance so that cost does not exceed a certain level.
- **Phased rollout** : a deployment approach that widens scope gradually instead of opening to all users at once.
- **Recommendation** : a document presented to the customer that gathers the fit assessment, success criteria, path and rationale, and open risks into one.
- **Supporting document** : the official document, checked on the spot, that backs each claim in the recommendation.
- **Needs-verification mark** : a mark attached to a claim for which no grounding was found, showing that it was not asserted.

## 📝 Practice Questions

**Question 1.** Which part of this day can clearly be said to have "official grounding"?

A) The baseline concept of measuring processing time, quality, and cost before adoption, and checking usage with official tools  
B) How to set a pilot's exit criteria  
C) The procedure for setting a pilot's scope, duration, and participants  
D) The exact number of weeks a pilot should run  

**Answer: A**  
Explanation: Recording a baseline as numbers and checking it with official usage and cost observation tools is grounded in the evaluation principles and usage analytics documentation. In contrast, the design framework itself — a pilot's scope, duration, participants, and exit criteria — is general practice with no official source.

---

**Question 2.** What is absolutely necessary to support the claim that "the pilot went well"?

A) The fact that the pilot ran for a long time  
B) The fact that competitors use similar tools  
C) Participants' positive feelings alone are enough  
D) Concrete figures compared against the pre-adoption baseline  

**Answer: D**  
Explanation: Without a baseline you cannot prove the claim "it got better." You can speak of an effect only by comparing pre-adoption and post-adoption figures on the same basis.

---

**Question 3.** What is the most appropriate way to build a pilot's evaluation set?

A) Judge by feel, with no evaluation set  
B) Build it completely from scratch for every pilot  
C) Reuse the existing evaluation set and add newly discovered failure cases  
D) Build a separate evaluation set for each participant  

**Answer: C**  
Explanation: An evaluation set is not built anew; the existing one is reused, and new failure cases found during the pilot are added so the same failure isn't missed next time.

---

**Question 4.** Which best describes the relationship between a cost cap and permission/approval policy?

A) Setting a cost cap automatically solves the permission problem too  
B) They are separate controls that guard against different risks (how much is spent vs. what can be done)  
C) With permission/approval policy alone, a cost cap is unnecessary  
D) Both guard against the same risk, so applying only one is enough  

**Answer: B**  
Explanation: A cost cap limits usage and spending, while permission/approval policy limits the range of actions that can be performed. They are different controls for different risks, and neither replaces the other.

---

**Question 5.** What is the most appropriate control for the risk of "hidden instructions in tool results"?

A) Treat tool results as untrusted input and add an approval step before sensitive actions  
B) Raise the spending cap  
C) Turn off the sandbox  
D) Allow broader permissions  

**Answer: A**  
Explanation: This is the prompt injection risk, and the control is to treat tool results as untrusted input and put an approval step before sensitive actions. Widening permissions or turning off the sandbox actually increases the risk.

---

**Question 6.** In a phased rollout, which is the better way to decide whether to move to the next phase?

A) A feedback channel is not needed  
B) Move on unconditionally when a pre-set date arrives  
C) Always deploy to everyone at once, regardless of the number of participants  
D) Move on when a pre-set condition (for example, the error rate stays at or below the threshold) is met  

**Answer: D**  
Explanation: Condition-based decisions (the same way of thinking as Day 3's exit criteria) are actually followed better than decisions based on schedule alone. Without a feedback channel, problems go unreported even when they are found.

---

**Question 7.** A financial customer with strict data residency requirements is considering adopting Claude for support-inquiry triage. Currently people handle 2,000 cases a month at 6 minutes each. Constraints: (1) Requests and responses must not be processed outside a specific country. (2) The security team is concerned about prompt injection risk when the agent reads external web search results. What is the investigation you should do **first** in order to write the "path and rationale" section of the recommendation?

A) Open the official data residency documentation and check whether that country is among the supported regions and the scope of application (whole account / per plan)  
B) Decide the gateway product name first and sign a contract  
C) Skip the prompt injection risk and don't cover it in this recommendation  
D) Start the pilot first without setting success criteria  

**Answer: A**  
Explanation: Constraint (1) (no processing outside the country) is the core question for the "path and rationale" section. Checking the supported regions and scope of application in the official data residency documentation comes first. Signing a gateway contract first (B) cannot come before checking the residency requirement, prompt injection (C) is an item that must be covered in the "open risks" section, and starting a pilot without success criteria (D) makes it impossible to prove an effect without a baseline.
