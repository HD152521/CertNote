<!-- layout: steps -->
# Day 1 - 데이터 수집: S3 데이터 레이크, Kinesis, 배치 수집, 데이터 포맷

오늘은 ML 데이터를 모으는 길을 본다. S3 데이터 레이크, Kinesis 스트리밍, 배치 수집, 데이터 포맷, 존 설계다.

## 📌 핵심 정리

- **S3가 ML 데이터의 단일 진실 공급원**이다. 학습·ETL·쿼리가 모두 S3를 입출력으로 삼는다.
- 데이터 레이크는 **Raw → Cleaned → Curated** 존으로 계층화한다(메달리온 아키텍처). 원본은 절대 덮어쓰지 않는다.
- 실시간 수집은 Kinesis — **관리 부담 최소 + S3 적재면 Firehose**, **저지연 + 다중 소비자면 Data Streams**.
- 배치 수집은 **DataSync(파일)·DMS(DB 복제/CDC)·Transfer Family(SFTP)·Snowball(회선이 비현실적일 때)**.
- 학습 데이터 포맷의 기본값은 **Parquet** — 열 기반이라 필요한 컬럼만 읽고, 압축률이 높고, 분할 가능하다.

## S3: ML 데이터 레이크의 중심

머신러닝 파이프라인의 첫 관문은 "데이터를 어디서, 어떻게 가져오는가"다. MLA-C01 도메인 1(Data Preparation)이 전체의 약 28%를 차지하는데 그 출발점이 수집(ingestion)이다.

AWS에서 ML 데이터의 사실상 단일 진실 공급원(single source of truth)은 **Amazon S3**다. SageMaker의 학습 잡, Glue의 ETL, Athena의 쿼리가 모두 S3를 입출력으로 사용한다. 이유는 셋이다.

1. **사실상 무제한 용량**: 객체 하나당 최대 5TB, 버킷당 객체 수 제한 없음. 페타바이트 규모 학습 데이터도 수용.
2. **컴퓨트와 스토리지 분리**: 데이터를 S3에 두고 필요할 때만 SageMaker/EMR/Glue 컴퓨트를 붙인다. 비용이 사용량에 비례.
3. **광범위한 통합**: 거의 모든 AWS 분석/ML 서비스가 S3를 네이티브로 읽고 쓴다.

<!-- more -->
데이터 레이크는 보통 **존(zone)**으로 계층화한다.

| 존 | 별칭 | 내용 | 포맷 | 덮어쓰기 |
|------|------|------|------|---------|
| Raw | Bronze / Landing | 원본 그대로 수집된 데이터 | 원본(JSON, CSV, 로그) | 절대 금지 |
| Cleaned | Silver | 정제·검증된 데이터 | Parquet | 재처리로 재생성 |
| Curated | Gold | 피처 엔지니어링 완료, 학습 직전 | Parquet | 재처리로 재생성 |

이 Bronze/Silver/Gold 계층화는 Databricks가 대중화한 **메달리온 아키텍처(Medallion Architecture)**다. 핵심 발상은 "원본을 절대 덮어쓰지 말고, 각 변환 단계를 별도 존에 보존하라"이다. 이렇게 하면 변환 로직에 버그가 발견됐을 때 Raw로 돌아가 재처리할 수 있고, 데이터 lineage(계보) 추적이 쉬워진다. 불변성(immutability)을 데이터 레이아웃 수준에서 강제하는 패턴이다.

S3 스토리지 클래스도 ML 맥락에서 중요하다.

| 클래스 | ML에서의 용도 |
|--------|-------------|
| S3 Standard | 자주 학습에 쓰는 활성 데이터셋 |
| S3 Intelligent-Tiering | 접근 패턴이 들쭉날쭉한 데이터(자동 티어 이동) |
| S3 Glacier 계열 | 규제 보존용 과거 데이터, 드문 재학습 대비 |

```python
import boto3

s3 = boto3.client("s3")

# 학습 데이터 업로드 (curated 존)
s3.upload_file(
    Filename="train.parquet",
    Bucket="ml-datalake-prod",
    Key="curated/customer-churn/year=2026/month=06/train.parquet",
)
```

