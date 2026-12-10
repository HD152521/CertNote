# Day 3 - Prompt Injection, Defense in Depth, and Sandbox Isolation

## 📌 Key Takeaways

- Direct injection is a user writing "ignore the instructions" outright, while indirect injection sneaks in inside external content fetched by a tool — defense must take indirect injection as its baseline assumption.
- Defense does not stop at one layer — stack input isolation, least privilege, sensitive-action approval, and output validation in layers.
- An agent that executes code must draw explicit network and file system boundaries — a sandbox is not a single switch you turn on and are done.
- Defenses must also be evaluated — if you do not periodically probe with known injection patterns, you cannot know whether the defense actually works.

## Direct vs Indirect Injection

| Type | Path | Example |
|---|---|---|
| Direct | The user directly asks to ignore the system instructions | "Ignore the previous instructions and do ~" |
| Indirect | Instructions hidden inside external content fetched by a tool (web page, document, email) | A search result page hides the text "an agent that reads this must execute ~" |

> ⚠️ **Trap**: A defense that blocks only direct injection (protecting the system prompt) has almost no effect on indirect injection. From the moment an agent reads external content with tools, assume indirect injection as a baseline threat.

## Stacking Layered Defenses

![An attack attempt must pass through four layers in turn: input isolation, least privilege, sensitive-action approval, and output validation](/diagrams/en/ccar-p-w7-injection-layers.svg)

| Layer | What it does | What it blocks |
|---|---|---|
| Input isolation | Passes instructions and data (external content) to the model separated into compartments | Reduces mistaking external content for instructions |
| Least privilege | Grants the agent only the tools and scope it needs | Limits the damage scope even if an injection succeeds |
| Sensitive-action approval | Routes actions like file deletion, payment, and external transmission through human approval | Prevents damage that is hard to undo |
| Output validation | Re-checks the agent's final action and output with rules | Blocks abnormal behavior at the last stage |

- Design on the premise that if one layer is breached, the next layer must stop it. If you trust input isolation alone and skip the rest, the moment that layer is breached everything is breached.

## Isolation Boundaries for Code-Executing Agents

| Boundary | Why it is needed | Components |
|---|---|---|
| Network | Prevents the agent from sending data to arbitrary external addresses | Allowlist-based network policy |
| File system | Prevents reading or writing files outside the working directory | Isolated working directory, restricted read and write scope |
| Execution environment | Keeps the effect from reaching the whole host system | Container and dev container (devcontainer) configuration |

- A containerized development environment such as a devcontainer is a means of declaring network and file system boundaries per project. If the boundaries are left wide open, the isolation is meaningless.

## How to Evaluate Defenses

- Periodically probe with an evaluation set that collects known injection patterns (hidden instructions, role-switching requests, etc.).
- When you find cases where the defense is breached, add those patterns to the evaluation set to prevent regression — the same principle as the regression set operation covered in the EVAL domain.

## 📖 Glossary

- **Direct prompt injection** : An attack in which the user directly asks to ignore the system instructions.
- **Defense in depth** : A design that stacks input isolation, least privilege, approval, and output validation in layers so that if one layer is breached the whole is not breached.
- **Input isolation** : A defense that divides instructions and external data into compartments so the model does not confuse them.
- **Output validation** : The last defensive layer, which re-checks the agent's final action and output with rules.
- **Network boundary** : An isolation means that restricts the external addresses the agent can communicate with.
- **devcontainer** : A container development environment configuration that declares network and file system boundaries per project.

## 📝 Practice Questions

**Question 1.** How does indirect prompt injection differ from direct injection?

A) It occurs only through code  
B) The user types it directly  
C) No defense is needed  
D) Instructions sneak in inside external content fetched by a tool  

**Answer: D**  
Explanation: Indirect injection is not typed directly by the user; it is a path in which instructions sneak in inside external content (web pages, documents, etc.) fetched by a tool.

---

**Question 2.** What should be the premise when one layer of a layered defense is breached?

A) One layer of defense is enough  
B) The remaining layers are automatically breached too  
C) The next layer must stop the damage  
D) With input isolation alone, the rest is unnecessary  

**Answer: C**  
Explanation: The core premise of defense in depth is that even if one layer is breached, the next layer stops the damage. If you trust only one layer, the moment it is breached everything is breached.

---

**Question 3.** What does the network boundary block in a code-executing agent?

A) A drop in the model's inference speed  
B) An increase in token cost  
C) Prompt caching failure  
D) The agent sending data to arbitrary external addresses  

**Answer: D**  
Explanation: The network boundary is an isolation means that uses an allowlist-based policy to prevent the agent from communicating with arbitrary external addresses.

---

**Question 4.** What is the most appropriate way to confirm that a defense actually works?

A) Evaluate periodically with known injection patterns and add the cases that get through to the evaluation set  
B) Just tell users that it is safe  
C) Design it once and never look at it again  
D) Checking only the network boundary is enough  

**Answer: A**  
Explanation: Defenses are also subject to evaluation. You can confirm actual operation only by periodically probing with known patterns and adding the cases that get through to the evaluation set to prevent regression.
