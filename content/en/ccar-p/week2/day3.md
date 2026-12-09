# Day 3 - Integrated Scenario: Designing Customer Support Automation (SOL Capstone)

## 📌 Key Takeaways

- Today introduces no new concepts. It is an integrated exercise that ties what you have learned so far into one flow: **requirements → architecture → controls → operations**.
- Classify requirements with the five-area map (Day 1-1), and choose the fitting architecture from workflow and multi-agent patterns (P46, P47).
- Every architecture choice must be written together with its **alternatives and trade-offs** (the P48 method), so that why you picked that structure can be traced.
- Controls (permissions, approvals, cost caps) and operations (monitoring, incident response) belong **in the same document from the start**, not as a back-end afterthought of the design.
- The whole design must end in a **testable form** - turn assumptions into numbers and criteria (same method as P05).

## The Four Stages of an Integrated Design

| Stage | What you do | Days referenced |
|---|---|---|
| 1. Requirements | Classify functional and non-functional requirements with the five-area map, and collect stakeholder questions | Day 1 (P01) |
| 2. Architecture | Split steps and decision points, then choose among a single call, a workflow, or an agent. Add a multi-agent pattern if needed | P46, P47 |
| 3. Controls | Set permission and approval points, the human-intervention path on failure, and cost caps | See Foundations F39 and F42 |
| 4. Operations | Set monitoring metrics, the incident-response path, and the hosting and session structure | P11 (a day before today) |

- If you write the four stages in order in one document, later you can trace "why this structure was chosen" back to the requirements, not just the architecture stage.

![Four pages - requirements, architecture, controls, and operations - link into one document, and the reason for an architecture choice is traced back to the requirements](/diagrams/en/ccar-p-w2-d3-design-doc-trace.svg)

## Applying the Four Stages to a Scenario

**Situation**: A company builds a system that automatically receives customer inquiries (refunds, shipping, technical support), gives a first answer, and hands the case to a human agent if it is not resolved. About 2,000 inquiries come in per day.

**Constraints**:
1. Inquiries about payments and refunds **must be approved by a human agent** before a refund is actually executed - the automation must not confirm a payment by itself.
2. Under the contract, customer data must not leave a specific region.
3. The average time to a response must be within 10 seconds - if it is too slow, customers leave.
4. A monthly budget is set, so even if inquiries grow, the per-request cost must not exceed the budget cap.
5. The operations team must be able to check afterward "why the automatic response answered that way."

| Stage | Application to this scenario | Which constraints it satisfies |
|---|---|---|
| Requirements | Functional: inquiry classification, first response, handoff to an agent. Non-functional: region restriction, response time, cost cap, traceability | States constraints 2-5 as non-functional requirements |
| Architecture | Classification is a single call, the first response is a workflow (search → response generation), and refund approval is split out as a human-intervention point | Constraint 1 (payments need human approval) |
| Controls | An agent-approval gate right before a refund is executed, and confirming a deployment location that meets the region restriction | Constraints 1 and 2 |
| Operations | Keep the classification basis and search results in the request-response log for after-the-fact tracing, and monitor per-request cost with an alert near the cap | Constraints 4 and 5 |

> ⚠️ **Trap**: If you use "responses must be fast" (constraint 3) as the reason to automate past the refund approval step, you break constraint 1. The speed constraint applies to the **first response**; for actions that are hard to reverse, such as confirming a payment, the approval path takes priority over speed. When constraints seem to conflict, set priority by "which constraint prevents the outcome that is harder to undo."

## 📖 Glossary

- **Integrated design flow** : A design method that weaves requirements → architecture → controls → operations into one document in order. It lets you trace back to earlier stages, not just look at the later ones.
- **Approval gate** : A point that forces human approval right before an action that is hard to reverse (payment, deletion, etc.).
- **Per-request cost** : The average cost of handling one request. Manage it so that this value does not exceed the cap even when inquiry volume grows.

## 📝 Practice Questions

**Question 1.** A company builds a system that automatically receives customer inquiries (refunds, shipping, technical support), gives a first answer, and hands the case to a human agent if it is not resolved. About 2,000 inquiries come in per day.

Constraints:
1. Inquiries about payments and refunds must be approved by a human agent before a refund is actually executed.
2. Under the contract, customer data must not leave a specific region.
3. The average time to a response must be within 10 seconds.
4. A monthly budget is set, so the per-request cost must not exceed the cap.
5. The operations team must be able to check the basis of automatic responses afterward.

Which design best satisfies all five constraints?

A) Bundle everything from classification to refund execution into one automated flow and put speed first  
B) Automate classification and the first response, place an agent-approval gate right before a refund is executed, deploy in a location that meets the region restriction, keep the classification basis in the response log, and monitor per-request cost  
C) Hand every inquiry to a human agent and use automation only for logging  
D) Cap the daily volume so the cost cap is not exceeded, and do not respond to inquiries beyond it  

**Answer: B**  
Explanation: A breaks constraint 1 (human approval before a refund). C gives up the requirement of an automatic first response itself, so it does not achieve the purpose of constraint 3 (response time). D leaves inquiries unanswered, which fails the service requirement. Only B reflects all five constraints (approval gate, region restriction, response speed, cost monitoring, traceability).
