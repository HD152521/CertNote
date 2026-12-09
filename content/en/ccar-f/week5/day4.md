# Day 4 - Scenario Synthesis: Designing a Tool Set and MCP

## 📌 Key Takeaways

- This is not a day for learning new concepts; it is a day for **pulling together in one scenario** the tool-design and MCP concepts from block D4 (F15–F24).
- When exposing an internal system through MCP, you must design together "how many tools to split into, what descriptions to attach, and who gets access to which tools."
- Mark sensitive operations (changes that are hard to undo) clearly in the description, and restrict access to them separately.
- Cramming several actions into one general-purpose tool may look easier to design, but it makes permissions harder to split and makes the model more likely to get confused.

## Applying the Design to a Scenario

**Situation**: An internal inventory management system is exposed as an MCP server so that a Claude Code-based agent can use it. The operations needed are three: stock **lookup**, **receiving registration**, and **stock adjustment** (directly changing a quantity).

**Constraints**:
1. Adjustment is hard to undo, so if it is called by mistake, the inventory records go out of sync.
2. Teams that only need lookup and teams that need adjustment are mixed, so the tools each role can access must differ.
3. Tool descriptions must not be so vague that lookup and adjustment get called in confusion.

| Design candidate | Constraint 1 (hard to undo) | Constraint 2 (separate access by role) | Constraint 3 (clear descriptions) |
|---|---|---|---|
| A. One tool that bundles lookup, receiving, and adjustment under a single `action` parameter | The sensitive action is lumped into one tool description | Permissions can be given only per tool, so separating by role is hard | Behavior splits by parameter value, so the model is easily confused |
| B. Split lookup, receiving, and adjustment into 3 separate tools, state "irreversible sensitive operation" in the adjustment tool's description, and expose the adjustment tool only to authorized roles | The description warns clearly and it is handled with care | Per-tool permission separation enables role-based access control | Each tool's role is distinct, so the risk of confusion is low |
| C. One general-purpose query-execution tool against the internal DB handles everything | Arbitrary writes are possible, so the risk of error is greatest | Permissions cannot be divided by query content | The description "runs a query" alone does not tell what the action is |
| D. Do not expose adjustment through MCP; handle it only manually in the existing system | Adjustment-related risk disappears | Only lookup and receiving remain, so role separation is easy | Descriptions become clear |

> ⚠️ **Trap**: D looks safe if you consider only the three constraints, but it removes the "adjustment" function the situation required, so it fails the original requirement. Eliminating a function entirely to satisfy the constraints is over-design — you must find a design that satisfies the constraints while keeping the requirements.

![Diagram showing that each tool has its own door, the hard-to-undo adjustment door is marked as sensitive, and keys can be divided by role.](/diagrams/en/ccar-f-w5-d4-tool-doors-keys.svg)

## 📝 Practice Questions

**Question 1.** Considering the situation above and all three constraints, which design is most appropriate?

A) Design one tool that bundles lookup, receiving, and adjustment under a single `action` parameter  
B) Split lookup, receiving, and adjustment into 3 separate tools, state the sensitivity in the adjustment tool's description, and expose it only to authorized roles  
C) Handle everything with one general-purpose query-execution tool against the internal DB  
D) Do not expose adjustment through MCP; handle it only manually in the existing system  

**Answer: B**  
Explanation: A lumps the sensitive action into one tool, so it fails constraints 1 and 3, and per-tool permissions make role separation hard as well (constraint 2). C is a general-purpose query that allows arbitrary writes, so it violates all three constraints most severely. D removes the adjustment function itself and fails to deliver an operation the situation required (over-design). Only B splits the tools to separate permissions by role and attaches a clear description to the sensitive tool, satisfying all three constraints while still providing all three required operations.
