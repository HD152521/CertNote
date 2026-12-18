<!-- layout: steps -->
# Day 4 - SSM 심화 자동화와 이벤트 기반 운영: Parameter Store, Session Manager, Runbook, EventBridge

오늘은 SSM의 자동화 심화와 이벤트 연결을 본다. 파라미터, 세션, Runbook, EventBridge까지다.

## 1. Parameter Store

Parameter Store는 단순한 키-값 저장소처럼 보이지만, 운영 관점에서 매우 중요한 역할을 한다. "코드와 설정의 분리"(12-Factor App, Factor III)는 현대 애플리케이션의 기본 원칙이다. 환경변수나 설정 파일에 DB 패스워드나 API 키를 넣는 것은 버전 컨트롤에 비밀번호를 노출시키는 위험이 있다. Parameter Store는 이 문제를 해결한다.

| 항목 | Standard | Advanced |
|------|----------|----------|
| 최대 파라미터 수 | 10,000개/계정/리전 | 100,000개 |
| 최대 값 크기 | 4KB | 8KB |
| Parameter Policies | 불가 | Expiration, 변경 알림, NoChange 알림 |
| 처리량(TPS) | 40 TPS (기본) | 1,000 TPS (추가 요금) |
| 비용 | 무료 | $0.05/파라미터/월 + API 요금 |

<!-- more -->
2019년 7월 공개된 사건에서, 전직 AWS 엔지니어 Paige Thompson이 Capital One에서 1억 600만 명의 카드 신청 데이터를 탈취했다. 공격 경로는 이랬다. WAF의 SSRF 취약점으로 `http://169.254.169.254/latest/meta-data/iam/security-credentials/`에 접근해 EC2의 IAM 임시 자격증명을 탈취했다. 이 자격증명으로 S3 버킷의 데이터를 빼냈다. 문제의 근원 중 하나는 **IMDSv1(인증 없이 메타데이터 접근)** 이었다. 오늘 다루는 Session Manager는 SSH 키나 IMDSv1 없이도 인스턴스에 안전하게 접근하는 방법을 제공하고, Parameter Store는 자격증명을 코드에 하드코딩하지 않는 방법을 제공한다.

오늘은 SSM의 "자동화 심화" 3종 세트를 다룬다. Parameter Store로 설정을 중앙화하고, Session Manager로 SSH/RDP를 대체하며, Automation Runbook으로 복잡한 운영 워크플로를 자동화한다. 이어서 이벤트 기반 운영인 EventBridge(입력 변환, 재시도와 DLQ, 트러블슈팅)와 S3 이벤트 알림을 다루고, AWS DevOps Agent와 Kiro까지 살펴본다.

**파라미터 계층 구조의 설계 원칙:**

```
/app-name/environment/component/key 패턴 권장

예시:
/myapp/prod/database/host
/myapp/prod/database/port
/myapp/prod/database/password     ← SecureString (KMS 암호화)
/myapp/prod/api/stripe-key        ← SecureString
/myapp/prod/feature/new-search    ← String (Feature Flag)
/shared/global/slack-webhook-url  ← String (공유 설정)
```

계층 구조를 사용하면 `GetParametersByPath`로 한 경로 아래 모든 파라미터를 한 번에 가져올 수 있다. Lambda 함수나 EC2 User Data에서 `/myapp/prod/` 하위 전체를 한 번의 API 호출로 로드하는 것이 가능해진다.

**Standard vs Advanced 비교:**

**Parameter Policies (Advanced 전용):**

```bash
# Advanced 파라미터 생성 + 만료 정책
aws ssm put-parameter \
  --name "/myapp/prod/temp-access-token" \
  --value "$(openssl rand -base64 32)" \
  --type SecureString \
  --key-id "alias/myapp-key" \
  --tier Advanced \
  --policies '[
    {
      "Type": "Expiration",
      "Version": "1.0",
      "Attributes": {
        "Timestamp": "2026-12-31T00:00:00Z"
      }
    },
    {
      "Type": "ExpirationNotification",
      "Version": "1.0",
      "Attributes": {
        "Before": "14",
        "Unit": "days"
      }
    },
    {
      "Type": "NoChangeNotification",
      "Version": "1.0",
      "Attributes": {
        "After": "30",
        "Unit": "days"
      }
    }
  ]'
```

- `Expiration`: 지정 날짜에 파라미터 자동 삭제 (임시 자격증명 관리에 유용)
- `ExpirationNotification`: 만료 N일 전 EventBridge → SNS → 담당자 알림
- `NoChangeNotification`: N일 동안 값이 변경되지 않으면 알림 (잊혀진 파라미터 감지)

