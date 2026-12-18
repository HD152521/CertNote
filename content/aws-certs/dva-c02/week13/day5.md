<!-- layout: steps -->
# Day 5 - 최종 모의고사 + 시험 준비 완료

마지막 날이다. 시험을 읽는 법, 계산, 손에 남길 명령을 확인하고 모의고사를 푼다.

## 1. 시험 정보

- DVA-C03 시험 형식과 동일한 모의고사를 풀어본다
- 취약 영역을 파악하고 마지막 정리를 한다
- 시험 당일 전략을 수립한다

```
시험명: AWS Certified Developer - Associate (DVA-C03)
시간: 130분
문제 수: 65문제 (채점 문제 50개 + 미채점 15개)
합격 점수: 720/1000
비용: $150 USD
언어: 한국어 포함 다국어 지원
문제 유형: 단일 선택 (4개 보기), 다중 선택 (5-6개 중 2-3개)
```

```
도메인 1  AWS 서비스를 이용한 개발          30%   ≈ 15문제 (채점 50문제 기준)
도메인 2  보안                              26%   ≈ 13문제
도메인 3  테스트 및 배포                    22%   ≈ 11문제
도메인 4  문제 해결 및 최적화                22%   ≈ 11문제
────────────────────────────────────────────────────────────
합격선 720/1000 → 문항 수로 환산하면 대략 35문제 안팎을 맞혀야 한다.
(정확한 환산은 문항 난이도 기반 척도 점수라 단순 비율은 아니지만,
 "70% 초반을 안정적으로 넘긴다"는 목표 감각을 잡는 데는 충분하다.)
```

여기서 읽어야 할 것은 숫자가 아니라 **비중의 모양**이다. 도메인 1과 2를 합치면 절반을 훌쩍 넘고, 이 둘은 결국 "**Lambda·API Gateway·DynamoDB로 무언가를 만들고, 그 접근 권한과 비밀을 어떻게 다루는가**"로 수렴한다. 남은 시간이 얼마 없다면 새로운 서비스를 더 보는 대신 이 축을 다시 훑는 편이 점수 기대값이 높다. 도메인 4(문제 해결 및 최적화)는 별도 지식이라기보다 **앞의 세 도메인을 에러 메시지 쪽에서 되짚는** 영역이라, 이번 주 내내 정리한 에러·증상 표가 그대로 대비가 된다.

<!-- more -->
📅 날짜: 2026년 8월 13일 (목요일)  
🎯 주제: DVA-C03 최종 모의고사 & 시험 준비  
⏱️ 학습 시간: 약 130분 (시험 시간과 동일)

---

### 📖 시험 정보 최종 확인

### 도메인 배점 구조 — 시간을 어디에 쓸 것인가
<!-- /more -->

## 2. 문제 읽는 법

```
1단계  마지막 한 문장을 먼저 읽는다
       "가장 비용 효율적인 방법은?" / "운영 부담이 가장 적은 것은?"
       / "가장 안전한 것은?"  ← 무엇을 최적화하라는지가 정답을 바꾼다

2단계  지문에서 제약 키워드에 표시한다
       "실시간" · "순서" · "재처리" · "여러 소비자" · "1년 보존"
       "서버를 관리하고 싶지 않다" · "기존 코드를 바꾸지 않고"
       "규정상 감사 로그" · "다른 계정" · "VPC 안에서만"

3단계  안티패턴이 섞인 보기를 먼저 지운다 (대개 1~2개는 여기서 사라진다)
       액세스 키 하드코딩 / Lambda→Lambda 동기 호출 / root 사용
       / 퍼블릭 액세스 허용 / 폴링 루프 직접 구현 / 평문 비밀번호

4단계  남은 2개를 1단계의 최적화 기준으로 가른다
       비용이면 → 서버리스·Spot·HTTP API·Bucket Key 쪽
       운영 부담이면 → 관리형·자동화 쪽
       안전이면 → 점진 배포·자동 롤백·최소 권한 쪽
```

같은 지문이라도 마지막 문장이 "비용 효율"이냐 "가장 안전"이냐에 따라 정답이 갈리도록 설계된 문제가 있다. 예컨대 배포 전략 문제에서 "가장 빠른"이면 AllAtOnce, "가장 안전한"이면 Immutable 또는 Blue/Green, "추가 비용 없이 무중단"이면 Rolling 계열로 답이 이동한다. **최적화 기준을 먼저 확정하지 않으면 네 보기가 전부 그럴듯해 보인다.**

