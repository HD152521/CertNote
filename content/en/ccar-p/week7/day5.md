# Day 5 - Data Privacy: Retention, Residency, and Use

## 📌 Key Takeaways

- Data residency asks "in which region is it processed and stored", retention asks "how long does it remain", and the usage policy asks "is it used for training" — three different questions.
- For all three questions, quote the official documentation's wording as is and map it to the requirements — legal and regulatory interpretation is not done here.
- Regulatory requirements (for example, an obligation to process within a specific region) must be tied to technical controls (region selection, retention period settings) to avoid the "policy exists but is not implemented" state.
- If Foundations covered data residency and proxy patterns as concepts, here we cover the procedure of checking those requirements concretely and mapping them.

## Distinguishing the Three Questions

| Question | What it refers to | Official documentation area to check |
|---|---|---|
| Data residency | In which region a request is physically processed and stored | Official explanation of data residency |
| API data retention | How long requests and responses remain, and whether deletion can be requested | Official API and data retention documentation |
| Data usage policy | Whether customer data is used for model training | The usage policy section within the official API and data retention documentation |

> ⚠️ **Trap**: It is easy to confuse "data residency" and "retention period" as the same concept. Residency is "where" and retention is "how long" — write the two separately in customer requirements documents as well.

![Data residency (where), retention (how long), and usage policy (is it used for training) are different questions, and the official documentation to check is different too](/diagrams/en/ccar-p-w7-d5-three-privacy-questions.svg)

## Mapping to Requirements

| Customer requirement | What to check | Official documentation basis |
|---|---|---|
| "Data must not leave a specific region" | Is the processing region inside that region? | Official explanation of data residency |
| "Conversation records must be deleted within N days" | The default retention period and whether deletion can be requested | API data retention documentation |
| "Our data must not be used for model training" | The default usage policy and whether opt-out is available | Usage policy section |

- For all three mappings, transcribe "what the official documentation says" as is, and write down as a judgment whether that documentation satisfies the requirement. Do not add interpretation to reach a legal conclusion.

## 🧪 Hands-on

- For one hypothetical agent (your own setup), write a four-column threat model table of **assets, trust boundaries, threats, and controls**.
- **Invent** three prompt injection cases yourself (do not quote real incidents) and link each to the control that would block it.
- This exercise needs only an editor, and no accounts or secret values.

## 📖 Glossary

- **Data residency** : The concept that refers to in which region a request is physically processed and stored.
- **API data retention** : The policy that determines how long requests and responses remain and whether deletion is possible.
- **Data usage policy** : The policy that determines whether customer data is used for model training.
- **Opt-out** : Choosing to be excluded from the default policy.

## 📝 Practice Questions

**Question 1.** What question does "data residency" refer to?

A) How long the data remains  
B) In which region the data is processed and stored  
C) Whether the data is used for training  
D) Who approved the data  

**Answer: B**  
Explanation: Data residency refers to the physical region where processing and storage take place. It is a different question from the retention period or whether it is used for training.

---

**Question 2.** Which official documentation should you consult when checking the customer requirement "conversation records must be deleted within 7 days"?

A) The model overview documentation  
B) The API data retention documentation  
C) The pricing documentation  
D) The Admin API documentation  

**Answer: B**  
Explanation: The retention period and whether deletion can be requested are checked in the API data retention documentation.

---

**Question 3.** What should you not do when handling data privacy requirements?

A) Quote the official documentation's wording as is  
B) Make legal or regulatory interpretations on your own  
C) Map the basis to the requirements  
D) Record the date of verification  

**Answer: B**  
Explanation: This area stops at quoting the official documentation's wording and mapping it to requirements. Legal and regulatory interpretation is not done here.

---

**Question 4.** Which official documentation area should you check for the requirement "our data must not be used for model training"?

A) The data residency explanation  
B) The usage policy section  
C) The Admin API documentation  
D) The workspace management documentation  

**Answer: B**  
Explanation: Whether data is used for training is a question handled in the usage policy section. It is separate from residency, the Admin API, and workspace management.
