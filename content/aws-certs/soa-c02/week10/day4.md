<!-- layout: steps -->
# Day 4 - S3 복제, Storage Gateway, Elastic DR — 파일과 워크로드를 옮기는 법

오늘은 객체, 파일, 서버를 다른 곳에 남기는 도구를 본다. S3 복제와 수명 주기, Gateway, DRS, DataSync다.

## 1. S3 Replication

S3 Replication은 한 버킷의 객체를 다른 버킷으로 **비동기 복제**한다. 같은 리전이면 SRR(Same-Region Replication), 다른 리전이면 CRR(Cross-Region Replication)이다. 그런데 설정에 들어가기 전에 반드시 걸리는 전제가 하나 있다 — **소스와 대상 버킷 양쪽 모두 Versioning이 켜져 있어야 한다.** 이건 옵션이 아니라 강제다. 왜일까.

| 사용 사례 | 복제 종류 |
|-----------|-----------|
| 리전 단위 DR / 지역 데이터 보관 규제 | CRR |
| 계정 간 로그/감사 사본 격리 | SRR (Cross-Account) |
| 같은 리전 다른 비용 클래스로 운영 사본 | SRR |
| 엄격한 복제 시간 보장 | + RTC(15분 SLA) |

```demo
w10d4-1-soa-c02
```

```check
q: 복제를 켜기 전에 있던 객체는?
- 즉시 복제된다
+ 자동으로 복제되지 않는다
- 삭제된다
why: 기존 객체는 Batch Replication을 씁니다.
```

<!-- more -->
지금까지 다룬 백업은 블록(EBS)과 데이터베이스(RDS) 단위였다. 이 글은 단위를 셋으로 넓힌다 — **객체**(S3 데이터를 다른 리전·버킷으로), **하이브리드 파일**(온프레미스 NAS/테이프를 클라우드로), **워크로드 전체**(실행 중인 서버를 다른 곳에서 부팅 가능하게). 셋은 대상도 메커니즘도 다르지만 한 가지 질문을 공유한다. **"원본이 사라지는 순간, 어디서 다시 시작할 수 있는가."** 그 답이 비동기 복제(S3), 캐시 기반 게이트웨이(Storage Gateway), 연속 데이터 보호(DRS)로 갈라진다.

핵심은 각 도구가 푸는 문제의 모양이 다르다는 것이다. S3 Replication은 "객체를 다른 곳에 한 벌 더"의 문제고, Storage Gateway는 "온프레미스 앱은 그대로 두고 뒤를 S3로"의 문제고, DRS는 "서버 통째로를 분 단위로 다른 리전에서 켜는" 문제다. 도구를 외우는 게 아니라 문제의 모양으로 도구를 고르는 게 이 영역의 시험 전략이다.

이유는 S3 복제가 **객체의 버전을 복제**하기 때문이다. Versioning이 꺼져 있으면 같은 키에 덮어쓸 때 이전 객체가 흔적 없이 사라져, "어떤 버전을 복제했고 무엇이 최신인지" 추적할 수 없다. Versioning이 켜져 있어야 각 PUT이 고유한 version ID를 갖고, 복제 시스템이 "이 version을 대상에 복제했다"를 멱등하게(idempotent) 관리할 수 있다. 비동기 복제에서 같은 작업이 재시도돼도 중복·꼬임이 없으려면 각 객체 버전이 고유 식별자를 가져야 하고, 그걸 Versioning이 보장한다.

복제의 또 다른 함정은 **무엇이 복제되지 않는가**다. Replication을 켜기 **전에** 이미 버킷에 있던 객체는 자동으로 복제되지 않는다 — 규칙은 켠 이후의 새 객체에만 적용된다. 기존 객체까지 옮기려면 **S3 Batch Replication**을 별도로 돌리거나 동기화 작업을 따로 해야 한다. 그 외에도 다른 버킷에서 이미 복제돼 온 객체(이중 복제 방지), SSE-C로 암호화된 객체(기본), 특정 lifecycle 동작 등은 기본 복제 대상에서 빠진다. 삭제 마커는 선택(Delete Marker Replication)으로 켜고 끌 수 있다.

