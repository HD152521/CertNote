# Day 5 - MCP Server Features: Tools, Resources, and Prompts

## 📌 Key Takeaways

- The three features an MCP server provides are distinguished by **who decides to use them**: tools are driven by the **model**, resources by the **app**, and prompts by the **user**.
- **Tools** are the same as those covered on Days 1-3. The model calls them when it decides they are needed.
- **Resources** are not picked by the model on its own. They are data the app decides to supply, saying "I will put this file or data into the context."
- **Prompts** are templates the server has prepared in advance, and the user selects them as if choosing from a menu. This is a different meaning from "the prompt in prompt engineering" covered on Days 1-3, so don't confuse them.
- In the other direction, a server can also ask the client for **sampling** (a request to call the model) or **elicitation** (a request for additional input from the user). The direction is not one-way only.

## Three Features, Three Controlling Parties

| Feature | Controlling party | When it is used |
|---|---|---|
| Tools | Model | The model calls them on its own when it decides they are needed |
| Resources | App | The app decides directly, "I will put this data into the context" |
| Prompts | User | The user selects and runs them like a menu or a command |

![The model decides to use tools, the app decides on resources, and the user decides on prompts: selective calls suit a tool, always-needed context suits a resource](/diagrams/en/ccar-f-w4-d5-primitive-owner.svg)

> ⚠️ **Trap**: It is easy to confuse the server's "prompts" feature with the "instruction text given to the model (prompt)" covered on Days 1-3. Here, a prompt is a feature where the user picks a **template the server has prepared in advance** (for example, "do a code review in this format"). It does not refer to the instruction text sent to the model itself.

## What to Make a Tool and What to Make a Resource

- This is a point that often causes confusion in design. The criterion is "should the model call it **selectively**, depending on the situation, or should it be in the context **always**?"

| Situation | Suitable feature |
|---|---|
| "Run this function and compute the result for me" | Tool: the model calls it only when needed |
| "This configuration file must always be consulted" | Resource: the app puts it into the context in advance |
| "Offer the question templates users often use as a menu" | Prompt: the user selects it directly |

## Client-Side Features: Sampling and Elicitation

![The client requests tools, resources, and prompts from the server, and in the opposite direction the server can ask the client for sampling or elicitation: requests go in both directions](/diagrams/en/ccar-f-w4-mcp-capabilities.svg)

- The direction we have seen so far was "the client makes requests to the server." MCP also defines requests in the **opposite direction**.
- **Sampling**: When the server needs the model's judgment during its work, it doesn't call the model directly but asks the client, "please call the model once." This is a different meaning from the "next-token sampling" seen on Day 1 (block D0). Here it refers to "a feature where the server asks, through the client, for a model call."
- **Elicitation**: When the server needs additional input from the user as it carries out its work, it asks the client, "please ask the user this."
- **roots**: A way for the client to tell the server "you may work only within this scope (for example, a specific folder)," stating the boundary of what the server may access.

## 🧪 Hands-on

- Pick one internal work task and, in the format you learned on Day 1, write **3 tool definition JSONs** (name, description, input schema).
- Put the same 3 tools side by side as a **version written deliberately vaguely** and a **fixed version**. Write one line each on why the description is vague and what was made concrete in the fixed version.
- You don't need to actually call anything or start a server. Finish it as a document task.

## 📖 Glossary

- **Resources**: Data an MCP server provides, where it is the app, not the model, that decides whether to put it into the context.
- **Prompts (an MCP feature)**: Templates the server has prepared in advance, which the user selects and uses. This is a different concept from the instruction text sent to the model itself.
- **Sampling (an MCP feature)**: A feature where the server asks the client to call the model on its behalf. It means something different from Day 1's "next-token sampling."
- **Elicitation**: A feature where the server asks the client for additional input from the user.
- **roots**: A way for the client to tell the server the scope in which it may work (for example, a specific folder).

## 📝 Practice Questions

**Question 1.** What is the best criterion for distinguishing an MCP server's "tools" from its "resources"?

A) Resources are always paid and tools are always free  
B) The user chooses tools, and the model chooses resources  
C) Tools and resources are exactly the same concept under different names  
D) The model calls tools on its own when needed, and the app decides directly whether to put resources into the context  

**Answer: D**  
Explanation: Tools are a feature the model calls on its own when it decides they are needed, and resources are data the app supplies by deciding directly, "I will put this data into the context," rather than by the model's choice.

---

**Question 2.** Which best describes the MCP "prompts" feature?

A) It is a feature where the user selects, like a menu, templates the server has prepared in advance  
B) It refers to the process by which the model picks the next token  
C) It is the error message that appears when a tool call fails  
D) It refers to the system prompt that is sent to the model itself  

**Answer: A**  
Explanation: MCP prompts are a feature in which the user directly selects and uses templates the server has prepared in advance. It is a different concept from the instruction text sent to the model itself (the prompt in prompt engineering).

---

**Question 3.** What does MCP "sampling" refer to?

A) A feature that picks only some of the resources and puts them into the context  
B) The process in which the model picks the next token from a probability distribution  
C) A feature where the server asks the client to call the model once  
D) The process in which the user randomly picks one of several tools  

**Answer: C**  
Explanation: In MCP, sampling refers to a feature where, when the server needs the model's judgment during its work, it doesn't call the model directly but asks the client to call the model. It means something different from the "next-token sampling" covered on Day 1.

---

**Question 4.** What is the role of "roots"?

A) The server restricts the client's working scope  
B) It is a space where the user stores prompt templates  
C) The model decides which tool to call next  
D) The client tells the server the scope in which it may work (for example, a specific folder)  

**Answer: D**  
Explanation: roots is a way for the client to tell the server "you may work only within this scope," stating the boundary of what the server may access.
