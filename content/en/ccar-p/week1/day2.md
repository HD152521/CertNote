# Day 2 - Comparing Alternatives, Long-Running Architecture, and a Reference Architecture Lab

## 📌 Key Takeaways

**Comparing Alternatives and the Trade-off Matrix**

- Once architecture alternatives are narrowed to two or three, you must compare them side by side on the same axes (quality, latency, cost, operational burden, risk) so that you choose on evidence rather than "feel."
- The matrix method below is a **general decision-analysis technique**, not a procedure Anthropic officially presents — what matters is not the method itself but "did you compare on the same axes?"
- For **model performance and price figures used in the comparison, use only values checked in the official documentation at the time**, and don't estimate figures that aren't in the documentation.
- Leave the weights and the rationale for the choice in the document, so that when the premises change later you can trace "why we chose this back then."
- At the end of the matrix, also write **signals that mean "look again if an assumption breaks"** — in real incidents, a common cause is that the assumptions changed and nobody revisited the decision.

**Long-Running and Asynchronous Agent Architecture**

- When work exceeds a single session's **context window and lifetime**, don't solve it with "a bigger context"; solve it with **a structure that hands state over between sessions**.
- Harness design becomes easier when you think of the **agent loop (brain)** and the **execution environment (hands)** separately — the brain handles judgment, and the hands handle execution and isolation.
- When handing off between sessions, leave "the minimum state the next session needs to pick up" as a **checkpoint**. It is not carrying the entire conversation along as is.
- Build **idempotency** into the design so that interruptions and retries don't do the same work twice — in long-running work, interruption is not an exception but an everyday event.
- This day extends the concept from Foundations F30 (session handoff) to enterprise-scale operational requirements (resume reliability, cost control).

**Reference Architecture Sketch Lab**

- Today is not about a new concept. It is a **hands-on lab**: you draw one hypothetical requirement as a block diagram.
- A block diagram is a map of "what is needed." It does not yet decide how to build it (which library, which code).
- For every block, write down its **responsibility** (what the block does) and its **failure point** (what happens when the block stops).
- At the end of the sketch, turn your assumptions into a "testable form" - sentences you can later check as right or wrong.
- From the next day (P11), you dig deeply into each block on this map (hosting, multi-agent patterns, comparing alternatives).

## Comparing Alternatives and the Trade-off Matrix

### Choosing the Comparison Axes

| Axis | What it looks at |
|---|---|
| Quality | How well the alternative meets the required accuracy and consistency |
| Latency | The time the user perceives waiting |
| Cost | Expected cost per request and per month |
| Operational burden | The human time spent on maintenance and monitoring |
| Risk | The blast radius when it fails, and how hard it is to undo |

- The axes connect directly to the non-functional requirements gathered at the requirements stage (Day 1). You can only set these axes properly if you gathered the non-functional requirements first.
- Assign a **weight** to each axis. If you treat all axes equally, it becomes a plain average rather than a "weighing."

### Comparing with a Matrix

| Alternative | Quality | Latency | Cost | Operational burden | Risk | Overall judgment |
|---|---|---|---|---|---|---|
| Alternative A — single model, fixed workflow | Moderate | Low (fast) | Low | Low | Low | Suitable when the required scope is narrow |
| Alternative B — model routing (lighter model for easy requests, heavier model for hard ones) | High | Medium | Medium | Medium (routing rules must be managed) | Medium (risk of routing misjudgment) | Suitable when request difficulty varies widely |
| Alternative C — multi-agent exploration | Highest | High (slow) | High | High | High (coordination failure possible) | Only when the exploration scope is wide and quality is the top priority |

- This table uses example values. In a real comparison, put **measured values or values confirmed in official documentation** in each cell. Don't stop at relative comparisons like "high/low"; where possible, write numbers (response time in seconds, cost per request in dollars).

![A matrix comparing three alternatives side by side as bars on the axes of quality, latency, cost, operational burden, and risk, with a weight for each axis](/diagrams/en/ccar-p-w1-d4-tradeoff-matrix.svg)

> ⚠️ **Trap**: Don't automatically pick the alternative with the highest quality. If the requirements stressed that "fast response matters more" and you pick the top-quality alternative, your non-functional requirements and your choice conflict. The weights on the axes come from the requirements.

### Model and Price Figures: From Documentation, With the Date Stamped