```json
{
  "Role": "arn:aws:iam::123:role/s3-replication-role",
  "Rules": [{
    "ID": "ReplicateImportant",
    "Status": "Enabled",
    "Filter": {"Prefix": "important/"},
    "Destination": {
      "Bucket": "arn:aws:s3:::destination-bucket-us",
      "StorageClass": "STANDARD_IA",
      "ReplicationTime": {"Status": "Enabled", "Time": {"Minutes": 15}},
      "Metrics": {"Status": "Enabled"}
    }
  }]
}
```

**RTC(Replication Time Control)**는 복제에 **15분 SLA(99.99% 객체)**를 거는 유료 옵션이다. 일반 복제는 보통 빠르지만 시간 보장이 없어, 대용량이나 부하 시 수 시간 뒤처질 수도 있다. RTO/RPO가 빡빡한 DR이라면 RTC로 "15분 안에 대상에 도달"을 SLA로 못 박는다.

> 💡 **관련 이론**: S3 Replication이 "켜기 전 객체는 복제 안 됨"인 건 이것이 **이벤트 기반(event-driven) 비동기 복제**라서다. 규칙은 PUT 이벤트가 발생할 때 트리거되므로, 규칙이 존재하지 않던 과거의 PUT은 트리거된 적이 없어 복제되지 않는다. 이는 메시지 큐·스트림 처리에서 "소비자가 구독을 시작한 이후의 메시지만 받는다"는 것과 같은 원리다. 과거 데이터를 따라잡으려면 별도의 백필(backfill, =Batch Replication)이 필요하다. 비동기 복제는 본질적으로 **최종 일관성(eventual consistency)**이라 대상이 잠깐 뒤처지지만 결국 수렴하며, RTC는 그 "결국"에 시간 상한을 씌우는 장치다.
<!-- /more -->

## 2. 저장 클래스와 수명 주기

S3에 올린 데이터는 시간이 지날수록 접근 빈도가 떨어진다. 어제 로그는 자주 보지만 3년 전 로그는 규제 때문에 보관만 한다. 같은 비싼 Standard 클래스에 영원히 두면 낭비다. S3 **Storage Class**는 "얼마나 자주 접근하나 + 얼마나 빨리 꺼내야 하나"의 트레이드오프로 등급을 나누고, **Lifecycle Policy**가 객체를 나이에 따라 싼 등급으로 자동 이동시킨다.

| 클래스 | 최소 보관 | 복원 속도 | 용도 |
|--------|-----------|-----------|------|
| Standard | - | 즉시 | 자주 접근 |
| Intelligent-Tiering | - | 즉시 | 접근 패턴 불명 (자동 등급화) |
| Standard-IA | 30일 | 즉시 | 가끔 접근 |
| One Zone-IA | 30일 | 즉시 | 재생성 가능한 데이터(단일 AZ) |
| Glacier Instant | 90일 | 즉시(ms) | 분기성 즉시 복구 |
| Glacier Flexible | 90일 | 분~12시간 | 보관, 가끔 복구 |
| Glacier Deep Archive | 180일 | 12~48시간 | 장기 규제 보관, 최저가 |

```demo
w10d4-2-soa-c02
```

<!-- more -->
```json
{
  "Rules": [{
    "Status": "Enabled",
    "Transitions": [
      {"Days": 30, "StorageClass": "STANDARD_IA"},
      {"Days": 90, "StorageClass": "GLACIER"},
      {"Days": 365, "StorageClass": "DEEP_ARCHIVE"}
    ],
    "Expiration": {"Days": 2555}
  }]
}
```

여기서 흔한 함정은 **최소 보관 기간**과 **복원 속도**다. Standard-IA는 30일, Glacier는 90일, Deep Archive는 180일의 최소 보관이 있어, 그 전에 지우거나 다른 등급으로 옮겨도 최소 기간만큼 과금된다 — 자주 바뀌는 데이터를 IA에 넣으면 오히려 비싸진다. 그리고 Deep Archive는 가장 싸지만 복원에 12~48시간이 걸려, RTO가 빡빡한 DR 데이터를 여기 넣으면 정작 장애 때 못 꺼낸다. **접근 패턴을 모르겠으면 Intelligent-Tiering**이 자동으로 등급을 옮겨주니 안전한 기본값이다.

