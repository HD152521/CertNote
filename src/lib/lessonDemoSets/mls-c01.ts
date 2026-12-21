import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-mls-c01' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  "w1d1-cycle-mls-c01": {
    "nodes": [
      {
        "name": "문제 정의",
        "sub": "목표를 ML 문제로 번역"
      },
      {
        "name": "데이터·피처",
        "sub": "수집·정제·특성"
      },
      {
        "name": "학습·평가",
        "sub": "오프라인 지표 게이트"
      },
      {
        "name": "배포",
        "sub": "A/B로 온라인 검증"
      },
      {
        "name": "모니터링",
        "sub": "드리프트 감지"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "예측 대상·입력 특성·성공 지표를 고정하고 데이터를 모읍니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "모델을 학습하고 오프라인 지표로 배포 후보를 거릅니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "통과한 모델은 트래픽을 나눠 실제 사용자 지표로 검증합니다"
      },
      {
        "active": [
          3,
          4
        ],
        "text": "운영 중 입력 분포가 변하는 드리프트를 모니터링합니다"
      },
      {
        "active": [
          4,
          1
        ],
        "text": "드리프트가 감지되면 재학습을 트리거해 데이터 단계로 되돌아갑니다"
      }
    ]
  },
  "w1d4-active-mls-c01": {
    "nodes": [
      {
        "name": "사람 레이블",
        "sub": "일부 샘플"
      },
      {
        "name": "모델 학습",
        "sub": "레이블된 데이터로"
      },
      {
        "name": "확신 높은 샘플",
        "sub": "자동 레이블"
      },
      {
        "name": "확신 낮은 샘플",
        "sub": "사람에게 되돌림"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "사람이 일부 샘플에 레이블을 붙이고 모델이 그것으로 학습합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "모델이 확신하는 샘플은 자동으로 레이블을 붙입니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "모호한 샘플만 사람에게 넘겨 레이블링 비용을 줄입니다"
      },
      {
        "active": [
          3,
          0
        ],
        "text": "사람이 단 새 레이블로 모델이 다시 좋아지는 과정이 반복됩니다"
      }
    ]
  },
  "w2d1-flow-mls-c01": {
    "nodes": [
      {
        "name": "S3 원본",
        "sub": "대용량 raw 데이터"
      },
      {
        "name": "Glue 또는 EMR",
        "sub": "Spark로 변환"
      },
      {
        "name": "S3 학습 데이터",
        "sub": "파티션·포맷 정리"
      },
      {
        "name": "SageMaker 학습",
        "sub": "변환 결과를 입력으로"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "원시 데이터를 Spark 기반 도구가 읽어 옵니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "정제·변환한 결과를 파티션과 파일 크기를 맞춰 S3에 씁니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "변환 결과가 SageMaker 학습의 입력으로 흘러갑니다"
      }
    ]
  },
  "w2d5-week-mls-c01": {
    "nodes": [
      {
        "name": "변환",
        "sub": "Glue·EMR"
      },
      {
        "name": "자동화",
        "sub": "Step Functions·Pipelines"
      },
      {
        "name": "증강·균형",
        "sub": "증강·SMOTE·가중치"
      },
      {
        "name": "효율적 공급",
        "sub": "입력 모드·FSx·샤딩"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "데이터를 학습 가능한 형태로 가공합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "가공부터 학습까지의 반복을 파이프라인으로 자동화합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "부족하거나 쏠린 데이터를 증강·리샘플링으로 보정합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "준비한 데이터를 GPU가 기다리지 않게 공급합니다"
      }
    ]
  },
};

