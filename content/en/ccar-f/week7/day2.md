# Day 2 - The Core Agent Loop

## 📌 Key Takeaways

- An agent is a loop that runs "think → call a tool → observe the result → repeat" on its own.
- A loop stops only if it has a **termination condition** (task complete, turn limit, error limit). Without one, it runs forever.
- The Agent SDK wraps this loop so you don't have to implement it yourself, but the structure running inside is the same.
- You must be able to look into each step of the loop (the tool requested, the result received) to find the cause when something goes wrong.

## One Turn of the Loop

- An agent does not answer once and finish like a chatbot. Before giving an answer, it **goes around several times on its own**.

![An agent loop where thinking, tool calls, and result observation repeat until a termination condition is met and it stops](/diagrams/en/ccar-f-w7-agent-loop.svg)

- One turn goes like this. ① **Think** about what to do next with the information so far. ② **Call a tool** if needed. ③ **Observe** the result that comes back. ④ Judge whether the task is done, and if not, go back to ①.
- A simple question-and-answer goes around this loop just once and ends. What earns the name agent is that it goes around **several times** on its own.

## What Happens Without a Termination Condition

| Termination condition | What it prevents |
|---|---|
| Task-complete signal | Stops at the point when the model judges "done" — the most desirable way to end |
| Turn limit | Forcibly stops a loop that keeps calling the same tool and never ends |
| Cost/time limit | Prevents costs from spiking when an expensive tool is called repeatedly even with few turns |
| Repetition pattern detection | Catches early a "stuck" state of calling the same tool with the same input over and over |

> ⚠️ **Trap**: If you set only a turn limit and don't record the reason for stopping, you cannot tell apart "stopped because the task finished" from "forcibly stopped by hitting the limit." To the user both look like "response complete," but in the latter case the task is actually unfinished. For each termination condition you must record **why it stopped**.

## What the SDK Wraps and What You Must Handle Yourself

- What the SDK usually does for you: the executor that runs the loop, the handling that passes tool calls and results back and forth, and keeping session state between turns.
- What the designer must still decide: when to stop (termination conditions), what to set the turn limit to, and whether to retry or give up on failure.
- Using the SDK does not mean "you don't need to know the loop." You must understand which parts it wraps and which parts you decide in order to choose settings meaningfully.

## 📖 Glossary

- **Agent loop**: The agent's operating structure that repeats thinking, tool calls, and result observation until it meets a termination condition and stops.
- **Termination condition**: The criterion that stops the agent loop. Examples include task completion, turn limit, and cost limit.
- **Turn limit**: The maximum number of times the loop may run. A safeguard that forcibly stops a loop that never ends.
- **Loop observation**: Looking into what was requested and what was received at each step of the loop. Needed when finding the cause of a problem.
- **Repetition pattern detection**: A safeguard that notices a "stuck" state of calling the same tool with the same input over and over.

## 📝 Practice Questions

**Question 1.** Which is the most accurate description of the agent loop?

A) A single-call structure that ends with one request and one response  
B) A structure that repeats thinking, tool calls, and result observation, and stops when it meets a termination condition  
C) A structure in which several models answer the same question simultaneously and vote to decide the result  
D) A structure that only passes through predetermined steps in order and never goes back  

**Answer: B**  
Explanation: The agent loop repeats think → call a tool → observe the result, judging on every turn whether the task is done. A single call (A) has no repetition, voting (C) is a form of the parallelization pattern, and fixed steps that never go back (D) are closer to workflow chaining.

---

**Question 2.** What is the most direct problem that can occur when an agent has no termination condition at all?

A) Response speed always gets faster  
B) It may keep calling the same tool and never end, or costs may keep piling up  
C) The model automatically answers more briefly  
D) The context window grows on its own  

**Answer: B**  
Explanation: Without a termination condition, the loop can keep running regardless of whether the task is complete, and especially when tool calls repeat, time and cost pile up endlessly. The other options are not directly related to the absence of a termination condition.

---

**Question 3.** The loop stopped because it hit the turn limit, but the reason for stopping was not recorded. Which is the most appropriate problem this causes?

A) You cannot tell apart stopping because the task completed from stopping because of the limit  
B) The cost of the next turn doubles  
C) The model starts giving different answers to the same question  
D) Tool definitions are deleted automatically  

**Answer: A**  
Explanation: If the termination reason is not recorded, users or operators cannot distinguish "normal completion" from "unfinished due to exceeding the limit," which look the same on the surface. This leads to mistaking work that actually didn't finish for completed work.

---

**Question 4.** Even when the Agent SDK wraps and provides the agent loop, what must the designer still decide directly?

A) The internal handling code that passes tool calls and results back and forth  
B) What data structure to use to hold session state between turns  
C) When to stop the loop and what to set the turn limit to  
D) How the model samples the next token  

**Answer: C**  
Explanation: The SDK handles repetitive code such as the loop executor and state keeping, but "when to stop," such as termination conditions and the turn limit, must be decided by the designer to suit each agent's purpose. A and B are areas the SDK commonly handles, and D is not the topic of this day.
