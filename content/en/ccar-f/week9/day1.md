# Day 1 - Scenario Review: Choosing an Agent Structure

## 📌 Key Takeaways

- This day is not about learning a new concept. It is a day to **pull together what you learned in Block D1 (agent architecture) and apply it to one scenario**.
- Whether to choose a **workflow, a single agent, or a multi-agent system** for a requirement is decided by weighing the cost, latency, and reliability trade-offs.
- Even within one requirement, **different structures can be mixed** by stage. There is no need to force everything into a single pattern.
- However well you pick the structure, the **human-in-the-loop (HITL) points** and the **failure paths** still have to be designed separately.
- Write the rationale for a choice as "does it satisfy this requirement's constraints?", not as "it is the more advanced technology".

## Turning the Blocks So Far into a Design Checklist

| Block (day where it was covered) | Question to check in this design |
|---|---|
| Core loop (Day 7-2) | Does each stage have a stopping condition and a turn limit? |
| Workflow patterns (Day 7-3) | Is there a fitting pattern among chaining, routing, and parallelization? |
| Orchestrator-workers and evaluator-optimizer (Day 7-4) | Is the task complex enough to require splitting subtasks dynamically? |
| Multi-agent and subagents (Day 7-5) | Does the benefit of parallel exploration outweigh the token cost? |
| Agent SDK (Day 8-1) | Is the need at the level of sessions and custom tools? |
| Permissions, hooks, and HITL (Day 8-2) | Is there a point where a human must approve? |
| Errors and retries (Day 8-3) | Is there a recovery path from a partial failure? |
| Safety (Day 8-5) | Is there a stretch where untrusted input is read? |

## Applying the Checklist to a Scenario

**Situation**: An in-house legal team is building an assistant that reviews draft contracts. When a contract PDF is uploaded, it finds risk signals clause by clause and organizes them in a table. A simple contract made mostly of standard clauses needs only a template-substitution check, but a complex contract requires several rounds of judgment, looking up the relevant internal policy for each clause.

**Constraints**:
1. **Cost**: The processing cost per document must not exceed the approved budget.
2. **Reliability**: A person (a legal reviewer) must review and approve the risk-signal judgments. Automatic approval is prohibited.
3. **Latency**: Standard contracts must produce results within a few minutes, but for complex contracts accuracy takes priority even if it takes longer.

Which of the following architectures implements these requirements most appropriately?

| Candidate | Structure | Do the constraints hold? |
|---|---|---|
| Process every contract with the same fixed chaining workflow | Workflow only | Cannot accommodate the variable judgment steps of a complex contract - may violate constraint 3 |
| Standard contracts use a chaining workflow; complex contracts use an agent that repeatedly searches policies and makes judgments; the final result is always approved by a person | Routing + mixed structure | Satisfies all three constraints |
| Unify all processing under an orchestrator-workers multi-agent system | Multi-agent only | Makes even standard contracts complex, increasing cost and latency - may violate constraint 1 |
| Approve everything automatically, with no human involvement | Workflow or agent | Violates constraint 2 (human approval) |

> ⚠️ **Trap**: "The requirement is complex, so let's go multi-agent for everything" is over-engineering. Parts with clear steps, like a standard contract, are still a good fit for a workflow, and a **mixed structure** that switches to an agent only for the complex part satisfies all three constraints at once.

![A diagram comparing the cost, latency, and variable-judgment capability of a workflow, a single agent, and a multi-agent system, and showing that human approval points must be designed separately.](/diagrams/en/ccar-f-w9-d1-structure-choice.svg)

## What Remains After You Choose a Structure

- Choosing a structure is only the start of the design. In practice you still have to set retry and stop criteria for each failure mode (policy search failure, limit exceeded).
- Where to put the human approval point also matters. If you stop at every clause, approval becomes a bottleneck; if you stop only at the final result, intermediate errors are found late.

## 📖 Glossary

- **Mixed structure** : A design that splits the requirement so that part is handled by a workflow and part by an agent. It does not force every stage into a single pattern.
- **Routing** : A pattern that sends input down different processing paths depending on its nature.
- **Trade-off table** : A table that lists the pros and cons of each candidate structure side by side on criteria such as cost, latency, and reliability. It keeps a record of the rationale for the choice.

## 📝 Practice Questions

**Question 1.** An in-house legal team is building an assistant that reviews draft contracts. A standard contract needs only a template-substitution check, but a complex contract requires repeatedly searching internal policies clause by clause to make judgments.

Constraints:
1. The processing cost per document must not exceed the approved budget.
2. A person must review and approve the risk-signal judgments, and automatic approval is prohibited.
3. A standard contract must finish within a few minutes, but for a complex contract accuracy takes priority.

Which design best satisfies all three constraints?

A) Process every contract with the same fixed chaining workflow  
B) Process standard contracts with a chaining workflow and complex contracts with an agent that repeatedly searches policies, and always have a person approve the final result  
C) Unify all processing under an orchestrator-workers multi-agent structure  
D) Remove the human approval step to speed up processing and approve everything automatically  

**Answer: B**  
Explanation: A uses a fixed workflow that cannot accommodate the variable judgment steps of a complex contract, so it may violate constraint 3. C processes even standard contracts with multi-agent, needlessly increasing cost, so it may violate constraint 1. D removes human approval and directly violates constraint 2. B uses a workflow for standard contracts to keep cost and latency low, switches to an agent only for complex contracts to secure accuracy, and always leaves the final approval to a person, so it satisfies all three constraints.
