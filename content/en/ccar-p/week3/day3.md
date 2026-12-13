# Day 3 - Responsible Use, the Governance Capstone, and CI/CD Integration

## 📌 Key Takeaways

**Responsible Use and Risk Assessment and Approval Procedures**

- The idea that high-risk uses need extra controls is sound, but these notes **could not directly verify the original text** of Anthropic's usage policy. Before applying anything, you must re-read the official policy document itself.
- Grading risk levels and getting sign-off through a pre-launch checklist is **general software and AI governance practice**, not a procedure Anthropic officially prescribes.
- By contrast, the **concrete control mechanisms themselves**, such as guardrails, sandboxes, and human-in-the-loop (HITL), are backed by official documentation. "The control exists" and "the procedure that decides when to require that control" are separate matters.
- If you document residual risk (the risk you could not block), then when a problem occurs later it can be traced as "a risk we knew about and accepted" rather than "we didn't know".

**Scenario Synthesis: Writing a Governance Design Document**

- A governance design document connects four pieces in one document: **threats → controls → residual risk → exception approval**.
- This synthesis applies the outputs of the earlier days in the GOV domain (threat modeling, injection defense and sandboxing, access control, data privacy, autonomy levels, risk assessment) to one hypothetical organization.
- There is no official source for the specific methodology of risk tiers and approval procedures, and the design document should say so as is. Stating that "we followed general practice" is the honest design.
- If you do not define the exception approval procedure (who approves when a rule must be broken) in advance, rules get breached by improvisation when time is short.

**Integrating Claude Code and the SDK into CI/CD**

- Repetitive work such as PR review and issue triage can be placed into a CI pipeline using **headless mode** (non-interactive execution).
- A CI environment has no one to click approve on the spot. Permission rules must be **fixed in advance** in a settings file before execution.
- Do not put secrets (API keys and so on) directly in code or prompts. Leave them to the CI platform's secret management feature.
- If you use a path that authenticates with a cloud provider account, you can reuse the cloud IAM authentication the organization already uses instead of individual API keys (see Foundations F51).

## Responsible Use and Risk Assessment and Approval Procedures

### The Usage Policy Is a Design Requirement, but You Must Check the Original Text Yourself

- It is generally known that AI providers set extra requirements for certain high-risk uses such as medical diagnosis, legal advice, and automated high-stakes decisions.
- However, at the time these notes were written, the exact address of the original Anthropic usage policy text could not be opened and verified directly. So the specific clauses of the policy are not summarized here.
- What you actually have to do at design time is clear: classify whether your service falls under a use that needs extra controls under the policy, by **reading the official policy text yourself**. Do not decide from a summary or a third-party explanation alone.

### Risk Tiering Is a "Borrowed" General Technique

| Tier | Example | Approval needed |
|---|---|---|
| Low | Summarizing internal documents, read-only lookups | No separate approval, log afterward only |
| Medium | Customer-support assistance, code generation | Team lead review |
| High | Advice-like output on medical, legal, or financial matters; automated decisions | Cross-review by security and legal + explicit approval |

> ⚠️ **Trap**: The tiers and criteria above are only examples. They imitate general risk-management practice rather than any official Anthropic standard, so a real organization must redefine them to fit its own risk tolerance.

![The higher the risk tier, the sturdier the approval gate, and risk that remains after controls is recorded in a separate ledger](/diagrams/en/ccar-p-w8-d2-risk-gates.svg)

### Pre-Launch Approval Checklist (Example - the Methodology Is General Practice)

- Are guardrails applied? Prompt injection defense and output validation (the official controls themselves are backed by the injection defense and data privacy documents referenced in Days 1 and 3).
- Are the sandbox and permission scope narrowed to fit the use? (Backed by the permission modes and sandboxing documentation.)
- Have you re-confirmed from the original text whether the use needs extra controls under the usage policy?
- Have you documented the residual risk?

### Documenting Residual Risk

- Some risk remains even when every control is applied. There is no perfect filter.
- For residual risk, write one line each for "what remains", "why we did not reduce it further (the trade-off against cost and performance)", and "who accepted that risk".
- Written this way, when an incident occurs it can be traced as "we knew and accepted that risk" rather than "we didn't know about that risk". Accountability becomes clear.

## Scenario Synthesis: Writing a Governance Design Document

### The Four Pieces of a Governance Design Document