**S3 Object Lock**은 Day 1의 Snapshot Lock, Day 2의 Vault Lock과 같은 WORM 모델을 객체에 입힌다. Compliance 모드는 retention 기간 동안 루트 계정조차 객체를 삭제·덮어쓸 수 없고, Governance 모드는 특정 권한자가 해제할 수 있다. Object Lock도 Versioning 활성화가 필수인데, 이유는 같다 — 불변성은 "특정 버전을 고정"하는 것이라 버전 추적이 전제다. 금융·의료 규제(SEC 17a-4, HIPAA)의 변경 불가 보관, 그리고 Ransomware·내부자가 데이터를 지우는 시나리오 방어에 쓴다. 세 가지 Lock(Snapshot/Vault/Object)이 자원만 다를 뿐 "발급자조차 못 푼다"는 동일한 신뢰 모델을 공유한다는 게 Week 10 전체를 관통하는 패턴이다.
<!-- /more -->

## 3. 큰 업로드

업로드가 끝나지 않으면 DR 사본은 없는 것과 같다. 대용량·장거리 전송에는 S3 기능 두 가지를 쓴다.

<!-- more -->
**Multipart upload**는 객체를 여러 파트로 나눠 병렬로 올리고 파트별로 재시도한다. 약 **100MB**부터 권장하며, 단일 PUT 한도인 **5GB**를 넘으면 필수다. 파트 크기는 5MiB~5GiB(마지막 파트는 더 작아도 됨), 최대 10,000개다. AWS CLI의 `aws s3 cp`는 큰 파일에 자동으로 사용한다.

운영상 함정은 완료되지 않은 업로드의 파트가 객체로 보이지 않으면서도 **저장되고 과금된다**는 점이다. 수명 주기 규칙으로 정리한다.

```json
{
  "Rules": [{
    "ID": "abort-incomplete-uploads",
    "Status": "Enabled",
    "Filter": {"Prefix": ""},
    "AbortIncompleteMultipartUpload": {"DaysAfterInitiation": 7}
  }]
}
```

**S3 Transfer Acceleration**은 데이터를 가까운 **CloudFront 엣지 로케이션**으로 보낸 뒤 AWS 네트워크를 통해 버킷 리전으로 전달한다. 버킷에서 켜고 가속 엔드포인트를 사용한다.

```bash
aws s3api put-bucket-accelerate-configuration \
  --bucket my-dr-uploads --accelerate-configuration Status=Enabled
# 엔드포인트: my-dr-uploads.s3-accelerate.amazonaws.com
```

버킷 이름은 DNS 규칙을 따르며 **마침표(.)가 없어야** 하고, 데이터 전송 추가 요금이 붙으며, 효과는 거리가 멀수록 크다. 도입 전에 AWS의 속도 비교 도구로 시험한다. Multipart와 함께 쓸 수 있다.
<!-- /more -->

## 4. Storage Gateway

기업의 온프레미스에는 NFS/SMB로 파일을 읽는 앱, iSCSI 블록 볼륨에 쓰는 시스템, 테이프 백업 소프트웨어가 여전히 돌아간다. 이들을 한 번에 클라우드로 옮기는 건 위험하고 비용이 크다. **Storage Gateway**의 전략은 "앱은 건드리지 않는다"이다 — 온프레미스에 가상 어플라이언스(VMware/Hyper-V/EC2)를 띄우고, 기존 앱이 그 게이트웨이에 평소처럼 NFS/SMB/iSCSI/테이프로 접근하면, 게이트웨이가 뒤에서 데이터를 S3·Glacier로 보낸다. 앱 입장에선 로컬 스토리지를 쓰는 것 같지만 실제 데이터는 클라우드에 있다.

