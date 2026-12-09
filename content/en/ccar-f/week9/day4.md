# Day 4 - Hooks and Slash Commands

## 📌 Key Takeaways

- The concept of hooks itself was covered in Day 8-2. This day looks at **which events fire at which points in time, and what the configuration looks like**.
- The core of a hook is that it is **deterministic automation "executed by the harness, not the model"**. It runs the same way every time, without passing through the model's judgment.
- A **slash command** is a way for a team to share a repeated procedure (a prompt template). It does not run automatically, and a person has to invoke it.
- There is a criterion that separates the three: **CLAUDE.md** (guidance read by the model), **hooks** (executed deterministically by the harness), and **slash commands** (shared procedures invoked by a person).
- Distinguish hooks from CLAUDE.md by asking "must the model judge this action every time, or can it always be handled with the same rule?"

## Types of Hook Events

- A hook is attached to an "event" that fires at a particular point in time. The representative points are as follows.

| Point in time (concept) | Example automation to attach |
|---|---|
| Before a tool runs | Block or warn about dangerous command patterns |
| After a tool runs | Automatically run a formatter or linter on the modified files |
| When a session ends | Clean up leftover temporary files or write a summary log |

- The exact event names and the field structure of the settings file can vary by Claude Code version, so when writing real settings, check the current names against the official documentation.

## Rules vs. Automation: The Criterion That Separates the Three

| Component | Who executes | Human involvement | Suitable use |
|---|---|---|---|
| CLAUDE.md | The model reads it and factors it into its judgment | The model interprets it each time | Guidance of the "please do it this way" kind, rules that may have exceptions |
| Hooks | The harness executes deterministically | None (always runs as configured) | Rules of the "this must always happen" kind - formatting, blocking dangerous commands |
| Slash commands | A person invokes them | Only when invoked | A team shares a repeated procedure. They do not run automatically every time |

- Even for the same goal (for example, "format the code before committing"), if you write "please format the code" in CLAUDE.md, the model judges each time whether to follow that guidance, but if you attach it as a hook, it runs every time regardless of the model's judgment.

> ⚠️ **Trap**: It is easy to think "if I explain it well to the model, hooks are unnecessary". Guidance in CLAUDE.md is something the model interprets each time, so it can be missed, but a hook is executed by the harness, so it is never missed. For a rule that must be followed, it is safer to move it into a hook.

![A comparison of who executes each: CLAUDE.md is guidance the model reads, hooks always run by the harness, and slash commands run only when a person calls them.](/diagrams/en/ccar-f-w9-d4-hooks-vs-rules.svg)

## What Slash Commands Share

- If you turn a prompt pattern your team uses often (for example, "check this change against the review checklist") into a slash command, you can reuse it just by invoking it, without retyping the same instructions each time.
- Unlike hooks, slash commands run only when a **person invokes them explicitly**. They are closer to a "shared procedure" than to automation.

## 📖 Glossary

- **Hook** : Automation the harness executes deterministically at a particular event. It does not pass through the model's judgment.
- **Slash command** : A repeated procedure shared by a team and run when a person invokes it (a prompt template).
- **Deterministic automation** : Automation that always does the same thing under the same conditions. Hooks have this property.
- **Harness** : The outer execution environment responsible for running tools and handling events, separate from the model's judgment.

## 📝 Practice Questions

**Question 1.** What is the key criterion that distinguishes a hook from guidance in CLAUDE.md?

A) A hook must be invoked by a person each time, and CLAUDE.md runs automatically  
B) A hook is executed deterministically by the harness, and CLAUDE.md is interpreted and applied by the model each time  
C) They are exactly the same feature, so there is no need to distinguish them  
D) CLAUDE.md works only before a tool runs, and hooks work only when a session ends  

**Answer: B**  
Explanation: A hook is deterministic automation that the harness always executes the same way, without passing through the model's judgment. Guidance in CLAUDE.md is read, interpreted, and applied by the model each time, so it can be missed.

---

**Question 2.** What is the safest way to enforce the rule "always format the code before committing"?

A) Write "please format the code" in CLAUDE.md  
B) Make it a slash command so formatting happens only when someone invokes it  
C) Set it up as a hook that runs a formatter after a tool runs  
D) Set nothing up and leave it to the model's judgment  

**Answer: C**  
Explanation: A rule that must be followed is safer when moved into a hook rather than left to the model's judgment. A hook is always executed by the harness, so it is never missed. CLAUDE.md guidance, or a slash command that has to be invoked, leaves room to be missed.

---

**Question 3.** Which statement most accurately describes the nature of a slash command?

A) It runs automatically when a particular event occurs  
B) It is a repeated procedure shared by a team that runs only when a person invokes it explicitly  
C) The model decides on its own and runs it whenever needed  
D) It is a security rule that only an organization administrator can create  

**Answer: B**  
Explanation: A slash command is made so that a team can share a frequently used prompt pattern. Unlike a hook, it is not triggered automatically, and a person has to invoke it for it to run.
