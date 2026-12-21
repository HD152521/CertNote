<!-- layout: steps -->
# Day 5 - Week 6 종합 복습: 프로세스·초기화·예약을 한 장으로 꿰기

오늘은 6주차를 한 번에 정리한다. 프로세스 식별과 제어, 프로세스 생애, 시스템 초기화, 작업 예약을 다시 보고 실무 시나리오로 엮는다.

## 오늘의 큰 그림

- 이번 주를 한 문장으로: **리눅스의 동적 세계는 프로세스 하나(PID 1)에서 출발해 트리로 자라고, 시그널로 대화하며, 시간표(cron)에 따라 일한다.**
- 조회는 `ps aux`(사용률·맨몸) / `ps -ef`(PPID·하이픈), 제어는 시그널 **15 → 9** 순서. **9·19만 차단 불가**, nice 음수는 root 전용.
- 생애는 **fork(새 PID) → exec(PID 유지)**. **좀비 = 죽은 자식 + 안 거두는 부모(위험), 고아 = 산 자식 + 죽은 부모(1번 입양, 무해).**
- 초기화는 런레벨 ↔ target 대응이 전부 — **2·3·4 → multi-user**, **5 → graphical**, **0·6은 기본값 금지**. `start`(지금)와 `enable`(부팅마다)은 별개.
- 예약은 **"분시일월요" 5필드**(요일 0·7=일), 시스템 crontab은 사용자 필드가 붙어 6필드. **cron=반복, at/batch=1회**.

```demo
w6d5-map-linux-master-1
```

## 프로세스 식별과 제어 복습 (Day 1)

| 도구 | 용도 | 핵심 포인트 |
|------|------|-------------|
| `ps aux` | 전체 + 사용률 | 하이픈 없음, %CPU/%MEM |
| `ps -ef` | 전체 + PPID | 하이픈 있음, 부모 추적 |
| `top`/`htop` | 실시간 | top은 기본 탑재, htop은 설치 필요 |
| `pgrep`/`pstree` | 이름 검색/트리 | grep 자기참조 회피, 계층 시각화 |

- 시그널은 프로세스와 대화하는 유일한 수단이다. 번호를 외운다.

| 번호 | 이름 | 의미 | 차단 가능? |
|------|------|------|-----------|
| 1 | SIGHUP | 설정 재읽기(reload) | 가능 |
| 2 | SIGINT | Ctrl+C 인터럽트 | 가능 |
| 9 | SIGKILL | 강제 종료(즉시) | **불가** |
| 15 | SIGTERM | 정상 종료(kill 기본값) | 가능 |
| 19 | SIGSTOP | 정지 | **불가** |

- 우선순위는 **nice 값(-20~19, 기본 0)**으로 정한다. 낮을수록 우선, 음수는 root 전용, `nice`는 실행 시·`renice`는 실행 중.

> ⚠️ **함정 복습**: `ps aux`(맨몸)와 `ps -ef`(하이픈)를 섞지 말 것. 종료는 15(정상)→9(강제) 순서. 9(SIGKILL)와 19(SIGSTOP)만 차단 불가. nice 음수는 root만. `kill`은 PID로, `killall`/`pkill`은 이름으로.

## 프로세스 생애 복습 (Day 2)

- 새 프로세스는 **fork(복제) → exec(교체)**로 태어난다. fork는 새 PID의 자식을 만들고, exec는 PID를 유지한 채 프로그램만 바꾼다.
- 작업 제어는 `&`(백그라운드)·`Ctrl+Z`(정지)·`bg`·`fg`·`jobs`·`nohup`.
- 좀비와 고아는 정반대 개념이다.

| 구분 | 좀비(Zombie) | 고아(Orphan) |
|------|--------------|--------------|
| 자식 | 죽음(Z, defunct) | 살아 있음 |
| 부모 | 살았으나 wait 안 함 | 먼저 종료됨 |
| PPID | 원래 부모 | 1번으로 입양 |
| 위험성 | PID 점유(위험) | 무해 |
| 해결 | 부모 종료/재시작 | 1번이 자동 회수 |

