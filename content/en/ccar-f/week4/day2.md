# Day 2 - Handling Tool Calls: Errors, Parallelism, and Troubleshooting

## 📌 Key Takeaways

- Even when a tool execution fails, don't just cut things off. Put **the fact that it failed and the reason** in the `tool_result` and return it to the model, so the model can try another approach or tell the user.
- Mark error results with `is_error`. If they look exactly like success results, the model may mistake an error for a success.
- The model can send **several tool calls at once** in a single response. If the app handles them concurrently, it reduces the overall wait time.
- When returning several results, **match them by the call's id**. If you match by order alone, they can get out of alignment.
- When a tool call behaves strangely, check in this order: description, schema, return value, error message. Most cases come down to the design problems covered on Day 1.

## Returning Failures to the Model

- If the app silently stops or throws an exception when a tool execution fails, the model carries on to the next turn with no idea what happened.
- The right handling is to return the failure as **one kind of result**. Along with the `is_error` marker, include a sentence the model can read saying what failed and why.

| Failure handling | What the model sees | Result |
|---|---|---|
| Silently stops / only throws an exception | Gets no response at all | The model makes its next judgment without knowing the situation |
| Only marks `is_error`, no content | Knows only that "it failed" | It doesn't know why it failed and may repeat the same mistake |
| `is_error` + a sentence with the cause | "The input format is wrong," "That ID doesn't exist," and so on | The model can fix the input and retry, or explain to the user |

> ⚠️ **Trap**: If you return error messages only in a human-readable log format ("Error 500: Internal Server Error"), the model gets almost no information. Spell out in a sentence **what went wrong and how to fix it**.

## Parallel Tool Calls

![The model sends two tool calls in a single response, the app executes them concurrently, and returns each result as a tool_result matched by id](/diagrams/en/ccar-f-w4-parallel-tool-calls.svg)

- If two lookups that don't depend on each other (for example, "today's weather" and "the exchange rate") are needed, the model can send both calls together in a single response.
- The app doesn't have to handle these two calls one at a time in order. It can **execute them concurrently** and reduce the overall response time.
- When returning results, pair each `tool_result` with the call it answers by **id**. If you assume it is enough for the count and order of results to line up, results can get mixed up when one side finishes first.

## What to Check When Tool Use Looks Wrong

| Symptom | Where to look first |
|---|---|
| The model doesn't use a tool in a situation where it should | Does the description make clear "when to use it" (Day 1)? |
| The model picks the wrong tool | Do the descriptions of similar tools overlap? |
| It makes the call, but the input values keep being wrong | Is the input schema left too wide open (Day 1)? |
| It repeats the same mistake after a failure | Does the error message include the cause and an alternative? |
| Parallel call results get mixed up | Is id matching being done properly? |

- This order of checks comes from the premise that most problems arise not because "the model isn't smart enough" but because **the tool design gave the model too little information**.

## 📖 Glossary

- **is_error**: A value marking that a tool execution result was a failure. It must be distinguished from success results so the model doesn't misunderstand.
- **tool_result**: The component used to return a tool execution result (success or failure) to the model.
- **Parallel tool calls**: A pattern in which the model puts several tool calls in one response so the app can handle them concurrently.
- **id matching**: A way of pairing, by identifier, which call a result belongs to when several calls and results are going back and forth.
- **Retry**: Handling that attempts a failed call again with the same or a corrected input.

## 📝 Practice Questions

**Question 1.** What is the most appropriate handling when a tool execution fails?

A) Move on silently with no response  
B) Mark the failure with `is_error` and explain what failed and why in a sentence the model can read  
C) Return it in exactly the same format as a success result to reduce confusion  
D) End the whole session immediately on failure  

**Answer: B**  
Explanation: A failure has to be returned as one kind of result so the model knows the situation and can retry or explain to the user. The model can judge its next action properly only when the `is_error` marker comes with an explanation of the cause.

---

**Question 2.** When the model sends two tool calls that don't depend on each other in a single response, what is the most appropriate handling the app can take?

A) They must be handled strictly one at a time, in order  
B) It can execute the two calls concurrently to reduce the overall wait time  
C) The second call must be ignored  
D) Parallel processing is prohibited  

**Answer: B**  
Explanation: If the calls don't depend on each other, executing them concurrently reduces the overall response time. When returning results, you must match them by id to the call each one answers.

---

**Question 3.** What is the best reason id matching matters when returning the results of several tool calls?

A) Without an id, billing doesn't happen  
B) Order or count alone can let it get mixed up which result belongs to which call  
C) The id is decoration meant to be shown to the user  
D) The id is an abbreviation that stands in for the tool name  

**Answer: B**  
Explanation: In parallel calls especially, the order in which processing finishes can differ from the order of the calls. Matching by count and order alone risks mixing up results, so pair them exactly by id.

---

**Question 4.** Which is NOT an appropriate area to check first when a tool call behaves strangely?

A) Whether the tool description makes clear "when to use it"  
B) Whether the input schema is left too wide open  
C) Whether the error message includes the cause and an alternative  
D) Whether the amount of the model's training data can be increased  

**Answer: D**  
Explanation: Tool call problems mostly come from missing information in the tool design, such as the description, schema, and error messages. The amount of the model's training data is not directly related to solving tool use problems.