export const PICKS: Record<string, PickData> = {
  "w1d2-storage-mls-c01": {
    "boxes": [
      {
        "name": "S3",
        "sub": "데이터 레이크 · Pipe/FastFile"
      },
      {
        "name": "EFS",
        "sub": "여러 잡이 공유하는 파일 시스템"
      },
      {
        "name": "FSx for Lustre",
        "sub": "반복 읽기에 빠른 파일 시스템"
      },
      {
        "name": "Parquet",
        "sub": "컬럼 단위 포맷"
      }
    ],
    "options": [
      {
        "label": "같은 데이터를 에폭마다 반복해서 읽어 GPU가 놀고 있다",
        "on": [
          2
        ],
        "note": "반복 읽기가 많으면 FSx for Lustre가 값을 합니다"
      },
      {
        "label": "여러 노트북과 잡이 같은 파일을 동시에 읽고 쓴다",
        "on": [
          1
        ],
        "note": "공유가 핵심이면 EFS입니다"
      },
      {
        "label": "원본을 싸게 쌓고 순차로 스트리밍해서 읽는다",
        "on": [
          0
        ],
        "note": "S3에서 Pipe나 FastFile 모드로 읽습니다"
      },
      {
        "label": "수십 개 컬럼 중 몇 개만 골라 분석한다",
        "on": [
          3
        ],
        "note": "컬럼 단위 포맷 Parquet이 스캔을 줄입니다"
      }
    ]
  },
  "w1d3-kinesis-mls-c01": {
    "boxes": [
      {
        "name": "Data Streams",
        "sub": "재처리·다중 소비자"
      },
      {
        "name": "Firehose",
        "sub": "코드 없이 자동 배달"
      },
      {
        "name": "Managed Flink",
        "sub": "스트림에 SQL 집계"
      },
      {
        "name": "Video Streams",
        "sub": "영상 스트림"
      }
    ],
    "options": [
      {
        "label": "여러 팀이 각자 소비하고 재처리가 필요하다",
        "on": [
          0
        ],
        "note": "보관된 데이터를 다시 읽을 수 있는 KDS입니다"
      },
      {
        "label": "코드 없이 S3로 자동 배달하면 된다",
        "on": [
          1
        ],
        "note": "서버리스 Firehose가 맞습니다"
      },
      {
        "label": "흐르는 데이터를 SQL로 집계해야 한다",
        "on": [
          2
        ],
        "note": "스트림 분석은 Managed Service for Apache Flink입니다"
      },
      {
        "label": "카메라 영상을 ML 서비스로 흘려보낸다",
        "on": [
          3
        ],
        "note": "영상 전용은 Video Streams입니다"
      }
    ]
  },
  "w1d3-batch-mls-c01": {
    "boxes": [
      {
        "name": "DMS",
        "sub": "관계형 DB 복제"
      },
      {
        "name": "DataSync",
        "sub": "온프레 파일 전송"
      },
      {
        "name": "Snow 계열",
        "sub": "물리 장치로 대용량"
      },
      {
        "name": "Glue",
        "sub": "서버리스 ETL"
      }
    ],
    "options": [
      {
        "label": "운영 DB의 데이터를 지속적으로 복제한다",
        "on": [
          0
        ],
        "note": "DMS가 변경분까지 따라갑니다"
      },
      {
        "label": "온프레미스 파일 서버를 네트워크로 S3에 옮긴다",
        "on": [
          1
        ],
        "note": "회선이 충분하면 DataSync입니다"
      },
      {
        "label": "페타바이트인데 전송에 몇 주가 걸린다",
        "on": [
          2
        ],
        "note": "회선이 병목이면 Snow 계열입니다"
      },
      {
        "label": "S3 데이터를 서버리스로 변환해 카탈로그에 등록한다",
        "on": [
          3
        ],
        "note": "Glue ETL과 Data Catalog입니다"
      }
    ]
  },
  "w1d5-clue-mls-c01": {
    "boxes": [
      {
        "name": "Kinesis Data Streams",
        "sub": "재처리·다중 소비"
      },
      {
        "name": "Firehose",
        "sub": "코드 없이 배달"
      },
      {
        "name": "FSx for Lustre",
        "sub": "같은 데이터 반복 읽기"
      },
      {
        "name": "Parquet",
        "sub": "컬럼 일부만 읽기"
      },
      {
        "name": "Private 워크포스",
        "sub": "민감 데이터 레이블링"
      }
    ],
    "options": [
      {
        "label": "여러 팀이 각자 소비, 재처리 필요",
        "on": [
          0
        ],
        "note": "KDS의 단서입니다"
      },
      {
        "label": "코드 없이, 자동 배달",
        "on": [
          1
        ],
        "note": "Firehose의 단서입니다"
      },
      {
        "label": "같은 데이터로 수백 번 튜닝",
        "on": [
          2
        ],
        "note": "반복 읽기는 FSx for Lustre입니다"
      },
      {
        "label": "50개 컬럼 중 몇 개만 쓴다",
        "on": [
          3
        ],
        "note": "컬럼 단위 Parquet입니다"
      },
      {
        "label": "PII, 환자, 규제",
        "on": [
          4
        ],
        "note": "Private 또는 Vendor 워크포스입니다"
      }
    ]
  },
  "w2d1-tools-mls-c01": {
    "boxes": [
      {
        "name": "Glue",
        "sub": "서버리스 Spark ETL"
      },
      {
        "name": "EMR",
        "sub": "여러 엔진 직접 제어"
      },
      {
        "name": "EMR Serverless",
        "sub": "클러스터 없이 Spark"
      }
    ],
    "options": [
      {
        "label": "운영 인력이 적고 산발적인 표준 ETL",
        "on": [
          0
        ],
        "note": "서버리스라 클러스터 관리가 없습니다"
      },
      {
        "label": "Hive·Presto 등 여러 엔진을 세밀하게 튜닝",
        "on": [
          1
        ],
        "note": "EMR은 직접 제어하는 선택지입니다"
      },
      {
        "label": "클러스터는 싫지만 Spark 작업은 대규모다",
        "on": [
          2
        ],
        "note": "서버리스로 EMR의 Spark를 돌립니다"
      }
    ]
  },
  "w2d2-choose-mls-c01": {
    "boxes": [
      {
        "name": "SageMaker Pipelines",
        "sub": "ML 전용 · Python SDK"
      },
      {
        "name": "Step Functions",
        "sub": "범용 상태 머신 · ASL"
      }
    ],
    "options": [
      {
        "label": "학습·평가·모델 등록 중심의 순수 ML 워크플로",
        "on": [
          0
        ],
        "note": "lineage와 모델 레지스트리가 내장되어 있습니다"
      },
      {
        "label": "데이터 파이프라인·승인·외부 시스템이 뒤섞인다",
        "on": [
          1
        ],
        "note": "범용 오케스트레이터가 자연스럽습니다"
      },
      {
        "label": "상위에서 전체를 묶고 안에서 SageMaker 작업을 호출",
        "on": [
          0,
          1
        ],
        "note": "두 서비스를 함께 쓰는 패턴도 흔합니다"
      }
    ]
  },
  "w2d3-augment-mls-c01": {
    "boxes": [
      {
        "name": "증강",
        "sub": "기존 데이터를 변형"
      },
      {
        "name": "합성",
        "sub": "새 가상 데이터 생성"
      },
      {
        "name": "리샘플링·SMOTE",
        "sub": "불균형 보정"
      },
      {
        "name": "클래스 가중치",
        "sub": "알고리즘 층 보정"
      }
    ],
    "options": [
      {
        "label": "이미지를 반전·회전·컬러 지터로 다양화",
        "on": [
          0
        ],
        "note": "레이블을 보존하는 변형입니다"
      },
      {
        "label": "프라이버시 때문에 실데이터를 쓸 수 없다",
        "on": [
          1
        ],
        "note": "GAN이나 시뮬레이션으로 합성합니다"
      },
      {
        "label": "소수 클래스를 보간해 늘린다",
        "on": [
          2
        ],
        "note": "SMOTE는 보간으로 합성 샘플을 만듭니다"
      },
      {
        "label": "XGBoost에서 scale_pos_weight로 보정",
        "on": [
          3
        ],
        "note": "데이터를 건드리지 않고 손실 비중을 조절합니다"
      }
    ]
  },
  "w2d4-mode-mls-c01": {
    "boxes": [
      {
        "name": "File",
        "sub": "S3 데이터를 먼저 내려받음"
      },
      {
        "name": "Pipe",
        "sub": "순차 스트림"
      },
      {
        "name": "FastFile",
        "sub": "필요할 때 파일처럼"
      },
      {
        "name": "FSx for Lustre",
        "sub": "반복 학습용 파일 시스템"
      }
    ],
    "options": [
      {
        "label": "작은 데이터, 랜덤 접근이 필요",
        "on": [
          0,
          2
        ],
        "note": "파일처럼 읽는 모드가 맞습니다"
      },
      {
        "label": "수백 GB 순차 데이터, 시작 지연을 줄이고 싶다",
        "on": [
          1
        ],
        "note": "Pipe는 순차 스트림으로 바로 흘립니다"
      },
      {
        "label": "같은 데이터로 여러 번 반복 학습",
        "on": [
          3
        ],
        "note": "반복 읽기는 FSx for Lustre가 값을 합니다"
      }
    ]
  },
};
