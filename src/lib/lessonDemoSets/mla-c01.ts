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
};