> ⚠️ **함정 복습**: "좀비=죽은 자식+안 거두는 부모, 고아=산 자식+죽은 부모(1번 입양)". 좀비는 `kill -9`로 못 죽이고 부모를 처리해야 한다. `Ctrl+Z`는 정지(T)지 종료가 아니다. exec는 새 프로세스를 만들지 않는다(PID 유지).

```check
q: 부모가 먼저 종료돼 PPID 가 1번으로 바뀐 프로세스는?
- 좀비 프로세스
+ 고아 프로세스
- 데몬 프로세스
why: 고아는 산 자식 + 죽은 부모이고 1번에 입양되어 무해합니다. 좀비는 죽은 자식을 부모가 안 거둔 상태입니다.
```

## 시스템 초기화 복습 (Day 3)

- **런레벨 ↔ target 대응**이 핵심이다.

| 런레벨 | systemd target | 의미 |
|--------|----------------|------|
| 0 | poweroff.target | 종료 |
| 1 | rescue.target | 단일 사용자(복구) |
| 2·3·4 | multi-user.target | 텍스트 다중 사용자 |
| 5 | graphical.target | GUI |
| 6 | reboot.target | 재부팅 |

- `systemctl`의 **start/enable 구분**이 중요하다.

| 명령 | 의미 |
|------|------|
| `start`/`stop` | 지금 즉시 켜기/끄기 |
| `enable`/`disable` | 부팅 시 자동 시작 등록/해제 |
| `enable --now` | 등록 + 즉시 시작 |
| `status` | active(실행)·enabled(자동) 동시 확인 |

0·6은 기본 런레벨 금지. 2·3·4가 모두 multi-user.target. `start`(지금 한 번)와 `enable`(부팅 자동)은 별개. unit 파일 수정 후 `daemon-reload` 필수. `[Install] WantedBy=`가 enable 연결 대상. 로그는 `journalctl -u 서비스 -f`.

```check
q: 옛 런레벨 5(GUI)에 대응하는 systemd target 은?
- multi-user.target
- rescue.target
+ graphical.target
why: 런레벨 2·3·4 는 multi-user.target, 5 는 graphical.target, 1 은 rescue.target 입니다.
```

## 작업 예약 복습 (Day 4)

- crontab 5필드: **분(0-59) 시(0-23) 일(1-31) 월(1-12) 요일(0-7, 0·7=일)**.
- `*` `,` `-` `/` 기호로 패턴을 만들고, **일·요일 동시 지정은 OR**다.

| 도구 | 횟수 | 시점 | 데몬 |
|------|------|------|------|
| cron | 반복 | 정해진 주기 | crond |
| at | 1회 | 지정 시각 | atd |
| batch | 1회 | 부하 낮을 때 | atd |

| 위치 | 사용자 crontab | 시스템 crontab |
|------|----------------|----------------|
| 필드 | 5필드 + 명령 | 5필드 + **사용자** + 명령(6) |
| 관리 | `crontab -e/-l/-r` | `/etc/crontab`, `/etc/cron.d/` |

순서 "분시일월요". 요일 0·7=일요일. 사용자 crontab은 5필드, /etc/crontab은 6필드. cron=반복, at/batch=1회. allow > deny 우선. `crontab -r`은 전체 삭제 주의. at 목록은 `atq`, 삭제는 `atrm`.

## 자주 엮이는 시나리오 — 통합 사고

**시나리오 A — 폭주 프로세스 안전 종료**
```bash
ps aux --sort=-%cpu | head      # CPU 폭주 프로세스 식별
pgrep -l runaway                # 정확한 PID 확보
kill -15 1234                   # 먼저 정상 종료 시도
kill -9 1234                    # 안 되면 강제 종료
```
- Day 1(ps·pgrep·시그널 15→9) 통합.

**시나리오 B — 새 서비스 등록 + 자동 시작 + 로그 확인**
```bash
vi /etc/systemd/system/myapp.service   # unit 파일 작성
systemctl daemon-reload                # 변경 인식(필수)
systemctl enable --now myapp           # 등록 + 즉시 시작
systemctl status myapp                 # active/enabled 확인
journalctl -u myapp -f                 # 실시간 로그 추적
```
- Day 3(unit·daemon-reload·enable·journalctl) 통합.