위 Key의 `year=2026/month=06/` 부분이 바로 **Hive 스타일 파티셔닝**이다. Athena와 Glue가 이 `키=값` 디렉터리 구조를 읽어 파티션을 자동 인식한다. 파티셔닝은 Day 4에서 깊게 다룬다.
<!-- /more -->

## Kinesis: 실시간 스트리밍 수집

배치로는 부족한 경우 — 클릭스트림, IoT 센서, 실시간 사기 탐지 — 에는 **Kinesis** 제품군을 쓴다. 시험은 4개 변형의 용도를 정확히 구분하는지 묻는다.

| 서비스 | 용도 | 핵심 특징 |
|------|------|------|
| **Kinesis Data Streams (KDS)** | 저지연 커스텀 스트림 처리 | 샤드 기반, 데이터 보관 1~365일, 소비자가 직접 처리 |
| **Kinesis Data Firehose**(현재 이름: Amazon Data Firehose, 2024-02-09부터) | 스트림 → 저장소(S3/Redshift/OpenSearch) 적재 | 완전관리형, 서버리스, near-real-time(버퍼링) |
| **Kinesis Data Analytics**(현재 이름: Amazon Managed Service for Apache Flink, 2023-08-30부터) | 스트림에 대한 SQL/Flink 실시간 분석 | 윈도우 집계 |
| **Kinesis Video Streams** | 비디오 스트림 수집 | ML 비전 파이프라인 입력 |

**KDS vs Firehose** — 시험에서 가장 자주 갈리는 지점이다.

| 기준 | Kinesis Data Streams | Kinesis Data Firehose |
|------|---------------------|----------------------|
| 관리 대상 | 샤드 수를 직접 조절 | 없음(서버리스) |
| 지연 | 1초 미만 가능 | 버퍼링(near-real-time) |
| 소비자 | 여러 앱이 각자 오프셋으로 독립 소비 | 지정한 대상 하나로 적재 |
| 재생(replay) | 보관 기간 내 가능 | 불가 |
| 대상 | 직접 구현 | S3, Redshift, OpenSearch 등 |
| 전형적 정답 문구 | "저지연", "다중 소비자", "커스텀 처리" | "관리 부담 최소", "코드 없이 S3 적재" |

```demo
w2d1-kinesis-mla-c01
```

```check
q: "관리 부담 최소, 코드 없이 S3에 적재"가 조건이다. 알맞은 Kinesis 변형은?
- Kinesis Data Streams
+ Data Firehose
- Kinesis Video Streams
why: Firehose는 서버리스라 샤드 관리가 없고 S3·Redshift·OpenSearch로 바로 적재합니다.
```

<!-- more -->
ML 데이터 수집에서 널리 쓰이는 조합은 **KDS → Firehose → S3** 또는 단순히 **Firehose → S3**다. Firehose는 버퍼 크기(예: 5MB)나 버퍼 시간(예: 60초) 중 먼저 도달하는 조건에 따라 S3에 배치로 떨군다.

```python
import boto3, json

firehose = boto3.client("firehose")

firehose.put_record(
    DeliveryStreamName="clickstream-to-s3",
    Record={"Data": json.dumps({"user": "u123", "event": "click"}) + "\n"},
)
```

```
[프로듀서] ──> [KDS 샤드 1..N] ──┬──> [실시간 대시보드 앱]  (각자 오프셋)
                                 ├──> [ML 피처 파이프라인]
                                 └──> [Firehose] ──버퍼링──> [S3 데이터 레이크]
```

KDS는 **샤드(shard)** 단위로 처리량을 정한다. 샤드 하나당 쓰기 1MB/s(또는 1,000 레코드/s), 읽기 2MB/s. 처리량이 부족하면 샤드를 늘려야(resharding) 한다. 반면 Firehose는 서버리스라 샤드 관리가 없는 대신, "실시간"이 아니라 버퍼링된 "near-real-time"이다.

