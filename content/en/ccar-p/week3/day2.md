# Day 2 - Designing Context Window and Caching Strategy

## 📌 Key Takeaways

- The starting point of the design is to split the context that goes into every request into a **fixed part** (system prompt, tool definitions) and a **variable part** (conversation history, search results).
- If you place the fixed part at the **front** of the request, the span that prompt caching can reuse gets longer - this day applies the cache prefix concept from F27 "intentionally, from the design stage."
- Which of compaction, editing, or memory to use depends on **scale variables** such as the number of users and session length - a mechanism that is excessive for small sessions can be essential at large scale.
- **Check specific numbers** such as cache expiry time and cost multipliers **in the official documentation each time** - if you pin changing values in your notes, they quickly go stale.
- Decide in advance which signs of context waste and degradation (lower response quality, needlessly long history) to monitor, so you can notice problems during operation.

## Splitting the Fixed and Variable Parts

| Category | Examples | Caching perspective |
|---|---|---|
| Fixed part | System prompt, tool definitions, frequently reused background knowledge | Rarely changes between requests, so it favors cache hits |
| Variable part | Conversation history, recent search results, per-user data | Differs per request, so it easily breaks cache hits |

- The design principle is simple - place the **fixed part first and the variable part after**. This applies the cache prefix concept from F27 directly.
- The more tool definitions a system has (see F19), the larger the share of the fixed part, and the greater the effect of the caching design.

![The request context is split into a fixed part (cacheable) and a variable part (breaks the cache), placed front and back](/diagrams/en/ccar-p-w3-context-budget.svg)

## Choosing Compaction, Editing, or Memory by Scale

- Build criteria for choosing among the three means learned in F28 (Context editing and compaction) and F29 (Agent memory) using **scale variables**.

| Scale signal | Direction it points to |
|---|---|
| Sessions are short and users are few | It can finish within the context window with no mechanism at all |
| Sessions are long and tool results accumulate | **Editing**, which clears old tool results, may be the right first choice |
| Sessions are very long and summarization is needed | **Compaction**, which summarizes the history, becomes necessary - but also consider the summary loss risk learned in F28 |
| You must keep using information that goes beyond the session (user preferences, etc.) | **Memory**, which stores outside the context window, is the right direction |

![Short sessions need nothing; piled-up tool results call for editing, very long sessions for compaction, and cross-session information for memory](/diagrams/en/ccar-p-w3-d2-scale-signals.svg)

> ⚠️ **Trap**: There is no ranking such as "compaction is a more advanced technique than memory." Compaction reduces information inside the current session, while memory preserves information beyond the session, so they solve different problems.

## Treat Numbers as a Procedure of Checking the Documentation

- Numbers such as how long a cache lasts and how much cache write and read costs differ are often adjusted in the official pricing and caching documentation.
- In the design document, do not hard-code specific numbers; write down the following procedure.
  1. At design time, check the current values in the official documentation and record the date.
  2. Assign an owner to re-check the affected design (cache placement, cost estimates) when those values change.
  3. Always write alongside cost estimates the premise that they are "based on the values currently checked."

## Monitoring Signs of Context Waste and Degradation

- As context grows longer, quality, cost, and latency can all get worse together (see F25). Decide in advance to monitor the following signs during operation.

| Sign | What to suspect |
|---|---|
| Average input token count keeps growing | The history may not be cleaned up and keeps accumulating |
| Response quality for the same question drops as the session gets longer | It may be a sign of context pollution or degradation |
| Cache hit rate comes out low | The placement of fixed and variable parts may be operating differently from the design |

## 📖 Glossary

- **Cache prefix** : The span of context, placed at the front of the request and reused across many requests, that rarely changes.
- **Context pollution** : A state where accumulated history and error information badly affect later response quality.
- **Context degradation** : The phenomenon where response quality, cost, and latency all get worse as context grows longer.
- **Scale variable** : A value such as the number of users or session length that serves as the criterion when judging which of compaction, editing, or memory to use.
- **Cache hit rate** : The share of all requests that actually reused a cached span.

## 📝 Practice Questions

**Question 1.** Which context placement is most appropriate for raising the prompt caching hit rate?

A) Put the conversation history at the very front and the system prompt at the very end  
B) Put the rarely changing fixed part (system prompt, tool definitions) first and the frequently changing variable part after  
C) Randomly change the context order for every request  
D) Caching always works the same regardless of placement order  

**Answer: B**  
Explanation: A cache prefix reuses the unchanging span at the front of the request. You must put the fixed part first and the variable part after so that a longer span becomes a cache hit target.

---

**Question 2.** When a session becomes very long and the conversation history strains the context window, which choice requires also considering the summary loss risk?

A) Compaction (summarizing the history)  
B) Taking no action  
C) Editing (deleting old tool results)  
D) Memory (storing outside the context window)  

**Answer: A**  
Explanation: Compaction shortens the history by summarizing it, but it risks losing detail in the summarizing process. Editing is mainly deletion, so summary loss is not its issue, and memory is used to preserve information beyond the session.

---

**Question 3.** What is the correct way to reflect frequently changing numbers, such as cache expiry time or cost multipliers, in a design document?

A) Pin a value you researched once as a permanent fixed value in the document  
B) Write the value checked in the official documentation at design time together with the date checked, and assign an owner to re-check it when the value changes  
C) Assume numbers can always be predicted exactly rather than estimated  
D) Numbers are not important, so do not mention them at all  

**Answer: B**  
Explanation: Frequently changing numbers should be handled as a procedure that records them with the date checked and assigns someone responsible for re-checking on change. If you pin them as fixed values they quickly go stale, and if you do not mention them, the basis of cost estimates disappears.
