# Day 5 - Model Version Management and Migration

## 📌 Key Takeaways

- Over time, models receive **deprecation** notices, and eventually you must move to a new version.
- If you **pin the model ID** (so it does not automatically follow "latest"), you control when and what changes.
- Migration is not "change it and done" - it includes **regression evaluation** (re-running your existing evaluation set against the new model).
- Put deprecation schedules on the operations calendar, and identify the list of affected services in advance.
- The model selection you learned this week (Day 2-4) and version management (today) are a pair - design from the first choice on the assumption that "it will change."

## From Deprecation to Completed Transition

![Five steps in order: confirm the notice, identify the impact scope, run regression evaluation, switch over, and re-verify](/diagrams/en/ccar-p-w2-deprecation-migration.svg)

| Step | What you do | What becomes easier if done in advance |
|---|---|---|
| Confirm the notice | Check the deprecation schedule and replacement model announcement | Linking the announcement channel to the operations calendar keeps you from missing it |
| Identify the impact scope | Find which services and environments use that model ID | If you gather model IDs in one configuration file, one search finds them |
| Regression evaluation | Re-run the existing evaluation set (see Foundations F12) against the new model to check the quality difference | If you built the evaluation set beforehand, this step is possible right away |
| Switch over | Change the model ID and deploy | A staged rollout (only part of the traffic first) reduces risk |
| Re-verify | Observe operating metrics (quality, latency, cost) after the switch | You need baseline numbers from before the switch to judge "did it get worse" |

## Model ID Pinning Policy

- A setting that automatically follows the "latest version" is convenient, but it risks behavior changing without notice.
- If you **pin the model ID of a specific version**:
  - The team decides for itself when it changes.
  - Changes that have not passed regression evaluation cannot enter production.
- However, a pinned version also eventually gets a deprecation schedule, so **pinned does not mean never changed**; it means **the team controls when it changes**.

> ⚠️ **Trap**: If you pin the model ID and miss the deprecation notice, the service suddenly stops on the announced end date. A pinning policy must always go together with "a procedure for checking notices."

## Problems When Regression Evaluation Is Skipped

- If you rush to change only the model because of a deprecation and skip regression evaluation, you discover the quality drop only after the switch.
- Regression evaluation can directly reuse the evaluation set covered in Foundations (representative and edge cases) - if you built the evaluation set beforehand, migration cost drops significantly.

## 🧪 Hands-on

- For one hypothetical scenario (for example, the "document search assistant" used in Day 2-2), write a comparison table of two hosting alternatives (self-run vs. managed) - with columns for control, operational burden, and fitting situations.
- Pick three candidate models from the official model overview and pricing pages, transfer their context window and pricing units into a comparison table, and write down the **date you checked** alongside.
- What you need: a browser and a spreadsheet. No secrets or payment information are needed.

## 📖 Glossary

- **Deprecation** : An official notice that a specific model version will stop being offered after a set period.
- **Model ID pinning** : A policy of not automatically following "latest" and instead specifying the identifier of a specific version.
- **Regression evaluation** : The procedure of re-running an existing evaluation set against a new model or new version to check the quality difference.
- **Baseline** : The quality, latency, and cost figures from before the switch. They serve as the comparison reference after the switch.
- **Staged rollout** : A method that reduces risk by switching part of the traffic first instead of changing all traffic at once.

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
