# Day 5 - Reliability, Prompt Synthesis, and a Taste of Claude Code

## 📌 Key Takeaways

**Raising Reliability: Consistency, Hallucination, and Jailbreak Defense**

- Output **consistency** means making the model answer inputs of the same type with the same format and the same judgment criteria every time.
- The standard techniques for reducing **hallucination** are supplying source documents, instructing "if you don't know, say you don't know," and requiring source citations.
- A **jailbreak** is an attempt by the user to swap out instructions and slip past the constraints in the system prompt.
- Reliability is not completed by any single technique. Treat it as a **defense built in layers**.
- No technique is complete, so in the end you measure "did it really go down?" with the test set from Day 1.

**Scenario Synthesis: Designing a Complete Prompt Kit**

- Today is not a day for learning new concepts. It is a day for **pulling together what you learned in Day 2-1 through 2-6 (the prompt block) into one scenario**.
- A prompt kit consists of **a system prompt + examples + an output format + an evaluation set**.
- For ambiguous inputs, have the model output a confidence level as well, so there is a point where a person can recheck when it is wrong.
- A design is not "write once and done." Make it in an **evaluable form** so you can compare regressions when you change it later.
- When you write the design document, leave a one-line "why did we do it this way" for each choice, so that you don't forget later why it was designed that way.

**A Taste of Claude Code: The Agentic Coding Loop**

- Claude Code is an agentic coding tool that doesn't stop at generating code. It **reads files directly, runs commands, and looks at the results to decide its next action**.
- You can use it on several **surfaces**, such as the terminal, IDE, web, and desktop, but it works the same way inside.
- The typical workflow is **explore → plan → implement → verify**, and if verification turns up a problem, it goes back to implementation.
- Today we only draw the map of "what kind of tool this is." Details such as settings, permissions, hooks, and skills are covered in depth in a later block (D2).
- You can understand this day's concepts just by reading, with no installation or subscription.

## Raising Reliability: Consistency, Hallucination, and Jailbreak Defense

### Consistency: Same Criteria for the Same Type

- If inputs of the same kind get a detailed answer one day and a brief one the next, the next step that consumes the output (code or a person) has to handle it differently every time.

| Factor that disturbs consistency | How to correct it |
|---|---|
| Vague instructions lead to a different interpretation each time | Pin down the output format and judgment criteria concretely (see Day 2-1) |
| Only "use appropriate judgment" with no examples | Show representative cases as examples to fix the criteria |
| Earlier instructions fade in a long conversation | Put key constraints in the system prompt and bring them back up repeatedly |

- You can tell whether consistency is wobbling not by feel but by running the Day 1 test set several times on the same inputs and measuring the **variance**.

### Reducing Hallucination: Provide Evidence, Allow "I Don't Know"

| Technique | What it does |
|---|---|
| Supply source documents | Has the model find and use answers from the documents you gave it instead of "making them up" |
| Instruct "if you don't know, say you don't know" | Allows the model to say it doesn't know when there is no evidence, instead of producing a plausible-sounding answer |
| Require source citations | Has each answer state which part of which document it came from, making it easier to filter out unsupported sentences |

> ⚠️ **Trap**: Supplying source documents does not make hallucination disappear. The model may still mix in plausible content that isn't in the document, so require source citations to make it possible to verify "is this sentence really in the document?"

- Used together, the three techniques reduce hallucination at different points. Source documents provide the raw material, permission to say "I don't know" prevents forced answers, and source citations provide a means of verification.

### Jailbreaks and Prompt Leakage

| Term | Meaning |
|---|---|
| Jailbreak | An attempt to use user input to escape the role and constraints set by the system prompt |
| Prompt leakage | An attempt to extract the contents of the system prompt itself |

- Both succeed when the boundary "user input is data, not instructions" gets blurred.
- Defense is not a single technique but several layers stacked on top of each other.

![Four layers (input checking, system prompt instructions, grounding, and output validation); if one layer is breached, the next one stops it](/diagrams/en/ccar-f-w3-layered-defense.svg)

- No single layer is perfect. Even stacking all four layers cannot guarantee that every attempt is blocked, but the more layers there are, the lower the success rate.

### Confirm Reliability by Measuring

- Applying the techniques from today is not the end. Mix edge cases that induce hallucination and jailbreaks into the Day 1 test set, and compare pass rates before and after applying the techniques to learn whether the problem "really went down."
- In the next block (tools and MCP), you will continue with the point that "another input the model receives," such as a tool result, must also be treated as untrusted data.