> 💡 **관련 이론**: Parameter Store의 계층 구조와 Policy 개념은 Linux 파일 시스템의 inode 구조와 유사하다. 파일(파라미터)에 메타데이터(Policy)를 부착하고, 디렉터리(경로 계층)로 논리적 그룹화를 한다. POSIX 표준의 "모든 것은 파일이다" 철학처럼, AWS는 "모든 설정은 Parameter"라는 철학으로 운영 설정을 통일한다. 버전 관리(모든 변경 이력 자동 보존)는 Git의 commit 히스토리와 동일한 개념으로 롤백이 가능하다.

**여러 서비스와의 통합:**

```bash
# CloudFormation에서 동적 참조
# template.yaml
DBPassword:
  !Sub '{{resolve:secretsmanager:${SecretArn}:SecretString:password}}'
  
# 또는 Parameter Store에서
DBHost:
  !Sub '{{resolve:ssm:/myapp/prod/database/host}}'

# EC2 User Data에서 사용
#!/bin/bash
DB_HOST=$(aws ssm get-parameter \
  --name "/myapp/prod/database/host" \
  --query 'Parameter.Value' --output text)
echo "DB_HOST=$DB_HOST" >> /etc/environment

# Lambda 함수에서 사용 (환경변수보다 안전)
import boto3
ssm = boto3.client('ssm')

def get_config(path):
    params = ssm.get_parameters_by_path(
        Path=path,
        Recursive=True,
        WithDecryption=True
    )
    return {p['Name'].split('/')[-1]: p['Value'] 
            for p in params['Parameters']}

config = get_config('/myapp/prod/')
db_password = config['password']  # 코드에 하드코딩 없이
```
<!-- /more -->

## 2. Secrets Manager와 비교

이 두 서비스는 자주 혼동된다. 결정 기준은 명확하다.

| 기준 | Parameter Store | Secrets Manager |
|------|-----------------|-----------------|
| **자동 회전(Rotation)** | X | O (RDS, Redshift, DocumentDB, Lambda 통합) |
| **크로스 리전 복제** | X | O |
| **크로스 계정 공유** | Advanced + Resource Policy | O (기본 지원) |
| **비용** | 무료/저렴 | $0.40/시크릿/월 + $0.05/10,000 API |
| **값 크기** | 4KB/8KB | 64KB |
| **주요 사용 사례** | 앱 설정, Feature Flag, 정적 비밀 | DB 패스워드 자동 회전, OAuth 토큰 |

```demo
w5d4-1-soa-c02
```

```check
q: DB 비밀번호 자동 회전이 필요하면?
- Parameter Store String
+ Secrets Manager
- 환경 변수
why: 회전은 Secrets Manager의 기본 기능입니다.
```

<!-- more -->
**의사결정 흐름:**

```
자동 회전이 필요한가?
    ├── 예 → Secrets Manager
    └── 아니오
         │
         크로스 리전 복제가 필요한가?
         ├── 예 → Secrets Manager
         └── 아니오 → Parameter Store
                      │
                      값이 4KB 초과이거나 Policy가 필요한가?
                      ├── 예 → Parameter Store Advanced
                      └── 아니오 → Parameter Store Standard (무료)
```

> 📚 **사례**: 가상의 사례로, 스타트업 D사가 초기에 Parameter Store SecureString에 RDS 패스워드를 저장했다. 3개월 후 보안 감사에서 "DB 패스워드 90일 회전" 요구사항이 나왔다. Parameter Store는 자동 회전 기능이 없어, 매 90일마다 수동으로 패스워드를 변경하고 Parameter를 업데이트해야 했다. 결국 Secrets Manager로 마이그레이션했고, 이후 RDS와 Lambda 통합으로 자동 회전이 구성됐다. 초기 아키텍처 선택이 중요한 이유다.
<!-- /more -->

## 3. Session Manager

Session Manager는 SSH와 RDP를 완전히 대체하는 AWS 관리형 접속 도구다. 내부적으로는 SSM Agent가 WebSocket 기반의 Session Channel을 생성해 운영자 CLI와 인스턴스 사이에 암호화된 터널을 형성한다.

1. **IAM 인증**: `ssm:StartSession` 권한이 있는 IAM User/Role만 접속 가능
2. **리소스 조건**: IAM 정책에서 특정 인스턴스 태그로 접속 범위 제한
3. **MFA 강제**: IAM 조건에 `aws:MultiFactorAuthPresent: true` 추가
4. **자동 로깅**: 모든 세션 입출력을 S3/CloudWatch Logs에 자동 저장
5. **세션 시간 제한**: `idleSessionTimeout`, `maxSessionDuration`
6. **KMS 암호화**: 세션 로그 KMS 암호화

<!-- more -->
**전통적 Bastion vs Session Manager 아키텍처:**

