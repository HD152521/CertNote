# Day 4 - 위협을 탐지하는 네 개의 눈, 그리고 그것들을 하나로 모으는 법

보안 사고는 거의 항상 "징후가 있었는데 아무도 못 봤다"로 끝난다. SSH 무차별 대입이 며칠간 로그에 찍혔지만 그 로그를 보는 사람이 없었고, 신용카드 번호가 평문으로 S3에 올라가 있었지만 그 버킷을 열어본 사람이 없었고, 패치 안 된 EC2가 6개월째 알려진 CVE를 안고 돌아갔지만 아무도 스캔하지 않았다. 침해의 본질은 "탐지 가능했지만 탐지하지 않은 시간"이다. 보안 업계에는 이걸 재는 지표가 있다 — **MTTD(Mean Time To Detect)**, 평균 탐지 시간. 2023년 IBM의 데이터 침해 비용 보고서는 침해를 식별하고 봉쇄하는 데 평균 277일이 걸렸다고 보고했다. 9개월 동안 공격자가 집 안을 돌아다녔다는 뜻이다.

AWS의 보안 탐지 도구 네 종 — GuardDuty, Inspector, Macie, Security Hub — 은 이 "보지 못하는 시간"을 줄이기 위해 존재한다. 각각이 보는 곳이 다르다. GuardDuty는 네트워크와 API 행동을 보고, Inspector는 소프트웨어 취약점을 보고, Macie는 데이터 자체의 민감도를 보고, Security Hub는 이 셋이 본 것을 한 화면에 모은다. 이 글은 네 도구가 각각 무엇을 "어떻게" 보는지 — 에이전트 없이 어떻게 위협을 잡는지, CVE 데이터베이스를 어떻게 대조하는지, ML이 신용카드 번호를 어떻게 가려내는지 — 그 내부 동작을 따라간다.

## GuardDuty — 에이전트 없이 위협을 보는 법

GuardDuty의 가장 큰 셀링 포인트는 "에이전트가 없다"는 것이다. 인스턴스에 뭔가를 설치할 필요 없이, 콘솔에서 클릭 세 번이면 계정 전체의 위협 탐지가 켜진다. 이게 어떻게 가능한가? 비밀은 GuardDuty가 워크로드를 직접 들여다보지 않고, **AWS가 이미 갖고 있는 메타데이터 스트림**을 분석한다는 데 있다.

![GuardDuty 가 세 가지 로그를 위협 인텔리전스와 ML 로 분석해 Low · Medium · High · Critical 심각도(1.0~10.0)가 붙은 finding 을 만드는 구조](/diagrams/soa-c02-w9-guardduty-sources-engines.svg)

세 가지 핵심 데이터 소스가 있다. **VPC Flow Logs**는 누가 누구와 어떤 포트로 통신했는지(패킷 내용은 빼고 헤더만), **CloudTrail**은 누가 어떤 API를 호출했는지, **DNS Logs**(Route 53 Resolver)는 인스턴스가 어떤 도메인을 조회했는지를 담는다. 이 셋은 GuardDuty를 켜기 전에도 AWS 내부에서 흐르고 있던 데이터다 — GuardDuty는 별도로 이 로그를 활성화하거나 저장하지 않고, AWS 백본에서 직접 스트림을 가로채 분석한다. 그래서 사용자의 Flow Logs/CloudTrail 설정과 무관하게 동작하고, 사용자 계정에 로그 저장 비용도 발생시키지 않는다.

분석 엔진은 두 축이다. 첫째는 **Threat Intelligence** — AWS와 CrowdStrike, Proofpoint 등이 관리하는 알려진 악성 IP·도메인 목록과 대조한다. 인스턴스가 비트코인 채굴 풀이나 알려진 C&C(Command and Control) 서버 도메인을 조회하면 즉시 잡힌다. 둘째는 **머신러닝 기반 이상 탐지** — 평소 이 계정의 정상 행동 패턴을 학습한 뒤, 거기서 벗어나는 행동(예: 평소 안 쓰던 리전에서 갑자기 EC2를 대량 생성, 한 번도 안 본 국가에서의 Root 로그인)을 점수화한다.

GuardDuty의 ML 이상 탐지는 침입 탐지 시스템(IDS)의 두 갈래 중 "이상 기반(anomaly-based)" 접근의 클라우드 구현이다. IDS는 전통적으로 두 방식으로 나뉜다 — **시그니처 기반**(알려진 공격 패턴 DB와 대조, 안티바이러스와 같은 원리)과 **이상 기반**(정상의 기준선을 세우고 거기서 벗어나면 경보). GuardDuty의 Threat Intel은 시그니처 기반에, ML 베이스라이닝은 이상 기반에 해당한다. 이상 기반의 고전적 난점은 거짓 양성(false positive)이다 — 정상이지만 드문 행동을 공격으로 오인한다. 이 개념은 1987년 Dorothy Denning의 논문 "An Intrusion-Detection Model"에서 정립됐고, 거의 모든 현대 IDS/SIEM이 이 두 축의 조합 위에서 동작한다.

