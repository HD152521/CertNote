# Day 3 - Four Ways to Use Claude

## 📌 Key Takeaways

- There are four main ways to access Claude: the **app (web/mobile)**, the **API**, **Claude Code**, and the **Agent SDK**.
- The app is for people to chat directly; the other three are for embedding Claude into your own service or workflow.
- The **API** is the most basic way to call Claude, while **Claude Code** and the **Agent SDK** are higher-level tools that add an "agent loop" on top of it.
- There are also paths that go through a **cloud provider (Bedrock, Google Cloud, etc.)** — authentication and the billing party differ.
- For now, you only need to tell apart that the four paths "exist" and roughly what each is used for. The detailed criteria for choosing an access path are covered again in F51, matched to the customer's situation.

## The Four Paths at a Glance

| Path | What it is | Main users | Suitable situations |
|---|---|---|---|
| App (web/mobile) | A chat interface where people talk directly | End users | One-off tasks where you ask a question and get an answer right away |
| API (Messages API) | The basic way to call Claude: send a request, get a response | Developers | When putting Claude calls inside your own service |
| Claude Code | A tool that performs coding work in an agentic way, in a terminal and elsewhere | Developers | Coding tasks that need explore-plan-implement-verify |
| Agent SDK | A tool for building your own agent by configuring the agent loop, sessions, and tool connections yourself | Developers | When embedding a custom agent in your own product |

- The API is the basic unit of "ask once, get one answer." Claude Code and the Agent SDK wrap a **loop** around this, automatically repeating API calls multiple times, using tools, and deciding the next action on their own.
- The four paths are not completely separate — Claude Code, too, is internally an agent running on top of the API.

![Four paths: the app talks to the model directly, Claude Code and the Agent SDK put an agent loop on top of the Messages API, and the cloud-provider path changes the authentication and billing party.](/diagrams/en/ccar-f-w1-d3-four-paths.svg)

## The Path Through a Cloud Provider

- Instead of sending requests directly to Anthropic, there is also a path that calls Claude through the marketplace of a cloud platform you already use (Amazon Bedrock, Google Cloud, etc.).
- On this path, the **authentication method, account and billing party, available regions, and scope of features** can differ from the direct API. Which features are available on which path changes often, so check the official documentation each time.
- At this stage, just remember that "this kind of path exists." **Why** enterprise environments choose this path is covered again in F51 (deployment paths) from the customer's infrastructure perspective.

## A Sense for Choosing a Path by Situation

| Situation | Where the choice leans |
|---|---|
| A person wants to ask a question directly and get an answer right away | App |
| Claude must be called from the backend of a service I built | API |
| I want to automate work that explores, edits, and tests a code repository | Claude Code |
| I want to embed fully custom agent behavior into my product | Agent SDK |
| I already have to operate within a specific cloud platform's contract and governance | Via a cloud provider |

## 📖 Glossary

- **Messages API** : Claude's basic way of being called: send a request and receive a response.
- **Claude Code** : A tool built to perform coding work in an agentic way, in a terminal and elsewhere.
- **Agent SDK** : A tool for building a custom agent by configuring the agent loop, sessions, and tool connections yourself.
- **Via a cloud marketplace** : A path that calls Claude through another cloud platform instead of requesting directly from Anthropic.
- **Agent loop** : A flow that repeats the cycle of thinking, calling a tool, looking at the result, and judging again.

## 📝 Practice Questions

**Question 1.** Which path is the most basic one when you want to call Claude from inside a backend service you built, and process the response?

A) The app (web/mobile)  
B) The Messages API  
C) The console screen of a cloud marketplace  
D) The official blog  

**Answer: B**  
Explanation: The basic way to send a request and process the response from within your own service's code is the Messages API. The app is a chat interface that people use directly, and a console screen or a blog is not a calling path.

---

**Question 2.** Which is the most appropriate thing Claude Code and the Agent SDK have in common?

A) Both are chat apps used by people  
B) Both are higher-level tools that wrap an agent loop repeating API calls  
C) Both can be used only through a cloud provider  
D) Both can be used only for coding work and nothing else  

**Answer: B**  
Explanation: Claude Code and the Agent SDK have in common that they are higher-level tools wrapping an agent loop that automatically repeats the basic API call many times, uses tools, and decides the next action. Neither necessarily has to go through a cloud provider.

---

**Question 3.** When an organization that must operate within a specific cloud platform's contract and governance framework wants to use Claude, which path is worth considering alongside the others?

A) It must use only the app  
B) Consider the path through the cloud marketplace as well  
C) Any of the four paths is fine  
D) The Agent SDK cannot be used in a cloud environment at all  

**Answer: B**  
Explanation: If authentication, billing, and governance are already tied to a specific cloud platform, calling Claude through that platform's marketplace can help align the authentication and billing party. This choice depends on the situation and is not irrelevant.
