# Day 2 - New in MLA-C02 ② FM Selection and Customization: Prompting, RAG, Fine-Tuning, Distillation, and Model Import

> Day 2 covers the new Domain 2 (24%) items 2.1.1, 2.1.2, 2.1.4, 2.1.5, 2.1.7, and 2.2.8, plus 3.1.5 (deploying models built outside AWS) from Domain 3. Only facts confirmed in official documentation are included.

## 📌 Key Takeaways

- Customization climbs from **lightest to heaviest**: prompt engineering, then RAG (fresh or external knowledge), then fine-tuning (style, format, a specific task), then distillation (cost and latency). If knowledge changes often, the answer is RAG, not fine-tuning.
- Bedrock's customization methods are **supervised fine-tuning (needs labels), reinforcement fine-tuning (reward function), and distillation (teacher to student)**. Billing is training tokens (tokens x epochs) plus monthly model storage.
- **Custom Model Import** takes a model built in SageMaker or elsewhere, stored in S3 in Hugging Face weight format (`.safetensors` plus config and tokenizer files), and lets you call it from Bedrock without servers.
- For standard tasks (sentiment analysis, text extraction, translation), a **pre-trained AI service** is cheaper and simpler than an FM. Use an FM for open-ended generation and reasoning.

## 1. Model Selection Criteria (2.1.1, 2.1.7)

These are the axes for choosing an FM from the Bedrock model catalog.

| Criterion | Question |
|---|---|
| Task fit | Do you need text generation, summarization, classification, code, images, or embeddings? Is the input multimodal? |
| Quality | Is accuracy and faithfulness sufficient when evaluated on your data? |
| Latency | Must responses be real time, or can they be asynchronous or batch? |
| Cost | Input and output token prices, and whether caching or batch can be used |
| Context length and language | Do you need long documents? How is the quality in Korean? |
| Availability | Is it offered in the Regions you need? |

- **Performance, latency, and cost trade off against each other.** Bigger models are generally higher quality but slower and more expensive. The right answer is often the smallest model that clears the quality bar.
- Do not guess when comparing candidates. Run the same prompt dataset through **Bedrock evaluations** and compare (Day 3).
- Check model availability and features on the model card (Models at a glance). Names and versions change often, so the exam asks about criteria.

## 2. The Customization Ladder (2.1.2, 2.1.4, 2.2.8)

| Method | When | Data | Cost and effort |
|---|---|---|---|
| Prompt engineering | Always first. Tune instructions, examples, output format | None | Lowest |
| RAG | You need fresh or internal knowledge and source citations, and knowledge changes often | Documents (vector store) | Medium. Needs retrieval infrastructure |
| Supervised fine-tuning | Tone, format, accuracy on one task, with stable knowledge | **Labeled** prompt-response pairs | Training cost plus model storage |
| Reinforcement fine-tuning | You can score correctness with a rule or function | Prompts plus a **Lambda reward function** | Training cost |
| Distillation | You need a large model's quality but cost and latency are a problem | Prompts (the teacher generates responses) | Training cost, then cheap inference |
| Continued pre-training | Broaden domain terms and knowledge (mentioned in exam guide 1.2.9) | Unlabeled domain text | Check model support |

- **Fine-tuning is not for updating knowledge.** Put new facts in through RAG. Fine-tuning changes how the model answers.
- Distillation feeds prompts to a teacher model to generate responses (data synthesis) and then fine-tunes a student model on them. It helps when building labeled data by hand is hard.
- Reinforcement fine-tuning scores response quality with a **reward function** instead of input-output answer pairs. You define the reward function with AWS Lambda, and training prompts can be uploaded or taken from existing Bedrock invocation logs.
- How a customized model is invoked (on-demand or provisioned throughput) varies by model and over time, so check the documentation (to be confirmed).

![Customization ladder: prompt, RAG, fine-tuning, distillation, lightest first, and use RAG when knowledge changes often.](/diagrams/en/mla-c01-w11-customization-ladder.svg)

