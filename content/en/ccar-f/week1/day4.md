# Day 4 - Reasoning, Structured Output, and Evaluation First

## 📌 Key Takeaways

**Making the Model Think: Reasoning and Extended Thinking**

- Even the instruction "think step by step, then answer" alone can raise the accuracy on complex problems — this is **reasoning elicitation**.
- **Extended thinking** is a feature that has the model reason at greater length in a separate **thinking block** before giving its answer.
- Extended thinking helps with multi-step reasoning and complex judgments, but for simple lookups or short responses it can only add cost and latency.
- You control the amount of tokens to spend on thinking with the **thinking budget**; the larger the budget, the deeper the model weighs things, but cost and latency grow along with it.
- Handle the thinking block separately from the final answer — showing the reasoning process itself to the user as if it were the final conclusion can cause confusion.

**Structured Output**

- When you need output in a fixed format such as JSON, using a feature that **enforces the format with a schema** is more stable than instructing in words "please match this format."
- **A format guarantee and a content guarantee are different problems** — a schema guarantees only that "the fields come out in the right shape"; whether the values are factually correct must be checked separately.
- In case the format breaks, always put **validation and retry** logic on the app side, not in the model.
- Instructing in words only, showing the format through examples, and enforcing it with a schema differ in stability.
- There are also ways to receive structured output in the Agent SDK and elsewhere, and the basic principle (format guarantee vs content guarantee) is the same as when calling the API directly.

**Evaluation First: Success Criteria, Test Sets, and Regression on Model Changes**

- Judge a prompt by **measurable success criteria**, not by a feeling that it "looks good."
- Build the test set from a mix of **representative cases** (ordinary inputs) and **edge cases** (boundary and exceptional inputs).
- There are three grading methods: **code-based, model-based, and human grading**. They differ in speed, cost, and accuracy.
- Whenever you change a prompt, even slightly, compare before and after on the **same test set** to catch regressions.
- Use the same framework when you change model versions. Treat a deprecation notice as a deadline on your operations calendar: "by when must we have switched?"

## Making the Model Think: Reasoning and Extended Thinking

### The Simplest Way to Elicit Reasoning

- Instructions like "think step by step" or "lay out the grounds before the conclusion" alone raise accuracy on complex calculation and logic problems.
- This is not a separate feature but an **instruction inside the prompt** — it merely prompts the model to spell out its intermediate reasoning inside the response.
- For a simple lookup or a question that needs only a one-line answer, such an instruction can only add needless verbosity.

### What Extended Thinking Is

![A normal response goes straight from question to answer, while extended thinking inserts in the middle a thinking block that reasons within the thinking budget](/diagrams/en/ccar-f-w2-thinking-budget.svg)

| Aspect | Normal response | Extended thinking |
|---|---|---|
| Flow | Question → answer | Question → thinking block (reasoning) → answer |
| Reasoning process | May come mixed into the response body | Separated into its own block |
| Suitable tasks | Simple lookups, short responses | Multi-step reasoning, complex judgments |

- Unlike "reasoning elicited by a prompt," extended thinking is a feature that sets aside a dedicated thinking space and budget the model can use.

### When to Turn It On and When to Turn It Off

| Situation | Extended thinking | Reason |
|---|---|---|
| Complex multi-step math or logic problems | On | Accuracy rises only with deep deliberation |
| Design judgments that must satisfy several constraints at once | On | The trade-offs between constraints must be weighed thoroughly |
| Simple classification, short lookups | Off | Even if reasoning gets longer, the accuracy gain is small and only cost and latency grow |
| Real-time responses with strict latency | Off | Thinking time translates directly into latency |

> ⚠️ **Trap**: Setting the thinking budget large no matter what does not always make the model more accurate. If the task is simple, more room to reason leaves nothing more to weigh and only adds cost and latency. Set the budget to match the complexity of the task.

### How to Handle the Thinking Block

- The thinking block is an intermediate process showing "how the model reached that answer," and it differs in nature from the final answer.
- When producing a result to show the user, it is common to pass along only the final answer rather than exposing the thinking block as is.
- For debugging or review purposes, you can look into the thinking block separately — use it to check what assumptions the model reasoned from.

