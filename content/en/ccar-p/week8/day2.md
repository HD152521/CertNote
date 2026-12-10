# Day 2 - Responsible Use and Risk Assessment and Approval Procedures

## 📌 Key Takeaways

- The idea that high-risk uses need extra controls is sound, but these notes **could not directly verify the original text** of Anthropic's usage policy. Before applying anything, you must re-read the official policy document itself.
- Grading risk levels and getting sign-off through a pre-launch checklist is **general software and AI governance practice**, not a procedure Anthropic officially prescribes.
- By contrast, the **concrete control mechanisms themselves**, such as guardrails, sandboxes, and human-in-the-loop (HITL), are backed by official documentation. "The control exists" and "the procedure that decides when to require that control" are separate matters.
- If you document residual risk (the risk you could not block), then when a problem occurs later it can be traced as "a risk we knew about and accepted" rather than "we didn't know".

## The Usage Policy Is a Design Requirement, but You Must Check the Original Text Yourself

- It is generally known that AI providers set extra requirements for certain high-risk uses such as medical diagnosis, legal advice, and automated high-stakes decisions.
- However, at the time these notes were written, the exact address of the original Anthropic usage policy text could not be opened and verified directly. So the specific clauses of the policy are not summarized here.
- What you actually have to do at design time is clear: classify whether your service falls under a use that needs extra controls under the policy, by **reading the official policy text yourself**. Do not decide from a summary or a third-party explanation alone.

## Risk Tiering Is a "Borrowed" General Technique

| Tier | Example | Approval needed |
|---|---|---|
| Low | Summarizing internal documents, read-only lookups | No separate approval, log afterward only |
| Medium | Customer-support assistance, code generation | Team lead review |
| High | Advice-like output on medical, legal, or financial matters; automated decisions | Cross-review by security and legal + explicit approval |

> ⚠️ **Trap**: The tiers and criteria above are only examples. They imitate general risk-management practice rather than any official Anthropic standard, so a real organization must redefine them to fit its own risk tolerance.

![The higher the risk tier, the sturdier the approval gate, and risk that remains after controls is recorded in a separate ledger](/diagrams/en/ccar-p-w8-d2-risk-gates.svg)

## Pre-Launch Approval Checklist (Example - the Methodology Is General Practice)

- Are guardrails applied? Prompt injection defense and output validation (the official controls themselves are backed by the injection defense and data privacy documents referenced in Days 1 and 3).
- Are the sandbox and permission scope narrowed to fit the use? (Backed by the permission modes and sandboxing documentation.)
- Have you re-confirmed from the original text whether the use needs extra controls under the usage policy?
- Have you documented the residual risk?

## Documenting Residual Risk

- Some risk remains even when every control is applied. There is no perfect filter.
- For residual risk, write one line each for "what remains", "why we did not reduce it further (the trade-off against cost and performance)", and "who accepted that risk".
- Written this way, when an incident occurs it can be traced as "we knew and accepted that risk" rather than "we didn't know about that risk". Accountability becomes clear.

## 📖 Glossary

- **Risk tier** : A classification of the riskiness of a use or output into levels such as low, medium, and high.
- **Risk register** : A document that lists identified risks together with their controls and residual risk.
- **Control mapping** : A table linking each identified risk to the concrete control (guardrail, sandbox, approval, and so on) that addresses it.
- **Approval gate** : An approval point that must be passed before launch or deployment.
- **Residual risk** : Risk that remains, not fully eliminated, after controls are applied.
- **Usage policy** : The extra requirements a provider places on certain high-risk uses. A document you must check against the original text.

## 📝 Practice Questions

**Question 1.** Which statement best describes the methodology of risk tiers and approval procedures covered in these notes?

A) It is borrowed from general governance practice and is not an official Anthropic procedure  
B) It is a fixed standard that applies identically to every organization  
C) It is a regulatory requirement that must be followed by law  
D) It is a procedure Anthropic officially prescribes, so you can follow it as is  

**Answer: A**  
Explanation: The practice of grading risk levels and getting sign-off through a checklist is borrowed from general software and AI governance practice, and is not a methodology Anthropic officially prescribes. Only the concrete control mechanisms (guardrails, sandboxes, and so on) are backed by official documentation.

---

**Question 2.** What must you do before actually applying the extra control requirements for high-risk uses?

A) Decide based only on a summary from a third-party blog  
B) Read the official usage policy text yourself and check whether it applies  
C) Decide by the team's intuition  
D) Copy a similar past case as is  

**Answer: B**  
Explanation: These notes could not directly verify the specific clauses of the usage policy, so before real application you must read and check the official policy text yourself. A summary or intuition cannot substitute for it.

---

**Question 3.** What is the best reason to document residual risk?

A) To increase the length of the document  
B) So that the approval procedure can be skipped  
C) Because the risk can be eliminated entirely  
D) So that risk remaining after controls can be traced as "a risk we knew about and accepted"  

**Answer: D**  
Explanation: Risk does not disappear completely even when every control is applied. If you document residual risk, then when an incident occurs it can be traced as a decision made knowingly, not a risk nobody knew about.

---

**Question 4.** Which is the best example of a "high" risk tier?

A) Summarizing an internal wiki document  
B) Automatically generating advice-like output on medical or legal matters  
C) A read-only data lookup  
D) Code formatting  

**Answer: B**  
Explanation: Uses such as medical, legal, and financial matters, where advice-like output can directly affect real decisions, are classified in the high risk tier and need explicit approval such as cross-review by security and legal.
