# Day 2 - Translating Requirements into Workflows

## 📌 Key Takeaways

- Business requirements can't be designed as they are. You first have to break them into **steps, decision points, and inputs/outputs** before it becomes clear what to hand to the LLM.
- Assign each step one of **a single call, a workflow, or an agent**, and record the reason for the choice.
- Don't pick the structure that "looks smarter"; pick the structure that fits that step's **input variety and difficulty of judgment**.
- Mark the points where a human intervenes (approval, review, exception handling) and the path taken on failure during the decomposition stage.
- The result of this decomposition becomes the input for the rest of this week (multi-agent patterns, comparing alternatives, long-running architecture).

## Why Decompose First Instead of Designing Right Away

- If you receive a requirement as a single sentence like "build an automatic response system," sub-tasks of completely different difficulty are mixed inside it.
- If you design without decomposing, it's easy to hand the whole thing to the most complex structure (an agent) — raising cost, latency, and unpredictability even for the simple sub-tasks.
- Conversely, if you hand the whole thing to the simplest structure (a fixed template), quality drops on the sub-tasks that need judgment.

## Breaking Into Steps and Decision Points

![A business requirement is broken into three steps, each assigned a single call, workflow, or agent, with human intervention points between steps](/diagrams/en/ccar-p-w1-requirement-decompose.svg)

- **Step**: a unit of work that takes an input and produces an output. Break each step small enough to be validated independently.
- **Decision point**: the place between steps where "what to do next" branches. If the condition is simple, leave it to code; if the condition is complex or needs natural-language judgment, leave it to the model.
- **Inputs/outputs**: state what goes into and out of each step. A step with unclear inputs and outputs is a sign it hasn't been broken down enough yet.

## Assigning a Structure to Each Step

| Structure | When it fits | In this example |
|---|---|---|
| Single call | The input is relatively simple and judgment ends in one pass | Inquiry classification (picking one category) |
| Workflow | The step order is clear and repeated, and intermediate validation points can be placed | Policy lookup (finding documents by a fixed procedure and checking conditions) |
| Agent | The input is varied, and it's hard to decide in advance how many steps are needed | Drafting the answer (finding reference material on its own and composing sentences suited to the situation) |

- The assignment criterion is not "is this task more important?" but **"how varied is this step's input, and can the number of steps needed be known in advance?"**
- Even for the same requirement, the assignment can differ if the variety of sub-tasks differs between companies — don't copy the table as is; first check the input variety in your own situation.

> ⚠️ **Trap**: Just because the single hardest step in the overall flow needs an agent, don't bundle the whole pipeline into one agent. Cost, latency, and unpredictability rise for the easy steps as well. Assign step by step.

## Human Intervention Points and Failure Paths

- Criteria for where human intervention is needed: **actions that are hard to undo** (sending, payment, account changes), **low-confidence judgments**, and **responses with regulatory or legal risk**.
- Write the failure path in the decomposition stage too — if a tool call fails, whether it retries, after how many retries it hands off to a person, and what information it passes along when it hands off.
- If you add these two as columns in the decomposition table, a design review can immediately confirm "who is responsible for this path?"

## 📖 Glossary

- **Task decomposition** : breaking a large requirement into small steps that can be validated independently.
- **Decision point** : the place in the workflow where the next action branches. It may be a code conditional or a model's judgment.
- **Input variety** : how diverse the inputs entering that step are. The more varied they are, the more judgment is needed over pre-set rules.
- **Human intervention point** : a place designed so that a person's approval or review is required for hard-to-undo or low-confidence judgments.
- **Escalation** : the path for handing off to a person when automated processing fails or hits a limit.

## 📝 Practice Questions

**Question 1.** What is the most important reason to decompose a business requirement before going into design?

A) Without decomposition the document gets shorter and is inconvenient to read  
B) Sub-tasks differ in difficulty and input variety, and without decomposition it's easy to push the whole thing into one structure (usually the most complex one)  
C) Decomposition is merely a formal procedure to show customers  
D) Decomposition always reduces cost  

**Answer: B**  
Explanation: A single requirement mixes sub-tasks of different difficulty. Designing without decomposition hands even the easy tasks to the most complex structure, raising cost, latency, and unpredictability together.

---

**Question 2.** What is the key criterion for deciding whether to assign a single call, a workflow, or an agent to a step?

A) How important that step is to the business  
B) The variety of the input, and the degree to which the number of steps needed can be known in advance  
C) The structure the responsible developer usually prefers  
D) Whichever of the three looks like the newest technology  

**Answer: B**  
Explanation: A single call fits when the input is simple and judgment ends in one pass; a workflow fits when the order is clear and repeated; an agent fits when the input is varied and the number of steps needed is hard to decide in advance. You must not choose by importance or preference.

---

**Question 3.** When only one step of the overall pipeline needs complex judgment, what is the right design direction?

A) Bundle the whole pipeline into one agent and hand the easy steps to it as well  
B) Make only that step an agent, and assign the remaining easy steps separately as single calls or workflows  
C) Omit the complex step entirely  
D) Replace every step with a fixed template  

**Answer: B**  
Explanation: You must assign the structure that fits each step separately. Bundling everything into an agent raises cost, latency, and unpredictability even for the easy steps.

---

**Question 4.** Which is the most appropriate situation for placing a human intervention point?

A) A simple lookup that is easy to undo  
B) A classification task with high confidence and no regulatory risk  
C) A hard-to-undo or low-confidence judgment such as payment or an account change  
D) Placing it identically at every step without exception  

**Answer: C**  
Explanation: Actions that are hard to undo, low-confidence judgments, and responses with regulatory or legal risk are the typical conditions that need human intervention. If you route even simple lookups and high-confidence classifications through a person, the benefit of automation disappears.
