# Day 3 - MCP as an Internal Systems Integration Layer

## 📌 Key Takeaways

- If you expose an internal API as an MCP server, the many agents and clients that want to connect to that system can reuse **the same single server**.
- When designing an MCP server, decide the **server's scope of responsibility (authentication, auditing, scope limiting)** before deciding "which tools to expose."
- You do not need to build every internal system directly as an MCP server — **whether to build your own or use an existing MCP server (off-the-shelf)** is decided separately for each system.
- Besides tools, resources, and prompts, MCP has an area of optional features added to the specification called **extensions**. They are still relatively new, so cover them only within the scope of the specification documents.
- This area (MCP server design) extends Foundations F20-F24 (MCP concepts) into the enterprise responsibility of an "internal integration layer."

## Decide the MCP Server's Scope of Responsibility First

![An MCP server acts as an integration layer between multiple clients and internal systems, handling authentication, auditing, and scope limiting](/diagrams/en/ccar-p-w4-mcp-integration-layer.svg)

| Responsibility | What it decides |
|---|---|
| Authentication | Which clients and users can call this server |
| Auditing | Whether a record is kept of who called which tool and when |
| Scope limiting | How far into internal systems the tools this server exposes can reach |

- Only when the scope of responsibility is set first do the boundaries stay firm when you then design "which tools to expose and how many."
- Rather than a design in which a single MCP server reaches the entire internal system, splitting servers by system or business function and narrowing their scope also narrows the damage when an incident occurs.

## Build It or Use Off-the-Shelf

| Situation | Decision |
|---|---|
| An MCP server already exists for a widely used internal system (such as a well-known SaaS) | Evaluate the off-the-shelf server and check whether it meets your permission and auditing requirements |
| A proprietary in-house system | You must build it yourself — no off-the-shelf server can exist |
| Security or auditing requirements are unusual | Even if an off-the-shelf server exists, if it does not meet those requirements, build your own or add a wrapper around it |

> ⚠️ **Trap**: Do not decide right away that "an MCP server already exists, so just use it as is." If the off-the-shelf server's authentication and auditing fall short of internal requirements, you must wrap it in another boundary or build your own.

## Extensions Are Still New

- The MCP specification defines **extensions** such as Tasks, skills, and apps beyond tools, resources, and prompts, but this is a relatively recent addition.
- Extensions are negotiable optional features — they can be used only after the client and server confirm that each supports them (capability negotiation), and you must not assume every server supports them.
- When adopting extensions in an enterprise environment, judge only on "the scope the specification documents define" and do not invent use cases — the ecosystem is still settling in this area, so checking the specification directly is the safest way to learn the actual behavior.

## 📖 Glossary

- **MCP server design** : The work of setting scope of responsibility and interfaces in order to expose an internal system as MCP tools, resources, and prompts.
- **Tool scope** : The extent of the internal system that the tools an MCP server exposes can access.
- **Remote server** : An MCP server called over a network (rather than a local process).
- **Hosting** : The decision about where to run and operate an MCP server (internal infrastructure, cloud, and so on).
- **Extensions** : An optional feature area added to the MCP specification (Tasks, skills, apps, and so on). They can be used only if the client and server negotiate support for them.
- **Capability negotiation** : The procedure by which a client and server confirm at the start of a connection which features each supports.

## 📝 Practice Questions

**Question 1.** What should be decided first when exposing an internal system as an MCP server?

A) The number of tools to expose  
B) The server's scope of responsibility (authentication, auditing, scope limiting)  
C) The programming language to use  
D) The number of characters in tool names  

**Answer: B**  
Explanation: Only when the scope of responsibility is set first does tool design stay steady afterward. If you add tools before authentication, auditing, and scope limiting are decided, the boundaries collapse.

---

**Question 2.** Compared with a design in which one MCP server reaches the whole internal system, what is the advantage of splitting servers by system or business function?

A) Implementation always becomes more complex  
B) The damage is narrower when an incident occurs  
C) Authentication is no longer needed  
D) You do not need to write tool descriptions  

**Answer: B**  
Explanation: If you split servers by system or business function and narrow their scope, then even when one server has a problem, the damage is limited to that scope.

---

**Question 3.** What must you check before adopting an off-the-shelf MCP server?

A) The server's number of lines of code  
B) Whether the off-the-shelf server's authentication and auditing level meets internal requirements  
C) Whether the server name is in English  
D) How many languages the server supports  

**Answer: B**  
Explanation: Before using an off-the-shelf server as is, you must check whether its authentication and auditing level meets internal security and auditing requirements. If it falls short, you need an additional boundary or your own implementation.

---

**Question 4.** What is the correct attitude when adopting MCP extensions in an enterprise environment?

A) Assume every MCP server supports extensions and use them right away  
B) Judge within the scope the specification documents define, and confirm client and server support through capability negotiation  
C) It is always right not to use extensions  
D) Make up extension use cases yourself and formalize them in documents  

**Answer: B**  
Explanation: Extensions are still relatively new and are negotiable optional features. Judge only within the scope of the specification documents, and confirm through capability negotiation that the client and server actually support them.
