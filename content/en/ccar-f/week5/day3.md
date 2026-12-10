# Day 3 - Connecting MCP to Claude and Building an MCP Server

## 📌 Key Takeaways

- There are two main paths for attaching an MCP server to Claude — the **MCP connector** when using the API directly, and **mcp settings** in Claude Code.
- A very simple MCP server is structured as "register a few tools, pick one transport, and mount it on top."
- The official **Inspector** lets you check which tools and resources a server exposes and whether calls work correctly.
- (It's fine if you haven't read F22 and F23) To read this day, you only need to know that a transport is "the way messages are exchanged" (a direct local connection or remote HTTP), and authorization is "the procedure that allows access with a limited-permission token instead of a password."

## Two Connection Paths

| Path | When to use | Where the server is registered |
|---|---|---|
| The API's MCP connector | When your own application calls the Messages API directly and wants to use an MCP server's tools | Specify the remote MCP server address inside the API request |
| Claude Code's mcp settings | When you want to attach internal tools or external services while using Claude Code | A user-scope or project-scope settings file |

- Both paths follow the same picture: "register the server first, and Claude calls that server's tools when needed." The difference is **who manages that connection** — application code, or Claude Code's settings.
- When you register a remote MCP server, the authorization procedure from Day 2 (F23) applies as well. For a local stdio server that process is simpler, but the same point holds: the person who installed it is responsible for what code runs.

## The Structure of a Very Simple MCP Server

- Even without knowing real server code, you can split the structure into three pieces.

| Piece | What it does |
|---|---|
| Tool registration | Declares "there is a tool with this name, description, and input schema" |
| Handler function | The logic that actually runs when that tool is called (reading a file, calling an API, and so on) |
| Transport connection | The part that chooses whether this server is used over stdio or exposed over HTTP |

- As tools multiply, "is the name clear, and is the description written so the model can choose well" matters more — this design criterion was already covered on Day 4 (F16).

![Diagram showing the two paths for attaching an MCP server, an API request and Claude Code settings, along with the server's three pieces and Inspector checks.](/diagrams/en/ccar-f-w5-d3-mcp-connect.svg)

## Checking with the Inspector

- The official **Inspector** is a tool that connects to an MCP server so you can see for yourself "what list of tools and resources this server exposes" and "what result comes back when you call it."
- Checking with the Inspector before you build or first connect a server lets you catch tools with vague descriptions or return values that differ from what you expected.
- How to install and use the Inspector itself can change from version to version, so check the current method in the official documentation when you use it.

## 📖 Glossary

- **MCP connector**: A method used when calling the API directly, in which a remote MCP server is specified inside the request.
- **mcp settings**: The settings scope (user or project) where MCP servers are registered in Claude Code.
- **Inspector**: The official tool for checking the tools and resources an MCP server exposes and the results of calling them.
- **Tool registration**: The part where the server declares "these tools exist."

## 📝 Practice Questions

**Question 1.** While working in Claude Code, you want to attach an MCP server that looks up and creates issues in an internal issue tracker. Which connection path is most appropriate?

A) The API's MCP connector — build the request directly in your own application code  
B) Claude Code's mcp settings — register the server in user or project scope  
C) Neither path can be used in Claude Code  
D) Skip the MCP server and just explain to Claude how to use the issue tracker  

**Answer: B**  
Explanation: Since you are attaching a tool while using Claude Code, registering the server through mcp settings is the right path. The API's MCP connector is the path used when your own application calls the Messages API directly. Merely giving an explanation with no server cannot provide the actual lookup and creation functions.

---

**Question 2.** Before connecting a newly built MCP server to Claude, you want to check in advance which tools the server exposes and what form the call results take. What is the most appropriate method?

A) First check the server's tool and resource list and call results with the official Inspector  
B) Changing the transport (stdio or HTTP) automatically validates it  
C) Trust the description without reading the server's source code  
D) Connect it straight to Claude and find out by trial and error in real conversations  

**Answer: A**  
Explanation: The Inspector is the official checking tool that lets you see a server's tool and resource list and call results before you connect it to a real conversation. Checking first is safer than learning by trial and error on a live connection, and changing the transport has nothing to do with validation.
