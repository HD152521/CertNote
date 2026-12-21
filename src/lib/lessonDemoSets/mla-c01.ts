import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-mla-c01' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d1-lifecycle-mla-c01": {
    "nodes": [
      {
        "name": "데이터",
        "sub": "S3·Glue·Ground Truth"
      },
      {
        "name": "학습",
        "sub": "Training Job·튜닝"
      },
      {
        "name": "평가·배포",
        "sub": "Clarify·엔드포인트"
      },
      {
        "name": "모니터링",
        "sub": "Model Monitor"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "데이터를 모으고 정제하고 라벨을 붙입니다"
      },
      {
        "active": [
          1
        ],
        "text": "알고리즘을 고르고 하이퍼파라미터를 튜닝해 학습합니다"
      },
      {
        "active": [
          2
        ],
        "text": "오프라인 지표와 편향을 점검하고 엔드포인트로 배포합니다"
      },
      {
        "active": [
          3
        ],
        "text": "운영 중 드리프트를 감시합니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "드리프트가 잡히면 데이터 단계로 돌아가 다시 돕니다 — 선형이 아니라 순환입니다"
      }
    ]
  },
  "w1d1-monitor-mla-c01": {
    "nodes": [
      {
        "name": "엔드포인트",
        "sub": "입출력 데이터 캡처"
      },
      {
        "name": "S3",
        "sub": "캡처 저장"
      },
      {
        "name": "Model Monitor",
        "sub": "baseline과 비교"
      },
      {
        "name": "CloudWatch·EventBridge",
        "sub": "알람 → 재학습"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "엔드포인트가 입출력을 S3에 캡처합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Model Monitor 스케줄이 학습 시점 baseline 통계와 비교합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "임계치를 넘으면 CloudWatch 알람이 울립니다"
      },
      {
        "active": [
          3
        ],
        "text": "EventBridge가 SageMaker Pipelines 재학습을 트리거할 수 있습니다"
      }
    ]
  },
  "w1d3-decide-mla-c01": {
    "nodes": [
      {
        "name": "요구사항",
        "sub": "시나리오 지문"
      },
      {
        "name": "AI 서비스",
        "sub": "가장 적은 노력"
      },
      {
        "name": "SageMaker",
        "sub": "커스텀 모델"
      },
      {
        "name": "ML 인프라",
        "sub": "직접 제어"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "표준 작업이라면 AI 서비스를 호출하는 것으로 끝냅니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "도메인 특화 데이터라 커스텀 모델이 필요하면 SageMaker로 갑니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "극한 최적화나 기존 EKS/ECS 위에 얹어야 할 때만 인프라 층을 직접 다룹니다"
      },
      {
        "active": [
          0
        ],
        "text": "답이 여러 개면 요구를 만족하는 가장 적은 노력·비용의 선택을 고릅니다"
      }
    ]
  },
  "w1d4-training-mla-c01": {
    "nodes": [
      {
        "name": "fit() 호출",
        "sub": "학습 요청"
      },
      {
        "name": "학습 인스턴스",
        "sub": "지정한 타입·개수"
      },
      {
        "name": "S3",
        "sub": "데이터·model.tar.gz"
      },
      {
        "name": "컨테이너",
        "sub": "학습 코드 실행"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "fit()을 부르면 지정한 타입·개수로 인스턴스를 프로비저닝합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "S3에서 학습 데이터를 다운로드하거나 스트리밍합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "컨테이너 안에서 학습 코드를 실행합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "모델 산출물 model.tar.gz를 S3에 저장합니다"
      },
      {
        "active": [
          1
        ],
        "text": "인스턴스가 자동 종료돼 학습 시간만큼만 과금됩니다"
      }
    ]
  },
  "w2d1-kinesis-mla-c01": {
    "nodes": [
      {
        "name": "프로듀서",
        "sub": "클릭스트림·IoT"
      },
      {
        "name": "KDS 샤드",
        "sub": "1초 미만 처리"
      },
      {
        "name": "소비자 앱들",
        "sub": "각자 오프셋으로 독립 소비"
      },
      {
        "name": "Firehose → S3",
        "sub": "버퍼링 후 적재"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "프로듀서가 Kinesis Data Streams의 샤드로 레코드를 보냅니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "실시간 대시보드나 ML 피처 파이프라인 같은 여러 앱이 각자 오프셋으로 읽습니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "Firehose가 스트림을 받아 버퍼 크기나 시간 중 먼저 도달하는 조건에 S3로 떨굽니다"
      },
      {
        "active": [
          3
        ],
        "text": "코드 없이 S3에 쌓기만 하면 되는 경우는 KDS 없이 Firehose만 써도 됩니다"
      }
    ]
  },
  "w2d2-pipeline-mla-c01": {
    "nodes": [
      {
        "name": "S3 원본",
        "sub": "raw 데이터"
      },
      {
        "name": "Glue Crawler",
        "sub": "스키마 자동 추론"
      },
      {
        "name": "Data Catalog",
        "sub": "메타데이터 저장소"
      },
      {
        "name": "Glue ETL Job",
        "sub": "Spark 서버리스 변환"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Crawler가 S3를 스캔해 스키마를 추론합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "카탈로그에 테이블을 만들어 \"무엇이 어디 있는지\"를 기록합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "ETL Job이 카탈로그 테이블을 읽어 데이터를 변환합니다"
      },
      {
        "active": [
          3,
          0
        ],
        "text": "변환 결과를 S3에 다시 쓰면 Athena나 SageMaker가 같은 카탈로그로 읽습니다"
      }
    ]
  },
  "w2d3-split-mla-c01": {
    "nodes": [
      {
        "name": "원본 데이터",
        "sub": "전체"
      },
      {
        "name": "train",
        "sub": "탐색·학습용"
      },
      {
        "name": "test",
        "sub": "평가용"
      },
      {
        "name": "특성 선택·변환 기준",
        "sub": "train에서만 도출"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "먼저 train/test를 나눕니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "탐색과 특성 선택, 변환 기준은 train에서만 도출합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "test에는 같은 기준을 적용만 합니다"
      },
      {
        "active": [
          0
        ],
        "text": "전체 데이터로 EDA한 뒤 나누면 이미 누수가 시작된 것입니다"
      }
    ]
  },
  "w2d4-gpu-mla-c01": {
    "nodes": [
      {
        "name": "S3 데이터",
        "sub": "CSV·단일 거대 파일"
      },
      {
        "name": "입력 경로",
        "sub": "포맷·입력 모드·샤딩"
      },
      {
        "name": "GPU",
        "sub": "한 배치 0.1초 계산"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "GPU가 한 배치를 0.1초에 계산하는데 데이터를 읽는 데 0.5초가 걸립니다"
      },
      {
        "active": [
          2
        ],
        "text": "GPU는 대부분의 시간을 놀게 됩니다(GPU starvation)"
      },
      {
        "active": [
          1
        ],
        "text": "Parquet 같은 효율적 포맷, Pipe·FastFile mode, 적절한 샤딩으로 입력을 먼저 빠르게 합니다"
      },
      {
        "active": [
          2
        ],
        "text": "병목이 입력인데 GPU만 키우는 것은 대부분 오답입니다"
      }
    ]
  },
  "w2d5-pipeline-mla-c01": {
    "nodes": [
      {
        "name": "S3 원본",
        "sub": "불변으로 쌓기"
      },
      {
        "name": "Glue",
        "sub": "카탈로그·변환"
      },
      {
        "name": "Parquet + 날짜 파티션",
        "sub": "재배치"
      },
      {
        "name": "Athena·SageMaker",
        "sub": "탐색과 학습"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "S3에 원본을 불변으로 쌓습니다"
      },
      {
        "active": [
          1
        ],
        "text": "Glue로 카탈로그화하고 변환합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Parquet + 날짜 파티셔닝으로 재배치합니다"
      },
      {
        "active": [
          3
        ],
        "text": "Athena로 탐색하고 SageMaker가 그대로 학습에 읽습니다"
      }
    ]
  },
  "w3d2-export-mla-c01": {
    "nodes": [
      {
        "name": "샘플 데이터",
        "sub": "화면에서 보는 데이터"
      },
      {
        "name": ".flow 청사진",
        "sub": "변환 정의"
      },
      {
        "name": "Processing Job",
        "sub": "전체 데이터에 적용"
      },
      {
        "name": "Feature Store·Pipelines",
        "sub": "재사용·재학습"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "화면의 샘플로 변환을 미리보며 flow를 설계합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "flow를 Processing Job으로 export해 전체 데이터에 같은 변환을 적용합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "특성을 Feature Store로, 변환을 Pipelines 단계로 내보낼 수도 있습니다"
      },
      {
        "active": [
          1
        ],
        "text": "flow를 다시 실행하면 새 데이터에도 같은 변환이 적용돼 재현성이 보장됩니다"
      }
    ]
  },
  "w3d3-skew-mla-c01": {
    "nodes": [
      {
        "name": "Feature Group",
        "sub": "하나의 특성 정의"
      },
      {
        "name": "온라인 스토어",
        "sub": "최신값 · 밀리초"
      },
      {
        "name": "오프라인 스토어",
        "sub": "S3 Parquet · 이력"
      },
      {
        "name": "학습·추론",
        "sub": "같은 정의를 공유"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "특성을 한 번 ingest합니다"
      },
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "SageMaker가 온라인에는 최신값을, 오프라인에는 이력을 자동 동기화합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "학습은 오프라인 스토어를 Athena로 쿼리해 데이터셋을 만듭니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "추론은 온라인 스토어에서 GetRecord로 같은 특성을 조회합니다"
      },
      {
        "active": [
          3
        ],
        "text": "같은 정의를 쓰므로 training/serving skew가 줄어듭니다"
      }
    ]
  },
  "w3d3-pit-mla-c01": {
    "nodes": [
      {
        "name": "학습 행",
        "sub": "예측 시점 T"
      },
      {
        "name": "특성 이력",
        "sub": "값이 바뀐 시각별 기록"
      },
      {
        "name": "시점 맞춘 조인",
        "sub": "T 이전 값만"
      },
      {
        "name": "학습셋",
        "sub": "낙관적이지 않은 숫자"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "학습 행마다 \"그 시점에 이미 알 수 있던 정보\"만 써야 합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "특성 이력에서 시점 T 이전의 최신 값만 골라 붙입니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "이렇게 만든 학습셋은 운영 때와 같은 조건이라 성능이 정직합니다"
      },
      {
        "active": [
          1
        ],
        "text": "최신값을 그대로 붙이면 미래 정보가 새어 백테스트가 부풀려집니다"
      }
    ]
  },
  "w3d4-split-mla-c01": {
    "nodes": [
      {
        "name": "원본 데이터",
        "sub": "불균형(사기 0.1%)"
      },
      {
        "name": "분할",
        "sub": "train / validation / test"
      },
      {
        "name": "train",
        "sub": "리샘플링 대상"
      },
      {
        "name": "validation·test",
        "sub": "운영 분포 그대로"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "리샘플링 전에 먼저 분할합니다"
      },
      {
        "active": [
          2
        ],
        "text": "SMOTE 같은 리샘플링은 학습 데이터에만 적용합니다"
      },
      {
        "active": [
          3
        ],
        "text": "검증·테스트는 실제 운영의 불균형을 그대로 둡니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "분할 전에 SMOTE를 돌리면 합성 샘플이 검증·테스트에 섞여 누수가 생깁니다"
      }
    ]
  },
  "w3d5-chain-mla-c01": {
    "nodes": [
      {
        "name": "분할",
        "sub": "가장 먼저"
      },
      {
        "name": "변환",
        "sub": "train에만 fit"
      },
      {
        "name": "Feature Store",
        "sub": "한 곳에서 정의"
      },
      {
        "name": "Clarify",
        "sub": "편향 측정"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "분할을 가장 먼저 합니다"
      },
      {
        "active": [
          1
        ],
        "text": "스케일러·인코더는 train에만 fit하고 test에는 transform만 합니다"
      },
      {
        "active": [
          2
        ],
        "text": "특성은 한 곳에서 정의해 학습과 추론이 함께 읽습니다"
      },
      {
        "active": [
          3
        ],
        "text": "편향은 모델을 만들기 전에 측정합니다"
      }
    ]
  },
  "w4d4-transfer-mla-c01": {
    "nodes": [
      {
        "name": "JumpStart",
        "sub": "사전학습 모델 허브"
      },
      {
        "name": "앞부분",
        "sub": "일반 특징 추출기"
      },
      {
        "name": "뒷부분",
        "sub": "작업별 분류 계층"
      },
      {
        "name": "내 데이터",
        "sub": "라벨이 적음"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "JumpStart 허브에서 사전학습 모델을 고릅니다"
      },
      {
        "active": [
          1
        ],
        "text": "앞부분(일반 특징 추출기)은 그대로 둡니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "뒷부분(작업별 분류 계층)을 내 데이터로 미세조정합니다"
      },
      {
        "active": [
          3
        ],
        "text": "라벨이 적어도 처음부터 학습하는 것보다 정확하고 빠릅니다"
      }
    ]
  },
  "w4d5-week-mla-c01": {
    "nodes": [
      {
        "name": "Training Job",
        "sub": "Estimator·입력 채널"
      },
      {
        "name": "알고리즘",
        "sub": "빌트인·프레임워크·JumpStart"
      },
      {
        "name": "튜닝(AMT)",
        "sub": "Bayesian·조기 종료·워밍 스타트"
      },
      {
        "name": "비용",
        "sub": "Spot·전이학습"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Estimator로 \"무엇을, 어디서, 어떻게\" 학습할지 작업을 던집니다"
      },
      {
        "active": [
          1
        ],
        "text": "문제 유형에 맞는 빌트인 알고리즘이나 사전학습 모델을 고릅니다"
      },
      {
        "active": [
          2
        ],
        "text": "Automatic Model Tuning으로 하이퍼파라미터를 탐색합니다"
      },
      {
        "active": [
          3
        ],
        "text": "Spot 체크포인트, 조기 종료, 전이학습으로 비용을 줄입니다"
      }
    ]
  },
  "w5d1-model-dir-mla-c01": {
    "nodes": [
      {
        "name": "학습 스크립트",
        "sub": "train.py"
      },
      {
        "name": "/opt/ml/model",
        "sub": "SM_MODEL_DIR"
      },
      {
        "name": "SageMaker",
        "sub": "학습 종료 시 처리"
      },
      {
        "name": "S3",
        "sub": "model.tar.gz"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "스크립트가 모델을 SM_MODEL_DIR에 저장합니다"
      },
      {
        "active": [
          2
        ],
        "text": "학습이 끝나면 SageMaker가 그 폴더를 가져갑니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "압축해 S3 출력 경로에 model.tar.gz로 올립니다"
      },
      {
        "active": [
          0
        ],
        "text": "다른 경로에 저장하면 올라가지 않아 학습 결과가 사라집니다"
      }
    ]
  },
  "w5d3-loop-mla-c01": {
    "nodes": [
      {
        "name": "학습 작업",
        "sub": "텐서를 S3에 저장"
      },
      {
        "name": "Debugger 규칙",
        "sub": "위반 감지"
      },
      {
        "name": "action",
        "sub": "StopTraining · SNS 알림"
      },
      {
        "name": "Profiler 리포트",
        "sub": "병목 진단"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "학습 중 텐서를 S3에 저장하고 규칙이 이를 평가합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "규칙이 위반되면 연결해 둔 action이 실행됩니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "StopTraining이면 남은 학습 시간만큼 비용이 절감됩니다"
      },
      {
        "active": [
          3
        ],
        "text": "Profiler는 병목을 진단하고, 파이프라인 개선은 사람이 합니다"
      },
      {
        "active": [
          1
        ],
        "text": "action 없이 규칙만 걸면 고리가 끊겨 리포트만 쌓이고 돈은 계속 나갑니다"
      }
    ]
  },
  "w5d4-kfold-mla-c01": {
    "nodes": [
      {
        "name": "데이터",
        "sub": "k조각으로 분할"
      },
      {
        "name": "검증 조각",
        "sub": "한 번씩 돌아가며"
      },
      {
        "name": "나머지 학습",
        "sub": "k−1조각"
      },
      {
        "name": "평균",
        "sub": "k개 성능"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "데이터를 k조각으로 나눕니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "각 조각을 한 번씩 검증으로 쓰고 나머지로 학습합니다"
      },
      {
        "active": [
          3
        ],
        "text": "k개 성능을 평균냅니다"
      },
      {
        "active": [
          3
        ],
        "text": "한 번만 나누는 운에 흔들리지 않아 데이터가 적을 때 특히 안정적입니다"
      }
    ]
  },
  "w6d2-three-mla-c01": {
    "nodes": [
      {
        "name": "Model",
        "sub": "아티팩트 + 컨테이너"
      },
      {
        "name": "EndpointConfig",
        "sub": "인스턴스 타입·수 · 가중치"
      },
      {
        "name": "Endpoint",
        "sub": "HTTPS 실체"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Model이 모델 아티팩트와 컨테이너를 정의합니다"
      },
      {
        "active": [
          1
        ],
        "text": "EndpointConfig가 인스턴스 타입·수와 ProductionVariant 가중치를 정합니다"
      },
      {
        "active": [
          2
        ],
        "text": "Endpoint가 이를 HTTPS 서비스로 띄웁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "구성을 분리해 두었기에 새 Config로 갈아끼우는 무중단 배포가 가능합니다"
      }
    ]
  },
  "w6d2-bluegreen-mla-c01": {
    "nodes": [
      {
        "name": "기존 Config",
        "sub": "현재 트래픽"
      },
      {
        "name": "새 EndpointConfig",
        "sub": "새 모델"
      },
      {
        "name": "update_endpoint",
        "sub": "전환 호출"
      },
      {
        "name": "Endpoint",
        "sub": "주소 유지"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          3
        ],
        "text": "엔드포인트는 기존 Config로 서비스 중입니다"
      },
      {
        "active": [
          1
        ],
        "text": "새 모델로 새 EndpointConfig를 만듭니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "update_endpoint로 새 Config로 전환합니다"
      },
      {
        "active": [
          3
        ],
        "text": "주소가 끊기지 않아 다운타임이 없습니다"
      }
    ]
  },
  "w6d4-batch-mla-c01": {
    "nodes": [
      {
        "name": "S3 입력",
        "sub": "대량 레코드"
      },
      {
        "name": "변환 클러스터",
        "sub": "InstanceCount 병렬"
      },
      {
        "name": "필터",
        "sub": "input_filter / output_filter"
      },
      {
        "name": "S3 출력",
        "sub": "예측 + ID"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "S3의 대량 입력을 클러스터가 병렬로 읽어 일괄 추론합니다"
      },
      {
        "active": [
          2
        ],
        "text": "모델에는 ID 열을 빼고 넣고 출력에는 ID를 남기도록 필터로 맞춥니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "입력 ID와 예측을 함께 S3에 씁니다"
      },
      {
        "active": [
          1
        ],
        "text": "작업이 끝나면 리소스를 모두 종료합니다"
      }
    ]
  },
  "w7d1-dag-mla-c01": {
    "nodes": [
      {
        "name": "전처리",
        "sub": "ProcessingStep"
      },
      {
        "name": "학습",
        "sub": "TrainingStep"
      },
      {
        "name": "평가",
        "sub": "ProcessingStep"
      },
      {
        "name": "조건 → 등록",
        "sub": "ConditionStep"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "데이터를 전처리합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "앞 단계의 properties를 입력으로 참조하면 DAG 엣지가 추론됩니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "학습한 모델을 평가합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "조건을 통과하면 모델을 등록합니다"
      }
    ]
  },
  "w7d2-approval-mla-c01": {
    "nodes": [
      {
        "name": "파이프라인",
        "sub": "모델 등록"
      },
      {
        "name": "Model Registry",
        "sub": "버전 · 메트릭 · 승인"
      },
      {
        "name": "검토자",
        "sub": "수동 승인"
      },
      {
        "name": "배포",
        "sub": "승인된 버전"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "파이프라인이 새 모델 버전(Model Package)을 그룹에 등록합니다"
      },
      {
        "active": [
          1
        ],
        "text": "승인 상태가 메타데이터로 붙습니다. 아티팩트는 S3에 그대로 있습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "검토자가 승인 상태를 바꿉니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "승인된 버전이 배포 대상이 됩니다"
      }
    ]
  },
  "w7d2-version-mla-c01": {
    "nodes": [
      {
        "name": "모델 패키지 그룹",
        "sub": "한 문제의 모델 계열"
      },
      {
        "name": "v1·v2·v3",
        "sub": "누적되는 버전"
      },
      {
        "name": "Approved 조회",
        "sub": "최근 승인 버전"
      },
      {
        "name": "엔드포인트",
        "sub": "배포 대상"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "그룹은 한 가지 문제를 푸는 모델 계열입니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "등록을 반복하면 버전이 쌓입니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "가장 최근 또는 승인된 버전을 조회합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "조회한 버전을 배포 대상으로 고릅니다"
      }
    ]
  },
  "w7d3-chain-mla-c01": {
    "nodes": [
      {
        "name": "코드 푸시",
        "sub": "개발자"
      },
      {
        "name": "Build 파이프라인",
        "sub": "CodePipeline → CodeBuild"
      },
      {
        "name": "Model Registry",
        "sub": "승인"
      },
      {
        "name": "Deploy 파이프라인",
        "sub": "EventBridge가 시작"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "코드를 푸시하면 CodePipeline이 CodeBuild로 SageMaker Pipeline을 실행합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "학습·평가를 통과한 모델이 Registry에 등록됩니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "승인 상태가 바뀌면 EventBridge가 잡아 Deploy 파이프라인을 시작합니다"
      },
      {
        "active": [
          3
        ],
        "text": "위는 코드 푸시, 아래는 모델 승인으로 트리거가 서로 다릅니다"
      }
    ]
  },
  "w7d5-chain-mla-c01": {
    "nodes": [
      {
        "name": "Pipelines",
        "sub": "워크플로를 코드로"
      },
      {
        "name": "Registry",
        "sub": "버전·승인"
      },
      {
        "name": "CI/CD",
        "sub": "커밋에서 배포까지"
      },
      {
        "name": "IaC·오케스트레이터",
        "sub": "표준화"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Pipelines로 워크플로를 DAG 코드로 정의합니다"
      },
      {
        "active": [
          1
        ],
        "text": "Registry로 버전과 승인을 관리합니다"
      },
      {
        "active": [
          2
        ],
        "text": "CI/CD로 커밋부터 배포까지 자동화합니다"
      },
      {
        "active": [
          3
        ],
        "text": "IaC와 오케스트레이터로 표준화합니다"
      }
    ]
  },
  "w8d1-flow-mla-c01": {
    "nodes": [
      {
        "name": "엔드포인트",
        "sub": "Data Capture"
      },
      {
        "name": "S3",
        "sub": "요청·응답 저장"
      },
      {
        "name": "Processing Job",
        "sub": "cron 스케줄로 실행"
      },
      {
        "name": "CloudWatch",
        "sub": "위반 시 알람"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "엔드포인트의 요청·응답을 S3에 캡처합니다"
      },
      {
        "active": [
          2
        ],
        "text": "학습 데이터로 만든 베이스라인(통계·제약)이 정상의 기준입니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "스케줄이 Processing Job을 띄워 최근 캡처를 베이스라인과 비교합니다"
      },
      {
        "active": [
          3
        ],
        "text": "제약 위반이 있으면 알람으로 알립니다"
      }
    ]
  },
  "w8d3-path-mla-c01": {
    "nodes": [
      {
        "name": "클라이언트",
        "sub": "요청"
      },
      {
        "name": "엔드포인트",
        "sub": "컨테이너 추론"
      },
      {
        "name": "CloudWatch",
        "sub": "메트릭·로그"
      },
      {
        "name": "알람·X-Ray",
        "sub": "자동 대응·추적"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "요청이 엔드포인트의 컨테이너를 거쳐 갑니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "호출과 인스턴스 상태가 CloudWatch 지표로, stdout/stderr가 Logs로 나갑니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "임계치를 넘으면 알람이 SNS나 Auto Scaling을 부릅니다"
      },
      {
        "active": [
          3
        ],
        "text": "다른 서비스와 엮여 지연이 불분명하면 X-Ray로 구간별 소요 시간을 봅니다"
      }
    ]
  },
  "w8d4-loop-mla-c01": {
    "nodes": [
      {
        "name": "Model Monitor",
        "sub": "드리프트 감지"
      },
      {
        "name": "EventBridge",
        "sub": "트리거"
      },
      {
        "name": "Pipelines",
        "sub": "재학습·평가·등록"
      },
      {
        "name": "재배포",
        "sub": "안전한 전환"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Model Monitor가 데이터/모델 품질 위반을 보고합니다"
      },
      {
        "active": [
          1
        ],
        "text": "EventBridge가 이벤트를 받아 파이프라인을 시작합니다"
      },
      {
        "active": [
          2
        ],
        "text": "처리 → 학습 → 평가 → 조건부 모델 등록이 자동으로 돕니다"
      },
      {
        "active": [
          3
        ],
        "text": "A/B·섀도 테스트나 가드레일로 안전하게 재배포합니다"
      },
      {
        "active": [
          0
        ],
        "text": "재배포된 모델을 다시 감시하며 루프가 닫힙니다"
      }
    ]
  },
  "w9d1-paths-mla-c01": {
    "nodes": [
      {
        "name": "사용자",
        "sub": "사용자 정책 · iam:PassRole"
      },
      {
        "name": "SageMaker",
        "sub": "CreateTrainingJob"
      },
      {
        "name": "실행 역할",
        "sub": "신뢰 + 권한 정책"
      },
      {
        "name": "S3·ECR·CloudWatch",
        "sub": "작업이 건드리는 리소스"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "사용자가 API로 작업을 만듭니다. 사용자 정책이 허용해야 합니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "실행 역할을 SageMaker에 넘겨주려면 iam:PassRole이 필요합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "SageMaker가 신뢰 정책에 따라 그 역할을 맡습니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "작업 중 S3·ECR·로그 접근은 실행 역할의 권한 정책으로 결정됩니다"
      }
    ]
  },
  "w9d3-doors-mla-c01": {
    "nodes": [
      {
        "name": "실행 역할",
        "sub": "IAM 정책"
      },
      {
        "name": "KMS 키",
        "sub": "키 정책"
      },
      {
        "name": "S3 암호화 데이터",
        "sub": "SSE-KMS"
      },
      {
        "name": "학습 작업",
        "sub": "읽기·쓰기"
      }
    ],
    "steps": [
      {
        "active": [
          3,
          0
        ],
        "text": "학습 작업은 실행 역할로 동작합니다"
      },
      {
        "active": [
          0
        ],
        "text": "첫 번째 문: 역할의 IAM 정책이 kms:Decrypt·GenerateDataKey를 허용해야 합니다"
      },
      {
        "active": [
          1
        ],
        "text": "두 번째 문: KMS 키 정책도 그 역할을 허용(또는 IAM 정책에 위임)해야 합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "두 문이 모두 열려야 암호화된 데이터를 읽고 쓸 수 있습니다"
      }
    ]
  },
  "w10d1-map-mla-c01": {
    "nodes": [
      {
        "name": "수집·저장",
        "sub": "S3·Kinesis·Glue"
      },
      {
        "name": "준비·특성",
        "sub": "Data Wrangler·Feature Store·Clarify"
      },
      {
        "name": "학습",
        "sub": "Training·알고리즘·AMT"
      },
      {
        "name": "평가",
        "sub": "지표·누수 점검"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "도메인 1: 데이터가 어디서 와서 어디에 쌓이는지 정리합니다"
      },
      {
        "active": [
          1
        ],
        "text": "변환 도구와 특성, 편향·설명가능성을 점검합니다"
      },
      {
        "active": [
          2
        ],
        "text": "도메인 2: 알고리즘을 고르고 입력 모드·Spot·튜닝으로 학습합니다"
      },
      {
        "active": [
          3
        ],
        "text": "불균형 여부에 맞는 지표로 평가합니다"
      }
    ]
  },
  "w10d2-map-mla-c01": {
    "nodes": [
      {
        "name": "배포",
        "sub": "추론 옵션·고급 배포"
      },
      {
        "name": "자동화",
        "sub": "Pipelines·Registry·CI/CD"
      },
      {
        "name": "감시",
        "sub": "Model Monitor·CloudWatch"
      },
      {
        "name": "보안·거버넌스",
        "sub": "IAM·VPC·KMS·CloudTrail"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "도메인 3: 요청 패턴으로 추론 옵션을 고릅니다"
      },
      {
        "active": [
          1
        ],
        "text": "배포를 손이 아니라 반복 가능한 파이프라인으로 만듭니다"
      },
      {
        "active": [
          2
        ],
        "text": "도메인 4: 배포 후 드리프트와 시스템 건강을 감시합니다"
      },
      {
        "active": [
          3
        ],
        "text": "권한·격리·암호화와 감사 도구로 통제합니다"
      }
    ]
  },
  "w10d5-time-mla-c01": {
    "nodes": [
      {
        "name": "문항 읽기",
        "sub": "질문·한정어 먼저"
      },
      {
        "name": "도메인 찍기",
        "sub": "서비스 지도의 어느 칸"
      },
      {
        "name": "소거",
        "sub": "조건을 어긴 보기 제거"
      },
      {
        "name": "표시하고 넘김",
        "sub": "문항당 평균 2분"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "질문 문장과 부정어·한정어(MOST·LEAST·TWO)를 먼저 읽습니다"
      },
      {
        "active": [
          1
        ],
        "text": "이 문항의 도메인과 정답을 가르는 키워드를 말로 정리합니다"
      },
      {
        "active": [
          2
        ],
        "text": "조건 하나라도 어기는 보기를 지웁니다"
      },
      {
        "active": [
          3
        ],
        "text": "막히면 즉시 찍고 표시하고 넘어갑니다. 한 문항에 5분 이상 쓰지 않습니다"
      }
    ]
  },
  "w11d1-rag-mla-c01": {
    "nodes": [
      {
        "name": "문서",
        "sub": "S3"
      },
      {
        "name": "청킹",
        "sub": "검색 단위"
      },
      {
        "name": "임베딩 모델",
        "sub": "고정 길이 벡터"
      },
      {
        "name": "벡터 저장소",
        "sub": "유사도 검색"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "문서를 청크로 나눕니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "임베딩 모델이 청크를 고정 길이 실수 벡터로 바꿉니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "벡터 인덱스에 저장하고, 질의도 같은 임베딩으로 바꿔 가까운 벡터를 찾습니다"
      },
      {
        "active": [
          3
        ],
        "text": "벡터 사이의 거리(코사인·유클리드)가 가까울수록 의미가 비슷하다고 봅니다"
      }
    ]
  },
  "w11d3-kb-mla-c01": {
    "nodes": [
      {
        "name": "데이터 소스",
        "sub": "S3 문서"
      },
      {
        "name": "파싱·청킹·임베딩",
        "sub": "벡터화"
      },
      {
        "name": "벡터 저장소",
        "sub": "문서 대응 유지"
      },
      {
        "name": "질의 → 생성",
        "sub": "유사 청크 검색 후 FM 응답"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "데이터 소스의 문서를 파싱하고 청킹합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "임베딩 모델로 벡터화해 벡터 저장소에 씁니다"
      },
      {
        "active": [
          3,
          2
        ],
        "text": "질의 때 질문을 같은 임베딩으로 바꿔 유사한 청크를 검색합니다"
      },
      {
        "active": [
          3
        ],
        "text": "검색된 청크를 근거로 FM이 응답을 생성합니다"
      }
    ]
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d2-learning-mla-c01": {
    "boxes": [
      {
        "name": "지도 학습",
        "sub": "정답 라벨 · XGBoost"
      },
      {
        "name": "비지도 학습",
        "sub": "구조 발견 · K-Means·PCA·RCF"
      },
      {
        "name": "강화 학습",
        "sub": "보상 · SageMaker RL"
      }
    ],
    "options": [
      {
        "label": "고객 이탈 예측",
        "on": [
          0
        ],
        "note": "과거 이탈 여부(라벨)가 있으니 지도 학습입니다"
      },
      {
        "label": "고객을 비슷한 그룹으로 묶기",
        "on": [
          1
        ],
        "note": "정답 그룹이 없으니 비지도(군집)입니다"
      },
      {
        "label": "게임 에이전트가 점수를 최대화",
        "on": [
          2
        ],
        "note": "시행착오와 보상으로 배우니 강화 학습입니다"
      }
    ]
  },
  "w1d2-metric-mla-c01": {
    "boxes": [
      {
        "name": "정밀도",
        "sub": "TP / (TP+FP)"
      },
      {
        "name": "재현율",
        "sub": "TP / (TP+FN)"
      },
      {
        "name": "F1",
        "sub": "정밀도·재현율의 조화평균"
      },
      {
        "name": "정확도",
        "sub": "(TP+TN) / 전체"
      }
    ],
    "options": [
      {
        "label": "사기 0.1%인데 전부 정상이라 예측",
        "on": [
          3
        ],
        "note": "정확도 99.9%여도 사기를 하나도 못 잡습니다. 불균형 데이터의 함정입니다"
      },
      {
        "label": "암 진단: 환자를 놓치면 안 됨",
        "on": [
          1
        ],
        "note": "놓친 환자(FN)가 가장 비싸니 재현율을 봅니다"
      },
      {
        "label": "오탐(FP)을 줄이고 싶다",
        "on": [
          0
        ],
        "note": "양성이라 한 것 중 진짜 양성 비율, 정밀도를 봅니다"
      },
      {
        "label": "정밀도와 재현율을 둘 다 신경 쓴다",
        "on": [
          2
        ],
        "note": "둘의 조화평균인 F1 하나로 요약합니다"
      }
    ]
  },
  "w1d3-layers-mla-c01": {
    "boxes": [
      {
        "name": "AI 서비스",
        "sub": "사전 학습 모델을 API로"
      },
      {
        "name": "SageMaker",
        "sub": "직접 모델을 만드는 곳"
      },
      {
        "name": "ML 인프라",
        "sub": "성능·비용을 직접 깎기"
      }
    ],
    "options": [
      {
        "label": "영어 리뷰의 감정 분석(표준 작업)",
        "on": [
          0
        ],
        "note": "API 호출 한 번으로 끝나는 표준 작업은 AI 서비스입니다"
      },
      {
        "label": "도메인 특화 데이터로 커스텀 모델",
        "on": [
          1
        ],
        "note": "표준 AI 서비스로 안 되면 SageMaker로 직접 만듭니다"
      },
      {
        "label": "극한 성능·비용 최적화, 기존 EKS/ECS 위의 ML",
        "on": [
          2
        ],
        "note": "바닥 인프라를 직접 다루는 층입니다"
      }
    ]
  },
  "w1d4-infer-mla-c01": {
    "boxes": [
      {
        "name": "실시간 엔드포인트",
        "sub": "상시 가동 · 밀리초"
      },
      {
        "name": "서버리스 추론",
        "sub": "유휴 비용 없음 · 콜드 스타트"
      },
      {
        "name": "배치 변환",
        "sub": "엔드포인트 불필요"
      },
      {
        "name": "비동기 추론",
        "sub": "큐 기반 · 결과는 S3"
      }
    ],
    "options": [
      {
        "label": "초당 수천 요청, 낮은 지연",
        "on": [
          0
        ],
        "note": "지속적인 저지연 요청은 실시간 엔드포인트입니다"
      },
      {
        "label": "가끔 들어오고 유휴 비용이 아깝다",
        "on": [
          1
        ],
        "note": "간헐적·예측 불가 트래픽은 서버리스입니다. 콜드 스타트는 감수합니다"
      },
      {
        "label": "하루 한 번 전체 고객 점수 매기기",
        "on": [
          2
        ],
        "note": "대량 일괄 추론은 배치 변환입니다"
      },
      {
        "label": "이미지·영상처럼 큰 입력에 처리가 오래 걸림",
        "on": [
          3
        ],
        "note": "큰 페이로드·긴 처리는 비동기 추론입니다"
      }
    ]
  },
  "w1d5-review-mla-c01": {
    "boxes": [
      {
        "name": "AI 서비스",
        "sub": "표준 작업 API"
      },
      {
        "name": "SageMaker 학습",
        "sub": "커스텀 모델"
      },
      {
        "name": "배치 변환",
        "sub": "일괄 추론"
      },
      {
        "name": "Model Monitor",
        "sub": "드리프트 감시"
      }
    ],
    "options": [
      {
        "label": "표준 감정 분석이 필요하다",
        "on": [
          0
        ],
        "note": "표준 작업은 AI 서비스 API 한 번이면 됩니다"
      },
      {
        "label": "도메인 특화 데이터로 모델을 만들어야 한다",
        "on": [
          1
        ],
        "note": "커스텀 모델은 SageMaker 학습 작업입니다"
      },
      {
        "label": "하루 한 번 전체 고객 점수를 매긴다",
        "on": [
          2
        ],
        "note": "엔드포인트 없이 일괄로 돌립니다"
      },
      {
        "label": "몇 달에 걸쳐 정확도가 서서히 떨어진다",
        "on": [
          3
        ],
        "note": "입력 분포 변화는 Model Monitor로 baseline과 비교합니다"
      }
    ]
  },
  "w2d1-ingest-mla-c01": {
    "boxes": [
      {
        "name": "Firehose",
        "sub": "코드 없이 S3 적재"
      },
      {
        "name": "Kinesis Data Streams",
        "sub": "1초 미만 · 다중 소비"
      },
      {
        "name": "Managed Flink",
        "sub": "스트림에 SQL 집계"
      },
      {
        "name": "DataSync·Transfer Family",
        "sub": "파일 서버·SFTP"
      },
      {
        "name": "DMS",
        "sub": "관계형 DB 지속 복제"
      }
    ],
    "options": [
      {
        "label": "끊임없이 흘러오는 데이터를 코드 없이 S3에 쌓기만",
        "on": [
          0
        ],
        "note": "서버리스 Firehose로 충분합니다"
      },
      {
        "label": "1초 미만 처리 + 여러 앱이 소비",
        "on": [
          1
        ],
        "note": "샤드 기반 Data Streams가 맞습니다"
      },
      {
        "label": "스트림에 SQL 집계가 필요",
        "on": [
          2
        ],
        "note": "Managed Service for Apache Flink(Flink SQL)입니다"
      },
      {
        "label": "온프레 파일 서버나 파트너 SFTP 업로드",
        "on": [
          3
        ],
        "note": "배치 수집은 DataSync, Transfer Family입니다"
      },
      {
        "label": "관계형 DB를 지속 복제(CDC)",
        "on": [
          4
        ],
        "note": "DMS로 변경분을 계속 복제합니다"
      }
    ]
  },
  "w2d2-tools-mla-c01": {
    "boxes": [
      {
        "name": "Glue Crawler",
        "sub": "스키마 자동 추론"
      },
      {
        "name": "Glue ETL Job",
        "sub": "Spark 기반 변환"
      },
      {
        "name": "Glue DataBrew",
        "sub": "노코드 정제"
      },
      {
        "name": "Data Catalog",
        "sub": "메타데이터 저장소"
      }
    ],
    "options": [
      {
        "label": "S3에 수천 개 파일이 있어 테이블을 일일이 정의하기 어렵다",
        "on": [
          0
        ],
        "note": "Crawler가 스캔해 테이블을 만들어 줍니다"
      },
      {
        "label": "Spark로 대규모 변환을 서버리스로 돌린다",
        "on": [
          1
        ],
        "note": "ETL Job은 Spark(또는 Python Shell, Ray) 기반입니다"
      },
      {
        "label": "코드 없이 시각적으로 데이터를 정제하고 싶다",
        "on": [
          2
        ],
        "note": "데이터 사이언티스트용 노코드 도구 DataBrew입니다"
      },
      {
        "label": "어떤 데이터가 어떤 스키마로 어디 있는지 알아야 한다",
        "on": [
          3
        ],
        "note": "Athena·SageMaker가 함께 읽는 메타데이터 저장소입니다"
      }
    ]
  },
  "w2d3-tool-mla-c01": {
    "boxes": [
      {
        "name": "Athena",
        "sub": "서버리스 · S3 직접 쿼리"
      },
      {
        "name": "Redshift",
        "sub": "OLAP 데이터웨어하우스 · MPP"
      }
    ],
    "options": [
      {
        "label": "S3 로그를 가끔 ad hoc으로 쿼리, 인프라 관리 없이",
        "on": [
          0
        ],
        "note": "서버리스에 스캔량 과금인 Athena가 맞습니다"
      },
      {
        "label": "데이터를 적재해 두고 복잡한 쿼리를 반복",
        "on": [
          1
        ],
        "note": "적재형 MPP 웨어하우스인 Redshift가 맞습니다. 배치 설계가 성능을 좌우합니다"
      }
    ]
  },
  "w2d4-input-mla-c01": {
    "boxes": [
      {
        "name": "File mode",
        "sub": "전체 복사 후 학습"
      },
      {
        "name": "Pipe mode",
        "sub": "S3에서 스트리밍"
      },
      {
        "name": "FastFile mode",
        "sub": "필요할 때 지연 로드"
      }
    ],
    "options": [
      {
        "label": "데이터가 디스크에 들어가고 완전 셔플이 중요",
        "on": [
          0
        ],
        "note": "디스크에 들어가는 중소 규모라면 File mode입니다"
      },
      {
        "label": "디스크에 안 들어가는 대용량을 순차 접근",
        "on": [
          1
        ],
        "note": "다운로드 대기 없이 스트리밍으로 공급합니다"
      },
      {
        "label": "디스크에 안 들어가고 일부 파일만 랜덤 접근",
        "on": [
          2
        ],
        "note": "File mode의 편의에 지연 로드를 더한 FastFile mode입니다"
      }
    ]
  },
  "w3d1-scaler-mla-c01": {
    "boxes": [
      {
        "name": "StandardScaler",
        "sub": "(x−평균)/표준편차"
      },
      {
        "name": "MinMaxScaler",
        "sub": "정확히 0~1"
      },
      {
        "name": "RobustScaler",
        "sub": "(x−중앙값)/IQR"
      },
      {
        "name": "스케일링 불필요",
        "sub": "결정트리·RF·XGBoost"
      }
    ],
    "options": [
      {
        "label": "정규분포에 가깝고 일반적인 기본값이 필요",
        "on": [
          0
        ],
        "note": "StandardScaler가 기본값입니다"
      },
      {
        "label": "범위가 명확하다(픽셀 0~255), 신경망 입력",
        "on": [
          1
        ],
        "note": "MinMaxScaler가 맞지만 이상치의 영향을 크게 받습니다"
      },
      {
        "label": "이상치가 많다",
        "on": [
          2
        ],
        "note": "중앙값과 IQR을 쓰는 RobustScaler는 이상치 영향을 적게 받습니다"
      },
      {
        "label": "결정트리·Random Forest·XGBoost",
        "on": [
          3
        ],
        "note": "분할 기준이 임계값 비교라 단위와 무관합니다"
      }
    ]
  },
  "w3d1-encode-mla-c01": {
    "boxes": [
      {
        "name": "One-Hot",
        "sub": "명목형 · 저카디널리티"
      },
      {
        "name": "Ordinal/Label",
        "sub": "서열형"
      },
      {
        "name": "타깃·빈도 인코딩",
        "sub": "고카디널리티 명목형"
      },
      {
        "name": "임베딩",
        "sub": "초고카디널리티"
      }
    ],
    "options": [
      {
        "label": "색상(빨강/파랑/초록) 같은 명목형",
        "on": [
          0
        ],
        "note": "순서가 없는 저카디널리티는 One-Hot입니다"
      },
      {
        "label": "저/중/고, S/M/L 같은 서열형",
        "on": [
          1
        ],
        "note": "순서를 그대로 살립니다. 명목형에 쓰면 가짜 순서를 학습합니다"
      },
      {
        "label": "범주가 아주 많은 명목형",
        "on": [
          2
        ],
        "note": "차원이 늘지 않지만 타깃 인코딩은 데이터 누수에 취약합니다"
      },
      {
        "label": "범주가 초고카디널리티",
        "on": [
          3
        ],
        "note": "딥러닝 임베딩이 맞지만 학습 데이터와 시간이 필요합니다"
      }
    ]
  },
  "w3d2-tool-mla-c01": {
    "boxes": [
      {
        "name": "Data Wrangler",
        "sub": "GUI·시각화·프로토타이핑"
      },
      {
        "name": "Glue / EMR",
        "sub": "대규모 분산 ETL"
      },
      {
        "name": "Athena CTAS",
        "sub": "순수 SQL 변환"
      },
      {
        "name": "Processing Job 직접",
        "sub": "이미 코드로 정리됨"
      },
      {
        "name": "Glue DataBrew",
        "sub": "노코드 범용 정제"
      }
    ],
    "options": [
      {
        "label": "빠른 시각적 탐색과 변환 프로토타이핑",
        "on": [
          0
        ],
        "note": "탐색과 설계 단계가 Data Wrangler의 강점입니다"
      },
      {
        "label": "대규모 분산 ETL",
        "on": [
          1
        ],
        "note": "분산 처리 엔진이 본업인 Glue(Spark)나 EMR입니다"
      },
      {
        "label": "순수 SQL 변환",
        "on": [
          2
        ],
        "note": "SQL만으로 충분하면 Athena CTAS입니다"
      },
      {
        "label": "이미 코드로 잘 정리된 파이프라인",
        "on": [
          3
        ],
        "note": "GUI 단계가 불필요하니 Processing Job을 직접 씁니다"
      },
      {
        "label": "노코드 + ML 밖의 데이터 프로파일링",
        "on": [
          4
        ],
        "note": "분석가용 범용 정제 도구 DataBrew입니다"
      }
    ]
  },
  "w3d3-store-mla-c01": {
    "boxes": [
      {
        "name": "온라인 스토어",
        "sub": "밀리초 · GetRecord"
      },
      {
        "name": "오프라인 스토어",
        "sub": "S3 · 전체 이력"
      }
    ],
    "options": [
      {
        "label": "실시간 추론에서 최신 특성 1건을 밀리초로 조회",
        "on": [
          0
        ],
        "note": "온라인 스토어의 키워드는 밀리초·실시간 추론·단건입니다"
      },
      {
        "label": "학습 데이터셋을 위해 전체 이력을 대량 조회",
        "on": [
          1
        ],
        "note": "오프라인 스토어를 Athena나 S3로 읽습니다"
      },
      {
        "label": "같은 특성을 학습과 추론에 일관되게 쓰고 싶다",
        "on": [
          0,
          1
        ],
        "note": "둘 다 활성화해 학습은 오프라인, 추론은 온라인에서 읽습니다"
      }
    ]
  },
  "w4d1-storage-mla-c01": {
    "boxes": [
      {
        "name": "S3",
        "sub": "기본값"
      },
      {
        "name": "FSx for Lustre",
        "sub": "반복 읽기에 강함"
      },
      {
        "name": "EFS",
        "sub": "공유 파일시스템"
      },
      {
        "name": "Pipe 모드",
        "sub": "스트리밍 입력"
      }
    ],
    "options": [
      {
        "label": "데이터 규모가 보통이고 반복 읽기가 적다",
        "on": [
          0
        ],
        "note": "S3가 기본값입니다. 작으면 File 모드로 충분합니다"
      },
      {
        "label": "수 TB를 여러 epoch 반복해 읽어 I/O가 병목",
        "on": [
          1
        ],
        "note": "한 번 올려두면 저지연 병렬 접근이 됩니다"
      },
      {
        "label": "데이터가 이미 EFS에 올라가 있다",
        "on": [
          2
        ],
        "note": "공유 파일시스템을 마운트해 씁니다"
      },
      {
        "label": "대용량이라 시작 지연과 디스크를 줄이고 싶다",
        "on": [
          3
        ],
        "note": "다운로드 대기 없이 S3에서 스트리밍으로 흘립니다"
      }
    ]
  },
  "w4d1-dist-mla-c01": {
    "boxes": [
      {
        "name": "ml.m5 범용 CPU",
        "sub": "XGBoost·Linear Learner"
      },
      {
        "name": "데이터 병렬",
        "sub": "데이터를 나눔"
      },
      {
        "name": "모델 병렬",
        "sub": "모델을 나눔"
      }
    ],
    "options": [
      {
        "label": "XGBoost, Linear Learner 같은 전통 ML",
        "on": [
          0
        ],
        "note": "범용 CPU 인스턴스가 기본값입니다"
      },
      {
        "label": "모델은 GPU 한 대에 들어가는데 데이터가 많아 느림",
        "on": [
          1
        ],
        "note": "같은 모델을 인스턴스마다 두고 데이터를 나눠 학습합니다"
      },
      {
        "label": "모델이 GPU 한 대의 메모리에 안 들어감",
        "on": [
          2
        ],
        "note": "모델 자체를 쪼개 여러 GPU에 배치합니다"
      }
    ]
  },
  "w4d2-algo-mla-c01": {
    "boxes": [
      {
        "name": "XGBoost",
        "sub": "테이블 분류·회귀"
      },
      {
        "name": "Linear Learner",
        "sub": "대규모 선형"
      },
      {
        "name": "Random Cut Forest",
        "sub": "이상 탐지"
      },
      {
        "name": "DeepAR",
        "sub": "시계열 예측"
      },
      {
        "name": "Factorization Machines",
        "sub": "희소 추천"
      },
      {
        "name": "BlazingText",
        "sub": "고속 텍스트"
      }
    ],
    "options": [
      {
        "label": "밀집 특성, 비선형 관계의 테이블 분류·회귀",
        "on": [
          0
        ],
        "note": "가장 많이 쓰는 만능 트리 알고리즘입니다"
      },
      {
        "label": "특성 수만 개·희소, 빠른 선형 모델",
        "on": [
          1
        ],
        "note": "로지스틱·선형 회귀로 대규모에 강합니다"
      },
      {
        "label": "드문 이상치를 찾는다(비지도)",
        "on": [
          2
        ],
        "note": "이상 탐지는 Random Cut Forest입니다"
      },
      {
        "label": "여러 시계열을 함께 예측",
        "on": [
          3
        ],
        "note": "다중 시계열 딥러닝 DeepAR입니다"
      },
      {
        "label": "사용자×아이템처럼 매우 희소한 추천",
        "on": [
          4
        ],
        "note": "희소 데이터 추천은 Factorization Machines입니다"
      },
      {
        "label": "단어 임베딩이나 대규모 텍스트 분류를 빠르게",
        "on": [
          5
        ],
        "note": "Word2Vec 기반의 BlazingText입니다"
      }
    ]
  },
  "w4d2-image-mla-c01": {
    "boxes": [
      {
        "name": "Image Classification",
        "sub": "이미지 1장 → 라벨 하나"
      },
      {
        "name": "Object Detection",
        "sub": "바운딩 박스 + 클래스"
      },
      {
        "name": "Semantic Segmentation",
        "sub": "픽셀별 클래스"
      }
    ],
    "options": [
      {
        "label": "\"이 사진이 불량품인가\"",
        "on": [
          0
        ],
        "note": "이미지 한 장에 라벨 하나면 분류입니다"
      },
      {
        "label": "\"사진 속 사람과 차량이 각각 어디 있나\"",
        "on": [
          1
        ],
        "note": "지문에 위치(where)가 나오면 분류는 탈락, 객체 탐지입니다"
      },
      {
        "label": "\"도로와 하늘 영역을 픽셀 단위로 나눠라\"",
        "on": [
          2
        ],
        "note": "픽셀 단위·영역 경계는 Semantic Segmentation입니다"
      }
    ]
  },
  "w4d3-strategy-mla-c01": {
    "boxes": [
      {
        "name": "Bayesian",
        "sub": "이전 결과로 다음 선택"
      },
      {
        "name": "Random",
        "sub": "독립 시도 · 병렬 쉬움"
      },
      {
        "name": "Grid",
        "sub": "전수 조사"
      },
      {
        "name": "Hyperband",
        "sub": "나쁜 구성 조기 중단"
      }
    ],
    "options": [
      {
        "label": "제한된 예산으로 효율적으로",
        "on": [
          0
        ],
        "note": "적은 횟수로 유망 영역을 좁히는 기본 답입니다"
      },
      {
        "label": "시도 간 의존 없이 최대한 병렬로 많이",
        "on": [
          1
        ],
        "note": "각 시도가 독립이라 병렬 확장이 자유롭습니다"
      },
      {
        "label": "값이 몇 개 안 되니 전부 확인",
        "on": [
          2
        ],
        "note": "전수 조사. SageMaker에서는 범주형 파라미터에만 씁니다"
      },
      {
        "label": "학습 1회가 수 시간인 딥러닝",
        "on": [
          3
        ],
        "note": "나쁜 구성을 초반에 끊어 자원을 재분배합니다"
      }
    ]
  },
  "w4d3-warm-mla-c01": {
    "boxes": [
      {
        "name": "IDENTICAL_DATA_AND_ALGORITHM",
        "sub": "데이터·알고리즘 동일"
      },
      {
        "name": "TRANSFER_LEARNING",
        "sub": "조건이 달라도 무방"
      }
    ],
    "options": [
      {
        "label": "하이퍼파라미터 범위만 조정해 이어서 탐색",
        "on": [
          0
        ],
        "note": "데이터와 알고리즘이 그대로일 때 씁니다"
      },
      {
        "label": "새 데이터가 추가됐거나 알고리즘을 바꿨다",
        "on": [
          1
        ],
        "note": "이전 지식만 참고합니다"
      }
    ]
  },
  "w4d4-cost-mla-c01": {
    "boxes": [
      {
        "name": "Managed Spot Training",
        "sub": "최대 90% 절감"
      },
      {
        "name": "조기 종료",
        "sub": "가망 없는 시도 중단"
      },
      {
        "name": "전이학습",
        "sub": "적은 데이터·짧은 학습"
      },
      {
        "name": "인스턴스 축소",
        "sub": "단가만 낮춤"
      }
    ],
    "options": [
      {
        "label": "중단을 감수하고 학습 비용을 최대한 줄이고 싶다",
        "on": [
          0
        ],
        "note": "체크포인트와 함께 쓰는 Spot이 가장 큰 절감입니다"
      },
      {
        "label": "튜닝 중 성과가 없는 시도에 돈이 샌다",
        "on": [
          1
        ],
        "note": "목표 지표가 가망 없으면 중간에 끊습니다"
      },
      {
        "label": "라벨이 적은데 정확한 모델이 필요하다",
        "on": [
          2
        ],
        "note": "사전학습 모델을 미세조정해 학습량 자체를 줄입니다"
      },
      {
        "label": "더 작은 인스턴스로 바꿔 비용을 줄인다",
        "on": [
          3
        ],
        "note": "학습 시간이 늘면 총비용은 그대로거나 늘 수 있습니다"
      }
    ]
  },
  "w5d1-level-mla-c01": {
    "boxes": [
      {
        "name": "내장 알고리즘",
        "sub": "데이터만"
      },
      {
        "name": "스크립트 모드",
        "sub": "스크립트 1개"
      },
      {
        "name": "컨테이너 확장",
        "sub": "+ requirements.txt"
      },
      {
        "name": "BYOC",
        "sub": "Docker 이미지 전체"
      }
    ],
    "options": [
      {
        "label": "표준 문제, 코드 작성 불요",
        "on": [
          0
        ],
        "note": "AWS가 관리하는 컨테이너에 데이터만 넘깁니다"
      },
      {
        "label": "PyTorch/TF 코드를 빠르게",
        "on": [
          1
        ],
        "note": ".py 파일 하나와 Estimator면 됩니다"
      },
      {
        "label": "프레임워크는 그대로, 파이썬 패키지만 추가",
        "on": [
          2
        ],
        "note": "source_dir에 requirements.txt를 넣으면 자동 설치됩니다"
      },
      {
        "label": "특수 런타임·시스템 패키지(apt)가 필요",
        "on": [
          3
        ],
        "note": "이미지를 직접 만들어 ECR에 올립니다"
      }
    ]
  },
  "w5d2-parallel-mla-c01": {
    "boxes": [
      {
        "name": "데이터 병렬",
        "sub": "처리량을 늘림"
      },
      {
        "name": "모델 병렬",
        "sub": "모델을 쪼갬"
      },
      {
        "name": "EFA",
        "sub": "노드 간 저지연 네트워크"
      },
      {
        "name": "FSx for Lustre",
        "sub": "데이터 공급 가속"
      },
      {
        "name": "S3 체크포인트",
        "sub": "재개 지점"
      }
    ],
    "options": [
      {
        "label": "모델은 들어가는데 학습이 너무 오래 걸린다",
        "on": [
          0
        ],
        "note": "\"더 빨리\"는 데이터 병렬입니다"
      },
      {
        "label": "out of memory, 모델이 너무 커서 안 들어간다",
        "on": [
          1
        ],
        "note": "\"안 들어가서\"는 모델 병렬입니다"
      },
      {
        "label": "GPU 활용률은 높은데 확장이 안 된다",
        "on": [
          2
        ],
        "note": "노드 간 all-reduce 통신이 병목입니다"
      },
      {
        "label": "GPU 활용률이 낮고 들쭉날쭉하다",
        "on": [
          3
        ],
        "note": "데이터 공급이 못 따라가는 것이니 FSx 캐시나 프리페치를 봅니다"
      },
      {
        "label": "장시간 학습이 중간에 통째로 날아갔다",
        "on": [
          4
        ],
        "note": "체크포인트를 S3에 주기적으로 저장하고 재개합니다"
      }
    ]
  },
  "w5d3-observe-mla-c01": {
    "boxes": [
      {
        "name": "Debugger",
        "sub": "모델 내부 텐서"
      },
      {
        "name": "Profiler",
        "sub": "시스템 자원"
      },
      {
        "name": "CloudWatch",
        "sub": "운영 메트릭·로그·알람"
      }
    ],
    "options": [
      {
        "label": "손실이 안 줄고 그래디언트가 소실·폭발한다",
        "on": [
          0
        ],
        "note": "학습 품질 증상은 Debugger입니다"
      },
      {
        "label": "GPU가 놀고 있다, 데이터 로딩이 느리다",
        "on": [
          1
        ],
        "note": "자원 증상은 Profiler입니다"
      },
      {
        "label": "작업 상태와 전체 추세를 보고 알람을 걸고 싶다",
        "on": [
          2
        ],
        "note": "운영 계층은 CloudWatch입니다"
      }
    ]
  },
  "w5d4-metric-mla-c01": {
    "boxes": [
      {
        "name": "재현율 · AUC-PR",
        "sub": "놓침(FN)을 줄임"
      },
      {
        "name": "정밀도",
        "sub": "거짓 경보(FP)를 줄임"
      },
      {
        "name": "F1",
        "sub": "둘 다 비슷하게"
      },
      {
        "name": "macro F1",
        "sub": "소수 클래스도 중요"
      },
      {
        "name": "임계값 조정",
        "sub": "재학습 없이 균형 변경"
      }
    ],
    "options": [
      {
        "label": "사기 탐지, 희귀 질병 선별",
        "on": [
          0
        ],
        "note": "놓치는 오류(FN)가 더 아프니 재현율이나 AUC-PR을 봅니다"
      },
      {
        "label": "스팸 필터, 자동 계정 정지",
        "on": [
          1
        ],
        "note": "거짓 경보(FP)가 더 아프니 정밀도를 봅니다"
      },
      {
        "label": "둘 다 비슷하게 아프고 데이터가 불균형",
        "on": [
          2
        ],
        "note": "정밀도와 재현율의 균형인 F1입니다"
      },
      {
        "label": "클래스가 여럿이고 소수 클래스도 중요",
        "on": [
          3
        ],
        "note": "클래스별 평균을 내는 macro F1입니다"
      },
      {
        "label": "재현율이 낮다. 모델을 다시 학습해야 하나?",
        "on": [
          4
        ],
        "note": "임계값은 운영 정책이라 재학습 없이 균형을 바꿀 수 있습니다"
      }
    ]
  },
  "w5d5-review-mla-c01": {
    "boxes": [
      {
        "name": "스크립트 모드",
        "sub": "프레임워크 코드 그대로"
      },
      {
        "name": "BYOC",
        "sub": "시스템 의존성"
      },
      {
        "name": "모델 병렬",
        "sub": "모델이 안 들어감"
      },
      {
        "name": "Profiler",
        "sub": "GPU가 노는지"
      },
      {
        "name": "임계값 조정",
        "sub": "재학습 없이 조정"
      }
    ],
    "options": [
      {
        "label": "PyTorch 스크립트를 최소 노력으로 학습",
        "on": [
          0
        ],
        "note": "프레임워크 코드 수준이면 스크립트 모드입니다"
      },
      {
        "label": "특정 드라이버·apt 패키지가 필요",
        "on": [
          1
        ],
        "note": "시스템 수준 요구는 BYOC입니다"
      },
      {
        "label": "모델이 GPU 메모리에 안 들어간다",
        "on": [
          2
        ],
        "note": "데이터 병렬이 아니라 모델 병렬입니다"
      },
      {
        "label": "비싼 GPU 활용률이 30%에 머문다",
        "on": [
          3
        ],
        "note": "GPU를 바꾸기 전에 Profiler로 병목을 찾습니다"
      },
      {
        "label": "재현율을 올리고 싶지만 재학습은 피하고 싶다",
        "on": [
          4
        ],
        "note": "임계값을 낮춰 정밀도와 맞바꿉니다"
      }
    ]
  },
  "w6d1-options-mla-c01": {
    "boxes": [
      {
        "name": "실시간 엔드포인트",
        "sub": "상시 가동 · 밀리초"
      },
      {
        "name": "서버리스 추론",
        "sub": "요청 때만 프로비저닝"
      },
      {
        "name": "비동기 추론",
        "sub": "큐 · 결과는 S3 · SNS 알림"
      },
      {
        "name": "배치 변환",
        "sub": "엔드포인트 없음"
      }
    ],
    "options": [
      {
        "label": "즉시 응답이 생명이다",
        "on": [
          0
        ],
        "note": "항상 켜진 인스턴스가 밀리초~초 단위로 응답합니다"
      },
      {
        "label": "트래픽이 들쭉날쭉하고 유휴가 많다",
        "on": [
          1
        ],
        "note": "인스턴스를 직접 관리하지 않고 요청 때만 컴퓨팅합니다"
      },
      {
        "label": "크고 오래 걸리는 요청",
        "on": [
          2
        ],
        "note": "큐에 넣고 순차 처리한 뒤 S3에 저장하고 SNS로 알립니다"
      },
      {
        "label": "S3의 전체 데이터셋을 한 번에",
        "on": [
          3
        ],
        "note": "일괄 추론 후 리소스를 모두 종료합니다"
      }
    ]
  },
  "w6d3-pattern-mla-c01": {
    "boxes": [
      {
        "name": "MME",
        "sub": "같은 컨테이너 · 수많은 모델"
      },
      {
        "name": "MCE",
        "sub": "다른 컨테이너 · 최대 15개"
      },
      {
        "name": "추론 파이프라인",
        "sub": "전처리→추론→후처리 체인"
      },
      {
        "name": "Inferentia",
        "sub": "딥러닝 추론 전용 칩"
      }
    ],
    "options": [
      {
        "label": "수백 개 모델을 엔드포인트 하나로",
        "on": [
          0
        ],
        "note": "공유 인스턴스로 서빙해 인스턴스 비용 폭발을 막습니다"
      },
      {
        "label": "TensorFlow와 PyTorch 모델을 한 엔드포인트에",
        "on": [
          1
        ],
        "note": "호출 때 어느 컨테이너를 쓸지 지정합니다"
      },
      {
        "label": "전처리+추론을 한 엔드포인트에서 순서대로",
        "on": [
          2
        ],
        "note": "2~15개 컨테이너를 선형 시퀀스로 묶습니다"
      },
      {
        "label": "딥러닝 추론 비용을 낮추고 싶다",
        "on": [
          3
        ],
        "note": "ml.inf1/inf2 칩. 모델을 Neuron으로 컴파일해야 합니다"
      }
    ]
  },
  "w6d3-inf-mla-c01": {
    "boxes": [
      {
        "name": "Inferentia",
        "sub": "추론 전용 칩"
      },
      {
        "name": "Elastic Inference",
        "sub": "레거시 · 신규 비권장"
      }
    ],
    "options": [
      {
        "label": "딥러닝 추론당 비용과 지연을 크게 낮추고 싶다",
        "on": [
          0
        ],
        "note": "동급 GPU 대비 추론당 비용이 낮습니다"
      },
      {
        "label": "오래된 자료에서 GPU 일부만 붙이는 방식이 정답으로 나온다",
        "on": [
          1
        ],
        "note": "EI는 신규 사용이 권장되지 않으며 Inferentia로 대체 안내됩니다"
      }
    ]
  },
  "w6d4-serverless-mla-c01": {
    "boxes": [
      {
        "name": "서버리스 추론",
        "sub": "유휴 비용 없음"
      },
      {
        "name": "실시간 엔드포인트",
        "sub": "상시 가동"
      },
      {
        "name": "비동기 추론",
        "sub": "큰 페이로드·긴 처리"
      }
    ],
    "options": [
      {
        "label": "엔드포인트가 대부분 유휴다",
        "on": [
          0
        ],
        "note": "손익분기 아래라 서버리스가 쌉니다"
      },
      {
        "label": "거의 항상 바쁘다",
        "on": [
          1
        ],
        "note": "고정 트래픽에서는 실시간이 더 쌉니다"
      },
      {
        "label": "요청이 크고 처리가 오래 걸린다",
        "on": [
          2
        ],
        "note": "서버리스가 아닌 비동기 추론의 영역입니다"
      }
    ]
  },
  "w6d5-map-mla-c01": {
    "boxes": [
      {
        "name": "실시간",
        "sub": "지속 · 저지연"
      },
      {
        "name": "서버리스",
        "sub": "간헐 · 콜드 스타트"
      },
      {
        "name": "비동기",
        "sub": "큰 입력 · 긴 처리"
      },
      {
        "name": "배치 변환",
        "sub": "대량 일괄"
      },
      {
        "name": "MME",
        "sub": "수많은 모델"
      }
    ],
    "options": [
      {
        "label": "초당 요청이 꾸준하고 지연이 중요",
        "on": [
          0
        ],
        "note": "실시간 엔드포인트와 Auto Scaling입니다"
      },
      {
        "label": "가끔 오는 요청, 유휴 비용 회피",
        "on": [
          1
        ],
        "note": "서버리스. 단 GPU는 쓸 수 없습니다"
      },
      {
        "label": "영상처럼 큰 입력, 오래 걸림",
        "on": [
          2
        ],
        "note": "비동기 추론입니다"
      },
      {
        "label": "하루 한 번 전체 데이터를 일괄 추론",
        "on": [
          3
        ],
        "note": "엔드포인트 없이 작업 후 종료합니다"
      },
      {
        "label": "수백 개 모델을 비용 효율적으로",
        "on": [
          4
        ],
        "note": "멀티모델 엔드포인트입니다"
      }
    ]
  },
  "w7d1-gate-mla-c01": {
    "boxes": [
      {
        "name": "ConditionStep",
        "sub": "품질 게이트"
      },
      {
        "name": "if_steps",
        "sub": "통과 시"
      },
      {
        "name": "else_steps",
        "sub": "미달 시"
      }
    ],
    "options": [
      {
        "label": "정확도가 임계값을 넘는다",
        "on": [
          0,
          1
        ],
        "note": "모델을 등록하는 단계로 진행합니다"
      },
      {
        "label": "임계값 미달, 등록만 건너뛰기",
        "on": [
          0,
          2
        ],
        "note": "else_steps를 비워 두면 됩니다"
      },
      {
        "label": "미달이면 파이프라인을 실패로 표시",
        "on": [
          0,
          2
        ],
        "note": "else_steps에 실패 단계를 명시해야 합니다"
      }
    ]
  },
  "w7d4-layer-mla-c01": {
    "boxes": [
      {
        "name": "CloudFormation·CDK",
        "sub": "무엇이 존재하는가"
      },
      {
        "name": "Step Functions",
        "sub": "여러 AWS 서비스 워크플로"
      },
      {
        "name": "MWAA",
        "sub": "파이썬 DAG(Airflow)"
      },
      {
        "name": "EventBridge",
        "sub": "언제 시작하는가"
      }
    ],
    "options": [
      {
        "label": "인프라를 코드로 재현 가능하게",
        "on": [
          0
        ],
        "note": "콘솔 클릭 대신 IaC로 환경 간 드리프트를 막습니다"
      },
      {
        "label": "Lambda·Glue·SageMaker를 분기·재시도와 함께 엮기",
        "on": [
          1
        ],
        "note": "상태 머신으로 여러 서비스를 오케스트레이션합니다"
      },
      {
        "label": "기존 Airflow DAG와 연산자를 그대로",
        "on": [
          2
        ],
        "note": "관리형 Airflow입니다"
      },
      {
        "label": "모델 승인 이벤트나 스케줄로 시작",
        "on": [
          3
        ],
        "note": "이벤트를 규칙으로 타깃에 라우팅할 뿐입니다"
      }
    ]
  },
  "w8d1-which-mla-c01": {
    "boxes": [
      {
        "name": "데이터 품질 모니터",
        "sub": "입력 분포"
      },
      {
        "name": "모델 품질 모니터",
        "sub": "정확도·F1 · ground truth"
      },
      {
        "name": "편향 드리프트",
        "sub": "Clarify · Day 2"
      },
      {
        "name": "피처 기여도 드리프트",
        "sub": "Clarify · Day 2"
      }
    ],
    "options": [
      {
        "label": "입력 피처의 분포가 학습 때와 달라졌나",
        "on": [
          0
        ],
        "note": "라벨 없이 입력만 보면 됩니다"
      },
      {
        "label": "실제 정확도가 떨어지는지",
        "on": [
          1
        ],
        "note": "나중에 수집한 정답을 예측과 짝지어야 합니다"
      },
      {
        "label": "특정 그룹에 대한 공정성 변화",
        "on": [
          2
        ],
        "note": "Clarify 편향 드리프트 모니터입니다"
      },
      {
        "label": "피처 중요도의 변화",
        "on": [
          3
        ],
        "note": "Clarify 피처 기여도 모니터입니다"
      }
    ]
  },
  "w8d2-monitor-mla-c01": {
    "boxes": [
      {
        "name": "Data Quality",
        "sub": "입력 분포"
      },
      {
        "name": "Model Quality",
        "sub": "ground truth 필요"
      },
      {
        "name": "Bias Drift",
        "sub": "공정성 변화 · facet 지정"
      },
      {
        "name": "Feature Attribution Drift",
        "sub": "피처 중요도 · 라벨 불필요"
      }
    ],
    "options": [
      {
        "label": "운영 중 특정 인구 그룹에 대한 공정성 변화",
        "on": [
          2
        ],
        "note": "사후 편향 지표를 주기적으로 재계산합니다"
      },
      {
        "label": "운영 중 각 피처의 중요도 변화",
        "on": [
          3
        ],
        "note": "베이스라인 대비 중요도 순위·크기를 봅니다"
      },
      {
        "label": "정확도가 실제로 떨어지는지",
        "on": [
          1
        ],
        "note": "정답이 필요한 모델 품질 모니터입니다"
      },
      {
        "label": "입력 분포가 변했는지",
        "on": [
          0
        ],
        "note": "데이터 품질 모니터입니다"
      }
    ]
  },
  "w8d4-deploy-mla-c01": {
    "boxes": [
      {
        "name": "A/B 테스트",
        "sub": "트래픽 분할 · 실응답"
      },
      {
        "name": "섀도 테스트",
        "sub": "사본만 · 실응답 없음"
      },
      {
        "name": "Blue/Green 카나리·선형",
        "sub": "점진 전환"
      }
    ],
    "options": [
      {
        "label": "기존 90%, 새 모델 10%로 비즈니스 지표를 비교",
        "on": [
          0
        ],
        "note": "일부 실사용자에게 새 모델 응답이 실제로 나갑니다"
      },
      {
        "label": "사용자에게 영향 없이 새 모델 응답만 검증",
        "on": [
          1
        ],
        "note": "운영 트래픽 사본을 새 모델에도 보냅니다"
      },
      {
        "label": "전면 교체를 안전하게",
        "on": [
          2
        ],
        "note": "새 환경을 띄워 한 번에 또는 카나리·선형으로 전환합니다"
      }
    ]
  },
  "w8d5-which-mla-c01": {
    "boxes": [
      {
        "name": "Model Monitor",
        "sub": "데이터·모델 품질"
      },
      {
        "name": "Clarify 모니터",
        "sub": "편향·피처 기여도"
      },
      {
        "name": "CloudWatch·X-Ray",
        "sub": "지연·오류·트레이스"
      },
      {
        "name": "재학습 루프",
        "sub": "Pipelines + 안전 배포"
      }
    ],
    "options": [
      {
        "label": "입력 분포나 정확도가 변했다",
        "on": [
          0
        ],
        "note": "캡처 → 베이스라인 → 스케줄 비교입니다"
      },
      {
        "label": "공정성이나 피처 중요도가 변했다",
        "on": [
          1
        ],
        "note": "Clarify 기반 모니터입니다"
      },
      {
        "label": "지연이 늘고 5xx 오류가 난다",
        "on": [
          2
        ],
        "note": "시스템 건강 문제는 CloudWatch와 X-Ray입니다"
      },
      {
        "label": "감지 이후 자동 대응이 필요하다",
        "on": [
          3
        ],
        "note": "이벤트로 파이프라인을 돌리고 A/B·섀도로 재배포합니다"
      }
    ]
  },
  "w9d2-levels-mla-c01": {
    "boxes": [
      {
        "name": "기본",
        "sub": "AWS 관리 네트워크"
      },
      {
        "name": "VPC 모드",
        "sub": "내 서브넷·보안 그룹의 ENI"
      },
      {
        "name": "네트워크 격리",
        "sub": "아웃바운드 전면 차단"
      }
    ],
    "options": [
      {
        "label": "특별한 요구 없이 학습",
        "on": [
          0
        ],
        "note": "필요하면 인터넷에 접근할 수 있습니다"
      },
      {
        "label": "사설 DB나 내부 리소스에 접근해야 한다",
        "on": [
          1
        ],
        "note": "VpcConfig로 서브넷과 보안 그룹을 지정합니다"
      },
      {
        "label": "컨테이너가 외부로 아무것도 못 나가야 한다",
        "on": [
          2
        ],
        "note": "인터넷은 물론 VPC 내부 호출도 막힙니다"
      }
    ]
  },
  "w9d2-endpoint-mla-c01": {
    "boxes": [
      {
        "name": "게이트웨이 엔드포인트",
        "sub": "S3 · 라우팅 테이블"
      },
      {
        "name": "인터페이스 엔드포인트",
        "sub": "PrivateLink · ENI"
      }
    ],
    "options": [
      {
        "label": "인터넷 없이 S3 접근",
        "on": [
          0
        ],
        "note": "S3는 게이트웨이 엔드포인트입니다"
      },
      {
        "label": "인터넷 없이 SageMaker API·ECR 호출",
        "on": [
          1
        ],
        "note": "ENI의 프라이빗 IP로 이어지며 프라이빗 DNS가 이름을 풀어 줍니다"
      }
    ]
  },
  "w9d4-spot-mla-c01": {
    "boxes": [
      {
        "name": "Managed Spot Training",
        "sub": "재개 가능한 학습 · 최대 90% 절감"
      },
      {
        "name": "온디맨드",
        "sub": "완료 시각이 중요"
      }
    ],
    "options": [
      {
        "label": "중단돼도 재개할 수 있는 장시간 학습",
        "on": [
          0
        ],
        "note": "체크포인트와 함께 쓰면 비용이 크게 줄어듭니다"
      },
      {
        "label": "마감이 빡빡해 지연되면 안 되는 학습",
        "on": [
          1
        ],
        "note": "Spot은 완료 시각을 보장하지 않습니다"
      }
    ]
  },
  "w9d4-idle-mla-c01": {
    "boxes": [
      {
        "name": "서버리스 추론",
        "sub": "간헐 트래픽"
      },
      {
        "name": "Auto Scaling",
        "sub": "변동 트래픽"
      },
      {
        "name": "MME",
        "sub": "수많은 모델 통합"
      },
      {
        "name": "배치 변환",
        "sub": "일괄 작업"
      }
    ],
    "options": [
      {
        "label": "트래픽이 0인 구간이 길다",
        "on": [
          0
        ],
        "note": "유휴 비용을 없앱니다"
      },
      {
        "label": "시간대별로 요청량이 출렁인다",
        "on": [
          1
        ],
        "note": "인스턴스 수를 트래픽에 맞춥니다"
      },
      {
        "label": "호출이 드문 모델이 수십~수백 개",
        "on": [
          2
        ],
        "note": "엔드포인트와 인스턴스를 공유합니다"
      },
      {
        "label": "하루 한 번 전체 데이터를 처리",
        "on": [
          3
        ],
        "note": "작업이 끝나면 리소스를 모두 종료합니다"
      }
    ]
  },
  "w9d5-axes-mla-c01": {
    "boxes": [
      {
        "name": "권한",
        "sub": "사용자 정책 · 실행 역할 · PassRole"
      },
      {
        "name": "네트워크",
        "sub": "VPC 모드 · 엔드포인트 · 격리"
      },
      {
        "name": "암호화",
        "sub": "KMS · Secrets"
      },
      {
        "name": "비용",
        "sub": "Spot · MME · 서버리스 · 자동 종료"
      }
    ],
    "options": [
      {
        "label": "사용자 정책이냐 실행 역할이냐",
        "on": [
          0
        ],
        "note": "두 경로를 분리해서 진단합니다"
      },
      {
        "label": "인터넷 없이 학습, S3 접근 필요",
        "on": [
          1
        ],
        "note": "게이트웨이 엔드포인트를 둡니다"
      },
      {
        "label": "kms:Decrypt인데도 거부",
        "on": [
          2
        ],
        "note": "IAM 정책과 키 정책 양쪽을 확인합니다"
      },
      {
        "label": "안 끈 리소스가 비용을 먹는다",
        "on": [
          3
        ],
        "note": "자동 종료와 비용 모니터링을 갖춥니다"
      }
    ]
  },
  "w10d3-map-mla-c01": {
    "boxes": [
      {
        "name": "도메인 1",
        "sub": "데이터 준비 28%"
      },
      {
        "name": "도메인 2",
        "sub": "모델 개발 26%"
      },
      {
        "name": "도메인 3",
        "sub": "배포 22%"
      },
      {
        "name": "도메인 4",
        "sub": "모니터링·보안 24%"
      }
    ],
    "options": [
      {
        "label": "S3·Glue·Feature Store·Clarify 단서",
        "on": [
          0
        ],
        "note": "수집, 변환, 특성, 편향이 나오면 이 칸입니다"
      },
      {
        "label": "알고리즘·튜닝·평가 지표 단서",
        "on": [
          1
        ],
        "note": "학습과 평가의 칸입니다"
      },
      {
        "label": "추론 옵션·Pipelines·CI/CD 단서",
        "on": [
          2
        ],
        "note": "배포와 오케스트레이션의 칸입니다"
      },
      {
        "label": "Model Monitor·IAM·KMS·비용 단서",
        "on": [
          3
        ],
        "note": "운영과 보안, 유지보수의 칸입니다"
      }
    ]
  },
  "w10d4-translate-mla-c01": {
    "boxes": [
      {
        "name": "Recall·F1·AUC",
        "sub": "불균형 지표"
      },
      {
        "name": "DeepAR·RCF·K-Means·PCA",
        "sub": "알고리즘 매핑"
      },
      {
        "name": "서버리스·비동기·배치",
        "sub": "0까지 줄여야 할 때"
      },
      {
        "name": "MME·Inferentia",
        "sub": "비용 절감"
      }
    ],
    "options": [
      {
        "label": "사기·질병·이탈처럼 불균형, 놓치면 안 됨",
        "on": [
          0
        ],
        "note": "Accuracy가 아니라 Recall·F1·AUC입니다"
      },
      {
        "label": "시계열·이상치·군집·차원 축소",
        "on": [
          1
        ],
        "note": "시계열=DeepAR, 이상치=RCF, 군집=K-Means, 차원축소=PCA"
      },
      {
        "label": "트래픽이 0까지 떨어지니 0대로 스케일하라",
        "on": [
          2
        ],
        "note": "일반 실시간 엔드포인트는 최소 1대를 유지합니다. 0이 필요하면 서버리스·비동기·배치"
      },
      {
        "label": "동종 다수 모델, 딥러닝 추론 비용",
        "on": [
          3
        ],
        "note": "동종 다수 모델은 MME, 딥러닝 추론은 Inferentia"
      }
    ]
  },
  "w11d1-chunk-mla-c01": {
    "boxes": [
      {
        "name": "기본",
        "sub": "약 300토큰"
      },
      {
        "name": "고정 크기",
        "sub": "토큰·겹침 지정"
      },
      {
        "name": "계층형",
        "sub": "부모-자식"
      },
      {
        "name": "시맨틱",
        "sub": "의미 거리 · FM 비용 추가"
      },
      {
        "name": "없음",
        "sub": "문서 1개 = 청크 1개"
      }
    ],
    "options": [
      {
        "label": "일반 문서로 빠르게 시작",
        "on": [
          0
        ],
        "note": "문장 경계를 지키며 약 300토큰으로 나눕니다"
      },
      {
        "label": "길이가 비슷한 문서, 튜닝이 필요",
        "on": [
          1
        ],
        "note": "최대 토큰과 겹침 비율을 직접 정합니다"
      },
      {
        "label": "정밀 검색 + 넓은 문맥이 모두 필요",
        "on": [
          2
        ],
        "note": "자식으로 검색하고 부모로 교체해 전달합니다"
      },
      {
        "label": "주제가 자주 바뀌는 문서",
        "on": [
          3
        ],
        "note": "문장 간 의미 거리로 경계를 정하지만 FM 호출 비용이 듭니다"
      },
      {
        "label": "이미 잘게 나눈 문서",
        "on": [
          4
        ],
        "note": "인용에 페이지 번호를 표시할 수 없습니다"
      }
    ]
  },
  "w11d2-ladder-mla-c01": {
    "boxes": [
      {
        "name": "프롬프트 엔지니어링",
        "sub": "항상 먼저"
      },
      {
        "name": "RAG",
        "sub": "최신·사내 지식 · 출처 인용"
      },
      {
        "name": "지도 파인튜닝",
        "sub": "말투·형식·작업 정확도"
      },
      {
        "name": "강화 파인튜닝",
        "sub": "Lambda 보상 함수"
      },
      {
        "name": "증류",
        "sub": "큰 모델 품질을 작은 모델로"
      }
    ],
    "options": [
      {
        "label": "지시·예시·출력 형식부터 조정",
        "on": [
          0
        ],
        "note": "데이터가 필요 없고 비용이 가장 낮습니다"
      },
      {
        "label": "지식이 자주 바뀌고 출처 인용이 필요",
        "on": [
          1
        ],
        "note": "문서를 벡터 저장소에 두고 검색합니다"
      },
      {
        "label": "말투·형식을 바꾸고 지식은 안정적",
        "on": [
          2
        ],
        "note": "라벨 있는 프롬프트-응답 쌍이 필요합니다"
      },
      {
        "label": "정답을 규칙·함수로 채점할 수 있다",
        "on": [
          3
        ],
        "note": "입출력 쌍 대신 보상 함수로 점수화합니다"
      },
      {
        "label": "큰 모델 품질이 필요한데 비용·지연이 문제",
        "on": [
          4
        ],
        "note": "교사 응답으로 학생 모델을 미세 조정해 이후 추론이 저렴합니다"
      }
    ]
  },
  "w11d4-deploy-mla-c01": {
    "boxes": [
      {
        "name": "Bedrock 계열",
        "sub": "서버 관리 없음"
      },
      {
        "name": "SageMaker AI",
        "sub": "모델 직접 제어"
      }
    ],
    "options": [
      {
        "label": "서버 관리가 싫다",
        "on": [
          0
        ],
        "note": "관리형으로 호출합니다"
      },
      {
        "label": "모델·컨테이너를 직접 제어해야 한다",
        "on": [
          1
        ],
        "note": "지연·트래픽·운영 인력에 맞춰 직접 구성합니다"
      }
    ]
  },
  "w11d5-guard-mla-c01": {
    "boxes": [
      {
        "name": "민감 정보 필터",
        "sub": "PII·정규식 · 차단/마스킹"
      },
      {
        "name": "문맥 근거 확인",
        "sub": "RAG 환각"
      },
      {
        "name": "거부 주제·단어 필터",
        "sub": "다루지 않을 주제"
      },
      {
        "name": "프롬프트 공격",
        "sub": "탈옥·주입"
      }
    ],
    "options": [
      {
        "label": "응답에서 주민등록번호를 가리고 싶다",
        "on": [
          0
        ],
        "note": "탐지해 차단하거나 마스킹합니다"
      },
      {
        "label": "RAG 답이 문서에 없는 말을 한다",
        "on": [
          1
        ],
        "note": "검색된 원문에 근거하지 않으면 환각으로 봅니다"
      },
      {
        "label": "경쟁사 이름을 금지하고 싶다",
        "on": [
          2
        ],
        "note": "단어 필터 또는 거부 주제입니다"
      },
      {
        "label": "지시를 우회하려는 입력을 막고 싶다",
        "on": [
          3
        ],
        "note": "콘텐츠 필터의 한 범주입니다"
      }
    ]
  },
  "w11d5-cost-mla-c01": {
    "boxes": [
      {
        "name": "프롬프트 캐싱",
        "sub": "반복 앞부분 캐시"
      },
      {
        "name": "작은 모델·증류",
        "sub": "목표 품질을 넘는 최소 모델"
      },
      {
        "name": "배치 추론",
        "sub": "실시간 불필요"
      },
      {
        "name": "출력 길이·검색 결과 수",
        "sub": "maxTokens·numberOfResults"
      }
    ],
    "options": [
      {
        "label": "긴 시스템 프롬프트가 매번 반복된다",
        "on": [
          0
        ],
        "note": "정적 내용을 앞에, 가변 내용을 뒤에 두고 체크포인트를 정적 부분 끝에 둡니다"
      },
      {
        "label": "비용이 토큰에 비례해 커진다",
        "on": [
          1
        ],
        "note": "가장 작은 모델이나 증류로 품질을 옮깁니다"
      },
      {
        "label": "실시간 응답이 필요 없다",
        "on": [
          2
        ],
        "note": "비동기 대량 처리입니다. 단 배치 추론에는 프롬프트 캐싱을 쓸 수 없습니다"
      },
      {
        "label": "프롬프트가 길어진다",
        "on": [
          3
        ],
        "note": "불필요한 지시와 예시를 줄이고 검색 결과 수를 조절합니다"
      }
    ]
  },
};
