# Day 3 - SDK Hosting, the Customer Support Capstone, and Model Selection

## 📌 Key Takeaways

**Agent SDK Hosting and Turning It into a Service**

- To run an agent as a **service** rather than a demo, you must design "who runs the agent."
- Each request needs an **isolated execution environment** so that one user's work does not mix with another user's data and resources.
- Store the session (conversation history and state) separately from the execution environment, so the conversation continues even when the environment disappears.
- Choosing hosting is a trade-off between "running servers yourself" and "using a managed service" - you exchange operational burden for control.
- Today we make concrete the "hosting" block of the block diagram you drew yesterday (P05).

**Integrated Scenario: Designing Customer Support Automation (SOL Capstone)**

- Today introduces no new concepts. It is an integrated exercise that ties what you have learned so far into one flow: **requirements → architecture → controls → operations**.
- Classify requirements with the five-area map (Day 1-1), and choose the fitting architecture from workflow and multi-agent patterns (P46, P47).
- Every architecture choice must be written together with its **alternatives and trade-offs** (the P48 method), so that why you picked that structure can be traced.
- Controls (permissions, approvals, cost caps) and operations (monitoring, incident response) belong **in the same document from the start**, not as a back-end afterthought of the design.
- The whole design must end in a **testable form** - turn assumptions into numbers and criteria (same method as P05).

**Model Selection and Cost Trade-offs**

- A model family is a trade-off across three axes: quality, latency, and cost - you cannot maximize all three at once.
- **Model routing**: tasks differ in difficulty and importance, so send easy tasks to a lighter model to lower overall cost.
- Pricing bills input tokens and output tokens separately, and with **caching and batch processing** the actual cost can come in below list price.
- Specific prices and model names change often - these notes cover **decision criteria**, and you should always check exact figures in the official pricing and model documentation (write down the date you checked).
- On the last day of this week (P32), we continue from this model choice to "how do you manage it when versions change."

## Agent SDK Hosting and Turning It into a Service

### Why You Need an Isolated Execution Environment

![Each request runs in its own isolated execution environment, and the environments share a session store to carry state forward](/diagrams/en/ccar-p-w2-hosting-session.svg)

- An agent can use tools that run code or handle files. If requests from several users are handled in the same execution environment, one user's work could reach another user's files and memory.
- Giving each request (or each user) its own independent execution environment in a **sandbox container** blocks this risk.
- The environment can be thrown away when the request ends. If you move state into a separate store instead of keeping it only inside the environment, you can create and destroy environments freely.

### Session Storage Structure

- Keep conversation history and task progress state in a **session store**, not in the execution environment.
- With this separation:

| Without separation | With separation |
|---|---|
| The conversation breaks when the environment restarts | Even if the environment changes, the conversation resumes from the store |
| Several sessions risk mixing in one environment | Each session gets its own independent storage space |
| Scaling (handling more requests) is tied to environment size | Keep environments light and grow only the store |

> ⚠️ **Trap**: "Can't we just keep session state in the execution environment's memory?" works in small tests. But when you scale to several environments (parallel requests), or when an environment dies and comes back up, the state disappears. Once you reach production, the separation becomes necessary.

### Trade-offs of Hosting Options

| Option | Control | Operational burden | Fits when |
|---|---|---|---|
| Run your own servers or containers | High - you decide the execution environment, network, and deployment entirely | High - the team handles patching, scaling, and incident response | You already have an internal infrastructure standard and need fine-grained control |
| Managed hosting (the platform handles execution and scaling for you) | Low - you configure within the range the platform allows | Low - the platform handles scaling and patching | You must turn it into a service quickly and lack staff to operate infrastructure |

- Whichever you choose, the **isolation and session-separation principles apply equally**. The choice only differs in "who operates that isolation."

## Integrated Scenario: Designing Customer Support Automation (SOL Capstone)

### The Four Stages of an Integrated Design

| Stage | What you do | Days referenced |
|---|---|---|
| 1. Requirements | Classify functional and non-functional requirements with the five-area map, and collect stakeholder questions | Day 1 (P01) |
| 2. Architecture | Split steps and decision points, then choose among a single call, a workflow, or an agent. Add a multi-agent pattern if needed | P46, P47 |
| 3. Controls | Set permission and approval points, the human-intervention path on failure, and cost caps | See Foundations F39 and F42 |
| 4. Operations | Set monitoring metrics, the incident-response path, and the hosting and session structure | P11 (a day before today) |

- If you write the four stages in order in one document, later you can trace "why this structure was chosen" back to the requirements, not just the architecture stage.

![Four pages - requirements, architecture, controls, and operations - link into one document, and the reason for an architecture choice is traced back to the requirements](/diagrams/en/ccar-p-w2-d3-design-doc-trace.svg)

### Applying the Four Stages to a Scenario

**Situation**: A company builds a system that automatically receives customer inquiries (refunds, shipping, technical support), gives a first answer, and hands the case to a human agent if it is not resolved. About 2,000 inquiries come in per day.