"두 개를 고르시오"는 사실상 **서로 다른 층에서 하나씩** 고르라는 뜻인 경우가 많다. 예를 들어 "Lambda가 DynamoDB에 접근하지 못한다 — 원인 두 가지"라면 정답 쌍은 대개 (IAM 권한 계열 하나) + (네트워크·설정 계열 하나)로 짜인다. 같은 층의 답 두 개를 고르고 있다면 한 번 의심해 볼 만하다.

```demo
w13-read-dva-c02
```

```check
q: 보기 여러 개가 다 동작할 것 같을 때 먼저 볼 것은?
+ 마지막 문장의 최적화 기준
- 가장 긴 보기
- 서비스 이름의 수
why: 비용·운영 부담·성능 중 무엇을 묻는지가 답을 가릅니다.
```

<!-- more -->
65문제를 130분에 푼다는 건 문제당 평균 2분이다. 지문을 처음부터 정독하면 시간이 모자란다. 실전에서 통하는 순서는 **"마지막 문장 → 제약 키워드 → 보기 소거"** 다.

보기 네 개가 전부 그럴듯하게 느껴진다면, 그 문제는 대개 **같은 목표를 서로 다른 층에서 달성하는 방법들**을 나열해 둔 것이다. 예컨대 "Lambda가 DynamoDB 스로틀링을 겪는다"에 대해 (a) RCU 증액, (b) 온디맨드 전환, (c) DAX 도입, (d) 파티션 키 재설계가 나란히 놓이면 넷 다 유효한 조치처럼 보인다. 이때 답을 가르는 것은 지문에 심어 둔 **한 줄의 제약**이다 — "트래픽 패턴이 예측 불가능하다"면 온디맨드, "동일 항목에 읽기가 집중된다"면 DAX, "특정 키에만 몰린다"면 재설계, "전반적으로 부족하다"면 증액이다. 그래서 보기가 다 맞아 보일수록 지문으로 되돌아가 **제약 문장을 한 줄 더 찾는 것**이 정답률을 올린다. 시험 문항은 유효한 해법들 사이에서 "이 상황에 가장 맞는 것"을 고르게 하는 형태다.

### 다중 선택(2개 고르기)에서의 요령
<!-- /more -->

## 3. 계산 세 가지

```
① Lambda 동시성
   동시성 = 초당 요청 수 × 평균 실행 시간(초)
   예) 초당 50건 × 평균 0.4초 = 20  → 여유를 보고 예약 동시성 설정
   함정: "평균 실행 시간"이 ms로 주어지면 초로 바꿔야 한다

② DynamoDB 용량   (읽기는 4KB, 쓰기는 1KB, 언제나 올림)
   강력 읽기 = ceil(KB/4) × 1 × 초당요청     최종 읽기 = × 0.5
   일반 쓰기 = ceil(KB/1) × 1 × 초당요청     트랜잭션  = × 2
   예) 3KB 항목, 최종 일관성 200회/초
       ceil(3/4)=1 → 1 × 0.5 × 200 = 100 RCU

③ Kinesis 샤드 수
   필요 샤드 = max( 초당 유입 MB ÷ 1MB , 초당 레코드 수 ÷ 1,000 )
   예) 초당 3MB · 초당 4,000 레코드
       max(3, 4) = 4개 샤드  ← 레코드 수 쪽이 더 크게 잡히는 경우가 함정
```

> ⚠️ **함정**: 계산 문제에서 점수를 잃는 원인은 공식을 몰라서가 아니라 **읽기 4KB와 쓰기 1KB를 바꿔 쓰거나, 트랜잭션 2배를 빠뜨려서**인 경우가 많다. 검산 기준은 하나다. 같은 항목이면 **WCU 숫자가 RCU(강력)보다 4배 크게** 나와야 한다. 그렇지 않으면 어딘가에서 단위를 뒤집은 것이다. Kinesis도 마찬가지로 "MB 조건"과 "레코드 수 조건" 중 **큰 쪽**이 답인데, 작은 쪽을 답으로 고르게 만드는 보기가 함께 제시되기 쉽다.

```demo
w13-calc-dva-c02
```

