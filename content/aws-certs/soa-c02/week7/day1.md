<!-- layout: steps -->
# Day 1 - ECS·EKS 배포, ECR 이미지, Container Insights

오늘은 컨테이너 배포를 본다. 이미지 저장소 ECR, ECS와 EKS 배포, 로그와 지표다.

## 1. ECR

Amazon Elastic Container Registry(ECR)는 계정·리전별 프라이빗 레지스트리다. 푸시 과정은 다음과 같다.

| 유형 | 검사 대상 | 시점 |
|------|------|------|
| **기본 스캔(Basic)** | 운영체제 취약점 | 푸시 시 또는 수동 |
| **향상된 스캔(Enhanced, Amazon Inspector)** | 운영체제와 프로그래밍 언어 패키지 | 푸시 시 또는 지속, 결과를 EventBridge 이벤트로 전달 |

```demo
w7d1-1-soa-c02
```

<!-- more -->
"내 노트북에서는 되는데"는 컨테이너가 풀려던 문제다. 이미지를 한 번 만들어 어디서나 똑같이 실행한다. 그러나 운영으로 넘어오면 질문이 자리를 옮길 뿐이다. 지금 실제로 돌고 있는 이미지는 무엇인가? 새 태스크는 왜 시작하자마자 멈추는가? 어떻게 되돌리는가? 컨테이너가 메모리를 너무 많이 쓰면 누가 알려 주는가?

오늘은 이미지가 레지스트리에서 실행 중인 서비스가 되기까지를 따라간다. Amazon ECR이 저장하고, Amazon ECS나 Amazon EKS가 배포하고, CloudWatch 에이전트와 Container Insights가 지켜본다.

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

### 태그, 다이제스트, 불변성

`latest` 같은 태그는 옮겨 다닐 수 있는 이름표다. **다이제스트**(`sha256:...`)는 정확히 하나의 이미지를 가리킨다. **태그 불변성**을 켜면 이미 있는 태그를 다시 푸시할 때 `ImageTagAlreadyExistsException`으로 실패한다. 그래서 `1.4.2`는 항상 같은 바이트이고, `1.4.2`로의 롤백을 믿을 수 있다. 필터로 일부 태그를 불변성에서 제외할 수도 있다.

### 스캔

### 수명 주기 정책

빌드할 때마다 이미지가 늘고 저장 공간은 끝없이 커진다. 수명 주기 정책은 기간이나 개수를 기준으로 이미지를 만료(또는 아카이브)한다. 우선순위 숫자가 작은 규칙이 이긴다.

```json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "릴리스 이미지는 최근 20개만 유지",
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
      "description": "태그 없는 이미지는 14일 후 삭제",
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

만료된 이미지는 되돌릴 수 없으므로 적용 전에 미리 보기(`start-lifecycle-policy-preview`)를 실행한다. 적용한 뒤에는 대상 이미지가 24시간 안에 처리된다.

```bash
aws ecr put-lifecycle-policy \
  --repository-name orders-api \
  --lifecycle-policy-text file://lifecycle.json