Kinesis는 분산 로그(distributed log) 추상화를 따른다. 같은 패러다임의 오픈소스가 Apache Kafka다. 핵심은 데이터를 **append-only 로그**에 순서대로 쓰고, 여러 소비자가 각자의 오프셋(체크포인트)을 들고 독립적으로 읽는 것이다. 이 덕분에 한 스트림을 실시간 대시보드와 ML 피처 파이프라인이 동시에 소비할 수 있다.
<!-- /more -->

## 배치 수집: DataSync, Transfer Family, DMS, Glue

실시간이 필요 없는 대부분의 ML 데이터는 배치로 수집한다.

| 서비스 | 출처 → 대상 | 용도 | 정답 키워드 |
|------|------|------|------------|
| **AWS DataSync** | 온프레미스 NFS/SMB → S3/EFS | 대용량 파일 일회성·주기적 마이그레이션 | "파일 서버 동기화" |
| **AWS Transfer Family** | SFTP/FTPS 클라이언트 → S3 | 파트너가 SFTP로 데이터 전송 | "거래처가 SFTP로 올린다" |
| **AWS DMS** | 관계형 DB(RDS/온프레) → S3/Redshift | DB 데이터를 분석/ML용으로 복제 | "CDC", "지속적 DB 복제" |
| **AWS Glue (배치 ETL)** | 다양한 소스 → S3 | 변환 포함 정기 수집 (Day 2) | "변환하며 적재" |
| **Snowball/Snowmobile** | 페타바이트급 물리 이전 | 네트워크로는 비현실적인 규모 | "회선이 느리다·수백 TB" |

계산 예시 — "온프레미스 100TB를 S3로, 인터넷 회선 100Mbps". 100TB를 100Mbps로 보내면 약 92일 걸린다. 이 경우 **Snowball**(물리 디바이스 배송)이 정답이다. 회선이 충분하면 DataSync. DMS는 "관계형 DB의 지속적 복제(CDC, Change Data Capture)"가 키워드일 때 답이다.

## 데이터 포맷: Parquet vs CSV vs JSON

ML 학습 성능과 비용을 좌우하는 결정이다. 시험에서 다룬다.

| 포맷 | 저장 방식 | 압축 | 스키마 | 분할 가능 | 적합 |
|------|------|------|------|----------|------|
| **CSV** | 행 기반(row) | 약함 | 없음 | 비압축이면 가능 | 소규모, 사람이 읽기 |
| **JSON** | 행 기반 | 약함 | 유연(nested) | JSON Lines면 가능 | 반정형, API 응답, 로그 |
| **Parquet** | **열 기반(columnar)** | 강함(Snappy/GZIP) | 내장 | 가능(row group) | **대규모 ML/분석** |
| **ORC** | 열 기반 | 강함 | 내장 | 가능 | Hive 생태계 |
| **Avro** | 행 기반 | 중간 | 내장(진화 지원) | 가능 | 스트리밍, 스키마 진화 |

**Parquet이 ML의 기본 선택지인 이유**:

- **열 기반 저장**: 학습에 필요한 피처 컬럼만 읽으면 되므로 I/O가 급감. 100개 컬럼 중 5개만 쓰면 5개만 스캔.
- **컬럼 단위 압축**: 같은 타입의 값이 인접해 압축률이 높다. CSV 대비 보통 2~10배 작다.
- **predicate pushdown**: Athena/Spark가 "이 파티션·이 값만" 필요할 때 불필요한 데이터 블록을 건너뛴다.
- **스키마 내장**: 타입 정보가 파일에 들어 있어 별도 스키마 파일이 불필요.

> ⚠️ **함정**: JSON은 사람이 읽기 좋고 nested 구조에 강하지만, 학습 데이터 포맷으로는 비효율적이다. 텍스트라 용량이 크고, 매번 파싱 비용이 들며, 컬럼 단위 스킵이 불가능하다. Raw 존에는 JSON으로 받더라도, Cleaned/Curated 존으로 갈 때 Parquet으로 변환하는 게 표준 패턴이다.