- Open the official model overview documentation on the spot to confirm the model-family comparison (quality, latency, and cost characteristics), and the official pricing documentation to confirm price figures.
- When you write figures into the matrix, always write the **date you checked** alongside — these values change frequently, so for someone looking at the same document a few months later, without "as of when" the values can't be trusted.
- Also leave a one-line note under the matrix that using caching or batch processing can change the actual cost (the detailed design is covered in the MPC domain).

### Assumption List and Re-review Signals

- Under the matrix, write **the conditions under which this comparison breaks**. For example: "If request volume exceeds 10,000 a day, Alternative B's cost advantage disappears," or "If model X is deprecated, Alternative A must be re-evaluated."
- Write re-review signals as **conditions**, not dates. "Re-review when this condition occurs" is actually followed better than a schedule such as "re-review every six months."

## Long-Running and Asynchronous Agent Architecture

### Why "a Bigger Context" Doesn't Solve It

- Even if you widen the context window, if the lifetime of the work itself (hours to days) exceeds the limit of a single session, the problem remains.
- Sessions break not only from context window exhaustion but also for reasons common in operating environments, such as rolling deployments, timeouts, and users reconnecting.
- So the question should be not "how do we enlarge the context further?" but **"how do we store state so that the work continues even when the session breaks?"**

### Separate the Brain and the Hands

![The agent loop (brain) makes judgments and the execution environment (hands) runs tools, with state handed over by checkpoint at session boundaries](/diagrams/en/ccar-p-w1-brain-hands.svg)

| Division | Role | What must be preserved when the session changes |
|---|---|---|
| Brain (agent loop) | Judging the next action, tracking progress | The plan so far, the remaining work, the key facts used in judgments |
| Hands (execution environment) | Running tools, accessing files and external systems, isolation | Intermediate outputs of the work in progress (files, partial results) |

- Thinking of it this way makes "what to put in the checkpoint" clear — two things: what the brain needs to resume, and the outputs the hands produced.
- Separating the brain and hands also has an operational advantage: you can freely scale the execution environment (for example, running several tasks in parallel, or spinning up a new isolated environment).

### What to Put in a Checkpoint

- **Progress**: the steps finished so far, and the steps remaining.
- **Key decisions and their rationale**: why that path was chosen — so that the resumed session (or a different session) doesn't repeat the same judgment.
- **Location of intermediate outputs**: the path of results written to files or external storage. Don't put the outputs themselves entirely into the conversation history.
- **Idempotency key**: an identifier that keeps results from getting tangled when the same task is executed twice (so that items already processed are not processed again).

> ⚠️ **Trap**: When a session breaks, "start over from the beginning" looks safest, but in reality it increases the risk of duplicate execution (such as sending the same email twice). If you add only a simple retry without designing idempotency, side effects accumulate in an environment with frequent interruptions.

### Resume Design Checklist

- Can the resumed session tell "what to do now" from the checkpoint alone, or can it only tell if it has the entire conversation of the session before the break?
- Is it safe to run twice with the same idempotency key?
- Are the intermediate outputs in separate storage rather than in the checkpoint, with the checkpoint pointing only to their location?
- Is there a response path for resume failure (when the checkpoint itself is corrupted)?

### 🧪 Hands-on

- Pick one hypothetical requirement (for example, answering internal leave-policy inquiries, or you may reuse the same requirement as in the Day 2 hands-on).
- Decompose it into **steps and decision points** the way you learned on Day 2, assign each step one of **a single call, a workflow, or an agent**, and write a rationale table.
- Assume one of the decomposed steps is "long work that exceeds a session's lifetime," and write out as a list **what to put in the checkpoint** for that step (progress, key decisions, intermediate output locations, idempotency key).
- No account or API key is needed. This is a hands-on exercise that ends with writing a table and a list.

## Reference Architecture Sketch Lab

### The Order for Drawing a Block Diagram

1. **Write the requirement in one paragraph.** Who needs what, and why?
2. **Decide inputs and outputs first.** What comes in, and what must go out?
3. **Split the steps from input to output into blocks.** One block must have one responsibility. If a block "calls tools, checks permissions, and writes logs," it is too big.
4. **Connect the blocks with arrows.** An arrow shows the direction in which data or requests flow.
5. **Write the responsibility and the failure point for each block.**

![A sketch of an internal document search assistant: steps from input to output split into blocks, each with its responsibility and failure point](/diagrams/en/ccar-p-w2-d1-block-sketch.svg)

