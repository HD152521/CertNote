# Day 5 - Skills: Reusable Procedures

## 📌 Key Takeaways

- A **skill (Agent Skills)** is a reusable procedure, made up of a name, a description, full instructions, and bundled materials, that the model loads on its own when needed.
- Skills are context-efficient because of **progressive disclosure**. Only the name and a one-line description are always loaded, and the full instructions are loaded only when the skill is actually invoked.
- Within Claude Code, **CLAUDE.md (guidance that is always read)**, **slash commands (procedures a person invokes)**, and **skills (procedures the model invokes on its own judgment)** each play a different role.
- A good skill **makes clear when to use it from the description alone**. If the description is vague, the model cannot find the skill at the moment it is needed.
- This concept applies not only to Claude Code skills but is **used with the same structure in the Agent SDK**. Even when the platform differs, the principle "name and description always, body only when needed" is the same.

## Progressive Disclosure: Three Levels

![A progressive disclosure structure in which a skill's name and description are always loaded, and its full instructions and bundled materials are loaded only when it is invoked](/diagrams/en/ccar-f-w9-progressive-disclosure.svg)

| Level | When loaded | Contents |
|---|---|---|
| Level 1 | Always | The skill name and a one-line description - the material the model uses to judge "is this skill needed right now?" |
| Level 2 | Only when invoked | The full instructions (SKILL.md) - the detailed steps of the procedure to actually carry out |
| Level 3 | Only when needed within Level 2 | Bundled scripts and reference documents - only the needed parts, without reading all of it |

- It is the same principle as the problem of context being eaten up as tools multiply (the "large tool set" covered in Day 4-4). Skills ease this problem by "putting only the description up front and the body later".

## Criteria for Writing a Good Skill

- **The description must be specific**: When to use it should be clear, as in "extract tables from a PDF and organize them as CSV" rather than "process documents", so the model invokes it at the right moment.
- **One skill holds one procedure.** Forcing several roles together makes the description vague and the invocation judgment difficult.
- **Include bundled materials only as needed**. If you pile too many reference documents into a skill, the context cost at the moment Level 2 loads grows.

> ⚠️ **Trap**: It is easy to expect that "if I create lots of skills, they will all get used on their own". If the description is vague, the model cannot even make use of the skill's existence. The value of a skill comes not from the number of skills but from the **clarity of the description**.

## Distinguishing the Roles of CLAUDE.md, Slash Commands, and Skills

| Component | When loaded | Who invokes |
|---|---|---|
| CLAUDE.md | Always, every session | Automatic (at session start) |
| Slash commands | When a person invokes them | A person |
| Skills | Name and description always, body when needed | The model, on its own judgment |

## 🧪 Hands-on

- Imagine a hypothetical repository and write a **draft CLAUDE.md of 20 lines or fewer** for it. Note separately what to include and what you should deliberately leave out.
- Write only a draft of **5 allow/deny rules** in settings format for the same hypothetical repository. Check the actual format against the official settings and permissions documentation referenced in Day 9-2 and 9-3, and do not apply it to any real settings.
- You do not need to create files or run Claude Code. This exercise ends with reading the documentation and writing the two drafts.

## 📖 Glossary

- **Skill (Agent Skills)** : A reusable procedure, made up of a name, a description, full instructions, and bundled materials, that the model loads on its own judgment.
- **Progressive disclosure** : A method that always loads the name and description and loads the body only when needed. It saves the context window.
- **SKILL.md** : The body file that holds a skill's full instructions. It is loaded only when that skill is invoked.
- **Bundled materials** : Scripts and reference documents packaged together with a skill. Even within Level 2, only what is needed is read.

## 📝 Practice Questions

**Question 1.** Which best explains why skills are context-efficient?

A) Because skills use no context window at all  
B) Because the full instructions of every skill are always loaded into the context  
C) Because a fixed number of tokens is allocated and reserved in advance for each skill  
D) Because only the name and description are always loaded, and the full instructions are loaded only when the skill is actually invoked  

**Answer: D**  
Explanation: Thanks to the progressive disclosure structure, only the name and one-line description are always loaded, and the full instructions and bundled materials are loaded only when the skill is judged to be actually needed.

---

**Question 2.** Which best describes a condition for a good skill description?

A) Omit the description, since a clear name alone is enough  
B) Bundle as many roles as possible into one skill and write the description broadly  
C) Write it so that it shows concretely when to use it, so the model can invoke it at the right moment  
D) Leave unclear when to use the skill, to give flexibility  

**Answer: C**  
Explanation: If the description is vague, the model cannot recognize the moment the skill is needed. One skill holds one procedure, and a description that shows concretely when to use it determines the value of the skill.

---

**Question 3.** Which most accurately pairs CLAUDE.md, slash commands, and skills with who invokes them?

A) All three must be invoked explicitly by a person each time  
B) CLAUDE.md is invoked by a person, slash commands run automatically, and skills are invoked by the model  
C) All three are invoked by the model on its own judgment  
D) CLAUDE.md is loaded automatically every session, slash commands are invoked by a person, and skills are invoked by the model on its own judgment  

**Answer: D**  
Explanation: CLAUDE.md is read automatically when a session starts, a slash command runs only when a person invokes it explicitly, and a skill is invoked by the model on its own when, having seen the name and description, it judges the skill is needed.
