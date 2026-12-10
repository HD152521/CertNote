# Day 3 - Agent Memory

## 📌 Key Takeaways

- The context window is kept **only for the duration of one conversation** — when the conversation ends or is compacted, the information in it is gone.
- **Memory** is a method of storing information outside the context window and bringing it back to use when needed.
- A memory tool lets the model write to and read from external storage such as files for content it has judged "this will be needed later too."
- If you try to remember everything, the storage gets buried in useless information — you need a policy on **what to remember**.
- It is easier to organize what to remember by dividing it broadly into **facts** (information that doesn't change) and **preferences** (how the user wants things done).

## Why Store Outside the Context Window

- The context window is emptied when that conversation or session ends. If you start the same task again next time, the model has no idea what it did before.
- If you must explain everything from scratch each time, repeated work becomes very inefficient, and "information that should persist," such as user preferences or project context, has to be told anew in every conversation.
- Memory solves this problem by keeping such information in **separate storage** (typically files) rather than in the context window, and bringing it into the context only at the moment it is needed.

![The context window is emptied when a conversation ends, but memory remains in external storage such as files and can be loaded and used again in the next session](/diagrams/en/ccar-f-w6-memory-outside-context.svg)

## The Concept of a Memory Tool

| Component | Role |
|---|---|
| Write | The model records content it has judged "this will be needed later too" in external storage |
| Read | In the next session (or at a later point in the same session), the stored content is loaded again |
| Storage | A space, like a file, that persists independently of the context window |

- File-based memory has a simple structure — the model handles "memories" in the same way it reads and writes ordinary files.
- The storage itself is not inside the context window, so when you read in only the parts you pick, little context is wasted.

## Facts vs. Preferences: What to Remember

| Category | Meaning | Examples |
|---|---|---|
| Fact | Information that does not change easily | Project name, language and framework in use, team structure |
| Preference | How the user wants things done | Keep answers short, don't use a certain format |

- Separating the two kinds makes it easier to judge "should this information be remembered now?" A fact must be rewritten when it changes, and a preference can be changed again by the user.

> ⚠️ **Trap**: If you write too much to memory with no criteria, then when you read it back, stale or conflicting information can end up mixed in. The criteria for filtering "is it worth remembering?" matter more than the storage itself.

## Setting a Policy on What Information to Remember

- First decide the criteria for information worth remembering — for example, "a temporary value used only within the same session" is not something to remember.
- Don't just let old information pile up; set a rule to overwrite or delete facts that have changed.
- Explicitly exclude sensitive information (personal data, secret values) from what is remembered.

## 📖 Glossary

- **Memory (agent memory)**: A method of storing information outside the context window and bringing it back to use when needed.
- **Memory tool**: A tool that lets the model write information to and read it from external storage.
- **File-based memory**: A memory approach that implements remembering by reading and writing ordinary files.
- **Fact**: Information worth remembering that does not change easily.
- **Preference**: Information about how the user wants things done. It can change.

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
