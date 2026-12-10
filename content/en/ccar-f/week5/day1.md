# Day 1 - Transports and the Connection Lifecycle (Advanced)

## 📌 Key Takeaways

- An MCP connection uses one of two transports: local **stdio** (connects a process on the same machine directly through standard input/output) or remote **streamable HTTP** (connects to a server across the network over HTTP).
- The 2026-07-28 specification has **no negotiation handshake** — every request carries the protocol version and client capabilities in `_meta`, and the server accepts or rejects each request independently. The `initialize` exchange belongs to the **legacy** revisions (2025-11-25 and earlier).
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

## Every Request Carries Its Version: There Is No Negotiation Handshake

- In the 2026-07-28 specification (**modern**), there is no separate `initialize` exchange to open a connection. Every request declares its protocol version in `_meta` (on HTTP, also in the `MCP-Protocol-Version` header), and the server accepts or rejects each request independently.
- If the server does not support that version, it replies with an `UnsupportedProtocolVersionError` listing the versions it does support, and the client retries with a mutually supported one. That is the whole of "negotiation" — a per-request accept or reject, not an up-front agreement step.

![The 2026-07-28 specification has no negotiation handshake: each request carries the protocol version and client capabilities in _meta, the server accepts or rejects it per request, and an unsupported version is retried from the supported list. server/discover is optional](/diagrams/en/ccar-f-w5-mcp-lifecycle.svg)

- Servers MUST implement `server/discover`. Clients MAY call it to learn the supported versions up front, but are not required to — they can send any request inline and handle the error.
- Optional features (extensions) are still negotiated through capabilities: client capabilities travel in the request `_meta`, and server capabilities are returned in the `server/discover` result.

### Legacy: the initialize handshake

- The **legacy** (2025-11-25 and earlier) flow works like this. The client announces its protocol version and features with `initialize`, the server replies with its tool, resource, and prompt capabilities, and only then do tool calls begin within the opened session.
- A server that supports both eras (dual-era) chooses its behavior by how the client opens: a request carrying modern `_meta`, or an `initialize` request. A modern client cannot connect to a legacy-only server.

## Long-Running Work: Progress and Cancellation

- A tool call may not finish within a few seconds (processing a large file, waiting on an external API, and so on). In that case the server can send **progress** notifications to tell the client how far along it is.
- When the client no longer needs the result, it can send a **cancellation** signal to stop the work. When the server receives a cancellation, it cleans up its resources and stops.
- Both features are optional — a tool that finishes quickly does not need to implement them.

## Different Versions, Different Structure

> ⚠️ **Trap**: The MCP specification is versioned by date. This text is written against the **2026-07-28 version** (verified 2026-12-03). Earlier versions (for example, the 2025-11-25 version) have a different lifecycle structure altogether, such as opening a session with the `initialize` handshake. When you need specific fields or message formats, don't memorize them — open the **specification text for the version you are using** and check directly. With a different version, the answer to the same question can differ.

## 📖 Glossary

- **Transport**: The communication method by which client and server exchange messages. MCP uses stdio and streamable HTTP.
- **stdio**: A local transport that exchanges messages over standard input and standard output.
- **streamable HTTP**: A remote transport that exchanges messages over HTTP. The server can stream to the client.
- **initialize**: In legacy (2025-11-25 and earlier) revisions, the exchange at the start of a connection in which client and server first announce the versions and features they support. It does not exist in the 2026-07-28 specification.
- **`_meta`**: In the modern revision, the metadata field in which every request carries the protocol version and client capabilities.
- **`server/discover`**: A request that reports the server's supported versions and capabilities. Servers must implement it; clients may call it optionally.
- **Progress**: An optional notification that reports the intermediate status of long-running work.
- **Cancellation**: A signal by which the client stops work that is no longer needed.

## 📝 Practice Questions

**Question 1.** You want to build an internal-only local file-cleanup tool as an MCP server. It always runs on the same machine as the client and does not need to be exposed externally. What is the most suitable transport?

A) streamable HTTP, so multiple users can access it  
B) stdio, connecting directly as a process on the same machine  
C) The transport doesn't matter; any choice gives the same result  
D) Remote HTTP is always simpler to install and operate than local stdio  

**Answer: B**  
Explanation: If it always runs on the same machine as the client and needs no external exposure, stdio, which connects directly over standard input/output, is simpler to install and operate. HTTP suits remote and shared situations and puts more weight on authentication.

---

**Question 2.** An MCP client following the 2026-07-28 specification (modern) calls a tool from its very first request, without any separate `initialize` exchange. Which description of this situation is most accurate?

A) It is an error — an initialization exchange that opens a session must come first  
B) It can be perfectly valid — every request carries the protocol version and capabilities in `_meta`, and the server accepts or rejects each request  
C) The server automatically performs initialization on the client's behalf  
D) It is possible only when the transport is stdio  

**Answer: B**  
Explanation: The 2026-07-28 specification has no negotiation handshake. The version is declared on every request, and if the server does not support it, it returns an `UnsupportedProtocolVersionError` listing the supported versions so the client can retry. Calling `server/discover` is optional for the client too. Opening a session with `initialize` is the way of the legacy revisions (2025-11-25 and earlier), and it has nothing to do with the transport.
