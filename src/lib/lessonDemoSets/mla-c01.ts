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
};
