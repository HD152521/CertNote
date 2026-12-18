<!-- layout: steps -->
# Day 1 - 호스트 OS 최소화, IAM, 네트워크 노출

오늘은 노드에서 필요 없는 서비스·포트·계정을 걷어 내고, Pod가 호스트로 뚫는 구멍을 찾는다.

## 1. 호스트가 중요한 이유

컨테이너는 호스트 커널을 공유한다. 노드에 남은 서비스, 패키지, setuid 도구 하나하나가 컨테이너를 벗어난 공격자의 재료가 된다. 최소 운영체제 이미지를 쓰고 패치를 유지한다.

## 2. 서비스와 패키지

```bash
systemctl list-units --type=service --state=running
systemctl status NAME
sudo systemctl disable --now NAME
sudo systemctl mask NAME
apt list --installed | grep NAME
sudo apt-get purge -y NAME
```

- `disable --now`는 서비스를 멈추고 부팅 시 시작을 막는다. `mask`는 수동 시작과 의존성에 의한 시작까지 막는다.
- 강화 작업 중에 `kubelet`이나 컨테이너 런타임을 끄지 않는다.

```check
q: disable --now와 mask의 차이는?
+ mask는 수동·의존성 시작까지 막는다
- -mask는 패키지를 지운다
- -둘은 같다
why: disable은 부팅 시 시작만 막습니다.
```

## 3. 리스닝 포트

```bash
sudo ss -tulpn
sudo lsof -i :8080
ps -fp PID
```

포트에서 프로세스, 유닛, 패키지 순으로 좁힌다. `ss`가 PID를 보여주고, `systemctl status PID`가 소속 유닛을 알려주며, `dpkg -S /path/to/binary`가 패키지를 알려준다.

```demo
port-trace-cks
```

## 4. 커널 모듈

```bash
lsmod
sudo modprobe -r sctp
echo "blacklist sctp" | sudo tee /etc/modprobe.d/blacklist-sctp.conf
echo "install sctp /bin/false" | sudo tee -a /etc/modprobe.d/blacklist-sctp.conf
```

- `blacklist`는 별칭을 통한 자동 로드를 막고, `install` 줄은 modprobe를 통한 명시적 로드까지 무력화한다.
- 모듈을 제거하기 전에 필요한 워크로드가 없는지 확인한다.

## 5. 사용자, 그룹, SSH

```bash
getent passwd | grep -v nologin
getent group sudo docker
sudo usermod -L olduser
sudo usermod -s /usr/sbin/nologin olduser
sudo gpasswd -d devuser docker
```

- 컨테이너 런타임 소켓을 쓸 수 있는 그룹의 구성원은 사실상 노드의 root다.
- 키 인증이 준비되면 `/etc/ssh/sshd_config`에 `PermitRootLogin no`, `PasswordAuthentication no`를 설정하고 SSH 서비스를 다시 읽는다.
- `/etc/sudoers.d/`의 파일을 점검하고 수정은 `visudo`로 한다.

```check
q: 런타임 소켓 그룹의 사용자는 사실상?
+ 노드의 root
- -읽기 전용 사용자
- -Pod 관리자만
why: 컨테이너를 마음대로 띄울 수 있습니다.
```

## 6. 노드의 IAM

- 노드에 붙은 클라우드 역할은 메타데이터 서비스에 닿는 모든 것이 쓸 수 있다. kubelet과 클라우드 연동에 필요한 것만 준다.
- 애플리케이션에는 노드 역할을 넓히지 말고 공급자의 워크로드 신원 기능으로 전용 신원을 준다.
- Pod의 메타데이터 주소 접근은 egress NetworkPolicy로 막는다(1주차 Day 1).

## 7. 네트워크 노출 줄이기

| 포트 | 구성 요소 | 접근해야 하는 대상 |
|---|---|---|
| 6443 | kube-apiserver | 노드, 운영자, 자동화 |
| 2379-2380 | etcd | 컨트롤 플레인만 |
| 10250 | kubelet API | 컨트롤 플레인 |
| 10257 | kube-controller-manager | 로컬 또는 컨트롤 플레인 |
| 10259 | kube-scheduler | 로컬 또는 컨트롤 플레인 |
| 10256 | kube-proxy 상태 확인 | 필요한 로드 밸런서 |
| 30000-32767 | NodePort Service | 의도한 클라이언트만 |

```bash
sudo ufw allow from 10.0.0.0/24 to any port 22 proto tcp
sudo ufw deny 8080/tcp
sudo ufw status numbered
```

