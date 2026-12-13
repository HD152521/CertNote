# Day 5 - Context Windows, Prompt Caching, and Context Editing

## 📌 Key Takeaways

**The Context Window, Token Budgets, and Context Engineering Principles**

- The context window holds the system prompt, conversation history, tool definitions, tool results, and even the output being written now — **all in the same space**.
- As context grows longer, quality drops (context degradation), and cost and latency rise along with it.
- From the design stage, you must set a **token budget** in advance: how many tokens to spend on what.
- Prompt engineering deals with "how to write a single request," while **context engineering** deals with "what to fill that request with."
- Filling in only **as many high-signal tokens as needed** beats "including every nice-to-have piece of information" — mix loading everything up front with looking things up on demand (progressive disclosure) to suit the situation.

**Prompt Caching**

- Prompt caching is a feature that reuses the **front part (prefix)** that goes into every request identically, instead of processing it again.
- To use the cache, the order matters: **put what doesn't change first, and what changes every time last**.
- Content that is large and rarely changes, such as tool definitions, is also a good cache target.
- A cache does not last forever — it **expires**, and changing the prefix even slightly breaks the cache after that point.
- Exact expiry times and cost multipliers are figures that change often, so they are not written in this text — check the official documentation when you use them.

**Context Editing and Compaction**

- **Context editing** frees up space by deleting old tool results that are no longer useful, wholesale.
- **Compaction** does not delete; instead it replaces old conversation history with a short summary, keeping only the essentials.
- Editing is a way of "throwing away what isn't needed," and compaction is a way of "shortening what was written at length," so the kinds of information each loses differ.
- Compaction easily loses **details** during summarization, and editing cannot restore deleted results as they were if they are needed again later.
- Recent turns are usually kept as they are, and only the older parts become targets for editing or compaction.

## The Context Window, Token Budgets, and Context Engineering Principles

### What Goes Inside the Context Window

![Diagram showing the system prompt, conversation history, tool definitions, search results, and output reservation stacking up in sections inside the same window](/diagrams/en/ccar-f-w5-context-budget.svg)

| Section | Contents | Characteristics |
|---|---|---|
| System prompt | Role, rules, and output-format instructions | Usually fixed on every request |
| Conversation history | Messages exchanged so far | Keeps growing as the conversation gets longer |
| Tool definitions | Names, descriptions, and schemas of the available tools | Takes up a bigger share as tools multiply (see Day 4-5, F19) |
| Tool results | Responses received from calling tools | A single call can become very large (an entire file, query results, and so on) |
| Output reservation | Space for the model to generate its answer | If this section runs short, the answer can be cut off midway |

- These five sections are **competitors sharing the same context window**. When one grows, the space left for the others shrinks.

### Three Things That Get Worse as Context Gets Longer

- **Quality**: The longer the window, the harder it can become for the model to find the parts that really matter.
- **Cost**: The more input tokens, the higher the cost per request.
- **Latency**: The more tokens to process, the later the response comes out.

> ⚠️ **Trap**: The idea that "the context window is big, so it's fine to put everything in" is wrong. Something **fitting** in the window and something being **worth putting in** are different matters. Filling it with unneeded information can worsen quality, cost, and latency all at once (context pollution).

### The Token Budget at Design Time

- When building a system, if you estimate in advance "how many tokens for the system prompt, how many for tool definitions, and how far to keep history," you can reduce situations where the window suddenly fills up during operation.
- With a token budget in place, you can immediately ask at design time "if we add this feature, where in the budget do we have to cut?"

### The Difference Between Prompt Engineering and Context Engineering

| | Prompt engineering | Context engineering |
|---|---|---|
| Question it addresses | How to "express" a single request | What to "fill that request with" |
| Examples | Writing instructions clearly, including examples | Whether to summarize the conversation history, how many search results to include |
| Relationship | One element inside context engineering | A broader view that includes prompt engineering |

### "As Many High-Signal Tokens as Needed"

- **High-signal tokens**: Tokens that actually help the model's judgment. Irrelevant information only increases the token count and does not help judgment.
- Mix the two ways of filling in information to suit the situation.

