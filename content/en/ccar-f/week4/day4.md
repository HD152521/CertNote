# Day 4 - Deployment Paths, Data Residency, and Use-Case Assessment

## 📌 Key Takeaways

**Deployment Paths: Direct API, Cloud Providers, and the Enterprise Front End**

- There is more than one path to access Claude. There is the **Anthropic direct API**, and there is the route **through a cloud provider (AWS, Google Cloud, and so on)**.
- Each path can differ in **authentication method, billing party, region, and the range of features offered**. It is not that one path is "better"; the right path differs depending on the customer's situation.
- Feature differences between paths change often, so instead of memorizing a specific comparison table, this day covers a **procedure to check before choosing**.
- The rationale for choosing a path comes from "the cloud contracts, regions, and regulatory requirements this organization already has". Often the organization's existing environment matters more than which side is technically faster.

**Data Residency, Retention, and the Proxy/Gateway Pattern**

- **Data residency** means "in which region are requests and responses processed and stored?" **Retention** means "how long does that data remain on the service provider's side, and is it used to train models?" For a customer these are two entirely different questions.
- For both questions, **open the official explanation on the spot and check it** — region and retention policies can vary by contract and plan, and figures memorized here go stale quickly.
- Enterprises put a **proxy/gateway** in front of Claude for security and operational reasons: it centralizes authentication, logging, and policy so multiple teams don't each reimplement them.
- A gateway is not free — **latency increases, compatibility with new features lags, and the gateway itself becomes a point of failure.**
- This day does not interpret laws or regulations. It only covers "which questions to ask the customer" — the answers come from contract and legal review.

**Use-Case Fit Assessment and Success Criteria**

- This day has two layers. **(1) The parts backed by official documentation** (evaluation principles, the "start with the simplest setup" principle, official use-case guides) and **(2) the screening procedure itself** (what to ask, in what order). For (2), no officially published methodology from Anthropic was found.
- Read (2) as **a summary of general adoption practice**. Keep this distinction in mind as you read the rest.
- The purpose of fit screening is to ask first "does this task need an LLM at all?" — classify it into one of four: a single call, a workflow, an agent, or **no LLM needed at all**.
- Write **success criteria** as measurable metrics with thresholds. Not "it gets better" but "the error rate drops below 5%."
- State the **unacceptable failures** (non-goals) alongside the success criteria — what you will never allow is as much a part of the design as what you aim to achieve.

## Deployment Paths: Direct API, Cloud Providers, and the Enterprise Front End

### Three Access Paths

![The three paths, the direct API, via AWS, and via Google Cloud, all lead to the same Claude models](/diagrams/en/ccar-f-w10-access-paths.svg)

- In Block D0 (F03), among the "four ways to use Claude", the access path itself was covered only lightly. Here we go deeper into the **perspective of an enterprise choosing a path with the customer's infrastructure in mind**.

| Path | Key point |
|---|---|
| Direct API (Anthropic) | Contract and billing directly with Anthropic. It is often the path where new features open first |
| Via a cloud provider (for example, AWS, Google Cloud) | Use Claude inside the cloud account and billing system you already have. You can use that cloud's regions, IAM, commitment discounts, and so on as they are |

- Whichever path you take, the model's capability itself comes from the same Claude model. What differs is the **account, billing, authentication, region, and feature release timing**.

### Procedure to Check When Choosing a Path

- A concrete table such as "path A supports feature X, path B does not" cannot keep up with the speed at which the documentation changes. Instead, check in this order each time.

| Order | What to check | Why check it |
|---|---|---|
| 1 | Is there a place where this organization already has a contract and billing relationship? | Using an existing contract avoids going through a new contract and procurement process |
| 2 | Is that path served in the required region? | It ties directly to data residency and latency requirements |
| 3 | Are the features you want to use (for example, the latest model, a particular tool) offered on that path at the same time? | The release timing of new features can differ by path |
| 4 | Does the authentication and permission system mesh with existing internal systems (IAM, etc.)? | It reduces the burden of running a separate authentication system |
| 5 | Record the date you checked | All four of the above can change over time |

