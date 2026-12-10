# Day 1 - Evaluation First: Success Criteria, Test Sets, and Regression on Model Changes

## 📌 Key Takeaways

- Judge a prompt by **measurable success criteria**, not by a feeling that it "looks good."
- Build the test set from a mix of **representative cases** (ordinary inputs) and **edge cases** (boundary and exceptional inputs).
- There are three grading methods: **code-based, model-based, and human grading**. They differ in speed, cost, and accuracy.
- Whenever you change a prompt, even slightly, compare before and after on the **same test set** to catch regressions.
- Use the same framework when you change model versions. Treat a deprecation notice as a deadline on your operations calendar: "by when must we have switched?"

## "Looks good" Cannot Be a Criterion

- If you judge a prompt edit only by the feeling that "this answer is better," you won't notice when the very next input produces a completely different result.
- You have to turn that feeling into a measurable criterion.

| Feeling-based criterion | Measurable criterion |
|---|---|
| "The summary reads naturally" | How many of the N key items in the source appear in the summary |
| "It follows the format well" | The rate at which output passes the specified JSON schema |
| "The answers seem accurate" | The match rate against an answer set |
| "It rarely refuses" | The rate of unnecessary refusals on legitimate requests |

- Deciding the success criteria first also decides "which inputs to test with." If you build the test set before the criteria, the numbers pile up without anyone knowing what is being measured.

## Building a Test Set: Representative Cases + Edge Cases

| Type | Meaning | Examples |
|---|---|---|
| Representative cases | Ordinary inputs that arrive most often in practice | An inquiry email of typical length and format |
| Edge cases | Inputs at the boundaries or in exceptional situations | A very short input, an input mixing several languages, a deliberately ambiguous input |

- If you collect only representative cases, you pass in normal conditions and then stumble on rare inputs in production.
- If you collect only edge cases, you never see the real quality on ordinary inputs.
- Mixing the two lets you see both "it works in the usual case" and "how it breaks in exceptional situations."

## Three Grading Methods

| Method | What it does | Speed / cost | Best suited for |
|---|---|---|---|
| Code-based | Grades by rules, such as regular expressions, schema validation, or exact-answer string matching | Fast and cheap | Tasks whose answers have a clear format or value |
| Model-based | Has another model call judge "does this answer meet the criteria?" | Slower and more expensive than code-based | Tasks like free-form writing, where a correct answer can take many forms |
| Human grading | A person reads and judges directly | Slowest and most expensive | When the criteria themselves are ambiguous, or when validating the reliability of the other two methods |

> ⚠️ **Trap**: When using model-based grading, it is easy to forget that the grading model can be wrong too. Spot-check the grading model's judgments with human grading from time to time.

- Mixing all three is common. For example, code-based grading filters out format failures first, and only the cases that pass are graded for content by a model.

![Code-based grading filters the format first, only what passes gets model-based grading, and the model grader is spot-checked by humans](/diagrams/en/ccar-f-w3-d1-grader-ladder.svg)

## Catching Regressions: Same Set, Before and After the Change

- A "regression" means that fixing one part breaks another part that used to work.
- Every time you change a prompt, rerun the same test set and compare against the score from before the change. That is how you catch the regression right away.

![A loop where the test set is run twice, before and after a change, and the scores are compared; if any item dropped, the change is reverted or reworked](/diagrams/en/ccar-f-w3-eval-regression-loop.svg)

- Even if the average score went up, a drop in one particular edge case can hide behind it. Don't look only at the average; compare **item by item** so you don't miss the regression.

## Use the Same Framework When the Model Changes

- Changing the model version is treated exactly like changing the prompt: compare before and after on the same test set.
- Models have deprecation schedules. When a notice comes out, put "by when the migration testing must be finished" on your operations calendar.

| Model version migration checklist | What to confirm |
|---|---|
| Rerun the test set | Does the new version score no lower than the old version on the existing set? |
| Output format changes | Have formats such as structured output or refusal wording changed subtly? |
| Cost and latency changes | Do the per-token price and response speed fit the operating budget and SLA? |
| Migration deadline | Will the migration be finished before the last supported date in the deprecation notice? |

- If you pin the model ID, it never silently changes to a different version, but in exchange you have to track the deprecation schedule yourself.

## 📖 Glossary

- **Success criteria**: A definition of "a good result" as a measurable metric rather than a feeling.
- **Test set**: A collection of inputs (and expected outputs, if needed) gathered to measure the success criteria.
- **Representative cases**: Ordinary inputs that arrive most often in practice.
- **Edge cases**: Inputs that capture boundary or exceptional situations.
- **Regression**: A change that makes something that used to work well go bad again.
- **Model-based grading**: A grading method that uses another model call to judge whether an output meets the criteria.
- **Deprecation**: A notice that support for a particular model version will end at a set point in time.

## 📝 Practice Questions

**Question 1.** Which is the best example of turning the criterion "the summary reads naturally" into a measurable form?

A) Assume that the shorter the summary, the more natural it is  
B) Ask the model again, "Is it natural?"  
C) Measure numerically the share of the source's key items that appear in the summary  
D) Show it to more people and decide by majority vote  

**Answer: C**  
Explanation: To turn the feeling of "natural" into a number, you need a measurable metric, such as how many of the source's key items appear in the summary. Majority vote or length alone cannot measure how faithful the content is.

---

**Question 2.** Which is the best description of the problem that arises when the test set contains only representative cases?

A) You miss that the prompt passes normally but breaks on rarely arriving boundary or exceptional inputs  
B) Grading costs grow too large  
C) The model version can no longer be changed  
D) Test runs become slower  

**Answer: A**  
Explanation: Representative cases alone only confirm quality in ordinary situations. Without mixing in edge cases, you cannot discover at the testing stage that quality collapses on rare inputs.

---

**Question 3.** Which method is best for grading whether output passes a JSON schema that has a definite right answer?

A) Human grading  
B) Model-based grading  
C) Code-based grading  
D) None of the three methods can be applied  

**Answer: C**  
Explanation: For items that rules can judge clearly, such as passing a schema, code-based grading is the fastest, cheapest, and most accurate. Model-based and human grading are better suited to free-form evaluations where a correct answer can take many forms.

---

**Question 4.** What is the right first check when switching to a new model version?

A) Apply it to production right away and roll back if a problem appears  
B) Rerun the existing test set on the new version and compare the scores with the old version  
C) Trust only the performance figures in the official announcement, without testing  
D) Do no checking until a deprecation notice arrives  

**Answer: B**  
Explanation: A model version migration should be handled the same way as a prompt change. Comparing before and after scores on the existing test set catches regressions right away, and announced figures alone cannot tell you the real quality on your own task.