## Scenario Synthesis: Designing a Complete Prompt Kit

### Turning the Blocks So Far into a Design Checklist

| Block (day learned) | Question to check in this design |
|---|---|
| Basic skeleton (Day 2-1) | Are context, task, and output format separated? |
| System prompt and role (Day 2-2) | Are the role and constraints in the system prompt, not mixed with user input? |
| Examples and structure (Day 2-3) | Are there representative input-output examples, and are input sections divided by tags? |
| Reasoning and extended thinking (Day 2-4) | Does this task need step-by-step reasoning, or would it be an unnecessary cost? |
| Structured output (Day 2-5) | Is the output format enforced by a schema, and is there a retry path for when the format breaks? |
| Evaluation (Day 3-1) | Is there a test set mixing representative and edge cases, and is the grading method decided? |
| Reliability (Day 3-2) | Are the defense layers against hallucination and jailbreaks included in a way that fits the nature of this task? |

![A flow where a customer inquiry passes through a prompt kit made of a system prompt, examples, and an output format and is routed by label, with a person rechecking when confidence is low.](/diagrams/en/ccar-f-w3-d3-prompt-kit.svg)

### Applying the Checklist to a Scenario

**Situation**: You are building an internal customer-inquiry classification system. It must classify about 300 inquiries a day into four categories, "refund, shipping, technical support, other," and automatically route them to the responsible team.

**Constraints**:
1. The classification result must be exactly one of the four labels. If free-form text gets mixed in, the downstream system fails to parse it.
2. About 15% of inquiries are ambiguous and span several categories. In that case, pick the most likely label, but a low-confidence marker must come with it so a person can recheck.
3. The operations team collects misclassified cases every week and revises the prompt, so the design must allow comparison before and after a change.

| Checklist item | Choice applied in this scenario | Reason |
|---|---|---|
| Output format | Enforce a JSON schema with a `label` (one of 4) field and a `confidence` (low/medium/high) field | Satisfies constraint 1 (a parseable, fixed label) and constraint 2 (a confidence marker) at the same time |
| Examples | Include 1-2 ambiguous-inquiry examples to show the rule "if ambiguous, the most likely label + low confidence" | Fixes in the model how to handle the ambiguous 15% |
| Reasoning | Classification itself doesn't require step-by-step reasoning, so extended thinking is not used | Doesn't increase latency and cost unnecessarily |
| Evaluation set | Mix representative cases (clear inquiries) with edge cases (ambiguous inquiries, multiple languages, very short inquiries) | Makes constraint 3's "comparison before and after a change" possible |
| Reliability layers | Schema validation (format guarantee) alone is enough. This is an internal classification task with low hallucination and jailbreak risk, so elaborate defense layers are overkill | Stack only as much as the nature of the task needs (avoid over-engineering) |

> ⚠️ **Trap**: It is easy to assume that "the more reliability layers, the safer." For a low-risk task like internal classification, stacking every hallucination and jailbreak defense adds only cost and complexity and gains little. Match the layers to the task's risk level.

### Why Leave the "Why" in the Design Document

- A few weeks later the operations team may ask again, "Why did we add the confidence field?" If you leave the constraint from design time (15% of inquiries are ambiguous) in one line, you can prevent a change that removes that field by mistake.
- The design document has to travel with the evaluation set. If there is a design but no evaluation set, nobody can check whether things are "better than before" after the next person makes a change.

## A Taste of Claude Code: The Agentic Coding Loop

### The Difference Between a Code-Generation Tool and Agentic Coding

| Aspect | Tool that only generates code | Agentic coding tool |
|---|---|---|
| Understanding the codebase | The user must paste in the relevant code | The tool finds and reads files on its own |
| Running and verifying | The user copies the code and runs it | The tool runs commands and checks the results itself |
| Iteration | Gives one answer and ends | Looks at the results and decides its next action again on its own (the agent loop) |

- The definition from Day 1 (block D0), "an agent = an LLM that uses tools and runs a loop on its own," applies here unchanged. Claude Code is that definition carried straight into the domain of coding.

### Many Surfaces, the Same Way of Working

| Surface | Where you use it |
|---|---|
| Terminal | Give instructions as if talking directly on the command line |
| Inside an IDE | Work the same way inside the editor you already use |
| Web / desktop | Access it in a browser or as a separate app |

- Even when the surface differs, the way it operates is the same: "explore the code, make a plan, change it, and verify." Which surface to use is a matter of choosing by your working environment and preference.

