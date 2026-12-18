<!-- layout: steps -->
# Day 5 - Week 10 종합 복습 — 백업·DR·고가용성을 하나의 그림으로

10주차를 복습한다. RPO와 RTO를 기준으로 DR 전략과 도구를 다시 묶는다.

## 1. 한 장 요약

| Day | 주제 | 한 줄 본질 |
|-----|------|-----------|
| 1 | EBS Snapshot / AMI / DLM | 변경 블록만 기억하는 증분·블록 공유 백업 |
| 2 | AWS Backup / Vault Lock | 발급자조차 못 지우는 격리된 멀티 서비스 백업 |
| 3 | RDS Multi-AZ / Read Replica / Aurora | 동기(HA)와 비동기(읽기·DR) 사이의 선택 |
| 4 | S3 복제 / Storage Gateway / DRS | 객체·파일·워크로드를 옮기는 세 가지 결 |

<!-- more -->
Week 10을 관통하는 질문은 하나였다. **"원본이 사라지는 순간, 우리는 어디서 다시 시작할 수 있는가."** 그리고 그 답이 두 개의 축으로 갈라졌다 — **무엇을 잃을 수 있나(RPO)**와 **얼마나 빨리 복구하나(RTO)**. 백업은 RPO를 줄이는 게임이고, 가용성·DR은 RTO를 줄이는 게임이다. 이번 주의 모든 도구는 이 두 축 위의 어느 점에, 얼마의 비용으로 도달하느냐의 선택이었다.

이 복습은 개념을 나열하지 않고, 도구들이 **왜 그렇게 갈라지는지**를 다시 엮는다. 그래야 시험에서 처음 보는 시나리오를 만나도 "이건 RPO 문제인가 RTO 문제인가, 같은 리전인가 리전 간인가, 데이터인가 워크로드인가"로 도구를 역산할 수 있다.
<!-- /more -->

## 2. RPO와 RTO

복구 설계의 모든 결정은 두 숫자로 환원된다. **RPO(Recovery Point Objective)**는 "얼마나 과거 데이터까지 잃어도 되나" — 마지막 백업/복제 시점과 장애 시점의 간격이다. **RTO(Recovery Time Objective)**는 "장애부터 복구 완료까지 얼마나 걸려도 되나"다. 이 두 숫자가 작을수록 비용이 가파르게 오른다. RPO 0(데이터 한 건도 못 잃음)은 동기 복제(Multi-AZ)를, RTO 분 단위는 즉시 부팅 가능한 복제(DRS, Aurora Global)를 요구하고, 둘 다 평소에 돈을 태운다.

| 도구 | RPO | RTO | 비용 성격 |
|------|-----|-----|-----------|
| 일별 Snapshot/Backup | 최대 24시간 | 복원 시간(수십 분~수 시간) | 저렴(저장만) |
| RDS Multi-AZ | 0 (동기) | 60~120초 자동 | 중간(Standby 상시) |
| Cross-Region Read Replica | 분 단위 | 수동 promote | 중간(RR 상시) |
| Aurora Global Database | 수 초 | 수 분 promote | 높음(멀티 리전) |
| S3 CRR (+RTC) | 분(15분 SLA) | 복제 도달 시간 | 전송+저장 |
| DRS (CDP) | 초 단위 | 분 단위 launch | 낮음(평소 Staging 작음) |

<!-- more -->
이 표가 시험 시나리오의 90%를 푼다. "데이터 손실 없이"는 RPO 0 → Multi-AZ. "리전 장애에도 1분 내 복구"는 Aurora Global DB. "평소 비용 최소 + 분 단위 복구"는 DRS. 문제에서 RPO/RTO 요구와 비용 제약을 읽어내면 도구는 거의 자동으로 결정된다.
<!-- /more -->

## 3. 네 가지 DR 전략

위의 도구들은 부품이다. **DR 전략**은 재해 전에 복구 리전에서 워크로드가 얼마나 돌고 있는지를 정한다. 많이 돌수록 복구가 빠르고 비용이 높다.