**시나리오 C — 매일 새벽 백업 자동화**
```bash
crontab -e
# 0 3 * * * /usr/local/bin/backup.sh   # 매일 새벽 3시
crontab -l                             # 등록 확인
```
- 백업 스크립트가 무거우면 `nice`로 양보하거나 `batch`로 한가할 때 실행 — Day 1·2·4 통합.

실무 장애 대응의 표준 흐름이 정확히 이 순서다 — `ps`/`top`으로 범인을 찾고(Day 1), 시그널 15→9로 안전하게 멈추고(Day 1), `systemctl`로 서비스를 정상 재기동하며(Day 3), `journalctl`로 원인 로그를 확인하고(Day 3), 재발 방지를 위해 `cron`에 점검 작업을 건다(Day 4). 이번 주 내용은 시험을 넘어 실무 운영의 골격이다.

```demo
w6d5-incident-linux-master-1
```

<!-- more -->
### 용어

- **PID 1번** : 커널이 처음 띄우는 프로세스(init/systemd). 모든 프로세스의 조상이자 초기화의 주인공이며 고아를 입양한다.
- **시그널** : 프로세스에 보내는 번호 신호. 1 HUP(리로드) · 2 INT(Ctrl+C) · 9 KILL(강제) · 15 TERM(기본) · 19 STOP(정지).
- **차단 불가 시그널** : 9(SIGKILL)와 19(SIGSTOP). 프로세스가 가로채거나 무시할 수 없다.
- **nice 값** : CPU 양보 정도를 나타내는 -20~19 값. 낮을수록 우선순위가 높고 음수는 root만 준다.
- **fork / exec** : 자신을 복제해 새 PID의 자식을 만드는 것 / PID는 그대로 두고 실행 코드만 갈아끼우는 것.
- **좀비 / 고아** : 죽은 자식을 부모가 안 거둔 상태(Z, 위험) / 부모가 먼저 죽어 1번에 입양된 산 자식(무해).
- **런레벨 ↔ target** : SysV의 0~6 상태와 systemd의 상태 묶음 unit. 2·3·4는 multi-user, 5는 graphical로 합쳐진다.
- **start vs enable** : 지금 한 번 켜기 / 부팅할 때마다 자동으로 켜지게 등록하기. `enable --now`면 둘 다.
- **daemon-reload** : unit 파일을 고친 뒤 systemd가 디스크 내용을 다시 읽게 하는 명령. 빠뜨리면 옛 설정으로 돈다.
- **crontab 5필드** : 분-시-일-월-요일. "분시일월요"로 외우고, 요일은 0과 7이 모두 일요일이다.
- **at / batch** : 지정 시각에 1회 실행 / 시스템 부하가 낮아질 때 1회 실행. 둘 다 atd 데몬이 처리한다.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 모든 프로세스를 부모 프로세스(PPID) 컬럼과 함께 확인하기에 가장 적절한 명령은?

A) `ps aux`

B) `ps -ef`

C) `top`

D) `pgrep -l`

**정답: B**

해설: `ps -ef`는 UNIX 스타일로 PPID 컬럼을 포함해 부모-자식 관계 추적에 적합하다. A(`ps aux`)는 %CPU·%MEM 등 사용률 중심이라 PPID가 기본 표시되지 않고, C(`top`)는 실시간 모니터, D(`pgrep`)는 이름으로 PID만 찾는다. "ef는 하이픈·부모 추적, aux는 맨몸·사용률"로 구분한다.

---

**문제 2.** 다음 시그널 중 프로세스가 가로채거나 무시할 수 없어 반드시 동작하는 것끼리 묶은 것은?

A) SIGTERM(15)과 SIGINT(2)

B) SIGHUP(1)과 SIGTERM(15)

C) SIGKILL(9)과 SIGSTOP(19)

D) SIGINT(2)와 SIGHUP(1)

**정답: C**

