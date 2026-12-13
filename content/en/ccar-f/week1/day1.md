# Day 1 - Generative AI, Claude Models, and Ways to Use Claude

## 📌 Key Takeaways

**What Are Generative AI and LLMs?**

- An LLM is a model that probabilistically predicts the **next token** after its input.
- Text is split into **tokens**, and the range of tokens the model can look at in one go is the **context window**.
- The output is chosen by **sampling** from a probability distribution, so the same input may not always produce the same answer.
- **Hallucination** is when the model confidently produces an answer that sounds plausible but is factually wrong.
- The model knows nothing about events after its **training data cutoff**, and it cannot open files or run commands on its own — it can only do so when combined with tools.

**The Claude Model Families and How to Choose**

- Claude is not a single model but is divided into **families**, and each family balances size, speed, cost, and performance differently.
- Even within the same family there are **model IDs** and **versions**, which decide exactly which model a request uses.
- Billing usually counts **input tokens and output tokens separately** — when choosing a model, look at the ratio between the two as well.
- Older models get **deprecation** schedules, so a service in production must put these dates on its calendar.
- The right answer is not to pick "the biggest" model, but to pick **according to the characteristics of the task (accuracy requirements, response speed, cost sensitivity)**.

> ⚠️ **Trap**: This article does not list specific model names, prices, or limit figures. Model families are added and reorganized often and prices change too, so always check the actual values in the official model overview and pricing documents, **writing down the date you checked**. The hands-on below practices that checking procedure.

**Four Ways to Use Claude**

- There are four main ways to access Claude: the **app (web/mobile)**, the **API**, **Claude Code**, and the **Agent SDK**.
- The app is for people to chat directly; the other three are for embedding Claude into your own service or workflow.
- The **API** is the most basic way to call Claude, while **Claude Code** and the **Agent SDK** are higher-level tools that add an "agent loop" on top of it.
- There are also paths that go through a **cloud provider (Bedrock, Google Cloud, etc.)** — authentication and the billing party differ.
- For now, you only need to tell apart that the four paths "exist" and roughly what each is used for. The detailed criteria for choosing an access path are covered again in F51, matched to the customer's situation.

## What Are Generative AI and LLMs?

### The Model Only Does One Thing: Guess the "Next Token"

- It looks like a back-and-forth conversation, but the model really does one thing — it predicts the token that comes next after the text so far.
- Repeat that prediction one token at a time and sentences, paragraphs, and code get built.

![The process in which input tokens pass through the model, become a probability distribution, and sampling picks the next token, repeating in a loop](/diagrams/en/ccar-next-token-loop.svg)

- The point where the model stops is decided the same way — generation ends when the special token meaning "stop" is picked as the next token.

### Tokens and the Context Window

| Term | Meaning | Example |
|---|---|---|
| Token | The smallest unit of text the model handles. Sometimes smaller than a word, sometimes a group of several characters | A single word may be split into several tokens rather than being one token |
| Context window | The upper limit on the number of tokens the model can see at once in a single request | Input that exceeds the window is never even passed to the model |

- The system message, conversation history, tool definitions, and even the response being written **all fit inside the same window**.
- When the window fills up, old content has to be deleted or summarized — this topic is covered in depth in Block D5 (context management).

### Why the Same Question Can Get Different Answers — Sampling

- The model doesn't "fix" a single next token; it outputs a **probability distribution**. After "Today's weather is," several tokens such as "sunny," "cloudy," and "rainy" each have a different probability.
- Which token is actually chosen is **sampled** from this distribution. You can configure it to always pick the highest-probability token, or mix in a bit of randomness.
- This is why model output has **non-determinism** — even if you send the same input twice, if one token differs, everything after it can change.

### Hallucination: A Plausible Wrong Answer

> ⚠️ **Trap**: Hallucination is not the model honestly saying "I don't know." It refers to cases where the sentence form and tone are as natural as a correct answer but the content is factually wrong. A **confident-sounding wrong answer** is more dangerous than an unsure-sounding one.

- The model is only trained to pick "what is plausible as the next token," and has no built-in mechanism for verifying facts.
- It shows up as made-up paper titles, wrong dates, or API function names that don't exist.
- It can't be eliminated completely, but there are ways to reduce it — supplying source documents alongside the prompt, instructing "if you don't know, say you don't know," requiring citations, and so on. This topic returns in Blocks D3 and D5.