| 전략 | 페일오버 전 DR 리전에서 돌고 있는 것 | 페일오버 시 | RPO / RTO | 비용 |
|------|------|------|------|------|
| **Backup and restore** | 복사한 백업뿐 | 인프라를 만들고(IaC) 데이터를 복원 | 시간 / 시간 | 최저 |
| **Pilot light** | 데이터는 복제되고 핵심 데이터 저장소는 켜짐. 애플리케이션 서버는 꺼짐 또는 미배포 | 서버를 기동·배포한 뒤 확장 | 분 / 수십 분 | 낮음 |
| **Warm standby** | 축소했지만 **완전히 동작하는** 사본 | 확장하고 트래픽 전환 | 수 초~분 / 분 | 중상 |
| **Multi-site active/active** | 두 리전 모두 전체 용량으로 트래픽 처리 | 장애 리전에서 트래픽을 뺀다 | 0에 가까움 / 0에 가까움 | 최고 |

```demo
w10d5-1-soa-c02
```

```check
q: 비용이 가장 낮은 DR 전략은?
+ Backup and restore
- Warm standby
- Multi-site active/active
why: 평소에 돌리는 자원이 가장 적습니다.
```

<!-- more -->
- **Pilot light와 warm standby**가 대표 함정이다. Pilot light는 조치를 하기 전에는 **요청을 처리할 수 없다**. Warm standby는 줄어든 용량이지만 **즉시 트래픽을 처리할 수 있다**.
- **Hot standby**는 전체 용량의 active/passive다. 준비 상태는 active/active와 비슷하지만 페일오버 전까지 두 번째 리전은 트래픽을 받지 않는다.
- **DRS는 pilot light 방식**이다. 데이터는 작은 스테이징 영역으로 계속 흘러가고 실제 서버는 페일오버 때만 켠다.
- 페일오버는 위기 중에 리소스를 만드는 작업보다 Route 53 health check, Application Recovery Controller의 라우팅 컨트롤, Global Accelerator 같은 **데이터 플레인** 동작에 의존해야 한다.
- 복제는 손상과 삭제까지 복사한다. 어떤 전략이든 **시점 백업**을 함께 둔다.
<!-- /more -->

## 4. DLM과 AWS Backup

같은 "자동 백업"이지만 경계가 분명하다. **DLM**은 EBS 볼륨·AMI **전용**의 경량 스케줄러로, 태그 기반으로 스냅샷을 찍고 보존·Cross-Region 복제를 자동화하며 정책 자체는 무료다. **AWS Backup**은 RDS·DynamoDB·EFS·FSx·S3까지 아우르는 멀티 서비스 통합 플랫폼으로, Backup Audit Manager로 컴플라이언스까지 검증한다. EBS만이면 DLM, 여러 서비스 + 감사면 AWS Backup이다.

## 5. 세 가지 잠금

Week 10에는 "발급자조차 못 푸는 불변 보관"이 세 번 등장했다. 전부 같은 WORM 모델(1990년대 금융 규제의 물리 WORM 광디스크에서 유래)을 자원만 바꿔 입힌 것이다.

| Lock | 대상 | Governance | Compliance |
|------|------|-----------|-----------|
| Snapshot Lock | EBS Snapshot | 권한자 해제 가능 | 영구 해제 불가 |
| Backup Vault Lock | AWS Backup 금고 | 권한자 해제 가능 | cooling-off(3일) 후 영구 |
| S3 Object Lock | S3 객체 | 권한자 해제 가능 | retention 동안 영구 |

<!-- more -->
핵심 공통점: **Compliance 모드는 루트 계정·AWS조차 풀 수 없다.** "관리자도 못 지운다"가 곧 "공격자도 못 지운다"이고, 이게 Ransomware 방어와 규제 WORM의 본질이다. Governance는 실수 방지 가드레일(권한자 해제 가능)이다.

