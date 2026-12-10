# Day 1 - The Basic Skeleton of a Prompt

## 📌 Key Takeaways

- A good prompt writes **context, task, and output format** separately rather than lumping them into one paragraph.
- Clear instructions means "what to do, in what format, by what criteria" is all written down with nothing missing.
- Ambiguous prompts usually arise because one of **omitted context, unspecified format, or no success criteria** is missing.
- When reference material is long, the model follows instructions more reliably if the material goes at the front of the prompt and the actual instruction goes at the back.
- When fixing an ambiguous prompt, approach it by pointing out "what is missing" item by item and filling each in one at a time.

## The Three Pieces of a Clear Instruction: Context, Task, Output Format

![Three pieces, context, task, and output format, flow into the model and become a single response](/diagrams/en/ccar-f-w2-prompt-anatomy.svg)

| Piece | Role | Problem when missing |
|---|---|---|
| Context | Background information, reference material, constraints to respect | The model fills in assumptions however it likes |
| Task | The instruction on what to actually do | The model narrows or widens the scope of the request on its own |
| Output format | Length, structure, tone | The format differs each time, making the next step (parsing, review) unstable |

- The three pieces don't have to be long. A prompt that is short but has all three is more stable than a long prompt that is missing one.

## Rewriting an Ambiguous Prompt

| | Ambiguous version | Fixed version |
|---|---|---|
| Instruction | "Summarize these meeting notes" | "Summarize the meeting notes below. Be sure to include the decisions made and the next owner" |
| Context | (none) | The full meeting notes provided, wrapped in a `<meeting_notes>` tag |
| Format | (none) | "At most 5 bullets, each bullet one sentence" |

> ⚠️ **Trap**: If you instruct the format only loosely in words, like "summarize in as much detail as possible," the response length varies wildly each time. You have to nail down the length and structure with concrete numbers or shapes for the format to stabilize.

- When you get an ambiguous prompt, check it in the following order.
  1. Is there context — is all the information the model needs to know as its premises included?
  2. Is the task specific — does it say "by what criteria and how" to organize, rather than just "tidy this up"?
  3. Is there an output format — are length, structure, and tone stated?
  4. Is there a success criterion — by what will you judge whether the result is right?

## How Instruction Order Affects Results

- Put the input material (documents, data, long reference text) at the **front** of the prompt, and the actual instruction or question at the **back**.
- This creates a structure where, after reading all the reference material, the model confirms once more at the end "what it is being asked to do now," so it follows the instruction more reliably.
- If the boundary between material and instruction is vague, the model may misread a sentence inside the material as an instruction — how to separate this boundary clearly with tags is covered in Day 3 (examples and structure).

## Why You Should Write the Success Criteria Too

- "Summarize it well" has no criterion for "well." Without a criterion, neither the model nor the person reviewing the result knows what to aim for.
- A success criterion can be short — even one line such as "keep numbers exactly as in the original, and add no opinions" is enough.
- If you write the success criteria in advance, you can reuse the very same criteria later when evaluating "does this prompt work well?" This connection is covered in earnest from Day 7 (evaluation first).

## 📖 Glossary

- **Explicitness** : The degree to which an instruction is written concretely, leaving no room for interpretation.
- **Providing context** : Including in the prompt the background, reference material, and constraints the model needs to make its judgment.
- **Instruction order** : The order in which reference material and the actual instruction are placed in a prompt. Material first, instruction last is more stable.
- **Success criteria** : A concrete yardstick for judging whether the result is right.
- **Ambiguous prompt** : An instruction missing one or more of context, task, format, and criteria, so that interpretation splits several ways.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason the prompt "Analyze this data" is ambiguous?

A) It is written in Korean  
B) The sentence is too short  
C) It uses polite speech  
D) The instruction on by what criteria and how to analyze, and the output format, are missing  

**Answer: D**  
Explanation: Ambiguity is not a matter of length or language but arises when the specificity of the task (by what criteria) and the output format are missing. With "analyze this" alone, the model cannot know from what perspective or in what format it should answer.

---

**Question 2.** When putting both a long reference document and the actual instruction into a prompt, which arrangement is more stable?

A) The order of arrangement has no effect on the result  
B) Mix the document and the instruction in a single sentence  
C) Put the document first and the instruction after  
D) Write the instruction first and attach the document after  

**Answer: C**  
Explanation: If you present the reference material first and put the actual instruction after, it becomes a structure where the model, having read all the material, confirms once more at the end "what it is being asked to do now," and so it follows the instruction more reliably.

---

**Question 3.** Which of the following instructions specifies the output format most concretely?

A) "Summarize in at most 5 bullets, each bullet one sentence"  
B) "Explain it in detail"  
C) "Tidy it up reasonably and tell me"  
D) "Summarize it"  

**Answer: A**  
Explanation: It nails down the length (at most 5) and the structure (bullets, one sentence) with numbers and shapes. The rest are expressions like "reasonably" and "in detail" whose standard can be interpreted differently by different people.

---

**Question 4.** What is the most appropriate item to check first when inspecting an ambiguous prompt?

A) Whether it is polite speech or casual speech  
B) Whether it is in English or Korean  
C) How many characters it has  
D) Which of context, task, output format, and success criteria is missing  

**Answer: D**  
Explanation: The cause of ambiguity is usually one of omitted context, an unclear task, an unspecified format, or no success criteria. Checking these four item by item and filling in the missing pieces is the rewriting procedure.