<!-- more -->
계산 문제는 지식이 아니라 절차라서, 시험장에서 흔들리지 않으려면 **단위를 소리 내어 확인하는 습관**이 전부다.
<!-- /more -->

## 4. 명령과 증상

```bash
# 지금 나는 누구인가 — 권한 문제 디버깅의 0순위
aws sts get-caller-identity

# 함수 설정 한눈에 (타임아웃·메모리·역할·VPC를 한 번에 확인)
aws lambda get-function-configuration --function-name my-func

# 별칭을 새 버전으로 이동 = 배포, 되돌리면 = 즉시 롤백
aws lambda update-alias --function-name my-func --name prod --function-version 7

# 스로틀·에러·지연을 로그보다 먼저 지표로 확인
aws cloudwatch get-metric-statistics --namespace AWS/Lambda \
  --metric-name Throttles --dimensions Name=FunctionName,Value=my-func \
  --start-time 2026-08-13T00:00:00Z --end-time 2026-08-13T12:00:00Z \
  --period 300 --statistics Sum

# 큐에 얼마나 밀려 있나 (백로그 = 소비자가 못 따라가고 있다는 신호)
aws sqs get-queue-attributes --queue-url "$QUEUE_URL" \
  --attribute-names ApproximateNumberOfMessages ApproximateNumberOfMessagesNotVisible
```

```python
# API Gateway(Lambda Proxy) 응답 계약 — 이 형태를 벗어나면 502
def handler(event, context):
    try:
        item = load(event["pathParameters"]["id"])
        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps(item),      # 반드시 "문자열"
        }
    except NotFound:
        return {"statusCode": 404, "body": json.dumps({"message": "not found"})}
    except Exception as e:
        print(f"unhandled: {e}")           # 상세는 로그로만
        return {"statusCode": 500, "body": json.dumps({"message": "internal error"})}
```

| 시험장에서 보게 될 증상 | 즉시 떠올릴 원인 |
|----------------------|----------------|
| 502 Bad Gateway | Lambda 응답 형식 위반(`body`가 문자열이 아님) |
| 504 Gateway Timeout | 통합 타임아웃(기본 29초) 초과 |
| 429 Too Many Requests | API Gateway 스로틀 또는 사용 계획 한도 |
| `TooManyRequestsException` | Lambda 동시성 한도 |
| `ProvisionedThroughputExceededException` | DynamoDB 용량 또는 **핫 파티션** |
| `AccessDeniedException` | 실행 역할·리소스 정책·KMS 키 정책 중 하나 |
| 태스크가 시작조차 안 됨(ECS) | **executionRole** (이미지 pull·비밀 주입) |
| 앱 로그에 AccessDenied(ECS) | **taskRole** |
| 메시지가 중복 처리됨 | 가시성 타임아웃 < 처리 시간 |

가상의 사례로, 실패 패턴 하나는 **"확실한 문제에서 시간을 흘리는 것"** 이다. 65문제 중 앞쪽 20문제에 60분을 쓰고 뒤에서 몰아치다 계산 문제를 통째로 찍는 식이다. 실전 배분은 단순하다 — 1분 안에 판단이 서지 않으면 즉시 플래그하고 넘어간다. 계산 문제는 오히려 **뒤로 미루는 편이 낫다.** 앞에서 만난 개념 문제들이 단위 감각을 되살려 주어, 두 번째 순회에서 더 빠르고 정확하게 풀리는 경우가 많다. 그리고 처음 고른 답을 바꿀 때는 "새로 찾은 근거"가 있을 때만 바꾼다 — 불안해서 바꾸는 변경은 손해가 되기 쉽다.

<!-- more -->
시험은 객관식이지만 문제는 실무 화면을 묘사한다. 아래 몇 줄을 눈으로 훑어 두면 "이 상황에서 개발자가 실제로 무엇을 하는가"라는 관점이 살아나 지문이 훨씬 빨리 읽힌다.
<!-- /more -->

## 정리

13주 동안 쌓은 것을 시험장에서 꺼내 쓰는 일은 지식의 문제라기보다 **절차의 문제**다.

- 마지막 문장에서 최적화 기준을 먼저 확정한다.
- 제약 키워드에 표시하고, 안티패턴 보기를 지운 뒤, 남은 둘을 기준으로 가른다.
- 계산은 단위를 소리 내어 확인하고, 막히면 미련 없이 플래그한다.