## Structured Output

### Three Ways to Get Output in a Fixed Format

| Method | What it does | Stability |
|---|---|---|
| Instruct in words | Request with explanation alone, like "answer in JSON" | Lowest — the format occasionally breaks |
| Show with examples | Provide examples of the desired format via few-shot | Medium — more stable than instructing in words |
| Enforce with a schema | Define fields and types in a schema and force output into that shape | Highest — the format itself is guaranteed |

- You can mix the three. If you enforce the format with a schema while also giving examples, the schema guarantees the format and the examples help with the nuance of the content.

### A Format Guarantee Differs from a Content Guarantee

> ⚠️ **Trap**: Passing the schema does not guarantee that the content of the values is factually correct. A schema enforces only the **shape**: "this field must be a string," "this field must be a number." Whether a number is actually the right value, or whether the string's content is true, depends on the model's judgment and must be verified separately.

- Format guarantee: Does the response follow the specified structure (field names, types, whether required)?
- Content guarantee: Are the values in the response actually accurate and true to the facts?
- The schema-enforcement feature is responsible only for the former. The latter must be handled separately with techniques that reduce hallucination (providing source documents, requiring citations, and so on).

### When the Format Breaks: Validation and Retry

- Even with schema enforcement, cases can still occur where parsing fails or a required field is empty — design on that assumption.
- When the app receives a response, it **validates first**, and if validation fails, it has retry logic that tells the model about the failure and requests again.
- Put a limit on retries too — if you retry indefinitely, when the cause of the failure lies elsewhere (for example, a contradiction in the input itself), only cost piles up.

![A schema guarantees only the format and values must be checked separately, and on validation failure the app-side loop requests again within a limit.](/diagrams/en/ccar-f-w2-d5-schema-vs-content.svg)

### 🧪 Hands-on

- Pick one of your own real tasks (for example, summarizing meeting notes or classifying inquiry emails) and write the prompt in two versions.
  - **Ambiguous version**: Instruct with just a single sentence, with no context, format, or success criteria.
  - **Fixed version**: Write context, task, and output format separately, and add one line of success criteria.
- Self-evaluate the two versions with the 5-item checklist below: ① Explicitness (is the instruction specific?) ② Context (is the needed background there?) ③ Format (are length and structure stated?) ④ Examples (are there few-shot examples if needed?) ⑤ Sectioning (are material and instructions separated with tags?).
- Optional: If you have an account, put the two versions as they are into the Claude web app and compare the responses. Even without an account, the hands-on is complete with the checklist evaluation alone.

## Evaluation First: Success Criteria, Test Sets, and Regression on Model Changes

### "Looks good" Cannot Be a Criterion

- If you judge a prompt edit only by the feeling that "this answer is better," you won't notice when the very next input produces a completely different result.
- You have to turn that feeling into a measurable criterion.

| Feeling-based criterion | Measurable criterion |
|---|---|
| "The summary reads naturally" | How many of the N key items in the source appear in the summary |
| "It follows the format well" | The rate at which output passes the specified JSON schema |
| "The answers seem accurate" | The match rate against an answer set |
| "It rarely refuses" | The rate of unnecessary refusals on legitimate requests |

- Deciding the success criteria first also decides "which inputs to test with." If you build the test set before the criteria, the numbers pile up without anyone knowing what is being measured.

### Building a Test Set: Representative Cases + Edge Cases

| Type | Meaning | Examples |
|---|---|---|
| Representative cases | Ordinary inputs that arrive most often in practice | An inquiry email of typical length and format |
| Edge cases | Inputs at the boundaries or in exceptional situations | A very short input, an input mixing several languages, a deliberately ambiguous input |

- If you collect only representative cases, you pass in normal conditions and then stumble on rare inputs in production.
- If you collect only edge cases, you never see the real quality on ordinary inputs.
- Mixing the two lets you see both "it works in the usual case" and "how it breaks in exceptional situations."

### Three Grading Methods

