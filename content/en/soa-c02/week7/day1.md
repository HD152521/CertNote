# Day 1 - ECS and EKS Deployments, ECR Images, and Container Insights

"It works on my laptop" is the problem containers were meant to solve: build one image, run it everywhere. In operations the questions simply move. Which image is actually running? Why does the new task stop seconds after it starts? How do you roll back? And when a container uses too much memory, who tells you?

Today follows an image from the registry to a running service: Amazon ECR stores it, Amazon ECS or Amazon EKS deploys it, and CloudWatch agents with Container Insights watch it.

![Flow of an image going through ECR to ECS or EKS and being watched by CloudWatch](/diagrams/en/soa-c02-w7-image-to-service.svg)

## Amazon ECR: Where Images Live

Amazon Elastic Container Registry (ECR) is a private registry per account and Region. A push looks like this:

```bash
REGISTRY=123456789012.dkr.ecr.ap-northeast-2.amazonaws.com

aws ecr create-repository \
  --repository-name orders-api \
  --image-tag-mutability IMMUTABLE

aws ecr get-login-password --region ap-northeast-2 |
  docker login --username AWS --password-stdin $REGISTRY

docker build -t orders-api:1.4.2 .
docker tag orders-api:1.4.2 $REGISTRY/orders-api:1.4.2
docker push $REGISTRY/orders-api:1.4.2
```

### Tags, digests, and immutability

A tag such as `latest` is a movable label. A **digest** (`sha256:...`) identifies exactly one image. With **tag immutability** on, pushing an existing tag again fails with `ImageTagAlreadyExistsException`, so `1.4.2` always means the same bytes and a rollback to `1.4.2` is trustworthy. ECR can also exclude chosen tags from immutability with filters.

### Scanning

| Type | Scans | When |
|------|------|------|
| **Basic scanning** | Operating system vulnerabilities | On push or manually |
| **Enhanced scanning** (Amazon Inspector) | OS and programming language packages | On push or continuously, with EventBridge events for findings |

### Lifecycle policies

Every build adds an image, and storage grows without limit. A lifecycle policy expires (or archives) images by age or count. Rules with a lower priority number win.

```json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Keep the last 20 release images",
      "selection": {
        "tagStatus": "tagged",
        "tagPatternList": ["1.*"],
        "countType": "imageCountMoreThan",
        "countNumber": 20
      },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "Remove untagged images after 14 days",
      "selection": {
        "tagStatus": "untagged",
        "countType": "sinceImagePushed",
        "countUnit": "days",
        "countNumber": 14
      },
      "action": { "type": "expire" }
    }
  ]
}
```

Run a preview before applying it (`start-lifecycle-policy-preview`), because expired images are gone. Once applied, eligible images are processed within 24 hours.

```bash
aws ecr put-lifecycle-policy \
  --repository-name orders-api \
  --lifecycle-policy-text file://lifecycle.json
```

## Deploying on Amazon ECS

A **task definition** describes containers (image, CPU, memory, ports, logging) and is versioned by revision. A **service** keeps a desired number of tasks running from one revision, on AWS Fargate or on EC2 instances. Deploying means pointing the service at a new revision.

Two IAM roles are easy to confuse:

| Role | Used by | Needed for |
|------|------|------|
| **Task execution role** | ECS itself, on your behalf | Pulling from ECR, writing logs with `awslogs`, reading secrets referenced in the task definition |
| **Task role** | Your application code | Calling AWS services such as S3 or DynamoDB |

### Rolling updates

The default strategy replaces tasks gradually, bounded by two percentages of the desired count.

- `minimumHealthyPercent`: the floor of running tasks during the deployment (rounded up)
- `maximumPercent`: the ceiling of running tasks (rounded down)

With 4 desired tasks, `100`/`200` starts 4 new tasks before stopping the old ones: no capacity loss, but temporary double capacity. With `50`/`100`, ECS stops 2 first and then starts 2: no extra capacity, but half the throughput for a while. If the values leave no room to start or stop even one task, the deployment stalls.

