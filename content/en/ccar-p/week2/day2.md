# Day 2 - Remote MCP Security, Agent-to-Agent Integration, and Failure Handling

## 📌 Key Takeaways

**Authentication, Authorization, and Multi-Tenancy for Remote MCP**

- We extend the big picture of MCP authentication covered in Foundations F23 to the perspective of **multi-tenancy (multiple customers or users sharing the same server)**.
- A remote MCP server must distinguish not only who the caller is (authentication) but also **what that caller may do (authorization)**, on a per-user basis.
- If per-user **delegation of permissions** is not done properly, a path can arise for accessing user B's data with user A's token.
- Issue tokens with **least privilege** and do not include more scope than necessary — if a token leaks, the damage is as large as its scope.
- This is the same idea as the principle from Day 2 that "access control is filtered at the search stage" — here the boundary has simply moved to the MCP authorization stage.

**Agent-to-Agent Integration and Choosing a Call Path**

- Judging only by what has been confirmed so far, the ways to integrate agents (or systems) narrow to three: **MCP, direct API tool calls, and delegation between agents (subagents)**.
- We **could not confirm** "a separate official specification solely for agent-to-agent communication" — today's content does not assume such a specification exists and treats the topic only as a choice among the three above.
- Whichever of the three you choose, deciding first the **data, permission, and audit requirements** to exchange at the boundary is the same as the patterns seen in Days 1-4.
- Changing one integration method can ripple into the others — check the scope of impact before changing a boundary.
- Today bridges the SOL domain (Day 1's "map of five areas") and the INT domain (Days 1-4) — if you have decided "how to divide the structure," today covers "what to connect that structure with."

**Failure Handling and Fallbacks**

- Request failure is not one kind — **refusal** (policy or safety rejection), **rate limit exceeded** (429), and **server error** (5xx) have different causes, so the responses must differ too.
- A refusal is not resolved by retrying. Sending the same input again usually gets refused again — route it to an **alternative path or human review**.
- Respond to rate limit and server errors with **exponential backoff**, and if they persist, use a **circuit breaker** to cut off the calls themselves for a while and prevent cascading failure.
- Service tiers and multi-provider paths are an availability design question of **"is there an alternative during an outage,"** not "how fast do you get a response."
- If you define **degraded modes** in advance (slow but working, only some features working) rather than only complete success or complete failure, the service does not stop entirely during an outage.

## Authentication, Authorization, and Multi-Tenancy for Remote MCP

### The Big Picture of the Authorization Flow

![The client passes through an authorization server and receives a token limited to the user's scope, and the MCP server verifies the scope of that token](/diagrams/en/ccar-p-w4-remote-mcp-auth.svg)

| Step | What it does |
|---|---|
| Authorization server discovery | The client finds out which authorization server it must go through to use this MCP server |
| Client registration | The client registers itself with the authorization server and secures an identity |
| User consent and token issuance | When the user allows access, a token limited to that user's permission scope is issued |
| Server token verification | The MCP server checks the token's scope and rejects requests that fall outside it |

- If what F23 covered at first was the "existence" of this flow, here the added burden is **the responsibility for designing token scope in a multi-tenant environment**.

### Where Permission Delegation Breaks in Multi-Tenancy

- If token scope is issued only at the **organization (tenant) level** rather than the user level, a path remains for user A in the same organization to reach user B's data.
- If token scope is wider than necessary ("let's just allow everything for now"), the damage on a leak is that much larger.
- If cached tokens are implemented so that several user sessions share them, the previous user's permissions can remain even after the session changes.

> ⚠️ **Trap**: The thought that "we allowed the whole organization to use this MCP server, so one organization token is enough" ignores differences in permissions between users. If users within an organization can see different data, token scope must also go down to the user level.

### Cautions When Handling Tokens

- Do not leave tokens in logs as is — audit logs record only "who called what and when," not the token value itself.
- The shorter the token expiry and refresh cycle, the less time there is to abuse a leaked token.
- When a user's permissions change (leaving the company, changing departments), there must be a path to immediately invalidate tokens already issued.

## Agent-to-Agent Integration and Choosing a Call Path

### Comparing the Three Integration Methods

| Method | What it is | Boundary contract | Suitable situation |
|---|---|---|---|
| MCP | Exposes tools, resources, and prompts through a standardized protocol | Message formats and authorization flow set by the specification | When multiple clients reuse the same integration point (Day 3) |
| Direct API tool call | Ordinary tool use in which an agent calls a defined tool and receives the result | Tool definition (name, description, input schema) and return format | When there is only one call target and standardization overhead is unnecessary |
| Subagent delegation | Within a single agent orchestration, a lead agent hands off work to subagents | Delegation instructions and the return format for result summaries (see F36) | When splitting work into subtasks with isolated context |

- The three are on different layers. MCP and direct API concern "how does an agent call outside systems," while subagent delegation concerns "how is work divided within a single agent orchestration." Real systems often mix all three.

![MCP, direct API tool calls, and subagent delegation side by side, with data, permissions, and auditing set at each boundary](/diagrams/en/ccar-p-w4-d5-integration-paths.svg)

> ⚠️ **Trap**: On hearing "agent-to-agent integration," do not go looking first for a separate dedicated protocol. With the official evidence that can be confirmed now, the three above are the real options. If you design on the premise of an unconfirmed specification, you will have to redesign when that specification officially appears in a different form.

### What to Decide in the Boundary Contract

| What to check | Question that applies to all three methods |
|---|---|
| Data | Does sensitive information get mixed into the inputs and outputs that cross the boundary? |
| Permissions | Does the caller inherit all of the callee's permissions as is, or only a limited scope? |
| Auditing | Is a record kept of who called what and when? |

- These questions have the same shape as those already covered in Day 1 (deterministic wrapper), Day 2 (access control), and Day 4 (token scope) — even when the integration method changes, the items to check at the boundary repeat.

### Impact on Other Methods When You Change One

- If you change a feature that was exposed as an MCP server into a direct API tool call, the other clients that were reusing it lose that same integration point.
- If you change work handled by a subagent into a call to an external MCP server, instead of context isolation you gain the latency and failure modes of a network call.
- Before changing the integration method, first check "is there any other component that references this boundary?"

### 🧪 Hands-on

- Pick three hypothetical internal APIs, classify whether each would be exposed as an MCP **tool, resource, or prompt**, and write the reason in one line (for example, "real-time lookup feature → tool," "unchanging reference document → resource").
- Take the **remote MCP authorization flow** covered in Day 4 (authorization server discovery → client registration → user consent and token issuance → server token verification) and **draw it yourself as a sequence diagram** on paper or in a free diagramming tool.
- Do not actually obtain accounts, API keys, or tokens. This is a hands-on exercise that is complete with just your classification results and a hand-drawn diagram.

## Failure Handling and Fallbacks

### Three Types of Failure, Three Kinds of Response

![When a request failure comes in, it is split into three types (refusal, rate limit exceeded, server error), and each is sent down a different response path](/diagrams/en/ccar-p-w5-fallback-decision.svg)

| Type | Cause | Effect of retrying | Appropriate response |
|---|---|---|---|
| Refusal | Hit a policy or safety standard | Almost none (refused again for the same reason) | Change the input, or switch to human review or an alternative path |
| Rate limit exceeded (429) | Request volume exceeded the limit within a short time | Yes (it clears given time) | Exponential backoff, queuing, spreading out via batch if needed |
| Server error (5xx) | Transient server or network failure | Yes (usually recovers quickly) | Short retries plus a circuit breaker |

- If you lump the three types into one retry logic, you either keep retrying refusals and waste resources, or fail a rate limit error immediately without retrying.

### Exponential Backoff and Queuing

- **Exponential backoff**: Lengthen the retry interval each time (1 second → 2 seconds → 4 seconds ...). Retrying continuously at short intervals can actually delay limit recovery.
- **Queuing**: Instead of sending requests right away, stack them in a queue and release them at the rate the limit allows. This suits work that does not need an immediate response to the user (notification generation, batch-style processing).
- Put a cap on backoff. Making users wait endlessly is the same as "frozen" from their point of view — after a certain number of failures, hand off to a fallback path.

### Circuit Breaker: Cut Off Calls for a While if They Keep Failing

- If you keep attempting calls while server errors repeat, the failed calls themselves pile up and eat into the whole system's resources (connections, threads).
- The **circuit breaker** concept: when the failure rate exceeds a threshold, cut off calls for a set time (open state) and return failure immediately. After that time, send only some requests as a trial (half-open), and if they succeed, return to normal calls (closed).
- This prevents cascading failure, in which "while hammering the failed service, even healthy features slow down."

### Service Tiers and Multiple Paths

- Anthropic has the concept of a **service tier** for request handling — depending on the tier, processing priority and limits can differ. Exact per-tier figures can change, so check the official documentation each time.
- For workloads where reliability matters especially, you can consider a **multi-provider path** (such as keeping both the direct API and a cloud provider route open). If the "delivery path choice" covered in Foundations F51 and Professional P02 is the everyday choice, here the perspective is to use that path as an **alternative during an outage**.

### Define Degraded Modes in Advance

- If you design outages only as "everything works" or "everything stops," a small outage spreads into a full service shutdown.
- Examples of degraded modes to define in advance:
  - **Reduced features**: If a tool call fails, respond only within the range that can be answered without the tool.
  - **Lower quality**: Temporarily switch to a faster or cheaper model (tell the user about the quality drop).
  - **Switch to queue**: Give up immediate response and change to a "processing, you'll be notified when done" approach.

> ⚠️ **Trap**: If you handle a refusal with the same retry logic as a rate limit error, you keep retrying a policy-blocked request while neglecting the delay actually caused by the rate limit. Splitting by type first is the starting point of response design.

## 📖 Glossary

- **OAuth** : An authorization standard that lets a user delegate limited permissions to a third-party application without handing over a password directly.
- **Authorization server discovery** : The procedure by which a client finds out which authorization server it must go through.
- **Client registration** : The procedure by which a client registers its identity with the authorization server.
- **Permission delegation** : A user passing part of their own permissions so that an application or server can use them on their behalf.
- **Multi-tenancy** : An operating model in which multiple customers, organizations, or users share the same system and must not be able to see each other's data.
- **Least privilege** : The principle of granting access only to the extent that is strictly necessary.
- **Choosing an integration method** : The design decision of whether to connect systems or agents with MCP, direct API, or subagent delegation.
- **Boundary contract** : An explicit agreement on the data, permission, and audit requirements to be kept when crossing an integration point.
- **Delegation** : Handing part of a task to another agent (a subagent) or another system.
- **Fallback** : An alternative path or behavior used instead when the primary path fails.
- **Exponential backoff** : A method of increasing the wait time exponentially with each retry.
- **Circuit breaker** : A pattern that cuts off calls for a set time when failures repeat, preventing cascading failure.
- **Service tier** : A grade distinction under which request processing priority and limits differ.
- **Multi-provider path** : A setup that keeps different access routes open together, such as the direct API and a cloud provider route.
- **Degraded mode** : An intermediate state between complete success and complete failure in which only some features work.

## 📝 Practice Questions

**Question 1.** From a multi-tenancy perspective, what matters most in authorization design for a remote MCP server?

A) Issuing tokens with permission scope distinguished per user  
B) Authorization needs to be set up only once and never checked again  
C) Giving all users tokens of the same scope is the simplest and safest  
D) Issuing tokens at the organization level only is enough  