## 3. Managed vs Custom vs Pre-Trained AI Services (2.1.4)

| Choice | Fits when |
|---|---|
| Pre-trained AI services (Comprehend, Textract, Transcribe, Translate, Rekognition, and so on) | A **defined task** such as sentiment analysis, document text extraction, or translation. No model management, simplest and cheapest |
| Bedrock managed FMs | Open-ended generation, summarization, reasoning, a fast start without managing servers, and managed features such as Guardrails and knowledge bases |
| Training and deploying yourself on SageMaker AI | You need control of the weights, a special framework, a proprietary model, or fine-grained GPU configuration |

- The exam often asks for "the simplest and most cost-effective" choice. Putting an FM on a standard task is usually overkill.

## 4. Bringing in a Model Built Elsewhere: Custom Model Import (3.1.5)

- You import an **FM customized in another environment**, such as SageMaker AI, into Bedrock and call it with Bedrock features.
- The source is **Hugging Face weight format** stored in S3. The minimum files are the `.safetensors` weights, `config.json`, `tokenizer_config.json`, `tokenizer.json`, and `tokenizer.model`.
- Supported architectures include Mistral, Mixtral, Flan, Llama 2, 3, 3.1, 3.2, and 3.3, GPTBigCode, the Qwen families, and GPT-OSS.
- Limits: weights under **200 GB** for text models and under **100 GB** for multimodal models, and a context length under **128K**. **Embedding models cannot be imported.**
- You call the model with **on-demand throughput** through `InvokeModel` and `InvokeModelWithResponseStream`. Batch inference and CloudFormation are not supported.
- Supported Regions are us-east-1, us-east-2, us-west-2, and eu-central-1 (GPT-OSS only in us-east-1).

Tomorrow we cover building and evaluating RAG: knowledge bases, hybrid search, reranking, and evaluation metrics.

## 📖 Glossary

- **Supervised fine-tuning (SFT)** : Adjusting model weights with labeled prompt-response pairs.
- **Reinforcement fine-tuning** : Iterative training that uses a reward function's score as feedback instead of answer pairs.
- **Distillation** : Training a small student model on the responses of a large teacher model.
- **Continued pre-training** : Training on unlabeled domain text to extend the model's knowledge.
- **Reward function** : A function that scores how good a response is. In Bedrock you define it with Lambda.
- **Custom Model Import** : A feature that brings an externally customized model into Bedrock so you can call it without servers.
- **safetensors** : A Hugging Face file format for storing model weights safely.
- **Model card** : A documentation page that lists a model's features, supported Regions, and limits.
- **Pre-trained AI service** : A service such as Comprehend or Textract that has already learned a specific task and is offered as an API.
- **On-demand throughput** : Paying per call instead of buying capacity in advance.

---

## 📝 Practice Questions

**Question 1.** A company's product manuals are revised daily, and the chatbot must always answer from the latest manual and cite its sources. Which approach is most appropriate?

A) Supervised fine-tune the FM on the full manuals every night  
B) Distill a large model so a small model memorizes the manuals  
C) Hard-code last month's manual into the prompt  
D) Keep the manuals in a knowledge base and answer with RAG retrieval  

**Answer: D**  
Explanation: Frequently changing knowledge and source citation are the classic RAG use case, and you only update the documents. A is wrong because fine-tuning is poorly suited to knowledge updates and costs training every day, B is wrong because distillation is not a way to inject knowledge, and C cannot guarantee freshness.

---

**Question 2.** A team wants customer support replies in the company's own format and tone. It has 5,000 question-and-model-answer pairs, and the business knowledge itself rarely changes. Which method is most appropriate?

A) Put the documents in a vector store and use RAG only  
B) Supervised fine-tune the FM on the 5,000 pairs  
C) Call a pre-trained translation service  
D) Pre-train model weights from scratch  

