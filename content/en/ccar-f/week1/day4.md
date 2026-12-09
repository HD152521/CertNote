# Day 4 - Dissecting a Single API Call

## 📌 Key Takeaways

- A request is usually made up of fields such as **model, system, messages, max_tokens**.
- A response is read through **content blocks** (what was actually generated) and **stop_reason** (why generation ended).
- The API is **stateless** — the server doesn't remember earlier conversation, and the client must send the entire history every time.
- Instead of receiving the whole response at once, there is also **streaming**, which receives it bit by bit.
- If you don't know the basic structure of JSON and HTTP, this article may feel hard — read the summary box below first.

> 💡 **Know this first (JSON and HTTP)**: JSON is a format that represents data in the form `{ "key": "value" }`, and a value can be a string, a number, an array, or another object. An HTTP request consists of a **method** that decides what action to take (GET for lookups, POST for creation or processing requests), **headers** that carry extra information (for example, an authentication key), and a **body**, which is the data actually being sent. A response carries a **status code** indicating success or failure (the 200s mean success, the 400s mean an error on the request side). Grasping these four terms is enough to follow what comes below.

## The Structure of a Request

| Field | Meaning |
|---|---|
| `model` | Specifies which model (family and version) to use |
| `system` | Instructions that underlie the whole conversation, such as role, tone, and rules |
| `messages` | The conversation history so far. Each item consists of a role (user/model) and content |
| `max_tokens` | The upper limit on the number of tokens the model may generate in this response |

- `messages` is an array, so user turns and model responses pile up alternately. When sending the next request, you **send the whole thing again**, including everything up to the previous response in this array.

## How to Read the Response

| Field | Meaning |
|---|---|
| `content` | An array of blocks holding what the model actually generated |
| `stop_reason` | Why generation ended — a natural finish, hitting the length limit, a tool call being needed, and so on |

- `stop_reason` is not mere metadata — for example, if the signal arrives that "it stopped because it needs to call a tool," the calling side must actually run that tool and send the result back for the conversation to continue. This flow is covered in detail in Block D4 (tool use).
- A response that ended because of the length limit may have a sentence cut off midway — `stop_reason` tells you whether it "said everything to the end" or "was stopped by the limit."

## A Stateless API — You Carry the Conversation History

- The server doesn't store "the conversation just now." Every request must be complete information in itself.
- So to ask a second question, you **bundle together** the first user turn + the first model response + the second user turn and send them again.

| Request number | What goes in messages |
|---|---|
| 1st | [user: "How's the weather in Seoul?"] |
| 2nd | [user: "How's the weather in Seoul?", model: "(1st response)", user: "Then do I need to bring an umbrella?"] |

- The longer the conversation gets, the bigger the history you resend each time — ways to reduce this cost (caching, etc.) are covered in Block D5.

![A diagram showing that the 1st request carries only a single user turn, while the 2nd request carries the earlier conversation again, and the server remembers nothing.](/diagrams/en/ccar-f-w1-d4-stateless-history.svg)

## Two Ways to Receive a Response

| Method | Description | Suitable situations |
|---|---|---|
| Receive all at once | Receive the completed response in one piece after generation fully finishes | Short responses, or cases where the result must be processed as a whole |
| Streaming | Receive tokens bit by bit as they are produced | When you want to show a long response to the user immediately as it comes |

## 📖 Glossary

- **stateless** : A style in which the server doesn't store the context of earlier requests, so every request must carry all the information it needs.
- **system field** : The request item that specifies the role, tone, and rules applied to the whole conversation.
- **stop_reason** : The response field that tells you for what reason response generation ended.
- **content block** : The unit that holds what was actually generated inside a response.
- **Streaming** : A way of receiving the response bit by bit as it is generated, instead of all at once.
- **Method/header/body/status code** : The basic elements that make up an HTTP request and response.

## 📝 Practice Questions

**Question 1.** Which best describes what it means that the API is "stateless"?

A) The server doesn't store earlier conversation content, so every request must carry the entire history  
B) It means the model always gives the same answer  
C) It means there is no token limit on requests  
D) It means a response never fails  

**Answer: A**  
Explanation: Stateless means the server doesn't store the context of earlier requests. So to continue a conversation, the client must send, with every request, the entire history including earlier user turns and model responses.

---

**Question 2.** When the response's `stop_reason` indicates "it stopped because a tool call is needed," what should the calling side do?

A) Do nothing and wait for the next user input  
B) Actually run the indicated tool and send a request again that includes its result  
C) Increase max_tokens and resend  
D) Empty the system field and resend  

**Answer: B**  
Explanation: When stop_reason indicates that a tool call is needed, the calling side must actually run that tool and include the result in the next request for the conversation to continue. Simply waiting, or adjusting max_tokens or system, does not solve it.

---

**Question 3.** Which method is suitable when you want to show a long response on the user's screen immediately as it is generated?

A) Receive all at once  
B) Streaming  
C) Set max_tokens to 0  
D) Write "answer quickly" in the system field  

**Answer: B**  
Explanation: Streaming receives tokens bit by bit as they are produced, which makes it suitable for showing a long response to the user in real time. Receiving all at once gets the result only after generation has completely finished.

---

**Question 4.** What must be included in the `messages` array when sending the second user question?

A) Only the second question  
B) The first user turn, the first model response, and the second user turn, all together  
C) Send with only the system field changed  
D) Only the stop_reason of the previous request  

**Answer: B**  
Explanation: Because the API is stateless, to continue a conversation you must add the new question to the entire history, including earlier user turns and model responses, and send it again each time.