```
<!-- /more -->

## 2. ECS 배포

**태스크 정의**는 컨테이너(이미지, CPU, 메모리, 포트, 로깅)를 기술하며 리비전으로 버전이 관리된다. **서비스**는 한 리비전의 태스크를 원하는 개수만큼 AWS Fargate나 EC2 인스턴스에서 유지한다. 배포란 서비스가 새 리비전을 가리키게 하는 것이다.

| 역할 | 사용 주체 | 필요한 작업 |
|------|------|------|
| **태스크 실행 역할** | 나를 대신하는 ECS | ECR에서 이미지 가져오기, `awslogs`로 로그 쓰기, 태스크 정의가 참조하는 비밀 읽기 |
| **태스크 역할** | 애플리케이션 코드 | S3, DynamoDB 같은 AWS 서비스 호출 |

```demo
w7d1-2-soa-c02
```

```check
q: ECS 태스크가 ECR 이미지를 받는 권한은 어디에?
- 태스크 역할
+ 태스크 실행 역할
- ECS 서비스 이름
why: 실행 역할은 이미지와 로그, 태스크 역할은 앱 권한입니다.
```

<!-- more -->
헷갈리기 쉬운 IAM 역할이 두 개 있다.

### 롤링 업데이트

기본 전략은 태스크를 점진적으로 교체하며, 원하는 태스크 수에 대한 두 비율로 범위를 정한다.

- `minimumHealthyPercent`: 배포 중 유지할 실행 태스크의 하한(올림)
- `maximumPercent`: 실행 태스크의 상한(내림)

원하는 태스크가 4개일 때 `100`/`200`이면 새 태스크 4개를 먼저 띄우고 옛 태스크를 멈춘다. 용량 손실은 없지만 일시적으로 두 배가 필요하다. `50`/`100`이면 2개를 먼저 멈추고 2개를 띄운다. 추가 용량은 필요 없지만 한동안 처리량이 절반이다. 태스크 하나를 띄우거나 멈출 여지조차 없는 값이면 배포가 멈춘다.

### 서킷 브레이커와 알람

보호 장치가 없으면 깨진 이미지는 실패하는 태스크를 끝없이 만든다. **배포 서킷 브레이커**는 `RUNNING`에 도달하지 못하거나 상태 확인에 실패한 태스크를 세다가 임계값에 이르면 배포를 `FAILED`로 표시하고, 롤백을 켜 두면 마지막으로 완료된 배포로 돌아간다. **CloudWatch 배포 알람**은 다른 경우, 즉 태스크는 도는데 동작이 나쁜 경우를 맡는다.

```bash
aws ecs update-service \
  --cluster prod \
  --service orders-api \
  --task-definition orders-api:42 \
  --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200"
```

애플리케이션 기동이 느리면 서비스의 **상태 확인 유예 기간**을 설정해, 초기의 로드 밸런서 상태 확인 실패를 ECS가 무시하게 한다. 기본값은 0이다.

### 그 밖의 전략

| 전략 | 트래픽 동작 | 롤백 |
|------|------|------|
| **ROLLING** | 태스크를 순차 교체 | 이전 리비전을 다시 배포하므로 몇 분 걸림 |
| **BLUE_GREEN** | 새 태스크 세트를 띄운 뒤 운영 트래픽을 한 번에 전환 | bake time 동안 옛 태스크가 남아 있어 빠름 |
| **LINEAR** | 같은 비율씩 단계적으로 전환 | 전환·bake time 중에는 빠름 |
| **CANARY** | 소량을 먼저 보낸 뒤 나머지를 한 번에 전환 | 카나리 기간에는 빠름 |

이 전략들은 ECS 배포 컨트롤러에 내장되어 있다. 로드 밸런서를 쓰면 대상 그룹 두 개를 사용하며, 수명 주기 후크(예: Lambda 함수)로 green 리비전을 검증할 수 있다. ECS는 **AWS CodeDeploy**를 통한 블루/그린도 지원하며, 이는 2일차에서 다룬다.

### 배포 지켜보기

"멈춘 것인가, 아직 진행 중인가"는 서비스 이벤트와 배포 상태가 답해 준다.

```bash
# 최근 서비스 이벤트: 배치 실패, 상태 확인 실패, 안정 상태 도달
aws ecs describe-services --cluster prod --services orders-api \
  --query 'services[0].events[:10].message' --output table

# 중지된 태스크와 그 이유
aws ecs list-tasks --cluster prod --service-name orders-api --desired-status STOPPED
aws ecs describe-tasks --cluster prod --tasks <task-id> \
  --query 'tasks[0].[stoppedReason,containers[0].reason]'
