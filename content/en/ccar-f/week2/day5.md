# Day 5 - Structured Output

## 📌 Key Takeaways

- When you need output in a fixed format such as JSON, using a feature that **enforces the format with a schema** is more stable than instructing in words "please match this format."
- **A format guarantee and a content guarantee are different problems** — a schema guarantees only that "the fields come out in the right shape"; whether the values are factually correct must be checked separately.
- In case the format breaks, always put **validation and retry** logic on the app side, not in the model.
- Instructing in words only, showing the format through examples, and enforcing it with a schema differ in stability.
- There are also ways to receive structured output in the Agent SDK and elsewhere, and the basic principle (format guarantee vs content guarantee) is the same as when calling the API directly.

## Three Ways to Get Output in a Fixed Format

| Method | What it does | Stability |
|---|---|---|
| Instruct in words | Request with explanation alone, like "answer in JSON" | Lowest — the format occasionally breaks |
| Show with examples | Provide examples of the desired format via few-shot | Medium — more stable than instructing in words |
| Enforce with a schema | Define fields and types in a schema and force output into that shape | Highest — the format itself is guaranteed |

- You can mix the three. If you enforce the format with a schema while also giving examples, the schema guarantees the format and the examples help with the nuance of the content.

## A Format Guarantee Differs from a Content Guarantee

> ⚠️ **Trap**: Passing the schema does not guarantee that the content of the values is factually correct. A schema enforces only the **shape**: "this field must be a string," "this field must be a number." Whether a number is actually the right value, or whether the string's content is true, depends on the model's judgment and must be verified separately.

- Format guarantee: Does the response follow the specified structure (field names, types, whether required)?
- Content guarantee: Are the values in the response actually accurate and true to the facts?
- The schema-enforcement feature is responsible only for the former. The latter must be handled separately with techniques that reduce hallucination (providing source documents, requiring citations, and so on).

## When the Format Breaks: Validation and Retry

- Even with schema enforcement, cases can still occur where parsing fails or a required field is empty — design on that assumption.
- When the app receives a response, it **validates first**, and if validation fails, it has retry logic that tells the model about the failure and requests again.
- Put a limit on retries too — if you retry indefinitely, when the cause of the failure lies elsewhere (for example, a contradiction in the input itself), only cost piles up.

![A schema guarantees only the format and values must be checked separately, and on validation failure the app-side loop requests again within a limit.](/diagrams/en/ccar-f-w2-d5-schema-vs-content.svg)

## 🧪 Hands-on

- Pick one of your own real tasks (for example, summarizing meeting notes or classifying inquiry emails) and write the prompt in two versions.
  - **Ambiguous version**: Instruct with just a single sentence, with no context, format, or success criteria.
  - **Fixed version**: Write context, task, and output format separately, and add one line of success criteria.
- Self-evaluate the two versions with the 5-item checklist below: ① Explicitness (is the instruction specific?) ② Context (is the needed background there?) ③ Format (are length and structure stated?) ④ Examples (are there few-shot examples if needed?) ⑤ Sectioning (are material and instructions separated with tags?).
- Optional: If you have an account, put the two versions as they are into the Claude web app and compare the responses. Even without an account, the hands-on is complete with the checklist evaluation alone.

## 📖 Glossary

- **Structured output** : A model response in a fixed format such as JSON.
- **Schema constraint** : A feature that defines field names, types, and whether required in a schema and forces output into that shape.
- **Format guarantee** : The guarantee that a response follows the specified structure.
- **Content guarantee** : The guarantee that the values in a response are factually correct. It is separate from schema enforcement.
- **Validation and retry** : A handling approach that checks the format after receiving a response and, on failure, requests again within a limit.

## 📝 Practice Questions

**Question 1.** What is the most stable way to get output in a fixed format?

A) Instruct only in words, "answer in JSON"  
B) Enforce the output format with a schema that defines fields and types  
C) Specify no output format at all  
D) Have the user fix the format themselves  

**Answer: B**  
Explanation: Instructing in words only can occasionally break the format. Enforcing it by defining fields and types in a schema is the most stable way to guarantee the format itself.

---

**Question 2.** Which most accurately pairs what a schema constraint guarantees with what it does not?

A) It guarantees both format and content  
B) It guarantees the format (structure and types) but not the content (whether the values are factually true)  
C) It guarantees the content but not the format  
D) It guarantees neither  

**Answer: B**  
Explanation: A schema only enforces the shape, such as field names, types, and whether required; it does not take responsibility for whether the values held inside are factually correct. The accuracy of the content must be verified separately.

---

**Question 3.** What must be considered together when designing an app that uses structured output?

A) Never validate the response  
B) Validation and retry logic in case the format breaks  
C) Don't use a schema at all  
D) Repeat retries without limit  

**Answer: B**  
Explanation: Even with schema enforcement, parsing failures or missing required fields can occur. Validating the response on the app side and having retry logic with a limit is a stable design.

---

**Question 4.** Which is the most appropriate description of using few-shot examples and schema enforcement together?

A) They are mutually exclusive and cannot be used together  
B) They can be used together, with the schema guaranteeing the format and the examples helping with the nuance of the content  
C) Using them together always breaks the format  
D) Only one of the two may be used to avoid legal problems  

**Answer: B**  
Explanation: Schema enforcement and providing examples play different roles. While the schema guarantees the structural format, examples can help convey the nuance of content such as tone or decision criteria, so the two can be used together.
