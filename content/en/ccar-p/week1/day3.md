# Day 3 - Choosing a Multi-Agent Pattern and Its Trade-offs

## 📌 Key Takeaways

- A single agent is the baseline. Use multi-agent only **when what you gain in quality or speed over that baseline exceeds the coordination cost**.
- **Orchestrator-workers**: a lead agent dynamically splits sub-tasks and gathers the results — it fits exploratory work where the scope is hard to fix in advance.
- **Parallelization** is a structure that runs several independent executions at the same time and merges them — it pays off most when the tasks are independent of each other and diverse perspectives are needed.
- Parallelization and multi-agent multiply token cost several times over. First check whether the gain exceeds that cost.
- Coordination cost (passing instructions and results between agents, duplicated work, failure to reach consensus) grows as the number of agents grows.

## The Shape of the Three Structures

![A single agent is the baseline; in orchestrator-workers a lead splits work out to workers; in parallelization several independent runs converge into one result](/diagrams/en/ccar-p-w1-multiagent-patterns.svg)

| Structure | How it works | Fitting situation | Nature of cost |
|---|---|---|---|
| Single agent | One loop handles it from start to finish | Work whose scope is known in advance and whose steps are sequential | Baseline |
| Orchestrator-workers | A lead splits the work dynamically and synthesizes the workers' results | Work that needs exploration and where the number of sub-tasks is hard to fix in advance | Added lead-worker coordination cost |
| Parallelization (sectioning/voting) | Several independent runs execute at the same time, then are merged or voted on | Independent sub-tasks, or when the same problem must be viewed from several perspectives | Token cost rises with the number of runs |

## When Is a Single Agent Enough?

- If the scope of work is clear, the number of tools needed is small, and it can be finished within one agent's context window, there is no reason to move to multi-agent.
- The signal to move to multi-agent is not "it's slow" but **"the work is too varied or too broad for one agent to handle."**
- Example signals: the research scope naturally splits into several independent sub-topics / different perspectives (critical review vs. proposing an action plan) are both needed / the failure of one sub-task must not block the whole.

> ⚠️ **Trap**: The idea that "using several agents is safer" is wrong. As agents increase, so do the paths for coordination failure (missed instructions, duplicated work, conflicting conclusions). Added safety comes from the design (validation points, synthesis rules), not automatically from the number of agents.

## Looking at Coordination Cost Concretely

| Type of coordination cost | Details |
|---|---|
| Instruction cost | The lead must pass enough context and scope to the workers. If instructions are insufficient, workers duplicate or miss the mark |
| Synthesis cost | A separate step is needed to merge several results into one consistent output |
| Token cost | You spend more tokens in proportion to the number of parallel runs, or to the lead-plus-worker round trips |
| Latency cost | Waiting for workers sequentially increases latency, and running them simultaneously increases complexity |

- Compare these four costs with the requirement's expected gains (quality improvement, wider coverage) to pick the structure. If "gain > coordination cost" does not hold, fall back to a single agent or a workflow.

## 📖 Glossary

- **Multi-agent pattern** : a structure that combines multiple agents (or multiple runs of the same agent) to handle the work.
- **Coordination cost** : the extra cost of passing instructions between agents, synthesizing results, and preventing duplication.
- **Single-agent baseline** : the configuration using only one agent, which you set up first as the comparison point before considering a multi-agent structure.
- **Sectioning** : a way of splitting the work into independent parts and processing them in parallel.
- **Voting** : a way of running the same task several times independently and comparing or aggregating the results.

## 📝 Practice Questions

**Question 1.** What is the most appropriate criterion for deciding whether to adopt a multi-agent structure?

A) Multi-agent is always a more advanced choice than a single agent  
B) Compare whether the expected gain (quality, coverage) exceeds the coordination cost (instruction, synthesis, tokens, latency)  
C) The more agents available, the more you should always use  
D) Look only at whether the customer asked for the word "agent"  

**Answer: B**  
Explanation: Choose multi-agent only when the expected gain exceeds the coordination cost. It has nothing to do with how advanced the structure is, the number of agents, or whether a term was requested.

---

**Question 2.** In which situation does the orchestrator-workers structure fit best?

A) The scope of work and the number of sub-tasks are fixed exactly in advance  
B) Exploration is needed and the number of sub-tasks is hard to fix in advance  
C) All sub-tasks are exactly identical  
D) No coordination cost at all can be tolerated  

**Answer: B**  
Explanation: Orchestrator-workers is a structure where the lead splits the work dynamically, so it fits exploratory work whose scope is hard to fix in advance. If the scope is clear, a workflow or a single agent is enough.

---

**Question 3.** When using a parallelization (sectioning/voting) structure, which cost rises most directly?

A) Coordination cost doesn't rise at all  
B) Token cost proportional to the number of runs  
C) The non-determinism of model responses disappears  
D) The context window size grows automatically  

**Answer: B**  
Explanation: Parallelization runs independent executions several times, so token cost rises with the number of runs. It has no effect of automatically enlarging the context window or eliminating non-determinism.

---

**Question 4.** What is the correct assessment of the idea that "using several agents makes the results safer"?

A) Always correct — the more agents, the more safety automatically goes up  
B) Wrong — as agents increase, so do coordination failure paths such as missed instructions and duplicated work, and safety comes from design such as validation points and synthesis rules  
C) Safety and the number of agents are entirely unrelated, separate concepts  
D) Safety depends solely on the size of the model  

**Answer: B**  
Explanation: Increasing the number of agents does not by itself guarantee safety. Coordination failure paths may actually increase, and real safety comes from design elements such as validation points and synthesis rules.