### Circuit breaker and alarms

Without protection, a broken image produces an endless cycle of failing tasks. The **deployment circuit breaker** counts tasks that fail to reach `RUNNING` or fail health checks, marks the deployment `FAILED` at a threshold, and with rollback enabled returns to the last completed deployment. **CloudWatch deployment alarms** cover the other case: tasks that run but behave badly.

```bash
aws ecs update-service \
  --cluster prod \
  --service orders-api \
  --task-definition orders-api:42 \
  --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200"
```

If the application is slow to start, set the service's **health check grace period** so that ECS ignores early load balancer health check failures. Its default is 0.

### Other strategies

| Strategy | Traffic behavior | Rollback |
|------|------|------|
| **ROLLING** | Tasks replaced in place | Takes minutes: previous revision is deployed again |
| **BLUE_GREEN** | New task set is scaled up, then all production traffic shifts | Fast while the old tasks are kept for the bake time |
| **LINEAR** | Traffic shifts in equal increments | Fast during the shift and bake time |
| **CANARY** | A small share first, then the rest at once | Fast during the canary period |

These are built into the ECS deployment controller. With a load balancer they use two target groups, and lifecycle hooks (for example Lambda functions) can validate the green revision. ECS also supports blue/green through **AWS CodeDeploy**, which Day 2 covers.

### Watching a deployment

A service event list and the deployment state answer "is it stuck or still working?".

```bash
# Latest service events: placement failures, health check failures, steady state
aws ecs describe-services --cluster prod --services orders-api \
  --query 'services[0].events[:10].message' --output table

# Stopped tasks and their reasons
aws ecs list-tasks --cluster prod --service-name orders-api --desired-status STOPPED
aws ecs describe-tasks --cluster prod --tasks <task-id> \
  --query 'tasks[0].[stoppedReason,containers[0].reason]'
```

To be told rather than to watch, create an EventBridge rule for the `SERVICE_DEPLOYMENT_FAILED` event of ECS deployments and send it to SNS.

```json
{
  "source": ["aws.ecs"],
  "detail-type": ["ECS Deployment State Change"],
  "detail": { "eventName": ["SERVICE_DEPLOYMENT_FAILED"] }
}
```

One subtlety causes surprises. ECS resolves an image tag to a **digest** when a deployment starts, and tasks of that deployment keep using it. Pushing a new image under the same tag does not update a running service. Register a new revision, or run `aws ecs update-service --force-new-deployment` to resolve the tag again.

### Why a task will not start

Read the stopped reason first (`aws ecs describe-tasks`).

| Symptom | Common causes |
|------|------|
| `CannotPullContainerError` | No route to ECR, missing pull permission, wrong image name or tag |
| `ResourceInitializationError` | The task cannot fetch a secret or reach a logging endpoint: permissions or network |
| `OutOfMemoryError` | The container exceeds its memory limit |
| Starts, then is replaced repeatedly | Load balancer health check failing, or grace period too short |

A task in a private subnet without a NAT gateway needs VPC endpoints to pull from ECR: the interface endpoints `ecr.api` and `ecr.dkr` plus an **S3 gateway endpoint**, because image layers are stored in S3. With the `awslogs` driver it also needs a CloudWatch Logs endpoint. The pull permission belongs to the task execution role on Fargate, and to the container instance role on EC2.

## Deploying on Amazon EKS

EKS runs the Kubernetes control plane; you deploy with Kubernetes objects. A `Deployment` performs a rolling update controlled by `maxSurge` (extra Pods allowed) and `maxUnavailable` (Pods that may be missing). A **readiness probe** decides when a new Pod receives traffic, so without a good one, "successful" rollouts can send requests to an application that is not ready.

```bash
aws eks update-kubeconfig --name prod --region ap-northeast-2

kubectl set image deployment/orders-api \
  app=123456789012.dkr.ecr.ap-northeast-2.amazonaws.com/orders-api:1.4.2
kubectl rollout status deployment/orders-api
kubectl rollout undo deployment/orders-api     # back to the previous revision
kubectl describe pod <pod-name>                # events: ImagePullBackOff, OOMKilled, probe failures
```

