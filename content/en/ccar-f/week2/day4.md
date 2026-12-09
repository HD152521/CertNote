# Day 4 - Making the Model Think: Reasoning and Extended Thinking

## 📌 Key Takeaways

- Even the instruction "think step by step, then answer" alone can raise the accuracy on complex problems — this is **reasoning elicitation**.
- **Extended thinking** is a feature that has the model reason at greater length in a separate **thinking block** before giving its answer.
- Extended thinking helps with multi-step reasoning and complex judgments, but for simple lookups or short responses it can only add cost and latency.
- You control the amount of tokens to spend on thinking with the **thinking budget**; the larger the budget, the deeper the model weighs things, but cost and latency grow along with it.
- Handle the thinking block separately from the final answer — showing the reasoning process itself to the user as if it were the final conclusion can cause confusion.

## The Simplest Way to Elicit Reasoning

- Instructions like "think step by step" or "lay out the grounds before the conclusion" alone raise accuracy on complex calculation and logic problems.
- This is not a separate feature but an **instruction inside the prompt** — it merely prompts the model to spell out its intermediate reasoning inside the response.
- For a simple lookup or a question that needs only a one-line answer, such an instruction can only add needless verbosity.

## What Extended Thinking Is

![A normal response goes straight from question to answer, while extended thinking inserts in the middle a thinking block that reasons within the thinking budget](/diagrams/en/ccar-f-w2-thinking-budget.svg)

| Aspect | Normal response | Extended thinking |
|---|---|---|
| Flow | Question → answer | Question → thinking block (reasoning) → answer |
| Reasoning process | May come mixed into the response body | Separated into its own block |
| Suitable tasks | Simple lookups, short responses | Multi-step reasoning, complex judgments |

- Unlike "reasoning elicited by a prompt," extended thinking is a feature that sets aside a dedicated thinking space and budget the model can use.

## When to Turn It On and When to Turn It Off

| Situation | Extended thinking | Reason |
|---|---|---|
| Complex multi-step math or logic problems | On | Accuracy rises only with deep deliberation |
| Design judgments that must satisfy several constraints at once | On | The trade-offs between constraints must be weighed thoroughly |
| Simple classification, short lookups | Off | Even if reasoning gets longer, the accuracy gain is small and only cost and latency grow |
| Real-time responses with strict latency | Off | Thinking time translates directly into latency |

> ⚠️ **Trap**: Setting the thinking budget large no matter what does not always make the model more accurate. If the task is simple, more room to reason leaves nothing more to weigh and only adds cost and latency. Set the budget to match the complexity of the task.

## How to Handle the Thinking Block

- The thinking block is an intermediate process showing "how the model reached that answer," and it differs in nature from the final answer.
- When producing a result to show the user, it is common to pass along only the final answer rather than exposing the thinking block as is.
- For debugging or review purposes, you can look into the thinking block separately — use it to check what assumptions the model reasoned from.

## 📖 Glossary

- **Reasoning elicitation** : A prompt technique that has the model spell out intermediate reasoning with instructions such as "think step by step."
- **Extended thinking** : A feature that has the model reason at greater length in a separate thinking block before giving an answer.
- **Thinking block** : The area, separate from the final answer, where the reasoning process is held in extended thinking.
- **Thinking budget** : The upper limit on the amount of tokens that can be spent in the thinking block. The larger it is, the deeper the deliberation, but cost and latency also grow.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason the instruction "think step by step, then answer" raises accuracy?

A) Because the model responds faster  
B) Because it prompts the model to spell out its intermediate reasoning in the response, so it judges more carefully on complex problems  
C) Because it reduces the token count  
D) Because it always produces a shorter answer  

**Answer: B**  
Explanation: An instruction to think step by step prompts the model to go through intermediate reasoning rather than jumping straight to the conclusion. This process helps raise accuracy on complex calculation and logic problems.

---

**Question 2.** Which is the most appropriate situation for turning on extended thinking?

A) A simple yes/no classification  
B) A complex design judgment that must satisfy several constraints at once  
C) A real-time chatbot response with strict latency  
D) A task that returns a fixed phrase as is  

**Answer: B**  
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

A) Always show the thinking block to the user as is, like the final answer  
B) Handle the thinking block and the final answer separately, and usually pass along only the final answer to the user  
C) Delete the thinking block and use it for nothing  
D) If there is a thinking block, the final answer can be omitted  

**Answer: B**  
Explanation: The thinking block is the reasoning process and differs in nature from the final answer. Usually only the final answer is passed along to the user, and the thinking block is looked into separately for debugging or review when needed.
