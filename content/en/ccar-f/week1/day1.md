# Day 1 - What Are Generative AI and LLMs?

## 📌 Key Takeaways

- An LLM is a model that probabilistically predicts the **next token** after its input.
- Text is split into **tokens**, and the range of tokens the model can look at in one go is the **context window**.
- The output is chosen by **sampling** from a probability distribution, so the same input may not always produce the same answer.
- **Hallucination** is when the model confidently produces an answer that sounds plausible but is factually wrong.
- The model knows nothing about events after its **training data cutoff**, and it cannot open files or run commands on its own — it can only do so when combined with tools.

## The Model Only Does One Thing: Guess the "Next Token"

- It looks like a back-and-forth conversation, but the model really does one thing — it predicts the token that comes next after the text so far.
- Repeat that prediction one token at a time and sentences, paragraphs, and code get built.

![The process in which input tokens pass through the model, become a probability distribution, and sampling picks the next token, repeating in a loop](/diagrams/en/ccar-next-token-loop.svg)

- The point where the model stops is decided the same way — generation ends when the special token meaning "stop" is picked as the next token.

## Tokens and the Context Window

| Term | Meaning | Example |
|---|---|---|
| Token | The smallest unit of text the model handles. Sometimes smaller than a word, sometimes a group of several characters | A single word may be split into several tokens rather than being one token |
| Context window | The upper limit on the number of tokens the model can see at once in a single request | Input that exceeds the window is never even passed to the model |

- The system message, conversation history, tool definitions, and even the response being written **all fit inside the same window**.
- When the window fills up, old content has to be deleted or summarized — this topic is covered in depth in Block D5 (context management).

## Why the Same Question Can Get Different Answers — Sampling

- The model doesn't "fix" a single next token; it outputs a **probability distribution**. After "Today's weather is," several tokens such as "sunny," "cloudy," and "rainy" each have a different probability.
- Which token is actually chosen is **sampled** from this distribution. You can configure it to always pick the highest-probability token, or mix in a bit of randomness.
- This is why model output has **non-determinism** — even if you send the same input twice, if one token differs, everything after it can change.

## Hallucination: A Plausible Wrong Answer

> ⚠️ **Trap**: Hallucination is not the model honestly saying "I don't know." It refers to cases where the sentence form and tone are as natural as a correct answer but the content is factually wrong. A **confident-sounding wrong answer** is more dangerous than an unsure-sounding one.

- The model is only trained to pick "what is plausible as the next token," and has no built-in mechanism for verifying facts.
- It shows up as made-up paper titles, wrong dates, or API function names that don't exist.
- It can't be eliminated completely, but there are ways to reduce it — supplying source documents alongside the prompt, instructing "if you don't know, say you don't know," requiring citations, and so on. This topic returns in Blocks D3 and D5.

## What the Model Can't Do

| Limitation | Reason | How to compensate |
|---|---|---|
| Doesn't know recent information | It wasn't trained on events after its training data cutoff | Put search results or up-to-date documents into the input |
| Can't act on its own | The model only generates text. Running files and calling APIs is done by machinery outside the model | Use tool use to set up a separate "executing side" |
| Calculation isn't always accurate | Even number calculation may be handled as next-token prediction | Delegate to tools such as a calculator or code execution |

- The idea of "filling in what the model can't do with tools" is the starting point of the later blocks (tool use, MCP, agents).

## 📖 Glossary

- **Token** : The smallest unit of text the model handles. Not always identical to a word.
- **Context window** : The upper limit on the number of tokens the model can see at once in a single request.
- **Sampling** : The process of actually picking one token from the next-token probability distribution.
- **Non-determinism** : The property that the output may not be exactly the same every time, even for the same input.
- **Hallucination** : When the model confidently produces content that sounds plausible but is factually wrong.
- **Training data cutoff** : The last point in time of the data the model was trained on. It knows nothing after that.
- **LLM** : A language model trained on large-scale text to predict the next token.
- **Tool use** : A way of handing off to external machinery the things (execution, lookup) the model can't do by generating text alone.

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