> 🔍 **더 깊이**: 세 Lock이 "Versioning 또는 그에 준하는 불변 버전 추적"을 전제하는 데는 공통 이유가 있다. 불변성(immutability)은 "특정 버전을 고정"하는 것이지 "키를 고정"하는 게 아니다. 같은 키에 덮어쓰기가 가능하면 "변경 불가"라는 약속을 지킬 수 없으므로, 각 쓰기가 고유한 버전(version ID)을 갖고 그 버전을 개별적으로 잠가야 WORM이 성립한다. S3 Object Lock이 Versioning 필수인 것, EBS Snapshot이 본질적으로 시점별 불변 객체인 것, Backup 복구 지점이 개별 식별자를 갖는 것이 전부 같은 이유다. 그래서 규제 감사에서 "이 데이터는 생성 후 변조되지 않았다"를 증명하려면, 변경 불가 플래그만으로는 부족하고 "각 버전이 고유하게 식별·고정됐다"까지 보여야 한다 — 불변 버전 체인이 곧 변조 부재의 증거다.

> 📚 **사례**: Snapshot Lock·Vault Lock·Object Lock의 Compliance 모드가 한결같이 "cooling-off 후 발급자도 불가"를 고수하는 건 과잉처럼 보이지만, 실제 규제 감사에서 이 차이가 합격과 불합격을 가른다. 금융·의료 감사자는 "관리자가 마음먹으면 지울 수 있는가"를 묻는다 — 지울 수 있으면(Governance) 그 백업은 변조 가능으로 분류돼 WORM 요건 미충족이다. 반대로 Compliance 모드는 third-party(Cohasset Associates)가 SEC 17a-4·FINRA·CFTC 규정 충족을 검증해 줘, 감사에서 법적 근거로 제출할 수 있다. "불편할 정도로 못 푼다"가 규제 신뢰의 가격이며, 편의(Governance)와 규제(Compliance)를 자원마다 선택하게 한 게 세 Lock의 공통 설계다.
<!-- /more -->

## 6. Multi-AZ와 Read Replica

이 주의 출제 비중이 큰 동시에 오답이 몰리는 지점이다. 표면이 비슷해도 정반대다.

| | Multi-AZ | Read Replica |
|--|----------|--------------|
| 목적 | 가용성(HA) | 읽기 확장 + Cross-Region DR |
| 복제 | 동기(ack 대기, RPO 0) | 비동기(지연 가능) |
| 클라이언트 읽기 | 불가(Standby 대기조) | 가능(별도 endpoint) |
| Cross-Region | 불가(같은 리전) | 가능 |
| 장애 대응 | 자동 페일오버(endpoint 유지) | 수동 promote(관계 단절) |

<!-- more -->
오답 패턴: "가용성"에 Read Replica, "읽기 분산"에 Multi-AZ를 고르는 것. Multi-AZ Standby는 읽기조차 못 받고, Read Replica는 비동기라 RPO 0이 아니다. 둘 다 필요하면 함께 쓴다.
<!-- /more -->

## 7. 리전 경계

쉽게 묻히는 함정: **Multi-AZ는 DR이 아니다.** 같은 리전 AZ 장애는 견디지만 리전 전체 장애엔 무력하다(동기 복제라 리전을 못 넘는다). 리전 단위 DR은 별도 도구다.

```check
q: Multi-AZ만으로 리전 장애에 대비할 수 있을까?
+ 아니다
- 된다
- RDS만 된다
why: Multi-AZ는 한 리전 안의 대비입니다.
```

<!-- more -->
```
같은 리전 (AZ 장애 대비)        리전 간 (리전 장애 대비, = DR)
─────────────────────          ─────────────────────────────
RDS Multi-AZ (동기)            Cross-Region Read Replica (RDS)
Multi-AZ DB Cluster            Aurora Global Database (RPO<1s)
S3 (자동 다중 AZ)              S3 Cross-Region Replication
EBS Snapshot                   DLM/Backup Cross-Region Copy
                               DRS (워크로드 페일오버)
```
<!-- /more -->

