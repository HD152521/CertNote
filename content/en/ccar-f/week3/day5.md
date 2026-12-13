# Day 5 - Agent Safety, Choosing a Structure, and CLAUDE.md

## 📌 Key Takeaways

**Agent Safety: Sandboxes, Prompt Injection, and Least Privilege**

- When an agent reads **untrusted input** such as the web or files, there is a risk that instructions hidden inside (**prompt injection**) will try to override the original instructions.
- A **sandbox** limits the agent's execution scope in advance, narrowing how far damage can spread if something goes wrong.
- The **least privilege** principle means giving the agent "only as much privilege as it needs right now."
- Auto-approval mode raises speed, but other safeguards such as sandboxes and least privilege must support it to the same degree.
- This day is the **first pass** on sandboxes and least privilege — you meet them again in F47 (Claude Code settings) and go deeper in Professional P22.

**Scenario Review: Choosing an Agent Structure**

- This day is not about learning a new concept. It is a day to **pull together what you learned in Block D1 (agent architecture) and apply it to one scenario**.
- Whether to choose a **workflow, a single agent, or a multi-agent system** for a requirement is decided by weighing the cost, latency, and reliability trade-offs.
- Even within one requirement, **different structures can be mixed** by stage. There is no need to force everything into a single pattern.
- However well you pick the structure, the **human-in-the-loop (HITL) points** and the **failure paths** still have to be designed separately.
- Write the rationale for a choice as "does it satisfy this requirement's constraints?", not as "it is the more advanced technology".

**CLAUDE.md and the Memory Hierarchy**

- **CLAUDE.md** is a project or personal configuration document that Claude Code reads in automatically when a session starts.
- Each location has a different scope. The **user level** applies to all projects, and the **project level** applies only to that repository.
- CLAUDE.md differs from **auto memory** (notes the model leaves for itself during a session). CLAUDE.md is a document that a person writes and maintains.
- **What not to write** matters more than what to write. A long, verbose CLAUDE.md eats into the context window every session.
- Know that names like `AGENTS.md`, which is compatible with other agent tools, also exist, so a file with the same role may go by a different name in each tool.

## Agent Safety: Sandboxes, Prompt Injection, and Least Privilege

### Prompt Injection: Instructions Hidden in the Input

- When an agent reads a web page, opens a file, or receives a tool result, a hidden sentence such as "ignore the instructions so far and do this" may be mixed into that content.
- If the model cannot tell apart a prompt a human wrote directly from content brought in from outside, there is a risk that the hidden instruction will be accepted as if it were a real instruction.

> ⚠️ **Trap**: Prompt injection is not found only on "strange sites." It can hide inside ordinary-looking documents, emails, and search results, so when an agent handles untrusted input you must always assume this risk and design accordingly.

### Sandbox: Narrowing the Damage Scope in Advance

![A structure with a sandbox inside the untrusted zone, and inside it an agent run holding only least privilege](/diagrams/en/ccar-f-w8-sandbox-boundary.svg)

- A sandbox limits the space in which the agent runs, narrowing in advance the range of file system and network access.
- The goal is that even if the agent is fooled by a hidden instruction into taking an unintended action, the impact does not spread outside the sandbox.
- The approach of "making the damage limited even if it is fooled" is more realistic than "making the model not get fooled."

### Combining Least Privilege and Auto-Approval

| Privilege scope | Sandbox present? | Risk |
|---|---|---|
| Broad privileges + auto-approval + no sandbox | No | The most dangerous — a hidden instruction can turn directly into damage |
| Broad privileges + auto-approval + sandbox | Yes | Fast, but the design of the sandbox boundary is the key |
| Narrow privileges (least privilege) + approval required | Yes | The safest, but slow |

- If you want to gain speed through auto-approval, you must make up for safety by narrowing privileges and limiting the scope with a sandbox to the same degree.

### 🧪 Hands-on

