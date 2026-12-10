# Day 2 - Context Editing and Compaction

## 📌 Key Takeaways

- **Context editing** frees up space by deleting old tool results that are no longer useful, wholesale.
- **Compaction** does not delete; instead it replaces old conversation history with a short summary, keeping only the essentials.
- Editing is a way of "throwing away what isn't needed," and compaction is a way of "shortening what was written at length," so the kinds of information each loses differ.
- Compaction easily loses **details** during summarization, and editing cannot restore deleted results as they were if they are needed again later.
- Recent turns are usually kept as they are, and only the older parts become targets for editing or compaction.

## Why Context Must Be Reduced

- As an agent repeats turns, tool call results and conversation history keep piling up.
- The context window has a limit, and as the accumulated amount grows it affects quality, cost, and latency (the context degradation covered in F25).
- So two methods are used to shorten old content instead of leaving it as is.

## Two Methods: Editing vs. Compaction

| Aspect | Context editing | Compaction |
|---|---|---|
| What it does | Deletes old tool results that are no longer used, wholesale | Replaces old conversation history with a short summary |
| What remains | The deleted part disappears without a trace | The summarized key content remains |
| What is easily lost | If the result is needed again later, it cannot be restored | Details that looked minor during summarization |
| Suitable targets | Intermediate tool results that won't be reused (e.g., file contents opened while exploring) | Conversation flow and decision-making that may be referenced further |

![From a long history, old tool results are deleted (editing), old conversation flow is shortened into a summary (compaction), and recent turns are kept as they are](/diagrams/en/ccar-f-w6-context-edit-vs-compaction.svg)

## Information Easily Lost in Compaction

- Summarizing is a process in which a person (or a model) judges and picks "what looks important," so details left out of that judgment disappear.
- In particular, these are easily left out of a summary.
  - Concrete values such as numbers or identifiers that "didn't look important at the time but became necessary later."
  - The **reason** a decision was made (even if the decision itself stays in the summary, its rationale is easily omitted).
  - Failed attempts and why they failed — if only successful results are kept, there is a risk of repeating the same failure.

> ⚠️ **Trap**: Don't think "it's compacted, so the information is safe." Compaction is a lossy process. If some information might be needed again later, it is safer to pull it out separately before compacting.

## When to Use Which Method

| Situation | Better method |
|---|---|
| A tool result from opening a large file, and later work won't reopen that file | Editing — deleting it wholesale costs little |
| The work continues for a long time and earlier decisions and context must keep being referenced | Compaction — keep only the essentials and carry them along |
| Both have piled up | First delete results that won't be reused through editing, then compact only the older part of the remaining history |

- Either way, **keep recent turns as they are**. Touching the context closest to the work you are doing right now lowers the quality of your immediate judgment.

## 📖 Glossary

- **Context editing**: A method of freeing context space by deleting old tool results that will no longer be used, wholesale.
- **Compaction**: A method of replacing old conversation history with a short summary, keeping only the essentials.
- **Summary loss**: Details that looked minor, or the rationale for a decision, being left out during compaction.
- **Keeping recent turns**: The principle of excluding the context closest to the current work from editing and compaction and leaving it as is.

## 📝 Practice Questions

**Question 1.** What is the most accurate difference between context editing and compaction?

A) Editing shortens into a summary, and compaction deletes wholesale  
B) Editing deletes old tool results wholesale, and compaction shortens old conversation history into a summary  
C) Both are methods that lose no information at all  
D) Editing and compaction apply only to recent turns  

**Answer: B**  
Explanation: Editing deletes tool results that will no longer be used wholesale, and compaction summarizes old history and keeps only the essentials. The target is usually the older part, and recent turns are left as they are.

---

**Question 2.** What information is most easily lost during compaction?

A) Details that looked minor during the summarization judgment and were left out, or the rationale for a decision  
B) The entire content of the most recent turn  
C) The tool definition schemas  
D) The entire system prompt  

**Answer: A**  
Explanation: Compaction is the work of judging and picking what is important during summarization, so details left out of that judgment, or the reasons a decision was made, easily disappear.

---

**Question 3.** Which method is more suitable when you need to shrink the result of a large file lookup that you will almost never reopen?

A) Compaction — keep it as a summary  
B) Editing — delete it wholesale  
C) Apply neither method  
D) Edit the system prompt  

**Answer: B**  
Explanation: An intermediate result that will almost never be reused is better handled by editing, deleting it wholesale, with no need to keep a summary. Summarizing (compaction) is better suited to shortening a flow that may still be referenced later.

---

**Question 4.** Which is the most appropriate principle to follow when reducing context?

A) Even while shortening older parts, keep recent turns as they are  
B) Content removed by editing can always be restored as it was  
C) Compaction loses no information, so use it freely at any time  
D) Delete starting from the most recent turn  

**Answer: A**  
Explanation: Recent turns are the context closest to the current work, so they must be kept as they are to avoid lowering judgment quality. Compaction is a lossy process, and content deleted by editing is not restored.
