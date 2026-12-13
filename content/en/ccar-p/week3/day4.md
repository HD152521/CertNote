# Day 4 - Org Rollout, Team Standardization, and the Dev Org Adoption Capstone

## 📌 Key Takeaways

**Organization Rollout and Managed Settings**

- If you layer **managed settings** on top of personal settings, you can make rules the organization has set impossible for individuals to turn off or change.
- **Server-managed settings** are an organization policy layer deployed and updated centrally. They take precedence over personal settings and project settings.
- If you set the allowed MCP server list at the organization level, you can block the path where a team connects an arbitrary server and data leaks.
- This topic is the **third pass** on permissions and hooks. The scope widens from F39 (the agent view) to F47 and F48 (personal Claude Code settings) to now (organization-wide policy).

**Team Standardization: Distributing CLAUDE.md, Skills, and Plugins**

- Team standardization is about reducing "everyone does their own thing". Put shared guidance in CLAUDE.md and distribute repeated procedures as skills and plugins, so the whole organization uses the same procedures.
- Settings form a hierarchy of scopes (user → project → organization-managed), and whether a broader scope can override a narrower one is decided by managed settings.
- Run a security review before distributing a skill to the organization. A skill is a procedure the model will carry out as written, so spreading an untrusted procedure without review widens the blast radius.
- A plugin is a unit that distributes a bundle of settings such as skills, hooks, and MCP connections all at once. Version control and rollback are easier than copying files one by one.
- Official learning material (Academy) is supporting material that teaches "why", while a team's own CLAUDE.md and skills hold "this is how our organization does it". The roles are different.

**Synthesis Scenario: Adopting Agents in a Development Organization**

- An adoption plan in the DEV domain must tie three threads, rollout stages, security and approval policy, and cost metrics, into **one plan**. If you handle only one and defer the rest to "later", then even when the pilot ends you have no basis for deciding whether to expand company-wide.
- For organizations with regulatory or security requirements, audit logs and approval policy are not "nice to have" but **constraints that must be settled in advance**.
- A cost cap works only when designed not as after-the-fact tallying but as an **operational metric that alerts when exceeded**.
- Agree on success criteria as measurable numbers **before** starting the rollout, so that when the pilot ends you can decide "expand or not" on evidence rather than subjective impression.

## Organization Rollout and Managed Settings

### The Settings Hierarchy and Precedence

![Precedence structure: project settings sit on top of user settings, and managed and server-managed settings sit above those, overriding the layers below](/diagrams/en/ccar-p-w8-settings-hierarchy.svg)

| Layer | Scope | Who changes it | Can an individual turn it off? |
|---|---|---|---|
| User settings | All of that person's work | The individual | Yes |
| Project settings | A specific repository or project | Project participants | Yes (within the project scope) |
| Managed settings | Rules the organization deployed | Organization admins | No - takes precedence over personal and project settings |
| Server-managed settings | Policy deployed and updated centrally in real time | Organization admins (central) | No |