### What the Model Can't Do

| Limitation | Reason | How to compensate |
|---|---|---|
| Doesn't know recent information | It wasn't trained on events after its training data cutoff | Put search results or up-to-date documents into the input |
| Can't act on its own | The model only generates text. Running files and calling APIs is done by machinery outside the model | Use tool use to set up a separate "executing side" |
| Calculation isn't always accurate | Even number calculation may be handled as next-token prediction | Delegate to tools such as a calculator or code execution |

- The idea of "filling in what the model can't do with tools" is the starting point of the later blocks (tool use, MCP, agents).

## The Claude Model Families and How to Choose

### Four Axes That Separate Models

| Axis | Meaning | Effect on the choice |
|---|---|---|
| Size/performance | How well it handles harder reasoning and long instructions | Matters more the more a task needs difficult judgment |
| Speed (latency) | Time until the response comes back | For real-time chat or bulk processing, speed can outrank cost |
| Cost | Billing per input/output token | The higher the call volume of a service, the more even small differences add up |
| Available features | Whether a model supports features such as extended thinking or specific tools, which differ by model | Narrows the choice to models that support the features you need |

- The four axes trade off against each other. There is no model that is the biggest, the fastest, and the cheapest all at once.
- An approach common in practice is "start with the highest-performing model, then switch to a lighter, cheaper one if possible."

### Model IDs, Aliases, and Versions

- The **model ID** you put in a request is a string that points to a specific family, generation, and version. Even in the same family, a different version can behave differently.
- While a service is in production, it is safer to **pin a specific version** — a reference that automatically follows "latest," like an alias, risks changing behavior without notice.
- Models are not offered forever. Providers announce in advance that a certain model will be **deprecated** from a certain point in time.

![An alias follows the latest version and its behavior changes without notice, while a pinned version is compared on the same evaluation set and then switched deliberately before the deprecation deadline.](/diagrams/en/ccar-f-w1-d2-model-version-pin.svg)

### Reflecting Deprecation in Operations

| Step | What to do |
|---|---|
| 1. Check the notice | Confirm the models and dates scheduled for deprecation in the official announcement |
| 2. Assess impact | Find every service, batch job, and test that uses that model ID |
| 3. Plan the switch | Switch to the replacement model, and after switching, recheck quality with the same evaluation set |
| 4. Schedule it | Put it on the operations calendar so the switch is finished before the deadline |

- Within Foundations, this procedure connects directly to F12 (evaluation and regression) — only by comparing before and after a model change on the same evaluation set can you avoid situations where "quality quietly drops."

### Criteria for Choosing a Model by Task Characteristics

| Task characteristics | Where the choice leans |
|---|---|
| Complex multi-step reasoning, interpreting ambiguous instructions | Toward a higher-performance model |
| Bulk simple classification/extraction where response speed matters | Toward a lighter, faster model |
| A service with very high call volume where costs accumulate | A light model, routing only the cases that need it to a heavier model |
| Tasks where accuracy rises only after a long reasoning process | A model that supports reasoning aids such as extended thinking |

- You don't have to use just one model per task either — **routing**, where easy requests go to a light model and only hard requests go to a heavy one, is covered in more depth in Professional (the MPC domain).

## Four Ways to Use Claude

### The Four Paths at a Glance

| Path | What it is | Main users | Suitable situations |
|---|---|---|---|
| App (web/mobile) | A chat interface where people talk directly | End users | One-off tasks where you ask a question and get an answer right away |
| API (Messages API) | The basic way to call Claude: send a request, get a response | Developers | When putting Claude calls inside your own service |
| Claude Code | A tool that performs coding work in an agentic way, in a terminal and elsewhere | Developers | Coding tasks that need explore-plan-implement-verify |
| Agent SDK | A tool for building your own agent by configuring the agent loop, sessions, and tool connections yourself | Developers | When embedding a custom agent in your own product |

- The API is the basic unit of "ask once, get one answer." Claude Code and the Agent SDK wrap a **loop** around this, automatically repeating API calls multiple times, using tools, and deciding the next action on their own.
- The four paths are not completely separate — Claude Code, too, is internally an agent running on top of the API.

