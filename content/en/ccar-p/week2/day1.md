# Day 1 - Reference Architecture Sketch Lab

## 📌 Key Takeaways

- Today is not about a new concept. It is a **hands-on lab**: you draw one hypothetical requirement as a block diagram.
- A block diagram is a map of "what is needed." It does not yet decide how to build it (which library, which code).
- For every block, write down its **responsibility** (what the block does) and its **failure point** (what happens when the block stops).
- At the end of the sketch, turn your assumptions into a "testable form" - sentences you can later check as right or wrong.
- From the next day (P11), you dig deeply into each block on this map (hosting, multi-agent patterns, comparing alternatives).

## The Order for Drawing a Block Diagram

1. **Write the requirement in one paragraph.** Who needs what, and why?
2. **Decide inputs and outputs first.** What comes in, and what must go out?
3. **Split the steps from input to output into blocks.** One block must have one responsibility. If a block "calls tools, checks permissions, and writes logs," it is too big.
4. **Connect the blocks with arrows.** An arrow shows the direction in which data or requests flow.
5. **Write the responsibility and the failure point for each block.**

![A sketch of an internal document search assistant: steps from input to output split into blocks, each with its responsibility and failure point](/diagrams/en/ccar-p-w2-d1-block-sketch.svg)

## Sketching from an Example Requirement

**Hypothetical requirement**: Build an internal document search assistant. An employee types a question, the assistant finds relevant content in internal documents and answers, and it also shows the documents that the answer is based on.

| Block | Responsibility | Failure point |
|---|---|---|
| Request intake | Receives the employee's question and checks its format | An empty or overly long question blocks the later steps |
| Search | Finds the document passages related to the question | If no relevant document exists, the model risks making up an answer with no basis |
| Response generation | Builds the answer based on the passages found | If it ignores the search results and answers from general knowledge alone, the source display becomes wrong |
| Source display | Shows which documents were used alongside the answer | Broken source links lower trust |
| Permission check | Checks whether the employee who asked is allowed to see that document | If the permission check comes after search, content from unauthorized documents has already entered the model |

> ⚠️ **Trap**: The position of the permission check block matters. If you put it after search and before response generation, it is too late, because unauthorized documents are already in the model context. You must narrow down the range of documents that employee can access **before** searching.

## Turning Assumptions into a Testable Form

- Most assumptions at the sketch stage are at the level of "this will probably be true." Turn them into "sentences that tell you whether they are right or wrong once you check."

| Vague assumption | Rewritten in a testable form |
|---|---|
| "Search will be fairly accurate" | "When tested with 20 representative questions, what percentage of the time is the relevant document found in the top 3?" |
| "Response speed will be fine" | "How many seconds from question input to answer, and how does that compare with the target (e.g., within 5 seconds)?" |
| "Permission checks will work well" | "When tested with 20 unauthorized documents, is the actual block rate 100%?" |

- With this rewrite, the next stage (pilot and evaluation) lets you confirm with numbers whether "the design was right." If you leave assumptions vague, nobody can answer "so, did it work?" even after the pilot ends.

## 📖 Glossary

- **Block diagram** : A drawing that expresses a requirement as components (blocks) and the flow between them. It settles the division of responsibilities before the implementation method.
- **Failure point** : The point that shows what problem the whole system gets when a block stops or behaves incorrectly.
- **Assumption list** : A list of the things assumed at the design stage as "probably true." They become targets for later verification.
- **Testable form** : An assumption rewritten as "a sentence that can be checked as right or wrong with numbers or criteria."

## 📝 Practice Questions

**Question 1.** When drawing a block diagram, which is the most appropriate scope of responsibility for one block?

A) Pack as many functions as possible into one block to raise efficiency  
B) Split the blocks so that each block carries only one responsibility  
C) To minimize the number of blocks, put input and output in the same block  
D) Decide the code implementation method before the division of responsibilities  

**Answer: B**  
Explanation: The purpose of a block diagram is to divide responsibilities clearly. When one block carries several responsibilities, it becomes hard to pinpoint its failure point, and it also becomes hard to change the design later.

---

**Question 2.** In the internal document search assistant design, which is the most appropriate reason to place the "employee's document access permission check" before the search step?

A) Because the permission check requires less computation than search  
B) Because if permissions are checked after search, content from unauthorized documents has already entered the model context  
C) Because order does not affect the result, so it can go anywhere  
D) Because the permission check is needed only at the response generation step  

**Answer: B**  
Explanation: The range of accessible documents must be narrowed before searching. If permissions are checked after search, unauthorized documents have already been exposed to the model, so it is too late.

---

**Question 3.** Which best rewrites the assumption "Search will be fairly accurate" into a testable form?

A) Write "Search will probably be fine" in the design document  
B) Test with a set of representative questions and define, as a number, the rate at which the relevant document is found in the top N results  
C) Skip evaluating the assumption and look only at user feedback after implementation  
D) Drop the search feature from the design entirely  

**Answer: B**  
Explanation: A testable form is a sentence that can be checked as right or wrong with numbers or criteria. Testing with representative questions and quantifying the rate lets you verify the design assumption.