<!-- more -->
오늘 정리한 증상-원인 표는 시험뿐 아니라 실무에서도 그대로 쓰인다. 이 자격증이 검증하려는 것도 "AWS 위에서 문제가 생겼을 때 어느 층부터 의심할 줄 아는가"이기 때문이다. 아래 모의고사는 그 절차를 실제 문항 위에서 한 번 더 확인하는 자리다.
<!-- /more -->

## 📝 연습 문제 (최종 모의고사 30문항)

**문제 1.** Lambda에서 초당 100개 요청을 처리하고 평균 실행 시간이 2초라면 필요한 동시성은?

A) 100  
B) 300  
C) 200  
D) 50  

**정답: C**

해설: 동시성 = 초당 요청 수(100) × 평균 실행 시간(2) = 200

---

**문제 2.** DynamoDB에서 7KB 항목을 트랜잭션으로 쓸 때 소비 WCU는?

A) 7 WCU  
B) 4 WCU  
C) 14 WCU  
D) 2 WCU  

**정답: C**

해설: ceil(7/1) × 2 = 7 × 2 = 14 WCU (트랜잭션은 2배)

---

**문제 3.** S3에서 SSE-KMS를 사용할 때 발생할 수 있는 문제는?

A) 암호화 성능 저하  
B) 버킷 크기 제한  
C) 데이터 손실 위험  
D) KMS API 호출 한도 초과 (스로틀링)  

**정답: D**

해설: 대용량 트래픽에서 SSE-KMS는 모든 객체 접근 시 KMS API를 호출하므로 KMS 호출 한도에 도달할 수 있다.

---

**문제 4.** API Gateway에서 Lambda로 요청을 전달할 때 원래 HTTP 요청의 헤더, 쿼리 파라미터, 바디를 모두 전달받으려면?

A) AWS_PROXY (Lambda Proxy) 통합  
B) HTTP 통합 타입  
C) AWS 통합 타입  
D) MOCK 통합  

**정답: A**

해설: Lambda Proxy는 원래 HTTP 요청의 모든 정보(메서드, 헤더, 쿼리, 바디)를 Lambda event 객체로 전달한다.

---

**문제 5.** 다음 중 Kinesis Data Streams와 SQS의 공통점은?

A) 순서 보장  
B) 여러 Consumer가 동시에 읽을 수 있음  
C) 처리량 무제한  
D) 메시지 보존 기간이 있음  

**정답: D**

해설: 두 서비스 모두 메시지/레코드 보존 기간이 있다 (SQS 최대 14일, Kinesis 최대 365일).

---

**문제 6.** CodeDeploy에서 배포 후 ValidateService 단계가 실패하면?

A) 배포 성공 처리  
B) 수동 롤백 필요  
C) 자동 롤백  
D) 알람 발생  

**정답: C**

해설: ValidateService 단계 실패 시 CodeDeploy는 자동으로 이전 버전으로 롤백한다.

---

**문제 7.** CloudWatch Logs에서 특정 로그 패턴의 수를 지표로 변환하여 알람을 설정하려면?

A) Metric Filter  
B) CloudTrail  
C) CloudWatch Insights  
D) EventBridge  

**정답: A**

해설: Metric Filter를 사용하면 로그 패턴을 CloudWatch 지표로 변환하고 알람을 설정할 수 있다.

---

**문제 8.** SQS에서 메시지를 처리하는 데 10분이 걸릴 때 Visibility Timeout의 적절한 값은?

A) 5분  
B) 30초 (기본값)  
C) 15분 (처리 시간보다 길게)  
D) 12시간  

**정답: C**

해설: Visibility Timeout은 처리 시간보다 길게 설정해야 한다. 10분 처리라면 15분 이상으로 설정한다.

---

**문제 9.** Cognito에서 Facebook으로 소셜 로그인을 구현할 때 사용하는 기능은?

A) User Pool (소셜 제공자 통합)  
B) OpenID Connect  
C) Identity Pool 단독  
D) SAML 연동  

**정답: A**

해설: Cognito User Pool은 Facebook, Google, Apple 등 소셜 로그인을 직접 통합할 수 있다.

---

**문제 10.** Aurora Global Database를 사용할 때 재해 복구(DR) 목표는?

