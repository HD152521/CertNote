<!-- layout: steps -->
# Day 4 - AWS CDK, Terraform, Git: 템플릿 너머의 인프라 코드

오늘은 CDK와 Terraform, Git, 파이프라인 운영을 본다.

## 1. CDK

CDK 앱은 TypeScript, Python, Java, C#, Go로 작성한 프로그램이며 **CloudFormation 템플릿을 합성(synthesize)**한다. CDK는 CloudFormation을 대체하지 않는다. 배포는 여전히 스택을 통해 이뤄지므로 변경 세트, 롤백, 스택 이벤트, 드리프트 감지가 그대로 적용된다.

| 수준 | 이름 | 설명 | 예 |
|------|------|------|------|
| **L1** | CFN 리소스 | CloudFormation 리소스와 1:1 대응, 추가 기본값 없음 | `CfnBucket` |
| **L2** | 선별(curated) construct | 리소스 하나에 합리적인 기본값과 보조 메서드 | `s3.Bucket` |
| **L3** | 패턴 | 특정 용도를 위해 여러 리소스를 연결해 둔 것 | `ApplicationLoadBalancedFargateService` |

> ⚠️ **함정**: "코드를 바꾼 사람이 없는데 배포가 EC2 인스턴스를 교체하려 한다"는 상황은, 컨텍스트 파일이 커밋되지 않아 조회 결과가 새 값이 된 경우가 많다.

```demo
w6d4-1-soa-c02
```

```check
q: CDK 앱을 실제로 배포하는 엔진은?
+ CloudFormation
- Terraform
- CodeDeploy
why: CDK는 템플릿을 만들어 냅니다.
```

<!-- more -->
어느 플랫폼 팀이 CloudFormation 템플릿 40개를 관리한다. 템플릿마다 같은 VPC, 같은 로깅 설정, 같은 태그가 복사된 뒤 조금씩 고쳐져 있다. 보안 설정 하나를 바꾸려면 40군데를 고쳐야 한다. 같은 회사의 다른 팀은 Terraform을 쓰고, 누군가는 한밤중에 운영 보안 그룹을 콘솔에서 고치고 아무에게도 말하지 않았다.

셋은 결국 하나의 질문이다. 인프라 코드를 어떻게 재사용 가능하고, 예측 가능하고, 실제와 일치하게 유지할 것인가. AWS Cloud Development Kit(CDK)는 프로그래밍 언어로 인프라를 작성하게 해 준다. Terraform은 널리 쓰이는 서드파티 도구로, 자체 상태 모델을 가진다. Git은 둘 모두를 검토하고 되돌릴 수 있게 만든다. CloudOps 시험은 개발자 수준이 아니라 운영자 수준에서 셋을 쓰고 문제를 해결할 수 있기를 기대한다.

구성 단위는 **construct**이며 세 단계가 있다.

```typescript
import { Stack, StackProps, Duration, RemovalPolicy } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';

export class LogStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    new s3.Bucket(this, 'AuditLogs', {
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      lifecycleRules: [{ expiration: Duration.days(365) }],
      removalPolicy: RemovalPolicy.RETAIN,
    });
  }
}
```

몇 줄로 암호화, 버전 관리, 수명 주기 설정이 포함된 버킷 템플릿이 나온다. 이 construct를 공용 라이브러리에 두면 40개 스택의 보안 변경이 한 번의 수정으로 끝난다.

### CDK 작업 흐름

```bash
cdk init app --language typescript   # 프로젝트 생성
cdk bootstrap aws://123456789012/ap-northeast-2   # 계정·리전 준비
cdk synth            # CloudFormation 템플릿 생성
cdk diff             # 코드와 배포된 스택 비교
cdk deploy LogStack  # CloudFormation을 통해 배포
cdk drift LogStack   # CDK 밖에서 바뀐 것 감지
cdk destroy LogStack # 스택 삭제
```

**부트스트랩**은 CDK 배포에 필요한 리소스를 만든다. 자산용 S3 버킷, 컨테이너 이미지용 ECR 리포지토리, IAM 역할이며 `CDKToolkit`이라는 스택에 담긴다. 환경(계정과 리전의 조합)마다 따로 부트스트랩해야 한다. 새 리전에서 부트스트랩 리소스가 없다는 오류로 배포가 실패하면 바로 이 단계가 필요하다.

파이프라인 계정에서 운영 계정으로 배포하려면, 대상 계정이 파이프라인 계정을 신뢰하도록 부트스트랩한다.