![Four paths: the app talks to the model directly, Claude Code and the Agent SDK put an agent loop on top of the Messages API, and the cloud-provider path changes the authentication and billing party.](/diagrams/en/ccar-f-w1-d3-four-paths.svg)

### The Path Through a Cloud Provider

- Instead of sending requests directly to Anthropic, there is also a path that calls Claude through the marketplace of a cloud platform you already use (Amazon Bedrock, Google Cloud, etc.).
- On this path, the **authentication method, account and billing party, available regions, and scope of features** can differ from the direct API. Which features are available on which path changes often, so check the official documentation each time.
- At this stage, just remember that "this kind of path exists." **Why** enterprise environments choose this path is covered again in F51 (deployment paths) from the customer's infrastructure perspective.

### A Sense for Choosing a Path by Situation

| Situation | Where the choice leans |
|---|---|
| A person wants to ask a question directly and get an answer right away | App |
| Claude must be called from the backend of a service I built | API |
| I want to automate work that explores, edits, and tests a code repository | Claude Code |
| I want to embed fully custom agent behavior into my product | Agent SDK |
| I already have to operate within a specific cloud platform's contract and governance | Via a cloud provider |

## 📖 Glossary

- **Token** : The smallest unit of text the model handles. Not always identical to a word.
- **Context window** : The upper limit on the number of tokens the model can see at once in a single request.
- **Sampling** : The process of actually picking one token from the next-token probability distribution.
- **Non-determinism** : The property that the output may not be exactly the same every time, even for the same input.
- **Hallucination** : When the model confidently produces content that sounds plausible but is factually wrong.
- **Training data cutoff** : The last point in time of the data the model was trained on. It knows nothing after that.
- **LLM** : A language model trained on large-scale text to predict the next token.
- **Tool use** : A way of handing off to external machinery the things (execution, lookup) the model can't do by generating text alone.
- **Model family** : The name for a group of models that balance size, speed, cost, and performance differently.
- **Model ID** : The identifier that points exactly to which model and version a request uses.
- **Input/output token billing** : A billing method that counts tokens sent and tokens received separately and charges each at a different unit price.
- **Deprecation** : The announcement, and its procedure, that a particular model will stop being offered from a particular point in time.
- **Version pinning** : Specifying a concrete model version for a production service instead of a reference that automatically follows "latest."
- **Routing** : A design that splits requests among different models depending on their difficulty.
- **Messages API** : Claude's basic way of being called: send a request and receive a response.
- **Claude Code** : A tool built to perform coding work in an agentic way, in a terminal and elsewhere.
- **Agent SDK** : A tool for building a custom agent by configuring the agent loop, sessions, and tool connections yourself.
- **Via a cloud marketplace** : A path that calls Claude through another cloud platform instead of requesting directly from Anthropic.
- **Agent loop** : A flow that repeats the cycle of thinking, calling a tool, looking at the result, and judging again.

## 📝 Practice Questions

**Question 1.** Which statement most accurately describes how an LLM generates text?

A) It retrieves one of the pre-stored correct sentences as is  
B) It searches the internet in real time and assembles an answer  
C) It checks conditions one by one following a fixed rule table  
D) It probabilistically predicts the token that comes after the text so far and appends it one token at a time  

**Answer: D**  
Explanation: An LLM builds sentences by repeating the process of computing a next-token probability distribution, sampling one token from it, and appending it. It isn't retrieving stored sentences, searching in real time, or evaluating a rule table.

---

**Question 2.** What is the most appropriate reason the same prompt, sent twice, produced slightly different responses?

A) The next token is sampled from a probability distribution, so there is non-determinism  
B) The model misunderstood the request  
C) The context window was full  
D) A hallucination occurred and caused an error  

**Answer: A**  
Explanation: The model outputs the next token not as a single fixed value but as a probability distribution, and samples one from it. This process creates non-determinism, so the output can differ even for the same input. It is not a misunderstanding or an error.

---

**Question 3.** Which of the following is the best example of a hallucination?

A) The model honestly answered, "I don't know this information"  
B) The model answered by naturally inventing the title of a nonexistent paper as if it were real  
C) The request was rejected because it exceeded the context window  
D) The model responded in a format different from the one the user requested  