- **File Gateway** — 온프레미스가 NFS/SMB로 접근하면 게이트웨이가 각 파일을 S3 객체로 저장한다. 자주 쓰는 데이터는 로컬 캐시에 둬 빠르게 응답하고, 전체는 S3에 있다. 파일 백업·미디어 아카이브·S3를 파일처럼 쓰는 데 적합하다.
- **Volume Gateway** — iSCSI 블록 볼륨을 제공한다. **Cached 모드**는 자주 쓰는 블록만 로컬, 전체는 S3(로컬 스토리지 절약). **Stored 모드**는 전체를 로컬에 두고 S3로 비동기 백업(저지연 우선 + 클라우드 백업).
- **Tape Gateway** — 가상 테이프 라이브러리(VTL)를 제공한다. Veritas·NetBackup 같은 기존 백업 SW가 물리 테이프인 줄 알고 쓰지만 실제론 S3→Glacier로 저장된다. 물리 테이프 인프라를 클라우드로 대체하는 데 쓴다.

<!-- more -->
세 종류는 프로토콜과 용도로 갈린다.

Storage Gateway의 로컬 캐시 + 원격 저장 구조는 컴퓨터 시스템 전반의 **캐싱 계층(memory hierarchy)** 원리 그대로다. CPU 캐시가 자주 쓰는 데이터를 빠른 SRAM에 두고 나머지를 느린 메모리/디스크에 두듯, File/Volume Gateway(Cached)는 hot 데이터를 로컬에, cold 데이터를 S3에 둔다. 이게 작동하는 건 데이터 접근에 **지역성(locality of reference)**이 있기 때문 — 최근 쓴 데이터를 또 쓸 확률(temporal locality)이 높아 작은 로컬 캐시로도 대부분의 접근을 빠르게 처리할 수 있다. CDN, OS page cache, DB buffer pool, 그리고 Storage Gateway가 모두 같은 지역성 가정 위에 선다.
<!-- /more -->

## 5. DRS

S3 Replication은 객체를, Storage Gateway는 파일을 다룬다. **DRS(Elastic Disaster Recovery)**는 단위가 다르다 — **실행 중인 서버 전체**(OS, 애플리케이션, 데이터, 설정)를 다른 리전이나 AWS에서 그대로 부팅 가능하게 한다. 온프레미스나 타 클라우드의 서버에 에이전트를 깔면, 그 서버의 디스크를 **블록 레벨로 연속 복제(CDP, Continuous Data Protection)**한다 — 변경이 일어날 때마다 실시간으로 AWS에 흘려보낸다. 그래서 RPO가 초 단위다.

> ⚠️ **함정**: DRS와 백업/복제 도구를 혼동하면 안 된다. S3 Replication·DLM·AWS Backup은 **데이터**를 복제·보관하지만, 장애 시 그 데이터로 서버를 다시 세우는 건 별도 작업이다. DRS는 **워크로드 전체**를 분 단위 RTO로 즉시 부팅 가능하게 한다 — OS·앱·데이터가 통째로 복제되므로 페일오버하면 그 서버가 다른 곳에서 거의 그대로 살아난다. 시험에서 "데이터센터를 AWS로 DR, 평소 비용 최소화, 페일오버 시 분 단위 복구"는 거의 항상 DRS다. "S3 객체만 다른 리전에"는 CRR, "온프레미스 앱은 그대로 두고 백엔드만 S3"는 Storage Gateway로 구분한다.

<!-- more -->
DRS의 비용 영리함은 **Staging Area**에 있다. 평소 복제 데이터는 AWS의 작은 스테이징 환경(저렴한 t3.small EC2 + EBS만)에 쌓인다 — 실제 운영 크기의 비싼 인스턴스를 평소엔 띄우지 않으므로 비용이 최소다. 페일오버(또는 drill 테스트)가 필요한 순간에야 그 복제된 EBS로 **실제 크기의 인스턴스를 launch**한다. 즉 "평소엔 데이터만 싸게 흘려두고, 터질 때만 큰 서버를 켠다."

```
온프레미스/타 클라우드 서버 (에이전트 설치)
        │ 블록 레벨 연속 복제 (CDP)
        ▼
AWS Staging Area
   t3.small EC2 + EBS(전체 데이터)   ← 평소: 작고 저렴
        │ 페일오버 트리거
        ▼
Production Subnet
   m5.large EC2 + EBS(복제본)        ← 그때만: 실제 크기로 launch
```

