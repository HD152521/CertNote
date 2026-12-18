<!-- layout: steps -->
# Day 1 - ECS와 Fargate: 컨테이너를 "서버 없이" 돌린다는 말의 진짜 의미

오늘은 컨테이너다. ECS와 Fargate가 컨테이너를 어떻게 띄우고 유지하는지 본다.

## 1. 컨테이너의 정체

컨테이너는 마법이 아니라 리눅스 커널 두 기능의 조합이다. **네임스페이스(namespace)** 는 프로세스에게 "너만의 세상"을 보여준다.

- PID 네임스페이스는 컨테이너 안에서 자기 프로세스를 PID 1로 보게 한다.
- 네트워크 네임스페이스는 자기만의 네트워크 인터페이스·라우팅 테이블을 갖게 한다.
- 마운트 네임스페이스는 자기만의 파일시스템 뷰를 준다.

**cgroups(control groups)** 는 그 프로세스가 쓸 수 있는 자원(CPU, 메모리, I/O)에 천장을 씌운다. 즉 네임스페이스가 "보이는 것을 격리"하고 cgroups가 "쓸 수 있는 것을 제한"한다. 이 둘이 합쳐져 "한 커널 위에서 여러 격리된 실행 환경"이라는 컨테이너가 만들어진다.

이게 가상 머신(VM)과 결정적으로 다른 점이다. VM은 하이퍼바이저 위에 게스트 OS 커널을 통째로 올리지만, 컨테이너는 **호스트 커널을 공유**하고 그 위에서 격리만 한다. 그래서 컨테이너는 가볍고 빠르게 뜨지만(수백 ms), 커널을 공유하기 때문에 격리 강도는 VM보다 약하다. 이 "커널 공유로 인한 격리 약점"이 나중에 Fargate가 왜 특별한 격리 기술을 쓰는지의 출발점이 된다.

컨테이너 이미지는 **유니온 파일시스템(union filesystem)** 기반의 레이어 구조다. 베이스 이미지(예: `python:3.12-slim`) 위에 의존성 설치 레이어, 애플리케이션 코드 레이어가 차곡차곡 쌓이고, 각 레이어는 콘텐츠 해시로 식별된다. 이게 두 가지 이득을 준다. 첫째, **캐싱**: 코드만 바뀌면 코드 레이어만 다시 빌드·푸시하고 나머지는 재사용한다. 둘째, **공유**: 같은 베이스 레이어를 쓰는 여러 이미지가 디스크에서 그 레이어를 한 번만 저장한다. ECR이 "이미지 푸시 시 변경된 레이어만 업로드"하고, Docker가 "이미 받은 레이어는 다시 안 받는" 것이 모두 이 구조 덕분이다. Dockerfile에서 자주 바뀌는 명령(`COPY . .`)을 맨 아래 두라는 조언도 캐시 무효화를 줄이려는 것이다.

<!-- more -->
컨테이너는 "내 노트북에서는 되는데 서버에서는 안 된다"는 오래된 고통을 끝내려고 등장했다. 애플리케이션과 그것이 의존하는 라이브러리, 런타임, 환경 변수를 하나의 이미지로 봉인해서, 어디서 실행하든 똑같이 동작하게 만든다. 그런데 컨테이너 하나를 만드는 것과 수백 개의 컨테이너를 여러 서버에 걸쳐 띄우고, 죽으면 다시 살리고, 트래픽에 맞춰 늘렸다 줄이는 것은 완전히 다른 문제다. 이 "여러 컨테이너를 조율하는 일"이 컨테이너 오케스트레이션(container orchestration)이고, Amazon ECS는 AWS가 내놓은 답이다. Fargate는 거기서 한 걸음 더 나아가 "그 컨테이너를 올릴 서버조차 네가 관리하지 마라"는 서버리스 컨테이너 모델이다.

DVA-C03에서 ECS/Fargate/ECR은 배포(Deployment) 도메인의 핵심이다. 단순 암기(awsvpc 모드, executionRole vs taskRole)도 다루지만, 동작 원리를 묻는 시나리오도 있다. 예를 들면 "왜 Fargate가 awsvpc만 강제하는가", "executionRole과 taskRole을 헷갈리면 어떤 에러가 나는가", "ECR pull이 실패하는 근본 원인"이다.

이번 글은 네 가지를 다룬다.

- 컨테이너 격리가 리눅스 커널의 어떤 기능에서 나왔는지
- ECS의 제어 평면과 데이터 평면이 어떻게 분리되는지
- Fargate가 어떤 격리 기술로 "서버리스"를 실현하는지
- 두 IAM 역할이 갈라지는 근본 이유
<!-- /more -->

## 2. 두 평면

ECS를 이해하는 열쇠는 "스케줄링을 결정하는 두뇌"와 "실제 컨테이너가 도는 몸통"이 분리돼 있다는 것이다. 이건 분산 오케스트레이터의 보편적 구조다.

