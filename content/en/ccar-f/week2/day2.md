# Day 2 - Built-in and Server Tools, and an Introduction to MCP

## 📌 Key Takeaways

**Built-in and Server Tools, and Handling Large Tool Sets**

- **Server tools** that the provider has prebuilt (search, code execution, and so on) can be used right away without implementing them yourself.
- When tools grow to dozens or hundreds, the names, descriptions, and schemas of all the tools **crowd out the context window**.
- The solution to this problem is not to make the tools smarter but a **structure that finds and loads only the needed tools at the time**: tool search.
- **Programmatic tool calling** is a pattern in which the model writes several calls as code and hands them to an execution environment in one go, reducing the number of round trips and the amount of intermediate results piling up in the context.
- The approach of "load all the tools up front, however many there are" works only when the number of tools is small. At scale, **tool context management** itself must be treated as a design problem.

**What Is MCP?**

- **MCP (Model Context Protocol)** is an **open protocol** that connects AI applications with external tools and data.
- There are three roles: the **host** (the app the user works in), the **client** (the part inside the host that manages the connection), and the **server** (the side that provides tools and data).
- Without MCP, every app and every external system would need **its own different integration** (the number of integrations grows as apps × systems). MCP reduces this problem with **one common method**.
- The client and server need to **confirm which features each supports**. Revisions up to 2025-11-25 do this with an `initialize` handshake at connection start; the 2026-07-28 specification has no handshake and instead announces them **on every request via `_meta`** (version, capabilities) and through `server/discover`.
- The features an MCP server provides fall into three kinds: **tools, resources, and prompts**. Each has a different party in control (covered further on Day 5).

## Built-in and Server Tools, and Handling Large Tool Sets

### Built-in and Server Tools: Features You Don't Have to Build

- Commonly needed features such as search and code execution can be offered as **server tools**, prebuilt by the provider.
- Compared with custom tools (client tools) that you implement yourself:

| Aspect | Custom (client) tool | Server tool |
|---|---|---|
| Implementation responsibility | You build and operate it | The provider has already implemented it |
| Where it runs | Your own app | The provider's environment |
| Customization | Freely possible | Only within the range provided |
| Best suited for | Access to internal systems and proprietary data | Quickly attaching general-purpose features (search, code execution, and so on) |

### Problems That Arise When Tools Multiply

- A single tool definition (name, description, schema) may look small, but when dozens or hundreds pile up, they take up **a substantial part of the context window**.
- This is not only a matter of "costs rise." When the model chooses among dozens of similar tools, **confusion increases and selection quality drops.**

![Loading every tool definition up front lets tool descriptions fill most of the context window, but with tool search only the needed tools are found and loaded at the time, saving the window](/diagrams/en/ccar-f-w4-tool-context-crowding.svg)

> ⚠️ **Trap**: The Day 1 remedy, "describe the tools better and confusion goes down," hits its limit once the number of tools passes a few dozen. Regardless of description quality, there is a point where you need **a structure that doesn't show everything in the first place**.

### Tool Search: Find and Load When Needed

- Instead of putting every tool definition in up front, it **finds by search** "the tools likely to be needed for this task right now" and puts them into the context only at that moment.
- By analogy, it is like looking up the words you need when you need them instead of memorizing the whole dictionary. Normally the dictionary doesn't take up any context.
- This approach pays off more the more tools there are. If there are only 5 tools, there is no need to add a search step.

### Programmatic Tool Calling

- Basic tool use repeats "one call → one result → next judgment." For tasks that need many calls, intermediate results pile up in the context on every round trip.
- In programmatic tool calling, the model **bundles several tool calls into code**, hands it to an execution environment in one go, and receives only the final result it needs.
- For example, a task like "look up 100 items one by one and compute the total" can be handled with one run of code containing a loop instead of 100 separate round trips.

![Basic tool calls piling results into context versus programmatic calling that returns only the final result](/diagrams/en/ccar-f-w2-programmatic-tool-calling.svg)

