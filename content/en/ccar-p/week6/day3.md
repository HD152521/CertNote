# Day 3 - Production Evaluation and Regression Prevention

## 📌 Key Takeaways

- Offline evaluation (before deployment, checking against a fixed test set) and production monitoring (after deployment, observing real traffic) are **different stages**, and both are needed.
- Before changing a model or prompt, it must pass a **release gate** (a mechanism that blocks deployment if criteria are not met).
- The **canary** approach, which sends a change to only a portion of traffic first rather than all at once, lets you find problems on a small scale first.
- A postmortem (root-cause analysis after an incident) is a procedure to prevent the same type of incident from happening again, not a procedure to assign blame.
- Passing offline evaluation is not the end — the evaluation set may not capture the distribution of real traffic, and production monitoring fills that gap.

## Distinguish the Two Stages

![Flow from offline evaluation → release gate → canary deployment → production monitoring, with an arrow returning to the postmortem when a problem occurs](/diagrams/en/ccar-p-w6-release-gate-flow.svg)

| Stage | When | What it checks | Limitation |
|---|---|---|---|
| Offline evaluation | Before deployment | Accuracy and consistency on a fixed test set | The test set cannot capture the full diversity of real traffic |
| Production monitoring | After deployment, continuously | Quality, failure rate, and latency trends of real requests | Finds problems after the fact (it is not prevention in advance) |

- If you do only offline evaluation and no production monitoring, you miss problems that arise from real usage patterns absent from the test set.
- Conversely, if you do only production monitoring and have no pre-deployment gate, a quality-degrading change reaches all users first and is discovered only afterward.

## Designing Gates Before a Change

- A checkpoint passed before changing a model version or prompt. The criteria:

| Gate type | What it checks | Example pass criterion |
|---|---|---|
| Regression set pass | Has performance dropped on the existing evaluation set? | Accuracy drop versus the previous version is within the allowed range |
| Representative case check | Do the core use cases still work well? | Output matches expectations in each key scenario |
| Cost and latency check | Does the change stay within the cost and latency budget? | Tokens per request and response time are within the threshold |

- Even after passing the gate, **do not release to all traffic at once.** Release to a portion first (canary), confirm there are no problems in real traffic, and if there are none, widen the scope gradually.

## Postmortem: Feeding Incidents into the Next Design

- When a quality incident (wrong output, service outage, etc.) occurs, trace the cause through after-the-fact analysis.
- What a good postmortem covers:
  - What happened and when it was discovered.
  - Why offline evaluation or the gate failed to catch this problem.
  - What to add to the evaluation set, gate, and monitoring to prevent recurrence.
- The result of a postmortem usually leads to **adding new cases to the regression set**. A pattern missed once is made to be caught at the gate from then on.

> ⚠️ **Trap**: Some people judge "we passed offline evaluation, so it is safe" and skip production monitoring. An evaluation set is ultimately a sample made in the past, so it can miss new failure types. The two stages do not replace each other.

## 📖 Glossary

- **Offline evaluation** : The stage of checking the performance of a model or prompt on a fixed test set before deployment.
- **Production monitoring** : The stage of continuously observing quality, failure rate, and latency in real traffic after deployment.
- **Release gate** : The set of criteria (regression set, cost and latency checks, etc.) a change must pass before deployment.
- **Canary** : A method of releasing a change to only a portion of traffic first, rather than all of it, to find problems on a small scale first.
- **Regression set** : An evaluation set that collects previously confirmed cases. Re-run on every change to check that performance has not dropped.
- **Postmortem** : The procedure of tracing the cause after an incident and reflecting preventive measures into evaluation, gates, and monitoring.

## 📝 Practice Questions

**Question 1.** What is the most appropriate reason for releasing a change that passed offline evaluation to only a portion of traffic first rather than deploying it to all traffic immediately?

A) It is a marketing strategy to limit the number of users  
B) To increase model response speed  
C) To save cost  
D) To find, on a small scale first, problems in real traffic that the evaluation set missed  

**Answer: D**  
Explanation: The canary approach is a mechanism to find problems arising from the diverse patterns of real traffic that the evaluation set could not capture, on a small scale before they affect all users.

---

**Question 2.** What is the most appropriate risk of doing only offline evaluation and skipping production monitoring?

A) Cost increases automatically  
B) Deployment itself becomes impossible  
C) You may miss problems that arise from real usage patterns absent from the test set  
D) The regression set is deleted automatically  

**Answer: C**  
Explanation: An evaluation set is a fixed sample made in the past, so it cannot capture all the diversity of real traffic. Production monitoring is what finds problems arising in that gap.

---

**Question 3.** What is the most appropriate action a postmortem generally leads to?

A) Replacing the person in charge  
B) Adding the missed case to the regression set so that it is caught at the gate from then on  
C) Halting all changes  
D) Halting production monitoring  

**Answer: B**  
Explanation: A postmortem analyzes why the existing evaluation and gate failed to catch the problem, and leads toward preventing recurrence by adding that case to the regression set.
