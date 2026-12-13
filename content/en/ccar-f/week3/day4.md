# Day 4 - Permissions, Hooks, Error Design, and Agent Evaluation

## 📌 Key Takeaways

**Permissions, Hooks, and Human-in-the-Loop (HITL)**

- **Permissions** are the system that decides approval or denial before an agent runs a tool.
- A **hook** is not the model's judgment but a **deterministic rule set by the harness (the execution environment)** — when the condition matches, it always blocks or passes with the same result, whatever the model thinks.
- The higher the risk of an operation, the safer it is to place a point that asks a human (**HITL**).
- Permissions and hooks are covered here for the **first time** (from the agent and SDK perspective) — they are revisited a second time from the Claude Code settings perspective (F47, F48), and a third time under Professional governance (P26, P36).
- Between "approve everything automatically" and "approve everything manually," splitting the policy by risk level is the practical approach.

**Designing Errors, Retries, and Failure Modes**

- Agents encounter several failure modes such as **tool failure, model refusal, and exceeding the iteration limit**.
- Retry is not simply trying again unconditionally; it is designed as a policy that first sorts out **whether the error is retryable**.
- Without guards such as a turn limit and a cost cap, you can end up with infinite loops or runaway costs.
- Placing **checkpoints** lets you recover from a partial failure without starting over from the beginning.
- Retryable operations must be designed to be **idempotent** so that duplicate execution does not lead to side effects (duplicate payments, duplicate emails, etc.).

**Evaluating Agents**

- Agent evaluation differs from **single-call evaluation**, which looks only at the final result — you often need to look at the **process (transcript)** too, such as whether the right tools were used along the way.
- Grading divides into **outcome grading** (was the final output correct?) and **process grading** (did it arrive by the right path?).
- Even the same task can take a different path on each run, so **evaluation-environment noise** affects the score — it is hard to trust a score from a single run as is.
- Running a **regression set** consistently lets you see a quality drop immediately when you change the prompt, tools, or model.
- For tasks with vague evaluation criteria, it is more realistic to set an "acceptable range" than "right/wrong."

## Permissions, Hooks, and Human-in-the-Loop (HITL)

### The Approval Path a Tool Call Goes Through

![A flow in which a tool call passes the hook check, the permission policy sorts it by risk level, and low risk runs automatically while high risk waits for human approval](/diagrams/en/ccar-f-w8-permission-flow.svg)

- When a tool-call request arrives, a hook first checks the deterministic conditions, and only requests that pass move on to the permission policy's risk assessment.

### Permissions: Approval or Denial Before Tool Execution

| Permission mode | Behavior | Suitable situation |
|---|---|---|
| Approve everything automatically | Allowed tools run immediately without approval | Read-only or easily reversible work |
| Approval required for specific tools | Only the designated tools go through human confirmation | Work with mixed risk levels, such as file deletion or external transmission |
| Approve everything manually | A human confirms every tool call | An agent you are using for the first time, or hard-to-reverse work |

- Permissions look separately at "is it on the allowed-tools list?" and "may it run immediately without approval?" If it is not on the list, it cannot be called in the first place, and even if it is on the list, approval may still be required.

### Hooks: Rules Set by the Harness, Not the Model

- A hook steps in at a specific point, such as before or after a tool call, and checks predetermined conditions deterministically.
- Even if the model judges "this time it should be fine," it is blocked unconditionally if it hits the hook's condition — meaning safety is not left to the model's judgment.
- The simpler and clearer the rule (banning a specific command, banning access to a specific path), the more it belongs in a hook; rules whose judgment must vary with the situation are handled through permissions or the prompt.

### Points That Ask a Human (HITL)

| Task type | Risk | Approval method |
|---|---|---|
| Document lookup and summarization | Low | Runs automatically |
| File modification | Medium | Approval required, with the changes shown in advance |
| External payment or message sending | High | A human explicitly approves every time |
| Unrecoverable deletion | Very high | Human approval plus a statement that it cannot be undone |

> ⚠️ **Trap**: The thought "the agent has gotten smarter, so we can reduce approvals" confuses risk assessment with model performance. For hard-to-reverse work, you place a human-intervention point regardless of how accurate the model is.

## Designing Errors, Retries, and Failure Modes

### Branching When a Failure Occurs

![A flow in which, when a failure occurs during normal execution, the agent sorts out whether the error is retryable; if so it retries after backoff, otherwise it recovers from a checkpoint or reports to a human when a limit is reached](/diagrams/en/ccar-f-w8-failure-recovery.svg)

### Three Failure Modes

| Failure type | Example | First response |
|---|---|---|
| Tool failure | Network error, delayed external API response | First check whether it is retryable |
| Model refusal | The request hits a policy and the response is refused | Retrying does not solve it — switch to a different approach |
| Limit exceeded | The cap on turns, tokens, or cost is reached | Stop execution and report to a human |

- The three types call for different responses. A tool failure is usually resolved by retrying, but with a model refusal, repeating the same request often doesn't change the result.

### Designing a Retry Policy

