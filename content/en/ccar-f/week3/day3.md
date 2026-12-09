# Day 3 - Scenario Synthesis: Designing a Complete Prompt Kit

## 📌 Key Takeaways

- Today is not a day for learning new concepts. It is a day for **pulling together what you learned in Day 2-1 through 2-6 (the prompt block) into one scenario**.
- A prompt kit consists of **a system prompt + examples + an output format + an evaluation set**.
- For ambiguous inputs, have the model output a confidence level as well, so there is a point where a person can recheck when it is wrong.
- A design is not "write once and done." Make it in an **evaluable form** so you can compare regressions when you change it later.
- When you write the design document, leave a one-line "why did we do it this way" for each choice, so that you don't forget later why it was designed that way.

## Turning the Blocks So Far into a Design Checklist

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

## Applying the Checklist to a Scenario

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

## Why Leave the "Why" in the Design Document

- A few weeks later the operations team may ask again, "Why did we add the confidence field?" If you leave the constraint from design time (15% of inquiries are ambiguous) in one line, you can prevent a change that removes that field by mistake.
- The design document has to travel with the evaluation set. If there is a design but no evaluation set, nobody can check whether things are "better than before" after the next person makes a change.

## 📖 Glossary

- **Prompt kit**: A configuration designed for a single task that bundles a system prompt, examples, an output format, and an evaluation set.
- **Confidence**: The degree of belief the model expresses about its own judgment. Used to mark the point where a person should recheck on ambiguous inputs.
- **Design document**: A document recording the choices in a prompt design and the reasons for them. It must travel with the evaluation set so the effect of later changes can be compared.

## 📝 Practice Questions

**Question 1.** You are building an internal customer-inquiry classification system. It must classify about 300 inquiries a day into four categories, "refund, shipping, technical support, other," and automatically route them to the responsible team.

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
