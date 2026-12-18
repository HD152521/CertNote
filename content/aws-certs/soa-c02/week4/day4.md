<!-- layout: steps -->
# Day 4 - ELB 상태 확인, 장애 진단, 액세스 로그: 로드 밸런서가 알고 있는 것 읽기

오늘은 로드 밸런서의 상태 확인과 장애 진단을 본다. 상태, 에러 출처, 액세스 로그, 진단 순서다.

## 1. healthy가 되는 과정

로드 밸런서 노드는 등록된 모든 대상에 주기적으로 상태 확인 요청을 보낸다. 새 대상은 최초 상태 확인을 통과해야 트래픽을 받는다. 그 뒤에는 연속 실패하면 서비스에서 빠지고, 연속 성공하면 다시 들어온다.

| 설정 | 기본값(`instance`/`ip` 대상) | 범위 |
|------|------|------|
| 프로토콜 | HTTP(HTTPS 가능) | HTTP, HTTPS |
| 경로 | `/` | 유효한 URI |
| 포트 | 트래픽 포트 | 임의 포트 |
| 제한 시간 | 5초 | 2~120초 |
| 간격 | 30초 | 5~300초 |
| 정상 임계값 | 연속 성공 5회 | 2~10 |
| 비정상 임계값 | 연속 실패 2회 | 2~10 |
| 성공 코드(Matcher) | 200 | 200~499 |

```demo
w4d4-1-soa-c02
```

<!-- more -->
새벽 2시에 당직 전화가 울린다. "일부 사용자에게 502가 뜹니다." 애플리케이션 팀은 배포한 것이 없다고 한다. EC2 상태 검사는 정상이고 CPU는 30%인데, 로드 밸런서는 에러를 돌려주고 있다. 어디부터 봐야 할까.

로드 밸런서는 모든 클라이언트와 모든 대상 사이에 있다. 그래서 다른 곳에서는 알 수 없는 것을 알고 있다. 어떤 대상이 살아 있다고 판단하는지, 왜 특정 대상을 포기했는지, 에러를 자신이 만들었는지 애플리케이션의 것을 그대로 전달했는지, 요청의 각 단계에 시간이 얼마나 걸렸는지다. 오늘은 그 정보가 있는 세 곳, 대상 상태와 HTTP 에러 코드와 액세스 로그를 다룬다.

**Application Load Balancer(ALB) 상태 확인 설정:**

이 숫자가 실제로 무엇을 뜻하는지 계산해 보자. 기본값이라면 고장 난 대상은 약 2 x 30 = 60초 뒤에 제외되지만, 고친 대상이 돌아오려면 5 x 30 = 150초가 필요하다. 인스턴스는 정상인데 재시작 후 복귀가 느리다면 정상 임계값이나 간격을 줄인다.

**Network Load Balancer(NLB)와의 차이:**

| 항목 | ALB | NLB |
|------|------|------|
| 상태 확인 프로토콜 | HTTP, HTTPS | TCP(기본), HTTP, HTTPS |
| 기본 성공 코드 | 200 | 200-399(HTTP/HTTPS 확인) |
| 기본 제한 시간 | 5초 | HTTP 6초, TCP·HTTPS 10초 |

TCP 확인은 포트가 연결을 받는다는 것만 증명한다. 모든 요청에 500을 돌려주는 웹 서버도 통과한다. 애플리케이션이 동작하는지 알아야 한다면 HTTP나 HTTPS 확인을 써야 한다.

```bash
# 대상 그룹의 상태 확인을 더 빠르게 조정
aws elbv2 modify-target-group \
  --target-group-arn "$TG_ARN" \
  --health-check-path /health \
  --health-check-interval-seconds 15 \
  --health-check-timeout-seconds 5 \
  --healthy-threshold-count 3 \
  --unhealthy-threshold-count 2 \
  --matcher HttpCode=200

# 로드 밸런서가 각 대상을 어떻게 판단하는지, 이유까지 조회
aws elbv2 describe-target-health \
  --target-group-arn "$TG_ARN" \
  --query 'TargetHealthDescriptions[*].[Target.Id,TargetHealth.State,TargetHealth.Reason,TargetHealth.Description]' \
  --output table
```

> 💡 **설계 팁**: 상태 확인 경로는 얕게 만든다. `/health`가 데이터베이스를 조회하면 데이터베이스 하나가 느려졌을 때 모든 대상이 한꺼번에 실패하고, 인스턴스를 교체해도 해결되지 않는다. 상태 확인 경로에서는 "이 프로세스가 요청을 처리할 수 있는가"만 보고, 의존성은 별도 알람으로 감시한다.

