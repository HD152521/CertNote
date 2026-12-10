# Day 2 - Plugins and MCP Connections (Claude Code)

## 📌 Key Takeaways

- A **plugin** is a unit that packages settings, hooks, skills, and MCP server connections as one bundle for distribution. It is used when handing the same configuration to a whole team, instead of copying settings files one by one.
- For an MCP server you can choose whether to connect it at **user scope** (all projects on this computer) or **project scope** (this repository only).
- The **tool definitions** of a connected MCP server take up context by themselves. The more servers you connect, the more tool descriptions the model has to read on every turn.
- **Managed MCP** refers to a way of accessing MCP servers that an organization has vetted and distributed in advance. Individual developers do not have to configure servers themselves.

## The MCP Concept, a One-Line Review

- What MCP is (an open protocol) and how a server provides tools, resources, and prompts were already covered in Block D4.
- This day narrows that concept down to "how to turn it on and set its scope in Claude Code settings". It does not cover the details of the MCP specification itself, such as transport and authentication.

## Plugins: Bundling and Distributing a Configuration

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

## Where to Connect an MCP Server: Scope

| Scope | Applies to | Suitable situation |
|---|---|---|
| User scope | All projects this user works on | Tools an individual uses often (for example, a personal notes server) |
| Project scope | Everyone working in this repository | Tools meaningful only in that project (for example, an internal issue-tracker server) |

- Choosing the wrong scope causes two kinds of problems. An internal-only server set at user scope needlessly takes up context even when working on other projects, and a personal tool set at project scope is left as a useless connection for other people in the same repository.

## The Context Cost of Connected MCP Servers

- The problem covered in Block D4 (F19), "the more tools there are, the more their definitions eat into context", applies as is when you connect several MCP servers.
- When you connect one MCP server, the names, descriptions, and input schemas of all the tools that server provides go into the model's context. If you connect 5 servers, 5 times as many tool definitions take up space on every turn.
- That is why you need the principle of "connect only the MCP servers you will actually use in this project". Connecting every server in advance, including ones you are not using right now, leads to wasted context.

> ⚠️ **Trap**: It is easy to think that the more MCP servers you connect, the more "things you can do" you gain, but in practice the cost of eating into the context budget on every turn grows along with it. It is better not to connect servers you will not use.

## A Taste of Managed MCP

- Instead of having each developer set an MCP server's address and credentials themselves, there is an approach in which the organization provides a list of servers it has vetted in advance, as managed servers.
- The point of managed MCP is that it moves the trust boundary of "the organization has checked this server's security and scope" up to the organization level. Each developer does not have to judge whether to trust a server every time.
- The detailed configuration method varies by operating environment, so this day covers only the level of "such an approach exists".

## 📖 Glossary

- **Plugin** : A package that bundles settings, hooks, skills, and MCP server connections into one for distribution.
- **User scope / project scope** : The criterion for whether an MCP server connection applies to all of this user's projects or only to this repository.
- **Managed MCP** : A way of accessing MCP servers that an organization has vetted and distributed in advance. Developers do not have to configure servers themselves.
- **Tool-definition context cost** : The amount of context that the names, descriptions, and schemas of the tools provided by connected MCP servers take up on every turn.

## 📝 Practice Questions

**Question 1.** Which best describes the role of a plugin in Claude Code?

A) It changes the model's weights  
B) It bundles a configuration such as settings, hooks, skills, and MCP server connections into one for distribution  
C) It increases the size of the context window  
D) It runs the model without a network connection  

**Answer: B**  
Explanation: A plugin is a unit that bundles the configuration a team needs to share (settings, hooks, skills, MCP connections) into a single package for distribution. It has nothing to do with the model itself or the size of the context window.

---

**Question 2.** Which scope is most suitable when connecting an MCP server used only for an internal issue tracker?

A) User scope - applies to all of this user's projects  
B) Project scope - applies to everyone working in this repository  
C) There is no need to specify a scope  
D) It is automatically applied to every Claude Code user in the world  

**Answer: B**  
Explanation: A server meaningful only in that project should be connected at project scope, so that everyone working in that repository uses the same tool while leaving no unnecessary connection when working on other projects.

---

**Question 3.** What problem arises if you connect more MCP servers than necessary?

A) The tool definitions each server provides all pile up in the context and eat into the context budget  
B) The model automatically ignores servers it does not use, so there is no cost  
C) The context cost is always constant regardless of the number of server connections  
D) You become unable to create plugins  

**Answer: A**  
Explanation: The tool names, descriptions, and schemas of each connected MCP server go into the context on every turn, so the more servers you connect, the more the context cost grows even if you do not actually use them.

---

**Question 4.** Which best describes what managed MCP changes?

A) The message format of the MCP protocol itself  
B) A subagent's allowed-tools list  
C) The number of tokens the model generates  
D) It moves the trust and security vetting of servers up to the organization level, so developers do not have to judge it directly each time  

**Answer: D**  
Explanation: Managed MCP is a way of accessing servers that an organization has vetted and distributed in advance, and it moves the burden of individual developers setting server addresses and credentials and judging whether to trust a server up to the organization level.