- **제어 평면(control plane)**: AWS가 완전 관리한다. 클러스터 상태를 저장하고, "어떤 태스크를 어느 인스턴스에 둘지" 스케줄링을 결정하며, 서비스의 원하는 개수(desired count)와 실제 개수를 맞춘다. 사용자는 이 부분을 운영하지 않는다.
- **데이터 평면(data plane)**: 컨테이너가 실제로 실행되는 컴퓨팅이다. 여기가 EC2냐 Fargate냐가 바로 "시작 유형(launch type)"의 갈림길이다.

핵심 구성 요소는 다음과 같이 계층을 이룬다.

- **클러스터(Cluster)**: 컴퓨팅 자원과 서비스를 담는 논리적 경계.
- **태스크 정의(Task Definition)**: 컨테이너 실행의 설계도. 이미지, CPU/메모리, 포트 매핑, 환경 변수, 로그 설정, 두 IAM 역할이 여기 들어간다. **불변(immutable)이고 버전이 매겨진다** — 수정하면 새 리비전(`my-app:2`)이 생긴다.
- **태스크(Task)**: 태스크 정의를 실제로 인스턴스화한 실행 단위. 한 태스크 안에 여러 컨테이너가 함께 뜰 수 있다(사이드카 패턴).
- **서비스(Service)**: 태스크의 개수를 유지하고, 죽으면 다시 띄우며, 로드 밸런서에 연결하고, 롤링 배포를 관리하는 장기 실행 관리자.

ECS 서비스가 "원하는 개수와 실제 개수를 끊임없이 맞추는" 동작은 쿠버네티스에서 유명해진 **조정 루프(reconciliation loop)** 패턴 그 자체다. "원하는 상태(desired state)"를 선언하면, 컨트롤러가 "현재 상태(current state)"를 관찰해 둘의 차이를 줄이는 행동을 반복한다. 태스크가 죽으면 실제 개수가 3에서 2로 줄고, 컨트롤러가 이 차이를 감지해 새 태스크를 띄워 다시 3으로 맞춘다. 이 "선언적(declarative) 모델"은 명령적(imperative) 모델("태스크를 띄워라"는 일회성 명령)보다 자가 치유에 강하다. CloudFormation의 스택 상태 관리, DynamoDB Auto Scaling, Auto Scaling Group이 모두 같은 철학이다.

> ⚠️ **함정**: 태스크 정의는 불변이고 버전이 매겨진다는 점이 시험 함정이다. "환경 변수를 바꾸려면?"의 답은 "기존 태스크 정의를 수정"이 아니라 "**새 리비전을 등록하고 서비스를 그 리비전으로 업데이트**"다. 또 서비스를 `:latest`처럼 특정 리비전 없이 업데이트하면 의도치 않은 배포가 일어날 수 있어, 보통 명시적 리비전 번호로 배포한다.

```demo
w12-planes-dva-c02
```

<!-- more -->
```json
{
  "family": "my-app",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::...:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::...:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "my-app",
      "image": "123456789.dkr.ecr.ap-northeast-2.amazonaws.com/my-app:latest",
      "portMappings": [{ "containerPort": 8080, "protocol": "tcp" }],
      "secrets": [
        {
          "name": "DB_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:...:secret:prod/myapp/db"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/my-app",
          "awslogs-region": "ap-northeast-2",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```
<!-- /more -->

## 3. Fargate의 격리

EC2 시작 유형과 Fargate의 표면적 차이는 "EC2를 내가 관리하느냐"지만, 그 밑에는 흥미로운 격리 기술이 있다. Fargate에서 사용자는 EC2 인스턴스를 보지도, 관리하지도 않는다. 그렇다고 AWS가 모든 고객의 컨테이너를 한 거대한 공유 커널 위에 그냥 올리면 격리가 위험하다 — 앞서 봤듯 컨테이너는 커널을 공유하므로 멀티테넌트 환경에서 격리 약점이 보안 문제가 된다.

AWS의 해법이 **Firecracker**다. Firecracker는 AWS가 만들어 오픈소스로 공개한 초경량 가상화 기술(microVM)로, "VM의 강한 격리"와 "컨테이너의 빠른 시작"을 동시에 잡으려는 것이다. 일반 VM이 수백 MB의 메모리 오버헤드와 수십 초의 부팅을 가지는 데 비해, Firecracker microVM은 **5MB 미만의 오버헤드로 125ms 안에** 뜬다. Fargate는 각 태스크(또는 작은 묶음)를 별도의 microVM에 넣어, 고객 간에 커널을 공유하지 않는 강한 격리를 제공하면서도 컨테이너처럼 빠르게 시작한다. "서버를 관리하지 않아도 되는" 마법의 정체는 이 microVM을 AWS가 대신 운영해주는 것이다.

