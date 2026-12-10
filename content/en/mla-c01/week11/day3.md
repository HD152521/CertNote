# Day 3 - New in MLA-C02 ③ Building RAG and Evaluating FMs: Knowledge Bases, Retrieval Tuning, and Metrics

> Day 3 covers the new items 2.2.9, 2.3.7-2.3.10, 3.1.8, 3.2.7, 3.2.8, and 3.3.11 in Domains 2 and 3. Knowledge base retrieval options and Bedrock evaluations were checked against the official user guide.

## 📌 Key Takeaways

- A knowledge base has two query calls. **Retrieve** returns only chunks, and **RetrieveAndGenerate** retrieves and generates a response (RetrieveAndGenerateStream streams it). The default number of results is **5**.
- Retrieval quality tools: **hybrid search** (keyword plus semantic, on some stores only), **metadata filters**, a **reranker model**, **query decomposition**, and the chunking and embedding choices. Pick by what is going wrong.
- When documents change, you must **sync the data source again** for the index to reflect them. Automate the refresh cycle, for example with an EventBridge schedule.
- Evaluation has three layers: automatic metrics (**BLEU, ROUGE, BERTScore**), **LLM-as-a-judge**, and **human evaluation**. For RAG you evaluate retrieval and generation separately and need a ground truth dataset.

## 1. How a Knowledge Base Works (3.2.7)

1. Documents in a **data source** such as S3 are parsed and **chunked**.
2. An embedding model **vectorizes** the chunks and writes them to the vector store (keeping the document mapping).
3. At query time the question is converted with the same embedding and **similar chunks are retrieved**.
4. (RetrieveAndGenerate) The retrieved results go into the prompt, and the FM produces a **grounded response** with citations.

- When documents are added or edited, you must run the data source **sync (ingestion job)** again (3.3.11, "knowledge base refresh cycles"). It is typically automated on a schedule (EventBridge) or on change events.
- The retrieval options apply to unstructured data (documents). Some options do not apply to structured data sources.

![Knowledge base query flow: question embedding, vector search, reranking, FM generation, and a cited answer. Retrieve returns chunks, RetrieveAndGenerate also builds the answer.](/diagrams/en/mla-c01-w11-kb-query-flow.svg)

## 2. Retrieval Optimization Tools (2.2.9, 3.1.8, 3.2.8)

| Tool | Setting | Problem it solves |
|---|---|---|
| Result count | `numberOfResults` (default 5; a maximum, so you may get fewer) | Too little context or too much noise |
| Search type | `overrideSearchType`: `HYBRID` / `SEMANTIC`. If unset, Bedrock decides | Hybrid when **exact keywords** such as product codes or proper nouns matter |
| Metadata filter | `equals`, `greaterThan`, `in`, and so on, with `andAll`/`orAll` (up to 5) | Narrowing by department, year, or document type |
| Implicit filtering | Give a metadata schema and the FM generates filters from the query (Claude models) | Users cannot pick filters themselves |
| Reranking | Choose a reranker model | Results are poorly ordered and noise sits at the top |
| Query decomposition | `QUERY_DECOMPOSITION` | Splitting complex questions (comparisons, multi-step) into sub-queries |
| Guardrails | `guardrailConfiguration` inside `generationConfiguration` | Applying safety policy to the response and query |
| Prompt template | `$search_results$`, `$output_format_instructions$`, and so on | Tuning generation instructions. **Without `$output_format_instructions$` the response has no citations** |

- **Hybrid search works only on stores such as RDS (Aurora), OpenSearch Serverless, and MongoDB** that have a filterable text field. Other stores fall back to semantic search.
- Chunking and embedding model choices are also tuning levers. If precision is low, use smaller chunks. If context is short, use hierarchical chunking. For multiple languages, consider a multilingual embedding.
- **Choosing a RAG architecture pattern (2.1.5)**: vector RAG for general document Q&A, hierarchical chunking for precise search with wide context, **GraphRAG (Neptune Analytics)** for reasoning over entity relationships, and S3 Vectors for large, infrequently queried data.

## 3. Evaluating FMs (2.3.7-2.3.9)

### Automatic metrics (NLP evaluation metrics)

| Metric | What it looks at | Typically used for |
|---|---|---|
| BLEU | n-gram **precision** of generated text against a reference | Machine translation |
| ROUGE | n-gram **recall** (overlap) of the reference | Summarization |
| BERTScore | **Semantic similarity** from contextual embeddings | When wording differs but meaning is the same |
| Semantic similarity | Embedding cosine similarity | Short answers and Q&A |

- BLEU and ROUGE count word overlap, so a **correct answer phrased differently can score low**. BERTScore and semantic similarity compensate for that.

### Bedrock evaluation jobs

| Type | Description |
|---|---|
| Programmatic (automatic) | Quickly measure a model's ability with your own prompt dataset or a built-in one |
| Judge model (LLM-as-a-judge) | A second LLM scores each response and adds an **explanation** |
| Human evaluation | A team of employees or domain experts supplies ratings and preferences (human-in-the-loop) |
| RAG evaluation | Evaluates the **retrieval quality** and **generation quality** of a knowledge base (or a RAG source outside Bedrock) |

- Model evaluation targets: foundation models, customized models, imported models, prompt routers, and models you bought Provisioned Throughput for.
- RAG evaluation needs a dataset of queries together with the **expected retrieved text and responses (ground truth)**. You can evaluate retrieval only, or retrieval and generation together.
- **RAG monitoring (2.3.10)**: Keep running evaluations on a representative query set in production to catch drops in retrieval accuracy (changed documents, mismatched embeddings).
- AI evaluation (2.3.9) covers output quality, content quality validation, **bias detection**, and LLM judges.

Tomorrow we cover agents and FM deployment (AgentCore, prompt management, and deployment pipelines).