## 8. 데이터와 워크로드

S3 Replication·DLM·AWS Backup은 **데이터**를 복제·보관한다. 장애 시 그 데이터로 서버를 다시 세우는 건 별도 작업이다. **DRS**는 **워크로드 전체**(OS·앱·데이터)를 분 단위로 다른 곳에서 부팅 가능하게 한다. "데이터센터를 통째로 AWS로 페일오버, 평소 비용 최소"는 DRS. "S3 객체만 다른 리전에"는 CRR. "온프레미스 앱은 그대로 두고 백엔드만 S3"는 Storage Gateway.

<!-- more -->
Week 10 전체가 보여주는 메타 패턴은 "상태(state)와 변화(change)를 분리하면 시간을 다룰 수 있다"이다. EBS 증분 스냅샷(베이스 + 변경 블록), PITR(베이스 스냅샷 + 트랜잭션 로그), Aurora Backtrack(로그 되감기), S3 Versioning(버전 체인)이 모두 "전체 상태를 매번 복사하지 않고, 기준점 + 그 이후의 변화"로 데이터를 관리한다. 이 분리 덕에 임의 시점 복원, 블록 공유, 빠른 되감기가 가능하다. 함수형 영속 자료구조, Git, 이벤트 소싱이 같은 원리를 쓴다 — 상태를 불변의 스냅샷으로, 변화를 추가 전용(append-only) 로그로 두면 과거를 자유롭게 재구성할 수 있다.
<!-- /more -->

## 📝 시나리오 12문제

**문제 1.** 운영자가 사용하지 않는 골든 AMI 수십 개를 deregister했는데 스토리지 비용이 거의 줄지 않았다. 원인과 조치는?

A) EBS 스냅샷이 남으므로 별도 삭제하거나 DLM으로 정리한다
B) AMI 삭제는 비동기로 처리돼 백그라운드 정리에 며칠이 걸리므로 기다리면 스냅샷까지 자동 회수된다
C) AMI로 띄운 EC2 인스턴스를 종료하면 연관 스냅샷이 함께 정리된다
D) AMI 자체는 스토리지 과금이 없고 스냅샷 비용은 표준 단가라 줄지 않는 게 정상이다

**정답: A**

해설: AMI는 데이터를 직접 갖지 않고 EBS 스냅샷에 대한 참조 + 디바이스 매핑 메타데이터(부팅 레시피)일 뿐이다. deregister는 이 레시피만 제거해 실제 데이터인 스냅샷은 남아 계속 과금된다. 골든 AMI를 버전별로 만들고 지우면 미사용 스냅샷이 누적되는 대표적 비용 함정이다. 스냅샷을 명시적으로 삭제하거나 DLM 정리 옵션을 써야 한다.

---

**문제 2.** 회사가 RDS·EBS·DynamoDB·EFS를 하나의 정책으로 통합 백업하고 "모든 prod 리소스가 백업되는지" 자동 검증·보고하려 한다. 적합한 구성은?

A) 수동 스냅샷을 정기적으로 찍고 스프레드시트에 백업 일시·보존 기간을 기록해 점검
B) 리소스 유형마다 별도 DLM 정책을 만들어 태그 기반으로 스냅샷을 찍고 Cross-Region 복제까지 자동화
C) AWS Backup의 Backup Plan + Backup Audit Manager Framework
D) EventBridge 스케줄로 Lambda를 띄워 각 서비스의 스냅샷 API를 호출하고 결과를 DynamoDB에 기록·집계

**정답: C**

해설: DLM은 EBS/AMI 전용이라 RDS·DynamoDB·EFS를 다루지 못한다. AWS Backup은 다수 서비스를 하나의 Backup Plan으로 통합 백업하고, Backup Audit Manager의 Control(BACKUP_RESOURCES_PROTECTED_BY_BACKUP_PLAN 등)로 미보호 리소스·보존 기간·Cross-Region 복사 여부를 지속 평가해 컴플라이언스 리포트를 자동 생성한다.

