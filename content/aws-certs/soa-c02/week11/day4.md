<!-- layout: steps -->
# Day 4 - 데이터베이스와 캐시 성능: Database Insights, DynamoDB, DAX, ElastiCache

오늘은 데이터베이스와 캐시의 병목을 본다. Database Insights, DynamoDB, DAX, ElastiCache다.

## 1. Database Insights

오랫동안 쓰던 도구는 **RDS Performance Insights**였다. AWS는 그 수명 종료일을 2026년 7월 31일로 정하고 사용자를 **CloudWatch Database Insights**로 옮겼으므로, 이제 쓸 이름은 이쪽이다. 핵심 개념은 그대로다. **DB 부하(DB load)**, 즉 실제로 일하거나 대기 중인 세션 수를 **대기 이벤트, SQL 문, 호스트, 사용자**별로 쪼개 본다. 부하가 vCPU 수보다 높고 특정 대기 이벤트가 대부분이면 어디를 봐야 할지 알 수 있다.

| 증상과 메트릭 | 방향 |
|---------------|------|
| `CPUUtilization` 높음, 부하가 CPU 위주 | 상위 SQL 튜닝, 그다음 인스턴스 클래스 확장 |
| `FreeableMemory` 부족, `ReadIOPS` 증가 | 작업 데이터가 메모리에 다 안 들어감 |
| `DatabaseConnections` 급증, Lambda 연결 폭주 | 연결을 풀링·재사용하는 **RDS Proxy** |
| `ReadLatency` / `DiskQueueDepth` 높음 | 스토리지 한계 |
| 읽기 위주인데 프라이머리가 포화 | **읽기 전용 복제본**(`ReplicaLag` 감시) |
| `FreeStorageSpace` 감소 | 스토리지 자동 확장 |

<!-- more -->
애플리케이션이 느려지면 데이터베이스가 가장 먼저 의심받고, 억울한 경우도 많다. CPU 40% 그래프는 잠금을 기다리는 쿼리에 대해 아무것도 말해주지 않고, 평균으로는 "용량 안"인 테이블도 특정 핫 키 하나에서는 스로틀이 날 수 있다. 할 일은 **데이터베이스가 무엇을 기다리는지** 찾고, 그 대기를 해소하는 확장 수단(쿼리 개선, 용량, 복제본, 캐시)을 고르는 것이다. CloudOps 시험의 Skill 1.3.5, 2.1.2, 2.1.3에 해당한다.

Database Insights에는 두 가지 모드가 있다. **Standard**는 기본 모드로, 상세 메트릭 7일 보관이 추가 비용 없이 된다. **Advanced**는 긴 보존(15개월), 플릿 전체 뷰, 느린 쿼리 분석, 온디맨드 분석, 그리고 지원 엔진의 잠금·실행 계획 분석을 더한다.

```bash
aws rds modify-db-instance --db-instance-identifier orders-db \
  --database-insights-mode advanced --enable-performance-insights \
  --performance-insights-retention-period 465
```

표준 CloudWatch 메트릭과 함께 본다.

RDS **스토리지 자동 확장**은 여유 공간이 10% 이하인 상태가 5분 이상 지속되면, 설정한 최대 임계값까지 스토리지를 늘린다. 늘리기만 하고, 대량 적재를 모두 따라잡지는 못하므로 여유 공간 알람은 여전히 걸어 둔다.

```bash
aws rds modify-db-instance --db-instance-identifier orders-db --max-allocated-storage 1000
```

Aurora는 리더를 늘리거나(Aurora Auto Scaling), 지정한 최소·최대 범위 안에서 용량을 조절하는 **Aurora Serverless v2**를 쓸 수 있다.
<!-- /more -->

## 2. DynamoDB와 핫 키

DynamoDB의 처리량 모드는 둘이다. **온디맨드**는 기본값이자 대부분의 워크로드에 권장된다. 용량 계획 없이 요청당 지불한다. **프로비저닝**은 용량을 예측할 수 있는 일정한 트래픽에 맞고, 보통 **Auto Scaling**과 함께 쓴다.

