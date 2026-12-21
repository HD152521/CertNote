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
  'w2d2-pipe-linux-master-1': {
    nodes: [
      { name: 'cat log', sub: 'stdout 으로 내보냄' },
      { name: 'grep error', sub: 'stdin 을 받아 행 필터' },
      { name: 'sort', sub: 'stdin 을 받아 정렬' },
    ],
    steps: [
      { active: [0], text: '모든 명령은 stdin, stdout, stderr 세 통로를 가집니다' },
      { active: [0, 1], text: '파이프 | 가 cat 의 stdout 을 grep 의 stdin 으로 연결합니다' },
      { active: [1, 2], text: '다시 파이프로 grep 의 출력이 sort 의 입력이 됩니다' },
      { active: [0, 1, 2], text: '데이터가 컨베이어 벨트처럼 흐르며 텍스트 처리가 이뤄집니다' },
    ],
  },
  'w2d2-uniq-linux-master-1': {
    nodes: [
      { name: '입력', sub: '같은 행이 떨어져 있음' },
      { name: 'sort', sub: '같은 행을 이웃하게 모음' },
      { name: 'uniq', sub: '연속된 중복만 제거' },
    ],
    steps: [
      { active: [0], text: '떨어져 있는 중복은 uniq 만으로는 인식되지 않습니다' },
      { active: [0, 1], text: '먼저 sort 로 같은 행을 모읍니다' },
      { active: [1, 2], text: '그 다음 uniq 가 연속된 중복을 제거합니다' },
      { active: [1], text: '정렬 후 중복 제거만 필요하면 sort -u 한 번이면 충분합니다' },
    ],
  },
  'w2d4-tar-linux-master-1': {
    nodes: [
      { name: '여러 파일·디렉터리', sub: '묶을 대상' },
      { name: 'tar', sub: '아카이브 도구' },
      { name: '.tar 파일', sub: '묶기만, 크기는 거의 그대로' },
      { name: 'gzip · bzip2 · xz', sub: '압축 도구' },
    ],
    steps: [
      { active: [0, 1], text: 'tar 가 여러 파일과 디렉터리를 하나의 파일로 묶습니다(c)' },
      { active: [1, 2], text: '묶기만 할 뿐 크기는 거의 줄지 않습니다' },
      { active: [2, 3], text: 'gzip(z) · bzip2(j) · xz(J)가 중복 패턴을 제거해 크기를 줄입니다' },
      { active: [1, 3], text: '둘을 결합하면 여러 파일을 묶어서 작게 만들 수 있습니다' },
    ],
  },
  'w2d5-week-linux-master-1': {
    nodes: [
      { name: 'find', sub: '실시간 파일 검색' },
      { name: 'grep', sub: '행 필터' },
      { name: 'awk', sub: '필드 처리' },
      { name: 'tar', sub: '묶기 · gzip 압축' },
      { name: 'vi', sub: '편집' },
    ],
    steps: [
      { active: [0], text: 'find 로 필요한 파일을 실시간으로 찾습니다' },
      { active: [0, 1], text: 'grep 으로 패턴과 일치하는 행만 걸러냅니다' },
      { active: [1, 2], text: 'awk 로 필드(열) 단위로 꺼내고 계산합니다' },
      { active: [3], text: 'tar czvf 로 묶고 gzip 으로 압축해 백업합니다' },
      { active: [4], text: 'vi 로 설정 파일을 손을 떼지 않고 편집합니다' },
      { active: [0, 1, 2, 3, 4], text: '작은 도구를 파이프로 연결해 복잡한 작업을 조립하는 것이 명령행 사고방식입니다' },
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
  'w2d1-path-linux-master-1': {
    boxes: [
      { name: '.', sub: '현재 디렉터리' },
      { name: '..', sub: '부모 디렉터리' },
      { name: '~', sub: '홈 디렉터리' },
      { name: '-', sub: '직전 디렉터리' },
    ],
    options: [
      { label: '현재 위치가 /home/user/docs 일 때 ./report.txt', on: [0], note: '/home/user/docs/report.txt 를 가리킵니다.' },
      { label: '현재 위치가 /home/user/docs 일 때 ../photos', on: [1], note: '/home/user/photos 를 가리킵니다.' },
      { label: 'cd 만 입력하거나 cd ~', on: [2], note: '현재 사용자의 홈 디렉터리로 이동합니다.' },
      { label: 'cd - 를 반복하면 두 곳을 오간다', on: [3], note: '직전에 있던 디렉터리로 토글 이동합니다.' },
    ],
  },
  'w2d1-cpmvrm-linux-master-1': {
    boxes: [
      { name: 'cp', sub: '복사' },
      { name: 'mv', sub: '이동·이름 변경' },
      { name: 'rmdir', sub: '빈 디렉터리 삭제' },
      { name: 'rm', sub: '삭제' },
    ],
    options: [
      { label: '디렉터리를 다루려면 -r 이 필요하다', on: [0, 3], note: 'cp -r 은 재귀 복사, rm -r 은 디렉터리와 내용을 모두 삭제합니다.' },
      { label: '디렉터리를 옮겨도 -r 이 필요 없다', on: [1], note: 'mv 는 cp 와 달리 -r 이 필요 없습니다.' },
      { label: '빈 디렉터리만 지운다', on: [2], note: '내용이 있으면 오류가 납니다. 통째로 지우려면 rm -r 입니다.' },
      { label: '같은 파일 시스템 안에서는 엔트리만 바꿔 빠르다', on: [1], note: '다른 파티션으로 옮길 때는 복사 후 삭제라 시간이 걸립니다.' },
      { label: '기본적으로 경고 없이 덮어쓴다', on: [0], note: '-i 로 확인하거나 -n 으로 기존 파일을 보호합니다.' },
      { label: '휴지통이 없어 한 번 지우면 복구가 어렵다', on: [3], note: 'rm -rf 는 가장 위험한 조합입니다.' },
    ],
  },
  'w2d1-find-linux-master-1': {
    boxes: [
      { name: 'find', sub: '실시간 탐색' },
      { name: 'locate', sub: 'mlocate.db 조회' },
    ],
    options: [
      { label: '디스크를 직접 탐색해 최신 결과가 정확하다', on: [0], note: '느리지만 방금 만든 파일도 찾습니다.' },
      { label: '데이터베이스를 조회해 매우 빠르다', on: [1], note: '보통 하루 한 번 cron 이 갱신하는 DB 를 읽습니다.' },
      { label: '방금 만든 파일은 못 찾을 수 있다', on: [1], note: 'updatedb 로 DB 를 갱신하기 전까지는 보이지 않습니다.' },
      { label: '-exec 로 찾은 파일에 명령을 실행한다', on: [0], note: '\\; 는 파일마다 1회, + 는 묶어서 1회 실행합니다.' },
      { label: '이미 삭제된 파일이 결과에 남을 수 있다', on: [1], note: 'DB 는 갱신 시점의 목록이기 때문입니다.' },
    ],
  },
  'w2d2-regex-linux-master-1': {
    boxes: [
      { name: 'BRE', sub: '기본 정규식' },
      { name: 'ERE', sub: 'grep -E · egrep' },
      { name: '셸 와일드카드', sub: '파일 이름용' },
    ],
    options: [
      { label: '+ ? | ( ) { 에 백슬래시가 필요하다', on: [0], note: '일반 문자로 취급되어 \\+ \\? 처럼 써야 합니다.' },
      { label: '+ ? | ( ) { 를 그냥 메타문자로 쓴다', on: [1], note: 'BRE 의 \\( \\) 가 ERE 에서는 () 입니다.' },
      { label: '* 가 앞 문자의 0회 이상 반복', on: [0, 1], note: '정규식의 * 입니다. 임의의 문자열은 .* 로 씁니다.' },
      { label: '* 가 임의의 문자열', on: [2], note: '*.txt 처럼 파일 이름에 쓰는 와일드카드입니다.' },
    ],
  },
  'w2d2-tools-linux-master-1': {
    boxes: [
      { name: 'grep', sub: '행 필터' },
      { name: 'sed', sub: '치환 · 삭제' },
      { name: 'awk', sub: '필드 처리' },
      { name: 'cut · tr', sub: '열 · 문자' },
      { name: 'sort · uniq', sub: '정렬 · 중복' },
      { name: 'wc', sub: '개수 세기' },
    ],
    options: [
      { label: 'error 가 들어 있는 행만 골라낸다', on: [0], note: '패턴과 일치하는 행을 골라내는 필터입니다.' },
      { label: 'math 를 수학으로 바꾼다', on: [1], note: "sed 's/math/수학/g' 입니다." },
      { label: '각 행의 첫 필드와 합계를 계산한다', on: [2], note: "awk '{sum += $2} END {print sum}' 처럼 필드 단위로 처리합니다." },
      { label: '/etc/passwd 에서 : 로 나눈 1번째 필드를 꺼낸다', on: [3], note: 'cut -d: -f 1 입니다.' },
      { label: '이름별로 몇 번 나오는지 센다', on: [4], note: 'sort | uniq -c 로 짝지어 씁니다.' },
      { label: 'error 가 몇 줄인지 센다', on: [5, 0], note: 'grep error log | wc -l 이 대표 패턴입니다.' },
    ],
  },
  'w2d3-modes-linux-master-1': {
    boxes: [
      { name: '명령 모드', sub: '시작 시 기본' },
      { name: '입력 모드', sub: 'i · a · o' },
      { name: '마지막 행 모드', sub: ': 로 진입' },
    ],
    options: [
      { label: 'vi 를 켜면 처음 들어가는 모드', on: [0], note: '명령 모드에서 시작하고 Esc 로 복귀합니다.' },
      { label: '커서 이동, 복사·삭제를 하는 모드', on: [0], note: '이 모드에서는 모든 글자 키가 편집 명령으로 동작합니다.' },
      { label: '실제 텍스트를 입력하는 모드', on: [1], note: 'i, a, o 등으로 들어갑니다.' },
      { label: '저장·종료·검색·치환을 하는 모드', on: [2], note: '명령 모드에서 : 를 눌러 들어갑니다.' },
    ],
  },
  'w2d3-insert-linux-master-1': {
    boxes: [
      { name: 'i', sub: 'insert' },
      { name: 'a', sub: 'append' },
      { name: 'I', sub: '대문자' },
      { name: 'A', sub: '대문자' },
      { name: 'o', sub: 'open' },
      { name: 'O', sub: '대문자' },
    ],
    options: [
      { label: '커서 앞(현재 위치)에서 입력 시작', on: [0], note: 'insert 입니다.' },
      { label: '커서 뒤에서 입력 시작', on: [1], note: 'append 입니다.' },
      { label: '행의 맨 앞에서 입력 시작', on: [2], note: 'I 입니다.' },
      { label: '행의 맨 끝에서 입력 시작', on: [3], note: 'A 입니다.' },
      { label: '현재 행 아래에 새 행을 열고 입력', on: [4], note: 'o 입니다.' },
      { label: '현재 행 위에 새 행을 열고 입력', on: [5], note: 'O(대문자)입니다.' },
    ],
  },
  'w2d3-save-linux-master-1': {
    boxes: [
      { name: ':w', sub: '저장' },
      { name: ':q!', sub: '강제 종료' },
      { name: ':wq', sub: '저장 후 종료' },
      { name: ':x · ZZ', sub: '변경 시에만 저장' },
    ],
    options: [
      { label: '저장만 한다', on: [0], note: 'write 입니다.' },
      { label: '저장하지 않고 강제 종료', on: [1], note: '고친 내용을 버리고 나갑니다.' },
      { label: '변경 여부와 관계없이 항상 다시 쓴다', on: [2], note: '타임스탬프가 갱신됩니다.' },
      { label: '내용을 안 바꿨다면 파일을 건드리지 않는다', on: [3], note: '타임스탬프가 보존됩니다.' },
      { label: '저장 후 종료', on: [2, 3], note: ':wq 는 항상, :x 와 ZZ 는 변경된 경우에만 저장하고 종료합니다.' },
    ],
  },
  'w2d4-comp-linux-master-1': {
    boxes: [
      { name: 'gzip', sub: '.gz' },
      { name: 'bzip2', sub: '.bz2' },
      { name: 'xz', sub: '.xz' },
      { name: 'zip', sub: '.zip' },
    ],
    options: [
      { label: '가장 빠르고 가장 널리 호환된다', on: [0], note: 'DEFLATE 알고리즘이며 압축률은 보통입니다.' },
      { label: 'gzip 보다 작게, 더 느리게', on: [1], note: '압축률 높음, 속도 느림입니다.' },
      { label: '압축률이 가장 높고 가장 느리다', on: [2], note: 'LZMA2 알고리즘입니다.' },
      { label: '원본을 지우지 않으려면 -k', on: [0], note: '기본 동작은 원본 삭제입니다.' },
      { label: '묶기와 압축을 한 번에 하고 윈도우와 호환된다', on: [3], note: '디렉터리는 -r 을 명시해야 포함됩니다.' },
      { label: '단일 파일만 다룬다', on: [0, 1, 2], note: '여러 파일은 tar 로 먼저 묶어야 합니다.' },
    ],
  },
  'w2d4-help-linux-master-1': {
    boxes: [
      { name: 'man', sub: '빠른 참조' },
      { name: 'info', sub: '상세 문서' },
      { name: 'whatis', sub: '정확한 이름' },
      { name: 'apropos', sub: '키워드 역검색' },
    ],
    options: [
      { label: '섹션 번호로 명령과 파일 형식을 구분해 본다', on: [0], note: '1 은 명령, 5 는 파일 형식, 8 은 시스템 관리 명령입니다.' },
      { label: 'n · p · u 로 노드를 오가며 읽는다', on: [1], note: 'GNU 도구는 info 쪽이 더 자세한 경우가 많습니다.' },
      { label: 'ls 가 뭐 하는 명령인지 한 줄로 안다', on: [2], note: 'man -f 와 같은 동작입니다.' },
      { label: '파일 복사하는 명령 이름이 기억나지 않는다', on: [3], note: 'apropos copy 로 기능에서 명령을 거꾸로 찾고, man -k 와 같습니다.' },
    ],
  },
  'w2d5-lab-linux-master-1': {
    boxes: [
      { name: 'find', sub: '로그 찾기' },
      { name: 'grep + wc', sub: '에러 세기' },
      { name: 'awk + sort + uniq', sub: 'IP 빈도 순위' },
      { name: 'sed', sub: '상태코드 표시' },
      { name: 'tar', sub: '백업과 확인' },
    ],
    options: [
      { label: '*.log 파일을 찾는다', on: [0], note: 'find . -name "*.log" -type f 입니다.' },
      { label: '401 이나 500 인 행이 몇 줄인지 센다', on: [1], note: 'grep -E "401|500" 로 거르고 wc -l 로 셉니다.' },
      { label: 'IP 별 접속 빈도를 높은 순으로 본다', on: [2], note: 'awk 로 첫 필드를 뽑고 sort | uniq -c | sort -nr 입니다.' },
      { label: '상태코드 200 을 OK 로 바꿔 출력한다', on: [3], note: "sed 's/ 200$/ OK/' 입니다." },
      { label: '묶어서 백업하고 내용을 확인한다', on: [4], note: 'tar czvf 로 만들고 tar tzvf 로 들여다봅니다.' },
    ],
  },
};
