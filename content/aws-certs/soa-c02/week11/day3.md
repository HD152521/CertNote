<!-- layout: steps -->
# Day 3 - 공유 파일 스토리지: EFS, FSx, S3 Files

오늘은 공유 스토리지를 본다. 고르는 기준, EFS와 FSx의 설정, S3 Files, 진단이다.

## 1. 프로토콜로 고르기

선택지를 가장 빨리 줄이는 방법은 클라이언트가 어떤 언어를 쓰는지 묻는 것이다.

| 서비스 | 프로토콜과 클라이언트 | 이럴 때 고른다 |
|--------|----------------------|---------------|
| **Amazon EFS** | NFS, Linux | 다수의 Linux 인스턴스·컨테이너·Lambda가 쓰는 탄력적 공유 스토리지 |
| **FSx for Windows File Server** | SMB, Windows(및 SMB 클라이언트) | Windows 애플리케이션, NTFS 권한, Active Directory |
| **FSx for Lustre** | Lustre, Linux | HPC, ML 학습, S3 데이터의 고속 처리 |
| **FSx for NetApp ONTAP** | NFS, SMB, iSCSI | NetApp 워크로드 이전, 멀티 프로토콜, 스냅샷·클론 |
| **FSx for OpenZFS** | NFS | 스냅샷·클론에 의존하는 ZFS/Linux 파일 서버 이전 |
| **S3 Files** | S3 버킷 위의 NFS | 이미 S3에 있는 데이터를 파일 기반 도구로 다뤄야 할 때 |

```demo
w11d3-1-soa-c02
```

```check
q: Windows 서버들이 SMB 공유를 써야 한다면?
- Amazon EFS
+ FSx for Windows File Server
- S3 버킷
why: EFS는 NFS입니다.
```

<!-- more -->
EBS 볼륨은 보통 한 번에 인스턴스 하나의 것이다. 서버 두 대, 컨테이너 백 개, Lambda 함수 무리가 **같은 파일**을 읽고 써야 하는 순간 블록 스토리지는 답이 아니게 되고, 공유 파일 시스템이 필요해진다. AWS에는 여러 개가 있는데, 아키텍처 그림에서는 비슷해 보여도 느려졌을 때의 행동은 전혀 다르다. CloudOps 시험의 Skill 1.3.4는 이 가운데 고르고, 고른 것을 튜닝하라고 요구한다. 목록의 새 이름은 S3 버킷을 파일 시스템으로 마운트하게 해주는 **Amazon S3 Files**다.

"Windows"에 "SMB"나 "Active Directory"가 붙으면 FSx for Windows다. "HPC", "ML 학습", "S3에서 초당 수백 GB"는 Lustre, "알아서 늘어나는 Linux 공유 스토리지"는 EFS다. "데이터는 S3에 있는데 애플리케이션은 파일밖에 모른다"면 S3 Files다.
<!-- /more -->

## 2. EFS 설정

EFS는 데이터에 따라 늘고 줄기 때문에 용량을 프로비저닝하지 않는다. 대신 처리량이 어떻게 움직일지를 고른다.

| 처리량 모드 | 동작 | 어울리는 경우 |
|------------|------|--------------|
| **Elastic**(권장 기본값) | 워크로드에 따라 자동으로 늘고 줄며, 읽고 쓴 데이터만큼 지불 | 급증하거나 예측이 어려운 트래픽 |
| **Provisioned** | 크기와 무관한 처리량을 직접 지정 | 알려진 일정한 요구량 |
| **Bursting** | Standard 저장량 GiB당 50 KiB/s 기본 + 버스트 크레딧 | 저장량에 비례해 처리량이 필요한 경우 |

<!-- more -->
Bursting 모드에는 익숙한 실패 패턴이 있다. **작은** 파일 시스템은 기본 처리량이 작고, 배치 작업이 버스트 크레딧을 써버리면 전부 느려진다. 증거는 `BurstCreditBalance`가 0으로 가고 `PermittedThroughput`이 떨어지는 것이며, 처방은 Elastic이나 Provisioned로의 전환이다.