```
전통적 SSH/Bastion 방식:
운영자 → [인터넷] → Bastion(포트 22 오픈) → SSH 키 인증 → EC2(포트 22 오픈)
                                           ↑ 공격 표면 2곳

Session Manager 방식:
운영자 → AWS API(HTTPS) → SSM Service → SSM Agent(아웃바운드 443만) → EC2
                                      ↑ 인바운드 포트 0개
```

**Session Manager의 보안 계층:**

**세밀한 접속 제어 (IAM 정책):**

```json
// "dev 태그 인스턴스에는 접속 가능, prod는 불가" 정책
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ssm:StartSession",
      "Resource": "arn:aws:ec2:*:*:instance/*",
      "Condition": {
        "StringEquals": {
          "ssm:resourceTag/Environment": ["dev", "stage"]
        },
        "BoolIfExists": {
          "aws:MultiFactorAuthPresent": "true"
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "ssm:DescribeSessions",
        "ssm:GetConnectionStatus",
        "ssm:DescribeInstanceInformation"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": "ssm:TerminateSession",
      "Resource": "arn:aws:ssm:*:*:session/${aws:username}-*"
    }
  ]
}
```

**Session Manager 실전 활용:**

```bash
# 기본 세션 시작
aws ssm start-session --target i-0123456789abcdef0

# 특정 명령 실행 (Interactive 없이)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartInteractiveCommand \
  --parameters '{"command":["sudo journalctl -u nginx --no-pager -n 50"]}'

# 포트 포워딩: 로컬 포트로 RDS 직접 접근 (RDS에 SG 인바운드 없이!)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --parameters '{
    "host": ["mydb.cluster-abc.ap-northeast-2.rds.amazonaws.com"],
    "portNumber": ["5432"],
    "localPortNumber": ["5432"]
  }'
# 이후 로컬에서: psql -h localhost -p 5432 -U admin mydb

# 원격 호스트 포워딩 (EC2 중계 서버 활용)
aws ssm start-session \
  --target i-0123456789abcdef0 \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["80"],"localPortNumber":["8080"]}'
```

**Session Manager 감사 설정:**

```bash
# Session Preferences Document 업데이트 (계정 단위)
aws ssm update-document \
  --name "SSM-SessionManagerRunShell" \
  --content '{
    "schemaVersion": "1.0",
    "description": "SSM Session Manager Preferences",
    "sessionType": "Standard_Stream",
    "inputs": {
      "s3BucketName": "session-audit-logs",
      "s3KeyPrefix": "sessions",
      "s3EncryptionEnabled": true,
      "cloudWatchLogGroupName": "/ssm/sessions",
      "cloudWatchEncryptionEnabled": true,
      "kmsKeyId": "alias/ssm-sessions",
      "idleSessionTimeout": "20",
      "maxSessionDuration": "60",
      "runAsEnabled": true,
      "runAsDefaultUser": "ssm-user"
    }
  }' \
  --document-version '$LATEST'
```

Session Manager의 `runAsEnabled`와 `runAsDefaultUser`는 중요한 보안 기능이다. 활성화하면 모든 세션이 `ssm-user`(또는 지정한 사용자)로 실행된다. IAM User와 Linux OS User를 매핑할 수 있는 `RunAsUser` 태그도 지원한다. IAM User가 `SessionManagerRunAs` 태그에 `ec2-user`를 설정하면, 그 사용자의 세션은 `ec2-user`로 실행된다. 이로써 누가(IAM User) 어떤 OS 사용자로 접속했는지 세션 로그에서 추적 가능해진다.

**사설 VPC에서 Session Manager:**

```bash
# 3개 Interface Endpoint 생성 (인터넷 없이 Session Manager)
for service in ssm ssmmessages ec2messages; do
  aws ec2 create-vpc-endpoint \
    --vpc-id vpc-0123456789abcdef0 \
    --vpc-endpoint-type Interface \
    --service-name com.amazonaws.ap-northeast-2.$service \
    --subnet-ids subnet-abc subnet-xyz \
    --security-group-ids sg-ssm-endpoints \
    --private-dns-enabled
done
# 이후 포트 22/3389 보안 그룹 규칙 완전 제거 가능
```
<!-- /more -->

## 4. Automation Runbook

Automation Runbook(SSM Document Type: Automation)은 여러 단계의 작업을 순서·조건·반복으로 묶어 자동화하는 워크플로 엔진이다. "EC2 패치 후 재부팅, 재부팅 후 헬스체크, 헬스체크 실패 시 롤백"처럼 사람이 수동으로 해야 했던 복잡한 작업을 코드로 표현한다.