| 메트릭 계열 | 의미 |
|-------------|------|
| `ReadThrottleEvents` / `WriteThrottleEvents` | 스로틀된 읽기·쓰기 이벤트(GSI도 확인) |
| `...ProvisionedThroughputThrottleEvents` | 프로비저닝 용량 부족 |
| `...KeyRangeThroughputThrottleEvents` | 파티션 한도, 즉 **핫 키** |
| `...AccountLimitThrottleEvents` | 계정 할당량 |
| `...MaxOnDemandThroughputThrottleEvents` | 설정한 온디맨드 최대치가 너무 낮음 |

```demo
w11d4-1-soa-c02
```

<!-- more -->
```bash
aws application-autoscaling register-scalable-target --service-namespace dynamodb \
  --resource-id table/Orders --scalable-dimension dynamodb:table:ReadCapacityUnits \
  --min-capacity 100 --max-capacity 2000

aws application-autoscaling put-scaling-policy --service-namespace dynamodb \
  --resource-id table/Orders --scalable-dimension dynamodb:table:ReadCapacityUnits \
  --policy-name orders-read-tracking --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration '{"TargetValue":70,"PredefinedMetricSpecification":{"PredefinedMetricType":"DynamoDBReadCapacityUtilization"}}'
```

Auto Scaling은 **반응형**이다. 사용량이 목표를 몇 분 넘겨야 동작하고, 업데이트 자체에도 몇 분이 걸린다. 짧고 날카로운 급증은 늘어나기 전에 스로틀된다. DynamoDB는 사용하지 않은 용량을 **최대 5분치** 버스트 용량으로 남겨 작은 급증을 흡수하지만, 이것에 기대어 설계하면 안 된다.

가장 중요한 문제 해결 개념은 **파티션 한도**다. 파티션 하나는 초당 최대 **읽기 3,000 단위, 쓰기 1,000 단위**를 처리한다. 적응형 용량이 바쁜 파티션으로 처리량을 자동으로 몰아주지만, 항목 하나가 이 한도를 넘게 해주지는 못한다. 그래서 전체 사용량이 프로비저닝보다 훨씬 낮아도 테이블이 스로틀될 수 있다. 원인은 스로틀 메트릭이 말해준다.

**DynamoDB Contributor Insights**는 가장 많이 접근되고 가장 많이 스로틀된 키를 보여줘서, "뭔가 뜨겁다"를 "이 고객 ID가 뜨겁다"로 바꿔준다.

```bash
aws dynamodb update-contributor-insights --table-name Orders \
  --contributor-insights-action ENABLE
```

핫 키는 데이터 모델의 문제다. 파티션 키 값을 더 많이 분산하거나(예: 접미사 추가), 뜨거운 읽기를 캐시한다.
<!-- /more -->

## 3. DAX

**DynamoDB Accelerator(DAX)**는 VPC 안에 두는 관리형 인메모리 캐시다. 애플리케이션은 DAX 클라이언트로 똑같은 DynamoDB API를 호출한다. **항목 캐시**(`GetItem`, `BatchGetItem`)와 **쿼리 캐시**(`Query`, `Scan`)를 두며, 항목 캐시 TTL 기본값은 5분이다. 쓰기는 **write-through**다.

```demo
w11d4-2-soa-c02
```

```check
q: DynamoDB 읽기를 마이크로초로 줄이려면?
- RDS Proxy
+ DAX
- 읽기 전용 복제본
why: DAX는 DynamoDB용 캐시입니다.
```

<!-- more -->
시험이 가르는 지점은 일관성이다. **최종적 일관성** 읽기는 캐시에서 응답할 수 있다. **강력한 일관성** 읽기는 DynamoDB로 그대로 전달되고 캐시되지 않으므로 DAX의 이득이 없다. DAX는 핫 키를 포함한 읽기 위주의 반복 접근에 도움이 되고, 쓰기 위주 워크로드에는 도움이 되지 않는다.
<!-- /more -->

## 4. ElastiCache

**ElastiCache**(Valkey, Redis OSS, Memcached)는 관계형 데이터베이스 앞이나 세션 데이터에 둔다. 무엇을 캐시할지는 애플리케이션이 정한다. **lazy loading**(cache-aside)은 캐시를 먼저 읽고, 없으면 DB에서 읽어 채운다. 데이터가 낡을 수 있어 TTL을 건다. **write-through**는 쓸 때마다 캐시도 갱신한다. 데이터는 신선하지만 쓰기 비용이 늘고, 잘 안 읽는 데이터도 메모리를 차지한다.

