# Day 5 - Reading Multi-Agent Cases and Subagent Context Isolation

## 📌 Key Takeaways

- A lead agent **delegates** sub-tasks to **subagents**, and each subagent works in an **isolated context** and **returns only a summary**.
- Running several subagents in parallel shortens the time taken but **increases token cost** — it is not free.
- When delegating, you must clearly instruct "what to do and in what format to return it" so the lead can easily synthesize the results.
- The benefit of context isolation is that a subagent's exploration process (failed attempts, intermediate notes) does not clutter the lead's window.

## Division of Labor Between the Lead and Subagents

![A structure in which a lead agent hands work to subagents that each have an isolated context and receives back only summaries](/diagrams/en/ccar-f-w7-subagent-isolation.svg)

- The lead agent divides the task into several sub-questions and hands one to each subagent.
- A subagent explores in **its own context window** — the process of trying several times, being wrong, and fixing is not visible in the lead's window.
- A subagent returns to the lead a **summary of the conclusion only**, not the whole exploration process.
- The lead gathers the summaries from the several subagents and synthesizes them into a final answer.

## Why Isolation Pays Off

| Without isolation | With isolation |
|---|---|
| All of a subagent's trial and error piles up as is in the lead's context window | The lead receives only conclusions, so its window stays less cluttered |
| The window fills quickly, raising the risk of compaction and loss | Only the results of the sub-tasks gather cleanly in the lead's window |
| The contexts of different sub-tasks can get mixed together | Each sub-task proceeds in an independent window, so contexts do not mix |

- However, launching several subagents in parallel amounts to **filling each one's own context window separately**, so total token usage increases. It is a trade-off: you save time and spend more cost.

## What a Delegation Instruction Must Include

| Item | Problem if omitted |
|---|---|
| Goal (what needs to be found out) | The subagent sets the scope itself and explores the wrong place |
| Scope (how far it may look) | It explores more broadly than needed, increasing time and cost |
| Return format (what shape to return the summary in) | It becomes hard for the lead to merge the results of several subagents |
| How to synthesize results (how the lead handles conflicting answers) | When the subagents' conclusions disagree, the lead ends up picking one arbitrarily |

> ⚠️ **Trap**: It is easy to assume that "the more subagents you launch, the better the answer." If you launch more than the number of sub-tasks that actually need to be examined independently, cost just increases, and the summaries the lead must synthesize also increase, making synthesis harder instead.

## 🧪 Hands-on

- Write the agent loop as **pseudocode of 15 lines or fewer**. Leave markers for the termination condition, turn limit, and error handling.
- Think of three different requirements, choose for each whether a single call, a workflow, or an agent fits, and write the reason in one line each.
- What you need: paper or an editor. No account, installation, or secrets are required.

## 📖 Glossary

- **Lead agent**: The agent that divides a task into sub-questions, delegates them to subagents, and then synthesizes the results.
- **Subagent**: An agent that performs a sub-task delegated by the lead in its own isolated context.
- **Isolated context**: A context window kept separate so that a subagent's exploration process does not mix into the lead's context window.
- **Delegation instruction**: The instruction that must specify the goal, scope, return format, and so on when handing work to a subagent.
- **Summary return**: A subagent distilling only its conclusion, not the whole exploration process, and returning it to the lead.
- **Result synthesis**: The process in which the lead gathers the summaries of several subagents and merges them into one final answer.

## 📝 Practice Questions

**Question 1.** What is the most direct benefit of a subagent working with an isolated context?

A) It no longer uses any tokens  
B) The subagent's trial and error does not clutter the lead's context window  
C) The subagent always gives a more accurate answer than the lead  
D) The communication cost between subagents disappears  

**Answer: B**  
Explanation: In an isolated context, the subagent's exploration process (attempts and fixes) piles up only inside its own window, and the lead receives only conclusions, so the lead's window stays clean. Token usage does not disappear, and accuracy and communication cost are not directly related.

---

**Question 2.** When several subagents are launched in parallel to divide up the work, what increases most directly?

A) The accuracy with which the model samples the next token  
B) Total token usage (cost)  
C) The size of the lead agent's context window  
D) The number of termination conditions  

**Answer: B**  
Explanation: Each subagent works while filling its own context window, so launching several in parallel reduces time but increases total token usage. The window size itself or the number of termination conditions does not increase.

---

**Question 3.** What is the first problem that arises when the "return format" is not specified in a delegation instruction?

A) The subagent cannot perform the task at all  
B) It becomes hard for the lead to synthesize the results of several subagents  
C) The context window shrinks on its own  
D) Token caching becomes impossible  

**Answer: B**  
Explanation: If each subagent returns its results in a different shape, it is hard for the lead to compare them and merge them into one answer. It is not directly related to performing the task itself, the context window size, or caching.

---

**Question 4.** Five subagents were launched for a question that has only two sub-tasks to examine independently. What is the biggest concern?

A) The lead receives no answer at all  
B) Unnecessary cost increases, and the summaries to synthesize multiply, making consolidation harder instead  
C) The subagents communicate with each other and automatically reduce themselves to two  
D) The termination conditions disappear automatically  

**Answer: B**  
Explanation: Launching more subagents than the actual number of independent tasks only increases cost, and the lead must synthesize more summaries, which can make organizing the result harder instead. The number of subagents is not adjusted automatically, and termination conditions do not disappear.