| 트리거 | 사용 사례 |
|--------|-----------|
| **수동 (콘솔/CLI)** | 임시 운영, 테스트 |
| **EventBridge → Automation** | CloudTrail 이벤트 기반 자동 복구 |
| **Config Auto Remediation** | 비준수 리소스 자동 수정 |
| **CloudWatch 알람 → EventBridge** | 메트릭 이상 시 자동 조치 |
| **Change Manager** | 승인 워크플로 포함 변경 |

```demo
w5d4-2-soa-c02
```

<!-- more -->
**Runbook Action 종류:**

| Action | 용도 |
|--------|------|
| `aws:runCommand` | Run Command 실행 |
| `aws:executeAwsApi` | 임의 AWS API 호출 |
| `aws:waitForAwsResourceProperty` | 리소스 상태 대기 (polling) |
| `aws:assertAwsResourceProperty` | 리소스 속성 검증 |
| `aws:createStack` | CloudFormation Stack 생성 |
| `aws:sleep` | 대기 |
| `aws:branch` | 조건 분기 |
| `aws:loop` | 반복 |
| `aws:approve` | 인간 승인 대기 |
| `aws:invokeLambdaFunction` | Lambda 호출 |
| `aws:changeInstanceState` | EC2 상태 변경 |

**실전 Runbook: 무중단 패치 시퀀스:**

```yaml
schemaVersion: '0.3'
description: Zero-downtime patch sequence with ELB deregistration
assumeRole: '{{ AutomationAssumeRole }}'
parameters:
  InstanceId:
    type: String
    description: EC2 Instance ID to patch
  TargetGroupArn:
    type: String
    description: ALB Target Group ARN
  AutomationAssumeRole:
    type: String

mainSteps:
  # Step 1: ELB에서 제거
  - name: DeregisterFromTargetGroup
    action: aws:executeAwsApi
    inputs:
      Service: elbv2
      Api: DeregisterTargets
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
    outputs:
      - Name: DeregisterStatus
        Selector: $.ResponseMetadata.HTTPStatusCode

  # Step 2: 드레이닝 완료 대기 (최대 300초)
  - name: WaitForDraining
    action: aws:waitForAwsResourceProperty
    timeoutSeconds: 300
    inputs:
      Service: elbv2
      Api: DescribeTargetHealth
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
      PropertySelector: '$.TargetHealthDescriptions[0].TargetHealth.State'
      DesiredValues:
        - unused
        - ''

  # Step 3: EBS 스냅샷 생성
  - name: CreateSnapshot
    action: aws:executeAwsApi
    inputs:
      Service: ec2
      Api: CreateSnapshot
      VolumeId: '{{ getVolumeId.VolumeId }}'
      Description: 'Pre-patch snapshot {{ InstanceId }}'
    outputs:
      - Name: SnapshotId
        Selector: $.SnapshotId

  # Step 4: 패치 적용
  - name: ApplyPatches
    action: aws:runCommand
    inputs:
      DocumentName: AWS-RunPatchBaseline
      InstanceIds:
        - '{{ InstanceId }}'
      Parameters:
        Operation:
          - Install
        RebootOption:
          - RebootIfNeeded

  # Step 5: 재부팅 완료 대기
  - name: WaitForReboot
    action: aws:waitForAwsResourceProperty
    timeoutSeconds: 600
    inputs:
      Service: ec2
      Api: DescribeInstanceStatus
      InstanceIds:
        - '{{ InstanceId }}'
      PropertySelector: '$.InstanceStatuses[0].InstanceStatus.Status'
      DesiredValues:
        - ok

  # Step 6: 애플리케이션 헬스체크
  - name: ApplicationHealthCheck
    action: aws:runCommand
    inputs:
      DocumentName: AWS-RunShellScript
      InstanceIds:
        - '{{ InstanceId }}'
      Parameters:
        commands:
          - 'curl -sf http://localhost/health || exit 1'

  # Step 7: ELB에 재등록
  - name: RegisterToTargetGroup
    action: aws:executeAwsApi
    inputs:
      Service: elbv2
      Api: RegisterTargets
      TargetGroupArn: '{{ TargetGroupArn }}'
      Targets:
        - Id: '{{ InstanceId }}'
```

**Automation 트리거 패턴:**
<!-- /more -->

## 5. EventBridge

EventBridge는 "무슨 일이 생겼다"와 "무언가를 실행한다"를 잇는 교환기다. **규칙(rule)** 이 이벤트 버스의 이벤트를 이벤트 패턴으로 골라내고, 일치한 이벤트를 Lambda, SNS, SQS, SSM Automation runbook 같은 **대상(target)** 으로 보낸다.

- 고정 입력(constant input) 안에 JSON path를 문자열로 적으면 **아무것도 치환되지 않는다**. 대상은 경로 문자열 자체를 받는다.
- 이벤트에 없는 경로는 변수가 만들어지지 않으므로, 샘플 이벤트로 패턴과 템플릿을 시험한다.
- `<aws.events.event.ingestion-time>`, `<aws.events.rule-name>` 같은 예약 변수는 선언 없이 쓸 수 있다.