```bash
cdk bootstrap aws://222233334444/ap-northeast-2 \
  --trust 111122223333 \
  --cloudformation-execution-policies arn:aws:iam::aws:policy/PowerUserAccess
```

실행 정책은 신중히 고른다. 대상 계정에서 CloudFormation이 만들 수 있는 것을 정하기 때문이다.

### 운영 함정

**논리 ID는 construct 경로에서 나온다.** CDK는 construct 트리의 ID들과 해시로 CloudFormation 논리 ID를 만든다. `'AuditLogs'`를 `'Logs'`로 바꾸거나 다른 construct 안으로 옮기면 논리 ID가 바뀐다. CloudFormation은 새 리소스 하나와 삭제할 리소스 하나로 인식하므로, 교체가 일어나고 데이터가 사라질 수 있다. 리팩터링을 배포하기 전에는 반드시 `cdk diff`를 읽는다. 기존 논리 ID를 새 ID에 연결하는 `cdk refactor`도 있다.

**제거 정책의 기본값이 다르다.** S3 버킷이나 데이터베이스 같은 상태 저장 리소스는 CDK에서 스택을 삭제해도 **보존(retain)**하는 것이 기본이다. 삭제를 기본으로 하는 CloudFormation의 일반적인 동작과 반대다. 이름을 고정한 버킷이 남아 있으면 다시 배포할 때 이름 충돌도 난다. 버려도 되는 환경에는 `RemovalPolicy.DESTROY`를 설정하고, 객체가 있는 버킷은 `autoDeleteObjects: true`도 함께 설정한다.

**컨텍스트 값은 커밋해야 한다.** CDK가 최신 AMI나 VPC의 가용 영역 같은 계정 정보를 조회하면 결과를 `cdk.context.json`에 캐시한다. 이 파일을 커밋한다. 없으면 파이프라인이 내 노트북과 다른 템플릿을 합성할 수 있다. 예를 들어 더 새 AMI를 골라 인스턴스를 교체한다. 의도적으로 새 값을 받을 때는 `cdk context --reset`을 쓴다.
<!-- /more -->

## 2. Terraform

HashiCorp의 Terraform은 자체 언어(HCL)로 리소스를 기술하고, **프로바이더**를 통해 API를 호출한다. AWS는 여러 프로바이더 중 하나다. CloudFormation 스택을 만들지 않는 대신, 관리 대상을 **상태(state)** 파일에 기록하고 설정, 상태, 실제 리소스 세 가지를 비교한다.

| 문제 | 대응 |
|------|------|
| 팀이 같은 상태를 공유 | S3 같은 원격 백엔드에 저장하고 노트북에 두지 않는다 |
| 두 사람이 동시에 apply | 상태 잠금(`use_lockfile = true`)을 켠다. DynamoDB 기반 잠금은 지원 중단 예정(deprecated)이다 |
| 실수로 삭제하거나 손상 | S3 버킷 버전 관리를 켜 이전 상태를 복구할 수 있게 한다 |
| 비밀 값 | 상태 파일과 저장한 plan 파일에는 민감한 값이 평문으로 들어갈 수 있으므로 암호화하고 접근을 제한한다 |
| 손으로 만든 리소스 | 새로 만들지 말고 `import` 블록으로 관리 대상에 편입한다 |

<!-- more -->
```hcl
terraform {
  backend "s3" {
    bucket       = "company-tfstate"
    key          = "prod/network/terraform.tfstate"
    region       = "ap-northeast-2"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "ap-northeast-2"
}

resource "aws_s3_bucket" "audit" {
  bucket = "company-audit-logs-123456789012"

  lifecycle {
    prevent_destroy = true
  }
}
```

```bash
terraform init                  # 프로바이더 내려받기, 백엔드 구성
terraform plan -out=tfplan      # 변경 예정 사항 확인과 저장
terraform apply tfplan          # 저장한 계획 그대로 적용
terraform plan -refresh-only    # Terraform 밖에서 바뀐 것 확인
terraform state list            # 관리 중인 리소스 목록
```

### 운영자가 지켜야 하는 것은 상태 파일

apply가 중간에 실패해도 Terraform은 CloudFormation 스택처럼 이미 만든 리소스를 **롤백하지 않는다.** 상태에는 존재하는 것이 기록되며, 원인을 고치고 `apply`를 다시 실행한다. 흔한 원인은 권한 오류다. Terraform을 실행하는 IAM 역할에는 관리하는 모든 리소스 유형의 권한과 상태 버킷·잠금 파일 접근 권한이 필요하다.

