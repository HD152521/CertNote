# Day 5 - Grounding in External Knowledge: Search Results, Citations, and Files

## 📌 Key Takeaways

- To handle information the model doesn't know or that is out of date, you need a way to **hand** external documents to the model — typically search results, files, and citations.
- The three methods differ in "what form the document is given in" and "how the source is revealed."
- With **citations**, you can trace which part of which document the model's answer was based on.
- **Grounding** in external documents reduces hallucination but does not eliminate it entirely — if the document itself is wrong or ambiguous, a wrong answer can still come out even when grounded.
- This overall structure (finding documents and feeding them to the model) is commonly called **RAG**.

## Three Ways to Hand Documents to the Model

| Method | What it does | Suitable when |
|---|---|---|
| Search result blocks | Put document pieces found by search into the input in a structured form | You need to pick and use only the relevant parts from a large document collection |
| Files | Pass the whole document (or a large unit) to the model as is | You need to refer to a single document in its entirety |
| Citations | While generating an answer, the model marks which part of which document it based it on | You need to trace the basis of an answer or show the user the source |

- The three methods are not mutually exclusive. It is common to use them together, for example narrowing to relevant documents by search and then applying citations to those documents to reveal the source.

![Document pieces chosen by search go into the model input and the answer attaches its basis as citations, but a wrong source text becomes a wrong answer that looks well-founded.](/diagrams/en/ccar-f-w6-d5-grounding-citation.svg)

## How to Get Source Attribution (Citations)

- A citation reveals, alongside the answer, "this sentence came from this part of this document."
- When the source is revealed, the user can check the original text that served as the basis instead of simply believing the answer.
- An answer without source attribution is in a state of "sounds plausible but we don't know where it came from," so it is hard to filter out when wrong.

> ⚠️ **Trap**: Don't conclude "it has a citation, so it can be trusted." A citation only shows "where it was taken from"; it does not guarantee that the source text itself is correct. The source text can also be wrong.

## The Limits and Conditions of Grounding's Hallucination Reduction

| Situation | Effect of grounding |
|---|---|
| The external document is accurate, and the part relevant to the question was retrieved well | Hallucination drops sharply — the model answers based on the document instead of guessing |
| The external document itself is outdated or wrong | Even when grounded, a wrong answer comes out — it becomes a "wrong answer that looks well-founded" |
| A document unrelated to the question was retrieved and included | The model may try to force an answer to fit that document, producing a more confusing answer |

- Grounding is a way to "reduce" hallucination, not to "eliminate" it. It works only when document accuracy and search relevance both back it up.

## 🧪 Hands-on

- Pick one hypothetical scenario (for example, a Q&A chatbot for an internal manual).
- Build a **context budget table** for that scenario — list the system prompt, tool definitions, conversation history, search results, and output reservation space, one line each.
- On each line of the table, write a **token count estimated from character count** (no exact token calculator is needed; a rough estimate of "about this many characters = this many tokens" is enough).
- Next to each line, distinguish the **fixed parts that can be cached** (for example, the system prompt and tool definitions) from the **parts that change on every request** (for example, this turn's input and search results that differ each time) with color or markings.
- All you need is a spreadsheet; no account or secret values are required.

## 📖 Glossary

- **Grounding**: A method of reducing hallucination by basing the model's answers on external documents.
- **Search result content**: A method of putting document pieces found by search into the model's input in a structured form.
- **Citation**: A feature that marks which part of which document an answer was based on.
- **RAG**: A collective term for the structure in which relevant documents are found by search and fed to the model to generate an answer.
- **Context budget table**: A table organizing how much space each component of the context window (system, tools, history, search results, output) uses.

## 📝 Practice Questions

**Question 1.** Which method is most suitable when the model must refer to an entire document in its entirety?

A) Use only search result blocks  
B) Pass the document as a file  
C) Add only citations  
D) Use no method at all  

**Answer: B**  
Explanation: When you need to refer to a single document in its entirety, passing that document as is, as a file, is the suitable method. Search result blocks are better when picking and using only the relevant parts of a large document collection.

---

**Question 2.** What is the practical benefit citations provide?

A) They speed up the model's response  
B) They make it possible to trace which part of which document an answer was based on  
C) They increase the context window limit  
D) They raise the cache hit rate  

**Answer: B**  
Explanation: Citations reveal the document and location that served as the basis of an answer so the user can check the original text directly. They are not directly related to speed, the context limit, or caching.

---

**Question 3.** Which is the best example of a situation where a wrong answer can still come out even though the model was grounded in external documents?

A) With grounding, a wrong answer never comes out  
B) When the external document used for grounding is itself outdated or wrong  
C) When a citation is attached  
D) Only when there are no search results at all  

**Answer: B**  
Explanation: Grounding works on the premise that the document is accurate. If the document itself is outdated or wrong, even grounding can yield a "wrong answer that looks well-founded."

---

**Question 4.** Which statement most accurately describes the RAG structure?

A) A structure in which the model generates answers from its training data alone  
B) A structure in which relevant documents are found by search and fed to the model to generate an answer  
C) A structure that compresses context and answers only from summaries  
D) A term for a structure that operates without tool calls  

**Answer: B**  
Explanation: RAG refers to a structure in which relevant documents are found by retrieval and fed into the model's generation. It is a different concept from using only training data, or from compression or whether tool calls are used.
