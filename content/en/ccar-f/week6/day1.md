# Day 1 - Prompt Caching

## 📌 Key Takeaways

- Prompt caching is a feature that reuses the **front part (prefix)** that goes into every request identically, instead of processing it again.
- To use the cache, the order matters: **put what doesn't change first, and what changes every time last**.
- Content that is large and rarely changes, such as tool definitions, is also a good cache target.
- A cache does not last forever — it **expires**, and changing the prefix even slightly breaks the cache after that point.
- Exact expiry times and cost multipliers are figures that change often, so they are not written in this text — check the official documentation when you use them.

## What the Cache Reuses: The Prefix

- Every request is a sequence of the system prompt, tool definitions, conversation history, and this turn's new input.
- Of these, **a substantial front portion is identical on every request** — the system prompt and tool definitions almost never change while a conversation continues.
- Caching stores this "identical front part," and when the same prefix arrives in the next request, it continues from it instead of processing it again.

![The prefix that does not change between requests is stored in the cache, and subsequent requests reuse that prefix without recomputing it](/diagrams/en/ccar-f-w6-cache-prefix-reuse.svg)

## Arranging Content to Favor the Cache

| Arrangement | Cache effect |
|---|---|
| System prompt → tool definitions → (fixed) examples → conversation history → this turn's input | The large front block is reused as is |
| Placing a value such as this turn's input or the current time at the very front | The prefix itself differs every time, so the cache hardly works |
| Changing the order of tool definitions on each request | Even with the same content, a different order makes the prefix different and breaks the cache |

- There is one principle: **move what changes toward the back, and what doesn't change toward the front.**

![Unchanging content placed first is reused; a changing value at the front or a reordered tool list changes the prefix and breaks the cache](/diagrams/en/ccar-f-w6-d1-cache-order.svg)

## What Breaks the Cache

- The prefix itself is modified — the system prompt wording is changed, or tool definitions are added or removed.
- The **order** of tool definitions is changed — even with the same content, a different order is treated as a different prefix.
- The next request doesn't arrive before the cache **expires** — when the conversation goes quiet, the cache disappears and the next request is processed from scratch again.

> ⚠️ **Trap**: The first request that "writes" the cache costs more than "reading" it. If you change the prefix often, you can end up only writing anew every time and never getting the benefit of reads — you must weigh how often you change it against the benefit you get.

## Tool Definitions and Caching

| Situation | Good choice from a caching standpoint |
|---|---|
| The tool set is nearly fixed | Place the tool definitions near the front of the prefix and keep them unchanged |
| The tool set changes greatly from task to task | The prefix differs every time, so the cache benefit is small — consider also keeping only a stable core of tools |
| There are very many long tool definitions | The caching benefit is large. But if even one frequently changing tool is mixed in, the whole prefix can break |

## 📖 Glossary

- **Prompt caching**: A feature that stores the identical front part (prefix) of a request and reuses it in the next request without recomputing it.
- **Cache prefix**: The fixed front part of a request that is stored in the cache.
- **Cache write**: The process of storing a new prefix in the cache for the first time. It costs more than a read.
- **Cache read**: The process of loading and using an already-stored prefix without recomputing it.
- **Cache expiry**: The cache disappearing when no next request arrives within a certain time.
- **Tool definitions**: The bundle of names, descriptions, and input schemas that tells the model which tools it can use. When large, they are a good caching target.

## 📝 Practice Questions

**Question 1.** What does prompt caching reuse?

A) This turn's new input, which differs on every request  
B) The front part (prefix) that repeats identically on every request  
C) The entire output tokens the model generated  
D) All of the user's past conversation records (regardless of which request they were in)  

**Answer: B**  
Explanation: Prompt caching stores the fixed part (prefix) that repeats at the front of a request and reuses it without recomputing it. New input that differs every time is not a cache target.

---

**Question 2.** Which prompt arrangement gets the most cache benefit?

A) Put the unchanging system prompt and tool definitions first and the input that changes every time last  
B) Randomly change the order of tool definitions on each request  
C) Put a value that changes every time, such as the current time, at the very front of the prefix  
D) Put this turn's new input first and the system prompt last  

**Answer: A**  
Explanation: Caching pays off when the front prefix is identical. Only if unchanging content goes first and changing content goes last is the prefix preserved and the cache reused.

---

**Question 3.** Which of the following is NOT something that breaks the cache?

A) The gap between requests grows long enough for the cache to expire  
B) Changing the order of tool definitions  
C) Editing the system prompt wording  
D) Sending the next request immediately with the same prefix as before  

**Answer: D**  
Explanation: If the next request arrives right away with the prefix unchanged, the cache is reused as is. The other three (editing the wording, changing the order, expiry) all break the cache.

---

**Question 4.** Which statement most accurately describes the cost relationship between cache "writes" and "reads"?

A) Writes cost more than reads — if you change the prefix often, you may not see any benefit  
B) There is no cost difference in the cache  
C) Reads cost more than writes  
D) The cost of writes and reads is always the same  

**Answer: A**  
Explanation: Writing a new cache costs more than reading an already-stored cache. If you change the prefix often, you keep repeating new writes every time and get almost none of the benefit of caching.
