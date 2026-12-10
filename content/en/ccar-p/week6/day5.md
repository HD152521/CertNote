# Day 5 - Diagnosing Output Differences Across Models and Versions

## 📌 Key Takeaways

- When the output differs from expectations, narrow down the cause by splitting it into four branches: **hallucination (unsupported content), instruction non-compliance, model/version difference, and context problem**.
- What is often called "model mismatch" is also not a term with an official definition — what it actually refers to is an **output difference across models and versions**, and these notes use that expression.
- The core technique for separating causes is **fixing the same input and changing just one variable** — change only the model, or change only the prompt.
- Grounding, citation, and verification help reduce hallucination but do not eliminate it completely. Do not assert "we added this measure, so there are no hallucinations".
- The diagnostic procedure itself becomes material for the regression set — add each failure case you have classified to the evaluation set and check that it gets caught again.

## Classifying into Four Branches

![Diagnostic procedure that fixes the same input and changes only the model version to compare outputs, and a flow that classifies the output difference into four branches: hallucination, instruction non-compliance, version difference, and context problem](/diagrams/en/ccar-p-w6-output-diff-diagnosis.svg)

| Cause | Signal | How to check |
|---|---|---|
| Hallucination | States facts not in the source documents as if certain | Compare against the source and cited material |
| Instruction non-compliance | Did not follow the prompt's instructions (format, constraints) | Compare each instruction in the prompt against the output one by one |
| Model/version difference | The answer changed when the model or version was changed with the same prompt | Fix the same input and change only the model to compare |
| Context problem | The needed information was not in the input, or was pushed out by irrelevant information | Check exactly what actually went into the input |

- The four branches are not mutually exclusive. A context problem can be the cause of output that looks like hallucination — it is efficient to start by checking whether the needed information actually went into the input.

## Isolate by Fixing Variables One at a Time

- When the output changes for the same input, it is easy to get confused about whether the cause is the model or the prompt.
- The isolation procedure:
  1. Fix the problematic input exactly as it is.
  2. Change only the model, leave everything else as is, and run again → check whether it is a model/version difference.
  3. Leave the model as is, change only the prompt (instructions, examples), and run again → check whether it is instruction non-compliance.
  4. Lay out exactly what actually went into the input → check whether it is a context problem.
- If you change several variables at once, you get confused again about which one is the cause. Change only one at a time.

## Use Measures with a Clear Understanding of Their Limits

- Grounding (providing source documents), citation (requiring sources to be shown), and verification (a step that has the answer checked again) are measures that **reduce** hallucination, not ones that **eliminate** it.
- Even after adding the measures, keep measuring the hallucination rate with the evaluation set — the mere fact that "we added a measure" is not evidence of safety.

> ⚠️ **Trap**: Do not immediately conclude that a model is "worse" just because the answer to some case changed after upgrading the model version. The cause may be instruction non-compliance or a problem in how the context is composed, so fix the variables one at a time and check before judging.

## 🧪 Hands-on

- Design a 20-row evaluation dataset (mixing representative, edge, and adversarial cases) — actually fill in the three categories covered in Day 4 this week.
- Record the values from the official pricing documentation along with the date you checked them, and build a sheet that calculates cost per request with those values.
- What you need: a spreadsheet. Do not use secrets or payment information — refer only to the price list published in the official documentation.

## 📖 Glossary

- **Output difference across models and versions** : An expression for the phenomenon where the output differs when the model or version is changed for the same input. It is sometimes called "model mismatch", but that is not an officially defined term.
- **Hallucination** : The phenomenon of stating unsupported content as if it were fact.
- **Instruction non-compliance** : The phenomenon where the output does not follow the instructions (format, constraints, etc.) written in the prompt.
- **Grounding** : A method of giving the model source documents so that its answers are based on those documents.
- **Variable fixing** : A diagnostic method of changing only one variable (the model or the prompt) at a time and leaving the rest as is to separate causes.

## 📝 Practice Questions

**Question 1.** When the output changed after upgrading the model version with the same prompt, what is the most appropriate next step to pin down the cause accurately?

A) Leave the model as is, change the prompt as well, and run again  
B) Assume hallucination is the cause and add grounding material  
C) Fix the same input and change only the model to compare, first checking whether it is a model/version difference  
D) Immediately roll back to the previous version  

**Answer: C**  
Explanation: To isolate the cause, change only one variable at a time. Comparing with only the model changed lets you first check whether a model/version difference is the cause, and the other possibilities (instruction non-compliance, context problem) are separated in later steps by changing variables one at a time.

---

**Question 2.** What is the correct attitude after introducing grounding, citation, and verification measures?

A) They only reduce hallucination, so keep measuring the rate with the evaluation set  
B) Consider hallucination completely gone and stop measuring it  
C) Treat any output as fact as long as grounding material exists  
D) Adding a verification step also solves the instruction non-compliance problem  

**Answer: A**  
Explanation: Grounding, citation, and verification help reduce hallucination but do not eliminate it completely. Even after adding the measures, keep measuring the rate with the evaluation set.

---

**Question 3.** Which best describes these notes' explanation of the expression "model mismatch"?

A) It is an officially defined technical term and refers to a specific diagnostic procedure  
B) It is used to mean exactly the same thing as hallucination  
C) It is an expression whose official definition could not be confirmed, and the phenomenon it actually refers to is an output difference across models and versions  
D) It refers to a phenomenon unrelated to context problems  

**Answer: C**  
Explanation: "Model mismatch" is an expression whose definition could not be confirmed in the official documentation. The phenomenon it actually refers to is the output changing when the model or version is changed, and these notes spell that phenomenon out as "output difference across models and versions".