- Read the Agent SDK quickstart documentation and the permissions documentation (do not install or run anything).
- Pick one imaginary agent, and organize the tools it can use in a table divided into three columns: **allowed, approval required, forbidden**.
- Write three rules to block with hooks as sentences (e.g., "Always block file writes outside a specific directory").
- Do not run any code — this is a hands-on exercise that ends with reading the documents and writing the table and sentences.

## Scenario Review: Choosing an Agent Structure

### Turning the Blocks So Far into a Design Checklist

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

### Applying the Checklist to a Scenario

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

### What Remains After You Choose a Structure

- Choosing a structure is only the start of the design. In practice you still have to set retry and stop criteria for each failure mode (policy search failure, limit exceeded).
- Where to put the human approval point also matters. If you stop at every clause, approval becomes a bottleneck; if you stop only at the final result, intermediate errors are found late.

## CLAUDE.md and the Memory Hierarchy

### Scope of CLAUDE.md: User vs. Project

![A flow showing how user-level and project-level CLAUDE.md and auto memory merge into the session context](/diagrams/en/ccar-f-w9-claude-md-layers.svg)

| Location | Scope | Suitable content |
|---|---|---|
| User level | Every project that person works on | Personal work habits, preferred commit style, how to use common tools |
| Project level | That repository only | Build and test commands, code conventions, directory structure, cautions specific to this project |

- When the two levels overlap, the narrower scope (project level) effectively acts as the more specific guidance within that repository.
- In a team repository, a project-level CLAUDE.md means every team member receives the same guidance, so it is useful for documenting implicit rules that only one person knows.

### What to Write and What Not to Write

- **Write**: Rules you had to explain repeatedly (for example, "always run tests with this command"), project-specific pitfalls, and conventions that are not automated.
- **Don't write**: Facts you can learn immediately by reading the code (the tool can explore the file structure itself), details that change often (the work status on a particular date), and long background explanations.
- CLAUDE.md is a document with a **cost paid on every session load**. The longer it gets, the more of the context window it takes up, and the guidance you actually need can get buried in a long document.

> ⚠️ **Trap**: Some people think "the more detail the better" and put everything into CLAUDE.md, including project history and design background. It is better to keep that information in a separate document and have CLAUDE.md briefly point to it for when it is needed.

### Differences Between CLAUDE.md and Auto Memory

| Aspect | CLAUDE.md | Auto memory |
|---|---|---|
| Who writes it | Written and edited directly by a person | Recorded by the model itself during a session |
| Nature of content | Stable rules and conventions | Progress and context of the moment |
| Level of trust | Content a person has reviewed | A record mixed with the model's judgment, so it may need rechecking |

- Auto memory is useful in long-running work, but it should not be treated as an "always correct" rule the way CLAUDE.md is.

## 📖 Glossary

- **Prompt injection**: An instruction that hides inside untrusted input and tries to override the model's original instructions.
- **Sandbox**: A space in which the agent's execution scope (file and network access, etc.) is limited in advance.
- **Least privilege**: The principle of giving the agent only as much privilege as the current task needs.
- **Permission boundary**: The line that separates the scope the agent can actually access.
- **Auto-approval mode**: A setting that runs each tool call immediately without human confirmation.
- **Mixed structure** : A design that splits the requirement so that part is handled by a workflow and part by an agent. It does not force every stage into a single pattern.
- **Routing** : A pattern that sends input down different processing paths depending on its nature.
- **Trade-off table** : A table that lists the pros and cons of each candidate structure side by side on criteria such as cost, latency, and reliability. It keeps a record of the rationale for the choice.
- **CLAUDE.md** : A document holding project and personal configuration that Claude Code reads automatically at the start of a session.
- **Memory hierarchy** : A structure in which settings of different scope, such as user level and project level, are layered on top of each other.
- **Auto memory** : Notes the model leaves for itself during a session. It is distinct from CLAUDE.md, which a person writes.
- **AGENTS.md** : A file name that plays the same role as CLAUDE.md and aims at compatibility with other tools.