---

**문제 3.** Ransomware 공격자가 운영 계정 관리자 권한을 탈취해 백업까지 삭제하는 시나리오를 막아야 한다. 규제상 백업은 발급자조차 삭제 불가여야 한다. 가장 강력한 구조는?

A) 운영 계정 IAM 정책에 백업 삭제 Deny를 명시하고 SCP로 조직 차원에서 삭제 API를 차단
B) 중앙 계정 Vault + Compliance Vault Lock
C) 백업 빈도를 시간 단위로 높여 삭제돼도 최근 복구 지점이 항상 남도록 RPO를 줄임
D) 모든 사용자에 MFA를 강제하고 삭제 작업에 MFA Delete 조건을 부착

**정답: B**

해설: 운영 계정이 통째로 침해되면 그 계정 내 IAM(A)은 우회된다. 백업을 다른 보안 경계(별도 계정)에 두고, 중앙 금고에 Compliance Vault Lock을 걸면 멤버 계정의 어떤 권한으로도, 중앙 계정 루트로도 보존 기간 내 복구 지점을 삭제할 수 없다. "관리자도 못 지운다"가 곧 "공격자도 못 지운다"이며, 이것이 Ransomware 방어 + 규제 WORM의 본질이다.

---

**문제 4.** 오후 2시 30분에 실행된 잘못된 DELETE 직전 상태로 RDS를 되돌려야 한다. 어제 새벽 스냅샷밖에 없으면 하루치를 잃는다. 필요한 기능은?

A) Point-in-Time Recovery(PITR)
B) 어제 새벽 Manual Snapshot을 복원하고 그 이후 변경분은 애플리케이션 로그로 수동 재입력
C) Read Replica를 promote해 복제 지연으로 아직 DELETE가 반영 안 된 사본을 독립 인스턴스로 사용
D) Multi-AZ 페일오버로 Standby를 승격해 DELETE 이전 상태의 사본으로 전환

**정답: A**

해설: PITR은 주기적 베이스 스냅샷 + 연속 트랜잭션 로그(binlog/WAL)를 조합해, 지정 시각 직전 스냅샷을 복원한 뒤 로그를 그 시각까지 재생해 임의 시점을 재구성한다. 항상 새 리소스로 복원하므로 원본은 보존되고, 시점을 잘못 짚어도 다시 시도할 수 있다. 자동 백업 보존 기간(1~35일) 내에서 작동한다.

---

**문제 5.** "단일 AZ 장애에서 데이터 손실 없이 자동 복구"가 목표다. 정확한 RDS 기능은?

A) Read Replica를 같은 리전 다른 AZ에 두고 장애 시 promote해 승격
B) Multi-AZ — 다른 AZ Standby에 동기 복제, RPO 0, 자동 페일오버
C) 자동 Snapshot을 짧은 주기로 찍어 AZ 장애 시 최신 스냅샷에서 복원
D) Cross-Region Read Replica를 두어 AZ 장애 시 다른 리전 사본으로 전환

**정답: B**

해설: Multi-AZ는 모든 커밋을 다른 AZ Standby에 동기 복제하고 ack를 받은 뒤 커밋을 완료하므로 Primary가 죽어도 마지막 커밋까지 보존돼 RPO가 0이다. 자동으로 Standby를 승격하고 endpoint를 전환한다. Read Replica(A)는 비동기·읽기 확장용이고, Cross-Region RR(D)은 리전 DR용 수동 promote다.

---

**문제 6.** 회사의 주문 시스템은 리전 장애 후 몇 분 안에 다른 리전에서 재개돼야 한다. DR 리전은 일부 실제 요청을 즉시 받을 수 있어야 하지만, 평소에 전체 용량을 이중으로 지불하지는 않으려 한다. 어떤 전략인가?

