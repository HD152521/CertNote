# Day 4 - Integrating Claude Code and the SDK into CI/CD

## 📌 Key Takeaways

- Repetitive work such as PR review and issue triage can be placed into a CI pipeline using **headless mode** (non-interactive execution).
- A CI environment has no one to click approve on the spot. Permission rules must be **fixed in advance** in a settings file before execution.
- Do not put secrets (API keys and so on) directly in code or prompts. Leave them to the CI platform's secret management feature.
- If you use a path that authenticates with a cloud provider account, you can reuse the cloud IAM authentication the organization already uses instead of individual API keys (see Foundations F51).

## Putting It in CI with Headless Mode

- Interactive mode is a structure where a human watches each turn and gives the next instruction. A CI pipeline has no such human. It needs **headless (non-interactive) execution**, which finishes the whole "task instruction → execution → result" in a single command.
- Headless execution can be invoked from one script, so it slots easily into an existing CI configuration as one step alongside the build and test steps.

## Typical Uses: Automating PR Review and Issue Triage

![Flow where a PR creation triggers CI, Claude Code runs headless, reads the code, and leaves review comments](/diagrams/en/ccar-p-w8-cicd-flow.svg)

- When a PR is opened, CI is triggered, and the headless run reads the changed code and writes review comments.
- When an issue is filed, the same approach can read its content and apply labels or classify the owning area.
- For both cases, it is safest to start with a narrow permission scope of "read, and leave only comments or labels".

## Permission Design for Non-Interactive Execution

| Aspect | Interactive execution | Non-interactive (CI) execution |
|---|---|---|
| Approver | The person on the spot | None - every decision is made only by pre-set rules |
| Permission scope | Can be widened on the fly as needed | Fixed before execution, never widened during execution |
| On failure | A human gives the next instruction right away | The pipeline ends in failure and a human looks later |

> ⚠️ **Trap**: Do not loosen permissions to "allow everything" just because no human is watching. Go the other way and narrow them further: allow only reading and commenting, and remove hard-to-reverse work such as code changes, deployment, and external transmission from the CI execution scope entirely.

## Secret Management

- Do not write API keys or tokens directly in prompts or code. Put them in the secret store the CI platform provides (for example, encrypted secrets in the repository settings) and inject them as environment variables only at execution time.
- To keep secrets from being printed in logs as is, mask any output that may contain a secret value or exclude it from the log collection scope.
- Minimize the permission scope of the secret too. Do not give a CI token more permission than it needs (for example, permission to delete the whole repository).

## Cloud Provider Authentication Integration

- If the organization already runs CI under a particular cloud provider's IAM system, you can reuse that authentication system and use a path that reaches Claude through it.
- With this approach, you need to issue and manage fewer new API keys for CI, and you can apply the existing cloud permission boundaries (roles and policies) as they are.
- However, the "verification procedure" covered in Foundations F51 applies here too, since feature availability and regions can differ by path. Do not memorize a table; check the official documentation each time.

## 📖 Glossary

- **Headless mode** : A non-interactive execution mode that finishes everything from task instruction to result in one call, without per-turn human involvement.
- **CI/CD** : A pipeline that automatically builds, tests, and deploys code changes.
- **Secret management** : A way to store and inject sensitive values such as API keys and tokens safely without exposing them in code.
- **Code review automation** : A workflow that automatically reads the changes in a PR and leaves comments.

## 📝 Practice Questions

**Question 1.** When putting Claude Code into a CI pipeline, which execution mode should you use instead of interactive mode?

A) Use interactive mode as is, with a human continuously watching the CI logs  
B) Headless (non-interactive) mode, finishing the task in a single call  
C) Open a terminal manually and run it each time  
D) The execution mode has nothing to do with the CI environment  

**Answer: B**  
Explanation: A CI environment has no one to give instructions each turn, so you need headless execution that finishes everything from task instruction to result in a single call.

---

**Question 2.** What is the correct way to handle an API key in CI?

A) Write the key value directly in the prompt  
B) Commit it in plain text to the code repository  
C) Put it in the CI platform's secret store and inject it only at execution time  
D) Share it in the messenger that every team member uses  

**Answer: C**  
Explanation: It is safest not to expose secrets directly in code or prompts, but to store them in the secret store the CI platform provides and inject them only at execution time, for example as environment variables.

---

**Question 3.** In a CI run that no human watches, what is the preferred direction for permission design?

A) Allow all permissions since no human is present  
B) Narrow to a reversible scope such as reading and commenting, and remove hard-to-reverse work  
C) Skip permission settings  
D) The concept of permissions does not apply to CI runs  

**Answer: B**  
Explanation: That no human is watching is a signal to narrow permissions further, not to loosen them. Limit the scope to reversible, read-and-comment level work, and remove hard-to-reverse work such as deployment, deletion, and external transmission from the CI execution scope.

---

**Question 4.** What is the benefit of reusing the IAM authentication of a cloud provider the organization already uses to reach Claude?

A) It always guarantees the fastest response speed  
B) You need to issue and manage fewer new API keys and can reuse existing permission boundaries  
C) It offers more features than the direct API in every case  
D) It is always cheaper  

**Answer: B**  
Explanation: Using authentication through a cloud provider lets you reuse the existing IAM role and policy system and reduces the burden of key management. However, features, speed, and cost can differ by path, so check each time.
