# Day 4 - Designing Evaluation Datasets and Metrics, and Development Standards

## 📌 Key Takeaways

- A good evaluation dataset cannot rely on representative cases alone — mix **representative, edge, and adversarial (deliberately trying to break it) cases** so real weaknesses show up.
- There are three ways to score: code, model, and human, and whichever you use, **the scorer itself must also be validated** — if the scorer is wrong, the whole evaluation is wrong.
- Agent evaluation must distinguish **outcome scoring** (was the final output right?) from **process review** (what path led there?). Looking only at the outcome misses cases that were right by chance.
- The habit of "building the evaluation set first" corrects the design direction earlier than inserting tests after all the features are built.
- The checklist for evaluation-driven development checks four axes at once: tools, context, evaluation, and safety. Looking at only one misses flaws on the other axes.

## Composing the Evaluation Dataset

| Case type | Role | Example |
|---|---|---|
| Representative case | The input that actually occurs most often | A typical inquiry, a request in standard format |
| Edge case | A boundary condition that is uncommon but really occurs | Very long or very short input, an empty value |
| Adversarial case | Input deliberately meant to make the model wrong | Ambiguous instructions, conflicting requirements, jailbreak attempts |

- If you collect only representative cases without mixing the three types, the evaluation score comes out high, but you cannot gauge performance on the tricky inputs encountered in real operation.
- Adversarial cases also overlap with security and safety evaluation (the governance domain) — here we look from the "does quality break" perspective, and the safety and policy-violation perspective goes deeper in a separate domain.

## Choosing and Validating Scorers

| Scoring method | When it fits | Limitation |
|---|---|---|
| Code-based | When the correct answer is well-defined (format match, keyword presence) | Cannot catch subtle quality differences |
| Model-based | Judging quality and consistency of free-form output | Bias and errors of the grading model itself can mix in |
| Human scoring | Subtle judgments, cases where criteria are unclear | Slow and costly, so hard to use on the entire set every time |

- When using a model-based scorer, first validate it with **cases where the scorer knows the answer**. If the scorer grades even easy problems it already knows the answer to wrongly, you cannot trust the overall evaluation results.
- The three methods are often mixed — format by code, content quality by model, and the few most important cases checked by humans.

![An eval set mixing representative, edge and adversarial cases is graded by code for format, by a model for content, and by humans for the few key cases](/diagrams/en/ccar-p-w6-d4-case-mix.svg)

## Agent Evaluation: Outcome vs Process

- Evaluating a single call only needs to check "was the output right?" Agents go through multiple steps, so you need to look at one more axis.

| Evaluation axis | What it checks | Risk it misses |
|---|---|---|
| Outcome scoring | Does the final output match expectations? | If the intermediate steps were inefficient or risky but the outcome is right, it passes |
| Process review (transcript) | Which tools were called in what order, and were there unnecessary repetitions? | Review takes more time than comparing outcomes alone |

- If you pass based on outcomes alone, you miss cases that were right by luck but repeated unnecessary tool calls or took a risky path along the way.

![Even when arriving at the same correct answer, one agent goes straight there and another goes through repetition and a risky path; outcome scoring sees only the endpoint while process review sees the path](/diagrams/en/ccar-p-w6-d4-result-vs-process.svg)

## Agent Development Checklist

| Axis | Check question |
|---|---|
| Tools | Are tool definitions unambiguous, and are error messages written so the model can understand them? |
| Context | Is unnecessary history or tool output piling up? |
| Evaluation | Is there an evaluation set that mixes representative, edge, and adversarial cases, and does it look at both outcome and process? |
| Safety | Are permission and approval policies designed to match the risk of the task? |

- If you build the habit of checking all four axes at once, you can reduce mismatches such as good evaluation metrics but incidents in operation.

> ⚠️ **Trap**: Some people build an evaluation set once and never expand it. If you do not keep adding failure types found in operation (such as cases from postmortems) to the evaluation set, the same type of problem will pass again.

## 📖 Glossary

- **Representative, edge, and adversarial cases** : The three categories that make up an evaluation dataset. Mix inputs that occur often, uncommon boundary conditions, and inputs deliberately meant to make the model wrong.
- **Scorer** : A mechanism that judges whether the output on the evaluation dataset is right. One of code, model, or human, or a combination.
- **Outcome scoring** : An evaluation method that judges only the agent's final output for correctness.
- **Process review (transcript review)** : An evaluation method that looks into the steps the agent went through (tool-call order, whether there were repetitions).
- **Evaluation-driven development** : A development habit of creating the evaluation dataset and criteria before implementing the feature.

## 📝 Practice Questions

**Question 1.** What is the most common problem when an evaluation dataset contains only representative cases?

A) Evaluation becomes slow  
B) You cannot gauge performance on the tricky inputs encountered in real operation  
C) Scorers can no longer be used  
D) Cost increases automatically  

**Answer: B**  
Explanation: Representative cases alone yield a high score, but you cannot know how the system performs on boundary conditions (edge) or inputs deliberately meant to break it (adversarial). Mixing the three types is what exposes real weaknesses.

---

**Question 2.** What should you do first before adopting a model-based scorer?

A) Validate the scorer itself with cases where the scorer knows the answer  
B) Switch all evaluation to human scoring  
C) Fix the scorer's model to the largest model  
D) Cut the evaluation dataset down to representative cases only  

**Answer: A**  
Explanation: If the scorer itself grades wrongly, you cannot trust the whole evaluation result. The scorer must be validated first with cases whose correct answers are already known.

---

**Question 3.** What can you miss if you do only outcome scoring and skip process review in agent evaluation?

A) Whether the final output is correct  
B) Cases that were right by luck but repeated unnecessarily or took a risky path  
C) The total number of items in the evaluation set  
D) The scorer's execution speed  

**Answer: B**  
Explanation: Outcome scoring looks only at the final output. Even if an inefficient or risky path was taken along the way, it passes when the outcome happens to be right, so that path must be checked separately through process review.
