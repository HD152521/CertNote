# Day 2 - Threat Modeling for AI Systems

## 📌 Key Takeaways

- Threat modeling is derived in the order "what are we protecting (assets) → where does trust end (trust boundary) → what can come in (attack surface)".
- Agent and MCP environments add threats different from traditional services — tools actually execute actions, and external content mixes into the model's next judgment.
- Pair each threat with a corresponding control so you avoid the state of "we know the threat but have no means to stop it".
- If Foundations covered the basic concepts of sandboxing and least privilege, here we draw the whole threat map that includes them.

## Start by Drawing Assets and Trust Boundaries

| Asset type | Example | Problem if lost |
|---|---|---|
| User data | Conversation content, uploaded files | Leakage, misuse |
| Credentials | API keys, OAuth tokens | Privilege takeover, secondary damage |
| Execution privileges | File writes, external API calls | Unintended actions executed |
| The model's judgment | The process of deciding the next action on its own | Judgment changes because of manipulated input |

![User input, tool results, and a remote MCP server enter the agent inside the trust boundary, and the agent accesses the assets: data, credentials, and execution privileges](/diagrams/en/ccar-p-w7-threat-model.svg)

- When setting the trust boundary, first decide **how far among user input, tool results, search results, and other agents' output to treat as trusted instructions**.

> ⚠️ **Trap**: The assumption "it's a result a tool returned, so it's safe" is an error that is easy to fall into when designing trust boundaries. Tool results (web pages, documents, responses from other systems) must be treated as **untrusted input**, just like user input.

## Threat Classification Specific to Agents and MCP

| Threat | Description | Segments it especially applies to |
|---|---|---|
| Indirect prompt injection | Hidden instructions inside external content fetched by a tool change the model's judgment | Web search, document reading, email handling |
| Tool misuse | The model calls a tool in an unintended way (excessive privileges, wrong target) | File writes, external API calls |
| Data leakage | The model includes sensitive context content in unintended output or tool calls | Logging, external transmission tools |
| Privilege boundary collapse | A subagent or MCP server operates with broader privileges than originally intended | Multi-agent, remote MCP |

## Connecting Threats to Controls

| Threat | Primary control | Secondary control |
|---|---|---|
| Indirect injection | Input isolation (separating instructions from data in compartments) | Human approval before sensitive actions |
| Tool misuse | Least privilege (grant only the needed tools and scope) | Designate actions requiring approval |
| Data leakage | Output validation | Logging and auditing access to sensitive data |
| Privilege boundary collapse | Separate privileges per subagent and MCP server | Periodic privilege review |

- Pair controls not one per threat, but in a structure where the secondary blocks it even if the primary is breached. The next day covers this "layered" concept in more detail.

## 📖 Glossary

- **Threat model** : An analysis that systematically organizes what is risky and which controls are needed, based on assets, trust boundaries, and attack surface.
- **Trust boundary** : The line that divides how far to treat inputs and instructions as trusted.
- **Attack surface** : All paths through which something outside can affect the system.
- **Indirect prompt injection** : An attack that manipulates the model's judgment with instructions hidden inside external content fetched by a tool.
- **Tool misuse** : A threat in which the model calls a tool in an unintended way or scope.
- **Least privilege** : The principle of granting only the scope of privileges that is strictly necessary.

## 📝 Practice Questions

**Question 1.** What is the most appropriate first thing to do in threat modeling an agent system?

A) Design controls first and classify threats later  
B) Adopt every available security solution first  
C) Threat modeling is unnecessary unless you use MCP  
D) Define the assets to protect and the trust boundaries first  

**Answer: D**  
Explanation: Threat modeling is derived in the order assets → trust boundaries → attack surface. If you choose controls first without defining assets and boundaries, they may not match the real threats.

---

**Question 2.** "Instructions hidden inside a web page fetched by a tool change the model's next action" corresponds to which threat?

A) Privilege boundary collapse  
B) Data leakage  
C) Model usage suspension  
D) Indirect prompt injection  

**Answer: D**  
Explanation: Instructions sneaking into external content fetched by a tool and manipulating the model's judgment exactly matches the definition of indirect prompt injection.

---

**Question 3.** What is the correct assessment of the assumption "results returned by a tool are always safe"?

A) Correct, tools are a trusted source  
B) Only internal tools may be trusted as an exception  
C) Wrong, tool results must also be treated as untrusted input, like user input  
D) Whether to trust is unrelated to threat modeling  

**Answer: C**  
Explanation: External content fetched by tools is a primary path for injection. Whether internal or external, it must be treated as untrusted input.

---

**Question 4.** What is the most suitable primary control for the threat of a subagent or remote MCP server operating with more privileges than needed?

A) Separate privileges per subagent and MCP server and apply least privilege  
B) Skip threat modeling  
C) Delete all logs  
D) Remove the trust boundary  

**Answer: A**  
Explanation: Privilege boundary collapse is addressed first by per-component privilege separation and least privilege. Deleting logs or removing boundaries actually enlarges the threat.