```bash
aws efs update-file-system --file-system-id fs-0123456789abcdef0 \
  --throughput-mode elastic

aws cloudwatch get-metric-statistics --namespace AWS/EFS \
  --metric-name PercentIOLimit --dimensions Name=FileSystemId,Value=fs-0123456789abcdef0 \
  --start-time 2026-12-01T00:00:00Z --end-time 2026-12-01T06:00:00Z \
  --period 300 --statistics Maximum
```

그 밖에 알아둘 메트릭은 다음과 같다.

- `PercentIOLimit`: General Purpose 파일 시스템이 I/O 한도에 얼마나 가까운지
- `MeteredIOBytes`와 `PermittedThroughput`의 비교: 허용된 처리량을 다 쓰고 있는지
- `ClientConnections`: 몇 개의 클라이언트가 마운트 중인지

**성능 모드**도 두 가지 있다. General Purpose가 지연이 가장 낮고 거의 모든 경우의 정답이다. **Max I/O**는 작업당 지연이 더 큰 이전 세대 모드이며, Elastic 처리량이나 One Zone 파일 시스템에서는 쓸 수 없다. 지연을 고치려고 Max I/O를 제안하는 보기는 오답이다.

Provisioned로 바꾸거나 프로비저닝 값을 변경한 뒤에는, 값을 줄이거나 Provisioned 모드에서 나가려면 24시간을 기다려야 한다.

**스토리지 클래스**도 지연에 영향을 준다. Standard는 SSD 기반으로 첫 바이트 지연이 1밀리초 안팎이고, Infrequent Access와 Archive는 싸지만 첫 바이트 지연이 수십 밀리초다. 수명 주기 관리가 파일을 옮긴다.

EFS 문제 해결의 나머지 절반은 연결이다. 클라이언트는 VPC의 가용 영역마다 하나씩 두는 **마운트 타깃**으로 EFS에 접속하며, 마운트 타깃의 보안 그룹이 클라이언트로부터의 **NFS, TCP 2049**를 허용해야 한다. 마운트가 멈춰 있다가 타임아웃되면 성능 문제보다 보안 그룹·네트워크 문제일 때가 훨씬 많다.
<!-- /more -->

## 3. FSx 지표

**FSx for Windows File Server**의 지렛대는 **처리량 용량**이며, 파일 서버의 IOPS와 캐시 메모리도 여기에 따라 정해진다. `NetworkThroughputUtilization`, `FileServerDiskThroughputUtilization`, `FileServerDiskIopsUtilization`, `CPUUtilization`, `FreeStorageCapacity` 같은 CloudWatch 메트릭이 어느 쪽이 포화인지 알려준다. AWS는 급증과 백그라운드 작업의 여유를 위해 평균 처리량 사용률을 약 50% 아래로 유지하라고 권한다.

<!-- more -->
```bash
aws fsx update-file-system --file-system-id fs-0123456789abcdef0 \
  --windows-configuration ThroughputCapacity=64
```

처리량 용량을 바꾸면 밑에 있는 파일 서버가 교체된다. **Multi-AZ** 파일 시스템은 장애 조치와 복귀를 거치며 계속 사용할 수 있지만, **Single-AZ** 파일 시스템은 **몇 분 동안 사용할 수 없다**. 한산한 시간에 잡아야 한다.

**FSx for Lustre**의 배포 유형은 두 갈래다. **Scratch**는 임시의 처리 집약 작업용으로, 데이터를 복제하지 않아 파일 서버가 고장 나면 잃을 수 있다. **Persistent**는 데이터를 복제하고(SSD·HDD 스토리지는 AZ 안에서) 고장 난 서버를 자동 교체한다. Lustre는 데이터 리포지토리 연결로 S3 버킷과 이어져, 컴퓨팅 클러스터가 S3 데이터를 파일 시스템 속도로 처리한다.
<!-- /more -->

## 4. S3 Files

2026년 4월에 정식 출시된 S3 Files는 Amazon EFS를 기반으로 만들어졌으며, EC2·Lambda·EKS·ECS가 S3 버킷(또는 접두사)을 NFS 4.1/4.2 의미 체계(파일 잠금, POSIX 권한 포함)로 마운트하게 해준다. 원본 데이터는 S3에 남는다. 파일 시스템은 실제로 쓰는 데이터를 **고성능 스토리지** 계층에 둔다. 작은 파일(기본 128 KiB 미만)은 저지연용으로 올려 두고, 1 MiB 이상의 큰 읽기는 S3에서 바로 스트리밍하며, 일정 기간(기본 30일) 읽지 않은 데이터는 고속 계층에서 내린다.

