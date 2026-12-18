<!-- layout: steps -->
# Day 1 - Falco와 행위 기반 탐지

오늘은 시스템 콜을 보고 수상한 행위를 알리는 Falco의 구조와, 규칙을 바꾸는 법을 본다.

## 1. Falco 동작 방식

```text
kernel syscalls -> driver (modern eBPF or kernel module) -> rule engine -> stdout, file, JSON
                              + container / Kubernetes metadata
```

- Falco는 탐지하고 알릴 뿐, 스스로 차단하거나 종료하지 않는다.
- 노드의 systemd 서비스나 DaemonSet(보통 Helm 설치)으로 실행한다.

| 항목 | 위치 또는 명령 |
|---|---|
| 주 설정 | `/etc/falco/falco.yaml`(및 `/etc/falco/config.d`) |
| 기본 규칙 | `/etc/falco/falco_rules.yaml` |
| 사용자 재정의 | `/etc/falco/falco_rules.local.yaml`, `/etc/falco/rules.d/` |
| 서비스 | `falco-modern-bpf.service` 또는 `falco-kmod.service`(별칭 `falco`) |
| 로그 | `journalctl -u falco-modern-bpf -f`(DaemonSet이면 `kubectl logs`) |

`falco.yaml`의 `rules_files`는 로드 순서를 나열하며, 뒤의 항목이 앞을 재정의할 수 있다. `watch_config_files`가 기본으로 켜져 있어 변경하면 다시 읽는다.

```demo
falco-flow-cks
```

```check
q: Falco가 스스로 하는 일은?
- -컨테이너 종료
+ 탐지와 알림
- -네트워크 차단
why: 조치는 운영자가 합니다.
```

## 2. 규칙의 구조

```yaml
- list: admin_tools
  items: [nc, nmap]

- macro: in_container
  condition: container.id != host

- rule: Network tool in container
  desc: A network scanning tool started inside a container
  condition: evt.type in (execve, execveat) and in_container and proc.name in (admin_tools)
  output: "Network tool (time=%evt.time container_id=%container.id pod=%k8s.pod.name user=%user.name cmd=%proc.cmdline)"
  priority: WARNING
  tags: [container, network]
```

- 규칙 필수 키: `rule`, `desc`, `condition`, `output`, `priority`.
- **macro**는 재사용하는 조건 조각, **list**는 재사용하는 값 모음이다.
- 우선순위: `EMERGENCY`, `ALERT`, `CRITICAL`, `ERROR`, `WARNING`, `NOTICE`, `INFORMATIONAL`, `DEBUG`.
- list는 그것을 쓰는 macro나 list보다 먼저 정의한다.

### 기존 규칙 바꾸기

바꿀 키만 적고 `override`로 방식을 지정한다. 예전 `append: true` 키는 사용 중단(deprecated)되었다.

```yaml
# /etc/falco/falco_rules.local.yaml
- rule: Terminal shell in container
  output: "Shell (time=%evt.time container_id=%container.id user=%user.name)"
  priority: CRITICAL
  override:
    output: replace
    priority: replace
```

```yaml
- list: shell_binaries
  items: [fish]
  override:
    items: append
```

```demo
falco-parts-cks
```

```check
q: 기존 규칙의 일부 키만 바꾸려면?
- -append: true
+ override로 방식 지정
- -기본 파일 직접 수정
why: append 키는 사용 중단되었습니다.
```

## 3. 자주 쓰는 필드

| 필드 | 의미 |
|---|---|
| `evt.time` | 이벤트 시각 |
| `evt.type` | 시스템 콜 이름 |
| `proc.name`, `proc.cmdline`, `proc.pname` | 프로세스, 명령줄, 부모 |
| `user.name`, `user.uid` | 사용자 |
| `fd.name` | 파일 또는 연결 이름 |
| `container.id`, `container.name`, `container.image.repository` | 컨테이너 |
| `k8s.pod.name`, `k8s.ns.name` | Pod와 네임스페이스 |

전체 필드는 `falco --list`로 본다.

## 4. 직접 실행하기

```bash
falco -V /etc/falco/falco_rules.local.yaml      # 규칙 파일 검증
falco -l "Terminal shell in container"          # 규칙 하나 설명
falco -M 30 -r /opt/rules/detect.yaml           # 그 파일만으로 30초 실행
falco -M 30 > /opt/course/alerts.log            # 30초 동안 수집
```

