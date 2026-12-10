# Day 5 - From Chatbots to Agents: A Map of the Terms

## 📌 Key Takeaways

- A **workflow** follows predetermined steps as they are, while an **agent** has the model decide its next action on its own every turn.
- An agent can be defined as "an LLM that uses tools and runs its own loop" — it repeats the cycle of thinking, calling a tool, looking at the result, and judging again.
- The form that extends an LLM's abilities with retrieval, tools, and memory is called an **augmented LLM**, and both workflows and agents use this augmented LLM as their raw material.
- The principle is **"start with the simple setup, and make it complex only when needed"** — using an agent for a job a workflow can handle only adds cost, latency, and unpredictability.
- The blocks ahead (prompts, tools and MCP, context, agent architecture, Claude Code, customer delivery) each correspond to a different position on this map.

## Workflow vs Agent

![A workflow steps through fixed steps in order, while an agent repeats think, tool call, and observe](/diagrams/en/ccar-workflow-vs-agent.svg)

| Aspect | Workflow | Agent |
|---|---|---|
| Execution path | Fixed in advance, at the time the code is written | The model decides on its own each turn |
| Predictability | High — the same input takes the same path | Low — the path can differ depending on the situation |
| Suitable tasks | Tasks with clear, repeating steps | Open-ended tasks where the number and order of steps are hard to fix in advance |
| Cost/latency | Relatively predictable | Can grow with the number of turns |

> ⚠️ **Trap**: The idea that "an agent is the more advanced technology, so you should always use an agent" is wrong. Using an agent for a task with clear steps only makes the same job slower, more expensive, and harder to predict.

## The Raw Material Called the Augmented LLM

- A plain LLM just takes input and produces text. Add three things to it and it becomes an **augmented LLM**.

| What is added | Role |
|---|---|
| Retrieval | Fetches up-to-date or external information the model doesn't know and puts it into the input |
| Tools | When the model requests execution, actually performs it and returns the result |
| Memory | Stores and recalls information outside the current context window |

- Both workflows and agents ultimately differ in how they assemble this augmented LLM. In a workflow, a person fixes the assembly order in code; in an agent, the judgment of that order itself is left to the model.

![An LLM plus retrieval, tools and memory is an augmented LLM; a workflow fixes the assembly order in code while an agent lets the model decide it](/diagrams/en/ccar-f-w1-d5-augmented-llm.svg)

## Cautions When Using a Framework

- Agent frameworks handle repeating patterns (processing tool calls, managing state) for you, so getting started is fast, but what prompts and calls actually flow underneath can be hidden.
- If you can't look at "what requests actually went back and forth underneath" when something goes wrong, debugging becomes hard.
- That's why, when starting small, it's also meaningful to write the loop yourself using only the basic API calls, without a framework — Block D1 (agent architecture) covers this decision criterion further.

## The Map Ahead

| Block | What it covers | Position on this map |
|---|---|---|
| D3 Prompt engineering | How to design clear instructions | Raises the quality of the augmented LLM's "thinking" |
| D4 Tool design and MCP | How to build and connect tools well | Covers the "tools" part of the augmented LLM |
| D5 Context management | How to use the context window efficiently | Covers the "memory/retrieval" part of the augmented LLM |
| D1 Agent architecture | How to choose and design workflow and agent patterns | Turns the distinction you just learned into actual design |
| D2 Claude Code | How to configure an agentic coding tool | A concrete case of applying the agent concept to coding work |
| DX Customer delivery and deployment | From judging fit through to deployment | Applies the concepts so far to the customer's situation |

## 🧪 Hands-on

- Open the official model overview document and the official pricing document, and pick 3 models.
- For each model you pick, copy into a table the **context window size, output token limit, and pricing unit (price per input/output token)**.
- Write the **date you checked** next to the table — these values can change, so when you look again later, "as of when" must remain on record.
- Get hold of one example API request JSON (including `model`, `system`, `messages`, and `max_tokens`), and for each field write a one-line comment on what that field does.
- No account or API key is needed. It is a hands-on that ends with reading the documents and writing the table and comments.

## 📖 Glossary

- **Workflow** : An execution style in which code follows predetermined steps exactly.
- **Agent** : An LLM-based system that repeats a loop of using tools and deciding its next action on its own.
- **Augmented LLM** : An LLM whose abilities are extended by adding retrieval, tools, and memory.
- **Agent framework** : A library that handles repeating patterns such as processing tool calls and managing state for you.
- **Predictability** : The degree to which the same input always takes the same execution path. Higher for workflows than for agents.

## 📝 Practice Questions

**Question 1.** Which most accurately distinguishes a workflow from an agent?

A) A workflow follows predetermined steps, and in an agent the model decides its next action on its own every turn  
B) A workflow is written by a person and an agent is written by a model  
C) A workflow handles only text and an agent handles only images  
D) They are exactly the same concept with different names  

**Answer: A**  
Explanation: In a workflow the execution path is fixed in advance when the code is written, while in an agent the model repeats think, tool call, and observe each turn and decides its next action on its own. The other descriptions have nothing to do with the actual difference between the two.

---

**Question 2.** What is the most suitable choice for "an extraction/summarization task with clear, repeating steps"?

A) You must use a multi-agent structure  
B) A workflow is enough, and using an agent anyway can only add cost, latency, and unpredictability  
C) An agent is always the more advanced technology, so use an agent no matter what  
D) The augmented LLM concept does not apply to this kind of task  

**Answer: B**  
Explanation: The principle is "start with the simple setup, and make it complex only when needed." A task with clear steps is fine with a workflow, and using an agent there can lower predictability and increase cost and latency.

---

**Question 3.** Which grouping best captures the three elements that make up an augmented LLM?

A) Retrieval, tools, memory  
B) Font, color, layout  
C) Server, database, network  
D) Token, sampling, hallucination  

**Answer: A**  
Explanation: Adding retrieval (supplying up-to-date/external information), tools (delegating execution), and memory (storing and recalling information outside the context window) to a plain LLM makes an augmented LLM. Both workflows and agents use this augmented LLM as their raw material and differ only in how they assemble it.

---

**Question 4.** What is the most appropriate caution when using an agent framework?

A) A framework always makes debugging easier  
B) The prompts and calls actually flowing inside can be hidden, so it can be hard to look into the cause when a problem occurs  
C) Using a framework makes non-determinism disappear completely  
D) You can never build an agent without a framework  

**Answer: B**  
Explanation: A framework handles repeating patterns for you so getting started is fast, but what requests actually flow inside can be hidden, which can make debugging hard when problems arise. When starting small, it is also meaningful to write the loop yourself with basic API calls.
