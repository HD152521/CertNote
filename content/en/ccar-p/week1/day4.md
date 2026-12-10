# Day 4 - Comparing Alternatives and the Trade-off Matrix

## 📌 Key Takeaways

- Once architecture alternatives are narrowed to two or three, you must compare them side by side on the same axes (quality, latency, cost, operational burden, risk) so that you choose on evidence rather than "feel."
- The matrix method below is a **general decision-analysis technique**, not a procedure Anthropic officially presents — what matters is not the method itself but "did you compare on the same axes?"
- For **model performance and price figures used in the comparison, use only values checked in the official documentation at the time**, and don't estimate figures that aren't in the documentation.
- Leave the weights and the rationale for the choice in the document, so that when the premises change later you can trace "why we chose this back then."
- At the end of the matrix, also write **signals that mean "look again if an assumption breaks"** — in real incidents, a common cause is that the assumptions changed and nobody revisited the decision.

## Choosing the Comparison Axes

| Axis | What it looks at |
|---|---|
| Quality | How well the alternative meets the required accuracy and consistency |
| Latency | The time the user perceives waiting |
| Cost | Expected cost per request and per month |
| Operational burden | The human time spent on maintenance and monitoring |
| Risk | The blast radius when it fails, and how hard it is to undo |

- The axes connect directly to the non-functional requirements gathered at the requirements stage (Day 1). You can only set these axes properly if you gathered the non-functional requirements first.
- Assign a **weight** to each axis. If you treat all axes equally, it becomes a plain average rather than a "weighing."

## Comparing with a Matrix

| Alternative | Quality | Latency | Cost | Operational burden | Risk | Overall judgment |
|---|---|---|---|---|---|---|
| Alternative A — single model, fixed workflow | Moderate | Low (fast) | Low | Low | Low | Suitable when the required scope is narrow |
| Alternative B — model routing (lighter model for easy requests, heavier model for hard ones) | High | Medium | Medium | Medium (routing rules must be managed) | Medium (risk of routing misjudgment) | Suitable when request difficulty varies widely |
| Alternative C — multi-agent exploration | Highest | High (slow) | High | High | High (coordination failure possible) | Only when the exploration scope is wide and quality is the top priority |

- This table uses example values. In a real comparison, put **measured values or values confirmed in official documentation** in each cell. Don't stop at relative comparisons like "high/low"; where possible, write numbers (response time in seconds, cost per request in dollars).

![A matrix comparing three alternatives side by side as bars on the axes of quality, latency, cost, operational burden, and risk, with a weight for each axis](/diagrams/en/ccar-p-w1-d4-tradeoff-matrix.svg)

> ⚠️ **Trap**: Don't automatically pick the alternative with the highest quality. If the requirements stressed that "fast response matters more" and you pick the top-quality alternative, your non-functional requirements and your choice conflict. The weights on the axes come from the requirements.

## Model and Price Figures: From Documentation, With the Date Stamped

- Open the official model overview documentation on the spot to confirm the model-family comparison (quality, latency, and cost characteristics), and the official pricing documentation to confirm price figures.
- When you write figures into the matrix, always write the **date you checked** alongside — these values change frequently, so for someone looking at the same document a few months later, without "as of when" the values can't be trusted.
- Also leave a one-line note under the matrix that using caching or batch processing can change the actual cost (the detailed design is covered in the MPC domain).

## Assumption List and Re-review Signals

- Under the matrix, write **the conditions under which this comparison breaks**. For example: "If request volume exceeds 10,000 a day, Alternative B's cost advantage disappears," or "If model X is deprecated, Alternative A must be re-evaluated."
- Write re-review signals as **conditions**, not dates. "Re-review when this condition occurs" is actually followed better than a schedule such as "re-review every six months."

## 📖 Glossary

- **Trade-off matrix** : a table that places several alternatives side by side on the same comparison axes for judgment. It is a general decision-analysis technique, not an official methodology.
- **Comparison axis** : a criterion for evaluating alternatives (quality, latency, cost, operational burden, risk, and so on).
- **Weight** : a value that expresses how important each comparison axis is and feeds into the overall judgment.
- **Assumption list** : a list that explicitly writes out the premises under which the comparison result holds.
- **Re-review signal** : a concrete condition that tells you the comparison must be reopened when an assumption breaks.

## 📝 Practice Questions

**Question 1.** What matters most when comparing architecture alternatives with a trade-off matrix?

A) The matrix is an official Anthropic procedure, so just follow it as is  
B) Always give every comparison axis the same weight  
C) Always pick the alternative with the highest quality  
D) Compare the alternatives side by side using the axes and weights that come from the requirements, and leave the rationale  

**Answer: D**  
Explanation: The core of the matrix is to compare alternatives on the same criteria, using axes and weights that come from the requirements, and to leave the rationale. If you set all axes equal it becomes a simple average rather than a weighing, and looking only at quality can conflict with other non-functional requirements. The method itself is a general analysis technique, not an official procedure.

---

**Question 2.** What must be written alongside model performance and price figures when you put them in the matrix?

A) Competitor prices  
B) Nothing needs to be written  
C) The author's name  
D) The date checked  

**Answer: D**  
Explanation: Model performance and price figures change often, so writing the date checked lets you know later as of when the value holds.

---

**Question 3.** Why should you not automatically select the alternative that scored highest on the quality axis?

A) Because if the requirements placed more importance on another non-functional requirement (for example, latency), it can conflict with the weights  
B) Because a high-quality alternative always has the lowest cost as well  
C) Because quality is a value that cannot be measured  
D) Because the quality axis should not be included in the matrix  

**Answer: A**  
Explanation: The comparison axes have weights, and if the requirements placed more importance on latency or cost, the top-quality alternative may not fit the overall requirements. The overall judgment must reflect the weights.

---

**Question 4.** What is the better way to design a "re-review signal"?

A) Set it as a concrete condition such as "if request volume exceeds 10,000 a day"  
B) Leave it to people to remember all the conditions  
C) Set only a fixed schedule such as "re-review every six months"  
D) Re-review signals aren't needed  

**Answer: A**  
Explanation: Schedule-based re-reviews often aren't actually followed. Setting the signal as a concrete condition such as "re-review when this condition occurs" works better in practice.