| 메트릭 | 의미 | 대표 조치 |
|--------|------|----------|
| `EngineCPUUtilization` | 단일 엔진 스레드가 바쁨(Valkey/Redis OSS) | 읽기는 복제본, 쓰기는 샤드 추가 |
| `CPUUtilization` | 호스트 전체, 작은 노드에서 감시 | 더 큰 노드 유형 |
| `Evictions` | 메모리 한도 때문에 키가 밀려남 | 스케일 업·아웃, TTL 점검 |
| `DatabaseMemoryUsagePercentage` | 메모리 사용 비율 | 제거가 나기 전에 증설 |
| `CacheHitRate` | 약 80% 미만이면 키가 제거·만료됐거나 없음 | TTL과 캐시 전략 점검 |
| `CurrConnections` | 클라이언트 연결 수 | 누수 확인, 연결 풀링 |
| `SwapUsage`, `ReplicationLag` | 메모리 압박, 복제 상태 | 노드 조사 |

<!-- more -->
Valkey와 Redis OSS는 명령을 스레드 하나에서 실행하므로, 큰 인스턴스에서는 호스트 `CPUUtilization`이 낮아 보여도 노드가 포화일 수 있다. `EngineCPUUtilization`이 따로 있는 이유다.

확장 방법은 이렇다. **ElastiCache Serverless**는 노드 관리 없이 확장된다. 노드 기반 클러스터는 **수직**(큰 노드)이나 **수평**으로 늘린다. 읽기 트래픽은 복제본, 쓰기와 데이터 크기는 샤드(클러스터 모드 활성화)이며 온라인 리샤딩을 쓴다. 샤드·복제본 **Auto Scaling**은 클러스터 모드가 켜진 Valkey/Redis OSS의 지원 노드 유형에서 가능하다.
<!-- /more -->

## 5. 캐시 고르기

| 필요 | 답 |
|------|----|
| 캐시 로직 없이 DynamoDB 읽기를 마이크로초로 | DAX |
| SQL 결과, 세션, 리더보드 캐시 | ElastiCache |
| SQL 그대로 읽기 확장 | 읽기 전용 복제본 |
| 엣지의 콘텐츠 | CloudFront(다음 강의) |

## 6. 진단 따라 하기

점심시간마다 결제 페이지가 느리다. 구성은 애플리케이션 계층, ElastiCache 클러스터, Aurora 데이터베이스, 장바구니용 DynamoDB 테이블이다. 짐작으로 아무거나 확장하면 비싸다. 증거를 따라간다.

1. **계층을 좁힌다.** 애플리케이션 트레이스나 로드 밸런서의 대상 응답 시간으로 지연이 애플리케이션 안인지 그 뒤인지 가른다.
2. **캐시를 본다.** 점심에 `CacheHitRate`가 떨어지고 `Evictions`가 늘면, 오전에는 오지 않던 읽기가 데이터베이스로 가고 있다.
3. **데이터베이스를 본다.** Database Insights에서 한가한 시간과 바쁜 시간의 대기 이벤트별 DB 부하를 비교한다. 재고 행의 잠금 대기는 큰 인스턴스가 아니라 트랜잭션 수정이 필요하다. I/O 대기와 CPU 대기는 처방이 다르다.
4. **DynamoDB를 본다.** 테이블과 **글로벌 보조 인덱스**의 스로틀 메트릭을 함께 본다. GSI가 스로틀되면 기본 테이블의 쓰기까지 스로틀될 수 있어서, 테이블만 보던 사람이 놀란다.

> ⚠️ **함정**: 읽기 전용 복제본을 늘려도 쓰기 병목이나 잠금 대기는 해결되지 않으며, 복제본은 지연될 수 있다. 방금 쓴 값을 반드시 봐야 하는 읽기를 지연 중인 복제본으로 보내지 않는다.

<!-- more -->
지연 메트릭은 주의해서 읽는다. DynamoDB `SuccessfulRequestLatency`는 서비스 안에서 걸린 시간만 재므로, 느린 클라이언트, 먼 리전, 스로틀 후 재시도는 여기에 나타나지 않는다. 메트릭은 낮은데 애플리케이션이 느리면 클라이언트 쪽을 본다.