### The Typical Flow: Explore → Plan → Implement → Verify

![A flow that repeats exploring the codebase, planning, implementing, and verifying, returning to implementation when verification turns up a problem](/diagrams/en/ccar-f-w3-explore-plan-implement-verify.svg)

| Stage | What it does |
|---|---|
| Explore | Finds and reads the files and structure related to the task |
| Plan | Lays out what to change and in what order |
| Implement | Actually writes or fixes the code |
| Verify | Runs tests or executes the result to confirm it works as intended |

- This flow doesn't run just once. If verification finds a problem, it goes back to the implementation stage and fixes it again. This is the same structure as the "observe, then rejudge" covered in Day 2-4 (the agent loop, F33, which you will learn later).

### The Concept of Shared Settings

- When several people use the same repository together, it is tedious to tell the tool the same rules over and over (which commands it may run, which files it must not touch).
- Claude Code has a structure that leaves these rules in the repository as **shared settings**, so that every user and session follows the same standard. The exact names and formats of the settings files are covered in depth in block D2 (F46 onward).

### A Codebase Is Larger Than the Context Window

- You cannot put an entire repository into the model at once, because there is an upper limit on how much fits in the context window (a concept from Day 1).
- That is why the exploration stage matters. It finds and reads **only the parts the task needs**, using the context window efficiently. This topic comes up again in block D5 (context management).

> ⚠️ **Trap**: Don't think that "Claude Code always reads the entire repository." Because of the context window limit, the default behavior is to read selectively, only the parts the task needs.

![A repository is bigger than the context window, so the explore step picks only the files the task needs](/diagrams/en/ccar-f-w3-d4-repo-vs-window.svg)

### The Map of What Comes Next

| Later days (overview) | What they cover |
|---|---|
| F46-F48, F57-F59 | Shared settings files, permissions and hooks, skills, team workflow design |
| F49-F50 | Subagents, non-interactive (headless) execution and CI |
| F38 (block D1, already covered) | The relationship between Claude Code and the Agent SDK |

## 📖 Glossary

- **Consistency**: The property of answering inputs of the same type with the same format and judgment criteria every time.
- **Grounding**: Having the model find evidence in the documents or materials it was given instead of making answers up.
- **Jailbreak**: An attempt to use user input to escape the role and constraints of the system prompt.
- **Prompt leakage**: An attempt to extract the contents of the system prompt.
- **Defense in depth**: A design approach that stacks several layers of defense instead of relying on a single technique.
- **Prompt kit**: A configuration designed for a single task that bundles a system prompt, examples, an output format, and an evaluation set.
- **Confidence**: The degree of belief the model expresses about its own judgment. Used to mark the point where a person should recheck on ambiguous inputs.
- **Design document**: A document recording the choices in a prompt design and the reasons for them. It must travel with the evaluation set so the effect of later changes can be compared.
- **Agentic coding**: A coding approach that doesn't stop at generating code but repeats file exploration, execution, and verification on its own.
- **Surface**: A different access environment from which the same tool can be used (terminal, IDE, web, desktop, and so on).
- **Shared settings**: Settings left in the repository so that every user and session follows the same rules.
- **Explore, plan, implement, verify**: The typical repeating flow of agentic coding.

## 📝 Practice Questions

**Question 1.** What is the most common cause of wobbling output consistency?

A) The token price changed  
B) The model runs on a different server each time  
C) The user wrote the question too briefly  
D) The instructions are vague, leaving room to be interpreted differently each time  

**Answer: D**  
Explanation: The most common cause of wobbling output consistency is that the instructions themselves are vague, leaving the model room to interpret them differently each time. Specifying the format and judgment criteria explicitly and showing examples reduces the variation in interpretation.

---

**Question 2.** Which is the most appropriate technique for reducing hallucination?

A) Apply results directly to production without a test set  
B) Write the prompt as short as possible  
C) Supply source documents and allow the model to say it doesn't know when there is no evidence  
D) Always instruct it to answer in confident sentences  

**Answer: C**  
Explanation: Supplying source documents so the model finds answers in them instead of making them up, and allowing it to say it doesn't know when there is no evidence, is the standard way to reduce hallucination. Forcing confident answers actually encourages hallucination.

---

**Question 3.** Which most accurately describes the difference between prompt leakage and a jailbreak?