`-r`은 설정된 규칙 파일을 대체하므로 규칙이 의존하는 macro도 포함해야 한다. `-M`은 지정한 초가 지나면 Falco를 멈춘다.

## 5. 경보에서 Pod 찾기

```bash
crictl ps --id CONTAINER_ID
crictl inspect CONTAINER_ID | grep -E 'io.kubernetes.pod.(name|namespace)'
kubectl -n NAMESPACE get pod POD -o wide
```

경보는 Pod가 실행 중인 노드에서 발생하므로 먼저 해당 노드에 SSH로 접속한다.

```demo
alert-to-pod-cks
```

## 6. 출력 형식과 채널

경보를 어디에 어떻게 기록할지 묻는 과제는 `falco.yaml`에서 설정한다.

```yaml
json_output: true
stdout_output:
  enabled: true
file_output:
  enabled: true
  keep_alive: false
  filename: /var/log/falco.log
```

- `json_output`과 `file_output`은 기본적으로 꺼져 있다.
- `time,container-id,user` 같은 요구 형식은 규칙의 `output` 문자열에 과제에 나온 구분자 그대로 적는다.
- `falco.yaml`의 `priority`는 로드할 최소 수준이다. 기본값 `debug`는 전부 로드한다.
- 편집한 뒤에는 서비스 상태를 확인한다. 규칙 파일의 YAML 오류는 Falco가 규칙을 읽지 못하게 한다.

## 7. 경보 분류 순서

1. 규칙 이름과 우선순위를 적는다.
2. 컨테이너 ID를 찾고 `crictl`로 Pod와 네임스페이스를 알아낸다.
3. `kubectl get pod POD -o jsonpath='{.metadata.ownerReferences[0].kind}'`로 소유자를 확인한다.
4. 과제대로 소유자에 조치한다. 예를 들어 Deployment를 0으로 줄인다.

```check
q: 경보의 Pod를 지웠는데 다시 생긴다면?
+ 소유자(Deployment 등)를 조치한다
- -Falco를 끈다
- -노드를 재부팅한다
why: 컨트롤러가 다시 만듭니다.
```

## 정리와 직접 해보기

- 스캔은 배포 전에 알려진 약점을 찾고, **Falco**는 **실행 중의 행위**를 감시한다.
- Falco는 커널 이벤트(시스템 콜)를 읽어 조건, 출력 문구, 우선순위로 이뤄진 **규칙**과 비교한다.
- 변경 사항은 기본 규칙 파일이 아니라 `falco_rules.local.yaml`이나 `rules.d`에 둔다.
- 대표 과제: 경보 **출력 형식** 변경, 규칙 작성, 경보를 **Pod**로 역추적.

<!-- more -->
### 실습 과제

허용 문서: falco.org/docs(rules, supported fields).

**과제 1.** 30초 동안 컨테이너에서 생성된 프로세스의 시각, 컨테이너 ID, 컨테이너 이름, 사용자 이름을 `/opt/course/1/falco.log`에 수집하라.

**풀이**

```bash
cat > /opt/course/1/spawn.yaml <<'EOF'
- rule: Spawned process in container
  desc: Record new processes
  condition: evt.type in (execve, execveat) and container.id != host
  output: "%evt.time,%container.id,%container.name,%user.name"
  priority: NOTICE
EOF
falco -M 30 -r /opt/course/1/spawn.yaml > /opt/course/1/falco.log
```

**확인**

```bash
falco -V /opt/course/1/spawn.yaml
grep Notice /opt/course/1/falco.log | head
```

**과제 2.** 어떤 Pod가 `/dev/mem`을 계속 연다. 탐지한 뒤 해당 Deployment를 0으로 줄여라.

**풀이**

```yaml
- rule: Access to dev mem
  desc: A container opened /dev/mem
  condition: evt.type in (open, openat, openat2) and fd.name=/dev/mem and container.id != host
  output: "dev mem opened (container_id=%container.id pod=%k8s.pod.name ns=%k8s.ns.name proc=%proc.cmdline)"
  priority: WARNING
```

```bash
falco -M 60 -r /opt/course/1/devmem.yaml
kubectl -n NAMESPACE scale deploy NAME --replicas=0
```

**확인**

```bash
kubectl -n NAMESPACE get deploy NAME
```

