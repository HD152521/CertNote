# Day 1 - Tool Use: Concepts, Definitions, and Handling Calls

## 📌 Key Takeaways

**What Tool Use Is: Running One Full Round**

- Tool use is one round trip in which the model **requests a tool call**, the app **actually executes it**, and the **result is passed back to the model**.
- The model never executes anything itself. Execution is always done by the app outside the model.
- Depending on who executes the tool, tools split into **client tools** (the app executes) and **server tools** (the provider side executes).
- When `stop_reason` points to a "tool call," it is a signal that the response is not finished but **waiting for the app to execute**.
- Tool call → execution → result return doesn't end after one pass. It forms a **tool loop** that repeats until the goal is achieved.

**Tool Definitions and Design Principles: Name, Description, Schema, Return Value**

- The model **doesn't know a tool's actual behavior**. It decides when and how to call it based only on the text written in the **name, description, and input schema**.
- If the description is vague, the model's choice is vague too. Good tool design is not writing API documentation but writing **a prompt for the model to read**.
- Keep the input schema **narrow and clear**. Pin down the range of acceptable values for every single field.
- A tool is not a "wrapper" that wraps an existing API as is. It is an **agent-facing interface** polished into a form the model finds easy to use. Write return values and error messages so the model can understand them right away.
- When a tool feels ambiguous, go through a procedure of finding "the points where the model could get confused by this description alone" and fixing them.

**Handling Tool Calls: Errors, Parallelism, and Troubleshooting**

- Even when a tool execution fails, don't just cut things off. Put **the fact that it failed and the reason** in the `tool_result` and return it to the model, so the model can try another approach or tell the user.
- Mark error results with `is_error`. If they look exactly like success results, the model may mistake an error for a success.
- The model can send **several tool calls at once** in a single response. If the app handles them concurrently, it reduces the overall wait time.
- When returning several results, **match them by the call's id**. If you match by order alone, they can get out of alignment.
- When a tool call behaves strangely, check in this order: description, schema, return value, error message. Most cases come down to the design problems covered on Day 1.

## What Tool Use Is: Running One Full Round

### One Round of Tool Use

![The model requests a tool call with tool_use, the app executes it and returns the result with tool_result, and the model produces its next answer after seeing that result](/diagrams/en/ccar-f-w3-tool-use-roundtrip.svg)

| Step | Who does it | What it does |
|---|---|---|
| 1. Call request | Model | Creates a request (a `tool_use` block) saying "call this tool with this input" |
| 2. Actual execution | App (outside the model) | Performs the real action (reading a file, calling an API, and so on) as requested |
| 3. Result return | App → model | Passes the execution result back to the model as a `tool_result` |
| 4. Next judgment | Model | Looks at the result and either gives the final answer or calls another tool |

- These four steps are the core. The model does only steps 1 and 4, and the actual execution (step 2) always happens outside the model.

### Who Executes: Client Tools vs Server Tools

| Type | Who executes | Examples |
|---|---|---|
| Client tool | The side that sent the request (the user's app) executes it directly | Internal database lookups, calls to your own API |
| Server tool | Executed on your behalf in the provider's (the model side's) environment | Features the provider has prebuilt, such as search or code execution |

> ⚠️ **Trap**: When people say "use a tool," it is easy to assume it all runs in your own app. A server tool runs in the environment of the party providing the model, so your own code doesn't need to handle that execution directly. In exchange, you do need to know what data is passed into that environment.

### What stop_reason Tells You

- The model's response comes with a signal that says "why it stopped here."
- If this signal is of the "tool call" kind, it means the response is not complete but **waiting until the app executes the tool and returns the result**.
- If the app misses this signal and mistakes it for "the response is finished," it makes the error of showing the user an unfinished answer as is.

### The Tool Loop: Not Once but Repeated

- Some tasks end with a single tool call, but in many cases the model, after seeing the result, decides "I need more information" and calls another tool.
- This round trip repeating until the goal is achieved or a set limit is reached is the **tool loop**. The definition from Day 5 (the D0 block you learned earlier), "an agent = an LLM that uses tools and runs a loop on its own," refers to exactly this repetition.
- From the next day (block D4, continued), we cover how to make this round trip stable: how to design tools, how to handle errors, and how to handle several calls in parallel.

### 🧪 Hands-on

