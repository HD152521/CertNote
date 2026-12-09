# Day 5 - Organization Rollout and Managed Settings

## 📌 Key Takeaways

- If you layer **managed settings** on top of personal settings, you can make rules the organization has set impossible for individuals to turn off or change.
- **Server-managed settings** are an organization policy layer deployed and updated centrally. They take precedence over personal settings and project settings.
- If you set the allowed MCP server list at the organization level, you can block the path where a team connects an arbitrary server and data leaks.
- This topic is the **third pass** on permissions and hooks. The scope widens from F39 (the agent view) to F47 and F48 (personal Claude Code settings) to now (organization-wide policy).

## The Settings Hierarchy and Precedence

![Precedence structure: project settings sit on top of user settings, and managed and server-managed settings sit above those, overriding the layers below](/diagrams/en/ccar-p-w8-settings-hierarchy.svg)

| Layer | Scope | Who changes it | Can an individual turn it off? |
|---|---|---|---|
| User settings | All of that person's work | The individual | Yes |
| Project settings | A specific repository or project | Project participants | Yes (within the project scope) |
| Managed settings | Rules the organization deployed | Organization admins | No - takes precedence over personal and project settings |
| Server-managed settings | Policy deployed and updated centrally in real time | Organization admins (central) | No |

- When layers conflict, the higher layer (the organization's side) wins. The confusion of "I allowed it in my personal settings, so why is it blocked" is usually because managed settings overrode it from above.

## Allowed MCP Server Policy

- An organization can enforce, through managed settings, a policy that "only MCP servers on this list may be connected".
- If you let each team freely connect whichever server is convenient, the organization can no longer track which server accesses which data.
- Do not take the decision to add a new MCP server to the allowed list lightly. First check the scope that server can access.

> ⚠️ **Trap**: Do not treat adding one new MCP server lightly as "just adding one tool". A single server is a change that widens the attack surface of the whole organization, so you need a procedure to check its impact scope (what data it accesses and who will use it).

## Team-Level Rollout Stages

| Stage | Content |
|---|---|
| Pilot | Apply to one or two teams first and gather feedback |
| Feedback incorporation | Reflect the conflicts and inconveniences found in the pilot into the policy |
| Policy finalization | Lock in the organization-wide rules through managed settings |
| Full rollout | Apply to the remaining teams in sequence |

- The most common point of resistance is "conflict with personal settings". When settings an individual was using get blocked by managed settings, complaints arise, so gathering conflict cases first during the pilot stage makes the full rollout smoother.

## 🧪 Hands-on

- Fill in 10 rows of a risk register template (self-authored). In each row, write the risk, control, residual risk, and approver.
- Write a draft managed settings policy (allowed MCP server list, permission rules) **as a document only**. Do not actually apply it.
- What you need: just an editor. No secrets or paid assumptions.

## 📖 Glossary

- **Managed settings** : A policy layer deployed by the organization that takes precedence over personal and project settings.
- **Server-managed settings** : An organization policy layer deployed and updated centrally in real time.
- **Allowed MCP policy** : A policy that permits connections only to MCP servers on a list the organization designates.
- **Policy conflict** : The situation that arises when personal or project settings and organization settings set different rules. The organization's side takes precedence.
- **Rollout** : An adoption procedure that starts a new policy or tool with some teams and widens it to the whole organization.

## 📝 Practice Questions

**Question 1.** When user settings and managed settings conflict by setting different rules, which takes precedence?

A) Always the user settings  
B) Always the managed settings  
C) Whichever was applied first  
D) It is decided at random  

**Answer: B**  
Explanation: Managed settings are a policy layer deployed by the organization and take precedence over personal and project settings. Even if an individual sets it differently, the managed settings override it.

---

**Question 2.** What is the most important reason an organization enforces an allowed MCP server list through managed settings?

A) To raise server response speed  
B) To block the path where a team connects an arbitrary server and data leaks  
C) To reduce cost  
D) To increase the number of MCP servers  

**Answer: B**  
Explanation: If each team is left free to connect whichever MCP server is convenient, the organization can no longer track which server accesses which data. Enforcing an allowed list controls this path.

---

**Question 3.** What should you do first before adding a new MCP server to the allowed list?

A) Add it right away and remove it if a problem occurs  
B) First check the scope the server can access  
C) Check only the team's preference  
D) Check only whether the server name is well known  

**Answer: B**  
Explanation: Adding one MCP server is a change that widens the attack surface of the whole organization. Before adding it, you must first check the scope of data and permissions that server can access.

---

**Question 4.** What is the best reason to put a pilot stage first in an organization-wide policy rollout?

A) Because a pilot is a legal obligation  
B) Because resistance points such as conflicts with personal settings can be gathered first and reflected in the policy  
C) Because a pilot costs more than a full rollout  
D) Because managed settings do not apply in the pilot stage  

**Answer: B**  
Explanation: Applying to one or two teams first lets you discover resistance points such as conflicts with personal settings ahead of time and reflect them in the policy. This reduces the confusion you would face in the full rollout stage.
