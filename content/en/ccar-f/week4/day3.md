# Day 3 - Non-Interactive Runs, CI, and Team Workflow Synthesis

## 📌 Key Takeaways

**Non-Interactive Execution, CI, and Cost Operations**

- **Headless mode** is a way of invoking Claude Code through flags, without a chat window. It is used when embedding it in scripts or CI pipelines.
- When integrated with CI, code review and checks can run automatically every time a commit or PR comes in. A person does not have to trigger it manually each time.
- A non-interactive invocation means "no person confirms each turn", so the permission and approval policy should be set more conservatively.
- Usage and cost depend not only on the number of invocations but also on the **tokens per turn**, so in operation you keep both under observation.

**Scenario Review: Designing a Team's Claude Code Workflow**

- A team's Claude Code setup is a design problem of dividing **what goes where** among six elements: CLAUDE.md, settings (permissions), hooks, skills, subagents, and plugins.
- The criterion for choosing among "rules vs. automation vs. skills" is **how deterministic it needs to be**. A loose guideline that people should follow each time goes in CLAUDE.md, something that must be applied mechanically every time goes in a hook, and a procedure that repeats but needs adjusting to each situation is a skill.
- The permission policy is not something newly created on this day. It is the work of connecting the permission modes and allow and deny rules covered earlier to this team's specific roles and risk levels.
- A design document becomes an evaluable deliverable only when it records "why this element was placed this way" for each choice. A list alone is not a design.

## Non-Interactive Execution, CI, and Cost Operations

### Headless Mode: Invoking Without a Conversation

![When an event in the code repository triggers CI, CI runs Claude Code through a headless invocation and applies the result back to the repository](/diagrams/en/ccar-f-w10-headless-ci-flow.svg)

- Claude Code is normally used conversationally by a person in a terminal or IDE, but to put it inside a script or automation you need an invocation style that "asks one question and just receives the result". This is called **non-interactive (headless) execution**.
- The exact invocation flags and option names can change between versions, so when you actually use it, check the current names in the official documentation. Conceptually it is a single call: "give input, get the result back when done, and exit".
- Unlike an interactive session, a headless invocation gives a person no chance to step in midway. So if you do not fix the permission and approval settings in advance, the automation may get stuck and stop partway, or conversely run with excessive permissions.

### Embedding in CI: GitHub Actions Integration

- If you put a Claude Code invocation into a CI pipeline, you can automatically run set tasks (code review, summarizing test results, and so on) every time an event such as a commit or PR occurs.
- The basic flow is as follows.

| Step | Content |
|---|---|
| 1. Event occurs | A repository event such as PR creation or a commit push |
| 2. CI trigger | The workflow registered in the repository settings runs |
| 3. Headless invocation | Claude Code is invoked non-interactively inside CI |
| 4. Result applied | The result is returned as a review comment, a summary, a status check, and so on |

- Code review automation is a representative use of this flow. Each time a PR is opened, it automatically scans the changes and leaves comments.

### Why Set Permissions More Conservatively in Non-Interactive Operation

- In an interactive session, a person has a chance to approve or deny before a dangerous action. A headless invocation has no such moment.
- So for invocations attached to CI and automation, you need to build the boundary "automatic approval up to this action, never run anything beyond this automatically" into the settings in advance.
- The boundary settings themselves (permission modes, allow and deny rules) were covered first from the agent and SDK perspective, and the Claude Code settings perspective is covered in the earlier days of Block D2. Here we only stress that "the more non-interactive it is, the more important that boundary becomes".

> ⚠️ **Trap**: "CI has no one watching, so it's fine to grant broad permissions" is a judgment that should go the other way. In an environment where no person confirms each turn, the permission boundary set in advance is the only safety net.

### Observe Cost and Usage

- For an automation in operation, cost is determined by "how often it is invoked x how many tokens each invocation uses". Looking at only one of the two misses the whole picture.
- Signals worth observing.