| Method | What it does | Speed / cost | Best suited for |
|---|---|---|---|
| Code-based | Grades by rules, such as regular expressions, schema validation, or exact-answer string matching | Fast and cheap | Tasks whose answers have a clear format or value |
| Model-based | Has another model call judge "does this answer meet the criteria?" | Slower and more expensive than code-based | Tasks like free-form writing, where a correct answer can take many forms |
| Human grading | A person reads and judges directly | Slowest and most expensive | When the criteria themselves are ambiguous, or when validating the reliability of the other two methods |

> ⚠️ **Trap**: When using model-based grading, it is easy to forget that the grading model can be wrong too. Spot-check the grading model's judgments with human grading from time to time.

- Mixing all three is common. For example, code-based grading filters out format failures first, and only the cases that pass are graded for content by a model.

![Code-based grading filters the format first, only what passes gets model-based grading, and the model grader is spot-checked by humans](/diagrams/en/ccar-f-w3-d1-grader-ladder.svg)

### Catching Regressions: Same Set, Before and After the Change

- A "regression" means that fixing one part breaks another part that used to work.
- Every time you change a prompt, rerun the same test set and compare against the score from before the change. That is how you catch the regression right away.

![A loop where the test set is run twice, before and after a change, and the scores are compared; if any item dropped, the change is reverted or reworked](/diagrams/en/ccar-f-w3-eval-regression-loop.svg)

- Even if the average score went up, a drop in one particular edge case can hide behind it. Don't look only at the average; compare **item by item** so you don't miss the regression.

### Use the Same Framework When the Model Changes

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

- **Reasoning elicitation** : A prompt technique that has the model spell out intermediate reasoning with instructions such as "think step by step."
- **Extended thinking** : A feature that has the model reason at greater length in a separate thinking block before giving an answer.
- **Thinking block** : The area, separate from the final answer, where the reasoning process is held in extended thinking.
- **Thinking budget** : The upper limit on the amount of tokens that can be spent in the thinking block. The larger it is, the deeper the deliberation, but cost and latency also grow.
- **Structured output** : A model response in a fixed format such as JSON.
- **Schema constraint** : A feature that defines field names, types, and whether required in a schema and forces output into that shape.
- **Format guarantee** : The guarantee that a response follows the specified structure.
- **Content guarantee** : The guarantee that the values in a response are factually correct. It is separate from schema enforcement.
- **Validation and retry** : A handling approach that checks the format after receiving a response and, on failure, requests again within a limit.
- **Success criteria**: A definition of "a good result" as a measurable metric rather than a feeling.
- **Test set**: A collection of inputs (and expected outputs, if needed) gathered to measure the success criteria.
- **Representative cases**: Ordinary inputs that arrive most often in practice.
- **Edge cases**: Inputs that capture boundary or exceptional situations.
- **Regression**: A change that makes something that used to work well go bad again.
- **Model-based grading**: A grading method that uses another model call to judge whether an output meets the criteria.
- **Deprecation**: A notice that support for a particular model version will end at a set point in time.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason the instruction "think step by step, then answer" raises accuracy?

A) Because it reduces the token count  
B) Because the model responds faster  
C) Because it always produces a shorter answer  
D) Because it prompts the model to spell out its intermediate reasoning in the response, so it judges more carefully on complex problems  

**Answer: D**  
Explanation: An instruction to think step by step prompts the model to go through intermediate reasoning rather than jumping straight to the conclusion. This process helps raise accuracy on complex calculation and logic problems.

---

**Question 2.** Which is the most appropriate situation for turning on extended thinking?

A) A real-time chatbot response with strict latency  
B) A simple yes/no classification  
C) A complex design judgment that must satisfy several constraints at once  
D) A task that returns a fixed phrase as is  

**Answer: C**  
Explanation: Extended thinking is most effective for multi-step reasoning or complex judgments that must weigh several constraints at once. For simple classification or latency-sensitive tasks, it can only add cost and latency.

---

**Question 3.** Which is the most appropriate description of the thinking budget?

A) The thinking budget is best always set to the maximum  
B) The larger the thinking budget, the deeper the deliberation, but cost and latency also grow  
C) The thinking budget has nothing to do with response length  
D) The thinking budget is determined automatically by the length of the user message  

**Answer: B**  
Explanation: The thinking budget is the upper limit on the amount of tokens that can be spent in the thinking block. A larger budget leaves more room to reason deeply, but cost and latency grow accordingly, so it must be set to match the complexity of the task.

