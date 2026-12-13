# Day 2 - Context Design Synthesis, the Agent Loop, and Workflow Patterns

## 📌 Key Takeaways

**Scenario Synthesis: Writing a Context Design Document**

- This day introduces no new concepts. It is the day you **bring together and design in a single scenario** the caching, compaction, memory, session handoff, and external knowledge grounding you learned in Week 6 (context management).
- A design starts with a **context budget table** (how much the system prompt, history, tool definitions, search results, and output reservation each take up).
- Which of caching, compaction, and memory to use is decided by two questions: "how often does it change?" and "is it still needed after it leaves the window?"
- A design should not be "written once and forgotten" — it must be left in an **evaluable form** so you can compare the effect of later changes.

**The Core Agent Loop**

- An agent is a loop that runs "think → call a tool → observe the result → repeat" on its own.
- A loop stops only if it has a **termination condition** (task complete, turn limit, error limit). Without one, it runs forever.
- The Agent SDK wraps this loop so you don't have to implement it yourself, but the structure running inside is the same.
- You must be able to look into each step of the loop (the tool requested, the result received) to find the cause when something goes wrong.

**Workflow Patterns: Chaining, Routing, Parallelization**

- **Chaining** passes through steps in order, **routing** sends input down different paths depending on what it is, and **parallelization** runs several tasks at the same time.
- All three are **workflows** — they differ from an agent, which decides its next action for itself at every moment, in that the path is set in advance.
- Workflows have high predictability and are easy to debug, but are weak in situations not decided in advance.
- Placing a **validation point** between chaining steps can prevent a wrong intermediate result from being passed on to the next step as is.

## Scenario Synthesis: Writing a Context Design Document

### The Topics So Far as a Checklist

| Topic (day learned earlier) | Question to check in this design |
|---|---|
| Context window and budget | How much do the system prompt, history, tool definitions, search results, and output reservation each take up? |
| Prompt caching | Which parts stay identical on every request, and can they be placed at the front of the cache prefix? |
| Compaction | Can old turns be replaced with a summary, and what is lost if they are? |
| Memory tool | Is there information that should be stored outside the window and retrieved in the next session too? |
| Session handoff | Is this work that doesn't finish in one session, so progress must be handed over in a file? |
| External knowledge grounding | In what form are documents and search results inserted, and are sources kept? |

### Applying the Checklist to a Scenario

**Situation**: You are building a Q&A agent based on internal documents. A single user keeps a conversation going for nearly 40 turns on average, asking about the same topic from several angles.

**Constraints**:
1. The retrieved document pieces (chunks) change with every question, so they cannot be pinned at the front of the cache prefix.
2. The user profile (preferred language, job role) hardly changes throughout the conversation, but rewriting and sending it on every turn wastes tokens.
3. Once the conversation passes 40 turns, the window is too small to keep every old question and answer, but the agent must remember "questions already answered" to answer repeat questions consistently.

| Checklist item | Choice applied to this scenario | Reason |
|---|---|---|
| Cache prefix | Place the system prompt, tool definitions, and user profile in a fixed front block, and attach the search results after it fresh each time | Satisfies Constraint 1 (chunks cannot be pinned) and Constraint 2 (the profile is pinned and reused) at the same time |
| Compaction | After 40 turns, compact the older stretch into a summary and keep only recent turns verbatim | Solves the window shortage in Constraint 3 |
| Memory | Select only "the gist of questions already answered and their answers" and store it outside the session with the memory tool | Separately protects the fact "this was already answered," which could be lost during compaction |

> ⚠️ **Trap**: It is easy to treat caching, compaction, and memory as interchangeable. Caching solves the problem of "not resending what stays the same," compaction solves "the window is too small," and memory solves "it is needed even outside the window." If you use only one of the three and skip the others, the other problems remain.

![A diagram showing that a fixed prefix is handled by caching, a window shortage by compaction, and a gist needed outside the window by storing it in memory, so each solves a different problem.](/diagrams/en/ccar-f-w7-d1-cache-compact-memory.svg)

### Why Leave the "Why" in the Design Document

- Weeks later, someone may ask again, "Why was the profile placed in the cache prefix?" If you leave the constraint at the time (token waste) in one line, you can prevent a change that accidentally reverses that choice.
- A design document should travel with an evaluation set. Write down a few representative conversations to check "does it remember earlier answers better?" when you change the compaction approach.

## The Core Agent Loop

### One Turn of the Loop

- An agent does not answer once and finish like a chatbot. Before giving an answer, it **goes around several times on its own**.

![An agent loop where thinking, tool calls, and result observation repeat until a termination condition is met and it stops](/diagrams/en/ccar-f-w7-agent-loop.svg)

- One turn goes like this. ① **Think** about what to do next with the information so far. ② **Call a tool** if needed. ③ **Observe** the result that comes back. ④ Judge whether the task is done, and if not, go back to ①.
- A simple question-and-answer goes around this loop just once and ends. What earns the name agent is that it goes around **several times** on its own.

### What Happens Without a Termination Condition