GuardDuty의 finding은 이름 자체가 정보다. `위협유형:리소스/세부동작` 구조의 명명 규칙(naming scheme)을 따른다.

| Finding 예시 | 의미 | 데이터 소스 |
|---|---|---|
| `UnauthorizedAccess:EC2/SSHBruteForce` | SSH 무차별 대입 공격 | VPC Flow Logs |
| `Recon:EC2/PortProbeUnprotectedPort` | 외부에서 포트 스캔 정찰 | VPC Flow Logs |
| `CryptoCurrency:EC2/BitcoinTool.B!DNS` | 암호화폐 채굴 도메인 통신 | DNS Logs |
| `Backdoor:EC2/C&CActivity.B!DNS` | C&C 서버와 통신 | DNS Logs |
| `IAMUser:RootCredentialUsage` | Root 자격증명 사용 | CloudTrail |
| `Exfiltration:S3/AnomalousBehavior` | 비정상적 대량 S3 데이터 유출 | CloudTrail S3 Data Events |

각 finding에는 **severity 점수(1.0~10.0)**가 붙는다. 1.0~3.9가 Low, 4.0~6.9가 Medium, 7.0~8.9가 High, 9.0~10.0이 Critical이다(4등급). EventBridge 규칙으로 자동 대응을 걸 때 "severity 7 이상만"을 잡으려면 7.0부터 필터링한다.

DNS 기반 finding(`!DNS` 접미사)은 VPC의 기본 DNS 리졸버(Route 53 Resolver, AmazonProvidedDNS)를 거치는 쿼리만 본다. 인스턴스가 `/etc/resolv.conf`를 8.8.8.8 같은 외부 DNS로 바꿔놓으면 그 쿼리는 Route 53 Resolver를 안 거치므로 GuardDuty가 못 본다. 정교한 멀웨어가 일부러 외부 DNS나 DNS-over-HTTPS(DoH)를 쓰는 이유가 이것이다. 그래서 Route 53 Resolver DNS Firewall로 외부 DNS 사용 자체를 차단하는 것이 GuardDuty의 사각지대를 막는 보완책이 된다. 또 하나, GuardDuty는 finding을 만들 때 같은 위협이 반복되면 새 finding을 계속 만들지 않고 기존 finding을 업데이트한다 — 이 묶음 주기를 finding aggregation이라 하고, 같은 종류 위협의 알림 폭주를 막는다.

2019년 Capital One 침해는 약 1억 600만 명의 신용카드 신청 데이터가 유출된 미국 최대급 금융 침해였다. 원인은 잘못 구성된 WAF가 SSRF(Server-Side Request Forgery) 공격에 악용되어 EC2 인스턴스의 메타데이터 서비스(IMDSv1)에서 IAM 역할 자격증명을 탈취당하고, 그 자격증명으로 S3 버킷을 통째로 읽힌 것이었다. 주목할 점은 침해 자체보다 탐지 실패였다 — 공격은 2019년 3월에 일어났지만 회사가 인지한 건 4개월 뒤인 7월, 그것도 외부 제보를 통해서였다. 만약 GuardDuty의 `Exfiltration:S3/AnomalousBehavior`(비정상적 대량 S3 접근)나 Recon finding이 활성화되어 EventBridge로 알림이 갔다면 탐지 시간이 며칠로 줄었을 것이다. 이 사건 이후 AWS는 IMDSv2(세션 토큰 필수)를 강하게 권장하기 시작했다.

## Inspector — CVE 데이터베이스와 소프트웨어를 대조하는 법

GuardDuty가 "지금 일어나는 나쁜 행동"을 본다면, Inspector는 "아직 일어나지 않았지만 일어날 수 있는 약점"을 본다. 둘은 시점이 다르다. Inspector는 EC2·ECR 이미지·Lambda 함수 안에 설치된 소프트웨어 패키지의 버전을 수집해서, 그 버전에 알려진 취약점(CVE)이 있는지 데이터베이스와 대조한다.

핵심 개념은 **CVE와 CVSS**다. CVE(Common Vulnerabilities and Exposures)는 발견된 취약점 하나하나에 붙는 전 세계 공통 식별자다 — `CVE-2021-44228`처럼 연도와 일련번호로 표기한다. 이 식별자는 MITRE가 관리하고, 모든 보안 도구가 같은 번호로 같은 취약점을 가리킨다. CVSS(Common Vulnerability Scoring System)는 그 취약점이 얼마나 위험한지를 0.0~10.0으로 점수화한 표준이다. Inspector는 이 CVSS 기본 점수에 "이 취약점이 실제로 악용되고 있는가(exploit available)", "네트워크로 도달 가능한가(network reachability)" 같은 맥락 가중치를 더해 자체 위험 점수를 낸다.

