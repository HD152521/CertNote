import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'w1d1-syscall-linux-master-1': {
    nodes: [
      { name: '응용 프로그램', sub: '사용자 모드 · Ring 3' },
      { name: '시스템 콜', sub: '커널에 부탁하는 창구' },
      { name: '커널', sub: '커널 모드 · Ring 0' },
      { name: '하드웨어', sub: '디스크 · 네트워크' },
    ],
    steps: [
      { active: [0], text: '사용자 모드 프로그램은 하드웨어를 직접 만질 수 없습니다' },
      { active: [0, 1], text: '디스크에 쓰려면 시스템 콜로 커널에 대신 해 달라고 요청합니다' },
      { active: [1, 2], text: 'CPU가 Ring 3에서 Ring 0으로 올라가는 모드 전환이 일어납니다' },
      { active: [2, 3], text: '커널이 실제 하드웨어를 제어해 작업을 처리합니다' },
    ],
  },
  'w1d1-fork-linux-master-1': {
    nodes: [
      { name: '셸(bash)', sub: '부모 프로세스' },
      { name: '자식 프로세스', sub: '셸의 복제' },
      { name: 'ls 프로그램', sub: '교체된 메모리 이미지' },
    ],
    steps: [
      { active: [0], text: '파싱: 입력을 명령어와 인자로 나누고 와일드카드·변수를 확장합니다' },
      { active: [0, 1], text: 'fork(): 셸이 자기 자신을 복제해 자식 프로세스를 만듭니다' },
      { active: [1, 2], text: 'exec(): 자식이 execve() 로 자신의 이미지를 ls 로 교체합니다' },
      { active: [0, 2], text: 'wait(): 부모 셸이 자식이 끝날 때까지 기다려 종료 상태를 회수합니다' },
    ],
  },
  'w1d2-rhel-linux-master-1': {
    nodes: [
      { name: 'Fedora', sub: '최신 기술 테스트베드' },
      { name: 'CentOS Stream', sub: 'RHEL의 상류(upstream)' },
      { name: 'RHEL', sub: '유료 엔터프라이즈 제품' },
      { name: 'Rocky · AlmaLinux', sub: 'RHEL 호환 무료 클론' },
    ],
    steps: [
      { active: [0], text: '새 기술은 먼저 Fedora 에서 시험됩니다' },
      { active: [0, 1], text: '검증된 기술이 CentOS Stream 을 거칩니다' },
      { active: [1, 2], text: '그 다음 RHEL 에 들어갑니다' },
      { active: [2, 3], text: 'RHEL 호환 클론으로 Rocky · AlmaLinux 가 나옵니다' },
    ],
  },
  'w1d3-boot-linux-master-1': {
    nodes: [
      { name: '펌웨어', sub: 'BIOS · UEFI' },
      { name: 'GRUB2', sub: '부트로더' },
      { name: '커널', sub: 'vmlinuz + initramfs' },
      { name: 'systemd', sub: 'init · PID 1' },
    ],
    steps: [
      { active: [0], text: '전원이 들어오면 펌웨어가 POST 로 하드웨어를 점검하고 부팅 장치를 고릅니다' },
      { active: [0, 1], text: '펌웨어가 부트 코드를 실행해 GRUB2 로 넘깁니다' },
      { active: [1, 2], text: 'GRUB2 가 커널을 메모리에 올리고 제어권을 넘깁니다' },
      { active: [2], text: '커널이 하드웨어를 초기화하고 initramfs 로 진짜 루트를 마운트합니다' },
      { active: [2, 3], text: '커널이 첫 번째 프로세스인 init/systemd(PID 1)를 실행합니다' },
      { active: [3], text: 'systemd 가 서비스를 시작하고 로그인 프롬프트가 뜹니다' },
    ],
  },
  'w1d5-week-linux-master-1': {
    nodes: [
      { name: '펌웨어', sub: 'BIOS · UEFI, POST' },
      { name: '파티션', sub: 'MBR 또는 GPT' },
      { name: 'GRUB2', sub: '/boot 에서 커널을 찾음' },
      { name: '커널', sub: 'vmlinuz + initramfs' },
      { name: 'systemd', sub: 'PID 1' },
      { name: '셸', sub: '로그인한 사용자를 맞이' },
    ],
    steps: [
      { active: [0], text: '펌웨어가 깨어나 하드웨어를 점검(POST)하고 부팅 장치를 고릅니다' },
      { active: [0, 1], text: '그 디스크는 파티션으로 나뉘어 있고 정보는 MBR 또는 GPT 테이블에 있습니다' },
      { active: [0, 2], text: '펌웨어가 부트로더 GRUB2 를 실행합니다' },
      { active: [2, 3], text: 'GRUB2 가 /boot 에서 커널을 찾아 메모리에 올립니다' },
      { active: [3, 4], text: '커널이 initramfs 로 진짜 루트를 마운트하고 systemd(PID 1)를 실행합니다' },
      { active: [4, 5], text: 'systemd 가 서비스를 병렬로 시작하고 셸이 로그인한 사용자를 맞이합니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'w1d1-kinds-linux-master-1': {
    boxes: [
      { name: '모놀리식 커널', sub: '하나의 커널 공간' },
      { name: '마이크로커널', sub: '최소 기능만 커널에' },
    ],
    options: [
      { label: '리눅스', on: [0], note: '리눅스는 모놀리식 커널입니다.' },
      { label: '미닉스(MINIX)·GNU Hurd', on: [1], note: '대표적인 마이크로커널 예입니다.' },
      { label: '함수 호출로 통신', on: [0], note: '커널 공간 안에서 함수 호출로 통신하므로 빠릅니다.' },
      { label: '서비스 간 메시지(IPC)로 통신', on: [1], note: 'IPC 오버헤드로 느릴 수 있지만 안정성·모듈성이 높습니다.' },
      { label: '드라이버를 재컴파일 없이 넣고 뺌', on: [0], note: '리눅스는 LKM 으로 모놀리식이면서 모듈성을 일부 흡수했습니다.' },
    ],
  },
  'w1d2-license-linux-master-1': {
    boxes: [
      { name: 'GPL', sub: '강한 카피레프트' },
      { name: 'LGPL', sub: '약한 카피레프트' },
      { name: 'BSD · MIT', sub: '허용적' },
      { name: 'Apache 2.0', sub: '허용적 + 특허 조항' },
    ],
    options: [
      { label: '링크한 프로그램 전체를 공개해야 한다', on: [0], note: 'GPL 코드를 포함하거나 링크하면 전체를 GPL로 공개해야 합니다.' },
      { label: '동적 링크하면 내 앱은 비공개 가능', on: [1], note: 'LGPL 은 라이브러리에만 공개 의무가 있습니다.' },
      { label: '저작권 표시만 유지하면 폐쇄 소스 상업 제품도 가능', on: [2], note: '파생물 소스 공개 의무가 없습니다.' },
      { label: '기여자의 특허 소송으로부터 사용자를 보호', on: [3], note: '명시적인 특허 라이선스 부여 조항이 있습니다.' },
      { label: '파생물 소스 공개 의무가 없다', on: [2, 3], note: 'BSD · MIT · Apache 2.0 은 모두 허용적 라이선스입니다.' },
    ],
  },
  'w1d2-pkg-linux-master-1': {
    boxes: [
      { name: 'rpm', sub: '.rpm 저수준' },
      { name: 'dpkg', sub: '.deb 저수준' },
      { name: 'dnf · yum', sub: 'RPM 고수준' },
      { name: 'apt', sub: 'DEB 고수준' },
      { name: 'zypper', sub: 'SUSE' },
    ],
    options: [
      { label: '의존성을 자동 해결하지 못한다', on: [0, 1], note: '저수준 도구는 의존성을 사람이 직접 챙겨야 합니다.' },
      { label: '저장소에서 의존성까지 자동 설치', on: [2, 3, 4], note: '고수준 도구는 저장소와 메타데이터로 의존성을 해결합니다.' },
      { label: '레드햇 계열에서 쓴다', on: [0, 2], note: 'RPM 형식과 dnf/yum 입니다.' },
      { label: '데비안 계열에서 쓴다', on: [1, 3], note: 'DEB 형식과 apt 입니다.' },
      { label: 'SUSE 에서 쓴다', on: [4], note: 'RPM 형식이지만 관리 도구는 zypper 입니다.' },
    ],
  },
  'w1d3-mbrgpt-linux-master-1': {
    boxes: [
      { name: 'MBR', sub: '1983년부터 쓰인 방식' },
      { name: 'GPT', sub: 'UEFI와 함께 등장' },
    ],
    options: [
      { label: '최대 2TB', on: [0], note: '섹터 주소 32비트 한계입니다.' },
      { label: '최대 9.4ZB', on: [1], note: '사실상 무제한입니다.' },
      { label: '주 파티션 최대 4개', on: [0], note: '더 필요하면 확장 파티션 안에 논리 파티션을 둡니다.' },
      { label: '기본 128개 파티션', on: [1], note: 'GPT 의 기본 파티션 수입니다.' },
      { label: '테이블을 앞뒤로 이중 저장', on: [1], note: '손상에 강합니다.' },
      { label: 'BIOS 와 짝', on: [0], note: '부트 코드는 디스크 첫 섹터에 있습니다.' },
      { label: 'UEFI 와 짝', on: [1], note: 'BIOS 호환도 가능합니다.' },
    ],
  },
  'w1d3-target-linux-master-1': {
    boxes: [
      { name: 'poweroff.target', sub: '런레벨 0' },
      { name: 'rescue.target', sub: '런레벨 1' },
      { name: 'multi-user.target', sub: '런레벨 3' },
      { name: 'graphical.target', sub: '런레벨 5' },
      { name: 'reboot.target', sub: '런레벨 6' },
    ],
    options: [
      { label: '시스템 종료', on: [0], note: '런레벨 0(halt)에 해당합니다.' },
      { label: '단일 사용자 복구 모드', on: [1], note: '런레벨 1에 해당합니다.' },
      { label: '다중 사용자 + 네트워크(텍스트)', on: [2], note: '런레벨 3에 해당합니다.' },
      { label: '다중 사용자 + GUI', on: [3], note: '런레벨 5에 해당합니다.' },
      { label: '재부팅', on: [4], note: '런레벨 6에 해당합니다.' },
      { label: 'systemctl set-default 로 기본을 텍스트 모드로', on: [2], note: 'systemctl set-default multi-user.target 입니다.' },
    ],
  },
  'w1d4-fhs-linux-master-1': {
    boxes: [
      { name: '/etc', sub: '설정 파일' },
      { name: '/var', sub: '가변 데이터' },
      { name: '/home', sub: '사용자 홈' },
      { name: '/dev', sub: '장치 파일' },
      { name: '/proc', sub: '프로세스 정보' },
      { name: '/boot', sub: '부팅 파일' },
    ],
    options: [
      { label: 'passwd, fstab 같은 시스템 전역 설정', on: [0], note: '/etc 는 시스템 전역 설정 파일이 있는 곳입니다.' },
      { label: '로그(/var/log), 메일, 캐시', on: [1], note: '/var 는 자주 변하는 데이터를 둡니다.' },
      { label: '일반 사용자의 개인 디렉터리', on: [2], note: '/home 입니다. root 의 홈은 /root 입니다.' },
      { label: '디스크·터미널 등 하드웨어 표현', on: [3], note: '/dev 의 장치 파일입니다.' },
      { label: '커널·프로세스 상태를 보여 주는 가상 파일시스템', on: [4], note: '/proc 는 디스크가 아니라 커널이 메모리에서 만듭니다.' },
      { label: '커널(vmlinuz), initramfs, GRUB', on: [5], note: '/boot 는 부팅 파일을 둡니다.' },
    ],
  },
  'w1d4-ftype-linux-master-1': {
    boxes: [
      { name: '-', sub: '일반 파일' },
      { name: 'd', sub: '디렉터리' },
      { name: 'l', sub: '심볼릭 링크' },
      { name: 'b', sub: '블록 장치' },
      { name: 'c', sub: '문자 장치' },
      { name: 's', sub: '소켓' },
      { name: 'p', sub: '파이프(FIFO)' },
    ],
    options: [
      { label: '텍스트, 실행 바이너리, 이미지', on: [0], note: '일반 파일(regular)입니다.' },
      { label: '다른 파일들을 담는 폴더', on: [1], note: '디렉터리입니다.' },
      { label: '다른 파일을 가리키는 바로가기', on: [2], note: '심볼릭 링크입니다.' },
      { label: '/dev/sda 같은 디스크', on: [3], note: '블록 단위 I/O, 임의 접근과 버퍼링이 가능합니다.' },
      { label: '키보드·마우스·터미널(/dev/tty)', on: [4], note: '한 글자씩 순차적으로 흘려보냅니다.' },
      { label: '프로세스 간 양방향 통신(네트워크에도 사용)', on: [5], note: '소켓입니다.' },
      { label: '프로세스 간 단방향 통신', on: [6], note: '파이프(named pipe, FIFO)입니다.' },
    ],
  },
  'w1d4-link-linux-master-1': {
    boxes: [
      { name: '하드링크', sub: '같은 inode의 또 다른 이름' },
      { name: '심볼릭링크', sub: '경로를 담은 별도 inode' },
    ],
    options: [
      { label: '원본과 inode 번호가 완전히 같다', on: [0], note: '새 inode 를 만들지 않고 이름만 하나 더 추가합니다.' },
      { label: '자신만의 새 inode 를 가진다', on: [1], note: '그 안에 가리키는 대상의 경로가 문자열로 저장됩니다.' },
      { label: '원본을 지워도 데이터가 유지된다', on: [0], note: '링크 수만 줄고, 링크 수가 0이 되어야 데이터가 삭제됩니다.' },
      { label: '원본을 지우면 깨진 링크(dangling)가 된다', on: [1], note: '저장된 경로가 사라졌기 때문입니다.' },
      { label: '다른 파티션(파일시스템)을 가리킬 수 있다', on: [1], note: 'inode 번호는 파일시스템 안에서만 유일해서 하드링크는 불가능합니다.' },
      { label: '디렉터리를 대상으로 만들 수 있다', on: [1], note: '하드링크는 트리에 순환이 생기는 것을 막으려고 일반적으로 금지됩니다.' },
    ],
  },
  'w1d5-trap-linux-master-1': {
    boxes: [
      { name: 'LGPL', sub: '약한 카피레프트' },
      { name: 'SUSE', sub: '독립 계열' },
      { name: '런레벨 0 · 6', sub: 'systemd 타깃으로 대체' },
    ],
    options: [
      { label: '동적 링크한 폐쇄 소스 앱의 소스 공개 의무', on: [0], note: '없습니다. LGPL 의 핵심입니다.' },
      { label: 'SUSE 의 패키지 형식', on: [1], note: '계열은 독립이지만 패키지 형식은 RPM 입니다.' },
      { label: '런레벨 0', on: [2], note: '종료(poweroff)입니다.' },
      { label: '런레벨 6', on: [2], note: '재부팅(reboot)입니다.' },
    ],
  },
};