---

**Question 4.** What is the most appropriate way to handle the thinking block?

A) Handle the thinking block and the final answer separately, and usually pass along only the final answer to the user  
B) Always show the thinking block to the user as is, like the final answer  
C) If there is a thinking block, the final answer can be omitted  
D) Delete the thinking block and use it for nothing  

**Answer: A**  
Explanation: The thinking block is the reasoning process and differs in nature from the final answer. Usually only the final answer is passed along to the user, and the thinking block is looked into separately for debugging or review when needed.

---

**Question 5.** What is the most stable way to get output in a fixed format?

A) Enforce the output format with a schema that defines fields and types  
B) Specify no output format at all  
C) Instruct only in words, "answer in JSON"  
D) Have the user fix the format themselves  

**Answer: A**  
Explanation: Instructing in words only can occasionally break the format. Enforcing it by defining fields and types in a schema is the most stable way to guarantee the format itself.

---

**Question 6.** Which most accurately pairs what a schema constraint guarantees with what it does not?

A) It guarantees both format and content  
B) It guarantees the format (structure and types) but not the content (whether the values are factually true)  
C) It guarantees the content but not the format  
D) It guarantees neither  

**Answer: B**  
Explanation: A schema only enforces the shape, such as field names, types, and whether required; it does not take responsibility for whether the values held inside are factually correct. The accuracy of the content must be verified separately.

---

**Question 7.** What must be considered together when designing an app that uses structured output?

A) Don't use a schema at all  
B) Repeat retries without limit  
C) Validation and retry logic in case the format breaks  
D) Never validate the response  

**Answer: C**  
Explanation: Even with schema enforcement, parsing failures or missing required fields can occur. Validating the response on the app side and having retry logic with a limit is a stable design.

---

**Question 8.** Which is the most appropriate description of using few-shot examples and schema enforcement together?

A) Using them together always breaks the format  
B) Only one of the two may be used to avoid legal problems  
C) They are mutually exclusive and cannot be used together  
D) They can be used together, with the schema guaranteeing the format and the examples helping with the nuance of the content  

**Answer: D**  
Explanation: Schema enforcement and providing examples play different roles. While the schema guarantees the structural format, examples can help convey the nuance of content such as tone or decision criteria, so the two can be used together.

---

**Question 9.** Which is the best example of turning the criterion "the summary reads naturally" into a measurable form?

A) Assume that the shorter the summary, the more natural it is  
B) Ask the model again, "Is it natural?"  
C) Measure numerically the share of the source's key items that appear in the summary  
D) Show it to more people and decide by majority vote  

**Answer: C**  
Explanation: To turn the feeling of "natural" into a number, you need a measurable metric, such as how many of the source's key items appear in the summary. Majority vote or length alone cannot measure how faithful the content is.

---

**Question 10.** Which is the best description of the problem that arises when the test set contains only representative cases?

A) You miss that the prompt passes normally but breaks on rarely arriving boundary or exceptional inputs  
B) Grading costs grow too large  
C) The model version can no longer be changed  
D) Test runs become slower  

**Answer: A**  
Explanation: Representative cases alone only confirm quality in ordinary situations. Without mixing in edge cases, you cannot discover at the testing stage that quality collapses on rare inputs.

---

**Question 11.** Which method is best for grading whether output passes a JSON schema that has a definite right answer?

A) Human grading  
B) Model-based grading  
C) Code-based grading  
D) None of the three methods can be applied  

**Answer: C**  
Explanation: For items that rules can judge clearly, such as passing a schema, code-based grading is the fastest, cheapest, and most accurate. Model-based and human grading are better suited to free-form evaluations where a correct answer can take many forms.

---

**Question 12.** What is the right first check when switching to a new model version?

A) Apply it to production right away and roll back if a problem appears  
B) Rerun the existing test set on the new version and compare the scores with the old version  
C) Trust only the performance figures in the official announcement, without testing  
D) Do no checking until a deprecation notice arrives  

**Answer: B**  
Explanation: A model version migration should be handled the same way as a prompt change. Comparing before and after scores on the existing test set catches regressions right away, and announced figures alone cannot tell you the real quality on your own task.