> 💡 **자격 증명**: `.tf` 파일이나 CI 시스템 변수에 액세스 키를 넣는 것은 피한다. 파이프라인이 OpenID Connect 페더레이션 등으로 IAM 역할을 맡아 임시 자격 증명을 쓰게 한다.
<!-- /more -->

## 3. 무엇을 고를까

| 질문 | CloudFormation | CDK | Terraform |
|------|------|------|------|
| 언어 | YAML/JSON | TypeScript, Python 등 | HCL |
| 리소스 추적 주체 | CloudFormation 스택 | CloudFormation 스택 | 직접 관리하는 상태 파일 |
| 배포 실패 | 기본적으로 스택 롤백 | 기본적으로 스택 롤백 | 일부 변경이 남음, apply 재실행 |
| AWS 외 대상 | 제한적(레지스트리 확장) | CloudFormation을 통한 AWS | 다수의 프로바이더 |
| 미리 보기 | 변경 세트 | `cdk diff` | `terraform plan` |

무엇을 고르든 두 도구가 같은 리소스를 관리하게 두지 않는다. 서로의 변경을 되돌리려 하게 된다.

```demo
w6d4-2-soa-c02
```

## 4. Git

인프라 코드는 리포지토리가 실제 배포와 일치할 때만 쓸모가 있다. 기본 규율은 다음과 같다.

1. 브랜치에서 작업하고, Pull Request를 열고, `diff`나 `plan` 출력을 다른 사람이 검토한다.
2. 메인 브랜치에 병합하면 파이프라인이 배포한다. 개인 노트북에서 배포하지 않는다.
3. 잘못된 변경은 `git revert`로 되돌린다. 되돌리는 새 커밋을 추가하므로 이력이 남는다. `git reset` 후 강제 푸시는 공유 이력을 고쳐 쓴다.
4. 비밀 값과 상태 파일은 커밋하지 않는다. `terraform.tfstate`, `.terraform/`, `cdk.out/`을 `.gitignore`에 넣는다. 비밀 값이 커밋됐다면 교체(rotate)한다. 나중 커밋에서 파일을 지워도 이력에는 남는다.

<!-- more -->
```bash
git switch -c fix/alb-idle-timeout
git add lib/web-stack.ts
git commit -m "fix: ALB 유휴 제한 시간 상향"
git push -u origin fix/alb-idle-timeout

# 잘못된 병합이 운영에 반영됐을 때
git revert -m 1 <merge-commit-sha>
git push
```

리포지토리는 GitHub, GitLab, Bitbucket 또는 AWS CodeCommit에 둘 수 있다. CodeCommit은 2025년 11월부터 다시 신규 고객이 사용할 수 있다. AWS 서비스는 AWS CodeConnections를 통해 서드파티 공급자에 연결한다.

### CloudFormation Git sync

**Git sync**를 쓰면 CloudFormation이 리포지토리의 두 파일, 즉 템플릿과 스택 구성을 담은 스택 배포 파일을 감시한다. 커밋으로 둘 중 하나가 바뀌면 CloudFormation이 스택을 자동으로 업데이트한다. Pull Request에 무엇이 바뀔지 댓글로 보여 줄 수도 있다. GitHub, GitHub Enterprise, GitLab(자체 관리형 포함), Bitbucket을 지원한다.

이것은 순수 CloudFormation에서 가장 간단한 GitOps 방식이다. 병합이 곧 배포다. 콘솔에서 손으로 고친 것은 여전히 드리프트이므로, 드리프트 감지를 돌리고 수정 내용을 리포지토리에 반영한다.
<!-- /more -->

## 5. 파이프라인 운영

CDK 배포는 두 단계이며 실패하는 모습이 다르다. **합성(synthesis)** 오류는 프로그램에서 난다. 타입 오류, 빠진 컨텍스트 값, 역할에 권한이 없는 조회 등이며 아직 AWS에는 아무것도 전달되지 않았다. **배포** 오류는 CloudFormation에서 나므로, 직접 쓴 템플릿과 똑같이 스택 이벤트를 본다. 처음 나온 `CREATE_FAILED`나 `UPDATE_FAILED` 이벤트에 이유가 있다. 흔한 원인은 IAM 권한 부족, 이미 있는 이름, 서비스 할당량, 여유 IP 주소가 부족한 서브넷이다.