용도는 명확하다 — 데이터센터를 AWS로 마이그레이션, 멀티 리전 DR, 타 클라우드→AWS 페일오버. 과거 CloudEndure Disaster Recovery가 DRS로 통합됐다(이름 변경, 시험에 가끔 등장).
<!-- /more -->

## 6. DataSync와 Snow

데이터를 AWS로 들이는 도구도 문제 모양에 따라 갈린다. **DataSync**는 **고속 전송·동기화** 엔진으로, 온프레미스 NFS·SMB·HDFS 저장소와 S3·EFS·FSx 사이를 자동 병렬화·검증·암호화하며 옮긴다. 1회성 마이그레이션(온프레미스 NAS 50TB → S3)이나 정기 동기화에 쓴다. **Snow Family** 장비는 네트워크로 옮기기엔 너무 크거나 대역폭이 부족한 곳을 위한 것으로, 데이터가 **물리 장비**에 실려 이동한다.

<!-- more -->
주어진 시간 안에 네트워크로 옮길 수 있으면 DataSync, 그럴 수 없으면 Snow를 떠올린다.

DataSync 같은 전용 전송 도구가 나오기 전엔 대용량 마이그레이션에 `aws s3 sync`나 자체 스크립트를 썼는데, 단일 스레드 전송, 중간 실패 시 처음부터, 검증 부재로 "옮겼는데 일부가 깨졌다"가 흔했다. 수십 TB를 며칠에 걸쳐 옮기다 네트워크가 끊기면 어디까지 갔는지 몰라 다시 시작하는 식이었다. DataSync는 이를 병렬 전송 + 체크섬 검증 + 증분 재시도로 해결했다 — 끊겨도 이어서, 옮긴 뒤 무결성 검증까지 자동이다. "대용량 전송은 직접 짜지 말고 전용 도구를 써라"는 교훈이 도구화된 것으로, 백업·전송 같은 인프라 작업에서 자체 구현보다 검증된 관리형 서비스를 택하는 일반 원칙의 한 사례다.
<!-- /more -->

## 7. FSx 파일 버전

S3에는 객체 Versioning이 있다. 파일 시스템에는 자체 시점 사본이 있다.

| | FSx for Windows File Server | FSx for NetApp ONTAP |
|---|---|---|
| 방식 | Windows **섀도 복사본** | **스냅샷** |
| 기본값 | **꺼짐**. PowerShell로 활성화·일정 지정 | `default` 스냅샷 정책으로 켜짐 |
| 사용자 복원 | 파일 탐색기의 "이전 버전 복원" | `.snapshot` 디렉터리 |

<!-- more -->
Windows 파일 시스템의 섀도 복사본 한도는 기본 20개(최대 500개까지 설정)이며, 한도나 할당 저장 공간에 도달하면 오래된 것부터 지워진다. I/O 피크를 피해 일정을 잡고 여유 공간을 확보한다. 두 방식 모두 **백업을 대신하지 않는다**. 사본이 파일 시스템과 함께 있으므로, 파일 시스템 삭제에 대비하려면 FSx 백업이나 AWS Backup을 쓴다.
<!-- /more -->

## 정리

Day 4의 도구들은 "원본이 사라질 때 어디서 다시 시작하나"를 단위별로 답한다. S3 Replication은 객체를 다른 리전·버킷에 비동기로 한 벌 더 두고(Versioning 필수, 켠 이후 객체만), Storage Gateway는 온프레미스 앱을 건드리지 않고 캐시 뒤를 S3로 잇고, DRS는 서버 전체를 평소 싸게 흘려두다 장애 때 분 단위로 실제 크기로 켠다.