| Method | Description | Favorable when |
|---|---|---|
| Eager loading | Fill in all the information that might be needed up front | The information used every time is small and predictable |
| Progressive disclosure (just-in-time) | Give only the essential summary first, and have the model look up more with tools if needed | The reference material is large or differs each time |

![Up-front loading fills the window in advance; progressive disclosure gives a summary first and looks up more with a tool](/diagrams/en/ccar-f-w5-d5-load-modes.svg)

- When searching for relevant information, **hybrid search**, which mixes keyword search and semantic search, can help reduce omissions more than using either one alone.

### 🧪 Hands-on

- Open the document for the MCP specification's **version declaration and `server/discover`** (the concepts covered on Day 1, F22) and reconstruct the request and response JSON by copying them out by hand. The goal is to see the actual field names and structure with your own eyes.
- Optional: connect the official **Inspector** to a public sample server that needs no authentication and check it.
- What you need: an editor. The optional step requires Node.js and downloading a package.
- No secrets or payment information are needed. The required steps are all done by just reading and copying by hand.

## Prompt Caching

### What the Cache Reuses: The Prefix

- Every request is a sequence of the system prompt, tool definitions, conversation history, and this turn's new input.
- Of these, **a substantial front portion is identical on every request** — the system prompt and tool definitions almost never change while a conversation continues.
- Caching stores this "identical front part," and when the same prefix arrives in the next request, it continues from it instead of processing it again.

![The prefix that does not change between requests is stored in the cache, and subsequent requests reuse that prefix without recomputing it](/diagrams/en/ccar-f-w6-cache-prefix-reuse.svg)

### Arranging Content to Favor the Cache

| Arrangement | Cache effect |
|---|---|
| System prompt → tool definitions → (fixed) examples → conversation history → this turn's input | The large front block is reused as is |
| Placing a value such as this turn's input or the current time at the very front | The prefix itself differs every time, so the cache hardly works |
| Changing the order of tool definitions on each request | Even with the same content, a different order makes the prefix different and breaks the cache |

- There is one principle: **move what changes toward the back, and what doesn't change toward the front.**

![Unchanging content placed first is reused; a changing value at the front or a reordered tool list changes the prefix and breaks the cache](/diagrams/en/ccar-f-w6-d1-cache-order.svg)

### What Breaks the Cache

- The prefix itself is modified — the system prompt wording is changed, or tool definitions are added or removed.
- The **order** of tool definitions is changed — even with the same content, a different order is treated as a different prefix.
- The next request doesn't arrive before the cache **expires** — when the conversation goes quiet, the cache disappears and the next request is processed from scratch again.

> ⚠️ **Trap**: The first request that "writes" the cache costs more than "reading" it. If you change the prefix often, you can end up only writing anew every time and never getting the benefit of reads — you must weigh how often you change it against the benefit you get.

### Tool Definitions and Caching

| Situation | Good choice from a caching standpoint |
|---|---|
| The tool set is nearly fixed | Place the tool definitions near the front of the prefix and keep them unchanged |
| The tool set changes greatly from task to task | The prefix differs every time, so the cache benefit is small — consider also keeping only a stable core of tools |
| There are very many long tool definitions | The caching benefit is large. But if even one frequently changing tool is mixed in, the whole prefix can break |

## Context Editing and Compaction

### Why Context Must Be Reduced

- As an agent repeats turns, tool call results and conversation history keep piling up.
- The context window has a limit, and as the accumulated amount grows it affects quality, cost, and latency (the context degradation covered in F25).
- So two methods are used to shorten old content instead of leaving it as is.

### Two Methods: Editing vs. Compaction

| Aspect | Context editing | Compaction |
|---|---|---|
| What it does | Deletes old tool results that are no longer used, wholesale | Replaces old conversation history with a short summary |
| What remains | The deleted part disappears without a trace | The summarized key content remains |
| What is easily lost | If the result is needed again later, it cannot be restored | Details that looked minor during summarization |
| Suitable targets | Intermediate tool results that won't be reused (e.g., file contents opened while exploring) | Conversation flow and decision-making that may be referenced further |

