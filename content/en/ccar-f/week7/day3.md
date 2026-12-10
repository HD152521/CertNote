# Day 3 - Workflow Patterns: Chaining, Routing, Parallelization

## 📌 Key Takeaways

- **Chaining** passes through steps in order, **routing** sends input down different paths depending on what it is, and **parallelization** runs several tasks at the same time.
- All three are **workflows** — they differ from an agent, which decides its next action for itself at every moment, in that the path is set in advance.
- Workflows have high predictability and are easy to debug, but are weak in situations not decided in advance.
- Placing a **validation point** between chaining steps can prevent a wrong intermediate result from being passed on to the next step as is.

## Three Patterns

![Chaining flows in a line, routing flows in branches, and parallelization flows in a shape that splits and then merges](/diagrams/en/ccar-f-w7-workflow-patterns.svg)

| Pattern | Flow | Fits when |
|---|---|---|
| Chaining | Passes through steps A → B → C in order | The work can be divided into distinct sub-steps, and each step uses the previous step's output directly as its input |
| Routing | Classifies the input first, then sends it down a different path depending on the classification | A different treatment or prompt suits each type of input (e.g., a different owner for each type of inquiry) |
| Parallelization | Runs the same task several times at once and combines the results (sectioning or voting) | Splitting independent sub-tasks to run separately (sectioning), or running the same task several times to raise confidence (voting) |

## Validation Points Between Chaining Steps

- In chaining, the output of the previous step becomes the input of the next, so an error that arises early carries straight through.
- If you place a **point that checks whether the output is in the expected form** between steps, errors are caught before they pass to the next step.
- Example: in a "summarize document → translate → polish tone" chain, placing a point after the summary step that checks "did the summary leave out the key figures from the original?" prevents the translation step from receiving wrong input in the first place.

![A validation point after the summary step catches an error before it passes to the translation step](/diagrams/en/ccar-f-w7-d3-chain-gate.svg)

## When a Workflow Beats an Agent

- When you know the task path in advance and it rarely changes.
- When you want the same input to be handled by the same path, so predictability of results matters.
- When debugging and cost estimation need to be easy — with a fixed path, it is easy to gauge how much is spent at which step.

> ⚠️ **Trap**: It is easy to assume that using "parallelization" always makes things faster. Sectioning (splitting independent sub-tasks) reduces time, but voting (running the same task several times and reconciling the results) is used to raise **confidence** rather than save time. The two have different purposes.

## 📖 Glossary

- **Chaining**: A workflow pattern that passes through steps in order, using the previous step's output as the next step's input.
- **Routing**: A workflow pattern that classifies the input first and sends it down a different path depending on the classification.
- **Parallelization**: A pattern that runs several tasks at the same time. It divides into sectioning, which splits independent tasks, and voting, which runs the same task several times and reconciles the results.
- **Predictability vs. flexibility**: The trade-off between fixing the path in advance so results are easy to predict and letting the model judge for itself depending on the situation.
- **Intermediate output validation**: Placing a point between chaining steps that checks whether the output is in the expected form.

## 📝 Practice Questions

**Question 1.** Which pattern best fits a structure that receives a customer inquiry and processes it in the order "first translate the language, then analyze the sentiment, and finally generate a response"?

A) Chaining  
B) Routing  
C) Parallelization (voting)  
D) Agent loop  

**Answer: A**  
Explanation: A structure where translation → sentiment analysis → response generation follow a fixed order and each step's output becomes the next step's input is chaining. It is not routing because it doesn't classify the input and send it down different paths, and it is not parallelization because it doesn't run things several times at once.

---

**Question 2.** Which pattern best fits sending VIP customer inquiries and regular customer inquiries to different prompts and handling procedures?

A) Chaining  
B) Routing  
C) Parallelization (sectioning)  
D) Orchestrator-workers  

**Answer: B**  
Explanation: Classifying the input (the inquiry) by type (VIP/regular) first and sending it down a different path according to that classification is the definition of routing. Chaining is a single path with a fixed order, and parallelization focuses on simultaneous processing.

---

**Question 3.** Having the same text evaluated independently three times and making the final judgment by majority vote is an example of which pattern?

A) Chaining  
B) Routing  
C) Parallelization (voting)  
D) Session handoff  

**Answer: C**  
Explanation: Running the same task several times at once and combining the results by vote is the typical example of the voting form of parallelization. It is neither a move through ordered steps (chaining) nor a branch of paths based on input classification (routing).

---

**Question 4.** What is the most direct reason to place validation points between steps in a workflow built with chaining?

A) To always make overall processing faster  
B) To prevent an error in an earlier step from carrying straight through to the next step  
C) To eliminate token costs entirely  
D) To run several tasks at the same time  

**Answer: B**  
Explanation: Chaining is a structure in which the previous step's output becomes the next step's input, so errors easily propagate as is. Placing a validation point between steps that checks whether the output is in the expected form can cut off this propagation. Speed improvement and simultaneous processing are not the purpose of these points.