### Fail open: 전부 비정상인데도 트래픽이 가는 이유

대상 그룹에 비정상 대상만 있으면 로드 밸런서는 상태와 상관없이 모든 대상으로 요청을 보낸다. 이를 **fail open**이라고 한다. 따라서 "모든 대상이 unhealthy인데 사용자는 응답을 받는다"는 모순이 아니다. 상태 확인 경로를 잘못 설정해도 곧바로 장애가 나지 않을 수 있고, `HealthyHostCount`를 보기 전까지 문제가 숨어 있을 수 있다는 뜻이기도 하다.
<!-- /more -->

## 2. 상태와 사유 코드

| 상태 | 의미 | 대표 사유 코드 |
|------|------|------|
| `initial` | 등록 중이거나 최초 확인 중 | `Elb.RegistrationInProgress`, `Elb.InitialHealthChecking` |
| `healthy` | 통과 | 없음 |
| `unhealthy` | 응답이 없거나 확인 실패 | `Target.Timeout`, `Target.ResponseCodeMismatch`, `Target.FailedHealthChecks`, `Elb.InternalError` |
| `unused` | 구성상 트래픽을 받지 않음 | `Target.NotRegistered`, `Target.NotInUse`, `Target.InvalidState`, `Target.IpUnusable` |
| `draining` | 등록 해제 중, 진행 중인 요청 마무리 | `Target.DeregistrationInProgress` |
| `unavailable` | 상태 확인 비활성화 | `Target.HealthCheckDisabled` |

사유 코드가 출발점을 알려 준다.

<!-- more -->
- **`Target.Timeout`**: 제시간에 아무 응답이 없다. 대상의 보안 그룹(로드 밸런서 보안 그룹에서 상태 확인 포트를 허용해야 한다), 네트워크 ACL(대상 서브넷은 상태 확인 포트 인바운드와 임시 포트 1024-65535 아웃바운드가 필요하다), 프로세스가 수신 대기 중인지, 인스턴스가 과부하인지 확인한다.
- **`Target.ResponseCodeMismatch`**: 응답은 했지만 성공 코드가 아니다. HTTP에서 HTTPS로 가는 `301` 리디렉션이나 인증이 필요한 페이지의 `401`이 흔한 원인이다. 인증 없는 경로로 바꾸거나 성공 코드를 조정한다.
- **`Target.NotInUse`**: 대상 그룹이 리스너 규칙에 연결되지 않았거나, 대상의 가용 영역이 로드 밸런서에서 활성화되지 않았다. 상태 확인의 문제가 아니다.

ALB의 상태 확인 요청은 `User-Agent`가 `ELB-HealthChecker/2.0`이고, `Host` 헤더에는 대상의 프라이빗 IP 주소가 들어간다(기본 포트가 아니면 포트도 붙는다). 그래서 도메인 이름에만 응답하도록 설정한 웹 서버는 브라우저에서는 잘 되는데 상태 확인은 실패할 수 있다.
<!-- /more -->

## 3. Auto Scaling과의 관계

대상을 unhealthy로 표시하면 트래픽이 끊길 뿐, 인스턴스가 교체되지는 않는다. Auto Scaling 그룹은 기본적으로 EC2 상태 검사와 예정된 이벤트만 본다. 따라서 애플리케이션이 죽은 인스턴스는 그룹에 계속 남는다. ELB 상태 확인을 켜야 한다.

> ⚠️ **함정**: "대상 그룹에서는 unhealthy인데 Auto Scaling이 교체하지 않는다"는 그룹이 아직 EC2 상태 확인만 쓴다는 뜻이다. "새 인스턴스가 시작 직후 반복해서 종료된다"는 유예 기간이 기동 시간보다 짧다는 뜻이다.

```check
q: 대상 그룹에서 unhealthy인데 ASG가 교체하지 않습니다. 이유는?
- 교차 영역 로드 밸런싱이 꺼짐
+ ASG 상태 확인 유형이 EC2만
- 액세스 로그가 꺼짐
why: ASG 상태 확인에 ELB를 켜야 합니다.
```

<!-- more -->
```bash
aws autoscaling update-auto-scaling-group \
  --auto-scaling-group-name web-asg \
  --health-check-type ELB \
  --health-check-grace-period 300
```

