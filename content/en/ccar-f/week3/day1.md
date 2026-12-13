# Day 1 - Agent Memory, Session Handoff, and Grounding

## 📌 Key Takeaways

**Agent Memory**

- The context window is kept **only for the duration of one conversation** — when the conversation ends or is compacted, the information in it is gone.
- **Memory** is a method of storing information outside the context window and bringing it back to use when needed.
- A memory tool lets the model write to and read from external storage such as files for content it has judged "this will be needed later too."
- If you try to remember everything, the storage gets buried in useless information — you need a policy on **what to remember**.
- It is easier to organize what to remember by dividing it broadly into **facts** (information that doesn't change) and **preferences** (how the user wants things done).

**Session Handoff for Long-Running Work**

- The context window has a limit, and when work takes long, a point arrives where that limit is **exceeded**.
- To continue work after a session ends, a pattern is used in which **progress is left in a file** so the next session can pick it up.
- In this pattern, the roles are usually split between an **initializer agent** (the one that sets up the initial plan) and an **iterating agent** (the one that picks up and actually executes).
- The next session should be able to tell "what has been done so far and what to do next" just by reading the progress record file.
- Because work may be interrupted and resumed, it is safest to design steps so that running the same step twice causes no problem (idempotent).

**Grounding in External Knowledge: Search Results, Citations, and Files**

- To handle information the model doesn't know or that is out of date, you need a way to **hand** external documents to the model — typically search results, files, and citations.
- The three methods differ in "what form the document is given in" and "how the source is revealed."
- With **citations**, you can trace which part of which document the model's answer was based on.
- **Grounding** in external documents reduces hallucination but does not eliminate it entirely — if the document itself is wrong or ambiguous, a wrong answer can still come out even when grounded.
- This overall structure (finding documents and feeding them to the model) is commonly called **RAG**.

## Agent Memory

### Why Store Outside the Context Window

- The context window is emptied when that conversation or session ends. If you start the same task again next time, the model has no idea what it did before.
- If you must explain everything from scratch each time, repeated work becomes very inefficient, and "information that should persist," such as user preferences or project context, has to be told anew in every conversation.
- Memory solves this problem by keeping such information in **separate storage** (typically files) rather than in the context window, and bringing it into the context only at the moment it is needed.

![The context window is emptied when a conversation ends, but memory remains in external storage such as files and can be loaded and used again in the next session](/diagrams/en/ccar-f-w6-memory-outside-context.svg)

### The Concept of a Memory Tool

| Component | Role |
|---|---|
| Write | The model records content it has judged "this will be needed later too" in external storage |
| Read | In the next session (or at a later point in the same session), the stored content is loaded again |
| Storage | A space, like a file, that persists independently of the context window |

- File-based memory has a simple structure — the model handles "memories" in the same way it reads and writes ordinary files.
- The storage itself is not inside the context window, so when you read in only the parts you pick, little context is wasted.

### Facts vs. Preferences: What to Remember

| Category | Meaning | Examples |
|---|---|---|
| Fact | Information that does not change easily | Project name, language and framework in use, team structure |
| Preference | How the user wants things done | Keep answers short, don't use a certain format |

- Separating the two kinds makes it easier to judge "should this information be remembered now?" A fact must be rewritten when it changes, and a preference can be changed again by the user.

> ⚠️ **Trap**: If you write too much to memory with no criteria, then when you read it back, stale or conflicting information can end up mixed in. The criteria for filtering "is it worth remembering?" matter more than the storage itself.

### Setting a Policy on What Information to Remember

- First decide the criteria for information worth remembering — for example, "a temporary value used only within the same session" is not something to remember.
- Don't just let old information pile up; set a rule to overwrite or delete facts that have changed.
- Explicitly exclude sensitive information (personal data, secret values) from what is remembered.

## Session Handoff for Long-Running Work

### The Problem of Work That Exceeds the Context Window

- Some work doesn't finish in one conversation, such as an all-day refactoring or a long migration.
- If you try to carry such work through to the end in a single session, the context window fills up and quality drops, or the session itself may be cut off.
- So you design it not as "one long session" but as a structure in which "several short sessions take over from one another."

### The Pattern of Handing Off Progress Between Sessions via Files

![Session 1 leaves what it has done so far and the next steps in a progress record file, and session 2 reads that file and continues the work](/diagrams/en/ccar-f-w6-session-handoff.svg)

- The key is **building a bridge between sessions**. That bridge is the progress record file.
- At the end of each session, write into the file the minimum information the next session needs to know (steps completed so far, steps remaining, and where it got stuck).
- The next session does not need to reread the whole conversation history; it can read just this file and continue right away.

### Division of Labor Between the Initializer Agent and the Iterating Agent

| Role | What it does |
|---|---|
| Initializer agent | Surveys the whole task, sets up the plan and steps, and builds the framework of the progress record |
| Iterating agent | In every session, reads the progress record, executes the next single step, and updates the record |

- Splitting it this way separates "redoing the whole plan" from "executing one step," so the iterating agent can start each time with a light context.

> ⚠️ **Trap**: If the progress record says only "what was done" and leaves out "why it was done that way," the next session may overturn that decision or repeat the same mistake. The rationale for important judgments must be left as well.

### Checkpoints, Resumption, and Idempotency

- A **checkpoint** is a point you can return to even if the work is interrupted. Even if a session is cut off midway, you can restart from the last checkpoint.
- On resumption, the same step may possibly be executed twice. So it is safest to design steps to be **idempotent** — so that running the same step twice does not change the result.

| Design | Safety on resumption |
|---|---|
| Repeating a step like "append one line to the file" as is | If run twice, duplicate lines can appear — not idempotent |
| Designing it as "check whether it is in this state, and change it if not" | No matter how many times it runs, it reaches the same final state — idempotent |

## Grounding in External Knowledge: Search Results, Citations, and Files

### Three Ways to Hand Documents to the Model

| Method | What it does | Suitable when |
|---|---|---|
| Search result blocks | Put document pieces found by search into the input in a structured form | You need to pick and use only the relevant parts from a large document collection |
| Files | Pass the whole document (or a large unit) to the model as is | You need to refer to a single document in its entirety |
| Citations | While generating an answer, the model marks which part of which document it based it on | You need to trace the basis of an answer or show the user the source |

- The three methods are not mutually exclusive. It is common to use them together, for example narrowing to relevant documents by search and then applying citations to those documents to reveal the source.

![Document pieces chosen by search go into the model input and the answer attaches its basis as citations, but a wrong source text becomes a wrong answer that looks well-founded.](/diagrams/en/ccar-f-w6-d5-grounding-citation.svg)

### How to Get Source Attribution (Citations)

- A citation reveals, alongside the answer, "this sentence came from this part of this document."
- When the source is revealed, the user can check the original text that served as the basis instead of simply believing the answer.
- An answer without source attribution is in a state of "sounds plausible but we don't know where it came from," so it is hard to filter out when wrong.

> ⚠️ **Trap**: Don't conclude "it has a citation, so it can be trusted." A citation only shows "where it was taken from"; it does not guarantee that the source text itself is correct. The source text can also be wrong.

### The Limits and Conditions of Grounding's Hallucination Reduction

| Situation | Effect of grounding |
|---|---|
| The external document is accurate, and the part relevant to the question was retrieved well | Hallucination drops sharply — the model answers based on the document instead of guessing |
| The external document itself is outdated or wrong | Even when grounded, a wrong answer comes out — it becomes a "wrong answer that looks well-founded" |
| A document unrelated to the question was retrieved and included | The model may try to force an answer to fit that document, producing a more confusing answer |

- Grounding is a way to "reduce" hallucination, not to "eliminate" it. It works only when document accuracy and search relevance both back it up.

### 🧪 Hands-on

- Pick one hypothetical scenario (for example, a Q&A chatbot for an internal manual).
- Build a **context budget table** for that scenario — list the system prompt, tool definitions, conversation history, search results, and output reservation space, one line each.
- On each line of the table, write a **token count estimated from character count** (no exact token calculator is needed; a rough estimate of "about this many characters = this many tokens" is enough).
- Next to each line, distinguish the **fixed parts that can be cached** (for example, the system prompt and tool definitions) from the **parts that change on every request** (for example, this turn's input and search results that differ each time) with color or markings.
- All you need is a spreadsheet; no account or secret values are required.

## 📖 Glossary

- **Memory (agent memory)**: A method of storing information outside the context window and bringing it back to use when needed.
- **Memory tool**: A tool that lets the model write information to and read it from external storage.
- **File-based memory**: A memory approach that implements remembering by reading and writing ordinary files.
- **Fact**: Information worth remembering that does not change easily.
- **Preference**: Information about how the user wants things done. It can change.
- **Long-running harness**: A structure designed so that work exceeding the context window or a single session's limit continues across multiple sessions.
- **Progress record**: A file that holds what has been completed so far and the remaining steps, handed to the next session.
- **Checkpoint**: A point you can return to and restart from even if the work is interrupted.
- **Session resumption**: Continuing interrupted work again from a previous checkpoint or the progress record.
- **Idempotency**: The property that running the same step any number of times does not change the result (the final state).
- **Grounding**: A method of reducing hallucination by basing the model's answers on external documents.
- **Search result content**: A method of putting document pieces found by search into the model's input in a structured form.
- **Citation**: A feature that marks which part of which document an answer was based on.
- **RAG**: A collective term for the structure in which relevant documents are found by search and fed to the model to generate an answer.
- **Context budget table**: A table organizing how much space each component of the context window (system, tools, history, search results, output) uses.

## 📝 Practice Questions

**Question 1.** What is the most fundamental reason agent memory is needed?

A) Because memory is a feature for speeding up tool calls  
B) Because with memory the context window limit disappears  
C) Because the information in a context window disappears when a conversation ends  
D) Because the model no longer needs to think for itself  

