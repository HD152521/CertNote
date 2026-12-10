# Day 2 - Connecting Enterprise Data: Search, Documents, Files

## 📌 Key Takeaways

- There are three broad ways to connect internal documents to a model: **placing search results in the input**, **handing over files directly**, and **showing evidence through citations**.
- An easily missed design mistake is "the model searches well, but nobody checks whether **data leaks to users with different permissions**."
- Access control must be filtered **at the search stage** — telling the model "don't look at this" is not a reliable boundary.
- When showing evidence, use **citations** to reveal "this sentence came from this document," so the user can verify the answer.
- This area (RAG configuration) extends Foundations F31 (grounding in external knowledge) to enterprise settings that have an internal permission system.

## Three Ways to Connect Documents to a Model

| Method | What it does | Suitable situation |
|---|---|---|
| Search result injection | Finds document pieces relevant to the question and puts them in the model input | When there are many documents and the relevant parts differ per question |
| Direct file provision | Hands the whole document (or a large unit) to the model as is | When there are few documents, or one document must be consulted in full |
| Citation display | Shows "which part of which document" alongside the model response | Any situation where the user must verify the answer directly |

- The three methods are not mutually exclusive. A common combination is to narrow candidates by search, hand over those documents as files, and attach citations to the response.

## Access Control Must Be Filtered at the Search Stage

![Documents are filtered at the search stage according to user permissions, and documents outside those permissions are never passed to the model](/diagrams/en/ccar-p-w4-rag-access-control.svg)

- If a document that user A cannot access gets mixed into the search results and enters the model input, the model can summarize that content and hand it back to user A — **telling the model "it's secret, don't say it" is not a reliable way to prevent this.**
- The permission filter must be applied at search (when deciding which documents to fetch as candidates). Information that never entered the model input cannot leak.
- In a multi-tenant environment where each user has a different access scope, the search query itself must always carry the condition "the set of documents this user can see."

> ⚠️ **Trap**: "It's safe if you write 'do not answer with information outside the user's permissions' in the system prompt" is a wrong assumption. That instruction also leaves the decision to a probabilistic model, and the moment a document outside the user's permissions enters the input, the risk of leakage already exists.

## Showing Evidence with Citations

- Set up a procedure that shows which part of which document an answer came from, so users can **check the original text themselves** rather than simply trusting the model's answer.
- With citations, users can tell for themselves whether "the model made this up or it really is in the document," which adds one line of defense against hallucination.
- The cited documents themselves must also have passed access control — having citations does not solve the access control problem.

## Checklist to Reflect in Requirements

| What to check | Why it is needed |
|---|---|
| Does search use the user's permissions as a query condition? | Keeps documents outside the user's permissions from becoming candidates in the first place |
| When are users whose permissions changed reindexed? | After someone leaves or changes departments, documents must not remain visible under their old permissions |
| Does the response include citations? | Lets the user verify the answer |
| Document size limit when providing whole files | Check at design time so the context window is not exceeded |

## 📖 Glossary

- **RAG (retrieval-augmented generation)** : A setup in which externally retrieved documents are placed in the model input and used as the basis for the answer.
- **Access control propagation** : Carrying each user's document permissions all the way through to the search and retrieval stage.
- **Citation** : A way of showing which part of which document a specific sentence in the model response came from.
- **File handling** : A way of handing the whole document (or a large unit) directly to the model without going through search.
- **Multi-tenant** : An environment in which multiple customers, organizations, or user groups share the same system and must not be able to see each other's data.

## 📝 Practice Questions

**Question 1.** When connecting internal documents to a model, what is the most appropriate point at which to apply access control?

A) Instructing "do not answer with information outside permissions" in the system prompt is enough  
B) Access control only needs to be done at the UI stage  
C) Having a person review and filter every model response  
D) At the search stage, fetching only documents that match the user's permissions as candidates  

**Answer: D**  
Explanation: Once a document the user has no permission for enters the model input, the leakage risk already exists. Only documents matching the user's permissions should be filtered in as candidates at the search stage. Instructing the model alone is not a reliable boundary.

---

**Question 2.** What is the most important reason to include citations in the model response?

A) They automatically solve the access control problem  
B) The response gets faster  
C) They prevent the model from hallucinating  
D) Users can directly check and verify the source documents behind the answer  

**Answer: D**  
Explanation: Citations let users verify the answer themselves. However, they do not solve the access control problem on their own, nor do they fully prevent hallucination.

---

**Question 3.** What is the most appropriate criterion for choosing between search result injection and direct file provision?

A) Choose by the number of documents and the scope needed per question — search if documents are many and differ per question, file provision if they are few or needed in full  
B) Always use search result injection only  
C) The two methods cannot be used together  
D) Providing whole files is always safer  

**Answer: A**  
Explanation: Search fits when documents are many and the relevant parts differ per question, while file provision fits when there are few documents or the whole must be consulted. The two methods can be combined.

---

**Question 4.** When a user's document access permissions change because of a department move, what should be checked first?

A) The file size limit  
B) The citation display format  
C) The model's response speed  
D) When the search index is reindexed to reflect the changed permissions  

**Answer: D**  
Explanation: If the search index still reflects the old permissions after they change, documents can keep being exposed to a user who no longer has access. You need to check when reindexing happens.