| 종료 코드 | 의미 |
|------|------|
| 0 | 성공, 변경 없음 |
| 1 | 오류 |
| 2 | 성공, 변경 있음 |

<!-- more -->
### 실패한 곳에서 읽기

```bash
aws cloudformation describe-stack-events \
  --stack-name LogStack \
  --query "StackEvents[?contains(ResourceStatus,'FAILED')].[LogicalResourceId,ResourceStatusReason]" \
  --output table
```

이벤트의 논리 ID에는 construct 이름이 들어 있어 해당 코드를 찾아갈 수 있다. 실제로 보낸 템플릿은 `cdk.out/`의 합성 파일에서 확인한다.

실패한 CDK 스택을 콘솔에서 템플릿을 고쳐 해결하지 않는다. 다음 `cdk deploy`가 코드에서 다시 합성하면서 수정이 사라진다. construct를 고치고, 커밋하고, 배포한다.

### 드리프트 점검을 일정에 올리기

`terraform plan -detailed-exitcode`는 결과마다 다른 종료 코드를 돌려주므로 자동화하기 쉽다.

예약된 파이프라인 작업이 메인 브랜치로 이를 실행하고 코드 2면 팀에 알릴 수 있다. 변경이 있다는 것은 실제 환경이 바뀌었거나(누군가 손으로 수정) 병합된 변경이 적용되지 않았다는 뜻이다. CloudFormation과 CDK 스택은 같은 목적으로 드리프트 감지를 일정에 따라 실행한다.

### 사례로 따라가 보기

가상의 사례로, 장애 중에 한 엔지니어가 콘솔에서 보안 그룹 규칙을 넓혀 서비스를 복구했다. 일주일 뒤 무관한 릴리스가 `terraform apply`를 실행하자 규칙이 다시 좁아지고 장애가 재발했다. 그날 밤의 조치는 타당했다. 실패한 것은 후속 작업이다. 변경이 리포지토리에 반영되지 않았다. 긴급 콘솔 수정은 장애를 종료하기 전에 Pull Request를 연다는 규칙을 두고, 잊은 것은 예약 드리프트 점검이 잡게 한다.
<!-- /more -->

## 6. 장애 진단 요약

| 증상 | 가능한 원인 | 조치 |
|------|------|------|
| 새 리전에서 `cdk deploy`가 부트스트랩 리소스 오류로 실패 | 환경이 부트스트랩되지 않음 | 해당 계정·리전에 `cdk bootstrap` |
| 리팩터링이 데이터베이스를 교체하려 함 | 논리 ID 변경 | `cdk diff` 확인, `cdk refactor` 사용 또는 ID 복원 |
| Terraform이 상태 잠금을 얻지 못함 | 다른 실행이 진행 중이거나 이전 실행이 중단됨 | 실행 중인 작업이 없는지 확인한 뒤 `terraform force-unlock` |
| `terraform plan`에 아무도 작성하지 않은 변경이 보임 | Terraform 밖에서 리소스가 변경됨 | `-refresh-only`로 확인한 뒤 코드를 고치거나 다시 적용 |
| 로컬에서는 성공, 파이프라인에서는 실패 | 파이프라인 역할의 권한 부족 | 역할 정책을 만들려는 리소스와 대조 |

## 📝 연습 문제

**문제 1.** 개발자가 CDK 앱에서 기존 S3 버킷 정의를 새 construct 클래스 안으로 옮겼다. `cdk diff`에 버킷 하나가 추가되고 다른 하나가 제거되는 것으로 나온다. 이유는?

A) CDK는 앱을 다시 합성할 때마다 모든 리소스를 교체한다
B) 코드를 바꾸면 계정을 다시 부트스트랩해야 한다
C) construct 경로가 바뀌어 생성되는 논리 ID가 달라졌다
D) 버킷이 속한 스택의 드리프트 감지가 꺼져 있다

**정답: C**
해설: 논리 ID는 construct 경로에서 만들어지므로, 리소스를 새 construct로 감싸면 ID가 바뀌고 CloudFormation은 다른 리소스로 처리한다. 바뀌지 않은 코드를 다시 합성하면 같은 ID가 나온다. 부트스트랩과 드리프트 감지는 논리 ID와 관계가 없다.

---

**문제 2.** 두 엔지니어가 가끔 같은 환경에 `terraform apply`를 실행하는데, 상태 파일이 한 번 손상됐다. 이를 해결하는 구성은?

