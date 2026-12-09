# Day 1 - Transports and the Connection Lifecycle (Advanced)

## 📌 Key Takeaways

- An MCP connection uses one of two transports: local **stdio** (connects a process on the same machine directly through standard input/output) or remote **streamable HTTP** (connects to a server across the network over HTTP).
- A connection always begins with an **initialization exchange** — the client and server first announce what they support (their capabilities), and only then can tools and resources be used.
- Long-running work can report intermediate status with **progress** notifications and can be stopped with **cancellation** when needed.
- This day is advanced. On the beginner path you can skip this day and the next (F23) and go to F24 — F24 and the synthesis day (F61) were written to be solvable without them.

> 💡 **Choosing your depth**: F22 and F23 are marked "advanced." If you are learning MCP for the first time, it is fine to skip these two days and go straight to F24 (connecting MCP to Claude). Come back and read them later when you need remote-server authentication or transport details.

## Two Transports: Where the Server Runs Decides

- An MCP server's transport depends on "where it runs."

| Transport | Where the server lives | How it communicates | Good fit |
|---|---|---|---|
| stdio | Same machine as the client (local process) | Exchanges messages over standard input and standard output | Tools that can run right next to the client, such as local files or a terminal |
| streamable HTTP | Across the network (remote server) | HTTP requests and responses, with server-to-client streaming when needed | Servers shared by many users, or environments where the client cannot install anything |

- Local stdio is simple to install and distribute, but it works only on that machine. Remote HTTP is operated once, centrally, and many clients can share it, but authentication (covered in F23) becomes more important.

## A Connection Always Starts with Initialization

![Flow in which the client sends an initialize request and the server replies with its capabilities, and only then can tools be called](/diagrams/en/ccar-f-w5-mcp-lifecycle.svg)

- The client first announces "these are the protocol versions and features I support."
- The server replies "these are the tools, resources, and prompts I provide" — this exchange is called **capability negotiation**.
- Only after negotiation do actual tool calls and resource lookups begin. Calling a tool before negotiation is an error.
- When the connection ends, there is also a procedure in which both sides signal shutdown — different from an abrupt disconnect.

## Long-Running Work: Progress and Cancellation

- A tool call may not finish within a few seconds (processing a large file, waiting on an external API, and so on). In that case the server can send **progress** notifications to tell the client how far along it is.
- When the client no longer needs the result, it can send a **cancellation** signal to stop the work. When the server receives a cancellation, it cleans up its resources and stops.
- Both features are optional — a tool that finishes quickly does not need to implement them.

## Different Versions, Different Structure

> ⚠️ **Trap**: The MCP specification is versioned by date. This text is written against the **2026-07-28 version** (verified 2026-12-03). Earlier versions (for example, the 2025-11-25 version) may organize the lifecycle and initialization documents in different places altogether. When you need specific fields or message formats, don't memorize them — open the **specification text for the version you are using** and check directly. With a different version, the answer to the same question can differ.

## 📖 Glossary

- **Transport**: The communication method by which client and server exchange messages. MCP uses stdio and streamable HTTP.
- **stdio**: A local transport that exchanges messages over standard input and standard output.
- **streamable HTTP**: A remote transport that exchanges messages over HTTP. The server can stream to the client.
- **initialize**: The exchange at the start of a connection in which client and server first announce the versions and features they support.
- **Capability negotiation**: The procedure during initialization of matching "what each side supports."
- **Progress**: An optional notification that reports the intermediate status of long-running work.
- **Cancellation**: A signal by which the client stops work that is no longer needed.

## 📝 Practice Questions

**Question 1.** You want to build an internal-only local file-cleanup tool as an MCP server. It always runs on the same machine as the client and does not need to be exposed externally. What is the most suitable transport?

A) streamable HTTP, so multiple users can access it  
B) stdio, connecting directly as a process on the same machine  
C) The transport doesn't matter; any choice gives the same result  
D) Skip the initialization step and call tools immediately  

**Answer: B**  
Explanation: If it always runs on the same machine as the client and needs no external exposure, stdio, which connects directly over standard input/output, is simpler to install and operate. HTTP suits remote and shared situations, and initialization is a step that cannot be skipped on any transport.

---

**Question 2.** Right after an MCP client connected to a server, and before capability negotiation had finished, it called a tool immediately. Which description of this situation is most accurate?

A) It works normally — negotiation is optional  
B) It is an error — the call was made before it was agreed which tools the server supports  
C) The server automatically skips negotiation and handles it  
D) It is a problem only when the transport is stdio  

**Answer: B**  
Explanation: Initialization and capability negotiation are required steps on every MCP connection. If a tool is called before negotiation finishes, it has not even been confirmed that the server supports that tool, so it is treated as an error. It has nothing to do with the transport.
