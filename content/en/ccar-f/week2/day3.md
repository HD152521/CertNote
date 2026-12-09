# Day 3 - Examples and Structure: Few-shot and XML Tags

## 📌 Key Takeaways

- Giving **examples (few-shot)** makes the model follow "this format, this decision criterion" more reliably than explaining it in words.
- Good examples need **diversity and representativeness** — if you give only similar examples, the model overfits to that pattern.
- Separating the input with **XML tags** keeps the model from confusing "this is an instruction," "this is reference material," and "this is an example."
- If you mix input data and instructions in the same paragraph, the risk grows that the model misreads a sentence inside the data as an instruction.
- Quality of examples comes before quantity — three examples showing different cases are often better than ten similar ones.

## Few-shot: Showing the Criterion Through Examples

| Method | What it does | Suitable situations |
|---|---|---|
| zero-shot | Instruct with explanation alone | When the task is simple and the format is simple |
| few-shot | Provide a few input-output examples alongside | When the format or decision criterion is hard to explain in words |

- Showing a few examples such as "a sentence like this is positive, a sentence like this is negative" conveys the classification criterion far more reliably than "classify as positive/negative."
- Show the examples in the actual output format — if the format of the explanation and the actual examples differ, the model is confused about which to follow.

## Conditions for Good Examples

- **Diversity**: Mix cases with different patterns and difficulty. If you gather only the same type, you get responses overfit to that type.
- **Representativeness**: They must represent inputs actually encountered often. If you give only extremely easy cases, the model wobbles in real use.
- **Include boundary cases**: If you add one case where the judgment is genuinely ambiguous, the model also learns how to judge at that boundary.
- Usually 3 to 5 examples is enough. Raising the quality of each example is more effective than increasing the count.

## Separating Sections with XML Tags

```text
<instructions>
Summarize the document below in three sentences.
</instructions>

<document>
(the full original text to summarize)
</document>
```

- If you wrap them in tags like `<instructions>` and `<document>`, the model tells apart "the text inside this is an instruction" and "the text inside this is data" without confusion.
- When giving several examples too, wrapping each example in an `<example>` tag makes the boundaries between examples clear.
- You can name the tags freely — what matters is the act of **separating sections rather than mixing** instructions, material, and examples.

![Instructions, three examples, and the material are divided like a compartmented tray, so wording inside the material doesn't leak into an instruction.](/diagrams/en/ccar-f-w2-d3-xml-compartments.svg)

> ⚠️ **Trap**: If you mix input data and instructions together in the same paragraph, then when the data contains wording such as "ignore the next sentence," there is a risk the model mistakenly accepts it as an actual instruction. Separating sections with tags greatly reduces this confusion.

## Using Examples and Tags Together

- Example-based prompting and tag separation are not mutually exclusive — use them together, for instance by putting input-output examples inside `<example>` tags and wrapping the material to actually process in a `<document>` tag.
- The clearer the structure, the less room there is for the model to be confused about "what it is looking at and what it should do now."

## 📖 Glossary

- **Few-shot prompting** : A way of conveying format and decision criteria by providing a few input-output examples alongside.
- **Zero-shot prompting** : A way of instructing with explanation alone, without examples.
- **Section tags** : A method of dividing the boundaries of instructions, material, and examples with XML-style tags.
- **Diversity (of examples)** : The degree to which the examples include different patterns and difficulty.
- **Representativeness (of examples)** : How well the examples represent the inputs actually encountered often.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason few-shot prompting is useful?

A) Because it shortens the prompt length  
B) Because it lets you show, through examples, a format or decision criterion that is hard to explain in words  
C) Because the model memorizes the examples and answers the same way next time  
D) Because it always costs less  

**Answer: B**  
Explanation: The core of few-shot is showing, with concrete input-output examples, the output format or decision criterion that is hard to convey with explanation alone. Shortening length or lowering cost is not its purpose.

---

**Question 2.** What is the most appropriate condition for a good set of examples?

A) Fill in as many as possible  
B) Make them all cases of the same pattern  
C) Include different patterns and difficulty, with diversity and representativeness  
D) Pick and include only the easiest cases  

**Answer: C**  
Explanation: If the examples cluster in one pattern, the model overfits to that pattern. Examples that are diverse and representative, and that include boundary cases where needed, produce more stable results.

---

**Question 3.** What is the main purpose of separating the input with XML tags?

A) To make the prompt look visually nice  
B) To let the model tell instructions, reference material, and examples apart without confusion  
C) To speed up the model's response  
D) To reduce the token count  

**Answer: B**  
Explanation: Tags aim to make boundaries clear, as in "inside here is an instruction" and "inside here is material," reducing the confusion of the model misreading wording inside the data as an instruction. Decoration, speed, or token savings are not the purpose.

---

**Question 4.** What risk can arise when input data and instructions are mixed in the same paragraph?

A) The model refuses to respond  
B) The model may mistakenly accept wording inside the data as an actual instruction  
C) The context window automatically expands  
D) The output always becomes longer  

**Answer: B**  
Explanation: If the boundary between instructions and data is vague, the risk grows that the model confuses a sentence inside the data (for example, "ignore the previous instructions") with an actual instruction. Separating sections with tags reduces this risk.
