# Day 1 - Integration Patterns, Enterprise Data, and MCP as an Integration Layer

## 📌 Key Takeaways

**Overview of Integration Patterns**

- There are four broad ways to put an LLM call into an existing system: **synchronous call, asynchronous queue, batch, and event-driven**.
- Where a deterministic system (the same input always gives the same output) meets a probabilistic model (the same input can give different responses), you need a **boundary design**.
- Every boundary must include **timeouts, retries, and idempotency** — LLM calls are slower than ordinary API calls and fail in more ways.
- If you wrap the LLM call in a **deterministic wrapper**, the surrounding system can concentrate the job of safely handling a "slow call that sometimes fails" in that one wrapper.
- Choosing a pattern comes down to two questions: "Is the user waiting for the response?" and "Do we need to know immediately when it fails?"

**Connecting Enterprise Data: Search, Documents, Files**

- There are three broad ways to connect internal documents to a model: **placing search results in the input**, **handing over files directly**, and **showing evidence through citations**.
- An easily missed design mistake is "the model searches well, but nobody checks whether **data leaks to users with different permissions**."
- Access control must be filtered **at the search stage** — telling the model "don't look at this" is not a reliable boundary.
- When showing evidence, use **citations** to reveal "this sentence came from this document," so the user can verify the answer.
- This area (RAG configuration) extends Foundations F31 (grounding in external knowledge) to enterprise settings that have an internal permission system.

**MCP as an Internal Systems Integration Layer**

- If you expose an internal API as an MCP server, the many agents and clients that want to connect to that system can reuse **the same single server**.
- When designing an MCP server, decide the **server's scope of responsibility (authentication, auditing, scope limiting)** before deciding "which tools to expose."
- You do not need to build every internal system directly as an MCP server — **whether to build your own or use an existing MCP server (off-the-shelf)** is decided separately for each system.
- Besides tools, resources, and prompts, MCP has an area of optional features added to the specification called **extensions**. They are still relatively new, so cover them only within the scope of the specification documents.
- This area (MCP server design) extends Foundations F20-F24 (MCP concepts) into the enterprise responsibility of an "internal integration layer."

## Overview of Integration Patterns

### Four Integration Patterns

| Pattern | When to use it | What the user experiences | Failure handling |
|---|---|---|---|
| Synchronous call | Short tasks where the user waits for the result | Waits until the response arrives | Timeouts and retries are handled directly in the call path |
| Asynchronous queue | Tasks that are long or highly variable in duration | Gets an "accepted" response, then is notified of the result separately | The queue manages retries and ordering |
| Batch | Large volumes of work that need no real-time response | Receives results later, all at once | Per-item failures are handled separately from the whole job |
| Event-driven | Calls triggered by events inside the system (such as order creation) | The user does not wait directly | Plan for event redelivery and duplicate receipt |

![Call paths and failure handling for synchronous, queued, batch and event-driven integration](/diagrams/en/ccar-p-w2-four-integration-patterns.svg)

- A synchronous call is simple to implement, but LLM response latency becomes the user's wait time as is. The more erratic the response time of a task (long reasoning, many tool calls), the stronger the reason to move it to async or batch.

### Three Things to Get Right at the Boundary

![Between the caller and the LLM call sits a deterministic wrapper containing a timeout, retries, and an idempotency key](/diagrams/en/ccar-p-w4-deterministic-wrapper.svg)

- **Timeout**: When tool calls run long, LLM response time can grow considerably. Unless the caller sets an explicit upper bound, that delay spreads through the entire upstream system.
- **Retry**: Transient errors (overload, network) are recovered by retrying, but the retry itself can repeat the same side effect (such as resending an email).
- **Idempotency**: So that sending the same request twice does not corrupt the result, attach a unique **idempotency key** to each request and have the downstream system block duplicate execution of the same key.

> ⚠️ **Trap**: "LLM calls can be slow, so set a long timeout" is only half right. Instead of lengthening the timeout, moving long-running work to an async pattern from the start ties up the upstream system less.