```check
q: JSON이 학습 데이터 포맷으로 비효율적인 이유가 아닌 것은?
- 텍스트라 용량이 크다
- 매번 파싱 비용이 든다
+ nested 구조를 표현하지 못한다
why: JSON은 nested 구조에 강합니다. 다만 용량·파싱 비용·컬럼 단위 스킵 불가가 단점입니다.
```

<!-- more -->
```
[행 기반 CSV]      행1: a,b,c,...,z │ 행2: a,b,c,...,z │ ...
                   → 26개 컬럼 중 3개만 필요해도 전부 읽는다

[열 기반 Parquet]  a열 블록 │ b열 블록 │ c열 블록 │ ... │ z열 블록
                   → 필요한 3개 블록만 읽는다 + 컬럼별 압축
```

```python
import pandas as pd

# CSV → Parquet 변환 (Snappy 압축)
df = pd.read_csv("raw/transactions.csv")
df.to_parquet("curated/transactions.parquet", compression="snappy", index=False)
```

열 기반 저장(columnar storage)은 **OLAP(분석) 워크로드에 최적화**돼 있다. 분석 쿼리는 "수백만 행 × 소수 컬럼의 집계"가 전형적인데, 행 기반 저장은 필요 없는 컬럼까지 디스크에서 읽어야 한다. 열 기반은 컬럼을 따로 저장해 필요한 것만 읽고, 같은 타입이 인접해 run-length/dictionary 인코딩으로 압축률도 높다. 반대로 OLTP(트랜잭션)는 "한 행 전체"를 자주 다뤄 행 기반이 유리하다. ML 학습은 대부분 OLAP 성격이라 Parquet이 맞다.
<!-- /more -->

## 수집 경로 고르기

```
데이터가 어떻게 도착하나?
   │
   ├─ 끊임없이 흘러온다(스트리밍)
   │    ├─ 코드 없이 S3에 쌓기만 → Firehose
   │    ├─ 1초 미만 처리 + 여러 앱이 소비 → Kinesis Data Streams
   │    ├─ 스트림에 SQL 집계 필요 → Managed Service for Apache Flink(Flink SQL)
   │    └─ 영상 스트림 → Kinesis Video Streams
   │
   └─ 주기적으로 덩어리로 온다(배치)
        ├─ 온프레 파일 서버 → DataSync
        ├─ 파트너가 SFTP 업로드 → Transfer Family
        ├─ 관계형 DB 지속 복제(CDC) → DMS
        ├─ 변환까지 함께 → Glue ETL
        └─ 회선으로는 몇 달 걸림 → Snowball
```

```demo
w2d1-ingest-mla-c01
```

## 처리량으로 수집 방식 계산하기

시험은 종종 숫자를 던지고 "이 방식이 가능한가"를 묻는다. 두 가지 계산 패턴만 익히면 된다.

**① 회선 대비 전송 시간** — 배치 이전에서 Snowball 여부를 가른다.

| 데이터 양 | 회선 | 대략 소요 | 판단 |
|----------|------|----------|------|
| 1TB | 1Gbps | 몇 시간 | 온라인 전송(DataSync) |
| 10TB | 1Gbps | 하루 안팎 | 온라인 전송 가능 |
| 100TB | 100Mbps | 약 3개월 | Snowball |
| 200TB | 50Mbps | 1년 이상 | Snowball |

**② 스트림 처리량 대비 샤드 수** — Kinesis Data Streams 용량 설계다.

- 샤드 1개: 쓰기 1MB/s(또는 1,000 레코드/s), 읽기 2MB/s
- 초당 5MB를 쓰려면 최소 5개 샤드가 필요하다
- 처리량이 모자라면 샤드를 늘리는 resharding이 필요하고, 이는 운영 부담이다

> ⚠️ **함정**: "운영 부담 최소화"라는 조건이 붙으면 샤드를 직접 관리해야 하는 Data Streams보다 서버리스인 Firehose가 유리하다. 반대로 "1초 미만 지연"이나 "여러 앱이 같은 스트림을 각자 소비"가 조건이면 Firehose로는 안 된다.

## 존 설계와 수명주기 정책

데이터 레이크는 존마다 접근 빈도가 다르므로 스토리지 클래스도 다르게 가져간다.