이 명명의 위력은 Inspector가 CVE를 발명하지 않는다는 데 있다. Inspector는 NVD(National Vulnerability Database)와 각 OS 벤더의 보안 권고를 가져와, 수집한 패키지 버전과 기계적으로 매칭한다. EC2에서 패키지 목록을 어떻게 수집하나? **SSM Agent**가 그 일을 한다. Inspector는 자체 에이전트를 설치하지 않고 이미 EC2에 깔린 SSM Agent의 Inventory 기능에 올라탄다 — 그래서 SSM Agent가 없거나 SSM에 등록 안 된 인스턴스는 스캔되지 않는다.

Inspector가 "취약점을 직접 시험하지 않고 패키지 버전만 대조한다"는 점은 보안 스캐닝의 두 패러다임 중 **SCA(Software Composition Analysis)**에 해당한다. 보안 스캔은 크게 두 갈래다 — **DAST**(Dynamic Application Security Testing, 실행 중인 앱을 실제로 공격해보며 취약점을 찾음)와 **SCA/SAST**(코드·의존성을 정적으로 분석해 알려진 취약 버전을 찾음). Inspector는 후자다. 실제로 공격을 시도하지 않으므로 인스턴스를 망가뜨릴 위험이 없고 빠르지만, "이 버전에 CVE가 있다"는 사실이 곧 "내 환경에서 악용 가능하다"는 뜻은 아니라는 한계가 있다(취약한 함수가 실제로 호출 경로에 없을 수도 있다). 이 간극을 메우려 Inspector는 network reachability 분석을 더해 "외부에서 실제 도달 가능한가"를 함께 평가한다.

스캔 대상별로 동작이 다르다.

| 대상 | 수집 방식 | 트리거 | 보는 것 |
|---|---|---|---|
| **EC2** | SSM Agent Inventory | 지속적(패키지 변경·새 CVE 공개 시 재평가) | OS 패키지 + 네트워크 도달성 |
| **ECR 이미지** | 이미지 레이어 분석 | 푸시 시 자동 + 주기 재스캔 | OS 패키지 + 언어 의존성 |
| **Lambda** | 함수 코드 + 레이어 | 배포 시 자동 | 의존 패키지 + 코드 취약점 |

특히 중요한 건 **지속적(continuous) 스캔**이라는 점이다. Inspector v2는 한 번 스캔하고 끝이 아니라, 새 CVE가 NVD에 공개되면 이미 스캔했던 리소스를 자동으로 재평가한다. 어제는 깨끗했던 이미지가 오늘 새로 공개된 CVE 때문에 갑자기 finding이 뜰 수 있다 — 이게 정상 동작이다.

2021년 12월 Log4Shell(`CVE-2021-44228`)은 Java 로깅 라이브러리 Log4j의 원격 코드 실행 취약점으로, CVSS 만점 10.0을 받은 역대급 사건이었다. 한 줄의 로그 문자열(`${jndi:ldap://...}`)만으로 서버에서 임의 코드가 실행됐고, Log4j는 전 세계 거의 모든 Java 애플리케이션에 깔려 있어 며칠 만에 인터넷 전체가 패치 전쟁에 돌입했다. 이때 가치를 증명한 게 SCA 도구들이었다 — "우리 환경 어디에 취약한 Log4j 버전이 있나"를 사람이 일일이 찾는 건 불가능했고, Inspector 같은 도구가 ECR 이미지와 Lambda 레이어를 자동 스캔해 `CVE-2021-44228`이 박힌 아티팩트를 즉시 목록화했다. AWS는 사건 직후 Inspector에 Log4Shell 전용 탐지를 긴급 추가했다. 이 사건은 "내가 직접 안 쓴 의존성도 내 공격 표면"이라는 SCA의 존재 이유를 각인시켰다.

> ⚠️ **함정**: Inspector v1과 v2를 혼동하면 안 된다. 구버전 Inspector(classic, v1)는 사용자가 직접 별도 에이전트를 설치하고 평가 템플릿(assessment template)을 만들어 수동으로 실행하는 방식이었다. 현재 시험과 실무의 표준은 **Inspector v2**로, SSM Agent에 올라타 별도 설치 없이 지속 스캔하며 EC2뿐 아니라 ECR·Lambda까지 본다. 문제에서 "에이전트를 따로 설치하고 스캔을 수동 실행"이라는 설명이 나오면 그건 옛 v1을 가리키는 함정 선택지일 가능성이 높다.

## Macie — ML이 신용카드 번호를 가려내는 법

GuardDuty가 행동을, Inspector가 소프트웨어를 본다면, Macie는 **데이터 그 자체의 내용**을 본다. S3 버킷 안에 신용카드 번호가, 주민번호(SSN)가, 여권 번호가, 심지어 실수로 커밋된 AWS Access Key가 평문으로 들어 있는지를 찾아낸다. 이건 앞의 두 도구와 근본적으로 다른 종류의 스캔이다 — 메타데이터가 아니라 객체의 본문(content)을 읽어야 한다.