### Concentrating the Boundary in a Deterministic Wrapper

- If you gather timeouts, retries, idempotency, and input validation in a single wrapper around the probabilistic model call, the rest of the system that calls the wrapper can be written as simply as if it were handling an ordinary API call.
- When failures inside the wrapper exceed a set count, return a clear error to the caller, and cap retries so that unbounded retrying does not pile up cost.
- This wrapper boundary shows up in the same place later in MCP server design (Day 3) and remote authorization (Day 4) — the idea of a "boundary that wraps a probabilistic call" recurs throughout integration.

## Connecting Enterprise Data: Search, Documents, Files

### Three Ways to Connect Documents to a Model

| Method | What it does | Suitable situation |
|---|---|---|
| Search result injection | Finds document pieces relevant to the question and puts them in the model input | When there are many documents and the relevant parts differ per question |
| Direct file provision | Hands the whole document (or a large unit) to the model as is | When there are few documents, or one document must be consulted in full |
| Citation display | Shows "which part of which document" alongside the model response | Any situation where the user must verify the answer directly |

- The three methods are not mutually exclusive. A common combination is to narrow candidates by search, hand over those documents as files, and attach citations to the response.

### Access Control Must Be Filtered at the Search Stage

![Documents are filtered at the search stage according to user permissions, and documents outside those permissions are never passed to the model](/diagrams/en/ccar-p-w4-rag-access-control.svg)

- If a document that user A cannot access gets mixed into the search results and enters the model input, the model can summarize that content and hand it back to user A — **telling the model "it's secret, don't say it" is not a reliable way to prevent this.**
- The permission filter must be applied at search (when deciding which documents to fetch as candidates). Information that never entered the model input cannot leak.
- In a multi-tenant environment where each user has a different access scope, the search query itself must always carry the condition "the set of documents this user can see."

> ⚠️ **Trap**: "It's safe if you write 'do not answer with information outside the user's permissions' in the system prompt" is a wrong assumption. That instruction also leaves the decision to a probabilistic model, and the moment a document outside the user's permissions enters the input, the risk of leakage already exists.

### Showing Evidence with Citations

- Set up a procedure that shows which part of which document an answer came from, so users can **check the original text themselves** rather than simply trusting the model's answer.
- With citations, users can tell for themselves whether "the model made this up or it really is in the document," which adds one line of defense against hallucination.
- The cited documents themselves must also have passed access control — having citations does not solve the access control problem.

### Checklist to Reflect in Requirements

| What to check | Why it is needed |
|---|---|
| Does search use the user's permissions as a query condition? | Keeps documents outside the user's permissions from becoming candidates in the first place |
| When are users whose permissions changed reindexed? | After someone leaves or changes departments, documents must not remain visible under their old permissions |
| Does the response include citations? | Lets the user verify the answer |
| Document size limit when providing whole files | Check at design time so the context window is not exceeded |

## MCP as an Internal Systems Integration Layer

### Decide the MCP Server's Scope of Responsibility First

![An MCP server acts as an integration layer between multiple clients and internal systems, handling authentication, auditing, and scope limiting](/diagrams/en/ccar-p-w4-mcp-integration-layer.svg)

| Responsibility | What it decides |
|---|---|
| Authentication | Which clients and users can call this server |
| Auditing | Whether a record is kept of who called which tool and when |
| Scope limiting | How far into internal systems the tools this server exposes can reach |

- Only when the scope of responsibility is set first do the boundaries stay firm when you then design "which tools to expose and how many."
- Rather than a design in which a single MCP server reaches the entire internal system, splitting servers by system or business function and narrowing their scope also narrows the damage when an incident occurs.

### Build It or Use Off-the-Shelf

| Situation | Decision |
|---|---|
| An MCP server already exists for a widely used internal system (such as a well-known SaaS) | Evaluate the off-the-shelf server and check whether it meets your permission and auditing requirements |
| A proprietary in-house system | You must build it yourself — no off-the-shelf server can exist |
| Security or auditing requirements are unusual | Even if an off-the-shelf server exists, if it does not meet those requirements, build your own or add a wrapper around it |

