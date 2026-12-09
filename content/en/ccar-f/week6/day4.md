# Day 4 - Session Handoff for Long-Running Work

## 📌 Key Takeaways

- The context window has a limit, and when work takes long, a point arrives where that limit is **exceeded**.
- To continue work after a session ends, a pattern is used in which **progress is left in a file** so the next session can pick it up.
- In this pattern, the roles are usually split between an **initializer agent** (the one that sets up the initial plan) and an **iterating agent** (the one that picks up and actually executes).
- The next session should be able to tell "what has been done so far and what to do next" just by reading the progress record file.
- Because work may be interrupted and resumed, it is safest to design steps so that running the same step twice causes no problem (idempotent).

## The Problem of Work That Exceeds the Context Window

- Some work doesn't finish in one conversation, such as an all-day refactoring or a long migration.
- If you try to carry such work through to the end in a single session, the context window fills up and quality drops, or the session itself may be cut off.
- So you design it not as "one long session" but as a structure in which "several short sessions take over from one another."

## The Pattern of Handing Off Progress Between Sessions via Files

![Session 1 leaves what it has done so far and the next steps in a progress record file, and session 2 reads that file and continues the work](/diagrams/en/ccar-f-w6-session-handoff.svg)

- The key is **building a bridge between sessions**. That bridge is the progress record file.
- At the end of each session, write into the file the minimum information the next session needs to know (steps completed so far, steps remaining, and where it got stuck).
- The next session does not need to reread the whole conversation history; it can read just this file and continue right away.

## Division of Labor Between the Initializer Agent and the Iterating Agent

| Role | What it does |
|---|---|
| Initializer agent | Surveys the whole task, sets up the plan and steps, and builds the framework of the progress record |
| Iterating agent | In every session, reads the progress record, executes the next single step, and updates the record |

- Splitting it this way separates "redoing the whole plan" from "executing one step," so the iterating agent can start each time with a light context.

> ⚠️ **Trap**: If the progress record says only "what was done" and leaves out "why it was done that way," the next session may overturn that decision or repeat the same mistake. The rationale for important judgments must be left as well.

## Checkpoints, Resumption, and Idempotency

- A **checkpoint** is a point you can return to even if the work is interrupted. Even if a session is cut off midway, you can restart from the last checkpoint.
- On resumption, the same step may possibly be executed twice. So it is safest to design steps to be **idempotent** — so that running the same step twice does not change the result.

| Design | Safety on resumption |
|---|---|
| Repeating a step like "append one line to the file" as is | If run twice, duplicate lines can appear — not idempotent |
| Designing it as "check whether it is in this state, and change it if not" | No matter how many times it runs, it reaches the same final state — idempotent |

## 📖 Glossary

- **Long-running harness**: A structure designed so that work exceeding the context window or a single session's limit continues across multiple sessions.
- **Progress record**: A file that holds what has been completed so far and the remaining steps, handed to the next session.
- **Checkpoint**: A point you can return to and restart from even if the work is interrupted.
- **Session resumption**: Continuing interrupted work again from a previous checkpoint or the progress record.
- **Idempotency**: The property that running the same step any number of times does not change the result (the final state).

## 📝 Practice Questions

**Question 1.** What is the core method for handing off progress between sessions in long-running work?

A) Feed the entire conversation history to the model again from the start every time  
B) Record progress in a file so the next session reads that file and picks up from there  
C) Give up the work when a session ends and plan again from scratch  
D) Ignore the context window limit and keep continuing the same session  

**Answer: B**  
Explanation: Work that exceeds the context window or a session's limit is handled with a pattern in which progress is left in a file so the next session reads only that file and continues the work.

---

**Question 2.** Which statement most accurately describes the division of labor between the initializer agent and the iterating agent?

A) The initializer agent executes every step, and the iterating agent only makes the plan  
B) The initializer agent makes the overall plan, and the iterating agent executes one step per session and updates the record  
C) The two do exactly the same work at the same time  
D) The iterating agent does not read the progress record  

**Answer: B**  
Explanation: The initializer agent surveys the whole task and builds the plan and the framework of the progress record, and the iterating agent in every session reads that record, executes the next single step, and updates the record.

---

**Question 3.** When designing each step for a situation in which a session may be cut off midway and resumed, what is the most important property?

A) Speed — it should run as fast as possible  
B) Idempotency — running the same step twice should not change the result  
C) Length — the longer the step, the better  
D) Cost — you must always use the cheapest method  

**Answer: B**  
Explanation: Because the same step may be executed twice on resumption, an idempotent design that reaches the same final state no matter how many times it runs is safe.

---

**Question 4.** Which best describes the problem that arises if the progress record says only "what was done" and omits "why it was done that way"?

A) The file size becomes excessively large  
B) The next session may overturn that decision or repeat the same mistake  
C) The context window limit increases  
D) The checkpoint disappears automatically  

**Answer: B**  
Explanation: Without the rationale for judgments, the next session (or the iterating agent) may overturn a decision without knowing why that approach was chosen, or retry an approach that had already failed.