| 특성 | EC2 시작 유형 | Fargate |
|------|--------------|---------|
| 데이터 평면 | 내가 EC2 직접 운영 | AWS가 microVM 운영 |
| 격리 | 호스트 커널 공유 | 태스크별 microVM(Firecracker) |
| 과금 | 인스턴스 시간(놀아도 과금) | 태스크의 vCPU·메모리·실행 시간 |
| 패치·AMI | 내 책임 | AWS 책임 |
| 네트워크 모드 | bridge/host/awsvpc/none 선택 | **awsvpc 강제** |
| 적합 | 비용 최적화, GPU·특수 하드웨어, 데몬 | 간편·빠른 확장, 운영 부담 최소 |

<!-- more -->
Firecracker는 Rust로 작성됐고, KVM(리눅스 커널 가상 머신) 위에서 동작한다. 핵심 설계는 "꼭 필요한 것만 남긴 최소 디바이스 모델"이다 — 일반 QEMU 기반 VM이 온갖 레거시 하드웨어를 에뮬레이트하는 것과 달리, Firecracker는 네트워크·블록·직렬 콘솔 등 극소수 디바이스만 제공한다. 공격 표면이 작아 보안이 강하고, 부팅할 게 적어 빠르다. Lambda도 같은 Firecracker를 쓴다 — 그래서 Lambda와 Fargate는 "서버리스 컴퓨팅"이라는 같은 뿌리를 공유한다. Firecracker는 "서버리스의 격리를 어떻게 안전하면서도 빠르게 만들 것인가"라는 질문에 대한 AWS의 답이다.
<!-- /more -->

## 4. 네트워크 모드

| 모드 | 동작 | 한계 |
|------|------|------|
| **bridge** | Docker 기본. 호스트의 가상 브리지에 NAT로 연결 | 포트 충돌, 성능 오버헤드 |
| **host** | 컨테이너가 호스트 네트워크를 직접 사용 | 격리 약함, 포트 공유 불가 |
| **awsvpc** | **태스크마다 자체 ENI(탄력적 네트워크 인터페이스)** 부여 | ENI 개수 한도 |
| **none** | 네트워크 없음 | 외부 통신 불가 |

awsvpc 모드에서 각 태스크는 VPC 안의 진짜 네트워크 인터페이스(ENI)를 자기 것으로 받는다. 그래서 태스크는 **자기만의 사설 IP**를 가지고, 보안 그룹을 태스크 단위로 붙일 수 있으며, VPC 흐름 로그에 개별적으로 잡힌다. 마치 태스크 하나하나가 작은 EC2 인스턴스처럼 네트워크에 존재한다. Fargate는 사용자에게 호스트를 노출하지 않으므로 host/bridge처럼 "호스트 네트워크"라는 개념을 줄 수가 없다 — 호스트가 보이지 않는데 그 호스트의 네트워크를 공유할 방법이 없다. 그래서 "태스크에 독립 ENI를 준다"는 awsvpc가 유일하게 일관된 선택이 된다.

awsvpc는 태스크마다 ENI를 쓰므로, 한 서브넷의 가용 IP가 부족하거나 EC2 인스턴스의 ENI 한도에 걸리면 "태스크를 띄울 수 없다"는 사고가 난다(EC2 시작 유형에서 특히). 시험에서 "Fargate 태스크가 시작 안 됨 + 서브넷 IP 고갈"이 보이면 답은 "더 큰 CIDR의 서브넷 추가" 계열이다. 또 awsvpc 태스크가 인터넷에서 ECR/Secrets Manager에 접근하려면 NAT 게이트웨이나 VPC 엔드포인트가 필요하다 — 프라이빗 서브넷에 두고 NAT 없이 두면 "이미지 pull 실패"가 난다.

<!-- more -->
네트워크 모드는 컨테이너가 네트워크를 어떻게 보느냐를 결정한다. EC2 시작 유형에서는 네 가지 중 고를 수 있지만, Fargate는 **awsvpc만** 쓴다. 이게 단순 제약이 아니라 Fargate 격리 모델의 필연적 결과다.
<!-- /more -->

## 5. 두 개의 역할

- **executionRole(태스크 실행 역할)**: 태스크를 **시작하는 동안 ECS 에이전트/인프라**가 쓴다. 컨테이너가 아직 뜨기도 전에 필요한 것들 — ECR에서 이미지 pull, CloudWatch Logs 그룹에 로그 스트림 생성, Secrets Manager/SSM에서 비밀 값을 가져와 환경 변수로 주입. 즉 "컨테이너를 무대에 올리기 위한 준비" 권한이다.
- **taskRole(태스크 역할)**: 태스크가 뜬 **뒤에 컨테이너 안의 애플리케이션 코드**가 쓴다. 앱이 DynamoDB에 쓰고, S3를 읽고, SQS를 폴링하고, 다른 SNS에 발행하는 — 런타임의 비즈니스 로직 권한이다.