어떻게 신용카드 번호인 줄 아는가? 두 단계다. 첫째, **정규식 + 키워드 패턴 매칭**으로 후보를 찾는다. 신용카드 번호는 16자리 숫자라는 형태가 있고, SSN은 `NNN-NN-NNNN` 형태가 있다. 둘째, 여기서 끝내면 거짓 양성이 폭발한다 — 세상의 모든 16자리 숫자가 신용카드는 아니니까. 그래서 Macie는 **체크섬 검증**을 더한다. 신용카드 번호는 **Luhn 알고리즘**이라는 검증식을 통과해야 유효한 번호다. 무작위 16자리 숫자가 Luhn 검증을 우연히 통과할 확률은 1/10이므로, 이 검증만으로 거짓 양성의 90%가 걸러진다. 여기에 ML 기반 분류로 문맥(주변에 "card", "expiry" 같은 단어가 있는가)까지 보면 정확도가 더 올라간다.

Luhn 알고리즘(모듈로 10 알고리즘)은 1954년 IBM의 Hans Peter Luhn이 고안한 체크섬 공식으로, 신용카드뿐 아니라 IMEI(휴대폰 식별번호), 일부 국가 주민번호에도 쓰인다. 동작은 단순하다 — 오른쪽에서 한 자리 건너 두 배로 만들고(두 배가 9를 넘으면 자릿수를 더함), 전체 합이 10으로 나누어떨어지면 유효. 이건 암호학적 보안 장치가 아니라 **단순 입력 오류(오타, 자리 바꿈)를 잡는 검출 코드**다. 비슷한 계열로 ISBN의 모듈로 11, 바코드의 모듈로 10이 있다. Macie가 이걸 쓰는 이유는 "형태가 맞는 후보"와 "실제 유효한 번호"를 구분해 거짓 양성을 줄이기 위해서다 — 보안 도구의 신뢰도는 거짓 양성을 얼마나 줄이느냐에 달려 있다.

Macie의 비용 구조는 시험과 실무 모두에서 중요하다. Macie는 **스캔한 데이터량에 비례해 과금**한다. 페타바이트급 데이터 레이크를 통째로 스캔하면 비용이 폭발한다. 그래서 Macie는 두 가지 절감 장치를 둔다 — 첫째, 버킷의 일부만 표본 추출(sampling)해 스캔하는 옵션. 둘째, **자동 민감 데이터 발견(automated sensitive data discovery)** 모드로, 전체를 매번 다 읽는 대신 객체를 지능적으로 표본 추출해 "어느 버킷이 위험한지"의 지도를 저비용으로 그린 뒤, 위험 버킷만 정밀 스캔한다.

> ⚠️ **함정**: Macie 비용은 GuardDuty·Inspector와 과금 모델이 다르다는 점을 기억해야 한다. GuardDuty는 분석한 이벤트량(Flow Logs/CloudTrail 이벤트 수), Inspector는 스캔한 리소스 수로 과금하지만, **Macie는 스캔한 데이터의 바이트 수**로 과금한다. 그래서 "수십 TB의 로그가 쌓인 S3 버킷에 Macie를 무필터로 켰다"는 시나리오는 비용 폭탄의 전형이다. 시험에서 "민감 데이터 스캔 비용을 통제하면서 위험 버킷을 식별하라"가 나오면 답은 "자동 민감 데이터 발견(표본 추출) 후 고위험 버킷만 정밀 스캔"이다.

## 데이터 분류: 민감 데이터를 찾는 것에서 규칙을 강제하는 것까지

Macie는 민감 데이터가 *어디에* 있는지 알려준다. **데이터 분류(data classification)**는 그것을 *어떻게 다룰지* 정한다. 네 단계로 나뉜다.

| 단계 | 질문 | AWS 도구 |
|---|---|---|
| 체계 정의 | 어떤 등급이 있나? | Public, Internal, Confidential, Restricted 같은 짧은 목록 |
| 발견 | 민감 데이터가 어디 있나? | Macie의 관리형·커스텀 데이터 식별자 |
| 라벨 | 등급을 어떻게 기록하나? | `DataClassification=Confidential` 같은 리소스 태그·S3 객체 태그 |
| 강제 | 등급별로 무엇이 허용되나? | 태그 조건을 쓰는 IAM·버킷 정책, SCP, KMS 기본 암호화, Block Public Access, AWS Config 규칙 |

태그 자체는 아무것도 지키지 않는다. 정책이 태그를 읽을 때 비로소 통제가 된다. 예를 들어 `s3:ExistingObjectTag/DataClassification`이 `Confidential`인 객체의 읽기를 특정 역할로 제한하는 버킷 정책이나, 필수 태그가 없는 버킷을 표시하는 Config 규칙이 그렇다. 태그를 바꿀 수 있는 사람은 보호 수준도 바꿀 수 있으므로 태깅 권한도 제한한다. Macie finding을 EventBridge와 Lambda로 연결하면 라벨 부착을 자동화할 수 있다.

## Security Hub — 흩어진 finding을 한 언어로 모으는 법

네 번째 도구는 앞의 셋과 성격이 다르다. Security Hub는 스스로 위협을 탐지하지 않는다. 대신 GuardDuty·Inspector·Macie·IAM Access Analyzer·Config, 그리고 Palo Alto·Splunk 같은 서드파티 도구가 각자 만든 finding을 **한 곳에 모으고, 한 언어로 통일하고, 보안 표준에 비춰 점수를 매긴다.** 클라우드 보안의 SIEM(Security Information and Event Management) 역할이다.

