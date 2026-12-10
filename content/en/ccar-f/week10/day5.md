# Day 5 - Deployment Paths: Direct API, Cloud Providers, and the Enterprise Front End

## 📌 Key Takeaways

- There is more than one path to access Claude. There is the **Anthropic direct API**, and there is the route **through a cloud provider (AWS, Google Cloud, and so on)**.
- Each path can differ in **authentication method, billing party, region, and the range of features offered**. It is not that one path is "better"; the right path differs depending on the customer's situation.
- Feature differences between paths change often, so instead of memorizing a specific comparison table, this day covers a **procedure to check before choosing**.
- The rationale for choosing a path comes from "the cloud contracts, regions, and regulatory requirements this organization already has". Often the organization's existing environment matters more than which side is technically faster.

## Three Access Paths

![The three paths, the direct API, via AWS, and via Google Cloud, all lead to the same Claude models](/diagrams/en/ccar-f-w10-access-paths.svg)

- In Block D0 (F03), among the "four ways to use Claude", the access path itself was covered only lightly. Here we go deeper into the **perspective of an enterprise choosing a path with the customer's infrastructure in mind**.

| Path | Key point |
|---|---|
| Direct API (Anthropic) | Contract and billing directly with Anthropic. It is often the path where new features open first |
| Via a cloud provider (for example, AWS, Google Cloud) | Use Claude inside the cloud account and billing system you already have. You can use that cloud's regions, IAM, commitment discounts, and so on as they are |

- Whichever path you take, the model's capability itself comes from the same Claude model. What differs is the **account, billing, authentication, region, and feature release timing**.

## Procedure to Check When Choosing a Path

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

## Choose a Path for the Customer's Situation and Write the Reason

- A path-selection paragraph must contain at least these three things to be evaluable.
  - Which path was chosen.
  - Which items of the procedure above were decisive (for example, "they already have an AWS commitment, so items 2 and 4 were decisive").
  - The conditions under which this choice could break (for example, "revisit if the region expands").

## 🧪 Hands-on

- Pick a hypothetical team and write 2 hook rules as a settings draft: one is "auto-format after edits" and the other is "block execution of dangerous commands". Do not apply them for real; write them only as a document.
- Assume how many headless invocations that team makes per day and how many tokens each invocation uses, and write a simple cost-estimate memo as **number of invocations x tokens per turn**. Write the exact unit prices together with the date you checked the official pricing documentation.
- Optional: actually install Claude Code and run a light task yourself. This step is not required, because it needs a subscription or an API key and may cost money.

## 📖 Glossary

- **Direct API** : The path of accessing Claude by entering a contract and billing relationship directly with Anthropic.
- **Via a cloud provider** : The path of accessing Claude inside a cloud account and billing system you already use, such as AWS or Google Cloud.
- **Data residency** : A requirement about which region a request is processed in. It affects the choice of path.
- **Checking procedure** : A method that does not fix figures or feature-support status in a document, but re-checks them each time on the premise that they may change.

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