| Piece | What it holds | Earlier day it builds on |
|---|---|---|
| Threats | Assets, trust boundaries, attack surface, agent- and MCP-specific threats | P21 Threat modeling |
| Controls | Injection defense, sandbox, access control, data privacy, autonomy levels | P22, P23, P24, Day 1 |
| Residual risk | Risk that remains after controls, and why it was accepted | Day 2 |
| Exception approval | Who approves, and by what procedure, when a rule must be broken | (Practical design, new topic) |

- Write the four pieces in order. If you list the controls first and fit the threats in afterward, it is easy to miss that a threat that really matters has no control.

![Four pieces linked in order: threats, controls, residual risk, exception approval; exception approval predefines who approves, for how long, and who gets notified](/diagrams/en/ccar-p-w8-d3-governance-chain.svg)

### Exception Approval Procedure: The New Piece

- However well you design the policy, in an emergency (incident response, an urgent customer request) there are times when a set rule must be broken.
- Without an exception approval procedure in advance, in a rush the person in charge decides alone, bypasses the rule, and nobody knows it happened. This is the most common way rules actually get breached.
- At a minimum, decide in advance: who has the authority to approve an exception, how long an exception lasts (avoid permanent exceptions), and who must be notified when an exception is used.

### Drafting a Design Document with an Example

Hypothetical organization: a 100-person startup that wants to attach an agent to its internal helpdesk chatbot to automate internal document search and ticket creation.

| Piece | This organization's content |
|---|---|
| Threats | Indirect injection, where malicious instructions get mixed into internal document search results; abuse of ticket-creation permission |
| Controls | Treat search results as untrusted input (output validation), treat ticket creation as medium risk tier with post-hoc review, restrict file system access with a sandbox |
| Residual risk | A very cleverly hidden injection may not be filtered out completely; documented as a risk the security team accepted |
| Exception approval | During incident response the head of security approves exceptions with a 24-hour limit, and each use is recorded in the security channel immediately |

- This table is only a small example. A real design document must reflect the organization's actual data flows and incident response system.

## Integrating Claude Code and the SDK into CI/CD

### Putting It in CI with Headless Mode

- Interactive mode is a structure where a human watches each turn and gives the next instruction. A CI pipeline has no such human. It needs **headless (non-interactive) execution**, which finishes the whole "task instruction → execution → result" in a single command.
- Headless execution can be invoked from one script, so it slots easily into an existing CI configuration as one step alongside the build and test steps.

### Typical Uses: Automating PR Review and Issue Triage

![Flow where a PR creation triggers CI, Claude Code runs headless, reads the code, and leaves review comments](/diagrams/en/ccar-p-w8-cicd-flow.svg)

- When a PR is opened, CI is triggered, and the headless run reads the changed code and writes review comments.
- When an issue is filed, the same approach can read its content and apply labels or classify the owning area.
- For both cases, it is safest to start with a narrow permission scope of "read, and leave only comments or labels".

### Permission Design for Non-Interactive Execution

| Aspect | Interactive execution | Non-interactive (CI) execution |
|---|---|---|
| Approver | The person on the spot | None - every decision is made only by pre-set rules |
| Permission scope | Can be widened on the fly as needed | Fixed before execution, never widened during execution |
| On failure | A human gives the next instruction right away | The pipeline ends in failure and a human looks later |

> ⚠️ **Trap**: Do not loosen permissions to "allow everything" just because no human is watching. Go the other way and narrow them further: allow only reading and commenting, and remove hard-to-reverse work such as code changes, deployment, and external transmission from the CI execution scope entirely.

### Secret Management

- Do not write API keys or tokens directly in prompts or code. Put them in the secret store the CI platform provides (for example, encrypted secrets in the repository settings) and inject them as environment variables only at execution time.
- To keep secrets from being printed in logs as is, mask any output that may contain a secret value or exclude it from the log collection scope.
- Minimize the permission scope of the secret too. Do not give a CI token more permission than it needs (for example, permission to delete the whole repository).

### Cloud Provider Authentication Integration

- If the organization already runs CI under a particular cloud provider's IAM system, you can reuse that authentication system and use a path that reaches Claude through it.
- With this approach, you need to issue and manage fewer new API keys for CI, and you can apply the existing cloud permission boundaries (roles and policies) as they are.
- However, the "verification procedure" covered in Foundations F51 applies here too, since feature availability and regions can differ by path. Do not memorize a table; check the official documentation each time.

## 📖 Glossary

