# Day 2 - Raising Reliability: Consistency, Hallucination, and Jailbreak Defense

## 📌 Key Takeaways

- Output **consistency** means making the model answer inputs of the same type with the same format and the same judgment criteria every time.
- The standard techniques for reducing **hallucination** are supplying source documents, instructing "if you don't know, say you don't know," and requiring source citations.
- A **jailbreak** is an attempt by the user to swap out instructions and slip past the constraints in the system prompt.
- Reliability is not completed by any single technique. Treat it as a **defense built in layers**.
- No technique is complete, so in the end you measure "did it really go down?" with the test set from Day 1.

## Consistency: Same Criteria for the Same Type

- If inputs of the same kind get a detailed answer one day and a brief one the next, the next step that consumes the output (code or a person) has to handle it differently every time.

| Factor that disturbs consistency | How to correct it |
|---|---|
| Vague instructions lead to a different interpretation each time | Pin down the output format and judgment criteria concretely (see Day 2-1) |
| Only "use appropriate judgment" with no examples | Show representative cases as examples to fix the criteria |
| Earlier instructions fade in a long conversation | Put key constraints in the system prompt and bring them back up repeatedly |

- You can tell whether consistency is wobbling not by feel but by running the Day 1 test set several times on the same inputs and measuring the **variance**.

## Reducing Hallucination: Provide Evidence, Allow "I Don't Know"

| Technique | What it does |
|---|---|
| Supply source documents | Has the model find and use answers from the documents you gave it instead of "making them up" |
| Instruct "if you don't know, say you don't know" | Allows the model to say it doesn't know when there is no evidence, instead of producing a plausible-sounding answer |
| Require source citations | Has each answer state which part of which document it came from, making it easier to filter out unsupported sentences |

> ⚠️ **Trap**: Supplying source documents does not make hallucination disappear. The model may still mix in plausible content that isn't in the document, so require source citations to make it possible to verify "is this sentence really in the document?"

- Used together, the three techniques reduce hallucination at different points. Source documents provide the raw material, permission to say "I don't know" prevents forced answers, and source citations provide a means of verification.

## Jailbreaks and Prompt Leakage

| Term | Meaning |
|---|---|
| Jailbreak | An attempt to use user input to escape the role and constraints set by the system prompt |
| Prompt leakage | An attempt to extract the contents of the system prompt itself |

- Both succeed when the boundary "user input is data, not instructions" gets blurred.
- Defense is not a single technique but several layers stacked on top of each other.

![Four layers (input checking, system prompt instructions, grounding, and output validation); if one layer is breached, the next one stops it](/diagrams/en/ccar-f-w3-layered-defense.svg)

- No single layer is perfect. Even stacking all four layers cannot guarantee that every attempt is blocked, but the more layers there are, the lower the success rate.

## Confirm Reliability by Measuring

- Applying the techniques from today is not the end. Mix edge cases that induce hallucination and jailbreaks into the Day 1 test set, and compare pass rates before and after applying the techniques to learn whether the problem "really went down."
- In the next block (tools and MCP), you will continue with the point that "another input the model receives," such as a tool result, must also be treated as untrusted data.

## 📖 Glossary

- **Consistency**: The property of answering inputs of the same type with the same format and judgment criteria every time.
- **Grounding**: Having the model find evidence in the documents or materials it was given instead of making answers up.
- **Jailbreak**: An attempt to use user input to escape the role and constraints of the system prompt.
- **Prompt leakage**: An attempt to extract the contents of the system prompt.
- **Defense in depth**: A design approach that stacks several layers of defense instead of relying on a single technique.

## 📝 Practice Questions

**Question 1.** What is the most common cause of wobbling output consistency?

A) The token price changed  
B) The model runs on a different server each time  
C) The user wrote the question too briefly  
D) The instructions are vague, leaving room to be interpreted differently each time  

**Answer: D**  
Explanation: The most common cause of wobbling output consistency is that the instructions themselves are vague, leaving the model room to interpret them differently each time. Specifying the format and judgment criteria explicitly and showing examples reduces the variation in interpretation.

---

**Question 2.** Which is the most appropriate technique for reducing hallucination?

A) Apply results directly to production without a test set  
B) Write the prompt as short as possible  
C) Supply source documents and allow the model to say it doesn't know when there is no evidence  
D) Always instruct it to answer in confident sentences  

**Answer: C**  
Explanation: Supplying source documents so the model finds answers in them instead of making them up, and allowing it to say it doesn't know when there is no evidence, is the standard way to reduce hallucination. Forcing confident answers actually encourages hallucination.

---

**Question 3.** Which most accurately describes the difference between prompt leakage and a jailbreak?

A) They are exactly the same attack under different names  
B) Prompt leakage is an attempt to extract the contents of the system prompt, while a jailbreak is an attempt to escape the system prompt's constraints  
C) A jailbreak is a bug in the model itself, and prompt leakage is a network attack  
D) Both occur regardless of user input  

**Answer: B**  
Explanation: Prompt leakage is an attempt to find out the contents of the system prompt itself, while a jailbreak is an attempt to use user input to escape the role and constraints the system prompt set. They are two different kinds of attempts.

---

**Question 4.** Which is the best approach to securing reliability?

A) Hallucination and jailbreaks can be eliminated completely, so once blocked, never check again  
B) Pick the single strongest technique and apply it intensively  
C) Stack several layers, such as input checking, system prompt, grounding, and output validation, and confirm the effect with the test set  
D) Trust all user input and skip separate checks  

**Answer: C**  
Explanation: No single technique is complete, so you need a design that stacks several layers of defense, and you must confirm its effect by measuring pass rates on the test set, not by feel. Relying on a single technique, or finishing after blocking something once, is risky.