A) RPO < 5분, RTO < 1시간  
B) RPO < 1시간, RTO < 4시간  
C) RPO = 0, RTO = 0  
D) RPO 수 초, RTO 수 분  

**정답: D**

해설: Aurora 글로벌 데이터베이스는 일반적으로 1초 미만의 복제 지연과 수 초 수준의 RPO, 수 분 단위의 Failover 시간(RTO)을 제공한다.

---

**문제 11.** Lambda 함수가 VPC 내 RDS에 접근하기 위한 필수 조건은?

A) NAT 게이트웨이 필수  
B) VPN 연결 필요  
C) Lambda를 퍼블릭 서브넷에 배치  
D) Lambda를 VPC에 구성, RDS와 같은 VPC 또는 피어링된 VPC  

**정답: D**

해설: Lambda를 VPC에 구성하고 RDS와 통신할 수 있는 보안 그룹과 서브넷을 설정해야 한다.

---

**문제 12.** 클라이언트가 서버 통하지 않고 S3에 직접 파일을 업로드하려면?

A) 멀티파트 업로드  
B) S3 게이트웨이 엔드포인트  
C) S3 Transfer Acceleration  
D) PUT 프리사인 URL  

**정답: D**

해설: PUT 프리사인 URL을 Lambda에서 생성하여 클라이언트에 전달하면, 클라이언트가 서버 없이 S3에 직접 업로드할 수 있다.

---

**문제 13.** DynamoDB에서 핫 파티션을 방지하기 위한 파티션 키 선택 기준은?

A) 국가 코드  
B) 날짜/시간  
C) 상태 코드  
D) 높은 카디널리티 (UserId, UUID 등)  

**정답: D**

해설: 파티션 키는 높은 카디널리티를 가져야 데이터와 트래픽이 고르게 분산되어 핫 파티션을 방지한다.

---

**문제 14.** CloudFormation 스택 삭제 시 S3 버킷이 삭제되지 않으려면?

A) S3 버전 관리 활성화  
B) 버킷 이름에 특수 문자 포함  
C) 버킷 정책으로 삭제 거부  
D) DeletionPolicy: Retain 설정  

**정답: D**

해설: `DeletionPolicy: Retain`을 리소스에 설정하면 스택 삭제 시 해당 리소스는 삭제되지 않고 유지된다.

---

**문제 15.** Step Functions에서 여러 Lambda를 병렬로 실행한 후 모두 완료되면 다음 단계로 진행하려면?

A) Parallel 상태  
B) Wait 상태  
C) Map 상태  
D) Choice 상태  

**정답: A**

해설: Parallel 상태는 여러 브랜치를 동시에 실행하고 모든 브랜치가 완료된 후 다음 상태로 이동한다.

---

**문제 16.** X-Ray 샘플링에서 모든 요청을 추적하는 설정은?

A) rate: 1.0, fixed_target: 0  
B) X-Ray에서 불가능  
C) SamplingRate: 100%  
D) rate: 0.05, fixed_target: 1  

**정답: A**

해설: `fixed_target: 0, rate: 1.0`으로 설정하면 모든 요청을 추적한다 (비용 주의).

---

**문제 17.** API Gateway에서 Lambda 함수가 응답할 때 반드시 반환해야 하는 형식은 (Lambda Proxy 통합 시)?

A) 응답 바디만 반환  
B) HTTP 응답 객체 직접 반환  
C) JSON 바디만 반환  
D) {"statusCode": ..., "headers": ..., "body": ...}  

**정답: D**

해설: Lambda Proxy 통합 시 Lambda는 `{statusCode, headers, body}` 형식의 응답 객체를 반환해야 한다.

---

**문제 18.** ElastiCache를 세션 스토어로 사용할 때 적합한 엔진과 이유는?

A) Memcached - 단순하고 빠름  
B) Redis - 영속성, 만약 세션 데이터 손실을 방지해야 할 경우  
C) 둘 다 동일  
D) RDS를 대신 사용  

**정답: B**

해설: 세션 데이터 손실을 방지하고 영속성이 필요하다면 Redis를 선택한다. 단순 캐시면 Memcached도 가능하다.

---

**문제 19.** CodePipeline에서 GitHub 소스를 사용할 때 코드 변경 감지 방법은?

A) 주기적 폴링  
B) S3 이벤트  
C) 수동 트리거  
D) GitHub webhook을 통한 이벤트 기반  

