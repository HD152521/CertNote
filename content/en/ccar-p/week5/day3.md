# Day 3 - Integration Design Synthesis (Scenario: Internal Knowledge and Search Agent)

## 📌 Key Takeaways

- Today is the INT domain synthesis day — you do not learn a new concept, but weave the integration design elements so far (P06-P09, P17, P19) into **a single design document**.
- We practice with an internal knowledge and search agent scenario. The key is **whether access control propagates all the way to search results** — telling the model "don't show this" is not enough.
- A good integration design document includes at least three things: **authentication and permissions, failure paths, and evaluation criteria**. If any one is missing, you get a design that "works but cannot be operated."
- The practice question below is the substance of the day — instead of writing a design document in prose, you practice by choosing the design that satisfies all the given constraints.

## What an Integration Design Document Must Contain

| Component | Question to check | Related days this week |
|---|---|---|
| Data access | Does the search tool know the caller's permissions and never return documents outside them in the first place? | Foundations F23 (authentication, least privilege), P09 (remote MCP authorization) |
| Citations | Are source documents shown in the answer, distinguishing it from unsupported claims? | P07 (connecting enterprise data) |
| Failure path | When the search store is down, what degraded mode does it respond in rather than a complete shutdown? | Day 1 (failure handling and fallbacks) |
| Observability | Can you track which documents were cited and how often, and how often failures occur? | Day 2 (observability and audit records) |
| Scope | Does it reuse the existing system (document store) without rebuilding, and fit the budget and schedule? | P46 (translating requirements into workflows) |

- If even one of the five cells is missing, the design becomes "only partly operable." Missing access control means a security incident, missing citations means a trustworthiness problem, and missing failure paths and observability means nobody knows during an outage.

![Five legs support an operable integration design, and a missing leg leads to a security incident, a trustworthiness problem, or a failure to notice outages](/diagrams/en/ccar-p-w5-d3-five-legs.svg)

> ⚠️ **Trap**: A design that has the search tool return all documents and only puts the instruction "do not use content the user lacks permission for in the answer" in the prompt is not access control. A model's compliance with instructions is not regarded as a security control — filtering must be enforced at the tool and search layer.

## 📖 Glossary

- **Integration design document** : A document that explains the integration architecture, including data access, citations, failure paths, observability, and operational scope.
- **Access control propagation** : Applying the user's permissions all the way through the search and tool call stages so that data outside their permissions is never returned in the first place.
- **Degraded mode response** : A reduced form of response (for example, cached results) provided instead of a complete shutdown when a normal response is difficult.

## 📝 Practice Questions

**Question 1.** A manufacturing company is introducing an internal knowledge and search agent. It searches about 50,000 internal documents, such as design, quality, and process manuals, to answer, and each answer must show its source documents. Some documents (such as design team manuals) can be viewed only by the relevant department, and search results must differ according to the asker's department permissions. All of the constraints below must be satisfied.

- Constraint 1: Documents of a department without permission must not be exposed to the asker.
- Constraint 2: Every answer must show the source documents that served as its basis.
- Constraint 3: Even if the document search store has a temporary outage, responses to the user must not be cut off entirely.
- Constraint 4: The operations team must be able to see on a monthly basis which documents are cited and how often.
- Constraint 5: The existing document store must be reused as is, and a full rebuild is not possible within the budget.

Which integration design best satisfies these requirements?

A) Have the search tool return all documents unconditionally, and add the instruction "do not use content from departments without permission in the answer" to the system prompt  
B) Have the search tool (MCP server) receive the caller's department identity and return only documents filtered by those permissions, include the sources of the returned documents in the response, give a degraded mode response from recent cached results during a store outage, and aggregate tool call and returned document logs monthly  
C) To eliminate the access permission problem, limit search targets to documents open company-wide, and exclude department-specific documents from this agent's scope  
D) Preload all 50,000 documents into a single conversation context and have every question refer to that entire context  

**Answer: B**  
Explanation: B satisfies all five constraints — it enforces permission-based filtering at the search layer (Constraint 1), includes sources in the response (Constraint 2), responds with a cache-based degraded mode during an outage (Constraint 3), secures observability through monthly citation aggregation (Constraint 4), and reuses the existing store as is without rebuilding (Constraint 5). A leaves access control to the model's compliance with instructions and fails Constraint 1. C drops department-specific documents from scope and fails the requirement itself (searching department documents). D cannot fit 50,000 documents in the context window and has no per-asker permission filtering, so it fails Constraint 1.