> ⚠️ **Trap**: Do not decide right away that "an MCP server already exists, so just use it as is." If the off-the-shelf server's authentication and auditing fall short of internal requirements, you must wrap it in another boundary or build your own.

### Extensions Are Still New

- The MCP specification defines **extensions** such as Tasks, skills, and apps beyond tools, resources, and prompts, but this is a relatively recent addition.
- Extensions are negotiable optional features — they can be used only after the client and server confirm that each supports them (capability negotiation), and you must not assume every server supports them.
- When adopting extensions in an enterprise environment, judge only on "the scope the specification documents define" and do not invent use cases — the ecosystem is still settling in this area, so checking the specification directly is the safest way to learn the actual behavior.

## 📖 Glossary

- **Integration pattern** : The way an LLM call is fitted into an existing system's structure (synchronous, asynchronous queue, batch, event-driven).
- **Deterministic wrapper** : Boundary code that wraps a probabilistic LLM call and takes responsibility for deterministic handling such as timeouts, retries, and validation.
- **Idempotency** : The property that executing the same request multiple times does not change the result.
- **Idempotency key** : A unique identifier that identifies duplicate requests so the same operation is not executed twice.
- **Timeout** : An upper bound that forcibly stops a call that does not finish within a set time.
- **Asynchronous queue** : A way of handling requests by placing them in a queue rather than processing them immediately, then working through them in order (or in parallel).
- **RAG (retrieval-augmented generation)** : A setup in which externally retrieved documents are placed in the model input and used as the basis for the answer.
- **Access control propagation** : Carrying each user's document permissions all the way through to the search and retrieval stage.
- **Citation** : A way of showing which part of which document a specific sentence in the model response came from.
- **File handling** : A way of handing the whole document (or a large unit) directly to the model without going through search.
- **Multi-tenant** : An environment in which multiple customers, organizations, or user groups share the same system and must not be able to see each other's data.
- **MCP server design** : The work of setting scope of responsibility and interfaces in order to expose an internal system as MCP tools, resources, and prompts.
- **Tool scope** : The extent of the internal system that the tools an MCP server exposes can access.
- **Remote server** : An MCP server called over a network (rather than a local process).
- **Hosting** : The decision about where to run and operate an MCP server (internal infrastructure, cloud, and so on).
- **Extensions** : An optional feature area added to the MCP specification (Tasks, skills, apps, and so on). They can be used only if the client and server negotiate support for them.
- **Capability negotiation** : The procedure by which a client and server confirm at the start of a connection which features each supports.

## 📝 Practice Questions

**Question 1.** What is the most important criterion for choosing a pattern when integrating an LLM call into an existing system?

A) Decide based on whether the user must wait for the result right away and whether failures must be known immediately  
B) Synchronous calls are always the safest  
C) Always pick the cheapest pattern  
D) Event-driven cannot be used for LLM calls  

**Answer: A**  
Explanation: Choosing an integration pattern narrows down to two questions: whether the user is waiting, and how immediately failures must be detected. Synchronous calls are not always safe, and event-driven can also be used for LLM calls.

---

**Question 2.** Which three things must be included at the boundary where a probabilistic model call meets a deterministic system?

A) Encryption, compression, translation  
B) Logging, advertising, caching  
C) Discounts, billing, notifications  
D) Timeouts, retries, idempotency  

**Answer: D**  
Explanation: The boundary needs a timeout to limit response delay, retries to recover from transient errors, and idempotency to keep retries from repeating side effects.

---

**Question 3.** What is the best reason to introduce a deterministic wrapper?

A) To make LLM calls slower  
B) To gather the failure handling for probabilistic calls in one place so the rest of the system can call it as simply as an ordinary API  
C) Because it lets you skip idempotency design  
D) To replace the asynchronous queue  

**Answer: B**  
Explanation: A deterministic wrapper gathers handling such as timeouts, retries, and idempotency in one place, so the calling side can treat it as simply as an ordinary API call.

