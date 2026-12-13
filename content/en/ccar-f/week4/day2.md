# Day 2 - Claude Code Subagents and Plugins

## 📌 Key Takeaways

**Subagents in Claude Code**

- A Claude Code **subagent** is a separate definition to which a lead agent hands off a specific task. Each runs in an **isolated context** and, when finished, returns only a summarized result to the lead agent.
- You can specify a narrow **allowed-tools list** for each subagent. It does not inherit every tool the lead agent has.
- Launching several subagents in parallel speeds up exploration, but because each fills its own context, the **combined token cost** goes up.
- When to hand work off is decided by asking "does the lead agent's context need to keep the intermediate steps of this subtask?" If it does not, isolating the work in a subagent is better.

**Plugins and MCP Connections (Claude Code)**

- A **plugin** is a unit that packages settings, hooks, skills, and MCP server connections as one bundle for distribution. It is used when handing the same configuration to a whole team, instead of copying settings files one by one.
- For an MCP server you can choose whether to connect it at **user scope** (all projects on this computer) or **project scope** (this repository only).
- The **tool definitions** of a connected MCP server take up context by themselves. The more servers you connect, the more tool descriptions the model has to read on every turn.
- **Managed MCP** refers to a way of accessing MCP servers that an organization has vetted and distributed in advance. Individual developers do not have to configure servers themselves.

## Subagents in Claude Code

### Lead Agent and Subagent, a One-Line Review

- The division of labor between lead and subagents and the concept of context isolation were already covered in Block D1. The lead agent splits subtasks and hands them to subagents, and a subagent works inside its own context and then returns **only a summary**.
- This day covers how to use that concept on a concrete tool, Claude Code. The focus is on **how to define** a subagent, **which tools to allow**, and **when it is invoked**.

### What It Means to Define a Subagent

- A subagent is a single **definition** with a name, a role description, and an allowed-tools list. The lead agent looks at these definitions, judges "is there a subagent that fits the current task?", and delegates.
- There are three main elements in a definition.

| Element | Role |
|---|---|
| Role description | The basis on which the lead agent judges "should I hand this task to this subagent?" |
| Allowed-tools list | The upper limit of the tools this subagent can actually use |
| Isolated context | The thoughts and intermediate results exchanged inside the subagent do not pile up in the lead agent's context |

- If the role description is vague, the lead agent either hands off unrelated tasks to that subagent or fails to hand off tasks that do fit. It is the same kind of problem as the tool-description quality issue (Block D4).

### Why Limit the Tools

![When a lead agent delegates a task to a subagent, the subagent uses only a limited set of tools inside its own context and returns only a summary](/diagrams/en/ccar-f-w10-subagent-delegate.svg)

- If you allow a subagent every tool the lead agent has, the point of isolation shrinks, because every subagent can then use even dangerous tools (for example, file deletion or deployment).
- Narrowing the allowed tools gets you two things at once.
  - **Safety**: The range of what this subagent can do becomes clear.
  - **Focus**: The shorter the tool list, the fewer options the subagent can choose from on each turn, so it is less likely to stray from its task.

### Think About Context Cost

- Each time you launch a subagent, the tokens spent on "reading the role description + doing the actual work" build up fresh in **that subagent's own context**. The lead agent cannot see that process, but the cost is billed all the same.
- If you launch 3 subagents in parallel, the lead agent's context stays clean, but total token usage can grow by as many times as there are subagents.
- So first judge "is this subtask valuable enough to be worth keeping the context clean?" If you split even short, simple subtasks into subagents, the overhead of delegation itself can exceed the benefit.

> ⚠️ **Trap**: The idea that "the more subagents, the better" is wrong. Subagents pay off only **when isolating the context is worth it**; otherwise they only add invocation and coordination overhead.

### When to Hand Work Off to a Subagent

