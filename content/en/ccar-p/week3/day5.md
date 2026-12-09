# Day 5 - Choosing the Delivery Route: Direct API vs. Cloud Providers

## 📌 Key Takeaways

- What F03 and F51 touched at the level of "these routes exist" is deepened in this day into a **procedure for choosing to match enterprise requirements**.
- The Anthropic direct API and going through a cloud provider (for example, a cloud marketplace) differ in **authentication, region, and billing party**, and these differences connect directly to the organization's non-functional requirements (see P01).
- Differences in feature availability by route **change often** - so instead of having you memorize a fixed comparison table, this day sets up a **procedure** to re-check each time.
- The basis for the choice must always be written in connection with the requirements (regulations, region, existing billing arrangements), so that you can later explain "why this route was chosen."

## Axes of Difference Between the Two Routes

- Look again, from the enterprise perspective, at the "direct API vs. via a cloud provider" distinction covered in F51. Below are the **kinds of differences that do not change**, and you check the specific feature list in the official documentation each time.

| Axis of difference | What to check |
|---|---|
| Authentication | Which credential system is used (does it integrate with the cloud account the organization already uses?) |
| Region and data residency | In which region are requests processed, and does it match the organization's data residency requirements? |
| Billing party | Do you pay Anthropic directly, or does it go into the cloud provider's existing billing arrangement? |
| Feature availability | Do the latest features arrive on both routes at the same time, or is there a delay (look again at the time you check)? |

![The direct API route and the via-cloud-provider route each lead to a different authentication, region, and billing arrangement](/diagrams/en/ccar-p-w3-provider-routes.svg)

> ⚠️ **Trap**: Flat claims such as "going through a cloud provider always gets new features more slowly" or "the direct API is always cheaper" may differ from one point in time to another. Do not assert information you heard in the past without a checking procedure.

## Checking Procedure (Instead of Memorizing a Table)

- Each time you choose a route, follow this order.
  1. Check whether the organization already has a cloud account and billing arrangement in use - if so, going through the cloud provider can reduce integration cost.
  2. Settle the data residency and regulatory requirements (the non-functional requirements from P01) first - these requirements often decide the route choice.
  3. Check **at that point in time in the official documentation** whether the needed features (the latest model, a specific API feature) are available on both routes.
  4. Leave the result of the choice and the date checked in the design document - when you review it next time, "as of when it was chosen" must be visible.
- This procedure raises F51's "level of knowing it exists" to "the level of actually choosing to match requirements and leaving the basis."

## Connecting the Basis for the Choice to Requirements

- Route choice is not a standalone decision; it is the outcome of the non-functional requirements collected in P01.

| Organization situation | Effect on route choice |
|---|---|
| There is a regulation that data must not leave a specific region | Only routes that satisfy that requirement remain as candidates |
| It already has a company-wide contract and billing arrangement with a particular cloud provider | Going through the cloud provider may be advantageous for integrating billing and governance |
| Using the very latest features first is important | Put the feature availability time lag at priority in the checking procedure |

## 🧪 Hands-on

- Write one page of system prompt version control rules for a hypothetical organization (your own setup) - including **where it is stored, who approves changes, and when regression evaluation runs**.
- Pick one representative request from the same organization and build a **context budget table** - split into a table which spans are the fixed part (cacheable) and which are the variable part.
- Neither deliverable needs an account, an API key, or an installation. The exercise ends with writing a document and a table.

## 📖 Glossary

- **Delivery route** : The way you access Claude - the Anthropic direct API, via a cloud provider, and so on.
- **Data residency** : In which region requests are physically processed and stored.
- **Billing party** : Who you actually pay (Anthropic or the cloud provider).
- **Feature availability time lag** : The phenomenon where the same feature is not offered on several routes at the same time but arrives with a time difference.

## 📝 Practice Questions

**Question 1.** When choosing a delivery route (direct API vs. via a cloud provider), what must be settled first?

A) The route recommended by the latest trending tech blog  
B) The organization's non-functional requirements, such as data residency and regulations  
C) Unconditionally choosing the route the developer is most familiar with  
D) Both routes are always identical, so pick either  

**Answer: B**  
Explanation: Route choice is directly determined by non-functional requirements such as data residency and regulations. Settling these requirements first lets you narrow the candidate routes.

---

**Question 2.** What is the correct way to reflect differences in feature availability by route in a design document?

A) Pin a feature list researched once permanently and never re-check it  
B) Check in the official documentation at the time of choice, and leave the basis for the choice together with the date checked  
C) Feature availability is not important, so do not consider it at all  
D) Assume the features of the two routes are always identical  

**Answer: B**  
Explanation: Differences in feature availability change often, so recording the date checked and the basis together at the time of choice leaves a reference point for later review.

---

**Question 3.** When an organization already has a company-wide contract and billing arrangement with a particular cloud provider, what should be considered in the route choice?

A) This situation has nothing to do with route choice  
B) Going through the cloud provider may be advantageous for integrating billing and governance  
C) You must use the direct API  
D) Choose only the cheapest route, regardless of the existing contract  

**Answer: B**  
Explanation: If an existing billing and governance arrangement exists, going through the cloud provider may be advantageous in integration cost and management. This is a factor to judge comprehensively together with other requirements such as data residency.