**Answer: A**  
Explanation: If you use only organization-level tokens, the permission boundary can collapse even between users in the same organization. Tokens must be issued with permission scope distinguished per user.

---

**Question 2.** What is the biggest risk of issuing a token with a broader scope than necessary?

A) Response speed slows down  
B) More audit logs pile up  
C) If the token leaks, the damage is that much larger  
D) Authorization server discovery becomes unnecessary  

**Answer: C**  
Explanation: The broader a token's scope, the broader the range accessible if that token leaks. Following the principle of least privilege, grant only the scope that is needed.

---

**Question 3.** When a user's permissions change (for example, leaving the company), what path must be in place?

A) A path to immediately invalidate tokens already issued  
B) A path to keep tokens permanently  
C) A path to delete audit logs  
D) A path to reinstall the authorization server  

**Answer: A**  
Explanation: If existing tokens stay valid after permissions change, someone who no longer has permission can keep accessing. A path to invalidate them immediately is needed.

---

**Question 4.** What is the correct way to handle tokens in audit logs?

A) Leave the full token value in the log as is  
B) Do not keep logs  
C) Do not leave the token value; record only "who called what and when"  
D) Share the token value by plaintext email in place of a record  

**Answer: C**  
Explanation: If the token value itself is left in logs, the token leaks along with the logs when they leak. Record only the caller and the action, not the token value.

