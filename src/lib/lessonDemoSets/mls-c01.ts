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
};