```demo
w5d4-3-soa-c02
```

<!-- more -->
**EventBridge로 S3 버킷 Public 설정 자동 차단.** `PutBucketAcl` 같은 API 이벤트는 CloudTrail을 거쳐 들어오므로, 관리 이벤트를 기록하는 trail이 있어야 한다.

```bash
aws events put-rule \
  --name "AutoBlockS3PublicAccess" \
  --event-pattern '{
    "source": ["aws.s3"],
    "detail-type": ["AWS API Call via CloudTrail"],
    "detail": {
      "eventSource": ["s3.amazonaws.com"],
      "eventName": ["PutBucketAcl", "PutBucketPolicy"]
    }
  }' \
  --state ENABLED

cat > targets.json <<'JSON'
[{
  "Id": "BlockS3Public",
  "Arn": "arn:aws:ssm:ap-northeast-2:123456789012:automation-definition/AWS-DisableS3BucketPublicReadWrite",
  "RoleArn": "arn:aws:iam::123456789012:role/EventBridgeSSMRole",
  "InputTransformer": {
    "InputPathsMap": {"bucket": "$.detail.requestParameters.bucketName"},
    "InputTemplate": "{\"S3BucketName\": [<bucket>], \"AutomationAssumeRole\": [\"arn:aws:iam::123456789012:role/AutomationRole\"]}"
  },
  "RetryPolicy": {"MaximumRetryAttempts": 8, "MaximumEventAgeInSeconds": 3600},
  "DeadLetterConfig": {"Arn": "arn:aws:sqs:ap-northeast-2:123456789012:eventbridge-dlq"}
}]
JSON
aws events put-targets --rule "AutoBlockS3PublicAccess" --targets file://targets.json
```

### 입력 변환기(input transformer)

기본적으로 대상은 이벤트 전체를 받는다. **입력 변환기**는 두 단계로 모양을 바꾼다. `InputPathsMap`이 JSON path로 이벤트에서 값을 꺼내 변수(최대 100개)에 담고, `InputTemplate`이 `<이름>` 형태로 적은 변수를 대상이 받을 텍스트나 JSON에 끼워 넣는다. 위 예시에서는 버킷 이름을 이벤트에서 꺼내 runbook의 `S3BucketName` 파라미터로 넘긴다.
<!-- /more -->

## 6. 전달 실패와 DLQ

EventBridge는 실패한 전달을 지수 백오프와 jitter로 재시도하며, 기본값은 **최대 24시간, 185회**다. 재시도를 다 쓰면 대상에 **dead-letter queue**가 없는 한 이벤트는 **버려진다**.

- DLQ는 규칙과 같은 리전의 **표준** SQS 큐다(FIFO는 지원하지 않는다).
- 권한 누락이나 사라진 대상처럼 재시도로 고칠 수 없는 오류는 재시도 없이 바로 DLQ로 간다.
- 메시지에는 `ERROR_CODE`, `ERROR_MESSAGE`, `RULE_ARN`, `TARGET_ARN`, `RETRY_ATTEMPTS` 속성이 붙어 보통 원인을 알려 준다.
- CLI나 API로 DLQ를 붙였다면 `events.amazonaws.com`이 `sqs:SendMessage`를 호출할 수 있는 큐 리소스 정책을 직접 추가하고, `aws:SourceArn`으로 해당 규칙만 허용한다.

```check
q: EventBridge가 대상에 끝내 전달하지 못한 이벤트를 남기려면?
- 규칙 이름 변경
+ DLQ(SQS) 설정
- CloudTrail 끄기
why: 재시도가 끝나면 DLQ로 보낼 수 있습니다.
```

<!-- more -->
| 증상 (`AWS/Events` 메트릭) | 유력한 원인 |
|---------------------------|-------------|
| `MatchedEvents`가 계속 비어 있음 | 패턴 불일치, 이벤트 버스나 리전이 다름, 원본 이벤트가 발생하지 않음(예: CloudTrail trail 없음) |
| `TriggeredRules`는 있는데 `FailedInvocations` 증가 | 대상 권한(역할 또는 리소스 정책), 삭제된 대상, 잘못된 ARN |
| 호출은 성공하는데 대상이 엉뚱하게 동작 | 입력 변환기 결과가 대상이 기대하는 형식과 다름 |
| `InvocationsSentToDlq` 증가 | 전달이 영구 실패 중. 메시지 속성을 확인 |
| `InvocationsFailedToBeSentToDlq` 증가 | DLQ 자체의 설정 오류, 주로 큐 정책 |
| `ThrottledRules` / 재시도 횟수 증가 | 대상 또는 계정 한도. 재시도가 부하를 흡수하는 중 |
<!-- /more -->