- The key to this procedure is to treat it not as "check once and done" but as a repeated procedure that you go through again whenever an **event that could change the path** occurs (a new contract, a region expansion, a feature release).

> ⚠️ **Trap**: It is a mistake to embed "the feature-support table you see in the documentation now" into a design document and keep trusting it months later. Feature differences between paths change, so in the design document write the "checking procedure" and the "date last checked" instead of a table.

### Choose a Path for the Customer's Situation and Write the Reason

- A path-selection paragraph must contain at least these three things to be evaluable.
  - Which path was chosen.
  - Which items of the procedure above were decisive (for example, "they already have an AWS commitment, so items 2 and 4 were decisive").
  - The conditions under which this choice could break (for example, "revisit if the region expands").

### 🧪 Hands-on

- Pick a hypothetical team and write 2 hook rules as a settings draft: one is "auto-format after edits" and the other is "block execution of dangerous commands". Do not apply them for real; write them only as a document.
- Assume how many headless invocations that team makes per day and how many tokens each invocation uses, and write a simple cost-estimate memo as **number of invocations x tokens per turn**. Write the exact unit prices together with the date you checked the official pricing documentation.
- Optional: actually install Claude Code and run a light task yourself. This step is not required, because it needs a subscription or an API key and may cost money.

## Data Residency, Retention, and the Proxy/Gateway Pattern

### Data Residency: "Where Is It Processed?"

- What a customer usually asks is "will my data stay inside a specific country or region?" To answer, **open the official data residency documentation on the spot** and confirm the currently supported regions and the scope of application (whole account, or specific plans only).
- Things to check at the same time.
  - Whether the residency guarantee applies **only to requests and responses, or also to logs and metrics**.
  - For customers using multi-region deployments, whether **the residency guarantee is the same in every region**.
  - Whether residency terms change when going through a cloud marketplace (the access path covered in an earlier block).

> ⚠️ **Trap**: The idea that "it's encrypted, so residency doesn't matter" is wrong. Residency is about **where the data is processed**; encryption is about **who can read that data**. They answer different questions.

### Retention: "Does It Remain, and Is It Used for Training?"

| Question to check | Why it matters |
|---|---|
| How long are requests and responses retained on the service provider's side? | A long retention period affects audit and deletion requests |
| Is that data used for model training, and does this differ by plan? | Enterprise customers usually demand a guarantee that it is not used for training |
| Is there separate retention for trust and safety monitoring? | It may exist independently of the general retention policy |
| Can the customer shorten the retention period or request deletion on their own? | Whether it is possible, and the procedure, must be confirmed in advance so it can be reflected in the contract |

- Answer this table from the **official API data retention documentation**. Citing documents with different dates is not acceptable, so note the date you checked in your memo.

### Proxy/Gateway: A Pattern for Central Control

![Compares a path where clients call Claude directly with a path through a gateway that centrally controls authentication, logging, and policy](/diagrams/en/ccar-f-w11-gateway-pattern.svg)

- As an enterprise grows, instead of each team implementing authentication, logging, and request policy separately, it wants to handle them in **a single front layer**. That is the motivation for the proxy/gateway pattern.
- Roles a gateway typically takes on.
  - **Central authentication**: manage per-user and per-service keys in one place.
  - **Logging and auditing**: who requested what and when is collected in one place.
  - **Policy enforcement**: rules such as rate limits and allowed-model restrictions are applied in one place.
- This concept is a general architecture pattern, and this day **does not cover specific product names or configuration steps** — only "why use one, and what do you gain and lose."

### The Burden a Gateway Adds

| Burden | Details |
|---|---|
| Latency | Requests pass through one more hop, so round-trip time increases |
| Feature compatibility | Even when a new feature (for example, a new model or a new API parameter) is released, it can't be used until the gateway is updated to support it — if support lags, you can't use the new feature |
| Single point of failure | If the gateway goes down, every team behind it goes down at the same time |

