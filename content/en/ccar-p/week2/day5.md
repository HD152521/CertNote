# Day 5 - Production Evaluation, Evaluation Design, and Diagnosing Output Differences

## 📌 Key Takeaways

**Production Evaluation and Regression Prevention**

- Offline evaluation (before deployment, checking against a fixed test set) and production monitoring (after deployment, observing real traffic) are **different stages**, and both are needed.
- Before changing a model or prompt, it must pass a **release gate** (a mechanism that blocks deployment if criteria are not met).
- The **canary** approach, which sends a change to only a portion of traffic first rather than all at once, lets you find problems on a small scale first.
- A postmortem (root-cause analysis after an incident) is a procedure to prevent the same type of incident from happening again, not a procedure to assign blame.
- Passing offline evaluation is not the end — the evaluation set may not capture the distribution of real traffic, and production monitoring fills that gap.

**Designing Evaluation Datasets and Metrics, and Development Standards**

- A good evaluation dataset cannot rely on representative cases alone — mix **representative, edge, and adversarial (deliberately trying to break it) cases** so real weaknesses show up.
- There are three ways to score: code, model, and human, and whichever you use, **the scorer itself must also be validated** — if the scorer is wrong, the whole evaluation is wrong.
- Agent evaluation must distinguish **outcome scoring** (was the final output right?) from **process review** (what path led there?). Looking only at the outcome misses cases that were right by chance.
- The habit of "building the evaluation set first" corrects the design direction earlier than inserting tests after all the features are built.
- The checklist for evaluation-driven development checks four axes at once: tools, context, evaluation, and safety. Looking at only one misses flaws on the other axes.

**Diagnosing Output Differences Across Models and Versions**

- When the output differs from expectations, narrow down the cause by splitting it into four branches: **hallucination (unsupported content), instruction non-compliance, model/version difference, and context problem**.
- What is often called "model mismatch" is also not a term with an official definition — what it actually refers to is an **output difference across models and versions**, and these notes use that expression.
- The core technique for separating causes is **fixing the same input and changing just one variable** — change only the model, or change only the prompt.
- Grounding, citation, and verification help reduce hallucination but do not eliminate it completely. Do not assert "we added this measure, so there are no hallucinations".
- The diagnostic procedure itself becomes material for the regression set — add each failure case you have classified to the evaluation set and check that it gets caught again.

## Production Evaluation and Regression Prevention

### Distinguish the Two Stages

![Flow from offline evaluation → release gate → canary deployment → production monitoring, with an arrow returning to the postmortem when a problem occurs](/diagrams/en/ccar-p-w6-release-gate-flow.svg)

| Stage | When | What it checks | Limitation |
|---|---|---|---|
| Offline evaluation | Before deployment | Accuracy and consistency on a fixed test set | The test set cannot capture the full diversity of real traffic |
| Production monitoring | After deployment, continuously | Quality, failure rate, and latency trends of real requests | Finds problems after the fact (it is not prevention in advance) |

- If you do only offline evaluation and no production monitoring, you miss problems that arise from real usage patterns absent from the test set.
- Conversely, if you do only production monitoring and have no pre-deployment gate, a quality-degrading change reaches all users first and is discovered only afterward.

### Designing Gates Before a Change

- A checkpoint passed before changing a model version or prompt. The criteria:

| Gate type | What it checks | Example pass criterion |
|---|---|---|
| Regression set pass | Has performance dropped on the existing evaluation set? | Accuracy drop versus the previous version is within the allowed range |
| Representative case check | Do the core use cases still work well? | Output matches expectations in each key scenario |
| Cost and latency check | Does the change stay within the cost and latency budget? | Tokens per request and response time are within the threshold |

- Even after passing the gate, **do not release to all traffic at once.** Release to a portion first (canary), confirm there are no problems in real traffic, and if there are none, widen the scope gradually.

### Postmortem: Feeding Incidents into the Next Design

- When a quality incident (wrong output, service outage, etc.) occurs, trace the cause through after-the-fact analysis.
- What a good postmortem covers:
  - What happened and when it was discovered.
  - Why offline evaluation or the gate failed to catch this problem.
  - What to add to the evaluation set, gate, and monitoring to prevent recurrence.