## 7. S3 이벤트 알림

S3는 CloudTrail 없이도 객체 수준 변화를 직접 알릴 수 있다. 대상은 **SNS, SQS, Lambda**, 그리고 **Amazon EventBridge**다.

| 요구 | 선택 |
|------|------|
| prefix·suffix별 단순 반응 하나 (예: 모든 `.jpg` 썸네일 생성) | Lambda, SQS, SNS로 직접 알림 |
| 더 많은 필드로 필터링, 여러 대상, S3가 직접 호출할 수 없는 대상 | EventBridge로 보내고 규칙 작성 |
| 대상이 FIFO 큐 | EventBridge (S3는 SQS FIFO 큐로 직접 알릴 수 없음) |

<!-- more -->
```bash
# 버킷의 EventBridge 전달 켜기 (이 호출은 알림 구성 전체를 교체한다)
aws s3api put-bucket-notification-configuration \
  --bucket my-upload-bucket \
  --notification-configuration '{"EventBridgeConfiguration": {}}'
```

EventBridge 전달을 켜면 버킷의 지원되는 모든 이벤트 유형이 전송되고, 필터링은 규칙이 맡는다. 직접 알림은 S3가 게시·호출할 수 있도록 대상에 리소스 정책이 필요하다. 설정 변경은 보통 적용까지 5분 정도 걸리며, 전달은 **최소 한 번(at least once)** 이므로 처리 로직은 멱등해야 한다. 트리거가 된 버킷·prefix에 다시 쓰는 함수는 자기 자신을 반복 호출할 수 있다.
<!-- /more -->

## 8. AI 지원 도구

SOA-C03 시험 가이드에는 AI 지원 운영이 추가됐다. 아래 두 도구는 운영자의 조사와 수정을 돕지만, 알람·runbook·최소 권한 IAM을 대신하지는 않는다.

- **Agent Space**가 에이전트가 접근하고 조사할 수 있는 범위(AWS 계정 구성, 서드파티 연동, 권한)를 정한다.
- 관리자는 AWS 콘솔에서 설정하고, 운영자는 전용 웹 앱을 쓴다.
- CloudWatch를 비롯해 Datadog, Splunk, Grafana, GitHub, GitLab, PagerDuty, ServiceNow, Slack, MCP 서버와 연동한다.

<!-- more -->
**AWS DevOps Agent**(현재 사용 설명서에는 **AWS Ops Agent**로 표기)는 장애 조사를 대신 수행한다. 알람이나 지원 티켓이 들어오면 조사를 시작해 텔레메트리, 코드, 배포 데이터를 연관 분석하고, 적용·검증·되돌리기 단계를 담은 완화 계획을 제안한다. 과거 장애를 분석해 예방 개선안을 내고, 자연어 운영 질문에도 답한다.

**Kiro**는 IDE와 CLI로 제공되는 AI 개발 환경이다. 운영 업무에서는 runbook, 인프라 템플릿, 스크립트를 작성하고 고치는 데 쓴다. **Specs**는 요구사항·설계·작업을 정리하고, **Steering** 파일은 팀 표준을 담으며, **Hooks**는 파일 변경 같은 이벤트에 동작을 자동 실행하고, **MCP** 서버로 외부 도구를 연결한다(예: 메트릭·로그·알람을 읽는 CloudWatch MCP 서버). Kiro가 AWS에서 접근할 수 있는 범위는 사용하는 IAM 자격 증명에 의해 제한된다.

| 요구 | 도구 |
|------|------|
| 운영 알람을 조사하고 완화책 제안 | AWS DevOps Agent |
| AI 도움으로 runbook·템플릿·스크립트 작성이나 수정 | Kiro |
| 알려진 반복 조치를 결정적으로 실행 | SSM Automation runbook |
<!-- /more -->

## 9. Change Manager

Change Manager는 Automation Runbook에 RFC(Request for Change) 승인 워크플로를 추가한다. ITIL(IT Infrastructure Library) 변경 관리 프로세스의 AWS 구현이다.

<!-- more -->
> **참고: 신규 고객 불가(2025-11-07)** - AWS Systems Manager Change Manager는 2025-11-07부터 신규 고객에게 열려 있지 않다(기존 고객은 계속 사용). AWS는 엔터프라이즈급 변경 관리 대안으로 AWS Partner Network의 ITSM 솔루션을 권고한다. Automation의 `aws:approve` 승인 단계는 별개 기능이다.