- So whether to add a gateway is a matter of weighing "security and governance gains" against "latency, compatibility, and failure-point costs." If only one small team uses it, the cost can outweigh the benefit of a gateway.

## Use-Case Fit Assessment and Success Criteria

### Fit Screening: The Part with Official Grounding

- The principle from the previous block (D1) applies as is: **"start with the simplest setup, and add complexity only when needed."** When looking at a task for fit, first ask "is the simplest form enough?"
- The basic principles of evaluation (evals) — defining success criteria measurably and building a test set from representative and edge cases — apply on this day as well. Fit screening ultimately comes down to "can this task be made into something evaluable?"
- The official use-case guides can serve as a reference signal for which patterns are used in which business areas. But don't copy the guide's examples as they are; rework the questions to fit your own organization's tasks.

### Fit Screening Procedure (General Practice — No Official Source)

> This procedure itself is not in official materials; it is a summary of general adoption practice. Rather than memorizing the method, focus on "why ask in this order."

| Order | Question to ask | Classification result |
|---|---|---|
| 1 | Are both input and output clearly defined, and is there only one step? | A single call is enough |
| 2 | Are there multiple steps, but can the order and branching be fixed in advance? | Workflow |
| 3 | Is it hard to fix the number and order of steps in advance, and does judgment vary by situation? | Agent |
| 4 | Can it be solved well enough by exact calculation or deterministic rules alone? | No LLM needed at all |

- The classification in this table is the workflow-versus-agent distinction from the D1 (agent architecture) block, rewritten for the purpose of "fit screening." There is no new official grounding.

![A diagram showing a task being classified into one of four — single call, workflow, agent, or no LLM needed — with success criteria and non-goals written alongside.](/diagrams/en/ccar-f-w11-d2-fit-screening.svg)

### Writing Success Criteria and Non-Goals

- Write success criteria as numbers. Instead of "accuracy goes up," write "support-ticket classification accuracy of 90% or higher."
- Write non-goals (unacceptable failures) side by side in the same document.

| Success criteria (example) | Non-goals (example) |
|---|---|
| Response time within 3 seconds | Must not show the user a wrong payment amount |
| Classification accuracy of 90% or higher | Must not expose sensitive information in a response as is |

> ⚠️ **Trap**: If you write only success criteria and not non-goals, you may mistake "high accuracy but occasionally a critical error" for success. Always write the two together.

## 📖 Glossary

- **Direct API** : The path of accessing Claude by entering a contract and billing relationship directly with Anthropic.
- **Via a cloud provider** : The path of accessing Claude inside a cloud account and billing system you already use, such as AWS or Google Cloud.
- **Data residency** : A requirement about which region a request is processed in. It affects the choice of path.
- **Checking procedure** : A method that does not fix figures or feature-support status in a document, but re-checks them each time on the premise that they may change.
- **Data retention** : the concept of how long data remains on the service provider's side and for what purposes (training, monitoring, and so on) it is used.
- **Proxy/gateway pattern** : an architecture pattern that gathers requests from multiple teams into a single front layer and handles authentication, logging, and policy centrally.
- **Single point of failure** : a structural weakness where, if that point stops, the entire system stops with it.
- **Fit screening** : the process of deciding whether a candidate task suits an LLM (single call, workflow, agent) or needs no LLM at all.
- **Success criteria** : the standard for "this is good enough to count as success," written as measurable metrics and thresholds.
- **Non-goals** : a pre-stated list of failures that are never allowed. They pair with the success criteria.

## 📝 Practice Questions

**Question 1.** Which best describes the approach this day recommends for handling feature differences between paths?

A) Feature differences never change, so checking once is enough  
B) Feature differences are not a consideration, and any path can be chosen  
C) Because feature support can change, keep the items and procedure to check in the document and re-check each time a decision is needed  
D) Fix the feature-support table you checked now into the design document and never look at it again  

**Answer: C**  
Explanation: Feature differences between paths change often. So instead of memorizing a specific table or fixing it in a document, the recommended approach is to keep the items to check (region, feature release timing, and so on) and the procedure, and re-check whenever a decision is needed.