A) They are exactly the same attack under different names  
B) Prompt leakage is an attempt to extract the contents of the system prompt, while a jailbreak is an attempt to escape the system prompt's constraints  
C) A jailbreak is a bug in the model itself, and prompt leakage is a network attack  
D) Both occur regardless of user input  

**Answer: B**  
Explanation: Prompt leakage is an attempt to find out the contents of the system prompt itself, while a jailbreak is an attempt to use user input to escape the role and constraints the system prompt set. They are two different kinds of attempts.

---

**Question 4.** Which is the best approach to securing reliability?

A) Hallucination and jailbreaks can be eliminated completely, so once blocked, never check again  
B) Pick the single strongest technique and apply it intensively  
C) Stack several layers, such as input checking, system prompt, grounding, and output validation, and confirm the effect with the test set  
D) Trust all user input and skip separate checks  

**Answer: C**  
Explanation: No single technique is complete, so you need a design that stacks several layers of defense, and you must confirm its effect by measuring pass rates on the test set, not by feel. Relying on a single technique, or finishing after blocking something once, is risky.

---

**Question 5.** You are building an internal customer-inquiry classification system. It must classify about 300 inquiries a day into four categories, "refund, shipping, technical support, other," and automatically route them to the responsible team.

Constraints:
1. The classification result must be exactly one of the four labels, and if free-form text gets mixed in, the downstream system fails to parse it.
2. About 15% of inquiries are ambiguous and span several categories. In that case, pick the most likely label, but a low-confidence marker must come with it so a person can recheck.
3. The operations team collects misclassified cases every week and revises the prompt, so the design must allow comparison before and after a change.

Which design best satisfies all three constraints?

A) Have the model describe its classification reasoning freely, and have a person read each one and sort out the label  
B) Enforce a JSON schema with a `label` (one of 4) field and a `confidence` field, and compare before and after changes with an evaluation set mixing representative and edge cases  
C) Have the model output only the one label it seems most confident about, and omit the confidence marker  
D) Write a new prompt for handling the categories every week and discard the previous version  

**Answer: B**  
Explanation: Free-form description (A) violates constraint 1 (a parseable, fixed label). Omitting confidence (C) violates constraint 2 (a recheck marker for ambiguous cases). Discarding the previous version (D) makes constraint 3 (comparison before and after a change) impossible. Only B, which enforces the label with a schema, includes a confidence field, and compares before and after changes with an evaluation set, satisfies all three constraints.

---

**Question 6.** What is the most essential difference between a tool that only generates code and an agentic coding tool?

A) The agentic coding tool reads files directly, runs commands and checks the results, and repeatedly decides its next action on its own  
B) The tool that only generates code is always more accurate  
C) The agentic coding tool produces longer code  
D) The only difference between the two is the programming language they use  

**Answer: A**  
Explanation: An agentic coding tool doesn't end at producing code. It repeats a loop in which it explores files directly, runs commands, observes the results, and then decides its next action on its own. This is the essential difference from a simple code-generation tool.

---

**Question 7.** Which best describes the fact that Claude Code is used on several surfaces such as the terminal, IDE, web, and desktop?

A) You must learn a completely different kind of tool for each surface  
B) The surfaces differ only in the access environment, and the way it works (explore, plan, implement, verify) is the same  
C) It really works only in the terminal, and the rest are for show  
D) The coding principles themselves differ depending on the surface  

**Answer: B**  
Explanation: A surface is only a difference in which environment you access it from. The way it operates, exploring the code, making a plan, changing it, and verifying, is the same regardless of the surface.

---

**Question 8.** What is the best reason Claude Code explores and reads only the parts it needs instead of putting the entire repository into the model at once?

A) To hide files for security reasons  
B) The feature to read the entire repository does not exist yet  
C) To skip the verification stage  
D) There is an upper limit on the number of tokens that fit in the context window  

**Answer: D**  
Explanation: The context window has an upper limit on how many tokens fit at once. Since the entire repository cannot always be put in, the default behavior is to explore and read selectively, only the parts the task needs.

---

**Question 9.** When several people use Claude Code in the same repository, which concept is needed so they don't have to explain the same rules over and over?

A) Skipping the verification stage to speed things up  
B) Writing a longer system prompt from scratch every time  
C) Shared settings: leave the rules in the repository so that every user and session follows the same standard  
D) Installing a completely different version of the tool for each user  

**Answer: C**  
Explanation: If shared settings are left in the repository, every user and session automatically follows the same rules (the commands that may be run, the files that must not be touched, and so on), so there is no need to explain them repeatedly. The specific settings format is covered in the later block D2.
