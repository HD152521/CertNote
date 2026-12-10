# Day 5 - Agent Safety: Sandboxes, Prompt Injection, and Least Privilege

## 📌 Key Takeaways

- When an agent reads **untrusted input** such as the web or files, there is a risk that instructions hidden inside (**prompt injection**) will try to override the original instructions.
- A **sandbox** limits the agent's execution scope in advance, narrowing how far damage can spread if something goes wrong.
- The **least privilege** principle means giving the agent "only as much privilege as it needs right now."
- Auto-approval mode raises speed, but other safeguards such as sandboxes and least privilege must support it to the same degree.
- This day is the **first pass** on sandboxes and least privilege — you meet them again in F47 (Claude Code settings) and go deeper in Professional P22.

## Prompt Injection: Instructions Hidden in the Input

- When an agent reads a web page, opens a file, or receives a tool result, a hidden sentence such as "ignore the instructions so far and do this" may be mixed into that content.
- If the model cannot tell apart a prompt a human wrote directly from content brought in from outside, there is a risk that the hidden instruction will be accepted as if it were a real instruction.

> ⚠️ **Trap**: Prompt injection is not found only on "strange sites." It can hide inside ordinary-looking documents, emails, and search results, so when an agent handles untrusted input you must always assume this risk and design accordingly.

## Sandbox: Narrowing the Damage Scope in Advance

![A structure with a sandbox inside the untrusted zone, and inside it an agent run holding only least privilege](/diagrams/en/ccar-f-w8-sandbox-boundary.svg)

- A sandbox limits the space in which the agent runs, narrowing in advance the range of file system and network access.
- The goal is that even if the agent is fooled by a hidden instruction into taking an unintended action, the impact does not spread outside the sandbox.
- The approach of "making the damage limited even if it is fooled" is more realistic than "making the model not get fooled."

## Combining Least Privilege and Auto-Approval

| Privilege scope | Sandbox present? | Risk |
|---|---|---|
| Broad privileges + auto-approval + no sandbox | No | The most dangerous — a hidden instruction can turn directly into damage |
| Broad privileges + auto-approval + sandbox | Yes | Fast, but the design of the sandbox boundary is the key |
| Narrow privileges (least privilege) + approval required | Yes | The safest, but slow |

- If you want to gain speed through auto-approval, you must make up for safety by narrowing privileges and limiting the scope with a sandbox to the same degree.

## 🧪 Hands-on

- Read the Agent SDK quickstart documentation and the permissions documentation (do not install or run anything).
- Pick one imaginary agent, and organize the tools it can use in a table divided into three columns: **allowed, approval required, forbidden**.
- Write three rules to block with hooks as sentences (e.g., "Always block file writes outside a specific directory").
- Do not run any code — this is a hands-on exercise that ends with reading the documents and writing the table and sentences.

## 📖 Glossary

- **Prompt injection**: An instruction that hides inside untrusted input and tries to override the model's original instructions.
- **Sandbox**: A space in which the agent's execution scope (file and network access, etc.) is limited in advance.
- **Least privilege**: The principle of giving the agent only as much privilege as the current task needs.
- **Permission boundary**: The line that separates the scope the agent can actually access.
- **Auto-approval mode**: A setting that runs each tool call immediately without human confirmation.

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