```

지켜보는 대신 통지를 받으려면, ECS 배포의 `SERVICE_DEPLOYMENT_FAILED` 이벤트에 대한 EventBridge 규칙을 만들어 SNS로 보낸다.

```json
{
  "source": ["aws.ecs"],
  "detail-type": ["ECS Deployment State Change"],
  "detail": { "eventName": ["SERVICE_DEPLOYMENT_FAILED"] }
}
```

놀라게 하는 지점이 하나 있다. ECS는 배포를 시작할 때 이미지 태그를 **다이제스트**로 확정하고, 그 배포의 태스크는 계속 그 다이제스트를 쓴다. 같은 태그로 새 이미지를 푸시해도 실행 중인 서비스는 바뀌지 않는다. 새 리비전을 등록하거나 `aws ecs update-service --force-new-deployment`로 태그를 다시 확정해야 한다.

### 태스크가 시작하지 않을 때

먼저 중지 사유를 읽는다(`aws ecs describe-tasks`).

| 증상 | 흔한 원인 |
|------|------|
| `CannotPullContainerError` | ECR로 가는 경로 없음, 가져오기 권한 부족, 이미지 이름이나 태그 오류 |
| `ResourceInitializationError` | 비밀을 가져오거나 로깅 엔드포인트에 연결하지 못함: 권한 또는 네트워크 |
| `OutOfMemoryError` | 컨테이너가 메모리 한도를 초과 |
| 시작했다가 반복 교체 | 로드 밸런서 상태 확인 실패 또는 유예 기간 부족 |

NAT Gateway가 없는 프라이빗 서브넷의 태스크가 ECR에서 이미지를 가져오려면 VPC 엔드포인트가 필요하다. 인터페이스 엔드포인트 `ecr.api`와 `ecr.dkr`, 그리고 **S3 게이트웨이 엔드포인트**다. 이미지 레이어가 S3에 저장되기 때문이다. `awslogs` 드라이버를 쓰면 CloudWatch Logs 엔드포인트도 필요하다. 가져오기 권한은 Fargate에서는 태스크 실행 역할에, EC2에서는 컨테이너 인스턴스 역할에 있어야 한다.
<!-- /more -->

## 3. EKS 배포

EKS는 Kubernetes 컨트롤 플레인을 운영해 주고, 배포는 Kubernetes 객체로 한다. `Deployment`는 `maxSurge`(추가로 허용하는 Pod)와 `maxUnavailable`(빠져도 되는 Pod)로 제어하는 롤링 업데이트를 수행한다. 새 Pod이 언제 트래픽을 받을지는 **readiness probe**가 정한다. 제대로 된 probe가 없으면 "성공한" 롤아웃이 준비되지 않은 애플리케이션으로 요청을 보낼 수 있다.

- 컨트롤 플레인은 **한 번에 마이너 버전 하나씩** 올린다. 그다음 노드, 그다음 VPC CNI·CoreDNS·`kube-proxy` 같은 애드온을 올린다. 업그레이드는 7일 안에는 롤백할 수 있다.
- **관리형 노드 그룹** 업데이트는 새 노드를 띄운 뒤 옛 노드를 cordon하고 drain한다. `default` 전략은 용량을 먼저 늘리고, `minimal` 전략은 먼저 제거한다. 후자는 구하기 어렵거나 비싼 인스턴스 유형에 맞다.
- Pod을 15분 안에 축출하지 못하면 업데이트가 `PodEvictionFailure`로 실패한다. 지나치게 엄격한 PodDisruptionBudget이 흔한 원인이다. force 옵션은 Pod을 강제로 삭제한다.

<!-- more -->
```bash
aws eks update-kubeconfig --name prod --region ap-northeast-2

kubectl set image deployment/orders-api \
  app=123456789012.dkr.ecr.ap-northeast-2.amazonaws.com/orders-api:1.4.2
kubectl rollout status deployment/orders-api
kubectl rollout undo deployment/orders-api     # 이전 리비전으로 되돌리기
kubectl describe pod <pod-name>                # 이벤트: ImagePullBackOff, OOMKilled, probe 실패
```

Kubernetes API **접근 권한**은 **EKS access entry**로 IAM 보안 주체에 부여한다. 레거시 `aws-auth` ConfigMap을 직접 편집하던 방식을 대신하는 권장 방법이다. "콘솔에서는 클러스터가 보이는데 `kubectl`은 unauthorized"라면 access entry 문제다.

```bash
aws eks create-access-entry --cluster-name prod \
  --principal-arn arn:aws:iam::123456789012:role/Developers

aws eks associate-access-policy --cluster-name prod \
  --principal-arn arn:aws:iam::123456789012:role/Developers \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \
  --access-scope type=cluster
```

### 업그레이드

```bash
aws eks update-cluster-version --name prod --kubernetes-version <다음-마이너-버전>
aws eks update-nodegroup-version --cluster-name prod --nodegroup-name general
```
<!-- /more -->

## 4. 에이전트와 로그

기본 서비스 지표는 ECS 서비스의 CPU와 메모리는 보여 주지만, 어느 태스크나 컨테이너가 문제인지는 알려 주지 않는다. **CloudWatch Container Insights**는 클러스터, 서비스, 태스크, Pod 수준의 지표를 수집한다.

- 성능 데이터는 `/aws/ecs/containerinsights/<cluster-name>/performance`에 쌓인다.
- EC2 기반 클러스터의 **인스턴스 수준** 지표를 모으려면 CloudWatch 에이전트를 **데몬 서비스**(인스턴스당 태스크 하나)로 실행한다. 태스크 역할에 `CloudWatchAgentServerPolicy`가 필요하다. Fargate는 데몬 스케줄링을 지원하지 않는다.
- 컨테이너 로그는 저절로 남지 않는다. 태스크 정의에 로그 드라이버를 설정한다. CloudWatch Logs로 보내려면 `awslogs`, 다른 곳으로 보내려면 FireLens를 쓴다.

<!-- more -->
### ECS

```bash
# 기존 클러스터에 enhanced observability Container Insights 켜기
aws ecs update-cluster-settings \
  --cluster prod \
  --settings name=containerInsights,value=enhanced