- **Risk tier** : A classification of the riskiness of a use or output into levels such as low, medium, and high.
- **Risk register** : A document that lists identified risks together with their controls and residual risk.
- **Control mapping** : A table linking each identified risk to the concrete control (guardrail, sandbox, approval, and so on) that addresses it.
- **Approval gate** : An approval point that must be passed before launch or deployment.
- **Residual risk** : Risk that remains, not fully eliminated, after controls are applied.
- **Usage policy** : The extra requirements a provider places on certain high-risk uses. A document you must check against the original text.
- **Governance design document** : An organization-level design deliverable that connects threats, controls, residual risk, and exception approval in one document.
- **Exception approval** : A procedure that defines who grants permission, and by what process, when a set rule must be broken in an emergency.
- **Indirect injection** : Malicious instructions hidden inside external content the model reads (search results, documents).
- **Attack surface** : The set of all paths through which an attacker can affect the system.
- **Headless mode** : A non-interactive execution mode that finishes everything from task instruction to result in one call, without per-turn human involvement.
- **CI/CD** : A pipeline that automatically builds, tests, and deploys code changes.
- **Secret management** : A way to store and inject sensitive values such as API keys and tokens safely without exposing them in code.
- **Code review automation** : A workflow that automatically reads the changes in a PR and leaves comments.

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

---

**Question 5.** An insurance company wants to attach internal policy document search and claim payment ticket creation to its customer inquiry agent. The organization set these constraints: (1) work related to claim payment cannot run automatically without prior approval under financial regulation, (2) the internal policy documents include material uploaded by external partners, so they cannot be fully trusted, (3) customer response delay must not exceed an average of 3 seconds per day, (4) the security team has only 2 people, so it cannot manually review every request. Which design best satisfies all four constraints?

A) Have a human review everything in advance, solving the regulatory and trust problems at once  
B) Treat document search results as untrusted input and validate the output, require prior approval only for regulated work such as creating payment tickets, and handle the response itself immediately at the search-and-summarize level to meet the delay requirement  
C) Because security staff is short, run everything automatically and check only afterward  
D) To meet the delay requirement, run even claim payments automatically and roll back later if there is a problem  

**Answer: B**  
Explanation: To satisfy all four constraints, different tasks need different handling. The document trust problem is handled by output validation, and regulated payment work is blocked by prior approval, which satisfies (1) and (2). Reversible low-risk work such as search and summarization is handled immediately, which meets the delay requirement (3), and the shortage of security staff (4) is addressed by narrowing review to the regulated work rather than every task. A violates (3) and (4), and C and D violate the regulatory requirement in (1).

---

**Question 6.** When putting Claude Code into a CI pipeline, which execution mode should you use instead of interactive mode?

A) Use interactive mode as is, with a human continuously watching the CI logs  
B) Headless (non-interactive) mode, finishing the task in a single call  
C) Open a terminal manually and run it each time  
D) The execution mode has nothing to do with the CI environment  

**Answer: B**  
Explanation: A CI environment has no one to give instructions each turn, so you need headless execution that finishes everything from task instruction to result in a single call.

---

**Question 7.** What is the correct way to handle an API key in CI?

A) Share it in the messenger that every team member uses  
B) Write the key value directly in the prompt  
C) Put it in the CI platform's secret store and inject it only at execution time  
D) Commit it in plain text to the code repository  

**Answer: C**  
Explanation: It is safest not to expose secrets directly in code or prompts, but to store them in the secret store the CI platform provides and inject them only at execution time, for example as environment variables.

---

**Question 8.** In a CI run that no human watches, what is the preferred direction for permission design?

A) The concept of permissions does not apply to CI runs  
B) Allow all permissions since no human is present  
C) Skip permission settings  
D) Narrow to a reversible scope such as reading and commenting, and remove hard-to-reverse work  

**Answer: D**  
Explanation: That no human is watching is a signal to narrow permissions further, not to loosen them. Limit the scope to reversible, read-and-comment level work, and remove hard-to-reverse work such as deployment, deletion, and external transmission from the CI execution scope.

---

**Question 9.** What is the benefit of reusing the IAM authentication of a cloud provider the organization already uses to reach Claude?

A) You need to issue and manage fewer new API keys and can reuse existing permission boundaries  
B) It always guarantees the fastest response speed  
C) It is always cheaper  
D) It offers more features than the direct API in every case  

**Answer: A**  
Explanation: Using authentication through a cloud provider lets you reuse the existing IAM role and policy system and reduces the burden of key management. However, features, speed, and cost can differ by path, so check each time.