---

**Question 2.** When an organization that already has an enterprise-wide contract with AWS and uses an internal IAM system chooses a path for adopting Claude, which item of the procedure should it check first?

A) The language of the text the model generates  
B) The location of the office coffee machine  
C) The model's token generation speed  
D) Whether that path meshes with the existing contract and authentication system (AWS contract, IAM)  

**Answer: D**  
Explanation: In path selection, whether the path meshes with the contract and authentication system the organization already has often weighs more than technical superiority. If an AWS contract and IAM already exist, the benefits of using that path (steps 1 and 4) can be decisive.

---

**Question 3.** Which best describes the model's own capability (answer quality and so on) when comparing the direct API and routes via a cloud provider?

A) The model's fundamental capability differs depending on the path  
B) Only the direct API uses the real model, and the others return mock responses  
C) Whichever path you take, it comes from the same Claude model. What differs is the account, billing, authentication, region, and feature release timing  
D) Going via a cloud provider is always slower  

**Answer: C**  
Explanation: Even when the path differs, the model itself is the same Claude model. What the choice of path changes are operational elements such as the account and billing party, authentication method, region, and the timing at which features open.

---

**Question 4.** For the requirement "my data must not be processed outside a specific country," what should you check first?

A) Nothing needs checking — assume every region is the same  
B) Check the length of the encryption key  
C) Open the official data residency documentation and check the currently supported regions and the scope of application  
D) Only check whether the data is encrypted  

**Answer: C**  
Explanation: Data residency is a question of "where is it processed," and encryption is a separate question of "who can read it." You must check the supported regions and scope of application (whole account / specific plans) on the spot in the official residency documentation.

---

**Question 5.** What is the most direct motivation for an enterprise to put a gateway in front of Claude?

A) To increase single points of failure  
B) To raise model performance further  
C) To reduce latency  
D) To centrally control authentication, logging, and policy in one place instead of having multiple teams reimplement them  

**Answer: D**  
Explanation: The core motivation for a gateway is centralizing security and operations. Latency actually increases, and a single point of failure is not the purpose of adding a gateway but a burden you must accept.

---

**Question 6.** Which of the following is the LEAST appropriate description of a burden that comes with adding a gateway?

A) Requests pass through one more hop, increasing latency  
B) Even when a new feature is released, you may not be able to use it until the gateway supports it  
C) If the gateway goes down, every team behind it may go down at the same time  
D) Data residency requirements disappear automatically  

**Answer: D**  
Explanation: A gateway adds the burdens of latency, feature compatibility, and a single point of failure. Data residency is not something that is solved or removed by adding a gateway; it is a separate matter that must be checked independently.

---

**Question 7.** Which is the most accurate description of the fit-screening "procedure" itself on this day?

A) It is an entirely new theory, unrelated to any other official concept  
B) It is a procedure taken verbatim from the actual exam  
C) It is the standard procedure Anthropic published in official documentation  
D) It is a summary of general adoption practice, with no official source  

**Answer: D**  
Explanation: For the specific question order and procedure of fit screening, no official primary source from Anthropic was found. The only parts with official grounding are the "start with the simplest setup" principle and the basic principles of evaluation; the screening procedure itself is presented as general adoption practice.

---

**Question 8.** What must be written alongside success criteria?

A) Unacceptable failures (non-goals)  
B) Nothing else is needed  
C) A competitor's success criteria  
D) The author's job title  

**Answer: A**  
Explanation: If you write only success criteria, you can miss the state where "the metrics improved but critical failures are tolerated." The design is complete only when non-goals are written next to the success criteria.

---

**Question 9.** How should a task with clear input and output and only one step be classified?

A) A single call is enough  
B) It can only be done with a workflow  
C) It must be built as a multi-agent structure  
D) Conclude that no LLM is needed at all  

**Answer: A**  
Explanation: When input and output are clear and there is only one step, a single call is enough. Using a more complex structure (workflow or agent) violates the "start with the simplest setup" principle.