A) 리전 간 스냅샷 복사와 CloudFormation 템플릿을 쓰는 Backup and restore
B) 데이터베이스는 복제하고 애플리케이션 서버는 실행하지 않는 Pilot light
C) 두 리전 모두 전체 용량으로 트래픽을 처리하는 Multi-site active/active
D) Warm standby

**정답: D**

해설: 서버를 먼저 켜지 않고 DR 리전에서 요청을 처리할 수 있는 것은 warm standby와 multi-site뿐이며, 전체 용량 이중 지불은 조건상 제외된다. A는 구축과 복원에 시간이 오래 걸린다. B는 더 싸지만 서버를 기동·배포하기 전에는 요청을 처리할 수 없다. C는 복구 목표는 맞추지만 항상 전체 용량 비용을 낸다.

---

**문제 7.** 글로벌 사용자에게 가까운 리전에서 빠른 읽기 + 리전 단위 DR(RPO 수 초)가 필요하다. 가장 적합한 도구는?

A) 단일 리전에 Read Replica를 여러 개 두고 Route 53 Latency 라우팅으로 가까운 사본에 연결
B) RDS Multi-AZ로 다른 AZ Standby에 동기 복제해 가용성과 빠른 페일오버를 확보
C) DynamoDB를 Multi-AZ로 구성해 글로벌 읽기와 리전 DR을 함께 처리
D) Aurora Global Database — 최대 10 Secondary 리전, 스토리지 계층 복제로 RPO 수 초·RTO 수 분

**정답: D**

해설: Aurora Global Database는 Primary 변경을 전용 인프라로 최대 10개 Secondary 리전 스토리지에 복제해, 각 지역에서 수십 ms 지연 읽기를 제공하고 리전 DR(managed failover RTO는 수 분 수준)을 제공한다. 스토리지 계층 복제라 인스턴스 단위 RDS Cross-Region RR보다 지연·RTO가 작다.

---

**문제 8.** Lambda가 트래픽 폭증 시 RDS에 동시 수천 커넥션을 열어 DB 최대 커넥션 한도를 초과한다. 근본 해결은?

A) DB 인스턴스 타입을 키워 최대 커넥션 한도(max_connections)를 함께 높임
B) Read Replica를 추가해 커넥션을 여러 사본으로 분산
C) Multi-AZ를 활성화해 Standby로 커넥션 부하를 분산
D) RDS Proxy — 커넥션 풀로 소수의 실제 커넥션을 재사용(multiplexing)

**정답: D**

해설: Lambda는 동시 요청에 따라 함수가 수천 개로 폭증하고 각자 DB에 직접 커넥션을 열어 Connection Storm을 일으킨다. RDS Proxy는 DB 앞 커넥션 풀로 실제 커넥션을 풀 크기로 제한·재사용하고, Secrets Manager 통합과 빠른 페일오버까지 제공한다. 인스턴스 키우기(A)는 Lambda 스케일을 못 따라잡아 근본 해결이 아니다.

---

**문제 9.** 회사가 S3 데이터를 다른 리전 DR에 자동 복제하려 한다. 필수 전제는?

A) S3 Cross-Region Replication + 소스·대상 양쪽 Versioning 활성화 + IAM Role
B) Lifecycle Policy로 객체를 다른 리전의 Glacier 계층으로 전환
C) DataSync 태스크를 스케줄로 주기 실행해 다른 리전 버킷으로 객체를 동기화
D) Storage Gateway File Gateway로 다른 리전 버킷에 객체를 캐시·업로드

**정답: A**

해설: S3 CRR이 표준이며 소스·대상 버킷 양쪽 Versioning이 필수다. 복제 시스템이 각 객체 버전을 고유 version ID로 멱등하게 관리하려면 Versioning이 전제이기 때문이다. 켠 이후 새 객체만 자동 복제되며, 기존 객체는 S3 Batch Replication으로 백필한다.