**정답: D**

해설: CodePipeline은 GitHub webhook을 통해 push 이벤트가 발생하면 즉시 파이프라인을 시작한다.

---

**문제 20.** Lambda 함수가 DynamoDB를 읽을 때 `ProvisionedThroughputExceededException`이 발생하면?

A) DynamoDB 읽기 용량 단위(RCU) 증가 또는 온디맨드 모드로 전환  
B) Lambda 동시성 증가  
C) Lambda 메모리 증가  
D) API Gateway 캐시 활성화  

**정답: A**

해설: 이 오류는 DynamoDB의 읽기 처리량 한계 초과이므로 RCU를 증가시키거나 온디맨드 모드로 전환해야 한다.

---

**문제 21.** KMS에서 Customer Managed Key를 삭제하면 어떻게 되는가?

A) 즉시 삭제  
B) AWS 승인 필요  
C) 영구 삭제 불가  
D) 7-30일의 대기 기간 후 삭제  

**정답: D**

해설: CMK 삭제는 7-30일의 예약 삭제 기간이 있으며, 이 기간 동안 취소가 가능하다.

---

**문제 22.** SQS FIFO 큐에서 동일한 메시지가 2번 전송되는 것을 방지하려면?

A) MessageDeduplicationId 사용  
B) MessageGroupId 사용  
C) VisibilityTimeout 설정  
D) DLQ 설정  

**정답: A**

해설: FIFO 큐의 MessageDeduplicationId는 5분 내에 동일한 ID를 가진 메시지를 중복 처리하지 않는다.

---

**문제 23.** CloudFormation에서 리소스 생성 순서를 제어하려면?

A) 별도 스택으로 분리  
B) 순서 제어 불가  
C) 알파벳 순서로 자동 결정  
D) DependsOn 속성 사용  

**정답: D**

해설: `DependsOn` 속성을 사용하면 특정 리소스가 먼저 생성된 후에 현재 리소스를 생성하도록 순서를 제어할 수 있다.

---

**문제 24.** Lambda 함수가 실행 중 외부 API 호출 타임아웃이 자주 발생할 때 X-Ray로 확인하는 방법은?

A) API Gateway 로그 확인  
B) CloudWatch 로그 확인  
C) Lambda 환경 변수 확인  
D) X-Ray 서비스 맵과 트레이스에서 외부 HTTP 서브세그먼트 시간 확인  

**정답: D**

해설: X-Ray SDK는 외부 HTTP 호출을 자동으로 세그먼트로 기록하여 서비스 맵에서 지연 시간을 시각화한다.

---

**문제 25.** Elastic Beanstalk Rolling with Additional Batch 배포의 장점은?

A) 비용 가장 적음  
B) 롤백 가장 쉬움  
C) 가장 빠른 배포  
D) 배포 중 전체 용량 유지  

**정답: D**

해설: Rolling with Additional Batch는 배포 중 추가 인스턴스를 생성하여 전체 용량을 유지하면서 롤링 배포한다.

---

**문제 26.** Kinesis Data Firehose와 Kinesis Data Streams의 주요 차이점은?

A) Firehose는 완전 관리형 전달(Near RT), Streams는 직접 처리(실시간)  
B) 비용 차이만 있음  
C) Firehose만 여러 Consumer 지원  
D) Streams가 더 비쌈  

**정답: A**

해설: Firehose는 서버리스로 S3/Redshift 등에 자동 전달하고, Streams는 여러 Consumer가 직접 실시간으로 처리한다.

---

**문제 27.** IAM 역할에 신뢰 정책(Trust Policy)이 필요한 이유는?

A) 어느 엔티티가 이 역할을 수임할 수 있는지 정의  
B) 역할 생성에 필수  
C) 역할의 권한 범위 정의  
D) 역할 비용 제어  

**정답: A**

해설: 신뢰 정책(Trust Policy)은 이 역할을 수임(AssumeRole)할 수 있는 엔티티(서비스, 사용자, 계정)를 정의한다.

---

**문제 28.** API Gateway Stage Variable을 사용하는 목적은?

A) 환경(dev/staging/prod)별로 다른 Lambda 함수나 엔드포인트 지정  
B) 인증 설정  
C) 캐싱 설정  
D) API 성능 향상  

**정답: A**

