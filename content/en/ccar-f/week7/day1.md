# Day 1 - Scenario Synthesis: Writing a Context Design Document

## 📌 Key Takeaways

- This day introduces no new concepts. It is the day you **bring together and design in a single scenario** the caching, compaction, memory, session handoff, and external knowledge grounding you learned in Week 6 (context management).
- A design starts with a **context budget table** (how much the system prompt, history, tool definitions, search results, and output reservation each take up).
- Which of caching, compaction, and memory to use is decided by two questions: "how often does it change?" and "is it still needed after it leaves the window?"
- A design should not be "written once and forgotten" — it must be left in an **evaluable form** so you can compare the effect of later changes.

## The Topics So Far as a Checklist

| Topic (day learned earlier) | Question to check in this design |
|---|---|
| Context window and budget | How much do the system prompt, history, tool definitions, search results, and output reservation each take up? |
| Prompt caching | Which parts stay identical on every request, and can they be placed at the front of the cache prefix? |
| Compaction | Can old turns be replaced with a summary, and what is lost if they are? |
| Memory tool | Is there information that should be stored outside the window and retrieved in the next session too? |
| Session handoff | Is this work that doesn't finish in one session, so progress must be handed over in a file? |
| External knowledge grounding | In what form are documents and search results inserted, and are sources kept? |

## Applying the Checklist to a Scenario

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

## Why Leave the "Why" in the Design Document

- Weeks later, someone may ask again, "Why was the profile placed in the cache prefix?" If you leave the constraint at the time (token waste) in one line, you can prevent a change that accidentally reverses that choice.
- A design document should travel with an evaluation set. Write down a few representative conversations to check "does it remember earlier answers better?" when you change the compaction approach.

## 📖 Glossary

- **Context budget table**: A table that divides the context window into the system prompt, history, tool definitions, search results, output reservation, and so on, and records how much each uses.
- **Cache prefix**: The fixed stretch that stays unchanged on every request and is placed at the front to favor caching.
- **Compaction**: A method of replacing old conversation history with a summary to reduce window space.
- **Memory tool**: A tool that stores information outside the context window so it can be retrieved even after the session ends.
- **Design trade-off**: The choice of weighing which of caching, compaction, and memory to use, and what is sacrificed and what is gained.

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
