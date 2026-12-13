# Day 3 - Multi-Agent Patterns and the Agent SDK

## 📌 Key Takeaways

**Orchestrator-Workers and Evaluator-Optimizer**

- **Orchestrator-workers** is a structure in which a lead does not decide sub-tasks in advance but **divides them up on the fly** and hands them to workers — it is more flexible than chaining or routing.
- **Evaluator-optimizer** is a loop that repeats a process in which one side produces and another (or the same) side **evaluates and has it fixed**.
- Both have higher complexity and token cost than fixed-path workflows — don't use them if a predetermined path is enough.
- Asking "is it worth raising the complexity?" first is where design begins.

**Reading Multi-Agent Cases and Subagent Context Isolation**

- A lead agent **delegates** sub-tasks to **subagents**, and each subagent works in an **isolated context** and **returns only a summary**.
- Running several subagents in parallel shortens the time taken but **increases token cost** — it is not free.
- When delegating, you must clearly instruct "what to do and in what format to return it" so the lead can easily synthesize the results.
- The benefit of context isolation is that a subagent's exploration process (failed attempts, intermediate notes) does not clutter the lead's window.

**Building an Agent with the Agent SDK**

- The Agent SDK is a toolkit that wraps the agent loop, sessions, and tool execution so you can use them instead of implementing them yourself.
- The basic setup boils down to three things: **a system prompt, an allowed-tools list, and permission settings**.
- Custom tools and MCP servers are connected to the agent by adding them to the SDK configuration.
- The SDK's package names and detailed APIs have changed before, so you need a step of checking the exact names in the official migration documentation.
- The purpose of this day is to grasp conceptually "what the SDK does for you" — code syntax is not covered.

## Orchestrator-Workers and Evaluator-Optimizer

### Two Structures

![A structure in which an orchestrator divides work and hands it to workers, and a cyclical structure in which a generator and an evaluator fix and re-evaluate](/diagrams/en/ccar-f-w7-orchestrator-evaluator.svg)

#### Orchestrator-Workers

- When a task arrives, the lead (orchestrator) divides sub-tasks **to fit that task**. Rather than predetermined steps as in chaining, it decides at that moment by looking at the input.
- It hands the divided sub-tasks to workers, then gathers the workers' results and synthesizes them into a final result.
- Example: it suits a task like "find security vulnerabilities in this codebase," where you cannot know in advance how many sub-tasks will come up. Chaining requires a fixed number of steps, but in this kind of task the number of sub-tasks varies with the number and structure of files.

#### Evaluator-Optimizer

- One side (the generator) produces a result, and the other side (the evaluator) evaluates whether it meets the criteria and gives feedback.
- The generator produces again using that feedback, and the evaluator evaluates again — this continues until the criteria are met or the iteration limit is reached.
- It is most effective when the evaluation criteria **can be clearly put into words**. If the criteria are vague, the evaluator cannot judge consistently either.

### When Is It Worth Raising the Complexity?

| Situation | Fitting choice |
|---|---|
| You can know the number and kinds of sub-tasks in advance | A fixed workflow such as chaining or routing is enough |
| The number of sub-tasks varies with each input and is hard to decide in advance | Orchestrator-workers fits |
| The quality criteria for the output are clear, but it doesn't come out satisfactory in one pass | Improve iteratively with evaluator-optimizer |
| The criteria themselves are vague or judgments differ from person to person | Make the criteria concrete first, before using evaluator-optimizer |

> ⚠️ **Trap**: It is easy to assume that "a more complex structure always produces better results." Both orchestrator-workers and evaluator-optimizer use more tokens and add latency. Using these structures for work that a fixed workflow can handle only increases cost while gaining little.

## Reading Multi-Agent Cases and Subagent Context Isolation

### Division of Labor Between the Lead and Subagents

![A structure in which a lead agent hands work to subagents that each have an isolated context and receives back only summaries](/diagrams/en/ccar-f-w7-subagent-isolation.svg)

