# Day 1 - New in MLA-C02 ① Data Preparation for FMs and RAG: Embeddings, Chunking, and Vector Stores

> This week fills in the scope that is new in MLA-C02 and missing from the MLA-C01 notes (based on the official exam guide and comparison page checked on 2026-12-10). Day 1 covers the new Domain 1 (28%) items 1.1.7, 1.1.8, 1.2.5-1.2.9, 1.3.6, and 1.3.7.

## 📌 Key Takeaways

- An **embedding** turns text or images into a numeric vector so you can compute whether two things are close in meaning. The vector index dimension **must equal the embedding model's dimension**.
- RAG quality is decided by **chunking**. Bedrock knowledge bases offer default (about 300 tokens), fixed-size, hierarchical, semantic, and no chunking, and each defines a different retrieval unit.
- Choose the vector store from **OpenSearch (Serverless or managed), Aurora PostgreSQL (pgvector), S3 Vectors**, and others. Only OpenSearch stores binary vectors, and S3 Vectors fits infrequent, low-cost queries.
- Data for FM fine-tuning and distillation needs **format and quality checks** (prompt-response pairs, deduplication, safety screening, PII masking) before training starts.

![RAG data preparation flow: chunk S3 documents, embed them, and write to a vector store, with the index dimension matching the embedding model.](/diagrams/en/mla-c01-w11-rag-ingest.svg)

## 1. Embeddings: Meaning as Numbers

- An **embedding model** converts a sentence or image into a fixed-length vector of real numbers. The closer two vectors are (cosine or Euclidean distance), the more similar their meaning.
- A Bedrock knowledge base splits documents into chunks, converts them to embeddings, writes them to a **vector index**, and keeps a mapping back to the source document.
- The index dimension must match the embedding model. The official mapping is:

| Embedding model | Dimensions |
|---|---|
| Titan Embeddings G1 - Text | 1,536 |
| Titan Text Embeddings V2 | 1,024, 512, 256 (selectable) |
| Cohere Embed English | 1,024 |
| Cohere Embed Multilingual | 1,024 |

- Images, audio, and video use a **multimodal embedding model**. Chunking then happens **inside the embedding model**, not through the text chunking strategies (Nova multimodal embeddings let you set audio and video chunk duration from 1 to 30 seconds, default 5).
- More dimensions carry more information but raise storage and search cost. A model that lets you choose the dimension, such as V2, gives you a cost-accuracy trade-off.

## 2. Chunking Strategies: Deciding the Retrieval Unit

How you cut documents decides both retrieval precision and context sufficiency.

| Strategy | Behavior | Key settings | Fits when |
|---|---|---|---|
| Default | Splits at about 300 tokens, respecting sentence boundaries | None | General documents, quick start |
| Fixed-size | You set tokens per chunk and the overlap percentage | Max tokens, overlap % | Similar-length documents, tuning needed |
| Hierarchical | Two levels, parent and child. Search runs on children and results are **replaced with the parent** | Parent and child max tokens, overlap tokens (absolute) | You need precise search and wide context |
| Semantic | Sets boundaries by semantic distance between sentences | Max tokens, buffer size, breakpoint percentile threshold | Documents whose topics shift often. **Adds FM invocation cost** |
| None | One document = one chunk | Pre-split the files yourself | Already-split documents, custom Lambda transformation |

- Hierarchical chunking swaps child chunks for parents, so you can get **fewer results** than the `numberOfResults` you requested.
- With "none," citations **cannot show page numbers** and you cannot filter on the page-number metadata.
- When a document is parsed as markdown and a page has a table or figure, the chunk can be given broader context (the full page or full table). That happens only when the context is **10,000 characters or fewer**.
- Preparing documents for RAG (1.2.7) includes **metadata extraction** as well as chunking. Place a `filename.extension.metadata.json` next to each S3 document and you can filter retrieval later by attributes such as date or category.

![Hierarchical chunking searches with small child chunks and swaps the match for the larger parent chunk before passing it to the model.](/diagrams/en/mla-c01-w11-hierarchical-chunking.svg)

## 3. Choosing a Vector Store

Bedrock knowledge bases support OpenSearch Serverless, OpenSearch managed clusters, S3 Vectors, Aurora PostgreSQL, Neptune Analytics (GraphRAG), Pinecone, Redis Enterprise Cloud, and MongoDB Atlas.

