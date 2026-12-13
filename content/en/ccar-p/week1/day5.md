# Day 5 - Extended Thinking, the Design Capstone, and Delivery Routes

## 📌 Key Takeaways

**Deciding When to Apply Extended Thinking and Structured Output**

- Extended thinking, structured output, and tool use are not competing features; they are **features that meet different needs** - when needs overlap, combine them.
- There are three decision criteria: **accuracy** (is complex reasoning needed?), **format guarantee** (must the output always have a set structure?), and **latency** (how much do extra thinking and verification add to latency?).
- Base the on and off criteria on cost and latency impact - not "accuracy goes up a little, so always turn it on," but "is this task worth the extra cost and latency?"
- When combining features (for example, extended thinking + structured output), have a procedure for checking in the official documentation each time what constraints they place on each other - whether a combination is possible can change.
- This day lifts the concepts learned in F09 (Make it think) and F10 (Structured output) up into decision criteria for "when to turn them on."

**Scenario Capstone: Model, Prompt, and Context Design**

- This is the capstone day for this week (the MPC domain) - you judge **model selection (P03), version management (P32), prompt assets (P51), context and caching (P52), and feature selection (P53)** together in one scenario.
- What both real work and the exam demand is not "do you know the individual features" but the ability to pick out **which design satisfies everything when several constraints apply at once**.
- A design always writes down **the basis for the choice + the documents to check** - "we chose this combination" alone is not a testable design.
- The practice question below is a scenario where four constraints (latency, cost, accuracy, scale) apply at once. Only one of the options satisfies all four constraints.

**Choosing the Delivery Route: Direct API vs. Cloud Providers**

- What F03 and F51 touched at the level of "these routes exist" is deepened in this day into a **procedure for choosing to match enterprise requirements**.
- The Anthropic direct API and going through a cloud provider (for example, a cloud marketplace) differ in **authentication, region, and billing party**, and these differences connect directly to the organization's non-functional requirements (see P01).
- Differences in feature availability by route **change often** - so instead of having you memorize a fixed comparison table, this day sets up a **procedure** to re-check each time.
- The basis for the choice must always be written in connection with the requirements (regulations, region, existing billing arrangements), so that you can later explain "why this route was chosen."

## Deciding When to Apply Extended Thinking and Structured Output

### Roles of the Three Features

| Feature | Need it meets | Price paid |
|---|---|---|
| Extended thinking | Accuracy on tasks that need complex multi-step reasoning | Cost and latency grow by the tokens and time spent thinking |
| Structured output | A set format that a downstream system can parse directly | The format is guaranteed, but the accuracy of the content itself must be verified separately (see F10) |
| Tool use | Tasks that need information the model does not know or need execution | Latency grows with every tool round trip, and results depend on the quality of the tool design |

> ⚠️ **Trap**: It is easy to mistake "the format is guaranteed" for "the content is accurate." Structured output only makes the output follow the schema; whether the values inside the schema are right must be checked separately (the "format guarantee vs. content guarantee" distinction in F10).

### Feature Selection Flow by Need

- Put the task in front of you and ask in the order below.

| Question | If the answer is "yes" |
|---|---|
| Does it take several steps of reasoning to reach the answer? | Consider extended thinking |
| Must the result go straight into another system? | Use structured output (schema constraints) |
| Does it need up-to-date or internal information the model does not know, or actual execution? | Use tool use |
| Is the answer "yes" to several of the questions above? | Combine the features - but check the combination constraints in the documentation |

- Conversely, if all three questions are close to "no," a basic call with no extra features is likely enough. Turning on a feature always comes with a cost and latency price.

![Extended thinking, structured output, and tool use as switches turned on only when the answer to each question is "yes," showing what you gain and the price together](/diagrams/en/ccar-p-w3-d3-feature-switches.svg)

### Turning On and Off Based on Cost and Latency

- If you leave extended thinking on by default just because "accuracy goes up," even simple tasks pay unnecessary thinking costs.
- Questions to include in the decision:
  - Have there actually been cases on this task that were often wrong without extra thinking and verification (an evidence-based decision, checked with the F12 evaluation set)?
  - Is it an asynchronous task that tolerates added latency, or a synchronous task the user is waiting on right away?
  - As cost rises, does the cost of failure (rework from wrong answers, loss of trust) fall by as much?

### Treat Combination Constraints as a Procedure of Checking the Documentation

- The combination rules to follow when using extended thinking, structured output, and tool use together (for example, constraints in a particular combination) can change as the features evolve.
- In the design document, do not state the specific constraints as fixed facts; write down the following.
  1. The list of features you plan to combine.
  2. Right before implementation, check the current constraints of that combination in the official documentation.
  3. Record the date checked and who checked.

## Scenario Capstone: Model, Prompt, and Context Design

### Integrated Design Checklist

- When writing a real design document, organize it by filling in the five boxes below (this practice question is verified with the same frame).