핵심 메커니즘은 **ASFF(AWS Security Finding Format)**다. 문제는 도구마다 finding을 표현하는 방식이 제각각이라는 것이다 — GuardDuty의 finding과 Inspector의 finding과 서드파티 도구의 알림은 필드 이름도, 심각도 척도도, 시간 형식도 다 다르다. 이걸 그대로 모으면 한 화면에서 비교가 불가능하다. ASFF는 모든 finding을 똑같은 JSON 스키마(같은 필드 이름, 같은 severity 체계, 같은 리소스 표기)로 정규화하는 표준 포맷이다. 모든 통합 도구는 자기 finding을 ASFF로 변환해 Security Hub에 보내고, 그래서 출처가 무엇이든 같은 필터·같은 대시보드로 다룰 수 있다.

ASFF가 푸는 문제는 데이터 통합에서 고전적인 **"정규화(canonicalization)"** 문제다. 여러 출처의 이종 데이터를 한 시스템에서 다루려면 공통 표현형으로 변환해야 한다는 원칙으로, 로그 통합의 Common Event Format(CEF), 보안 정보 교환의 STIX/TAXII, 네트워크 관리의 SNMP MIB가 모두 같은 발상이다. 핵심 통찰은 "N개의 도구가 서로 M개의 형식으로 대화하면 N×M개의 변환기가 필요하지만, 모두가 하나의 표준 형식으로만 변환하면 N개의 변환기로 충분하다"는 것이다. ASFF는 AWS 보안 생태계의 이 허브 표준이고, 그래서 Security Hub가 SIEM의 "통합 지점" 역할을 할 수 있다.

![GuardDuty·Inspector·Macie·Config·서드파티가 각자 finding을 ASFF로 정규화해 Security Hub로 모이고, Security Hub가 보안 표준으로 채점한 뒤 EventBridge로 하류 자동화에 전달한다](/diagrams/soa-c02-w9-security-stack.svg)

Security Hub의 두 번째 기능은 **보안 표준 자동 평가**다. finding을 모으는 데서 그치지 않고, 계정 구성이 업계 보안 표준에 맞는지를 자동 채점한다.

| 표준 | 성격 | 대표 점검 항목 |
|---|---|---|
| **AWS FSBP** (Foundational Security Best Practices) | AWS 자체 모범사례 | S3 퍼블릭 차단, 루트 MFA, 암호화 강제 |
| **CIS AWS Foundations Benchmark** | 업계 합의 보안 기준 | IAM 비밀번호 정책, CloudTrail 활성화 |
| **PCI-DSS** | 신용카드 처리 규제 | 카드 데이터 암호화·접근 통제 |
| **NIST 800-53** | 미국 정부 보안 통제 | 광범위한 통제 항목 매핑 |

이 표준 평가는 내부적으로 Config Rule로 구현된다 — 그래서 Security Hub의 표준을 켜면 뒤에서 다수의 Config Rule이 활성화되고, Config 활성화가 전제 조건이 된다.

세 번째는 **멀티 계정·멀티 리전 통합**이다. Organizations와 통합하면 Delegated Administrator(보통 전용 Audit 계정)를 지정해 모든 멤버 계정의 finding을 한 계정에서 본다. 나아가 Cross-Region Aggregation을 켜면 여러 리전의 finding까지 한 리전으로 모은다 — 글로벌 기업이 수십 개 계정·수 개 리전의 보안 상태를 단일 대시보드로 보는 거버넌스의 핵심이다.

Security Hub의 자동 대응은 보통 EventBridge를 통한다. Security Hub는 새 finding(또는 finding 상태 변화)을 EventBridge 이벤트로 발행하고, 규칙으로 매칭해 Lambda나 SSM Automation으로 대응을 자동화한다. AWS는 이 패턴을 위한 솔루션으로 **Automated Security Response on AWS**(구 SHARR)라는 사전 제작 Runbook 묶음을 제공한다 — "S3 퍼블릭 접근이 발견되면 자동으로 Block Public Access를 켠다", "노출된 보안 그룹 규칙을 자동으로 제거한다" 같은 표준 교정(remediation)을 버튼 하나로 건다. 시험에서 "finding을 사람이 일일이 처리하지 않고 자동 교정"이 나오면 이 EventBridge → SSM/Lambda 경로가 정답 골격이다.

## 네트워크 보호: WAF, Shield, Network Firewall, DNS Firewall

앞의 도구들은 **탐지**한다. 이 네 가지는 **차단**하며 각자 막는 지점이 다르다. 시험은 보통 어느 계층을 고를지를 묻는다.

![Shield, WAF, Network Firewall이 들어오는 트래픽을, DNS Firewall이 나가는 DNS 질의를 막는 위치](/diagrams/soa-c02-w9-network-protection-layers.svg)

