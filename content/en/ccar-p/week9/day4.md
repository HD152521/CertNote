# Day 4 - Writing an ADR: Documenting Design Decisions and Trade-offs

## 📌 Key Takeaways

- An ADR (Architecture Decision Record) is **not a method Anthropic presents but a general practice used across the software industry**. This day covers only how to apply that general practice to architecture decisions built on Claude.
- The core of an ADR is not "what we chose" but recording "**which alternatives we rejected and why**". If you write only the reason for the choice, you have no basis for re-deciding when the premises change.
- If you write down risks, assumptions, and open items at the time of the decision, you can later use them as a signal that "this decision needs another look" when an assumption breaks.
- An ADR is not a document you write once and finish. Mark its status (proposed, accepted, superseded) to track its history.

## The Structure of an ADR

The template below adapts the general ADR format widely used in industry to Claude architecture decisions. To restate: it is not an official Anthropic template.

| Item | What it holds |
|---|---|
| Status | Proposed / Accepted / Superseded - if superseded, which ADR replaced it |
| Context | The situation and constraints that made this decision necessary |
| Alternatives considered | Two or more options that were considered |
| Decision | The chosen alternative and the key reason |
| Rejected alternatives and reasons | Why each alternative was not chosen, one line each |
| Consequences | The effects of this decision (what you gain and what you accept) |
| Risks and assumptions | The conditions under which this decision breaks, and signals that call for review |
| Open items | What could not yet be decided and is passed to the next decision |

## Example: Build Your Own MCP Server or Use an Off-the-Shelf One

> **ADR-012: Use a custom MCP server for the internal ticket system integration**
>
> - **Status**: Accepted
> - **Context**: The support team's agent needs to read and update the internal ticket system. There is no off-the-shelf connector, and the internal API is reachable only from the internal network.
> - **Alternatives considered**: (A) Build a custom MCP server that wraps the internal API. (B) Attach a custom tool to the agent that calls the internal API directly. (C) Postpone the integration and have people move things over manually.
> - **Decision**: (A) a custom MCP server.
> - **Rejected alternatives and reasons**: (B) is faster for this one task, but every time another agent or another framework reuses the same internal API, the call logic would have to be duplicated. (C) has the lowest cost, but the support team's size has already exceeded the limit of manual handling.
> - **Consequences**: The initial build cost is higher than (B), but other agents can later reuse the same MCP server. The server's authentication, auditing, and scope limits are managed in one place.
> - **Risks and assumptions**: If the internal API changes significantly, the server must change with it. Only internal network access is assumed for now, so if remote access becomes necessary, the authentication approach must be reviewed again.
> - **Open items**: The server hosting location (internal server vs managed hosting) will be decided in the next ADR.

> ⚠️ **Trap**: If you leave out "rejected alternatives and reasons" and write only the decision, months later you cannot answer "why didn't we use (B) back then?" and end up repeating the same discussion.

![An ADR leaves the reasons for rejected alternatives alongside the chosen one, and its status changes from proposed to accepted to superseded](/diagrams/en/ccar-p-w9-d4-adr-signpost.svg)

## When to Write an ADR

- Use it for decisions that are hard to reverse (they change an architectural premise) or that affect multiple teams.
- If you leave every small, easily reversible choice (a variable name, a log format) as an ADR, the documents multiply and end up unread.

## 📖 Glossary

- **ADR (Architecture Decision Record)** : A document recording a design decision, its reasons, and the rejected alternatives. A general industry practice, not an official Anthropic format.
- **Rejected alternative** : An option that was considered but not chosen. Recording why it was not chosen is the core of an ADR.
- **Review signal** : A concrete condition that indicates the decision must be discussed again when its premises break.

## 📝 Practice Questions

**Question 1.** What is the most common problem that arises when an ADR omits "rejected alternatives and reasons"?

A) The document gets shorter and easier to read
B) No problem arises
C) Decisions get made faster
D) The same discussion ("why didn't we use that alternative?") repeats months later

**Answer: D**
Explanation: If you write only the reason for the choice, you have no basis when you need to reconsider a rejected alternative, and you end up redoing a discussion already finished in the past from scratch.

---

**Question 2.** Which statement about the ADR format is correct?

A) It is a general documentation practice widely used in the software industry
B) It is a template Anthropic officially presents
C) It is a dedicated feature that applies only to Claude Code
D) It is generated automatically and cannot be edited by humans

**Answer: A**
Explanation: An ADR is not an official Anthropic deliverable but a general documentation practice used across software architecture.

---

**Question 3.** Which of the following is the decision most worth recording as an ADR?

A) What menu to test with at lunch today
B) What to name a variable
C) Whether to build a custom MCP server for an internal system integration or use an off-the-shelf tool
D) What text color to use for log output

**Answer: C**
Explanation: An ADR is for decisions that are hard to reverse or that affect multiple teams and systems. Recording easily reversible choices such as variable names or colors as ADRs only adds documents.