**Constraints**:
1. Inquiries about payments and refunds **must be approved by a human agent** before a refund is actually executed - the automation must not confirm a payment by itself.
2. Under the contract, customer data must not leave a specific region.
3. The average time to a response must be within 10 seconds - if it is too slow, customers leave.
4. A monthly budget is set, so even if inquiries grow, the per-request cost must not exceed the budget cap.
5. The operations team must be able to check afterward "why the automatic response answered that way."

| Stage | Application to this scenario | Which constraints it satisfies |
|---|---|---|
| Requirements | Functional: inquiry classification, first response, handoff to an agent. Non-functional: region restriction, response time, cost cap, traceability | States constraints 2-5 as non-functional requirements |
| Architecture | Classification is a single call, the first response is a workflow (search → response generation), and refund approval is split out as a human-intervention point | Constraint 1 (payments need human approval) |
| Controls | An agent-approval gate right before a refund is executed, and confirming a deployment location that meets the region restriction | Constraints 1 and 2 |
| Operations | Keep the classification basis and search results in the request-response log for after-the-fact tracing, and monitor per-request cost with an alert near the cap | Constraints 4 and 5 |

> ⚠️ **Trap**: If you use "responses must be fast" (constraint 3) as the reason to automate past the refund approval step, you break constraint 1. The speed constraint applies to the **first response**; for actions that are hard to reverse, such as confirming a payment, the approval path takes priority over speed. When constraints seem to conflict, set priority by "which constraint prevents the outcome that is harder to undo."

## Model Selection and Cost Trade-offs

### The Quality, Latency, and Cost Trade-off

| Axis | What happens when you raise it | What it typically trades against |
|---|---|---|
| Quality | Handles more complex reasoning and judgment more accurately | Usually latency grows and cost rises |
| Latency | Responses get faster | Using a smaller or faster model may lower quality |
| Cost | Lowering it makes it easier to scale up operations | Switching to a smaller model may lower quality on complex tasks |

- Using "the single best model" for every task is not always the right strategy. Choosing a model that fits the task difficulty gives better quality for the overall cost.

### Lowering Cost with Model Routing

![A router structure that sends easy tasks to a lighter model and hard tasks to a larger model](/diagrams/en/ccar-p-w2-model-routing.svg)

- If you send every request to the largest model, quality is stable but cost grows unnecessarily.
- A router first judges the difficulty and importance of the task, and sends simple work such as classification and extraction to a lighter model, and complex reasoning or hard-to-reverse judgments (payment approval, etc.) to a larger model.
- Things to consider when setting routing criteria:

| Criterion | Question |
|---|---|
| Task complexity | Does it need step-by-step reasoning, or is simple pattern matching enough? |
| Cost of failure | If it is wrong, is it easy or hard to undo (payments, legal judgments, etc.)? |
| Response speed requirement | Does the user expect an immediate response, or can it be handled in a batch? |

> ⚠️ **Trap**: If you set routing criteria by "price only," you can make the mistake of sending a hard-to-reverse judgment (for example, refund approval) to a lighter model to save cost. Tasks with a high cost of failure must take priority over price in the routing criteria.

### How Pricing Is Calculated: Input, Output, Cache, Batch

- Pricing usually bills **input tokens** and **output tokens** separately - if you send a long context fresh every time, input cost piles up.
- With **prompt caching** (covered in Day 2-7), you can reduce the reprocessing cost of the repeated fixed parts (system prompt, tool definitions).
- **Batch processing** lowers the unit price by grouping work that does not need a real-time response (such as overnight bulk classification).
- Check the exact per-token price, cache discount rate, and batch discount rate in the official pricing documentation - the figures change, so do not hard-code them in your notes.

### Model Selection Procedure (remember the procedure, not the numbers)

1. Split the work by type (classification, generation, complex reasoning, etc.).
2. Set the required quality level and cost of failure for each type.
3. Check the official model overview and pricing documentation, and pick candidate models that fit each type (record the date you checked).
4. Test with representative cases and measure quality, latency, and cost.
5. Check whether caching or batching can lower the cost further.

## 📖 Glossary

- **Hosting layer** : The layer that receives user requests and assigns and manages agent execution environments.
- **Isolated execution environment** : An execution space that starts up independently for each request (or user). One request's work does not affect other requests.
- **Sandbox container** : A representative way to implement isolation. An execution space that runs only within limited permissions and resources.
- **Session store** : Storage that keeps conversation history and task state separate from the execution environment.
- **Managed hosting** : A hosting approach in which the platform handles scaling, patching, and incident response for the execution environment.
- **Integrated design flow** : A design method that weaves requirements → architecture → controls → operations into one document in order. It lets you trace back to earlier stages, not just look at the later ones.
- **Approval gate** : A point that forces human approval right before an action that is hard to reverse (payment, deletion, etc.).
- **Per-request cost** : The average cost of handling one request. Manage it so that this value does not exceed the cap even when inquiry volume grows.
- **Model routing** : A design that distributes requests to different model families according to task difficulty and importance.
- **Input tokens / output tokens** : The text sent to the model (input) and the text the model generates (output). They are counted separately as billing units.
- **Batch processing** : A method that lowers the unit price by grouping and processing requests that do not need a real-time response.
- **Cost of failure** : The cost or difficulty of undoing the result when the model's judgment is wrong. Hard-to-reverse work, such as payments and legal judgments, has a high cost of failure.