**Access** to the Kubernetes API is granted to IAM principals with **EKS access entries**, the recommended replacement for editing the legacy `aws-auth` ConfigMap. "I can see the cluster in the console but `kubectl` says unauthorized" is an access entry problem.

```bash
aws eks create-access-entry --cluster-name prod \
  --principal-arn arn:aws:iam::123456789012:role/Developers

aws eks associate-access-policy --cluster-name prod \
  --principal-arn arn:aws:iam::123456789012:role/Developers \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \
  --access-scope type=cluster
```

### Upgrades

- The control plane moves **one minor version at a time**. After it, upgrade the nodes, then add-ons such as VPC CNI, CoreDNS, and `kube-proxy`. An upgrade can be rolled back within 7 days.
- A **managed node group** update launches new nodes, then cordons and drains old ones. The `default` strategy adds capacity first; the `minimal` strategy removes first, which suits scarce or expensive instance types.
- If Pods cannot be evicted within 15 minutes, the update fails with `PodEvictionFailure`. A too strict PodDisruptionBudget is the usual cause. A force option deletes the Pods anyway.

```bash
aws eks update-cluster-version --name prod --kubernetes-version <next-minor-version>
aws eks update-nodegroup-version --cluster-name prod --nodegroup-name general
```

## Agents, Logs, and Container Insights

Basic service metrics show CPU and memory of an ECS service, but not which task or container is the problem. **CloudWatch Container Insights** collects metrics at cluster, service, task, and Pod level.

### ECS

```bash
# Existing cluster: turn on Container Insights with enhanced observability
aws ecs update-cluster-settings \
  --cluster prod \
  --settings name=containerInsights,value=enhanced

# Make it the default for new clusters
aws ecs put-account-setting --name containerInsights --value enhanced
```

- Performance data lands in `/aws/ecs/containerinsights/<cluster-name>/performance`.
- To collect **instance-level** metrics on EC2-backed clusters, run the CloudWatch agent as a **daemon service**, one task per instance. Its task role needs `CloudWatchAgentServerPolicy`. Fargate does not support daemon scheduling.
- Container logs do not appear by themselves. Configure a log driver in the task definition: `awslogs` for CloudWatch Logs, or FireLens to route elsewhere.

### EKS

The **Amazon CloudWatch Observability** add-on installs the CloudWatch agent for metrics and Fluent Bit for container logs.

```bash
aws eks create-addon \
  --cluster-name prod \
  --addon-name amazon-cloudwatch-observability \
  --pod-identity-associations serviceAccount=cloudwatch-agent,roleArn=arn:aws:iam::123456789012:role/CloudWatchAgentEKS
```

The role needs `CloudWatchAgentServerPolicy`, and EKS Pod Identity requires the Pod Identity agent on the cluster. Application logs go to `/aws/containerinsights/<cluster-name>/application`. If no data appears after installation, check the permissions first, then whether the agent Pods are running.

## Summary

Keep images traceable with immutable tags, scans, and lifecycle policies. On ECS, size `minimumHealthyPercent` and `maximumPercent` deliberately and turn on the circuit breaker. On EKS, rely on readiness probes and upgrade one minor version at a time. Turn on Container Insights and log collection before the incident, not after it.

Next comes CodeDeploy: how to shift traffic for EC2, Lambda, and ECS, and how AppSpec hooks and alarms decide whether a deployment continues.

---

## 📝 Practice Questions

**Question 1.** A Fargate task in a private subnet with no NAT gateway stops with `CannotPullContainerError`. The image is in ECR and the task execution role has pull permissions. The VPC has interface endpoints for `ecr.api` and `ecr.dkr`. What is missing?

A) A public IP address on the ECR repository  
B) A gateway endpoint for Amazon S3 in the task's route tables  
C) The task role permission `ecr:DescribeRepositories`  
D) A lifecycle policy on the repository  

