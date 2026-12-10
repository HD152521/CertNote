# Day 2 - Agent SDK Hosting and Turning It into a Service

## 📌 Key Takeaways

- To run an agent as a **service** rather than a demo, you must design "who runs the agent."
- Each request needs an **isolated execution environment** so that one user's work does not mix with another user's data and resources.
- Store the session (conversation history and state) separately from the execution environment, so the conversation continues even when the environment disappears.
- Choosing hosting is a trade-off between "running servers yourself" and "using a managed service" - you exchange operational burden for control.
- Today we make concrete the "hosting" block of the block diagram you drew yesterday (P05).

## Why You Need an Isolated Execution Environment

![Each request runs in its own isolated execution environment, and the environments share a session store to carry state forward](/diagrams/en/ccar-p-w2-hosting-session.svg)

- An agent can use tools that run code or handle files. If requests from several users are handled in the same execution environment, one user's work could reach another user's files and memory.
- Giving each request (or each user) its own independent execution environment in a **sandbox container** blocks this risk.
- The environment can be thrown away when the request ends. If you move state into a separate store instead of keeping it only inside the environment, you can create and destroy environments freely.

## Session Storage Structure

- Keep conversation history and task progress state in a **session store**, not in the execution environment.
- With this separation:

| Without separation | With separation |
|---|---|
| The conversation breaks when the environment restarts | Even if the environment changes, the conversation resumes from the store |
| Several sessions risk mixing in one environment | Each session gets its own independent storage space |
| Scaling (handling more requests) is tied to environment size | Keep environments light and grow only the store |

> ⚠️ **Trap**: "Can't we just keep session state in the execution environment's memory?" works in small tests. But when you scale to several environments (parallel requests), or when an environment dies and comes back up, the state disappears. Once you reach production, the separation becomes necessary.

## Trade-offs of Hosting Options

| Option | Control | Operational burden | Fits when |
|---|---|---|---|
| Run your own servers or containers | High - you decide the execution environment, network, and deployment entirely | High - the team handles patching, scaling, and incident response | You already have an internal infrastructure standard and need fine-grained control |
| Managed hosting (the platform handles execution and scaling for you) | Low - you configure within the range the platform allows | Low - the platform handles scaling and patching | You must turn it into a service quickly and lack staff to operate infrastructure |

- Whichever you choose, the **isolation and session-separation principles apply equally**. The choice only differs in "who operates that isolation."

## 📖 Glossary

- **Hosting layer** : The layer that receives user requests and assigns and manages agent execution environments.
- **Isolated execution environment** : An execution space that starts up independently for each request (or user). One request's work does not affect other requests.
- **Sandbox container** : A representative way to implement isolation. An execution space that runs only within limited permissions and resources.
- **Session store** : Storage that keeps conversation history and task state separate from the execution environment.
- **Managed hosting** : A hosting approach in which the platform handles scaling, patching, and incident response for the execution environment.

## 📝 Practice Questions

**Question 1.** When running an agent as a service, what is the most essential reason to give each request an isolated execution environment?

A) To prevent one user's work from mixing with another user's data and resources  
B) Because it lets you write shorter code  
C) So that you do not need a session store at all  
D) To always make response speed faster  

**Answer: A**  
Explanation: The core purpose of an isolated execution environment is to stop the work of several requests or users from reaching each other's data and resources. It is not directly related to speed gains or code length.

---

**Question 2.** Which is the most appropriate reason to keep session state in a separate store instead of the execution environment?

A) Because it lets you lower the security of the execution environment  
B) Because a session is used only once anyway, so there is no need to store it  
C) Because the store is always faster  
D) Because the conversation and state can be resumed even when the execution environment changes or disappears  

**Answer: D**  
Explanation: Execution environments can start up fresh for each request and disappear. If state lives in a separate store, the conversation and task state do not break even when the environment changes.

---

**Question 3.** Which most accurately describes the difference between running your own servers and managed hosting?

A) The two differ only in performance, and the operational burden is the same  
B) Managed hosting can be used only for small demos  
C) Running your own gives high control and a heavy operational burden, while managed gives up some control and lowers the operational burden  
D) Managed hosting does not need to apply the isolation and session-separation principles  

**Answer: C**  
Explanation: Running your own allows fine-grained control, but the team must handle patching, scaling, and incident response, so the operational burden is large. Managed hosting hands that burden to the platform, but the scope of control narrows to the limits the platform sets. The isolation and session-separation principles are equally needed whichever you choose.