<!-- more -->
운영자가 기억할 여섯 가지는 이렇다. ① S3 Replication은 양쪽 Versioning 필수 + 켠 이후 새 객체만(기존은 Batch Replication), CRR(리전 DR)/SRR(같은 리전·계정 간 감사)/RTC(15분 SLA). ② Storage Class + Lifecycle로 나이에 따라 비용 절감, 최소 보관 기간·복원 속도 주의, 패턴 모르면 Intelligent-Tiering. ③ S3 Object Lock도 WORM(Versioning 필수) — Snapshot/Vault Lock과 같은 모델. ④ Storage Gateway 3종: File(NFS/SMB), Volume(iSCSI, Cached/Stored), Tape(VTL). ⑤ DRS는 워크로드 전체 CDP 페일오버(평소 Staging 작게), DataSync는 대용량 전송, Snow는 물리 초대용량. ⑥ 큰 객체는 Multipart(중단 정리 수명 주기 규칙 포함), 장거리는 Transfer Acceleration, 파일 단위 복원은 FSx 섀도 복사본·스냅샷.

다음 글에선 Week 10 전체 — Snapshot·AWS Backup·RDS HA·S3/DRS — 를 시나리오 문제로 묶어 복습한다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 회사가 S3 데이터를 다른 리전 DR 사이트에 자동 복제하려 한다. 설정의 필수 전제와 도구는?

A) DataSync를 주기적으로 실행한다
B) 양쪽 버킷 Versioning + S3 Cross-Region Replication
C) Storage Gateway File Gateway를 둔다
D) 일정 기간이 지난 객체를 다른 리전의 버킷으로 옮기는 Lifecycle Policy를 만든다

**정답: B**

해설: S3 CRR이 리전 간 객체 복제의 표준이며, 소스와 대상 버킷 양쪽 모두 Versioning이 켜져 있어야 한다. 복제 시스템이 각 객체 버전을 고유 version ID로 멱등하게 관리하려면 Versioning이 전제이기 때문이다. IAM Role로 복제 권한을 주고 Replication Rule을 정의하면 켠 이후의 새 객체가 자동 복제된다. DataSync(A)는 전송/동기화 도구로 가능은 하나 S3 네이티브 복제에는 CRR이 정석이다.

---

**문제 2.** S3 Replication을 켰는데 기존에 이미 있던 객체들이 대상 버킷에 복제되지 않는다. 원인과 해결은?

A) Replication 규칙은 켠 이후의 새 객체에만 적용되므로, 기존 객체는 S3 Batch Replication으로 별도 백필해야 한다
B) 대상 버킷이 다른 계정이다
C) 복제에 쓰는 IAM 역할에 규칙 생성 전에 저장된 객체를 읽을 권한이 없으므로, 해당 객체의 읽기 권한을 추가로 부여한다
D) Versioning이 꺼져 있다

**정답: A**

해설: S3 Replication은 이벤트 기반 비동기 복제라 PUT 이벤트가 발생할 때 트리거된다. 규칙이 없던 과거의 PUT은 트리거된 적이 없어 복제되지 않는다 — 규칙은 켠 이후 객체에만 적용된다. 기존 객체까지 옮기려면 S3 Batch Replication을 별도로 실행해 백필해야 한다. 이는 메시지 스트림에서 구독 이후 메시지만 받는 것과 같은 원리다.

---

**문제 3.** 온프레미스 백업 소프트웨어(Veritas/NetBackup)가 물리 테이프에 백업하던 방식을 앱 변경 없이 AWS로 옮기려 한다. 어떤 도구인가?

A) AWS Backup
B) DataSync
C) 백업 작업을 다시 작성해 소프트웨어가 파일을 S3 버킷에 직접 업로드하고, 보존 기간은 수명 주기 규칙으로 관리하게 한다
D) Storage Gateway — Tape Gateway(VTL), 기존 백업 SW가 가상 테이프로 인식하고 실제론 S3→Glacier 저장

**정답: D**

해설: Tape Gateway는 가상 테이프 라이브러리(VTL)를 제공해, 기존 백업 소프트웨어가 물리 테이프 장치인 줄 알고 그대로 사용하지만 실제 데이터는 S3를 거쳐 Glacier로 저장된다. 백업 SW와 운영 절차를 바꾸지 않고 물리 테이프 인프라만 클라우드로 대체하는 정확한 사용 사례다. Storage Gateway의 "앱은 그대로, 뒤만 클라우드" 전략의 대표 예다.

---