- The lead agent divides the task into several sub-questions and hands one to each subagent.
- A subagent explores in **its own context window** — the process of trying several times, being wrong, and fixing is not visible in the lead's window.
- A subagent returns to the lead a **summary of the conclusion only**, not the whole exploration process.
- The lead gathers the summaries from the several subagents and synthesizes them into a final answer.

### Why Isolation Pays Off

| Without isolation | With isolation |
|---|---|
| All of a subagent's trial and error piles up as is in the lead's context window | The lead receives only conclusions, so its window stays less cluttered |
| The window fills quickly, raising the risk of compaction and loss | Only the results of the sub-tasks gather cleanly in the lead's window |
| The contexts of different sub-tasks can get mixed together | Each sub-task proceeds in an independent window, so contexts do not mix |

- However, launching several subagents in parallel amounts to **filling each one's own context window separately**, so total token usage increases. It is a trade-off: you save time and spend more cost.

### What a Delegation Instruction Must Include

| Item | Problem if omitted |
|---|---|
| Goal (what needs to be found out) | The subagent sets the scope itself and explores the wrong place |
| Scope (how far it may look) | It explores more broadly than needed, increasing time and cost |
| Return format (what shape to return the summary in) | It becomes hard for the lead to merge the results of several subagents |
| How to synthesize results (how the lead handles conflicting answers) | When the subagents' conclusions disagree, the lead ends up picking one arbitrarily |

> ⚠️ **Trap**: It is easy to assume that "the more subagents you launch, the better the answer." If you launch more than the number of sub-tasks that actually need to be examined independently, cost just increases, and the summaries the lead must synthesize also increase, making synthesis harder instead.

### 🧪 Hands-on

- Write the agent loop as **pseudocode of 15 lines or fewer**. Leave markers for the termination condition, turn limit, and error handling.
- Think of three different requirements, choose for each whether a single call, a workflow, or an agent fits, and write the reason in one line each.
- What you need: paper or an editor. No account, installation, or secrets are required.

## Building an Agent with the Agent SDK

### What the SDK Does for You

![A structure stacking the layer the developer configures, the layer the SDK provides, and the model API call layer](/diagrams/en/ccar-f-w8-sdk-layers.svg)

- If you call the raw model API directly, you must write the agent loop (think → call a tool → observe the result → repeat) and conversation history management entirely yourself.
- The SDK provides this repetitive skeleton for you, and the developer adds only "what to have it do" on top.

| Component | What the SDK provides | What you must decide yourself |
|---|---|---|
| Agent loop | The think / tool-call / observe repetition structure | When to stop (termination condition) |
| Session | A framework for carrying on the conversation history | How long to keep a session alive |
| Built-in tools | A few commonly used tools provided by default | Any additional custom tools you need |
| Permission check | A place to insert approval logic before tool execution | The content of the actual approval rules |

### The Three Basic Components

- **System prompt** — Defines the agent's role and constraints. It is used the same way as in a regular API call.
- **Allowed-tools list** — Restricts the tools this agent can call. A tool not on the list cannot be called at all.
- **Permission settings** — Decides whether even an allowed tool requires approval before running or runs automatically.

### Attaching Custom Tools and MCP

- **Custom tools**: Registered as a function with a name, description, and input schema — the tool design principles (Block D4) apply as they are.
- **MCP servers**: If you add the server's connection information to the SDK configuration, the agent can use the tools and resources that server provides.
- Both are ways to broaden "what the agent can do"; the difference is that custom tools are features you built yourself, while MCP brings in a server that was already built elsewhere.

> ⚠️ **Trap**: The SDK's package names and specific APIs have a history of changing between versions. Don't just memorize the names you know now; when you actually use it, check the current names in the official migration guide.

## 📖 Glossary