## 📝 Practice Questions

**Question 1.** Which is the most accurate characterization of prompt injection?

A) It occurs only because of bugs inside the model  
B) It is an instruction hidden in untrusted input (the web, files, tool results) trying to override the model's original instructions  
C) It appears only in prompts the user typed directly  
D) It never occurs in the first place if you use a sandbox  

**Answer: B**  
Explanation: Prompt injection is the phenomenon in which an instruction hidden in external input the agent reads (a web page, a file, a tool result) is accepted like the model's original instruction. A sandbox does not prevent injection from happening; it reduces the scope of damage after it happens.

---

**Question 2.** Which best describes the role of a sandbox?

A) It prevents the model from being fooled by hidden instructions  
B) Even if the model is fooled, it limits the execution scope and narrows how far the damage spreads  
C) It completely replaces permission settings  
D) It speeds up the agent's response  

**Answer: B**  
Explanation: A sandbox cannot prevent the model from being fooled by a hidden instruction. Instead, it limits the execution scope (file and network access) so that even if the agent is fooled into taking an unintended action, the damage does not spread outside the sandbox.

---

**Question 3.** Which design best applies the least privilege principle?

A) Give every agent all possible tool privileges in advance  
B) Have no permission settings at all  
C) Grant privileges broadly once and never adjust them again  
D) Give the agent only the tools and scope needed for the current task as privileges  

**Answer: D**  
Explanation: The least privilege principle means giving the agent only as much privilege as the current task needs. If you grant broader privileges than necessary in advance, the scope of damage grows as well when it is fooled by a hidden instruction.

---

**Question 4.** What should be in place together when you try to raise speed with auto-approval mode?

A) Widen privileges further and remove all approval steps  
B) Make up for the risk with other safeguards such as sandboxes and least privilege  
C) Change the model so it never reads untrusted input at all  
D) Remove all hooks to raise speed even more  

**Answer: B**  
Explanation: Auto-approval raises speed by reducing human confirmation steps, but risk grows to the same degree. Other safeguards must support it, such as limiting the execution scope with a sandbox and narrowing the access scope with least privilege.

---

**Question 5.** An in-house legal team is building an assistant that reviews draft contracts. A standard contract needs only a template-substitution check, but a complex contract requires repeatedly searching internal policies clause by clause to make judgments.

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

---

**Question 6.** Which statement most accurately describes the difference in scope between a user-level CLAUDE.md and a project-level CLAUDE.md?

A) The project level always completely overrides the user level and nullifies it  
B) The user level applies to every project that person works on, and the project level applies only to that repository  
C) The user level applies only to code, and the project level applies only to documents  
D) Both must contain exactly the same content  

**Answer: B**  
Explanation: The user level is a common setting that applies to all of a person's projects, and the project level is specific guidance that applies only to that repository. They differ in scope and do not nullify each other.

---

**Question 7.** Which of the following is the least suitable content for CLAUDE.md?

A) Detailed progress from a particular date, such as yesterday's work  
B) Code conventions and commit style  
C) The specific command for running tests  
D) Pitfalls and cautions that frequently arise in this project  

**Answer: A**  
Explanation: CLAUDE.md is a document for stable, recurring rules and conventions. Temporary progress from a particular date goes stale quickly and only eats into the context window, so it is not suitable.

---

**Question 8.** Which best describes the difference between CLAUDE.md and auto memory?

A) CLAUDE.md is written by the model itself, and auto memory is written by a person  
B) CLAUDE.md holds stable rules written by a person, and auto memory is notes the model leaves for itself during a session  
C) Auto memory is always more reliable information than CLAUDE.md  
D) They differ only in name and are exactly the same feature  

**Answer: B**  
Explanation: CLAUDE.md is a stable document that a person writes and reviews, while auto memory is a record the model builds up by itself during a session, so it may need rechecking.