| Store | What to remember |
|---|---|
| OpenSearch Serverless / managed | **The only choices that store binary vectors.** Engine is `faiss` (nmslib is not supported). Managed domains **cannot sit behind a VPC** for a knowledge base (public access) |
| S3 Vectors | Vector bucket and index, no server provisioning. Lowers cost for **infrequently queried workloads**. Floating point only, cosine or Euclidean distance, 1-4,096 dimensions. Limit of 1 KB custom metadata and 35 keys per vector |
| Aurora PostgreSQL | `pgvector`. HNSW index on the vector column (`vector_cosine_ops`), GIN index on text. Cluster must be in the same account, credentials in Secrets Manager |
| Neptune Analytics | Graph plus vectors (GraphRAG). The vector search index can only be created **when the graph is created** |

- Choose by (1) search latency and QPS, (2) cost (always-on vs infrequent queries), (3) features such as binary vectors or hybrid search, and (4) whether you can reuse a database you already run.
- Metadata filtering requires the OpenSearch index to use the `faiss` engine. An index built with `nmslib` has to be recreated.
- Third parties (Pinecone, Redis, MongoDB) receive credentials through a **Secrets Manager secret**. If you encrypted the secret with a customer managed KMS key, grant Bedrock permission to decrypt it.

## 4. Ingesting and Cleaning Diverse Data

- **Ingest (1.1.8)**: Collect text, images, and audio in S3. A common flow transcribes audio with Transcribe and extracts text from document images with Textract before chunking.
- **Pre-processing (1.2.6)**: Advanced text handling such as tokenization and domain term augmentation (for example, an abbreviation dictionary).
- **Masking and anonymizing (1.2.8)**: Use Macie to find sensitive data in S3 and Comprehend PII detection (English and Spanish text only, with no Korean resident registration number type, so pair it with rule-based detection such as regex for Korean logs) to identify personal information, then mask or remove it. Do this **before** training or indexing so it never lands in a model or vector store.
- **Cleaning (1.3.7)**: Detect outliers, impute missing values, deduplicate. Glue DataBrew and Glue Data Quality are the listed tools.
- **Training data integrity (1.3.6)**: Validate that prompt-response pairs are well-formed and matched, and that harmful content was screened out.
- **Multimodal bias (1.3.4)**: Apply bias metrics across numeric, text, and image assets and balance the distributions (SageMaker Clarify is the representative tool, though per the AWS announcement it moved to maintenance and closed to new customers on 2026-07-30).

## 5. Preparing Data for FM Fine-Tuning and Distillation (1.2.9)

Bedrock model customization methods and the data each needs:

| Method | Data required |
|---|---|
| Supervised fine-tuning | **Labeled** input-output examples (prompt-response pairs) |
| Reinforcement fine-tuning | Prompt dataset (or Bedrock invocation logs) plus a **reward function built with Lambda** |
| Distillation | Use-case **prompts**. A teacher model generates responses to train the student. Prompt-response pairs are optional |

- Keep training data as JSONL in S3. Fine-tuning is billed on **tokens processed (training tokens x epochs)** plus **monthly model storage**.
- The exam guide (1.2.9) names continued pre-training, which extends a model's knowledge with unlabeled domain text. The Bedrock customization overview lists supervised fine-tuning, reinforcement fine-tuning, and distillation, so which models support continued pre-training has to be checked on the model card (to be confirmed).

Tomorrow we sort out when to choose prompting, RAG, fine-tuning, or distillation.

## 📖 Glossary

- **Embedding** : A numeric vector that represents text or an image. Nearby vectors mean similar things.
- **Vector index** : A structure that stores embeddings and quickly finds the nearest vectors.
- **Chunking** : Cutting a long document into retrieval units.
- **Hierarchical chunking** : Search by small child chunks, then swap in the larger parent chunk to widen the context.
- **Semantic chunking** : Sets boundaries by the semantic distance between sentences. It costs FM invocations.
- **S3 Vectors** : A vector-specific S3 bucket. It stores and queries vectors without servers and is cheap for infrequent queries.
- **pgvector** : A PostgreSQL extension that adds a vector type and similarity search. Aurora PostgreSQL supports it.
- **Binary vector** : A vector stored as bits instead of floating point. It is smaller, and only OpenSearch supports it.
- **Prompt-response pair** : Labeled fine-tuning data. One input prompt with its expected response.
- **Distillation** : Training a small student model on a large teacher model's responses to cut cost and latency.

---

## 📝 Practice Questions

**Question 1.** A company is building a RAG chatbot over thousands of internal policy PDFs. Policies must be found precisely at the clause level, but the model needs wide context around the clause to answer correctly. Which knowledge base chunking strategy fits best?

A) No chunking, one chunk per document  
B) Fixed-size chunking with very small chunks  
C) Hierarchical chunking that searches small child chunks and passes the larger parent chunk  
D) Merging all documents into one large chunk  

**Answer: C**  
Explanation: Hierarchical chunking gets the precise search of child chunks together with the wide context of parent chunks, which matches the requirement. A makes the whole document one block, so precise search is hard and page citations fail, B is precise but lacks context, and D removes precision.