---

**Question 5.** Based on the official evidence this curriculum has confirmed, what can be treated as an integration method between systems and agents?

A) A separate official specification solely for agent-to-agent communication  
B) A blockchain-based consensus protocol  
C) Only a method in which a person manually copies and passes messages  
D) MCP, direct API tool calls, and subagent delegation  

**Answer: D**  
Explanation: Today's content is limited to officially confirmed evidence (MCP, direct API tool calls, subagent delegation). We could not confirm an official specification for a separate "agent-to-agent protocol."

---

**Question 6.** What is the most fundamental difference between MCP and subagent delegation?

A) MCP is about calling outside systems, while subagent delegation is about dividing work within a single orchestration  
B) MCP is slow and subagents are always fast  
C) Subagent delegation does not need authorization  
D) They are just two different names for the same thing  

**Answer: A**  
Explanation: MCP (and direct API tool calls) is a matter of the layer where an agent calls outside systems, while subagent delegation is a matter of the layer that divides work inside one agent orchestration.

---

**Question 7.** When changing a feature that was exposed as an MCP server and reused by multiple clients into a direct API call, what should be checked first?

A) Font settings  
B) The server's disk capacity  
C) The impact on the other clients that referenced that integration point  
D) The number of lines of code  

**Answer: C**  
Explanation: Changing the integration method can affect other components that referenced that boundary. Check the scope of impact before changing.