## 📝 Practice Questions

**Question 1.** When running an agent as a service, what is the most essential reason to give each request an isolated execution environment?

A) To prevent one user's work from mixing with another user's data and resources  
B) Because it lets you write shorter code  
C) So that you do not need a session store at all  
D) To always make response speed faster  

**Answer: A**  
Explanation: The core purpose of an isolated execution environment is to stop the work of several requests or users from reaching each other's data and resources. It is not directly related to speed gains or code length.

---

**Question 2.** Which is the most appropriate reason to keep session state in a separate store instead of the execution environment?

A) Because it lets you lower the security of the execution environment  
B) Because a session is used only once anyway, so there is no need to store it  
C) Because the store is always faster  
D) Because the conversation and state can be resumed even when the execution environment changes or disappears  

**Answer: D**  
Explanation: Execution environments can start up fresh for each request and disappear. If state lives in a separate store, the conversation and task state do not break even when the environment changes.

---

**Question 3.** Which most accurately describes the difference between running your own servers and managed hosting?

A) The two differ only in performance, and the operational burden is the same  
B) Managed hosting can be used only for small demos  
C) Running your own gives high control and a heavy operational burden, while managed gives up some control and lowers the operational burden  
D) Managed hosting does not need to apply the isolation and session-separation principles  

**Answer: C**  
Explanation: Running your own allows fine-grained control, but the team must handle patching, scaling, and incident response, so the operational burden is large. Managed hosting hands that burden to the platform, but the scope of control narrows to the limits the platform sets. The isolation and session-separation principles are equally needed whichever you choose.

---

**Question 4.** A company builds a system that automatically receives customer inquiries (refunds, shipping, technical support), gives a first answer, and hands the case to a human agent if it is not resolved. About 2,000 inquiries come in per day.

Constraints:
1. Inquiries about payments and refunds must be approved by a human agent before a refund is actually executed.
2. Under the contract, customer data must not leave a specific region.
3. The average time to a response must be within 10 seconds.
4. A monthly budget is set, so the per-request cost must not exceed the cap.
5. The operations team must be able to check the basis of automatic responses afterward.

Which design best satisfies all five constraints?

A) Bundle everything from classification to refund execution into one automated flow and put speed first  
B) Automate classification and the first response, place an agent-approval gate right before a refund is executed, deploy in a location that meets the region restriction, keep the classification basis in the response log, and monitor per-request cost  
C) Hand every inquiry to a human agent and use automation only for logging  
D) Cap the daily volume so the cost cap is not exceeded, and do not respond to inquiries beyond it  

**Answer: B**  
Explanation: A breaks constraint 1 (human approval before a refund). C gives up the requirement of an automatic first response itself, so it does not achieve the purpose of constraint 3 (response time). D leaves inquiries unanswered, which fails the service requirement. Only B reflects all five constraints (approval gate, region restriction, response speed, cost monitoring, traceability).

---

**Question 5.** What is the most common problem with a design that sends every request only to the largest, most expensive model?

A) Response quality always gets worse  
B) Cost grows unnecessarily even for simple tasks  
C) The model cannot respond at all  
D) Caching cannot be used at all  

**Answer: B**  
Explanation: A large model gives stable quality, but simple tasks cost the same. Routing that splits work to models matched to task difficulty gives better quality for the overall cost.

---

**Question 6.** Which is the most appropriate reason not to consider price alone when setting model routing criteria?

A) If a hard-to-reverse judgment (such as payment approval) is sent to a lighter model to save cost, the cost of failure can grow  
B) A lower-priced model is always slower, too  
C) Price changes often anyway, so it cannot be used as a criterion  
D) Routing has nothing to do with cost  

**Answer: A**  
Explanation: For tasks with a high cost of failure (hard-to-reverse judgments), quality and reliability must take priority over price. Routing by price alone risks leaving an important judgment to a lighter model.

---

**Question 7.** Which situation is best suited to batch processing?

A) A job that classifies thousands of inquiries accumulated overnight all at once  
B) A real-time chatbot where users type a question and must get an answer immediately  
C) Work that needs immediate human confirmation, such as payment approval  
D) Real-time translation where even a one-second delay is unacceptable  

**Answer: A**  
Explanation: Batch processing lowers the unit price by grouping work that does not need a real-time response. It is not suited to real-time work that needs an immediate response.