| Situation | Good candidate for a subagent? | Reason |
|---|---|---|
| An exploration task that scans a large codebase for a particular pattern | Good | The huge intermediate results of the exploration do not need to stay in the lead's context |
| Making a one-line edit right away to a file the lead agent was already working on | Bad | There are almost no intermediate steps to isolate, so it only adds delegation overhead |
| Handling several independent subtasks at once | Good | Parallel processing can cut the total time |
| A task with detailed information that must be referenced right away on the next turn | Bad | Only a summary comes back, so the details disappear from the lead's context |

## Plugins and MCP Connections (Claude Code)

### The MCP Concept, a One-Line Review

- What MCP is (an open protocol) and how a server provides tools, resources, and prompts were already covered in Block D4.
- This day narrows that concept down to "how to turn it on and set its scope in Claude Code settings". It does not cover the details of the MCP specification itself, such as transport and authentication.

### Plugins: Bundling and Distributing a Configuration

![A plugin is a package that bundles settings, hooks, skills, and MCP server connections into one for distribution](/diagrams/en/ccar-f-w10-plugin-bundle.svg)

- Instead of re-aligning CLAUDE.md, permission rules, hooks, skills, and MCP connections one by one every time a new member joins the team, you hand over a configuration that is already set up as a single plugin.
- The components a plugin can bundle are usually as follows.

| Bundled element | Role |
|---|---|
| Settings (permissions, etc.) | Allow and deny rules, permission modes |
| Hooks | Deterministic automation (formatting, checks) |
| Skills | Reusable procedures |
| MCP server connections | Access to external tools and data |

- With a plugin, "which tools can this team access" is managed by the version of a single plugin. It prevents a state in which each member's settings differ slightly.

### Where to Connect an MCP Server: Scope

| Scope | Applies to | Suitable situation |
|---|---|---|
| User scope | All projects this user works on | Tools an individual uses often (for example, a personal notes server) |
| Project scope | Everyone working in this repository | Tools meaningful only in that project (for example, an internal issue-tracker server) |

- Choosing the wrong scope causes two kinds of problems. An internal-only server set at user scope needlessly takes up context even when working on other projects, and a personal tool set at project scope is left as a useless connection for other people in the same repository.

### The Context Cost of Connected MCP Servers

- The problem covered in Block D4 (F19), "the more tools there are, the more their definitions eat into context", applies as is when you connect several MCP servers.
- When you connect one MCP server, the names, descriptions, and input schemas of all the tools that server provides go into the model's context. If you connect 5 servers, 5 times as many tool definitions take up space on every turn.
- That is why you need the principle of "connect only the MCP servers you will actually use in this project". Connecting every server in advance, including ones you are not using right now, leads to wasted context.

> ⚠️ **Trap**: It is easy to think that the more MCP servers you connect, the more "things you can do" you gain, but in practice the cost of eating into the context budget on every turn grows along with it. It is better not to connect servers you will not use.

### A Taste of Managed MCP

- Instead of having each developer set an MCP server's address and credentials themselves, there is an approach in which the organization provides a list of servers it has vetted in advance, as managed servers.
- The point of managed MCP is that it moves the trust boundary of "the organization has checked this server's security and scope" up to the organization level. Each developer does not have to judge whether to trust a server every time.
- The detailed configuration method varies by operating environment, so this day covers only the level of "such an approach exists".

## 📖 Glossary

- **Subagent definition** : A single unit, with a role description and an allowed-tools list, to which a lead agent can delegate.
- **Isolated context** : A structure in which the thoughts and intermediate results exchanged inside a subagent do not pile up in the lead agent's context window.
- **Allowed-tools list** : A narrowly specified upper limit on the tools a subagent can actually use.
- **Delegation overhead** : The cost of invoking a subagent and coordinating its results. The simpler the task, the more easily this cost exceeds the benefit.
- **Combined token cost** : The sum of the context tokens that build up separately for each subagent. It grows as parallel subagents increase.
- **Plugin** : A package that bundles settings, hooks, skills, and MCP server connections into one for distribution.
- **User scope / project scope** : The criterion for whether an MCP server connection applies to all of this user's projects or only to this repository.
- **Managed MCP** : A way of accessing MCP servers that an organization has vetted and distributed in advance. Developers do not have to configure servers themselves.
- **Tool-definition context cost** : The amount of context that the names, descriptions, and schemas of the tools provided by connected MCP servers take up on every turn.