```bash
aws cloudwatch get-metric-statistics --namespace AWS/DynamoDB \
  --metric-name WriteThrottleEvents --dimensions Name=TableName,Value=Carts \
  --start-time 2026-12-01T11:00:00Z --end-time 2026-12-01T14:00:00Z \
  --period 60 --statistics Sum
```

매일 점심처럼 급증이 예측되면, 대상 추적이 반응하기를 기다리지 말고 **예약 조정**으로 트래픽이 오기 전에 최소 용량을 올려 둔다.
<!-- /more -->

## 정리

확장하기 전에 대기를 찾는다. Database Insights는 관계형 세션이 무엇을 기다리는지, DynamoDB 스로틀 메트릭은 용량 문제인지 핫 키 하나인지, 캐시 메트릭은 캐시가 제 일을 하는지 메모리가 부족한지를 알려준다.

<!-- more -->
다음 주는 CloudFront와 Global Accelerator로 시작한다. 캐시가 엣지로 옮겨간다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 운영자가 매일 느려지는 시간대에 RDS for PostgreSQL 인스턴스의 부하를 만드는 SQL 문과 대기 이벤트를 찾아야 한다. 출발점으로 맞는 도구는?

A) 해당 시간대의 RDS API 호출로 필터링한 AWS CloudTrail 이벤트 기록

B) 1초 해상도로 그린 CloudWatch `CPUUtilization`만

C) 데이터베이스 서브넷의 VPC Flow Logs

D) DB 부하를 대기 이벤트·SQL별로 쪼개 보는 CloudWatch Database Insights

**정답: D**

해설: Performance Insights의 후속인 Database Insights는 DB 부하를 대기 이벤트, SQL, 호스트, 사용자별로 보여준다. CloudTrail은 API 호출을 기록할 뿐 SQL 세션을 보지 않고, CPU만으로는 잠금·I/O 대기를 알 수 없으며, Flow Logs는 네트워크 연결 기록이다.

---

**문제 2.** 서버리스 애플리케이션이 트래픽 급증 때 RDS에 수명이 짧은 연결 수천 개를 열어, CPU는 보통 수준인데 데이터베이스 연결이 바닥난다. 가장 좋은 해결책은?

A) 읽기 전용 복제본을 추가하고 쓰기를 포함한 모든 연결을 그쪽으로 보낸다

B) 애플리케이션과 데이터베이스 사이에 RDS Proxy를 둔다

C) 할당 스토리지를 늘리고 스토리지 자동 확장을 켠다

D) Database Insights를 Standard에서 Advanced 모드로 바꾼다

**정답: B**

해설: RDS Proxy는 연결을 풀링·공유해 Lambda 같은 클라이언트의 연결 폭주를 흡수한다. 읽기 복제본은 쓰기를 받지 못하고, 스토리지는 연결 한도와 무관하며, Database Insights는 관찰만 한다.

---

**문제 3.** 프로비저닝 모드 DynamoDB 테이블에서 소비한 쓰기 용량 총량은 프로비저닝보다 훨씬 낮은데 쓰기가 스로틀된다. `WriteKeyRangeThroughputThrottleEvents`가 높다. 원인은?

A) 핫 키 때문에 파티션 하나가 한도 이상의 요청을 받고 있다

B) 전체 트래픽에 비해 테이블의 프로비저닝 쓰기 용량이 너무 낮다

C) 계정 수준의 쓰기 할당량에 도달했다

D) Auto Scaling이 한산할 때마다 지나치게 줄여 테이블 용량이 모자란 상태로 남는다

**정답: A**

해설: 키 범위 스로틀 이벤트는 파티션 한도(초당 쓰기 1,000 단위)에 걸렸다는 뜻이다. 트래픽이 키 하나에 몰리면 총 용량은 의미가 없다. Contributor Insights로 키를 찾고, 쓰기를 더 많은 파티션 키 값에 분산해 해결한다.

---

**문제 4.** 읽기 위주의 상품 카탈로그가 DynamoDB를 쓰며 마이크로초 읽기 지연이 필요하다. 몇 분 정도의 낡은 데이터는 괜찮고, 코드 변경은 최소로 하고 싶다. 무엇을 써야 하나?