| Signal | Why watch it |
|---|---|
| Invocation frequency | If the CI trigger fires too often, unnecessary repeated invocations can occur |
| Tokens per turn | An automation whose context keeps growing sees its per-invocation cost slowly rise |
| Failure and retry rate | Frequent retries mean the same work is paid for more than once |

- Exact cost figures and unit prices change often, so they are not fixed in the text. In operation, set up a procedure to look at them periodically through the official usage and cost tools.

## Scenario Review: Designing a Team's Claude Code Workflow

### Six Elements: What Goes Where

| Element | Nature | Suitable content |
|---|---|---|
| CLAUDE.md | Guidance that is read and referred to | Project conventions, what not to do, kept short |
| Settings (permissions) | Allow and deny rules, permission modes | The approval boundary for risky actions |
| Hooks | Executed deterministically by the harness | Auto-format after edits, blocking dangerous commands |
| Skills | Reusable procedures, progressive disclosure | Work procedures that repeat but need adjusting to each situation |
| Subagents | Delegation in an isolated context | Subtasks whose intermediate steps need not stay in the lead's context |
| Plugins | Bundled distribution of the above | Handing the same configuration to the whole team at once |

### The Criterion for Choosing "Rules vs. Automation vs. Skills"

- Even the same "thing to do" is followed differently depending on where you put it.

| Question | Yes → | No → |
|---|---|---|
| Must the model follow it identically every time, with no exceptions? | Hook (deterministic automation) | Go down |
| Is it a loose guideline that a person reads and refers to as context? | CLAUDE.md | Go down |
| Is it a procedure that repeats but whose details vary by situation? | Skill | Go down |
| Is it a subtask whose intermediate steps should be cleared from the lead's context? | Subagent | Review again from the start |

- A hook is the only way to make something "impossible for the model to skip by mistake". Even if you write "always run the formatter" in CLAUDE.md, there is no guarantee the model follows it every time.

![The question order for sorting: a hook if it must be followed without exception, CLAUDE.md if it is a loose guideline, a skill if the procedure varies by situation, and a subagent if the intermediate steps should be cleared.](/diagrams/en/ccar-f-w10-d4-where-to-put.svg)

> ⚠️ **Trap**: Writing a rule that really must be blocked deterministically (for example, never run a particular command) only in CLAUDE.md is not a safeguard. CLAUDE.md is reference guidance, and enforcement is done by hooks and by the allow and deny rules in settings.

### Connecting the Permission Policy to Roles and Risk Levels

- In the design document, state "who can do what" by role. Giving the whole team the same permissions is not a design; it is avoiding the design.

| Role | Low-risk actions | High-risk actions |
|---|---|---|
| New member | Auto-approved (reading code, local tests) | Human approval required (deployment, deletion) |
| Senior member | Auto-approved (reading and writing code, tests) | Human approval required (production changes) |
| CI automation | Auto-approved (lint, format) | Forbidden (deployment, external transmission) |

- The items in this table's "high-risk actions" must be blocked mechanically by hooks or by deny rules in settings. If they are only written in a role document and not actually blocked, it is not a policy.

## 📖 Glossary

- **Headless mode** : A non-interactive way of running Claude Code through flags, without a chat window, giving input and receiving only the result.
- **Non-interactive execution** : A way of running in which no person confirms each turn and the task is finished in a single invocation. Headless mode is the representative example.
- **Code review automation** : A CI integration pattern that invokes Claude Code headlessly each time an event such as a PR occurs, scans the changes, and leaves comments.
- **Tokens per turn** : The number of tokens one invocation uses. Multiplied by the invocation frequency, it makes up the total cost.
- **CLAUDE.md** : A project guidance document that is read and referred to as context. It is not enforced.
- **Deterministic automation** : Automation the harness always executes the same way, regardless of the model's judgment. Hooks are the representative example.
- **Risk level** : How hard it is to undo, or how large the damage is, if an action goes wrong. It serves as the criterion for splitting the permission policy.
- **Role-based permission separation** : Setting a different range of allowed actions according to a team member's role (new member, senior, CI automation, and so on).
- **Design document** : A document that records not only "what was placed how" but also "why it was placed this way", making it evaluable.

