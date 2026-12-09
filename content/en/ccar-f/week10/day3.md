# Day 3 - Non-Interactive Execution, CI, and Cost Operations

## 📌 Key Takeaways

- **Headless mode** is a way of invoking Claude Code through flags, without a chat window. It is used when embedding it in scripts or CI pipelines.
- When integrated with CI, code review and checks can run automatically every time a commit or PR comes in. A person does not have to trigger it manually each time.
- A non-interactive invocation means "no person confirms each turn", so the permission and approval policy should be set more conservatively.
- Usage and cost depend not only on the number of invocations but also on the **tokens per turn**, so in operation you keep both under observation.

## Headless Mode: Invoking Without a Conversation

![When an event in the code repository triggers CI, CI runs Claude Code through a headless invocation and applies the result back to the repository](/diagrams/en/ccar-f-w10-headless-ci-flow.svg)

- Claude Code is normally used conversationally by a person in a terminal or IDE, but to put it inside a script or automation you need an invocation style that "asks one question and just receives the result". This is called **non-interactive (headless) execution**.
- The exact invocation flags and option names can change between versions, so when you actually use it, check the current names in the official documentation. Conceptually it is a single call: "give input, get the result back when done, and exit".
- Unlike an interactive session, a headless invocation gives a person no chance to step in midway. So if you do not fix the permission and approval settings in advance, the automation may get stuck and stop partway, or conversely run with excessive permissions.

## Embedding in CI: GitHub Actions Integration

- If you put a Claude Code invocation into a CI pipeline, you can automatically run set tasks (code review, summarizing test results, and so on) every time an event such as a commit or PR occurs.
- The basic flow is as follows.

| Step | Content |
|---|---|
| 1. Event occurs | A repository event such as PR creation or a commit push |
| 2. CI trigger | The workflow registered in the repository settings runs |
| 3. Headless invocation | Claude Code is invoked non-interactively inside CI |
| 4. Result applied | The result is returned as a review comment, a summary, a status check, and so on |

- Code review automation is a representative use of this flow. Each time a PR is opened, it automatically scans the changes and leaves comments.

## Why Set Permissions More Conservatively in Non-Interactive Operation

- In an interactive session, a person has a chance to approve or deny before a dangerous action. A headless invocation has no such moment.
- So for invocations attached to CI and automation, you need to build the boundary "automatic approval up to this action, never run anything beyond this automatically" into the settings in advance.
- The boundary settings themselves (permission modes, allow and deny rules) were covered first from the agent and SDK perspective, and the Claude Code settings perspective is covered in the earlier days of Block D2. Here we only stress that "the more non-interactive it is, the more important that boundary becomes".

> ⚠️ **Trap**: "CI has no one watching, so it's fine to grant broad permissions" is a judgment that should go the other way. In an environment where no person confirms each turn, the permission boundary set in advance is the only safety net.

## Observe Cost and Usage

- For an automation in operation, cost is determined by "how often it is invoked x how many tokens each invocation uses". Looking at only one of the two misses the whole picture.
- Signals worth observing.

| Signal | Why watch it |
|---|---|
| Invocation frequency | If the CI trigger fires too often, unnecessary repeated invocations can occur |
| Tokens per turn | An automation whose context keeps growing sees its per-invocation cost slowly rise |
| Failure and retry rate | Frequent retries mean the same work is paid for more than once |

- Exact cost figures and unit prices change often, so they are not fixed in the text. In operation, set up a procedure to look at them periodically through the official usage and cost tools.

## 📖 Glossary

- **Headless mode** : A non-interactive way of running Claude Code through flags, without a chat window, giving input and receiving only the result.
- **Non-interactive execution** : A way of running in which no person confirms each turn and the task is finished in a single invocation. Headless mode is the representative example.
- **Code review automation** : A CI integration pattern that invokes Claude Code headlessly each time an event such as a PR occurs, scans the changes, and leaves comments.
- **Tokens per turn** : The number of tokens one invocation uses. Multiplied by the invocation frequency, it makes up the total cost.

## 📝 Practice Questions

**Question 1.** Which best describes a characteristic of headless (non-interactive) mode?

A) It can only be run inside a web browser  
B) It is an invocation style that gives input and receives only the result, without a chat window, so it fits well in scripts and CI  
C) It can be used only if you download the model weights locally  
D) A person must confirm every turn  

**Answer: B**  
Explanation: Headless mode is invoked through flags without a conversation and returns only the result, so it suits scripts and CI pipelines where a person does not step in each time.

---

**Question 2.** Which best describes the basic flow when Claude Code code review automation is integrated with CI?

A) Repository event occurs → CI trigger → headless invocation → result applied  
B) A person opens a terminal on every commit and asks questions interactively  
C) The model detects the repository on its own and edits code automatically without permissions  
D) CI operates independently, unrelated to the Claude Code invocation  

**Answer: A**  
Explanation: An event such as a PR or commit triggers CI, Claude Code is run through a headless invocation inside CI, and the result (a review comment and so on) is applied back to the repository.

---

**Question 3.** Why should permission settings be set more conservatively, rather than more loosely, in non-interactive (headless) automation?

A) Because a headless invocation costs nothing  
B) Because a person has no chance to approve or deny midway, so the permission boundary set in advance is the only safety net  
C) Because headless mode cannot use tools at all  
D) Because CI environments always have the network blocked  

**Answer: B**  
Explanation: Unlike an interactive session, a headless invocation gives a person no chance to step in before a dangerous action. So the range of automatic approval and the range of what is forbidden must be fixed in the settings in advance.

---

**Question 4.** What problem arises if, when observing automation cost, you look only at the invocation frequency and not at tokens per turn?

A) You miss half of the cost picture (the cost that grows as the context gets longer)  
B) There is no problem. Frequency alone determines the whole cost  
C) Token count is a figure unrelated to cost  
D) CI stops automatically  

**Answer: A**  
Explanation: Cost moves as the product of invocation frequency and tokens per turn. Looking only at frequency misses the signal that the context is getting longer and the per-invocation cost is slowly rising.
