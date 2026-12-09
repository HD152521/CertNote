# Day 4 - Scenario Capstone: Model, Prompt, and Context Design

## 📌 Key Takeaways

- This is the capstone day for this week (the MPC domain) - you judge **model selection (P03), version management (P32), prompt assets (P51), context and caching (P52), and feature selection (P53)** together in one scenario.
- What both real work and the exam demand is not "do you know the individual features" but the ability to pick out **which design satisfies everything when several constraints apply at once**.
- A design always writes down **the basis for the choice + the documents to check** - "we chose this combination" alone is not a testable design.
- The practice question below is a scenario where four constraints (latency, cost, accuracy, scale) apply at once. Only one of the options satisfies all four constraints.

## Integrated Design Checklist

- When writing a real design document, organize it by filling in the five boxes below (this practice question is verified with the same frame).

| Box | What to fill in |
|---|---|
| Model selection | The family that fits the quality, latency, and cost requirements, and whether to route (separating easy and hard requests) |
| Prompt composition | How far to share fixed instructions and examples, and what is subject to version control |
| Feature selection | Which of extended thinking, structured output, and tool use this task needs, and the conditions for turning them on |
| Context and caching | Placement of fixed and variable parts, and the choice among compaction, editing, and memory that fits the scale |
| Documents to check | Which documents to use for the parts that change, such as numbers and combination constraints, and when to re-check them |

> ⚠️ **Trap**: If you solve the constraints one at a time, they conflict - turning off all features to save cost breaks the accuracy constraint, and always turning on all features to raise accuracy breaks the cost and latency constraints. You must find a combination that satisfies the four constraints **at the same time**.

![Turning all features off breaks accuracy, turning all on breaks cost and latency, and only turning them on where needed keeps every gauge normal](/diagrams/en/ccar-p-w3-d4-constraints-gauges.svg)

## 📖 Glossary

- **Integrated design** : The work of weaving model, prompt, feature, and context choices into one consistent design that satisfies several constraints at once.
- **Simultaneous constraint satisfaction** : A state where each choice in the design conflicts not only with no individual constraint but also with no other constraint.
- **Basis for the choice** : A sentence explaining why that combination was chosen and which constraints it is meant to satisfy.

## 📝 Practice Questions

**Question 1.** An insurance company is building an internal agent that helps handle customer inquiries. In the pilot, there are on average 2,000 consultation sessions per day, with an average of 18 turns per session, and during the Monday morning peak, traffic is 3 times the usual. When quoting insurance policy clauses, a downstream system automatically verifies the clause number and clause text.

All four of the following constraints must be satisfied.
1. The synchronous response the user waits on must keep perceived latency low.
2. The average cost per session must not increase significantly compared with the pilot.
3. Policy clause quotations must be returned in set fields (clause number, clause text) so that the downstream system can verify them automatically.
4. The cache hit rate must not drop even during the peak (reuse of shared instructions and tool definitions must hold up even when concurrent sessions surge).

Which of the following is a design that satisfies all four constraints? (Choose 1)

A) Use only the cheapest model, always turn on extended thinking for every request, and do not use caching  
B) Place the shared instructions and tool definitions (such as a policy lookup tool) at the front of the prompt as a fixed cache prefix, apply a structured output schema to clause quotations, turn on extended thinking selectively only for the few cases that need complex multi-step judgment, and put each session's conversation history (the variable part) at the back and compact it periodically when it grows long  
C) Turn on extended thinking and structured output by default for every request, and exclude the cache hit rate from consideration  
D) To save cost, accept clause quotations as free text and extract the fields by regex parsing in the downstream system  

**Answer: B**  
Explanation: B satisfies all four constraints. Placing the shared instructions and tool definitions in the fixed front part lets the cache prefix be reused even during the peak, which satisfies constraint 4, and the reduced latency and cost burden also help constraints 1 and 2. Turning on extended thinking selectively only for a few cases pays the cost and latency price only where accuracy is needed, keeping constraints 1 and 2. Using a structured output schema for clause quotations directly satisfies constraint 3.
A turns on extended thinking for every request and breaks constraints 1 and 2 (latency and cost), and by not using caching it also breaks constraint 4.
C always turns on both features for every request and breaks constraints 1 and 2, and by not considering the cache hit rate it breaks constraint 4.
D accepts clause quotations as free text, which makes the downstream automatic verification unstable and so breaks constraint 3 (regex parsing is not a format guarantee).