- **S3 버전 관리가 켜진** 범용 버킷, SSE-S3 또는 SSE-KMS 암호화
- S3 Files가 버킷을 읽고 쓸 때 맡는 IAM 역할과, 컴퓨팅 역할의 권한
- 최소 한 개의 **마운트 타깃**(AZ당 최대 하나), 보안 그룹에서 TCP 2049 허용
- 클라이언트의 `amazon-efs-utils` 3.0.0 이상

<!-- more -->
요구 사항과 설정은 이렇다.

```bash
aws s3files create-file-system --region us-east-1 \
  --bucket arn:aws:s3:::my-data-bucket --role-arn arn:aws:iam::111122223333:role/S3FilesSyncRole
aws s3files create-mount-target --file-system-id <fs-id> --subnet-id <subnet-id>

sudo mount -t s3files <fs-id>:/ /mnt/s3files
```

"파일이 아직 안 보인다"는 티켓은 대부분 동기화 동작으로 설명되므로 운영자가 알아야 한다.

- 파일 시스템에서 쓴 변경은 **약 60초간 추가 쓰기가 없으면** 새 객체 버전으로 S3에 내보낸다
- 버킷에 직접 가한 변경은 S3 이벤트 알림으로 받아온다
- 양쪽에서 같은 파일을 바꾸면 **버킷이 이긴다**. 파일 시스템 쪽 버전은 `.s3files-lost+found-<파일 시스템 ID>` 디렉터리로 옮겨진다
- S3에는 원자적 이름 변경이 없어서, 큰 디렉터리 이름 변경은 모든 객체를 복사하고 삭제하는 일이 된다

메트릭은 `AWS/S3/Files` 네임스페이스에 있다. `PendingExports`, `ExportAge`, `ImportAge`, `ExportFailures`, `ImportFailures`, `LostAndFoundFiles`다. `ExportAge`가 계속 커지면 버킷이 파일 시스템을 따라오지 못하는 것이고, 내보내기 실패는 IAM 권한 누락을 가리키는 경우가 많다.

데이터가 S3에 있어야 하고 S3 API 사용자와 파일 기반 도구가 모두 봐야 하면 EFS 대신 S3 Files를, 단순히 Linux 공유 파일 시스템이 필요하면 EFS를 고른다.
<!-- /more -->

## 5. 진단 따라 하기

웹 서버 스무 대가 EFS 파일 시스템 하나를 공유하는데 페이지 렌더링이 느려졌다. 무엇을 바꾸기 전에 가능성부터 나눈다.

1. **처리량인가?** `MeteredIOBytes`를 초당 값으로 바꿔 `PermittedThroughput`과 비교한다. 거의 같으면 허용된 만큼 다 쓰고 있는 것이다. Bursting 모드라면 `BurstCreditBalance`도 본다.
2. **I/O 한도인가?** General Purpose 파일 시스템에서 `PercentIOLimit`이 100에 가까우면 작업이 대기열에 쌓이고 있다.
3. **접근 패턴인가?** 요청마다 작은 파일 수천 개를 확인하는 템플릿 엔진은 메타데이터 작업마다 네트워크 지연을 낸다. 데이터 바이트에 비해 `MetadataIOBytes`가 높으면 단서다. 처방은 애플리케이션 쪽이다. 로컬 캐시를 두거나, 정적 코드는 인스턴스에 배포하고 꼭 공유해야 하는 것만 공유한다.
4. **클라이언트 한 대의 문제인가?** 클라이언트 하나에는 자체 처리량 상한이 있다. 작업을 더 많은 클라이언트나 스레드로 나누면 총량이 늘어난다.

> ⚠️ **함정**: 공유 파일 시스템은 더 빠른 EBS 볼륨이 아니다. 서버 한 대에서 아주 많은 작은 동기 작업을 하는 워크로드는 대개 로컬 블록 스토리지가 더 빠르다. 공유 스토리지는 파일을 공유해야 하기 때문에 쓰는 것이다.

