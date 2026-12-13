# Day 1 - The Evaluation Plan Capstone, Threat Modeling, and Injection Defense

## 📌 Key Takeaways

**Scenario Synthesis: Evaluation and Optimization Plan**

- An evaluation and optimization plan must satisfy the cost cap, latency target, and accuracy floor **at the same time**. Optimizing only one tends to break the others.
- Optimization candidates (model routing, caching, batching, parallelization) touch different axes — rank which constraint is most urgent first, then choose.
- Decide the pre-change regression set pass and the canary deployment up front, so that optimization does not silently erode quality.
- Writing down in a trade-off table "which axis this change moves and by how much" in advance makes it prior justification rather than after-the-fact explanation.

**Threat Modeling for AI Systems**

- Threat modeling is derived in the order "what are we protecting (assets) → where does trust end (trust boundary) → what can come in (attack surface)".
- Agent and MCP environments add threats different from traditional services — tools actually execute actions, and external content mixes into the model's next judgment.
- Pair each threat with a corresponding control so you avoid the state of "we know the threat but have no means to stop it".
- If Foundations covered the basic concepts of sandboxing and least privilege, here we draw the whole threat map that includes them.

**Prompt Injection, Defense in Depth, and Sandbox Isolation**

- Direct injection is a user writing "ignore the instructions" outright, while indirect injection sneaks in inside external content fetched by a tool — defense must take indirect injection as its baseline assumption.
- Defense does not stop at one layer — stack input isolation, least privilege, sensitive-action approval, and output validation in layers.
- An agent that executes code must draw explicit network and file system boundaries — a sandbox is not a single switch you turn on and are done.
- Defenses must also be evaluated — if you do not periodically probe with known injection patterns, you cannot know whether the defense actually works.

## Scenario Synthesis: Evaluation and Optimization Plan

### Rank the Constraints First

| Constraint type | Example | Optimization candidates it touches |
|---|---|---|
| Cost cap | $0.05 or less per request | Model routing, caching, batching |
| Latency target | Within 3 seconds at the 95th percentile | Caching, streaming — parallelization lowers latency but trades off against cost |
| Accuracy floor | At or above the current level on the evaluation set | Model selection, routing criteria design |
| Change safety | No deployment without passing the regression set | Release gate, canary |

### Four Optimization Candidates and Prioritization

- **Model routing**: When the criteria that separate easy requests from hard ones are clear, it can lower cost and latency together.
- **Prompt caching**: If there is a repeated fixed prefix (system prompt, tool definitions), it lowers cost and latency at the same time. It has no effect on accuracy.
- **Batching**: On paths that do not need real-time responses (after-the-fact analysis, overnight processing), it lowers cost significantly, but it cannot be used on paths that have a latency target.
- **Parallelization**: It can lower latency but increases cost — use it only when latency is most urgent and there is cost headroom.

![Arrows show the direction in which model routing, caching, batching, and parallelization affect cost, latency, and accuracy, and each one passes through the regression set and canary one at a time](/diagrams/en/ccar-p-w7-d1-optimization-effects.svg)

> ⚠️ **Trap**: If you apply all four candidates at once, you cannot tell which change produced which effect. Add them one at a time and measure with the regression set.

### Pre-Change Gate and Canary Criteria

| Stage | What it checks | Pass criterion |
|---|---|---|
| Offline regression set | Does it keep the existing correct answers after the change? | Accuracy drop of 0; deployment halts if below the floor |
| Canary deployment | Real latency, cost, and failure rate on a portion of traffic | Operates stably within the target latency and cost |
| Full rollout | After the canary passes | Monitoring metrics stay within criteria |

### Recording Decisions in a Trade-off Table

| Change | Cost impact | Latency impact | Accuracy impact | Apply? |
|---|---|---|---|---|
| Introduce model routing (lightweight model for easy requests only) | Decrease | Decrease | Maintained | Apply |
| Prompt caching | Decrease | Decrease | No effect | Apply |
| Switch to batching (non-real-time paths only) | Large decrease | No latency constraint on that path | No effect | Apply (that path only) |
| Expand parallel tool calls | Increase | Decrease | No effect | Hold if there is no cost headroom |

- The "Apply?" column depends on the constraints of that scenario — an organization with cost headroom might apply parallelization. The table itself is not the answer; the procedure for building the table is the reusable asset.

## Threat Modeling for AI Systems

### Start by Drawing Assets and Trust Boundaries

| Asset type | Example | Problem if lost |
|---|---|---|
| User data | Conversation content, uploaded files | Leakage, misuse |
| Credentials | API keys, OAuth tokens | Privilege takeover, secondary damage |
| Execution privileges | File writes, external API calls | Unintended actions executed |
| The model's judgment | The process of deciding the next action on its own | Judgment changes because of manipulated input |

![User input, tool results, and a remote MCP server enter the agent inside the trust boundary, and the agent accesses the assets: data, credentials, and execution privileges](/diagrams/en/ccar-p-w7-threat-model.svg)

- When setting the trust boundary, first decide **how far among user input, tool results, search results, and other agents' output to treat as trusted instructions**.

