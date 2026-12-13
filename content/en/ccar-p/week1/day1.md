# Day 1 - Enterprise Adoption, Requirements, and Multi-Agent Patterns

## 📌 Key Takeaways

**The Big Picture of Enterprise Claude Adoption**

- Enterprise adoption is not about picking a single model; it is about designing five areas together: **model, platform, integration, governance, and operations**.
- The prompts, tools, MCP, context, and agent patterns learned in Foundations mostly fall inside the **integration** area.
- Requirements don't end with functional requirements — you must also collect **non-functional requirements such as security, cost, latency, and compliance**, or you'll end up overturning the design later.
- Each stakeholder asks different questions. If you gather the questions of security, finance, business users, and operations all at once, fewer requirements get missed later.
- This week (the SOL domain) makes this map concrete in the order "workflow design (P46) → multi-agent patterns (P47) → comparing alternatives (P48) → long-running architecture (P49)."

**Translating Requirements into Workflows**

- Business requirements can't be designed as they are. You first have to break them into **steps, decision points, and inputs/outputs** before it becomes clear what to hand to the LLM.
- Assign each step one of **a single call, a workflow, or an agent**, and record the reason for the choice.
- Don't pick the structure that "looks smarter"; pick the structure that fits that step's **input variety and difficulty of judgment**.
- Mark the points where a human intervenes (approval, review, exception handling) and the path taken on failure during the decomposition stage.
- The result of this decomposition becomes the input for the rest of this week (multi-agent patterns, comparing alternatives, long-running architecture).

**Choosing a Multi-Agent Pattern and Its Trade-offs**

- A single agent is the baseline. Use multi-agent only **when what you gain in quality or speed over that baseline exceeds the coordination cost**.
- **Orchestrator-workers**: a lead agent dynamically splits sub-tasks and gathers the results — it fits exploratory work where the scope is hard to fix in advance.
- **Parallelization** is a structure that runs several independent executions at the same time and merges them — it pays off most when the tasks are independent of each other and diverse perspectives are needed.
- Parallelization and multi-agent multiply token cost several times over. First check whether the gain exceeds that cost.
- Coordination cost (passing instructions and results between agents, duplicated work, failure to reach consensus) grows as the number of agents grows.

## The Big Picture of Enterprise Claude Adoption

### The Five-Area Map

![Five areas — model, platform, integration, governance, and operations — sit side by side, with non-functional requirements running through all of them](/diagrams/en/ccar-p-w1-adoption-map.svg)

| Area | Questions it covers | Where it deepens later |
|---|---|---|
| Model | Which model family do we use, and how do we balance cost, latency, and quality? | MPC domain (model selection and version management) |
| Platform | Which path do we use to access it: direct API, a cloud provider, Claude Code, or the Agent SDK? | INT domain (choosing the delivery path) |
| Integration | How do we combine tools, MCP, context, and agent patterns? | The SOL and INT domains as a whole |
| Governance | How do we guarantee permissions, auditing, safety, and compliance? | GOV domain |
| Operations | How do we handle cost, monitoring, incident response, and building team capability? | DEV and LIFE domains |

- Almost everything Foundations covered was concentrated in the single **integration** cell. Professional fills in the other four cells (the business meaning of model selection, platform choice, governance, and operations), and widens integration again to "the scale of internal systems."

### Collect Non-Functional Requirements First

- If you gather only functional requirements ("what should it do?") and start designing, non-functional requirements pop up late and you end up redoing the architecture.
- Four categories that are often missed, and the problems that arise when they are:

| Non-functional requirement category | Question to check | Common problem when missed |
|---|---|---|
| Security | In which region is data processed, and who has access? | After deployment it conflicts with data residency requirements and the architecture must be redone |
| Cost | Is there a per-request cost cap, and how much does cost spike at peak hours? | The pilot was cheap, but after company-wide rollout the cost far exceeds expectations |
| Latency | How many seconds can the user wait, and is synchronous or asynchronous the right fit? | A long agent loop is placed where a real-time response is needed, and the user experience suffers |
| Compliance | Are there industry- or region-specific regulations, or retention and audit requirements? | In a regulated industry, a compliance review blocks adoption after the fact and delays it |

> ⚠️ **Trap**: The order "see whether the features work first, and leave non-functional requirements for later" works at the pilot stage, but right before company-wide rollout non-functional requirements often break the architecture's assumptions. Collect them together from the start.

### Questions by Stakeholder