- The result of a postmortem usually leads to **adding new cases to the regression set**. A pattern missed once is made to be caught at the gate from then on.

> ⚠️ **Trap**: Some people judge "we passed offline evaluation, so it is safe" and skip production monitoring. An evaluation set is ultimately a sample made in the past, so it can miss new failure types. The two stages do not replace each other.

## Designing Evaluation Datasets and Metrics, and Development Standards

### Composing the Evaluation Dataset

| Case type | Role | Example |
|---|---|---|
| Representative case | The input that actually occurs most often | A typical inquiry, a request in standard format |
| Edge case | A boundary condition that is uncommon but really occurs | Very long or very short input, an empty value |
| Adversarial case | Input deliberately meant to make the model wrong | Ambiguous instructions, conflicting requirements, jailbreak attempts |

- If you collect only representative cases without mixing the three types, the evaluation score comes out high, but you cannot gauge performance on the tricky inputs encountered in real operation.
- Adversarial cases also overlap with security and safety evaluation (the governance domain) — here we look from the "does quality break" perspective, and the safety and policy-violation perspective goes deeper in a separate domain.

### Choosing and Validating Scorers

| Scoring method | When it fits | Limitation |
|---|---|---|
| Code-based | When the correct answer is well-defined (format match, keyword presence) | Cannot catch subtle quality differences |
| Model-based | Judging quality and consistency of free-form output | Bias and errors of the grading model itself can mix in |
| Human scoring | Subtle judgments, cases where criteria are unclear | Slow and costly, so hard to use on the entire set every time |

- When using a model-based scorer, first validate it with **cases where the scorer knows the answer**. If the scorer grades even easy problems it already knows the answer to wrongly, you cannot trust the overall evaluation results.
- The three methods are often mixed — format by code, content quality by model, and the few most important cases checked by humans.

![An eval set mixing representative, edge and adversarial cases is graded by code for format, by a model for content, and by humans for the few key cases](/diagrams/en/ccar-p-w6-d4-case-mix.svg)

### Agent Evaluation: Outcome vs Process

- Evaluating a single call only needs to check "was the output right?" Agents go through multiple steps, so you need to look at one more axis.

| Evaluation axis | What it checks | Risk it misses |
|---|---|---|
| Outcome scoring | Does the final output match expectations? | If the intermediate steps were inefficient or risky but the outcome is right, it passes |
| Process review (transcript) | Which tools were called in what order, and were there unnecessary repetitions? | Review takes more time than comparing outcomes alone |

- If you pass based on outcomes alone, you miss cases that were right by luck but repeated unnecessary tool calls or took a risky path along the way.

![Even when arriving at the same correct answer, one agent goes straight there and another goes through repetition and a risky path; outcome scoring sees only the endpoint while process review sees the path](/diagrams/en/ccar-p-w6-d4-result-vs-process.svg)

### Agent Development Checklist

| Axis | Check question |
|---|---|
| Tools | Are tool definitions unambiguous, and are error messages written so the model can understand them? |
| Context | Is unnecessary history or tool output piling up? |
| Evaluation | Is there an evaluation set that mixes representative, edge, and adversarial cases, and does it look at both outcome and process? |
| Safety | Are permission and approval policies designed to match the risk of the task? |

- If you build the habit of checking all four axes at once, you can reduce mismatches such as good evaluation metrics but incidents in operation.

> ⚠️ **Trap**: Some people build an evaluation set once and never expand it. If you do not keep adding failure types found in operation (such as cases from postmortems) to the evaluation set, the same type of problem will pass again.

## Diagnosing Output Differences Across Models and Versions

### Classifying into Four Branches

![Diagnostic procedure that fixes the same input and changes only the model version to compare outputs, and a flow that classifies the output difference into four branches: hallucination, instruction non-compliance, version difference, and context problem](/diagrams/en/ccar-p-w6-output-diff-diagnosis.svg)