| 존 | 접근 빈도 | 권장 클래스 | 이유 |
|----|----------|------------|------|
| Raw | 재처리 시에만 | Standard → Intelligent-Tiering | 자주 안 읽지만 언제 필요할지 모름 |
| Cleaned | 중간 | Standard | 재가공의 출발점 |
| Curated | 학습마다 반복 | Standard | 반복 읽기 비용이 지배적 |
| 보존용 스냅샷 | 거의 없음 | Glacier 계열 | 규제 대응, 검색은 드묾 |

- 수명주기 정책으로 오래된 Raw 객체를 자동으로 저비용 계층으로 옮길 수 있다.
- 다만 학습에 반복적으로 읽히는 Curated 데이터를 아카이브 계층으로 내리면 조회 지연·복원 비용이 오히려 커진다.

## 수집 단계에서 미리 정해두면 좋은 것

| 결정 | 미루면 생기는 문제 |
|------|------------------|
| 파티션 키(보통 날짜) | 나중에 재파티셔닝하려면 전체를 다시 써야 함 |
| Raw 존의 불변 규칙 | 원본을 덮어써 재처리 경로가 사라짐 |
| 저장 포맷(Parquet 전환 시점) | Raw를 그대로 학습에 쓰다 I/O 비용이 누적 |
| 스키마 변화 대응 정책 | 크롤러가 테이블을 쪼개거나 컬럼이 사라짐 |
| 개인정보 컬럼 처리 | 나중에 마스킹하려면 전 존을 훑어야 함 |

다음 글에서는 수집된 데이터를 **AWS Glue**로 카탈로그화하고 ETL로 변환하는 방법을 본다.

## 📖 용어

오늘 나온 용어 모음이다. 아래를 펼쳐 다시 본다.

<!-- more -->
- **데이터 레이크** : 정형·비정형 데이터를 원본 그대로 한곳에 모아두고 읽을 때 해석하는 저장 방식. S3가 중심.
- **단일 진실 공급원(SSOT)** : 여러 시스템이 같은 데이터를 볼 수 있도록 정해둔 하나의 기준 저장소.
- **메달리온 아키텍처** : Raw(Bronze) → Cleaned(Silver) → Curated(Gold)로 존을 나눠 원본을 보존하는 설계.
- **데이터 계보(lineage)** : 이 데이터가 어디서 와서 어떤 변환을 거쳤는지의 이력.
- **샤드(shard)** : Kinesis Data Streams의 처리량 단위. 늘리면 처리량이 늘고 관리 대상도 늘어난다.
- **Firehose 버퍼링** : 버퍼 크기나 시간 조건이 먼저 차면 저장소로 한 번에 내보내는 방식. 그래서 near-real-time.
- **CDC(Change Data Capture)** : 원본 DB의 변경분만 잡아내 대상으로 계속 흘려보내는 복제 방식. DMS의 키워드.
- **열 기반 저장(columnar)** : 값을 행이 아니라 컬럼 단위로 모아 저장하는 방식. 필요한 컬럼만 읽을 수 있다.
- **predicate pushdown** : 필터 조건을 저장 계층까지 밀어 넣어 불필요한 블록을 아예 안 읽는 최적화.
- **분할 가능(splittable)** : 한 파일을 여러 워커가 나눠 읽을 수 있는 성질. 병렬 처리 속도를 좌우한다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 한 팀이 웹사이트 클릭스트림을 수집해 S3에 적재하려 한다. 인프라 관리 부담을 최소화하면서 near-real-time으로 S3에 저장하고 싶다. 가장 적합한 서비스는?

A) Kinesis Data Firehose로 S3에 적재  
B) Kinesis Data Streams로 직접 S3에 쓰기  
C) AWS Snowball로 데이터 이전  
D) AWS DMS로 클릭스트림 복제  