- **Orchestrator-workers**: A structure in which a lead does not decide the work in advance but divides it into sub-tasks on the fly, hands them to workers, and gathers and synthesizes the results.
- **Evaluator-optimizer**: A structure in which a generator produces, an evaluator judges whether it meets the criteria and gives feedback, and the process repeats until the criteria are met.
- **Dynamic decomposition**: Deciding the number and content of sub-tasks at that moment by looking at the input. The opposite of dividing into predetermined steps.
- **Lead agent**: The agent that divides a task into sub-questions, delegates them to subagents, and then synthesizes the results.
- **Subagent**: An agent that performs a sub-task delegated by the lead in its own isolated context.
- **Isolated context**: A context window kept separate so that a subagent's exploration process does not mix into the lead's context window.
- **Delegation instruction**: The instruction that must specify the goal, scope, return format, and so on when handing work to a subagent.
- **Summary return**: A subagent distilling only its conclusion, not the whole exploration process, and returning it to the lead.
- **Result synthesis**: The process in which the lead gathers the summaries of several subagents and merges them into one final answer.
- **Agent SDK**: A set of development tools that implements repetitive work such as the agent loop, sessions, and tool execution for you.
- **Agent loop**: The cyclical structure of think → call a tool → observe the result → repeat.
- **Session**: The unit that carries on the conversation history with one agent.
- **Custom tool**: A tool the developer registers by setting its name, description, and input schema directly.
- **Migration guide**: Official documentation that summarizes what changed in names and structure and gives guidance based on the current version.

## 📝 Practice Questions

**Question 1.** Which situation best shows where the orchestrator-workers structure has an advantage over chaining?

A) When the number of task steps is always fixed at 3  
B) When you want to spend the least cost  
C) When the number and content of the required sub-tasks differ for each input and are hard to decide in advance  
D) When you want to repeat the same task several times and decide by vote  

**Answer: C**  
Explanation: The strength of orchestrator-workers is that it does not decide sub-tasks in advance but divides them at that moment by looking at the input. If the number of steps is fixed, chaining is enough, and cost reduction or voting is not the purpose of this structure.

---

**Question 2.** What is the most important prerequisite for the evaluator-optimizer structure to work effectively?

A) The evaluation criteria must be expressible clearly in words  
B) All steps must be able to run at the same time  
C) The input must be classifiable first  
D) The work must be splittable into several sub-tasks  

**Answer: A**  
Explanation: In evaluator-optimizer, iteration is meaningful only when the evaluator judges by consistent criteria. If the criteria are vague, the evaluator's feedback is inconsistent too, and repetition does not improve things. The others are closer to the prerequisites of orchestrator-workers, routing, and parallelization, respectively.

---

**Question 3.** The orchestrator-workers structure is applied to a task whose number of sub-tasks is fixed and which goes through the same 3 steps every time. What is the biggest concern?

A) Complexity and token cost increase unnecessarily  
B) It cannot process the input at all  
C) Result accuracy necessarily drops  
D) The evaluation criteria must be made clearer  

**Answer: A**  
Explanation: If the sub-tasks are fixed, chaining is enough, and using orchestrator-workers only increases complexity and cost because of the extra judgment and synthesis involved in dynamic decomposition. There is no guarantee that accuracy necessarily drops, and the evaluation-criteria issue is a prerequisite of the evaluator-optimizer structure.

---

**Question 4.** Which of the following is the most appropriate criterion for stopping the iteration in the evaluator-optimizer structure?

A) When the character count of the result the generator made exceeds a certain length  
B) When the token cache has expired  
C) When the user gives no input  
D) When the criteria set by the evaluator are satisfied, or when the iteration limit is reached  

**Answer: D**  
Explanation: Evaluator-optimizer stops when the evaluation criteria are met or the predetermined iteration limit is reached. This applies the same principle as the agent loop's termination conditions to this structure. Character count or cache expiry are not termination criteria of this structure.

---

**Question 5.** What is the most direct benefit of a subagent working with an isolated context?

