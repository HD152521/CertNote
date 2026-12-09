# Day 3 - Deciding When to Apply Extended Thinking and Structured Output

## 📌 Key Takeaways

- Extended thinking, structured output, and tool use are not competing features; they are **features that meet different needs** - when needs overlap, combine them.
- There are three decision criteria: **accuracy** (is complex reasoning needed?), **format guarantee** (must the output always have a set structure?), and **latency** (how much do extra thinking and verification add to latency?).
- Base the on and off criteria on cost and latency impact - not "accuracy goes up a little, so always turn it on," but "is this task worth the extra cost and latency?"
- When combining features (for example, extended thinking + structured output), have a procedure for checking in the official documentation each time what constraints they place on each other - whether a combination is possible can change.
- This day lifts the concepts learned in F09 (Make it think) and F10 (Structured output) up into decision criteria for "when to turn them on."

## Roles of the Three Features

| Feature | Need it meets | Price paid |
|---|---|---|
| Extended thinking | Accuracy on tasks that need complex multi-step reasoning | Cost and latency grow by the tokens and time spent thinking |
| Structured output | A set format that a downstream system can parse directly | The format is guaranteed, but the accuracy of the content itself must be verified separately (see F10) |
| Tool use | Tasks that need information the model does not know or need execution | Latency grows with every tool round trip, and results depend on the quality of the tool design |

> ⚠️ **Trap**: It is easy to mistake "the format is guaranteed" for "the content is accurate." Structured output only makes the output follow the schema; whether the values inside the schema are right must be checked separately (the "format guarantee vs. content guarantee" distinction in F10).

## Feature Selection Flow by Need

- Put the task in front of you and ask in the order below.

| Question | If the answer is "yes" |
|---|---|
| Does it take several steps of reasoning to reach the answer? | Consider extended thinking |
| Must the result go straight into another system? | Use structured output (schema constraints) |
| Does it need up-to-date or internal information the model does not know, or actual execution? | Use tool use |
| Is the answer "yes" to several of the questions above? | Combine the features - but check the combination constraints in the documentation |

- Conversely, if all three questions are close to "no," a basic call with no extra features is likely enough. Turning on a feature always comes with a cost and latency price.

![Extended thinking, structured output, and tool use as switches turned on only when the answer to each question is "yes," showing what you gain and the price together](/diagrams/en/ccar-p-w3-d3-feature-switches.svg)

## Turning On and Off Based on Cost and Latency

- If you leave extended thinking on by default just because "accuracy goes up," even simple tasks pay unnecessary thinking costs.
- Questions to include in the decision:
  - Have there actually been cases on this task that were often wrong without extra thinking and verification (an evidence-based decision, checked with the F12 evaluation set)?
  - Is it an asynchronous task that tolerates added latency, or a synchronous task the user is waiting on right away?
  - As cost rises, does the cost of failure (rework from wrong answers, loss of trust) fall by as much?

## Treat Combination Constraints as a Procedure of Checking the Documentation

- The combination rules to follow when using extended thinking, structured output, and tool use together (for example, constraints in a particular combination) can change as the features evolve.
- In the design document, do not state the specific constraints as fixed facts; write down the following.
  1. The list of features you plan to combine.
  2. Right before implementation, check the current constraints of that combination in the official documentation.
  3. Record the date checked and who checked.

## 📖 Glossary

- **Format guarantee** : A guarantee that the output follows the set schema structure. It is separate from the accuracy of the content itself.
- **Content guarantee** : A guarantee that the values and facts in the output are actually correct. Do not confuse it with a format guarantee.
- **Thinking budget** : The upper limit of tokens and time allocated to extended thinking.
- **Combination constraint** : A restriction to follow when using several features (extended thinking, structured output, tool use, etc.) together.
- **Evidence-based decision** : A method of turning features on and off after checking with real data such as an evaluation set, not "it seems like it would."

## 📝 Practice Questions

**Question 1.** Which is the most accurate description of what the structured output feature guarantees?

A) It guarantees that every fact in the output is accurate  
B) It guarantees that the output follows the set schema structure, and the accuracy of the content itself must be verified separately  
C) It automatically skips the extra thinking process to reduce latency  
D) It lets you fetch up-to-date information without a tool call  

**Answer: B**  
Explanation: Structured output is a format (schema) guarantee feature. The accuracy of the content needs separate verification, and mistaking this for a "content guarantee" is a common error.

---

**Question 2.** Which is the most evidence-based way to decide whether to turn on extended thinking?

A) Turn it on by default for every task, since leaving it always on can never hurt  
B) Use an evaluation set to confirm whether there were actually cases often wrong without extra thinking, and turn it on after comparing against the cost and latency price  
C) Never turn it on unless the user asks  
D) It has no effect on latency, so consider only cost  

**Answer: B**  
Explanation: Extended thinking comes with a cost and latency price, so it is appropriate to confirm the actual need with evidence such as an evaluation set and decide by comparing against that price. Turning it always on or always off has no basis.

---

**Question 3.** What is the correct way to handle the combination constraints of using extended thinking, structured output, and tool use together?

A) Pin the constraints you checked once as permanent fixed values in the design document  
B) Check the current constraints in the official documentation right before implementation, and record the date checked and who checked  
C) Combination constraints do not change, so checking only at the start is enough  
D) Always avoid using combinations and use only one feature at a time  

**Answer: B**  
Explanation: Feature combination constraints can change, so you need a procedure of checking in the official documentation right before implementation and recording the date and person. Pinning them as fixed values or skipping the check leads you to design on stale assumptions.
