# Day 3 - Designing Errors, Retries, and Failure Modes

## 📌 Key Takeaways

- Agents encounter several failure modes such as **tool failure, model refusal, and exceeding the iteration limit**.
- Retry is not simply trying again unconditionally; it is designed as a policy that first sorts out **whether the error is retryable**.
- Without guards such as a turn limit and a cost cap, you can end up with infinite loops or runaway costs.
- Placing **checkpoints** lets you recover from a partial failure without starting over from the beginning.
- Retryable operations must be designed to be **idempotent** so that duplicate execution does not lead to side effects (duplicate payments, duplicate emails, etc.).

## Branching When a Failure Occurs

![A flow in which, when a failure occurs during normal execution, the agent sorts out whether the error is retryable; if so it retries after backoff, otherwise it recovers from a checkpoint or reports to a human when a limit is reached](/diagrams/en/ccar-f-w8-failure-recovery.svg)

## Three Failure Modes

| Failure type | Example | First response |
|---|---|---|
| Tool failure | Network error, delayed external API response | First check whether it is retryable |
| Model refusal | The request hits a policy and the response is refused | Retrying does not solve it — switch to a different approach |
| Limit exceeded | The cap on turns, tokens, or cost is reached | Stop execution and report to a human |

- The three types call for different responses. A tool failure is usually resolved by retrying, but with a model refusal, repeating the same request often doesn't change the result.

## Designing a Retry Policy

- You must not retry every error unconditionally — errors that would give the same result even if retried (permission denial, invalid input) are not retry targets in the first place.
- Pick only the retryable errors (such as a temporary network problem) and retry them with progressively longer intervals.
- Put a cap on the number of retries as well — without a cap, cost just keeps flowing out while the failures repeat.

## Guards: Preventing Infinite Loops and Runaway Costs

| Guard type | Problem it prevents |
|---|---|
| Turn limit | The agent getting stuck in a loop that never ends and keeps calling tools |
| Cost cap | The upper limit on the token and request cost that one task may use |
| Retry count cap | Endlessly retrying the same failure |

## Checkpoints and Idempotency

- A **checkpoint** is a point where intermediate state of the work is saved — on failure, you recover from the nearest checkpoint instead of starting over from the beginning.
- **Idempotency** is the property that running the same operation twice must give the same result. When designing retries, without idempotency the retry itself creates new problems such as duplicate payments or duplicate sends.

> ⚠️ **Trap**: "If it fails, just rerun it from the start" is not a retry. If you re-execute even the parts already completed, non-idempotent operations (payments, email sending) suffer from duplicate execution. A retry without checkpoints can actually be dangerous.

## 📖 Glossary

- **Retry policy**: The rules that decide which errors to retry, when, and up to how many times.
- **Iteration limit**: The maximum number of times the agent may repeat turns or calls.
- **Checkpoint**: A point that saves intermediate state of the work so it can be recovered on failure.
- **Idempotency**: The property that the result does not change no matter how many times the same operation is run.
- **Refusal handling**: The response of switching to a different approach instead of repeating the same request when the model refuses it.

## 📝 Practice Questions

**Question 1.** What is the first judgment to make when designing a retry policy?

A) Fix it to retry unconditionally 3 times  
B) First sort out whether the error is a retryable error  
C) Always keep the retry interval constant  
D) Set no cap on retries  

**Answer: B**  
Explanation: You must not retry every error the same way. You first need to distinguish errors that would give the same result even if retried, such as permission denial or invalid input, from errors that retrying can resolve, such as a temporary network problem.

---

**Question 2.** In which case is a retry design without idempotency especially dangerous?

A) Work that only looks up documents  
B) Work where duplicate execution causes real harm, such as payments or email sending  
C) Computation work with no side effects  
D) Work that only reads a value from the cache  

**Answer: B**  
Explanation: Without idempotency, running the same operation twice gives different results. For work where duplicate execution leads to real harm (duplicate payments, duplicate sends), such as payments and email sending, idempotency must be secured before retrying.

---

**Question 3.** What is the key reason for placing guards such as a turn limit and a cost cap?

A) To raise the quality of the agent's responses  
B) To prevent situations that don't stop, such as infinite loops or runaway costs  
C) To reduce model hallucination  
D) To enlarge the context window  

**Answer: B**  
Explanation: A turn limit and a cost cap are safeguards that prevent the agent from getting stuck in a loop that never ends or from repeating failures while cost keeps flowing out. They are not directly related to response quality, hallucination, or the context window.

---

**Question 4.** Which best describes the role of a checkpoint?

A) It speeds up the model's response  
B) It saves intermediate state of the work so that, on failure, you can recover without starting over from the beginning  
C) It automatically relaxes permission settings  
D) It removes the cap on retry counts  

**Answer: B**  
Explanation: A checkpoint is a point that saves intermediate state while work is in progress, letting you return to the nearest checkpoint and recover when a failure occurs. It has nothing to do with speed improvement or relaxing permissions.