해설: SIGKILL(9, 강제 종료)과 SIGSTOP(19, 정지)만이 프로세스가 차단·무시할 수 없는 두 시그널이다. A·B·D에 포함된 SIGTERM·SIGINT·SIGHUP은 모두 프로세스가 핸들러로 가로챌 수 있다. 그래서 곱게 안 죽는 프로세스의 최후 수단이 SIGKILL이다.

---

**문제 3.** `kill` 명령에 옵션 없이 PID만 지정했을 때 전송되는 기본 시그널과, 그 성격으로 옳은 것은?

A) 9번 SIGKILL — 즉시 강제 종료

B) 15번 SIGTERM — 정리 시간을 주는 정상 종료

C) 1번 SIGHUP — 설정 재읽기

D) 2번 SIGINT — 키보드 인터럽트

**정답: B**

해설: `kill PID`의 기본은 15번 SIGTERM으로, 프로세스에 자원 정리 시간을 주는 정상 종료 요청이다. 올바른 순서는 15를 먼저 보내고 안 되면 9(SIGKILL)를 쓰는 것이다. A(9)는 강제 종료, C(1)는 reload, D(2)는 Ctrl+C로 기본값이 아니다.

---

**문제 4.** nice 값에 대한 설명으로 옳은 것은?

A) 범위는 -20~19이고, 값이 낮을수록 우선순위가 높으며, 음수 설정은 root만 가능하다

B) 범위는 0~39이고, 값이 클수록 우선순위가 높다

C) 일반 사용자도 자기 프로세스의 nice를 음수로 낮춰 우선순위를 올릴 수 있다

D) `nice`는 실행 중인 프로세스에, `renice`는 새로 실행할 명령에 적용한다

**정답: A**

해설: nice는 -20(최고 우선)~19(최저), 기본 0이며 값이 낮을수록 CPU를 더 받고, 음수(우선순위 상승)는 root만 설정한다. B는 범위가 틀렸고, C는 일반 사용자가 양보(증가)만 가능하므로 틀렸다. D는 `nice`(실행 시)와 `renice`(실행 중)의 역할을 뒤바꿨다.

---

**문제 5.** 좀비(zombie) 프로세스와 고아(orphan) 프로세스의 차이로 옳은 것은?

A) 좀비는 부모가 먼저 죽은 산 자식, 고아는 죽은 자식이다

B) 좀비는 죽은 자식을 부모가 회수하지 않은 것(위험), 고아는 부모가 먼저 죽어 1번에 입양된 산 자식(무해)이다

C) 둘 다 메모리를 과다하게 점유해 시스템을 마비시킨다

D) 좀비와 고아 모두 `kill -9`로 즉시 제거된다

**정답: B**

해설: 좀비는 종료된 자식을 부모가 wait()로 회수하지 않아 Z 상태로 남은 것(PID 점유, 위험)이고, 고아는 부모가 먼저 종료되어 살아 있는 자식이 PID 1번에 입양된 것(무해)이다. A는 둘을 뒤바꿨고, C·D는 사실이 아니다. 좀비는 부모를 종료/재시작해야 정리된다.

---

**문제 6.** 포그라운드 작업 중 `Ctrl+Z`를 입력했을 때의 결과로 옳은 것은?

A) 작업이 SIGINT로 즉시 종료된다

B) 작업이 일시 정지(Stopped)되며 `bg`/`fg`로 되살릴 수 있다

C) 작업이 즉시 백그라운드에서 계속 실행된다

D) 작업이 nohup 처리되어 로그아웃 후에도 살아남는다

**정답: B**

해설: `Ctrl+Z`는 SIGTSTP를 보내 작업을 일시 정지(T 상태)시키며, `jobs`로 확인하고 `bg`(백그라운드 재개)/`fg`(포그라운드 복귀)로 되살린다. A는 `Ctrl+C`(SIGINT)의 동작이다. C처럼 계속 실행하려면 정지 후 `bg`가 추가로 필요하고, D는 `nohup`을 별도로 써야 한다.

---

**문제 7.** systemd 환경에서 옛 런레벨 3(텍스트 다중 사용자)에 대응하는 target은?

A) graphical.target

B) rescue.target

C) multi-user.target

D) poweroff.target

**정답: C**