- 기본 거부 방화벽을 켜기 **전에** SSH를 허용하지 않으면 스스로 잠긴다.
- 컨테이너 네트워킹은 자체 패킷 필터 규칙을 추가한다. 규칙 목록을 믿지 말고 다른 머신에서 시험한다.
- ClusterIP Service를 우선하고 NodePort나 LoadBalancer는 필요할 때만 쓴다.

```demo
node-port-map-cks
```

```check
q: 기본 거부 방화벽을 켜기 전에 할 일은?
+ SSH 허용
- -etcd 중지
- -kubelet 삭제
why: 안 하면 스스로 잠깁니다.
```

## 8. Pod에서 호스트로 열리는 구멍

`hostNetwork`, `hostPID`, `hostIPC`, `privileged`, `hostPath` 볼륨은 모두 컨테이너에 노드를 열어 준다. 사용 중인 곳을 찾는다.

```bash
kubectl get pods -A -o json | grep -nE '"(hostNetwork|hostPID|privileged)": true'
```

앞으로의 생성은 Pod Security Admission(Day 3)이 막는다.

## 9. 노드 점검 순서

빠뜨리지 않도록 매번 같은 목록을 따른다.

1. `sudo ss -tulpn` 결과의 리스너를 노드 역할과 하나씩 대조한다.
2. `systemctl list-units --type=service --state=running`에서 아무도 요청하지 않은 서비스를 찾는다.
3. `getent passwd`, `getent group sudo docker`로 계정과 특권 구성원을 본다.
4. `lsmod`에서 워크로드가 쓰지 않는 모듈을 찾는다.
5. `find / -xdev -perm -4000 -type f`로 setuid 프로그램을 나열한다.

| 발견한 것 | 일반적인 조치 |
|---|---|
| 워커의 웹 서버나 파일 서버 | 중지, 비활성화, purge |
| 셸이 있는 알 수 없는 계정 | 잠그고 `nologin` 설정, 키 확인 |
| 런타임 소켓 그룹의 불필요한 사용자 | 제거 |
| 로컬에서만 쓰는데 모든 주소에서 듣는 리스너 | `127.0.0.1`에 바인딩 |

- 변경할 때마다 `ss`를 다시 확인한다. 다른 유닛이나 socket 유닛이 서비스를 다시 띄울 수 있다.
- socket 유닛(`NAME.socket`)은 서비스와 함께 비활성화해야 할 수 있다.
- 운영 중인 노드는 한 번에 하나씩 바꿔야 무엇이 깨졌는지 알 수 있다.

## 정리와 직접 해보기

- System Hardening(10%)은 노드에 필요 없는 패키지, 서비스, 커널 모듈, 계정, 열린 포트를 없애는 영역이다.
- 리스닝 소켓은 `ss -tulpn`, 실행 중인 서비스는 `systemctl`로 찾아 쓰지 않는 것을 끈다.
- 최소 권한은 Linux 사용자, 그룹, sudo 규칙, 노드에 붙은 클라우드 IAM 역할에 모두 적용한다.
- 필요한 Kubernetes 포트만, 필요한 네트워크에서만 접근할 수 있어야 한다.

<!-- more -->
### 실습 과제

시험 중 참고 가능한 문서: kubernetes.io/docs의 "Ports and Protocols". Linux 명령 도움말은 터미널의 man 페이지를 쓴다.

### 과제 1. 불필요한 리스너 제거

`node01`에서 열려 있으면 안 되는 프로세스가 TCP 8080을 듣고 있다.

**풀이**

```bash
ssh node01
sudo ss -tlpn | grep 8080        # PID 확인
systemctl status PID             # 유닛 찾기
sudo systemctl disable --now UNIT
```

과제가 제거를 요구하면 패키지도 purge 한다.

**검증**

```bash
sudo ss -tlpn | grep 8080 || echo "closed"
systemctl is-enabled UNIT
```

### 과제 2. root 수준 접근 제거

사용자 `dev`는 컨테이너 런타임을 제어하면 안 되고, 옛 계정 `intern`은 로그인하면 안 된다.

**풀이**

```bash
sudo gpasswd -d dev docker
sudo usermod -L -s /usr/sbin/nologin intern
```

**검증**

```bash
id dev
getent passwd intern
sudo passwd -S intern
```

`passwd -S`에서 잠긴 비밀번호는 `L`로 표시된다. 비밀번호 잠금은 SSH 키를 없애지 않으므로 `authorized_keys`도 확인한다.

### 과제 3. 커널 모듈 차단

