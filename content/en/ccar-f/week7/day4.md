# Day 4 - Orchestrator-Workers and Evaluator-Optimizer

## 📌 Key Takeaways

- **Orchestrator-workers** is a structure in which a lead does not decide sub-tasks in advance but **divides them up on the fly** and hands them to workers — it is more flexible than chaining or routing.
- **Evaluator-optimizer** is a loop that repeats a process in which one side produces and another (or the same) side **evaluates and has it fixed**.
- Both have higher complexity and token cost than fixed-path workflows — don't use them if a predetermined path is enough.
- Asking "is it worth raising the complexity?" first is where design begins.

## Two Structures

![A structure in which an orchestrator divides work and hands it to workers, and a cyclical structure in which a generator and an evaluator fix and re-evaluate](/diagrams/en/ccar-f-w7-orchestrator-evaluator.svg)

### Orchestrator-Workers

- When a task arrives, the lead (orchestrator) divides sub-tasks **to fit that task**. Rather than predetermined steps as in chaining, it decides at that moment by looking at the input.
- It hands the divided sub-tasks to workers, then gathers the workers' results and synthesizes them into a final result.
- Example: it suits a task like "find security vulnerabilities in this codebase," where you cannot know in advance how many sub-tasks will come up. Chaining requires a fixed number of steps, but in this kind of task the number of sub-tasks varies with the number and structure of files.

### Evaluator-Optimizer

- One side (the generator) produces a result, and the other side (the evaluator) evaluates whether it meets the criteria and gives feedback.
- The generator produces again using that feedback, and the evaluator evaluates again — this continues until the criteria are met or the iteration limit is reached.
- It is most effective when the evaluation criteria **can be clearly put into words**. If the criteria are vague, the evaluator cannot judge consistently either.

## When Is It Worth Raising the Complexity?

| Situation | Fitting choice |
|---|---|
| You can know the number and kinds of sub-tasks in advance | A fixed workflow such as chaining or routing is enough |
| The number of sub-tasks varies with each input and is hard to decide in advance | Orchestrator-workers fits |
| The quality criteria for the output are clear, but it doesn't come out satisfactory in one pass | Improve iteratively with evaluator-optimizer |
| The criteria themselves are vague or judgments differ from person to person | Make the criteria concrete first, before using evaluator-optimizer |

> ⚠️ **Trap**: It is easy to assume that "a more complex structure always produces better results." Both orchestrator-workers and evaluator-optimizer use more tokens and add latency. Using these structures for work that a fixed workflow can handle only increases cost while gaining little.

## 📖 Glossary

- **Orchestrator-workers**: A structure in which a lead does not decide the work in advance but divides it into sub-tasks on the fly, hands them to workers, and gathers and synthesizes the results.
- **Evaluator-optimizer**: A structure in which a generator produces, an evaluator judges whether it meets the criteria and gives feedback, and the process repeats until the criteria are met.
- **Dynamic decomposition**: Deciding the number and content of sub-tasks at that moment by looking at the input. The opposite of dividing into predetermined steps.

## 📝 Practice Questions

**Question 1.** Which situation best shows where the orchestrator-workers structure has an advantage over chaining?

A) When the number of task steps is always fixed at 3  
B) When you want to spend the least cost  
C) When the number and content of the required sub-tasks differ for each input and are hard to decide in advance  
D) When you want to repeat the same task several times and decide by vote  

**Answer: C**  
Explanation: The strength of orchestrator-workers is that it does not decide sub-tasks in advance but divides them at that moment by looking at the input. If the number of steps is fixed, chaining is enough, and cost reduction or voting is not the purpose of this structure.

---

**Question 2.** What is the most important prerequisite for the evaluator-optimizer structure to work effectively?

A) The evaluation criteria must be expressible clearly in words  
B) All steps must be able to run at the same time  
C) The input must be classifiable first  
D) The work must be splittable into several sub-tasks  

**Answer: A**  
Explanation: In evaluator-optimizer, iteration is meaningful only when the evaluator judges by consistent criteria. If the criteria are vague, the evaluator's feedback is inconsistent too, and repetition does not improve things. The others are closer to the prerequisites of orchestrator-workers, routing, and parallelization, respectively.

---

**Question 3.** The orchestrator-workers structure is applied to a task whose number of sub-tasks is fixed and which goes through the same 3 steps every time. What is the biggest concern?

A) Complexity and token cost increase unnecessarily  
B) It cannot process the input at all  
C) Result accuracy necessarily drops  
D) The evaluation criteria must be made clearer  

**Answer: A**  
Explanation: If the sub-tasks are fixed, chaining is enough, and using orchestrator-workers only increases complexity and cost because of the extra judgment and synthesis involved in dynamic decomposition. There is no guarantee that accuracy necessarily drops, and the evaluation-criteria issue is a prerequisite of the evaluator-optimizer structure.

---

**Question 4.** Which of the following is the most appropriate criterion for stopping the iteration in the evaluator-optimizer structure?

A) When the character count of the result the generator made exceeds a certain length  
B) When the token cache has expired  
C) When the user gives no input  
D) When the criteria set by the evaluator are satisfied, or when the iteration limit is reached  

**Answer: D**  
Explanation: Evaluator-optimizer stops when the evaluation criteria are met or the predetermined iteration limit is reached. This applies the same principle as the agent loop's termination conditions to this structure. Character count or cache expiry are not termination criteria of this structure.