| 서비스 | 보호 대상 | 보는 것 | 대표 용도 |
|---|---|---|---|
| **AWS WAF** | CloudFront, ALB, API Gateway REST API, AppSync, Cognito 사용자 풀 등으로 오는 웹 요청 | HTTP(S) 요청 내용 | SQL 인젝션, XSS, 봇, 속도 제한 |
| **AWS Shield** | 인터넷에 노출된 리소스의 DDoS 방어 | 트래픽 양과 패턴 | Standard는 자동·무료, Advanced는 추가 기능 |
| **AWS Network Firewall** | 서브넷 간을 포함한 VPC 트래픽 | 상태 저장(stateful) 네트워크 트래픽과 IDS/IPS | 아웃바운드 필터링, 방화벽 엔드포인트를 거치는 트래픽 검사 |
| **Route 53 Resolver DNS Firewall** | VPC에서 나가는 DNS 쿼리 | 도메인 이름만 | 악성·미승인 도메인 차단, DNS 터널링 탐지 |

- **WAF**: 규칙은 **web ACL**에 담아 리소스에 연결한다(리소스당 web ACL 하나, CloudFront용은 us-east-1에 생성). AWS Managed Rules로 시작하고, 새 규칙은 **Count** 모드로 시험한 뒤 Block으로 바꾼다. **rate-based rule**은 소스별 요청 수를 제한한다. 로그는 CloudWatch Logs, S3, Data Firehose로 보낼 수 있다.
- **Shield Advanced**는 DDoS 가시성, 애플리케이션 계층 자동 완화, 상태 기반 탐지, Shield Response Team 지원(Business 또는 Enterprise Support 필요), 공격으로 늘어난 확장 비용의 크레딧을 더한다. 보호 대상 리소스의 WAF 요금이 포함된다.
- **Network Firewall**: 전용 서브넷에 **방화벽 엔드포인트**를 두고 트래픽이 지나가도록 **라우팅 테이블을 바꿔야** 한다. 경로를 안 바꾸면 방화벽을 만들어도 아무것도 검사하지 않는다. IP·포트·프로토콜로 거르는 보안 그룹·네트워크 ACL과는 다른 계층이다.
- **DNS Firewall**: 규칙 그룹을 VPC에 연결하며 우선순위 숫자가 낮은 것부터 평가한다. 동작은 Allow, Block, Alert이고 차단 응답은 NODATA, NXDOMAIN, override 중에서 고른다. 기본값은 fail closed다. 이름만 거르므로 IP 주소로 직접 붙는 연결에는 영향이 없다.

**Firewall Manager**는 WAF, Shield Advanced, 보안 그룹, Network Firewall, DNS Firewall 정책을 AWS Organizations 전반에 중앙에서 적용하며 새로 만든 리소스에도 적용한다.

## AWS Security Agent: 출시 전의 보안 검토

Inspector는 이미 있는 리소스에서 **알려진 CVE**를 찾는다. **AWS Security Agent**(현재 AWS 문서는 AWS Continuum의 일부로 소개한다)는 더 앞 단계에서 검토자처럼 일한다. 조직이 한 번 정의한 보안 요구사항에 비추어 **설계 문서**와 **코드**를 검토하고, **위협 모델**을 만들고, **온디맨드 침투 테스트**를 수행한다. GitHub·GitLab 같은 저장소에 연결해 pull request에 의견을 남길 수 있다. SOA-C03의 새 주제이므로 역할을 구분해 둔다. GuardDuty 같은 런타임 위협 탐지가 아니라 선제적인 애플리케이션 보안 검토다.

## 네 도구가 함께 돌아가는 그림

정리하면 각 도구는 보는 층위가 다르고, Security Hub가 그것들을 하나로 꿴다.

```
[GuardDuty]  네트워크·API 행동의 위협    ── Flow Logs/CloudTrail/DNS
[Inspector]  소프트웨어의 알려진 취약점  ── SSM Agent / 이미지 / 코드
[Macie]      데이터 내용의 민감도        ── S3 객체 본문
[Access Analyzer] 외부로 노출된 리소스   ── 리소스 정책 분석
[Config]     구성의 규정 준수 여부       ── 리소스 설정 변경
        │  각자 ASFF로 변환
        ▼
[Security Hub] ── 통합 + 표준 평가 + 점수
        │
        ▼ EventBridge
   ┌────┴─────┐
[Lambda]  [SSM Automation]
   - 의심 인스턴스 격리(SG 교체)
   - 노출된 IAM 키 비활성화
   - 퍼블릭 S3 차단
   - SNS 알림
```

## 정리

네 도구를 한 문장으로 외운다 — **GuardDuty는 행동(위협)을, Inspector는 소프트웨어(취약점)를, Macie는 데이터(민감 정보)를 보고, Security Hub는 이 셋을 ASFF로 모아 표준에 비춘다.** 그리고 모든 자동 대응은 "보안 도구 → EventBridge → Lambda/SSM Automation"이라는 같은 골격을 탄다.

