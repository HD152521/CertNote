# Day 1 - Subagents in Claude Code

## 📌 Key Takeaways

- A Claude Code **subagent** is a separate definition to which a lead agent hands off a specific task. Each runs in an **isolated context** and, when finished, returns only a summarized result to the lead agent.
- You can specify a narrow **allowed-tools list** for each subagent. It does not inherit every tool the lead agent has.
- Launching several subagents in parallel speeds up exploration, but because each fills its own context, the **combined token cost** goes up.
- When to hand work off is decided by asking "does the lead agent's context need to keep the intermediate steps of this subtask?" If it does not, isolating the work in a subagent is better.

## Lead Agent and Subagent, a One-Line Review

- The division of labor between lead and subagents and the concept of context isolation were already covered in Block D1. The lead agent splits subtasks and hands them to subagents, and a subagent works inside its own context and then returns **only a summary**.
- This day covers how to use that concept on a concrete tool, Claude Code. The focus is on **how to define** a subagent, **which tools to allow**, and **when it is invoked**.

## What It Means to Define a Subagent

- A subagent is a single **definition** with a name, a role description, and an allowed-tools list. The lead agent looks at these definitions, judges "is there a subagent that fits the current task?", and delegates.
- There are three main elements in a definition.

| Element | Role |
|---|---|
| Role description | The basis on which the lead agent judges "should I hand this task to this subagent?" |
| Allowed-tools list | The upper limit of the tools this subagent can actually use |
| Isolated context | The thoughts and intermediate results exchanged inside the subagent do not pile up in the lead agent's context |

- If the role description is vague, the lead agent either hands off unrelated tasks to that subagent or fails to hand off tasks that do fit. It is the same kind of problem as the tool-description quality issue (Block D4).

## Why Limit the Tools

![When a lead agent delegates a task to a subagent, the subagent uses only a limited set of tools inside its own context and returns only a summary](/diagrams/en/ccar-f-w10-subagent-delegate.svg)

- If you allow a subagent every tool the lead agent has, the point of isolation shrinks, because every subagent can then use even dangerous tools (for example, file deletion or deployment).
- Narrowing the allowed tools gets you two things at once.
  - **Safety**: The range of what this subagent can do becomes clear.
  - **Focus**: The shorter the tool list, the fewer options the subagent can choose from on each turn, so it is less likely to stray from its task.

## Think About Context Cost

- Each time you launch a subagent, the tokens spent on "reading the role description + doing the actual work" build up fresh in **that subagent's own context**. The lead agent cannot see that process, but the cost is billed all the same.
- If you launch 3 subagents in parallel, the lead agent's context stays clean, but total token usage can grow by as many times as there are subagents.
- So first judge "is this subtask valuable enough to be worth keeping the context clean?" If you split even short, simple subtasks into subagents, the overhead of delegation itself can exceed the benefit.

> ⚠️ **Trap**: The idea that "the more subagents, the better" is wrong. Subagents pay off only **when isolating the context is worth it**; otherwise they only add invocation and coordination overhead.

## When to Hand Work Off to a Subagent

| Situation | Good candidate for a subagent? | Reason |
|---|---|---|
| An exploration task that scans a large codebase for a particular pattern | Good | The huge intermediate results of the exploration do not need to stay in the lead's context |
| Making a one-line edit right away to a file the lead agent was already working on | Bad | There are almost no intermediate steps to isolate, so it only adds delegation overhead |
| Handling several independent subtasks at once | Good | Parallel processing can cut the total time |
| A task with detailed information that must be referenced right away on the next turn | Bad | Only a summary comes back, so the details disappear from the lead's context |

## 📖 Glossary

- **Subagent definition** : A single unit, with a role description and an allowed-tools list, to which a lead agent can delegate.
- **Isolated context** : A structure in which the thoughts and intermediate results exchanged inside a subagent do not pile up in the lead agent's context window.
- **Allowed-tools list** : A narrowly specified upper limit on the tools a subagent can actually use.
- **Delegation overhead** : The cost of invoking a subagent and coordinating its results. The simpler the task, the more easily this cost exceeds the benefit.
- **Combined token cost** : The sum of the context tokens that build up separately for each subagent. It grows as parallel subagents increase.

## 📝 Practice Questions

**Question 1.** What does a Claude Code subagent return to the lead agent?

A) All the intermediate thoughts and tool-call logs accumulated in the subagent's context  
B) A summary of the task result  
C) The full configuration files of the tools the subagent used  
D) A command that wipes the lead agent's entire context window  

**Answer: B**  
Explanation: A subagent works inside an isolated context and returns only a summarized result to the lead agent. The intermediate process stays only in the subagent's context and is not passed to the lead agent.

---

**Question 2.** Which best describes the main reason for specifying a narrow allowed-tools list for a subagent?

A) Because a long tool list causes compile errors  
B) Because it makes the safety range clear and reduces the options, raising focus on the task  
C) Because a subagent originally cannot use any tools  
D) Because all of the lead agent's tools must be disabled  

**Answer: B**  
Explanation: Narrowing the allowed tools makes the range of what that subagent can do clear (safety), and it reduces the options available on each turn, making it less likely to stray from its task (focus).

---

**Question 3.** Which of the following is the **least suitable** case for handing off to a subagent?

A) An exploration task that scans a large codebase for a particular pattern  
B) Handling several mutually independent subtasks at once  
C) Making a one-line fix right away to a file the lead agent has just opened  
D) An investigation task whose intermediate results are huge and you do not want to keep in the lead's context  

**Answer: C**  
Explanation: A simple, immediate task with almost no intermediate steps worth isolating only adds delegation overhead. The more a task involves exploration, parallelism, or large intermediate results, the greater the benefit of handing it off to a subagent.

---

**Question 4.** What grows along with launching several subagents in parallel?

A) The number of tokens accumulating in the lead agent's context window  
B) The number of lines of server-side code  
C) The combined token cost, which can grow by as many times as there are subagents  
D) The kinds of tools a subagent can use (they grow automatically)  

**Answer: C**  
Explanation: Each subagent builds up its own separate context, so total token usage (the combined token cost) can grow by as many times as there are subagents launched in parallel. The lead agent's own context, in contrast, stays clean.