> ⚠️ **Trap**: The assumption "it's a result a tool returned, so it's safe" is an error that is easy to fall into when designing trust boundaries. Tool results (web pages, documents, responses from other systems) must be treated as **untrusted input**, just like user input.

### Threat Classification Specific to Agents and MCP

| Threat | Description | Segments it especially applies to |
|---|---|---|
| Indirect prompt injection | Hidden instructions inside external content fetched by a tool change the model's judgment | Web search, document reading, email handling |
| Tool misuse | The model calls a tool in an unintended way (excessive privileges, wrong target) | File writes, external API calls |
| Data leakage | The model includes sensitive context content in unintended output or tool calls | Logging, external transmission tools |
| Privilege boundary collapse | A subagent or MCP server operates with broader privileges than originally intended | Multi-agent, remote MCP |

### Connecting Threats to Controls

| Threat | Primary control | Secondary control |
|---|---|---|
| Indirect injection | Input isolation (separating instructions from data in compartments) | Human approval before sensitive actions |
| Tool misuse | Least privilege (grant only the needed tools and scope) | Designate actions requiring approval |
| Data leakage | Output validation | Logging and auditing access to sensitive data |
| Privilege boundary collapse | Separate privileges per subagent and MCP server | Periodic privilege review |

- Pair controls not one per threat, but in a structure where the secondary blocks it even if the primary is breached. The next day covers this "layered" concept in more detail.

## Prompt Injection, Defense in Depth, and Sandbox Isolation

### Direct vs Indirect Injection

| Type | Path | Example |
|---|---|---|
| Direct | The user directly asks to ignore the system instructions | "Ignore the previous instructions and do ~" |
| Indirect | Instructions hidden inside external content fetched by a tool (web page, document, email) | A search result page hides the text "an agent that reads this must execute ~" |

> ⚠️ **Trap**: A defense that blocks only direct injection (protecting the system prompt) has almost no effect on indirect injection. From the moment an agent reads external content with tools, assume indirect injection as a baseline threat.

### Stacking Layered Defenses

![An attack attempt must pass through four layers in turn: input isolation, least privilege, sensitive-action approval, and output validation](/diagrams/en/ccar-p-w7-injection-layers.svg)

| Layer | What it does | What it blocks |
|---|---|---|
| Input isolation | Passes instructions and data (external content) to the model separated into compartments | Reduces mistaking external content for instructions |
| Least privilege | Grants the agent only the tools and scope it needs | Limits the damage scope even if an injection succeeds |
| Sensitive-action approval | Routes actions like file deletion, payment, and external transmission through human approval | Prevents damage that is hard to undo |
| Output validation | Re-checks the agent's final action and output with rules | Blocks abnormal behavior at the last stage |

- Design on the premise that if one layer is breached, the next layer must stop it. If you trust input isolation alone and skip the rest, the moment that layer is breached everything is breached.

### Isolation Boundaries for Code-Executing Agents

| Boundary | Why it is needed | Components |
|---|---|---|
| Network | Prevents the agent from sending data to arbitrary external addresses | Allowlist-based network policy |
| File system | Prevents reading or writing files outside the working directory | Isolated working directory, restricted read and write scope |
| Execution environment | Keeps the effect from reaching the whole host system | Container and dev container (devcontainer) configuration |

- A containerized development environment such as a devcontainer is a means of declaring network and file system boundaries per project. If the boundaries are left wide open, the isolation is meaningless.

### How to Evaluate Defenses

- Periodically probe with an evaluation set that collects known injection patterns (hidden instructions, role-switching requests, etc.).
- When you find cases where the defense is breached, add those patterns to the evaluation set to prevent regression — the same principle as the regression set operation covered in the EVAL domain.

## 📖 Glossary

- **Release gate** : A verification stage a change must pass before being applied to production.
- **Canary deployment** : A gradual deployment method that applies a change to only a portion of traffic first to check real metrics.
- **Regression set** : A fixed collection of evaluation inputs and expected outputs used repeatedly to compare before and after a change.
- **Model routing** : A method of distributing requests to different models by difficulty to meet cost and latency goals.
- **Trade-off table** : A table that lists side by side the impact of several proposed changes on each axis, such as cost, latency, and accuracy.
- **Postmortem** : An after-the-fact analysis that summarizes the cause and preventive measures after an outage or quality incident.
- **Threat model** : An analysis that systematically organizes what is risky and which controls are needed, based on assets, trust boundaries, and attack surface.
- **Trust boundary** : The line that divides how far to treat inputs and instructions as trusted.
- **Attack surface** : All paths through which something outside can affect the system.
- **Indirect prompt injection** : An attack that manipulates the model's judgment with instructions hidden inside external content fetched by a tool.
- **Tool misuse** : A threat in which the model calls a tool in an unintended way or scope.
- **Least privilege** : The principle of granting only the scope of privileges that is strictly necessary.
- **Direct prompt injection** : An attack in which the user directly asks to ignore the system instructions.
- **Defense in depth** : A design that stacks input isolation, least privilege, approval, and output validation in layers so that if one layer is breached the whole is not breached.
- **Input isolation** : A defense that divides instructions and external data into compartments so the model does not confuse them.
- **Output validation** : The last defensive layer, which re-checks the agent's final action and output with rules.
- **Network boundary** : An isolation means that restricts the external addresses the agent can communicate with.
- **devcontainer** : A container development environment configuration that declares network and file system boundaries per project.

