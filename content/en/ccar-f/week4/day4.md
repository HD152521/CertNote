# Day 4 - What Is MCP?

## 📌 Key Takeaways

- **MCP (Model Context Protocol)** is an **open protocol** that connects AI applications with external tools and data.
- There are three roles: the **host** (the app the user works in), the **client** (the part inside the host that manages the connection), and the **server** (the side that provides tools and data).
- Without MCP, every app and every external system would need **its own different integration** (the number of integrations grows as apps × systems). MCP reduces this problem with **one common method**.
- The client and server need to **confirm which features each supports**. Revisions up to 2025-11-25 do this with an `initialize` handshake at connection start; the 2026-07-28 specification has no handshake and instead announces them **on every request via `_meta`** (version, capabilities) and through `server/discover`.
- The features an MCP server provides fall into three kinds: **tools, resources, and prompts**. Each has a different party in control (covered further on Day 5).

## The Problem MCP Solves: When Integrations Differ for Every App

- Up to Day 3 we covered attaching tools to the model by "defining them yourself." But if you want to use the same external system (for example, an internal database) from several apps, you have to write the integration code for that system **separately** in each app.
- With N apps and M external systems, the worst case is **N×M different integrations**. If a system changes, every app connected to it has to be fixed.
- MCP standardizes "how an app connects to an external system" into one, so that once you build a server, **every app that supports that method** can reuse it.

| Approach | Number of integrations | When a system changes |
|---|---|---|
| Direct integration per app | Worst case: number of apps × number of systems | Each connected app has to be fixed |
| Common protocol (MCP) | One server per system | Fix only the server and it carries over to every app that uses the method |

## Three Roles: Host, Client, Server

![A host application holds clients, and the clients connect to several MCP servers in the same way, exchanging tools, resources, and prompts](/diagrams/en/ccar-f-w4-mcp-host-client-server.svg)

| Role | What it does | Examples |
|---|---|---|
| Host | The application the user actually works in | Claude Code, a desktop app |
| Client | Manages the connection and communication with servers inside the host | The connection-management part built into the host |
| Server | The side that provides tools, resources, and prompts | A server that accesses an internal DB, a file system server |

- One host can connect to **several servers** at the same time. Each server operates independently, and the client communicates with all servers **in the same way**.

## How Each Side Announces Its Features: Capabilities

- A client and a server must tell each other "here are the features I support." This exchange of **capabilities** is how the client learns whether a server provides tools only, or resources and prompts as well.
- How they announce it depends on the specification revision. Legacy revisions (2025-11-25 and earlier) negotiate with an `initialize` handshake at connection start. The 2026-07-28 specification, which this text is based on, has **no negotiation handshake**: each request carries the version and client capabilities in `_meta`, and server capabilities are returned in the `server/discover` result (covered in detail in Week 5 Day 1).
- The message format itself uses a common specification called **JSON-RPC**, which distinguishes requests, responses, and notifications. Each request has an identifier, so you can match which response belongs to which request.

> ⚠️ **Trap**: It is easy to misread MCP as "a new feature that replaces tool use." In reality it **standardizes how tool use (tool_use/tool_result) from Days 1-3 is connected**. The basic principle by which the model calls tools doesn't change.

## The Three Features an MCP Server Provides

- Tools (the model calls them to execute), resources (data the app refers to), and prompts (templates the user selects and uses). The three differ in **who decides to use the feature**.
- The detailed distinctions and design criteria are covered on Day 5.

## 📖 Glossary

- **MCP (Model Context Protocol)**: An open protocol connecting AI applications with external tools and data.
- **Host**: The application the user actually works in. It holds an MCP client inside it.
- **MCP client**: The part inside the host that manages the connection and communication with MCP servers.
- **MCP server**: The side that provides tools, resources, and prompts.
- **Capabilities**: The information with which a client and server announce which features each supports. Legacy revisions send it in the `initialize` handshake; the 2026-07-28 specification sends it in request `_meta` and the `server/discover` result.
- **JSON-RPC**: A common message specification that exchanges requests, responses, and notifications, distinguishing them by identifiers.

## 📝 Practice Questions

**Question 1.** What is the core problem MCP is meant to solve?

A) Raising the model's response speed  
B) The growing number of integrations, because every app has to integrate with external systems in its own different way  
C) The model hallucinating  
D) Increasing the size of the model's context window  

**Answer: B**  
Explanation: If each app builds its own integration with external systems, the number of integrations can grow as apps × systems. MCP standardizes the connection method into one, so that one server can be reused by many apps.

---

**Question 2.** Which is the best example of an MCP "host"?

A) A server that accesses an internal database  
B) The application the user actually works in (for example, Claude Code)  
C) A message specification that distinguishes requests and responses by identifiers  
D) The input schema of a tool call  

**Answer: B**  
Explanation: The host is the application the user actually works in. A client inside it manages the connection with servers, and a server is the side that provides tools, resources, and prompts.

---

**Question 3.** Which best describes why MCP clients and servers announce their "capabilities" to each other?

A) To adjust response speed every time the model generates an answer  
B) To confirm which features (tools, resources, prompts, extensions, and so on) each side supports  
C) To end the session when the user logs out  
D) To decide whether to retry when a tool call fails  

**Answer: B**  
Explanation: Capabilities are the information that lets the client and server confirm which features each supports. Revisions up to 2025-11-25 send them in an `initialize` handshake at connection start; the 2026-07-28 specification has no handshake and sends them in request `_meta` and the `server/discover` result.

---

**Question 4.** Which best describes what happens when one host connects to several MCP servers?

A) You must learn a completely different communication method for each server  
B) The client communicates with every server in the same way (MCP)  
C) It can connect to only one server at a time  
D) The servers must communicate directly with each other  

**Answer: B**  
Explanation: The core of MCP is the common protocol. The host's client communicates with each of the servers in the same way, so even as servers multiply, you don't need to learn a new connection method.
