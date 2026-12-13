# Day 3 - MCP Server Features, Transports, and the Connection Lifecycle

## 📌 Key Takeaways

**MCP Server Features: Tools, Resources, and Prompts**

- The three features an MCP server provides are distinguished by **who decides to use them**: tools are driven by the **model**, resources by the **app**, and prompts by the **user**.
- **Tools** are the same as those covered on Days 1-3. The model calls them when it decides they are needed.
- **Resources** are not picked by the model on its own. They are data the app decides to supply, saying "I will put this file or data into the context."
- **Prompts** are templates the server has prepared in advance, and the user selects them as if choosing from a menu. This is a different meaning from "the prompt in prompt engineering" covered on Days 1-3, so don't confuse them.
- In the other direction, a server can also ask the client for **sampling** (a request to call the model) or **elicitation** (a request for additional input from the user). The direction is not one-way only.

**Transports and the Connection Lifecycle (Advanced)**

- An MCP connection uses one of two transports: local **stdio** (connects a process on the same machine directly through standard input/output) or remote **streamable HTTP** (connects to a server across the network over HTTP).
- The 2026-07-28 specification has **no negotiation handshake** — every request carries the protocol version and client capabilities in `_meta`, and the server accepts or rejects each request independently. The `initialize` exchange belongs to the **legacy** revisions (2025-11-25 and earlier).
- Long-running work can report intermediate status with **progress** notifications and can be stopped with **cancellation** when needed.
- This day is advanced. On the beginner path you can skip this day and the next (F23) and go to F24 — F24 and the synthesis day (F61) were written to be solvable without them.

> 💡 **Choosing your depth**: F22 and F23 are marked "advanced." If you are learning MCP for the first time, it is fine to skip these two days and go straight to F24 (connecting MCP to Claude). Come back and read them later when you need remote-server authentication or transport details.

## MCP Server Features: Tools, Resources, and Prompts

### Three Features, Three Controlling Parties

| Feature | Controlling party | When it is used |
|---|---|---|
| Tools | Model | The model calls them on its own when it decides they are needed |
| Resources | App | The app decides directly, "I will put this data into the context" |
| Prompts | User | The user selects and runs them like a menu or a command |

![The model decides to use tools, the app decides on resources, and the user decides on prompts: selective calls suit a tool, always-needed context suits a resource](/diagrams/en/ccar-f-w4-d5-primitive-owner.svg)

> ⚠️ **Trap**: It is easy to confuse the server's "prompts" feature with the "instruction text given to the model (prompt)" covered on Days 1-3. Here, a prompt is a feature where the user picks a **template the server has prepared in advance** (for example, "do a code review in this format"). It does not refer to the instruction text sent to the model itself.

### What to Make a Tool and What to Make a Resource

- This is a point that often causes confusion in design. The criterion is "should the model call it **selectively**, depending on the situation, or should it be in the context **always**?"

| Situation | Suitable feature |
|---|---|
| "Run this function and compute the result for me" | Tool: the model calls it only when needed |
| "This configuration file must always be consulted" | Resource: the app puts it into the context in advance |
| "Offer the question templates users often use as a menu" | Prompt: the user selects it directly |

### Client-Side Features: Sampling and Elicitation

![The client requests tools, resources, and prompts from the server, and in the opposite direction the server can ask the client for sampling or elicitation: requests go in both directions](/diagrams/en/ccar-f-w4-mcp-capabilities.svg)

- The direction we have seen so far was "the client makes requests to the server." MCP also defines requests in the **opposite direction**.
- **Sampling**: When the server needs the model's judgment during its work, it doesn't call the model directly but asks the client, "please call the model once." This is a different meaning from the "next-token sampling" seen on Day 1 (block D0). Here it refers to "a feature where the server asks, through the client, for a model call."
- **Elicitation**: When the server needs additional input from the user as it carries out its work, it asks the client, "please ask the user this."
- **roots**: A way for the client to tell the server "you may work only within this scope (for example, a specific folder)," stating the boundary of what the server may access.

### 🧪 Hands-on