| Cause | Signal | How to check |
|---|---|---|
| Hallucination | States facts not in the source documents as if certain | Compare against the source and cited material |
| Instruction non-compliance | Did not follow the prompt's instructions (format, constraints) | Compare each instruction in the prompt against the output one by one |
| Model/version difference | The answer changed when the model or version was changed with the same prompt | Fix the same input and change only the model to compare |
| Context problem | The needed information was not in the input, or was pushed out by irrelevant information | Check exactly what actually went into the input |

- The four branches are not mutually exclusive. A context problem can be the cause of output that looks like hallucination — it is efficient to start by checking whether the needed information actually went into the input.

### Isolate by Fixing Variables One at a Time

- When the output changes for the same input, it is easy to get confused about whether the cause is the model or the prompt.
- The isolation procedure:
  1. Fix the problematic input exactly as it is.
  2. Change only the model, leave everything else as is, and run again → check whether it is a model/version difference.
  3. Leave the model as is, change only the prompt (instructions, examples), and run again → check whether it is instruction non-compliance.
  4. Lay out exactly what actually went into the input → check whether it is a context problem.
- If you change several variables at once, you get confused again about which one is the cause. Change only one at a time.

### Use Measures with a Clear Understanding of Their Limits

- Grounding (providing source documents), citation (requiring sources to be shown), and verification (a step that has the answer checked again) are measures that **reduce** hallucination, not ones that **eliminate** it.
- Even after adding the measures, keep measuring the hallucination rate with the evaluation set — the mere fact that "we added a measure" is not evidence of safety.

> ⚠️ **Trap**: Do not immediately conclude that a model is "worse" just because the answer to some case changed after upgrading the model version. The cause may be instruction non-compliance or a problem in how the context is composed, so fix the variables one at a time and check before judging.

### 🧪 Hands-on

- Design a 20-row evaluation dataset (mixing representative, edge, and adversarial cases) — actually fill in the three categories covered in Day 4 this week.
- Record the values from the official pricing documentation along with the date you checked them, and build a sheet that calculates cost per request with those values.
- What you need: a spreadsheet. Do not use secrets or payment information — refer only to the price list published in the official documentation.

## 📖 Glossary

- **Offline evaluation** : The stage of checking the performance of a model or prompt on a fixed test set before deployment.
- **Production monitoring** : The stage of continuously observing quality, failure rate, and latency in real traffic after deployment.
- **Release gate** : The set of criteria (regression set, cost and latency checks, etc.) a change must pass before deployment.
- **Canary** : A method of releasing a change to only a portion of traffic first, rather than all of it, to find problems on a small scale first.
- **Regression set** : An evaluation set that collects previously confirmed cases. Re-run on every change to check that performance has not dropped.
- **Postmortem** : The procedure of tracing the cause after an incident and reflecting preventive measures into evaluation, gates, and monitoring.
- **Representative, edge, and adversarial cases** : The three categories that make up an evaluation dataset. Mix inputs that occur often, uncommon boundary conditions, and inputs deliberately meant to make the model wrong.
- **Scorer** : A mechanism that judges whether the output on the evaluation dataset is right. One of code, model, or human, or a combination.
- **Outcome scoring** : An evaluation method that judges only the agent's final output for correctness.
- **Process review (transcript review)** : An evaluation method that looks into the steps the agent went through (tool-call order, whether there were repetitions).
- **Evaluation-driven development** : A development habit of creating the evaluation dataset and criteria before implementing the feature.
- **Output difference across models and versions** : An expression for the phenomenon where the output differs when the model or version is changed for the same input. It is sometimes called "model mismatch", but that is not an officially defined term.
- **Hallucination** : The phenomenon of stating unsupported content as if it were fact.
- **Instruction non-compliance** : The phenomenon where the output does not follow the instructions (format, constraints, etc.) written in the prompt.
- **Grounding** : A method of giving the model source documents so that its answers are based on those documents.
- **Variable fixing** : A diagnostic method of changing only one variable (the model or the prompt) at a time and leaving the rest as is to separate causes.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason for releasing a change that passed offline evaluation to only a portion of traffic first rather than deploying it to all traffic immediately?

A) It is a marketing strategy to limit the number of users  
B) To increase model response speed  
C) To save cost  
D) To find, on a small scale first, problems in real traffic that the evaluation set missed  