<!-- more -->
마운트 옵션은 속도뿐 아니라 안정성에도 영향을 준다. `amazon-efs-utils`의 마운트 헬퍼는 권장 NFS 설정을 적용하고 전송 중 암호화도 해준다.

```bash
sudo mount -t efs -o tls fs-0123456789abcdef0:/ /mnt/shared
```

재부팅 후에도 마운트가 유지되게 하려면 `/etc/fstab`에 `_netdev` 옵션과 함께 등록해, 네트워크가 올라온 뒤 마운트하게 한다. Auto Scaling 그룹이 띄우는 인스턴스라면 손으로 하지 말고 사용자 데이터나 AMI에 넣는다.

FSx에도 같은 방법을 쓴다. 파일 서버의 네트워크, 디스크, CPU 중 어느 것이 포화인지 먼저 정하고 그에 맞는 설정을 바꾼다. 네트워크 처리량이 바닥난 파일 시스템은 저장 용량을 늘려도 나아지지 않는다.
<!-- /more -->

## 정리

먼저 프로토콜과 워크로드로 고르고, 그 서비스가 실제로 내놓는 지렛대를 조정한다. EFS는 처리량 모드, FSx for Windows는 처리량 용량, Lustre는 배포 유형, S3 Files는 동기화에 대한 이해다.

<!-- more -->
다음 글은 데이터베이스와 캐시 성능: Database Insights, DynamoDB, DAX, ElastiCache다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 회사가 Windows 애플리케이션을 EC2로 옮긴다. 여러 인스턴스가 SMB, NTFS 권한, Active Directory 연동을 지원하는 공유 폴더를 써야 한다. 가장 적합한 서비스는?

A) 오래된 파일을 Infrequent Access로 옮기는 수명 주기 정책이 있는 Amazon EFS

B) io2 볼륨의 Amazon EBS Multi-Attach

C) Amazon FSx for Windows File Server

D) 각 Windows 인스턴스에 마운트한 Amazon S3 Files

**정답: C**

해설: SMB, NTFS, Active Directory 연동은 FSx for Windows File Server가 제공한다. EFS와 S3 Files는 Linux 계열 클라이언트를 위한 NFS 파일 시스템이다. Multi-Attach는 공유 블록 접근이라 클러스터 인식 파일 시스템이 필요하며, 관리형 SMB 공유가 아니다.

---

**문제 2.** Bursting 모드의 작은 EFS 파일 시스템이 야간 배치 작업에 쓰인다. 최근 작업이 몇 배 오래 걸리고, 도중에 `BurstCreditBalance`가 0이 된다. 운영자는 무엇을 바꿔야 하나?

A) 처리량 모드를 Elastic으로 전환한다

B) 처리량을 늘리기 위해 성능 모드를 Max I/O로 바꾼다

C) 모든 파일을 EFS Archive 스토리지 클래스로 옮긴다

D) 다른 가용 영역에 마운트 타깃을 추가한다

**정답: A**

해설: Bursting 모드의 기본 처리량은 Standard 저장량에 달려 있어서, 작은 파일 시스템은 크레딧이 바닥나면 낮은 속도로 제한된다. Elastic 처리량은 워크로드에 따라 확장된다. Max I/O는 처리량을 늘려주지 않고, Archive는 기본 처리량을 낮추고 지연을 키우며, 마운트 타깃은 네트워크 접근만 제공한다.

---

**문제 3.** 프라이빗 서브넷의 새 EC2 인스턴스가 EFS를 마운트하려다 멈춘 뒤 타임아웃된다. 같은 가용 영역에 마운트 타깃은 있다. 가장 먼저 확인할 것은?

A) Bursting 모드는 새 클라이언트를 막으므로 처리량 모드가 Elastic인지 Provisioned인지 여부

B) `PercentIOLimit`이 최대치에 도달했는지 여부

C) 수명 주기 정책이 데이터를 Infrequent Access로 옮겼는지 여부

D) 마운트 타깃의 보안 그룹이 인스턴스로부터 TCP 2049를 허용하는지 여부

**정답: D**

해설: 마운트가 멈추는 것은 대개 네트워크 경로 문제다. EFS는 TCP 2049의 NFS로 접속하므로 마운트 타깃 보안 그룹이 클라이언트를 허용해야 한다. 처리량 모드, I/O 한도, 스토리지 클래스는 성능에 영향을 줄 뿐 새 클라이언트의 접속 여부를 정하지 않는다.