A) `use_lockfile`로 상태 잠금을 켠 S3 백엔드와 버킷 버전 관리
B) 각자 로컬 상태 파일을 쓰고 apply 후 Git 리포지토리에 커밋
C) 엔지니어마다 상태 파일 사본을 두고 주 1회 병합
D) Terraform이 관리하는 리소스에 CloudFormation 종료 방지 설정

**정답: A**
해설: 잠금이 있는 공유 원격 백엔드는 동시 쓰기를 막고, 버전 관리는 이전 상태를 복구하게 해 준다. B와 C는 서로 어긋나는 사본을 만들고 민감한 값이 Git에 남을 수 있다. D는 CloudFormation 스택에 관한 설정인데 Terraform은 스택을 만들지 않는다.

---

**문제 3.** CDK 파이프라인이 두 번째 리전에 처음 배포하다가, 필요한 스테이징 리소스가 없어 실패했다. 운영자가 해야 할 일은?

A) `cdk.out`의 템플릿을 콘솔에 복사해 손으로 스택을 만든다
B) `cdk.context.json`에 리전을 추가하고 파일을 커밋한다
C) 기존 스택에 CloudFormation Git sync를 켠다
D) 해당 계정·리전에 `cdk bootstrap`을 실행한 뒤 다시 배포한다

**정답: D**
해설: 계정·리전 환경마다 부트스트랩해야 자산 버킷, ECR 리포지토리, IAM 역할이 생긴다. A는 파이프라인을 우회하고 자산도 여전히 없다. 컨텍스트 파일은 조회 결과를 캐시할 뿐 리소스를 만들지 않는다. Git sync는 별개의 배포 방식이다.

---

**문제 4.** Terraform이 관리하는 보안 그룹을 장애 대응 중에 콘솔에서 손으로 수정했다. 팀은 인프라를 전혀 바꾸지 않고 차이를 확인하려 한다. 알맞은 명령은?

A) `terraform apply -auto-approve`
B) `terraform plan -refresh-only`
C) `terraform init -upgrade`
D) `terraform destroy`

**정답: B**
해설: refresh-only plan은 인프라 변경을 제안하지 않고, 실제 리소스가 기록된 상태와 어떻게 다른지 보여 준다. A는 설정을 곧바로 적용해 긴급 수정을 되돌릴 수 있다. C는 프로바이더를 업데이트하고, D는 관리 리소스를 삭제한다.

---

**문제 5.** 병합된 Pull Request가 인스턴스 유형을 바꿔 성능 문제가 생겼다. 팀은 메인 브랜치에서 배포하며 일어난 일의 이력을 남겨야 한다. 가장 좋은 되돌리기 방법은?

A) 콘솔에서 인스턴스 유형을 고치고 리포지토리는 그대로 둔다
B) `git reset --hard`로 이전 커밋으로 돌아간 뒤 메인 브랜치를 강제 푸시한다
C) `git revert`로 병합을 되돌리고 파이프라인이 그 결과를 배포하게 한다
D) Pull Request가 나온 브랜치를 삭제한다

**정답: C**
해설: `git revert`는 되돌림을 새 커밋으로 남기므로 이력이 온전하고, 파이프라인이 환경을 코드와 다시 맞춘다. A는 다음 배포가 덮어쓸 수 있는 드리프트를 만든다. B는 공유 이력을 고쳐 쓴다. 원본 브랜치를 지워도 메인 브랜치는 바뀌지 않는다.

---

**문제 6.** 회사는 GitHub 리포지토리에서 템플릿이나 파라미터가 바뀔 때마다 별도 파이프라인 없이 CloudFormation 스택이 자동으로 업데이트되기를 원한다. 알맞은 기능은?

A) 자동 배포를 켠 CloudFormation StackSets
B) 스택 배포 파일을 사용하는 CloudFormation Git sync
C) 일정에 따라 실행하는 CloudFormation 드리프트 감지
D) 리포지토리 소유자에게 공유한 Service Catalog 포트폴리오

**정답: B**
해설: Git sync는 리포지토리의 템플릿과 배포 파일을 감시하다가 바뀌면 스택을 업데이트한다. StackSets는 템플릿을 여러 계정·리전에 배포하지만 이런 방식으로 Git 리포지토리를 감시하지 않는다. 드리프트 감지는 차이를 보고할 뿐이고, Service Catalog는 셀프 서비스 프로비저닝 도구다.
