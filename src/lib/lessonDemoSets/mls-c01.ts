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
  "w3d1-impute-mls-c01": {
    "nodes": [
      {
        "name": "전체 데이터",
        "sub": "학습·검증·테스트"
      },
      {
        "name": "학습 데이터",
        "sub": "통계량 계산(fit)"
      },
      {
        "name": "imputer",
        "sub": "평균·중앙값 등"
      },
      {
        "name": "검증·테스트",
        "sub": "같은 통계량으로 transform"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "먼저 학습 데이터와 나머지를 나눕니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "학습 데이터에서만 대치 통계량을 계산합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "그 통계량을 검증·테스트에 그대로 적용만 합니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "전체로 평균을 구하면 테스트 정보가 학습에 새는 누수입니다"
      }
    ]
  },
  "w3d5-flow-mls-c01": {
    "nodes": [
      {
        "name": "정제",
        "sub": "결측·이상치·중복"
      },
      {
        "name": "특성 공학",
        "sub": "스케일·인코딩·파생"
      },
      {
        "name": "도구",
        "sub": "Data Wrangler·Processing·Feature Store"
      },
      {
        "name": "학습",
        "sub": "누수 없는 학습 데이터"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "결측치 대치와 이상치 처리를 학습셋 기준으로 합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "스케일링·인코딩·파생 피처로 모델이 쓰기 좋은 형태를 만듭니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "Data Wrangler·Processing Job·Feature Store가 서로 다른 자리를 맡습니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "모든 fit은 학습셋에서만 해 누수를 막습니다"
      }
    ]
  },
  "w4d1-curse-mls-c01": {
    "nodes": [
      {
        "name": "특성 수 증가",
        "sub": "차원이 커짐"
      },
      {
        "name": "공간 부피",
        "sub": "기하급수적으로 팽창"
      },
      {
        "name": "데이터 포인트",
        "sub": "서로 멀어짐"
      },
      {
        "name": "거리 기반 모델",
        "sub": "변별력 상실"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "특성이 늘면 채워야 할 공간의 부피가 기하급수적으로 커집니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "같은 표본 수로는 점들이 듬성듬성 흩어집니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "가까운 점과 먼 점의 거리 차이가 줄어 거리 기반 측정이 무뎌집니다"
      }
    ]
  },
  "w4d4-resample-mls-c01": {
    "nodes": [
      {
        "name": "원본 데이터",
        "sub": "불균형"
      },
      {
        "name": "분할",
        "sub": "학습 / 테스트"
      },
      {
        "name": "학습셋 리샘플링",
        "sub": "SMOTE 등"
      },
      {
        "name": "테스트셋",
        "sub": "원래 분포 그대로"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "먼저 학습셋과 테스트셋으로 나눕니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "학습셋에만 오버샘플링이나 SMOTE를 적용합니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "테스트셋은 실제 분포 그대로 둬야 성능이 정직합니다"
      },
      {
        "active": [
          0,
          2
        ],
        "text": "분할 전에 리샘플링하면 누수가 생깁니다"
      }
    ]
  },
  "w4d5-order-mls-c01": {
    "nodes": [
      {
        "name": "분할",
        "sub": "학습/테스트"
      },
      {
        "name": "정제·스케일",
        "sub": "학습셋에 fit"
      },
      {
        "name": "차원 축소·선택",
        "sub": "필요 시"
      },
      {
        "name": "불균형 처리",
        "sub": "학습셋만"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "가장 먼저 학습과 테스트를 나눕니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "정제와 스케일링은 학습셋으로만 fit합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "쓸모없는 컬럼은 거르고 필요하면 차원을 줄입니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "마지막에 학습셋에만 리샘플링·가중치를 적용합니다"
      }
    ]
  },
  "w5d4-kfold-mls-c01": {
    "nodes": [
      {
        "name": "전체 데이터",
        "sub": "학습용으로 k등분"
      },
      {
        "name": "fold 1~k",
        "sub": "한 번씩 검증용"
      },
      {
        "name": "나머지",
        "sub": "학습용"
      },
      {
        "name": "평균 점수",
        "sub": "k번의 평균"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "데이터를 k등분합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "한 조각을 검증으로, 나머지를 학습으로 씁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "검증 조각을 바꿔 가며 k번 반복합니다"
      },
      {
        "active": [
          3
        ],
        "text": "k번의 점수를 평균해 운에 덜 좌우되는 추정을 얻습니다"
      }
    ]
  },
  "w5d5-trust-mls-c01": {
    "nodes": [
      {
        "name": "통계",
        "sub": "분포·표본 대표성"
      },
      {
        "name": "상관",
        "sub": "인과로 착각 금지"
      },
      {
        "name": "누수 점검",
        "sub": "피처 시점 확인"
      },
      {
        "name": "검증 설계",
        "sub": "테스트셋 봉인"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "데이터가 모집단을 공정하게 대표하는지 봅니다"
      },
      {
        "active": [
          1
        ],
        "text": "상관을 인과로 착각하지 않습니다"
      },
      {
        "active": [
          2
        ],
        "text": "미래·결과 정보가 스며들지 않았는지 점검합니다"
      },
      {
        "active": [
          3
        ],
        "text": "독립적인 테스트셋으로 일반화 성능을 정직하게 추정합니다"
      }
    ]
  },
  "w6d2-boost-mls-c01": {
    "nodes": [
      {
        "name": "트리 1",
        "sub": "첫 예측"
      },
      {
        "name": "잔차",
        "sub": "틀린 정도"
      },
      {
        "name": "트리 2",
        "sub": "잔차를 보정"
      },
      {
        "name": "앙상블",
        "sub": "eta 곱해 합산"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "첫 트리가 예측하고 남은 오차(잔차)를 계산합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "다음 트리가 그 잔차를 줄이도록 학습합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "각 트리의 기여에 eta(학습률)를 곱해 더합니다"
      },
      {
        "active": [
          3
        ],
        "text": "eta를 낮추면 한 걸음이 작아져 num_round를 늘려야 합니다"
      }
    ]
  },
  "w6d4-pca-mls-c01": {
    "nodes": [
      {
        "name": "원본 피처",
        "sub": "단위가 제각각"
      },
      {
        "name": "표준화",
        "sub": "평균 0, 분산 1"
      },
      {
        "name": "PCA",
        "sub": "분산 보존 축 찾기"
      },
      {
        "name": "주성분",
        "sub": "소수의 축으로 압축"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "연봉처럼 단위가 큰 피처가 분산을 독점하지 않게 표준화합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "표준화한 데이터에 PCA를 적용합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "분산을 가장 잘 보존하는 순서로 주성분을 만듭니다"
      }
    ]
  },
  "w6d5-narrow-mls-c01": {
    "nodes": [
      {
        "name": "출력·레이블",
        "sub": "범주·수치·그룹·이상"
      },
      {
        "name": "데이터 형태",
        "sub": "표·텍스트·이미지·시계열"
      },
      {
        "name": "빌트인",
        "sub": "구체적 알고리즘"
      },
      {
        "name": "전처리",
        "sub": "스케일링 여부"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "출력 형태와 레이블 유무로 ML 유형을 확정합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "데이터 형태로 후보를 한 부류로 좁힙니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "텍스트·이미지·시계열이라는 단어는 전문 빌트인을 가리킵니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "고른 알고리즘 부류에서 스케일링 필요 여부가 바로 나옵니다"
      }
    ]
  },
  "w7d1-neuron-mls-c01": {
    "nodes": [
      {
        "name": "입력 × 가중치",
        "sub": "합산"
      },
      {
        "name": "편향",
        "sub": "더함"
      },
      {
        "name": "활성화 함수",
        "sub": "비선형 통과"
      },
      {
        "name": "출력",
        "sub": "다음 층으로"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "입력에 가중치를 곱해 더하고 편향을 더합니다"
      },
      {
        "active": [
          2
        ],
        "text": "활성화 함수로 비선형성을 줍니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "그 값이 다음 층의 입력이 됩니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "역전파가 손실의 기울기로 가중치를 갱신합니다"
      }
    ]
  },
  "w7d2-conv-mls-c01": {
    "nodes": [
      {
        "name": "입력 이미지",
        "sub": "픽셀 격자"
      },
      {
        "name": "필터(커널)",
        "sub": "작은 창으로 밀며 내적"
      },
      {
        "name": "특성 맵",
        "sub": "지역 패턴"
      },
      {
        "name": "풀링",
        "sub": "크기를 줄임"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "작은 필터를 이미지 위로 밀어 가며 내적을 계산합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "결과로 지역 패턴을 담은 특성 맵이 만들어집니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "풀링이 공간 크기를 줄여 연산을 낮추고 작은 이동에 강하게 만듭니다"
      }
    ]
  },
  "w7d3-rnn-mls-c01": {
    "nodes": [
      {
        "name": "입력 x1",
        "sub": "첫 시점"
      },
      {
        "name": "은닉 상태 h1",
        "sub": "과거 정보 누적"
      },
      {
        "name": "입력 x2",
        "sub": "다음 시점"
      },
      {
        "name": "은닉 상태 h2",
        "sub": "앞선 정보 + 새 입력"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "한 시점씩 입력을 처리해 은닉 상태에 과거를 쌓습니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "은닉 상태가 다음 시점으로 넘어갑니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "새 입력과 이전 상태를 합쳐 h2를 만듭니다"
      },
      {
        "active": [
          3
        ],
        "text": "순차 처리라 GPU를 늘려도 한 시퀀스 안에서는 병렬화가 어렵습니다"
      }
    ]
  },
  "w7d4-transfer-mls-c01": {
    "nodes": [
      {
        "name": "사전학습 모델",
        "sub": "대규모 데이터로 학습"
      },
      {
        "name": "백본",
        "sub": "특징 추출기 재사용"
      },
      {
        "name": "새 헤드",
        "sub": "내 과제에 맞게 학습"
      },
      {
        "name": "내 데이터",
        "sub": "소량"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "대규모 데이터로 학습한 모델의 백본을 가져옵니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "백본을 동결하고 새 분류 헤드만 학습합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "적은 데이터와 짧은 시간으로도 좋은 성능을 얻습니다"
      }
    ]
  },
  "w8d1-job-mls-c01": {
    "nodes": [
      {
        "name": "S3 데이터",
        "sub": "입력 채널"
      },
      {
        "name": "학습 컨테이너",
        "sub": "Estimator가 정의"
      },
      {
        "name": "/opt/ml/model",
        "sub": "산출물 저장 위치"
      },
      {
        "name": "S3 모델",
        "sub": "작업 끝나면 업로드"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "입력 모드에 따라 S3 데이터가 컨테이너로 전달됩니다"
      },
      {
        "active": [
          1
        ],
        "text": "학습 컨테이너가 인스턴스에서 코드를 실행합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "모델 산출물을 /opt/ml/model에 씁니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "거기에 쓴 것만 작업이 끝날 때 S3로 올라가고 인프라는 종료됩니다"
      }
    ]
  },
  "w8d3-reg-mls-c01": {
    "nodes": [
      {
        "name": "손실 함수",
        "sub": "예측 오차"
      },
      {
        "name": "가중치 크기 페널티",
        "sub": "L1 또는 L2"
      },
      {
        "name": "작아진 가중치",
        "sub": "분산 감소"
      },
      {
        "name": "일반화",
        "sub": "검증 성능 개선"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "손실에 가중치 크기에 대한 페널티를 더합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "L2는 가중치를 고르게 줄이고 L1은 일부를 정확히 0으로 만듭니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "모델이 단순해져 분산이 줄고 과적합이 완화됩니다"
      }
    ]
  },
  "w9d2-threshold-mls-c01": {
    "nodes": [
      {
        "name": "모델 점수",
        "sub": "P(Positive)"
      },
      {
        "name": "임계값 t",
        "sub": "점수 ≥ t면 Positive"
      },
      {
        "name": "임계값 낮춤",
        "sub": "재현율↑ 정밀도↓"
      },
      {
        "name": "임계값 높임",
        "sub": "정밀도↑ 재현율↓"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "모델이 확률 점수를 내고 임계값으로 잘라 분류합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "임계값을 낮추면 더 많이 양성이라 해 재현율이 오르고 정밀도는 내려갑니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "임계값을 높이면 확실한 것만 양성이라 해 정밀도가 오르고 재현율은 내려갑니다"
      },
      {
        "active": [
          1
        ],
        "text": "임계값은 추론 후처리에서 정하고 모델 재학습은 필요 없습니다"
      }
    ]
  },
  "w9d5-flow-mls-c01": {
    "nodes": [
      {
        "name": "채점",
        "sub": "분류·회귀 지표"
      },
      {
        "name": "곡선과 임계값",
        "sub": "AUC·PR·운영 컷"
      },
      {
        "name": "디버깅",
        "sub": "Debugger·Clarify"
      },
      {
        "name": "오류 분석",
        "sub": "틀린 패턴"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "비즈니스에서 어떤 실수가 더 비싼지로 지표를 고릅니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "곡선으로 모델을 비교하고 비용에 맞게 임계값을 정합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "이상이 있으면 Debugger로 학습을, Clarify로 편향을 봅니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "틀린 사례를 모아 데이터와 모델을 고칩니다"
      }
    ]
  },
  "w10d2-mme-mls-c01": {
    "nodes": [
      {
        "name": "호출",
        "sub": "TargetModel 지정"
      },
      {
        "name": "공유 인스턴스",
        "sub": "메모리에 로드된 모델"
      },
      {
        "name": "S3 모델 저장소",
        "sub": "수천 개 아티팩트"
      },
      {
        "name": "콜드 로딩",
        "sub": "오래 안 쓰면 언로드"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "요청이 어떤 모델을 쓸지 지정해 공유 인스턴스로 옵니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "메모리에 없으면 S3에서 그 모델을 동적으로 불러옵니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "오래 호출되지 않은 모델은 메모리에서 언로드됩니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "언로드된 모델의 첫 호출에는 콜드 로딩 지연이 생깁니다"
      }
    ]
  },
  "w10d4-variant-mls-c01": {
    "nodes": [
      {
        "name": "엔드포인트",
        "sub": "하나"
      },
      {
        "name": "Variant A",
        "sub": "현재 모델"
      },
      {
        "name": "Variant B",
        "sub": "새 모델"
      },
      {
        "name": "가중치",
        "sub": "90 : 10"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1,
          2
        ],
        "text": "한 엔드포인트에 여러 ProductionVariant를 올립니다"
      },
      {
        "active": [
          3
        ],
        "text": "가중치로 트래픽 비율을 정합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "문제가 없으면 가중치를 조금씩 새 모델로 옮깁니다"
      },
      {
        "active": [
          1,
          3
        ],
        "text": "문제가 생기면 가중치를 되돌려 롤백합니다"
      }
    ]
  },
  "w11d1-pipe-mls-c01": {
    "nodes": [
      {
        "name": "엔드포인트",
        "sub": "Data Capture 켬"
      },
      {
        "name": "S3 캡처",
        "sub": "요청·응답 저장"
      },
      {
        "name": "Monitor 스케줄",
        "sub": "베이스라인과 비교"
      },
      {
        "name": "위반 경보",
        "sub": "CloudWatch → 재학습"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "엔드포인트가 실제 요청·응답을 S3에 적재합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "스케줄 실행이 캡처 구간을 베이스라인(statistics·constraints)과 비교합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "위반은 constraint_violations.json과 CloudWatch 지표로 남습니다"
      },
      {
        "active": [
          3
        ],
        "text": "연속 위반일 때만 경보를 울려 EventBridge로 재학습을 시작합니다"
      }
    ]
  },
  "w11d2-dag-mls-c01": {
    "nodes": [
      {
        "name": "Processing",
        "sub": "전처리"
      },
      {
        "name": "Training",
        "sub": "학습"
      },
      {
        "name": "Evaluation",
        "sub": "지표 산출"
      },
      {
        "name": "ConditionStep",
        "sub": "지표 미달이면 중단"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "Step의 출력(properties)을 다음 Step의 입력으로 참조해 의존성이 자동으로 생깁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "학습한 모델을 평가해 지표를 PropertyFile로 남깁니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "ConditionStep이 JsonGet으로 지표를 읽어 기준과 비교합니다"
      },
      {
        "active": [
          3
        ],
        "text": "통과하면 등록 Step으로, 아니면 else_steps로 실패를 명시합니다"
      }
    ]
  },
  "w11d3-vpc-mls-c01": {
    "nodes": [
      {
        "name": "학습 작업",
        "sub": "사용자 VPC 프라이빗 서브넷"
      },
      {
        "name": "VPC 엔드포인트",
        "sub": "S3 게이트웨이 또는 인터페이스"
      },
      {
        "name": "S3",
        "sub": "학습 데이터"
      },
      {
        "name": "인터넷",
        "sub": "차단"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "VpcConfig로 작업을 프라이빗 서브넷에 배치합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "VPC 엔드포인트로 인터넷 없이 S3에 접근합니다"
      },
      {
        "active": [
          0,
          3
        ],
        "text": "네트워크 격리를 켜면 컨테이너의 외부 통신이 막힙니다"
      }
    ]
  },
  "w11d5-loop-mls-c01": {
    "nodes": [
      {
        "name": "드리프트 탐지",
        "sub": "Model Monitor"
      },
      {
        "name": "재학습",
        "sub": "Pipelines"
      },
      {
        "name": "Model Registry",
        "sub": "승인 게이트"
      },
      {
        "name": "배포",
        "sub": "카나리·롤백"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "Data Capture와 베이스라인 비교로 드리프트를 탐지합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "연속 위반이면 EventBridge가 재학습 파이프라인을 시작합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "지표를 통과한 새 모델이 레지스트리에 등록되어 승인을 기다립니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "승인된 새 버전이 점진 배포되고 알람으로 자동 롤백을 지킵니다"
      }
    ]
  },
  "w12d1-flow-mls-c01": {
    "nodes": [
      {
        "name": "수집",
        "sub": "Kinesis · DMS · DataSync"
      },
      {
        "name": "저장·ETL",
        "sub": "S3 · Glue · EMR"
      },
      {
        "name": "정제·피처",
        "sub": "분할 후 학습셋 fit"
      },
      {
        "name": "EDA",
        "sub": "시각화로 근거 확보"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "수집한 데이터를 S3 데이터 레이크에 쌓고 Glue·EMR로 변환합니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "분할한 뒤 학습셋에서만 대치·스케일링·인코딩을 fit합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "시각화로 왜도·이상치·상관을 보고 다음 전처리를 정합니다"
      }
    ]
  },
  "w12d2-flow-mls-c01": {
    "nodes": [
      {
        "name": "알고리즘 선택",
        "sub": "데이터 형태로 갈림"
      },
      {
        "name": "딥러닝",
        "sub": "구조·출력층·손실"
      },
      {
        "name": "튜닝",
        "sub": "AMT · Minimize/Maximize"
      },
      {
        "name": "평가",
        "sub": "지표 + 임계값"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "표·이미지·시퀀스·텍스트 중 데이터 형태가 첫 단서입니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "비정형 데이터면 CNN·RNN 같은 구조로 갈립니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "오차 지표는 Minimize, 성능 지표는 Maximize로 튜닝합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "AUC로 모델을 고르고 비용에 맞게 임계값을 정합니다"
      }
    ]
  },
  "w12d3-flow-mls-c01": {
    "nodes": [
      {
        "name": "추론 형태",
        "sub": "실시간·서버리스·비동기·배치"
      },
      {
        "name": "안전한 배포",
        "sub": "카나리·섀도·롤백"
      },
      {
        "name": "모니터링",
        "sub": "Model Monitor"
      },
      {
        "name": "거버넌스",
        "sub": "보안·비용"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "지연·트래픽·페이로드로 추론 형태를 고릅니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "Variant 가중치로 안전하게 새 모델을 내보냅니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "배포 후 드리프트는 Model Monitor가 감시합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "이 루프는 IAM·VPC·KMS와 비용 통제 위에서 돕니다"
      }
    ]
  },
  "w12d4-map-mls-c01": {
    "nodes": [
      {
        "name": "도메인 1 수집·저장",
        "sub": "산출물: 원시 데이터"
      },
      {
        "name": "도메인 2 EDA",
        "sub": "산출물: 학습 데이터"
      },
      {
        "name": "도메인 3 모델링",
        "sub": "산출물: 모델"
      },
      {
        "name": "도메인 4 운영",
        "sub": "산출물: 서비스"
      }
    ],
    "steps": [
      {
        "active": [
          0,
          1
        ],
        "text": "앞 도메인의 산출물이 다음 도메인의 입력이 됩니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "정제된 학습 데이터로 알고리즘을 고르고 학습·평가합니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "평가를 통과한 모델을 배포하고 운영합니다"
      },
      {
        "active": [
          3,
          0
        ],
        "text": "운영 중 드리프트가 보이면 다시 데이터 단계로 돌아갑니다"
      }
    ]
  },
  "w12d5-time-mls-c01": {
    "nodes": [
      {
        "name": "지문 읽기",
        "sub": "마지막 제약 문장 표시"
      },
      {
        "name": "소거",
        "sub": "제약 어기는 보기 제거"
      },
      {
        "name": "답하고 플래그",
        "sub": "확신 70% 이상이면"
      },
      {
        "name": "남은 시간",
        "sub": "플래그 문항 재검토"
      }
    ],
    "steps": [
      {
        "active": [
          0
        ],
        "text": "지문 끝의 제약(비용·운영·규제)을 먼저 표시합니다"
      },
      {
        "active": [
          0,
          1
        ],
        "text": "제약을 어기는 보기와 다른 단계의 정답을 지웁니다"
      },
      {
        "active": [
          1,
          2
        ],
        "text": "확신 70% 이상이면 답하고 플래그를 꽂아 넘어갑니다"
      },
      {
        "active": [
          2,
          3
        ],
        "text": "쉬운 문항에서 번 시간을 어려운 시나리오와 재검토에 씁니다"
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
  "w3d2-scale-mls-c01": {
    "boxes": [
      {
        "name": "Min-Max",
        "sub": "0~1 범위로 압축"
      },
      {
        "name": "표준화",
        "sub": "평균 0, 표준편차 1"
      },
      {
        "name": "RobustScaler",
        "sub": "중앙값·IQR 기준"
      }
    ],
    "options": [
      {
        "label": "값의 범위를 0~1로 맞추고 싶다",
        "on": [
          0
        ],
        "note": "이상치 하나에 크게 흔들립니다"
      },
      {
        "label": "평균 0, 분산 1 형태가 필요하다",
        "on": [
          1
        ],
        "note": "표준화입니다"
      },
      {
        "label": "이상치가 의심된다",
        "on": [
          2
        ],
        "note": "중앙값과 IQR을 써서 이상치에 둔감합니다"
      }
    ]
  },
  "w3d2-encode-mls-c01": {
    "boxes": [
      {
        "name": "One-Hot",
        "sub": "범주마다 0/1 열"
      },
      {
        "name": "Ordinal(순서)",
        "sub": "정수로 순서 표현"
      },
      {
        "name": "Label Encoding",
        "sub": "정수 부여"
      }
    ],
    "options": [
      {
        "label": "색상처럼 순서 없는 명목형, 선형 모델",
        "on": [
          0
        ],
        "note": "없는 순서를 만들지 않습니다"
      },
      {
        "label": "S<M<L처럼 순서가 있는 범주",
        "on": [
          1
        ],
        "note": "순서 정보를 정수로 담습니다"
      },
      {
        "label": "명목형에 정수를 붙이면",
        "on": [
          2
        ],
        "note": "없던 순서를 만들어 선형 모델을 오도합니다"
      }
    ]
  },
  "w3d3-time-mls-c01": {
    "boxes": [
      {
        "name": "달력 피처",
        "sub": "요일·월·휴일"
      },
      {
        "name": "래그·롤링",
        "sub": "과거 값 요약"
      },
      {
        "name": "시간순 분할",
        "sub": "미래 정보 차단"
      }
    ],
    "options": [
      {
        "label": "주말·휴일 효과를 넣고 싶다",
        "on": [
          0
        ],
        "note": "날짜에서 파생합니다"
      },
      {
        "label": "어제·지난주 값을 피처로 쓴다",
        "on": [
          1
        ],
        "note": "예측 시점 이전 값만 써야 합니다"
      },
      {
        "label": "검증 데이터를 나눈다",
        "on": [
          2
        ],
        "note": "시계열은 무작위가 아니라 시간순으로 나눕니다"
      }
    ]
  },
  "w3d3-text-mls-c01": {
    "boxes": [
      {
        "name": "BoW",
        "sub": "단어 개수"
      },
      {
        "name": "TF-IDF",
        "sub": "흔한 단어의 비중을 낮춤"
      },
      {
        "name": "임베딩",
        "sub": "의미를 밀집 벡터로"
      }
    ],
    "options": [
      {
        "label": "단순히 단어 출현 횟수를 센다",
        "on": [
          0
        ],
        "note": "순서와 의미는 버립니다"
      },
      {
        "label": "모든 문서에 흔한 단어의 영향을 줄인다",
        "on": [
          1
        ],
        "note": "단어 빈도와 희소성을 함께 봅니다"
      },
      {
        "label": "의미가 비슷한 단어를 가깝게 표현",
        "on": [
          2
        ],
        "note": "밀집 벡터로 의미를 담습니다"
      }
    ]
  },
  "w3d4-tools-mls-c01": {
    "boxes": [
      {
        "name": "Data Wrangler",
        "sub": "노코드 EDA·변환"
      },
      {
        "name": "Processing Job",
        "sub": "코드 기반 대규모 전처리"
      },
      {
        "name": "Feature Store",
        "sub": "피처 재사용·일관성"
      },
      {
        "name": "Clarify",
        "sub": "데이터 편향 진단"
      }
    ],
    "options": [
      {
        "label": "시각적으로 빠르게 탐색하고 변환을 정의한다",
        "on": [
          0
        ],
        "note": "탐색·준비 단계에 강합니다"
      },
      {
        "label": "커스텀 코드를 컨테이너로 대규모 배치 처리한다",
        "on": [
          1
        ],
        "note": "끝나면 인프라가 자동 종료됩니다"
      },
      {
        "label": "학습과 추론이 같은 피처를 일관되게 써야 한다",
        "on": [
          2
        ],
        "note": "여러 팀이 같은 피처를 재사용합니다"
      },
      {
        "label": "데이터에 이미 들어 있는 편향을 진단한다",
        "on": [
          3
        ],
        "note": "데이터 준비 단계의 편향 점검입니다"
      }
    ]
  },
  "w4d1-choose-mls-c01": {
    "boxes": [
      {
        "name": "PCA",
        "sub": "분산 보존 선형 축소"
      },
      {
        "name": "t-SNE",
        "sub": "시각화용 비선형"
      },
      {
        "name": "특성 선택",
        "sub": "원본 특성 유지"
      }
    ],
    "options": [
      {
        "label": "학습 전에 상관된 특성을 합쳐 차원을 줄인다",
        "on": [
          0
        ],
        "note": "타깃을 보지 않는 비지도 선형 변환입니다"
      },
      {
        "label": "군집이 어떻게 보이는지 2차원으로 그려 본다",
        "on": [
          1
        ],
        "note": "모델 입력이 아니라 눈으로 보는 용도입니다"
      },
      {
        "label": "규제 대응으로 변수 기여를 설명해야 한다",
        "on": [
          2
        ],
        "note": "원본 특성을 남겨 해석이 가능합니다"
      }
    ]
  },
  "w4d2-approach-mls-c01": {
    "boxes": [
      {
        "name": "필터",
        "sub": "통계량으로 빠르게 거름"
      },
      {
        "name": "래퍼",
        "sub": "모델을 돌려 가며 탐색"
      },
      {
        "name": "임베디드",
        "sub": "학습 중 선택(Lasso·트리)"
      }
    ],
    "options": [
      {
        "label": "값싸게 먼저 상관·분산으로 거른다",
        "on": [
          0
        ],
        "note": "모델 없이 계산해 가장 빠릅니다"
      },
      {
        "label": "특성 조합을 실제 모델로 평가하며 찾는다",
        "on": [
          1
        ],
        "note": "비용은 크지만 성능에 맞춥니다"
      },
      {
        "label": "학습하면서 계수를 0으로 만들거나 중요도를 얻는다",
        "on": [
          2
        ],
        "note": "L1 정규화나 트리 중요도가 대표입니다"
      }
    ]
  },
  "w4d3-chart-mls-c01": {
    "boxes": [
      {
        "name": "히스토그램·KDE",
        "sub": "분포 모양"
      },
      {
        "name": "박스플롯",
        "sub": "중앙값·IQR 이상치"
      },
      {
        "name": "상관 히트맵",
        "sub": "|r|이 큰 쌍"
      },
      {
        "name": "QuickSight",
        "sub": "서버리스 BI 대시보드"
      }
    ],
    "options": [
      {
        "label": "치우침과 봉우리 수를 보고 싶다",
        "on": [
          0
        ],
        "note": "분포 모양을 드러냅니다"
      },
      {
        "label": "IQR 기준 이상치를 빠르게 잡는다",
        "on": [
          1
        ],
        "note": "중앙값과 사분위를 한눈에 봅니다"
      },
      {
        "label": "다중공선성 후보 쌍을 찾는다",
        "on": [
          2
        ],
        "note": "상관이 큰 쌍과 타깃과의 관계를 함께 봅니다"
      },
      {
        "label": "대시보드를 만들어 공유한다",
        "on": [
          3
        ],
        "note": "AWS의 서버리스 BI 서비스입니다"
      }
    ]
  },
  "w5d1-center-mls-c01": {
    "boxes": [
      {
        "name": "평균",
        "sub": "이상치에 끌려감"
      },
      {
        "name": "중앙값",
        "sub": "이상치에 둔감"
      },
      {
        "name": "최빈값",
        "sub": "가장 흔한 값"
      }
    ],
    "options": [
      {
        "label": "소득처럼 오른쪽으로 길게 치우쳤다",
        "on": [
          1
        ],
        "note": "중앙값이 더 믿을 만한 대표값입니다"
      },
      {
        "label": "대칭에 가깝고 이상치가 적다",
        "on": [
          0
        ],
        "note": "평균이 효율적입니다"
      },
      {
        "label": "범주형에서 가장 많은 값을 알고 싶다",
        "on": [
          2
        ],
        "note": "최빈값을 씁니다"
      }
    ]
  },
  "w5d1-transform-mls-c01": {
    "boxes": [
      {
        "name": "표준화·정규화",
        "sub": "모양 불변"
      },
      {
        "name": "log1p",
        "sub": "0이 있어도 가능"
      },
      {
        "name": "Yeo-Johnson",
        "sub": "음수도 가능"
      }
    ],
    "options": [
      {
        "label": "척도만 맞추고 싶다",
        "on": [
          0
        ],
        "note": "왜도는 그대로 남습니다"
      },
      {
        "label": "양의 치우침을 줄이되 값에 0이 있다",
        "on": [
          1
        ],
        "note": "로그는 0과 음수에서 정의되지 않아 log1p를 씁니다"
      },
      {
        "label": "음수가 섞인 데이터를 정규에 가깝게",
        "on": [
          2
        ],
        "note": "음수에도 쓸 수 있는 변환입니다"
      }
    ]
  },
  "w5d2-corr-mls-c01": {
    "boxes": [
      {
        "name": "Pearson",
        "sub": "선형 관계"
      },
      {
        "name": "Spearman",
        "sub": "순위 기반 단조 관계"
      },
      {
        "name": "다중공선성",
        "sub": "설명 변수끼리 강한 상관"
      }
    ],
    "options": [
      {
        "label": "두 수치 변수의 직선 관계 정도를 본다",
        "on": [
          0
        ],
        "note": "선형 관계만 잡습니다"
      },
      {
        "label": "이상치가 있거나 곡선이어도 단조로운 관계",
        "on": [
          1
        ],
        "note": "순위로 계산해 덜 흔들립니다"
      },
      {
        "label": "선형 모델의 계수가 불안정하다",
        "on": [
          2
        ],
        "note": "설명 변수들이 서로 강하게 상관하는 상황입니다"
      }
    ]
  },
  "w5d3-leak-mls-c01": {
    "boxes": [
      {
        "name": "타깃 누수",
        "sub": "결과 정보가 피처에"
      },
      {
        "name": "시계열 누수",
        "sub": "미래가 과거로"
      },
      {
        "name": "전처리 오염",
        "sub": "분할 전 fit"
      }
    ],
    "options": [
      {
        "label": "이탈 예측에 \"해지 처리일\" 컬럼이 들어 있다",
        "on": [
          0
        ],
        "note": "예측 시점에는 알 수 없는 결과 정보입니다"
      },
      {
        "label": "무작위 분할로 미래 데이터가 학습에 들어간다",
        "on": [
          1
        ],
        "note": "시간순으로 분할해야 합니다"
      },
      {
        "label": "분할 전에 전체 데이터로 평균을 구해 스케일링",
        "on": [
          2
        ],
        "note": "학습 부분에만 fit합니다"
      }
    ]
  },
  "w5d4-split-mls-c01": {
    "boxes": [
      {
        "name": "무작위 분할",
        "sub": "일반 데이터"
      },
      {
        "name": "층화 분할",
        "sub": "클래스 비율 유지"
      },
      {
        "name": "시간순 분할",
        "sub": "시계열"
      }
    ],
    "options": [
      {
        "label": "균형 잡힌 일반 표 데이터",
        "on": [
          0
        ],
        "note": "무작위로 나눠도 됩니다"
      },
      {
        "label": "사기 1%처럼 불균형인 분류",
        "on": [
          1
        ],
        "note": "각 분할에서 원본 클래스 비율을 유지합니다"
      },
      {
        "label": "수요 예측 같은 시계열",
        "on": [
          2
        ],
        "note": "시간 순서를 지켜야 미래가 새지 않습니다"
      }
    ]
  },
  "w6d1-map-mls-c01": {
    "boxes": [
      {
        "name": "분류",
        "sub": "이산 범주 출력"
      },
      {
        "name": "회귀",
        "sub": "연속 수치 출력"
      },
      {
        "name": "군집",
        "sub": "레이블 없이 그룹"
      },
      {
        "name": "추천",
        "sub": "선호 예측"
      },
      {
        "name": "이상 탐지",
        "sub": "드문 사건"
      }
    ],
    "options": [
      {
        "label": "이 거래가 사기인가",
        "on": [
          0
        ],
        "note": "이진 분류입니다"
      },
      {
        "label": "다음 달 매출액은",
        "on": [
          1
        ],
        "note": "연속값이라 회귀입니다"
      },
      {
        "label": "고객을 비슷한 그룹으로 나눈다",
        "on": [
          2
        ],
        "note": "레이블이 없으면 군집입니다"
      },
      {
        "label": "이 사용자가 다음에 살 상품은",
        "on": [
          3
        ],
        "note": "사용자-아이템 상호작용으로 선호를 예측합니다"
      },
      {
        "label": "정상에서 벗어난 센서 값을 찾는다",
        "on": [
          4
        ],
        "note": "레이블이 거의 없는 비지도 문제로 접근합니다"
      }
    ]
  },
  "w6d2-four-mls-c01": {
    "boxes": [
      {
        "name": "XGBoost",
        "sub": "정형 데이터 주력"
      },
      {
        "name": "Linear Learner",
        "sub": "초대규모 선형"
      },
      {
        "name": "K-Means",
        "sub": "비지도 군집"
      },
      {
        "name": "KNN",
        "sub": "거리 기반 지도"
      }
    ],
    "options": [
      {
        "label": "표 데이터 분류·회귀의 기본값",
        "on": [
          0
        ],
        "note": "그래디언트 부스팅 트리입니다"
      },
      {
        "label": "선형·로지스틱 회귀를 매우 큰 데이터에 빠르게",
        "on": [
          1
        ],
        "note": "분산·최적화된 선형 모델입니다"
      },
      {
        "label": "레이블 없이 고객을 k개 그룹으로",
        "on": [
          2
        ],
        "note": "비지도 군집입니다"
      },
      {
        "label": "가까운 k개 이웃의 다수결로 예측",
        "on": [
          3
        ],
        "note": "레이블이 필요한 지도 예측입니다"
      }
    ]
  },
  "w6d2-scale-mls-c01": {
    "boxes": [
      {
        "name": "XGBoost",
        "sub": "스케일에 불변"
      },
      {
        "name": "Linear Learner",
        "sub": "스케일 영향(자동 정규화 옵션)"
      },
      {
        "name": "K-Means",
        "sub": "스케일링 필수"
      },
      {
        "name": "KNN",
        "sub": "스케일링 필수"
      }
    ],
    "options": [
      {
        "label": "단위가 제각각인 피처를 트리 기반 모델에 그대로 넣는다",
        "on": [
          0
        ],
        "note": "임계값으로 분할해 스케일에 불변입니다"
      },
      {
        "label": "선형 모델에 L1·L2 정규화를 걸어 계수를 학습한다",
        "on": [
          1
        ],
        "note": "계수와 정규화가 스케일의 영향을 받습니다"
      },
      {
        "label": "거리로 이웃을 찾거나 군집을 나눈다",
        "on": [
          2,
          3
        ],
        "note": "거리 계산에서 큰 단위가 독점합니다"
      }
    ]
  },
  "w6d3-shape-mls-c01": {
    "boxes": [
      {
        "name": "BlazingText",
        "sub": "텍스트 분류·임베딩"
      },
      {
        "name": "Image Classification",
        "sub": "CNN 이미지 분류"
      },
      {
        "name": "DeepAR",
        "sub": "관련 시계열을 함께 학습"
      },
      {
        "name": "Factorization Machines",
        "sub": "희소 고차원 추천"
      }
    ],
    "options": [
      {
        "label": "문서를 분류하거나 단어 임베딩을 만든다",
        "on": [
          0
        ],
        "note": "Word2Vec과 텍스트 분류를 GPU로 가속합니다"
      },
      {
        "label": "사진을 레이블로 분류한다",
        "on": [
          1
        ],
        "note": "ResNet 기반 CNN입니다"
      },
      {
        "label": "상품 수천 개의 수요를 한꺼번에 예측한다",
        "on": [
          2
        ],
        "note": "여러 시계열의 패턴을 공유해 학습합니다"
      },
      {
        "label": "사용자-아이템 상호작용이 매우 희소하다",
        "on": [
          3
        ],
        "note": "피처 간 2차 상호작용을 효율적으로 모델링합니다"
      }
    ]
  },
  "w6d4-unsup-mls-c01": {
    "boxes": [
      {
        "name": "RCF",
        "sub": "이상 점수"
      },
      {
        "name": "PCA",
        "sub": "주성분 압축"
      },
      {
        "name": "IP Insights",
        "sub": "엔티티-IP 조합"
      },
      {
        "name": "LDA·NTM",
        "sub": "문서 잠재 주제"
      }
    ],
    "options": [
      {
        "label": "레이블 없이 드문 이상 사건을 찾는다",
        "on": [
          0
        ],
        "note": "쉽게 고립되는 점에 높은 점수를 줍니다"
      },
      {
        "label": "상관된 피처를 소수의 축으로 압축한다",
        "on": [
          1
        ],
        "note": "분산을 최대한 보존합니다"
      },
      {
        "label": "평소와 다른 계정-IP 조합을 탐지한다",
        "on": [
          2
        ],
        "note": "엔티티와 IPv4 연관을 학습합니다"
      },
      {
        "label": "문서에서 숨은 주제를 찾는다",
        "on": [
          3
        ],
        "note": "레이블 없이 주제별 단어 분포를 찾습니다"
      }
    ]
  },
  "w7d1-act-mls-c01": {
    "boxes": [
      {
        "name": "ReLU",
        "sub": "은닉층 기본"
      },
      {
        "name": "Sigmoid",
        "sub": "이진 확률"
      },
      {
        "name": "Softmax",
        "sub": "다중 클래스 확률"
      },
      {
        "name": "선형",
        "sub": "연속값 회귀"
      }
    ],
    "options": [
      {
        "label": "은닉층에 널리 쓴다",
        "on": [
          0
        ],
        "note": "계산이 단순하고 기울기 소실을 줄입니다"
      },
      {
        "label": "이진 분류의 출력",
        "on": [
          1
        ],
        "note": "0~1 확률을 냅니다"
      },
      {
        "label": "여러 클래스 중 하나를 고르는 출력",
        "on": [
          2
        ],
        "note": "합이 1인 확률 분포입니다"
      },
      {
        "label": "가격 같은 연속값 출력",
        "on": [
          3
        ],
        "note": "활성화를 걸지 않습니다"
      }
    ]
  },
  "w7d2-task-mls-c01": {
    "boxes": [
      {
        "name": "Image Classification",
        "sub": "이미지 전체 레이블"
      },
      {
        "name": "Object Detection",
        "sub": "박스 + 클래스"
      },
      {
        "name": "Semantic Segmentation",
        "sub": "픽셀 단위 분류"
      }
    ],
    "options": [
      {
        "label": "사진이 고양이인지 개인지",
        "on": [
          0
        ],
        "note": "이미지 하나에 레이블을 붙입니다"
      },
      {
        "label": "사진 속 차량의 수와 위치",
        "on": [
          1
        ],
        "note": "SSD 기반으로 박스와 클래스를 냅니다"
      },
      {
        "label": "도로 영역을 픽셀 단위로 구분",
        "on": [
          2
        ],
        "note": "픽셀마다 클래스를 분류합니다"
      }
    ]
  },
  "w7d3-seq-mls-c01": {
    "boxes": [
      {
        "name": "RNN",
        "sub": "기본 순환"
      },
      {
        "name": "LSTM·GRU",
        "sub": "게이트로 장기 의존성"
      },
      {
        "name": "seq2seq + 어텐션",
        "sub": "길이가 다른 입출력"
      },
      {
        "name": "Transformer",
        "sub": "셀프 어텐션 병렬"
      }
    ],
    "options": [
      {
        "label": "짧은 시퀀스를 단순하게 처리한다",
        "on": [
          0
        ],
        "note": "과거를 은닉 상태에 누적합니다"
      },
      {
        "label": "긴 시퀀스의 장기 의존성이 문제다",
        "on": [
          1
        ],
        "note": "게이트 메커니즘으로 완화합니다"
      },
      {
        "label": "번역처럼 입출력 길이가 다르다",
        "on": [
          2
        ],
        "note": "디코더가 입력의 어느 부분에 집중할지 학습합니다"
      },
      {
        "label": "병렬화로 학습을 빠르게 하고 싶다",
        "on": [
          3
        ],
        "note": "RNN 없이 셀프 어텐션만으로 처리합니다"
      }
    ]
  },
  "w7d4-lr-mls-c01": {
    "boxes": [
      {
        "name": "학습률이 너무 크다",
        "sub": "손실이 튄다"
      },
      {
        "name": "학습률이 너무 작다",
        "sub": "느리게 정체"
      },
      {
        "name": "적당한 학습률",
        "sub": "안정적으로 감소"
      }
    ],
    "options": [
      {
        "label": "손실이 오르내리거나 NaN이 된다",
        "on": [
          0
        ],
        "note": "한 번에 너무 크게 움직입니다"
      },
      {
        "label": "손실이 아주 천천히 줄어든다",
        "on": [
          1
        ],
        "note": "걸음이 너무 작습니다"
      },
      {
        "label": "손실이 안정적으로 줄어든다",
        "on": [
          2
        ],
        "note": "스케줄이나 튜닝으로 찾습니다"
      }
    ]
  },
  "w7d5-map-mls-c01": {
    "boxes": [
      {
        "name": "표 데이터",
        "sub": "트리 앙상블"
      },
      {
        "name": "이미지",
        "sub": "CNN"
      },
      {
        "name": "시퀀스",
        "sub": "LSTM·Transformer"
      },
      {
        "name": "데이터가 적음",
        "sub": "전이학습"
      }
    ],
    "options": [
      {
        "label": "정형 소량 데이터",
        "on": [
          0
        ],
        "note": "딥러닝이 항상 이기지는 않습니다"
      },
      {
        "label": "사진 분류·탐지",
        "on": [
          1
        ],
        "note": "합성곱으로 지역 패턴을 뽑습니다"
      },
      {
        "label": "텍스트·시계열",
        "on": [
          2
        ],
        "note": "순서가 의미를 만듭니다"
      },
      {
        "label": "이미지가 적다",
        "on": [
          1,
          3
        ],
        "note": "사전학습 가중치와 증강을 씁니다"
      }
    ]
  },
  "w8d1-dist-mls-c01": {
    "boxes": [
      {
        "name": "데이터 병렬",
        "sub": "모델 복제 + 데이터 분할"
      },
      {
        "name": "모델 병렬",
        "sub": "모델을 나눠 담음"
      },
      {
        "name": "Spot",
        "sub": "체크포인트로 비용 절감"
      }
    ],
    "options": [
      {
        "label": "모델은 GPU에 들어가고 데이터가 많다",
        "on": [
          0
        ],
        "note": "기본 분산 전략입니다"
      },
      {
        "label": "모델 자체가 한 GPU에 안 들어간다",
        "on": [
          1
        ],
        "note": "모델을 여러 GPU에 나눠 담습니다"
      },
      {
        "label": "학습 비용을 크게 줄이고 싶다",
        "on": [
          2
        ],
        "note": "최대 약 90% 절감하지만 중단에 대비해야 합니다"
      }
    ]
  },
  "w8d2-search-mls-c01": {
    "boxes": [
      {
        "name": "Grid",
        "sub": "모든 조합"
      },
      {
        "name": "Random",
        "sub": "무작위 · 병렬 효율"
      },
      {
        "name": "Bayesian",
        "sub": "이전 결과로 다음 결정"
      },
      {
        "name": "Hyperband",
        "sub": "가망 없는 trial 조기 중단"
      }
    ],
    "options": [
      {
        "label": "범주형 몇 개뿐이라 조합이 적다",
        "on": [
          0
        ],
        "note": "빠짐없이 볼 수 있습니다"
      },
      {
        "label": "병렬을 크게 키우고 싶다",
        "on": [
          1
        ],
        "note": "trial이 서로 독립이라 병렬 손실이 없습니다"
      },
      {
        "label": "적은 시도로 좋은 조합을 찾는다",
        "on": [
          2
        ],
        "note": "결과를 보고 다음을 정합니다"
      },
      {
        "label": "가망 없는 trial을 일찍 멈춘다",
        "on": [
          3
        ],
        "note": "자원을 효율적으로 씁니다"
      }
    ]
  },
  "w8d2-parallel-mls-c01": {
    "boxes": [
      {
        "name": "Random",
        "sub": "병렬 키워도 손실 없음"
      },
      {
        "name": "Bayesian",
        "sub": "병렬을 키우면 정보 활용 감소"
      }
    ],
    "options": [
      {
        "label": "max_parallel_jobs를 최대로 올렸다",
        "on": [
          0
        ],
        "note": "서로 독립이라 효율 손실이 없습니다"
      },
      {
        "label": "베이지안인데 병렬을 최대로 했더니 기대만큼 좋아지지 않았다",
        "on": [
          1
        ],
        "note": "이전 결과를 덜 활용하게 되는 트레이드오프입니다"
      }
    ]
  },
  "w8d3-curve-mls-c01": {
    "boxes": [
      {
        "name": "과소적합",
        "sub": "학습·검증 모두 나쁨"
      },
      {
        "name": "적정",
        "sub": "둘 다 좋고 격차 작음"
      },
      {
        "name": "과적합",
        "sub": "학습 좋고 검증 나쁨"
      }
    ],
    "options": [
      {
        "label": "학습 정확도 70%, 검증 69%",
        "on": [
          0
        ],
        "note": "모델을 키우거나 피처·학습을 늘립니다"
      },
      {
        "label": "학습 96%, 검증 75%",
        "on": [
          2
        ],
        "note": "정규화·증강·데이터 확보가 처방입니다"
      },
      {
        "label": "학습 92%, 검증 90%",
        "on": [
          1
        ],
        "note": "격차가 작아 일반화가 좋습니다"
      }
    ]
  },
  "w8d4-grad-mls-c01": {
    "boxes": [
      {
        "name": "소실",
        "sub": "기울기가 0으로 사라짐"
      },
      {
        "name": "폭발",
        "sub": "기울기가 매우 커짐"
      }
    ],
    "options": [
      {
        "label": "손실이 서서히 정체된다",
        "on": [
          0
        ],
        "note": "게이트·잔차·ReLU 같은 구조로 풉니다"
      },
      {
        "label": "손실이 갑자기 NaN으로 튄다",
        "on": [
          1
        ],
        "note": "기울기 클리핑과 학습률 축소로 잡습니다"
      }
    ]
  },
  "w8d4-tool-mls-c01": {
    "boxes": [
      {
        "name": "Debugger",
        "sub": "학습 품질 이상 탐지"
      },
      {
        "name": "Profiler",
        "sub": "자원·성능 병목"
      },
      {
        "name": "Model Monitor",
        "sub": "배포 후 드리프트"
      }
    ],
    "options": [
      {
        "label": "그래디언트 소실 같은 학습 이상",
        "on": [
          0
        ],
        "note": "텐서를 캡처해 자동 탐지합니다"
      },
      {
        "label": "GPU 사용률이 낮아 비싼 인스턴스가 논다",
        "on": [
          1
        ],
        "note": "모델 품질이 아닌 효율을 분석합니다"
      },
      {
        "label": "운영 중 입력 분포가 변했다",
        "on": [
          2
        ],
        "note": "배포 후에는 Model Monitor입니다"
      }
    ]
  },
  "w8d5-split-mls-c01": {
    "boxes": [
      {
        "name": "최적화 문제",
        "sub": "학습 손실이 안 줄어듦"
      },
      {
        "name": "일반화 문제",
        "sub": "학습은 좋고 검증이 나쁨"
      }
    ],
    "options": [
      {
        "label": "학습 손실 자체가 안 내려간다",
        "on": [
          0
        ],
        "note": "학습률·배치·그래디언트를 봅니다"
      },
      {
        "label": "학습 손실은 낮은데 검증 손실이 높다",
        "on": [
          1
        ],
        "note": "과적합이므로 정규화·데이터·검증을 봅니다"
      }
    ]
  },
  "w9d1-matrix-mls-c01": {
    "boxes": [
      {
        "name": "정밀도",
        "sub": "TP / (TP + FP)"
      },
      {
        "name": "재현율",
        "sub": "TP / (TP + FN)"
      },
      {
        "name": "특이도",
        "sub": "TN / (TN + FP)"
      },
      {
        "name": "F1",
        "sub": "정밀도·재현율 조화평균"
      }
    ],
    "options": [
      {
        "label": "FP가 비싸다(오탐이 곧 비용)",
        "on": [
          0
        ],
        "note": "양성이라고 한 것 중 진짜 비율을 높입니다"
      },
      {
        "label": "FN이 비싸다(놓치면 큰일)",
        "on": [
          1
        ],
        "note": "재현율은 민감도·TPR과 같은 말입니다"
      },
      {
        "label": "실제 음성을 음성으로 맞춘 비율",
        "on": [
          2
        ],
        "note": "1 − 특이도가 FPR입니다"
      },
      {
        "label": "둘의 균형을 하나의 숫자로",
        "on": [
          3
        ],
        "note": "한쪽이 낮으면 크게 깎입니다"
      }
    ]
  },
  "w9d2-curve-mls-c01": {
    "boxes": [
      {
        "name": "ROC",
        "sub": "TPR vs FPR"
      },
      {
        "name": "AUC",
        "sub": "임계값과 무관한 요약"
      },
      {
        "name": "PR 곡선",
        "sub": "재현율 vs 정밀도"
      }
    ],
    "options": [
      {
        "label": "균형 잡힌 데이터에서 순위 능력을 본다",
        "on": [
          0,
          1
        ],
        "note": "ROC-AUC가 임계값과 무관한 한 숫자를 줍니다"
      },
      {
        "label": "양성이 극히 적은 불균형 데이터",
        "on": [
          2
        ],
        "note": "PR 곡선이 더 정직합니다"
      }
    ]
  },
  "w9d2-pr-mls-c01": {
    "boxes": [
      {
        "name": "모델 비교",
        "sub": "AUC로 순위"
      },
      {
        "name": "운영 컷",
        "sub": "곡선 위 한 점"
      },
      {
        "name": "튜닝 목적 지표",
        "sub": "validation:auc"
      }
    ],
    "options": [
      {
        "label": "여러 모델 중 더 나은 것을 고른다",
        "on": [
          0
        ],
        "note": "임계값과 무관한 지표로 비교합니다"
      },
      {
        "label": "FP·FN 비용에 맞게 컷을 정한다",
        "on": [
          1
        ],
        "note": "비용 구조가 바뀌면 임계값만 조정합니다"
      },
      {
        "label": "Automatic Model Tuning의 목적 지표",
        "on": [
          2
        ],
        "note": "빌트인 이진 분류기가 내보냅니다"
      }
    ]
  },
  "w9d3-error-mls-c01": {
    "boxes": [
      {
        "name": "MAE",
        "sub": "절대 오차 평균"
      },
      {
        "name": "RMSE",
        "sub": "큰 오차에 민감"
      },
      {
        "name": "MAPE",
        "sub": "비율(%) 오차"
      },
      {
        "name": "R²",
        "sub": "설명된 분산 비율"
      }
    ],
    "options": [
      {
        "label": "이상치가 잡음이라 큰 오차를 덜 벌하고 싶다",
        "on": [
          0
        ],
        "note": "이상치에 덜 민감합니다"
      },
      {
        "label": "큰 실수가 치명적이다",
        "on": [
          1
        ],
        "note": "오차를 제곱해 큰 오차를 크게 벌합니다"
      },
      {
        "label": "오차를 실제값 대비 %로 말하고 싶다",
        "on": [
          2
        ],
        "note": "실제값이 0 근처면 쓰지 않습니다"
      },
      {
        "label": "타깃 분산의 몇 %를 설명하는가",
        "on": [
          3
        ],
        "note": "클수록 좋은 지표입니다"
      }
    ]
  },
  "w9d3-resid-mls-c01": {
    "boxes": [
      {
        "name": "무작위로 흩어진 잔차",
        "sub": "정상"
      },
      {
        "name": "곡선 패턴의 잔차",
        "sub": "비선형을 놓침"
      },
      {
        "name": "깔때기 모양 잔차",
        "sub": "오차 분산 변화"
      }
    ],
    "options": [
      {
        "label": "잔차가 0 주변에 무작위로 퍼진다",
        "on": [
          0
        ],
        "note": "체계적 결함이 없습니다"
      },
      {
        "label": "잔차가 U자 곡선을 그린다",
        "on": [
          1
        ],
        "note": "모델이 비선형 관계를 못 잡았습니다"
      },
      {
        "label": "예측값이 클수록 잔차가 퍼진다",
        "on": [
          2
        ],
        "note": "이분산을 의심합니다"
      }
    ]
  },
  "w9d4-who-mls-c01": {
    "boxes": [
      {
        "name": "Debugger",
        "sub": "학습 중 텐서·규칙"
      },
      {
        "name": "Clarify",
        "sub": "편향·SHAP 설명"
      },
      {
        "name": "Model Monitor",
        "sub": "배포 후 드리프트"
      },
      {
        "name": "오류 분석",
        "sub": "틀린 사례의 패턴"
      }
    ],
    "options": [
      {
        "label": "학습 중 그래디언트 소실을 자동 탐지",
        "on": [
          0
        ],
        "note": "규칙으로 이상을 조기에 알아챕니다"
      },
      {
        "label": "집단 간 공정성과 피처 기여도를 설명",
        "on": [
          1
        ],
        "note": "편향 탐지와 SHAP입니다"
      },
      {
        "label": "운영 중 입력 분포가 변한다",
        "on": [
          2
        ],
        "note": "배포 후의 영역입니다"
      },
      {
        "label": "틀린 케이스를 모아 패턴을 찾는다",
        "on": [
          3
        ],
        "note": "지표 너머에서 사람이 하는 작업입니다"
      }
    ]
  },
  "w10d1-four-mls-c01": {
    "boxes": [
      {
        "name": "Real-time",
        "sub": "상시 가동 · 밀리초"
      },
      {
        "name": "Serverless",
        "sub": "0으로 축소 · 콜드 스타트"
      },
      {
        "name": "Asynchronous",
        "sub": "큐 · 큰 페이로드"
      },
      {
        "name": "Batch Transform",
        "sub": "데이터셋 일괄"
      }
    ],
    "options": [
      {
        "label": "지속적 트래픽에 저지연이 필요하다",
        "on": [
          0
        ],
        "note": "항상 켜져 있는 인스턴스가 응답합니다"
      },
      {
        "label": "간헐적이고 예측 불가한 트래픽, 유휴 비용 0",
        "on": [
          1
        ],
        "note": "요청이 없으면 0으로 축소됩니다"
      },
      {
        "label": "큰 페이로드와 긴 처리 시간",
        "on": [
          2
        ],
        "note": "요청을 큐에 넣고 결과를 S3에 씁니다"
      },
      {
        "label": "대량 오프라인 일괄 추론",
        "on": [
          3
        ],
        "note": "끝나면 리소스를 자동 해제합니다"
      }
    ]
  },
  "w10d1-pick-mls-c01": {
    "boxes": [
      {
        "name": "Asynchronous",
        "sub": "개별 요청을 큐에"
      },
      {
        "name": "Batch Transform",
        "sub": "S3 데이터셋 전체"
      }
    ],
    "options": [
      {
        "label": "온라인에서 들어오는 개별 요청이고 즉답이 필요 없다",
        "on": [
          0
        ],
        "note": "요청 단위가 개별 요청입니다"
      },
      {
        "label": "S3에 쌓인 전체 데이터에 야간 일괄 채점",
        "on": [
          1
        ],
        "note": "요청 단위가 데이터셋 전체입니다"
      }
    ]
  },
  "w10d2-layers-mls-c01": {
    "boxes": [
      {
        "name": "Model",
        "sub": "아티팩트 + 컨테이너"
      },
      {
        "name": "EndpointConfig",
        "sub": "인스턴스·Variant 설정"
      },
      {
        "name": "Endpoint",
        "sub": "서비스되는 대상"
      }
    ],
    "options": [
      {
        "label": "S3 모델 아티팩트와 추론 컨테이너를 묶는다",
        "on": [
          0
        ],
        "note": "Model이 담당합니다"
      },
      {
        "label": "인스턴스 종류·수와 Variant 가중치를 정한다",
        "on": [
          1
        ],
        "note": "구성을 바꿀 땐 새 EndpointConfig를 씁니다"
      },
      {
        "label": "HTTPS로 호출하는 서비스 대상",
        "on": [
          2
        ],
        "note": "EndpointConfig를 가리킵니다"
      }
    ]
  },
  "w10d3-opt-mls-c01": {
    "boxes": [
      {
        "name": "Neo",
        "sub": "하드웨어에 맞게 컴파일"
      },
      {
        "name": "Elastic Inference",
        "sub": "CPU에 필요한 만큼 GPU(신규 고객 제공 중단)"
      },
      {
        "name": "Inferentia",
        "sub": "추론 전용 칩"
      },
      {
        "name": "양자화·프루닝·증류",
        "sub": "모델을 작게"
      }
    ],
    "options": [
      {
        "label": "엣지 디바이스나 특정 인스턴스에 맞게 최적화",
        "on": [
          0
        ],
        "note": "모델 변경 없이 연산 그래프를 재구성합니다"
      },
      {
        "label": "GPU를 100% 쓰지 않는 추론 비용을 낮춘다",
        "on": [
          1
        ],
        "note": "필요한 만큼의 가속만 붙입니다"
      },
      {
        "label": "동등한 처리량을 GPU보다 싸게",
        "on": [
          2
        ],
        "note": "Inf1/Inf2 인스턴스에 탑재됩니다"
      },
      {
        "label": "하드웨어를 바꾸기 전에 모델 자체를 줄인다",
        "on": [
          3
        ],
        "note": "정확도 손실이 생길 수 있습니다"
      }
    ]
  },
  "w10d4-strategy-mls-c01": {
    "boxes": [
      {
        "name": "A/B",
        "sub": "분할 노출 후 비교"
      },
      {
        "name": "Blue/Green",
        "sub": "전면 전환 + 빠른 롤백"
      },
      {
        "name": "카나리",
        "sub": "소량부터 점진 확대"
      },
      {
        "name": "섀도",
        "sub": "사용자 노출 0"
      }
    ],
    "options": [
      {
        "label": "실사용 KPI로 어느 쪽이 나은지 가린다",
        "on": [
          0
        ],
        "note": "목적은 비교입니다"
      },
      {
        "label": "검증을 마친 새 버전으로 한 번에 넘기고 되돌릴 길을 둔다",
        "on": [
          1
        ],
        "note": "블루로 즉시 복귀할 수 있습니다"
      },
      {
        "label": "5%부터 늘리고 문제가 생기면 자동 복귀",
        "on": [
          2
        ],
        "note": "알람과 베이크 타임을 둡니다"
      },
      {
        "label": "사용자 노출 없이 실트래픽으로 검증",
        "on": [
          3
        ],
        "note": "신버전 출력은 로그에만 남습니다"
      }
    ]
  },
  "w10d5-slot-mls-c01": {
    "boxes": [
      {
        "name": "추론 방식",
        "sub": "트래픽·페이로드"
      },
      {
        "name": "운영·스케일",
        "sub": "Auto Scaling·MME"
      },
      {
        "name": "최적화",
        "sub": "지연·비용·처리량"
      },
      {
        "name": "배포 전략",
        "sub": "노출 허용 여부"
      }
    ],
    "options": [
      {
        "label": "트래픽 패턴과 페이로드 크기",
        "on": [
          0
        ],
        "note": "실시간·서버리스·비동기·배치 중 고릅니다"
      },
      {
        "label": "모델이 수천 개이고 호출이 들쭉날쭉하다",
        "on": [
          1
        ],
        "note": "멀티모델 엔드포인트가 맞습니다"
      },
      {
        "label": "지연↓ 비용↓ 처리량↑ 중 무엇이 요구인가",
        "on": [
          2
        ],
        "note": "목표에 따라 처방이 다릅니다"
      },
      {
        "label": "사용자에게 노출해도 되는가",
        "on": [
          3
        ],
        "note": "섀도·카나리·Blue/Green·A/B를 가릅니다"
      }
    ]
  },
  "w11d1-drift-mls-c01": {
    "boxes": [
      {
        "name": "데이터(공변량) 드리프트",
        "sub": "입력 X 분포 변화"
      },
      {
        "name": "레이블 드리프트",
        "sub": "정답 비율 변화"
      },
      {
        "name": "컨셉 드리프트",
        "sub": "X→y 관계 변화"
      }
    ],
    "options": [
      {
        "label": "입력 피처 평균이 어느 날부터 이동했다",
        "on": [
          0
        ],
        "note": "레이블 없이 관측 가능한 선행 신호입니다"
      },
      {
        "label": "사기 비율 자체가 달라졌다",
        "on": [
          1
        ],
        "note": "타깃 분포의 변화입니다"
      },
      {
        "label": "같은 입력인데 정답이 달라졌다",
        "on": [
          2
        ],
        "note": "가장 위험하고 레이블 없이는 볼 수 없습니다"
      }
    ]
  },
  "w11d2-registry-mls-c01": {
    "boxes": [
      {
        "name": "Model Package Group",
        "sub": "모델 한 종류의 버전 묶음"
      },
      {
        "name": "Model Package",
        "sub": "버전 하나"
      },
      {
        "name": "승인 상태",
        "sub": "Pending → Approved"
      },
      {
        "name": "배포 파이프라인",
        "sub": "승인 시 시작"
      }
    ],
    "options": [
      {
        "label": "모델 이름별로 버전을 모아 관리한다",
        "on": [
          0,
          1
        ],
        "note": "그룹 안에 버전 단위로 등록됩니다"
      },
      {
        "label": "승인 전에는 배포하지 않는다",
        "on": [
          2
        ],
        "note": "기본 상태는 PendingManualApproval입니다"
      },
      {
        "label": "승인되면 배포가 자동으로 시작된다",
        "on": [
          2,
          3
        ],
        "note": "승인 이벤트가 CI/CD를 트리거합니다"
      }
    ]
  },
  "w11d3-pillars-mls-c01": {
    "boxes": [
      {
        "name": "IAM 실행 역할",
        "sub": "누가 무엇을 할 수 있나"
      },
      {
        "name": "VPC 격리",
        "sub": "어디로 통신하나"
      },
      {
        "name": "KMS 암호화",
        "sub": "누가 복호화하나"
      }
    ],
    "options": [
      {
        "label": "필요한 S3 경로와 KMS 키에만 권한을 준다",
        "on": [
          0
        ],
        "note": "최소 권한 원칙입니다"
      },
      {
        "label": "민감 데이터가 인터넷에 나가면 안 된다",
        "on": [
          1
        ],
        "note": "프라이빗 서브넷과 VPC 엔드포인트를 씁니다"
      },
      {
        "label": "저장 중·전송 중 데이터를 보호한다",
        "on": [
          2
        ],
        "note": "고객 관리형 키로 복호화 주체를 통제합니다"
      }
    ]
  },
  "w11d4-cost-mls-c01": {
    "boxes": [
      {
        "name": "학습 비용",
        "sub": "총량이 문제"
      },
      {
        "name": "추론 비용",
        "sub": "유휴 시간이 문제"
      },
      {
        "name": "Spot + 체크포인트",
        "sub": "학습 절감"
      },
      {
        "name": "Savings Plans",
        "sub": "안정 사용량 약정"
      }
    ],
    "options": [
      {
        "label": "학습 비용을 줄인다",
        "on": [
          0,
          2
        ],
        "note": "Spot과 체크포인트를 씁니다"
      },
      {
        "label": "추론 엔드포인트가 한가한 시간에 놀고 있다",
        "on": [
          1
        ],
        "note": "서버리스·비동기·스케일링을 봅니다"
      },
      {
        "label": "사용량이 오래 안정적이다",
        "on": [
          3
        ],
        "note": "1년·3년 약정 할인이 후보입니다"
      }
    ]
  },
  "w11d4-log-mls-c01": {
    "boxes": [
      {
        "name": "CloudWatch",
        "sub": "지표·로그·경보"
      },
      {
        "name": "CloudTrail",
        "sub": "누가 API를 호출했나"
      }
    ],
    "options": [
      {
        "label": "엔드포인트 호출량·지연·오류를 본다",
        "on": [
          0
        ],
        "note": "지표와 경보의 영역입니다"
      },
      {
        "label": "누가 엔드포인트 구성을 변경했는지 감사한다",
        "on": [
          1
        ],
        "note": "관리 API 호출 기록입니다"
      }
    ]
  },
};
