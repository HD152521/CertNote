# Day 4 - Model Versions, Prompt Assets, and Context and Caching Strategy

## 📌 Key Takeaways

**Model Version Management and Migration**

- Over time, models receive **deprecation** notices, and eventually you must move to a new version.
- If you **pin the model ID** (so it does not automatically follow "latest"), you control when and what changes.
- Migration is not "change it and done" - it includes **regression evaluation** (re-running your existing evaluation set against the new model).
- Put deprecation schedules on the operations calendar, and identify the list of affected services in advance.
- The model selection you learned this week (Day 2-4) and version management (today) are a pair - design from the first choice on the assumption that "it will change."

**Prompt Asset Management and Version Control**

- System prompts, examples, and tool descriptions are **assets just like code** - keep them in a repository, version them, and compare before and after each change with evaluations.
- If you change a prompt and deploy without evaluation, you can miss a **regression**, where some cases improve while other cases get worse.
- An organization that uses several kinds and versions of models must document **per-model prompt differences** - wording tuned for one model can behave differently on another.
- From the perspective of prompt leakage and injection, the version control rules must include "which parts of this prompt must never be exposed externally."
- The core of this day is to take the evaluation set concept from F12 (Start with evaluations) as is and make "prompt change = re-run the evaluation" an operating rule.

**Designing Context Window and Caching Strategy**

- The starting point of the design is to split the context that goes into every request into a **fixed part** (system prompt, tool definitions) and a **variable part** (conversation history, search results).
- If you place the fixed part at the **front** of the request, the span that prompt caching can reuse gets longer - this day applies the cache prefix concept from F27 "intentionally, from the design stage."
- Which of compaction, editing, or memory to use depends on **scale variables** such as the number of users and session length - a mechanism that is excessive for small sessions can be essential at large scale.
- **Check specific numbers** such as cache expiry time and cost multipliers **in the official documentation each time** - if you pin changing values in your notes, they quickly go stale.
- Decide in advance which signs of context waste and degradation (lower response quality, needlessly long history) to monitor, so you can notice problems during operation.

## Model Version Management and Migration

### From Deprecation to Completed Transition

![Five steps in order: confirm the notice, identify the impact scope, run regression evaluation, switch over, and re-verify](/diagrams/en/ccar-p-w2-deprecation-migration.svg)

| Step | What you do | What becomes easier if done in advance |
|---|---|---|
| Confirm the notice | Check the deprecation schedule and replacement model announcement | Linking the announcement channel to the operations calendar keeps you from missing it |
| Identify the impact scope | Find which services and environments use that model ID | If you gather model IDs in one configuration file, one search finds them |
| Regression evaluation | Re-run the existing evaluation set (see Foundations F12) against the new model to check the quality difference | If you built the evaluation set beforehand, this step is possible right away |
| Switch over | Change the model ID and deploy | A staged rollout (only part of the traffic first) reduces risk |
| Re-verify | Observe operating metrics (quality, latency, cost) after the switch | You need baseline numbers from before the switch to judge "did it get worse" |

### Model ID Pinning Policy

- A setting that automatically follows the "latest version" is convenient, but it risks behavior changing without notice.
- If you **pin the model ID of a specific version**:
  - The team decides for itself when it changes.
  - Changes that have not passed regression evaluation cannot enter production.
- However, a pinned version also eventually gets a deprecation schedule, so **pinned does not mean never changed**; it means **the team controls when it changes**.

> ⚠️ **Trap**: If you pin the model ID and miss the deprecation notice, the service suddenly stops on the announced end date. A pinning policy must always go together with "a procedure for checking notices."

### Problems When Regression Evaluation Is Skipped

- If you rush to change only the model because of a deprecation and skip regression evaluation, you discover the quality drop only after the switch.
- Regression evaluation can directly reuse the evaluation set covered in Foundations (representative and edge cases) - if you built the evaluation set beforehand, migration cost drops significantly.

### 🧪 Hands-on

- For one hypothetical scenario (for example, the "document search assistant" used in Day 2-2), write a comparison table of two hosting alternatives (self-run vs. managed) - with columns for control, operational burden, and fitting situations.
- Pick three candidate models from the official model overview and pricing pages, transfer their context window and pricing units into a comparison table, and write down the **date you checked** alongside.
- What you need: a browser and a spreadsheet. No secrets or payment information are needed.

## Prompt Asset Management and Version Control

### Why Treat Prompts Like Code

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

### Re-running Evaluation on Change

- Reuse the evaluation set built in F12 (representative cases + edge cases) as the **regression test** for prompt assets.
- Every time you change a prompt, follow this order.
  1. Run the evaluation set with the pre-change version and record the baseline score.
  2. Run the same evaluation set with the post-change version.
  3. If any case's score dropped, a person judges whether it is an intended trade-off or an unintended regression.
- The evaluation set itself is also an asset - when you discover a new failure case, add it to the evaluation set so that from the next change it is caught automatically.

### Documenting Per-Model Prompt Differences