### Sketching from an Example Requirement

**Hypothetical requirement**: Build an internal document search assistant. An employee types a question, the assistant finds relevant content in internal documents and answers, and it also shows the documents that the answer is based on.

| Block | Responsibility | Failure point |
|---|---|---|
| Request intake | Receives the employee's question and checks its format | An empty or overly long question blocks the later steps |
| Search | Finds the document passages related to the question | If no relevant document exists, the model risks making up an answer with no basis |
| Response generation | Builds the answer based on the passages found | If it ignores the search results and answers from general knowledge alone, the source display becomes wrong |
| Source display | Shows which documents were used alongside the answer | Broken source links lower trust |
| Permission check | Checks whether the employee who asked is allowed to see that document | If the permission check comes after search, content from unauthorized documents has already entered the model |

> ⚠️ **Trap**: The position of the permission check block matters. If you put it after search and before response generation, it is too late, because unauthorized documents are already in the model context. You must narrow down the range of documents that employee can access **before** searching.

### Turning Assumptions into a Testable Form

- Most assumptions at the sketch stage are at the level of "this will probably be true." Turn them into "sentences that tell you whether they are right or wrong once you check."

| Vague assumption | Rewritten in a testable form |
|---|---|
| "Search will be fairly accurate" | "When tested with 20 representative questions, what percentage of the time is the relevant document found in the top 3?" |
| "Response speed will be fine" | "How many seconds from question input to answer, and how does that compare with the target (e.g., within 5 seconds)?" |
| "Permission checks will work well" | "When tested with 20 unauthorized documents, is the actual block rate 100%?" |

- With this rewrite, the next stage (pilot and evaluation) lets you confirm with numbers whether "the design was right." If you leave assumptions vague, nobody can answer "so, did it work?" even after the pilot ends.

## 📖 Glossary

- **Trade-off matrix** : a table that places several alternatives side by side on the same comparison axes for judgment. It is a general decision-analysis technique, not an official methodology.
- **Comparison axis** : a criterion for evaluating alternatives (quality, latency, cost, operational burden, risk, and so on).
- **Weight** : a value that expresses how important each comparison axis is and feeds into the overall judgment.
- **Assumption list** : a list that explicitly writes out the premises under which the comparison result holds.
- **Re-review signal** : a concrete condition that tells you the comparison must be reopened when an assumption breaks.
- **Long-running harness** : an execution structure designed to carry work that exceeds the context window and session lifetime across multiple sessions.
- **Brain/hands separation** : a way of designing by distinguishing the agent loop responsible for judgment from the execution environment responsible for execution and isolation.
- **Checkpoint** : a minimal state-saving point left so the next session can pick up even if the session breaks.
- **Idempotency** : the property that running the same task several times does not change the result. It is essential in long-running work where interruptions and retries are common.
- **Session handoff** : the process of passing work state from one session to the next.
- **Block diagram** : A drawing that expresses a requirement as components (blocks) and the flow between them. It settles the division of responsibilities before the implementation method.
- **Failure point** : The point that shows what problem the whole system gets when a block stops or behaves incorrectly.
- **Testable form** : An assumption rewritten as "a sentence that can be checked as right or wrong with numbers or criteria."

## 📝 Practice Questions

**Question 1.** What matters most when comparing architecture alternatives with a trade-off matrix?

A) The matrix is an official Anthropic procedure, so just follow it as is  
B) Always give every comparison axis the same weight  
C) Always pick the alternative with the highest quality  
D) Compare the alternatives side by side using the axes and weights that come from the requirements, and leave the rationale  

**Answer: D**  
Explanation: The core of the matrix is to compare alternatives on the same criteria, using axes and weights that come from the requirements, and to leave the rationale. If you set all axes equal it becomes a simple average rather than a weighing, and looking only at quality can conflict with other non-functional requirements. The method itself is a general analysis technique, not an official procedure.

---

**Question 2.** What must be written alongside model performance and price figures when you put them in the matrix?

A) Competitor prices  
B) Nothing needs to be written  
C) The author's name  
D) The date checked  

**Answer: D**  
Explanation: Model performance and price figures change often, so writing the date checked lets you know later as of when the value holds.

---

**Question 3.** Why should you not automatically select the alternative that scored highest on the quality axis?

