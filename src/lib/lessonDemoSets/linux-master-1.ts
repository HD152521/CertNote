import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'w7d1-apt-linux-master-1': {
    nodes: [
      { name: '저장소', sub: 'sources.list 의 URL' },
      { name: '로컬 인덱스', sub: '/var/lib/apt/lists/' },
      { name: '설치된 패키지', sub: 'upgrade · install 대상' },
    ],
    steps: [
      { active: [0, 1], text: 'apt update 는 저장소에서 패키지 목록(인덱스)만 받아 옵니다' },
      { active: [1], text: '이 단계에서는 어떤 패키지도 설치·갱신되지 않습니다' },
      { active: [1, 2], text: 'apt upgrade 가 인덱스를 보고 설치된 패키지를 올립니다' },
      { active: [0, 2], text: 'update 를 건너뛰면 옛 인덱스만 보고 "최신 버전 없음"이라 판단합니다' },
    ],
  },
  'w7d2-build-linux-master-1': {
    nodes: [
      { name: 'tar -zxvf', sub: '압축 해제' },
      { name: './configure', sub: '시스템 점검' },
      { name: 'make', sub: '컴파일 + 링크' },
      { name: 'make install', sub: '시스템 경로 복사' },
    ],
    steps: [
      { active: [0], text: '소스 꾸러미를 풀면 소스 디렉터리가 생깁니다' },
      { active: [1], text: 'configure 가 컴파일러·라이브러리·아키텍처를 점검하고 Makefile 을 만듭니다' },
      { active: [1, 2], text: 'make 가 Makefile 의 지시대로 컴파일하고 링크해 실행 파일을 만듭니다' },
      { active: [2, 3], text: 'make install 이 --prefix 로 정한 경로로 복사합니다(보통 root 권한 필요)' },
      { active: [3], text: '이렇게 깐 프로그램은 rpm/dpkg 데이터베이스에 기록되지 않습니다' },
    ],
  },
  'w7d2-linker-linux-master-1': {
    nodes: [
      { name: '실행 파일', sub: 'soname 으로 의존성 기록' },
      { name: '동적 링커', sub: '실행되는 순간 로드' },
      { name: '/etc/ld.so.cache', sub: '바이너리 캐시' },
      { name: 'ldconfig', sub: '캐시 재생성' },
    ],
    steps: [
      { active: [0, 1], text: '프로그램이 실행되면 동적 링커가 필요한 .so 를 찾습니다' },
      { active: [1, 2], text: '링커는 디렉터리를 뒤지지 않고 ld.so.cache 를 참조합니다' },
      { active: [2, 3], text: 'ldconfig 가 /lib, /usr/lib, ld.so.conf 의 경로를 스캔해 캐시를 다시 만듭니다' },
      { active: [3], text: '새 경로는 /etc/ld.so.conf.d 에 적고 ldconfig 를 실행해야 인식됩니다' },
    ],
  },
  'w7d3-modprobe-linux-master-1': {
    nodes: [
      { name: 'insmod', sub: '파일 하나만 올림' },
      { name: 'modprobe', sub: '이름만 주면 됨' },
      { name: 'modules.dep', sub: '의존성 지도' },
      { name: '의존 모듈', sub: '먼저 올라감' },
    ],
    steps: [
      { active: [0], text: 'insmod 는 지정한 .ko 하나만 올립니다. 의존 모듈이 없으면 Unknown symbol 로 실패합니다' },
      { active: [1, 2], text: 'modprobe 는 modules.dep 를 참고해 필요한 모듈을 알아냅니다' },
      { active: [2, 3], text: '의존 모듈을 먼저 올린 뒤에' },
      { active: [1, 3], text: '대상 모듈을 적재합니다. 제거는 modprobe -r 입니다' },
      { active: [2], text: '새 모듈을 넣었다면 depmod -a 로 modules.dep 를 갱신해야 합니다' },
    ],
  },
  'w7d4-udev-linux-master-1': {
    nodes: [
      { name: '커널', sub: '새 하드웨어 감지' },
      { name: 'uevent', sub: '이벤트 발송' },
      { name: 'udev', sub: '규칙 적용' },
      { name: '/dev 장치 파일', sub: '이름 · 권한 · 링크' },
    ],
    steps: [
      { active: [0], text: 'USB 같은 새 장치가 꽂히면 커널이 감지합니다' },
      { active: [0, 1], text: '커널이 이벤트(uevent)를 보냅니다' },
      { active: [1, 2], text: 'udev 가 /etc/udev/rules.d 의 규칙에 따라 처리합니다' },
      { active: [2, 3], text: '장치 파일에 이름·권한·심볼릭 링크를 부여합니다' },
      { active: [3], text: '규칙 덕분에 같은 장치가 늘 같은 이름을 갖는 지속적 이름이 가능합니다' },
    ],
  },
  'w7d6-kvm-linux-master-1': {
    nodes: [
      { name: 'virsh / virt-manager', sub: '명령행 / GUI' },
      { name: 'libvirt', sub: '관리 추상화 계층' },
      { name: 'KVM', sub: 'CPU · 메모리 하드웨어 가속' },
      { name: 'QEMU', sub: '주변 장치 에뮬레이션' },
    ],
    steps: [
      { active: [0, 1], text: '관리자는 virsh 나 virt-manager 로 libvirt 에 명령을 보냅니다' },
      { active: [1, 2], text: 'KVM 이 CPU·메모리 가상화를 하드웨어 가속으로 처리합니다' },
      { active: [1, 3], text: '디스크 컨트롤러·NIC·VGA 같은 장치는 QEMU 가 흉내 냅니다' },
      { active: [2, 3], text: 'KVM 은 CPU, QEMU 는 장치. 경쟁이 아니라 분업입니다' },
    ],
  },
  'w8d1-encap-linux-master-1': {
    nodes: [
      { name: '데이터', sub: '7·6·5계층' },
      { name: '세그먼트', sub: '4계층 · TCP 머리말' },
      { name: '패킷', sub: '3계층 · IP 머리말' },
      { name: '프레임', sub: '2계층 · MAC 머리말' },
      { name: '비트', sub: '1계층 · 전기 신호' },
    ],
    steps: [
      { active: [0], text: '보내는 쪽은 응용 계층의 데이터에서 출발합니다' },
      { active: [0, 1], text: '4계층에서 TCP 머리말이 붙어 세그먼트가 됩니다' },
      { active: [1, 2], text: '3계층에서 IP 머리말이 붙어 패킷이 됩니다' },
      { active: [2, 3], text: '2계층에서 MAC 머리말이 붙어 프레임이 됩니다' },
      { active: [3, 4], text: '1계층에서 비트로 전송되고, 받는 쪽은 거꾸로 올라가며 머리말을 벗깁니다' },
    ],
  },
  'w8d1-tcp-linux-master-1': {
    nodes: [
      { name: 'SYN', sub: '연결 요청' },
      { name: 'SYN/ACK', sub: '요청 수락' },
      { name: 'ACK', sub: '확인 · 연결 성립' },
      { name: 'FIN/ACK 두 쌍', sub: '4-way 종료' },
      { name: 'UDP', sub: '절차 없이 전송' },
    ],
    steps: [
      { active: [0], text: 'TCP 는 SYN 으로 연결을 요청합니다' },
      { active: [0, 1], text: '상대가 SYN/ACK 으로 응답합니다' },
      { active: [1, 2], text: 'ACK 로 확인하면 3-way handshake 가 끝나 연결이 맺어집니다' },
      { active: [3], text: '연결 종료는 FIN/ACK 두 쌍(4-way)입니다' },
      { active: [4], text: 'UDP 는 이런 절차 없이 그냥 보내서 빠르지만 도착 보장이 없습니다' },
    ],
  },
  'w8d2-route-linux-master-1': {
    nodes: [
      { name: '이름', sub: 'google.com 같은 도메인' },
      { name: '/etc/hosts', sub: 'files — 먼저 매칭' },
      { name: 'DNS', sub: 'resolv.conf 의 nameserver' },
      { name: '같은 서브넷', sub: '직접 통신' },
      { name: '기본 게이트웨이', sub: 'default 경로' },
    ],
    steps: [
      { active: [0, 1], text: '이름은 nsswitch.conf 순서에 따라 /etc/hosts 에서 먼저 찾습니다' },
      { active: [1, 2], text: 'hosts 에 없으면 DNS 서버에 질의해 IP 를 얻습니다' },
      { active: [2, 3], text: '얻은 IP 가 같은 서브넷이면 게이트웨이 없이 직접 통신합니다' },
      { active: [2, 4], text: '다른 네트워크면 default 경로, 곧 기본 게이트웨이로 보냅니다' },
      { active: [4], text: 'default 가 없으면 내부 ping 은 되어도 인터넷은 안 됩니다' },
    ],
  },
  'w8d3-trace-linux-master-1': {
    nodes: [
      { name: '출발지', sub: 'traceroute 실행' },
      { name: '1번 라우터', sub: '홉 1' },
      { name: '2번 라우터', sub: '홉 2' },
      { name: '목적지', sub: '최종 도착' },
    ],
    steps: [
      { active: [0, 1], text: 'TTL 1 로 보내면 첫 라우터가 "시간 초과"를 돌려 줍니다' },
      { active: [0, 2], text: 'TTL 을 2 로 늘리면 두 번째 라우터가 시간 초과를 알립니다' },
      { active: [0, 3], text: '이렇게 TTL 을 1씩 늘려 경로의 홉이 하나씩 드러납니다' },
      { active: [2], text: '특정 홉부터 * * * 가 나오면 그 지점 이후가 문제입니다' },
    ],
  },
  'w8d3-ladder-linux-master-1': {
    nodes: [
      { name: '127.0.0.1', sub: 'TCP/IP 스택' },
      { name: '게이트웨이', sub: 'L2/L3' },
      { name: '외부 IP 8.8.8.8', sub: '라우팅 · 방화벽' },
      { name: '도메인', sub: 'DNS' },
      { name: 'ss -tlnp', sub: '로컬 서비스 포트' },
    ],
    steps: [
      { active: [0], text: '자기 자신에게 ping 해 TCP/IP 스택이 정상인지 봅니다' },
      { active: [1], text: '게이트웨이까지 되는지 봅니다' },
      { active: [2], text: '외부 IP 로 되는지 보아 라우팅·방화벽을 확인합니다' },
      { active: [3], text: '3번까지 되는데 도메인이 안 되면 DNS 문제입니다' },
      { active: [4], text: '마지막으로 로컬 서비스 포트가 LISTEN 인지 확인합니다' },
    ],
  },
  'w8d4-arp-linux-master-1': {
    nodes: [
      { name: '호스트 A', sub: '통신하려는 쪽' },
      { name: '브로드캐스트', sub: '이 IP 의 MAC 을 아는 사람?' },
      { name: '같은 네트워크의 호스트', sub: '유니캐스트로 응답' },
      { name: '게이트웨이', sub: '다른 네트워크용 MAC' },
    ],
    steps: [
      { active: [0, 1], text: 'ARP 는 상대 IP 의 MAC 을 브로드캐스트로 묻습니다' },
      { active: [1, 2], text: '해당 호스트가 자기 MAC 을 유니캐스트로 알려 줍니다' },
      { active: [0, 2], text: '알아낸 IP↔MAC 은 ARP 캐시에 남습니다' },
      { active: [0, 3], text: '다른 네트워크면 상대의 MAC 이 아니라 게이트웨이의 MAC 을 알아냅니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'w7d1-layers-linux-master-1': {
    boxes: [
      { name: 'rpm', sub: 'Red Hat 저수준' },
      { name: 'yum / dnf', sub: 'Red Hat 고수준' },
      { name: 'dpkg', sub: 'Debian 저수준' },
      { name: 'apt', sub: 'Debian 고수준' },
    ],
    options: [
      { label: '단일 .rpm 파일 설치', on: [0], note: 'rpm 은 로컬 파일 하나를 다루고 의존성은 자동 해결하지 못합니다.' },
      { label: '단일 .deb 파일 설치', on: [2], note: 'dpkg -i 도 의존성을 자동 해결하지 못합니다.' },
      { label: '저장소에서 의존성까지 자동 설치', on: [1, 3], note: 'yum/dnf 와 apt 가 고수준 도구입니다.' },
      { label: 'Red Hat 계열 전체', on: [0, 1], note: '.rpm 패키지와 rpm, yum, dnf 를 씁니다.' },
    ],
  },
  'w7d3-kconfig-linux-master-1': {
    boxes: [
      { name: '*', sub: '내장: 커널에 포함' },
      { name: 'M', sub: '모듈: 별도 .ko' },
      { name: '(빈칸)', sub: '제외' },
    ],
    options: [
      { label: '자주 쓰는 핵심 기능', on: [0], note: '내장(*)으로 두는 것이 정석입니다.' },
      { label: '가끔 쓰는 장치 드라이버', on: [1], note: '모듈(M)로 두면 이미지가 작아지고 메모리도 아낍니다.' },
      { label: '필요 없는 기능', on: [2], note: '빈칸은 제외입니다.' },
    ],
  },
  'w7d4-print-linux-master-1': {
    boxes: [
      { name: 'System V 계열', sub: 'lp · lpstat · cancel, -d' },
      { name: 'BSD 계열', sub: 'lpr · lpq · lprm, -P' },
    ],
    options: [
      { label: 'lp -d laser report.pdf', on: [0], note: 'System V 는 -d(destination)로 프린터를 지정합니다.' },
      { label: 'lpr -P laser report.pdf', on: [1], note: 'BSD 는 -P(Printer)로 프린터를 지정합니다.' },
      { label: 'cancel 123', on: [0], note: 'System V 의 작업 취소입니다.' },
      { label: 'lprm 123', on: [1], note: 'BSD 의 작업 취소입니다.' },
      { label: '큐 보기 lpstat', on: [0], note: 'System V 의 상태 조회입니다.' },
      { label: '큐 보기 lpq', on: [1], note: 'BSD 의 큐 조회입니다.' },
    ],
  },
  'w7d5-backup-linux-master-1': {
    boxes: [
      { name: '파일 단위', sub: 'tar · rsync · cpio' },
      { name: '파일시스템 단위', sub: 'dump · restore' },
      { name: '블록(장치) 단위', sub: 'dd' },
    ],
    options: [
      { label: '파일·디렉터리를 골라 묶고 압축', on: [0], note: 'tar 가 가장 보편적인 파일 단위 백업입니다.' },
      { label: '바뀐 파일만 원격으로 동기화', on: [0], note: 'rsync 는 증분 전송이 강점입니다.' },
      { label: '레벨 0~9 로 파일시스템 증분 백업', on: [1], note: 'dump 는 레벨(0=전체, 1~9=증분)을 지원하고 ext 계열 전용입니다.' },
      { label: '빈 공간까지 디스크를 통째 이미지로 복제', on: [2], note: 'dd 는 블록 단위라 비트 그대로 복제합니다.' },
    ],
  },
  'w7d5-pairs-linux-master-1': {
    boxes: [
      { name: '저수준', sub: '대상 하나를 직접, 의존성 수동' },
      { name: '고수준', sub: '의존성 자동 해결(시험 정답은 대개 이쪽)' },
    ],
    options: [
      { label: 'rpm -ivh', on: [0], note: '단일 .rpm 파일을 설치하며 의존성 오류에서 멈춥니다.' },
      { label: 'yum/dnf install', on: [1], note: '저장소에서 의존성까지 자동 설치합니다.' },
      { label: 'dpkg -i', on: [0], note: '의존성이 빠지면 설정 안 됨 상태로 남습니다.' },
      { label: 'apt install', on: [1], note: '의존성을 자동 해결합니다.' },
      { label: 'insmod', on: [0], note: '의존 모듈이 없으면 Unknown symbol 로 실패합니다.' },
      { label: 'modprobe', on: [1], note: 'modules.dep 를 참고해 의존 모듈까지 올립니다.' },
    ],
  },
  'w7d6-type-linux-master-1': {
    boxes: [
      { name: 'Type 1', sub: '하드웨어 바로 위' },
      { name: 'Type 2', sub: '호스트 OS 위의 응용 프로그램' },
    ],
    options: [
      { label: 'VMware ESXi', on: [0], note: '서버·데이터센터용 베어메탈 하이퍼바이저입니다.' },
      { label: 'KVM', on: [0], note: '적재되는 순간 리눅스 커널이 하이퍼바이저가 되므로 통상 Type 1 입니다.' },
      { label: 'VirtualBox', on: [1], note: '호스트 OS 위에서 도는 데스크톱·학습용입니다.' },
      { label: 'VMware Workstation', on: [1], note: '호스트 OS 위의 응용 프로그램입니다.' },
    ],
  },
  'w7d6-vmvsc-linux-master-1': {
    boxes: [
      { name: '가상 머신', sub: '게스트마다 별도 커널' },
      { name: '컨테이너', sub: '호스트 커널 공유' },
    ],
    options: [
      { label: 'Windows 를 리눅스 호스트에서 돌리기', on: [0], note: '리눅스 컨테이너는 리눅스 커널 위에서만 돕니다. 다른 OS 는 VM 으로 돌립니다.' },
      { label: '수십 MB 크기, 1초 이내 부팅', on: [1], note: '게스트 OS 를 띄우지 않으므로 가볍습니다.' },
      { label: '하드웨어 수준의 강한 격리', on: [0], note: '컨테이너는 커널을 공유해 상대적으로 격리가 약합니다.' },
      { label: 'Docker · Podman · LXC', on: [1], note: '컨테이너의 대표 도구입니다.' },
      { label: 'KVM · VirtualBox', on: [0], note: '가상 머신의 대표 도구입니다.' },
    ],
  },
  'w8d1-subnet-linux-master-1': {
    boxes: [
      { name: '192.168.1.0/26', sub: '네트워크 .0 · 브로드캐스트 .63' },
      { name: '192.168.1.64/26', sub: '네트워크 .64 · 브로드캐스트 .127' },
      { name: '192.168.1.128/26', sub: '네트워크 .128 · 브로드캐스트 .191' },
      { name: '192.168.1.192/26', sub: '네트워크 .192 · 브로드캐스트 .255' },
    ],
    options: [
      { label: '192.168.1.10', on: [0], note: '64 의 배수 중 10 이하 최대는 0 입니다.' },
      { label: '192.168.1.100', on: [1], note: '64 의 배수 중 100 이하 최대는 64 라 네트워크 192.168.1.64, 브로드캐스트 192.168.1.127 입니다.' },
      { label: '192.168.1.130', on: [2], note: '64 의 배수 중 130 이하 최대는 128 입니다.' },
      { label: '192.168.1.200', on: [3], note: '64 의 배수 중 200 이하 최대는 192 입니다.' },
    ],
  },
  'w8d4-domain-linux-master-1': {
    boxes: [
      { name: '허브', sub: '1계층' },
      { name: '스위치', sub: '2계층 · MAC' },
      { name: '라우터', sub: '3계층 · IP' },
    ],
    options: [
      { label: '받은 신호를 모든 포트로, 충돌 도메인 공유', on: [0], note: '허브는 대역폭을 공유하고 충돌이 발생합니다.' },
      { label: 'MAC 주소 테이블을 학습해 목적지 포트로만 전송', on: [1], note: '스위치는 포트마다 충돌 도메인을 나눕니다.' },
      { label: 'IP 기반으로 네트워크 간 경로 결정', on: [2], note: '라우터는 다른 네트워크를 연결합니다.' },
      { label: '브로드캐스트 도메인 분리', on: [2], note: '라우터(또는 VLAN)만 브로드캐스트 도메인을 나눕니다.' },
    ],
  },
  'w8d5-layer-linux-master-1': {
    boxes: [
      { name: 'arp · ip neigh', sub: '2계층 · MAC' },
      { name: 'ping · traceroute', sub: '3계층 · IP' },
      { name: 'ss · netstat', sub: '4계층 · 포트' },
      { name: 'dig · nslookup', sub: '7계층 · 이름' },
    ],
    options: [
      { label: 'MAC 이 안 풀린다', on: [0], note: '2계층 문제는 arp 로 봅니다.' },
      { label: '상대에게 도달이 안 된다', on: [1], note: '3계층 문제는 ping, 경로는 traceroute 입니다.' },
      { label: '포트가 안 열린다', on: [2], note: '4계층 문제는 ss 로 봅니다.' },
      { label: '이름이 안 풀린다', on: [3], note: '7계층 DNS 문제는 dig 로 봅니다.' },
    ],
  },
};
