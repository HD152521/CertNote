# Day 1 - Prompt Asset Management and Version Control

## 📌 Key Takeaways

- System prompts, examples, and tool descriptions are **assets just like code** - keep them in a repository, version them, and compare before and after each change with evaluations.
- If you change a prompt and deploy without evaluation, you can miss a **regression**, where some cases improve while other cases get worse.
- An organization that uses several kinds and versions of models must document **per-model prompt differences** - wording tuned for one model can behave differently on another.
- From the perspective of prompt leakage and injection, the version control rules must include "which parts of this prompt must never be exposed externally."
- The core of this day is to take the evaluation set concept from F12 (Start with evaluations) as is and make "prompt change = re-run the evaluation" an operating rule.

## Why Treat Prompts Like Code

- A prompt looks like a short string, but in practice it is a **configuration value** that determines model behavior. Just as you do not edit code carelessly, you must not edit prompts carelessly.
- Treating them as assets just like code means, concretely, the following.

| How you treat it | What you concretely do |
|---|---|
| Keep it in a repository | Manage prompts, examples, and tool descriptions in a code repository (or a dedicated one) and keep a change history |
| Assign versions | Track which version is in use in production and whether you can roll back to the previous version |
| Go through review | Like code review, a person reviews prompt changes too - especially safety and policy wording |
| Run evaluations | Compare before and after the change with the same evaluation set to confirm there is no regression |

![The pipeline a prompt change goes through, from repository commit to passing evaluation](/diagrams/en/ccar-p-w3-prompt-versioning.svg)

> ⚠️ **Trap**: The thought "changing one line of a prompt is trivial, so I can deploy it without evaluation" is the most common cause of incidents. A one-line change breaking the output format of other cases really does happen often.

## Re-running Evaluation on Change

- Reuse the evaluation set built in F12 (representative cases + edge cases) as the **regression test** for prompt assets.
- Every time you change a prompt, follow this order.
  1. Run the evaluation set with the pre-change version and record the baseline score.
  2. Run the same evaluation set with the post-change version.
  3. If any case's score dropped, a person judges whether it is an intended trade-off or an unintended regression.
- The evaluation set itself is also an asset - when you discover a new failure case, add it to the evaluation set so that from the next change it is caught automatically.

## Documenting Per-Model Prompt Differences

- Even the same prompt can behave differently when the model family or version changes - some models follow longer instructions well, while others may need more examples.
- Each time you change or add a model, document the following.
  - Which prompts are specific to which models (shared vs. per-model branches).
  - The list of prompts that need re-evaluation when the model changes.
  - Why a branch was created (a problem that appeared only on a particular model, etc.).
- Without this document, it takes a long time to find the cause of "we upgraded the model, so why did only this feature go wrong?"

## Handling Rules from the Perspective of Prompt Leakage and Injection

- If you put sensitive information (the full text of internal policies, unreleased pricing logic, etc.) directly into a system prompt, it risks being exposed through prompt leakage.
- Include the following in the version control rules.
  - Specify the categories of information that cannot go into a system prompt (credentials, unreleased business information, etc.).
  - When reviewing a prompt change, put "does this change create a new leakage path?" on the checklist.
  - Separate sections so that external input (user messages, tool results) is not interpreted as instructions in the prompt (see F08).

## 📖 Glossary

- **Prompt asset** : The whole set of model behavior configuration values that are subject to version control, review, and evaluation, such as system prompts, examples, and tool descriptions.
- **Regression (prompt change)** : The phenomenon where, after changing a prompt, output quality on some cases unintentionally gets worse.
- **Per-model prompt branch** : Writing prompts for the same purpose differently by model family and version.
- **Prompt leakage** : The phenomenon where the contents of a system prompt are exposed to the user as is.
- **Evaluation set reuse** : Continuing to use the evaluation set built during feature development as the regression test for every later prompt change.

## 📝 Practice Questions

**Question 1.** Which is the most appropriate procedure for deploying a prompt change safely?

A) A prompt is short text, so deploy it right away without evaluation  
B) Compare before and after the change with the same evaluation set, confirm there is no regression, and then deploy  
C) Evaluate only when building new features, and do not apply it to edits of existing prompts  
D) Re-run the evaluation only when changing the model, and skip it when changing only the prompt  

**Answer: B**  
Explanation: A prompt is also a configuration value that determines model behavior, so you need a procedure that compares before and after the change with the same evaluation set to check for regression. If you skip evaluation, you can miss a quality drop on some cases.

---

**Question 2.** When an organization uses several model families and versions together, what should it do in prompt asset management?

A) Force the exact same prompt onto every model  
B) Document the per-model prompt differences and the list that needs re-evaluation when a model changes  
C) Ignore per-model differences and write only for the latest model  
D) Never edit prompts even when the model changes  

**Answer: B**  
Explanation: The same prompt can behave differently by model family and version, so documenting the per-model differences and the re-evaluation list makes root-cause analysis and maintenance easier.

---

**Question 3.** From the perspective of prompt leakage and injection, which rule should be followed when writing a system prompt?

A) Include the full text of internal policies or unreleased business information so the model answers more accurately  
B) Explicitly exclude categories of sensitive information, and separate sections so external input is not interpreted as instructions  
C) Merge user messages and the system prompt into one without distinction and pass them along  
D) Changing prompts often without review has nothing to do with leakage risk  

**Answer: B**  
Explanation: Sensitive information must be excluded from the system prompt, and external input and instructions must be separated into sections to reduce leakage and injection risk. Putting sensitive information in as is, or mixing input with instructions, raises the risk.