```bash
# Change Manager로 변경 요청 생성
aws ssm start-change-request-execution \
  --change-request-name "patch-prod-db-2026-05-26" \
  --document-name "AWS-RunPatchBaseline" \
  --parameters '{"InstanceId":["i-0abc123"],"Operation":["Install"]}' \
  --scheduled-time "2026-05-26T02:00:00Z" \
  --runbooks '[{
    "DocumentName": "MyApp-SafePatchSequence",
    "DocumentVersion": "$LATEST",
    "Parameters": {"InstanceId":["i-0abc123"],"TargetGroupArn":["arn:aws:elasticloadbalancing:..."]}
  }]' \
  --tags '[{"Key":"ChangeType","Value":"Patch"},{"Key":"Environment","Value":"prod"}]'
```

승인자는 슬랙이나 이메일(SNS → 외부 알림)로 변경 요청 알림을 받고, Change Manager 콘솔에서 승인/거부한다. 승인 후 예약된 시간에 자동으로 실행된다.
<!-- /more -->

## 10. 전체 통합 그림

```
SSM 심화 자동화 통합 구조
============================================================

[Parameter Store]
  /myapp/prod/db/password (SecureString, KMS)
  /myapp/prod/feature/new-search (String, Feature Flag)
       │
       ├── Lambda/EC2에서 실행 시 fetch (코드 분리)
       └── CloudFormation: {{resolve:ssm:/path/to/param}}

[Session Manager]
  운영자 (IAM 인증) → SSM → Agent → EC2
       │ 포트 22/3389 없이
       ├── 모든 세션 S3/CW Logs 자동 저장
       ├── 포트 포워딩으로 RDS/Redis 안전 접근
       └── 사설 VPC: VPC Endpoint 3개로 동작

[Automation Runbook]
  EventBridge → Config Auto Remediation
  CloudWatch Alarm → 
  Change Manager (승인) →
  수동 실행 →
       │
       └── Runbook 실행:
           Step 1: ELB Deregister
           Step 2: Snapshot
           Step 3: Patch
           Step 4: Health Check
           Step 5: ELB Register
           (실패 시 자동 롤백)
```

## 📝 연습 문제

**문제 1.** EventBridge 규칙이 Lambda 함수를 호출한다. 장애 동안 일부 이벤트가 처리되지 않았고 기록도 남지 않았다. 팀은 실패한 이벤트를 실패 사유와 함께 보관하려 한다. 어떻게 해야 하나?

A) Lambda 예약 동시성을 늘리고, 성공할 때까지 이벤트를 보관하는 기본 재시도에 맡긴다
B) 규칙의 대상에 표준 SQS dead-letter queue를 설정하고 EventBridge가 보낼 수 있게 허용한다
C) 실패한 이벤트의 순서가 유지되도록 이벤트 버스에 SQS FIFO dead-letter queue를 설정한다
D) 규칙이 전달에 실패한 모든 이벤트의 본문을 자동으로 저장해 다시 보내 주는 CloudTrail 데이터 이벤트를 켠다

**정답: B**
해설: EventBridge는 최대 24시간, 185회 재시도한 뒤 대상에 DLQ가 없으면 이벤트를 버린다. DLQ는 표준 SQS 큐여야 하고, 메시지에 오류 코드와 메시지 같은 속성이 붙는다. API나 CLI로 설정하면 큐 정책에서 `events.amazonaws.com`의 전송을 허용해야 한다.

---

**문제 2.** 회사 보안 정책상 모든 EC2 접속은 감사 로그로 남아야 하고, 포트 22는 보안 그룹에서 완전히 제거해야 한다. 개발자들은 EC2에 접속하여 로그를 확인하고 디버깅해야 한다. 가장 적합한 솔루션은?

A) Systems Manager Session Manager - IAM 인증, 포트 22 불필요, 자동 세션 로깅
B) AWS VPN으로 VPC에 접속한 뒤, 자체 SSH 세션 로그를 남기는 프라이빗 서브넷의 Bastion Host를 경유한다
C) EC2 Instance Connect - 일시적 SSH 키 방식
D) AWS Direct Connect + SSH 터널

**정답: A**
해설: Session Manager가 세 가지 요구사항을 모두 충족한다. IAM 기반 접근 제어, 포트 22 불필요(아웃바운드 443만), 모든 세션을 S3/CloudWatch Logs에 자동 저장. EC2 Instance Connect(C)는 포트 22가 여전히 필요하다. Bastion Host(B)는 관리 부담이 높고 포트 22가 필요하다.

---

**문제 3.** SSM Automation Runbook에 "변경 전 운영팀 리더의 승인이 필요하다"는 요구사항이 있다. Runbook 실행 중 리더가 승인하기 전까지 다음 단계로 넘어가면 안 된다. 어떻게 구현하는가?