---

**Question 8.** What should the boundary contract include in common across all three integration methods?

A) Marketing copy  
B) Only the physical location of the server  
C) The fonts and colors to use  
D) Data, permissions, auditing  

**Answer: D**  
Explanation: Whether you use MCP, direct API, or subagent delegation, the sensitivity of data crossing the boundary, the permission scope, and the audit record are items to check in common.

---

**Question 9.** What is the most appropriate response when the model refuses a request for policy reasons?

A) Retry the identical request repeatedly with exponential backoff  
B) Change the input, or switch to human review or an alternative path  
C) Open the circuit breaker to cut off all calls  
D) Raise the service tier and request again  

**Answer: B**  
Explanation: A refusal occurs because a policy or safety standard was hit, so retrying the same input will usually be refused again for the same reason. Changing the input, or routing to human review or an alternative path, is the right response.

---

**Question 10.** What is the main purpose of having a circuit breaker pattern?

A) To process requests faster  
B) To prevent cascading failure, in which repeated failing calls eat resources and slow down other features  
C) To raise the service tier automatically  
D) To make refused requests succeed immediately without retrying  

**Answer: B**  
Explanation: A circuit breaker cuts off calls for a set time when the failure rate exceeds a threshold, preventing the cascading failure in which failed calls pile up and slow down the whole system.

---

**Question 11.** What is the most appropriate response to a request that failed with a rate limit error (429)?

A) Change the input to a completely different topic and retry  
B) Retry with exponentially increasing intervals, or regulate the rate with queuing  
C) Handle it only through human review and do not retry  
D) Cut off calls permanently with a circuit breaker  

**Answer: B**  
Explanation: A rate limit error is a failure that clears over time, so regulating request rate through exponential backoff or queuing is appropriate. Permanent blocking or human review is an excessive response.

---

**Question 12.** What is the most appropriate reason for defining "degraded modes" in advance?

A) To save money by lowering the service tier  
B) To simplify the design by treating every outage as a complete shutdown  
C) To increase the number of retries  
D) To keep the service going, even with reduced features, so a small outage does not spread into a full service shutdown  

**Answer: D**  
Explanation: If you define degraded modes in advance (reduced features, lower quality, switching to a queue, and so on), the service does not stop entirely when an outage occurs and can keep running in a reduced form.