- **Security team**: Where does the data go? With what permissions does it use which tools?
- **Finance**: What is the per-request cost structure? If usage grows, does cost grow linearly?
- **Business users**: Does this actually reduce my work? How far can I trust the results?
- **Operations team**: Who fixes it when it breaks? What must be revalidated when the model changes?
- If you gather the four roles' questions all at once during requirements collection, there are fewer reversals mid-design like "but the security team says this isn't allowed."

![Gathering the questions of security, finance, business users and operations in one requirements pass reduces mid-design reversals](/diagrams/en/ccar-p-w1-d1-stakeholder-intake.svg)

### Why Start with This Map

- In both the exam and in practice, you need to be able to first sort out "which domain's judgment is this scenario?" This map is that classification standard.
- The rest of this week (P46~P49) all deals with "what structure do we translate requirements into" inside the **integration** area. Model, governance, and operations deepen in their own domain weeks.

## Translating Requirements into Workflows

### Why Decompose First Instead of Designing Right Away

- If you receive a requirement as a single sentence like "build an automatic response system," sub-tasks of completely different difficulty are mixed inside it.
- If you design without decomposing, it's easy to hand the whole thing to the most complex structure (an agent) — raising cost, latency, and unpredictability even for the simple sub-tasks.
- Conversely, if you hand the whole thing to the simplest structure (a fixed template), quality drops on the sub-tasks that need judgment.

### Breaking Into Steps and Decision Points

![A business requirement is broken into three steps, each assigned a single call, workflow, or agent, with human intervention points between steps](/diagrams/en/ccar-p-w1-requirement-decompose.svg)

- **Step**: a unit of work that takes an input and produces an output. Break each step small enough to be validated independently.
- **Decision point**: the place between steps where "what to do next" branches. If the condition is simple, leave it to code; if the condition is complex or needs natural-language judgment, leave it to the model.
- **Inputs/outputs**: state what goes into and out of each step. A step with unclear inputs and outputs is a sign it hasn't been broken down enough yet.

### Assigning a Structure to Each Step

| Structure | When it fits | In this example |
|---|---|---|
| Single call | The input is relatively simple and judgment ends in one pass | Inquiry classification (picking one category) |
| Workflow | The step order is clear and repeated, and intermediate validation points can be placed | Policy lookup (finding documents by a fixed procedure and checking conditions) |
| Agent | The input is varied, and it's hard to decide in advance how many steps are needed | Drafting the answer (finding reference material on its own and composing sentences suited to the situation) |

- The assignment criterion is not "is this task more important?" but **"how varied is this step's input, and can the number of steps needed be known in advance?"**
- Even for the same requirement, the assignment can differ if the variety of sub-tasks differs between companies — don't copy the table as is; first check the input variety in your own situation.

> ⚠️ **Trap**: Just because the single hardest step in the overall flow needs an agent, don't bundle the whole pipeline into one agent. Cost, latency, and unpredictability rise for the easy steps as well. Assign step by step.

### Human Intervention Points and Failure Paths

- Criteria for where human intervention is needed: **actions that are hard to undo** (sending, payment, account changes), **low-confidence judgments**, and **responses with regulatory or legal risk**.
- Write the failure path in the decomposition stage too — if a tool call fails, whether it retries, after how many retries it hands off to a person, and what information it passes along when it hands off.
- If you add these two as columns in the decomposition table, a design review can immediately confirm "who is responsible for this path?"

## Choosing a Multi-Agent Pattern and Its Trade-offs

### The Shape of the Three Structures

![A single agent is the baseline; in orchestrator-workers a lead splits work out to workers; in parallelization several independent runs converge into one result](/diagrams/en/ccar-p-w1-multiagent-patterns.svg)

| Structure | How it works | Fitting situation | Nature of cost |
|---|---|---|---|
| Single agent | One loop handles it from start to finish | Work whose scope is known in advance and whose steps are sequential | Baseline |
| Orchestrator-workers | A lead splits the work dynamically and synthesizes the workers' results | Work that needs exploration and where the number of sub-tasks is hard to fix in advance | Added lead-worker coordination cost |
| Parallelization (sectioning/voting) | Several independent runs execute at the same time, then are merged or voted on | Independent sub-tasks, or when the same problem must be viewed from several perspectives | Token cost rises with the number of runs |

### When Is a Single Agent Enough?

- If the scope of work is clear, the number of tools needed is small, and it can be finished within one agent's context window, there is no reason to move to multi-agent.
- The signal to move to multi-agent is not "it's slow" but **"the work is too varied or too broad for one agent to handle."**
- Example signals: the research scope naturally splits into several independent sub-topics / different perspectives (critical review vs. proposing an action plan) are both needed / the failure of one sub-task must not block the whole.