- When layers conflict, the higher layer (the organization's side) wins. The confusion of "I allowed it in my personal settings, so why is it blocked" is usually because managed settings overrode it from above.

### Allowed MCP Server Policy

- An organization can enforce, through managed settings, a policy that "only MCP servers on this list may be connected".
- If you let each team freely connect whichever server is convenient, the organization can no longer track which server accesses which data.
- Do not take the decision to add a new MCP server to the allowed list lightly. First check the scope that server can access.

> ⚠️ **Trap**: Do not treat adding one new MCP server lightly as "just adding one tool". A single server is a change that widens the attack surface of the whole organization, so you need a procedure to check its impact scope (what data it accesses and who will use it).

### Team-Level Rollout Stages

| Stage | Content |
|---|---|
| Pilot | Apply to one or two teams first and gather feedback |
| Feedback incorporation | Reflect the conflicts and inconveniences found in the pilot into the policy |
| Policy finalization | Lock in the organization-wide rules through managed settings |
| Full rollout | Apply to the remaining teams in sequence |

- The most common point of resistance is "conflict with personal settings". When settings an individual was using get blocked by managed settings, complaints arise, so gathering conflict cases first during the pilot stage makes the full rollout smoother.

### 🧪 Hands-on

- Fill in 10 rows of a risk register template (self-authored). In each row, write the risk, control, residual risk, and approver.
- Write a draft managed settings policy (allowed MCP server list, permission rules) **as a document only**. Do not actually apply it.
- What you need: just an editor. No secrets or paid assumptions.

## Team Standardization: Distributing CLAUDE.md, Skills, and Plugins

### Where to Put Shared Guidance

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

### Distributing Procedures as Skills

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

### Bundling and Distributing as Plugins

- A plugin is a unit that packages several skills, hooks, and MCP server connection settings into one bundle for distribution.
- Compared with a person copying files in one by one:

| Comparison | Copying files individually | Plugin distribution |
|---|---|---|
| Version tracking | Who changed what and when is scattered | Tracked by a single plugin version |
| Rollback | You have to revert each changed file | Swap in the previous plugin version |
| Consistency | People may miss a copy | Installing gives everyone the same configuration |

### Placing Official Learning Material in the Training Path

- Anthropic offers self-paced free courses (Academy). In onboarding new members, they can serve as supporting material for learning "why we use it this way" first.
- A team's own CLAUDE.md, skills, and best-practice documents hold "context unique to our organization" that Academy does not cover (which services we use, which approval procedures we go through). The two are complements, not substitutes.

![Three scopes, user, project, and organization-managed, overlap, with skills and plugins linking them as distribution paths](/diagrams/en/ccar-p-w9-standardization-layers.svg)

### When Personal Settings Conflict with Organization Policy

- Managed settings exist to enforce security and compliance requirements across the whole organization, so they are designed to take precedence over personal and project settings.
- When a conflict arises, the criterion is not "can an individual use the more convenient setting" but "how far has the organization opened the allowed range". If you want to widen the allowed range itself, you do not change your settings; you request a policy change.

## Synthesis Scenario: Adopting Agents in a Development Organization

### Tying the Four Elements into One Plan

Combine the pieces covered separately on the earlier days this week (P37, P12, P36) into a single adoption plan table.

| Element | What must be settled | When it is settled |
|---|---|---|
| Rollout stages | Pilot scope (people and tasks), expansion conditions | Before starting |
| Audit and permission policy | Which actions are logged, which tools require approval | Before starting |
| Cost metrics | Cap value, alert path when exceeded | Before starting, keep observing during operation |
| Success criteria | Measurable metrics (processing time, error rate, and so on) and thresholds | Before starting |

> ⚠️ **Trap**: If you defer even one of the four elements with "let's decide while rolling out", that element goes into operation effectively uncontrolled. In particular, setting success criteria afterward means fitting the criteria to the results.

![Rollout stages, audit policy, cost metrics, and success criteria are settled before the start line, and after the start the expansion decision is made on the pre-set numbers](/diagrams/en/ccar-p-w9-d2-before-start-line.svg)

### Scenario

The platform team at a financial services company wants to adopt a Claude Code-based agent for its payment dispute handling team (50 people). Until now, staff have handled disputes by manually digging through logs and transaction records.

**Constraints**
1. Under regulation, every action of the agent must be left in an audit log.
2. A tool that accesses customers' sensitive financial information must not run without prior approval.
3. A cost cap is set for the pilot period, and the team must be alerted automatically as usage nears the cap.
4. A decision on company-wide expansion must be made within 6 months, so measurable success criteria must be set before adoption.

**Question**: Which adoption plan best satisfies all four constraints?

A) Let every tool run automatically without approval, and review only the logs afterward if a problem occurs
B) Fully enable audit logs, configure tools that access financial information to require approval, set up cost usage alerts, and agree before the pilot on measurable success criteria such as processing-time reduction rate and error rate
C) Set only a cost cap alert, and decide audit, approval, and success criteria while running the pilot
D) Apply only audit logs and approval policy, and have the responsible executive judge success criteria from their impressions after the pilot ends

**Answer: B**
Explanation: B satisfies all four constraints before the start: fully enabled audit logs (constraint 1), prior approval for tools that access financial information (constraint 2), a cost alert path (constraint 3), and measurable, pre-agreed success criteria (constraint 4). A has no prior approval and violates constraint 2. C defers audit, approval, and success criteria all to later, violating constraints 1, 2, and 4. D leaves success criteria to subjective judgment afterward, so it does not meet constraint 4's "measurable, pre-set criteria".

## 📖 Glossary

- **Managed settings** : A policy layer deployed by the organization that takes precedence over personal and project settings.
- **Server-managed settings** : An organization policy layer deployed and updated centrally in real time.
- **Allowed MCP policy** : A policy that permits connections only to MCP servers on a list the organization designates.
- **Policy conflict** : The situation that arises when personal or project settings and organization settings set different rules. The organization's side takes precedence.
- **Rollout** : An adoption procedure that starts a new policy or tool with some teams and widens it to the whole organization.
- **Plugin** : A means of packaging a bundle of settings, such as skills, hooks, and MCP connections, as one unit for distribution.
- **Skill security review** : A procedure that checks required permissions, external calls, and author trust before a skill is distributed to the organization.
- **Shared memory** : A concept referring to an instruction store that multiple sessions and multiple users reference in common, like CLAUDE.md.
- **Scope** : The target a setting applies to: one user, one project, or the whole organization.
- **Adoption plan** : A document that ties together rollout stages, security and approval policy, cost metrics, and success criteria.
- **Expansion condition** : A condition that must be met to move from a pilot to company-wide application.
- **Success criteria** : Judgment criteria set before adoption, expressed as measurable numbers and thresholds.

