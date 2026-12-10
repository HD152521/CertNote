# Day 2 - CLAUDE.md and the Memory Hierarchy

## 📌 Key Takeaways

- **CLAUDE.md** is a project or personal configuration document that Claude Code reads in automatically when a session starts.
- Each location has a different scope. The **user level** applies to all projects, and the **project level** applies only to that repository.
- CLAUDE.md differs from **auto memory** (notes the model leaves for itself during a session). CLAUDE.md is a document that a person writes and maintains.
- **What not to write** matters more than what to write. A long, verbose CLAUDE.md eats into the context window every session.
- Know that names like `AGENTS.md`, which is compatible with other agent tools, also exist, so a file with the same role may go by a different name in each tool.

## Scope of CLAUDE.md: User vs. Project

![A flow showing how user-level and project-level CLAUDE.md and auto memory merge into the session context](/diagrams/en/ccar-f-w9-claude-md-layers.svg)

| Location | Scope | Suitable content |
|---|---|---|
| User level | Every project that person works on | Personal work habits, preferred commit style, how to use common tools |
| Project level | That repository only | Build and test commands, code conventions, directory structure, cautions specific to this project |

- When the two levels overlap, the narrower scope (project level) effectively acts as the more specific guidance within that repository.
- In a team repository, a project-level CLAUDE.md means every team member receives the same guidance, so it is useful for documenting implicit rules that only one person knows.

## What to Write and What Not to Write

- **Write**: Rules you had to explain repeatedly (for example, "always run tests with this command"), project-specific pitfalls, and conventions that are not automated.
- **Don't write**: Facts you can learn immediately by reading the code (the tool can explore the file structure itself), details that change often (the work status on a particular date), and long background explanations.
- CLAUDE.md is a document with a **cost paid on every session load**. The longer it gets, the more of the context window it takes up, and the guidance you actually need can get buried in a long document.

> ⚠️ **Trap**: Some people think "the more detail the better" and put everything into CLAUDE.md, including project history and design background. It is better to keep that information in a separate document and have CLAUDE.md briefly point to it for when it is needed.

## Differences Between CLAUDE.md and Auto Memory

| Aspect | CLAUDE.md | Auto memory |
|---|---|---|
| Who writes it | Written and edited directly by a person | Recorded by the model itself during a session |
| Nature of content | Stable rules and conventions | Progress and context of the moment |
| Level of trust | Content a person has reviewed | A record mixed with the model's judgment, so it may need rechecking |

- Auto memory is useful in long-running work, but it should not be treated as an "always correct" rule the way CLAUDE.md is.

## 📖 Glossary

- **CLAUDE.md** : A document holding project and personal configuration that Claude Code reads automatically at the start of a session.
- **Memory hierarchy** : A structure in which settings of different scope, such as user level and project level, are layered on top of each other.
- **Auto memory** : Notes the model leaves for itself during a session. It is distinct from CLAUDE.md, which a person writes.
- **AGENTS.md** : A file name that plays the same role as CLAUDE.md and aims at compatibility with other tools.

## 📝 Practice Questions

**Question 1.** Which statement most accurately describes the difference in scope between a user-level CLAUDE.md and a project-level CLAUDE.md?

A) The project level always completely overrides the user level and nullifies it  
B) The user level applies to every project that person works on, and the project level applies only to that repository  
C) The user level applies only to code, and the project level applies only to documents  
D) Both must contain exactly the same content  

**Answer: B**  
Explanation: The user level is a common setting that applies to all of a person's projects, and the project level is specific guidance that applies only to that repository. They differ in scope and do not nullify each other.

---

**Question 2.** Which of the following is the least suitable content for CLAUDE.md?

A) Detailed progress from a particular date, such as yesterday's work  
B) Code conventions and commit style  
C) The specific command for running tests  
D) Pitfalls and cautions that frequently arise in this project  

**Answer: A**  
Explanation: CLAUDE.md is a document for stable, recurring rules and conventions. Temporary progress from a particular date goes stale quickly and only eats into the context window, so it is not suitable.

---

**Question 3.** Which best describes the difference between CLAUDE.md and auto memory?

A) CLAUDE.md is written by the model itself, and auto memory is written by a person  
B) CLAUDE.md holds stable rules written by a person, and auto memory is notes the model leaves for itself during a session  
C) Auto memory is always more reliable information than CLAUDE.md  
D) They differ only in name and are exactly the same feature  

**Answer: B**  
Explanation: CLAUDE.md is a stable document that a person writes and reviews, while auto memory is a record the model builds up by itself during a session, so it may need rechecking.
