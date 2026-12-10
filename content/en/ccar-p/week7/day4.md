# Day 4 - Access Control and Organization Management

## 📌 Key Takeaways

- Each tier of the hierarchy running organization → workspace → user/key has a different level of access control — locking only one tier can leave the others open.
- Role and privilege separation divides "who can do what" in advance, limiting the damage scope even if one account is compromised.
- Managed settings are a means of enforcing organization-level policy that individual users cannot revert.
- Managing users, keys, and permissions as code through the Admin API gives better auditing and consistency than people manipulating the console one item at a time.

## Organization Hierarchy and Access Control

![An organization has several workspaces, and each workspace contains users and API keys](/diagrams/en/ccar-p-w7-access-hierarchy.svg)

| Tier | What it manages | Typical controls |
|---|---|---|
| Organization | The top-level unit spanning multiple workspaces | Organization-wide policy, billing entity |
| Workspace | A workspace per team or project | Per-workspace spend limit, member management |
| User | An individual account | Role (admin/member), accessible workspaces |
| API key | A credential used by an application | Per-key permission scope, usage tracking |

> ⚠️ **Trap**: If you treat an API key like a human account, a credential "issued once and used forever", you have no means of limiting the scope when the key leaks. Issue each key with a narrowly divided purpose and permission scope.

## Designing Role and Privilege Separation

- Give each role different things it can do — only admins can change organization policy, and members work only inside their own workspace.
- Keep the number of accounts in the role with the broadest privileges (admin) to a minimum. The more admin accounts there are, the larger the damage scope when one is compromised.

## Enforcing Policy with Managed Settings

- Managed settings are organization-level policy that takes precedence over an individual user's local settings — users cannot turn it off or change it locally.
- Example: enforce across the whole organization that only specific MCP servers are allowed and that certain risky actions always require approval.
- The "execution" view of enforcing policy (what actually gets written in which settings file) is covered again in the DEV domain. Here, just know that an organization has such a means.

## Managing with the Admin API

- Handling user addition and removal, workspace creation, and privilege grants through an API is faster than a person clicking one by one in the console, and it leaves a record.
- As the organization grows (hundreds of users, dozens of workspaces), API-based automation becomes practically essential over manual management.

## 📖 Glossary

- **Workspace** : A workspace grouped by team or project. The tier under the organization and above users.
- **Role separation** : A design that gives each role different things it can do, limiting the damage scope of one account being compromised.
- **Managed settings** : Policy settings enforced at the organization level that individual users cannot revert.
- **Admin API** : An administrative API that lets you manage users, workspaces, and permissions as code.
- **API key scope** : The narrowed range of actions a particular key can perform.

## 📝 Practice Questions

**Question 1.** What problem arises if you lock only one tier in the hierarchy running organization → workspace → user/key?

A) No problem at all  
B) Latency increases  
C) Cost increases  
D) If the other tiers are left open, access control can be neutralized  

**Answer: D**  
Explanation: Access control is meaningful only when the entire hierarchy is locked consistently. If you lock only one tier and leave the others empty, it can be breached through that gap.

---

**Question 2.** What is the recommended way to handle API keys?

A) There is no need to care about key scope  
B) Once a key is issued, never change it  
C) Issue each key with a narrowly divided purpose and permission scope  
D) All applications share a single key  

**Answer: C**  
Explanation: Dividing each key's scope narrowly lets you limit the damage scope if it leaks. Shared keys or unlimited scope enlarge the damage in an incident.

---

**Question 3.** Which best describes a characteristic of managed settings?

A) Users can freely turn them off locally  
B) They cannot be managed through an API  
C) They are organization-level policy that takes precedence over individual users  
D) They exist only at the workspace level  

**Answer: C**  
Explanation: Managed settings are policy enforced at the organization level that takes precedence over an individual user's local settings. The key point is that users cannot revert them.

---

**Question 4.** As the organization grows (hundreds of users), which access control management approach is more suitable?

A) Skip access control  
B) Give every user admin privileges  
C) Manage manually one person at a time in the console  
D) Automate user and permission management with the Admin API  

**Answer: D**  
Explanation: As scale grows, manual management raises the risk of omissions and errors. API-based automation is fast and leaves a record, which also helps auditing.