# 새 클러스터의 기본값으로 설정
aws ecs put-account-setting --name containerInsights --value enhanced
```

### EKS

**Amazon CloudWatch Observability** 애드온은 지표용 CloudWatch 에이전트와 컨테이너 로그용 Fluent Bit을 설치한다.

```bash
aws eks create-addon \
  --cluster-name prod \
  --addon-name amazon-cloudwatch-observability \
  --pod-identity-associations serviceAccount=cloudwatch-agent,roleArn=arn:aws:iam::123456789012:role/CloudWatchAgentEKS
```

역할에는 `CloudWatchAgentServerPolicy`가 필요하고, EKS Pod Identity를 쓰려면 클러스터에 Pod Identity 에이전트가 있어야 한다. 애플리케이션 로그는 `/aws/containerinsights/<cluster-name>/application`으로 간다. 설치 후 데이터가 없으면 권한부터, 그다음 에이전트 Pod이 실행 중인지 확인한다.
<!-- /more -->

## 요약

태그 불변성, 스캔, 수명 주기 정책으로 이미지를 추적 가능하게 유지한다. ECS에서는 `minimumHealthyPercent`와 `maximumPercent`를 의도를 갖고 정하고 서킷 브레이커를 켠다. EKS에서는 readiness probe에 의존하고 마이너 버전을 하나씩 올린다. Container Insights와 로그 수집은 장애가 난 뒤가 아니라 나기 전에 켠다.

<!-- more -->
다음은 CodeDeploy다. EC2, Lambda, ECS의 트래픽을 어떻게 옮기는지, AppSpec 후크와 알람이 배포를 계속할지 어떻게 정하는지 본다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** NAT Gateway가 없는 프라이빗 서브넷의 Fargate 태스크가 `CannotPullContainerError`로 멈춘다. 이미지는 ECR에 있고 태스크 실행 역할에는 가져오기 권한이 있다. VPC에는 `ecr.api`와 `ecr.dkr` 인터페이스 엔드포인트가 있다. 빠진 것은?

A) ECR 리포지토리의 퍼블릭 IP 주소
B) 태스크 서브넷 라우팅 테이블의 Amazon S3 게이트웨이 엔드포인트
C) 태스크 역할의 `ecr:DescribeRepositories` 권한
D) 리포지토리의 수명 주기 정책

**정답: B**
해설: ECR은 이미지 레이어를 S3에 저장하므로, 프라이빗 태스크에는 ECR 엔드포인트 두 개 외에 S3 게이트웨이 엔드포인트가 필요하다. 리포지토리에 퍼블릭 IP 설정은 없다. 이미지 가져오기는 태스크 역할이 아니라 실행 역할을 쓴다. 수명 주기 정책은 이미지를 삭제하거나 아카이브할 뿐이다.

---

**문제 2.** ECS 서비스가 태스크 4개를 돌리는데, 용량에는 태스크를 하나도 더 올릴 수 없다. 배포가 멈춰 있다. 롤링 업데이트가 가능한 배포 구성은?

A) `minimumHealthyPercent=100`, `maximumPercent=200`
B) `minimumHealthyPercent=100`, `maximumPercent=100`
C) `minimumHealthyPercent=100`, `maximumPercent=125`
D) `minimumHealthyPercent=50`, `maximumPercent=100`

**정답: D**
해설: 여유 용량이 없으면 새 태스크를 띄우기 전에 먼저 멈춰야 하며, `50`/`100`이면 2개씩 가능하다. B는 멈추는 것도 띄우는 것도 허용하지 않는다. A와 C는 새 태스크를 먼저 띄워야 하는데 올릴 자리가 없다.

---

**문제 3.** ECS 서비스에 잘못된 이미지가 배포되어 태스크가 계속 시작에 실패한다. 팀은 ECS가 배포를 중단하고 마지막 정상 배포로 자동으로 돌아가기를 원한다. 무엇을 켜야 하는가?

A) 롤백을 포함한 배포 서킷 브레이커
B) ECR 리포지토리의 향상된 스캔
C) 더 긴 서비스 상태 확인 유예 기간
D) enhanced observability Container Insights

**정답: A**
해설: 서킷 브레이커는 실패한 태스크를 세어 배포를 실패로 표시하고, 롤백을 켜면 마지막으로 완료된 배포를 다시 배포한다. 스캔은 취약점을 찾고, 유예 기간은 상태 확인 판정을 늦출 뿐이며, Container Insights는 관찰만 하고 롤백하지 않는다.

---

**문제 4.** ECS 태스크의 애플리케이션이 DynamoDB 테이블에 쓸 때 `AccessDenied`를 받는다. 이미지 가져오기와 로그 기록은 정상이다. 권한을 어디에 추가해야 하는가?

A) 태스크 실행 역할
B) ECR 리포지토리 정책
C) 태스크 역할
D) CloudWatch 로그 그룹의 리소스 정책

**정답: C**
해설: 애플리케이션 코드가 호출하는 AWS API는 태스크 역할을 쓴다. 실행 역할은 이미지 가져오기와 로그 전송처럼 ECS가 태스크를 시작하며 하는 일을 담당하는데, 이미 정상 동작한다. 나머지 둘은 리포지토리와 로그 그룹에 대한 접근을 제어한다.

---

**문제 5.** 팀이 이미지 태그 `v2`로 롤백했는데 예전 버그가 그대로였다. 누군가 같은 태그로 새 빌드를 푸시했기 때문이다. 재발을 막는 방법은?

A) 리포지토리의 태그 불변성을 켠다
B) 태그마다 최신 이미지만 남기는 수명 주기 정책을 추가한다
C) 리포지토리의 푸시 시 스캔을 켠다
D) 항상 최신 빌드를 쓰도록 `latest` 태그로 배포한다

**정답: A**
해설: 불변성을 켜면 기존 태그의 푸시가 거부되므로 태그는 항상 같은 이미지를 가리킨다. 수명 주기 정책은 이미지를 삭제할 뿐 덮어쓰기를 막지 못하고, 스캔은 취약점을 보고하며, `latest`는 실행 중인 버전을 더 알기 어렵게 만든다.

---

**문제 6.** 운영자가 EKS 클러스터에 CloudWatch Observability 애드온을 설치했고 에이전트 Pod도 실행 중인데, 지표와 로그가 CloudWatch에 들어오지 않는다. 가장 가능성 높은 원인은?

A) 클러스터의 Deployment에 `maxSurge`가 설정되지 않았다
B) ECS `containerInsights` 계정 설정이 `enhanced`가 아니다
C) ECR 리포지토리의 태그 불변성이 켜져 있다
D) 에이전트가 쓰는 역할에 `CloudWatchAgentServerPolicy`가 없다

**정답: D**
해설: 에이전트가 CloudWatch로 데이터를 보내려면 Pod Identity, 서비스 계정 역할, 노드 역할 중 하나로 IAM 권한을 받아야 한다. `maxSurge`는 롤아웃에 영향을 주고, ECS 계정 설정은 EKS에 적용되지 않으며, 태그 불변성은 원격 측정과 무관하다.

---

**문제 7.** EKS 관리형 노드 그룹 업데이트가 `PodEvictionFailure`로 실패했다. 운영자가 가장 먼저 확인할 것은?

A) ECR 수명 주기 정책이 옛 이미지를 만료했는지
B) 엄격한 PodDisruptionBudget이 Pod 축출을 막는지
C) 컨트롤 플레인을 마이너 버전 두 개씩 올릴 수 있는지
D) 노드 그룹 사용자에 대한 access entry가 있는지

**정답: B**
해설: 업데이트 중에는 노드를 drain하며, Pod이 15분 안에 빠지지 않으면 업데이트가 실패한다. 지나치게 엄격한 PodDisruptionBudget이나 한 Pod에 겹친 여러 budget이 흔한 이유다. 컨트롤 플레인은 마이너 버전 하나씩 올리며, 이미지 만료나 사용자 접근 권한은 축출을 막지 않는다.