**Answer: B**  
Explanation: A hallucination is producing content that differs from the facts in plausible, confident sentences. Honestly admitting what it doesn't know is not a hallucination but desirable behavior, and a rejected request or a format error is a different kind of problem.

---

**Question 4.** What is the most appropriate way to compensate for what the model cannot do on its own?

A) Enlarge the context window to reduce hallucinations  
B) Change the sampling method to eliminate non-determinism  
C) Hand off to tools the things that text generation alone can't do, such as running files or looking up external data  
D) Write a longer prompt to persuade the model  

**Answer: C**  
Explanation: The model only generates text and cannot execute anything. Handing work that requires execution to machinery outside the model through tool use is the correct way to compensate. Writing a longer prompt or enlarging the context window does not solve this limitation itself.

---

**Question 5.** Which grouping best captures the four axes to consider when choosing a model?

A) Length of the model name, release year, popularity, reputation  
B) Server location, data center power, cooling method, network speed  
C) Size/performance, speed, cost, available features  
D) Character count, language, color, font  

**Answer: C**  
Explanation: Model selection is a trade-off across four axes: size/performance, speed (latency), cost, and available features. The other options have nothing to do with model selection criteria.

---

**Question 6.** What is the safest way to handle model versions in a service running in production?

A) Use only a reference that automatically follows the "latest" model  
B) Pin a specific model version and change it deliberately only when switching  
C) Randomly pick an arbitrary model for each request  
D) Ignore the concept of versions, since the results are always the same  

**Answer: B**  
Explanation: A reference that automatically follows "latest" risks changing behavior without notice. For a production service, it is safer to pin a specific version and, when a switch is needed, change it deliberately after evaluation.

---

**Question 7.** When choosing a model for a simple classification task with a very high call volume, which choice does it lean toward first?

A) Always use the largest, highest-performing model  
B) First consider a light model that is fast and low in cost  
C) Model choice has nothing to do with the task, so use any model  
D) Only a model with an extended thinking feature should be used  

**Answer: B**  
Explanation: When processing simple tasks in bulk, speed and cost become important, so it is reasonable to consider a light model first. A higher-performance model becomes the leaning choice only when complex multi-step reasoning is needed.

---

**Question 8.** What should you do first when you receive a deprecation notice?

A) Find every service, batch job, and test that uses that model ID and assess the scope of impact  
B) Keep using the existing model ID without taking any action  
C) Immediately switch to any model and not check quality  
D) Ignore the notice and respond after the deprecation date has passed  

**Answer: A**  
Explanation: Responding to a deprecation follows a procedure that runs from checking the notice to assessing the impact, planning the switch, and evaluating. Without assessing the scope of impact you can't know where problems will arise, and switching without checking quality risks a silent drop in performance.

---

**Question 9.** Which path is the most basic one when you want to call Claude from inside a backend service you built, and process the response?

A) The console screen of a cloud marketplace  
B) The official blog  
C) The app (web/mobile)  
D) The Messages API  

**Answer: D**  
Explanation: The basic way to send a request and process the response from within your own service's code is the Messages API. The app is a chat interface that people use directly, and a console screen or a blog is not a calling path.

---

**Question 10.** Which is the most appropriate thing Claude Code and the Agent SDK have in common?

A) Both are chat apps used by people  
B) Both are higher-level tools that wrap an agent loop repeating API calls  
C) Both can be used only through a cloud provider  
D) Both can be used only for coding work and nothing else  

**Answer: B**  
Explanation: Claude Code and the Agent SDK have in common that they are higher-level tools wrapping an agent loop that automatically repeats the basic API call many times, uses tools, and decides the next action. Neither necessarily has to go through a cloud provider.

---

**Question 11.** When an organization that must operate within a specific cloud platform's contract and governance framework wants to use Claude, which path is worth considering alongside the others?

A) Consider the path through the cloud marketplace as well  
B) Any of the four paths is fine  
C) The Agent SDK cannot be used in a cloud environment at all  
D) It must use only the app  

**Answer: A**  
Explanation: If authentication, billing, and governance are already tied to a specific cloud platform, calling Claude through that platform's marketplace can help align the authentication and billing party. This choice depends on the situation and is not irrelevant.
