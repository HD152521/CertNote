# Day 4 - Model Selection and Cost Trade-offs

## 📌 Key Takeaways

- A model family is a trade-off across three axes: quality, latency, and cost - you cannot maximize all three at once.
- **Model routing**: tasks differ in difficulty and importance, so send easy tasks to a lighter model to lower overall cost.
- Pricing bills input tokens and output tokens separately, and with **caching and batch processing** the actual cost can come in below list price.
- Specific prices and model names change often - these notes cover **decision criteria**, and you should always check exact figures in the official pricing and model documentation (write down the date you checked).
- On the last day of this week (P32), we continue from this model choice to "how do you manage it when versions change."

## The Quality, Latency, and Cost Trade-off

| Axis | What happens when you raise it | What it typically trades against |
|---|---|---|
| Quality | Handles more complex reasoning and judgment more accurately | Usually latency grows and cost rises |
| Latency | Responses get faster | Using a smaller or faster model may lower quality |
| Cost | Lowering it makes it easier to scale up operations | Switching to a smaller model may lower quality on complex tasks |

- Using "the single best model" for every task is not always the right strategy. Choosing a model that fits the task difficulty gives better quality for the overall cost.

## Lowering Cost with Model Routing

![A router structure that sends easy tasks to a lighter model and hard tasks to a larger model](/diagrams/en/ccar-p-w2-model-routing.svg)

- If you send every request to the largest model, quality is stable but cost grows unnecessarily.
- A router first judges the difficulty and importance of the task, and sends simple work such as classification and extraction to a lighter model, and complex reasoning or hard-to-reverse judgments (payment approval, etc.) to a larger model.
- Things to consider when setting routing criteria:

| Criterion | Question |
|---|---|
| Task complexity | Does it need step-by-step reasoning, or is simple pattern matching enough? |
| Cost of failure | If it is wrong, is it easy or hard to undo (payments, legal judgments, etc.)? |
| Response speed requirement | Does the user expect an immediate response, or can it be handled in a batch? |

> ⚠️ **Trap**: If you set routing criteria by "price only," you can make the mistake of sending a hard-to-reverse judgment (for example, refund approval) to a lighter model to save cost. Tasks with a high cost of failure must take priority over price in the routing criteria.

## How Pricing Is Calculated: Input, Output, Cache, Batch

- Pricing usually bills **input tokens** and **output tokens** separately - if you send a long context fresh every time, input cost piles up.
- With **prompt caching** (covered in Day 2-7), you can reduce the reprocessing cost of the repeated fixed parts (system prompt, tool definitions).
- **Batch processing** lowers the unit price by grouping work that does not need a real-time response (such as overnight bulk classification).
- Check the exact per-token price, cache discount rate, and batch discount rate in the official pricing documentation - the figures change, so do not hard-code them in your notes.

## Model Selection Procedure (remember the procedure, not the numbers)

1. Split the work by type (classification, generation, complex reasoning, etc.).
2. Set the required quality level and cost of failure for each type.
3. Check the official model overview and pricing documentation, and pick candidate models that fit each type (record the date you checked).
4. Test with representative cases and measure quality, latency, and cost.
5. Check whether caching or batching can lower the cost further.

## 📖 Glossary

- **Model routing** : A design that distributes requests to different model families according to task difficulty and importance.
- **Input tokens / output tokens** : The text sent to the model (input) and the text the model generates (output). They are counted separately as billing units.
- **Batch processing** : A method that lowers the unit price by grouping and processing requests that do not need a real-time response.
- **Cost of failure** : The cost or difficulty of undoing the result when the model's judgment is wrong. Hard-to-reverse work, such as payments and legal judgments, has a high cost of failure.

## 📝 Practice Questions

**Question 1.** What is the most common problem with a design that sends every request only to the largest, most expensive model?

A) Response quality always gets worse  
B) Cost grows unnecessarily even for simple tasks  
C) The model cannot respond at all  
D) Caching cannot be used at all  

**Answer: B**  
Explanation: A large model gives stable quality, but simple tasks cost the same. Routing that splits work to models matched to task difficulty gives better quality for the overall cost.

---

**Question 2.** Which is the most appropriate reason not to consider price alone when setting model routing criteria?

A) Price changes often anyway, so it cannot be used as a criterion  
B) If a hard-to-reverse judgment (such as payment approval) is sent to a lighter model to save cost, the cost of failure can grow  
C) A lower-priced model is always slower, too  
D) Routing has nothing to do with cost  

**Answer: B**  
Explanation: For tasks with a high cost of failure (hard-to-reverse judgments), quality and reliability must take priority over price. Routing by price alone risks leaving an important judgment to a lighter model.

---

**Question 3.** Which situation is best suited to batch processing?

A) A real-time chatbot where users type a question and must get an answer immediately  
B) A job that classifies thousands of inquiries accumulated overnight all at once  
C) Work that needs immediate human confirmation, such as payment approval  
D) Real-time translation where even a one-second delay is unacceptable  

**Answer: B**  
Explanation: Batch processing lowers the unit price by grouping work that does not need a real-time response. It is not suited to real-time work that needs an immediate response.