**Answer: C**  
Explanation: The context window is emptied when that conversation or session ends. The core motivation for memory is to keep information that should persist in external storage rather than in the context window and load it when needed.

---

**Question 2.** Which statement most accurately describes the structure of file-based memory?

A) The entire conversation history is fed to the model again on every request  
B) It piles up compressed information only inside the context window  
C) The information to remember is hardcoded inside tool definitions  
D) The model leaves information in storage independent of the context window, by reading and writing ordinary files  

**Answer: D**  
Explanation: File-based memory writes and reads information in storage independent of the context window, in the same way the model handles ordinary files.

---

**Question 3.** Which is the information "the user asked for shorter answers" closer to?

A) A fact  
B) A preference  
C) Neither  
D) It cannot be a memory target  

**Answer: B**  
Explanation: A request for shorter answers is information about how the user wants things done, so it counts as a preference. A fact refers to information that does not change easily, such as a project name or the language in use.

---

**Question 4.** What is the most direct problem that arises when no policy is set on what to remember in memory?

A) Cache costs disappear  
B) Tool calls become completely impossible  
C) The context window limit disappears entirely  
D) Stale or conflicting information can get mixed in with no criteria to filter it  

**Answer: D**  
Explanation: If everything is remembered with no criteria, stale or conflicting information piles up in storage, and the next time that memory is loaded it can instead cloud judgment. The criteria for filtering what to remember matter more than the storage itself.

