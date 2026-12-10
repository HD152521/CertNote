# Day 1 - Tool Definitions and Design Principles: Name, Description, Schema, Return Value

## 📌 Key Takeaways

- The model **doesn't know a tool's actual behavior**. It decides when and how to call it based only on the text written in the **name, description, and input schema**.
- If the description is vague, the model's choice is vague too. Good tool design is not writing API documentation but writing **a prompt for the model to read**.
- Keep the input schema **narrow and clear**. Pin down the range of acceptable values for every single field.
- A tool is not a "wrapper" that wraps an existing API as is. It is an **agent-facing interface** polished into a form the model finds easy to use. Write return values and error messages so the model can understand them right away.
- When a tool feels ambiguous, go through a procedure of finding "the points where the model could get confused by this description alone" and fixing them.

## The Model Chooses by Reading Only the Description

- A human developer can open the implementation code even if a function name is vague. The model can't. **The text written in the name, description, and schema** is everything it knows about that tool.
- So approach tool names and descriptions not as "documents describing a feature" but as "prompts that guide the model to use the tool correctly at the right moment."
- What to put in the description: **when** the tool is used, **what it returns**, and how it differs from similar tools.

| Bad description | Good description |
|---|---|
| "Look up user" | "Looks up profile information (name, email, signup date) by user ID. To search by user name, use `search_users`" |
| "Process data" | "Reads the rows of a CSV file and computes a total based on the specified column. Returns an error if the file exceeds 10MB" |

> ⚠️ **Trap**: A short description is not automatically bad. The problem is when the description doesn't tell the model **when to use this tool or how it differs from similar tools**.

![The model can see only the text of a tool's name, description, and schema and cannot see the implementation code; the schema is narrowed with fixed choices instead of a free-form string.](/diagrams/en/ccar-f-w4-d1-tool-description.svg)

## Keep the Input Schema Narrow and Clear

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

## A Tool Is Not an "API Wrapper" but an Agent-Facing Interface

- If you expose an internal API as is, field names may be internal-only abbreviations, and responses may be full of metadata the model won't use.
- Polishing it for an agent means:
  - **Meaningful return values**: Don't return the raw API response as is. Organize it so the model can use it directly for its next judgment.
  - **Token efficiency**: Trim unnecessarily large responses (hundreds of fields, nested metadata) down to only the parts the model will use.
  - **Error guidance**: When a call fails, return not "error code 500" but a sentence saying which input was wrong, why, and what to try next.
- As the number of tools grows, similar names easily get mixed up. Distinguishing them with a **namespace** that groups related tools (for example, `calendar_create`, `calendar_delete`) lowers the chance of the model confusing them.

## Procedure for Fixing an Ambiguous Tool

1. Check whether you can explain to someone else "exactly when this tool is used" from the description alone. If you can't, the description is insufficient.
2. If there are similar tools, add one sentence to the description on "how this differs from those."
3. Check whether free-form string fields in the input schema can be narrowed to enums or patterns.
4. Check whether the return values and error messages are the raw API output or organized so the model can use them easily.
5. Actually call the tool with a few inputs (tool evaluation) and observe whether the model chooses as intended.

## 📖 Glossary

- **Tool description**: The text that is the model's only basis for judging a tool's behavior. Treat it as a prompt for the model, not a feature document.
- **Input schema**: A specification defining the format and range of values a tool accepts. The narrower and clearer it is, the fewer wrong calls occur.
- **Strict mode**: A feature that forces the model's output to follow the input schema.
- **Namespace**: A way of reducing confusion by giving related tool names a common prefix.
- **Token efficiency**: A design principle of saving the context window by not putting unnecessary content in a tool's return value.
- **Tool evaluation**: The work of calling a tool with real inputs to check whether the model uses it as intended.

## 📝 Practice Questions

**Question 1.** What is the best reason the "description" matters so much in tool design?

A) The longer the description, the more the billing increases  
B) The description directly affects tool call speed  
C) The description is shown only to users and the model doesn't read it  
D) The model cannot see a tool's actual implementation and judges whether to use it only from what is written in the description and schema  

**Answer: D**  
Explanation: The model cannot open a tool's internal implementation. The text written in the name, description, and input schema is everything the model knows about that tool, so if the description is vague, the model also picks wrongly or misses when to use it.

---

**Question 2.** Which is the best example of designing an input schema to be "narrow and clear"?

A) Make every field optional to make calls easy  
B) Accept any string for a date field without specifying a format  
C) Restrict a field whose possible values are fixed to an enum instead of a free-form string  
D) Leave the sort key field open as a free-form string  

**Answer: C**  
Explanation: If a field with fixed possible values is left open as a free-form string, the model easily puts in a value that doesn't fit the format and the call fails. Narrowing the range with an enum or a pattern reduces wrong calls.

---

**Question 3.** What is the best meaning of designing a tool as an "agent-facing interface" rather than an "API wrapper"?

A) Return the internal API response as is to raise accuracy  
B) Always make the API name and the tool name identical  
C) Return as many fields as possible to maximize the amount of information  
D) Organize the raw response so the model can use it right away, and explain errors in sentences that give the cause and the next step  

**Answer: D**  
Explanation: An agent-facing interface doesn't expose the raw API as is. It organizes return values so the model can use them directly for its next judgment, and it explains error situations so the cause and alternatives are clear.

---

**Question 4.** What is the best way to reduce confusion as the number of similarly named tools grows?

A) Shorten all tool names as much as possible  
B) Distinguish them with a namespace (a common prefix) that groups related tools  
C) Delete all the descriptions and leave only the names  
D) Make all the input schemas identical  

**Answer: B**  
Explanation: Giving related tools a common prefix (a namespace), as in `calendar_create` and `calendar_delete`, lowers the chance of the model confusing similar names.