**Answer: B**  
Explanation: ECR stores image layers in S3, so a private task needs the S3 gateway endpoint in addition to the two ECR endpoints. A repository has no public IP setting. Pulling uses the execution role, not the task role. Lifecycle policies only remove or archive images.

---

**Question 2.** An ECS service runs 4 tasks on capacity that cannot host any additional task. Deployments stall. Which deployment configuration allows a rolling update?

A) `minimumHealthyPercent=100`, `maximumPercent=200`  
B) `minimumHealthyPercent=100`, `maximumPercent=100`  
C) `minimumHealthyPercent=100`, `maximumPercent=125`  
D) `minimumHealthyPercent=50`, `maximumPercent=100`  

**Answer: D**  
Explanation: With no spare capacity ECS must stop tasks before starting new ones, which `50`/`100` allows (2 at a time). B allows neither stopping nor starting. A and C require starting a new task first, for which there is no room.

---

**Question 3.** A bad image was deployed to an ECS service and tasks keep failing to start. The team wants ECS to stop the deployment and return to the last working one automatically. What should be enabled?

A) The deployment circuit breaker with rollback  
B) Enhanced scanning on the ECR repository  
C) A longer health check grace period on the service  
D) Container Insights with enhanced observability  

**Answer: A**  
Explanation: The circuit breaker counts failed tasks, marks the deployment as failed, and with rollback enabled redeploys the last completed deployment. Scanning finds vulnerabilities, a grace period only delays health check judgment, and Container Insights observes without rolling back.

---

**Question 4.** An application in an ECS task receives `AccessDenied` when it writes to a DynamoDB table. The image is pulled and logs are written normally. Where should the permission be added?

A) The task execution role  
B) The ECR repository policy  
C) The task role  
D) The CloudWatch log group resource policy  

**Answer: C**  
Explanation: AWS API calls made by application code use the task role. The execution role covers what ECS does to start the task, such as pulling the image and sending logs, which already works. The other two control access to the repository and the log group.

---

**Question 5.** A team rolled back to image tag `v2` but the old bug was still there, because someone had pushed a new build with the same tag. How can this be prevented?

A) Turn on tag immutability for the repository  
B) Add a lifecycle policy that keeps only the newest image with each tag  
C) Turn on scan on push for the repository  
D) Deploy with the `latest` tag so that the newest build is always used  

**Answer: A**  
Explanation: With immutability, pushing an existing tag is rejected, so a tag always refers to the same image. Lifecycle policies delete images and do not stop overwrites, scanning reports vulnerabilities, and `latest` makes the running version even harder to know.

---

**Question 6.** An operator installs the CloudWatch Observability add-on on an EKS cluster, and the agent Pods run, but no metrics or logs reach CloudWatch. What is the most likely cause?

A) The cluster's Deployments do not set `maxSurge`  
B) The ECS `containerInsights` account setting is not set to `enhanced`  
C) The ECR repository has tag immutability turned on  
D) The role used by the agent lacks `CloudWatchAgentServerPolicy`  

**Answer: D**  
Explanation: The agent needs IAM permission, granted through Pod Identity, a service account role, or the node role, to send data to CloudWatch. `maxSurge` affects rollouts, the ECS account setting does not apply to EKS, and tag immutability has no effect on telemetry.

---

**Question 7.** An EKS managed node group update fails with `PodEvictionFailure`. What should the operator check first?

A) Whether the ECR lifecycle policy expired the old image  
B) Whether a strict PodDisruptionBudget prevents Pods from being evicted  
C) Whether the control plane can be upgraded two minor versions at once  
D) Whether the cluster has an access entry for the node group's users  

**Answer: B**  
Explanation: During the update, nodes are drained, and if Pods do not leave within 15 minutes the update fails. An aggressive PodDisruptionBudget, or several budgets covering the same Pod, is the usual reason. The control plane moves one minor version at a time, and image expiry or user access do not block eviction.
