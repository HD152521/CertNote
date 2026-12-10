# Day 1 - Designing Human Oversight and Autonomy Levels

## 📌 Key Takeaways

- Not every task deserves the same level of oversight. Split **autonomy levels** by the risk of the task.
- There are three broad oversight modes: **automatic execution** (low risk), **post-hoc review** (medium risk, reversible tasks), and **prior approval** (high risk, hard-to-reverse tasks).
- "Auto mode" does not mean the model judges safety for itself. It is a **deterministic classification** that the harness sets up in advance from the task type, target, and command pattern.
- When a task sits on a boundary, it is safer to route it to the higher oversight level.
- The first lesson on autonomy levels, permissions, and HITL is Foundations F39 (the agent view). Here the scope widens to an "organization-wide policy".

## Why Not Oversee Every Task the Same Way

- **Too much oversight**: If even low-risk work such as read-only lookups waits for human approval every time, the agent's productivity nearly disappears.
- **Too little oversight**: If hard-to-reverse work such as deletion, payment, or external transmission runs automatically, a single incident has a much larger blast radius.
- At the organization level, you need to set the policy "this type of task gets this level of oversight" in advance, so nobody has to decide on the spot each time.

## Three Autonomy Levels

![Three-tier autonomy structure: low risk runs automatically, medium risk runs and then gets post-hoc review, high risk requires prior approval](/diagrams/en/ccar-p-w8-autonomy-tiers.svg)

| Autonomy level | Example tasks | Oversight mode | Reversible? |
|---|---|---|---|
| Low - automatic execution | Read-only lookups, formatting, linting | Leave only a log afterward | Easy to reverse |
| Medium - post-hoc review | Code-change commits, fixes for known patterns | A human reviews after execution | Reversible, but at a cost |
| High - prior approval | Deletion, payment, external transmission, production deploys | Human approval is required before execution | Hard or impossible to reverse |

- The axis that separates the three levels is not "how risky is it" but **"can it be reversed if it goes wrong?"** A risky but reversible task may be fine with post-hoc review.

## The Auto Mode Classifier Concept

- What "auto mode" does is not the model feeling in the moment that "this looks safe". It is a **deterministic rule** that the harness has classified in advance from signals such as task type, target path, and command pattern.
- The classifier is not perfect. Sending ambiguous boundary cases to a more conservative (higher) oversight level reduces incidents.
- This design follows the thinking in official material on how agent harnesses operate automated judgment safely (the permission modes documentation and the article on designing agent automation).

## Prior Approval vs Post-hoc Review

| Mode | Strength | Weakness | Best for |
|---|---|---|---|
| Prior approval | Can stop the action before it runs | Slower, and a human must always be on standby | Hard-to-reverse tasks |
| Post-hoc review | Fast, no waiting for a human | The action has already run, so damage may already exist | Reversible tasks |

> ⚠️ **Trap**: "It's safe because we review afterward" is wrong. For irreversible tasks such as sending data externally or deleting records, finding the problem in post-hoc review does not prevent the damage. Use post-hoc review only for reversible tasks.

## 📖 Glossary

- **Autonomy level** : A tier that sets how independently an agent may act, based on the task's risk and reversibility.
- **Auto mode classifier** : A deterministic rule, set in advance, that routes a task to automatic execution, post-hoc review, or prior approval.
- **Post-hoc audit** : An oversight mode in which a human reviews logs and results after execution finishes.
- **Prior approval** : An oversight mode in which execution proceeds only after a human grants permission.
- **Reversible task** : A task that can be restored to its original state if it goes wrong. The key criterion for choosing the oversight level.
- **Boundary case** : A task the classifier judges ambiguously, sitting between two levels.

## 📝 Practice Questions

**Question 1.** In which case is post-hoc review more suitable than prior approval?

A) Creating a reversible code commit  
B) Sending an email to a customer  
C) Deleting a production database  
D) Executing an external payment  

**Answer: A**  
Explanation: Post-hoc review means a human checks after execution, so it suits tasks that can be reversed if something goes wrong. Tasks that are hard or impossible to reverse, such as deletion, payment, and external sending, need prior approval.

---

**Question 2.** Which statement about the "auto mode classifier" is most accurate?

A) It is a filter that completely blocks risky tasks  
B) It is a feature where the model decides for itself, in the moment, whether something is safe  
C) It is a deterministic rule set in advance from task type, target, and command pattern  
D) It is a device that always replaces human approval  

**Answer: C**  
Explanation: The auto mode classifier works not from the model's improvised judgment but from deterministic rules the harness sets in advance based on task type and patterns. It does not fully replace human approval, and it does not block every risky task.

---

**Question 3.** What is the most important criterion for separating autonomy levels?

A) How long the task takes  
B) Whether the task can be reversed if it goes wrong  
C) The job title of the person who requested the task  
D) The number of tokens the task uses  

**Answer: B**  
Explanation: The core axis separating the three autonomy levels is whether the task can be reversed. A task that looks risky but is reversible may be fine with post-hoc review, and one that cannot be reversed needs prior approval.

---

**Question 4.** What is the preferred way to handle boundary cases that the classifier judges ambiguously?

A) Ignore boundary cases and run them  
B) Send them to a more conservative (higher) oversight level  
C) Always send them to the lowest oversight level  
D) Pick the level at random  

**Answer: B**  
Explanation: The classifier is not perfect, so sending ambiguous boundary cases to a higher oversight level, leaning toward safety, is how you reduce incidents.
