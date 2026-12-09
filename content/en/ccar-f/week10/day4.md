# Day 4 - Scenario Review: Designing a Team's Claude Code Workflow

## 📌 Key Takeaways

- A team's Claude Code setup is a design problem of dividing **what goes where** among six elements: CLAUDE.md, settings (permissions), hooks, skills, subagents, and plugins.
- The criterion for choosing among "rules vs. automation vs. skills" is **how deterministic it needs to be**. A loose guideline that people should follow each time goes in CLAUDE.md, something that must be applied mechanically every time goes in a hook, and a procedure that repeats but needs adjusting to each situation is a skill.
- The permission policy is not something newly created on this day. It is the work of connecting the permission modes and allow and deny rules covered earlier to this team's specific roles and risk levels.
- A design document becomes an evaluable deliverable only when it records "why this element was placed this way" for each choice. A list alone is not a design.

## Six Elements: What Goes Where

| Element | Nature | Suitable content |
|---|---|---|
| CLAUDE.md | Guidance that is read and referred to | Project conventions, what not to do, kept short |
| Settings (permissions) | Allow and deny rules, permission modes | The approval boundary for risky actions |
| Hooks | Executed deterministically by the harness | Auto-format after edits, blocking dangerous commands |
| Skills | Reusable procedures, progressive disclosure | Work procedures that repeat but need adjusting to each situation |
| Subagents | Delegation in an isolated context | Subtasks whose intermediate steps need not stay in the lead's context |
| Plugins | Bundled distribution of the above | Handing the same configuration to the whole team at once |

## The Criterion for Choosing "Rules vs. Automation vs. Skills"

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

## Connecting the Permission Policy to Roles and Risk Levels

- In the design document, state "who can do what" by role. Giving the whole team the same permissions is not a design; it is avoiding the design.

| Role | Low-risk actions | High-risk actions |
|---|---|---|
| New member | Auto-approved (reading code, local tests) | Human approval required (deployment, deletion) |
| Senior member | Auto-approved (reading and writing code, tests) | Human approval required (production changes) |
| CI automation | Auto-approved (lint, format) | Forbidden (deployment, external transmission) |

- The items in this table's "high-risk actions" must be blocked mechanically by hooks or by deny rules in settings. If they are only written in a role document and not actually blocked, it is not a policy.

## 📖 Glossary

- **CLAUDE.md** : A project guidance document that is read and referred to as context. It is not enforced.
- **Deterministic automation** : Automation the harness always executes the same way, regardless of the model's judgment. Hooks are the representative example.
- **Risk level** : How hard it is to undo, or how large the damage is, if an action goes wrong. It serves as the criterion for splitting the permission policy.
- **Role-based permission separation** : Setting a different range of allowed actions according to a team member's role (new member, senior, CI automation, and so on).
- **Design document** : A document that records not only "what was placed how" but also "why it was placed this way", making it evaluable.

## 📝 Practice Questions

**Question 1.** A 10-person startup team is designing its Claude Code workflow. The situation is as follows.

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