- Create a **10-row evaluation set**, made of 7 representative cases + 3 edge cases, as a CSV. In each row, write the input, the expected output, and the grading criterion (the success criteria you learned on Day 1). You are free to choose which task to target (for example, inquiry classification, summarization, or data extraction).
- Take the "explore → plan → implement → verify" flow you saw on Day 4 (F45) and apply it to one of your own real tasks, drawing it as a diagram. No installation is needed. Write the four stages on paper or in an editor, and fill in one line for what you would actually do at each stage.
- Both are document tasks that need no account or API key.

## Tool Definitions and Design Principles: Name, Description, Schema, Return Value

### The Model Chooses by Reading Only the Description

- A human developer can open the implementation code even if a function name is vague. The model can't. **The text written in the name, description, and schema** is everything it knows about that tool.
- So approach tool names and descriptions not as "documents describing a feature" but as "prompts that guide the model to use the tool correctly at the right moment."
- What to put in the description: **when** the tool is used, **what it returns**, and how it differs from similar tools.

| Bad description | Good description |
|---|---|
| "Look up user" | "Looks up profile information (name, email, signup date) by user ID. To search by user name, use `search_users`" |
| "Process data" | "Reads the rows of a CSV file and computes a total based on the specified column. Returns an error if the file exceeds 10MB" |

> ⚠️ **Trap**: A short description is not automatically bad. The problem is when the description doesn't tell the model **when to use this tool or how it differs from similar tools**.