**상태 확인 유예 기간(health check grace period)**은 새 인스턴스가 상태 확인 실패로 종료되기 전까지 최소한 유지되는 시간이다. 콘솔에서 그룹을 만들면 기본값이 300초지만, AWS CLI나 SDK로 만들면 기본값이 **0초**다. 스크립트로 만든 그룹에 ELB 상태 확인만 켜고 유예 기간을 빼면, 시작 → 부팅 중 실패 → 종료 → 다시 시작의 반복에 빠질 수 있다.

### Route 53의 위치

ELB 상태 확인은 한 리전 안의 대상 중에서 고른다. 다른 리전처럼 로드 밸런서 사이에서 트래픽을 옮기려면 Route 53을 쓴다. 로드 밸런서를 가리키는 별칭 레코드에서 **Evaluate Target Health**를 켜면, Route 53이 장애 조치나 가중치 라우팅에서 로드 밸런서의 상태를 반영한다. Route 53 상태 확인은 8주차에서 자세히 다룬다.
<!-- /more -->

## 4. 에러를 누가 만들었나

4xx나 5xx를 볼 때 첫 질문은 로드 밸런서가 만들었는지 대상이 만들었는지다. CloudWatch는 둘을 나눠 센다.

- `HTTPCode_ELB_4XX_Count`, `HTTPCode_ELB_5XX_Count`: 로드 밸런서가 생성
- `HTTPCode_Target_4XX_Count`, `HTTPCode_Target_5XX_Count`: 대상이 반환한 것을 전달

```demo
w4d4-2-soa-c02
```

```check
q: 503이 로드 밸런서에서 나올 때 먼저 볼 것은?
+ 정상 대상이 있는지
- 클라이언트 인증서
- CloudTrail 다이제스트
why: 보낼 대상이 없으면 503입니다.
```

<!-- more -->
대상 지표만 오르면 애플리케이션 로그를 본다. ELB 지표가 오르면 다음 표를 쓴다.

| 코드 | ALB에서의 의미 | 확인할 것 |
|------|------|------|
| **460** | 유휴 제한 시간 전에 클라이언트가 연결을 닫음 | 클라이언트 제한 시간이 응답 시간보다 짧은지 |
| **463** | `X-Forwarded-For` 헤더의 IP 주소가 너무 많음(한도 30) | 프록시 체인 |
| **464** | 요청 프로토콜이 대상 그룹의 프로토콜 버전과 맞지 않음 | gRPC/HTTP/2 설정 |
| **502** | Bad gateway: 대상이 연결을 리셋하거나 닫음, 잘못된 응답, TLS 핸드셰이크 실패 | 대상 keep-alive가 ALB 유휴 제한 시간보다 짧은지, 애플리케이션 비정상 종료, Lambda 오류 |
| **503** | 등록된 대상이 없거나 모두 `unused` | 대상 등록, 리스너 규칙, 활성 가용 영역 |
| **504** | Gateway timeout: 10초 안에 연결하지 못했거나 유휴 제한 시간 안에 응답이 없음 | 느린 쿼리, 보안 그룹·NACL, 임시 포트 |
| **561** | 리스너 인증 중 자격 증명 공급자가 오류를 반환 | IdP 설정, 액세스 로그의 `error_reason` |

두 가지는 덧붙여 둔다. 대상이 정상인데 간헐적으로 나는 **502**는 keep-alive 불일치인 경우가 많다. ALB가 재사용하려는 연결을 웹 서버가 방금 닫은 것이다. 서버의 keep-alive 시간을 ALB 유휴 제한 시간(기본 60초)보다 길게 잡는다. **503**은 상태가 아니라 등록의 문제다. 대상이 비정상이기만 하면 fail open이 되지만, 대상 그룹이 비어 있으면 요청을 보낼 곳이 없다.
<!-- /more -->

## 5. 액세스 로그

지표는 에러가 몇 건인지 알려 준다. **액세스 로그**는 어떤 요청이, 어떤 클라이언트에서, 어떤 대상으로 갔고, 시간이 어디서 걸렸는지 알려 준다.

