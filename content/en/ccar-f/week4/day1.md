# Day 1 - Claude Code Settings, Hooks, Slash Commands, and Skills

## 📌 Key Takeaways

**Settings and Permission Modes**

- The concepts of permissions and approval were already covered in Day 8-2 (from the agent and SDK perspective). This day looks only at **how Claude Code implements those concepts through settings files**.
- Settings form a hierarchy in the order **managed (organization) → command line → project local → shared project → user**, and for the same key the higher layer wins (managed settings cannot be overridden by any layer below).
- Two things are at the heart of settings: **allow/deny rules** (what actions can be taken) and **permission modes** (whether it asks for confirmation each time or proceeds automatically when taking those actions).
- Dangerous actions (deleting files, outgoing requests, and so on) must be blockable by a deny rule at any layer of the hierarchy.
- Model settings (which model to use) follow the same hierarchy. An organization can force the use of only certain models.

**Hooks and Slash Commands**

- The concept of hooks itself was covered in Day 8-2. This day looks at **which events fire at which points in time, and what the configuration looks like**.
- The core of a hook is that it is **deterministic automation "executed by the harness, not the model"**. It runs the same way every time, without passing through the model's judgment.
- A **slash command** is a way for a team to share a repeated procedure (a prompt template). It does not run automatically, and a person has to invoke it.
- There is a criterion that separates the three: **CLAUDE.md** (guidance read by the model), **hooks** (executed deterministically by the harness), and **slash commands** (shared procedures invoked by a person).
- Distinguish hooks from CLAUDE.md by asking "must the model judge this action every time, or can it always be handled with the same rule?"

**Skills: Reusable Procedures**

- A **skill (Agent Skills)** is a reusable procedure, made up of a name, a description, full instructions, and bundled materials, that the model loads on its own when needed.
- Skills are context-efficient because of **progressive disclosure**. Only the name and a one-line description are always loaded, and the full instructions are loaded only when the skill is actually invoked.
- Within Claude Code, **CLAUDE.md (guidance that is always read)**, **slash commands (procedures a person invokes)**, and **skills (procedures the model invokes on its own judgment)** each play a different role.
- A good skill **makes clear when to use it from the description alone**. If the description is vague, the model cannot find the skill at the moment it is needed.
- This concept applies not only to Claude Code skills but is **used with the same structure in the Agent SDK**. Even when the platform differs, the principle "name and description always, body only when needed" is the same.

## Settings and Permission Modes

### Settings Hierarchy and Precedence

![A hierarchy diagram in which managed (organization) settings are strongest, followed by command line, project local, shared project, and user settings, with list keys such as permissions.allow merged](/diagrams/en/ccar-f-w9-settings-hierarchy.svg)

| Layer | Scope | Characteristics |
|---|---|---|
| Organization (administrator) managed settings | All users in that organization | Cannot be overridden by any layer below. Used to enforce compliance and security requirements |
| Command line `--settings` | That one session | Above the file settings, below managed settings |
| Project local `.claude/settings.local.json` | Only you, in this project | An uncommitted personal override. Above shared project settings |
| Shared project `.claude/settings.json` | That repository only | All team members receive the same rules. Can be version-controlled together with the repository |
| User `~/.claude/settings.json` | All your projects | Applies to every project but has the lowest precedence. Yields when the same key conflicts with a layer above |

### Allow/Deny Rules and Permission Modes

- **Allow/deny rules** explicitly set "always allow this action" and "always deny this action". For example, a deny rule can block access to files outside a particular directory.
- **Permission modes** decide how to handle the remaining actions that no rule matches. The range runs from a mode that asks a person for confirmation every time, through a read-only mode, to a mode that proceeds automatically without approval.
- The two mechanisms are **used together**: block what must never happen first with deny rules, then use the permission mode to adjust how often approval is needed for everything else.

| Type of risky action | Design direction |
|---|---|
| Irreversible actions (deletion, forced overwrite) | Block by default with a deny rule, and add to the allow list explicitly if needed |
| Outgoing requests (network calls) | Apply allow or deny depending on the destination |
| Read-only exploration | The risk is low even with a looser permission mode |

> ⚠️ **Trap**: It is easy to assume that "setting only the permission mode strictly makes things safe". A permission mode only adjusts how often approval is requested, and to reliably block irreversible actions you need to set deny rules separately. Mode settings and rule settings are different layers.

### Model Settings Follow the Same Hierarchy

- Which models can be used is also part of the settings. If an organization forces only certain model families to be allowed, personal or project settings cannot go beyond that range.
- Model settings also connect to choosing models with different cost and performance characteristics to suit the nature of the work (see the model-selection criteria covered in Day 1-2).

## Hooks and Slash Commands

### Types of Hook Events

- A hook is attached to an "event" that fires at a particular point in time. The representative points are as follows.

| Point in time (concept) | Example automation to attach |
|---|---|
| Before a tool runs | Block or warn about dangerous command patterns |
| After a tool runs | Automatically run a formatter or linter on the modified files |
| When a session ends | Clean up leftover temporary files or write a summary log |

