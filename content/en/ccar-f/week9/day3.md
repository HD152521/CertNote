# Day 3 - Settings and Permission Modes

## 📌 Key Takeaways

- The concepts of permissions and approval were already covered in Day 8-2 (from the agent and SDK perspective). This day looks only at **how Claude Code implements those concepts through settings files**.
- Settings form a hierarchy in the order **organization-enforced → project → personal**, and rules in a higher layer cannot be overridden by a lower layer.
- Two things are at the heart of settings: **allow/deny rules** (what actions can be taken) and **permission modes** (whether it asks for confirmation each time or proceeds automatically when taking those actions).
- Dangerous actions (deleting files, outgoing requests, and so on) must be blockable by a deny rule at any layer of the hierarchy.
- Model settings (which model to use) follow the same hierarchy. An organization can force the use of only certain models.

## Settings Hierarchy and Precedence

![A hierarchy diagram in which organization-enforced settings are strongest and project and personal settings have progressively lower precedence](/diagrams/en/ccar-f-w9-settings-hierarchy.svg)

| Layer | Scope | Characteristics |
|---|---|---|
| Organization (administrator) enforced settings | All users in that organization | Cannot be overridden by personal or project settings. Used to enforce compliance and security requirements |
| Project settings | That repository only | All team members receive the same rules. Can be version-controlled together with the repository |
| Personal settings | That person's working environment | The narrowest scope. Yields when it conflicts with the two layers above |

## Allow/Deny Rules and Permission Modes

- **Allow/deny rules** explicitly set "always allow this action" and "always deny this action". For example, a deny rule can block access to files outside a particular directory.
- **Permission modes** decide how to handle the remaining actions that no rule matches. The range runs from a mode that asks a person for confirmation every time, through a read-only mode, to a mode that proceeds automatically without approval.
- The two mechanisms are **used together**: block what must never happen first with deny rules, then use the permission mode to adjust how often approval is needed for everything else.

| Type of risky action | Design direction |
|---|---|
| Irreversible actions (deletion, forced overwrite) | Block by default with a deny rule, and add to the allow list explicitly if needed |
| Outgoing requests (network calls) | Apply allow or deny depending on the destination |
| Read-only exploration | The risk is low even with a looser permission mode |

> ⚠️ **Trap**: It is easy to assume that "setting only the permission mode strictly makes things safe". A permission mode only adjusts how often approval is requested, and to reliably block irreversible actions you need to set deny rules separately. Mode settings and rule settings are different layers.

## Model Settings Follow the Same Hierarchy

- Which models can be used is also part of the settings. If an organization forces only certain model families to be allowed, personal or project settings cannot go beyond that range.
- Model settings also connect to choosing models with different cost and performance characteristics to suit the nature of the work (see the model-selection criteria covered in Day 1-2).

## 📖 Glossary

- **Settings hierarchy** : A structure in which organization-enforced, project, and personal settings are layered. A higher layer takes precedence over a lower one.
- **Allow/deny rules** : Rules that explicitly set a particular action to be always allowed or always denied.
- **Permission mode** : A setting that decides how often approval is requested (every time, automatic, and so on) for actions that no rule matches.
- **Organization-enforced settings** : Settings an administrator enforces across the whole organization. Personal and project settings cannot override them.

## 📝 Practice Questions

**Question 1.** In the Claude Code settings hierarchy, which has the strongest precedence?

A) Personal settings  
B) Project settings  
C) Organization (administrator) enforced settings  
D) The three layers have equal precedence  

**Answer: C**  
Explanation: Organization-enforced settings apply to every user in that organization and cannot be overridden by project or personal settings. Project settings come next, and personal settings have the narrowest scope.

---

**Question 2.** Which statement most accurately describes the relationship between allow/deny rules and permission modes?

A) If you set the permission mode strictly, deny rules are not needed  
B) Block actions that must never happen first with deny rules, then adjust the approval frequency for the remaining actions with the permission mode  
C) The two mechanisms are exactly the same feature, so you only need to set one  
D) Deny rules apply only to read actions  

**Answer: B**  
Explanation: Deny rules and permission modes are different layers. They are used together: irreversible actions are reliably blocked with deny rules, and the approval frequency for other actions is adjusted with the permission mode.

---

**Question 3.** Which of the following is an action that is appropriate to block by default with a deny rule?

A) Read-only file exploration  
B) Irreversible deletion or forced overwrite  
C) A lookup inside a directory that has already been approved  
D) Asking the model for a summary  

**Answer: B**  
Explanation: Even when a person approves each time, mistakes can happen with irreversible actions, so it is safer to deny them by default and allow them explicitly only when needed.