![The model can see only the text of a tool's name, description, and schema and cannot see the implementation code; the schema is narrowed with fixed choices instead of a free-form string.](/diagrams/en/ccar-f-w4-d1-tool-description.svg)

### Keep the Input Schema Narrow and Clear

- If the schema is wide (for example, allowing any string), the model easily puts in a value that doesn't fit the format and the call fails.
- Ways to narrow it:
  - If the possible values are fixed, use an **enum** instead of a free-form string.
  - Restrict values that have a format, such as dates and IDs, with a pattern.
  - Clearly separate required fields from optional fields.
- In environments that support **strict mode**, you can force the model's output to follow the schema, which reduces calls failing because of format errors.

| Field design | Wide (avoid) | Narrow (recommended) |
|---|---|---|
| Sort key | `sort: string` | `sort: "name" \| "created_at" \| "updated_at"` |
| Period | `range: string` | `start_date`, `end_date` (ISO 8601 format stated explicitly) |

### A Tool Is Not an "API Wrapper" but an Agent-Facing Interface

- If you expose an internal API as is, field names may be internal-only abbreviations, and responses may be full of metadata the model won't use.
- Polishing it for an agent means:
  - **Meaningful return values**: Don't return the raw API response as is. Organize it so the model can use it directly for its next judgment.
  - **Token efficiency**: Trim unnecessarily large responses (hundreds of fields, nested metadata) down to only the parts the model will use.
  - **Error guidance**: When a call fails, return not "error code 500" but a sentence saying which input was wrong, why, and what to try next.
- As the number of tools grows, similar names easily get mixed up. Distinguishing them with a **namespace** that groups related tools (for example, `calendar_create`, `calendar_delete`) lowers the chance of the model confusing them.

### Procedure for Fixing an Ambiguous Tool

1. Check whether you can explain to someone else "exactly when this tool is used" from the description alone. If you can't, the description is insufficient.
2. If there are similar tools, add one sentence to the description on "how this differs from those."
3. Check whether free-form string fields in the input schema can be narrowed to enums or patterns.
4. Check whether the return values and error messages are the raw API output or organized so the model can use them easily.
5. Actually call the tool with a few inputs (tool evaluation) and observe whether the model chooses as intended.

## Handling Tool Calls: Errors, Parallelism, and Troubleshooting

### Returning Failures to the Model

- If the app silently stops or throws an exception when a tool execution fails, the model carries on to the next turn with no idea what happened.
- The right handling is to return the failure as **one kind of result**. Along with the `is_error` marker, include a sentence the model can read saying what failed and why.

| Failure handling | What the model sees | Result |
|---|---|---|
| Silently stops / only throws an exception | Gets no response at all | The model makes its next judgment without knowing the situation |
| Only marks `is_error`, no content | Knows only that "it failed" | It doesn't know why it failed and may repeat the same mistake |
| `is_error` + a sentence with the cause | "The input format is wrong," "That ID doesn't exist," and so on | The model can fix the input and retry, or explain to the user |

> ⚠️ **Trap**: If you return error messages only in a human-readable log format ("Error 500: Internal Server Error"), the model gets almost no information. Spell out in a sentence **what went wrong and how to fix it**.

### Parallel Tool Calls

![The model sends two tool calls in a single response, the app executes them concurrently, and returns each result as a tool_result matched by id](/diagrams/en/ccar-f-w4-parallel-tool-calls.svg)

- If two lookups that don't depend on each other (for example, "today's weather" and "the exchange rate") are needed, the model can send both calls together in a single response.
- The app doesn't have to handle these two calls one at a time in order. It can **execute them concurrently** and reduce the overall response time.
- When returning results, pair each `tool_result` with the call it answers by **id**. If you assume it is enough for the count and order of results to line up, results can get mixed up when one side finishes first.

### What to Check When Tool Use Looks Wrong

| Symptom | Where to look first |
|---|---|
| The model doesn't use a tool in a situation where it should | Does the description make clear "when to use it" (Day 1)? |
| The model picks the wrong tool | Do the descriptions of similar tools overlap? |
| It makes the call, but the input values keep being wrong | Is the input schema left too wide open (Day 1)? |
| It repeats the same mistake after a failure | Does the error message include the cause and an alternative? |
| Parallel call results get mixed up | Is id matching being done properly? |

- This order of checks comes from the premise that most problems arise not because "the model isn't smart enough" but because **the tool design gave the model too little information**.

## 📖 Glossary

- **tool_use block**: The response component in which the model requests "call this tool with this input."
- **tool_result**: The component used when the app returns the result of executing a tool to the model.
- **Client tool**: A tool executed directly by the app of the side that sent the request.
- **Server tool**: A tool executed on your behalf in the model provider's environment.
- **Tool loop**: The process in which tool call → execution → result return repeats until the goal is achieved or a limit is reached.
- **Tool description**: The text that is the model's only basis for judging a tool's behavior. Treat it as a prompt for the model, not a feature document.
- **Input schema**: A specification defining the format and range of values a tool accepts. The narrower and clearer it is, the fewer wrong calls occur.
- **Strict mode**: A feature that forces the model's output to follow the input schema.
- **Namespace**: A way of reducing confusion by giving related tool names a common prefix.
- **Token efficiency**: A design principle of saving the context window by not putting unnecessary content in a tool's return value.
- **Tool evaluation**: The work of calling a tool with real inputs to check whether the model uses it as intended.
- **is_error**: A value marking that a tool execution result was a failure. It must be distinguished from success results so the model doesn't misunderstand.
- **Parallel tool calls**: A pattern in which the model puts several tool calls in one response so the app can handle them concurrently.
- **id matching**: A way of pairing, by identifier, which call a result belongs to when several calls and results are going back and forth.
- **Retry**: Handling that attempts a failed call again with the same or a corrected input.

## 📝 Practice Questions

**Question 1.** In one round of tool use, who is responsible for the "actual execution"?

A) The model itself executes it directly  
B) The user executes it manually every time  
C) The app that handles the request (outside the model) executes it, not the model  
D) The executor is chosen at random each time  

**Answer: C**  
Explanation: The model only creates a request saying "call this tool this way." The actual execution is always handled by the app outside the model (a client tool) or by the provider-side environment (a server tool).

---

**Question 2.** Which is the best criterion for distinguishing client tools from server tools?

A) Whether the tool's name is in English or in another language  
B) In which environment the actual execution happens: the app that sent the request, or the provider side  
C) How many inputs the tool takes  
D) How many times a day the tool is called  

**Answer: B**  
Explanation: A client tool is executed directly by the app of the side that sent the request, while a server tool is executed on your behalf in the model provider's environment. The location of the executor is the criterion that separates the two.

---

**Question 3.** When the `stop_reason` in a model response points to a "tool call," what is the right thing for the app to do?

A) Execute the requested tool and return the result to the model as a `tool_result`  
B) Treat it as an error and end the session  
C) Treat the response as finished and show it to the user as is  
D) Resend the same request with no changes  

**Answer: A**  
Explanation: When `stop_reason` points to a tool call, it means the response is not finished yet and is waiting for the app to execute. The app must actually execute the requested tool and return the result to the model as a `tool_result`.

---

**Question 4.** Which best describes when a tool loop repeats?