- The exact event names and the field structure of the settings file can vary by Claude Code version, so when writing real settings, check the current names against the official documentation.

### Rules vs. Automation: The Criterion That Separates the Three

| Component | Who executes | Human involvement | Suitable use |
|---|---|---|---|
| CLAUDE.md | The model reads it and factors it into its judgment | The model interprets it each time | Guidance of the "please do it this way" kind, rules that may have exceptions |
| Hooks | The harness executes deterministically | None (always runs as configured) | Rules of the "this must always happen" kind - formatting, blocking dangerous commands |
| Slash commands | A person invokes them | Only when invoked | A team shares a repeated procedure. They do not run automatically every time |

- Even for the same goal (for example, "format the code before committing"), if you write "please format the code" in CLAUDE.md, the model judges each time whether to follow that guidance, but if you attach it as a hook, it runs every time regardless of the model's judgment.

> ⚠️ **Trap**: It is easy to think "if I explain it well to the model, hooks are unnecessary". Guidance in CLAUDE.md is something the model interprets each time, so it can be missed, but a hook is executed by the harness, so it is never missed. For a rule that must be followed, it is safer to move it into a hook.

![A comparison of who executes each: CLAUDE.md is guidance the model reads, hooks always run by the harness, and slash commands run only when a person calls them.](/diagrams/en/ccar-f-w9-d4-hooks-vs-rules.svg)

### What Slash Commands Share

- If you turn a prompt pattern your team uses often (for example, "check this change against the review checklist") into a slash command, you can reuse it just by invoking it, without retyping the same instructions each time.
- Unlike hooks, slash commands run only when a **person invokes them explicitly**. They are closer to a "shared procedure" than to automation.

## Skills: Reusable Procedures

### Progressive Disclosure: Three Levels

![A progressive disclosure structure in which a skill's name and description are always loaded, and its full instructions and bundled materials are loaded only when it is invoked](/diagrams/en/ccar-f-w9-progressive-disclosure.svg)

| Level | When loaded | Contents |
|---|---|---|
| Level 1 | Always | The skill name and a one-line description - the material the model uses to judge "is this skill needed right now?" |
| Level 2 | Only when invoked | The full instructions (SKILL.md) - the detailed steps of the procedure to actually carry out |
| Level 3 | Only when needed within Level 2 | Bundled scripts and reference documents - only the needed parts, without reading all of it |

- It is the same principle as the problem of context being eaten up as tools multiply (the "large tool set" covered in Day 4-4). Skills ease this problem by "putting only the description up front and the body later".

### Criteria for Writing a Good Skill

- **The description must be specific**: When to use it should be clear, as in "extract tables from a PDF and organize them as CSV" rather than "process documents", so the model invokes it at the right moment.
- **One skill holds one procedure.** Forcing several roles together makes the description vague and the invocation judgment difficult.
- **Include bundled materials only as needed**. If you pile too many reference documents into a skill, the context cost at the moment Level 2 loads grows.

> ⚠️ **Trap**: It is easy to expect that "if I create lots of skills, they will all get used on their own". If the description is vague, the model cannot even make use of the skill's existence. The value of a skill comes not from the number of skills but from the **clarity of the description**.

### Distinguishing the Roles of CLAUDE.md, Slash Commands, and Skills

| Component | When loaded | Who invokes |
|---|---|---|
| CLAUDE.md | Always, every session | Automatic (at session start) |
| Slash commands | When a person invokes them | A person |
| Skills | Name and description always, body when needed | The model, on its own judgment |

### 🧪 Hands-on

- Imagine a hypothetical repository and write a **draft CLAUDE.md of 20 lines or fewer** for it. Note separately what to include and what you should deliberately leave out.
- Write only a draft of **5 allow/deny rules** in settings format for the same hypothetical repository. Check the actual format against the official settings and permissions documentation referenced in Day 9-2 and 9-3, and do not apply it to any real settings.
- You do not need to create files or run Claude Code. This exercise ends with reading the documentation and writing the two drafts.

## 📖 Glossary

- **Settings hierarchy** : A structure in which managed, command-line, project local, shared project, and user settings are layered. For the same key, a higher layer takes precedence over a lower one.
- **Allow/deny rules** : Rules that explicitly set a particular action to be always allowed or always denied.
- **Permission mode** : A setting that decides how often approval is requested (every time, automatic, and so on) for actions that no rule matches.
- **Organization-enforced settings** : Settings an administrator enforces across the whole organization. Personal and project settings cannot override them.
- **Hook** : Automation the harness executes deterministically at a particular event. It does not pass through the model's judgment.
- **Slash command** : A repeated procedure shared by a team and run when a person invokes it (a prompt template).
- **Deterministic automation** : Automation that always does the same thing under the same conditions. Hooks have this property.
- **Harness** : The outer execution environment responsible for running tools and handling events, separate from the model's judgment.
- **Skill (Agent Skills)** : A reusable procedure, made up of a name, a description, full instructions, and bundled materials, that the model loads on its own judgment.
- **Progressive disclosure** : A method that always loads the name and description and loads the body only when needed. It saves the context window.
- **SKILL.md** : The body file that holds a skill's full instructions. It is loaded only when that skill is invoked.
- **Bundled materials** : Scripts and reference documents packaged together with a skill. Even within Level 2, only what is needed is read.

## 📝 Practice Questions

**Question 1.** In the Claude Code settings hierarchy, which has the strongest precedence?

A) Personal settings  
B) Project settings  
C) Organization (administrator) enforced settings  
D) All layers have equal precedence  