> ⚠️ **Trap**: The idea that "using several agents is safer" is wrong. As agents increase, so do the paths for coordination failure (missed instructions, duplicated work, conflicting conclusions). Added safety comes from the design (validation points, synthesis rules), not automatically from the number of agents.

### Looking at Coordination Cost Concretely

| Type of coordination cost | Details |
|---|---|
| Instruction cost | The lead must pass enough context and scope to the workers. If instructions are insufficient, workers duplicate or miss the mark |
| Synthesis cost | A separate step is needed to merge several results into one consistent output |
| Token cost | You spend more tokens in proportion to the number of parallel runs, or to the lead-plus-worker round trips |
| Latency cost | Waiting for workers sequentially increases latency, and running them simultaneously increases complexity |

- Compare these four costs with the requirement's expected gains (quality improvement, wider coverage) to pick the structure. If "gain > coordination cost" does not hold, fall back to a single agent or a workflow.

## 📖 Glossary

- **Reference architecture thinking** : an approach of first sketching requirements as a map of "which components are needed." You decide components and the division of responsibility before concrete implementation.
- **Non-functional requirements** : requirements that define "how it must behave" rather than "what it does." Security, cost, latency, and compliance are typical.
- **Stakeholder requirements** : the expectations and concerns that differ by role (security, finance, business, operations).
- **Governance** : the system that guarantees permissions, auditing, safety, and compliance. It is covered in depth later in the GOV domain.
- **Data residency** : the concept of in which region data is physically processed and stored.
- **Task decomposition** : breaking a large requirement into small steps that can be validated independently.
- **Decision point** : the place in the workflow where the next action branches. It may be a code conditional or a model's judgment.
- **Input variety** : how diverse the inputs entering that step are. The more varied they are, the more judgment is needed over pre-set rules.
- **Human intervention point** : a place designed so that a person's approval or review is required for hard-to-undo or low-confidence judgments.
- **Escalation** : the path for handing off to a person when automated processing fails or hits a limit.
- **Multi-agent pattern** : a structure that combines multiple agents (or multiple runs of the same agent) to handle the work.
- **Coordination cost** : the extra cost of passing instructions between agents, synthesizing results, and preventing duplication.
- **Single-agent baseline** : the configuration using only one agent, which you set up first as the comparison point before considering a multi-agent structure.
- **Sectioning** : a way of splitting the work into independent parts and processing them in parallel.
- **Voting** : a way of running the same task several times independently and comparing or aggregating the results.

## 📝 Practice Questions

**Question 1.** When designing an enterprise Claude adoption, which is the most appropriate scope to address first?

A) Once the integration (tools, MCP) design is done, everything else is resolved automatically  
B) Only compare which model is cheapest  
C) First draw a map that considers model, platform, integration, governance, and operations together  
D) Collect only the business users' requirements and incorporate the other stakeholders later  

**Answer: C**  
Explanation: Enterprise adoption is not the choice of a single model but the joint design of five areas: model, platform, integration, governance, and operations. Finishing integration alone doesn't automatically resolve governance and operations, and stakeholder requirements must also be gathered together from the start.

---

**Question 2.** What is the most common problem when non-functional requirements are not gathered early in requirements collection?

A) After deployment, it may conflict with security, cost, or compliance requirements and the architecture may need to be redesigned  
B) The features don't work at all  
C) The number of stakeholders decreases  
D) Model response speed always gets faster  

**Answer: A**  
Explanation: If non-functional requirements (security, cost, latency, compliance) are discovered late, they may conflict with architectural assumptions already made and require redesign. This is a separate problem from whether the features themselves work.

---

**Question 3.** Of the five areas of enterprise adoption, where do the prompts, tools, MCP, context, and agent patterns covered in Foundations mainly belong?

A) Operations  
B) Model  
C) Governance  
D) Integration  

**Answer: D**  
Explanation: Prompts, tools, MCP, context, and agent patterns are about "how to combine and use them," so they belong to the integration area. Model family selection, governance (permissions, auditing), and operations (cost, monitoring) are covered in separate areas.

---

**Question 4.** Which best pairs the questions the security team and the finance team mainly ask at the requirements stage?

A) Security team — cost structure; finance team — data access permissions  
B) Security team — where data goes and who accesses it; finance team — the per-request cost structure and how cost changes as usage grows  
C) Both ask only about the perceived speed for business users  
D) Security and finance are not roles that ask questions in enterprise adoption  