| Termination condition | What it prevents |
|---|---|
| Task-complete signal | Stops at the point when the model judges "done" — the most desirable way to end |
| Turn limit | Forcibly stops a loop that keeps calling the same tool and never ends |
| Cost/time limit | Prevents costs from spiking when an expensive tool is called repeatedly even with few turns |
| Repetition pattern detection | Catches early a "stuck" state of calling the same tool with the same input over and over |

> ⚠️ **Trap**: If you set only a turn limit and don't record the reason for stopping, you cannot tell apart "stopped because the task finished" from "forcibly stopped by hitting the limit." To the user both look like "response complete," but in the latter case the task is actually unfinished. For each termination condition you must record **why it stopped**.

### What the SDK Wraps and What You Must Handle Yourself

- What the SDK usually does for you: the executor that runs the loop, the handling that passes tool calls and results back and forth, and keeping session state between turns.
- What the designer must still decide: when to stop (termination conditions), what to set the turn limit to, and whether to retry or give up on failure.
- Using the SDK does not mean "you don't need to know the loop." You must understand which parts it wraps and which parts you decide in order to choose settings meaningfully.

## Workflow Patterns: Chaining, Routing, Parallelization

### Three Patterns

![Chaining flows in a line, routing flows in branches, and parallelization flows in a shape that splits and then merges](/diagrams/en/ccar-f-w7-workflow-patterns.svg)

| Pattern | Flow | Fits when |
|---|---|---|
| Chaining | Passes through steps A → B → C in order | The work can be divided into distinct sub-steps, and each step uses the previous step's output directly as its input |
| Routing | Classifies the input first, then sends it down a different path depending on the classification | A different treatment or prompt suits each type of input (e.g., a different owner for each type of inquiry) |
| Parallelization | Runs the same task several times at once and combines the results (sectioning or voting) | Splitting independent sub-tasks to run separately (sectioning), or running the same task several times to raise confidence (voting) |

### Validation Points Between Chaining Steps

- In chaining, the output of the previous step becomes the input of the next, so an error that arises early carries straight through.
- If you place a **point that checks whether the output is in the expected form** between steps, errors are caught before they pass to the next step.
- Example: in a "summarize document → translate → polish tone" chain, placing a point after the summary step that checks "did the summary leave out the key figures from the original?" prevents the translation step from receiving wrong input in the first place.

![A validation point after the summary step catches an error before it passes to the translation step](/diagrams/en/ccar-f-w7-d3-chain-gate.svg)

### When a Workflow Beats an Agent

- When you know the task path in advance and it rarely changes.
- When you want the same input to be handled by the same path, so predictability of results matters.
- When debugging and cost estimation need to be easy — with a fixed path, it is easy to gauge how much is spent at which step.

> ⚠️ **Trap**: It is easy to assume that using "parallelization" always makes things faster. Sectioning (splitting independent sub-tasks) reduces time, but voting (running the same task several times and reconciling the results) is used to raise **confidence** rather than save time. The two have different purposes.

## 📖 Glossary

- **Context budget table**: A table that divides the context window into the system prompt, history, tool definitions, search results, output reservation, and so on, and records how much each uses.
- **Cache prefix**: The fixed stretch that stays unchanged on every request and is placed at the front to favor caching.
- **Compaction**: A method of replacing old conversation history with a summary to reduce window space.
- **Memory tool**: A tool that stores information outside the context window so it can be retrieved even after the session ends.
- **Design trade-off**: The choice of weighing which of caching, compaction, and memory to use, and what is sacrificed and what is gained.
- **Agent loop**: The agent's operating structure that repeats thinking, tool calls, and result observation until it meets a termination condition and stops.
- **Termination condition**: The criterion that stops the agent loop. Examples include task completion, turn limit, and cost limit.
- **Turn limit**: The maximum number of times the loop may run. A safeguard that forcibly stops a loop that never ends.
- **Loop observation**: Looking into what was requested and what was received at each step of the loop. Needed when finding the cause of a problem.
- **Repetition pattern detection**: A safeguard that notices a "stuck" state of calling the same tool with the same input over and over.
- **Chaining**: A workflow pattern that passes through steps in order, using the previous step's output as the next step's input.
- **Routing**: A workflow pattern that classifies the input first and sends it down a different path depending on the classification.
- **Parallelization**: A pattern that runs several tasks at the same time. It divides into sectioning, which splits independent tasks, and voting, which runs the same task several times and reconciles the results.
- **Predictability vs. flexibility**: The trade-off between fixing the path in advance so results are easy to predict and letting the model judge for itself depending on the situation.
- **Intermediate output validation**: Placing a point between chaining steps that checks whether the output is in the expected form.

## 📝 Practice Questions

**Question 1.** You are building a Q&A agent based on internal documents. A single user keeps a conversation going for nearly 40 turns on average, asking about the same topic from several angles.

Constraints:
1. The retrieved document pieces (chunks) change with every question, so they cannot be pinned at the front of the cache prefix.
2. The user profile (preferred language, job role) hardly changes throughout the conversation, but rewriting and sending it on every turn wastes tokens.
3. Once the conversation passes 40 turns, the window is too small to keep every old question and answer, but the agent must remember "questions already answered" to answer repeat questions consistently.