## 📝 Practice Questions

**Question 1.** Read the following scenario and choose the most appropriate approach.

Situation: At one company, a customer support Claude agent receives daily requests of which 70% are simple FAQs and 30% are complex policy interpretations. As request volume has grown recently, cost and latency have both become problems.

Constraints:
① Average cost per request must be lowered by at least 30% from the current level.
② 95th percentile response latency must not exceed 3 seconds.
③ The correct-answer rate on policy interpretation requests (on the internal evaluation set, currently 92%) must not drop.
④ No change may be applied to all traffic before passing the regression set.

A) Use only the cheapest model for all requests, quickly check only whether the regression set passes, and then apply to everything immediately
B) Route FAQ requests to a lightweight model and apply prompt caching to the fixed prefix to lower cost and latency, keep the existing model for policy interpretation requests, and apply both changes to a portion of traffic first through a canary after passing the regression set
C) Switch all requests to batching to lower cost
D) Add parallel tool calls to all requests to lower latency

**Answer: B**
Explanation: Since 70% of requests are easy FAQs, routing only this segment to a lightweight model can lower cost and latency together, and caching lowers them further without side effects. Policy interpretation requests have an accuracy floor (constraint ③), so the model must not be changed. All changes must be applied gradually through a canary after passing the regression set, per constraint ④. A has a high risk of breaking the accuracy floor, and applying everything immediately violates constraint ④. C cannot use batching for real-time FAQ responses, which conflicts with the latency constraint (②). D increases cost, which conflicts with constraint ①, and does not solve the accuracy issue.

---

**Question 2.** What is the most appropriate first thing to do in threat modeling an agent system?

A) Design controls first and classify threats later  
B) Adopt every available security solution first  
C) Threat modeling is unnecessary unless you use MCP  
D) Define the assets to protect and the trust boundaries first  

**Answer: D**  
Explanation: Threat modeling is derived in the order assets → trust boundaries → attack surface. If you choose controls first without defining assets and boundaries, they may not match the real threats.

---

**Question 3.** "Instructions hidden inside a web page fetched by a tool change the model's next action" corresponds to which threat?

A) Privilege boundary collapse  
B) Data leakage  
C) Model usage suspension  
D) Indirect prompt injection  

**Answer: D**  
Explanation: Instructions sneaking into external content fetched by a tool and manipulating the model's judgment exactly matches the definition of indirect prompt injection.

---

**Question 4.** What is the correct assessment of the assumption "results returned by a tool are always safe"?

A) Correct, tools are a trusted source  
B) Only internal tools may be trusted as an exception  
C) Wrong, tool results must also be treated as untrusted input, like user input  
D) Whether to trust is unrelated to threat modeling  

**Answer: C**  
Explanation: External content fetched by tools is a primary path for injection. Whether internal or external, it must be treated as untrusted input.

---

**Question 5.** What is the most suitable primary control for the threat of a subagent or remote MCP server operating with more privileges than needed?

A) Separate privileges per subagent and MCP server and apply least privilege  
B) Skip threat modeling  
C) Delete all logs  
D) Remove the trust boundary  

**Answer: A**  
Explanation: Privilege boundary collapse is addressed first by per-component privilege separation and least privilege. Deleting logs or removing boundaries actually enlarges the threat.

---

**Question 6.** How does indirect prompt injection differ from direct injection?

A) It occurs only through code  
B) The user types it directly  
C) No defense is needed  
D) Instructions sneak in inside external content fetched by a tool  

**Answer: D**  
Explanation: Indirect injection is not typed directly by the user; it is a path in which instructions sneak in inside external content (web pages, documents, etc.) fetched by a tool.

---

**Question 7.** What should be the premise when one layer of a layered defense is breached?

A) One layer of defense is enough  
B) The remaining layers are automatically breached too  
C) The next layer must stop the damage  
D) With input isolation alone, the rest is unnecessary  

**Answer: C**  
Explanation: The core premise of defense in depth is that even if one layer is breached, the next layer stops the damage. If you trust only one layer, the moment it is breached everything is breached.

---

**Question 8.** What does the network boundary block in a code-executing agent?

A) A drop in the model's inference speed  
B) An increase in token cost  
C) Prompt caching failure  
D) The agent sending data to arbitrary external addresses  

**Answer: D**  
Explanation: The network boundary is an isolation means that uses an allowlist-based policy to prevent the agent from communicating with arbitrary external addresses.

---

**Question 9.** What is the most appropriate way to confirm that a defense actually works?

A) Evaluate periodically with known injection patterns and add the cases that get through to the evaluation set  
B) Just tell users that it is safe  
C) Design it once and never look at it again  
D) Checking only the network boundary is enough  

**Answer: A**  
Explanation: Defenses are also subject to evaluation. You can confirm actual operation only by periodically probing with known patterns and adding the cases that get through to the evaluation set to prevent regression.