**Answer: B**  
Explanation: The security team mainly asks about data movement and access permissions, and the finance team about the cost structure and the cost trend as usage scales. Gathering each role's different questions early reduces reversals later.

---

**Question 5.** What is the most important reason to decompose a business requirement before going into design?

A) Without decomposition the document gets shorter and is inconvenient to read  
B) Sub-tasks differ in difficulty and input variety, and without decomposition it's easy to push the whole thing into one structure (usually the most complex one)  
C) Decomposition is merely a formal procedure to show customers  
D) Decomposition always reduces cost  

**Answer: B**  
Explanation: A single requirement mixes sub-tasks of different difficulty. Designing without decomposition hands even the easy tasks to the most complex structure, raising cost, latency, and unpredictability together.

---

**Question 6.** What is the key criterion for deciding whether to assign a single call, a workflow, or an agent to a step?

A) How important that step is to the business  
B) The variety of the input, and the degree to which the number of steps needed can be known in advance  
C) The structure the responsible developer usually prefers  
D) Whichever of the three looks like the newest technology  

**Answer: B**  
Explanation: A single call fits when the input is simple and judgment ends in one pass; a workflow fits when the order is clear and repeated; an agent fits when the input is varied and the number of steps needed is hard to decide in advance. You must not choose by importance or preference.

---

**Question 7.** When only one step of the overall pipeline needs complex judgment, what is the right design direction?

A) Replace every step with a fixed template  
B) Omit the complex step entirely  
C) Bundle the whole pipeline into one agent and hand the easy steps to it as well  
D) Make only that step an agent, and assign the remaining easy steps separately as single calls or workflows  

**Answer: D**  
Explanation: You must assign the structure that fits each step separately. Bundling everything into an agent raises cost, latency, and unpredictability even for the easy steps.

---

**Question 8.** Which is the most appropriate situation for placing a human intervention point?

A) A simple lookup that is easy to undo  
B) A hard-to-undo or low-confidence judgment such as payment or an account change  
C) A classification task with high confidence and no regulatory risk  
D) Placing it identically at every step without exception  

**Answer: B**  
Explanation: Actions that are hard to undo, low-confidence judgments, and responses with regulatory or legal risk are the typical conditions that need human intervention. If you route even simple lookups and high-confidence classifications through a person, the benefit of automation disappears.

---

**Question 9.** What is the most appropriate criterion for deciding whether to adopt a multi-agent structure?

A) The more agents available, the more you should always use  
B) Multi-agent is always a more advanced choice than a single agent  
C) Compare whether the expected gain (quality, coverage) exceeds the coordination cost (instruction, synthesis, tokens, latency)  
D) Look only at whether the customer asked for the word "agent"  

**Answer: C**  
Explanation: Choose multi-agent only when the expected gain exceeds the coordination cost. It has nothing to do with how advanced the structure is, the number of agents, or whether a term was requested.

---

**Question 10.** In which situation does the orchestrator-workers structure fit best?

A) The scope of work and the number of sub-tasks are fixed exactly in advance  
B) No coordination cost at all can be tolerated  
C) Exploration is needed and the number of sub-tasks is hard to fix in advance  
D) All sub-tasks are exactly identical  

**Answer: C**  
Explanation: Orchestrator-workers is a structure where the lead splits the work dynamically, so it fits exploratory work whose scope is hard to fix in advance. If the scope is clear, a workflow or a single agent is enough.

---

**Question 11.** When using a parallelization (sectioning/voting) structure, which cost rises most directly?

A) Token cost proportional to the number of runs  
B) Coordination cost doesn't rise at all  
C) The non-determinism of model responses disappears  
D) The context window size grows automatically  

**Answer: A**  
Explanation: Parallelization runs independent executions several times, so token cost rises with the number of runs. It has no effect of automatically enlarging the context window or eliminating non-determinism.

---

**Question 12.** What is the correct assessment of the idea that "using several agents makes the results safer"?

A) Wrong — as agents increase, so do coordination failure paths such as missed instructions and duplicated work, and safety comes from design such as validation points and synthesis rules  
B) Safety depends solely on the size of the model  
C) Safety and the number of agents are entirely unrelated, separate concepts  
D) Always correct — the more agents, the more safety automatically goes up  

**Answer: A**  
Explanation: Increasing the number of agents does not by itself guarantee safety. Coordination failure paths may actually increase, and real safety comes from design elements such as validation points and synthesis rules.