- You must not retry every error unconditionally — errors that would give the same result even if retried (permission denial, invalid input) are not retry targets in the first place.
- Pick only the retryable errors (such as a temporary network problem) and retry them with progressively longer intervals.
- Put a cap on the number of retries as well — without a cap, cost just keeps flowing out while the failures repeat.

### Guards: Preventing Infinite Loops and Runaway Costs

| Guard type | Problem it prevents |
|---|---|
| Turn limit | The agent getting stuck in a loop that never ends and keeps calling tools |
| Cost cap | The upper limit on the token and request cost that one task may use |
| Retry count cap | Endlessly retrying the same failure |

### Checkpoints and Idempotency

- A **checkpoint** is a point where intermediate state of the work is saved — on failure, you recover from the nearest checkpoint instead of starting over from the beginning.
- **Idempotency** is the property that running the same operation twice must give the same result. When designing retries, without idempotency the retry itself creates new problems such as duplicate payments or duplicate sends.

> ⚠️ **Trap**: "If it fails, just rerun it from the start" is not a retry. If you re-execute even the parts already completed, non-idempotent operations (payments, email sending) suffer from duplicate execution. A retry without checkpoints can actually be dangerous.

## Evaluating Agents

### Outcome Grading vs. Process Grading

| Type | What it looks at | Suitable when |
|---|---|---|
| Outcome grading | Does the final output match the expected answer? | Tasks with a clear correct answer (calculation, classification) |
| Process grading | Which tools were used, and in what order? | Tasks where the process matters even if the result is right (including cost and safety judgments) |

- Looking only at the outcome can miss cases that "happened to be right but were risky in process." Conversely, looking only at the process can lead to the mistake of giving credit even though the result was wrong — looking at both together is safer.

### Evaluation Noise: Same Agent, Different Path

- An agent judges for itself on every turn, so even if you give the same input several times, the path can differ (non-determinism).
- If you judge "this design is good/bad" from the result of a single run, you risk misreading noise as a performance difference.
- Running the same evaluation set several times and looking at the average and distribution is more trustworthy than a single score.

> ⚠️ **Trap**: If you change the prompt, run it exactly once, and conclude "it improved" because the score went up, you miss the possibility that that one run happened to take a lucky path. You must compare before and after the change several times with the same evaluation set.

![A diagram showing that the same input takes different paths and scores fluctuate, so outcome and process grading and the regression set must be compared across several runs.](/diagrams/en/ccar-f-w8-d4-agent-eval-noise.svg)

### Operating a Regression Set

- A regression set is a fixed collection of evaluations that is rerun with the same criteria every time you change the prompt, tools, or model.
- You must compare the score before the change and the score after it side by side so you can confirm with numbers rather than a feeling that "it got better."
- If you also record a reliability measure (how much the score fluctuates across several runs), you can tell whether a small score difference is a real improvement or noise.

## 📖 Glossary

- **Permissions**: The system that decides approval or denial before tool execution. It consists of the allowed-tools list and the approval method.
- **Hook**: A deterministic rule set by the harness regardless of the model's judgment.
- **Human-in-the-loop (HITL)**: A design that requests approval from a human at high-risk points.
- **Harness**: The outer execution environment that wraps the agent loop and actually manages execution.
- **Risk-based approval**: A policy that does not treat all work the same, varying the approval level according to how hard it is to reverse.
- **Retry policy**: The rules that decide which errors to retry, when, and up to how many times.
- **Iteration limit**: The maximum number of times the agent may repeat turns or calls.
- **Checkpoint**: A point that saves intermediate state of the work so it can be recovered on failure.
- **Idempotency**: The property that the result does not change no matter how many times the same operation is run.
- **Refusal handling**: The response of switching to a different approach instead of repeating the same request when the model refuses it.
- **Agent evaluation**: Grading an agent's behavior including not only the final result but also the process (the tool-use path).
- **Outcome grading**: A grading method that looks only at whether the final output matches the expected answer.
- **Process grading (transcript review)**: A grading method that looks into which tools the agent used and in what order.
- **Evaluation noise**: The phenomenon in which the path differs even for the same input, making the score fluctuate.
- **Regression set**: A fixed collection of evaluations kept and reused repeatedly to compare before and after a change.

## 📝 Practice Questions

**Question 1.** Which most accurately describes the difference between hooks and permissions?

A) Hooks are judged by the model, and permissions are judged by the harness  
B) Hooks are deterministic rules set by the harness, and permissions are the approval/denial system before tool execution — the two complement each other  
C) They are exactly the same concept with different names  
D) Permissions exist only in Claude Code, and agents have no hooks  

**Answer: B**  
Explanation: A hook is a deterministic rule that always gives the same result when the condition matches, regardless of the model's judgment, while permissions are the system that decides approval or denial before tool execution. They have different roles and are used together to raise safety.

---

**Question 2.** What is the most suitable approval method for an unrecoverable deletion?

A) Run immediately without approval and just keep a log  
B) Leave the model to judge the risk itself and decide autonomously  
C) Have a human approve explicitly every time, and notify them in advance that it cannot be undone  
D) Approve everything automatically to speed things up  