A) The subagent's trial and error does not clutter the lead's context window  
B) It no longer uses any tokens  
C) The subagent always gives a more accurate answer than the lead  
D) The communication cost between subagents disappears  

**Answer: A**  
Explanation: In an isolated context, the subagent's exploration process (attempts and fixes) piles up only inside its own window, and the lead receives only conclusions, so the lead's window stays clean. Token usage does not disappear, and accuracy and communication cost are not directly related.

---

**Question 6.** When several subagents are launched in parallel to divide up the work, what increases most directly?

A) The number of termination conditions  
B) The accuracy with which the model samples the next token  
C) The size of the lead agent's context window  
D) Total token usage (cost)  

**Answer: D**  
Explanation: Each subagent works while filling its own context window, so launching several in parallel reduces time but increases total token usage. The window size itself or the number of termination conditions does not increase.

---

**Question 7.** What is the first problem that arises when the "return format" is not specified in a delegation instruction?

A) Token caching becomes impossible  
B) The subagent cannot perform the task at all  
C) The context window shrinks on its own  
D) It becomes hard for the lead to synthesize the results of several subagents  

**Answer: D**  
Explanation: If each subagent returns its results in a different shape, it is hard for the lead to compare them and merge them into one answer. It is not directly related to performing the task itself, the context window size, or caching.

---

**Question 8.** Five subagents were launched for a question that has only two sub-tasks to examine independently. What is the biggest concern?

A) The termination conditions disappear automatically  
B) The subagents communicate with each other and automatically reduce themselves to two  
C) Unnecessary cost increases, and the summaries to synthesize multiply, making consolidation harder instead  
D) The lead receives no answer at all  

**Answer: C**  
Explanation: Launching more subagents than the actual number of independent tasks only increases cost, and the lead must synthesize more summaries, which can make organizing the result harder instead. The number of subagents is not adjusted automatically, and termination conditions do not disappear.

---

**Question 9.** What is the main reason to use the Agent SDK?

A) You don't have to implement repetitive structures such as the agent loop and sessions yourself  
B) It completely eliminates model hallucination  
C) You can define a role without a system prompt  
D) It eliminates the concept of permission settings itself  

**Answer: A**  
Explanation: The core value of the SDK is that it implements the repetitive skeleton, such as the agent loop and session management, for you. It has nothing to do with eliminating hallucination or removing the concepts of system prompts or permissions.

---

**Question 10.** Which best groups the three basic components of an agent?

A) Context window, sampling, hallucination  
B) Model name, price, output token limit  
C) Session ID, user ID, request time  
D) System prompt, allowed-tools list, permission settings  

**Answer: D**  
Explanation: An agent's basic setup is the system prompt that defines the role, the allowed-tools list that sets the callable range, and the permission settings that decide whether approval is needed before execution. The rest are properties of the model itself or metadata unrelated to the basic setup.

---

**Question 11.** Which best describes the difference between connecting an MCP server to an agent and registering a custom tool?

A) They are exactly the same concept with different names  
B) A custom tool registers a feature you built yourself, while connecting an MCP server brings in the tools of a server already built externally  
C) An MCP server replaces permission settings  
D) A custom tool can only be defined inside the system prompt  

**Answer: B**  
Explanation: A custom tool is a feature the developer builds by setting its name, description, and input schema directly, while connecting an MCP server means using the tools and resources of an already implemented external server. They are concepts separate from permission settings or the system prompt.

---

**Question 12.** What is the safest attitude toward the SDK's package names and APIs?

A) Since they have changed before, check the current names in the official migration guide when you actually use them  
B) The model automatically changes package names for you  
C) Always use the names you memorized once, as they are  
D) Ignore it, since name changes don't affect behavior  

**Answer: A**  
Explanation: The SDK's package names and detailed APIs have a history of changing between versions. The exact current names must be checked in the official migration guide, and using memorized names as they are or ignoring the issue can lead to errors in actual use.