- Even the same prompt can behave differently when the model family or version changes - some models follow longer instructions well, while others may need more examples.
- Each time you change or add a model, document the following.
  - Which prompts are specific to which models (shared vs. per-model branches).
  - The list of prompts that need re-evaluation when the model changes.
  - Why a branch was created (a problem that appeared only on a particular model, etc.).
- Without this document, it takes a long time to find the cause of "we upgraded the model, so why did only this feature go wrong?"

### Handling Rules from the Perspective of Prompt Leakage and Injection

- If you put sensitive information (the full text of internal policies, unreleased pricing logic, etc.) directly into a system prompt, it risks being exposed through prompt leakage.
- Include the following in the version control rules.
  - Specify the categories of information that cannot go into a system prompt (credentials, unreleased business information, etc.).
  - When reviewing a prompt change, put "does this change create a new leakage path?" on the checklist.
  - Separate sections so that external input (user messages, tool results) is not interpreted as instructions in the prompt (see F08).

## Designing Context Window and Caching Strategy

### Splitting the Fixed and Variable Parts

| Category | Examples | Caching perspective |
|---|---|---|
| Fixed part | System prompt, tool definitions, frequently reused background knowledge | Rarely changes between requests, so it favors cache hits |
| Variable part | Conversation history, recent search results, per-user data | Differs per request, so it easily breaks cache hits |

- The design principle is simple - place the **fixed part first and the variable part after**. This applies the cache prefix concept from F27 directly.
- The more tool definitions a system has (see F19), the larger the share of the fixed part, and the greater the effect of the caching design.

![The request context is split into a fixed part (cacheable) and a variable part (breaks the cache), placed front and back](/diagrams/en/ccar-p-w3-context-budget.svg)

### Choosing Compaction, Editing, or Memory by Scale

- Build criteria for choosing among the three means learned in F28 (Context editing and compaction) and F29 (Agent memory) using **scale variables**.

| Scale signal | Direction it points to |
|---|---|
| Sessions are short and users are few | It can finish within the context window with no mechanism at all |
| Sessions are long and tool results accumulate | **Editing**, which clears old tool results, may be the right first choice |
| Sessions are very long and summarization is needed | **Compaction**, which summarizes the history, becomes necessary - but also consider the summary loss risk learned in F28 |
| You must keep using information that goes beyond the session (user preferences, etc.) | **Memory**, which stores outside the context window, is the right direction |

![Short sessions need nothing; piled-up tool results call for editing, very long sessions for compaction, and cross-session information for memory](/diagrams/en/ccar-p-w3-d2-scale-signals.svg)

> ⚠️ **Trap**: There is no ranking such as "compaction is a more advanced technique than memory." Compaction reduces information inside the current session, while memory preserves information beyond the session, so they solve different problems.

### Treat Numbers as a Procedure of Checking the Documentation

- Numbers such as how long a cache lasts and how much cache write and read costs differ are often adjusted in the official pricing and caching documentation.
- In the design document, do not hard-code specific numbers; write down the following procedure.
  1. At design time, check the current values in the official documentation and record the date.
  2. Assign an owner to re-check the affected design (cache placement, cost estimates) when those values change.
  3. Always write alongside cost estimates the premise that they are "based on the values currently checked."

### Monitoring Signs of Context Waste and Degradation

- As context grows longer, quality, cost, and latency can all get worse together (see F25). Decide in advance to monitor the following signs during operation.

| Sign | What to suspect |
|---|---|
| Average input token count keeps growing | The history may not be cleaned up and keeps accumulating |
| Response quality for the same question drops as the session gets longer | It may be a sign of context pollution or degradation |
| Cache hit rate comes out low | The placement of fixed and variable parts may be operating differently from the design |

## 📖 Glossary

- **Deprecation** : An official notice that a specific model version will stop being offered after a set period.
- **Model ID pinning** : A policy of not automatically following "latest" and instead specifying the identifier of a specific version.
- **Regression evaluation** : The procedure of re-running an existing evaluation set against a new model or new version to check the quality difference.
- **Baseline** : The quality, latency, and cost figures from before the switch. They serve as the comparison reference after the switch.
- **Staged rollout** : A method that reduces risk by switching part of the traffic first instead of changing all traffic at once.
- **Prompt asset** : The whole set of model behavior configuration values that are subject to version control, review, and evaluation, such as system prompts, examples, and tool descriptions.
- **Regression (prompt change)** : The phenomenon where, after changing a prompt, output quality on some cases unintentionally gets worse.
- **Per-model prompt branch** : Writing prompts for the same purpose differently by model family and version.
- **Prompt leakage** : The phenomenon where the contents of a system prompt are exposed to the user as is.
- **Evaluation set reuse** : Continuing to use the evaluation set built during feature development as the regression test for every later prompt change.
- **Cache prefix** : The span of context, placed at the front of the request and reused across many requests, that rarely changes.
- **Context pollution** : A state where accumulated history and error information badly affect later response quality.
- **Context degradation** : The phenomenon where response quality, cost, and latency all get worse as context grows longer.
- **Scale variable** : A value such as the number of users or session length that serves as the criterion when judging which of compaction, editing, or memory to use.
- **Cache hit rate** : The share of all requests that actually reused a cached span.