시점으로 기억하면 명확하다. **executionRole = 시작 전 인프라가 쓰는 권한, taskRole = 실행 중 앱이 쓰는 권한.** 이미지가 ECR에서 안 받아지면 executionRole 문제고, 앱이 DynamoDB에서 AccessDenied를 받으면 taskRole 문제다.

대표적인 오류 두 가지. (1) Secrets Manager에서 DB 비밀번호를 환경 변수로 주입하도록 태스크 정의에 `secrets`를 넣었는데 **executionRole에 `secretsmanager:GetSecretValue` 권한이 없어** 태스크가 시작조차 안 되는 경우 — 이건 taskRole이 아니라 executionRole 문제다(주입은 시작 시점, 인프라가 한다). (2) 앱이 잘 떴는데 S3 업로드에서 AccessDenied — 이건 taskRole 문제다. 시험에서 "비밀 주입 실패"는 executionRole, "런타임 앱의 AWS 호출 실패"는 taskRole로 가르면 구분할 수 있다.

```demo
w12-roles-dva-c02
```

```check
q: 컨테이너 안의 코드가 S3를 읽으려면 권한을 어디에 줄까?
+ taskRole
- executionRole
- ECR 저장소 정책
why: executionRole은 시작할 때 ECS가 쓰는 역할입니다.
```

<!-- more -->
이 둘은 ECS 시험에서 헷갈리기 쉬운 짝이다. 핵심은 "**누가, 언제, 무엇을 위해** 권한을 쓰느냐"가 시점상 완전히 다르다는 것이다.

이 분리는 **최소 권한 원칙(Principle of Least Privilege)** 의 깔끔한 적용이다. 만약 한 역할에 ECR pull, 로그 쓰기, DynamoDB 접근을 다 몰아넣으면, 그 컨테이너가 탈취됐을 때 공격자가 ECR과 로그 인프라 권한까지 다 가져간다. 둘을 나누면 "컨테이너 안에서 노출되는 자격 증명"은 taskRole뿐이고(앱이 IMDS 같은 경로로 받는 건 taskRole), executionRole은 컨테이너 바깥의 ECS 에이전트가 쥐고 있어 앱 코드가 접근하지 못한다. 권한의 "폭발 반경(blast radius)"을 줄이는 설계다.
<!-- /more -->

## 6. 배치와 용량

| 전략 | 동작 | 의도 |
|------|------|------|
| **binpack** | CPU·메모리가 가장 적게 남은 인스턴스부터 채움 | 인스턴스 수 최소화 → **비용 절감** |
| **spread** | 인스턴스/AZ/호스트에 균등 분산 | 한 곳이 죽어도 영향 최소 → **고가용성** |
| **random** | 무작위 | 단순·테스트용 |

binpack과 spread는 정반대의 목표를 가진다. binpack은 "적은 인스턴스에 꽉꽉 눌러 담아" 놀고 있는 인스턴스를 없애 비용을 줄이고, spread는 "AZ에 골고루 흩뿌려" 한 AZ가 통째로 죽어도 서비스가 살아남게 한다. 실무에선 "AZ로는 spread, AZ 안에서는 binpack" 식으로 조합한다.

**용량 공급자(Capacity Provider)** 는 여기서 한 단계 위 추상화다. Fargate, Fargate Spot, EC2 Auto Scaling Group을 섞어 "기본 N개는 안정적인 Fargate, 나머지는 70% 싼 Fargate Spot"처럼 비용·안정성을 배합한다. Spot은 2분 전 회수 통보가 오므로 배치 작업·내결함성 있는 워크로드에 쓴다.

```demo
w12-placement-dva-c02
```

<!-- more -->
EC2 시작 유형에서는 "여러 인스턴스 중 어디에 태스크를 둘지"를 결정해야 한다(Fargate는 AWS가 알아서 하므로 해당 없음). 이게 **태스크 배치 전략(task placement strategy)** 이다.

ECS의 binpack은 완벽한 최적이 아니라 "가장 적게 남은 인스턴스부터 채우는" 그리디 휴리스틱이다.
<!-- /more -->

## 7. ECR 인증

**Amazon ECR(Elastic Container Registry)** 은 컨테이너 이미지를 저장하는 완전 관리형 레지스트리다. 단순 저장소처럼 보이지만 시험에 나오는 디테일이 꽤 있다.

```bash
# ECR 인증: 12시간 유효한 토큰을 받아 docker login
aws ecr get-login-password --region ap-northeast-2 | \
    docker login --username AWS --password-stdin \
    123456789.dkr.ecr.ap-northeast-2.amazonaws.com

docker build -t my-app .
docker tag my-app:latest 123456789.dkr.ecr.ap-northeast-2.amazonaws.com/my-app:latest
docker push 123456789.dkr.ecr.ap-northeast-2.amazonaws.com/my-app:latest
```