- Pick one internal work task and, in the format you learned on Day 1, write **3 tool definition JSONs** (name, description, input schema).
- Put the same 3 tools side by side as a **version written deliberately vaguely** and a **fixed version**. Write one line each on why the description is vague and what was made concrete in the fixed version.
- You don't need to actually call anything or start a server. Finish it as a document task.

## Transports and the Connection Lifecycle (Advanced)

### Two Transports: Where the Server Runs Decides

- An MCP server's transport depends on "where it runs."

| Transport | Where the server lives | How it communicates | Good fit |
|---|---|---|---|
| stdio | Same machine as the client (local process) | Exchanges messages over standard input and standard output | Tools that can run right next to the client, such as local files or a terminal |
| streamable HTTP | Across the network (remote server) | HTTP requests and responses, with server-to-client streaming when needed | Servers shared by many users, or environments where the client cannot install anything |

- Local stdio is simple to install and distribute, but it works only on that machine. Remote HTTP is operated once, centrally, and many clients can share it, but authentication (covered in F23) becomes more important.

### Every Request Carries Its Version: There Is No Negotiation Handshake

- In the 2026-07-28 specification (**modern**), there is no separate `initialize` exchange to open a connection. Every request declares its protocol version in `_meta` (on HTTP, also in the `MCP-Protocol-Version` header), and the server accepts or rejects each request independently.
- If the server does not support that version, it replies with an `UnsupportedProtocolVersionError` listing the versions it does support, and the client retries with a mutually supported one. That is the whole of "negotiation" — a per-request accept or reject, not an up-front agreement step.

![The 2026-07-28 specification has no negotiation handshake: each request carries the protocol version and client capabilities in _meta, the server accepts or rejects it per request, and an unsupported version is retried from the supported list. server/discover is optional](/diagrams/en/ccar-f-w5-mcp-lifecycle.svg)

- Servers MUST implement `server/discover`. Clients MAY call it to learn the supported versions up front, but are not required to — they can send any request inline and handle the error.
- Optional features (extensions) are still negotiated through capabilities: client capabilities travel in the request `_meta`, and server capabilities are returned in the `server/discover` result.

#### Legacy: the initialize handshake

- The **legacy** (2025-11-25 and earlier) flow works like this. The client announces its protocol version and features with `initialize`, the server replies with its tool, resource, and prompt capabilities, and only then do tool calls begin within the opened session.
- A server that supports both eras (dual-era) chooses its behavior by how the client opens: a request carrying modern `_meta`, or an `initialize` request. A modern client cannot connect to a legacy-only server.

### Long-Running Work: Progress and Cancellation

- A tool call may not finish within a few seconds (processing a large file, waiting on an external API, and so on). In that case the server can send **progress** notifications to tell the client how far along it is.
- When the client no longer needs the result, it can send a **cancellation** signal to stop the work. When the server receives a cancellation, it cleans up its resources and stops.
- Both features are optional — a tool that finishes quickly does not need to implement them.

### Different Versions, Different Structure

> ⚠️ **Trap**: The MCP specification is versioned by date. This text is written against the **2026-07-28 version** (verified 2026-12-03). Earlier versions (for example, the 2025-11-25 version) have a different lifecycle structure altogether, such as opening a session with the `initialize` handshake. When you need specific fields or message formats, don't memorize them — open the **specification text for the version you are using** and check directly. With a different version, the answer to the same question can differ.

## 📖 Glossary

