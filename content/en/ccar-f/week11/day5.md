# Day 5 - Scenario Synthesis: Writing a Customer Recommendation

## 📌 Key Takeaways

- This is the day to gather the four pieces covered this week (F52~F55) — deployment path and data residency, fit assessment, pilot and baseline, and open risks — into **a single recommendation document**.
- The recommendation has four sections: **fit assessment → success criteria → path and rationale → open risks**.
- Remember that for F53~F55 this week, the methodology parts were presented **as general practice, without an official source** — when writing the recommendation, the honest way is to mark "this part is based on general practice" separately.
- Attach a **supporting document** to each claim in the recommendation. Mark a claim with no grounding as "needs verification" and don't assert it.
- A recommendation doesn't end as a "report" — at the end, turn it into **an evaluable question** (how will you later check whether this recommendation was right?).

## The Four Sections of a Recommendation

![Four sections — fit assessment, success criteria, path and rationale, and open risks — connect in order to form a single recommendation](/diagrams/en/ccar-f-w11-recommendation-structure.svg)

| Section | Where it came from this week | Note when writing |
|---|---|---|
| Fit assessment | F53 (use-case fit) | State that the screening procedure is general practice |
| Success criteria | F53 (success criteria and non-goals) | Write them as numbers and include non-goals |
| Path and rationale | F51 (deployment path), F52 (data residency, gateway) | Write data residency and retention together with the date you checked the official documentation on the spot |
| Open risks | F55 (open risks and controls) | Pair each risk with a control. State that it is an input for security review to pick up |

- The pilot and baseline (F54) are not a section of the recommendation itself, but they enter as one paragraph inside the "path and rationale" or "success criteria" section: "we will establish the pre-adoption baseline this way."

## Practicing with a Hypothetical Customer Scenario

- Pick one hypothetical customer (of your own invention) and write a draft recommendation using the template below.

| Item | What to fill in |
|---|---|
| Task | What they want to do (for example, first-pass triage of support inquiries) |
| Fit | Which one applies — single call / workflow / agent / no LLM needed — and what is the basis |
| Success criteria and non-goals | Criteria written as numbers, and the failures that will never be allowed |
| Path and rationale | The deployment path, and the results of checking data residency and retention (including the date checked) |
| Open risks | The applicable items among permissions, sandbox, injection, and cost, with their controls |

> ⚠️ **Trap**: Even if you write each of the four sections well, if the sections **contradict** one another the whole recommendation collapses. For example, if you wrote "data must not leave the country" (as a requirement), you must not recommend, in the "path and rationale" section, a deployment path with no residency guarantee. After filling in all sections, read through once more to check there are no conflicting parts.

## 🧪 Hands-on

- Pick one hypothetical customer (written by yourself). Do not use a real company name or data.
- Fill in the five items of the "Practicing with a Hypothetical Customer Scenario" table above on **a single sheet (about one A4 page)**.
- At the end, check once more that the four sections — fit, success criteria, path and rationale, and open risks — do not contradict one another.
- No account or API key is needed. This is a hands-on exercise that ends with writing a document.

## 📖 Glossary

- **Recommendation** : a document presented to the customer that gathers the fit assessment, success criteria, path and rationale, and open risks into one.
- **Supporting document** : the official document, checked on the spot, that backs each claim in the recommendation.
- **Needs-verification mark** : a mark attached to a claim for which no grounding was found, showing that it was not asserted.

## 📝 Practice Questions

**Question 1.** A financial customer with strict data residency requirements is considering adopting Claude for support-inquiry triage. Currently people handle 2,000 cases a month at 6 minutes each. Constraints: (1) Requests and responses must not be processed outside a specific country. (2) The security team is concerned about prompt injection risk when the agent reads external web search results. What is the investigation you should do **first** in order to write the "path and rationale" section of the recommendation?

A) Open the official data residency documentation and check whether that country is among the supported regions and the scope of application (whole account / per plan)  
B) Decide the gateway product name first and sign a contract  
C) Skip the prompt injection risk and don't cover it in this recommendation  
D) Start the pilot first without setting success criteria  

**Answer: A**  
Explanation: Constraint (1) (no processing outside the country) is the core question for the "path and rationale" section. Checking the supported regions and scope of application in the official data residency documentation comes first. Signing a gateway contract first (B) cannot come before checking the residency requirement, prompt injection (C) is an item that must be covered in the "open risks" section, and starting a pilot without success criteria (D) makes it impossible to prove an effect without a baseline.
