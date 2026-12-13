# Day 2 - Dissecting an API Call and the Agent Terminology Map

## 📌 Key Takeaways

**Dissecting a Single API Call**

- A request is usually made up of fields such as **model, system, messages, max_tokens**.
- A response is read through **content blocks** (what was actually generated) and **stop_reason** (why generation ended).
- The API is **stateless** — the server doesn't remember earlier conversation, and the client must send the entire history every time.
- Instead of receiving the whole response at once, there is also **streaming**, which receives it bit by bit.
- If you don't know the basic structure of JSON and HTTP, this article may feel hard — read the summary box below first.

> 💡 **Know this first (JSON and HTTP)**: JSON is a format that represents data in the form `{ "key": "value" }`, and a value can be a string, a number, an array, or another object. An HTTP request consists of a **method** that decides what action to take (GET for lookups, POST for creation or processing requests), **headers** that carry extra information (for example, an authentication key), and a **body**, which is the data actually being sent. A response carries a **status code** indicating success or failure (the 200s mean success, the 400s mean an error on the request side). Grasping these four terms is enough to follow what comes below.

**From Chatbots to Agents: A Map of the Terms**

- A **workflow** follows predetermined steps as they are, while an **agent** has the model decide its next action on its own every turn.
- An agent can be defined as "an LLM that uses tools and runs its own loop" — it repeats the cycle of thinking, calling a tool, looking at the result, and judging again.
- The form that extends an LLM's abilities with retrieval, tools, and memory is called an **augmented LLM**, and both workflows and agents use this augmented LLM as their raw material.
- The principle is **"start with the simple setup, and make it complex only when needed"** — using an agent for a job a workflow can handle only adds cost, latency, and unpredictability.
- The blocks ahead (prompts, tools and MCP, context, agent architecture, Claude Code, customer delivery) each correspond to a different position on this map.

## Dissecting a Single API Call

### The Structure of a Request

| Field | Meaning |
|---|---|
| `model` | Specifies which model (family and version) to use |
| `system` | Instructions that underlie the whole conversation, such as role, tone, and rules |
| `messages` | The conversation history so far. Each item consists of a role (user/model) and content |
| `max_tokens` | The upper limit on the number of tokens the model may generate in this response |

- `messages` is an array, so user turns and model responses pile up alternately. When sending the next request, you **send the whole thing again**, including everything up to the previous response in this array.

### How to Read the Response

| Field | Meaning |
|---|---|
| `content` | An array of blocks holding what the model actually generated |
| `stop_reason` | Why generation ended — a natural finish, hitting the length limit, a tool call being needed, and so on |

- `stop_reason` is not mere metadata — for example, if the signal arrives that "it stopped because it needs to call a tool," the calling side must actually run that tool and send the result back for the conversation to continue. This flow is covered in detail in Block D4 (tool use).
- A response that ended because of the length limit may have a sentence cut off midway — `stop_reason` tells you whether it "said everything to the end" or "was stopped by the limit."

### A Stateless API — You Carry the Conversation History

- The server doesn't store "the conversation just now." Every request must be complete information in itself.
- So to ask a second question, you **bundle together** the first user turn + the first model response + the second user turn and send them again.

| Request number | What goes in messages |
|---|---|
| 1st | [user: "How's the weather in Seoul?"] |
| 2nd | [user: "How's the weather in Seoul?", model: "(1st response)", user: "Then do I need to bring an umbrella?"] |

- The longer the conversation gets, the bigger the history you resend each time — ways to reduce this cost (caching, etc.) are covered in Block D5.

![A diagram showing that the 1st request carries only a single user turn, while the 2nd request carries the earlier conversation again, and the server remembers nothing.](/diagrams/en/ccar-f-w1-d4-stateless-history.svg)

### Two Ways to Receive a Response

| Method | Description | Suitable situations |
|---|---|---|
| Receive all at once | Receive the completed response in one piece after generation fully finishes | Short responses, or cases where the result must be processed as a whole |
| Streaming | Receive tokens bit by bit as they are produced | When you want to show a long response to the user immediately as it comes |

