# Day 4 - A Taste of Claude Code: The Agentic Coding Loop

## 📌 Key Takeaways

- Claude Code is an agentic coding tool that doesn't stop at generating code. It **reads files directly, runs commands, and looks at the results to decide its next action**.
- You can use it on several **surfaces**, such as the terminal, IDE, web, and desktop, but it works the same way inside.
- The typical workflow is **explore → plan → implement → verify**, and if verification turns up a problem, it goes back to implementation.
- Today we only draw the map of "what kind of tool this is." Details such as settings, permissions, hooks, and skills are covered in depth in a later block (D2).
- You can understand this day's concepts just by reading, with no installation or subscription.

## The Difference Between a Code-Generation Tool and Agentic Coding

| Aspect | Tool that only generates code | Agentic coding tool |
|---|---|---|
| Understanding the codebase | The user must paste in the relevant code | The tool finds and reads files on its own |
| Running and verifying | The user copies the code and runs it | The tool runs commands and checks the results itself |
| Iteration | Gives one answer and ends | Looks at the results and decides its next action again on its own (the agent loop) |

- The definition from Day 1 (block D0), "an agent = an LLM that uses tools and runs a loop on its own," applies here unchanged. Claude Code is that definition carried straight into the domain of coding.

## Many Surfaces, the Same Way of Working

| Surface | Where you use it |
|---|---|
| Terminal | Give instructions as if talking directly on the command line |
| Inside an IDE | Work the same way inside the editor you already use |
| Web / desktop | Access it in a browser or as a separate app |

- Even when the surface differs, the way it operates is the same: "explore the code, make a plan, change it, and verify." Which surface to use is a matter of choosing by your working environment and preference.

## The Typical Flow: Explore → Plan → Implement → Verify

![A flow that repeats exploring the codebase, planning, implementing, and verifying, returning to implementation when verification turns up a problem](/diagrams/en/ccar-f-w3-explore-plan-implement-verify.svg)

| Stage | What it does |
|---|---|
| Explore | Finds and reads the files and structure related to the task |
| Plan | Lays out what to change and in what order |
| Implement | Actually writes or fixes the code |
| Verify | Runs tests or executes the result to confirm it works as intended |

- This flow doesn't run just once. If verification finds a problem, it goes back to the implementation stage and fixes it again. This is the same structure as the "observe, then rejudge" covered in Day 2-4 (the agent loop, F33, which you will learn later).

## The Concept of Shared Settings

- When several people use the same repository together, it is tedious to tell the tool the same rules over and over (which commands it may run, which files it must not touch).
- Claude Code has a structure that leaves these rules in the repository as **shared settings**, so that every user and session follows the same standard. The exact names and formats of the settings files are covered in depth in block D2 (F46 onward).

## A Codebase Is Larger Than the Context Window

- You cannot put an entire repository into the model at once, because there is an upper limit on how much fits in the context window (a concept from Day 1).
- That is why the exploration stage matters. It finds and reads **only the parts the task needs**, using the context window efficiently. This topic comes up again in block D5 (context management).

> ⚠️ **Trap**: Don't think that "Claude Code always reads the entire repository." Because of the context window limit, the default behavior is to read selectively, only the parts the task needs.

![A repository is bigger than the context window, so the explore step picks only the files the task needs](/diagrams/en/ccar-f-w3-d4-repo-vs-window.svg)

## The Map of What Comes Next

| Later days (overview) | What they cover |
|---|---|
| F46-F48, F57-F59 | Shared settings files, permissions and hooks, skills, team workflow design |
| F49-F50 | Subagents, non-interactive (headless) execution and CI |
| F38 (block D1, already covered) | The relationship between Claude Code and the Agent SDK |

## 📖 Glossary

- **Agentic coding**: A coding approach that doesn't stop at generating code but repeats file exploration, execution, and verification on its own.
- **Surface**: A different access environment from which the same tool can be used (terminal, IDE, web, desktop, and so on).
- **Shared settings**: Settings left in the repository so that every user and session follows the same rules.
- **Explore, plan, implement, verify**: The typical repeating flow of agentic coding.

## 📝 Practice Questions

**Question 1.** What is the most essential difference between a tool that only generates code and an agentic coding tool?

A) The agentic coding tool produces longer code  
B) The agentic coding tool reads files directly, runs commands and checks the results, and repeatedly decides its next action on its own  
C) The tool that only generates code is always more accurate  
D) The only difference between the two is the programming language they use  

**Answer: B**  
Explanation: An agentic coding tool doesn't end at producing code. It repeats a loop in which it explores files directly, runs commands, observes the results, and then decides its next action on its own. This is the essential difference from a simple code-generation tool.

---

**Question 2.** Which best describes the fact that Claude Code is used on several surfaces such as the terminal, IDE, web, and desktop?

A) You must learn a completely different kind of tool for each surface  
B) The surfaces differ only in the access environment, and the way it works (explore, plan, implement, verify) is the same  
C) It really works only in the terminal, and the rest are for show  
D) The coding principles themselves differ depending on the surface  

**Answer: B**  
Explanation: A surface is only a difference in which environment you access it from. The way it operates, exploring the code, making a plan, changing it, and verifying, is the same regardless of the surface.

---

**Question 3.** What is the best reason Claude Code explores and reads only the parts it needs instead of putting the entire repository into the model at once?

A) The feature to read the entire repository does not exist yet  
B) There is an upper limit on the number of tokens that fit in the context window  
C) To hide files for security reasons  
D) To skip the verification stage  

**Answer: B**  
Explanation: The context window has an upper limit on how many tokens fit at once. Since the entire repository cannot always be put in, the default behavior is to explore and read selectively, only the parts the task needs.

---

**Question 4.** When several people use Claude Code in the same repository, which concept is needed so they don't have to explain the same rules over and over?

A) Shared settings: leave the rules in the repository so that every user and session follows the same standard  
B) Writing a longer system prompt from scratch every time  
C) Installing a completely different version of the tool for each user  
D) Skipping the verification stage to speed things up  

**Answer: A**  
Explanation: If shared settings are left in the repository, every user and session automatically follows the same rules (the commands that may be run, the files that must not be touched, and so on), so there is no need to explain them repeatedly. The specific settings format is covered in the later block D2.
