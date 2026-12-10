# Day 1 - Team Standardization: Distributing CLAUDE.md, Skills, and Plugins

## 📌 Key Takeaways

- Team standardization is about reducing "everyone does their own thing". Put shared guidance in CLAUDE.md and distribute repeated procedures as skills and plugins, so the whole organization uses the same procedures.
- Settings form a hierarchy of scopes (user → project → organization-managed), and whether a broader scope can override a narrower one is decided by managed settings.
- Run a security review before distributing a skill to the organization. A skill is a procedure the model will carry out as written, so spreading an untrusted procedure without review widens the blast radius.
- A plugin is a unit that distributes a bundle of settings such as skills, hooks, and MCP connections all at once. Version control and rollback are easier than copying files one by one.
- Official learning material (Academy) is supporting material that teaches "why", while a team's own CLAUDE.md and skills hold "this is how our organization does it". The roles are different.

## Where to Put Shared Guidance

Where the same content belongs is decided by "who can change it" and "how often it changes".

| Mechanism | What it holds | Who changes it | Scope |
|---|---|---|---|
| CLAUDE.md (user) | Personal work habits, personal preferences | The developer themselves | All of that person's work |
| CLAUDE.md (project) | This repository's rules (build commands, code style, don'ts) | Project contributors, changed via PR | That project |
| Skill | Repeated multi-step procedures (deploy checks, specific format conversions, and so on) | The author packages it, distributed after review | Every user who installs it |
| Plugin | A bundle of skills, hooks, and MCP connections | Platform or security team packages it | Every user who installs it, the whole organization |
| Managed settings | Permissions and policy the organization enforces | Security and platform teams only | The whole organization, can take precedence over personal settings |

- Keep CLAUDE.md short. The longer it gets, the more context is read on every request, and the rules that really matter get buried.
- Move "rules that only apply in this repository" into the project CLAUDE.md, and "procedures you repeat in any repository" into skills. When the boundary is unclear, decide by reuse frequency.

## Distributing Procedures as Skills

- The idea that skills save context through progressive disclosure has already been covered. Here we look only at what to check additionally "when distributing at the organization level".
- Items the pre-distribution security review looks at:

| Review item | What to check |
|---|---|
| Permission scope required | Which of file writes, network calls, and shell execution does this skill require? |
| External calls | Does it call external services, and if so, where does what data go? |
| Author trust | Was it written internally or brought in from outside, and if brought in, is the source trustworthy? |
| Update path | When the skill is updated, is the change applied automatically without re-review? |

> ⚠️ **Trap**: A skill is not a "settings file" but "instructions the model reads and follows as written". If you distribute without review, you take on the same kind of risk as prompt injection (spreading unintended behavior across the whole organization).

![Before a skill is rolled out, review its permission scope, external calls, author trust and update path](/diagrams/en/ccar-p-w9-d1-skill-review-gate.svg)

## Bundling and Distributing as Plugins

- A plugin is a unit that packages several skills, hooks, and MCP server connection settings into one bundle for distribution.
- Compared with a person copying files in one by one:

| Comparison | Copying files individually | Plugin distribution |
|---|---|---|
| Version tracking | Who changed what and when is scattered | Tracked by a single plugin version |
| Rollback | You have to revert each changed file | Swap in the previous plugin version |
| Consistency | People may miss a copy | Installing gives everyone the same configuration |

## Placing Official Learning Material in the Training Path

- Anthropic offers self-paced free courses (Academy). In onboarding new members, they can serve as supporting material for learning "why we use it this way" first.
- A team's own CLAUDE.md, skills, and best-practice documents hold "context unique to our organization" that Academy does not cover (which services we use, which approval procedures we go through). The two are complements, not substitutes.

![Three scopes, user, project, and organization-managed, overlap, with skills and plugins linking them as distribution paths](/diagrams/en/ccar-p-w9-standardization-layers.svg)

## When Personal Settings Conflict with Organization Policy

- Managed settings exist to enforce security and compliance requirements across the whole organization, so they are designed to take precedence over personal and project settings.
- When a conflict arises, the criterion is not "can an individual use the more convenient setting" but "how far has the organization opened the allowed range". If you want to widen the allowed range itself, you do not change your settings; you request a policy change.

## 📖 Glossary

- **Managed settings** : Settings the organization enforces. They can take precedence over personal and project settings.
- **Plugin** : A means of packaging a bundle of settings, such as skills, hooks, and MCP connections, as one unit for distribution.
- **Skill security review** : A procedure that checks required permissions, external calls, and author trust before a skill is distributed to the organization.
- **Shared memory** : A concept referring to an instruction store that multiple sessions and multiple users reference in common, like CLAUDE.md.
- **Scope** : The target a setting applies to: one user, one project, or the whole organization.

## 📝 Practice Questions

**Question 1.** What is the most appropriate way to distribute a multi-step procedure repeated across many repositories to the whole organization?

A) Copy the same content into each repository's project CLAUDE.md
B) Package the procedure as a skill and distribute it
C) Write it in each person's user CLAUDE.md and have people share it themselves
D) Convey it verbally and do not document it

**Answer: B**
Explanation: A procedure repeated across many repositories has high reuse frequency, so packaging it as a skill and distributing it is right. Copying it per repository scatters updates, and personal settings or verbal handoff do not spread consistently across the whole organization.

---

**Question 2.** Which is the most appropriate set of items to check in the security review before distributing a skill to the organization?

A) The skill's character count
B) The permission scope required, whether it makes external calls, and author trustworthiness
C) Whether the skill name starts with a letter of the alphabet
D) The date the skill was created

**Answer: B**
Explanation: A skill is an instruction the model follows as written, so you must review what permissions it asks for, what external calls it makes, and whether you can trust its author. The others are unrelated to security.

---

**Question 3.** When personal settings and the organization's managed settings conflict, which side generally takes precedence?

A) Personal settings always take precedence
B) Managed settings can take precedence, because they exist to enforce the organization's security and compliance requirements
C) Whichever was set first takes precedence
D) When they conflict, both are ignored

**Answer: B**
Explanation: Managed settings are designed to enforce security and compliance requirements across the whole organization, so they can operate to take precedence over personal and project settings.

---

**Question 4.** What is the benefit of distributing via a plugin compared with copying files one by one?

A) Code runs faster
B) Version tracking and rollback become easier
C) The model's reasoning ability improves
D) Network costs disappear

**Answer: B**
Explanation: A plugin manages a bundle of settings as a single version, so it is easy to track what changed and when, and easy to revert to a previous version if a problem occurs. Copying files individually scatters this tracking and rollback.