## From Chatbots to Agents: A Map of the Terms

### Workflow vs Agent

![A workflow steps through fixed steps in order, while an agent repeats think, tool call, and observe](/diagrams/en/ccar-workflow-vs-agent.svg)

| Aspect | Workflow | Agent |
|---|---|---|
| Execution path | Fixed in advance, at the time the code is written | The model decides on its own each turn |
| Predictability | High — the same input takes the same path | Low — the path can differ depending on the situation |
| Suitable tasks | Tasks with clear, repeating steps | Open-ended tasks where the number and order of steps are hard to fix in advance |
| Cost/latency | Relatively predictable | Can grow with the number of turns |

> ⚠️ **Trap**: The idea that "an agent is the more advanced technology, so you should always use an agent" is wrong. Using an agent for a task with clear steps only makes the same job slower, more expensive, and harder to predict.

### The Raw Material Called the Augmented LLM

- A plain LLM just takes input and produces text. Add three things to it and it becomes an **augmented LLM**.

| What is added | Role |
|---|---|
| Retrieval | Fetches up-to-date or external information the model doesn't know and puts it into the input |
| Tools | When the model requests execution, actually performs it and returns the result |
| Memory | Stores and recalls information outside the current context window |

- Both workflows and agents ultimately differ in how they assemble this augmented LLM. In a workflow, a person fixes the assembly order in code; in an agent, the judgment of that order itself is left to the model.

![An LLM plus retrieval, tools and memory is an augmented LLM; a workflow fixes the assembly order in code while an agent lets the model decide it](/diagrams/en/ccar-f-w1-d5-augmented-llm.svg)

### Cautions When Using a Framework

- Agent frameworks handle repeating patterns (processing tool calls, managing state) for you, so getting started is fast, but what prompts and calls actually flow underneath can be hidden.
- If you can't look at "what requests actually went back and forth underneath" when something goes wrong, debugging becomes hard.
- That's why, when starting small, it's also meaningful to write the loop yourself using only the basic API calls, without a framework — Block D1 (agent architecture) covers this decision criterion further.

### The Map Ahead

| Block | What it covers | Position on this map |
|---|---|---|
| D3 Prompt engineering | How to design clear instructions | Raises the quality of the augmented LLM's "thinking" |
| D4 Tool design and MCP | How to build and connect tools well | Covers the "tools" part of the augmented LLM |
| D5 Context management | How to use the context window efficiently | Covers the "memory/retrieval" part of the augmented LLM |
| D1 Agent architecture | How to choose and design workflow and agent patterns | Turns the distinction you just learned into actual design |
| D2 Claude Code | How to configure an agentic coding tool | A concrete case of applying the agent concept to coding work |
| DX Customer delivery and deployment | From judging fit through to deployment | Applies the concepts so far to the customer's situation |

### 🧪 Hands-on

- Open the official model overview document and the official pricing document, and pick 3 models.
- For each model you pick, copy into a table the **context window size, output token limit, and pricing unit (price per input/output token)**.
- Write the **date you checked** next to the table — these values can change, so when you look again later, "as of when" must remain on record.
- Get hold of one example API request JSON (including `model`, `system`, `messages`, and `max_tokens`), and for each field write a one-line comment on what that field does.
- No account or API key is needed. It is a hands-on that ends with reading the documents and writing the table and comments.

## 📖 Glossary

- **stateless** : A style in which the server doesn't store the context of earlier requests, so every request must carry all the information it needs.
- **system field** : The request item that specifies the role, tone, and rules applied to the whole conversation.
- **stop_reason** : The response field that tells you for what reason response generation ended.
- **content block** : The unit that holds what was actually generated inside a response.
- **Streaming** : A way of receiving the response bit by bit as it is generated, instead of all at once.
- **Method/header/body/status code** : The basic elements that make up an HTTP request and response.
- **Workflow** : An execution style in which code follows predetermined steps exactly.
- **Agent** : An LLM-based system that repeats a loop of using tools and deciding its next action on its own.
- **Augmented LLM** : An LLM whose abilities are extended by adding retrieval, tools, and memory.
- **Agent framework** : A library that handles repeating patterns such as processing tool calls and managing state for you.
- **Predictability** : The degree to which the same input always takes the same execution path. Higher for workflows than for agents.