| 항목 | 내용 |
|------|------|
| **인증** | IAM 기반. `get-login-password`가 주는 토큰은 **12시간** 유효 |
| **취약점 스캔** | Basic(무료, CVE 기반, 푸시 시 스캔) / Enhanced(Amazon Inspector 통합, 유료, 지속 스캔) |
| **수명 주기 정책** | 태그·개수·일수 기준으로 오래된 이미지 자동 삭제 |
| **복제** | 리전 간·계정 간 자동 복제 |
| **풀 스루 캐시** | Docker Hub/ECR Public 이미지를 ECR에 캐싱 → 속도·rate limit 회피 |
| **불변 태그** | `latest` 같은 태그를 덮어쓰지 못하게 막아 배포 추적성 확보 |

"Fargate 태스크가 ECR 이미지를 pull하지 못한다"의 원인은 대개 셋 중 하나다. (1) **executionRole에 ECR 권한 부족**, (2) **프라이빗 서브넷에 NAT/VPC 엔드포인트가 없어** ECR에 도달 못 함, (3) `get-login-password` 토큰 만료(12시간) — CI 파이프라인이 오래 돌면 토큰이 만료돼 push가 실패한다. "인증 토큰이 12시간"이라는 숫자도 기억해 둔다.

<!-- more -->
Docker Hub가 2020년 익명/무료 사용자에게 이미지 pull rate limit(6시간당 100~200회)을 도입했을 때, Docker Hub 베이스 이미지를 직접 받아 빌드하던 수많은 CI 파이프라인이 "Too Many Requests"로 깨졌다. AWS의 권장 해법이 **ECR 풀 스루 캐시(pull-through cache)** 다 — Docker Hub 이미지를 처음 한 번만 받아 ECR에 캐싱해두고, 이후로는 ECR에서 받아 rate limit과 외부 의존을 동시에 없앤다. 외부 레지스트리 의존이 만든 장애를 캐싱으로 푸는, 클라우드에서 반복되는 패턴이다.
<!-- /more -->

## 8. 이미지 레이어와 태그

```dockerfile
# 1단계: 빌드 전용 — 컴파일러·빌드 도구가 들어가 이미지가 크다
FROM node:20 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci                 # 의존성 설치: package.json이 안 바뀌면 캐시 재사용
COPY . .                   # 소스 코드: 가장 자주 바뀌므로 맨 아래
RUN npm run build

# 2단계: 실행 전용 — builder의 산출물만 가져오고 빌드 도구는 버린다
FROM node:20-slim
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["node", "dist/index.js"]
```

멀티스테이지에서 중요한 점은 **최종 이미지에 빌드 도구가 남지 않는다**는 것이다. 1단계(`builder`)에서 컴파일·빌드에 필요한 모든 것을 쓰고, 2단계는 `COPY --from=builder`로 결과물만 집어온다. 이렇게 하면 이미지가 작아지고(공격 표면도 줄고), ECR 저장 비용과 pull 시간도 줄어든다. 레이어 순서는 이 안에서도 그대로 적용된다 — `package*.json`을 먼저 `COPY`하고 `npm ci`를 돌린 뒤 소스를 `COPY`해야, 소스만 바뀐 재빌드에서 의존성 설치 레이어가 캐시로 재사용된다. 순서를 반대로 하면(소스를 먼저 복사) 코드 한 줄만 바뀌어도 `npm ci`부터 다시 돈다.

**태깅 전략**은 "불변 태그" 설정과 짝을 이루는 실무 패턴이다. `:latest`는 운영에서 "지금 뭐가 떠 있는지"를 추적할 수 없게 만든다 — 같은 태그가 매 배포마다 다른 이미지를 가리키기 때문이다. 실무 패턴은 커밋 해시나 빌드 번호를 태그로 쓰는 것이다(`my-app:a1b2c3d`, `my-app:build-482`). 이러면 태스크 정의의 `image` 필드만 보고 "지금 어느 커밋이 떠 있는지"를 바로 알 수 있고, 불변 태그 설정과 함께 쓰면 그 태그가 가리키는 이미지가 나중에 바뀔 일도 없다.

ECR **수명 주기 정책(lifecycle policy)**은 이 태그 전략과 짝을 이룬다. 예를 들어 "태그가 없는(untagged) 이미지는 1일 뒤 삭제, `build-` 접두사 태그는 최신 10개만 유지" 같은 규칙을 JSON으로 선언한다.

```json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "untagged 이미지는 1일 뒤 삭제",
      "selection": { "tagStatus": "untagged", "countType": "sinceImagePushed", "countUnit": "days", "countNumber": 1 },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "build- 태그는 최신 10개만 유지",
      "selection": { "tagStatus": "tagged", "tagPrefixList": ["build-"], "countType": "imageCountMoreThan", "countNumber": 10 },
      "action": { "type": "expire" }
    }
  ]
}
```