A) 프로비저닝 읽기 용량을 늘린 DynamoDB 강력한 일관성 읽기

B) DynamoDB Streams로 채우는 RDS 읽기 전용 복제본

C) DynamoDB Accelerator(DAX)

D) DynamoDB 특정 시점 복구

**정답: C**

해설: DAX는 DynamoDB API와 호환되어 주로 DAX 클라이언트로 바꾸면 되고, 최종적 일관성 읽기를 메모리에서 응답한다. 강력한 일관성 읽기는 캐시를 지나치고, 관계형 복제본은 다른 데이터 모델을 더하며, 특정 시점 복구는 복원용이다.

---

**문제 5.** DAX를 배포했는데 항상 `ConsistentRead=true`로 읽는 애플리케이션의 지연이 개선되지 않는다. 이유는?

A) DAX는 쓰기 작업만 캐시하므로 읽기는 영향이 없다

B) DAX는 강력한 일관성 읽기를 캐시하지 않고 DynamoDB로 전달한다

C) 항목 캐시 TTL 5분이 너무 짧아 캐시 적중이 생기지 않는다

D) DAX는 테이블이 온디맨드 용량 모드여야 캐시할 수 있다

**정답: B**

해설: 강력한 일관성 읽기는 DynamoDB로 통과되고 결과도 캐시되지 않는다. 최종적 일관성이 괜찮다면 그것을 써야 한다. DAX는 읽기를 캐시하며, 두 용량 모드 모두에서 동작한다.

---

**문제 6.** 큰 인스턴스 유형의 Redis OSS 노드 응답이 느리다. 호스트 `CPUUtilization`은 약 15%인데 명령이 밀린다. 어떤 메트릭을 확인해야 하나?

A) `EngineCPUUtilization`

B) 캐시 뒤 데이터베이스 인스턴스의 `SwapUsage`

C) `FreeStorageSpace`

D) CloudFront 배포의 `4xxErrorRate`

**정답: A**

해설: 엔진은 명령을 스레드 하나에서 실행하므로, 코어 하나가 포화여도 여러 코어의 호스트 평균은 낮게 보인다. `EngineCPUUtilization`이 엔진 스레드를 측정한다. 읽기 부하면 복제본, 쓰기 부하면 샤드를 늘린다.

---

**문제 7.** ElastiCache 클러스터의 `Evictions`가 꾸준히 늘고 `CacheHitRate`가 떨어지며, 뒤의 데이터베이스가 바빠지고 있다. 가장 적절한 조치는?

A) 제거가 멈출 때까지 캐시를 삭제하고 모든 읽기를 데이터베이스로 보낸다

B) TTL을 없애 키가 캐시에서 제거되지 않게 한다

C) 프라이머리 노드의 네트워크 대역폭을 비우기 위해 복제본 수를 줄인다

D) 스케일 업이나 샤드 추가로 메모리를 늘리고 키 TTL을 점검한다

**정답: D**

해설: 제거는 데이터가 메모리에 다 안 들어간다는 뜻이라, 쓸모 있는 키가 밀려나고 미스가 데이터베이스로 간다. 용량을 늘리고, 죽은 데이터가 메모리를 차지하지 않게 TTL을 합리적으로 두면 해결된다. TTL 제거는 상황을 악화시키고, 캐시 제거는 DB 부하를 늘린다.

---

## 📌 오늘의 요약

1. Performance Insights는 CloudWatch Database Insights로 대체됐다. 대기·SQL별 DB 부하, Standard는 7일 포함(1~24개월 연장은 유료), Advanced는 더 긴 기본 보존과 심층 분석
2. RDS의 지렛대: SQL 튜닝, 클래스 확장, 연결은 RDS Proxy, 읽기는 복제본, 공간은 스토리지 자동 확장
3. DynamoDB 스로틀: 프로비저닝 이벤트면 용량 증설, 키 범위 이벤트면 핫 키. 파티션은 초당 읽기 3,000·쓰기 1,000 단위
4. DAX는 API 호환 write-through 캐시로 최종적 일관성 읽기용. 강력한 일관성 읽기는 지나간다
5. ElastiCache는 `EngineCPUUtilization`, `Evictions`, 메모리, 적중률을 본다. 읽기는 복제본, 쓰기는 샤드로 확장