| Approach | Number of round trips | How much intermediate result stays in the context |
|---|---|---|
| Repeating basic tool calls | One per task step | The result of every step piles up |
| Programmatic tool calling | One code execution | Only the final result can be kept |

### Tool Context Management as a Design Task

- When the number of tools is small, loading everything up front is no problem. An organization whose tool set is growing must decide the following at the design stage.
  - Which tools to load **always** and which to have found **by search**.
  - Whether to introduce **programmatic calling** in areas with a lot of repetitive work.
  - Whether to recheck the context cost of the whole set every time you add tools.

## What Is MCP?

### The Problem MCP Solves: When Integrations Differ for Every App

- Up to Day 3 we covered attaching tools to the model by "defining them yourself." But if you want to use the same external system (for example, an internal database) from several apps, you have to write the integration code for that system **separately** in each app.
- With N apps and M external systems, the worst case is **N×M different integrations**. If a system changes, every app connected to it has to be fixed.
- MCP standardizes "how an app connects to an external system" into one, so that once you build a server, **every app that supports that method** can reuse it.

| Approach | Number of integrations | When a system changes |
|---|---|---|
| Direct integration per app | Worst case: number of apps × number of systems | Each connected app has to be fixed |
| Common protocol (MCP) | One server per system | Fix only the server and it carries over to every app that uses the method |

### Three Roles: Host, Client, Server

![A host application holds clients, and the clients connect to several MCP servers in the same way, exchanging tools, resources, and prompts](/diagrams/en/ccar-f-w4-mcp-host-client-server.svg)

| Role | What it does | Examples |
|---|---|---|
| Host | The application the user actually works in | Claude Code, a desktop app |
| Client | Manages the connection and communication with servers inside the host | The connection-management part built into the host |
| Server | The side that provides tools, resources, and prompts | A server that accesses an internal DB, a file system server |

- One host can connect to **several servers** at the same time. Each server operates independently, and the client communicates with all servers **in the same way**.

### How Each Side Announces Its Features: Capabilities

- A client and a server must tell each other "here are the features I support." This exchange of **capabilities** is how the client learns whether a server provides tools only, or resources and prompts as well.
- How they announce it depends on the specification revision. Legacy revisions (2025-11-25 and earlier) negotiate with an `initialize` handshake at connection start. The 2026-07-28 specification, which this text is based on, has **no negotiation handshake**: each request carries the version and client capabilities in `_meta`, and server capabilities are returned in the `server/discover` result (covered in detail in Week 5 Day 1).
- The message format itself uses a common specification called **JSON-RPC**, which distinguishes requests, responses, and notifications. Each request has an identifier, so you can match which response belongs to which request.

> ⚠️ **Trap**: It is easy to misread MCP as "a new feature that replaces tool use." In reality it **standardizes how tool use (tool_use/tool_result) from Days 1-3 is connected**. The basic principle by which the model calls tools doesn't change.

### The Three Features an MCP Server Provides

- Tools (the model calls them to execute), resources (data the app refers to), and prompts (templates the user selects and uses). The three differ in **who decides to use the feature**.
- The detailed distinctions and design criteria are covered on Day 5.

## 📖 Glossary

- **Server tool**: A tool the provider has prebuilt. General-purpose features such as search and code execution can be used right away without building them yourself.
- **Tool search**: A pattern that doesn't load all tools up front but finds the needed tools at the time and loads them into the context.
- **Programmatic tool calling**: A pattern that bundles several tool calls into code, executes them at once, and receives only the final result.
- **Tool context management**: The overall design (search, programmatic calling, and so on) for reducing the crowding of the context window as the number of tools grows.
- **MCP (Model Context Protocol)**: An open protocol connecting AI applications with external tools and data.
- **Host**: The application the user actually works in. It holds an MCP client inside it.
- **MCP client**: The part inside the host that manages the connection and communication with MCP servers.
- **MCP server**: The side that provides tools, resources, and prompts.
- **Capabilities**: The information with which a client and server announce which features each supports. Legacy revisions send it in the `initialize` handshake; the 2026-07-28 specification sends it in request `_meta` and the `server/discover` result.
- **JSON-RPC**: A common message specification that exchanges requests, responses, and notifications, distinguishing them by identifiers.