A) Only server tools can repeat the loop  
B) A tool loop must be restarted manually by a person each time  
C) If the model, after seeing a result, decides it needs more information, it can call another tool, and this round trip continues until the goal is achieved or a limit is reached  
D) A tool call always happens exactly once  

**Answer: C**  
Explanation: It doesn't end after one tool call. The round trip, in which the model that has seen a result calls another tool as needed, can repeat until the goal is achieved or a set limit is reached. This is the tool loop.

---

**Question 5.** What is the best reason the "description" matters so much in tool design?

A) The longer the description, the more the billing increases  
B) The description directly affects tool call speed  
C) The description is shown only to users and the model doesn't read it  
D) The model cannot see a tool's actual implementation and judges whether to use it only from what is written in the description and schema  

**Answer: D**  
Explanation: The model cannot open a tool's internal implementation. The text written in the name, description, and input schema is everything the model knows about that tool, so if the description is vague, the model also picks wrongly or misses when to use it.

---

**Question 6.** Which is the best example of designing an input schema to be "narrow and clear"?

A) Make every field optional to make calls easy  
B) Accept any string for a date field without specifying a format  
C) Restrict a field whose possible values are fixed to an enum instead of a free-form string  
D) Leave the sort key field open as a free-form string  

**Answer: C**  
Explanation: If a field with fixed possible values is left open as a free-form string, the model easily puts in a value that doesn't fit the format and the call fails. Narrowing the range with an enum or a pattern reduces wrong calls.

---

**Question 7.** What is the best meaning of designing a tool as an "agent-facing interface" rather than an "API wrapper"?

A) Return the internal API response as is to raise accuracy  
B) Always make the API name and the tool name identical  
C) Return as many fields as possible to maximize the amount of information  
D) Organize the raw response so the model can use it right away, and explain errors in sentences that give the cause and the next step  

**Answer: D**  
Explanation: An agent-facing interface doesn't expose the raw API as is. It organizes return values so the model can use them directly for its next judgment, and it explains error situations so the cause and alternatives are clear.

---

**Question 8.** What is the best way to reduce confusion as the number of similarly named tools grows?

A) Shorten all tool names as much as possible  
B) Distinguish them with a namespace (a common prefix) that groups related tools  
C) Delete all the descriptions and leave only the names  
D) Make all the input schemas identical  

**Answer: B**  
Explanation: Giving related tools a common prefix (a namespace), as in `calendar_create` and `calendar_delete`, lowers the chance of the model confusing similar names.

---

**Question 9.** What is the most appropriate handling when a tool execution fails?

A) Move on silently with no response  
B) Mark the failure with `is_error` and explain what failed and why in a sentence the model can read  
C) Return it in exactly the same format as a success result to reduce confusion  
D) End the whole session immediately on failure  

**Answer: B**  
Explanation: A failure has to be returned as one kind of result so the model knows the situation and can retry or explain to the user. The model can judge its next action properly only when the `is_error` marker comes with an explanation of the cause.

---

**Question 10.** When the model sends two tool calls that don't depend on each other in a single response, what is the most appropriate handling the app can take?

A) The second call must be ignored  
B) Parallel processing is prohibited  
C) It can execute the two calls concurrently to reduce the overall wait time  
D) They must be handled strictly one at a time, in order  

**Answer: C**  
Explanation: If the calls don't depend on each other, executing them concurrently reduces the overall response time. When returning results, you must match them by id to the call each one answers.

---

**Question 11.** What is the best reason id matching matters when returning the results of several tool calls?

A) The id is decoration meant to be shown to the user  
B) The id is an abbreviation that stands in for the tool name  
C) Order or count alone can let it get mixed up which result belongs to which call  
D) Without an id, billing doesn't happen  

**Answer: C**  
Explanation: In parallel calls especially, the order in which processing finishes can differ from the order of the calls. Matching by count and order alone risks mixing up results, so pair them exactly by id.

---

**Question 12.** Which is NOT an appropriate area to check first when a tool call behaves strangely?

A) Whether the amount of the model's training data can be increased  
B) Whether the error message includes the cause and an alternative  
C) Whether the input schema is left too wide open  
D) Whether the tool description makes clear "when to use it"  

**Answer: A**  
Explanation: Tool call problems mostly come from missing information in the tool design, such as the description, schema, and error messages. The amount of the model's training data is not directly related to solving tool use problems.
