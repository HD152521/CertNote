# Day 2 - Access Control, Data Privacy, and Human Oversight

## 📌 Key Takeaways

**Access Control and Organization Management**

- Each tier of the hierarchy running organization → workspace → user/key has a different level of access control — locking only one tier can leave the others open.
- Role and privilege separation divides "who can do what" in advance, limiting the damage scope even if one account is compromised.
- Managed settings are a means of enforcing organization-level policy that individual users cannot revert.
- Managing users, keys, and permissions as code through the Admin API gives better auditing and consistency than people manipulating the console one item at a time.

**Data Privacy: Retention, Residency, and Use**

- Data residency asks "in which region is it processed and stored", retention asks "how long does it remain", and the usage policy asks "is it used for training" — three different questions.
- For all three questions, quote the official documentation's wording as is and map it to the requirements — legal and regulatory interpretation is not done here.
- Regulatory requirements (for example, an obligation to process within a specific region) must be tied to technical controls (region selection, retention period settings) to avoid the "policy exists but is not implemented" state.
- If Foundations covered data residency and proxy patterns as concepts, here we cover the procedure of checking those requirements concretely and mapping them.

**Designing Human Oversight and Autonomy Levels**

- Not every task deserves the same level of oversight. Split **autonomy levels** by the risk of the task.
- There are three broad oversight modes: **automatic execution** (low risk), **post-hoc review** (medium risk, reversible tasks), and **prior approval** (high risk, hard-to-reverse tasks).
- "Auto mode" does not mean the model judges safety for itself. It is a **deterministic classification** that the harness sets up in advance from the task type, target, and command pattern.
- When a task sits on a boundary, it is safer to route it to the higher oversight level.
- The first lesson on autonomy levels, permissions, and HITL is Foundations F39 (the agent view). Here the scope widens to an "organization-wide policy".

## Access Control and Organization Management

### Organization Hierarchy and Access Control

![An organization has several workspaces, and each workspace contains users and API keys](/diagrams/en/ccar-p-w7-access-hierarchy.svg)

| Tier | What it manages | Typical controls |
|---|---|---|
| Organization | The top-level unit spanning multiple workspaces | Organization-wide policy, billing entity |
| Workspace | A workspace per team or project | Per-workspace spend limit, member management |
| User | An individual account | Role (admin/member), accessible workspaces |
| API key | A credential used by an application | Per-key permission scope, usage tracking |

> ⚠️ **Trap**: If you treat an API key like a human account, a credential "issued once and used forever", you have no means of limiting the scope when the key leaks. Issue each key with a narrowly divided purpose and permission scope.

### Designing Role and Privilege Separation

- Give each role different things it can do — only admins can change organization policy, and members work only inside their own workspace.
- Keep the number of accounts in the role with the broadest privileges (admin) to a minimum. The more admin accounts there are, the larger the damage scope when one is compromised.

### Enforcing Policy with Managed Settings

- Managed settings are organization-level policy that takes precedence over an individual user's local settings — users cannot turn it off or change it locally.
- Example: enforce across the whole organization that only specific MCP servers are allowed and that certain risky actions always require approval.
- The "execution" view of enforcing policy (what actually gets written in which settings file) is covered again in the DEV domain. Here, just know that an organization has such a means.

### Managing with the Admin API

- Handling user addition and removal, workspace creation, and privilege grants through an API is faster than a person clicking one by one in the console, and it leaves a record.
- As the organization grows (hundreds of users, dozens of workspaces), API-based automation becomes practically essential over manual management.

## Data Privacy: Retention, Residency, and Use

### Distinguishing the Three Questions

| Question | What it refers to | Official documentation area to check |
|---|---|---|
| Data residency | In which region a request is physically processed and stored | Official explanation of data residency |
| API data retention | How long requests and responses remain, and whether deletion can be requested | Official API and data retention documentation |
| Data usage policy | Whether customer data is used for model training | The usage policy section within the official API and data retention documentation |