---

**Question 4.** What is the most common problem when a long LLM task with erratic response times is handled by a synchronous call?

A) Idempotency is guaranteed automatically  
B) Cost always goes down  
C) The entire upstream system absorbs that delay as is  
D) Timeouts are no longer needed  

**Answer: C**  
Explanation: In a synchronous call, LLM response latency becomes the wait time of the user (or calling system) directly. Highly variable tasks are better moved to async or batch patterns.

---

**Question 5.** When connecting internal documents to a model, what is the most appropriate point at which to apply access control?

A) Instructing "do not answer with information outside permissions" in the system prompt is enough  
B) Access control only needs to be done at the UI stage  
C) Having a person review and filter every model response  
D) At the search stage, fetching only documents that match the user's permissions as candidates  

**Answer: D**  
Explanation: Once a document the user has no permission for enters the model input, the leakage risk already exists. Only documents matching the user's permissions should be filtered in as candidates at the search stage. Instructing the model alone is not a reliable boundary.

---

**Question 6.** What is the most important reason to include citations in the model response?

A) They automatically solve the access control problem  
B) The response gets faster  
C) They prevent the model from hallucinating  
D) Users can directly check and verify the source documents behind the answer  

**Answer: D**  
Explanation: Citations let users verify the answer themselves. However, they do not solve the access control problem on their own, nor do they fully prevent hallucination.

---

**Question 7.** What is the most appropriate criterion for choosing between search result injection and direct file provision?

A) Choose by the number of documents and the scope needed per question — search if documents are many and differ per question, file provision if they are few or needed in full  
B) Always use search result injection only  
C) The two methods cannot be used together  
D) Providing whole files is always safer  

**Answer: A**  
Explanation: Search fits when documents are many and the relevant parts differ per question, while file provision fits when there are few documents or the whole must be consulted. The two methods can be combined.

---

**Question 8.** When a user's document access permissions change because of a department move, what should be checked first?

A) The file size limit  
B) The citation display format  
C) The model's response speed  
D) When the search index is reindexed to reflect the changed permissions  

**Answer: D**  
Explanation: If the search index still reflects the old permissions after they change, documents can keep being exposed to a user who no longer has access. You need to check when reindexing happens.

---

**Question 9.** What should be decided first when exposing an internal system as an MCP server?

A) The server's scope of responsibility (authentication, auditing, scope limiting)  
B) The number of tools to expose  
C) The number of characters in tool names  
D) The programming language to use  

**Answer: A**  
Explanation: Only when the scope of responsibility is set first does tool design stay steady afterward. If you add tools before authentication, auditing, and scope limiting are decided, the boundaries collapse.

---

**Question 10.** Compared with a design in which one MCP server reaches the whole internal system, what is the advantage of splitting servers by system or business function?

A) You do not need to write tool descriptions  
B) Implementation always becomes more complex  
C) The damage is narrower when an incident occurs  
D) Authentication is no longer needed  

**Answer: C**  
Explanation: If you split servers by system or business function and narrow their scope, then even when one server has a problem, the damage is limited to that scope.

---

**Question 11.** What must you check before adopting an off-the-shelf MCP server?

A) How many languages the server supports  
B) The server's number of lines of code  
C) Whether the server name is in English  
D) Whether the off-the-shelf server's authentication and auditing level meets internal requirements  

**Answer: D**  
Explanation: Before using an off-the-shelf server as is, you must check whether its authentication and auditing level meets internal security and auditing requirements. If it falls short, you need an additional boundary or your own implementation.

---

**Question 12.** What is the correct attitude when adopting MCP extensions in an enterprise environment?

A) It is always right not to use extensions  
B) Assume every MCP server supports extensions and use them right away  
C) Judge within the scope the specification documents define, and confirm client and server support through capability negotiation  
D) Make up extension use cases yourself and formalize them in documents  

**Answer: C**  
Explanation: Extensions are still relatively new and are negotiable optional features. Judge only within the scope of the specification documents, and confirm through capability negotiation that the client and server actually support them.