`rulePriority`가 낮은 규칙부터 평가되고, 오래된 미사용 이미지를 자동으로 정리해 저장 비용과 "어느 게 최신인지 헷갈리는" 운영 혼란을 줄인다.

<!-- more -->
앞서 "자주 바뀌는 명령을 맨 아래 두라"는 캐싱 원칙을 한 줄로 봤다. 실제 Dockerfile에서 이 원칙은 보통 **멀티스테이지 빌드(multi-stage build)** 와 함께 쓰인다.
<!-- /more -->

## 9. 롤링 배포

- **`minimumHealthyPercent`**: 배포 중 유지해야 할 **건강한 태스크의 최소 비율**. desired count가 4이고 이 값이 50이면, 배포 도중에도 최소 2개는 항상 떠 있어야 한다 — 그래서 먼저 기존 태스크를 1~2개씩만 내리면서 교체한다.
- **`maximumPercent`**: 배포 중 허용되는 **최대 비율**. 같은 desired 4에 이 값이 200이면, 일시적으로 최대 8개까지 (새 버전 + 구 버전 합쳐서) 띄울 수 있다 — 새 태스크를 먼저 다 띄우고 건강 확인 후 구 태스크를 내리는 방식이 가능해진다.

이 둘의 조합이 배포 방식을 결정한다. `minimumHealthyPercent=100, maximumPercent=200`이면 "새 태스크를 추가로 띄워 건강을 확인한 뒤에야 구 태스크를 내리는" 가장 안전한(하지만 일시적으로 자원을 2배 쓰는) 롤링 배포가 되고, `minimumHealthyPercent=50, maximumPercent=100`이면 자원을 추가로 쓰지 않는 대신 교체 중 가용 용량이 줄어든다.

> ⚠️ **함정**: "배포 중 추가 비용 없이, 가용 용량은 줄이지 않고 교체하라"는 시나리오는 모순이다 — 둘 다 만족하려면 추가 태스크(비용)가 필요하다. 시험에서 이런 trade-off를 `minimumHealthyPercent`/`maximumPercent` 숫자로 묻는 문제는 "둘 다 100%면 교체할 여유가 아예 없다"는 함정도 포함한다.

**배포 서킷 브레이커(deployment circuit breaker)** 는 이 롤링 배포에 "자동 중단·롤백" 안전장치를 더한다. 새 리비전의 태스크가 계속 비정상(unhealthy)으로 실패하면, ECS가 일정 횟수 뒤 배포를 **자동으로 멈추고 이전 안정 리비전으로 롤백**한다. 사람이 모니터링하다 수동으로 롤백하기 전에 더 큰 장애로 번지는 걸 막는 자동화다.

```demo
w12-rolling-dva-c02
```

```check
q: 새 태스크가 계속 뜨지 못할 때 자동으로 되돌리는 설정은?
+ 배포 서킷 브레이커
- binpack 배치
- 불변 태그
why: 실패가 쌓이면 이전 배포로 되돌립니다.
```

<!-- more -->
서비스가 태스크를 새 리비전으로 교체할 때(롤링 배포), "교체 도중 최소 몇 개는 떠 있어야 하는가"와 "한꺼번에 최대 몇 개까지 더 띄울 수 있는가"를 조절하는 값이 **`minimumHealthyPercent`** 와 **`maximumPercent`** 다.
<!-- /more -->

## 10. EKS와의 대응



<!-- more -->
ECS가 "AWS 전용 오케스트레이터"라면, **Amazon EKS(Elastic Kubernetes Service)**는 "AWS가 관리형으로 운영해주는 쿠버네티스"다. 둘 다 컨테이너 오케스트레이션이라는 같은 문제를 풀지만, EKS는 쿠버네티스 표준 API·매니페스트를 그대로 쓴다는 점이 다르다.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 3
  selector:
    matchLabels: { app: my-app }
  template:
    metadata:
      labels: { app: my-app }
    spec:
      containers:
        - name: my-app
          image: 123456789.dkr.ecr.ap-northeast-2.amazonaws.com/my-app:a1b2c3d
          ports: [{ containerPort: 8080 }]
---
apiVersion: v1
kind: Service
metadata:
  name: my-app
spec:
  selector: { app: my-app }
  ports: [{ port: 80, targetPort: 8080 }]
  type: ClusterIP