---

**문제 4.** 운영자가 업무 시간에 Single-AZ FSx for Windows File Server의 처리량 용량을 올리려 한다. 어떤 일이 일어나는가?

A) FSx가 파일 서버에 그대로 처리량 변경을 적용하므로 영향이 없다

B) 파일 서버가 교체되는 동안 파일 시스템을 몇 분간 사용할 수 없다

C) 새 파일 시스템이 생성되어 클라이언트를 새 DNS 이름에 다시 연결해야 한다

D) 최신 자동 백업에서 데이터가 다시 만들어져 그 이후 변경이 사라진다

**정답: B**

해설: 처리량 용량 변경은 다른 파일 서버로 갈아타는 작업이다. Single-AZ는 전환하는 몇 분 동안 사용할 수 없고, Multi-AZ는 장애 조치를 거치며 계속 사용할 수 있다. 파일 시스템, DNS 이름, 데이터는 유지된다.

---

**문제 5.** 연구팀이 큰 데이터셋을 S3에 두고 있다. 도구는 POSIX 파일만 읽고 쓸 수 있고, 다른 애플리케이션은 같은 버킷을 S3 API로 계속 사용한다. 별도의 복사 파이프라인은 관리하고 싶지 않다. 맞는 방법은?

A) 예약 스크립트로 아침마다 데이터셋을 EBS 볼륨에 복사하고 밤에 결과를 되돌려 복사한다

B) EFS 파일 시스템을 만들고 AWS DataSync를 양방향으로 매시간 실행한다

C) 버킷을 백업 대상으로 하는 FSx for Windows File Server를 사용한다

D) 버킷에 S3 Files 파일 시스템을 만들어 컴퓨팅 인스턴스에 마운트한다

**정답: D**

해설: S3 Files는 데이터를 S3에 둔 채 버킷을 파일 시스템으로 보여주고 양방향 변경을 자동 동기화한다. 나머지는 두 번째 사본을 팀이 직접 스케줄하고 맞춰야 한다. 버킷에는 버전 관리가 켜져 있어야 한다.

---

**문제 6.** S3 Files에서 마운트한 파일 시스템으로 파일을 수정했는데, 변경이 내보내지기 전에 다른 애플리케이션이 S3의 같은 객체를 직접 덮어썼다. 어떻게 되는가?

A) 버킷 버전이 이기고 파일 시스템 쪽 버전은 lost and found 디렉터리로 옮겨진다

B) 컴퓨팅 쪽이 더 최신이므로 파일 시스템 버전이 이기고 S3 업로드는 거부된다

C) 두 버전이 병합되어 새 객체 하나가 된다

D) 운영자가 충돌을 직접 해결할 때까지 파일 시스템이 읽기 전용이 된다

**정답: A**

해설: S3 Files는 버킷을 원본으로 간주한다. 충돌한 파일 시스템 사본은 `.s3files-lost+found-<파일 시스템 ID>`로 옮기고 버킷 버전을 가져온다. `LostAndFoundFiles` 메트릭으로 확인할 수 있다. 병합은 일어나지 않고 파일 시스템도 계속 쓰기 가능하다.

---

## 📌 오늘의 요약

1. 프로토콜부터 고른다: EFS(NFS, Linux), FSx for Windows(SMB, AD), Lustre(HPC·ML, S3 연동), ONTAP·OpenZFS(해당 파일 시스템 이전), S3 Files(S3 데이터의 파일 접근)
2. EFS 튜닝은 주로 처리량 모드다. 작은 Bursting 파일 시스템은 크레딧이 바닥날 수 있고, 권장 기본값은 Elastic이다
3. `PercentIOLimit`, `PermittedThroughput` 대 `MeteredIOBytes`를 보고, 멈추는 마운트는 대개 TCP 2049 차단이다
4. FSx for Windows의 처리량 용량 변경은 파일 서버를 교체한다. Multi-AZ는 장애 조치, Single-AZ는 잠시 중단
5. S3 Files는 버전 관리가 필요하고, 잠시 쓰기가 멈추면 내보내며, 충돌에서는 버킷이 이긴다
