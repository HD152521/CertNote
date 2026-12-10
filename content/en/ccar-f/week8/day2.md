# Day 2 - Permissions, Hooks, and Human-in-the-Loop (HITL)

## 📌 Key Takeaways

- **Permissions** are the system that decides approval or denial before an agent runs a tool.
- A **hook** is not the model's judgment but a **deterministic rule set by the harness (the execution environment)** — when the condition matches, it always blocks or passes with the same result, whatever the model thinks.
- The higher the risk of an operation, the safer it is to place a point that asks a human (**HITL**).
- Permissions and hooks are covered here for the **first time** (from the agent and SDK perspective) — they are revisited a second time from the Claude Code settings perspective (F47, F48), and a third time under Professional governance (P26, P36).
- Between "approve everything automatically" and "approve everything manually," splitting the policy by risk level is the practical approach.

## The Approval Path a Tool Call Goes Through

![A flow in which a tool call passes the hook check, the permission policy sorts it by risk level, and low risk runs automatically while high risk waits for human approval](/diagrams/en/ccar-f-w8-permission-flow.svg)

- When a tool-call request arrives, a hook first checks the deterministic conditions, and only requests that pass move on to the permission policy's risk assessment.

## Permissions: Approval or Denial Before Tool Execution

| Permission mode | Behavior | Suitable situation |
|---|---|---|
| Approve everything automatically | Allowed tools run immediately without approval | Read-only or easily reversible work |
| Approval required for specific tools | Only the designated tools go through human confirmation | Work with mixed risk levels, such as file deletion or external transmission |
| Approve everything manually | A human confirms every tool call | An agent you are using for the first time, or hard-to-reverse work |

- Permissions look separately at "is it on the allowed-tools list?" and "may it run immediately without approval?" If it is not on the list, it cannot be called in the first place, and even if it is on the list, approval may still be required.

## Hooks: Rules Set by the Harness, Not the Model

- A hook steps in at a specific point, such as before or after a tool call, and checks predetermined conditions deterministically.
- Even if the model judges "this time it should be fine," it is blocked unconditionally if it hits the hook's condition — meaning safety is not left to the model's judgment.
- The simpler and clearer the rule (banning a specific command, banning access to a specific path), the more it belongs in a hook; rules whose judgment must vary with the situation are handled through permissions or the prompt.

## Points That Ask a Human (HITL)

| Task type | Risk | Approval method |
|---|---|---|
| Document lookup and summarization | Low | Runs automatically |
| File modification | Medium | Approval required, with the changes shown in advance |
| External payment or message sending | High | A human explicitly approves every time |
| Unrecoverable deletion | Very high | Human approval plus a statement that it cannot be undone |

> ⚠️ **Trap**: The thought "the agent has gotten smarter, so we can reduce approvals" confuses risk assessment with model performance. For hard-to-reverse work, you place a human-intervention point regardless of how accurate the model is.

## 📖 Glossary

- **Permissions**: The system that decides approval or denial before tool execution. It consists of the allowed-tools list and the approval method.
- **Hook**: A deterministic rule set by the harness regardless of the model's judgment.
- **Human-in-the-loop (HITL)**: A design that requests approval from a human at high-risk points.
- **Harness**: The outer execution environment that wraps the agent loop and actually manages execution.
- **Risk-based approval**: A policy that does not treat all work the same, varying the approval level according to how hard it is to reverse.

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
