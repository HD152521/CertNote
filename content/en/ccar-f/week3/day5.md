# Day 5 - What Tool Use Is: Running One Full Round

## 📌 Key Takeaways

- Tool use is one round trip in which the model **requests a tool call**, the app **actually executes it**, and the **result is passed back to the model**.
- The model never executes anything itself. Execution is always done by the app outside the model.
- Depending on who executes the tool, tools split into **client tools** (the app executes) and **server tools** (the provider side executes).
- When `stop_reason` points to a "tool call," it is a signal that the response is not finished but **waiting for the app to execute**.
- Tool call → execution → result return doesn't end after one pass. It forms a **tool loop** that repeats until the goal is achieved.

## One Round of Tool Use

![The model requests a tool call with tool_use, the app executes it and returns the result with tool_result, and the model produces its next answer after seeing that result](/diagrams/en/ccar-f-w3-tool-use-roundtrip.svg)

| Step | Who does it | What it does |
|---|---|---|
| 1. Call request | Model | Creates a request (a `tool_use` block) saying "call this tool with this input" |
| 2. Actual execution | App (outside the model) | Performs the real action (reading a file, calling an API, and so on) as requested |
| 3. Result return | App → model | Passes the execution result back to the model as a `tool_result` |
| 4. Next judgment | Model | Looks at the result and either gives the final answer or calls another tool |

- These four steps are the core. The model does only steps 1 and 4, and the actual execution (step 2) always happens outside the model.

## Who Executes: Client Tools vs Server Tools

| Type | Who executes | Examples |
|---|---|---|
| Client tool | The side that sent the request (the user's app) executes it directly | Internal database lookups, calls to your own API |
| Server tool | Executed on your behalf in the provider's (the model side's) environment | Features the provider has prebuilt, such as search or code execution |

> ⚠️ **Trap**: When people say "use a tool," it is easy to assume it all runs in your own app. A server tool runs in the environment of the party providing the model, so your own code doesn't need to handle that execution directly. In exchange, you do need to know what data is passed into that environment.

## What stop_reason Tells You

- The model's response comes with a signal that says "why it stopped here."
- If this signal is of the "tool call" kind, it means the response is not complete but **waiting until the app executes the tool and returns the result**.
- If the app misses this signal and mistakes it for "the response is finished," it makes the error of showing the user an unfinished answer as is.

## The Tool Loop: Not Once but Repeated

- Some tasks end with a single tool call, but in many cases the model, after seeing the result, decides "I need more information" and calls another tool.
- This round trip repeating until the goal is achieved or a set limit is reached is the **tool loop**. The definition from Day 5 (the D0 block you learned earlier), "an agent = an LLM that uses tools and runs a loop on its own," refers to exactly this repetition.
- From the next day (block D4, continued), we cover how to make this round trip stable: how to design tools, how to handle errors, and how to handle several calls in parallel.

## 🧪 Hands-on

- Create a **10-row evaluation set**, made of 7 representative cases + 3 edge cases, as a CSV. In each row, write the input, the expected output, and the grading criterion (the success criteria you learned on Day 1). You are free to choose which task to target (for example, inquiry classification, summarization, or data extraction).
- Take the "explore → plan → implement → verify" flow you saw on Day 4 (F45) and apply it to one of your own real tasks, drawing it as a diagram. No installation is needed. Write the four stages on paper or in an editor, and fill in one line for what you would actually do at each stage.
- Both are document tasks that need no account or API key.

## 📖 Glossary

- **tool_use block**: The response component in which the model requests "call this tool with this input."
- **tool_result**: The component used when the app returns the result of executing a tool to the model.
- **Client tool**: A tool executed directly by the app of the side that sent the request.
- **Server tool**: A tool executed on your behalf in the model provider's environment.
- **Tool loop**: The process in which tool call → execution → result return repeats until the goal is achieved or a limit is reached.

## 📝 Practice Questions

**Question 1.** In one round of tool use, who is responsible for the "actual execution"?

A) The model itself executes it directly  
B) The app that handles the request (outside the model) executes it, not the model  
C) The user executes it manually every time  
D) The executor is chosen at random each time  

**Answer: B**  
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

A) Treat the response as finished and show it to the user as is  
B) Execute the requested tool and return the result to the model as a `tool_result`  
C) Resend the same request with no changes  
D) Treat it as an error and end the session  

**Answer: B**  
Explanation: When `stop_reason` points to a tool call, it means the response is not finished yet and is waiting for the app to execute. The app must actually execute the requested tool and return the result to the model as a `tool_result`.

---

**Question 4.** Which best describes when a tool loop repeats?

A) A tool call always happens exactly once  
B) If the model, after seeing a result, decides it needs more information, it can call another tool, and this round trip continues until the goal is achieved or a limit is reached  
C) A tool loop must be restarted manually by a person each time  
D) Only server tools can repeat the loop  

**Answer: B**  
Explanation: It doesn't end after one tool call. The round trip, in which the model that has seen a result calls another tool as needed, can repeat until the goal is achieved or a set limit is reached. This is the tool loop.
