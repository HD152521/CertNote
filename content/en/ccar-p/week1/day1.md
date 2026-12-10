# Day 1 - The Big Picture of Enterprise Claude Adoption

## 📌 Key Takeaways

- Enterprise adoption is not about picking a single model; it is about designing five areas together: **model, platform, integration, governance, and operations**.
- The prompts, tools, MCP, context, and agent patterns learned in Foundations mostly fall inside the **integration** area.
- Requirements don't end with functional requirements — you must also collect **non-functional requirements such as security, cost, latency, and compliance**, or you'll end up overturning the design later.
- Each stakeholder asks different questions. If you gather the questions of security, finance, business users, and operations all at once, fewer requirements get missed later.
- This week (the SOL domain) makes this map concrete in the order "workflow design (P46) → multi-agent patterns (P47) → comparing alternatives (P48) → long-running architecture (P49)."

## The Five-Area Map

![Five areas — model, platform, integration, governance, and operations — sit side by side, with non-functional requirements running through all of them](/diagrams/en/ccar-p-w1-adoption-map.svg)

| Area | Questions it covers | Where it deepens later |
|---|---|---|
| Model | Which model family do we use, and how do we balance cost, latency, and quality? | MPC domain (model selection and version management) |
| Platform | Which path do we use to access it: direct API, a cloud provider, Claude Code, or the Agent SDK? | INT domain (choosing the delivery path) |
| Integration | How do we combine tools, MCP, context, and agent patterns? | The SOL and INT domains as a whole |
| Governance | How do we guarantee permissions, auditing, safety, and compliance? | GOV domain |
| Operations | How do we handle cost, monitoring, incident response, and building team capability? | DEV and LIFE domains |

- Almost everything Foundations covered was concentrated in the single **integration** cell. Professional fills in the other four cells (the business meaning of model selection, platform choice, governance, and operations), and widens integration again to "the scale of internal systems."

## Collect Non-Functional Requirements First

- If you gather only functional requirements ("what should it do?") and start designing, non-functional requirements pop up late and you end up redoing the architecture.
- Four categories that are often missed, and the problems that arise when they are:

| Non-functional requirement category | Question to check | Common problem when missed |
|---|---|---|
| Security | In which region is data processed, and who has access? | After deployment it conflicts with data residency requirements and the architecture must be redone |
| Cost | Is there a per-request cost cap, and how much does cost spike at peak hours? | The pilot was cheap, but after company-wide rollout the cost far exceeds expectations |
| Latency | How many seconds can the user wait, and is synchronous or asynchronous the right fit? | A long agent loop is placed where a real-time response is needed, and the user experience suffers |
| Compliance | Are there industry- or region-specific regulations, or retention and audit requirements? | In a regulated industry, a compliance review blocks adoption after the fact and delays it |

> ⚠️ **Trap**: The order "see whether the features work first, and leave non-functional requirements for later" works at the pilot stage, but right before company-wide rollout non-functional requirements often break the architecture's assumptions. Collect them together from the start.

## Questions by Stakeholder

- **Security team**: Where does the data go? With what permissions does it use which tools?
- **Finance**: What is the per-request cost structure? If usage grows, does cost grow linearly?
- **Business users**: Does this actually reduce my work? How far can I trust the results?
- **Operations team**: Who fixes it when it breaks? What must be revalidated when the model changes?
- If you gather the four roles' questions all at once during requirements collection, there are fewer reversals mid-design like "but the security team says this isn't allowed."

![Gathering the questions of security, finance, business users and operations in one requirements pass reduces mid-design reversals](/diagrams/en/ccar-p-w1-d1-stakeholder-intake.svg)

## Why Start with This Map

- In both the exam and in practice, you need to be able to first sort out "which domain's judgment is this scenario?" This map is that classification standard.
- The rest of this week (P46~P49) all deals with "what structure do we translate requirements into" inside the **integration** area. Model, governance, and operations deepen in their own domain weeks.

## 📖 Glossary

- **Reference architecture thinking** : an approach of first sketching requirements as a map of "which components are needed." You decide components and the division of responsibility before concrete implementation.
- **Non-functional requirements** : requirements that define "how it must behave" rather than "what it does." Security, cost, latency, and compliance are typical.
- **Stakeholder requirements** : the expectations and concerns that differ by role (security, finance, business, operations).
- **Governance** : the system that guarantees permissions, auditing, safety, and compliance. It is covered in depth later in the GOV domain.
- **Data residency** : the concept of in which region data is physically processed and stored.

## 📝 Practice Questions

**Question 1.** When designing an enterprise Claude adoption, which is the most appropriate scope to address first?

A) Once the integration (tools, MCP) design is done, everything else is resolved automatically  
B) Only compare which model is cheapest  
C) First draw a map that considers model, platform, integration, governance, and operations together  
D) Collect only the business users' requirements and incorporate the other stakeholders later  

**Answer: C**  
Explanation: Enterprise adoption is not the choice of a single model but the joint design of five areas: model, platform, integration, governance, and operations. Finishing integration alone doesn't automatically resolve governance and operations, and stakeholder requirements must also be gathered together from the start.

---

**Question 2.** What is the most common problem when non-functional requirements are not gathered early in requirements collection?

A) After deployment, it may conflict with security, cost, or compliance requirements and the architecture may need to be redesigned  
B) The features don't work at all  
C) The number of stakeholders decreases  
D) Model response speed always gets faster  

**Answer: A**  
Explanation: If non-functional requirements (security, cost, latency, compliance) are discovered late, they may conflict with architectural assumptions already made and require redesign. This is a separate problem from whether the features themselves work.

---

**Question 3.** Of the five areas of enterprise adoption, where do the prompts, tools, MCP, context, and agent patterns covered in Foundations mainly belong?

A) Operations  
B) Model  
C) Governance  
D) Integration  

**Answer: D**  
Explanation: Prompts, tools, MCP, context, and agent patterns are about "how to combine and use them," so they belong to the integration area. Model family selection, governance (permissions, auditing), and operations (cost, monitoring) are covered in separate areas.

---

**Question 4.** Which best pairs the questions the security team and the finance team mainly ask at the requirements stage?

A) Security team — cost structure; finance team — data access permissions  
B) Security team — where data goes and who accesses it; finance team — the per-request cost structure and how cost changes as usage grows  
C) Both ask only about the perceived speed for business users  
D) Security and finance are not roles that ask questions in enterprise adoption  

**Answer: B**  
Explanation: The security team mainly asks about data movement and access permissions, and the finance team about the cost structure and the cost trend as usage scales. Gathering each role's different questions early reduces reversals later.