| Box | What to fill in |
|---|---|
| Model selection | The family that fits the quality, latency, and cost requirements, and whether to route (separating easy and hard requests) |
| Prompt composition | How far to share fixed instructions and examples, and what is subject to version control |
| Feature selection | Which of extended thinking, structured output, and tool use this task needs, and the conditions for turning them on |
| Context and caching | Placement of fixed and variable parts, and the choice among compaction, editing, and memory that fits the scale |
| Documents to check | Which documents to use for the parts that change, such as numbers and combination constraints, and when to re-check them |

> ⚠️ **Trap**: If you solve the constraints one at a time, they conflict - turning off all features to save cost breaks the accuracy constraint, and always turning on all features to raise accuracy breaks the cost and latency constraints. You must find a combination that satisfies the four constraints **at the same time**.

![Turning all features off breaks accuracy, turning all on breaks cost and latency, and only turning them on where needed keeps every gauge normal](/diagrams/en/ccar-p-w3-d4-constraints-gauges.svg)

## Choosing the Delivery Route: Direct API vs. Cloud Providers

### Axes of Difference Between the Two Routes

- Look again, from the enterprise perspective, at the "direct API vs. via a cloud provider" distinction covered in F51. Below are the **kinds of differences that do not change**, and you check the specific feature list in the official documentation each time.

| Axis of difference | What to check |
|---|---|
| Authentication | Which credential system is used (does it integrate with the cloud account the organization already uses?) |
| Region and data residency | In which region are requests processed, and does it match the organization's data residency requirements? |
| Billing party | Do you pay Anthropic directly, or does it go into the cloud provider's existing billing arrangement? |
| Feature availability | Do the latest features arrive on both routes at the same time, or is there a delay (look again at the time you check)? |

![The direct API route and the via-cloud-provider route each lead to a different authentication, region, and billing arrangement](/diagrams/en/ccar-p-w3-provider-routes.svg)

> ⚠️ **Trap**: Flat claims such as "going through a cloud provider always gets new features more slowly" or "the direct API is always cheaper" may differ from one point in time to another. Do not assert information you heard in the past without a checking procedure.

### Checking Procedure (Instead of Memorizing a Table)

- Each time you choose a route, follow this order.
  1. Check whether the organization already has a cloud account and billing arrangement in use - if so, going through the cloud provider can reduce integration cost.
  2. Settle the data residency and regulatory requirements (the non-functional requirements from P01) first - these requirements often decide the route choice.
  3. Check **at that point in time in the official documentation** whether the needed features (the latest model, a specific API feature) are available on both routes.
  4. Leave the result of the choice and the date checked in the design document - when you review it next time, "as of when it was chosen" must be visible.
- This procedure raises F51's "level of knowing it exists" to "the level of actually choosing to match requirements and leaving the basis."

### Connecting the Basis for the Choice to Requirements

- Route choice is not a standalone decision; it is the outcome of the non-functional requirements collected in P01.

| Organization situation | Effect on route choice |
|---|---|
| There is a regulation that data must not leave a specific region | Only routes that satisfy that requirement remain as candidates |
| It already has a company-wide contract and billing arrangement with a particular cloud provider | Going through the cloud provider may be advantageous for integrating billing and governance |
| Using the very latest features first is important | Put the feature availability time lag at priority in the checking procedure |

### 🧪 Hands-on

- Write one page of system prompt version control rules for a hypothetical organization (your own setup) - including **where it is stored, who approves changes, and when regression evaluation runs**.
- Pick one representative request from the same organization and build a **context budget table** - split into a table which spans are the fixed part (cacheable) and which are the variable part.
- Neither deliverable needs an account, an API key, or an installation. The exercise ends with writing a document and a table.

## 📖 Glossary

- **Format guarantee** : A guarantee that the output follows the set schema structure. It is separate from the accuracy of the content itself.
- **Content guarantee** : A guarantee that the values and facts in the output are actually correct. Do not confuse it with a format guarantee.
- **Thinking budget** : The upper limit of tokens and time allocated to extended thinking.
- **Combination constraint** : A restriction to follow when using several features (extended thinking, structured output, tool use, etc.) together.
- **Evidence-based decision** : A method of turning features on and off after checking with real data such as an evaluation set, not "it seems like it would."
- **Integrated design** : The work of weaving model, prompt, feature, and context choices into one consistent design that satisfies several constraints at once.
- **Simultaneous constraint satisfaction** : A state where each choice in the design conflicts not only with no individual constraint but also with no other constraint.
- **Basis for the choice** : A sentence explaining why that combination was chosen and which constraints it is meant to satisfy.
- **Delivery route** : The way you access Claude - the Anthropic direct API, via a cloud provider, and so on.
- **Data residency** : In which region requests are physically processed and stored.
- **Billing party** : Who you actually pay (Anthropic or the cloud provider).
- **Feature availability time lag** : The phenomenon where the same feature is not offered on several routes at the same time but arrives with a time difference.

## 📝 Practice Questions

**Question 1.** Which is the most accurate description of what the structured output feature guarantees?

A) It lets you fetch up-to-date information without a tool call  
B) It automatically skips the extra thinking process to reduce latency  
C) It guarantees that every fact in the output is accurate  
D) It guarantees that the output follows the set schema structure, and the accuracy of the content itself must be verified separately  

