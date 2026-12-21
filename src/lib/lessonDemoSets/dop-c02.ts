import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-dop-c02' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d3-1-dop-c02": {
    "nodes": [
      {
        "name": "1. 계획",
        "sub": "Issues · Jira · Linear"
      },
      {
        "name": "2. 코드",
        "sub": "CodeCommit · GitHub · GitLab · S3"
      },
      {
        "name": "3. 빌드",
        "sub": "CodeBuild · GitHub Actions · Docker · ECR"
      },
      {
        "name": "4. 테스트",
        "sub": "CodeBuild · Inspector · Device Farm"
      },
      {
        "name": "5. 릴리스",
        "sub": "CodePipeline · CodeArtifact"
      },
      {
        "name": "6. 배포",
        "sub": "CodeDeploy · ECS · Lambda alias · Beanstalk"
      },
      {
        "name": "7. 운영",
        "sub": "CloudWatch · X-Ray · Systems Manager · DevOps Guru"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "계획: 이슈 트래커에서 시작합니다"
      },
      {
        "active": [
          1
        ],
        "text": "코드: 저장소에 올립니다"
      },
      {
        "active": [
          2
        ],
        "text": "빌드: 코드를 이미지·산출물로 만듭니다"
      },
      {
        "active": [
          3
        ],
        "text": "테스트: 빌드와 보안 검사를 돌립니다"
      },
      {
        "active": [
          4
        ],
        "text": "릴리스: CodePipeline이 단계를 엮고 CodeArtifact가 패키지를 보관합니다"
      },
      {
        "active": [
          5
        ],
        "text": "배포: CodeDeploy 등이 환경에 내보냅니다"
      },
      {
        "active": [
          6,
          0
        ],
        "text": "운영에서 배운 것이 다음 계획으로 돌아갑니다"
      }
    ]
  },
  "w1d4-1-dop-c02": {
    "nodes": [
      {
        "name": "Root",
        "sub": ""
      },
      {
        "name": "Security OU",
        "sub": "Log Archive · Security Tooling"
      },
      {
        "name": "Infrastructure OU",
        "sub": "Network · Shared Services"
      },
      {
        "name": "Workloads OU",
        "sub": "Prod OU · Non-Prod OU"
      },
      {
        "name": "Sandbox OU",
        "sub": "개인 실험용"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Root 아래에 OU(묶음)를 둡니다"
      },
      {
        "active": [
          1
        ],
        "text": "Security: 로그를 한곳에 모으는 Log Archive, 탐지 도구를 관리하는 Security Tooling"
      },
      {
        "active": [
          2
        ],
        "text": "Infrastructure: TGW·DX를 두는 Network, DNS·AD·CI/CD를 두는 Shared Services"
      },
      {
        "active": [
          3
        ],
        "text": "Workloads: Prod(Prod-App-A·B)와 Non-Prod(Staging·Dev)로 나눕니다"
      },
      {
        "active": [
          4
        ],
        "text": "Sandbox: 개인 실험용 계정을 격리합니다"
      }
    ]
  },
  "w1d5-2-dop-c02": {
    "nodes": [
      {
        "name": "Pillar 분류",
        "sub": "어느 기둥을 묻는가"
      },
      {
        "name": "CALMS/DORA 진단",
        "sub": "약한 축·깨진 지표"
      },
      {
        "name": "도구 후보",
        "sub": "도메인별 3~4개"
      },
      {
        "name": "trade-off 선택",
        "sub": "우선순위·blast radius·비용·운영 부담"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1단계: 시나리오가 어느 Well-Architected 기둥을 묻는지 분류합니다"
      },
      {
        "active": [
          1
        ],
        "text": "2단계: 어느 축이 약하고 어느 지표가 깨졌는지 진단합니다"
      },
      {
        "active": [
          2
        ],
        "text": "3단계: 도구 지도에서 후보를 3~4개로 추립니다"
      },
      {
        "active": [
          3
        ],
        "text": "4단계: trade-off로 단일 정답을 고릅니다"
      }
    ]
  },
  "w2d1-2-dop-c02": {
    "nodes": [
      {
        "name": "CodeCommit 저장소",
        "sub": "변경 · PR · 댓글 · 승인 규칙 무시"
      },
      {
        "name": "EventBridge",
        "sub": "규칙이 골라냄"
      },
      {
        "name": "CodeBuild",
        "sub": "PR 생성 → 자동 빌드"
      },
      {
        "name": "CodePipeline",
        "sub": "main 머지 → prod 배포"
      },
      {
        "name": "Lambda",
        "sub": "예: Slack 알림"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "저장소 변경, PR 상태 변경, 댓글, 승인 규칙 무시 이벤트가 기본으로 EventBridge에 발행됩니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "PR이 만들어지면 규칙이 CodeBuild를 시작합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "main에 머지되면 CodePipeline이 prod 배포를 시작합니다"
      },
      {
        "active": [
          1,
          4
        ],
        "text": "Lambda로 Slack 알림 같은 후처리를 붙입니다"
      },
      {
        "active": [
          1
        ],
        "text": "전달은 최소 한 번(at-least-once)이라 같은 이벤트가 두 번 올 수 있습니다"
      }
    ]
  },
  "w2d2-1-dop-c02": {
    "nodes": [
      {
        "name": "GitHub Actions 러너",
        "sub": "작업 컴퓨터"
      },
      {
        "name": "GitHub OIDC",
        "sub": "신분증 발급소"
      },
      {
        "name": "AWS STS",
        "sub": "AssumeRoleWithWebIdentity"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 러너가 토큰을 요청합니다(permissions: id-token: write)"
      },
      {
        "active": [
          1,
          0
        ],
        "text": "2) 서명된 JWT(RS256)를 돌려받습니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "3) JWT와 역할 ARN을 STS에 냅니다"
      },
      {
        "active": [
          2
        ],
        "text": "4) STS가 서명, iss, aud, sub를 신뢰 정책과 대조합니다"
      },
      {
        "active": [
          2,
          0
        ],
        "text": "5) 임시 자격 증명(기본 1시간, 최대 12시간)을 줍니다. GitHub에 AWS 고정 키를 저장하지 않습니다"
      }
    ]
  },
  "w2d3-1-dop-c02": {
    "nodes": [
      {
        "name": "빌드 도구",
        "sub": "npm install"
      },
      {
        "name": "production",
        "sub": "빌드가 보는 저장소"
      },
      {
        "name": "shared-cache",
        "sub": "한 번 받은 것 보관"
      },
      {
        "name": "External Connection",
        "sub": "public:npmjs"
      },
      {
        "name": "npmjs.com",
        "sub": "공용 레지스트리"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 빌드 도구가 production 저장소에 패키지를 요청합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2) 없으면 upstream인 shared-cache에 묻습니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "3) 거기도 없으면 External Connection으로 올라갑니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "4) npmjs.com에서 가져옵니다"
      },
      {
        "active": [
          4,
          3,
          2
        ],
        "text": "5) 받은 패키지를 shared-cache에 저장합니다"
      },
      {
        "active": [
          2,
          1,
          0
        ],
        "text": "6) production을 거쳐 빌드에 전달합니다"
      }
    ]
  },
  "w2d4-1-dop-c02": {
    "nodes": [
      {
        "name": "1. 커밋 전",
        "sub": "git-secrets · lint hook"
      },
      {
        "name": "2. PR",
        "sub": "SAST · SCA · 비밀 스캔"
      },
      {
        "name": "3. 빌드",
        "sub": "Inspector · Trivy · SBOM · AWS Signer"
      },
      {
        "name": "4. 배포",
        "sub": "서명 검증 · Admission Controller · OPA"
      },
      {
        "name": "5. 런타임",
        "sub": "GuardDuty · Macie · Security Hub · Config"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "커밋 전: 비밀 값과 lint를 로컬에서 거릅니다"
      },
      {
        "active": [
          1
        ],
        "text": "PR: SAST·SCA와 비밀 스캔, 승인 규칙을 둡니다"
      },
      {
        "active": [
          2
        ],
        "text": "빌드: 이미지 취약점 검사, SBOM, 서명"
      },
      {
        "active": [
          3
        ],
        "text": "배포: 서명을 검증하고 정책(OPA)으로 막습니다"
      },
      {
        "active": [
          4
        ],
        "text": "런타임: 탐지 서비스가 마지막 문을 지킵니다. 뒤로 갈수록 고치는 비용이 커집니다"
      }
    ]
  },
  "w2d5-1-dop-c02": {
    "nodes": [
      {
        "name": "GitHub Actions 러너",
        "sub": ""
      },
      {
        "name": "GitHub OIDC",
        "sub": ""
      },
      {
        "name": "AWS STS",
        "sub": ""
      },
      {
        "name": "임시 자격 증명",
        "sub": "1시간~12시간"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "러너가 토큰을 요청해 서명된 JWT를 받습니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "JWT와 역할 ARN으로 AssumeRoleWithWebIdentity를 호출합니다"
      },
      {
        "active": [
          2
        ],
        "text": "STS가 서명·iss·aud·sub를 신뢰 정책과 대조합니다"
      },
      {
        "active": [
          2,
          3,
          0
        ],
        "text": "임시 자격 증명을 받아 배포합니다. 고정 키는 저장하지 않습니다"
      }
    ]
  },
  "w3d2-2-dop-c02": {
    "nodes": [
      {
        "name": "lint",
        "sub": ""
      },
      {
        "name": "unit_test",
        "sub": ""
      },
      {
        "name": "integration_test",
        "sub": ""
      },
      {
        "name": "package_x86",
        "sub": ""
      },
      {
        "name": "package_arm",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "lint와 unit_test가 병렬로 시작합니다"
      },
      {
        "active": [
          2
        ],
        "text": "integration_test는 unit_test 뒤에 이어집니다"
      },
      {
        "active": [
          0,
          2,
          3,
          4
        ],
        "text": "lint와 integration_test가 모두 끝나야 두 package가 병렬로 시작합니다"
      },
      {
        "active": [
          1,
          2,
          3
        ],
        "text": "가장 긴 경로는 unit_test → integration_test → package입니다"
      }
    ]
  },
  "w3d3-1-dop-c02": {
    "nodes": [
      {
        "name": "v1",
        "sub": "AWSCURRENT"
      },
      {
        "name": "v2",
        "sub": "새 버전"
      },
      {
        "name": "앱",
        "sub": "늘 AWSCURRENT를 읽음"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          2
        ],
        "text": "회전 전: v1이 AWSCURRENT입니다"
      },
      {
        "active": [
          1
        ],
        "text": "1) createSecret: 새 비밀번호를 만들어 v2를 AWSPENDING으로 둡니다"
      },
      {
        "active": [
          1
        ],
        "text": "2) setSecret: DB의 비밀번호를 바꿉니다"
      },
      {
        "active": [
          1
        ],
        "text": "3) testSecret: 새 값으로 접속을 확인합니다"
      },
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "4) finishSecret: v2가 AWSCURRENT, v1이 AWSPREVIOUS가 됩니다"
      }
    ]
  },
  "w4d2-1-dop-c02": {
    "nodes": [
      {
        "name": "ApplicationStop",
        "sub": "옛 앱 끄기"
      },
      {
        "name": "DownloadBundle",
        "sub": "에이전트 처리"
      },
      {
        "name": "BeforeInstall",
        "sub": "백업·폴더 준비"
      },
      {
        "name": "Install",
        "sub": "에이전트 처리"
      },
      {
        "name": "AfterInstall",
        "sub": "설정·권한"
      },
      {
        "name": "ApplicationStart",
        "sub": "새 앱 켜기"
      },
      {
        "name": "ValidateService",
        "sub": "헬스체크"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1) ApplicationStop: 이전 배포본의 스크립트라 첫 배포에는 실행되지 않습니다"
      },
      {
        "active": [
          1
        ],
        "text": "2) DownloadBundle: 에이전트가 처리하며 스크립트를 걸 수 없습니다"
      },
      {
        "active": [
          2
        ],
        "text": "3) BeforeInstall: 백업과 폴더 준비"
      },
      {
        "active": [
          3
        ],
        "text": "4) Install: 에이전트가 파일을 복사합니다"
      },
      {
        "active": [
          4
        ],
        "text": "5) AfterInstall: 설정과 권한"
      },
      {
        "active": [
          5
        ],
        "text": "6) ApplicationStart: 새 앱을 켭니다"
      },
      {
        "active": [
          6
        ],
        "text": "7) ValidateService: 헬스체크. 실패하면 롤백(설정 시)"
      }
    ]
  },
  "w4d3-1-dop-c02": {
    "nodes": [
      {
        "name": "$LATEST",
        "sub": "고칠 수 있는 초안"
      },
      {
        "name": "Version 5",
        "sub": "바꿀 수 없음"
      },
      {
        "name": "Version 6",
        "sub": "바꿀 수 없음"
      },
      {
        "name": "Alias live",
        "sub": "90% / 10%"
      },
      {
        "name": "호출자",
        "sub": "Alias ARN만 앎"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "publish-version이 $LATEST를 사진 찍듯 얼려 Version을 만듭니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Version은 바꿀 수 없습니다"
      },
      {
        "active": [
          3,
          1,
          2
        ],
        "text": "Alias가 최대 두 Version에 가중치(예: 90%/10%)를 나눕니다"
      },
      {
        "active": [
          4,
          3
        ],
        "text": "호출자는 Alias ARN만 알면 됩니다. $LATEST에는 가중치를 걸 수 없습니다"
      }
    ]
  },
  "w4d3-2-dop-c02": {
    "nodes": [
      {
        "name": "BeforeAllowTraffic",
        "sub": "새 버전 ARN 직접 호출"
      },
      {
        "name": "트래픽 이동",
        "sub": "canary / linear"
      },
      {
        "name": "AfterAllowTraffic",
        "sub": "실제 에러율 확인"
      },
      {
        "name": "롤백",
        "sub": "Alias를 이전 버전으로"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1) 새 버전을 먼저 직접 호출해 시험합니다. 실패하면 트래픽을 옮기지 않고 중단합니다"
      },
      {
        "active": [
          1
        ],
        "text": "2) canary 또는 linear로 가중치를 옮깁니다"
      },
      {
        "active": [
          2
        ],
        "text": "3) 실제 트래픽의 에러율을 확인합니다"
      },
      {
        "active": [
          3
        ],
        "text": "실패하면 Alias를 이전 버전으로 되돌립니다. Hook은 Succeeded/Failed를 꼭 보고해야 하며, 보고가 없으면 시간 초과로 실패합니다"
      }
    ]
  },
  "w4d4-1-dop-c02": {
    "nodes": [
      {
        "name": "사용자",
        "sub": ""
      },
      {
        "name": "ALB",
        "sub": ":443 / :8443"
      },
      {
        "name": "Blue",
        "sub": "지금 버전"
      },
      {
        "name": "Green",
        "sub": "새 버전"
      },
      {
        "name": "검증 Lambda",
        "sub": "Hook"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "1) 지금 트래픽은 :443 리스너로 Blue에 갑니다"
      },
      {
        "active": [
          3
        ],
        "text": "2) 새 Green Task Set이 뜹니다"
      },
      {
        "active": [
          4,
          1,
          3
        ],
        "text": "3) 선택 사항인 테스트 리스너(:8443)로 Green을 검증합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "4) all-at-once, canary, linear 중 하나로 트래픽을 옮깁니다"
      },
      {
        "active": [
          2
        ],
        "text": "5) Blue는 대기 시간(예: 1시간) 뒤 종료되어 그동안 바로 되돌릴 수 있습니다"
      }
    ]
  },
  "w5d1-1-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "runOrder 1: SourceCheckout · FetchConfigs"
      },
      {
        "name": "Build",
        "sub": "BuildApp · BuildDocs 동시"
      },
      {
        "name": "Test",
        "sub": "UnitTest(1) → Integration(2)"
      },
      {
        "name": "Approve",
        "sub": "ManualApproval"
      },
      {
        "name": "Deploy",
        "sub": "DeployToProd"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Pipeline은 순서 있는 Stage의 묶음입니다. 같은 runOrder 1의 Action은 동시에 돕니다"
      },
      {
        "active": [
          1
        ],
        "text": "Build의 BuildApp과 BuildDocs는 둘 다 1이라 동시에 실행됩니다"
      },
      {
        "active": [
          2
        ],
        "text": "UnitTest(1) 다음에 Integration(2)이 차례로 실행됩니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "Stage 사이의 Transition을 끄면 배포를 동결할 수 있습니다"
      }
    ]
  },
  "w5d1-2-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "GitHub에서 받기"
      },
      {
        "name": "Artifact Store",
        "sub": "S3 버킷, KMS 암호화"
      },
      {
        "name": "Build",
        "sub": "CodeBuild"
      },
      {
        "name": "Deploy",
        "sub": "CloudFormation · ECS"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) Source가 SourceArtifact.zip을 올립니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2) Build가 내려받습니다"
      },
      {
        "active": [
          2,
          1
        ],
        "text": "3) Build가 BuildArtifact.zip을 올립니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "4) Deploy가 내려받습니다. Action끼리는 직접 주고받지 않으며, 큰 산출물은 ECR 등에 두고 주소만 담습니다"
      }
    ]
  },
  "w5d2-1-dop-c02": {
    "nodes": [
      {
        "name": "Pipeline Service Role",
        "sub": "Tooling 계정(Hub)"
      },
      {
        "name": "Spoke DeployRole",
        "sub": "Spoke 계정"
      },
      {
        "name": "Artifact S3",
        "sub": "버킷 정책"
      },
      {
        "name": "KMS key",
        "sub": "키 정책"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 파이프라인 역할에 sts:AssumeRole 권한이 있어야 합니다"
      },
      {
        "active": [
          1
        ],
        "text": "2) Spoke 역할의 신뢰 정책이 Tooling 역할을 허용해야 합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "3) 버킷 정책이 역할에 읽기를 허용해야 합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "4) 키 정책이 kms:Decrypt를 허용해야 합니다. 넷 중 하나만 빠져도 배포는 실패합니다"
      }
    ]
  },
  "w5d3-1-dop-c02": {
    "nodes": [
      {
        "name": "DeployKorea",
        "sub": "ECS 태스크"
      },
      {
        "name": "Wait 300초",
        "sub": ""
      },
      {
        "name": "CheckKoreaAlarms",
        "sub": "Lambda"
      },
      {
        "name": "Choice",
        "sub": "alarmState == OK ?"
      },
      {
        "name": "DeployUS · DeployEU",
        "sub": "Parallel"
      },
      {
        "name": "RollbackKorea",
        "sub": "→ Fail"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "파이프라인의 StepFunctions 액션이 상태 머신을 실행하고 한국에 먼저 배포합니다"
      },
      {
        "active": [
          1
        ],
        "text": "300초 기다립니다"
      },
      {
        "active": [
          2
        ],
        "text": "Lambda가 알람 상태를 확인합니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "정상이면 US와 EU를 병렬로 배포합니다"
      },
      {
        "active": [
          3,
          5
        ],
        "text": "그 밖이면 한국을 롤백한 뒤 실패로 끝납니다"
      }
    ]
  },
  "w5d3-2-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "GitHub"
      },
      {
        "name": "Build · Test",
        "sub": "CodeBuild"
      },
      {
        "name": "스모크 테스트",
        "sub": "Lambda Invoke"
      },
      {
        "name": "멀티 리전 배포",
        "sub": "Step Functions · 서울 먼저 → 미국·유럽"
      },
      {
        "name": "수동 승인",
        "sub": "SNS 알림 → 사람"
      },
      {
        "name": "Deploy",
        "sub": "CodeDeploy"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1) Source: GitHub"
      },
      {
        "active": [
          1
        ],
        "text": "2~3) Build와 Test는 CodeBuild"
      },
      {
        "active": [
          2
        ],
        "text": "4) Lambda Invoke로 스모크 테스트"
      },
      {
        "active": [
          3
        ],
        "text": "5) Step Functions로 서울 먼저, 미국·유럽 동시 배포"
      },
      {
        "active": [
          4
        ],
        "text": "6) 수동 승인: SNS 알림으로 사람에게"
      },
      {
        "active": [
          5
        ],
        "text": "7) Deploy: CodeDeploy. 빌드 결과(IMAGE_TAG 등)는 변수로 다음 단계에 전달합니다"
      }
    ]
  },
  "w5d5-1-dop-c02": {
    "nodes": [
      {
        "name": "Pipeline Service Role",
        "sub": "sts:AssumeRole"
      },
      {
        "name": "Spoke DeployRole",
        "sub": "신뢰 정책"
      },
      {
        "name": "Artifact S3",
        "sub": "버킷 정책"
      },
      {
        "name": "KMS key",
        "sub": "키 정책"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1) 역할을 빌릴 권한"
      },
      {
        "active": [
          1
        ],
        "text": "2) 신뢰 정책이 Tooling 역할을 허용"
      },
      {
        "active": [
          2
        ],
        "text": "3) 버킷 정책이 읽기를 허용"
      },
      {
        "active": [
          3
        ],
        "text": "4) 키 정책이 kms:Decrypt를 허용. 하나라도 빠지면 실패합니다"
      }
    ]
  },
  "w6d1-1-dop-c02": {
    "nodes": [
      {
        "name": "노드·CI",
        "sub": "docker pull"
      },
      {
        "name": "ECR",
        "sub": "Pull Through Cache"
      },
      {
        "name": "Docker Hub",
        "sub": "원본"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 처음 pull 하면 ECR에 이미지가 없습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2) ECR이 Docker Hub에서 받아옵니다"
      },
      {
        "active": [
          1
        ],
        "text": "3) ECR에 저장하고 응답합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "4) 그다음부터는 ECR이 직접 응답하며 Docker Hub에 가지 않습니다. 원본 변경은 24시간에 한 번쯤 확인해 갱신합니다"
      }
    ]
  },
  "w6d2-2-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "GitHub push"
      },
      {
        "name": "Build",
        "sub": "CodeBuild: 이미지 → ECR"
      },
      {
        "name": "Test",
        "sub": "통합 테스트"
      },
      {
        "name": "Deploy-Staging",
        "sub": "ECS Rolling · imagedefinitions.json"
      },
      {
        "name": "Approve",
        "sub": "수동 승인"
      },
      {
        "name": "Deploy-Prod",
        "sub": "ECS Blue/Green · taskdef · appspec · imageDetail"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "1) GitHub push로 시작"
      },
      {
        "active": [
          1
        ],
        "text": "2) 이미지를 만들어 ECR에 push"
      },
      {
        "active": [
          2
        ],
        "text": "3) 통합 테스트"
      },
      {
        "active": [
          3
        ],
        "text": "4) 스테이징은 Rolling(imagedefinitions.json)"
      },
      {
        "active": [
          4
        ],
        "text": "5) 사람이 수동 승인"
      },
      {
        "active": [
          5
        ],
        "text": "6) 운영은 CodeDeploy Blue/Green(taskdef.json, appspec.yaml, imageDetail.json)"
      }
    ]
  },
  "w6d3-3-dop-c02": {
    "nodes": [
      {
        "name": "개발자",
        "sub": "코드 커밋"
      },
      {
        "name": "CodeBuild",
        "sub": "이미지 빌드·push"
      },
      {
        "name": "ECR",
        "sub": "태그: git SHA"
      },
      {
        "name": "Image Updater",
        "sub": "새 태그 감지"
      },
      {
        "name": "manifests 저장소",
        "sub": "태그 변경 커밋"
      },
      {
        "name": "Argo CD",
        "sub": "sync → Pod"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "커밋이 CodeBuild를 시작합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "이미지를 ECR에 push합니다. CI는 여기서 끝납니다"
      },
      {
        "active": [
          3,
          2
        ],
        "text": "① Image Updater가 ECR을 폴링해 새 태그를 찾습니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "② 매니페스트 저장소에 태그 변경을 커밋합니다"
      },
      {
        "active": [
          4,
          5
        ],
        "text": "③ Argo CD가 변경을 감지해 sync하고 Pod를 갱신합니다"
      }
    ]
  },
  "w6d5-1-dop-c02": {
    "nodes": [
      {
        "name": "코드 변경",
        "sub": "git push"
      },
      {
        "name": "CodeBuild",
        "sub": "빌드 + 이미지"
      },
      {
        "name": "ECR",
        "sub": "저장·스캔·수명 주기"
      },
      {
        "name": "배포 대상",
        "sub": "ECS Rolling · ECS B/G · EKS GitOps · App Runner"
      },
      {
        "name": "관찰",
        "sub": "Container Insights · Prometheus"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "코드 변경이 CodeBuild를 시작합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "이미지를 ECR에 저장하고 스캔합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "요구에 따라 ECS Rolling, ECS Blue/Green, EKS GitOps, App Runner 중 하나에 배포합니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "Auto Scaling(Capacity Provider·HPA·Karpenter)과 관찰로 이어집니다"
      }
    ]
  },
  "w7d1-1-dop-c02": {
    "nodes": [
      {
        "name": "SAM 템플릿",
        "sub": "AWS::Serverless::Function"
      },
      {
        "name": "Transform 매크로",
        "sub": "템플릿을 다시 써 줌"
      },
      {
        "name": "CloudFormation 리소스",
        "sub": "Function · IAM Role · Permission · API · Deployment · Stage"
      },
      {
        "name": "스택",
        "sub": "sam build → sam deploy"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "짧은 선언 한 덩어리를 씁니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "Transform 매크로가 CloudFormation 엔진보다 먼저 템플릿을 다시 씁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "진짜 CloudFormation 리소스 6~8개로 펼쳐집니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "sam build로 빌드하고 sam deploy가 코드를 S3에 올려 배포합니다. 결국 평범한 스택이라 롤백·Drift 감지·Change Set이 그대로 됩니다"
      }
    ]
  },
  "w7d1-2-dop-c02": {
    "nodes": [
      {
        "name": "SAM 함수",
        "sub": "AutoPublishAlias: live · DeploymentPreference"
      },
      {
        "name": "Lambda 버전",
        "sub": "V6 이전 · V7 새 버전"
      },
      {
        "name": "CodeDeploy",
        "sub": "Application + DeploymentGroup"
      },
      {
        "name": "CloudWatch 알람",
        "sub": "울리면 V6로 롤백"
      },
      {
        "name": "Alias live",
        "sub": "90% / 10%"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "AutoPublishAlias와 DeploymentPreference(Type, Alarms, Hooks)를 적습니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "코드가 바뀌면 sam deploy 때 새 버전 V7이 게시됩니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "CodeDeploy Application과 DeploymentGroup이 만들어집니다"
      },
      {
        "active": [
          2,
          4,
          1
        ],
        "text": "PreTraffic hook 뒤 Canary(조금만 → 대기 → 전부) 또는 Linear(같은 폭 계단)로 live를 옮깁니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "알람이 울리면 V6로 롤백합니다"
      }
    ]
  },
  "w7d2-1-dop-c02": {
    "nodes": [
      {
        "name": "CDK 코드",
        "sub": "TS · Python · Java"
      },
      {
        "name": "Construct Tree",
        "sub": "메모리 속 객체 나무"
      },
      {
        "name": "CFN 템플릿",
        "sub": "cdk.out/"
      },
      {
        "name": "CloudFormation 스택",
        "sub": "실제 AWS 리소스"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "코드를 실행하면 메모리에 Construct Tree가 만들어집니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "cdk synth가 나무를 훑어 템플릿으로 받아 적습니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "cdk deploy가 스택을 배포합니다. CloudFormation이 받는 것은 늘 같은 템플릿입니다"
      }
    ]
  },
  "w7d3-1-dop-c02": {
    "nodes": [
      {
        "name": "PreTraffic Hook",
        "sub": ""
      },
      {
        "name": "V6 90 / V7 10",
        "sub": "조금만 보내기"
      },
      {
        "name": "알람 감시",
        "sub": "대기 시간 동안"
      },
      {
        "name": "V7 100",
        "sub": "모두 보내기"
      },
      {
        "name": "PostTraffic Hook",
        "sub": ""
      },
      {
        "name": "V6 100",
        "sub": "롤백"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "① PreTraffic Hook이 새 버전을 시험합니다. 실패하면 중단하고 V6를 유지합니다"
      },
      {
        "active": [
          1
        ],
        "text": "③ V6 90 / V7 10으로 조금만 보냅니다"
      },
      {
        "active": [
          2
        ],
        "text": "대기 시간 동안 알람을 감시합니다"
      },
      {
        "active": [
          3
        ],
        "text": "④ 문제없으면 V7 100%로 옮깁니다"
      },
      {
        "active": [
          4
        ],
        "text": "⑤ PostTraffic Hook을 실행합니다"
      },
      {
        "active": [
          5
        ],
        "text": "알람이 울리거나 PostTraffic이 실패하면 V6 100%로 롤백합니다. 옮기기도 되돌리기도 update-alias로 가중치만 바꿉니다"
      }
    ]
  },
  "w7d4-1-dop-c02": {
    "nodes": [
      {
        "name": "Step Functions",
        "sub": ""
      },
      {
        "name": "SNS · Lambda · Slack",
        "sub": "메시지 + 토큰"
      },
      {
        "name": "담당자",
        "sub": "승인"
      },
      {
        "name": "SendTaskSuccess",
        "sub": "token"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 메시지와 토큰을 게시하고 여기서 멈춰 응답을 기다립니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2~3) 승인 요청을 보내고 토큰을 사람에게 전달합니다"
      },
      {
        "active": [
          2
        ],
        "text": "4) 담당자가 승인을 클릭합니다"
      },
      {
        "active": [
          2,
          3,
          0
        ],
        "text": "5) SendTaskSuccess(token)으로 실행을 깨웁니다. 토큰은 어느 실행을 깨울지 알려 주는 대기표입니다"
      }
    ]
  },
  "w7d4-2-dop-c02": {
    "nodes": [
      {
        "name": "첫 실행",
        "sub": "실패"
      },
      {
        "name": "재시도 1",
        "sub": "2s 대기"
      },
      {
        "name": "재시도 2",
        "sub": "4s 대기"
      },
      {
        "name": "재시도 3",
        "sub": "8s 대기"
      },
      {
        "name": "Catch",
        "sub": "ErrorEquals → 대체 상태"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "실패하면 처음 맞는 Retry 정책이 간격과 횟수를 정합니다(예: IntervalSeconds 2, BackoffRate 2.0, MaxAttempts 3)"
      },
      {
        "active": [
          1,
          2,
          3
        ],
        "text": "간격이 곱절씩 늘어납니다. jitter를 넣으면 재시도가 몰리지 않습니다"
      },
      {
        "active": [
          4
        ],
        "text": "횟수가 소진되거나 맞는 Retry가 없으면 바로 Catch가 대체 상태로 보냅니다. 맞는 Catch도 없으면 실행 전체가 실패합니다"
      }
    ]
  },
  "w7d4-3-dop-c02": {
    "nodes": [
      {
        "name": "us-east-1",
        "sub": "배포 · Wait 1800 · 알람 확인"
      },
      {
        "name": "eu-west-1",
        "sub": "배포 · Wait 1800 · 알람 확인"
      },
      {
        "name": "Success",
        "sub": ""
      },
      {
        "name": "eu-west-1 롤백",
        "sub": "이전 리비전 재배포"
      },
      {
        "name": "us-east-1 롤백",
        "sub": "이전 리비전 재배포"
      },
      {
        "name": "Fail",
        "sub": "DeploymentFailed"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "먼저 us-east-1에 배포하고 1800초 기다려 알람을 확인합니다"
      },
      {
        "active": [
          1
        ],
        "text": "알람이 없으면 eu-west-1도 같은 순서로 진행합니다"
      },
      {
        "active": [
          2
        ],
        "text": "둘 다 알람이 없으면 성공입니다"
      },
      {
        "active": [
          3,
          4,
          5
        ],
        "text": "eu-west-1에서 알람이면 eu-west-1, us-east-1 순으로 역순 롤백 뒤 실패로 끝납니다. us-east-1에서 알람이면 eu-west-1은 배포하지 않습니다"
      }
    ]
  },
  "w7d5-1-dop-c02": {
    "nodes": [
      {
        "name": "Git",
        "sub": "소스 푸시"
      },
      {
        "name": "CodePipeline",
        "sub": "전체 지휘"
      },
      {
        "name": "CodeBuild",
        "sub": "sam build"
      },
      {
        "name": "CloudFormation",
        "sub": "V7 게시"
      },
      {
        "name": "CodeDeploy",
        "sub": "live: V6 90 / V7 10, 5분"
      },
      {
        "name": "CloudWatch 알람",
        "sub": "정상 → V7 100% / 알람 → V6"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Git push가 CodePipeline을 시작합니다"
      },
      {
        "active": [
          2
        ],
        "text": "CodeBuild가 sam build를 합니다"
      },
      {
        "active": [
          3
        ],
        "text": "CloudFormation이 배포하며 새 버전 V7이 게시됩니다"
      },
      {
        "active": [
          4
        ],
        "text": "CodeDeploy가 live를 V6 90 / V7 10으로 두고 5분 지켜봅니다"
      },
      {
        "active": [
          5
        ],
        "text": "정상이면 V7 100%, 알람이면 V6로 롤백합니다. 흐름이 복잡해지면 Step Functions에 맡깁니다"
      }
    ]
  },
  "w8d1-2-dop-c02": {
    "nodes": [
      {
        "name": "네트워크 스택",
        "sub": "Outputs: VpcId → prod-network-VpcId"
      },
      {
        "name": "앱 스택",
        "sub": "!ImportValue"
      },
      {
        "name": "잠금",
        "sub": "Export 변경·스택 삭제 불가"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "앱 스택이 ImportValue로 가져가는 순간 Export가 잠깁니다"
      },
      {
        "active": [
          2
        ],
        "text": "Export 이름·값은 바꿀 수 없고 네트워크 스택도 지울 수 없습니다"
      },
      {
        "active": [
          1
        ],
        "text": "값을 바꾸려면 1) 앱 스택에서 ImportValue 제거"
      },
      {
        "active": [
          0
        ],
        "text": "2) 네트워크 스택 업데이트"
      },
      {
        "active": [
          1
        ],
        "text": "3) 앱 스택에 ImportValue 다시 추가. 먼저 list-imports로 누가 쓰는지 확인합니다"
      }
    ]
  },
  "w8d2-2-dop-c02": {
    "nodes": [
      {
        "name": "리전 A",
        "sub": "실패 3 ≤ 5 → 완료"
      },
      {
        "name": "리전 B",
        "sub": "6번째 실패 → 초과"
      },
      {
        "name": "리전 C·D …",
        "sub": "아예 시도하지 않음"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "SEQUENTIAL, FailureToleranceCount=5: 리전 A는 실패 3개로 허용치 안에서 끝납니다"
      },
      {
        "active": [
          1
        ],
        "text": "리전 B에서 6번째 실패가 나면 허용치를 넘깁니다. 이미 시작한 것은 끝까지 갑니다"
      },
      {
        "active": [
          2
        ],
        "text": "이후 리전은 시도하지 않고 작업이 멈춥니다. 허용치는 리전마다 새로 세며 중단은 롤백이 아닙니다"
      }
    ]
  },
  "w8d3-1-dop-c02": {
    "nodes": [
      {
        "name": "CloudFormation",
        "sub": ""
      },
      {
        "name": "Custom Resource Lambda",
        "sub": ""
      },
      {
        "name": "ResponseURL",
        "sub": "사전 서명된 S3 주소"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) Create/Update/Delete 이벤트와 ResponseURL을 담아 호출합니다. return 값은 아무도 읽지 않습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2) Lambda가 SUCCESS 또는 FAILED를 ResponseURL에 PUT합니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "3) CloudFormation이 그 답장을 확인합니다. PUT이 안 오면 스택은 IN_PROGRESS에 묶이므로(기본 1시간) 예외에도 꼭 응답합니다"
      }
    ]
  },
  "w8d3-2-dop-c02": {
    "nodes": [
      {
        "name": "CloudFormation",
        "sub": ""
      },
      {
        "name": "Lambda",
        "sub": ""
      },
      {
        "name": "외부 자원",
        "sub": "slack-CH001 / slack-CH002"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "Create에서 받은 ID(slack-CH001)를 CloudFormation이 기록합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "Update에서 같은 ID를 돌려주면 갱신으로 봅니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "다른 ID(slack-CH002)를 돌려주면 교체로 봅니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "그 뒤 옛 ID(slack-CH001)로 Delete를 호출해 옛 자원을 지웁니다"
      }
    ]
  },
  "w8d3-3-dop-c02": {
    "nodes": [
      {
        "name": "템플릿 커밋",
        "sub": ""
      },
      {
        "name": "CreateChangeSet",
        "sub": "미리보기, 아직 아무것도 안 바뀜"
      },
      {
        "name": "수동 승인",
        "sub": "사람이 검토"
      },
      {
        "name": "ExecuteChangeSet",
        "sub": "스택에 적용"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "템플릿을 커밋하면 Change Set이 만들어집니다. Add·Modify·Remove 목록이 나옵니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "사람이 미리보기를 검토합니다. Replacement: True는 새로 만들어 갈아 끼우므로 다운타임·데이터 손실 위험 신호입니다"
      },
      {
        "active": [
          3
        ],
        "text": "승인하면 ExecuteChangeSet으로 적용합니다"
      }
    ]
  },
  "w8d4-2-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "GitHub / CodeCommit"
      },
      {
        "name": "Build",
        "sub": "cdk synth"
      },
      {
        "name": "UpdatePipeline",
        "sub": "파이프라인이 자기를 고침"
      },
      {
        "name": "PublishAssets",
        "sub": "S3 · ECR"
      },
      {
        "name": "Dev",
        "sub": "DEV 계정"
      },
      {
        "name": "수동 승인",
        "sub": "Prod 앞에서 멈춤"
      },
      {
        "name": "Prod · SmokeTest",
        "sub": "PRD 계정, 정상 응답 확인"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "소스를 받아 cdk synth로 빌드합니다"
      },
      {
        "active": [
          2
        ],
        "text": "정의가 바뀌었으면 파이프라인이 먼저 자기를 고칩니다"
      },
      {
        "active": [
          3
        ],
        "text": "에셋을 S3·ECR에 발행합니다"
      },
      {
        "active": [
          4
        ],
        "text": "Dev 계정에 배포합니다"
      },
      {
        "active": [
          5
        ],
        "text": "Prod 앞에서 사람 승인을 기다립니다"
      },
      {
        "active": [
          6
        ],
        "text": "Prod에 배포하고 SmokeTest로 확인합니다. 코드에 Stage를 추가해 푸시하면 파이프라인 모양이 스스로 바뀝니다"
      }
    ]
  },
  "w9d1-2-dop-c02": {
    "nodes": [
      {
        "name": "Patch Baseline",
        "sub": "무엇을: 분류·심각도·ApproveAfterDays"
      },
      {
        "name": "Patch Group 태그",
        "sub": "누구에게"
      },
      {
        "name": "Maintenance Window",
        "sub": "언제: cron·duration·cutoff"
      },
      {
        "name": "Run Command",
        "sub": "AWS-RunPatchBaseline"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Baseline이 어떤 패치를 승인할지 정합니다"
      },
      {
        "active": [
          1
        ],
        "text": "Patch Group 태그가 인스턴스와 기준을 연결합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Maintenance Window가 실행 시각을 정합니다. cutoff 이후에는 새 작업을 시작하지 않습니다"
      },
      {
        "active": [
          3
        ],
        "text": "Scan은 확인만, Install은 설치와 필요 시 재부팅을 합니다. max-concurrency·max-errors로 번지는 범위를 제한합니다"
      }
    ]
  },
  "w9d2-1-dop-c02": {
    "nodes": [
      {
        "name": "Association",
        "sub": "Document · Targets(태그) · Schedule"
      },
      {
        "name": "인스턴스",
        "sub": "정상 / 누가 지움"
      },
      {
        "name": "새 인스턴스",
        "sub": "태그가 맞으면 적용"
      },
      {
        "name": "Compliance",
        "sub": "준수/위반 보고"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Association이 문서, 대상, 스케줄을 묶어 인스턴스에 적용합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "주기마다 다시 적용해 누가 지운 상태(drift)를 되돌립니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "태그가 맞는 새 인스턴스에도 적용됩니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "결과를 Compliance에 보고합니다"
      }
    ]
  },
  "w9d2-2-dop-c02": {
    "nodes": [
      {
        "name": "계정 A · 계정 B · 리전 C",
        "sub": "관리 노드의 Inventory"
      },
      {
        "name": "Resource Data Sync",
        "sub": "계속 복사하는 컨베이어"
      },
      {
        "name": "S3 버킷",
        "sub": "JSON 적재"
      },
      {
        "name": "Athena",
        "sub": "SQL 질의"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "리전별로 인벤토리가 쌓입니다(Association이 수집)"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "Resource Data Sync가 중앙으로 계속 복사합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "S3 버킷에 JSON 객체로 적재됩니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "Athena가 SQL로 조회해 조직 전체 인벤토리 데이터 레이크가 됩니다"
      }
    ]
  },
  "w9d3-1-dop-c02": {
    "nodes": [
      {
        "name": "Application",
        "sub": "checkout-api"
      },
      {
        "name": "Environment",
        "sub": "dev · staging · prod (알람 → 자동 롤백)"
      },
      {
        "name": "Configuration Profile",
        "sub": "Validator · Feature Flags/Freeform"
      },
      {
        "name": "Deployment Strategy",
        "sub": "얼마나 빨리"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Application 아래에 Environment와 Configuration Profile을 둡니다"
      },
      {
        "active": [
          1
        ],
        "text": "Environment에는 CloudWatch 알람 모니터가 붙어 알람이 울리면 자동 롤백합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Profile에는 Validator가 붙어 잘못된 값을 차단합니다. 저장소는 Hosted·SSM·S3·Secrets Manager입니다"
      },
      {
        "active": [
          0,
          1,
          2,
          3
        ],
        "text": "배포는 버전 + Environment + Strategy의 조합입니다"
      }
    ]
  },
  "w9d3-2-dop-c02": {
    "nodes": [
      {
        "name": "함수 코드",
        "sub": ""
      },
      {
        "name": "AppConfig Extension",
        "sub": "레이어, 로컬 캐시"
      },
      {
        "name": "AWS AppConfig",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "1) 함수가 localhost:2772를 호출해 캐시된 설정을 즉시 받습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "2) Extension은 캐시에 없거나 폴링 간격이 지났을 때만 AppConfig를 호출합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "그래서 API 호출·지연·throttle이 줄어듭니다"
      }
    ]
  },
  "w9d4-1-dop-c02": {
    "nodes": [
      {
        "name": "v1",
        "sub": "AWSCURRENT"
      },
      {
        "name": "v2",
        "sub": "새 버전"
      },
      {
        "name": "앱",
        "sub": "늘 AWSCURRENT를 읽음"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          2
        ],
        "text": "앱은 v1을 읽습니다"
      },
      {
        "active": [
          1
        ],
        "text": "1) createSecret: 새 비밀번호를 v2에 저장, AWSPENDING"
      },
      {
        "active": [
          1
        ],
        "text": "2) setSecret: DB 비밀번호 변경"
      },
      {
        "active": [
          1
        ],
        "text": "3) testSecret: 새 값으로 접속 시험"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "4) finishSecret: 이름표가 한 번에(원자적으로) 옮겨져 v2가 AWSCURRENT, v1이 AWSPREVIOUS가 됩니다"
      }
    ]
  },
  "w10d1-2-dop-c02": {
    "nodes": [
      {
        "name": "High5xx",
        "sub": "ALARM"
      },
      {
        "name": "HighLatency",
        "sub": "ALARM"
      },
      {
        "name": "LowThroughput",
        "sub": "OK"
      },
      {
        "name": "AppDegraded",
        "sub": "Composite alarm"
      },
      {
        "name": "SNS",
        "sub": "당직자 1통"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "자식 알람은 신호만 냅니다. High5xx AND (HighLatency OR LowThroughput)"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "OR: HighLatency가 ALARM이라 참"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "AND: High5xx도 ALARM이라 Composite가 참"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "알림은 Composite만 보냅니다. 장애 한 건에 페이지 한 통이라 알람 소음이 줄어듭니다"
      }
    ]
  },
  "w10d2-2-dop-c02": {
    "nodes": [
      {
        "name": "로그 그룹 nginx-access",
        "sub": "200 · 502 · 200 · 500 · 304"
      },
      {
        "name": "Metric Filter",
        "sub": "status_code=5*"
      },
      {
        "name": "메트릭 5xxErrors",
        "sub": "+1"
      },
      {
        "name": "알람",
        "sub": "임계값"
      },
      {
        "name": "SNS",
        "sub": "알림"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "로그 줄이 쌓입니다"
      },
      {
        "active": [
          1
        ],
        "text": "5xx 줄만 통과시킵니다(502, 500)"
      },
      {
        "active": [
          2
        ],
        "text": "맞는 줄마다 메트릭을 1씩 올립니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "임계값을 넘으면 알람이 SNS로 알립니다. 새로 짜는 코드면 EMF, 형식을 못 바꾸는 남의 로그(NGINX 등)면 Metric Filter"
      }
    ]
  },
  "w10d3-1-dop-c02": {
    "nodes": [
      {
        "name": "앱의 stdout",
        "sub": "EMF JSON 한 줄"
      },
      {
        "name": "CloudWatch Logs",
        "sub": "원본 줄 보관"
      },
      {
        "name": "자동 추출",
        "sub": "PutMetricData 호출 없음"
      },
      {
        "name": "CloudWatch Metric",
        "sub": "그래프·알람"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "앱이 EMF JSON 한 줄을 stdout에 씁니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "CloudWatch Logs가 받아 원본을 로그로 보관합니다. Logs Insights로 검색합니다"
      },
      {
        "active": [
          1,
          2,
          3
        ],
        "text": "별도 API 호출 없이 메트릭으로 자동 추출됩니다"
      },
      {
        "active": [
          3,
          1
        ],
        "text": "로그와 메트릭이 같은 시각표라 튄 지점에서 원본 로그로 바로 추적합니다"
      }
    ]
  },
  "w10d5-1-dop-c02": {
    "nodes": [
      {
        "name": "T+30s 탐지",
        "sub": "Synthetics Canary · 메트릭 알람"
      },
      {
        "name": "T+1m 통지",
        "sub": "Composite Alarm → SNS → 당직자"
      },
      {
        "name": "T+3m 진단",
        "sub": "Logs Insights → X-Ray"
      },
      {
        "name": "T+8m 복구",
        "sub": "용량 조치"
      },
      {
        "name": "T+1d 예방",
        "sub": "회고 · 알람 보강"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "탐지: Canary나 메트릭 알람이 먼저 잡습니다(MTTD)"
      },
      {
        "active": [
          1
        ],
        "text": "통지: Composite Alarm이 SNS로 당직자에게(MTTA)"
      },
      {
        "active": [
          2
        ],
        "text": "진단: Logs Insights로 원인 구간을 찾고 X-Ray로 추적합니다"
      },
      {
        "active": [
          3
        ],
        "text": "복구: 용량 조치로 정상화합니다(MTTR)"
      },
      {
        "active": [
          4
        ],
        "text": "예방: 회고와 알람 보강으로 다음 장애에 대비합니다"
      }
    ]
  },
  "w11d1-1-dop-c02": {
    "nodes": [
      {
        "name": "서비스 A",
        "sub": "Segment A + Subsegment(DB 조회 등)"
      },
      {
        "name": "헤더",
        "sub": "X-Amzn-Trace-Id: Root=…; Parent=…; Sampled=1"
      },
      {
        "name": "서비스 B",
        "sub": "Segment B (부모 = Segment A)"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Trace 하나는 요청 하나의 전체 여정이며 같은 Trace ID를 씁니다. 서비스 A 안에서 Segment가 만들어지고 내부 작업은 Subsegment가 됩니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "프로세스 경계를 넘을 때 Trace ID와 부모 ID를 헤더에 실어 넘깁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "서비스 B가 같은 Trace ID로 자기 Segment를 만들고 부모를 Segment A로 기록합니다"
      }
    ]
  },
  "w11d1-2-dop-c02": {
    "nodes": [
      {
        "name": "애플리케이션 + SDK",
        "sub": ""
      },
      {
        "name": "X-Ray Daemon",
        "sub": "모으기·재시도"
      },
      {
        "name": "X-Ray",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "① SDK가 segment를 UDP로 로컬 Daemon에 던지고 기다리지 않습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "② Daemon이 묶어서 X-Ray로 전송합니다"
      },
      {
        "active": [
          1
        ],
        "text": "Daemon은 ECS 사이드카, EC2 systemd, EKS DaemonSet으로 둡니다. Lambda는 자동 통합이라 필요 없습니다"
      }
    ]
  },
  "w11d2-1-dop-c02": {
    "nodes": [
      {
        "name": "요청(1초)",
        "sub": ""
      },
      {
        "name": "Reservoir",
        "sub": "할당량까지 100% 수집"
      },
      {
        "name": "FixedRate",
        "sub": "초과분은 비율만큼"
      },
      {
        "name": "버림",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "매 초 reservoir 크기까지 들어온 요청은 모두 수집합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "넘친 요청은 FixedRate 비율로만 수집합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "나머지는 버립니다. 요청이 적어도 최소량은 남고, 폭주해도 비용이 크게 늘지 않습니다"
      }
    ]
  },
  "w11d3-1-dop-c02": {
    "nodes": [
      {
        "name": "Receivers",
        "sub": "OTLP · Prometheus · Zipkin"
      },
      {
        "name": "Processors",
        "sub": "batch · filter · tail_sampling"
      },
      {
        "name": "Exporters",
        "sub": "X-Ray · CloudWatch EMF · Jaeger · Tempo"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "① 여러 형식의 신호를 Receiver가 받습니다"
      },
      {
        "active": [
          1
        ],
        "text": "② Processor가 묶고(batch), 버리고(filter), 결과를 보고 고릅니다(tail_sampling)"
      },
      {
        "active": [
          2
        ],
        "text": "③ Exporter가 여러 백엔드로 같은 데이터를 동시에 보냅니다. 도구를 옮기는 중에 유용합니다"
      }
    ]
  },
  "w11d4-1-dop-c02": {
    "nodes": [
      {
        "name": "앱 로그",
        "sub": ""
      },
      {
        "name": "CloudWatch Logs",
        "sub": ""
      },
      {
        "name": "구독 필터",
        "sub": "실시간 전달"
      },
      {
        "name": "Firehose",
        "sub": "모으기·묶기·재시도"
      },
      {
        "name": "OpenSearch",
        "sub": "역인덱스: 단어 → 문서"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "앱 로그가 CloudWatch Logs에 쌓입니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "구독 필터가 실시간으로 전달합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "Firehose가 모으고 묶어 재시도하며 적재합니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "OpenSearch가 역인덱스로 error·timeout 같은 단어를 문서에 연결합니다. Fluent Bit로 직접 보낼 수도 있지만 관리할 것이 더 많습니다"
      }
    ]
  },
  "w12d1-2-dop-c02": {
    "nodes": [
      {
        "name": "Source",
        "sub": "SQS · Kinesis · DynamoDB Streams · MSK · MQ"
      },
      {
        "name": "Filter",
        "sub": "안 맞으면 버림(선택)"
      },
      {
        "name": "Enrichment",
        "sub": "Lambda · Step Functions · API (선택)"
      },
      {
        "name": "Target",
        "sub": "EventBridge 표준 대상"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Pipes가 Source에서 폴링해 가져옵니다"
      },
      {
        "active": [
          1
        ],
        "text": "Filter가 안 맞는 이벤트를 버려 뒤 단계 비용을 아낍니다"
      },
      {
        "active": [
          2
        ],
        "text": "Enrichment가 정보를 덧붙입니다"
      },
      {
        "active": [
          3
        ],
        "text": "Target으로 보냅니다. 폴링·배치·에러 처리는 Pipes가 대신 해 줍니다"
      }
    ]
  },
  "w12d1-3-dop-c02": {
    "nodes": [
      {
        "name": "이벤트",
        "sub": ""
      },
      {
        "name": "Rule",
        "sub": ""
      },
      {
        "name": "Target",
        "sub": ""
      },
      {
        "name": "DLQ (SQS)",
        "sub": "버리지 않고 보관"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "이벤트가 Rule을 거쳐 전달됩니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Target이 응답하지 않으면 지수 백오프로 재시도합니다(예: 최대 185회, 이벤트 수명 86400초)"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "한도를 넘으면 DLQ로 보냅니다"
      },
      {
        "active": [
          2
        ],
        "text": "전달은 최소 1회(at-least-once)라 같은 이벤트가 두 번 올 수 있으니 소비자는 이벤트 ID로 멱등하게 처리합니다"
      }
    ]
  },
  "w12d2-1-dop-c02": {
    "nodes": [
      {
        "name": "GuardDuty",
        "sub": "위협 발견"
      },
      {
        "name": "EventBridge",
        "sub": "severity ≥ 7"
      },
      {
        "name": "SSM Automation",
        "sub": "절차서 실행"
      },
      {
        "name": "격리 · 증거 보존 · 알림",
        "sub": "자동, 되돌릴 수 있음"
      },
      {
        "name": "사람 승인 → 종료",
        "sub": "aws:approve, 되돌릴 수 없음"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "GuardDuty 고위험 탐지가 EventBridge 규칙을 거칩니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "규칙이 SSM Automation을 시작합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "① 격리(sg-quarantine) ② 증거 보존(aws:createImage) ③ 알림(Slack·Jira)은 바로 자동 실행합니다"
      },
      {
        "active": [
          2,
          4
        ],
        "text": "④ 사람 승인 뒤에 ⑤ 종료합니다. 되돌릴 수 없는 일은 사람 게이트를 둡니다"
      }
    ]
  },
  "w12d3-2-dop-c02": {
    "nodes": [
      {
        "name": "Closed",
        "sub": "정상 호출 통과"
      },
      {
        "name": "Open",
        "sub": "즉시 실패"
      },
      {
        "name": "Half-Open",
        "sub": "시험 호출 1개"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Closed: 정상 호출을 통과시킵니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "실패율이 임계를 넘으면 Open으로 갑니다"
      },
      {
        "active": [
          1
        ],
        "text": "Open: 호출을 즉시 실패시켜 연쇄 장애를 막습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "타임아웃이 지나면 Half-Open으로 갑니다"
      },
      {
        "active": [
          2,
          0
        ],
        "text": "시험 호출이 성공하면 Closed로, 실패하면 다시 Open으로 갑니다"
      }
    ]
  },
  "w12d4-1-dop-c02": {
    "nodes": [
      {
        "name": "알림 소스",
        "sub": "CloudWatch Alarm · EventBridge · CodeStar"
      },
      {
        "name": "SNS 토픽",
        "sub": ""
      },
      {
        "name": "AWS Chatbot",
        "sub": "Slack · Teams"
      },
      {
        "name": "IAM Role + Guardrail",
        "sub": "둘 다 허락한 것만(교집합)"
      },
      {
        "name": "AWS API",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "알림 소스가 SNS 토픽에 발행합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Chatbot이 Slack·Teams 채널로 알림을 보냅니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "채널에서 사람이 친 명령은 IAM Role과 Guardrail을 거칩니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "둘 다 허용한 것(교집합)만 AWS API로 실행됩니다"
      }
    ]
  },
  "w12d4-2-dop-c02": {
    "nodes": [
      {
        "name": "CloudWatch Alarm",
        "sub": "Critical"
      },
      {
        "name": "EventBridge",
        "sub": ""
      },
      {
        "name": "Response Plan",
        "sub": "인시던트 오픈"
      },
      {
        "name": "당직 호출 · 채널 · 런북 · Timeline",
        "sub": ""
      },
      {
        "name": "Escalation Plan",
        "sub": "응답 없으면 다음 그룹"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Critical 알람이 EventBridge로 갑니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Response Plan이 인시던트를 엽니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "on-call 호출(SMS·Voice·Email), 인시던트 채널, SSM Automation 런북, 자동 Timeline이 시작됩니다"
      },
      {
        "active": [
          4
        ],
        "text": "N분 안에 응답이 없으면 Escalation Plan이 다음 그룹을 부릅니다"
      }
    ]
  },
  "w12d5-1-dop-c02": {
    "nodes": [
      {
        "name": "1 탐지",
        "sub": "CloudWatch Alarm · GuardDuty · StatusCheck · Synthetics"
      },
      {
        "name": "2 라우팅",
        "sub": "EventBridge 패턴 매칭"
      },
      {
        "name": "3 대응",
        "sub": "Lambda · SSM Automation · Step Functions · 당직 호출"
      },
      {
        "name": "4 알림",
        "sub": "Chatbot → Slack · PagerDuty"
      },
      {
        "name": "5 학습",
        "sub": "비난 없는 회고 · Game Day(FIS)"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "탐지"
      },
      {
        "active": [
          1
        ],
        "text": "라우팅: 이벤트 패턴으로 분기"
      },
      {
        "active": [
          2
        ],
        "text": "대응 네 갈래: 단순 복구는 Lambda, 표준 절차는 SSM Automation, 복잡한 복구는 Step Functions, 심각한 사고는 당직 호출"
      },
      {
        "active": [
          3
        ],
        "text": "알림"
      },
      {
        "active": [
          4,
          0
        ],
        "text": "배운 것을 자동 대응에 추가하고 다시 탐지로 돌아갑니다"
      }
    ]
  },
  "w13d1-2-dop-c02": {
    "nodes": [
      {
        "name": "앱 서버 · Lambda · 컨테이너",
        "sub": ""
      },
      {
        "name": "RDS Proxy",
        "sub": "연결 풀"
      },
      {
        "name": "옛 Primary",
        "sub": "장애 · AZ a"
      },
      {
        "name": "새 Primary",
        "sub": "승격 · AZ b"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "클라이언트는 RDS Proxy에 붙고, Proxy가 연결 풀을 통해 Primary로 보냅니다"
      },
      {
        "active": [
          2
        ],
        "text": "Primary가 고장 납니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "Proxy가 연결 풀을 새 Primary로 돌립니다(경로 전환)"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "앱의 연결은 그대로이며, 수백 개가 한꺼번에 다시 접속하는 폭주를 막습니다"
      }
    ]
  },
  "w13d2-1-dop-c02": {
    "nodes": [
      {
        "name": "클라이언트",
        "sub": "api.example.com?"
      },
      {
        "name": "Route 53 failover",
        "sub": ""
      },
      {
        "name": "Primary",
        "sub": "Region A"
      },
      {
        "name": "Secondary",
        "sub": "Region B"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "평소: Primary 헬스 체크가 정상이라 Primary 주소를 답합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Primary 헬스 체크가 실패합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "Route 53이 Secondary(Region B) 주소를 답합니다"
      },
      {
        "active": [
          0
        ],
        "text": "DNS 응답은 TTL 동안 캐시되므로 전환이 즉시는 아닙니다"
      }
    ]
  },
  "w13d3-1-dop-c02": {
    "nodes": [
      {
        "name": "마지막 백업·복제",
        "sub": ""
      },
      {
        "name": "장애 발생",
        "sub": ""
      },
      {
        "name": "복구 완료",
        "sub": ""
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "RPO: 마지막 백업·복제부터 장애까지, 잃어도 되는 데이터 범위입니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "RTO: 장애부터 복구 완료까지, 멈춰도 되는 시간입니다"
      },
      {
        "active": [
          0
        ],
        "text": "RPO를 줄이려면 더 자주·실시간으로 복제합니다"
      },
      {
        "active": [
          2
        ],
        "text": "RTO를 줄이려면 대기 인프라를 미리 더 띄웁니다"
      }
    ]
  },
  "w13d4-1-dop-c02": {
    "nodes": [
      {
        "name": "실험 템플릿",
        "sub": "Targets · Actions"
      },
      {
        "name": "대상 리소스",
        "sub": "EC2 · ECS · RDS …"
      },
      {
        "name": "장애 주입",
        "sub": "중지 · CPU 부하 · 페일오버 · 네트워크"
      },
      {
        "name": "Stop Condition",
        "sub": "CloudWatch Alarm"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Targets가 태그로 어디에(ALL·COUNT·PERCENT) 줄지 고릅니다"
      },
      {
        "active": [
          0,
          2,
          1
        ],
        "text": "Actions가 무엇을 주입할지 정합니다"
      },
      {
        "active": [
          3
        ],
        "text": "지표가 나빠지면(예: P99 지연) 알람이 울립니다"
      },
      {
        "active": [
          3,
          0
        ],
        "text": "Stop Condition이 실험을 즉시 중단합니다"
      }
    ]
  },
  "w13d5-1-dop-c02": {
    "nodes": [
      {
        "name": "1. AZ 장애",
        "sub": "RDS Multi-AZ · Aurora · RDS Proxy · ElastiCache"
      },
      {
        "name": "2. 리전 장애",
        "sub": "Route 53 · Global Accelerator · Aurora Global · DynamoDB Global Tables · KMS MRK"
      },
      {
        "name": "3. DR 복구",
        "sub": "Backup & Restore · Pilot Light · Warm Standby · Multi-Site · AWS Backup"
      },
      {
        "name": "4. 검증",
        "sub": "Resilience Hub · FIS · Stop Conditions · Game Day"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "AZ 하나가 고장 나면 Multi-AZ와 Proxy가 견딥니다"
      },
      {
        "active": [
          1
        ],
        "text": "리전이 고장 나면 DNS·글로벌 복제로 우회합니다"
      },
      {
        "active": [
          2
        ],
        "text": "DR 전략으로 되살립니다"
      },
      {
        "active": [
          3
        ],
        "text": "정말 되는지 Resilience Hub와 FIS로 증명합니다"
      }
    ]
  },
  "w14d1-1-dop-c02": {
    "nodes": [
      {
        "name": "데이터 소스",
        "sub": "CloudTrail · S3 데이터 · VPC Flow · DNS · EKS 감사 · RDS 로그인 · Lambda · EBS 멀웨어 · Runtime"
      },
      {
        "name": "GuardDuty",
        "sub": "ML·위협 정보로 분석"
      },
      {
        "name": "Finding",
        "sub": "심각도 점수"
      },
      {
        "name": "EventBridge · Security Hub",
        "sub": "자동 대응 · 한곳에 모음"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "GuardDuty는 여러 로그와 활동 데이터를 읽습니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "ML과 위협 정보로 분석합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "심각도가 붙은 Finding을 만듭니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "EventBridge로 자동 대응하고 Security Hub에 한곳으로 모읍니다"
      }
    ]
  },
  "w14d1-2-dop-c02": {
    "nodes": [
      {
        "name": "GuardDuty Finding",
        "sub": "severity ≥ 7"
      },
      {
        "name": "EBS 스냅샷",
        "sub": "증거 먼저 확보"
      },
      {
        "name": "sg-quarantine 이동",
        "sub": "네트워크 차단"
      },
      {
        "name": "IAM 역할 떼기·교체",
        "sub": "자격 증명 무력화"
      },
      {
        "name": "태그 · 알림 · 티켓",
        "sub": "사고 ID, Slack·PagerDuty, Jira"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "EventBridge 규칙이 SSM Automation을 시작합니다"
      },
      {
        "active": [
          1
        ],
        "text": "1) 증거를 먼저 확보합니다(EBS 스냅샷)"
      },
      {
        "active": [
          2
        ],
        "text": "2) 격리 보안 그룹으로 옮겨 네트워크를 차단합니다(종료 아님)"
      },
      {
        "active": [
          3
        ],
        "text": "3) IAM 역할을 떼거나 교체해 자격 증명을 무력화합니다"
      },
      {
        "active": [
          4
        ],
        "text": "4~6) 사고 ID 태그, 사람에게 알림, Jira 티켓"
      }
    ]
  },
  "w14d2-1-dop-c02": {
    "nodes": [
      {
        "name": "멤버 계정 · 여러 리전",
        "sub": "계정 A·B, 리전 1·2"
      },
      {
        "name": "위임 관리자(Audit) 계정",
        "sub": "집계 리전"
      },
      {
        "name": "표준 일괄 활성화",
        "sub": ""
      },
      {
        "name": "새로 만든 계정",
        "sub": "자동 등록"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "여러 계정과 리전의 Finding이 위임 관리자 계정의 집계 리전으로 모입니다"
      },
      {
        "active": [
          1
        ],
        "text": "조직 전체를 한 화면에서 봅니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "표준을 일괄로 켭니다"
      },
      {
        "active": [
          3,
          1
        ],
        "text": "새로 만든 계정은 자동 등록됩니다"
      }
    ]
  },
  "w14d3-1-dop-c02": {
    "nodes": [
      {
        "name": "① 리소스가 바뀜",
        "sub": "Configuration Item 기록"
      },
      {
        "name": "② Config Rule",
        "sub": "규칙 평가"
      },
      {
        "name": "③ NON_COMPLIANT",
        "sub": "위반 판정"
      },
      {
        "name": "④ SSM Automation",
        "sub": "리소스를 고침"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "리소스가 바뀌면 Configuration Item으로 기록됩니다"
      },
      {
        "active": [
          1
        ],
        "text": "Config Rule이 규칙에 맞는지 평가합니다"
      },
      {
        "active": [
          2
        ],
        "text": "위반이면 NON_COMPLIANT로 판정합니다"
      },
      {
        "active": [
          3
        ],
        "text": "SSM Automation이 리소스를 고칩니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "고친 것도 변경이라 다시 기록·평가되는 닫힌 고리입니다"
      }
    ]
  },
  "w14d3-2-dop-c02": {
    "nodes": [
      {
        "name": "멤버 계정 A·B·C",
        "sub": "리전마다 기록·평가"
      },
      {
        "name": "Aggregator",
        "sub": "AllAwsRegions · Organization source"
      },
      {
        "name": "Audit 계정의 한 화면",
        "sub": "SQL 고급 쿼리"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "각 계정이 리전마다 Config 데이터를 기록하고 평가합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "Aggregator가 Organization의 모든 계정과 리전의 데이터를 모읍니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Audit 계정의 한 화면에서 SQL 고급 쿼리로 함께 조회합니다"
      }
    ]
  },
  "w14d4-1-dop-c02": {
    "nodes": [
      {
        "name": "CloudTrail · Config · Security Hub",
        "sub": "API 활동 · 리소스 상태 · 보안 Finding"
      },
      {
        "name": "Audit Manager",
        "sub": "컨트롤별 서랍"
      },
      {
        "name": "Framework",
        "sub": "SOC 2 · HIPAA · PCI DSS"
      },
      {
        "name": "Assessment Report",
        "sub": "S3 저장 → 감사인"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "증거를 자동으로 수집합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Framework의 컨트롤에 증거를 매핑합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "평가 보고서를 만들어 S3에 저장하고 감사인에게 줍니다. 감사 때 손으로 모으지 않고 평소에 증거가 쌓입니다"
      }
    ]
  },
  "w14d4-2-dop-c02": {
    "nodes": [
      {
        "name": "EC2 · ECR · Lambda",
        "sub": "부품 목록"
      },
      {
        "name": "Inspector v2",
        "sub": "부품 목록 × CVE 목록"
      },
      {
        "name": "새 CVE 공개",
        "sub": "자동으로 다시 대조"
      },
      {
        "name": "Finding",
        "sub": "CVSS 0~10 → Security Hub (ASFF)"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "EC2는 OS 패키지, ECR은 OS+언어 라이브러리, Lambda는 코드+라이브러리 목록을 CVE 목록과 대조합니다"
      },
      {
        "active": [
          2,
          1
        ],
        "text": "새 CVE가 공개되면 이미 점검한 자산도 자동으로 다시 대조합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "CVSS 점수의 Finding을 Security Hub로 보냅니다. 같은 이미지라도 어제는 깨끗했다가 오늘은 취약일 수 있습니다"
      }
    ]
  },
  "w14d5-1-dop-c02": {
    "nodes": [
      {
        "name": "탐지 5종",
        "sub": "GuardDuty · Inspector · Macie · Access Analyzer · Config"
      },
      {
        "name": "Security Hub",
        "sub": "ASFF 통일 · 정리 · 중복 제거 · 우선순위"
      },
      {
        "name": "EventBridge",
        "sub": ""
      },
      {
        "name": "SSM Automation · Lambda",
        "sub": "격리·스냅샷·교정 / 맞춤 교정"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "다섯 서비스가 수상한 행동, CVE, 민감 데이터, 외부 노출, 설정 위반을 찾습니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "ASFF라는 같은 양식으로 Security Hub에 모읍니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "EventBridge로 라우팅합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "SSM Automation이나 Lambda가 교정합니다. 옆에서 Audit Manager와 Firewall Manager가 돕습니다"
      }
    ]
  },
  "w15d1-1-dop-c02": {
    "nodes": [
      {
        "name": "플랫폼 팀",
        "sub": "검증한 템플릿"
      },
      {
        "name": "Portfolio",
        "sub": "Product = 만들 수 있는 상품"
      },
      {
        "name": "개발자",
        "sub": "콘솔에서 고름, 티켓 없음"
      },
      {
        "name": "CloudFormation",
        "sub": "launch role로 생성"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "플랫폼 팀이 검증한 템플릿을 Portfolio에 게시하고 계정/OU에 공유합니다"
      },
      {
        "active": [
          2,
          1
        ],
        "text": "개발자가 티켓 없이 콘솔에서 Product를 고릅니다"
      },
      {
        "active": [
          3
        ],
        "text": "CloudFormation이 launch role로 만듭니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "서비스마다 새 파이프라인이 생기지만 템플릿·태그·제약으로 표준은 유지됩니다"
      }
    ]
  },
  "w15d1-2-dop-c02": {
    "nodes": [
      {
        "name": "PR 열기",
        "sub": "SAST + SCA"
      },
      {
        "name": "빌드",
        "sub": "단위·통합 테스트"
      },
      {
        "name": "산출물",
        "sub": "Inspector 검사 + Signer 서명"
      },
      {
        "name": "Dev · Staging",
        "sub": "자동 배포 + 스모크 테스트"
      },
      {
        "name": "Pre-prod",
        "sub": "사람이 승인"
      },
      {
        "name": "Change Calendar",
        "sub": "배포 금지 기간 차단"
      },
      {
        "name": "Prod",
        "sub": "카나리 + 알람 롤백"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "PR에서 SAST·SCA가 막습니다"
      },
      {
        "active": [
          1
        ],
        "text": "빌드에서 테스트가 막습니다"
      },
      {
        "active": [
          2
        ],
        "text": "산출물을 검사하고 서명합니다"
      },
      {
        "active": [
          3
        ],
        "text": "Dev와 Staging은 자동 배포하고 스모크 테스트를 합니다"
      },
      {
        "active": [
          4
        ],
        "text": "Pre-prod에서 사람이 승인합니다"
      },
      {
        "active": [
          5
        ],
        "text": "Change Calendar가 배포 금지 기간을 차단합니다"
      },
      {
        "active": [
          6
        ],
        "text": "Prod는 카나리로 배포하고 알람이 울리면 롤백합니다"
      }
    ]
  },
  "w15d2-2-dop-c02": {
    "nodes": [
      {
        "name": "사내 CA",
        "sub": "미리 Trust Anchor로 등록"
      },
      {
        "name": "사내 서버",
        "sub": "X.509 인증서 + credential helper"
      },
      {
        "name": "Roles Anywhere",
        "sub": "Trust Anchor 검증"
      },
      {
        "name": "Profile + Role",
        "sub": "임시 자격 증명(STS)"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "CA가 인증서를 발급하고 CA를 Trust Anchor로 미리 등록해 둡니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "① 서버가 인증서 키로 요청에 서명해 제시합니다"
      },
      {
        "active": [
          2
        ],
        "text": "② Trust Anchor로 검증합니다"
      },
      {
        "active": [
          2,
          3,
          1
        ],
        "text": "③ 곧 만료되는 임시 자격 증명을 받습니다. 서버에 오래 가는 액세스 키를 저장하지 않습니다"
      }
    ]
  },
  "w15d4-1-dop-c02": {
    "nodes": [
      {
        "name": "EventBridge",
        "sub": ""
      },
      {
        "name": "진단",
        "sub": "Lambda"
      },
      {
        "name": "승인",
        "sub": "선택 · 사람"
      },
      {
        "name": "복구",
        "sub": "Lambda · SSM"
      },
      {
        "name": "검증",
        "sub": "다시 측정"
      },
      {
        "name": "에스컬레이션",
        "sub": "실패하면 사람 호출"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "EventBridge가 시작한 Step Functions(Standard) 런북이 먼저 진단합니다"
      },
      {
        "active": [
          2
        ],
        "text": "필요하면 사람 승인을 기다립니다"
      },
      {
        "active": [
          3
        ],
        "text": "복구를 실행합니다"
      },
      {
        "active": [
          4
        ],
        "text": "다시 측정해 검증합니다"
      },
      {
        "active": [
          4,
          5
        ],
        "text": "검증에 실패하면 사람에게 에스컬레이션합니다. 단계별 재시도·타임아웃, 감사 가능한 기록, 승인 대기, 실패 분기를 얻습니다"
      }
    ]
  },
  "w15d5-1-dop-c02": {
    "nodes": [
      {
        "name": "1 조건 단어 표시",
        "sub": "제약에 밑줄"
      },
      {
        "name": "2 도메인 파악",
        "sub": "무슨 영역 문제?"
      },
      {
        "name": "3 후보 2개로",
        "sub": "안 되는 것 제거"
      },
      {
        "name": "4 득실로 결정",
        "sub": "운영·비용·보안"
      },
      {
        "name": "5 표시하고 넘김",
        "sub": "확신 50% 이하"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "제약 단어에 밑줄을 칩니다"
      },
      {
        "active": [
          1
        ],
        "text": "어느 도메인 문제인지 파악합니다"
      },
      {
        "active": [
          2
        ],
        "text": "안 되는 보기를 제거해 후보를 2개로 줄입니다"
      },
      {
        "active": [
          3
        ],
        "text": "득실이 갈리면 관리형·표준·손이 덜 가는 쪽이 대개 유리합니다"
      },
      {
        "active": [
          4
        ],
        "text": "확신이 50% 이하면 표시하고 넘깁니다"
      }
    ]
  },
  "w16d1-2-dop-c02": {
    "nodes": [
      {
        "name": "커밋",
        "sub": "GitHub"
      },
      {
        "name": "CodePipeline",
        "sub": "tooling 계정: Source·Build·Test"
      },
      {
        "name": "공급망 보호",
        "sub": "CodeArtifact · ECR · Inspector 검사 · Signer 서명"
      },
      {
        "name": "Deploy",
        "sub": "CFN · CDK · CodeDeploy 카나리/블루그린"
      },
      {
        "name": "Spoke 계정",
        "sub": "AssumeRole"
      },
      {
        "name": "알람",
        "sub": "울리면 롤백"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "커밋이 tooling 계정의 CodePipeline을 시작합니다(브랜치·경로 필터)"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "빌드, 단위·SAST 테스트, 검사와 서명을 거칩니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "Spoke 계정에 AssumeRole로 배포합니다"
      },
      {
        "active": [
          5,
          3
        ],
        "text": "알람이 울리면 롤백합니다. 설정은 Parameter Store·Secrets Manager·AppConfig로 따로 주입하고, Change Calendar가 금지 기간을 막습니다"
      }
    ]
  },
  "w16d2-2-dop-c02": {
    "nodes": [
      {
        "name": "소스 계정 A·B·C",
        "sub": "메트릭 · 로그 · 트레이스"
      },
      {
        "name": "Link",
        "sub": "소스가 건다"
      },
      {
        "name": "Sink",
        "sub": "모니터링 계정의 OAM"
      },
      {
        "name": "모니터링 계정",
        "sub": "대시보드 하나 + 알람"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "소스 계정이 Link를 겁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "모니터링 계정의 Sink에 연결됩니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "메트릭·로그·X-Ray를 한 곳에서 읽습니다. 데이터는 옮기지 않고 원래 계정에 둔 채 건너가서 읽기만 합니다"
      }
    ]
  },
  "w16d3-2-dop-c02": {
    "nodes": [
      {
        "name": "신호",
        "sub": "GuardDuty · Config · 알람 · Health"
      },
      {
        "name": "EventBridge",
        "sub": "이벤트 패턴으로 거름"
      },
      {
        "name": "Lambda · SSM Automation · Step Functions",
        "sub": "즉시 조치 / 런북+승인 / 다단계"
      },
      {
        "name": "알림·추적",
        "sub": "SNS · 채팅"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "신호가 EventBridge로 모입니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "규칙이 패턴으로 걸러 간단한 조치는 Lambda, 런북과 사람 승인은 SSM Automation, 여러 단계·재시도는 Step Functions로 보냅니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "결과를 알립니다. 몇 번 실행해도 안전하게(멱등) 하고 횟수·범위를 제한합니다"
      }
    ]
  },
  "w15d2-3-dop-c02": {
    "nodes": [
      {
        "name": "데이터센터",
        "sub": "서버 · CI · 온프레 DNS"
      },
      {
        "name": "Direct Connect",
        "sub": "주 회선, 전용선이지만 암호화 안 됨"
      },
      {
        "name": "IPSec VPN",
        "sub": "백업, 인터넷 경유"
      },
      {
        "name": "VPC",
        "sub": "Gateway/TGW · 인터페이스 엔드포인트 · Route 53 Resolver"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          3
        ],
        "text": "데이터센터는 Direct Connect 주 회선으로 VPC에 닿으며 인터넷을 거치지 않습니다"
      },
      {
        "active": [
          0,
          2,
          3
        ],
        "text": "백업으로 IPSec VPN을 둡니다(인터넷 경유)"
      },
      {
        "active": [
          3
        ],
        "text": "인터페이스 엔드포인트(사설 문)로 S3·ECR·SSM·Secrets API를 사설로 호출합니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "Route 53 Resolver의 inbound는 AWS 이름을, outbound는 사내 이름을 물어봅니다"
      }
    ]
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d1-1-dop-c02": {
    "boxes": [
      {
        "name": "배포 빈도",
        "sub": "운영에 얼마나 자주"
      },
      {
        "name": "변경 리드타임",
        "sub": "commit → 운영 반영"
      },
      {
        "name": "변경 실패율",
        "sub": "배포 중 사고 비율"
      },
      {
        "name": "복구 시간",
        "sub": "사고에서 되돌아오기까지"
      }
    ],
    "options": [
      {
        "label": "속도를 재고 싶다",
        "on": [
          0,
          1
        ],
        "note": "배포 빈도와 변경 리드타임이 속도 묶음입니다."
      },
      {
        "label": "안정성을 재고 싶다",
        "on": [
          2,
          3
        ],
        "note": "변경 실패율과 복구 시간(MTTR)이 안정성 묶음입니다."
      },
      {
        "label": "둘의 관계를 보고 싶다",
        "on": [
          0,
          1,
          2,
          3
        ],
        "note": "속도와 안정성은 맞바꾸는 관계가 아닙니다. 잘하는 팀은 둘 다 함께 좋습니다."
      }
    ]
  },
  "w1d2-1-dop-c02": {
    "boxes": [
      {
        "name": "안정성",
        "sub": ""
      },
      {
        "name": "비용 최적화",
        "sub": ""
      },
      {
        "name": "보안",
        "sub": ""
      },
      {
        "name": "운영 우수성",
        "sub": ""
      },
      {
        "name": "성능 효율",
        "sub": ""
      },
      {
        "name": "지속 가능성",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "여러 AZ·리전으로 안정성을 올린다",
        "on": [
          0,
          1
        ],
        "note": "비용이 2~3배로 늘 수 있습니다."
      },
      {
        "label": "보안을 강하게 분리한다",
        "on": [
          2,
          3
        ],
        "note": "분리가 강할수록 자동화가 어려워집니다."
      },
      {
        "label": "빠른 인스턴스를 쓴다",
        "on": [
          4,
          1
        ],
        "note": "성능이 오르는 만큼 비용도 올라갑니다."
      },
      {
        "label": "동기 복제로 안정성을 올린다",
        "on": [
          0,
          4
        ],
        "note": "복제를 기다리느라 지연이 늘어납니다."
      },
      {
        "label": "친환경 리전을 고른다",
        "on": [
          5,
          4
        ],
        "note": "친환경 리전이 사용자에게서 멀 수 있습니다."
      }
    ]
  },
  "w1d2-2-dop-c02": {
    "boxes": [
      {
        "name": "Cost Optimization",
        "sub": "미사용 EIP · 낮은 사용률 EC2"
      },
      {
        "name": "Performance",
        "sub": "High CPU 인스턴스 · EBS 사용률"
      },
      {
        "name": "Security",
        "sub": "MFA 없는 root · 0.0.0.0/0 SG"
      },
      {
        "name": "Fault Tolerance",
        "sub": "Single AZ RDS · ASG 미설정"
      },
      {
        "name": "Service Limits",
        "sub": "API rate limit 근접"
      }
    ],
    "options": [
      {
        "label": "비용 기둥을 점검한다",
        "on": [
          0,
          4
        ],
        "note": "Cost Optimization 카테고리가 맡고, 서비스 한도도 비용과 이어집니다."
      },
      {
        "label": "성능 효율 기둥을 점검한다",
        "on": [
          1
        ],
        "note": "Performance 카테고리가 맡습니다."
      },
      {
        "label": "보안 기둥을 점검한다",
        "on": [
          2
        ],
        "note": "Security 카테고리가 맡습니다."
      },
      {
        "label": "안정성 기둥을 점검한다",
        "on": [
          3,
          4
        ],
        "note": "Fault Tolerance와 Service Limits가 Reliability 기둥을 받칩니다."
      }
    ]
  },
  "w1d3-2-dop-c02": {
    "boxes": [
      {
        "name": "X-Ray",
        "sub": "AWS 전용 추적"
      },
      {
        "name": "ADOT",
        "sub": "OpenTelemetry 표준 구현"
      }
    ],
    "options": [
      {
        "label": "AWS 안에서 가장 쉽게 시작",
        "on": [
          0
        ],
        "note": "SDK 통합이 쉽고 IAM·CloudWatch와 자동으로 이어집니다. 다만 OpenTelemetry 표준이 아니라 종속될 수 있습니다."
      },
      {
        "label": "멀티 클라우드, 표준 유지",
        "on": [
          1
        ],
        "note": "CNCF 표준인 OpenTelemetry를 구현해 이식성이 좋습니다."
      },
      {
        "label": "Jaeger·Tempo로 내보내기",
        "on": [
          1
        ],
        "note": "ADOT은 여러 백엔드로 보낼 수 있고 X-Ray로도 보낼 수 있습니다."
      }
    ]
  },
  "w1d4-2-dop-c02": {
    "boxes": [
      {
        "name": "STS AssumeRole",
        "sub": "임시 자격증명"
      },
      {
        "name": "리소스 기반 정책",
        "sub": "S3 · SNS · SQS · KMS"
      },
      {
        "name": "RAM 공유",
        "sub": "Subnet · Transit Gateway"
      }
    ],
    "options": [
      {
        "label": "B의 역할을 임시로 맡는다",
        "on": [
          0
        ],
        "note": "B의 신뢰 정책이 A를 지목해야 하고, 대리인 혼동은 ExternalId로 막습니다."
      },
      {
        "label": "역할 전환 없이 바로 접근한다",
        "on": [
          1
        ],
        "note": "리소스에 붙은 정책에 계정 A 허용이 적혀 있습니다."
      },
      {
        "label": "B의 자원을 복사 없이 빌려 쓴다",
        "on": [
          2
        ],
        "note": "소유는 B에 남고 A는 자기 것처럼 씁니다."
      }
    ]
  },
  "w1d5-1-dop-c02": {
    "boxes": [
      {
        "name": "배포 빈도",
        "sub": "분기·월 1회"
      },
      {
        "name": "리드타임",
        "sub": "commit→prod 2주+"
      },
      {
        "name": "변경 실패율",
        "sub": "사고율 30%+"
      },
      {
        "name": "MTTR",
        "sub": "사고 후 며칠"
      }
    ],
    "options": [
      {
        "label": "배포 빈도가 낮다",
        "on": [
          0
        ],
        "note": "CodePipeline 자동화, 작은 배치, AppConfig flag."
      },
      {
        "label": "리드타임이 길다",
        "on": [
          1
        ],
        "note": "Manual Approval 제거, CodeBuild 캐시, monorepo 분할."
      },
      {
        "label": "변경 실패율이 높다",
        "on": [
          2
        ],
        "note": "Canary, CloudWatch alarm 자동 롤백, pre-deploy hook."
      },
      {
        "label": "복구가 오래 걸린다",
        "on": [
          3
        ],
        "note": "EventBridge → SSM Runbook, Incident Manager."
      }
    ]
  },
  "w2d1-1-dop-c02": {
    "boxes": [
      {
        "name": "HTTPS Git Credentials",
        "sub": "IAM User 전용"
      },
      {
        "name": "SSH Keys",
        "sub": "IAM User에 공개키"
      },
      {
        "name": "Credential Helper",
        "sub": "IAM Role · STS 임시 자격 증명"
      },
      {
        "name": "git-remote-codecommit",
        "sub": "SigV4 서명, MFA·SSO"
      }
    ],
    "options": [
      {
        "label": "개발자 워크스테이션에서 영구 username/password",
        "on": [
          0
        ],
        "note": "Git Credentials는 IAM User 전용입니다."
      },
      {
        "label": "개발자나 CI 봇이 공개키로 접속",
        "on": [
          1
        ],
        "note": "IAM User에 공개키를 올려 둡니다."
      },
      {
        "label": "EC2·CodeBuild·Lambda의 IAM Role로 접근",
        "on": [
          2
        ],
        "note": "Credential Helper가 임시 자격 증명을 SigV4 서명으로 바꿉니다."
      },
      {
        "label": "페더레이션·MFA 강제·SSO 환경",
        "on": [
          3
        ],
        "note": "GRC는 매 요청을 SigV4로 서명합니다."
      }
    ]
  },
  "w2d2-2-dop-c02": {
    "boxes": [
      {
        "name": "와일드카드",
        "sub": "repo:my-org/*:ref:refs/heads/main"
      },
      {
        "name": "repo의 main",
        "sub": "repo:my-org/my-app:ref:refs/heads/main"
      },
      {
        "name": "production 환경",
        "sub": "repo:my-org/my-app:environment:production"
      }
    ],
    "options": [
      {
        "label": "너무 헐겁다",
        "on": [
          0
        ],
        "note": "org의 모든 repo의 main이 Role을 assume할 수 있습니다."
      },
      {
        "label": "적당하다",
        "on": [
          1
        ],
        "note": "my-app의 main 브랜치만 가능합니다."
      },
      {
        "label": "가장 안전하다",
        "on": [
          2
        ],
        "note": "my-app의 production 환경 승인 뒤에만 가능합니다. Required Reviewers와 이중 방어가 됩니다."
      }
    ]
  },
  "w2d3-2-dop-c02": {
    "boxes": [
      {
        "name": "Domain Policy",
        "sub": "도메인 전체"
      },
      {
        "name": "Repository Policy",
        "sub": "저장소 하나"
      },
      {
        "name": "IAM Identity Policy",
        "sub": "호출자 쪽 권한"
      }
    ],
    "options": [
      {
        "label": "도메인 소유·저장소 관리 계정",
        "on": [
          2
        ],
        "note": "Identity 또는 리소스 정책 중 하나의 Allow로 충분합니다."
      },
      {
        "label": "다른 계정",
        "on": [
          0,
          1,
          2
        ],
        "note": "리소스 정책(Domain 또는 Repository) Allow와 Identity Allow가 둘 다 필요합니다."
      },
      {
        "label": "어디든 명시적 Deny가 있다",
        "on": [
          0,
          1,
          2
        ],
        "note": "다른 Allow와 관계없이 거부됩니다."
      }
    ]
  },
  "w2d4-2-dop-c02": {
    "boxes": [
      {
        "name": "서명 정상",
        "sub": "Code Signing Config가 믿는 서명"
      },
      {
        "name": "못 믿는 서명 + Enforce",
        "sub": "UntrustedArtifactOnDeployment"
      },
      {
        "name": "못 믿는 서명 + Warn",
        "sub": "로그만 남김"
      }
    ],
    "options": [
      {
        "label": "믿는 서명으로 배포",
        "on": [
          0
        ],
        "note": "정상 배포됩니다."
      },
      {
        "label": "못 믿는 서명, Enforce",
        "on": [
          1
        ],
        "note": "배포가 거부됩니다. 실제로 막으려면 Enforce여야 합니다."
      },
      {
        "label": "못 믿는 서명, Warn",
        "on": [
          2
        ],
        "note": "로그만 남기고 배포됩니다."
      }
    ]
  },
  "w3d1-1-dop-c02": {
    "boxes": [
      {
        "name": "env.variables",
        "sub": "파일에 평문"
      },
      {
        "name": "env.parameter-store",
        "sub": "SSM Parameter Store"
      },
      {
        "name": "env.secrets-manager",
        "sub": "Secrets Manager"
      }
    ],
    "options": [
      {
        "label": "값이 buildspec 파일에 그대로 있다",
        "on": [
          0
        ],
        "note": "평문이라 로그에 보일 수 있고 추가 권한은 필요 없습니다."
      },
      {
        "label": "Parameter Store에서 읽는다",
        "on": [
          1
        ],
        "note": "로그에 안 보이고 서비스 역할에 ssm:GetParameter가 필요합니다."
      },
      {
        "label": "Secrets Manager에서 읽는다",
        "on": [
          2
        ],
        "note": "로그에 안 보이고 secretsmanager:GetSecretValue가 필요하며 CMK면 kms:Decrypt도 필요합니다."
      }
    ]
  },
  "w3d2-1-dop-c02": {
    "boxes": [
      {
        "name": "S3 캐시",
        "sub": "공용 사물함"
      },
      {
        "name": "로컬 캐시",
        "sub": "책상 서랍: source · Docker layer · custom"
      },
      {
        "name": "호스트 A",
        "sub": ""
      },
      {
        "name": "호스트 B",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "S3 캐시",
        "on": [
          0,
          2,
          3
        ],
        "note": "어느 호스트에서 돌든 가져다 씁니다. 대신 S3 비용이 듭니다."
      },
      {
        "label": "로컬 캐시, 같은 호스트에 배정",
        "on": [
          1,
          2
        ],
        "note": "같은 호스트에 배정될 때만 효과가 있습니다."
      },
      {
        "label": "로컬 캐시, 다른 호스트에 배정",
        "on": [
          1,
          3
        ],
        "note": "그 호스트의 캐시는 비어 있어 다시 만들어야 합니다."
      }
    ]
  },
  "w3d4-1-dop-c02": {
    "boxes": [
      {
        "name": "빌드 ENI",
        "sub": "프라이빗 서브넷, 빌드마다 생성·삭제"
      },
      {
        "name": "RDS · Artifactory",
        "sub": "VPC 안"
      },
      {
        "name": "NAT Gateway",
        "sub": "인터넷, 처리량만큼 비용"
      },
      {
        "name": "VPC Endpoint",
        "sub": "S3 · ECR"
      }
    ],
    "options": [
      {
        "label": "VPC 안의 RDS에 접속",
        "on": [
          0,
          1
        ],
        "note": "프라이빗 서브넷에서 직접 닿습니다."
      },
      {
        "label": "인터넷 패키지를 받는다",
        "on": [
          0,
          2
        ],
        "note": "NAT Gateway를 거치며 처리량만큼 비용이 듭니다."
      },
      {
        "label": "S3·ECR에 접근한다",
        "on": [
          0,
          3
        ],
        "note": "VPC Endpoint로 가면 NAT 비용을 아낍니다. 없으면 NAT를 타고 나갑니다."
      }
    ]
  },
  "w3d5-1-dop-c02": {
    "boxes": [
      {
        "name": "빌드 ENI",
        "sub": ""
      },
      {
        "name": "RDS · Artifactory",
        "sub": "직접"
      },
      {
        "name": "NAT Gateway",
        "sub": "인터넷"
      },
      {
        "name": "VPC Endpoint",
        "sub": "S3 · ECR"
      }
    ],
    "options": [
      {
        "label": "사내 DB·저장소",
        "on": [
          0,
          1
        ],
        "note": "VPC 안에서 바로 접속합니다."
      },
      {
        "label": "외부 인터넷",
        "on": [
          0,
          2
        ],
        "note": "NAT Gateway를 거칩니다."
      },
      {
        "label": "AWS 서비스",
        "on": [
          0,
          3
        ],
        "note": "VPC Endpoint로 가는 것이 싸고 안전합니다."
      }
    ]
  },
  "w4d1-1-dop-c02": {
    "boxes": [
      {
        "name": "In-place",
        "sub": "같은 서버를 차례로 덮어씀"
      },
      {
        "name": "Blue/Green",
        "sub": "새 서버군을 만들고 트래픽 전환"
      },
      {
        "name": "EC2·온프레미스",
        "sub": ""
      },
      {
        "name": "Lambda·ECS",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "In-place를 쓴다",
        "on": [
          0,
          2
        ],
        "note": "신구 버전이 공존하고 롤백은 같은 서버에 이전 버전을 다시 배포해야 해 느립니다. 추가 용량은 필요 없습니다. Lambda·ECS는 불가입니다."
      },
      {
        "label": "Blue/Green을 쓴다",
        "on": [
          1,
          2,
          3
        ],
        "note": "다 준비한 뒤 길을 돌리고, 롤백은 트래픽을 Blue로 되돌려 몇 초면 됩니다. 겹치는 동안 비용이 잠깐 2배이며 온프레미스는 불가입니다."
      }
    ]
  },
  "w4d5-1-dop-c02": {
    "boxes": [
      {
        "name": "배포 실패",
        "sub": "Hook 오류, 에이전트 무응답"
      },
      {
        "name": "CloudWatch 알람",
        "sub": "ALARM 상태"
      },
      {
        "name": "ECS 서킷 브레이커",
        "sub": "새 Task가 계속 실패"
      },
      {
        "name": "CodeDeploy 롤백",
        "sub": "EC2·Lambda·ECS B/G"
      },
      {
        "name": "ECS 자체 롤백",
        "sub": "이전 Task 정의"
      }
    ],
    "options": [
      {
        "label": "배포가 실패했다",
        "on": [
          0,
          3
        ],
        "note": "CodeDeploy가 이전 상태로 되돌립니다. EC2는 이전 버전 재설치, Lambda는 Alias를 이전 버전으로, ECS B/G는 원래 Task Set으로."
      },
      {
        "label": "알람이 울렸다",
        "on": [
          1,
          3
        ],
        "note": "알람 연동 시 CodeDeploy가 같은 방식으로 되돌립니다."
      },
      {
        "label": "ECS 롤링 업데이트가 실패한다",
        "on": [
          2,
          4
        ],
        "note": "서킷 브레이커(rollback=true)가 ECS 스스로 이전 Task 정의로 되돌립니다. 롤링 업데이트 전용입니다."
      }
    ]
  },
  "w5d4-1-dop-c02": {
    "boxes": [
      {
        "name": "실행 1",
        "sub": ""
      },
      {
        "name": "실행 2",
        "sub": ""
      },
      {
        "name": "실행 3",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "SUPERSEDED (기본값)",
        "on": [
          2
        ],
        "note": "기다리던 2번을 3번이 대체합니다. 중간 실행은 건너뜁니다."
      },
      {
        "label": "QUEUED (V2)",
        "on": [
          0,
          1,
          2
        ],
        "note": "한 줄 서기. 앞 실행이 끝나야 다음 실행이 시작되어 모두 순서대로 갑니다."
      },
      {
        "label": "PARALLEL (V2)",
        "on": [
          0,
          1,
          2
        ],
        "note": "동시에 실행합니다. 배포 대상이 서로 달라야 안전합니다."
      }
    ]
  },
  "w6d2-1-dop-c02": {
    "boxes": [
      {
        "name": "옛 Task",
        "sub": "4개 중"
      },
      {
        "name": "새 Task",
        "sub": ""
      },
      {
        "name": "추가 용량",
        "sub": ""
      },
      {
        "name": "처리 능력",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "min 100% · max 200%",
        "on": [
          0,
          1,
          2
        ],
        "note": "먼저 늘리고 나중에 줄입니다. 한때 8개가 되어 여유 용량이 필요하지만 처리 능력은 그대로입니다."
      },
      {
        "label": "min 50% · max 100%",
        "on": [
          0,
          1,
          3
        ],
        "note": "옛것 2개를 먼저 끄고 그 자리에 채웁니다. 4개를 넘지 않고 2개 밑으로 안 내려가 추가 용량은 필요 없지만 처리 능력이 줄어듭니다."
      }
    ]
  },
  "w6d3-1-dop-c02": {
    "boxes": [
      {
        "name": "CI",
        "sub": "CodeBuild · Actions"
      },
      {
        "name": "클러스터",
        "sub": ""
      },
      {
        "name": "Git 저장소",
        "sub": "원하는 상태 선언"
      },
      {
        "name": "ArgoCD 에이전트",
        "sub": "클러스터 안"
      }
    ],
    "options": [
      {
        "label": "Push 방식",
        "on": [
          0,
          1
        ],
        "note": "CI가 클러스터 열쇠를 보관하고 kubectl apply·helm upgrade로 직접 적용합니다."
      },
      {
        "label": "Pull 방식(GitOps)",
        "on": [
          0,
          2,
          3,
          1
        ],
        "note": "CI는 Git만 고치고, 클러스터 안의 에이전트가 Git을 당겨 와 같게 맞춥니다. CI에는 클러스터 열쇠가 없고 Git 읽기 권한만 필요합니다."
      }
    ]
  },
  "w6d3-2-dop-c02": {
    "boxes": [
      {
        "name": "IRSA",
        "sub": "단계가 많음"
      },
      {
        "name": "Pod Identity",
        "sub": "연결 한 번"
      },
      {
        "name": "OIDC Provider 등록",
        "sub": "클러스터마다"
      },
      {
        "name": "Pod Identity Agent",
        "sub": "노드 DaemonSet"
      }
    ],
    "options": [
      {
        "label": "IRSA로 권한 주기",
        "on": [
          0,
          2
        ],
        "note": "OIDC Provider 등록, 신뢰 정책(namespace+SA), ServiceAccount 어노테이션, Pod SDK의 AssumeRoleWithWebIdentity 순입니다."
      },
      {
        "label": "Pod Identity로 권한 주기",
        "on": [
          1,
          3
        ],
        "note": "역할이 pods.eks.amazonaws.com을 신뢰하고 association 한 번이면 노드의 Agent가 자격 증명을 줍니다. OIDC 등록이 없습니다."
      }
    ]
  },
  "w6d4-1-dop-c02": {
    "boxes": [
      {
        "name": "App Runner",
        "sub": ""
      },
      {
        "name": "VPC 안 RDS·ElastiCache",
        "sub": ""
      },
      {
        "name": "VPC 안 클라이언트",
        "sub": ""
      },
      {
        "name": "VPC Endpoint",
        "sub": "Interface"
      }
    ],
    "options": [
      {
        "label": "VPC 안 자원으로 나간다",
        "on": [
          0,
          1
        ],
        "note": "VPC Connector가 나가는 길입니다."
      },
      {
        "label": "VPC 안 클라이언트가 들어온다",
        "on": [
          0,
          2,
          3
        ],
        "note": "Private Ingress: VPC Endpoint와 VPC Ingress Connection으로 들어옵니다. 켜면 공개 접속 주소는 끕니다."
      }
    ]
  },
  "w7d2-2-dop-c02": {
    "boxes": [
      {
        "name": "L1",
        "sub": "CfnBucket, CFN과 1:1"
      },
      {
        "name": "L2",
        "sub": "Bucket, 안전한 기본값 + grant"
      },
      {
        "name": "L3",
        "sub": "패턴, ApplicationLoadBalancedFargateService"
      }
    ],
    "options": [
      {
        "label": "세밀한 제어가 필요하다",
        "on": [
          0
        ],
        "note": "L1은 모든 속성을 다룰 수 있습니다."
      },
      {
        "label": "평소에 쓰는 단계",
        "on": [
          1
        ],
        "note": "L2는 기본값과 grant 메서드, Role·LogGroup 자동 생성을 제공합니다."
      },
      {
        "label": "아키텍처를 통째로",
        "on": [
          2
        ],
        "note": "L3는 여러 리소스를 묶은 패턴이며 Solutions Constructs도 여기에 듭니다."
      }
    ]
  },
  "w8d1-1-dop-c02": {
    "boxes": [
      {
        "name": "Nested Stack",
        "sub": "부모가 자식을 품음"
      },
      {
        "name": "Cross-Stack",
        "sub": "Export 이름으로만 연결"
      },
      {
        "name": "수명",
        "sub": ""
      },
      {
        "name": "실패 전파",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "Nested Stack",
        "on": [
          0,
          2,
          3
        ],
        "note": "부모를 지우면 자식도 삭제되고 자식 하나가 실패하면 전체가 롤백됩니다. TemplateURL과 !GetAtt Outputs로 잇습니다."
      },
      {
        "label": "Cross-Stack",
        "on": [
          1
        ],
        "note": "둘을 잇는 것은 Export 이름과 !ImportValue뿐입니다. 따로 배포·업데이트·삭제하며 앱이 실패해도 네트워크는 그대로입니다."
      }
    ]
  },
  "w8d1-3-dop-c02": {
    "boxes": [
      {
        "name": "RollingUpdate",
        "sub": "같은 ASG 안에서 배치 교체"
      },
      {
        "name": "ReplacingUpdate",
        "sub": "새 ASG 생성 후 교체"
      },
      {
        "name": "cfn-signal",
        "sub": "PauseTime 대기"
      },
      {
        "name": "ELB 대상 그룹",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "RollingUpdate",
        "on": [
          0,
          2
        ],
        "note": "MaxBatchSize씩 바꾸고 cfn-signal을 기다린 뒤(PauseTime) 다음 배치로 갑니다. MinInstancesInService는 계속 서비스합니다."
      },
      {
        "label": "ReplacingUpdate",
        "on": [
          1,
          3
        ],
        "note": "새 ASG를 만들고 대상 그룹이 새 ASG만 가리키게 한 뒤 옛 ASG를 삭제합니다. ASG 단위 Blue/Green입니다."
      }
    ]
  },
  "w8d2-1-dop-c02": {
    "boxes": [
      {
        "name": "Self-managed",
        "sub": "역할을 직접 만든다"
      },
      {
        "name": "Service-managed",
        "sub": "Organizations가 역할 생성"
      },
      {
        "name": "계정 ID 목록",
        "sub": ""
      },
      {
        "name": "OU·계정 필터",
        "sub": "새 계정 자동 배포"
      }
    ],
    "options": [
      {
        "label": "Self-managed",
        "on": [
          0,
          2
        ],
        "note": "대상은 계정 ID 목록이고 새 계정은 손으로 추가합니다."
      },
      {
        "label": "Service-managed",
        "on": [
          1,
          3
        ],
        "note": "대상은 OU 또는 계정 필터이고 새 계정에 자동 배포할 수 있습니다."
      }
    ]
  },
  "w8d4-1-dop-c02": {
    "boxes": [
      {
        "name": "deploy-role",
        "sub": "좁은 권한"
      },
      {
        "name": "cfn-exec-role",
        "sub": "기본 AdministratorAccess"
      },
      {
        "name": "file-publishing-role",
        "sub": "S3 업로드"
      },
      {
        "name": "image-publishing-role",
        "sub": "ECR 푸시"
      },
      {
        "name": "lookup-role",
        "sub": "환경 정보 조회"
      }
    ],
    "options": [
      {
        "label": "CLI·파이프라인이 배포한다",
        "on": [
          0,
          1
        ],
        "note": "deploy-role이 일을 CloudFormation에 맡기고 cfn-exec-role이 실제로 리소스를 만듭니다."
      },
      {
        "label": "에셋을 올린다",
        "on": [
          2,
          3
        ],
        "note": "파일은 S3(file-publishing), 이미지는 ECR(image-publishing)로 올립니다."
      },
      {
        "label": "환경을 조회한다",
        "on": [
          4
        ],
        "note": "lookup-role이 환경 정보를 읽습니다."
      }
    ]
  },
  "w9d1-1-dop-c02": {
    "boxes": [
      {
        "name": "SSH (push)",
        "sub": "인바운드 22번 포트"
      },
      {
        "name": "SSM Agent (pull)",
        "sub": "아웃바운드 HTTPS 롱폴링"
      },
      {
        "name": "열린 문",
        "sub": ""
      },
      {
        "name": "SSM 명령 큐",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "SSH로 접속한다",
        "on": [
          0,
          2
        ],
        "note": "밖에서 안으로 밀어 넣으려면 대상 IP를 모두 알아야 하고, 서버가 늘수록 열어 둔 문도 늘어납니다."
      },
      {
        "label": "SSM Agent를 쓴다",
        "on": [
          1,
          3
        ],
        "note": "인스턴스가 먼저 \"시킬 일 있어?\"라고 아웃바운드로 묻고 같은 연결의 응답으로 명령을 받습니다. 인바운드 포트가 0개입니다."
      }
    ]
  },
  "w9d4-2-dop-c02": {
    "boxes": [
      {
        "name": "Single User",
        "sub": "DB 사용자 하나"
      },
      {
        "name": "Multi User",
        "sub": "alpha / beta 교대"
      },
      {
        "name": "빈틈",
        "sub": "DB는 새 값, AWSCURRENT는 옛 값"
      }
    ],
    "options": [
      {
        "label": "Single User 회전",
        "on": [
          0,
          2
        ],
        "note": "setSecret부터 finishSecret까지 DB 비밀번호와 AWSCURRENT가 어긋나 새 연결이 실패할 수 있습니다."
      },
      {
        "label": "Multi User(교대) 회전",
        "on": [
          1
        ],
        "note": "alpha는 그대로 두어 접속을 유지하고 beta를 바꿔 테스트한 뒤 마지막에 AWSCURRENT를 beta로 옮깁니다. 다음에는 alpha를 바꿉니다."
      }
    ]
  },
  "w9d4-3-dop-c02": {
    "boxes": [
      {
        "name": "IAM 정책(계정 B)",
        "sub": "GetSecretValue · kms:Decrypt"
      },
      {
        "name": "리소스 정책(계정 A)",
        "sub": "B의 역할 허용"
      },
      {
        "name": "KMS 키 정책",
        "sub": "B에 kms:Decrypt"
      },
      {
        "name": "AWS 관리형 키",
        "sub": "alias/aws/secretsmanager"
      }
    ],
    "options": [
      {
        "label": "교차 계정 공유",
        "on": [
          0,
          1,
          2
        ],
        "note": "세 문이 모두 필요합니다."
      },
      {
        "label": "AWS 관리형 키로 암호화했다",
        "on": [
          3
        ],
        "note": "키 정책을 고칠 수 없어 계정 B가 복호화하지 못합니다. 고객 관리형 키(CMK)를 써야 합니다."
      }
    ]
  },
  "w9d5-1-dop-c02": {
    "boxes": [
      {
        "name": "Run Command",
        "sub": "한 번 실행"
      },
      {
        "name": "Session Manager",
        "sub": "포트 없는 셸"
      },
      {
        "name": "State Manager",
        "sub": "주기적으로 맞춤"
      },
      {
        "name": "Inventory",
        "sub": "현황 수집"
      },
      {
        "name": "AppConfig",
        "sub": "기능 플래그, 검증 + 자동 롤백"
      },
      {
        "name": "Parameter Store",
        "sub": "설정·표준은 무료"
      },
      {
        "name": "Secrets Manager",
        "sub": "자동 회전"
      }
    ],
    "options": [
      {
        "label": "명령·접속 축",
        "on": [
          0,
          1
        ],
        "note": "한 번 실행하거나 포트 없이 셸을 엽니다."
      },
      {
        "label": "상태 강제 축",
        "on": [
          2,
          3
        ],
        "note": "원하는 상태를 선언하고 현황을 수집합니다."
      },
      {
        "label": "앱 구성 축",
        "on": [
          4
        ],
        "note": "기능 플래그와 검증, 자동 롤백입니다."
      },
      {
        "label": "비밀 관리 축",
        "on": [
          5,
          6
        ],
        "note": "설정은 Parameter Store, 자동 회전이 필요하면 Secrets Manager입니다."
      }
    ]
  },
  "w10d1-1-dop-c02": {
    "boxes": [
      {
        "name": "Evaluation Periods = 3",
        "sub": "최근 3개 기간을 본다"
      },
      {
        "name": "Datapoints to Alarm = 2",
        "sub": "그중 2개가 넘으면 ALARM"
      },
      {
        "name": "임계값 10",
        "sub": ""
      },
      {
        "name": "treat-missing-data",
        "sub": "빈 칸 처리"
      }
    ],
    "options": [
      {
        "label": "4, 13, 6 …",
        "on": [
          0,
          1,
          2
        ],
        "note": "세 기간 중 임계값을 넘은 것이 하나뿐이면 OK입니다."
      },
      {
        "label": "13, 15, 14처럼 2개 이상 넘는다",
        "on": [
          0,
          1,
          2
        ],
        "note": "3개 중 2개 위반이면 ALARM이 됩니다. 창은 시간이 갈수록 오른쪽으로 미끄러집니다."
      },
      {
        "label": "데이터가 빈 칸이다",
        "on": [
          3
        ],
        "note": "missing(그대로), notBreaching(정상), breaching(위반), ignore(현재 상태 유지) 중 설정이 정합니다."
      }
    ]
  },
  "w10d2-1-dop-c02": {
    "boxes": [
      {
        "name": "Log Group Subscription Filter",
        "sub": "맞는 로그만 실시간"
      },
      {
        "name": "Lambda",
        "sub": "코드로 가공·전달"
      },
      {
        "name": "Kinesis Data Streams",
        "sub": "여러 소비자"
      },
      {
        "name": "Data Firehose",
        "sub": "모아서 S3 적재"
      },
      {
        "name": "OpenSearch",
        "sub": "검색"
      }
    ],
    "options": [
      {
        "label": "로그를 가공해 전달한다",
        "on": [
          0,
          1
        ],
        "note": "Lambda가 코드로 가공합니다."
      },
      {
        "label": "여러 소비자가 함께 읽는다",
        "on": [
          0,
          2
        ],
        "note": "Kinesis Data Streams를 씁니다."
      },
      {
        "label": "S3 등에 모아 적재한다",
        "on": [
          0,
          3
        ],
        "note": "Data Firehose가 모아서 적재합니다."
      },
      {
        "label": "검색한다",
        "on": [
          0,
          4
        ],
        "note": "OpenSearch로 보냅니다(내부적으로 Lambda 경유)."
      }
    ]
  },
  "w10d3-2-dop-c02": {
    "boxes": [
      {
        "name": "Region·Service·Environment·StatusCode",
        "sub": "값 종류 적음"
      },
      {
        "name": "UserId",
        "sub": "사용자 100만 명"
      },
      {
        "name": "로그 필드",
        "sub": "UserId·OrderId·RequestId"
      },
      {
        "name": "/orders/{id}",
        "sub": "정규화"
      }
    ],
    "options": [
      {
        "label": "값 종류가 적은 것",
        "on": [
          0
        ],
        "note": "시계열이 적어 메트릭 차원에 알맞습니다."
      },
      {
        "label": "UserId를 차원으로",
        "on": [
          1
        ],
        "note": "시계열이 100만 개가 되어 비용이 폭발하고 추세도 안 보입니다."
      },
      {
        "label": "대신 로그 필드로",
        "on": [
          2
        ],
        "note": "Logs Insights에서 filter user_id로 검색합니다."
      },
      {
        "label": "URL 경로를 차원으로",
        "on": [
          3
        ],
        "note": "/orders/8841 같은 값을 /orders/{id}로 정규화하면 시계열이 1개입니다."
      }
    ]
  },
  "w10d4-1-dop-c02": {
    "boxes": [
      {
        "name": "Synthetics",
        "sub": "로봇이 가짜 요청"
      },
      {
        "name": "RUM",
        "sub": "진짜 사용자 트래픽"
      },
      {
        "name": "선제 탐지",
        "sub": "새벽에도 확인"
      },
      {
        "name": "현실 대표성",
        "sub": "실제 기기·네트워크·지역"
      }
    ],
    "options": [
      {
        "label": "능동 모니터링",
        "on": [
          0,
          2
        ],
        "note": "가용성 모니터링의 1차 방어선으로 장애를 먼저 발견합니다."
      },
      {
        "label": "수동 모니터링",
        "on": [
          1,
          3
        ],
        "note": "로봇이 흉내 못 내는 실제 사용자의 체감 성능을 봅니다."
      }
    ]
  },
  "w10d5-2-dop-c02": {
    "boxes": [
      {
        "name": "폴링",
        "sub": "외부 도구가 GetMetricData"
      },
      {
        "name": "Metric Streams",
        "sub": "Firehose로 푸시"
      },
      {
        "name": "API 한도·지연",
        "sub": ""
      },
      {
        "name": "거의 실시간",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "폴링",
        "on": [
          0,
          2
        ],
        "note": "계정마다 호출해 API 한도(throttling)와 폴링 주기만큼의 지연에 걸립니다."
      },
      {
        "label": "스트리밍",
        "on": [
          1,
          3
        ],
        "note": "각 계정의 Metric Streams가 Firehose를 거쳐 외부 대상으로 거의 실시간 푸시합니다."
      }
    ]
  },
  "w11d2-2-dop-c02": {
    "boxes": [
      {
        "name": "100 · /checkout/*",
        "sub": "reservoir 100, 100%"
      },
      {
        "name": "200 · /health",
        "sub": "0, 0%"
      },
      {
        "name": "9000 · Default *",
        "sub": "1, 5%"
      }
    ],
    "options": [
      {
        "label": "/checkout/pay 요청",
        "on": [
          0
        ],
        "note": "결제는 전부 추적합니다. 처음 맞은 규칙에서 끝납니다."
      },
      {
        "label": "/health 요청",
        "on": [
          1
        ],
        "note": "헬스체크는 추적에서 제외합니다."
      },
      {
        "label": "그 밖의 경로",
        "on": [
          2
        ],
        "note": "Default가 조금만(1개 + 5%) 수집합니다. 구체적 경로는 작은 숫자, *는 가장 큰 숫자를 줍니다."
      }
    ]
  },
  "w11d5-1-dop-c02": {
    "boxes": [
      {
        "name": "추적",
        "sub": "X-Ray / ADOT"
      },
      {
        "name": "메트릭",
        "sub": "CloudWatch / AMP"
      },
      {
        "name": "로그",
        "sub": "CloudWatch Logs / OpenSearch"
      },
      {
        "name": "AMG",
        "sub": "한 화면"
      }
    ],
    "options": [
      {
        "label": "AWS만, 간단하게",
        "on": [
          0,
          1,
          2
        ],
        "note": "추적은 X-Ray, 메트릭은 CloudWatch, 로그는 CloudWatch Logs."
      },
      {
        "label": "벤더 중립·오픈 생태계",
        "on": [
          0,
          1,
          2
        ],
        "note": "추적은 ADOT(OpenTelemetry), 메트릭은 AMP(Prometheus), 로그는 OpenSearch(전문 검색)."
      },
      {
        "label": "한 대시보드에 모은다",
        "on": [
          3
        ],
        "note": "AMG(Managed Grafana)가 여러 데이터 소스를 한 화면에 보여 줍니다."
      }
    ]
  },
  "w12d1-1-dop-c02": {
    "boxes": [
      {
        "name": "Default bus",
        "sub": "AWS 서비스 이벤트 자동 유입"
      },
      {
        "name": "Custom bus",
        "sub": "내 앱의 PutEvents"
      },
      {
        "name": "Partner bus",
        "sub": "Datadog · Auth0 같은 SaaS"
      },
      {
        "name": "중앙 버스",
        "sub": "다른 계정의 버스"
      }
    ],
    "options": [
      {
        "label": "AWS 서비스가 보낸다",
        "on": [
          0
        ],
        "note": "Default bus로 자동 유입됩니다."
      },
      {
        "label": "내 애플리케이션이 보낸다",
        "on": [
          1
        ],
        "note": "PutEvents로 Custom bus에 넣습니다."
      },
      {
        "label": "SaaS 파트너가 보낸다",
        "on": [
          2
        ],
        "note": "Partner bus로 들어옵니다."
      },
      {
        "label": "계정을 넘겨 모은다",
        "on": [
          3
        ],
        "note": "업무 계정 Rule의 Target을 중앙 버스로 두고, 받는 쪽 resource policy가 PutEvents를 허용해야 통과합니다."
      }
    ]
  },
  "w12d3-1-dop-c02": {
    "boxes": [
      {
        "name": "ELB health check",
        "sub": "앱만 멈춤"
      },
      {
        "name": "StatusCheckFailed_System",
        "sub": "호스트 고장"
      },
      {
        "name": "StatusCheckFailed_Instance",
        "sub": "OS·설정 문제"
      },
      {
        "name": "ASG 교체",
        "sub": ""
      },
      {
        "name": "ec2:recover",
        "sub": "ID·ENI·IP·EBS 유지"
      },
      {
        "name": "재부팅 또는 교체",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "앱만 멈췄다",
        "on": [
          0,
          3
        ],
        "note": "HTTP 200이 안 오면 ASG가 유예시간 뒤 교체합니다."
      },
      {
        "label": "AWS 호스트가 고장났다",
        "on": [
          1,
          4
        ],
        "note": "알람(2회 연속)이 ec2:recover로 새 장비에 옮기며 ID·ENI·IP·EBS를 유지합니다."
      },
      {
        "label": "인스턴스 내부 문제",
        "on": [
          2,
          5
        ],
        "note": "장비는 멀쩡하므로 recover는 소용없고 재부팅이나 교체를 합니다."
      }
    ]
  },
  "w13d1-1-dop-c02": {
    "boxes": [
      {
        "name": "RDS Multi-AZ",
        "sub": "동기 Standby 1, 읽기 불가"
      },
      {
        "name": "Multi-AZ DB 클러스터",
        "sub": "Writer + 읽기 가능한 Standby 2"
      },
      {
        "name": "Aurora",
        "sub": "공유 볼륨 6벌, Reader 0–15"
      }
    ],
    "options": [
      {
        "label": "기존 Multi-AZ",
        "on": [
          0
        ],
        "note": "읽을 수 없는 동기 Standby 하나입니다. 페일오버 60~120초."
      },
      {
        "label": "Multi-AZ DB 클러스터",
        "on": [
          1
        ],
        "note": "세 AZ에 Writer 하나와 읽을 수 있는 Standby 둘. 준동기라 Standby 하나만 확인하면 커밋하고, 페일오버는 35초 미만입니다."
      },
      {
        "label": "Aurora",
        "on": [
          2
        ],
        "note": "복제를 저장소가 맡습니다. 세 AZ에 6벌 사본(쓰기 4/6, 읽기 3/6)을 공유합니다."
      }
    ]
  },
  "w13d2-2-dop-c02": {
    "boxes": [
      {
        "name": "Active-Passive",
        "sub": "failover + 헬스 체크"
      },
      {
        "name": "Active-Active",
        "sub": "latency + 헬스 체크"
      },
      {
        "name": "Region A",
        "sub": "일하는 중"
      },
      {
        "name": "Region B",
        "sub": "대기 또는 일하는 중"
      }
    ],
    "options": [
      {
        "label": "Active-Passive",
        "on": [
          0,
          2,
          3
        ],
        "note": "한 리전만 트래픽을 받고 한 방향으로 복제합니다. 장애 시 B를 승격해야 해서 그 시간만큼 RTO가 생깁니다."
      },
      {
        "label": "Active-Active",
        "on": [
          1,
          2,
          3
        ],
        "note": "두 리전이 함께 받고 양방향으로 복제합니다. RTO가 0에 가깝지만 양쪽 쓰기 충돌을 풀어야 합니다."
      }
    ]
  },
  "w13d2-3-dop-c02": {
    "boxes": [
      {
        "name": "Region A Primary 키",
        "sub": "같은 ID mrk-…"
      },
      {
        "name": "Region B Replica 키",
        "sub": "같은 키 재료"
      },
      {
        "name": "암호화된 데이터",
        "sub": "복제됨"
      }
    ],
    "options": [
      {
        "label": "A에서 암호화하고 B로 복사한 데이터",
        "on": [
          0,
          1,
          2
        ],
        "note": "복제본 키로 B 리전에서 바로 복호화합니다."
      },
      {
        "label": "키 정책",
        "on": [
          0,
          1
        ],
        "note": "리전별로 독립이라 각자 유지합니다."
      }
    ]
  },
  "w13d3-2-dop-c02": {
    "boxes": [
      {
        "name": "Backup & Restore",
        "sub": "백업만, RTO 수 시간~수 일"
      },
      {
        "name": "Pilot Light",
        "sub": "데이터만, RTO 10~50분"
      },
      {
        "name": "Warm Standby",
        "sub": "축소된 전체, RTO 수 분"
      },
      {
        "name": "Multi-Site",
        "sub": "전체를 켜 둠, RTO 약 0"
      }
    ],
    "options": [
      {
        "label": "가장 싸게",
        "on": [
          0
        ],
        "note": "백업만 보관하고 앱·데이터는 꺼 둡니다."
      },
      {
        "label": "데이터는 상시 복제",
        "on": [
          1
        ],
        "note": "앱은 꺼 두고 데이터만 복제합니다."
      },
      {
        "label": "작게 실행",
        "on": [
          2
        ],
        "note": "축소된 전체를 실행합니다."
      },
      {
        "label": "가장 빠르게",
        "on": [
          3
        ],
        "note": "양쪽 전체 크기로 운영합니다. 비용이 가장 큽니다."
      }
    ]
  },
  "w14d2-2-dop-c02": {
    "boxes": [
      {
        "name": "Custom Action",
        "sub": "수동, 분석가가 클릭"
      },
      {
        "name": "Imported",
        "sub": "완전 자동, 모든 Finding"
      },
      {
        "name": "Automation Rule",
        "sub": "Security Hub 안에서 필드만 수정"
      },
      {
        "name": "EventBridge · Lambda · SSM",
        "sub": "리소스를 고침"
      }
    ],
    "options": [
      {
        "label": "Custom Action",
        "on": [
          0,
          3
        ],
        "note": "사람이 눌러 EventBridge로 보내고 SSM 런북이나 티켓을 실행합니다."
      },
      {
        "label": "Imported",
        "on": [
          1,
          3
        ],
        "note": "새·변경 Finding 전부가 자동으로 EventBridge를 거쳐 Lambda·SSM이 리소스를 고칩니다."
      },
      {
        "label": "Automation Rule",
        "on": [
          2
        ],
        "note": "EventBridge·Lambda 없이 Finding의 심각도·상태(SUPPRESSED)·메모만 바꿉니다. 리소스는 그대로입니다."
      }
    ]
  },
  "w15d2-1-dop-c02": {
    "boxes": [
      {
        "name": "Push",
        "sub": "AWS → 사내 인바운드"
      },
      {
        "name": "Pull",
        "sub": "사내 에이전트가 아웃바운드 443"
      },
      {
        "name": "방화벽",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "Push 방식",
        "on": [
          0,
          2
        ],
        "note": "AWS에서 사내로 들어오는 연결이 방화벽에 막힙니다."
      },
      {
        "label": "Pull 방식",
        "on": [
          1,
          2
        ],
        "note": "사내 에이전트(SSM·CodeDeploy)가 아웃바운드 HTTPS 443으로 걸고 같은 연결로 명령·파일을 받습니다. 인바운드 포트가 0개이지만 폴링만큼 늦을 수 있습니다."
      }
    ]
  },
  "w15d3-1-dop-c02": {
    "boxes": [
      {
        "name": "Cluster Autoscaler",
        "sub": "분 단위, ASG desired 증가"
      },
      {
        "name": "Karpenter",
        "sub": "초 단위, EC2 API 직접"
      },
      {
        "name": "정해진 타입",
        "sub": ""
      },
      {
        "name": "파드에 맞는 크기 · Spot",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "Cluster Autoscaler",
        "on": [
          0,
          2
        ],
        "note": "자리 없는 파드가 생기면 ASG의 desired를 올려 미리 정한 타입의 노드를 띄웁니다."
      },
      {
        "label": "Karpenter",
        "on": [
          1,
          3
        ],
        "note": "필요량을 계산해 ASG 없이 EC2 API를 직접 호출하고 파드에 맞는 크기를 On-Demand/Spot으로 그때그때 고릅니다."
      }
    ]
  },
  "w15d3-2-dop-c02": {
    "boxes": [
      {
        "name": "IRSA",
        "sub": "단계가 많다"
      },
      {
        "name": "Pod Identity",
        "sub": "연결 한 번"
      },
      {
        "name": "OIDC Provider",
        "sub": "클러스터마다 등록"
      },
      {
        "name": "Pod Identity Agent",
        "sub": "노드의 DaemonSet"
      }
    ],
    "options": [
      {
        "label": "IRSA",
        "on": [
          0,
          2
        ],
        "note": "OIDC Provider 등록, 신뢰 정책, ServiceAccount 어노테이션이 필요합니다."
      },
      {
        "label": "Pod Identity",
        "on": [
          1,
          3
        ],
        "note": "역할이 pods.eks.amazonaws.com을 신뢰하고 association 한 번이면 Agent가 자격 증명을 줍니다."
      }
    ]
  },
  "w15d4-2-dop-c02": {
    "boxes": [
      {
        "name": "add 50 (더하기)",
        "sub": "멱등하지 않음"
      },
      {
        "name": "set 150 (값 지정)",
        "sub": "멱등함"
      },
      {
        "name": "중복 이벤트",
        "sub": "두 번 도착"
      }
    ],
    "options": [
      {
        "label": "add 50이 두 번 온다",
        "on": [
          0,
          2
        ],
        "note": "100에서 150이 되고 중복되면 200이 됩니다. 의도는 150입니다."
      },
      {
        "label": "set 150이 두 번 온다",
        "on": [
          1,
          2
        ],
        "note": "몇 번 와도 150입니다. 처리한 이벤트 ID 기록과 재시도 횟수 제한을 더하면 더 안전합니다."
      }
    ]
  },
  "w16d1-1-dop-c02": {
    "boxes": [
      {
        "name": "All-at-once",
        "sub": "즉시 100%"
      },
      {
        "name": "Rolling",
        "sub": "배치씩"
      },
      {
        "name": "Blue/Green",
        "sub": "한 번에 전환"
      },
      {
        "name": "Canary",
        "sub": "10% 뒤 100%"
      },
      {
        "name": "Linear",
        "sub": "균등 증분"
      }
    ],
    "options": [
      {
        "label": "나쁜 배포의 영향을 가장 크게 받는다",
        "on": [
          0
        ],
        "note": "All-at-once는 즉시 100%라 영향 범위가 가장 넓습니다."
      },
      {
        "label": "배치 비율씩 바꾼다",
        "on": [
          1
        ],
        "note": "Rolling은 배치 단위로 새 버전을 늘립니다."
      },
      {
        "label": "전환 전 0%, 후 100%",
        "on": [
          2
        ],
        "note": "Blue/Green은 한 번에 전환하되 되돌리기가 빠릅니다."
      },
      {
        "label": "처음엔 10%만",
        "on": [
          3
        ],
        "note": "Canary는 소수로 먼저 확인한 뒤 전부 옮깁니다."
      },
      {
        "label": "증분 비율씩 점증",
        "on": [
          4
        ],
        "note": "Linear는 같은 폭으로 계단식 증가합니다."
      }
    ]
  },
  "w16d2-1-dop-c02": {
    "boxes": [
      {
        "name": "Route 53",
        "sub": "DNS 응답 변경"
      },
      {
        "name": "Global Accelerator",
        "sub": "고정 Anycast IP 2개"
      },
      {
        "name": "클라이언트 DNS 캐시",
        "sub": "TTL 동안 옛 IP"
      },
      {
        "name": "AWS 백본",
        "sub": "건강한 리전으로"
      }
    ],
    "options": [
      {
        "label": "Route 53 페일오버",
        "on": [
          0,
          2
        ],
        "note": "헬스 체크 실패 시 DNS 응답을 바꾸지만 클라이언트가 TTL 동안 옛 IP를 써 수십 초~수 분이 걸릴 수 있습니다."
      },
      {
        "label": "Global Accelerator 페일오버",
        "on": [
          1,
          3
        ],
        "note": "IP는 그대로 두고 DNS를 거치지 않으며 AWS 백본에서 건강한 리전으로 돌립니다."
      }
    ]
  },
  "w16d3-1-dop-c02": {
    "boxes": [
      {
        "name": "예방",
        "sub": "사건 전, 막기"
      },
      {
        "name": "탐지",
        "sub": "사건 중·직후, 알아채기"
      },
      {
        "name": "대응",
        "sub": "발견 후, 되돌리기"
      },
      {
        "name": "SCP·IAM·WAF",
        "sub": ""
      },
      {
        "name": "CloudTrail·Config·GuardDuty",
        "sub": ""
      },
      {
        "name": "EventBridge·Lambda·SSM",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "못 하게 막는다",
        "on": [
          0,
          3
        ],
        "note": "SCP, IAM, Permission Boundary, WAF, Shield가 예방입니다."
      },
      {
        "label": "알아챈다",
        "on": [
          1,
          4
        ],
        "note": "CloudTrail, Config, GuardDuty, Security Hub, Macie, Inspector가 탐지입니다."
      },
      {
        "label": "고친다",
        "on": [
          2,
          5
        ],
        "note": "EventBridge, Lambda, SSM Automation, Step Functions가 대응입니다."
      }
    ]
  },
  "w16d5-1-dop-c02": {
    "boxes": [
      {
        "name": "MOST cost-effective",
        "sub": "관리형 · 서버리스, 쓴 만큼 과금"
      },
      {
        "name": "LEAST operational overhead",
        "sub": "AWS 기본 통합 · 자동화"
      },
      {
        "name": "MINIMUM changes",
        "sub": "기존 구조 재사용 · 코드 그대로"
      },
      {
        "name": "늘 켜 두는 용량",
        "sub": ""
      },
      {
        "name": "직접 만든 스크립트",
        "sub": ""
      },
      {
        "name": "갈아엎기",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "MOST cost-effective",
        "on": [
          0,
          3
        ],
        "note": "관리형·서버리스로 쓴 만큼 내는 쪽이 늘 켜 두는 용량보다 유리합니다."
      },
      {
        "label": "LEAST operational overhead",
        "on": [
          1,
          4
        ],
        "note": "네이티브 통합과 자동화가 직접 만든 스크립트보다 유리합니다."
      },
      {
        "label": "MINIMUM changes",
        "on": [
          2,
          5
        ],
        "note": "기존 구조를 재사용하고 코드를 그대로 두는 쪽이 갈아엎기보다 유리합니다."
      }
    ]
  },
  "w13d1-4-dop-c02": {
    "boxes": [
      {
        "name": "RDS Multi-AZ",
        "sub": "동기 Primary + 읽기 불가 Standby"
      },
      {
        "name": "Multi-AZ DB 클러스터",
        "sub": "준동기, Standby 둘 중 하나만 확인"
      },
      {
        "name": "Aurora",
        "sub": "공유 클러스터 볼륨"
      },
      {
        "name": "복제 위치",
        "sub": ""
      }
    ],
    "options": [
      {
        "label": "RDS Multi-AZ",
        "on": [
          0,
          3
        ],
        "note": "복제는 DB가 통째로 합니다. 장애 시 DNS가 새 Primary로 바뀝니다."
      },
      {
        "label": "Multi-AZ DB 클러스터",
        "on": [
          1,
          3
        ],
        "note": "사본 3개 중 하나만 확인하면 커밋합니다."
      },
      {
        "label": "Aurora",
        "on": [
          2
        ],
        "note": "복제를 저장소가 맡습니다. 세 AZ에 6벌(AZ마다 2벌), 쓰기 4/6 · 읽기 3/6입니다."
      }
    ]
  },
};