**과제 3.** 기존 "Terminal shell in container" 규칙이 우선순위 `CRITICAL`로, Pod 이름을 포함해 보고하게 바꿔라.

**풀이:** `falco_rules.local.yaml`에 `output: replace`, `priority: replace`의 `override` 블록을 추가하고 필요하면 서비스를 재시작한다.

**확인**

```bash
falco -V /etc/falco/falco_rules.yaml -V /etc/falco/falco_rules.local.yaml
systemctl restart falco
kubectl exec -it POD -- sh -c 'true'
journalctl -u 'falco*' --since "1 min ago"
```

기본 규칙은 터미널이 있는 셸을 기대하므로 `kubectl exec -it`로 실행한다.

내일은 침해를 단계별로 추적하고 컨테이너를 잠근다.

### 📖 용어

- **런타임 보안** : 워크로드가 실행되는 동안 의심스러운 행위를 탐지하는 것.
- **시스템 콜** : 프로그램이 파일 열기처럼 커널에 요청하는 호출.
- **eBPF** : 검증된 작은 프로그램을 리눅스 커널 안에서 실행하는 기술. 여기서는 이벤트 관찰에 쓴다.
- **macro** : 이름을 붙여 재사용하는 Falco 조건 조각.
- **priority** : 규칙 경보에 붙는 심각도.
- **override** : 내 항목이 기존 정의에 덧붙이는지 대체하는지 지정하는 키.
<!-- /more -->

## 📝 연습 문제

**문제 1.** Falco에 포함된 기본 규칙을 바꾸려면 어디에 적어야 하는가?

A) `falco_rules.yaml` 맨 위에 직접  
B) 노드의 kubelet 설정 파일  
C) `override`를 사용해 `falco_rules.local.yaml`에  
D) 경보를 일으킨 Pod의 애너테이션  

**정답: C**  
해설: local 파일은 기본 규칙 뒤에 로드되고 규칙이 업데이트되어도 유지된다. 기본 파일 수정은 업그레이드 때 사라질 수 있고, kubelet 설정과 Pod 애너테이션은 Falco 규칙을 구성하지 않는다.

---

**문제 2.** 감시를 시작하지 않고 규칙 파일의 오류를 검사하는 명령은?

A) `falco -M 0 -r rules.yaml`  
B) `falco -V rules.yaml`  
C) `falco --list rules.yaml`  
D) `falco -L rules.yaml`  

**정답: B**  
해설: `-V`는 지정한 파일을 검증하고 종료한다. `--list`는 지원 필드, `-L`은 로드된 규칙 목록을 보여주며 `-M`은 실행 시간이다.

---

**문제 3.** 경보에 컨테이너 ID만 있다. 노드에서 Pod를 알려주는 명령은?

A) `crictl inspect CONTAINER_ID`  
B) `kubectl logs CONTAINER_ID`  
C) `kubeadm token list`  
D) `journalctl -u etcd`  

**정답: A**  
해설: 런타임은 컨테이너마다 Pod 이름과 네임스페이스 라벨을 붙이며 `crictl inspect`나 `crictl ps`로 볼 수 있다. `kubectl logs`는 Pod 이름을 받고 나머지는 무관하다.

---

**문제 4.** 규칙이 일치하면 Falco가 스스로 하는 일은?

A) 문제 Pod를 삭제하고 다시 만든다  
B) 이벤트가 난 노드를 cordon 한다  
C) 일치한 시스템 콜을 커널에서 끝나기 전에 차단한다  
D) 설정된 출력으로 경보를 내보낸다  

**정답: D**  
해설: Falco는 탐지 엔진이다. Pod 삭제나 격리 같은 대응은 사람이나 별도 자동화가 한다.

---

**문제 5.** 별도 파일의 새 규칙을 `falco -r /opt/detect.yaml`로 실행하니 `spawned_process` macro를 모른다며 실패한다. 이유는?

A) macro는 `falco.yaml` 안에서만 정의할 수 있다  
B) `-r`이 기본 macro 없이 내 파일만 로드했다  
C) macro는 우선순위 `EMERGENCY`가 필요하다  
D) 셸에서 실행하면 Falco가 macro를 끈다  

**정답: B**  
해설: `-r`을 쓰면 지정한 파일만 로드한다. 조건을 내 파일에 정의하거나 기본 규칙 파일을 앞에 `-r`로 함께 넘긴다.