**문제 4.** 운영 데이터센터를 AWS로 DR 페일오버 가능하게 하되, 평소 비용은 최소화하고 페일오버 시 분 단위로 복구해야 한다. 어떤 도구인가?

A) S3 Cross-Region Replication
B) AWS Elastic Disaster Recovery(DRS)
C) Storage Gateway Volume Gateway
D) DataSync 정기 동기화

**정답: B**

해설: DRS는 서버 전체(OS·앱·데이터)를 블록 레벨로 연속 복제(CDP)해 RPO 초 단위를 달성하고, 평소엔 저렴한 t3.small + EBS의 Staging Area에만 데이터를 쌓아 비용을 최소화한다. 페일오버 시점에야 복제된 EBS로 실제 크기의 인스턴스를 launch해 분 단위 RTO로 복구한다. S3 Replication(A)은 객체만 복제하고 서버를 세우진 않으므로 워크로드 페일오버에는 DRS가 정답이다.

---

**문제 5.** 여러 대륙의 사용자가 ap-northeast-2의 S3 버킷 하나에 수 GB 파일을 업로드한다. 먼 지역의 업로드가 느리다. 버킷은 그 리전에 있어야 한다. 애플리케이션 변경을 최소화하며 가장 효과적인 방법은?

A) S3 Transfer Acceleration과 multipart upload를 사용한다
B) 버킷에서 사용자와 가까운 리전으로 Cross-Region Replication을 켠다
C) 객체를 S3 Intelligent-Tiering으로 옮긴다
D) 버킷 리전에 Storage Gateway File Gateway를 만든다

**정답: A**

해설: Transfer Acceleration은 가까운 CloudFront 엣지에서 데이터를 받아 AWS 네트워크로 버킷까지 전달하고, multipart upload는 병렬 전송과 파트별 재시도를 더한다. CRR은 소스 버킷에 도착한 뒤에 복사하므로 업로드를 빠르게 하지 않는다. Intelligent-Tiering은 저장 비용 문제다. 대상 리전의 게이트웨이는 사용자와의 거리를 줄이지 못한다.

---

**문제 6.** 불안정한 회선으로 대형 백업 파일을 받는 버킷의 저장 요금이 보이는 객체의 합보다 훨씬 크다. Versioning은 꺼져 있다. 가장 가능성 높은 원인과 해결은?

A) 객체가 Standard 클래스에 있으므로 Standard-IA로 옮긴다
B) 복제가 객체를 중복 저장하므로 복제를 끈다
C) 미완료 multipart 파트, 중단 수명 주기 규칙 추가
D) Transfer Acceleration이 엣지에 두 번째 사본을 저장하므로 끈다

**정답: C**

해설: 완료되지 않은 multipart upload의 파트는 객체 목록에 나타나지 않지만 저장·과금되며, 회선이 끊기면 많이 생긴다. 수명 주기 규칙이 지정한 일수 뒤에 이를 중단·정리한다. 스토리지 클래스를 바꿔도 남은 파트는 없어지지 않는다. 복제는 대상 버킷으로 복사할 뿐 이 버킷에 더하지 않는다. Transfer Acceleration은 엣지에 사본을 보관하지 않는다.

---

**문제 7.** FSx for Windows File Server 공유의 사용자들이 덮어쓴 스프레드시트 하나의 어제 버전을 관리자의 백업 복원 없이 직접 되살리고 싶어 한다. 관리자가 할 일은?

A) 파일 시스템에 S3 Versioning을 켠다
B) 일일 FSx 백업에 의존해 요청 시 새 파일 시스템을 복원한다
C) Multi-AZ를 켜서 standby가 이전 버전을 보관하게 한다
D) 파일 시스템에서 섀도 복사본을 켜고 일정을 지정한다

**정답: D**

해설: 섀도 복사본은 최종 사용자가 파일 탐색기에서 복원할 수 있는 시점 사본이며 기본으로는 꺼져 있다. FSx for Windows는 S3 버킷이 아니므로 S3 Versioning이 적용되지 않는다. 백업 복원은 새 파일 시스템을 만들고 관리자가 필요하다. Multi-AZ standby는 덮어쓰기까지 복제하므로 이전 버전을 남기지 않는다.

---
