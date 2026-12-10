# Day 5 - Long-Running and Asynchronous Agent Architecture

## 📌 Key Takeaways

- When work exceeds a single session's **context window and lifetime**, don't solve it with "a bigger context"; solve it with **a structure that hands state over between sessions**.
- Harness design becomes easier when you think of the **agent loop (brain)** and the **execution environment (hands)** separately — the brain handles judgment, and the hands handle execution and isolation.
- When handing off between sessions, leave "the minimum state the next session needs to pick up" as a **checkpoint**. It is not carrying the entire conversation along as is.
- Build **idempotency** into the design so that interruptions and retries don't do the same work twice — in long-running work, interruption is not an exception but an everyday event.
- This day extends the concept from Foundations F30 (session handoff) to enterprise-scale operational requirements (resume reliability, cost control).

## Why "a Bigger Context" Doesn't Solve It

- Even if you widen the context window, if the lifetime of the work itself (hours to days) exceeds the limit of a single session, the problem remains.
- Sessions break not only from context window exhaustion but also for reasons common in operating environments, such as rolling deployments, timeouts, and users reconnecting.
- So the question should be not "how do we enlarge the context further?" but **"how do we store state so that the work continues even when the session breaks?"**

## Separate the Brain and the Hands

![The agent loop (brain) makes judgments and the execution environment (hands) runs tools, with state handed over by checkpoint at session boundaries](/diagrams/en/ccar-p-w1-brain-hands.svg)

| Division | Role | What must be preserved when the session changes |
|---|---|---|
| Brain (agent loop) | Judging the next action, tracking progress | The plan so far, the remaining work, the key facts used in judgments |
| Hands (execution environment) | Running tools, accessing files and external systems, isolation | Intermediate outputs of the work in progress (files, partial results) |

- Thinking of it this way makes "what to put in the checkpoint" clear — two things: what the brain needs to resume, and the outputs the hands produced.
- Separating the brain and hands also has an operational advantage: you can freely scale the execution environment (for example, running several tasks in parallel, or spinning up a new isolated environment).

## What to Put in a Checkpoint

- **Progress**: the steps finished so far, and the steps remaining.
- **Key decisions and their rationale**: why that path was chosen — so that the resumed session (or a different session) doesn't repeat the same judgment.
- **Location of intermediate outputs**: the path of results written to files or external storage. Don't put the outputs themselves entirely into the conversation history.
- **Idempotency key**: an identifier that keeps results from getting tangled when the same task is executed twice (so that items already processed are not processed again).

> ⚠️ **Trap**: When a session breaks, "start over from the beginning" looks safest, but in reality it increases the risk of duplicate execution (such as sending the same email twice). If you add only a simple retry without designing idempotency, side effects accumulate in an environment with frequent interruptions.

## Resume Design Checklist

- Can the resumed session tell "what to do now" from the checkpoint alone, or can it only tell if it has the entire conversation of the session before the break?
- Is it safe to run twice with the same idempotency key?
- Are the intermediate outputs in separate storage rather than in the checkpoint, with the checkpoint pointing only to their location?
- Is there a response path for resume failure (when the checkpoint itself is corrupted)?

## 🧪 Hands-on

- Pick one hypothetical requirement (for example, answering internal leave-policy inquiries, or you may reuse the same requirement as in the Day 2 hands-on).
- Decompose it into **steps and decision points** the way you learned on Day 2, assign each step one of **a single call, a workflow, or an agent**, and write a rationale table.
- Assume one of the decomposed steps is "long work that exceeds a session's lifetime," and write out as a list **what to put in the checkpoint** for that step (progress, key decisions, intermediate output locations, idempotency key).
- No account or API key is needed. This is a hands-on exercise that ends with writing a table and a list.

## 📖 Glossary

- **Long-running harness** : an execution structure designed to carry work that exceeds the context window and session lifetime across multiple sessions.
- **Brain/hands separation** : a way of designing by distinguishing the agent loop responsible for judgment from the execution environment responsible for execution and isolation.
- **Checkpoint** : a minimal state-saving point left so the next session can pick up even if the session breaks.
- **Idempotency** : the property that running the same task several times does not change the result. It is essential in long-running work where interruptions and retries are common.
- **Session handoff** : the process of passing work state from one session to the next.

## 📝 Practice Questions

**Question 1.** When work exceeds a single session's lifetime, what is the right direction for a solution?

A) Remove timeouts entirely so that sessions never break  
B) Give up on the work and accept only shorter requirements  
C) Design a structure that hands state over between sessions (checkpoint and resume)  
D) Enlarge the context window as much as possible and finish within one session  

**Answer: C**  
Explanation: The limit of a session's lifetime isn't solved by enlarging the context window. You must design a structure that leaves the state needed between sessions as a checkpoint and resumes from it.

---

**Question 2.** What is the benefit of designing the agent loop (brain) and the execution environment (hands) separately?

A) What to put in the checkpoint becomes clear, and the execution environment can be scaled independently  
B) Separation removes the need for idempotency design  
C) Separation only makes the design more complex and has no real benefit  
D) Separating the two roles completely eliminates non-determinism  

**Answer: A**  
Explanation: Separating the brain and hands makes clear what goes in the checkpoint (the brain's progress and the hands' outputs), and it also brings the operational advantage of scaling the execution environment independently.

---

**Question 3.** What is the biggest risk of "re-running from the beginning" after a session breaks?

A) Cost is always cut in half  
B) The context window grows automatically  
C) If idempotency was not designed, the same task (for example, sending an email) can be executed twice  
D) Execution speed always gets slower  

**Answer: C**  
Explanation: Re-running from the beginning can repeat even the parts already completed. Without idempotency, side effects such as duplicate emails accumulate.

---

**Question 4.** What is the correct approach to checkpoint design?

A) Put the entire conversation history up to the break into the checkpoint as is  
B) Leave only the minimum state needed to resume (progress, key decisions, output locations, idempotency key)  
C) A checkpoint must duplicate and contain all intermediate outputs  
D) For security reasons, a checkpoint should contain nothing  

**Answer: B**  
Explanation: A checkpoint holds not the whole conversation but only the minimum state needed to resume. It is preferable to keep intermediate outputs in separate storage and have the checkpoint point only to their location.