**Answer: C**  
Explanation: The harder the work is to reverse, the safer it is to place a human-intervention point (HITL). Approving everything automatically or leaving it entirely to the model's autonomous judgment leaves no mechanism to prevent an unrecoverable mistake.

---

**Question 3.** In which case is it appropriate to set a rule with a hook?

A) A rule that increases the model's creativity  
B) A rule that requires understanding human emotions  
C) A complex rule whose judgment must differ subtly with each situation  
D) A rule whose condition is simple and clear, such as access to a specific command or path  

**Answer: D**  
Explanation: Hooks operate deterministically, so they suit rules with simple, clear conditions (banning specific commands or paths, etc.). Complex rules whose judgment must differ by situation are better handled through the permission policy or the prompt.

---

**Question 4.** What is the most appropriate response to the claim "the agent has gotten smarter, so we can reduce approval steps"?

A) As model performance rises, the risk-assessment criteria can be lowered as well  
B) The need for approval on hard-to-reverse work is a criterion separate from model performance, so it must be kept as is  
C) If the model is smart, hooks are no longer needed either  
D) Approval steps can always be dropped, regardless of model performance  

**Answer: B**  
Explanation: The criterion for needing human intervention depends on whether the work can be reversed (reversibility) and on its risk, which is a criterion separate from the model's accuracy. A more accurate model does not reduce the need for approval on hard-to-reverse work.

---

**Question 5.** What is the first judgment to make when designing a retry policy?

A) First sort out whether the error is a retryable error  
B) Set no cap on retries  
C) Fix it to retry unconditionally 3 times  
D) Always keep the retry interval constant  

**Answer: A**  
Explanation: You must not retry every error the same way. You first need to distinguish errors that would give the same result even if retried, such as permission denial or invalid input, from errors that retrying can resolve, such as a temporary network problem.

---

**Question 6.** In which case is a retry design without idempotency especially dangerous?

A) Work that only reads a value from the cache  
B) Computation work with no side effects  
C) Work where duplicate execution causes real harm, such as payments or email sending  
D) Work that only looks up documents  

**Answer: C**  
Explanation: Without idempotency, running the same operation twice gives different results. For work where duplicate execution leads to real harm (duplicate payments, duplicate sends), such as payments and email sending, idempotency must be secured before retrying.

---

**Question 7.** What is the key reason for placing guards such as a turn limit and a cost cap?

A) To raise the quality of the agent's responses  
B) To prevent situations that don't stop, such as infinite loops or runaway costs  
C) To reduce model hallucination  
D) To enlarge the context window  

**Answer: B**  
Explanation: A turn limit and a cost cap are safeguards that prevent the agent from getting stuck in a loop that never ends or from repeating failures while cost keeps flowing out. They are not directly related to response quality, hallucination, or the context window.

---

**Question 8.** Which best describes the role of a checkpoint?

A) It speeds up the model's response  
B) It saves intermediate state of the work so that, on failure, you can recover without starting over from the beginning  
C) It automatically relaxes permission settings  
D) It removes the cap on retry counts  

**Answer: B**  
Explanation: A checkpoint is a point that saves intermediate state while work is in progress, letting you return to the nearest checkpoint and recover when a failure occurs. It has nothing to do with speed improvement or relaxing permissions.

---

**Question 9.** What is the biggest difference between agent evaluation and single-call evaluation?

A) Agent evaluation needs to look at the process (the tool-use path) as well as the final result  
B) Agent evaluation does not calculate cost  
C) Humans cannot take part in agent evaluation  
D) Agent evaluation always uses only outcome grading  

**Answer: A**  
Explanation: An agent performs its work by calling tools across several turns, so unlike single-call evaluation that looks only at the final output, you often need to look at the intermediate process (the transcript) as well.

---

**Question 10.** How do you avoid missing a case where the result was correct but a risky tool call occurred along the way?

A) Outcome grading alone is enough  
B) Just switch to a larger model  
C) Skip evaluation altogether  
D) Use process grading together to check the tool-use path as well  

**Answer: D**  
Explanation: Looking only at outcome grading can miss a risky process because the final output was correct. You need to use process grading (transcript review) as well to check problems in the tool-use path.

---

**Question 11.** What problem arises if you run an evaluation exactly once after changing the prompt and immediately conclude "it improved" because the score went up?

A) There is no problem  
B) You can no longer use outcome grading  
C) You may misread evaluation noise (score fluctuation caused by path differences) as a real improvement  
D) The only problem is that it costs too much  

**Answer: C**  
Explanation: An agent can take a different path even for the same input, so noise is mixed into a single evaluation score. You must compare before and after the change several times with the same evaluation set to tell whether it is a real improvement or noise.

---

**Question 12.** Which best describes the purpose of operating a regression set?

A) To create new evaluation questions every time so the evaluation results are varied  
B) To rerun with fixed criteria every time you change the prompt, tools, or model, and compare before and after with numbers  
C) To evaluate only once and never run it again  
D) To completely replace outcome grading  

**Answer: B**  
Explanation: A regression set is a collection of evaluations reused repeatedly with the same criteria whenever a change is made. This lets you compare the scores before and after a change with numbers rather than a "feeling that it got better."