---

**문제 10.** 운영 데이터센터를 AWS로 DR 페일오버 가능하게 하되 평소 비용 최소화, 페일오버 시 분 단위 복구가 필요하다. 어떤 도구인가?

A) S3 Replication으로 데이터센터 데이터를 다른 리전 버킷에 복제하고 장애 시 그 데이터로 서버 재구축
B) AWS Elastic Disaster Recovery(DRS)
C) Storage Gateway로 온프레미스 볼륨을 AWS에 백업하고 장애 시 EC2로 복원
D) DataSync로 온프레미스 파일을 주기적으로 AWS로 전송해 두고 장애 시 복구에 사용

**정답: B**

해설: DRS는 서버 전체를 블록 레벨로 연속 복제(CDP)해 RPO 초 단위를 달성하고, 평소엔 저렴한 Staging(t3.small + EBS)에만 데이터를 쌓아 비용을 최소화하다 페일오버 시 실제 크기 인스턴스를 launch해 분 단위 RTO로 복구한다. S3 Replication(A)은 객체만 복제하므로 워크로드 페일오버에는 DRS가 정답이다.

---

**문제 11.** 규제상 S3 객체에 5년간 변경·삭제를 절대 불가능하게 강제해야 한다. 어떤 기능과 전제인가?

A) 버킷 정책·IAM 정책으로 모든 주체에 DeleteObject·PutObject를 명시적으로 거부
B) Cross-Region Replication으로 다른 리전에 사본을 두어 한쪽이 변경돼도 원본 보존
C) S3 Object Lock Compliance 모드 + 5년 retention, Versioning 필수
D) Glacier Deep Archive로 이동해 즉시 접근·수정이 어려운 콜드 계층에 5년간 보관

**정답: C**

해설: S3 Object Lock Compliance 모드는 retention 동안 루트 계정조차 객체를 삭제·덮어쓸 수 없는 WORM 보관으로 SEC 17a-4·HIPAA를 만족하고 Ransomware·내부자 삭제를 방어한다. 특정 버전을 고정하므로 Versioning이 필수다. IAM(A)은 권한 탈취 시 우회되어 불변성을 보장하지 못한다. Snapshot/Vault Lock과 같은 WORM 모델이다.

---

**문제 12.** DR 페일오버 시 큰 EBS 스냅샷에서 만든 새 볼륨의 첫 IO가 느려 복구가 지연된다. 비용을 고려한 해결은?

A) 볼륨 타입을 gp2에서 gp3로 변경해 baseline IOPS·처리량을 높임
B) 스냅샷을 다시 만들어 모든 블록이 완전히 채워진 새 스냅샷에서 볼륨을 생성
C) 페일오버 AZ에만 Fast Snapshot Restore 활성화
D) 복구 인스턴스 타입을 키워 더 높은 EBS 대역폭으로 초기 IO를 흡수

**정답: C**

해설: 스냅샷에서 만든 볼륨은 기본적으로 lazy loading이라 블록을 처음 접근할 때 백업 스토리지에서 끌어와 초기 IO가 느리다. FSR은 스냅샷을 특정 AZ에 미리 완전히 hydrate해 첫 IO부터 최대 성능을 낸다. 단 FSR은 스냅샷×AZ 조합마다 시간당 과금되므로, 모든 AZ가 아니라 실제 페일오버 대상 AZ에만 선택적으로 켜는 것이 비용 최적화 정답이다.

---

## 🔮 다음 주 예고 (Week 11)

Week 11은 **성능 최적화**와 간단한 비용 정리다. Compute Optimizer와 right sizing, 배치 그룹과 향상된 네트워킹, EBS·S3 성능, EFS·FSx·S3 Files, 데이터베이스·캐시 성능을 다룬다. Week 10이 "잃지 않고 빨리 복구하는" 주였다면, Week 11은 같은 시스템을 더 빠르고 낭비 없이 운영하는 주다.