## 📖 Glossary

- **Retrieve / RetrieveAndGenerate** : The API that returns only chunks from a knowledge base / the API that retrieves and then generates a response.
- **Hybrid search** : Using embedding (semantic) search and raw-text (keyword) search together.
- **Reranking** : A step where a separate model re-sorts retrieved candidates so the most relevant rise to the top.
- **Query decomposition** : A technique that splits a complex question into sub-questions and searches each.
- **GraphRAG** : RAG that combines graph (relationship) and vector search. Neptune Analytics supports it.
- **BLEU** : A precision metric for how well generated text matches a reference in n-grams.
- **ROUGE** : A recall metric for how many of the reference's n-grams appear in the generated text.
- **BERTScore** : A metric that computes semantic similarity from contextual embeddings.
- **LLM-as-a-judge** : An evaluation where another LLM scores responses and explains why.
- **Ground truth** : The reference data treated as correct in an evaluation (expected retrieved text and responses).

---

## 📝 Practice Questions

**Question 1.** You search product FAQs through an OpenSearch Serverless knowledge base. For a query with an exact product code, such as "SKU-48213 refund," it often returns documents that are only similar in meaning. What is the most appropriate improvement?

A) Change chunking to none  
B) Reduce numberOfResults to 1  
C) Set the search type to hybrid (HYBRID)  
D) Add the product code to the guardrail's denied topics  

**Answer: C**  
Explanation: Hybrid search combines embedding (semantic) search with raw-text keyword search so exact code matches count, and OpenSearch Serverless supports hybrid. A loses page citations and filtering, B does not raise accuracy, and D is a safety policy unrelated to the search method.

---

**Question 2.** A user asks a complex comparison question such as "Was the refund policy stricter in 2023 or 2024?" A single retrieval returns documents from only one of the years. What is the most appropriate setting?

A) Turn off hybrid search  
B) Remove the reranker model  
C) Increase the chunk size  
D) Turn on query decomposition (QUERY_DECOMPOSITION)  

**Answer: D**  
Explanation: Query decomposition splits the complex question into per-year sub-questions, searches each, and then builds the final answer. A and B are changes unrelated to retrieval quality for this case, and C does not guarantee that both years' information appears together.

---

**Question 3.** A knowledge base does find the relevant documents, but the most relevant chunk sits low in the results and noise rises to the top, making response quality unstable. What is the most appropriate fix?

A) Replace the embedding model with binary vectors  
B) Apply a reranker model to the retrieval results  
C) Move the vector store to S3 Vectors  
D) Stop data source syncs  

**Answer: B**  
Explanation: Reranking re-sorts the retrieved candidates with a separate model so the most relevant chunks rise to the top. A and C change cost or storage and do not directly improve ordering quality, and D only harms freshness.

---

**Question 4.** You are building a news summarization model and want to automatically compare candidate models by word overlap (recall) against human-written reference summaries. Which metric fits best?

A) ROUGE  
B) BLEU  
C) Accuracy  
D) Confusion matrix  

**Answer: A**  
Explanation: ROUGE measures, with a recall focus, how many of the reference summary's n-grams appear in the generated text, and it is the standard metric for summarization. B is precision-based and used mainly for machine translation, and C and D are classification metrics.

---

**Question 5.** You must evaluate thousands of chatbot responses but cannot get enough human raters. You also want each score to come with a reason so you know how to improve. Which Bedrock evaluation approach fits best?

A) A programmatic evaluation that only computes BLEU  
B) A human evaluation in which an employee team hand-scores everything  
C) An evaluation job that uses a judge model (LLM-as-a-judge)  
D) Checking CloudWatch latency metrics  

**Answer: C**  
Explanation: A judge-model evaluation has a second LLM produce a score and an explanation for each response, which makes large-scale evaluation fast. A gives no explanation and is weak at judging meaning, B keeps the rater shortage, and D measures latency rather than response quality.

---

**Question 6.** A team wants to check both the retrieval quality and the generated response quality of its knowledge base. It has a dataset listing the expected retrieved passage and expected response for each query. What is the most appropriate method?

A) Compare only prompt routers with a model evaluation job  
B) Try every chunking strategy  
C) Increase the embedding dimension  
D) Run a RAG evaluation job (retrieval and generation) against the knowledge base  

**Answer: D**  
Explanation: RAG evaluation measures a knowledge base's retrieval and generation quality using a dataset of queries with expected evidence and expected responses (ground truth). A does not evaluate RAG components, and B and C are attempts to change the system rather than evaluations.

---

**Question 7.** Which two statements about optimizing knowledge base retrieval are correct? (Select two.)

A) Hybrid search is supported on every vector store  
B) numberOfResults always guarantees exactly that many results  
C) Hybrid search works on stores with a filterable text field, such as OpenSearch Serverless, Aurora, and MongoDB  
D) Removing $output_format_instructions$ from the prompt template keeps citations in the response  
E) Metadata filters combine operators such as equals and in with andAll and orAll  

**Answer: C, E**  
Explanation: Hybrid search works only on stores with a filterable text field, and other stores fall back to semantic search. Metadata filters combine operators with andAll and orAll. numberOfResults is a maximum so fewer results can return, and without $output_format_instructions$ the response has no citations.

---

**Question 8.** A team added and edited documents in S3, but the knowledge base search does not reflect them. What is the most appropriate action?

A) Re-sync the data source (ingestion job) and automate it, for example with an EventBridge schedule  
B) Switch to a larger embedding model  
C) Increase numberOfResults  
D) Attach a guardrail  

**Answer: A**  
Explanation: When documents change, the data source must be synced again for the index to reflect them, and automating it with a schedule (EventBridge) or change events is common. B, C, and D do not address missing updates.

---