해설: Stage Variable은 각 스테이지(dev, staging, prod)마다 다른 Lambda 별칭이나 엔드포인트를 지정하여 동일 API 구조로 다른 환경에 배포한다.

---

**문제 29.** Lambda 함수에서 타임아웃이 발생했을 때 SQS 메시지는 어떻게 되는가?

A) VisibilityTimeout 후 큐에 다시 나타남  
B) 삭제됨  
C) 처리 중으로 영원히 유지  
D) 즉시 DLQ로 이동  

**정답: A**

해설: Lambda가 SQS 메시지 처리에 실패(타임아웃 포함)하면 VisibilityTimeout이 지난 후 메시지가 큐에 다시 나타난다.

---

**문제 30.** DVA-C03 시험에서 "느슨한 결합(Loose Coupling)" 아키텍처를 구현하려면?

A) SQS, SNS, EventBridge 등 메시징 서비스 활용  
B) RDS로 서비스 간 데이터 공유  
C) 서비스 간 직접 API 호출  
D) 모든 서비스를 하나의 Lambda에 통합  

**정답: A**

해설: SQS, SNS, EventBridge와 같은 메시징 서비스를 통해 서비스 간 직접 의존성을 줄이고 느슨한 결합을 구현한다.

---

## 🎯 시험 당일 전략

```
1. 시험 전날:
   - 핵심 암기 사항 최종 검토
   - 충분한 수면
   
2. 시험 중:
   - 확실한 문제 먼저 해결
   - 헷갈리는 문제는 플래그 표시 후 나중에
   - 남은 시간에 플래그된 문제 재검토
   - 첫 번째 답이 보통 맞음 (신중히 변경)
   
3. 틀리기 쉬운 포인트:
   - Multi-AZ는 성능 향상이 아님 (고가용성)
   - GSI는 최종적 일관성만
   - S3 정적 웹사이트는 HTTP만
   - CloudFront ACM은 us-east-1만
   - EC2 메모리/디스크는 CloudWatch 기본 지표 아님
   - DLQ는 SNS/SQS에서 설정, Lambda Destinations 활용
```

---

## 🧠 시험 직전 30초 체크리스트 - 절대 잊지 말 것

### 숫자 모음

```
Lambda     메모리 10240MB · 타임아웃 30분(시험 기준 15분) · /tmp 10GB · Layer 5개 · ZIP 250MB · 컨테이너 10GB
           동시성 1000 (기본) · 비동기 재시도 2회 · 동기 payload 6MB · 비동기 1MB · 스트리밍 200MB
DynamoDB   항목 400KB · 트랜잭션 100개·4MB · LSI 5개·생성시만 · GSI 20개·언제든
           Streams 24h · Burst 5분 · 파티션당 3000 RCU + 1000 WCU
S3         객체 5TB · 단일 PUT 5GB · 멀티파트 파트 5MB~5GB · 파트수 10000
           Glacier 최소 90일 · Deep Archive 180일 · IA 30일 · IA 객체 최소 128KB
SQS        메시지 1MiB · 보존 1m~14d · VT 0~12h · FIFO 300/s (고처리량 70k)
Kinesis    샤드 쓰기 1MB/s·1000 RPS · 읽기 2MB/s · 보존 24h~365d · On-Demand 200MB/s
EC2        UserData 16KB · Spot 2분 알림 · SG 60 규칙 · 1 인스턴스 5 SG
STS        AssumeRole 1h~12h · 체인 1h · GetSessionToken 36h
RDS        IAM 토큰 15분 · 자동 백업 35일 · Read Replica 5 (Aurora 15)
Aurora     3 AZ × 6 사본 · Backtrack 72시간 · Global RTO 1분/RPO 1초
API GW     캐시 0.5~237GB · TTL 300초 · 429 스로틀 · WebSocket idle 10분·max 2h
KMS        Encrypt 4KB · CMK $1/월 · 자동 회전 1년 (2022~)
DVA-C03    65문제 · 130분 · 720/1000 · $150
```

### 헷갈리기 쉬운 짝 (한 줄 정리)