```

`Deployment`는 ECS의 서비스와 비슷한 역할이다 — "이 이미지로 3개를 유지해라"는 원하는 상태를 선언하면, 쿠버네티스 컨트롤러가 조정 루프를 돌려 맞춘다. `Service`는 그 파드들 앞에 안정적인 내부 엔드포인트를 두는 역할로, ECS의 로드 밸런서 연결과 비슷한 자리다. 파드가 AWS 서비스(S3, DynamoDB 등)를 호출할 때 쓰는 권한은 ECS의 taskRole과 같은 고민을 풀며, 그 해법인 **IRSA(IAM Roles for Service Accounts)**는 1주차 3일차에서 다뤘다 — 파드의 서비스 어카운트에 IAM 역할을 매핑해, taskRole처럼 "실행 중 앱이 쓰는 권한"을 파드 단위로 쪼개는 방식이다. 시험에서 EKS는 깊은 매니페스트 문법보다 "ECS/Fargate와 무엇이 같고 다른가"(관리형 제어 평면이되 API가 쿠버네티스 표준이라는 점, Fargate처럼 서버리스로도 쓸 수 있다는 점)를 묻는 선택지 형태로 나오는 편이다.
<!-- /more -->

## 정리

ECS를 관통하는 한 문장은 "선언적 조정 루프로 컨테이너의 원하는 상태를 끊임없이 유지하되, 데이터 평면을 EC2로 직접 쥘지 Fargate에 맡길지를 고른다"이다.

<!-- more -->
- 컨테이너의 격리는 namespace와 cgroups라는 커널 기능에서 나온다. Fargate는 그 약한 격리를 Firecracker microVM으로 보강해 "서버 없는" 안전한 멀티테넌시를 만든다.
- awsvpc 강제는 호스트를 숨기는 Fargate의 필연이다.
- executionRole과 taskRole의 분리는 "시작 전 인프라"와 "실행 중 앱"의 권한을 시점으로 가르는 최소 권한 설계다.
- ECR은 12시간 토큰·레이어 캐싱·풀 스루 캐시로 이미지 공급망을 떠받친다.
- 멀티스테이지 빌드와 커밋 해시 태깅, 수명 주기 정책은 "이미지를 작고 추적 가능하게 유지"하는 한 묶음이다.
- `minimumHealthyPercent`/`maximumPercent`는 롤링 배포의 가용 용량·여유 자원을 조절하고, 배포 서킷 브레이커는 실패를 자동 감지해 롤백한다. EKS는 같은 오케스트레이션 문제를 쿠버네티스 표준 API로 푸는 또 다른 선택이다.
- 시험 함정은 이 파이프라인 위 어느 지점의 "왜 그렇게 설계됐나"를 묻는 형태가 많다.

다음 글에서는 이 모든 인프라를 손으로 클릭하지 않고 코드로 선언하는 CloudFormation의 세계로 넘어간다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** ECS 태스크 정의에 Secrets Manager 비밀을 환경 변수로 주입하도록 설정했는데, 태스크가 시작조차 되지 않고 비밀을 가져오지 못한다. 원인은?

A) executionRole에 `secretsmanager:GetSecretValue` 권한이 없다

B) 컨테이너 포트가 잘못 설정됐다

C) 네트워크 모드가 bridge다

D) taskRole에 DynamoDB 권한이 없다

**정답: A**

해설: 비밀 값을 가져와 환경 변수로 **주입하는 일은 컨테이너가 뜨기 전, ECS 인프라(에이전트)가 하는 작업**이므로 **executionRole**의 권한이 필요하다. 앱이 실행 중 직접 Secrets Manager를 호출하는 게 아니라 시작 시점에 주입되는 것이라, taskRole이 아니다. D) taskRole 권한은 앱이 런타임에 AWS 서비스를 호출할 때 쓰이며, 여기선 태스크가 시작도 못 했으므로 무관하다. B·C는 비밀 주입 실패와 관계없다. "비밀 주입 = 시작 시점 = executionRole"로 기억한다.

---

**문제 2.** Fargate 태스크가 사용할 수 있는 네트워크 모드와 그 이유로 옳은 것은?

A) host — 성능이 가장 좋아서

B) none — 보안상 네트워크를 막으려고

C) bridge — 포트 충돌을 피하려고

D) awsvpc — Fargate는 호스트를 노출하지 않아 태스크별 ENI를 주는 방식만 일관되기 때문

**정답: D**

해설: Fargate는 사용자에게 EC2 호스트를 노출하지 않으므로, "호스트 네트워크를 공유"하는 host나 "호스트의 브리지에 NAT"하는 bridge 개념을 줄 수 없다. 호스트가 보이지 않는데 그 네트워크를 공유할 방법이 없기 때문이다. 그래서 **각 태스크에 VPC 안의 독립 ENI(자체 사설 IP, 자체 보안 그룹)를 부여하는 awsvpc만** 일관된 선택이 되어 강제된다. C·A는 Fargate에서 불가능한 모드이고, B는 외부 통신이 막혀 실용성이 없다.

---

**문제 3.** 비용을 최소화하기 위해 EC2 시작 유형에서 가능한 한 적은 수의 인스턴스에 태스크를 몰아넣고 싶다. 적절한 배치 전략은?

A) spread

B) binpack

C) random

D) Fargate Spot

**정답: B**

해설: **binpack**은 CPU·메모리가 가장 적게 남은 인스턴스부터 채워, 결과적으로 사용하는 인스턴스 수를 최소화한다. 이는 고전적인 빈 패킹 문제의 그리디 휴리스틱으로, 유휴 인스턴스를 없애 비용을 줄인다. A) spread는 정반대로 AZ·인스턴스에 균등 분산해 가용성을 높이지만 인스턴스가 더 많이 필요하다. C) random은 비용·가용성 어느 쪽도 최적화하지 않는다. D) Fargate Spot은 배치 전략이 아니라 용량 공급자 옵션이다.

---

**문제 4.** CI 파이프라인이 길게 실행되던 중 ECR push가 갑자기 "authentication" 오류로 실패하기 시작했다. 가장 가능성 높은 원인은?

A) 이미지가 너무 커서

B) ECR 수명 주기 정책이 이미지를 삭제함

C) 취약점 스캔이 푸시를 차단함

D) `get-login-password`로 받은 인증 토큰이 12시간을 넘겨 만료됨

**정답: D**

해설: ECR의 `get-login-password`가 발급하는 docker 인증 토큰은 **12시간** 유효하다. 파이프라인이 그보다 오래 실행되면 토큰이 만료되어 push/pull이 인증 오류를 낸다. 해결은 작업 직전에 다시 로그인(토큰 재발급)하는 것이다. A) 크기는 인증 오류와 무관하다. B) 수명 주기 정책은 오래된 이미지를 지울 뿐 인증을 막지 않는다. C) 취약점 스캔은 푸시 후 동작하며 인증 단계를 막지 않는다.

---

**문제 5.** 안정적인 기본 용량은 정규 Fargate로, 추가 부하는 비용이 싼 옵션으로 처리하되 일부 중단을 감내하려 한다. 적절한 구성은?

A) 용량 공급자 전략으로 Fargate + Fargate Spot 혼합

B) spread 배치 전략만 적용

C) 모든 태스크를 EC2 시작 유형으로

D) 모든 태스크를 Fargate Spot으로

**정답: A**

해설: **용량 공급자 전략(Capacity Provider Strategy)** 으로 정규 Fargate와 Fargate Spot을 비율로 섞으면, 기본 용량은 회수되지 않는 정규 Fargate로 안정성을 확보하고 추가 용량은 최대 70% 싼 Spot으로 비용을 줄인다. Spot은 2분 전 회수 통보가 오므로 일부 중단을 감내하는 워크로드에 적합하다. C) EC2는 인스턴스 관리 부담이 있다. D) 전부 Spot이면 회수 시 서비스가 통째로 흔들린다. B) 배치 전략만으로는 비용·안정성 배합을 못 한다.

---

**문제 6.** 한 태스크 안에 애플리케이션 컨테이너와 로그 수집용 보조 컨테이너를 함께 실행하려 한다. 이를 가리키는 패턴과 ECS에서의 단위는?

A) 모놀리식 — 단일 컨테이너

B) 사이드카(sidecar) 패턴 — 한 태스크 안 여러 컨테이너

C) 팬아웃 — SNS 사용

D) 마이크로서비스 — 각각 별도 서비스

**정답: B**

해설: 한 태스크 정의 안에 주 컨테이너와 보조(로깅·프록시·모니터링) 컨테이너를 함께 정의해 같은 태스크로 띄우는 것이 **사이드카 패턴**이다. 같은 태스크의 컨테이너들은 네트워크·볼륨을 공유하므로 보조 컨테이너가 주 컨테이너의 로그·트래픽을 가까이서 처리할 수 있다. D는 별도 태스크/서비스로 쪼개는 것이라 한 태스크 안 공존이 아니다. A는 단일 컨테이너라 보조 컨테이너 개념이 없다. C는 메시징 패턴으로 무관하다.

---

**문제 7.** Fargate가 멀티테넌트 환경에서 강한 격리를 빠른 시작 시간과 함께 제공하는 기술적 토대는?

A) 고객마다 전용 물리 서버 할당

B) Firecracker microVM(태스크별 경량 가상화)

C) 단일 공유 커널에 namespace만 적용

D) Docker bridge 네트워크

**정답: B**

해설: Fargate는 각 태스크(또는 작은 묶음)를 **Firecracker microVM**에 넣어, 일반 컨테이너의 "커널 공유로 인한 약한 격리"를 VM 수준 격리로 보강한다. Firecracker는 5MB 미만 오버헤드로 약 125ms 안에 떠서 VM의 강한 격리와 컨테이너의 빠른 시작을 동시에 달성한다. Lambda도 같은 기술을 쓴다. A) 고객별 전용 물리 서버는 비효율적이고 Fargate의 실제 방식이 아니다. C) namespace만으로는 멀티테넌트 격리가 약하다. D) bridge는 네트워크 모드일 뿐 격리 기술이 아니다.