각 도구의 동작 원리를 기억하면 함정을 피할 수 있다. GuardDuty는 에이전트 없이 AWS 내부 메타데이터 스트림을 보지만 Runtime Monitoring만은 에이전트가 필요하고, 외부 DNS를 쓰면 사각지대가 생긴다. Inspector v2는 SSM Agent에 올라타 CVE를 지속 대조하므로 새 CVE 공개 시 과거 리소스가 다시 finding을 띄울 수 있다. Macie는 데이터량으로 과금하므로 무필터 전체 스캔은 비용 폭탄이고, 표본 기반 자동 발견으로 위험 버킷부터 좁혀야 한다. Security Hub는 스스로 탐지하지 않고 모으고 표준화할 뿐이며, 표준 평가는 Config Rule로 구현되어 Config가 전제다.

탐지 다음의 두 가지로 마무리한다. 정책이 작동하도록 데이터를 **분류**하고, 알맞은 계층에서 **차단**한다. HTTP 요청은 WAF, DDoS는 Shield, VPC 트래픽은 Network Firewall, 도메인 이름은 DNS Firewall이다.

다음 글에선 이번 주에 다룬 보안·암호화 도구 전체를 시나리오로 묶어 복습한다. KMS의 키 관리부터 네 도구의 탐지 분담까지, 실제 시험에서 어떤 키워드가 어떤 답을 가리키는지를 문제로 굳힌다.

---

## 📝 연습 문제

**문제 1.** EC2 인스턴스가 알려진 암호화폐 채굴 풀 도메인을 DNS로 조회하고 있다. 에이전트 설치 없이 이를 자동 탐지하려면?

A) Config Rule로 인스턴스 태그를 검사한다
B) Inspector v2로 OS 취약점을 스캔한다
C) Macie로 인스턴스 디스크의 민감 데이터를 스캔한다
D) GuardDuty를 켜면 DNS Logs 분석으로 `CryptoCurrency:EC2/BitcoinTool.B!DNS` finding이 자동 발행된다

**정답: D**

해설: GuardDuty는 에이전트 없이 VPC Flow Logs·CloudTrail·DNS Logs를 분석해 위협을 탐지한다. 암호화폐 채굴 도메인 통신은 Threat Intelligence DB와 대조되는 대표적 DNS 기반 finding이다. 단 주의할 점은 인스턴스가 외부 DNS(예: 8.8.8.8)나 DoH를 쓰면 Route 53 Resolver를 안 거쳐 GuardDuty 사각지대가 되므로, DNS Firewall로 외부 DNS를 차단해 보완한다. Inspector는 취약점(아직 일어나지 않은 약점)을, Macie는 데이터 내용을 보는 도구라 이 시나리오와 층위가 다르다.

---

**문제 2.** ALB 뒤의 공개 웹 애플리케이션에 소수의 IP 주소에서 분당 수천 건의 로그인 요청이 들어와 암호 추측을 시도한다. 애플리케이션 코드를 바꾸지 않고 제한하려면?

A) GuardDuty를 켜고 해당 주소를 차단할 때까지 기다린다
B) 공격 IP를 차단하는 DNS Firewall 규칙 그룹을 추가한다
C) ALB에 WAF rate-based rule을 적용한다
D) ALB 뒤 인스턴스에 Inspector 스캔을 실행한다

**정답: C**

해설: WAF의 rate-based rule은 소스별 요청 수를 세어 한도를 넘는 요청을 차단하며, 로그인 경로로 범위를 좁힐 수 있다. 임계값은 Count 모드로 먼저 정한다. GuardDuty는 탐지할 뿐 요청을 차단하지 않는다. DNS Firewall은 아웃바운드 DNS 쿼리를 도메인 이름으로 거르며, 인바운드 요청을 IP로 막지 않는다. Inspector는 소프트웨어 취약점을 본다.

---

**문제 3.** 데이터 분석팀이 운영하는 80TB 규모 S3 데이터 레이크에서 신용카드 번호 노출 위험이 있는 버킷을 찾되, 스캔 비용을 통제해야 한다. 가장 적절한 접근은?

A) Inspector로 S3 객체를 스캔한다
B) Macie 정밀 분류 작업 하나로 80TB 전체를 한 번에 스캔한 뒤, 모든 finding을 사람이 일일이 검토해 조치할 대상을 정한다
C) GuardDuty로 S3 버킷을 스캔한다
D) Macie의 자동 민감 데이터 발견(표본 추출)으로 위험 버킷 지도를 저비용으로 그린 뒤, 고위험 버킷만 정밀 스캔한다

**정답: D**

해설: Macie는 스캔한 데이터의 바이트 수에 비례해 과금하므로, 80TB 전체를 무필터로 정밀 스캔하면 비용이 폭발한다. 자동 민감 데이터 발견 모드는 객체를 지능적으로 표본 추출해 "어느 버킷이 위험한지"의 지도를 저비용으로 만든다. 그 뒤 고위험으로 식별된 버킷만 정밀 분류 작업(classification job)을 돌리면 비용을 통제하면서 위험을 잡는다. GuardDuty·Inspector는 S3 객체 본문의 민감 데이터를 보는 도구가 아니다.