**Answer: D**  
Explanation: The canary approach is a mechanism to find problems arising from the diverse patterns of real traffic that the evaluation set could not capture, on a small scale before they affect all users.

---

**Question 2.** What is the most appropriate risk of doing only offline evaluation and skipping production monitoring?

A) Cost increases automatically  
B) Deployment itself becomes impossible  
C) You may miss problems that arise from real usage patterns absent from the test set  
D) The regression set is deleted automatically  

**Answer: C**  
Explanation: An evaluation set is a fixed sample made in the past, so it cannot capture all the diversity of real traffic. Production monitoring is what finds problems arising in that gap.

---

**Question 3.** What is the most appropriate action a postmortem generally leads to?

A) Replacing the person in charge  
B) Adding the missed case to the regression set so that it is caught at the gate from then on  
C) Halting all changes  
D) Halting production monitoring  

**Answer: B**  
Explanation: A postmortem analyzes why the existing evaluation and gate failed to catch the problem, and leads toward preventing recurrence by adding that case to the regression set.

---

**Question 4.** What is the most common problem when an evaluation dataset contains only representative cases?

A) Scorers can no longer be used  
B) Evaluation becomes slow  
C) You cannot gauge performance on the tricky inputs encountered in real operation  
D) Cost increases automatically  

**Answer: C**  
Explanation: Representative cases alone yield a high score, but you cannot know how the system performs on boundary conditions (edge) or inputs deliberately meant to break it (adversarial). Mixing the three types is what exposes real weaknesses.

---

**Question 5.** What should you do first before adopting a model-based scorer?

A) Fix the scorer's model to the largest model  
B) Cut the evaluation dataset down to representative cases only  
C) Validate the scorer itself with cases where the scorer knows the answer  
D) Switch all evaluation to human scoring  

**Answer: C**  
Explanation: If the scorer itself grades wrongly, you cannot trust the whole evaluation result. The scorer must be validated first with cases whose correct answers are already known.

---

**Question 6.** What can you miss if you do only outcome scoring and skip process review in agent evaluation?

A) The total number of items in the evaluation set  
B) Whether the final output is correct  
C) The scorer's execution speed  
D) Cases that were right by luck but repeated unnecessarily or took a risky path  

**Answer: D**  
Explanation: Outcome scoring looks only at the final output. Even if an inefficient or risky path was taken along the way, it passes when the outcome happens to be right, so that path must be checked separately through process review.

---

**Question 7.** When the output changed after upgrading the model version with the same prompt, what is the most appropriate next step to pin down the cause accurately?

A) Leave the model as is, change the prompt as well, and run again  
B) Assume hallucination is the cause and add grounding material  
C) Fix the same input and change only the model to compare, first checking whether it is a model/version difference  
D) Immediately roll back to the previous version  

**Answer: C**  
Explanation: To isolate the cause, change only one variable at a time. Comparing with only the model changed lets you first check whether a model/version difference is the cause, and the other possibilities (instruction non-compliance, context problem) are separated in later steps by changing variables one at a time.

---

**Question 8.** What is the correct attitude after introducing grounding, citation, and verification measures?

A) They only reduce hallucination, so keep measuring the rate with the evaluation set  
B) Consider hallucination completely gone and stop measuring it  
C) Treat any output as fact as long as grounding material exists  
D) Adding a verification step also solves the instruction non-compliance problem  

**Answer: A**  
Explanation: Grounding, citation, and verification help reduce hallucination but do not eliminate it completely. Even after adding the measures, keep measuring the rate with the evaluation set.

---

**Question 9.** Which best describes these notes' explanation of the expression "model mismatch"?

A) It is an officially defined technical term and refers to a specific diagnostic procedure  
B) It is used to mean exactly the same thing as hallucination  
C) It is an expression whose official definition could not be confirmed, and the phenomenon it actually refers to is an output difference across models and versions  
D) It refers to a phenomenon unrelated to context problems  

**Answer: C**  
Explanation: "Model mismatch" is an expression whose definition could not be confirmed in the official documentation. The phenomenon it actually refers to is the output changing when the model or version is changed, and these notes spell that phenomenon out as "output difference across models and versions".