## 📝 Practice Questions

**Question 1.** What does a Claude Code subagent return to the lead agent?

A) All the intermediate thoughts and tool-call logs accumulated in the subagent's context  
B) A summary of the task result  
C) The full configuration files of the tools the subagent used  
D) A command that wipes the lead agent's entire context window  

**Answer: B**  
Explanation: A subagent works inside an isolated context and returns only a summarized result to the lead agent. The intermediate process stays only in the subagent's context and is not passed to the lead agent.

---

**Question 2.** Which best describes the main reason for specifying a narrow allowed-tools list for a subagent?

A) Because a long tool list causes compile errors  
B) Because it makes the safety range clear and reduces the options, raising focus on the task  
C) Because a subagent originally cannot use any tools  
D) Because all of the lead agent's tools must be disabled  

**Answer: B**  
Explanation: Narrowing the allowed tools makes the range of what that subagent can do clear (safety), and it reduces the options available on each turn, making it less likely to stray from its task (focus).

---

**Question 3.** Which of the following is the **least suitable** case for handing off to a subagent?

A) An exploration task that scans a large codebase for a particular pattern  
B) Handling several mutually independent subtasks at once  
C) Making a one-line fix right away to a file the lead agent has just opened  
D) An investigation task whose intermediate results are huge and you do not want to keep in the lead's context  

**Answer: C**  
Explanation: A simple, immediate task with almost no intermediate steps worth isolating only adds delegation overhead. The more a task involves exploration, parallelism, or large intermediate results, the greater the benefit of handing it off to a subagent.

---

**Question 4.** What grows along with launching several subagents in parallel?

A) The number of tokens accumulating in the lead agent's context window  
B) The number of lines of server-side code  
C) The combined token cost, which can grow by as many times as there are subagents  
D) The kinds of tools a subagent can use (they grow automatically)  

**Answer: C**  
Explanation: Each subagent builds up its own separate context, so total token usage (the combined token cost) can grow by as many times as there are subagents launched in parallel. The lead agent's own context, in contrast, stays clean.

---

**Question 5.** Which best describes the role of a plugin in Claude Code?

A) It changes the model's weights  
B) It bundles a configuration such as settings, hooks, skills, and MCP server connections into one for distribution  
C) It increases the size of the context window  
D) It runs the model without a network connection  

**Answer: B**  
Explanation: A plugin is a unit that bundles the configuration a team needs to share (settings, hooks, skills, MCP connections) into a single package for distribution. It has nothing to do with the model itself or the size of the context window.

---

**Question 6.** Which scope is most suitable when connecting an MCP server used only for an internal issue tracker?

A) User scope - applies to all of this user's projects  
B) Project scope - applies to everyone working in this repository  
C) There is no need to specify a scope  
D) It is automatically applied to every Claude Code user in the world  

**Answer: B**  
Explanation: A server meaningful only in that project should be connected at project scope, so that everyone working in that repository uses the same tool while leaving no unnecessary connection when working on other projects.

---

**Question 7.** What problem arises if you connect more MCP servers than necessary?

A) The tool definitions each server provides all pile up in the context and eat into the context budget  
B) The model automatically ignores servers it does not use, so there is no cost  
C) The context cost is always constant regardless of the number of server connections  
D) You become unable to create plugins  

**Answer: A**  
Explanation: The tool names, descriptions, and schemas of each connected MCP server go into the context on every turn, so the more servers you connect, the more the context cost grows even if you do not actually use them.

---

**Question 8.** Which best describes what managed MCP changes?

A) The message format of the MCP protocol itself  
B) A subagent's allowed-tools list  
C) The number of tokens the model generates  
D) It moves the trust and security vetting of servers up to the organization level, so developers do not have to judge it directly each time  

**Answer: D**  
Explanation: Managed MCP is a way of accessing servers that an organization has vetted and distributed in advance, and it moves the burden of individual developers setting server addresses and credentials and judging whether to trust a server up to the organization level.
