# Day 4 - Authentication, Authorization, and Multi-Tenancy for Remote MCP

## 📌 Key Takeaways

- We extend the big picture of MCP authentication covered in Foundations F23 to the perspective of **multi-tenancy (multiple customers or users sharing the same server)**.
- A remote MCP server must distinguish not only who the caller is (authentication) but also **what that caller may do (authorization)**, on a per-user basis.
- If per-user **delegation of permissions** is not done properly, a path can arise for accessing user B's data with user A's token.
- Issue tokens with **least privilege** and do not include more scope than necessary — if a token leaks, the damage is as large as its scope.
- This is the same idea as the principle from Day 2 that "access control is filtered at the search stage" — here the boundary has simply moved to the MCP authorization stage.

## The Big Picture of the Authorization Flow

![The client passes through an authorization server and receives a token limited to the user's scope, and the MCP server verifies the scope of that token](/diagrams/en/ccar-p-w4-remote-mcp-auth.svg)

| Step | What it does |
|---|---|
| Authorization server discovery | The client finds out which authorization server it must go through to use this MCP server |
| Client registration | The client registers itself with the authorization server and secures an identity |
| User consent and token issuance | When the user allows access, a token limited to that user's permission scope is issued |
| Server token verification | The MCP server checks the token's scope and rejects requests that fall outside it |

- If what F23 covered at first was the "existence" of this flow, here the added burden is **the responsibility for designing token scope in a multi-tenant environment**.

## Where Permission Delegation Breaks in Multi-Tenancy

- If token scope is issued only at the **organization (tenant) level** rather than the user level, a path remains for user A in the same organization to reach user B's data.
- If token scope is wider than necessary ("let's just allow everything for now"), the damage on a leak is that much larger.
- If cached tokens are implemented so that several user sessions share them, the previous user's permissions can remain even after the session changes.

> ⚠️ **Trap**: The thought that "we allowed the whole organization to use this MCP server, so one organization token is enough" ignores differences in permissions between users. If users within an organization can see different data, token scope must also go down to the user level.

## Cautions When Handling Tokens

- Do not leave tokens in logs as is — audit logs record only "who called what and when," not the token value itself.
- The shorter the token expiry and refresh cycle, the less time there is to abuse a leaked token.
- When a user's permissions change (leaving the company, changing departments), there must be a path to immediately invalidate tokens already issued.

## 📖 Glossary

- **OAuth** : An authorization standard that lets a user delegate limited permissions to a third-party application without handing over a password directly.
- **Authorization server discovery** : The procedure by which a client finds out which authorization server it must go through.
- **Client registration** : The procedure by which a client registers its identity with the authorization server.
- **Permission delegation** : A user passing part of their own permissions so that an application or server can use them on their behalf.
- **Multi-tenancy** : An operating model in which multiple customers, organizations, or users share the same system and must not be able to see each other's data.
- **Least privilege** : The principle of granting access only to the extent that is strictly necessary.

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