A) Because if the requirements placed more importance on another non-functional requirement (for example, latency), it can conflict with the weights  
B) Because a high-quality alternative always has the lowest cost as well  
C) Because quality is a value that cannot be measured  
D) Because the quality axis should not be included in the matrix  

**Answer: A**  
Explanation: The comparison axes have weights, and if the requirements placed more importance on latency or cost, the top-quality alternative may not fit the overall requirements. The overall judgment must reflect the weights.

---

**Question 4.** What is the better way to design a "re-review signal"?

A) Set it as a concrete condition such as "if request volume exceeds 10,000 a day"  
B) Leave it to people to remember all the conditions  
C) Set only a fixed schedule such as "re-review every six months"  
D) Re-review signals aren't needed  

**Answer: A**  
Explanation: Schedule-based re-reviews often aren't actually followed. Setting the signal as a concrete condition such as "re-review when this condition occurs" works better in practice.

---

**Question 5.** When work exceeds a single session's lifetime, what is the right direction for a solution?

A) Remove timeouts entirely so that sessions never break  
B) Give up on the work and accept only shorter requirements  
C) Design a structure that hands state over between sessions (checkpoint and resume)  
D) Enlarge the context window as much as possible and finish within one session  

**Answer: C**  
Explanation: The limit of a session's lifetime isn't solved by enlarging the context window. You must design a structure that leaves the state needed between sessions as a checkpoint and resumes from it.

---

**Question 6.** What is the benefit of designing the agent loop (brain) and the execution environment (hands) separately?

A) What to put in the checkpoint becomes clear, and the execution environment can be scaled independently  
B) Separation removes the need for idempotency design  
C) Separation only makes the design more complex and has no real benefit  
D) Separating the two roles completely eliminates non-determinism  

**Answer: A**  
Explanation: Separating the brain and hands makes clear what goes in the checkpoint (the brain's progress and the hands' outputs), and it also brings the operational advantage of scaling the execution environment independently.

---

**Question 7.** What is the biggest risk of "re-running from the beginning" after a session breaks?

A) Cost is always cut in half  
B) The context window grows automatically  
C) If idempotency was not designed, the same task (for example, sending an email) can be executed twice  
D) Execution speed always gets slower  

**Answer: C**  
Explanation: Re-running from the beginning can repeat even the parts already completed. Without idempotency, side effects such as duplicate emails accumulate.

---

**Question 8.** What is the correct approach to checkpoint design?

A) Put the entire conversation history up to the break into the checkpoint as is  
B) Leave only the minimum state needed to resume (progress, key decisions, output locations, idempotency key)  
C) A checkpoint must duplicate and contain all intermediate outputs  
D) For security reasons, a checkpoint should contain nothing  

**Answer: B**  
Explanation: A checkpoint holds not the whole conversation but only the minimum state needed to resume. It is preferable to keep intermediate outputs in separate storage and have the checkpoint point only to their location.

---

**Question 9.** When drawing a block diagram, which is the most appropriate scope of responsibility for one block?

A) Split the blocks so that each block carries only one responsibility  
B) Decide the code implementation method before the division of responsibilities  
C) To minimize the number of blocks, put input and output in the same block  
D) Pack as many functions as possible into one block to raise efficiency  

**Answer: A**  
Explanation: The purpose of a block diagram is to divide responsibilities clearly. When one block carries several responsibilities, it becomes hard to pinpoint its failure point, and it also becomes hard to change the design later.

---

**Question 10.** In the internal document search assistant design, which is the most appropriate reason to place the "employee's document access permission check" before the search step?

A) Because the permission check is needed only at the response generation step  
B) Because the permission check requires less computation than search  
C) Because if permissions are checked after search, content from unauthorized documents has already entered the model context  
D) Because order does not affect the result, so it can go anywhere  

**Answer: C**  
Explanation: The range of accessible documents must be narrowed before searching. If permissions are checked after search, unauthorized documents have already been exposed to the model, so it is too late.

---

**Question 11.** Which best rewrites the assumption "Search will be fairly accurate" into a testable form?

A) Write "Search will probably be fine" in the design document  
B) Test with a set of representative questions and define, as a number, the rate at which the relevant document is found in the top N results  
C) Skip evaluating the assumption and look only at user feedback after implementation  
D) Drop the search feature from the design entirely  

**Answer: B**  
Explanation: A testable form is a sentence that can be checked as right or wrong with numbers or criteria. Testing with representative questions and quantifying the rate lets you verify the design assumption.