## 📝 Practice Questions

**Question 1.** When user settings and managed settings conflict by setting different rules, which takes precedence?

A) Always the managed settings  
B) It is decided at random  
C) Always the user settings  
D) Whichever was applied first  

**Answer: A**  
Explanation: Managed settings are a policy layer deployed by the organization and take precedence over personal and project settings. Even if an individual sets it differently, the managed settings override it.

---

**Question 2.** What is the most important reason an organization enforces an allowed MCP server list through managed settings?

A) To raise server response speed  
B) To reduce cost  
C) To block the path where a team connects an arbitrary server and data leaks  
D) To increase the number of MCP servers  

**Answer: C**  
Explanation: If each team is left free to connect whichever MCP server is convenient, the organization can no longer track which server accesses which data. Enforcing an allowed list controls this path.

---

**Question 3.** What should you do first before adding a new MCP server to the allowed list?

A) Check only the team's preference  
B) Add it right away and remove it if a problem occurs  
C) Check only whether the server name is well known  
D) First check the scope the server can access  

**Answer: D**  
Explanation: Adding one MCP server is a change that widens the attack surface of the whole organization. Before adding it, you must first check the scope of data and permissions that server can access.

---

**Question 4.** What is the best reason to put a pilot stage first in an organization-wide policy rollout?

A) Because managed settings do not apply in the pilot stage  
B) Because a pilot is a legal obligation  
C) Because resistance points such as conflicts with personal settings can be gathered first and reflected in the policy  
D) Because a pilot costs more than a full rollout  

**Answer: C**  
Explanation: Applying to one or two teams first lets you discover resistance points such as conflicts with personal settings ahead of time and reflect them in the policy. This reduces the confusion you would face in the full rollout stage.

---

**Question 5.** What is the most appropriate way to distribute a multi-step procedure repeated across many repositories to the whole organization?

A) Copy the same content into each repository's project CLAUDE.md
B) Package the procedure as a skill and distribute it
C) Write it in each person's user CLAUDE.md and have people share it themselves
D) Convey it verbally and do not document it

**Answer: B**
Explanation: A procedure repeated across many repositories has high reuse frequency, so packaging it as a skill and distributing it is right. Copying it per repository scatters updates, and personal settings or verbal handoff do not spread consistently across the whole organization.

---

**Question 6.** Which is the most appropriate set of items to check in the security review before distributing a skill to the organization?

A) The skill's character count
B) The permission scope required, whether it makes external calls, and author trustworthiness
C) Whether the skill name starts with a letter of the alphabet
D) The date the skill was created

**Answer: B**
Explanation: A skill is an instruction the model follows as written, so you must review what permissions it asks for, what external calls it makes, and whether you can trust its author. The others are unrelated to security.

---

**Question 7.** When personal settings and the organization's managed settings conflict, which side generally takes precedence?

A) Personal settings always take precedence
B) Managed settings can take precedence, because they exist to enforce the organization's security and compliance requirements
C) Whichever was set first takes precedence
D) When they conflict, both are ignored

**Answer: B**
Explanation: Managed settings are designed to enforce security and compliance requirements across the whole organization, so they can operate to take precedence over personal and project settings.

---

**Question 8.** What is the benefit of distributing via a plugin compared with copying files one by one?

A) Code runs faster
B) Version tracking and rollback become easier
C) The model's reasoning ability improves
D) Network costs disappear

**Answer: B**
Explanation: A plugin manages a bundle of settings as a single version, so it is easy to track what changed and when, and easy to revert to a previous version if a problem occurs. Copying files individually scatters this tracking and rollback.

---

**Question 9.** In an agent adoption plan, what is the biggest problem that arises if you set success criteria after the pilot ends?

A) Costs inevitably increase
B) Audit logs are deleted automatically
C) You end up fitting the criteria to the results, making it hard to decide on expansion based on evidence
D) The approval policy becomes invalid

**Answer: C**
Explanation: If you set success criteria afterward, you set them to match results that have already come out, so you cannot objectively judge whether the pilot actually succeeded.

---

**Question 10.** When a regulated industry has a constraint that every agent action must be left in an audit log, what is the most appropriate handling?

A) Omit logs for unimportant actions
B) Turn on log collection after the rollout, when needed
C) Turn on audit logs only when the security team requests it
D) Fully enable audit logs before the rollout starts

**Answer: D**
Explanation: If the regulatory requirement demands "every action", it must be fully enabled before the start. Turning on only part of it, or turning it on afterward, does not meet the requirement.