## 📝 Practice Questions

**Question 1.** Which best describes a characteristic of headless (non-interactive) mode?

A) A person must confirm every turn  
B) It can be used only if you download the model weights locally  
C) It is an invocation style that gives input and receives only the result, without a chat window, so it fits well in scripts and CI  
D) It can only be run inside a web browser  

**Answer: C**  
Explanation: Headless mode is invoked through flags without a conversation and returns only the result, so it suits scripts and CI pipelines where a person does not step in each time.

---

**Question 2.** Which best describes the basic flow when Claude Code code review automation is integrated with CI?

A) The model detects the repository on its own and edits code automatically without permissions  
B) CI operates independently, unrelated to the Claude Code invocation  
C) A person opens a terminal on every commit and asks questions interactively  
D) Repository event occurs → CI trigger → headless invocation → result applied  

**Answer: D**  
Explanation: An event such as a PR or commit triggers CI, Claude Code is run through a headless invocation inside CI, and the result (a review comment and so on) is applied back to the repository.

---

**Question 3.** Why should permission settings be set more conservatively, rather than more loosely, in non-interactive (headless) automation?

A) Because a person has no chance to approve or deny midway, so the permission boundary set in advance is the only safety net  
B) Because headless mode cannot use tools at all  
C) Because CI environments always have the network blocked  
D) Because a headless invocation costs nothing  

**Answer: A**  
Explanation: Unlike an interactive session, a headless invocation gives a person no chance to step in before a dangerous action. So the range of automatic approval and the range of what is forbidden must be fixed in the settings in advance.

---

**Question 4.** What problem arises if, when observing automation cost, you look only at the invocation frequency and not at tokens per turn?

A) CI stops automatically  
B) Token count is a figure unrelated to cost  
C) There is no problem. Frequency alone determines the whole cost  
D) You miss half of the cost picture (the cost that grows as the context gets longer)  

**Answer: D**  
Explanation: Cost moves as the product of invocation frequency and tokens per turn. Looking only at frequency misses the signal that the context is getting longer and the per-invocation cost is slowly rising.

---

**Question 5.** A 10-person startup team is designing its Claude Code workflow. The situation is as follows.

- New hires join every week, and it is a hassle to set up the configuration from scratch each time.
- The code formatting rule must always be followed, with no exceptions.
- No one except 2 seniors may run the "production deployment" command.

**Constraints**
1. The onboarding time for new members must not increase.
2. Not a single violation of the formatting rule may slip through because of a model mistake.
3. Deployment permission must be split mechanically by role (it must not rely on people remembering to block it each time).

Which design best satisfies all three constraints at the same time?

A) Write "always follow the formatting rule, and only seniors deploy" in CLAUDE.md, and hand the same plugin to the whole team  
B) Bundle the common configuration (settings, hooks, skills) in a plugin and distribute it as is to new members, enforce formatting with a hook, and allow the deployment command only to the 2 seniors through role-specific permission modes and allow and deny rules  
C) Communicate both the formatting rule and the deployment permission only through a CLAUDE.md document, and have a person check compliance during code review  
D) Create one subagent per new member, keep the deployment command only inside the subagent, and make it impossible to call from the lead agent  

**Answer: B**  
Explanation: Constraint 1 (onboarding time) is solved by distributing the common configuration at once through a plugin. Constraint 2 (formatting enforced without exceptions) is not guaranteed by the reference guidance in CLAUDE.md, so a hook is needed. Constraint 3 (mechanical permission separation by role) must be solved with permission modes and allow and deny rules so that no one has to remember it each time. A and C leave the formatting and deployment limits to reference guidance or to human checks alone, so they cannot guarantee constraints 2 and 3. In D, what a subagent isolates is context, not a permission boundary, so it cannot block the path by which the lead agent runs the deployment command directly.