## 📝 Practice Questions

**Question 1.** What is the main reason to pin the model ID to a specific version instead of "automatically tracking the latest version"?

A) Because pinning means you do not need to receive deprecation notices  
B) Because cost always gets cheaper  
C) So the team controls when the model changes and prevents changes from entering without regression evaluation  
D) Because pinning the model ID has no effect on performance at all  

**Answer: C**  
Explanation: Automatic tracking risks behavior changing without notice. Pinning the version lets the team control the switch timing and whether regression evaluation happens. However, even when pinned, you must keep checking deprecation notices.

---

**Question 2.** What problem most commonly occurs when you rush to change the model because of a deprecation and skip regression evaluation?

A) You discover the quality drop only after the switch  
B) The evaluation set is created anew automatically  
C) Identifying the impact scope becomes unnecessary  
D) Cost always goes down  

**Answer: A**  
Explanation: Regression evaluation is the procedure for checking the quality difference before and after the switch in advance. If you skip it, you discover problems only after they have entered production.

---

**Question 3.** Which is the most appropriate condition that makes the "identify the impact scope" step of migration easier?

A) The deprecation notice was never checked  
B) Model IDs are managed together in one place (a configuration file, etc.)  
C) No regression evaluation set was ever built  
D) Model IDs are scattered across several configuration files  

**Answer: B**  
Explanation: When model IDs are scattered in many places, it is hard to find which services use that model. If you gather them in one place, one search identifies the impact scope.

---

**Question 4.** Which is the most appropriate procedure for deploying a prompt change safely?

A) A prompt is short text, so deploy it right away without evaluation  
B) Compare before and after the change with the same evaluation set, confirm there is no regression, and then deploy  
C) Evaluate only when building new features, and do not apply it to edits of existing prompts  
D) Re-run the evaluation only when changing the model, and skip it when changing only the prompt  

**Answer: B**  
Explanation: A prompt is also a configuration value that determines model behavior, so you need a procedure that compares before and after the change with the same evaluation set to check for regression. If you skip evaluation, you can miss a quality drop on some cases.

---

**Question 5.** When an organization uses several model families and versions together, what should it do in prompt asset management?

A) Force the exact same prompt onto every model  
B) Ignore per-model differences and write only for the latest model  
C) Never edit prompts even when the model changes  
D) Document the per-model prompt differences and the list that needs re-evaluation when a model changes  

**Answer: D**  
Explanation: The same prompt can behave differently by model family and version, so documenting the per-model differences and the re-evaluation list makes root-cause analysis and maintenance easier.

---

**Question 6.** From the perspective of prompt leakage and injection, which rule should be followed when writing a system prompt?

A) Changing prompts often without review has nothing to do with leakage risk  
B) Include the full text of internal policies or unreleased business information so the model answers more accurately  
C) Merge user messages and the system prompt into one without distinction and pass them along  
D) Explicitly exclude categories of sensitive information, and separate sections so external input is not interpreted as instructions  

**Answer: D**  
Explanation: Sensitive information must be excluded from the system prompt, and external input and instructions must be separated into sections to reduce leakage and injection risk. Putting sensitive information in as is, or mixing input with instructions, raises the risk.

---

**Question 7.** Which context placement is most appropriate for raising the prompt caching hit rate?

A) Put the conversation history at the very front and the system prompt at the very end  
B) Put the rarely changing fixed part (system prompt, tool definitions) first and the frequently changing variable part after  
C) Randomly change the context order for every request  
D) Caching always works the same regardless of placement order  

**Answer: B**  
Explanation: A cache prefix reuses the unchanging span at the front of the request. You must put the fixed part first and the variable part after so that a longer span becomes a cache hit target.

---

**Question 8.** When a session becomes very long and the conversation history strains the context window, which choice requires also considering the summary loss risk?

A) Compaction (summarizing the history)  
B) Taking no action  
C) Editing (deleting old tool results)  
D) Memory (storing outside the context window)  

**Answer: A**  
Explanation: Compaction shortens the history by summarizing it, but it risks losing detail in the summarizing process. Editing is mainly deletion, so summary loss is not its issue, and memory is used to preserve information beyond the session.

---

**Question 9.** What is the correct way to reflect frequently changing numbers, such as cache expiry time or cost multipliers, in a design document?

A) Pin a value you researched once as a permanent fixed value in the document  
B) Write the value checked in the official documentation at design time together with the date checked, and assign an owner to re-check it when the value changes  
C) Assume numbers can always be predicted exactly rather than estimated  
D) Numbers are not important, so do not mention them at all  

**Answer: B**  
Explanation: Frequently changing numbers should be handled as a procedure that records them with the date checked and assigns someone responsible for re-checking on change. If you pin them as fixed values they quickly go stale, and if you do not mention them, the basis of cost estimates disappears.