**Answer: D**  
Explanation: Structured output is a format (schema) guarantee feature. The accuracy of the content needs separate verification, and mistaking this for a "content guarantee" is a common error.

---

**Question 2.** Which is the most evidence-based way to decide whether to turn on extended thinking?

A) It has no effect on latency, so consider only cost  
B) Turn it on by default for every task, since leaving it always on can never hurt  
C) Never turn it on unless the user asks  
D) Use an evaluation set to confirm whether there were actually cases often wrong without extra thinking, and turn it on after comparing against the cost and latency price  

**Answer: D**  
Explanation: Extended thinking comes with a cost and latency price, so it is appropriate to confirm the actual need with evidence such as an evaluation set and decide by comparing against that price. Turning it always on or always off has no basis.

---

**Question 3.** What is the correct way to handle the combination constraints of using extended thinking, structured output, and tool use together?

A) Check the current constraints in the official documentation right before implementation, and record the date checked and who checked  
B) Pin the constraints you checked once as permanent fixed values in the design document  
C) Combination constraints do not change, so checking only at the start is enough  
D) Always avoid using combinations and use only one feature at a time  

**Answer: A**  
Explanation: Feature combination constraints can change, so you need a procedure of checking in the official documentation right before implementation and recording the date and person. Pinning them as fixed values or skipping the check leads you to design on stale assumptions.

---

**Question 4.** An insurance company is building an internal agent that helps handle customer inquiries. In the pilot, there are on average 2,000 consultation sessions per day, with an average of 18 turns per session, and during the Monday morning peak, traffic is 3 times the usual. When quoting insurance policy clauses, a downstream system automatically verifies the clause number and clause text.

All four of the following constraints must be satisfied.
1. The synchronous response the user waits on must keep perceived latency low.
2. The average cost per session must not increase significantly compared with the pilot.
3. Policy clause quotations must be returned in set fields (clause number, clause text) so that the downstream system can verify them automatically.
4. The cache hit rate must not drop even during the peak (reuse of shared instructions and tool definitions must hold up even when concurrent sessions surge).

Which of the following is a design that satisfies all four constraints? (Choose 1)

A) Use only the cheapest model, always turn on extended thinking for every request, and do not use caching  
B) Place the shared instructions and tool definitions (such as a policy lookup tool) at the front of the prompt as a fixed cache prefix, apply a structured output schema to clause quotations, turn on extended thinking selectively only for the few cases that need complex multi-step judgment, and put each session's conversation history (the variable part) at the back and compact it periodically when it grows long  
C) Turn on extended thinking and structured output by default for every request, and exclude the cache hit rate from consideration  
D) To save cost, accept clause quotations as free text and extract the fields by regex parsing in the downstream system  

**Answer: B**  
Explanation: B satisfies all four constraints. Placing the shared instructions and tool definitions in the fixed front part lets the cache prefix be reused even during the peak, which satisfies constraint 4, and the reduced latency and cost burden also help constraints 1 and 2. Turning on extended thinking selectively only for a few cases pays the cost and latency price only where accuracy is needed, keeping constraints 1 and 2. Using a structured output schema for clause quotations directly satisfies constraint 3.
A turns on extended thinking for every request and breaks constraints 1 and 2 (latency and cost), and by not using caching it also breaks constraint 4.
C always turns on both features for every request and breaks constraints 1 and 2, and by not considering the cache hit rate it breaks constraint 4.
D accepts clause quotations as free text, which makes the downstream automatic verification unstable and so breaks constraint 3 (regex parsing is not a format guarantee).

---

**Question 5.** When choosing a delivery route (direct API vs. via a cloud provider), what must be settled first?

A) The route recommended by the latest trending tech blog  
B) The organization's non-functional requirements, such as data residency and regulations  
C) Unconditionally choosing the route the developer is most familiar with  
D) Both routes are always identical, so pick either  

**Answer: B**  
Explanation: Route choice is directly determined by non-functional requirements such as data residency and regulations. Settling these requirements first lets you narrow the candidate routes.

---

**Question 6.** What is the correct way to reflect differences in feature availability by route in a design document?

A) Check in the official documentation at the time of choice, and leave the basis for the choice together with the date checked  
B) Assume the features of the two routes are always identical  
C) Feature availability is not important, so do not consider it at all  
D) Pin a feature list researched once permanently and never re-check it  

**Answer: A**  
Explanation: Differences in feature availability change often, so recording the date checked and the basis together at the time of choice leaves a reference point for later review.

---

**Question 7.** When an organization already has a company-wide contract and billing arrangement with a particular cloud provider, what should be considered in the route choice?

A) You must use the direct API  
B) Choose only the cheapest route, regardless of the existing contract  
C) This situation has nothing to do with route choice  
D) Going through the cloud provider may be advantageous for integrating billing and governance  

**Answer: D**  
Explanation: If an existing billing and governance arrangement exists, going through the cloud provider may be advantageous in integration cost and management. This is a factor to judge comprehensively together with other requirements such as data residency.