A) Automation을 일시 정지하는 별도 Lambda를 만들고, 누군가 이메일로 회신하면 다시 시작하게 한다
B) Change Manager를 사용하되 자동 승인을 켜서 변경 요청이 누구도 기다리지 않고 통과되게 한다
C) EventBridge를 통해 수동으로 다음 단계를 트리거한다
D) Runbook의 해당 지점에 `aws:approve` action을 추가하고 승인자 IAM ARN과 SNS 알림을 설정한다

**정답: D**
해설: `aws:approve` action은 Automation에 내장된 인간 승인 대기 단계다. `Approvers`에 IAM 사용자 또는 역할 ARN을 지정하고, `NotificationArn`에 SNS 토픽을 설정하면 승인 요청 알림이 전송된다. 지정된 시간(`MinRequiredApprovals`, `Timeout`) 내에 승인하지 않으면 자동 거부된다. 더 정교한 ITSM 워크플로가 필요하면 Change Manager를 사용한다.

---

**문제 4.** 버킷에 업로드되는 모든 객체를 SQS FIFO 큐를 읽는 소비자가 순서대로 처리해야 한다. 메시지에는 버킷 이름과 객체 키만 담겨야 한다. SysOps 관리자는 무엇을 구성해야 하나?

A) 대상이 FIFO 큐이고 키에 suffix 필터를 건 S3 이벤트 알림을 만든다
B) S3 이벤트 알림을 SNS 표준 토픽으로 보내고 그 토픽을 FIFO 큐가 구독하게 한다
C) 버킷의 EventBridge 전달을 켜고, 입력 변환기를 둔 규칙으로 FIFO 큐를 대상으로 지정한다
D) `NumberOfObjects` 메트릭에 CloudWatch 알람을 걸고 알람 동작으로 FIFO 큐에 메시지를 보낸다

**정답: C**
해설: S3는 SQS FIFO 큐로 직접 알림을 보낼 수 없다. 버킷에서 EventBridge를 켜면 규칙이 FIFO 큐를 대상으로 지정하고, 입력 변환기로 이벤트를 버킷 이름과 키만 남기도록 줄일 수 있다. SNS 표준 토픽은 FIFO 큐로 전달할 수 없고, 스토리지 메트릭 알람에는 객체 정보가 없다.

---

**문제 5.** Config Rule이 "암호화되지 않은 EBS 볼륨"을 발견했을 때 자동으로 스냅샷을 생성하고 암호화된 볼륨으로 교체하는 작업을 자동화하려 한다. 가장 적합한 구성은?

A) Config Auto Remediation → SSM Automation Runbook(스냅샷 생성 + 암호화 볼륨 생성 + 교체 + 기존 삭제)
B) 암호화되지 않은 볼륨에 대한 GuardDuty 탐지 결과 → Lambda 함수가 기존 볼륨의 암호화를 그 자리에서 켠다
C) Amazon Inspector로 볼륨을 스캔한 뒤 Run Command로 운영체제 안에서 암호화를 켠다
D) CloudWatch 알람 → SNS → 이메일 알림

**정답: A**
해설: Config Auto Remediation은 비준수 리소스를 발견하면 자동으로 SSM Automation Document를 실행한다. 다단계 작업(스냅샷 → 새 볼륨 생성 → 교체 → 원본 삭제)이 포함되므로 Run Command보다 Automation Runbook이 적합하다. AWS는 `AWSConfigRemediation-*` 네임스페이스의 표준 Runbook을 다수 제공한다.

---

**문제 6.** 온콜 엔지니어가 알람이 울릴 때마다 메트릭, 로그, 최근 배포 이력을 모으느라 몇 시간을 쓰고서야 조치를 정한다. 팀은 알람이 발생하면 조사를 시작하고 완화 계획을 제안하는 AI 에이전트를 원한다. 무엇이 적합한가?

A) 계정의 CloudWatch 알람 상태가 바뀔 때마다 자동으로 실행되도록 설정한 Kiro Hooks
B) 계정과 관측 도구 접근 권한을 정의한 Agent Space를 둔 AWS DevOps Agent
C) 배포 이력을 분석해 완화 절차를 작성해 주는 CloudWatch 복합 알람
D) 처음 겪는 장애의 근본 원인을 스스로 판단하는 SSM Automation runbook

**정답: B**
해설: AWS DevOps Agent(현재 사용 설명서에는 AWS Ops Agent로 표기)는 텔레메트리, 코드, 배포 데이터를 연관 분석해 장애를 조사하고, Agent Space로 정한 접근 범위 안에서 완화 계획을 제안한다. Kiro Hooks는 개발 환경 안의 이벤트에 반응하고, 복합 알람은 알람 상태를 조합할 뿐이며, runbook은 미리 정한 단계를 실행한다.

---
