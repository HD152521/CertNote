# Day 2 - Use-Case Fit Assessment and Success Criteria

## 📌 Key Takeaways

- This day has two layers. **(1) The parts backed by official documentation** (evaluation principles, the "start with the simplest setup" principle, official use-case guides) and **(2) the screening procedure itself** (what to ask, in what order). For (2), no officially published methodology from Anthropic was found.
- Read (2) as **a summary of general adoption practice**. Keep this distinction in mind as you read the rest.
- The purpose of fit screening is to ask first "does this task need an LLM at all?" — classify it into one of four: a single call, a workflow, an agent, or **no LLM needed at all**.
- Write **success criteria** as measurable metrics with thresholds. Not "it gets better" but "the error rate drops below 5%."
- State the **unacceptable failures** (non-goals) alongside the success criteria — what you will never allow is as much a part of the design as what you aim to achieve.

## Fit Screening: The Part with Official Grounding

- The principle from the previous block (D1) applies as is: **"start with the simplest setup, and add complexity only when needed."** When looking at a task for fit, first ask "is the simplest form enough?"
- The basic principles of evaluation (evals) — defining success criteria measurably and building a test set from representative and edge cases — apply on this day as well. Fit screening ultimately comes down to "can this task be made into something evaluable?"
- The official use-case guides can serve as a reference signal for which patterns are used in which business areas. But don't copy the guide's examples as they are; rework the questions to fit your own organization's tasks.

## Fit Screening Procedure (General Practice — No Official Source)

> This procedure itself is not in official materials; it is a summary of general adoption practice. Rather than memorizing the method, focus on "why ask in this order."

| Order | Question to ask | Classification result |
|---|---|---|
| 1 | Are both input and output clearly defined, and is there only one step? | A single call is enough |
| 2 | Are there multiple steps, but can the order and branching be fixed in advance? | Workflow |
| 3 | Is it hard to fix the number and order of steps in advance, and does judgment vary by situation? | Agent |
| 4 | Can it be solved well enough by exact calculation or deterministic rules alone? | No LLM needed at all |

- The classification in this table is the workflow-versus-agent distinction from the D1 (agent architecture) block, rewritten for the purpose of "fit screening." There is no new official grounding.

![A diagram showing a task being classified into one of four — single call, workflow, agent, or no LLM needed — with success criteria and non-goals written alongside.](/diagrams/en/ccar-f-w11-d2-fit-screening.svg)

## Writing Success Criteria and Non-Goals

- Write success criteria as numbers. Instead of "accuracy goes up," write "support-ticket classification accuracy of 90% or higher."
- Write non-goals (unacceptable failures) side by side in the same document.

| Success criteria (example) | Non-goals (example) |
|---|---|
| Response time within 3 seconds | Must not show the user a wrong payment amount |
| Classification accuracy of 90% or higher | Must not expose sensitive information in a response as is |

> ⚠️ **Trap**: If you write only success criteria and not non-goals, you may mistake "high accuracy but occasionally a critical error" for success. Always write the two together.

## 📖 Glossary

- **Fit screening** : the process of deciding whether a candidate task suits an LLM (single call, workflow, agent) or needs no LLM at all.
- **Success criteria** : the standard for "this is good enough to count as success," written as measurable metrics and thresholds.
- **Non-goals** : a pre-stated list of failures that are never allowed. They pair with the success criteria.

## 📝 Practice Questions

**Question 1.** Which is the most accurate description of the fit-screening "procedure" itself on this day?

A) It is an entirely new theory, unrelated to any other official concept  
B) It is a procedure taken verbatim from the actual exam  
C) It is the standard procedure Anthropic published in official documentation  
D) It is a summary of general adoption practice, with no official source  

**Answer: D**  
Explanation: For the specific question order and procedure of fit screening, no official primary source from Anthropic was found. The only parts with official grounding are the "start with the simplest setup" principle and the basic principles of evaluation; the screening procedure itself is presented as general adoption practice.

---

**Question 2.** What must be written alongside success criteria?

A) Unacceptable failures (non-goals)  
B) Nothing else is needed  
C) A competitor's success criteria  
D) The author's job title  

**Answer: A**  
Explanation: If you write only success criteria, you can miss the state where "the metrics improved but critical failures are tolerated." The design is complete only when non-goals are written next to the success criteria.

---

**Question 3.** How should a task with clear input and output and only one step be classified?

A) A single call is enough  
B) It can only be done with a workflow  
C) It must be built as a multi-agent structure  
D) Conclude that no LLM is needed at all  

**Answer: A**  
Explanation: When input and output are clear and there is only one step, a single call is enough. Using a more complex structure (workflow or agent) violates the "start with the simplest setup" principle.