**Answer: C**  
Explanation: Managed (organization) settings apply to every user in that organization and cannot be overridden by any layer below. Command line, project local, and shared project settings come next, and user settings have the lowest precedence.

---

**Question 2.** Which statement most accurately describes the relationship between allow/deny rules and permission modes?

A) Block actions that must never happen first with deny rules, then adjust the approval frequency for the remaining actions with the permission mode  
B) Deny rules apply only to read actions  
C) The two mechanisms are exactly the same feature, so you only need to set one  
D) If you set the permission mode strictly, deny rules are not needed  

**Answer: A**  
Explanation: Deny rules and permission modes are different layers. They are used together: irreversible actions are reliably blocked with deny rules, and the approval frequency for other actions is adjusted with the permission mode.

---

**Question 3.** Which of the following is an action that is appropriate to block by default with a deny rule?

A) A lookup inside a directory that has already been approved  
B) Read-only file exploration  
C) Irreversible deletion or forced overwrite  
D) Asking the model for a summary  

**Answer: C**  
Explanation: Even when a person approves each time, mistakes can happen with irreversible actions, so it is safer to deny them by default and allow them explicitly only when needed.

---

**Question 4.** What is the key criterion that distinguishes a hook from guidance in CLAUDE.md?

A) A hook must be invoked by a person each time, and CLAUDE.md runs automatically  
B) A hook is executed deterministically by the harness, and CLAUDE.md is interpreted and applied by the model each time  
C) They are exactly the same feature, so there is no need to distinguish them  
D) CLAUDE.md works only before a tool runs, and hooks work only when a session ends  

**Answer: B**  
Explanation: A hook is deterministic automation that the harness always executes the same way, without passing through the model's judgment. Guidance in CLAUDE.md is read, interpreted, and applied by the model each time, so it can be missed.

---

**Question 5.** What is the safest way to enforce the rule "always format the code before committing"?

A) Write "please format the code" in CLAUDE.md  
B) Make it a slash command so formatting happens only when someone invokes it  
C) Set it up as a hook that runs a formatter after a tool runs  
D) Set nothing up and leave it to the model's judgment  

**Answer: C**  
Explanation: A rule that must be followed is safer when moved into a hook rather than left to the model's judgment. A hook is always executed by the harness, so it is never missed. CLAUDE.md guidance, or a slash command that has to be invoked, leaves room to be missed.

---

**Question 6.** Which statement most accurately describes the nature of a slash command?

A) It runs automatically when a particular event occurs  
B) It is a repeated procedure shared by a team that runs only when a person invokes it explicitly  
C) The model decides on its own and runs it whenever needed  
D) It is a security rule that only an organization administrator can create  

**Answer: B**  
Explanation: A slash command is made so that a team can share a frequently used prompt pattern. Unlike a hook, it is not triggered automatically, and a person has to invoke it for it to run.

---

**Question 7.** Which best explains why skills are context-efficient?

A) Because skills use no context window at all  
B) Because the full instructions of every skill are always loaded into the context  
C) Because a fixed number of tokens is allocated and reserved in advance for each skill  
D) Because only the name and description are always loaded, and the full instructions are loaded only when the skill is actually invoked  

**Answer: D**  
Explanation: Thanks to the progressive disclosure structure, only the name and one-line description are always loaded, and the full instructions and bundled materials are loaded only when the skill is judged to be actually needed.

---

**Question 8.** Which best describes a condition for a good skill description?

A) Omit the description, since a clear name alone is enough  
B) Bundle as many roles as possible into one skill and write the description broadly  
C) Write it so that it shows concretely when to use it, so the model can invoke it at the right moment  
D) Leave unclear when to use the skill, to give flexibility  

**Answer: C**  
Explanation: If the description is vague, the model cannot recognize the moment the skill is needed. One skill holds one procedure, and a description that shows concretely when to use it determines the value of the skill.

---

**Question 9.** Which most accurately pairs CLAUDE.md, slash commands, and skills with who invokes them?

A) All three must be invoked explicitly by a person each time  
B) CLAUDE.md is invoked by a person, slash commands run automatically, and skills are invoked by the model  
C) All three are invoked by the model on its own judgment  
D) CLAUDE.md is loaded automatically every session, slash commands are invoked by a person, and skills are invoked by the model on its own judgment  

**Answer: D**  
Explanation: CLAUDE.md is read automatically when a session starts, a slash command runs only when a person invokes it explicitly, and a skill is invoked by the model on its own when, having seen the name and description, it judges the skill is needed.