해설: 런레벨 2·3·4는 모두 multi-user.target(텍스트 다중 사용자)에 대응한다. A(graphical.target)는 런레벨 5(GUI), B(rescue.target)는 런레벨 1(복구), D(poweroff.target)는 런레벨 0(종료)이다. 런레벨↔target 대응은 단골 출제 항목이다.

---

**문제 8.** `systemctl enable sshd`만 실행하고 `start`는 하지 않았을 때의 결과로 옳은 것은?

A) 지금 즉시 sshd가 시작되지만 다음 부팅에는 꺼진다

B) 다음 부팅부터 자동 시작되도록 등록되지만 지금 당장 실행되지는 않는다

C) sshd가 완전히 삭제된다

D) sshd의 unit 파일이 다시 로드된다

**정답: B**

해설: `enable`은 부팅 시 자동 시작되도록 등록할 뿐, 지금 즉시 켜지는 않는다(지금 켜려면 `start` 또는 `enable --now`). A는 enable과 start의 효과를 뒤바꿨고, C·D는 enable의 동작이 아니다. "start=지금 한 번, enable=부팅마다 자동"을 구분한다.

---

**문제 9.** systemd unit 파일을 새로 작성하거나 수정한 직후 반드시 실행해야 하는 명령은?

A) `systemctl daemon-reload`

B) `systemctl enable`

C) `journalctl -f`

D) `runlevel`

**정답: A**

해설: systemd는 unit 파일을 메모리에 캐시하므로, 파일을 수정한 뒤 `systemctl daemon-reload`로 다시 읽혀야 변경이 반영된다. B는 자동 시작 등록, C는 로그 추적, D는 런레벨 확인으로 변경 반영과 무관하다. "수정→daemon-reload→restart" 순서를 한 세트로 외운다.

---

**문제 10.** crontab 항목 `0 9 * * 1-5 /work.sh`가 실행되는 시점으로 옳은 것은?

A) 매월 1일부터 5일까지 오전 9시

B) 평일(월~금) 오전 9시 정각

C) 매주 일요일부터 목요일까지 오전 9시

D) 매일 오전 9시부터 오후 5시까지

**정답: B**

해설: 필드는 분(0)-시(9)-일(*)-월(*)-요일(1-5)이고, 요일 1-5는 월~금(평일)이므로 "평일 오전 9시 정각"이다. A는 요일 필드를 일 필드로 오인했고, C는 요일 매핑(0=일,1=월…5=금)을 잘못 셌으며, D는 시 필드를 범위로 오해했다.

---

**문제 11.** 사용자 crontab과 시스템 crontab(`/etc/crontab`)의 형식 차이로 옳은 것은?

A) 시스템 crontab에는 시간 필드가 없다

B) 시스템 crontab에는 실행 사용자 필드가 추가되어 총 6필드가 된다

C) 사용자 crontab은 요일 필드를 지원하지 않는다

D) 두 형식은 완전히 동일하다

**정답: B**

해설: 시스템 crontab(`/etc/crontab`, `/etc/cron.d/*`)은 5개 시간 필드 뒤에 "실행 사용자" 필드가 더 붙어 6필드다. 사용자 crontab은 등록자 권한으로 실행되어 사용자 필드가 없는 5필드다. A·C는 사실이 아니고, D는 사용자 필드 차이를 무시한 오답이다.

---

**문제 12.** cron, at, batch에 대한 설명으로 옳은 것은?

A) cron은 1회성, at은 반복, batch는 정해진 시각에 실행한다

B) cron은 반복 실행, at은 지정한 시각에 1회, batch는 시스템 부하가 낮을 때 1회 실행한다

C) at과 batch는 crond 데몬이, cron은 atd 데몬이 처리한다

D) batch는 사용자가 지정한 정확한 시각에 한 번 실행한다

**정답: B**

해설: cron은 정해진 주기로 반복, at은 지정 시각에 한 번, batch는 시각 대신 시스템 부하(load average)가 낮아질 때 한 번 실행한다. A는 cron과 at의 성격을 뒤바꿨고, C는 데몬 대응이 반대(cron→crond, at/batch→atd)이며, D는 batch가 시각이 아닌 부하 기준임을 무시한 오답이다.

---