- **Resources**: Data an MCP server provides, where it is the app, not the model, that decides whether to put it into the context.
- **Prompts (an MCP feature)**: Templates the server has prepared in advance, which the user selects and uses. This is a different concept from the instruction text sent to the model itself.
- **Sampling (an MCP feature)**: A feature where the server asks the client to call the model on its behalf. It means something different from Day 1's "next-token sampling."
- **Elicitation**: A feature where the server asks the client for additional input from the user.
- **roots**: A way for the client to tell the server the scope in which it may work (for example, a specific folder).
- **Transport**: The communication method by which client and server exchange messages. MCP uses stdio and streamable HTTP.
- **stdio**: A local transport that exchanges messages over standard input and standard output.
- **streamable HTTP**: A remote transport that exchanges messages over HTTP. The server can stream to the client.
- **initialize**: In legacy (2025-11-25 and earlier) revisions, the exchange at the start of a connection in which client and server first announce the versions and features they support. It does not exist in the 2026-07-28 specification.
- **`_meta`**: In the modern revision, the metadata field in which every request carries the protocol version and client capabilities.
- **`server/discover`**: A request that reports the server's supported versions and capabilities. Servers must implement it; clients may call it optionally.
- **Progress**: An optional notification that reports the intermediate status of long-running work.
- **Cancellation**: A signal by which the client stops work that is no longer needed.

## 📝 Practice Questions

**Question 1.** What is the best criterion for distinguishing an MCP server's "tools" from its "resources"?

A) Resources are always paid and tools are always free  
B) The user chooses tools, and the model chooses resources  
C) Tools and resources are exactly the same concept under different names  
D) The model calls tools on its own when needed, and the app decides directly whether to put resources into the context  

**Answer: D**  
Explanation: Tools are a feature the model calls on its own when it decides they are needed, and resources are data the app supplies by deciding directly, "I will put this data into the context," rather than by the model's choice.

---

**Question 2.** Which best describes the MCP "prompts" feature?

A) It is a feature where the user selects, like a menu, templates the server has prepared in advance  
B) It refers to the process by which the model picks the next token  
C) It is the error message that appears when a tool call fails  
D) It refers to the system prompt that is sent to the model itself  

**Answer: A**  
Explanation: MCP prompts are a feature in which the user directly selects and uses templates the server has prepared in advance. It is a different concept from the instruction text sent to the model itself (the prompt in prompt engineering).

---

**Question 3.** What does MCP "sampling" refer to?

A) A feature that picks only some of the resources and puts them into the context  
B) The process in which the model picks the next token from a probability distribution  
C) A feature where the server asks the client to call the model once  
D) The process in which the user randomly picks one of several tools  

**Answer: C**  
Explanation: In MCP, sampling refers to a feature where, when the server needs the model's judgment during its work, it doesn't call the model directly but asks the client to call the model. It means something different from the "next-token sampling" covered on Day 1.

---

**Question 4.** What is the role of "roots"?

A) The server restricts the client's working scope  
B) It is a space where the user stores prompt templates  
C) The model decides which tool to call next  
D) The client tells the server the scope in which it may work (for example, a specific folder)  

**Answer: D**  
Explanation: roots is a way for the client to tell the server "you may work only within this scope," stating the boundary of what the server may access.

---

**Question 5.** You want to build an internal-only local file-cleanup tool as an MCP server. It always runs on the same machine as the client and does not need to be exposed externally. What is the most suitable transport?

A) streamable HTTP, so multiple users can access it  
B) stdio, connecting directly as a process on the same machine  
C) The transport doesn't matter; any choice gives the same result  
D) Remote HTTP is always simpler to install and operate than local stdio  

**Answer: B**  
Explanation: If it always runs on the same machine as the client and needs no external exposure, stdio, which connects directly over standard input/output, is simpler to install and operate. HTTP suits remote and shared situations and puts more weight on authentication.

---

**Question 6.** An MCP client following the 2026-07-28 specification (modern) calls a tool from its very first request, without any separate `initialize` exchange. Which description of this situation is most accurate?

A) It is an error — an initialization exchange that opens a session must come first  
B) It can be perfectly valid — every request carries the protocol version and capabilities in `_meta`, and the server accepts or rejects each request  
C) The server automatically performs initialization on the client's behalf  
D) It is possible only when the transport is stdio  

**Answer: B**  
Explanation: The 2026-07-28 specification has no negotiation handshake. The version is declared on every request, and if the server does not support it, it returns an `UnsupportedProtocolVersionError` listing the supported versions so the client can retry. Calling `server/discover` is optional for the client too. Opening a session with `initialize` is the way of the legacy revisions (2025-11-25 and earlier), and it has nothing to do with the transport.
