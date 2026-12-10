# Day 3 - Built-in and Server Tools, and Handling Large Tool Sets

## 📌 Key Takeaways

- **Server tools** that the provider has prebuilt (search, code execution, and so on) can be used right away without implementing them yourself.
- When tools grow to dozens or hundreds, the names, descriptions, and schemas of all the tools **crowd out the context window**.
- The solution to this problem is not to make the tools smarter but a **structure that finds and loads only the needed tools at the time**: tool search.
- **Programmatic tool calling** is a pattern in which the model writes several calls as code and hands them to an execution environment in one go, reducing the number of round trips and the amount of intermediate results piling up in the context.
- The approach of "load all the tools up front, however many there are" works only when the number of tools is small. At scale, **tool context management** itself must be treated as a design problem.

## Built-in and Server Tools: Features You Don't Have to Build

- Commonly needed features such as search and code execution can be offered as **server tools**, prebuilt by the provider.
- Compared with custom tools (client tools) that you implement yourself:

| Aspect | Custom (client) tool | Server tool |
|---|---|---|
| Implementation responsibility | You build and operate it | The provider has already implemented it |
| Where it runs | Your own app | The provider's environment |
| Customization | Freely possible | Only within the range provided |
| Best suited for | Access to internal systems and proprietary data | Quickly attaching general-purpose features (search, code execution, and so on) |

## Problems That Arise When Tools Multiply

- A single tool definition (name, description, schema) may look small, but when dozens or hundreds pile up, they take up **a substantial part of the context window**.
- This is not only a matter of "costs rise." When the model chooses among dozens of similar tools, **confusion increases and selection quality drops.**

![Loading every tool definition up front lets tool descriptions fill most of the context window, but with tool search only the needed tools are found and loaded at the time, saving the window](/diagrams/en/ccar-f-w4-tool-context-crowding.svg)

> ⚠️ **Trap**: The Day 1 remedy, "describe the tools better and confusion goes down," hits its limit once the number of tools passes a few dozen. Regardless of description quality, there is a point where you need **a structure that doesn't show everything in the first place**.

## Tool Search: Find and Load When Needed

- Instead of putting every tool definition in up front, it **finds by search** "the tools likely to be needed for this task right now" and puts them into the context only at that moment.
- By analogy, it is like looking up the words you need when you need them instead of memorizing the whole dictionary. Normally the dictionary doesn't take up any context.
- This approach pays off more the more tools there are. If there are only 5 tools, there is no need to add a search step.

## Programmatic Tool Calling

- Basic tool use repeats "one call → one result → next judgment." For tasks that need many calls, intermediate results pile up in the context on every round trip.
- In programmatic tool calling, the model **bundles several tool calls into code**, hands it to an execution environment in one go, and receives only the final result it needs.
- For example, a task like "look up 100 items one by one and compute the total" can be handled with one run of code containing a loop instead of 100 separate round trips.

| Approach | Number of round trips | How much intermediate result stays in the context |
|---|---|---|
| Repeating basic tool calls | One per task step | The result of every step piles up |
| Programmatic tool calling | One code execution | Only the final result can be kept |

## Tool Context Management as a Design Task

- When the number of tools is small, loading everything up front is no problem. An organization whose tool set is growing must decide the following at the design stage.
  - Which tools to load **always** and which to have found **by search**.
  - Whether to introduce **programmatic calling** in areas with a lot of repetitive work.
  - Whether to recheck the context cost of the whole set every time you add tools.

## 📖 Glossary

- **Server tool**: A tool the provider has prebuilt. General-purpose features such as search and code execution can be used right away without building them yourself.
- **Tool search**: A pattern that doesn't load all tools up front but finds the needed tools at the time and loads them into the context.
- **Programmatic tool calling**: A pattern that bundles several tool calls into code, executes them at once, and receives only the final result.
- **Tool context management**: The overall design (search, programmatic calling, and so on) for reducing the crowding of the context window as the number of tools grows.

## 📝 Practice Questions

**Question 1.** Which best describes a server tool?

A) It must be implemented directly inside the user's app  
B) It is a feature the provider has already implemented, and it can be used right away without building it  
C) It always runs slower than a custom tool  
D) It can access only proprietary internal data  

**Answer: B**  
Explanation: A server tool is a feature the provider side has already implemented, such as search or code execution, so it can be used right away without implementing or operating it yourself. Access to proprietary internal systems is usually the role of a custom (client) tool.

---

**Question 2.** Which best describes the problem that arises when tool definitions grow to dozens or hundreds?

A) All the tool definitions take up a large part of the context window, and the model's selection quality can also drop  
B) Tool calls become completely impossible  
C) Only server tools work and client tools stop  
D) The tool descriptions disappear automatically  

**Answer: A**  
Explanation: When tools multiply, their names, descriptions, and schemas pile up and take up a substantial part of the context window, and the model can get confused among similar tools, so selection quality can drop.

---

**Question 3.** Which best describes the problem tool search is meant to solve?

A) It makes it unnecessary to write tool descriptions at all  
B) It takes over the parallel processing of tool calls  
C) Instead of loading all tools up front, it finds and loads only the needed tools at the time, saving context  
D) It converts server tools into client tools  

**Answer: C**  
Explanation: Tool search works like looking up the words you need instead of memorizing the whole dictionary. It brings only the tools needed right now into the context at that moment, reducing the problem of all tool definitions crowding out the window.

---

**Question 4.** In which situation is programmatic tool calling most advantageous?

A) A task that requires repeating the same kind of call dozens to hundreds of times  
B) A simple task that ends after calling a tool exactly once  
C) A task that needs no tools at all  
D) A task that doesn't use server tools at all  

**Answer: A**  
Explanation: In a task with many repetitive calls, intermediate results pile up in the context on every round trip. Programmatic tool calling, which bundles several calls into code and runs them at once, greatly reduces the number of round trips and the amount loaded into the context for such repetitive tasks.
