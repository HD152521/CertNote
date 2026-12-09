# Day 5 - Agent-to-Agent Integration and Choosing a Call Path

## 📌 Key Takeaways

- Judging only by what has been confirmed so far, the ways to integrate agents (or systems) narrow to three: **MCP, direct API tool calls, and delegation between agents (subagents)**.
- We **could not confirm** "a separate official specification solely for agent-to-agent communication" — today's content does not assume such a specification exists and treats the topic only as a choice among the three above.
- Whichever of the three you choose, deciding first the **data, permission, and audit requirements** to exchange at the boundary is the same as the patterns seen in Days 1-4.
- Changing one integration method can ripple into the others — check the scope of impact before changing a boundary.
- Today bridges the SOL domain (Day 1's "map of five areas") and the INT domain (Days 1-4) — if you have decided "how to divide the structure," today covers "what to connect that structure with."

## Comparing the Three Integration Methods

| Method | What it is | Boundary contract | Suitable situation |
|---|---|---|---|
| MCP | Exposes tools, resources, and prompts through a standardized protocol | Message formats and authorization flow set by the specification | When multiple clients reuse the same integration point (Day 3) |
| Direct API tool call | Ordinary tool use in which an agent calls a defined tool and receives the result | Tool definition (name, description, input schema) and return format | When there is only one call target and standardization overhead is unnecessary |
| Subagent delegation | Within a single agent orchestration, a lead agent hands off work to subagents | Delegation instructions and the return format for result summaries (see F36) | When splitting work into subtasks with isolated context |

- The three are on different layers. MCP and direct API concern "how does an agent call outside systems," while subagent delegation concerns "how is work divided within a single agent orchestration." Real systems often mix all three.

![MCP, direct API tool calls, and subagent delegation side by side, with data, permissions, and auditing set at each boundary](/diagrams/en/ccar-p-w4-d5-integration-paths.svg)

> ⚠️ **Trap**: On hearing "agent-to-agent integration," do not go looking first for a separate dedicated protocol. With the official evidence that can be confirmed now, the three above are the real options. If you design on the premise of an unconfirmed specification, you will have to redesign when that specification officially appears in a different form.

## What to Decide in the Boundary Contract

| What to check | Question that applies to all three methods |
|---|---|
| Data | Does sensitive information get mixed into the inputs and outputs that cross the boundary? |
| Permissions | Does the caller inherit all of the callee's permissions as is, or only a limited scope? |
| Auditing | Is a record kept of who called what and when? |

- These questions have the same shape as those already covered in Day 1 (deterministic wrapper), Day 2 (access control), and Day 4 (token scope) — even when the integration method changes, the items to check at the boundary repeat.

## Impact on Other Methods When You Change One

- If you change a feature that was exposed as an MCP server into a direct API tool call, the other clients that were reusing it lose that same integration point.
- If you change work handled by a subagent into a call to an external MCP server, instead of context isolation you gain the latency and failure modes of a network call.
- Before changing the integration method, first check "is there any other component that references this boundary?"

## 🧪 Hands-on

- Pick three hypothetical internal APIs, classify whether each would be exposed as an MCP **tool, resource, or prompt**, and write the reason in one line (for example, "real-time lookup feature → tool," "unchanging reference document → resource").
- Take the **remote MCP authorization flow** covered in Day 4 (authorization server discovery → client registration → user consent and token issuance → server token verification) and **draw it yourself as a sequence diagram** on paper or in a free diagramming tool.
- Do not actually obtain accounts, API keys, or tokens. This is a hands-on exercise that is complete with just your classification results and a hand-drawn diagram.

## 📖 Glossary

- **Choosing an integration method** : The design decision of whether to connect systems or agents with MCP, direct API, or subagent delegation.
- **Boundary contract** : An explicit agreement on the data, permission, and audit requirements to be kept when crossing an integration point.
- **Delegation** : Handing part of a task to another agent (a subagent) or another system.

## 📝 Practice Questions

**Question 1.** Based on the official evidence this curriculum has confirmed, what can be treated as an integration method between systems and agents?

A) A separate official specification solely for agent-to-agent communication  
B) MCP, direct API tool calls, and subagent delegation  
C) A blockchain-based consensus protocol  
D) Only a method in which a person manually copies and passes messages  

**Answer: B**  
Explanation: Today's content is limited to officially confirmed evidence (MCP, direct API tool calls, subagent delegation). We could not confirm an official specification for a separate "agent-to-agent protocol."

---

**Question 2.** What is the most fundamental difference between MCP and subagent delegation?

A) MCP is slow and subagents are always fast  
B) MCP is about calling outside systems, while subagent delegation is about dividing work within a single orchestration  
C) Subagent delegation does not need authorization  
D) They are just two different names for the same thing  

**Answer: B**  
Explanation: MCP (and direct API tool calls) is a matter of the layer where an agent calls outside systems, while subagent delegation is a matter of the layer that divides work inside one agent orchestration.

---

**Question 3.** When changing a feature that was exposed as an MCP server and reused by multiple clients into a direct API call, what should be checked first?

A) Font settings  
B) The impact on the other clients that referenced that integration point  
C) The server's disk capacity  
D) The number of lines of code  

**Answer: B**  
Explanation: Changing the integration method can affect other components that referenced that boundary. Check the scope of impact before changing.

---

**Question 4.** What should the boundary contract include in common across all three integration methods?

A) Data, permissions, auditing  
B) The fonts and colors to use  
C) Only the physical location of the server  
D) Marketing copy  

**Answer: A**  
Explanation: Whether you use MCP, direct API, or subagent delegation, the sensitivity of data crossing the boundary, the permission scope, and the audit record are items to check in common.
