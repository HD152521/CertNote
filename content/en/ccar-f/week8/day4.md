# Day 4 - Evaluating Agents

## 📌 Key Takeaways

- Agent evaluation differs from **single-call evaluation**, which looks only at the final result — you often need to look at the **process (transcript)** too, such as whether the right tools were used along the way.
- Grading divides into **outcome grading** (was the final output correct?) and **process grading** (did it arrive by the right path?).
- Even the same task can take a different path on each run, so **evaluation-environment noise** affects the score — it is hard to trust a score from a single run as is.
- Running a **regression set** consistently lets you see a quality drop immediately when you change the prompt, tools, or model.
- For tasks with vague evaluation criteria, it is more realistic to set an "acceptable range" than "right/wrong."

## Outcome Grading vs. Process Grading

| Type | What it looks at | Suitable when |
|---|---|---|
| Outcome grading | Does the final output match the expected answer? | Tasks with a clear correct answer (calculation, classification) |
| Process grading | Which tools were used, and in what order? | Tasks where the process matters even if the result is right (including cost and safety judgments) |

- Looking only at the outcome can miss cases that "happened to be right but were risky in process." Conversely, looking only at the process can lead to the mistake of giving credit even though the result was wrong — looking at both together is safer.

## Evaluation Noise: Same Agent, Different Path

- An agent judges for itself on every turn, so even if you give the same input several times, the path can differ (non-determinism).
- If you judge "this design is good/bad" from the result of a single run, you risk misreading noise as a performance difference.
- Running the same evaluation set several times and looking at the average and distribution is more trustworthy than a single score.

> ⚠️ **Trap**: If you change the prompt, run it exactly once, and conclude "it improved" because the score went up, you miss the possibility that that one run happened to take a lucky path. You must compare before and after the change several times with the same evaluation set.

![A diagram showing that the same input takes different paths and scores fluctuate, so outcome and process grading and the regression set must be compared across several runs.](/diagrams/en/ccar-f-w8-d4-agent-eval-noise.svg)

## Operating a Regression Set

- A regression set is a fixed collection of evaluations that is rerun with the same criteria every time you change the prompt, tools, or model.
- You must compare the score before the change and the score after it side by side so you can confirm with numbers rather than a feeling that "it got better."
- If you also record a reliability measure (how much the score fluctuates across several runs), you can tell whether a small score difference is a real improvement or noise.

## 📖 Glossary

- **Agent evaluation**: Grading an agent's behavior including not only the final result but also the process (the tool-use path).
- **Outcome grading**: A grading method that looks only at whether the final output matches the expected answer.
- **Process grading (transcript review)**: A grading method that looks into which tools the agent used and in what order.
- **Evaluation noise**: The phenomenon in which the path differs even for the same input, making the score fluctuate.
- **Regression set**: A fixed collection of evaluations kept and reused repeatedly to compare before and after a change.

## 📝 Practice Questions

**Question 1.** What is the biggest difference between agent evaluation and single-call evaluation?

A) Agent evaluation needs to look at the process (the tool-use path) as well as the final result  
B) Agent evaluation does not calculate cost  
C) Humans cannot take part in agent evaluation  
D) Agent evaluation always uses only outcome grading  

**Answer: A**  
Explanation: An agent performs its work by calling tools across several turns, so unlike single-call evaluation that looks only at the final output, you often need to look at the intermediate process (the transcript) as well.

---

**Question 2.** How do you avoid missing a case where the result was correct but a risky tool call occurred along the way?

A) Outcome grading alone is enough  
B) Just switch to a larger model  
C) Skip evaluation altogether  
D) Use process grading together to check the tool-use path as well  

**Answer: D**  
Explanation: Looking only at outcome grading can miss a risky process because the final output was correct. You need to use process grading (transcript review) as well to check problems in the tool-use path.

---

**Question 3.** What problem arises if you run an evaluation exactly once after changing the prompt and immediately conclude "it improved" because the score went up?

A) There is no problem  
B) You can no longer use outcome grading  
C) You may misread evaluation noise (score fluctuation caused by path differences) as a real improvement  
D) The only problem is that it costs too much  

**Answer: C**  
Explanation: An agent can take a different path even for the same input, so noise is mixed into a single evaluation score. You must compare before and after the change several times with the same evaluation set to tell whether it is a real improvement or noise.

---

**Question 4.** Which best describes the purpose of operating a regression set?

A) To create new evaluation questions every time so the evaluation results are varied  
B) To rerun with fixed criteria every time you change the prompt, tools, or model, and compare before and after with numbers  
C) To evaluate only once and never run it again  
D) To completely replace outcome grading  

**Answer: B**  
Explanation: A regression set is a collection of evaluations reused repeatedly with the same criteria whenever a change is made. This lets you compare the scores before and after a change with numbers rather than a "feeling that it got better."
