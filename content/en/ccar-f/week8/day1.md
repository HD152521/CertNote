# Day 1 - Building an Agent with the Agent SDK

## 📌 Key Takeaways

- The Agent SDK is a toolkit that wraps the agent loop, sessions, and tool execution so you can use them instead of implementing them yourself.
- The basic setup boils down to three things: **a system prompt, an allowed-tools list, and permission settings**.
- Custom tools and MCP servers are connected to the agent by adding them to the SDK configuration.
- The SDK's package names and detailed APIs have changed before, so you need a step of checking the exact names in the official migration documentation.
- The purpose of this day is to grasp conceptually "what the SDK does for you" — code syntax is not covered.

## What the SDK Does for You

![A structure stacking the layer the developer configures, the layer the SDK provides, and the model API call layer](/diagrams/en/ccar-f-w8-sdk-layers.svg)

- If you call the raw model API directly, you must write the agent loop (think → call a tool → observe the result → repeat) and conversation history management entirely yourself.
- The SDK provides this repetitive skeleton for you, and the developer adds only "what to have it do" on top.

| Component | What the SDK provides | What you must decide yourself |
|---|---|---|
| Agent loop | The think / tool-call / observe repetition structure | When to stop (termination condition) |
| Session | A framework for carrying on the conversation history | How long to keep a session alive |
| Built-in tools | A few commonly used tools provided by default | Any additional custom tools you need |
| Permission check | A place to insert approval logic before tool execution | The content of the actual approval rules |

## The Three Basic Components

- **System prompt** — Defines the agent's role and constraints. It is used the same way as in a regular API call.
- **Allowed-tools list** — Restricts the tools this agent can call. A tool not on the list cannot be called at all.
- **Permission settings** — Decides whether even an allowed tool requires approval before running or runs automatically.

## Attaching Custom Tools and MCP

- **Custom tools**: Registered as a function with a name, description, and input schema — the tool design principles (Block D4) apply as they are.
- **MCP servers**: If you add the server's connection information to the SDK configuration, the agent can use the tools and resources that server provides.
- Both are ways to broaden "what the agent can do"; the difference is that custom tools are features you built yourself, while MCP brings in a server that was already built elsewhere.

> ⚠️ **Trap**: The SDK's package names and specific APIs have a history of changing between versions. Don't just memorize the names you know now; when you actually use it, check the current names in the official migration guide.

## 📖 Glossary

- **Agent SDK**: A set of development tools that implements repetitive work such as the agent loop, sessions, and tool execution for you.
- **Agent loop**: The cyclical structure of think → call a tool → observe the result → repeat.
- **Session**: The unit that carries on the conversation history with one agent.
- **Custom tool**: A tool the developer registers by setting its name, description, and input schema directly.
- **Migration guide**: Official documentation that summarizes what changed in names and structure and gives guidance based on the current version.

## 📝 Practice Questions

**Question 1.** What is the main reason to use the Agent SDK?

A) It completely eliminates model hallucination  
B) You don't have to implement repetitive structures such as the agent loop and sessions yourself  
C) You can define a role without a system prompt  
D) It eliminates the concept of permission settings itself  

**Answer: B**  
Explanation: The core value of the SDK is that it implements the repetitive skeleton, such as the agent loop and session management, for you. It has nothing to do with eliminating hallucination or removing the concepts of system prompts or permissions.

---

**Question 2.** Which best groups the three basic components of an agent?

A) System prompt, allowed-tools list, permission settings  
B) Model name, price, output token limit  
C) Context window, sampling, hallucination  
D) Session ID, user ID, request time  

**Answer: A**  
Explanation: An agent's basic setup is the system prompt that defines the role, the allowed-tools list that sets the callable range, and the permission settings that decide whether approval is needed before execution. The rest are properties of the model itself or metadata unrelated to the basic setup.

---

**Question 3.** Which best describes the difference between connecting an MCP server to an agent and registering a custom tool?

A) They are exactly the same concept with different names  
B) A custom tool registers a feature you built yourself, while connecting an MCP server brings in the tools of a server already built externally  
C) An MCP server replaces permission settings  
D) A custom tool can only be defined inside the system prompt  

**Answer: B**  
Explanation: A custom tool is a feature the developer builds by setting its name, description, and input schema directly, while connecting an MCP server means using the tools and resources of an already implemented external server. They are concepts separate from permission settings or the system prompt.

---

**Question 4.** What is the safest attitude toward the SDK's package names and APIs?

A) Always use the names you memorized once, as they are  
B) Since they have changed before, check the current names in the official migration guide when you actually use them  
C) Ignore it, since name changes don't affect behavior  
D) The model automatically changes package names for you  

**Answer: B**  
Explanation: The SDK's package names and detailed APIs have a history of changing between versions. The exact current names must be checked in the official migration guide, and using memorized names as they are or ignoring the issue can lead to errors in actual use.