**Answer: B**  
Explanation: Teaching format and tone from labeled prompt-response pairs is what supervised fine-tuning is for. A is not a way to change format or tone, C is a different task, and D is far too costly.

---

**Question 3.** A large model's response quality is satisfactory, but its invocation cost and latency are too high. The team has only 10,000 use-case prompts and no reference responses. Which Bedrock method is most appropriate?

A) Distillation with the large model as teacher and a smaller model as student  
B) Supervised fine-tuning, after people write the reference responses first  
C) Importing the large model with Custom Model Import  
D) Adding more prompt examples to fill the context  

**Answer: A**  
Explanation: With distillation you provide only prompts, the teacher model generates the responses used to train the student, so no labeled responses are needed, and the smaller model then cuts cost and latency. B puts a heavy burden on writing reference responses, C does not solve the cost and latency problem, and D actually increases input tokens.

---

**Question 4.** A team customized a Llama-family model in SageMaker and stored the weights in S3 in Hugging Face format. How can it call the model with Bedrock InvokeModel without managing servers?

A) Load the weights on EC2 and serve them yourself  
B) Convert the model to CSV and upload it to a Bedrock evaluation job  
C) Run a Bedrock Custom Model Import job on the S3 weights and call it on demand  
D) Register it as a Bedrock knowledge base data source  

**Answer: C**  
Explanation: Custom Model Import brings Hugging Face format weights from S3 and lets you call them on demand with InvokeModel and InvokeModelWithResponseStream. A requires server management, and B and D are not ways to import a model.

---

**Question 5.** You want to improve a code generation model. You have no reference code pairs, but you can automatically score whether generated code passes unit tests. Which Bedrock customization method is most appropriate?

A) Supervised fine-tuning  
B) Distillation  
C) Continued pre-training  
D) Reinforcement fine-tuning, with a Lambda reward function that scores test passes  

**Answer: D**  
Explanation: When response quality can be scored by a function, reinforcement fine-tuning fits, and you define the reward function with Lambda. A needs labeled pairs, B is a teacher-student structure, and C broadens knowledge from unlabeled text.

---

**Question 6.** You need to classify the sentiment (positive, negative, neutral) of hundreds of thousands of customer reviews. The team has no ML experts and needs the simplest, cheapest method. Which choice is most appropriate?

A) Supervised fine-tune a large FM  
B) Call Amazon Comprehend sentiment analysis  
C) Train a transformer yourself on SageMaker  
D) Import an open-source model with Custom Model Import  

**Answer: B**  
Explanation: Sentiment analysis is a defined task offered by a pre-trained AI service, so there is no model management and it is the simplest option. A, C, and D are all over-engineered choices with heavy model training and operations burden.

---

**Question 7.** Which two statements about Bedrock Custom Model Import are correct? (Select two.)

A) The model must be in Hugging Face weights format in S3 (.safetensors plus config and tokenizer files)  
B) Embedding models can also be imported  
C) Batch inference can run on the imported model  
D) The imported model is invoked with on-demand throughput through the InvokeModel family of APIs  
E) Automating the import with CloudFormation resources is supported  

**Answer: A, D**  
Explanation: The source is Hugging Face weights format in S3, and invocation uses on-demand throughput with InvokeModel and InvokeModelWithResponseStream. Embedding models cannot be imported, and batch inference and CloudFormation are not supported.

---

**Question 8.** A team has several candidate foundation models for a summarization task, and latency and cost also matter. What is the most appropriate way to choose?

A) Always pick the largest model  
B) Pick the model whose name has the highest version number  
C) Fine-tune every candidate first and pick the one that took longest  
D) Run a Bedrock evaluation on the same prompt dataset to compare them and pick the smallest model that exceeds the quality target  

**Answer: D**  
Explanation: Performance, latency, and cost trade off against each other, so evaluate candidates on the same dataset instead of guessing and choose the smallest model that exceeds the quality target. Larger models are usually slower and more expensive.

---
