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
};