![From a long history, old tool results are deleted (editing), old conversation flow is shortened into a summary (compaction), and recent turns are kept as they are](/diagrams/en/ccar-f-w6-context-edit-vs-compaction.svg)

### Information Easily Lost in Compaction

- Summarizing is a process in which a person (or a model) judges and picks "what looks important," so details left out of that judgment disappear.
- In particular, these are easily left out of a summary.
  - Concrete values such as numbers or identifiers that "didn't look important at the time but became necessary later."
  - The **reason** a decision was made (even if the decision itself stays in the summary, its rationale is easily omitted).
  - Failed attempts and why they failed — if only successful results are kept, there is a risk of repeating the same failure.

> ⚠️ **Trap**: Don't think "it's compacted, so the information is safe." Compaction is a lossy process. If some information might be needed again later, it is safer to pull it out separately before compacting.

### When to Use Which Method

| Situation | Better method |
|---|---|
| A tool result from opening a large file, and later work won't reopen that file | Editing — deleting it wholesale costs little |
| The work continues for a long time and earlier decisions and context must keep being referenced | Compaction — keep only the essentials and carry them along |
| Both have piled up | First delete results that won't be reused through editing, then compact only the older part of the remaining history |

- Either way, **keep recent turns as they are**. Touching the context closest to the work you are doing right now lowers the quality of your immediate judgment.

## 📖 Glossary

- **Context degradation**: The phenomenon in which the model finds it harder to locate the important parts as context grows longer.
- **Token budget**: The amount of tokens assigned in advance at the design stage to each section (system, history, tools, output).
- **Context engineering**: A broader view that deals with what to fill a request with. It includes prompt engineering.
- **High-signal tokens**: Highly relevant tokens that actually help the model's judgment.
- **Progressive disclosure (just-in-time)**: A method of giving only the essential summary first and having the model look up more when needed.
- **Hybrid search**: A search method that uses keyword search and semantic search together.
- **Context pollution**: A state in which filling in unnecessary information worsens quality, cost, and latency together.
- **Prompt caching**: A feature that stores the identical front part (prefix) of a request and reuses it in the next request without recomputing it.
- **Cache prefix**: The fixed front part of a request that is stored in the cache.
- **Cache write**: The process of storing a new prefix in the cache for the first time. It costs more than a read.
- **Cache read**: The process of loading and using an already-stored prefix without recomputing it.
- **Cache expiry**: The cache disappearing when no next request arrives within a certain time.
- **Tool definitions**: The bundle of names, descriptions, and input schemas that tells the model which tools it can use. When large, they are a good caching target.
- **Context editing**: A method of freeing context space by deleting old tool results that will no longer be used, wholesale.
- **Compaction**: A method of replacing old conversation history with a short summary, keeping only the essentials.
- **Summary loss**: Details that looked minor, or the rationale for a decision, being left out during compaction.
- **Keeping recent turns**: The principle of excluding the context closest to the current work from editing and compaction and leaving it as is.

## 📝 Practice Questions

**Question 1.** Which of the following is NOT a component that goes into the context window?

A) The entire original dataset the model was trained on  
B) Conversation history  
C) System prompt  
D) Tool definitions and tool results  

**Answer: A**  
Explanation: The context window holds the system prompt, conversation history, tool definitions and results, and output space. The original dataset the model was trained on was used during training and does not re-enter the context window on each request.

---

**Question 2.** Which grouping best describes what generally gets worse together as the context window grows?

A) Quality, cost, latency  
B) The model's training-data cutoff  
C) Everything stays constant regardless of the token budget  
D) Security, availability, durability  

**Answer: A**  
Explanation: As context grows longer, it becomes harder for the model to find the important parts so quality can drop, cost rises as input tokens increase, and latency rises as there are more tokens to process. It is not directly related to security, availability, durability, or the training-data cutoff.

---

**Question 3.** Which statement most accurately describes the relationship between prompt engineering and context engineering?

