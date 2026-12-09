# Day 3 - Scenario Synthesis: Writing a Governance Design Document

## 📌 Key Takeaways

- A governance design document connects four pieces in one document: **threats → controls → residual risk → exception approval**.
- This synthesis applies the outputs of the earlier days in the GOV domain (threat modeling, injection defense and sandboxing, access control, data privacy, autonomy levels, risk assessment) to one hypothetical organization.
- There is no official source for the specific methodology of risk tiers and approval procedures, and the design document should say so as is. Stating that "we followed general practice" is the honest design.
- If you do not define the exception approval procedure (who approves when a rule must be broken) in advance, rules get breached by improvisation when time is short.

## The Four Pieces of a Governance Design Document

| Piece | What it holds | Earlier day it builds on |
|---|---|---|
| Threats | Assets, trust boundaries, attack surface, agent- and MCP-specific threats | P21 Threat modeling |
| Controls | Injection defense, sandbox, access control, data privacy, autonomy levels | P22, P23, P24, Day 1 |
| Residual risk | Risk that remains after controls, and why it was accepted | Day 2 |
| Exception approval | Who approves, and by what procedure, when a rule must be broken | (Practical design, new topic) |

- Write the four pieces in order. If you list the controls first and fit the threats in afterward, it is easy to miss that a threat that really matters has no control.

![Four pieces linked in order: threats, controls, residual risk, exception approval; exception approval predefines who approves, for how long, and who gets notified](/diagrams/en/ccar-p-w8-d3-governance-chain.svg)

## Exception Approval Procedure: The New Piece

- However well you design the policy, in an emergency (incident response, an urgent customer request) there are times when a set rule must be broken.
- Without an exception approval procedure in advance, in a rush the person in charge decides alone, bypasses the rule, and nobody knows it happened. This is the most common way rules actually get breached.
- At a minimum, decide in advance: who has the authority to approve an exception, how long an exception lasts (avoid permanent exceptions), and who must be notified when an exception is used.

## Drafting a Design Document with an Example

Hypothetical organization: a 100-person startup that wants to attach an agent to its internal helpdesk chatbot to automate internal document search and ticket creation.

| Piece | This organization's content |
|---|---|
| Threats | Indirect injection, where malicious instructions get mixed into internal document search results; abuse of ticket-creation permission |
| Controls | Treat search results as untrusted input (output validation), treat ticket creation as medium risk tier with post-hoc review, restrict file system access with a sandbox |
| Residual risk | A very cleverly hidden injection may not be filtered out completely; documented as a risk the security team accepted |
| Exception approval | During incident response the head of security approves exceptions with a 24-hour limit, and each use is recorded in the security channel immediately |

- This table is only a small example. A real design document must reflect the organization's actual data flows and incident response system.

## 📖 Glossary

- **Governance design document** : An organization-level design deliverable that connects threats, controls, residual risk, and exception approval in one document.
- **Exception approval** : A procedure that defines who grants permission, and by what process, when a set rule must be broken in an emergency.
- **Indirect injection** : Malicious instructions hidden inside external content the model reads (search results, documents).
- **Attack surface** : The set of all paths through which an attacker can affect the system.

## 📝 Practice Questions

**Question 1.** An insurance company wants to attach internal policy document search and claim payment ticket creation to its customer inquiry agent. The organization set these constraints: (1) work related to claim payment cannot run automatically without prior approval under financial regulation, (2) the internal policy documents include material uploaded by external partners, so they cannot be fully trusted, (3) customer response delay must not exceed an average of 3 seconds per day, (4) the security team has only 2 people, so it cannot manually review every request. Which design best satisfies all four constraints?

A) Have a human review everything in advance, solving the regulatory and trust problems at once  
B) Treat document search results as untrusted input and validate the output, require prior approval only for regulated work such as creating payment tickets, and handle the response itself immediately at the search-and-summarize level to meet the delay requirement  
C) Because security staff is short, run everything automatically and check only afterward  
D) To meet the delay requirement, run even claim payments automatically and roll back later if there is a problem  

**Answer: B**  
Explanation: To satisfy all four constraints, different tasks need different handling. The document trust problem is handled by output validation, and regulated payment work is blocked by prior approval, which satisfies (1) and (2). Reversible low-risk work such as search and summarization is handled immediately, which meets the delay requirement (3), and the shortage of security staff (4) is addressed by narrowing review to the regulated work rather than every task. A violates (3) and (4), and C and D violate the regulatory requirement in (1).