- **기본적으로 꺼져 있다.** 어젯밤에 꺼져 있었다면 어젯밤 장애는 분석할 수 없다.
- 압축 파일로 S3에 전달되며, 로드 밸런서 노드마다 5분에 하나씩 만들어진다. 전달은 최종적 일관성에 best effort 방식이므로, 모든 요청의 완전한 기록으로 간주하지 않는다.
- 버킷은 로드 밸런서와 **같은 리전**에 있어야 한다. 다른 계정 소유여도 된다.
- 지원하는 버킷 암호화는 **SSE-S3**뿐이다. 기본 암호화가 SSE-KMS인 버킷은 액세스 거부 오류가 난다.
- 버킷 정책에서 로그 전달 서비스 보안 주체의 쓰기를 허용해야 한다.

<!-- more -->
ALB의 핵심 사항:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "logdelivery.elasticloadbalancing.amazonaws.com"
      },
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::company-alb-logs/prod/AWSLogs/123456789012/*"
    }
  ]
}
```

```bash
aws elbv2 modify-load-balancer-attributes \
  --load-balancer-arn "$ALB_ARN" \
  --attributes \
      Key=access_logs.s3.enabled,Value=true \
      Key=access_logs.s3.bucket,Value=company-alb-logs \
      Key=access_logs.s3.prefix,Value=prod
```

### 장애를 푸는 필드

| 필드 | 알 수 있는 것 |
|------|------|
| `target:port` | 요청을 처리한 대상(대상에 가지 못했으면 `-`) |
| `request_processing_time` | 요청 수신부터 대상에 보낼 때까지 |
| `target_processing_time` | 대상에 보낸 뒤 응답 헤더가 오기 시작할 때까지 |
| `response_processing_time` | 대상의 응답 헤더를 받은 뒤 ALB가 클라이언트에 보내기 시작할 때까지 |
| `elb_status_code` / `target_status_code` | 클라이언트가 받은 상태 / 대상이 반환한 상태 |
| `actions_executed` | `forward`, `redirect`, `waf`, `authenticate` 등 |
| `error_reason` | 인증, Lambda, WAF 실패의 원인 코드 |

처리 시간이 **-1**이면 그 단계가 끝나지 않았다는 뜻이다. 로드 밸런서가 요청을 보내지 못했거나 응답이 오지 않은 것이다. `target_processing_time`이 크면 애플리케이션을 본다. `elb_status_code`가 502인데 `target_status_code`가 `-`이면 대상이 쓸 만한 응답을 내놓지 못한 것이다.

양이 많으면 S3의 파일을 Athena로 조회한다. Athena 문서의 생성문으로 `alb_logs` 테이블을 만들었다고 하자.

```sql
SELECT target_ip,
       elb_status_code,
       target_status_code,
       count(*) AS requests,
       avg(target_processing_time) AS avg_target_seconds
FROM alb_logs
WHERE elb_status_code >= 500
GROUP BY target_ip, elb_status_code, target_status_code
ORDER BY requests DESC
LIMIT 20;
```

특정 `target_ip`가 두드러지면 그 인스턴스가 문제다. 에러가 고르게 퍼져 있으면 공통 의존성이나 설정을 의심한다.

> 🔍 **그 밖의 로그**: NLB 액세스 로그는 **TLS 리스너가 있을 때만** 생성되고 TLS 요청 정보만 담는다. 일반 TCP 리스너에서는 남지 않으므로 네트워크 수준 기록은 VPC Flow Logs를 쓴다. ALB에는 실패한 상태 확인을 진단하는 상태 확인 로그와, CloudWatch Logs를 통한 새 로그 전달 방식도 있다.
<!-- /more -->

## 6. 연결 드레이닝

배포와 스케일 인에서는 상태만큼 중요한 것이 하나 더 있다. 대상을 등록 해제하면 `draining` 상태가 되어, 로드 밸런서는 새 요청을 보내지 않고 진행 중인 요청은 끝나게 둔다. 이 대기 시간이 대상 그룹의 **등록 해제 지연(deregistration delay)**이며, 기본 300초이고 0~3600초에서 조정한다.

<!-- more -->
```bash
aws elbv2 modify-target-group-attributes \
  --target-group-arn "$TG_ARN" \
  --attributes Key=deregistration_delay.timeout_seconds,Value=60
```

지연이 너무 길면 모든 배포와 스케일 인이 느려진다. 너무 짧으면 긴 요청이 끊겨, 인스턴스를 교체하는 바로 그 시점에 클라이언트가 5xx를 본다. 정상 요청 중 가장 긴 것보다 조금 길게 잡는다. 배포 시각과 겹쳐 에러가 몰린다면 이 값과 애플리케이션의 종료 처리를 함께 확인한다. 프로세스는 draining이 끝날 때까지 요청을 계속 처리해야 한다.
<!-- /more -->

## 7. 사례

가상의 사례로, 어느 온라인 상점에서 평일 오전 9시 무렵 몇 초 동안 에러가 난다.

1. CloudWatch에서 `HTTPCode_ELB_5XX_Count`는 오르는데 `HTTPCode_Target_5XX_Count`는 평평하다. 에러를 만드는 쪽은 로드 밸런서다.
2. `UnHealthyHostCount`는 0이지만 에러 직전에 `TargetResponseTime`이 치솟는다.
3. 그 시간대의 액세스 로그에서 실패한 줄은 모두 `elb_status_code` 504, `target_status_code` `-`이고 URL이 매출 보고서 하나다.
4. 아침 배치가 데이터베이스에 부하를 주면 보고서가 60초 유휴 제한 시간을 넘긴다.

<!-- more -->
요청 하나하나가 느리므로 인스턴스를 늘려도 소용없다. 해결은 애플리케이션 쪽이다(쿼리를 빠르게 하거나 보고서를 비동기로 만든다). 유휴 제한 시간을 늘리는 것은 임시방편이다. 순서를 눈여겨보자. 지표가 시간과 방향을 좁히고, 로그가 문제의 요청을 지목했다.
<!-- /more -->

## 8. 걸어 둘 알람

`HealthyHostCount`(남은 용량), `TargetResponseTime`(지연), 두 가지 5XX 지표를 함께 본다. fail open 때문에 사용자가 응답을 받는 동안에는 비정상 대상 알람이 유일한 신호일 수 있다.

<!-- more -->
```bash
# 비정상 대상이 계속 남아 있으면 알람
aws cloudwatch put-metric-alarm \
  --alarm-name "web-unhealthy-hosts" \
  --namespace AWS/ApplicationELB \
  --metric-name UnHealthyHostCount \
  --dimensions Name=TargetGroup,Value=targetgroup/web/0123456789abcdef \
               Name=LoadBalancer,Value=app/web-alb/abcdef0123456789 \
  --statistic Maximum \
  --period 60 \
  --evaluation-periods 3 \
  --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold \
  --alarm-actions "arn:aws:sns:ap-northeast-2:123456789012:ops-alert"
```
<!-- /more -->

## 9. 진단 순서

1. **누가 만든 에러인가?** ELB 지표인지 대상 지표인지 본다.
2. **대상은 어떤 상태인가?** `describe-target-health`와 사유 코드를 본다.
3. **어떤 요청이 실패했는가?** 액세스 로그에서 대상, 상태 코드, 처리 시간을 본다.
4. **왜인가?** 애플리케이션 로그, 보안 그룹, NACL, keep-alive, 제한 시간을 확인한다.

## 📝 연습 문제

**문제 1.** ALB 뒤의 대상들이 `Target.ResponseCodeMismatch` 사유로 `unhealthy`다. 사용자 에러 신고는 없다. 상태 확인 경로는 `/`인데, 애플리케이션이 이제 이 경로를 302로 로그인 페이지에 리디렉션한다. 어떻게 해야 하는가?

A) 로드 밸런서 서브넷의 네트워크 ACL에서 모든 출발지에 상태 확인 포트를 연다
B) 로그인 없이 200인 경로를 지정하거나 성공 코드에 302를 넣는다
C) 상태 확인 제한 시간을 5초에서 120초로 늘린다
D) 대상 그룹의 교차 영역 로드 밸런싱을 켠다

**정답: B**
해설: 사유 코드는 대상이 성공 코드 밖의 값으로 응답했다는 뜻이다. 인증 없는 전용 경로를 두는 것이 가장 깔끔하고, 성공 코드를 넓혀도 된다. A와 C는 연결성과 지연 문제에 대한 대응이며, 그런 문제라면 `Target.Timeout`으로 나타난다. D는 상태 확인 결과를 바꾸지 않는다. 사용자 에러가 없는 것은 비정상 대상만 있는 그룹이 fail open 되기 때문이다.

---

**문제 2.** ALB 뒤의 Auto Scaling 그룹에 웹 프로세스가 죽은 인스턴스가 계속 남아 있다. 대상 그룹은 unhealthy로 표시하지만 교체되지 않는다. 해결책은?

A) 대상 그룹 상태 확인의 비정상 임계값과 간격을 낮춘다
B) 시작 템플릿에서 EC2 세부 모니터링을 켠다
C) 인스턴스 종료에 수명 주기 후크를 추가한다
D) Auto Scaling 그룹의 ELB 상태 확인을 켠다

**정답: D**
해설: 그룹은 기본적으로 EC2 상태 검사와 예정된 이벤트만 보는데, 애플리케이션만 죽으면 이 검사는 정상이다. ELB 상태 확인을 켜면 그룹이 해당 인스턴스를 교체한다. A는 표시되는 속도만 바꾼다. B는 지표 주기에 관한 설정이다. C는 종료 과정에서 작업을 실행할 뿐 종료를 일으키지 않는다.

---

**문제 3.** 사용자에게 간헐적으로 502가 나타난다. 대상은 정상이고 `HTTPCode_Target_5XX_Count`는 0이다. 웹 서버의 keep-alive 제한 시간은 5초, ALB 유휴 제한 시간은 60초다. 가장 알맞은 해결책은?

A) 웹 서버의 keep-alive 제한 시간을 ALB 유휴 제한 시간보다 길게 늘린다
B) 로드 밸런서가 503을 그만 내도록 대상을 더 등록한다
C) ALB 유휴 제한 시간을 300초로 늘린다
D) 상태 확인 간격을 5초로 줄인다

**정답: A**
해설: ALB가 재사용하려는 유휴 연결을 서버가 먼저 닫아서, 그 연결로 보낸 요청이 502로 실패한다. 서버가 로드 밸런서보다 오래 연결을 유지해야 한다. C는 불일치를 더 키운다. B와 D는 연결 재사용 문제를 다루지 않는다.

---

**문제 4.** 운영자가 기본 암호화가 SSE-KMS인 버킷으로 ALB 액세스 로그를 켜려 했더니 액세스 거부 오류가 났다. 버킷 정책은 `logdelivery.elasticloadbalancing.amazonaws.com`에 쓰기 권한을 주고 있다. 원인은?

A) 버킷은 로드 밸런서와 다른 리전에 있어야 한다
B) 액세스 로그는 버킷의 S3 버전 관리가 필요하다
C) ALB 액세스 로그의 버킷 암호화는 SSE-S3만 지원한다
D) 정책에 Auto Scaling 서비스 연결 역할을 지정해야 한다

**정답: C**
해설: ALB 액세스 로그에서 지원하는 서버 측 암호화는 SSE-S3뿐이다. 버킷은 로드 밸런서와 같은 리전에 있어야 하므로 A는 반대다. 버전 관리는 요구 사항이 아니며, Auto Scaling 역할은 로그 전달과 관계가 없다.

---

**문제 5.** ALB 요청이 503을 반환한다. 팀은 최근에 Auto Scaling 그룹을 교체했다. 가장 먼저 확인할 것은?

A) 애플리케이션 응답이 유휴 제한 시간보다 오래 걸리는지
B) 클라이언트가 `X-Forwarded-For`에 30개가 넘는 주소를 보내는지
C) 상태 확인 성공 코드가 200인지
D) 리스너 규칙이 쓰는 대상 그룹에 대상이 등록되어 있는지

**정답: D**
해설: 대상 그룹에 등록된 대상이 없거나 모두 `unused`이면 ALB가 503을 반환한다. 새 Auto Scaling 그룹을 대상 그룹에 연결하지 않은 것이 전형적인 원인이다. A라면 504, B라면 463이 나온다. C는 대상이 비정상이 되는 원인이지만 그 경우 503이 아니라 fail open이 된다.

---

**문제 6.** 일부 요청이 매우 느리다. 지연이 애플리케이션에 있는지 보여 주는 ALB 액세스 로그 정보는?

A) 해당 요청의 `target_processing_time`을 대상별로 묶어 본다
B) 해당 요청의 `chosen_cert_arn`을 도메인별로 묶어 본다
C) 해당 요청의 `matched_rule_priority`를 규칙별로 묶어 본다
D) 해당 요청의 `received_bytes`를 클라이언트별로 묶어 본다

**정답: A**
해설: `target_processing_time`은 대상에 요청을 보낸 뒤 응답 헤더가 오기 시작할 때까지의 시간이라 사실상 애플리케이션 시간이며, 대상별로 묶으면 느린 인스턴스 하나가 드러난다. 인증서, 규칙 우선순위, 요청 크기는 참고 정보일 뿐 지연을 측정하지 않는다.
