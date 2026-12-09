# Day 2 - The Claude Model Families and How to Choose

## 📌 Key Takeaways

- Claude is not a single model but is divided into **families**, and each family balances size, speed, cost, and performance differently.
- Even within the same family there are **model IDs** and **versions**, which decide exactly which model a request uses.
- Billing usually counts **input tokens and output tokens separately** — when choosing a model, look at the ratio between the two as well.
- Older models get **deprecation** schedules, so a service in production must put these dates on its calendar.
- The right answer is not to pick "the biggest" model, but to pick **according to the characteristics of the task (accuracy requirements, response speed, cost sensitivity)**.

> ⚠️ **Trap**: This article does not list specific model names, prices, or limit figures. Model families are added and reorganized often and prices change too, so always check the actual values in the official model overview and pricing documents, **writing down the date you checked**. The hands-on below practices that checking procedure.

## Four Axes That Separate Models

| Axis | Meaning | Effect on the choice |
|---|---|---|
| Size/performance | How well it handles harder reasoning and long instructions | Matters more the more a task needs difficult judgment |
| Speed (latency) | Time until the response comes back | For real-time chat or bulk processing, speed can outrank cost |
| Cost | Billing per input/output token | The higher the call volume of a service, the more even small differences add up |
| Available features | Whether a model supports features such as extended thinking or specific tools, which differ by model | Narrows the choice to models that support the features you need |

- The four axes trade off against each other. There is no model that is the biggest, the fastest, and the cheapest all at once.
- An approach common in practice is "start with the highest-performing model, then switch to a lighter, cheaper one if possible."

## Model IDs, Aliases, and Versions

- The **model ID** you put in a request is a string that points to a specific family, generation, and version. Even in the same family, a different version can behave differently.
- While a service is in production, it is safer to **pin a specific version** — a reference that automatically follows "latest," like an alias, risks changing behavior without notice.
- Models are not offered forever. Providers announce in advance that a certain model will be **deprecated** from a certain point in time.

![An alias follows the latest version and its behavior changes without notice, while a pinned version is compared on the same evaluation set and then switched deliberately before the deprecation deadline.](/diagrams/en/ccar-f-w1-d2-model-version-pin.svg)

## Reflecting Deprecation in Operations

| Step | What to do |
|---|---|
| 1. Check the notice | Confirm the models and dates scheduled for deprecation in the official announcement |
| 2. Assess impact | Find every service, batch job, and test that uses that model ID |
| 3. Plan the switch | Switch to the replacement model, and after switching, recheck quality with the same evaluation set |
| 4. Schedule it | Put it on the operations calendar so the switch is finished before the deadline |

- Within Foundations, this procedure connects directly to F12 (evaluation and regression) — only by comparing before and after a model change on the same evaluation set can you avoid situations where "quality quietly drops."

## Criteria for Choosing a Model by Task Characteristics

| Task characteristics | Where the choice leans |
|---|---|
| Complex multi-step reasoning, interpreting ambiguous instructions | Toward a higher-performance model |
| Bulk simple classification/extraction where response speed matters | Toward a lighter, faster model |
| A service with very high call volume where costs accumulate | A light model, routing only the cases that need it to a heavier model |
| Tasks where accuracy rises only after a long reasoning process | A model that supports reasoning aids such as extended thinking |

- You don't have to use just one model per task either — **routing**, where easy requests go to a light model and only hard requests go to a heavy one, is covered in more depth in Professional (the MPC domain).

## 📖 Glossary

- **Model family** : The name for a group of models that balance size, speed, cost, and performance differently.
- **Model ID** : The identifier that points exactly to which model and version a request uses.
- **Input/output token billing** : A billing method that counts tokens sent and tokens received separately and charges each at a different unit price.
- **Deprecation** : The announcement, and its procedure, that a particular model will stop being offered from a particular point in time.
- **Version pinning** : Specifying a concrete model version for a production service instead of a reference that automatically follows "latest."
- **Routing** : A design that splits requests among different models depending on their difficulty.

## 📝 Practice Questions

**Question 1.** Which grouping best captures the four axes to consider when choosing a model?

A) Size/performance, speed, cost, available features  
B) Character count, language, color, font  
C) Server location, data center power, cooling method, network speed  
D) Length of the model name, release year, popularity, reputation  

**Answer: A**  
Explanation: Model selection is a trade-off across four axes: size/performance, speed (latency), cost, and available features. The other options have nothing to do with model selection criteria.

---

**Question 2.** What is the safest way to handle model versions in a service running in production?

A) Use only a reference that automatically follows the "latest" model  
B) Pin a specific model version and change it deliberately only when switching  
C) Randomly pick an arbitrary model for each request  
D) Ignore the concept of versions, since the results are always the same  

**Answer: B**  
Explanation: A reference that automatically follows "latest" risks changing behavior without notice. For a production service, it is safer to pin a specific version and, when a switch is needed, change it deliberately after evaluation.

---

**Question 3.** When choosing a model for a simple classification task with a very high call volume, which choice does it lean toward first?

A) Always use the largest, highest-performing model  
B) First consider a light model that is fast and low in cost  
C) Model choice has nothing to do with the task, so use any model  
D) Only a model with an extended thinking feature should be used  

**Answer: B**  
Explanation: When processing simple tasks in bulk, speed and cost become important, so it is reasonable to consider a light model first. A higher-performance model becomes the leaning choice only when complex multi-step reasoning is needed.

---

**Question 4.** What should you do first when you receive a deprecation notice?

A) Keep using the existing model ID without taking any action  
B) Find every service, batch job, and test that uses that model ID and assess the scope of impact  
C) Ignore the notice and respond after the deprecation date has passed  
D) Immediately switch to any model and not check quality  

**Answer: B**  
Explanation: Responding to a deprecation follows a procedure that runs from checking the notice to assessing the impact, planning the switch, and evaluating. Without assessing the scope of impact you can't know where problems will arise, and switching without checking quality risks a silent drop in performance.