> ⚠️ **Trap**: It is easy to confuse "data residency" and "retention period" as the same concept. Residency is "where" and retention is "how long" — write the two separately in customer requirements documents as well.

![Data residency (where), retention (how long), and usage policy (is it used for training) are different questions, and the official documentation to check is different too](/diagrams/en/ccar-p-w7-d5-three-privacy-questions.svg)

### Mapping to Requirements

| Customer requirement | What to check | Official documentation basis |
|---|---|---|
| "Data must not leave a specific region" | Is the processing region inside that region? | Official explanation of data residency |
| "Conversation records must be deleted within N days" | The default retention period and whether deletion can be requested | API data retention documentation |
| "Our data must not be used for model training" | The default usage policy and whether opt-out is available | Usage policy section |

- For all three mappings, transcribe "what the official documentation says" as is, and write down as a judgment whether that documentation satisfies the requirement. Do not add interpretation to reach a legal conclusion.

### 🧪 Hands-on

- For one hypothetical agent (your own setup), write a four-column threat model table of **assets, trust boundaries, threats, and controls**.
- **Invent** three prompt injection cases yourself (do not quote real incidents) and link each to the control that would block it.
- This exercise needs only an editor, and no accounts or secret values.

## Designing Human Oversight and Autonomy Levels

### Why Not Oversee Every Task the Same Way

- **Too much oversight**: If even low-risk work such as read-only lookups waits for human approval every time, the agent's productivity nearly disappears.
- **Too little oversight**: If hard-to-reverse work such as deletion, payment, or external transmission runs automatically, a single incident has a much larger blast radius.
- At the organization level, you need to set the policy "this type of task gets this level of oversight" in advance, so nobody has to decide on the spot each time.

### Three Autonomy Levels

![Three-tier autonomy structure: low risk runs automatically, medium risk runs and then gets post-hoc review, high risk requires prior approval](/diagrams/en/ccar-p-w8-autonomy-tiers.svg)

| Autonomy level | Example tasks | Oversight mode | Reversible? |
|---|---|---|---|
| Low - automatic execution | Read-only lookups, formatting, linting | Leave only a log afterward | Easy to reverse |
| Medium - post-hoc review | Code-change commits, fixes for known patterns | A human reviews after execution | Reversible, but at a cost |
| High - prior approval | Deletion, payment, external transmission, production deploys | Human approval is required before execution | Hard or impossible to reverse |

- The axis that separates the three levels is not "how risky is it" but **"can it be reversed if it goes wrong?"** A risky but reversible task may be fine with post-hoc review.

### The Auto Mode Classifier Concept

- What "auto mode" does is not the model feeling in the moment that "this looks safe". It is a **deterministic rule** that the harness has classified in advance from signals such as task type, target path, and command pattern.
- The classifier is not perfect. Sending ambiguous boundary cases to a more conservative (higher) oversight level reduces incidents.
- This design follows the thinking in official material on how agent harnesses operate automated judgment safely (the permission modes documentation and the article on designing agent automation).

### Prior Approval vs Post-hoc Review

| Mode | Strength | Weakness | Best for |
|---|---|---|---|
| Prior approval | Can stop the action before it runs | Slower, and a human must always be on standby | Hard-to-reverse tasks |
| Post-hoc review | Fast, no waiting for a human | The action has already run, so damage may already exist | Reversible tasks |

> ⚠️ **Trap**: "It's safe because we review afterward" is wrong. For irreversible tasks such as sending data externally or deleting records, finding the problem in post-hoc review does not prevent the damage. Use post-hoc review only for reversible tasks.

## 📖 Glossary