Which design best satisfies all three constraints?

A) Pin the entire conversation history, including the retrieved document pieces on every turn, wholesale in the cache prefix  
B) Pin the system prompt, tool definitions, and user profile in the cache prefix, compact older conversation beyond 40 turns into a summary, and store the gist of already-answered questions outside the session with the memory tool  
C) Rewrite the user profile on every turn and send it together with the search results  
D) Delete the entire history and start over once the conversation passes 40 turns  

**Answer: B**  
Explanation: Chunks change every time, so they cannot be pinned in the cache prefix (A), and trying to pin them violates Constraint 1. C, which rewrites the profile on every turn, is exactly the waste that Constraint 2 rules out. D, which deletes the whole history, loses the memory of "questions already answered" that Constraint 3 requires. Only B assigns caching, compaction, and memory each to the problem it fits, satisfying all three constraints.

---

**Question 2.** Which is the most accurate description of the agent loop?

A) A single-call structure that ends with one request and one response  
B) A structure that repeats thinking, tool calls, and result observation, and stops when it meets a termination condition  
C) A structure in which several models answer the same question simultaneously and vote to decide the result  
D) A structure that only passes through predetermined steps in order and never goes back  

**Answer: B**  
Explanation: The agent loop repeats think → call a tool → observe the result, judging on every turn whether the task is done. A single call (A) has no repetition, voting (C) is a form of the parallelization pattern, and fixed steps that never go back (D) are closer to workflow chaining.

---

**Question 3.** What is the most direct problem that can occur when an agent has no termination condition at all?

A) It may keep calling the same tool and never end, or costs may keep piling up  
B) Response speed always gets faster  
C) The context window grows on its own  
D) The model automatically answers more briefly  

**Answer: A**  
Explanation: Without a termination condition, the loop can keep running regardless of whether the task is complete, and especially when tool calls repeat, time and cost pile up endlessly. The other options are not directly related to the absence of a termination condition.

---

**Question 4.** The loop stopped because it hit the turn limit, but the reason for stopping was not recorded. Which is the most appropriate problem this causes?

A) Tool definitions are deleted automatically  
B) The model starts giving different answers to the same question  
C) You cannot tell apart stopping because the task completed from stopping because of the limit  
D) The cost of the next turn doubles  

**Answer: C**  
Explanation: If the termination reason is not recorded, users or operators cannot distinguish "normal completion" from "unfinished due to exceeding the limit," which look the same on the surface. This leads to mistaking work that actually didn't finish for completed work.

---

**Question 5.** Even when the Agent SDK wraps and provides the agent loop, what must the designer still decide directly?

A) The internal handling code that passes tool calls and results back and forth  
B) What data structure to use to hold session state between turns  
C) When to stop the loop and what to set the turn limit to  
D) How the model samples the next token  

**Answer: C**  
Explanation: The SDK handles repetitive code such as the loop executor and state keeping, but "when to stop," such as termination conditions and the turn limit, must be decided by the designer to suit each agent's purpose. A and B are areas the SDK commonly handles, and D is not the topic of this day.

---

**Question 6.** Which pattern best fits a structure that receives a customer inquiry and processes it in the order "first translate the language, then analyze the sentiment, and finally generate a response"?

A) Chaining  
B) Routing  
C) Parallelization (voting)  
D) Agent loop  

**Answer: A**  
Explanation: A structure where translation → sentiment analysis → response generation follow a fixed order and each step's output becomes the next step's input is chaining. It is not routing because it doesn't classify the input and send it down different paths, and it is not parallelization because it doesn't run things several times at once.

---

**Question 7.** Which pattern best fits sending VIP customer inquiries and regular customer inquiries to different prompts and handling procedures?

A) Parallelization (sectioning)  
B) Orchestrator-workers  
C) Chaining  
D) Routing  

**Answer: D**  
Explanation: Classifying the input (the inquiry) by type (VIP/regular) first and sending it down a different path according to that classification is the definition of routing. Chaining is a single path with a fixed order, and parallelization focuses on simultaneous processing.

---

**Question 8.** Having the same text evaluated independently three times and making the final judgment by majority vote is an example of which pattern?

A) Chaining  
B) Session handoff  
C) Routing  
D) Parallelization (voting)  

**Answer: D**  
Explanation: Running the same task several times at once and combining the results by vote is the typical example of the voting form of parallelization. It is neither a move through ordered steps (chaining) nor a branch of paths based on input classification (routing).

---

**Question 9.** What is the most direct reason to place validation points between steps in a workflow built with chaining?

A) To always make overall processing faster  
B) To run several tasks at the same time  
C) To eliminate token costs entirely  
D) To prevent an error in an earlier step from carrying straight through to the next step  

**Answer: D**  
Explanation: Chaining is a structure in which the previous step's output becomes the next step's input, so errors easily propagate as is. Placing a validation point between steps that checks whether the output is in the expected form can cut off this propagation. Speed improvement and simultaneous processing are not the purpose of these points.