```
Multi-AZ ≠ Read Replica          → HA(동기) vs 읽기 확장(비동기)
LSI ≠ GSI                        → 생성 시만·Strong vs 언제든·Eventually
SQS Standard ≠ FIFO              → 무제한·순서X vs 300/s·순서·dedup
SNS ≠ EventBridge                → Pub/Sub vs 이벤트 필터·라우팅
Kinesis ≠ SQS                    → 다중 Consumer·재처리 vs 단일·소비후사라짐
Lambda Reserved ≠ Provisioned    → 상한 설정·무료 vs 미리 켜둠·유료
$LATEST ≠ Version                → 변경 가능 vs 불변
Cognito User Pool ≠ Identity Pool → 인증·JWT vs IAM 임시 자격
WAF ≠ Shield                     → Layer 7·앱 공격 vs Layer 3-4·DDoS
KMS Encrypt ≠ GenerateDataKey    → ≤4KB vs Envelope
Secrets Manager ≠ Parameter Store → 회전·$0.40 vs 무료·계층
SSE-S3 ≠ SSE-KMS ≠ SSE-C         → AWS 키 vs KMS·감사 vs 고객키·HTTPS
ECR Basic ≠ Enhanced 스캔        → 무료 CVE vs Inspector·유료
ECS taskRole ≠ executionRole     → 앱이 사용 vs 에이전트가 사용
SAM ≠ CDK                        → YAML 매크로 vs 코드
CFN Stack Policy ≠ Termination Protection → 업데이트 보호 vs 삭제 방지
DeletionPolicy: Retain ≠ Snapshot → 그대로 vs 스냅샷 생성
ALB ≠ NLB                        → L7·HTTP·DNS vs L4·TCP·EIP
EC2 stop ≠ terminate ≠ hibernate → EBS 보존 vs 삭제 vs RAM 보존
OAI (구) ≠ OAC (신)              → CloudFront → S3 비공개 접근
```

### 보안 시나리오 정답 6개

```
DDoS L7 방어                      → Shield Advanced
SQL Injection 방어                → WAF
DB 비밀번호 자동 교체             → Secrets Manager
모바일 앱 → S3 직접 접근          → Cognito Identity Pool
대용량 KMS 암호화                 → Envelope Encryption
3rd-party AssumeRole 보안         → ExternalId (Confused Deputy)
```

### 안티 패턴 = 오답

```
❌ Lambda → Lambda 동기 호출 (직접)
❌ Lambda /tmp에 민감 데이터 영구 저장
❌ S3 같은 버킷에 처리 결과 저장 (무한 루프)
❌ EC2에 액세스 키 하드코딩 (IAM 역할 써야)
❌ Lambda 환경 변수에 비밀번호 평문
❌ root 계정으로 일상 작업
❌ DDB 파티션 키에 date/status (핫 파티션)
❌ Kinesis 한 레코드 실패 후 무한 재시도 (샤드 블록)
❌ CloudFormation Prod DB에 DeletionPolicy 없음
❌ 0.0.0.0/0 SSH 인바운드 허용
```

---

## 학습 결과 점검

3개월 동안 13주 × 5일 × 90분 = **약 100시간**의 학습을 마쳤다.

- **이론 학습 ✅** — 모든 주요 서비스 커버
- **함정 정리 ✅** — 도메인별 함정 패턴 정리
- **모의고사 ✅** — 시험 형식 익숙
- **시험 직전 압축본 ✅** — 마지막 점검 완료

**다음 단계 자격증:**
- AWS Solutions Architect Associate (SAA-C03)
- AWS DevOps Engineer Professional (DOP-C02)
- AWS Security Specialty (SCS-C02)

---

## 📌 3개월 학습 완료 요약

**완료한 주제:**
- Week 1-2: AWS 기초, IAM, EC2, EBS, 로드 밸런서
- Week 3-4: Lambda, API Gateway, 서버리스
- Week 5-6: S3, DynamoDB
- Week 7: RDS, ElastiCache, Aurora
- Week 8: CI/CD (CodeCommit, CodeBuild, CodeDeploy, CodePipeline, Beanstalk)
- Week 9: 보안 (KMS, Secrets Manager, Cognito, WAF, Shield)
- Week 10: 모니터링 (CloudWatch, X-Ray, CloudTrail, EventBridge)
- Week 11: 메시징 (SQS, SNS, Kinesis, Step Functions, AppSync)
- Week 12: 컨테이너/IaC (ECS, Fargate, ECR, CloudFormation, SAM, CDK)
- Week 13: 최종 복습 및 모의고사
