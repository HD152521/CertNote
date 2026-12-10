# Day 1 - Data Residency, Retention, and the Proxy/Gateway Pattern

## 📌 Key Takeaways

- **Data residency** means "in which region are requests and responses processed and stored?" **Retention** means "how long does that data remain on the service provider's side, and is it used to train models?" For a customer these are two entirely different questions.
- For both questions, **open the official explanation on the spot and check it** — region and retention policies can vary by contract and plan, and figures memorized here go stale quickly.
- Enterprises put a **proxy/gateway** in front of Claude for security and operational reasons: it centralizes authentication, logging, and policy so multiple teams don't each reimplement them.
- A gateway is not free — **latency increases, compatibility with new features lags, and the gateway itself becomes a point of failure.**
- This day does not interpret laws or regulations. It only covers "which questions to ask the customer" — the answers come from contract and legal review.

## Data Residency: "Where Is It Processed?"

- What a customer usually asks is "will my data stay inside a specific country or region?" To answer, **open the official data residency documentation on the spot** and confirm the currently supported regions and the scope of application (whole account, or specific plans only).
- Things to check at the same time.
  - Whether the residency guarantee applies **only to requests and responses, or also to logs and metrics**.
  - For customers using multi-region deployments, whether **the residency guarantee is the same in every region**.
  - Whether residency terms change when going through a cloud marketplace (the access path covered in an earlier block).

> ⚠️ **Trap**: The idea that "it's encrypted, so residency doesn't matter" is wrong. Residency is about **where the data is processed**; encryption is about **who can read that data**. They answer different questions.

## Retention: "Does It Remain, and Is It Used for Training?"

| Question to check | Why it matters |
|---|---|
| How long are requests and responses retained on the service provider's side? | A long retention period affects audit and deletion requests |
| Is that data used for model training, and does this differ by plan? | Enterprise customers usually demand a guarantee that it is not used for training |
| Is there separate retention for trust and safety monitoring? | It may exist independently of the general retention policy |
| Can the customer shorten the retention period or request deletion on their own? | Whether it is possible, and the procedure, must be confirmed in advance so it can be reflected in the contract |

- Answer this table from the **official API data retention documentation**. Citing documents with different dates is not acceptable, so note the date you checked in your memo.

## Proxy/Gateway: A Pattern for Central Control

![Compares a path where clients call Claude directly with a path through a gateway that centrally controls authentication, logging, and policy](/diagrams/en/ccar-f-w11-gateway-pattern.svg)

- As an enterprise grows, instead of each team implementing authentication, logging, and request policy separately, it wants to handle them in **a single front layer**. That is the motivation for the proxy/gateway pattern.
- Roles a gateway typically takes on.
  - **Central authentication**: manage per-user and per-service keys in one place.
  - **Logging and auditing**: who requested what and when is collected in one place.
  - **Policy enforcement**: rules such as rate limits and allowed-model restrictions are applied in one place.
- This concept is a general architecture pattern, and this day **does not cover specific product names or configuration steps** — only "why use one, and what do you gain and lose."

## The Burden a Gateway Adds

| Burden | Details |
|---|---|
| Latency | Requests pass through one more hop, so round-trip time increases |
| Feature compatibility | Even when a new feature (for example, a new model or a new API parameter) is released, it can't be used until the gateway is updated to support it — if support lags, you can't use the new feature |
| Single point of failure | If the gateway goes down, every team behind it goes down at the same time |

- So whether to add a gateway is a matter of weighing "security and governance gains" against "latency, compatibility, and failure-point costs." If only one small team uses it, the cost can outweigh the benefit of a gateway.

## 📖 Glossary

- **Data residency** : the concept of in which region requests and responses are processed and stored.
- **Data retention** : the concept of how long data remains on the service provider's side and for what purposes (training, monitoring, and so on) it is used.
- **Proxy/gateway pattern** : an architecture pattern that gathers requests from multiple teams into a single front layer and handles authentication, logging, and policy centrally.
- **Single point of failure** : a structural weakness where, if that point stops, the entire system stops with it.

## 📝 Practice Questions

**Question 1.** For the requirement "my data must not be processed outside a specific country," what should you check first?

A) Nothing needs checking — assume every region is the same  
B) Check the length of the encryption key  
C) Open the official data residency documentation and check the currently supported regions and the scope of application  
D) Only check whether the data is encrypted  

**Answer: C**  
Explanation: Data residency is a question of "where is it processed," and encryption is a separate question of "who can read it." You must check the supported regions and scope of application (whole account / specific plans) on the spot in the official residency documentation.

---

**Question 2.** What is the most direct motivation for an enterprise to put a gateway in front of Claude?

A) To increase single points of failure  
B) To raise model performance further  
C) To reduce latency  
D) To centrally control authentication, logging, and policy in one place instead of having multiple teams reimplement them  

**Answer: D**  
Explanation: The core motivation for a gateway is centralizing security and operations. Latency actually increases, and a single point of failure is not the purpose of adding a gateway but a burden you must accept.

---

**Question 3.** Which of the following is the LEAST appropriate description of a burden that comes with adding a gateway?

A) Requests pass through one more hop, increasing latency  
B) Even when a new feature is released, you may not be able to use it until the gateway supports it  
C) If the gateway goes down, every team behind it may go down at the same time  
D) Data residency requirements disappear automatically  

**Answer: D**  
Explanation: A gateway adds the burdens of latency, feature compatibility, and a single point of failure. Data residency is not something that is solved or removed by adding a gateway; it is a separate matter that must be checked independently.