---

**Question 2.** A team plans to build a knowledge base with Titan Text Embeddings V2 at 1,024 dimensions. When creating the OpenSearch Serverless vector index yourself, which setting is correct?

A) Set the vector field dimension to 1,024 and choose the faiss engine  
B) Any dimension works because Bedrock adjusts it automatically  
C) Choose the nmslib engine and set the dimension to 1,536  
D) Make the vector field a string type  

**Answer: A**  
Explanation: The index dimension must match what the embedding model produces and the engine must be faiss (nmslib is not supported, and metadata filtering also needs faiss). B is wrong because a dimension mismatch causes errors rather than being fixed automatically, C gets both the engine and the dimension wrong, and D cannot support vector search.

---

**Question 3.** A document search application wants to keep a large vector dataset that is queried only a few times a day at the lowest cost. It must not provision servers and uses floating-point embeddings. Which vector store fits best?

A) An always-on OpenSearch managed cluster  
B) An Aurora PostgreSQL instance with pgvector  
C) Redis Enterprise Cloud  
D) Amazon S3 Vectors  

**Answer: D**  
Explanation: S3 Vectors stores and queries vectors without provisioning servers and is designed to reduce cost for rarely queried workloads. A and B carry always-on capacity cost, and C is a third-party service that adds management and cost.

---

**Question 4.** You want to supervised fine-tune an FM on customer support logs. The logs contain national ID numbers and emails, and the same conversation is stored many times. What is the most appropriate step before training?

A) Filter personal information from the model output after training, if it ever appears  
B) Detect and mask personal information, remove duplicates, and validate the prompt-response pair format  
C) Leave the duplicates, since more repetition makes the model learn better  
D) Feed the whole log to a teacher model and distill it  

**Answer: B**  
Explanation: Personal information left in training data can leak into model weights, so it must be masked before training, and deduplication and format validation improve training quality. A is a late reaction, C invites overfitting, and D is wrong because distillation does not fix a data quality problem.

---

**Question 5.** A knowledge base document is stored in S3 as `company-policy.pdf`. How should you prepare it so retrieval can be filtered by department?

A) Put the department only in the file name  
B) Create a new vector index for each department  
C) Define a department attribute in `company-policy.pdf.metadata.json` and apply a metadata filter at query time  
D) Put the department name in the query text and it filters automatically  

**Answer: C**  
Explanation: An S3 data source defines per-document attributes in `filename.extension.metadata.json`, and the retrieval request narrows results with filter operators such as `equals`. A is not used for filtering, B is excessive and inefficient, and D does not guarantee automatic filtering (implicit filtering needs separate configuration and a supported model).

---

**Question 6.** A team wants to cut storage cost with binary vector embeddings and is choosing a vector store for a Bedrock knowledge base. Which option supports binary vectors?

A) OpenSearch Serverless or an OpenSearch managed cluster  
B) Amazon S3 Vectors  
C) Aurora PostgreSQL  
D) Neptune Analytics  

**Answer: A**  
Explanation: The official documentation states that only OpenSearch Serverless and OpenSearch managed clusters support storing binary vectors. S3 Vectors supports floating point only, and Aurora and Neptune Analytics are not documented for binary vectors.

---

**Question 7.** Which two statements about semantic chunking in a Bedrock knowledge base are correct? (Select two.)

A) It sets chunk boundaries from the semantic distance between sentences and lets you set a breakpoint percentile threshold  
B) It keeps one document as one chunk, so no settings are needed  
C) It calls a foundation model to decide boundaries, so it adds cost  
D) It builds two levels of parent and child chunks and swaps the child for the parent at retrieval time  
E) Specifying the overlap percentage is its only setting  

**Answer: A, C**  
Explanation: Semantic chunking decides boundaries from the semantic distance between sentences, takes max tokens, buffer size, and a breakpoint percentile threshold, and calls a foundation model to judge boundaries, which adds cost. B describes no chunking, D describes hierarchical chunking, and E describes fixed-size chunking.

---

**Question 8.** A team wants to build a smaller model with Bedrock distillation. They have no human-written answer data, only prompts that represent the use case. Which data preparation is most appropriate?

A) They can start only after humans write tens of thousands of prompt and answer pairs  
B) Build a reward function in Lambda to score the responses  
C) Upload all unlabeled domain text as training data  
D) Prepare prompts per use case, and the teacher model generates the responses used to train the student model  

**Answer: D**  
Explanation: Distillation needs prompts for the use case, the teacher model generates the responses, and those train the student model. Prompt and response pairs are optional. A is the requirement for supervised fine-tuning, B describes reinforcement fine-tuning, and C resembles continued pre-training.

---