- **Workspace** : A workspace grouped by team or project. The tier under the organization and above users.
- **Role separation** : A design that gives each role different things it can do, limiting the damage scope of one account being compromised.
- **Managed settings** : Policy settings enforced at the organization level that individual users cannot revert.
- **Admin API** : An administrative API that lets you manage users, workspaces, and permissions as code.
- **API key scope** : The narrowed range of actions a particular key can perform.
- **Data residency** : The concept that refers to in which region a request is physically processed and stored.
- **API data retention** : The policy that determines how long requests and responses remain and whether deletion is possible.
- **Data usage policy** : The policy that determines whether customer data is used for model training.
- **Opt-out** : Choosing to be excluded from the default policy.
- **Autonomy level** : A tier that sets how independently an agent may act, based on the task's risk and reversibility.
- **Auto mode classifier** : A deterministic rule, set in advance, that routes a task to automatic execution, post-hoc review, or prior approval.
- **Post-hoc audit** : An oversight mode in which a human reviews logs and results after execution finishes.
- **Prior approval** : An oversight mode in which execution proceeds only after a human grants permission.
- **Reversible task** : A task that can be restored to its original state if it goes wrong. The key criterion for choosing the oversight level.
- **Boundary case** : A task the classifier judges ambiguously, sitting between two levels.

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

---

**Question 5.** What question does "data residency" refer to?

A) Who approved the data  
B) How long the data remains  
C) In which region the data is processed and stored  
D) Whether the data is used for training  

**Answer: C**  
Explanation: Data residency refers to the physical region where processing and storage take place. It is a different question from the retention period or whether it is used for training.

---

**Question 6.** Which official documentation should you consult when checking the customer requirement "conversation records must be deleted within 7 days"?

A) The Admin API documentation  
B) The model overview documentation  
C) The API data retention documentation  
D) The pricing documentation  

**Answer: C**  
Explanation: The retention period and whether deletion can be requested are checked in the API data retention documentation.

---

**Question 7.** What should you not do when handling data privacy requirements?

A) Record the date of verification  
B) Map the basis to the requirements  
C) Quote the official documentation's wording as is  
D) Make legal or regulatory interpretations on your own  

**Answer: D**  
Explanation: This area stops at quoting the official documentation's wording and mapping it to requirements. Legal and regulatory interpretation is not done here.

---

**Question 8.** Which official documentation area should you check for the requirement "our data must not be used for model training"?

A) The Admin API documentation  
B) The data residency explanation  
C) The workspace management documentation  
D) The usage policy section  

**Answer: D**  
Explanation: Whether data is used for training is a question handled in the usage policy section. It is separate from residency, the Admin API, and workspace management.

---

**Question 9.** In which case is post-hoc review more suitable than prior approval?

A) Creating a reversible code commit  
B) Sending an email to a customer  
C) Deleting a production database  
D) Executing an external payment  

**Answer: A**  
Explanation: Post-hoc review means a human checks after execution, so it suits tasks that can be reversed if something goes wrong. Tasks that are hard or impossible to reverse, such as deletion, payment, and external sending, need prior approval.

---

**Question 10.** Which statement about the "auto mode classifier" is most accurate?

A) It is a filter that completely blocks risky tasks  
B) It is a feature where the model decides for itself, in the moment, whether something is safe  
C) It is a deterministic rule set in advance from task type, target, and command pattern  
D) It is a device that always replaces human approval  

**Answer: C**  
Explanation: The auto mode classifier works not from the model's improvised judgment but from deterministic rules the harness sets in advance based on task type and patterns. It does not fully replace human approval, and it does not block every risky task.

---

**Question 11.** What is the most important criterion for separating autonomy levels?

A) How long the task takes  
B) Whether the task can be reversed if it goes wrong  
C) The job title of the person who requested the task  
D) The number of tokens the task uses  

**Answer: B**  
Explanation: The core axis separating the three autonomy levels is whether the task can be reversed. A task that looks risky but is reversible may be fine with post-hoc review, and one that cannot be reversed needs prior approval.

---

**Question 12.** What is the preferred way to handle boundary cases that the classifier judges ambiguously?

A) Ignore boundary cases and run them  
B) Send them to a more conservative (higher) oversight level  
C) Always send them to the lowest oversight level  
D) Pick the level at random  

**Answer: B**  
Explanation: The classifier is not perfect, so sending ambiguous boundary cases to a higher oversight level, leaning toward safety, is how you reduce incidents.
