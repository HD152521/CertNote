# Day 5 - The Context Window, Token Budgets, and Context Engineering Principles

## 📌 Key Takeaways

- The context window holds the system prompt, conversation history, tool definitions, tool results, and even the output being written now — **all in the same space**.
- As context grows longer, quality drops (context degradation), and cost and latency rise along with it.
- From the design stage, you must set a **token budget** in advance: how many tokens to spend on what.
- Prompt engineering deals with "how to write a single request," while **context engineering** deals with "what to fill that request with."
- Filling in only **as many high-signal tokens as needed** beats "including every nice-to-have piece of information" — mix loading everything up front with looking things up on demand (progressive disclosure) to suit the situation.

## What Goes Inside the Context Window

![Diagram showing the system prompt, conversation history, tool definitions, search results, and output reservation stacking up in sections inside the same window](/diagrams/en/ccar-f-w5-context-budget.svg)

| Section | Contents | Characteristics |
|---|---|---|
| System prompt | Role, rules, and output-format instructions | Usually fixed on every request |
| Conversation history | Messages exchanged so far | Keeps growing as the conversation gets longer |
| Tool definitions | Names, descriptions, and schemas of the available tools | Takes up a bigger share as tools multiply (see Day 4-5, F19) |
| Tool results | Responses received from calling tools | A single call can become very large (an entire file, query results, and so on) |
| Output reservation | Space for the model to generate its answer | If this section runs short, the answer can be cut off midway |

- These five sections are **competitors sharing the same context window**. When one grows, the space left for the others shrinks.

## Three Things That Get Worse as Context Gets Longer

- **Quality**: The longer the window, the harder it can become for the model to find the parts that really matter.
- **Cost**: The more input tokens, the higher the cost per request.
- **Latency**: The more tokens to process, the later the response comes out.

> ⚠️ **Trap**: The idea that "the context window is big, so it's fine to put everything in" is wrong. Something **fitting** in the window and something being **worth putting in** are different matters. Filling it with unneeded information can worsen quality, cost, and latency all at once (context pollution).

## The Token Budget at Design Time

- When building a system, if you estimate in advance "how many tokens for the system prompt, how many for tool definitions, and how far to keep history," you can reduce situations where the window suddenly fills up during operation.
- With a token budget in place, you can immediately ask at design time "if we add this feature, where in the budget do we have to cut?"

## The Difference Between Prompt Engineering and Context Engineering

| | Prompt engineering | Context engineering |
|---|---|---|
| Question it addresses | How to "express" a single request | What to "fill that request with" |
| Examples | Writing instructions clearly, including examples | Whether to summarize the conversation history, how many search results to include |
| Relationship | One element inside context engineering | A broader view that includes prompt engineering |

## "As Many High-Signal Tokens as Needed"

- **High-signal tokens**: Tokens that actually help the model's judgment. Irrelevant information only increases the token count and does not help judgment.
- Mix the two ways of filling in information to suit the situation.

| Method | Description | Favorable when |
|---|---|---|
| Eager loading | Fill in all the information that might be needed up front | The information used every time is small and predictable |
| Progressive disclosure (just-in-time) | Give only the essential summary first, and have the model look up more with tools if needed | The reference material is large or differs each time |

![Up-front loading fills the window in advance; progressive disclosure gives a summary first and looks up more with a tool](/diagrams/en/ccar-f-w5-d5-load-modes.svg)

- When searching for relevant information, **hybrid search**, which mixes keyword search and semantic search, can help reduce omissions more than using either one alone.

## 🧪 Hands-on

- Open the document for the MCP specification's **version declaration and `server/discover`** (the concepts covered on Day 1, F22) and reconstruct the request and response JSON by copying them out by hand. The goal is to see the actual field names and structure with your own eyes.
- Optional: connect the official **Inspector** to a public sample server that needs no authentication and check it.
- What you need: an editor. The optional step requires Node.js and downloading a package.
- No secrets or payment information are needed. The required steps are all done by just reading and copying by hand.

## 📖 Glossary

- **Context degradation**: The phenomenon in which the model finds it harder to locate the important parts as context grows longer.
- **Token budget**: The amount of tokens assigned in advance at the design stage to each section (system, history, tools, output).
- **Context engineering**: A broader view that deals with what to fill a request with. It includes prompt engineering.
- **High-signal tokens**: Highly relevant tokens that actually help the model's judgment.
- **Progressive disclosure (just-in-time)**: A method of giving only the essential summary first and having the model look up more when needed.
- **Hybrid search**: A search method that uses keyword search and semantic search together.
- **Context pollution**: A state in which filling in unnecessary information worsens quality, cost, and latency together.

## 📝 Practice Questions

**Question 1.** Which of the following is NOT a component that goes into the context window?

A) System prompt  
B) Conversation history  
C) Tool definitions and tool results  
D) The entire original dataset the model was trained on  

**Answer: D**  
Explanation: The context window holds the system prompt, conversation history, tool definitions and results, and output space. The original dataset the model was trained on was used during training and does not re-enter the context window on each request.

---

**Question 2.** Which grouping best describes what generally gets worse together as the context window grows?

A) Quality, cost, latency  
B) Security, availability, durability  
C) The model's training-data cutoff  
D) Everything stays constant regardless of the token budget  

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