---

**문제 4.** 회사가 Public, Internal, Confidential 분류 등급을 정의했다. 다른 역할이 버킷의 나머지를 읽을 수 있더라도, Confidential로 분류된 S3 객체는 재무 역할만 읽을 수 있어야 한다. 이를 강제하는 방법은?

A) 객체에 태그를 붙이고 버킷 정책으로 다른 역할의 읽기를 거부한다
B) 매일 Macie 자동 발견을 실행해 민감 객체의 무단 읽기를 차단한다
C) 객체 파일명에 분류 등급을 넣고 모든 팀에 규칙을 문서로 공지한다
D) S3 서버 액세스 로깅을 켜고 무단 읽기를 매주 검토한다

**정답: A**

해설: 태그는 정책이 평가할 때 통제가 되며, 여기서는 `s3:ExistingObjectTag` 조건 키를 쓴다. 객체 태그를 바꿀 수 있는 주체도 제한해야 보호가 해제되지 않는다. Macie는 민감 데이터를 발견해 보고할 뿐 접근을 차단하지 않는다. 파일명 규칙과 로그 검토는 사람에게 의존하고 사후에야 동작한다.

---

**문제 5.** GuardDuty가 severity 8.5의 침해 의심 인스턴스를 탐지했다. 사람 개입 없이 해당 인스턴스를 즉시 격리 보안 그룹으로 교체하는 자동 대응을 구성하려 한다. 표준 흐름은?

A) Lambda가 1분마다 GuardDuty를 폴링해 finding을 확인한다
B) Finding → EventBridge Rule → Automation/Lambda가 SG 교체
C) Config Rule이 인스턴스를 자동 종료한다
D) Inspector가 인스턴스를 패치한다

**정답: B**

해설: AWS 보안 자동 대응의 표준 골격은 "보안 도구 → EventBridge → SSM Automation/Lambda"다. GuardDuty는 finding을 EventBridge 이벤트로 발행하고, severity 점수(1.0~10.0 척도, 7.0~8.9가 High·9.0 이상이 Critical)로 필터링한 규칙이 매칭되면 SSM Automation Runbook이 인스턴스의 SG를 격리 SG로 교체한다. AWS는 이 용도로 `AWS-IsolateEC2InstanceFromGuardDutyFinding` 같은 표준 Runbook을 제공한다. 폴링(A)은 비효율적이고 실시간성이 떨어지며, AWS의 권장 이벤트 구동 패턴이 아니다.

---

**문제 6.** 보안팀은 VPC의 인스턴스가 DNS 터널링에 쓰이는 도메인을 포함해 알려진 악성 도메인 목록을 조회하지 못하게 하려 한다. 가장 적합한 서비스는?

A) 악성 도메인 이름을 하나씩 나열한 보안 그룹 아웃바운드 규칙
B) VPC에 연결한 Route 53 Resolver DNS Firewall 규칙 그룹
C) NAT 게이트웨이에 연결한 AWS WAF web ACL
D) 모든 서브넷에서 UDP 53 포트를 거부하는 네트워크 ACL 규칙

**정답: B**

해설: DNS Firewall은 Route 53 VPC Resolver를 거치는 쿼리를 도메인 이름으로 거른다. AWS 관리형·커스텀 도메인 목록을 지원하고 Advanced 보호는 터널링과 생성 도메인을 탐지한다. 보안 그룹에는 도메인 이름도 거부 규칙도 넣을 수 없다. WAF는 NAT 게이트웨이에 연결할 수 없고 웹 요청을 검사한다. 네트워크 ACL은 Amazon 제공 DNS 리졸버로 가는 트래픽을 거르지 않으며 도메인을 구분할 수도 없다. 우회를 막으려면 다른 DNS 리졸버로 가는 경로도 차단한다.

---

**문제 7.** Security Hub에서 CIS AWS Foundations Benchmark 표준을 활성화했는데, 표준 점검 결과가 전혀 채워지지 않는다. 가장 가능성 높은 전제 조건 누락은?

A) Amazon GuardDuty가 비활성화되어 있다. GuardDuty가 먼저 위협 finding을 전달해야 Security Hub가 어떤 보안 표준이든 평가할 수 있다
B) WAF 규칙이 없다
C) Macie가 비활성화되어 있다
D) AWS Config가 비활성화되어 있다 — Security Hub의 보안 표준 점검은 내부적으로 Config Rule로 구현되므로 Config가 전제 조건이다

**정답: D**

해설: Security Hub의 보안 표준(CIS·FSBP·PCI-DSS 등) 자동 평가는 뒤에서 다수의 AWS Config Rule로 구현된다. 따라서 해당 리전·계정에서 Config가 활성화되어 리소스 구성을 기록하고 있어야 표준 점검이 채워진다. Config가 꺼져 있으면 표준을 켜도 점검 결과가 비어 있다. GuardDuty·Macie는 각자 finding을 Security Hub에 보내는 통합 소스일 뿐, 표준 점검의 전제 조건은 아니다.

---