## 📝 Practice Questions

**Question 1.** Which best describes a server tool?

A) It must be implemented directly inside the user's app  
B) It is a feature the provider has already implemented, and it can be used right away without building it  
C) It always runs slower than a custom tool  
D) It can access only proprietary internal data  

**Answer: B**  
Explanation: A server tool is a feature the provider side has already implemented, such as search or code execution, so it can be used right away without implementing or operating it yourself. Access to proprietary internal systems is usually the role of a custom (client) tool.

---

**Question 2.** Which best describes the problem that arises when tool definitions grow to dozens or hundreds?

A) All the tool definitions take up a large part of the context window, and the model's selection quality can also drop  
B) Tool calls become completely impossible  
C) Only server tools work and client tools stop  
D) The tool descriptions disappear automatically  

**Answer: A**  
Explanation: When tools multiply, their names, descriptions, and schemas pile up and take up a substantial part of the context window, and the model can get confused among similar tools, so selection quality can drop.

---

**Question 3.** Which best describes the problem tool search is meant to solve?

A) It makes it unnecessary to write tool descriptions at all  
B) It takes over the parallel processing of tool calls  
C) Instead of loading all tools up front, it finds and loads only the needed tools at the time, saving context  
D) It converts server tools into client tools  

**Answer: C**  
Explanation: Tool search works like looking up the words you need instead of memorizing the whole dictionary. It brings only the tools needed right now into the context at that moment, reducing the problem of all tool definitions crowding out the window.

---

**Question 4.** In which situation is programmatic tool calling most advantageous?

A) A task that requires repeating the same kind of call dozens to hundreds of times  
B) A simple task that ends after calling a tool exactly once  
C) A task that needs no tools at all  
D) A task that doesn't use server tools at all  

**Answer: A**  
Explanation: In a task with many repetitive calls, intermediate results pile up in the context on every round trip. Programmatic tool calling, which bundles several calls into code and runs them at once, greatly reduces the number of round trips and the amount loaded into the context for such repetitive tasks.

---

**Question 5.** What is the core problem MCP is meant to solve?

A) The growing number of integrations, because every app has to integrate with external systems in its own different way  
B) Increasing the size of the model's context window  
C) The model hallucinating  
D) Raising the model's response speed  

**Answer: A**  
Explanation: If each app builds its own integration with external systems, the number of integrations can grow as apps × systems. MCP standardizes the connection method into one, so that one server can be reused by many apps.

---

**Question 6.** Which is the best example of an MCP "host"?

A) A server that accesses an internal database  
B) The application the user actually works in (for example, Claude Code)  
C) A message specification that distinguishes requests and responses by identifiers  
D) The input schema of a tool call  

**Answer: B**  
Explanation: The host is the application the user actually works in. A client inside it manages the connection with servers, and a server is the side that provides tools, resources, and prompts.

---

**Question 7.** Which best describes why MCP clients and servers announce their "capabilities" to each other?

A) To adjust response speed every time the model generates an answer  
B) To confirm which features (tools, resources, prompts, extensions, and so on) each side supports  
C) To end the session when the user logs out  
D) To decide whether to retry when a tool call fails  

**Answer: B**  
Explanation: Capabilities are the information that lets the client and server confirm which features each supports. Revisions up to 2025-11-25 send them in an `initialize` handshake at connection start; the 2026-07-28 specification has no handshake and sends them in request `_meta` and the `server/discover` result.

---

**Question 8.** Which best describes what happens when one host connects to several MCP servers?

A) The servers must communicate directly with each other  
B) It can connect to only one server at a time  
C) You must learn a completely different communication method for each server  
D) The client communicates with every server in the same way (MCP)  

**Answer: D**  
Explanation: The core of MCP is the common protocol. The host's client communicates with each of the servers in the same way, so even as servers multiply, you don't need to learn a new connection method.