A) They are entirely different fields that do not overlap  
B) Context engineering is a broader view that includes prompt engineering  
C) Prompt engineering replaces context engineering  
D) Both are concepts unrelated to the token budget  

**Answer: B**  
Explanation: Prompt engineering deals with how to express a single request, while context engineering is a broader view that also covers what to fill that request with. Prompt engineering can be seen as one element inside context engineering.

---

**Question 4.** What does prompt caching reuse?

A) This turn's new input, which differs on every request  
B) The front part (prefix) that repeats identically on every request  
C) The entire output tokens the model generated  
D) All of the user's past conversation records (regardless of which request they were in)  

**Answer: B**  
Explanation: Prompt caching stores the fixed part (prefix) that repeats at the front of a request and reuses it without recomputing it. New input that differs every time is not a cache target.

---

**Question 5.** Which prompt arrangement gets the most cache benefit?

A) Put the unchanging system prompt and tool definitions first and the input that changes every time last  
B) Randomly change the order of tool definitions on each request  
C) Put a value that changes every time, such as the current time, at the very front of the prefix  
D) Put this turn's new input first and the system prompt last  

**Answer: A**  
Explanation: Caching pays off when the front prefix is identical. Only if unchanging content goes first and changing content goes last is the prefix preserved and the cache reused.

---

**Question 6.** Which of the following is NOT something that breaks the cache?

A) The gap between requests grows long enough for the cache to expire  
B) Changing the order of tool definitions  
C) Editing the system prompt wording  
D) Sending the next request immediately with the same prefix as before  

**Answer: D**  
Explanation: If the next request arrives right away with the prefix unchanged, the cache is reused as is. The other three (editing the wording, changing the order, expiry) all break the cache.

---

**Question 7.** Which statement most accurately describes the cost relationship between cache "writes" and "reads"?

A) Writes cost more than reads — if you change the prefix often, you may not see any benefit  
B) There is no cost difference in the cache  
C) Reads cost more than writes  
D) The cost of writes and reads is always the same  

**Answer: A**  
Explanation: Writing a new cache costs more than reading an already-stored cache. If you change the prefix often, you keep repeating new writes every time and get almost none of the benefit of caching.

---

**Question 8.** What is the most accurate difference between context editing and compaction?

A) Editing shortens into a summary, and compaction deletes wholesale  
B) Editing deletes old tool results wholesale, and compaction shortens old conversation history into a summary  
C) Both are methods that lose no information at all  
D) Editing and compaction apply only to recent turns  

**Answer: B**  
Explanation: Editing deletes tool results that will no longer be used wholesale, and compaction summarizes old history and keeps only the essentials. The target is usually the older part, and recent turns are left as they are.

---

**Question 9.** What information is most easily lost during compaction?

A) Details that looked minor during the summarization judgment and were left out, or the rationale for a decision  
B) The entire content of the most recent turn  
C) The tool definition schemas  
D) The entire system prompt  

**Answer: A**  
Explanation: Compaction is the work of judging and picking what is important during summarization, so details left out of that judgment, or the reasons a decision was made, easily disappear.

---

**Question 10.** Which method is more suitable when you need to shrink the result of a large file lookup that you will almost never reopen?

A) Compaction — keep it as a summary  
B) Editing — delete it wholesale  
C) Apply neither method  
D) Edit the system prompt  

**Answer: B**  
Explanation: An intermediate result that will almost never be reused is better handled by editing, deleting it wholesale, with no need to keep a summary. Summarizing (compaction) is better suited to shortening a flow that may still be referenced later.

---

**Question 11.** Which is the most appropriate principle to follow when reducing context?

A) Even while shortening older parts, keep recent turns as they are  
B) Content removed by editing can always be restored as it was  
C) Compaction loses no information, so use it freely at any time  
D) Delete starting from the most recent turn  

**Answer: A**  
Explanation: Recent turns are the context closest to the current work, so they must be kept as they are to avoid lowering judgment quality. Compaction is a lossy process, and content deleted by editing is not restored.