## 📝 Practice Questions

**Question 1.** Which best describes what it means that the API is "stateless"?

A) The server doesn't store earlier conversation content, so every request must carry the entire history  
B) It means the model always gives the same answer  
C) It means there is no token limit on requests  
D) It means a response never fails  

**Answer: A**  
Explanation: Stateless means the server doesn't store the context of earlier requests. So to continue a conversation, the client must send, with every request, the entire history including earlier user turns and model responses.

---

**Question 2.** When the response's `stop_reason` indicates "it stopped because a tool call is needed," what should the calling side do?

A) Actually run the indicated tool and send a request again that includes its result  
B) Empty the system field and resend  
C) Do nothing and wait for the next user input  
D) Increase max_tokens and resend  

**Answer: A**  
Explanation: When stop_reason indicates that a tool call is needed, the calling side must actually run that tool and include the result in the next request for the conversation to continue. Simply waiting, or adjusting max_tokens or system, does not solve it.

---

**Question 3.** Which method is suitable when you want to show a long response on the user's screen immediately as it is generated?

A) Receive all at once  
B) Write "answer quickly" in the system field  
C) Streaming  
D) Set max_tokens to 0  

**Answer: C**  
Explanation: Streaming receives tokens bit by bit as they are produced, which makes it suitable for showing a long response to the user in real time. Receiving all at once gets the result only after generation has completely finished.

---

**Question 4.** What must be included in the `messages` array when sending the second user question?

A) Only the second question  
B) Send with only the system field changed  
C) The first user turn, the first model response, and the second user turn, all together  
D) Only the stop_reason of the previous request  

**Answer: C**  
Explanation: Because the API is stateless, to continue a conversation you must add the new question to the entire history, including earlier user turns and model responses, and send it again each time.

---

**Question 5.** Which most accurately distinguishes a workflow from an agent?

A) A workflow follows predetermined steps, and in an agent the model decides its next action on its own every turn  
B) A workflow is written by a person and an agent is written by a model  
C) A workflow handles only text and an agent handles only images  
D) They are exactly the same concept with different names  

**Answer: A**  
Explanation: In a workflow the execution path is fixed in advance when the code is written, while in an agent the model repeats think, tool call, and observe each turn and decides its next action on its own. The other descriptions have nothing to do with the actual difference between the two.

---

**Question 6.** What is the most suitable choice for "an extraction/summarization task with clear, repeating steps"?

A) You must use a multi-agent structure  
B) A workflow is enough, and using an agent anyway can only add cost, latency, and unpredictability  
C) An agent is always the more advanced technology, so use an agent no matter what  
D) The augmented LLM concept does not apply to this kind of task  

**Answer: B**  
Explanation: The principle is "start with the simple setup, and make it complex only when needed." A task with clear steps is fine with a workflow, and using an agent there can lower predictability and increase cost and latency.

---

**Question 7.** Which grouping best captures the three elements that make up an augmented LLM?

A) Token, sampling, hallucination  
B) Server, database, network  
C) Font, color, layout  
D) Retrieval, tools, memory  

**Answer: D**  
Explanation: Adding retrieval (supplying up-to-date/external information), tools (delegating execution), and memory (storing and recalling information outside the context window) to a plain LLM makes an augmented LLM. Both workflows and agents use this augmented LLM as their raw material and differ only in how they assemble it.

---

**Question 8.** What is the most appropriate caution when using an agent framework?

A) A framework always makes debugging easier  
B) The prompts and calls actually flowing inside can be hidden, so it can be hard to look into the cause when a problem occurs  
C) Using a framework makes non-determinism disappear completely  
D) You can never build an agent without a framework  

**Answer: B**  
Explanation: A framework handles repeating patterns for you so getting started is fast, but what requests actually flow inside can be hidden, which can make debugging hard when problems arise. When starting small, it is also meaningful to write the loop yourself with basic API calls.