---

**Question 5.** What is the core method for handing off progress between sessions in long-running work?

A) Give up the work when a session ends and plan again from scratch  
B) Feed the entire conversation history to the model again from the start every time  
C) Ignore the context window limit and keep continuing the same session  
D) Record progress in a file so the next session reads that file and picks up from there  

**Answer: D**  
Explanation: Work that exceeds the context window or a session's limit is handled with a pattern in which progress is left in a file so the next session reads only that file and continues the work.

---

**Question 6.** Which statement most accurately describes the division of labor between the initializer agent and the iterating agent?

A) The initializer agent executes every step, and the iterating agent only makes the plan  
B) The iterating agent does not read the progress record  
C) The initializer agent makes the overall plan, and the iterating agent executes one step per session and updates the record  
D) The two do exactly the same work at the same time  

**Answer: C**  
Explanation: The initializer agent surveys the whole task and builds the plan and the framework of the progress record, and the iterating agent in every session reads that record, executes the next single step, and updates the record.

---

**Question 7.** When designing each step for a situation in which a session may be cut off midway and resumed, what is the most important property?

A) Idempotency — running the same step twice should not change the result  
B) Cost — you must always use the cheapest method  
C) Length — the longer the step, the better  
D) Speed — it should run as fast as possible  

**Answer: A**  
Explanation: Because the same step may be executed twice on resumption, an idempotent design that reaches the same final state no matter how many times it runs is safe.

---

**Question 8.** Which best describes the problem that arises if the progress record says only "what was done" and omits "why it was done that way"?

A) The checkpoint disappears automatically  
B) The file size becomes excessively large  
C) The context window limit increases  
D) The next session may overturn that decision or repeat the same mistake  

**Answer: D**  
Explanation: Without the rationale for judgments, the next session (or the iterating agent) may overturn a decision without knowing why that approach was chosen, or retry an approach that had already failed.

---

**Question 9.** Which method is most suitable when the model must refer to an entire document in its entirety?

A) Use only search result blocks  
B) Use no method at all  
C) Add only citations  
D) Pass the document as a file  

**Answer: D**  
Explanation: When you need to refer to a single document in its entirety, passing that document as is, as a file, is the suitable method. Search result blocks are better when picking and using only the relevant parts of a large document collection.

---

**Question 10.** What is the practical benefit citations provide?

A) They speed up the model's response  
B) They raise the cache hit rate  
C) They make it possible to trace which part of which document an answer was based on  
D) They increase the context window limit  

**Answer: C**  
Explanation: Citations reveal the document and location that served as the basis of an answer so the user can check the original text directly. They are not directly related to speed, the context limit, or caching.

---

**Question 11.** Which is the best example of a situation where a wrong answer can still come out even though the model was grounded in external documents?

A) With grounding, a wrong answer never comes out  
B) Only when there are no search results at all  
C) When a citation is attached  
D) When the external document used for grounding is itself outdated or wrong  

**Answer: D**  
Explanation: Grounding works on the premise that the document is accurate. If the document itself is outdated or wrong, even grounding can yield a "wrong answer that looks well-founded."

---

**Question 12.** Which statement most accurately describes the RAG structure?

A) A structure that compresses context and answers only from summaries  
B) A structure in which the model generates answers from its training data alone  
C) A structure in which relevant documents are found by search and fed to the model to generate an answer  
D) A term for a structure that operates without tool calls  

**Answer: C**  
Explanation: RAG refers to a structure in which relevant documents are found by retrieval and fed into the model's generation. It is a different concept from using only training data, or from compression or whether tool calls are used.