**풀이**: 위 `sctp` 두 줄을 `/etc/modprobe.d/`의 파일에 넣고 `sudo modprobe -r sctp`를 실행한다.

**검증**: `lsmod | grep sctp`에 출력이 없고 `sudo modprobe sctp`가 실패한다.

### 과제 4. SSH 접근 강화

`node01`에서 root 로그인과 비밀번호 인증을 끈다.

**풀이**

```bash
sudo cp /etc/ssh/sshd_config /root/sshd_config.bak
sudo vi /etc/ssh/sshd_config     # PermitRootLogin no, PasswordAuthentication no
sudo sshd -t                     # 문법 검사
sudo systemctl reload ssh        # 배포판에 따라 유닛 이름이 sshd
```

**검증**

```bash
sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication'
```

`sshd -T`는 실제 적용되는 값을 출력하므로 `/etc/ssh/sshd_config.d/`의 덮어쓰기도 드러난다. 새 로그인이 되는 것을 확인할 때까지 현재 세션을 유지한다.

내일은 AppArmor와 seccomp를 다룬다.

### 📖 용어

- **공격 표면** : 공격자가 시도해 볼 수 있는 모든 지점.
- **Footprint** : 호스트에 있는 소프트웨어와 서비스의 총량.
- **커널 모듈** : 실행 중인 커널에 올리는 코드.
- **리스너** : 포트에서 연결을 기다리는 프로세스.
- **IAM** : 신원과 권한을 관리하는 체계.
- **워크로드 신원** : 노드가 아니라 애플리케이션에 부여하는 클라우드 신원.
- **호스트 방화벽** : 노드 자체에 설정하는 패킷 필터.
- **Mask** : 유닛이 시작되지 못하게 하는 systemd 설정.
<!-- /more -->

## 📝 연습 문제

**문제 1.** 리스닝 중인 TCP·UDP 소켓과 소유 프로세스를 보여주는 명령은?

A) `lsmod`  
B) `systemctl list-unit-files`  
C) `ss -tulpn`  
D) `apt list --installed`  

**정답: C**  
해설: `ss -tulpn`은 TCP와 UDP 리스너를 프로세스 정보와 함께 보여준다. 나머지는 모듈, 유닛, 패키지 목록이다.

---

**문제 2.** 쓰지 않는 서비스가 부팅 때나 의존성으로도 시작되지 않게 하려면?

A) `systemctl disable --now NAME` 후 `systemctl mask NAME`  
B) 멈춘 서비스는 재부팅 뒤에도 멈춰 있으므로 `systemctl stop NAME`만 실행  
C) 서비스의 주 프로세스에 `kill -9`  
D) 로그 파일을 지운 뒤 `systemctl reload NAME`  

**정답: A**  
해설: 중지와 비활성화로 부팅 대상에서 빼고, mask로 수동 시작과 의존성 시작까지 막는다.

---

**문제 3.** `docker` 그룹 구성원이 보안상 문제인 이유는?

A) 그 그룹은 API로 모든 Kubernetes Secret을 읽을 수 있게 한다  
B) 그 그룹은 사용자 kubeconfig의 RBAC 규칙을 덮어쓴다  
C) 그 그룹은 사용자가 노드 커널을 직접 바꾸게 한다  
D) 런타임 소켓에 접근하면 호스트를 root 수준으로 제어할 수 있다  

**정답: D**  
해설: 런타임을 제어하면 호스트 파일 시스템을 마운트한 특권 컨테이너를 띄울 수 있다. RBAC과는 별개인 노드 문제다.

---

**문제 4.** 컨트롤 플레인 구성 요소만 접근해야 하는 포트는?

A) 30000-32767  
B) 2379-2380  
C) 6443  
D) 22  

**정답: B**  
해설: etcd는 클러스터 상태 전체를 저장하므로 API 서버와 etcd 피어만 접근하면 된다. NodePort와 API 서버는 더 넓은 대상이 쓴다.

---

**문제 5.** 애플리케이션 하나에 클라우드 스토리지 API 접근을 주는 가장 좋은 방법은?

A) 그 권한만 가진 전용 워크로드 신원을 애플리케이션에 준다  
B) 모든 워커 노드의 IAM 역할에 스토리지 권한을 추가한다  
C) 관리자 액세스 키를 Pod의 환경 변수에 넣는다  
D) Pod가 메타데이터 서비스에서 노드 자격 증명을 읽게 한다  

**정답: A**  
해설: 애플리케이션별 신원은 필요한 워크로드에만 권한을 준다. 노드 역할을 넓히면 노드의 모든 것이 그 권한을 갖는다.