**정답: A**  
해설: Firehose는 완전관리형 서버리스로 샤드 관리가 필요 없고, 버퍼 크기/시간 조건에 따라 S3에 자동 배치 적재한다. "관리 부담 최소화 + S3 적재"의 정석 답이다. Kinesis Data Streams(B)는 S3에 직접 쓰지 못하며 소비자 애플리케이션을 직접 구현해야 해 관리 부담이 크다. DMS(D)는 관계형 DB 복제용이라 클릭스트림에 부적합. Snowball(C)은 물리 디바이스 기반 대용량 일회성 이전용이다.

---

**문제 2.** 100개 컬럼을 가진 5TB 데이터셋에서 ML 학습에 5개 컬럼만 사용한다. 학습 시 I/O 비용과 스캔량을 최소화하는 저장 포맷은?

A) JSON  
B) 압축하지 않은 텍스트  
C) Parquet  
D) CSV (GZIP 압축)  

**정답: C**  
해설: Parquet은 열 기반 저장이라 필요한 5개 컬럼만 읽으면 되므로 I/O가 크게 줄고, 컬럼 단위 압축과 predicate pushdown까지 지원한다. CSV(D)는 GZIP으로 압축해도 행 기반이라 100개 컬럼 전체를 읽어야 한다. JSON(A)은 텍스트 기반이라 용량이 크고 파싱 비용이 든다. 압축하지 않은 텍스트(B)는 가장 비효율적이다.

---

**문제 3.** 온프레미스 데이터센터에 200TB의 학습용 이미지가 있고, 인터넷 회선은 50Mbps다. 이 데이터를 S3로 옮기는 가장 현실적인 방법은?

A) AWS Snowball 디바이스로 물리 이전  
B) S3 멀티파트 업로드 스크립트  
C) AWS DataSync로 인터넷을 통해 전송  
D) Kinesis Data Firehose로 스트리밍  

**정답: A**  
해설: 200TB를 50Mbps로 전송하면 1년 이상 걸려 비현실적이다. 이런 페타바이트급/대용량 + 느린 회선 시나리오는 Snowball(물리 디바이스 배송)이 정답이다. DataSync(C)와 멀티파트 업로드(B)는 회선이 충분할 때만 유효하다. Firehose(D)는 스트리밍 수집용이지 대용량 일회성 마이그레이션 도구가 아니다.

---

**문제 4.** ML 데이터 레이크를 구축하며 원본 데이터를 안전하게 보존하면서 변환 단계를 추적하려 한다. 가장 적절한 설계 원칙은?

A) 원본을 변환 결과로 덮어써 스토리지를 절약한다  
B) 변환 후 원본을 즉시 삭제한다  
C) 모든 데이터를 하나의 버킷 루트에 평면적으로 저장한다  
D) Raw/Cleaned/Curated 존으로 계층화하고 원본은 절대 덮어쓰지 않는다  

**정답: D**  
해설: 메달리온 아키텍처(Bronze/Silver/Gold = Raw/Cleaned/Curated)는 원본을 불변으로 보존하고 각 변환 단계를 별도 존에 둔다. 변환 로직 버그 발견 시 Raw로 돌아가 재처리할 수 있고 데이터 계보 추적이 쉽다. 원본 덮어쓰기(A)나 삭제(B)는 재처리 불가능성과 데이터 손실 위험을 낳는다. 평면 저장(C)은 파티셔닝·관리가 어렵다.

---

**문제 5.** 다음 중 Kinesis Data Streams가 Kinesis Data Firehose보다 더 적합한 시나리오는?

A) S3에 데이터를 적재하되 관리 부담을 최소화하고 싶다  
B) 서버리스로 인프라 없이 운영하고 싶다  
C) 1초 미만 지연으로 커스텀 처리하고 여러 소비자가 같은 스트림을 독립적으로 읽어야 한다  
D) Redshift로 자동 적재만 하면 된다  

**정답: C**  
해설: KDS는 샤드 기반 저지연(1초 미만) 처리와 다중 소비자(각자 오프셋 보유)를 지원해, 한 스트림을 실시간 대시보드와 ML 파이프라인이 동시에 소비하는 시나리오에 적합하다. A·D·B는 모두 완전관리형·서버리스로 저장소 적재에 초점을 둔 Firehose의 강점이다.

---
