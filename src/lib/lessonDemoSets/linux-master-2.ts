import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-2' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'w1d1-syscall-linux-master-2': {
    nodes: [
      { name: 'bash(셸)', sub: '명령 해석 · 사용자 모드' },
      { name: 'cat', sub: '사용자 모드 프로그램' },
      { name: '시스템 콜', sub: 'open · read · write' },
      { name: '커널', sub: '커널 모드' },
      { name: '디스크', sub: '하드웨어' },
    ],
    steps: [
      { active: [0], text: '셸이 "cat memo.txt" 를 해석해 cat 을 실행시킵니다' },
      { active: [1, 2], text: 'cat 은 파일을 직접 못 읽으므로 시스템 콜로 요청합니다' },
      { active: [2, 3], text: 'CPU가 커널 모드로 넘어가 커널이 요청을 처리합니다' },
      { active: [3, 4], text: '커널이 파일 위치를 찾고 디스크 드라이버를 불러 읽습니다' },
      { active: [1, 3], text: '읽은 내용이 cat 에게 돌아와 화면에 출력됩니다' },
    ],
  },
  'w1d2-unix-linux-master-2': {
    nodes: [
      { name: '멀틱스', sub: '크고 복잡함' },
      { name: '유닉스 1969', sub: '켄 톰슨' },
      { name: 'C로 재작성 1973', sub: '데니스 리치' },
      { name: 'BSD', sub: '버클리' },
      { name: 'System V', sub: 'AT&T' },
    ],
    steps: [
      { active: [0], text: '벨 연구소가 복잡한 멀틱스에서 손을 뗐습니다' },
      { active: [0, 1], text: '켄 톰슨이 작고 단순한 유닉스를 새로 만들었습니다' },
      { active: [1, 2], text: 'C 언어로 다시 써서 이식성을 얻었습니다' },
      { active: [2, 3], text: '버클리 대학의 BSD 갈래가 생겼습니다' },
      { active: [2, 4], text: 'AT&T의 System V 갈래가 상용으로 이어졌습니다' },
    ],
  },
  'w1d2-join-linux-master-2': {
    nodes: [
      { name: 'GNU 1983', sub: '도구는 있고 커널이 없음' },
      { name: '리눅스 커널 1991', sub: '커널은 있고 도구가 없음' },
      { name: 'GNU/Linux', sub: '완성된 운영체제' },
    ],
    steps: [
      { active: [0], text: '스톨먼의 GNU는 GCC, bash 같은 도구를 만들었지만 커널이 늦었습니다' },
      { active: [1], text: '리누스가 MINIX에 자극받아 커널을 새로 만들었습니다' },
      { active: [0, 1], text: '1992년 커널이 GPL로 바뀌며 둘을 함께 배포하기 쉬워졌습니다' },
      { active: [2], text: '도구와 커널이 합쳐져 GNU/Linux가 됐습니다' },
    ],
  },
  'w1d4-family-linux-master-2': {
    nodes: [
      { name: 'Fedora', sub: '실험장' },
      { name: 'CentOS Stream', sub: 'RHEL의 앞단' },
      { name: 'RHEL', sub: '상용 안정판' },
      { name: 'Rocky · Alma', sub: 'RHEL 호환 무료판' },
    ],
    steps: [
      { active: [0], text: '새 기술은 먼저 Fedora에 들어갑니다' },
      { active: [0, 1], text: '다음 RHEL 후보가 CentOS Stream에 미리 공개됩니다' },
      { active: [1, 2], text: '검증된 것이 유료 지원판 RHEL이 됩니다' },
      { active: [2, 3], text: 'Rocky와 Alma가 RHEL과 호환되게 다시 만듭니다' },
    ],
  },
  'w1d5-line-linux-master-2': {
    nodes: [
      { name: '유닉스 1969', sub: '톰슨 · 리치' },
      { name: 'GNU 1983', sub: '스톨먼' },
      { name: 'MINIX 1987', sub: '타넨바움' },
      { name: '리눅스 1991', sub: '토르발스' },
      { name: '배포판', sub: 'GNU/Linux 묶음' },
    ],
    steps: [
      { active: [0], text: '유닉스가 벨 연구소에서 출발했습니다' },
      { active: [0, 1], text: '유닉스 호환의 자유로운 OS를 목표로 GNU가 시작됐습니다' },
      { active: [2], text: '교육용 MINIX가 나왔습니다' },
      { active: [2, 3], text: 'MINIX에 자극받아 리눅스 커널이 만들어졌습니다' },
      { active: [1, 3, 4], text: 'GNU 도구와 커널을 묶어 배포판이 됐습니다' },
    ],
  },
  'w2d1-steps-linux-master-2': {
    nodes: [
      { name: '부팅 매체', sub: 'DVD · USB · PXE' },
      { name: '언어 · 시간대', sub: '키보드' },
      { name: '파티션', sub: '되돌리기 어려움' },
      { name: '네트워크 · 패키지', sub: '호스트명 · 유형' },
      { name: '계정 → 재부팅', sub: 'root · 사용자' },
    ],
    steps: [
      { active: [0], text: '설치 매체로 컴퓨터를 켭니다' },
      { active: [1], text: '언어, 키보드, 시간대를 고릅니다' },
      { active: [2], text: '디스크를 나눕니다. 되돌리기 가장 어려운 단계입니다' },
      { active: [3], text: '네트워크를 정하고 설치할 패키지를 고릅니다' },
      { active: [4], text: 'root 암호와 일반 사용자를 만들고 설치 뒤 재부팅합니다' },
    ],
  },
  'w2d2-fdisk-linux-master-2': {
    nodes: [
      { name: 'fdisk /dev/sdb', sub: '디스크 지정' },
      { name: 'n', sub: '새 파티션' },
      { name: 't', sub: '종류 82 = swap' },
      { name: 'w', sub: '저장' },
      { name: 'q', sub: '취소' },
    ],
    steps: [
      { active: [0], text: '나눌 디스크를 지정해 들어갑니다' },
      { active: [1], text: 'n 으로 번호와 크기(+5G)를 정합니다' },
      { active: [2], text: '스왑으로 쓸 것은 t 로 종류를 바꿉니다' },
      { active: [3], text: 'w 를 눌러야 디스크에 기록됩니다' },
      { active: [4], text: '실수했으면 q 로 나가면 아무것도 바뀌지 않습니다' },
    ],
  },
  'w2d3-journal-linux-master-2': {
    nodes: [
      { name: '저널', sub: '쓸 것을 먼저 기록' },
      { name: '실제 쓰기', sub: '디스크 반영' },
      { name: '완료 표시', sub: '작업 끝' },
      { name: '정전 후 복구', sub: '저널만 확인' },
    ],
    steps: [
      { active: [0], text: '먼저 저널에 "이걸 쓸 것이다"를 적습니다' },
      { active: [1], text: '그다음 실제 파일을 씁니다' },
      { active: [2], text: '다 쓰면 완료를 표시합니다' },
      { active: [0, 3], text: '도중에 전원이 나가도 저널만 확인해 복구합니다' },
    ],
  },
  'w2d3-mount-linux-master-2': {
    nodes: [
      { name: '파티션', sub: '/dev/sdb1' },
      { name: 'mkfs.ext4', sub: '파일 시스템 생성' },
      { name: 'mount /data', sub: '지금 연결' },
      { name: '/etc/fstab', sub: '영구 등록' },
      { name: 'umount', sub: '해제' },
    ],
    steps: [
      { active: [0], text: '나눈 파티션에는 아직 파일을 저장할 수 없습니다' },
      { active: [0, 1], text: 'mkfs 로 파일 시스템을 만듭니다. 기존 내용은 지워집니다' },
      { active: [2], text: 'mount 로 디렉터리에 붙입니다. 재부팅하면 풀립니다' },
      { active: [3], text: 'fstab 에 적고 mount -a 로 시험합니다' },
      { active: [4], text: 'umount 로 뗍니다. 사용 중이면 거부됩니다' },
    ],
  },
  'w2d4-boot-linux-master-2': {
    nodes: [
      { name: '펌웨어', sub: 'BIOS / UEFI · POST' },
      { name: 'GRUB2', sub: '부트로더' },
      { name: '커널', sub: '하드웨어 초기화' },
      { name: 'initramfs', sub: '임시 드라이버' },
      { name: 'systemd', sub: 'PID 1 → 로그인' },
    ],
    steps: [
      { active: [0], text: '전원을 켜면 펌웨어가 하드웨어를 점검하고 부팅 장치를 고릅니다' },
      { active: [1], text: '부트로더가 /boot 의 커널과 initramfs 를 메모리에 올립니다' },
      { active: [2], text: '커널이 하드웨어를 초기화합니다' },
      { active: [2, 3], text: '진짜 루트를 붙일 드라이버를 initramfs 에서 씁니다' },
      { active: [4], text: '첫 프로세스 systemd 가 서비스를 띄워 로그인 화면이 됩니다' },
    ],
  },
  'w2d4-grub-linux-master-2': {
    nodes: [
      { name: '/etc/default/grub', sub: '사람이 고침' },
      { name: 'grub2-mkconfig', sub: '다시 생성' },
      { name: 'grub.cfg', sub: '실제로 읽힘' },
      { name: '부팅 메뉴', sub: 'e 로 한 번만 편집' },
    ],
    steps: [
      { active: [0], text: '타임아웃이나 커널 옵션을 여기서 고칩니다' },
      { active: [1], text: '레드햇은 grub2-mkconfig, 데비안은 update-grub 를 실행합니다' },
      { active: [2], text: 'grub.cfg 가 자동으로 만들어집니다. 직접 고치면 덮어써집니다' },
      { active: [3], text: '메뉴에서 e 로 고친 것은 이번 부팅에만 적용됩니다' },
    ],
  },
  'w2d5-flow-linux-master-2': {
    nodes: [
      { name: '파티션', sub: 'fdisk · gdisk · parted' },
      { name: '파일 시스템', sub: 'mkfs' },
      { name: '마운트', sub: 'mount · fstab' },
      { name: '부팅', sub: 'GRUB2 → 커널' },
      { name: '로그인', sub: 'systemd' },
    ],
    steps: [
      { active: [0], text: '빈 디스크를 나눕니다' },
      { active: [0, 1], text: '나눈 공간에 파일 시스템을 만듭니다' },
      { active: [1, 2], text: '디렉터리에 붙이고 fstab 에 기록합니다' },
      { active: [3], text: '펌웨어가 부트로더를, 부트로더가 커널을 올립니다' },
      { active: [3, 4], text: 'systemd 가 서비스를 띄우면 로그인합니다' },
    ],
  },
  'w3d1-find-linux-master-2': {
    nodes: [
      { name: '별칭', sub: 'alias' },
      { name: '함수 · 내장', sub: 'cd history' },
      { name: 'PATH 검색', sub: '왼쪽부터' },
      { name: 'not found', sub: '못 찾음' },
    ],
    steps: [
      { active: [0], text: '먼저 별칭인지 확인합니다' },
      { active: [1], text: '다음으로 함수와 내장 명령을 확인합니다' },
      { active: [2], text: 'PATH 의 디렉터리를 앞에서부터 뒤집니다' },
      { active: [3], text: '어디에도 없으면 command not found 가 나옵니다' },
    ],
  },
  'w3d2-cp-linux-master-2': {
    nodes: [
      { name: 'docs/', sub: '원본' },
      { name: 'backup 없음', sub: '새 이름' },
      { name: 'backup/ 있음', sub: '기존 폴더' },
      { name: 'backup/docs', sub: '안에 생성' },
    ],
    steps: [
      { active: [0], text: 'cp -r docs backup 을 실행한다고 합시다' },
      { active: [0, 1], text: 'backup 이 없으면 사본의 이름이 backup 이 됩니다' },
      { active: [0, 2, 3], text: 'backup 이 있으면 그 안에 docs 가 생깁니다' },
      { active: [0, 2, 3], text: 'mv 도 같은 규칙이지만 원본 자리는 비고 -r 이 필요 없습니다' },
    ],
  },
  'w3d3-grep-linux-master-2': {
    nodes: [
      { name: '파일', sub: '/etc/passwd' },
      { name: 'grep 패턴', sub: '줄 단위 검사' },
      { name: '일치한 줄', sub: '줄 전체 출력' },
      { name: '', sub: ' wc -l|줄 수' },
    ],
    steps: [
      { active: [0], text: 'grep 은 파일을 한 줄씩 읽습니다' },
      { active: [1], text: '패턴 ^root 는 root 로 시작하는 줄을 뜻합니다' },
      { active: [2], text: '일치한 글자가 아니라 그 줄 전체를 출력합니다' },
      { active: [3], text: '파이프로 넘기면 몇 줄인지 셀 수 있습니다' },
    ],
  },
  'w3d4-sudo-linux-master-2': {
    nodes: [
      { name: '일반 사용자', sub: 'user' },
      { name: '/etc/sudoers', sub: '허용 확인' },
      { name: '명령 하나', sub: 'root 권한' },
      { name: '로그', sub: '누가 무엇을' },
    ],
    steps: [
      { active: [0], text: 'sudo 명령 을 입력하고 자기 비밀번호를 넣습니다' },
      { active: [1], text: 'sudoers 에 허용된 사용자·그룹인지 확인합니다' },
      { active: [2], text: '그 명령 하나만 root 권한으로 실행됩니다' },
      { active: [3], text: '누가 무엇을 했는지 기록이 남습니다' },
    ],
  },
  'w4d1-who-linux-master-2': {
    nodes: [
      { name: 'root?', sub: '거의 검사 안 함' },
      { name: '소유자?', sub: 'user 칸' },
      { name: '소유 그룹?', sub: 'group 칸' },
      { name: '그 밖', sub: 'other 칸' },
    ],
    steps: [
      { active: [0], text: '먼저 root 인지 봅니다. root 는 읽기·쓰기 검사를 받지 않습니다' },
      { active: [1], text: '소유자면 user 칸으로 결정하고 끝납니다' },
      { active: [2], text: '소유자가 아니고 그룹 구성원이면 group 칸으로 결정합니다' },
      { active: [3], text: '둘 다 아니면 other 칸을 적용합니다' },
    ],
  },
  'w4d3-suid-linux-master-2': {
    nodes: [
      { name: 'alice', sub: '일반 사용자' },
      { name: '/usr/bin/passwd', sub: '-rwsr-xr-x root' },
      { name: 'root 권한', sub: '실행 동안만' },
      { name: '/etc/shadow', sub: '암호 저장' },
    ],
    steps: [
      { active: [0, 1], text: 'alice 가 passwd 를 실행합니다' },
      { active: [1, 2], text: 's 가 있어 파일 소유자 root 의 권한으로 돕니다' },
      { active: [2, 3], text: '그 권한으로 alice 가 못 읽는 shadow 를 고칩니다' },
      { active: [0], text: 'passwd 가 끝나면 권한도 끝나고 alice 로 남습니다' },
    ],
  },
  'w4d4-cycle-linux-master-2': {
    nodes: [
      { name: 'mkdir /data', sub: '자리 만들기' },
      { name: 'mount', sub: '장치 → 폴더' },
      { name: 'df -h', sub: '확인' },
      { name: 'umount', sub: '해제' },
    ],
    steps: [
      { active: [0], text: '마운트 지점은 미리 있어야 합니다' },
      { active: [1], text: 'mount /dev/sdb1 /data 로 붙입니다' },
      { active: [2], text: 'df 로 붙었는지와 용량을 봅니다' },
      { active: [3], text: '밖으로 나온 뒤 umount 합니다. 부팅 때 자동은 fstab 에 적습니다' },
    ],
  },
  'w4d5-judge-linux-master-2': {
    nodes: [
      { name: '어느 칸?', sub: '소유자 → 그룹 → 기타' },
      { name: '파일? 폴더?', sub: 'x 의 뜻이 다름' },
      { name: '지우기?', sub: '부모 폴더 w + x' },
      { name: 'Sticky?', sub: '주인만 삭제' },
    ],
    steps: [
      { active: [0], text: '먼저 이 사람이 어느 칸을 적용받는지 정합니다' },
      { active: [1], text: '대상이 파일인지 디렉터리인지 봅니다' },
      { active: [2], text: '삭제라면 파일이 아니라 부모 디렉터리 권한을 봅니다' },
      { active: [3], text: 'Sticky bit 가 있으면 소유자(또는 root)만 지웁니다' },
    ],
  },
  'w5d1-exec-linux-master-2': {
    nodes: [
      { name: '읽기', sub: '한 줄 입력' },
      { name: '쪼개기', sub: '명령 · 옵션 · 인자' },
      { name: '바꾸기', sub: '$변수 · * · 별칭' },
      { name: '찾기', sub: '내장 → PATH' },
      { name: '실행 · 대기', sub: '자식 프로세스' },
    ],
    steps: [
      { active: [0], text: 'ls -l /etc 를 입력하고 엔터를 누릅니다' },
      { active: [1], text: '공백으로 명령, 옵션, 인자를 나눕니다' },
      { active: [2], text: '변수, 와일드카드, 별칭을 실제 값으로 바꿉니다' },
      { active: [3], text: '내장 명령인지 보고, 아니면 PATH 에서 찾습니다' },
      { active: [4], text: '자식 프로세스로 실행하고 끝나기를 기다립니다' },
    ],
  },
  'w5d2-export-linux-master-2': {
    nodes: [
      { name: '부모 셸', sub: 'NAME=linux' },
      { name: 'export', sub: 'AGE=30' },
      { name: '자식 셸', sub: 'bash · 스크립트' },
      { name: '부모로 복귀', sub: '값 유지' },
    ],
    steps: [
      { active: [0], text: 'NAME 은 지금 셸에만 있는 셸 변수입니다' },
      { active: [1], text: 'export 한 AGE 는 환경 변수가 됩니다' },
      { active: [1, 2], text: '자식은 AGE 의 복사본을 받고 NAME 은 비어 있습니다' },
      { active: [2, 3], text: '자식에서 값을 바꿔도 부모에는 닿지 않습니다' },
    ],
  },
  'w5d4-pipe-linux-master-2': {
    nodes: [
      { name: 'cut -d: -f7', sub: '셸 필드만' },
      { name: 'sort', sub: '정렬' },
      { name: 'uniq -c', sub: '개수 세기' },
      { name: 'sort -rn', sub: '많은 순' },
    ],
    steps: [
      { active: [0], text: '/etc/passwd 에서 7번째 필드만 뽑습니다' },
      { active: [0, 1], text: 'uniq 는 붙은 줄만 비교하므로 먼저 정렬합니다' },
      { active: [1, 2], text: '같은 줄을 묶어 개수를 붙입니다' },
      { active: [2, 3], text: '개수가 많은 순서로 다시 정렬합니다' },
    ],
  },
  'w5d5-life-linux-master-2': {
    nodes: [
      { name: '로그인 셸', sub: 'passwd 7번째' },
      { name: '설정 읽기', sub: 'profile · bashrc' },
      { name: '해석', sub: '별칭 · * · $VAR' },
      { name: '실행', sub: '방향 연결 · PATH' },
      { name: '로그아웃', sub: '.bash_logout' },
    ],
    steps: [
      { active: [0], text: '/etc/passwd 에 적힌 셸이 뜹니다' },
      { active: [1], text: '설정 파일을 읽어 PATH, PS1 같은 값을 채웁니다' },
      { active: [2], text: '입력한 줄의 별칭, 와일드카드, 변수를 셸이 풉니다' },
      { active: [3], text: '리다이렉션을 연결하고 명령을 실행해 종료 상태를 받습니다' },
      { active: [4], text: '로그아웃하면 이력을 저장하고 .bash_logout 이 실행됩니다' },
    ],
  },
  'w6d1-mode-linux-master-2': {
    nodes: [
      { name: '명령 모드', sub: '이동 · 삭제 · 복사' },
      { name: '입력 모드', sub: '-- INSERT --' },
      { name: 'ex 모드', sub: ': 저장 · 종료' },
    ],
    steps: [
      { active: [0], text: 'vi 를 열면 명령 모드에서 시작합니다' },
      { active: [0, 1], text: 'i, a, o 를 누르면 입력 모드로 갑니다' },
      { active: [1, 0], text: 'ESC 를 누르면 명령 모드로 돌아옵니다' },
      { active: [0, 2], text: ': 를 누르면 ex 모드, 엔터를 치면 다시 명령 모드입니다' },
    ],
  },
  'w6d3-fork-linux-master-2': {
    nodes: [
      { name: '셸', sub: '부모' },
      { name: 'fork', sub: '복제된 자식' },
      { name: 'exec', sub: 'ls 로 교체' },
      { name: 'exit', sub: '종료 상태' },
      { name: 'wait', sub: '부모가 거둠' },
    ],
    steps: [
      { active: [0], text: '셸에 ls 를 입력합니다' },
      { active: [0, 1], text: 'fork 로 셸을 복제한 자식이 생기고 새 PID 를 받습니다' },
      { active: [2], text: 'exec 로 자식이 ls 가 됩니다. PID 는 그대로입니다' },
      { active: [3], text: 'ls 가 끝나면 종료 상태만 남습니다. 이때가 좀비 상태입니다' },
      { active: [4, 0], text: '부모 셸이 종료 상태를 거두면 흔적 없이 사라집니다' },
    ],
  },
  'w6d3-job-linux-master-2': {
    nodes: [
      { name: '포그라운드', sub: '터미널 차지' },
      { name: '정지', sub: 'Stopped' },
      { name: '백그라운드', sub: 'Running' },
    ],
    steps: [
      { active: [0], text: 'sleep 300 을 실행하면 터미널을 붙잡습니다' },
      { active: [1], text: 'Ctrl+Z 를 누르면 정지하고 작업 목록에 남습니다' },
      { active: [2], text: 'bg 를 치면 뒤에서 다시 돕니다' },
      { active: [2, 0], text: 'fg 를 치면 다시 앞으로 가져옵니다' },
    ],
  },
  'w6d5-stop-linux-master-2': {
    nodes: [
      { name: 'ps -ef', sub: 'PID · PPID 확인' },
      { name: 'kill PID', sub: 'TERM 15' },
      { name: 'ps -p', sub: '남았는지 확인' },
      { name: 'kill -9', sub: '강제 종료' },
    ],
    steps: [
      { active: [0], text: '먼저 PID 와 PPID, 상태를 확인합니다' },
      { active: [1], text: '15번으로 정리할 기회를 줍니다' },
      { active: [2], text: '아직 남아 있는지 확인합니다' },
      { active: [3], text: '그래도 남으면 9번을 씁니다. 좀비라면 부모를 봅니다' },
    ],
  },
  'w7d2-apt-linux-master-2': {
    nodes: [
      { name: '저장소', sub: '목록 · 파일' },
      { name: 'apt update', sub: '목록 갱신' },
      { name: '목록 사본', sub: '/var/lib/apt/lists' },
      { name: 'apt upgrade', sub: '실제 설치' },
    ],
    steps: [
      { active: [0], text: '저장소 서버에 새 버전이 올라옵니다' },
      { active: [0, 1, 2], text: 'apt update 가 목록만 내 컴퓨터에 받아 옵니다' },
      { active: [2], text: '아직 설치된 패키지는 그대로입니다' },
      { active: [2, 0, 3], text: 'apt upgrade 가 목록을 보고 파일을 받아 설치합니다' },
    ],
  },
  'w7d2-src-linux-master-2': {
    nodes: [
      { name: 'tar -zxvf', sub: '압축 해제' },
      { name: './configure', sub: 'Makefile 생성' },
      { name: 'make', sub: '컴파일' },
      { name: 'make install', sub: '복사 · root' },
    ],
    steps: [
      { active: [0], text: '소스 묶음을 풉니다' },
      { active: [1], text: '시스템을 검사하고 Makefile 을 만듭니다' },
      { active: [2], text: 'Makefile 을 읽어 실행 파일을 만듭니다' },
      { active: [3], text: '결과물을 /usr/local 아래 제자리에 복사합니다' },
    ],
  },
  'w7d3-udev-linux-master-2': {
    nodes: [
      { name: 'USB 연결', sub: '꽂기' },
      { name: '커널', sub: '감지' },
      { name: 'udev', sub: '규칙 적용' },
      { name: '/dev/sdb', sub: '파일' },
    ],
    steps: [
      { active: [0], text: 'USB 메모리를 꽂습니다' },
      { active: [1], text: '커널이 새 장치를 알립니다' },
      { active: [2], text: 'udev 가 규칙에 따라 이름과 권한을 정합니다' },
      { active: [3], text: '/dev 아래에 파일이 생깁니다. 뽑으면 지워집니다' },
    ],
  },
  'w7d4-print-linux-master-2': {
    nodes: [
      { name: 'lpr', sub: '작업 맡기기' },
      { name: 'cupsd', sub: '번호 · 대기열' },
      { name: '필터', sub: '형식 변환' },
      { name: '백엔드', sub: 'usb · ipp' },
      { name: '프린터', sub: '출력' },
    ],
    steps: [
      { active: [0], text: 'lpr report.txt 를 실행하면 맡기고 바로 끝납니다' },
      { active: [1], text: 'cupsd 가 /var/spool/cups 에 저장하고 번호를 붙입니다' },
      { active: [2], text: '필터가 프린터가 아는 형식으로 바꿉니다' },
      { active: [3, 4], text: '백엔드가 맞는 길로 프린터에 보냅니다' },
    ],
  },
  'w8d1-msg-linux-master-2': {
    nodes: [
      { name: 'X 클라이언트', sub: 'xterm · gedit' },
      { name: '요청 · 응답', sub: 'X 프로토콜' },
      { name: 'X 서버', sub: '화면 · 키보드' },
    ],
    steps: [
      { active: [0, 1, 2], text: '클라이언트가 창을 그려 달라고 요청합니다' },
      { active: [2, 1, 0], text: '서버가 물어본 정보에 응답합니다' },
      { active: [2, 1, 0], text: '키를 누르면 서버가 이벤트를 보냅니다' },
      { active: [2, 1, 0], text: '처리할 수 없으면 서버가 오류를 보냅니다' },
    ],
  },
  'w8d4-ssh-linux-master-2': {
    nodes: [
      { name: '원격 xclock', sub: '클라이언트' },
      { name: 'localhost:10', sub: '가짜 디스플레이' },
      { name: 'SSH 터널', sub: '암호화' },
      { name: '내 X 서버', sub: ':0' },
    ],
    steps: [
      { active: [0], text: 'ssh -X 로 접속해 xclock 을 실행합니다' },
      { active: [0, 1], text: 'DISPLAY 는 sshd 가 만든 localhost:10.0 입니다' },
      { active: [1, 2], text: '그리기 요청이 SSH 연결을 타고 갑니다' },
      { active: [2, 3], text: '내 PC 화면에 시계가 뜹니다' },
    ],
  },
  'w9d1-encap-linux-master-2': {
    nodes: [
      { name: '데이터', sub: '응용' },
      { name: '+ TCP', sub: '세그먼트' },
      { name: '+ IP', sub: '패킷' },
      { name: '+ MAC · FCS', sub: '프레임' },
      { name: '비트', sub: '물리' },
    ],
    steps: [
      { active: [0], text: '응용 계층이 데이터를 만듭니다' },
      { active: [1], text: '전송 계층이 포트 번호가 든 헤더를 붙입니다' },
      { active: [2], text: '네트워크 계층이 IP 주소를 붙입니다' },
      { active: [3], text: '데이터링크 계층이 MAC 주소와 검사 값을 붙입니다' },
      { active: [4], text: '비트로 내보냅니다. 받는 쪽은 거꾸로 벗깁니다' },
    ],
  },
  'w9d3-sub-linux-master-2': {
    nodes: [
      { name: '마스크 192', sub: '마지막 옥텟' },
      { name: '256-192', sub: '블록 64' },
      { name: '경계 긋기', sub: '0 · 64 · 128 · 192' },
      { name: '100 은?', sub: '.64 블록' },
      { name: '호스트', sub: '.65 ~ .126' },
    ],
    steps: [
      { active: [0], text: '192.168.10.100 /26 의 마스크 마지막 값은 192 입니다' },
      { active: [1], text: '256 에서 빼면 블록 크기 64 입니다' },
      { active: [2], text: '64씩 끊어 경계를 긋습니다' },
      { active: [3], text: '100 은 64 ~ 127 칸이므로 네트워크 주소는 .64 입니다' },
      { active: [4], text: '방송 주소 .127 을 빼면 호스트는 .65 ~ .126, 62개입니다' },
    ],
  },
  'w9d4-ping-linux-master-2': {
    nodes: [
      { name: '127.0.0.1', sub: '나 자신' },
      { name: '내 IP', sub: '랜카드' },
      { name: '게이트웨이', sub: '출구' },
      { name: '8.8.8.8', sub: '바깥' },
      { name: '이름', sub: 'DNS' },
    ],
    steps: [
      { active: [0], text: '루프백으로 네트워크 기능을 확인합니다' },
      { active: [1], text: '내 주소가 들어갔는지 확인합니다' },
      { active: [2], text: '케이블과 마스크 설정을 확인합니다' },
      { active: [3], text: '실패하면 기본 게이트웨이를 봅니다' },
      { active: [4], text: '여기만 실패하면 resolv.conf 를 봅니다' },
    ],
  },
  'w9d5-web-linux-master-2': {
    nodes: [
      { name: '이름 → IP', sub: 'hosts · DNS' },
      { name: '안 · 밖', sub: '넷마스크' },
      { name: 'ARP', sub: '게이트웨이 MAC' },
      { name: '캡슐화', sub: '프레임' },
      { name: '라우팅', sub: 'IP 유지' },
      { name: 'TCP', sub: '3-way · 80' },
    ],
    steps: [
      { active: [0], text: '/etc/hosts 를 보고 없으면 DNS 서버에 묻습니다' },
      { active: [1], text: '목적지가 내 망 밖인지 판단합니다' },
      { active: [2], text: '게이트웨이의 MAC 주소를 알아냅니다' },
      { active: [3], text: '헤더를 붙여 프레임으로 내보냅니다' },
      { active: [4], text: 'IP 는 그대로, MAC 은 구간마다 바뀝니다' },
      { active: [5], text: '연결을 맺고 HTTP 를 요청합니다' },
    ],
  },
  'w10d1-mail-linux-master-2': {"nodes": [{"name": "MUA", "sub": "작성하는 사용자 프로그램"}, {"name": "보내는 쪽 MTA", "sub": "Sendmail, Postfix"}, {"name": "받는 쪽 MTA", "sub": "서버 간 전달"}, {"name": "MDA와 사서함", "sub": "/var/spool/mail/사용자명"}, {"name": "받는 사람의 MUA", "sub": "POP3 또는 IMAP"}], "steps": [{"active": [0, 1], "text": "MUA 가 SMTP(25)로 보내는 쪽 MTA 에 메일을 넘깁니다"}, {"active": [1, 2], "text": "MTA 끼리 주고받는 것도 SMTP 입니다"}, {"active": [2, 3], "text": "MDA 가 받는 사람의 사서함에 배달해 둡니다"}, {"active": [3, 4], "text": "받는 사람은 POP3(110) 또는 IMAP(143)으로 가져가 읽습니다"}]},
  'w10d2-lookup-linux-master-2': {"nodes": [{"name": "내 컴퓨터", "sub": "/etc/resolv.conf 의 8.8.8.8"}, {"name": "캐싱 서버", "sub": "대신 물어보고 기억"}, {"name": "루트 서버", "sub": "계층의 꼭대기"}, {"name": "com TLD 서버", "sub": "최상위 도메인 담당"}, {"name": "example.com 권한 서버", "sub": "정보를 실제로 가짐"}], "steps": [{"active": [0, 1], "text": "① 내 컴퓨터가 캐싱 서버에 최종 답을 달라고 묻습니다(재귀 질의)"}, {"active": [1, 2], "text": "② 캐싱 서버가 루트에 묻고, 루트는 com 을 맡은 서버의 위치만 알려 줍니다"}, {"active": [1, 3], "text": "③ com TLD 서버는 example.com 을 아는 네임서버를 알려 줍니다"}, {"active": [1, 4], "text": "④ 권한 서버가 93.184.216.34 라는 답을 줍니다(반복 질의)"}, {"active": [0, 1], "text": "⑤ 답을 전달하고 TTL 동안 기억해 두므로 다음 조회는 빠릅니다"}]},
  'w10d3-ftp-linux-master-2': {"nodes": [{"name": "클라이언트", "sub": "FTP 를 요청하는 쪽"}, {"name": "서버 21번", "sub": "제어 연결"}, {"name": "서버 20번", "sub": "능동 모드의 데이터"}, {"name": "서버 높은 포트", "sub": "수동 모드의 데이터"}], "steps": [{"active": [0, 1], "text": "두 모드 모두 제어 연결은 클라이언트가 서버 21번으로 겁니다"}, {"active": [2, 0], "text": "능동 모드: 서버가 20번 포트에서 클라이언트로 데이터 연결을 겁니다"}, {"active": [0], "text": "밖에서 안으로 들어오는 연결이라 클라이언트 방화벽에 막히기 쉽습니다"}, {"active": [0, 3], "text": "수동 모드: 서버가 알려 준 높은 포트로 클라이언트가 데이터 연결을 겁니다"}, {"active": [3], "text": "안에서 밖으로 나가는 연결이라 방화벽을 잘 통과합니다"}]},
  'w10d4-nfs-linux-master-2': {"nodes": [{"name": "서버", "sub": "/etc/exports"}, {"name": "exportfs", "sub": "설정 반영"}, {"name": "showmount -e", "sub": "클라이언트에서 목록 확인"}, {"name": "클라이언트", "sub": "mount -t nfs 서버:/data /mnt"}], "steps": [{"active": [0], "text": "서버가 /etc/exports 에 내보낼 디렉터리와 허용 대상, 옵션을 적습니다"}, {"active": [0, 1], "text": "exportfs -r 로 설정을 반영합니다. 고친 것만으로는 반영되지 않습니다"}, {"active": [2, 3], "text": "클라이언트가 showmount -e 로 서버가 내놓은 목록을 봅니다"}, {"active": [3], "text": "mount -t nfs 로 마운트해 내 디렉터리처럼 씁니다"}]},
  'w11d1-failover-linux-master-2': {"nodes": [{"name": "사용자", "sub": "VIP 로 접속"}, {"name": "주 서버", "sub": "평소에 일하는 노드"}, {"name": "대기 서버", "sub": "이어받을 준비"}, {"name": "하트비트", "sub": "나 살아 있다 신호"}], "steps": [{"active": [0, 1], "text": "평소에는 주 서버가 요청을 처리합니다"}, {"active": [1, 2, 3], "text": "두 노드가 하트비트를 주고받으며 서로 감시합니다"}, {"active": [2, 3], "text": "주 서버가 멈추면 신호가 끊기고 대기 서버가 알아챕니다"}, {"active": [0, 2], "text": "장애 극복(failover): 대기 서버가 역할을 넘겨받아 서비스가 이어집니다"}, {"active": [1, 2], "text": "고친 뒤 원래대로 되돌리는 것이 장애 복구(failback)입니다"}]},
  'w11d5-xssh-linux-master-2': {"nodes": [{"name": "이름 풀이", "sub": "/etc/hosts, 없으면 resolv.conf 의 DNS"}, {"name": "SSH 연결", "sub": "22번 포트 TCP 와 암호화 세션"}, {"name": "원격 프로그램", "sub": "서버에서 실행"}, {"name": "내 PC 의 X 서버", "sub": "화면과 입력장치"}], "steps": [{"active": [0], "text": "① 이름을 /etc/hosts 에서 찾고, 없으면 /etc/resolv.conf 의 DNS 서버에 묻습니다"}, {"active": [1], "text": "② 22번 포트로 TCP 연결을 맺고 그 위에 암호화된 SSH 세션이 열립니다"}, {"active": [2, 3], "text": "③ 서버에서 실행한 프로그램이 내 PC 의 X 서버에 창을 그려 달라고 요청합니다"}, {"active": [2, 3], "text": "SSH 로는 원격이 서버지만 X 로는 내 PC 가 서버입니다. 서버와 클라이언트가 엇갈립니다"}]},
};

export const PICKS: Record<string, PickData> = {
  'w1d1-duty-linux-master-2': {
    boxes: [
      { name: '프로세스', sub: 'CPU 배분' },
      { name: '메모리', sub: '나눠 주고 회수' },
      { name: '파일 시스템', sub: '파일과 디렉터리' },
      { name: '장치', sub: '드라이버' },
      { name: '네트워크', sub: '패킷 처리' },
    ],
    options: [
      { label: '프로그램 실행 순서', on: [0], note: '어떤 프로그램을 언제 CPU에 올릴지 커널이 정합니다.' },
      { label: '메모리가 모자람', on: [1], note: '가상 메모리와 스왑으로 관리합니다.' },
      { label: '파일 저장', on: [2, 3], note: '파일 시스템이 위치를 정하고 디스크 드라이버가 씁니다.' },
      { label: '웹 접속', on: [3, 4], note: 'TCP/IP 스택과 네트워크 카드 드라이버가 일합니다.' },
    ],
  },
  'w1d1-module-linux-master-2': {
    boxes: [
      { name: 'lsmod', sub: '목록' },
      { name: 'modinfo', sub: '설명 · 의존 관계' },
      { name: 'modprobe', sub: '의존성까지 올림' },
      { name: 'insmod', sub: '파일 하나만 올림' },
      { name: 'rmmod', sub: '내림' },
    ],
    options: [
      { label: '뭐가 올라와 있나', on: [0], note: 'lsmod 로 모듈 목록과 Used by 를 봅니다.' },
      { label: '모듈 올리기', on: [2], note: '의존 모듈까지 처리하는 modprobe 를 씁니다.' },
      { label: '파일 경로로 올리기', on: [3], note: 'insmod 는 의존성을 풀어 주지 않습니다.' },
      { label: '모듈 내리기', on: [4], note: 'Used by 가 0이 아니면 내릴 수 없습니다.' },
      { label: '모듈 정보', on: [1], note: 'modinfo 로 설명과 파일 위치를 확인합니다.' },
    ],
  },
  'w1d3-scope-linux-master-2': {
    boxes: [
      { name: '고친 파일', sub: '원본 수정분' },
      { name: '라이브러리 전체', sub: '새 파일 포함' },
      { name: '붙여 쓴 내 코드', sub: '결합 결과물' },
      { name: '서버로만 제공', sub: '네트워크 이용자' },
    ],
    options: [
      { label: 'AGPL', on: [0, 1, 2, 3], note: '네트워크로 서비스만 해도 소스 공개 의무가 생깁니다.' },
      { label: 'GPL', on: [0, 1, 2], note: '배포할 때 결합물 전체를 공개합니다.' },
      { label: 'LGPL', on: [0, 1], note: '라이브러리는 공개하지만 링크한 내 코드는 면제입니다.' },
      { label: 'MPL', on: [0], note: '수정한 파일만 공개하면 됩니다.' },
      { label: 'BSD·MIT·Apache', on: [], note: '소스 공개 의무가 없습니다. 저작권 고지만 남깁니다.' },
    ],
  },
  'w1d3-case-linux-master-2': {
    boxes: [
      { name: '소스 공개 의무 있음', sub: 'GPL 계열 조건' },
      { name: '의무 없음', sub: '조건 미발생' },
    ],
    options: [
      { label: '고쳐서 사내 사용', on: [1], note: '배포가 아니므로 공개하지 않아도 됩니다.' },
      { label: '고쳐서 고객에게 판매', on: [0], note: '산 사람에게 소스를 줘야 합니다.' },
      { label: 'LGPL 링크만', on: [1], note: '내 코드는 공개하지 않아도 됩니다.' },
      { label: 'AGPL 웹 서비스', on: [0], note: '배포하지 않아도 이용자에게 공개합니다.' },
      { label: 'MIT 코드 상용화', on: [1], note: '저작권 표시와 라이선스 문구만 남깁니다.' },
    ],
  },
  'w1d4-layer-linux-master-2': {
    boxes: [
      { name: '응용 소프트웨어', sub: '브라우저 · 오피스' },
      { name: '데스크톱 환경', sub: 'GNOME · KDE' },
      { name: '패키지 관리자', sub: 'dnf · apt' },
      { name: 'GNU 도구', sub: 'bash · cp · gcc' },
      { name: '리눅스 커널', sub: '하드웨어 제어' },
    ],
    options: [
      { label: '커널', on: [4], note: '모든 배포판이 같은 리눅스 커널을 씁니다.' },
      { label: '기본 도구', on: [3], note: '셸과 명령 대부분은 GNU 도구입니다.' },
      { label: '계열을 가르는 것', on: [2], note: '패키지 형식과 관리 도구가 다릅니다.' },
      { label: '배포판 전체', on: [0, 1, 2, 3, 4], note: '이 모두를 하나로 묶은 것이 배포판입니다.' },
    ],
  },
  'w1d5-tool-linux-master-2': {
    boxes: [
      { name: '레드햇 계열', sub: '.rpm · rpm / dnf' },
      { name: '데비안 계열', sub: '.deb · dpkg / apt' },
      { name: '수세 계열', sub: '.rpm · rpm / zypper' },
    ],
    options: [
      { label: 'dnf', on: [0], note: 'Fedora, RHEL, Rocky, Alma 입니다.' },
      { label: 'apt', on: [1], note: 'Debian, Ubuntu, Mint 입니다.' },
      { label: 'zypper', on: [2], note: 'SLES, openSUSE 입니다.' },
      { label: '.rpm 파일', on: [0, 2], note: 'RPM은 레드햇과 수세 둘 다 씁니다.' },
    ],
  },
  'w2d1-media-linux-master-2': {
    boxes: [
      { name: 'DVD/ISO', sub: '표준 설치' },
      { name: 'USB', sub: 'ISO를 구워 부팅' },
      { name: 'PXE', sub: '네트워크 부팅' },
      { name: 'Live', sub: '설치 없이 실행' },
    ],
    options: [
      { label: '광학 드라이브 없는 PC', on: [1], note: 'ISO를 USB에 써서 부팅합니다.' },
      { label: '여러 대 한꺼번에', on: [2], note: '네트워크로 부팅해 설치합니다.' },
      { label: '먼저 써보기', on: [3], note: '디스크에 쓰지 않아 끄면 사라집니다.' },
      { label: '망가진 시스템 복구', on: [3], note: 'Live 로 부팅해 디스크를 손봅니다.' },
    ],
  },
  'w2d2-mbr-linux-master-2': {
    boxes: [
      { name: '부트로더 코드', sub: '446바이트' },
      { name: '파티션 테이블', sub: '16바이트 × 4칸' },
      { name: '서명', sub: '2바이트' },
      { name: 'GPT 표와 사본', sub: '128칸 이상' },
    ],
    options: [
      { label: 'BIOS가 읽는 곳', on: [0], note: 'MBR 앞부분의 부트로더를 읽습니다.' },
      { label: '주 파티션이 4개인 이유', on: [1], note: '64바이트에 16바이트 칸이 넷뿐입니다.' },
      { label: '2TB 한계', on: [1], note: '위치와 크기를 32비트 섹터 수로 적습니다.' },
      { label: 'GPT의 해결', on: [3], note: '64비트로 적고 디스크 끝에 사본을 둡니다.' },
    ],
  },
  'w2d2-dev-linux-master-2': {
    boxes: [
      { name: '/dev/sda', sub: '첫 디스크 전체' },
      { name: 'sda1 ~ sda4', sub: '주 · 확장' },
      { name: 'sda5 ~', sub: '논리' },
      { name: '/dev/nvme0n1p1', sub: 'NVMe 첫 파티션' },
    ],
    options: [
      { label: 'fdisk 대상', on: [0], note: 'fdisk 에는 디스크 전체를 적습니다.' },
      { label: '확장 파티션', on: [1], note: '논리를 담는 껍데기라 파일을 직접 못 넣습니다.' },
      { label: '논리 파티션 번호', on: [2], note: '주 파티션 수와 상관없이 5번부터입니다.' },
      { label: 'NVMe SSD', on: [3], note: '파티션 번호 앞에 p 가 붙습니다.' },
    ],
  },
  'w2d3-link-linux-master-2': {
    boxes: [
      { name: 'a.txt', sub: '원본 이름' },
      { name: 'hard.txt', sub: '하드 링크' },
      { name: 'soft.txt', sub: '심볼릭 링크' },
      { name: 'inode 1311', sub: '데이터 정보' },
    ],
    options: [
      { label: '하드 링크', on: [0, 1, 3], note: '같은 inode를 함께 가리킵니다.' },
      { label: '심볼릭 링크', on: [2], note: '별도 inode에 원본 경로만 담습니다.' },
      { label: 'a.txt 를 지움', on: [1, 3], note: 'hard.txt 로는 읽히고 soft.txt 는 끊어집니다.' },
      { label: '다른 파일 시스템으로', on: [2], note: '심볼릭 링크만 가능합니다.' },
    ],
  },
  'w2d4-level-linux-master-2': {
    boxes: [
      { name: 'poweroff', sub: '런레벨 0' },
      { name: 'rescue', sub: '런레벨 1' },
      { name: 'multi-user', sub: '런레벨 3' },
      { name: 'graphical', sub: '런레벨 5' },
      { name: 'reboot', sub: '런레벨 6' },
    ],
    options: [
      { label: '텍스트 서버', on: [2], note: 'GUI 없는 다중 사용자 모드입니다.' },
      { label: 'GUI 데스크톱', on: [3], note: 'X 윈도가 있는 모드입니다.' },
      { label: '복구 작업', on: [1], note: '단일 사용자 모드입니다.' },
      { label: '끄기 · 재시작', on: [0, 4], note: '기본값으로 두면 안 되는 두 값입니다.' },
    ],
  },
  'w2d5-cmd-linux-master-2': {
    boxes: [
      { name: '나누기', sub: 'fdisk' },
      { name: '초기화', sub: 'mkfs · mkswap' },
      { name: '사용 시작', sub: 'mount · swapon' },
      { name: '사용 중지', sub: 'umount · swapoff' },
      { name: '확인', sub: 'df · free' },
    ],
    options: [
      { label: '일반 파티션 준비', on: [0, 1, 2], note: 'fdisk → mkfs → mount 순입니다.' },
      { label: 'swap 준비', on: [0, 1, 2], note: 'fdisk 에서 t 로 82 → mkswap → swapon 입니다.' },
      { label: '떼어내기', on: [3], note: 'umount 또는 swapoff 를 씁니다.' },
      { label: '상태 보기', on: [4], note: '파일 시스템은 df, swap 은 free 로 봅니다.' },
    ],
  },
  'w3d1-cmd-linux-master-2': {
    boxes: [
      { name: 'ls', sub: '명령어' },
      { name: '-l', sub: '옵션' },
      { name: '/home', sub: '인자' },
    ],
    options: [
      { label: '무엇을', on: [0], note: '실행할 프로그램 이름입니다.' },
      { label: '어떻게', on: [1], note: '동작 방식을 바꿉니다. 보통 - 로 시작합니다.' },
      { label: '무엇에 대해', on: [2], note: '파일이나 디렉터리 같은 대상입니다.' },
      { label: 'ls 만 입력', on: [0], note: '옵션과 인자는 생략할 수 있습니다.' },
    ],
  },
  'w3d1-path-linux-master-2': {
    boxes: [
      { name: '/', sub: '루트' },
      { name: 'home', sub: '디렉터리' },
      { name: 'user', sub: '현재 위치' },
      { name: 'docs/a.txt', sub: '아래' },
      { name: 'user2/b.txt', sub: '옆' },
    ],
    options: [
      { label: '절대 경로 /home/user/docs/a.txt', on: [0, 1], note: '/ 에서 시작해 끝까지 적습니다.' },
      { label: '상대 경로 docs/a.txt', on: [2, 3], note: '현재 위치에서 아래로 내려갑니다.' },
      { label: '상대 경로 ../user2/b.txt', on: [1, 2, 4], note: '한 칸 올라갔다가 내려갑니다.' },
    ],
  },
  'w3d2-ls-linux-master-2': {
    boxes: [
      { name: '첫 글자', sub: '파일 종류' },
      { name: '권한', sub: 'rwx 9칸' },
      { name: '링크 수', sub: '이름 개수' },
      { name: '소유자 · 그룹', sub: 'user group' },
      { name: '크기 · 시간', sub: '바이트 · mtime' },
    ],
    options: [
      { label: 'd, -, l 구분', on: [0], note: '맨 앞 한 글자가 파일 종류입니다.' },
      { label: '누구 것인가', on: [3], note: '소유자와 소유 그룹입니다.' },
      { label: '언제 고쳤나', on: [4], note: 'ls -l 의 시각은 마지막 수정 시각입니다.' },
      { label: 'ls -lh', on: [4], note: '크기를 KB, MB 로 보여 줍니다.' },
    ],
  },
  'w3d3-mtime-linux-master-2': {
    boxes: [
      { name: '0~6일', sub: '최근' },
      { name: '7일', sub: '딱 그 날' },
      { name: '8일 이상', sub: '오래됨' },
    ],
    options: [
      { label: '-mtime -7', on: [0], note: '최근 7일 안에 수정된 파일입니다.' },
      { label: '-mtime 7', on: [1], note: '7일 이상 8일 미만 전에 수정된 파일입니다.' },
      { label: '-mtime +7', on: [2], note: '만 8일 이상 지난 파일입니다.' },
    ],
  },
  'w3d4-passwd-linux-master-2': {
    boxes: [
      { name: '이름 : x', sub: '① ②' },
      { name: 'UID : GID', sub: '③ ④' },
      { name: '설명', sub: '⑤' },
      { name: '홈 디렉터리', sub: '⑥' },
      { name: '로그인 셸', sub: '⑦' },
    ],
    options: [
      { label: '암호는 어디에', on: [0], note: 'x 는 실제 암호가 /etc/shadow 에 있다는 표시입니다.' },
      { label: 'root 판별', on: [1], note: 'UID 0 이면 이름과 상관없이 root 입니다.' },
      { label: '로그인 막기', on: [4], note: '셸을 /sbin/nologin 으로 바꿉니다.' },
      { label: '필드 수', on: [0, 1, 2, 3, 4], note: '설명이 비어도 콜론은 남아 언제나 7개입니다.' },
    ],
  },
  'w3d4-useradd-linux-master-2': {
    boxes: [
      { name: '-u', sub: 'UID ③' },
      { name: '-g / -G', sub: '기본 / 보조 그룹' },
      { name: '-c', sub: '설명 ⑤' },
      { name: '-d', sub: '홈 ⑥' },
      { name: '-s', sub: '셸 ⑦' },
    ],
    options: [
      { label: 'UID 지정', on: [0], note: '-u 로 사용자 번호를 정합니다.' },
      { label: '그룹 지정', on: [1], note: '소문자 -g 는 기본, 대문자 -G 는 보조 그룹입니다.' },
      { label: '홈 위치와 셸', on: [3, 4], note: '-d 와 -s 로 정합니다.' },
      { label: '설명 붙이기', on: [2], note: '-c 가 다섯 번째 필드를 채웁니다.' },
    ],
  },
  'w3d5-map-linux-master-2': {
    boxes: [
      { name: '이동', sub: 'pwd · cd · ls' },
      { name: '보기', sub: 'cat · less · tail' },
      { name: '바꾸기', sub: 'cp · mv · rm' },
      { name: '찾기', sub: 'find · grep' },
      { name: '계정', sub: 'useradd · sudo' },
    ],
    options: [
      { label: '지금 어디인지', on: [0], note: 'pwd 로 확인합니다.' },
      { label: '로그 지켜보기', on: [1], note: 'tail -f 를 씁니다.' },
      { label: '폴더 통째 복사', on: [2], note: 'cp -r 을 씁니다.' },
      { label: '글자가 든 줄 찾기', on: [3], note: 'grep 을 씁니다.' },
      { label: '권한 빌리기', on: [4], note: 'sudo 로 명령 하나만 실행합니다.' },
    ],
  },
  'w4d1-dir-linux-master-2': {
    boxes: [
      { name: 'r', sub: '목록 보기 · 읽기' },
      { name: 'w', sub: '만들고 지우기 · 고치기' },
      { name: 'x', sub: '들어가기 · 실행' },
    ],
    options: [
      { label: '디렉터리에 cd', on: [2], note: 'x 가 있어야 들어갑니다.' },
      { label: '디렉터리에서 ls -l', on: [0, 2], note: 'r 로 이름을 읽고 x 로 정보에 닿습니다.' },
      { label: '파일 만들기 · 지우기', on: [1, 2], note: 'w 는 x 와 함께 있어야 쓸 수 있습니다.' },
      { label: '스크립트 실행', on: [0, 2], note: '셸이 내용을 읽어야 해서 r 도 필요합니다.' },
    ],
  },
  'w4d1-octal-linux-master-2': {
    boxes: [
      { name: 'r', sub: '4' },
      { name: 'w', sub: '2' },
      { name: 'x', sub: '1' },
    ],
    options: [
      { label: '7', on: [0, 1, 2], note: '4+2+1, rwx 입니다.' },
      { label: '6', on: [0, 1], note: '4+2, rw- 입니다.' },
      { label: '5', on: [0, 2], note: '4+1, r-x 입니다.' },
      { label: '4', on: [0], note: 'r-- 입니다.' },
      { label: '0', on: [], note: '--- 로 아무 권한이 없습니다.' },
    ],
  },
  'w4d2-umask-linux-master-2': {
    boxes: [
      { name: '파일 결과', sub: '666 에서 끔' },
      { name: '디렉터리 결과', sub: '777 에서 끔' },
    ],
    options: [
      { label: '022', on: [0, 1], note: '파일 644, 디렉터리 755 입니다.' },
      { label: '002', on: [0, 1], note: '파일 664, 디렉터리 775 입니다.' },
      { label: '077', on: [0, 1], note: '파일 600, 디렉터리 700 입니다.' },
      { label: '033', on: [0, 1], note: '파일 644, 디렉터리 744 입니다. 파일은 633이 아닙니다.' },
      { label: '027', on: [0, 1], note: '파일 640, 디렉터리 750 입니다.' },
    ],
  },
  'w4d3-sticky-linux-master-2': {
    boxes: [
      { name: 'bob 의 읽기', sub: '파일 권한이 결정' },
      { name: '삭제 · 이름 변경', sub: '소유자 · root' },
      { name: '새 파일 만들기', sub: '디렉터리 w' },
    ],
    options: [
      { label: '/tmp (1777)', on: [0, 2], note: '남의 파일은 못 지우지만 만들 수는 있습니다.' },
      { label: '777 디렉터리', on: [0, 1, 2], note: '남의 파일도 지울 수 있어 위험합니다.' },
      { label: '파일 소유자', on: [1], note: '자기 파일은 지울 수 있습니다.' },
    ],
  },
  'w4d4-fhs-linux-master-2': {
    boxes: [
      { name: '/bin · /sbin', sub: '명령어' },
      { name: '/etc', sub: '설정' },
      { name: '/var', sub: '로그 · 스풀' },
      { name: '/home · /root', sub: '홈' },
      { name: '/dev · /proc', sub: '장치 · 커널 정보' },
    ],
    options: [
      { label: '설정을 고친다', on: [1], note: 'passwd, fstab, hosts 가 여기 있습니다.' },
      { label: '로그를 본다', on: [2], note: '/var/log 에 쌓입니다.' },
      { label: '관리자 명령', on: [0], note: '/sbin 은 관리자용입니다.' },
      { label: 'CPU 정보', on: [4], note: '/proc/cpuinfo 는 커널이 만들어 줍니다.' },
      { label: 'root의 홈', on: [3], note: '/root 는 최상위 / 와 다릅니다.' },
    ],
  },
  'w5d2-path-linux-master-2': {
    boxes: [
      { name: '/usr/local/bin', sub: '첫 번째' },
      { name: '/usr/bin', sub: '두 번째' },
      { name: '/opt/myapp/bin', sub: '추가한 경로' },
      { name: './ 현재 디렉터리', sub: 'PATH 밖' },
    ],
    options: [
      { label: 'ls 입력', on: [0, 1], note: '앞에서부터 차례로 뒤집니다.' },
      { label: '뒤에 추가', on: [0, 1, 2], note: '$PATH: 뒤에 붙이면 마지막에 검색됩니다.' },
      { label: 'script.sh 만 입력', on: [], note: '현재 디렉터리는 뒤지지 않아 command not found 입니다.' },
      { label: './script.sh', on: [3], note: '경로를 직접 적으면 실행됩니다.' },
    ],
  },
  'w5d3-order-linux-master-2': {
    boxes: [
      { name: '/etc/profile', sub: '전역 · 로그인' },
      { name: '~/.bash_profile', sub: '개인 · 로그인' },
      { name: '~/.bashrc', sub: '개인 · 셸마다' },
      { name: '/etc/bashrc', sub: '전역 · 셸마다' },
    ],
    options: [
      { label: 'SSH 접속 · su -', on: [0, 1, 2, 3], note: '로그인 셸은 profile 부터 차례로 읽습니다.' },
      { label: '새 터미널 · bash', on: [2, 3], note: '비로그인 셸은 bashrc 부터입니다.' },
      { label: 'bash script.sh', on: [], note: '스크립트를 실행하는 셸은 이 파일들을 읽지 않습니다.' },
    ],
  },
  'w5d4-redir-linux-master-2': {
    boxes: [
      { name: '표준 출력 1', sub: '결과' },
      { name: '표준 에러 2', sub: '오류' },
      { name: '파일 a', sub: '저장' },
      { name: '화면', sub: '표시' },
    ],
    options: [
      { label: '명령 > a', on: [0, 2, 1, 3], note: '결과는 파일로, 에러는 화면에 나옵니다.' },
      { label: '명령 2> a', on: [1, 2, 0, 3], note: '에러만 파일로 갑니다.' },
      { label: '명령 > a 2>&1', on: [0, 1, 2], note: '둘 다 파일로 갑니다.' },
      { label: '명령 2>&1 > a', on: [0, 2, 1, 3], note: '에러는 화면, 결과는 파일입니다.' },
    ],
  },
  'w6d2-sub-linux-master-2': {
    boxes: [
      { name: '1번 줄 첫 a', sub: '커서 위치' },
      { name: '1번 줄 나머지 a', sub: '커서 위치' },
      { name: '2번 줄 첫 a', sub: '다음 줄' },
      { name: '2번 줄 나머지 a', sub: '다음 줄' },
    ],
    options: [
      { label: ':s/a/A/', on: [0], note: '커서가 있는 줄의 첫 번째만 바뀝니다.' },
      { label: ':s/a/A/g', on: [0, 1], note: '커서가 있는 줄의 전부가 바뀝니다.' },
      { label: ':%s/a/A/', on: [0, 2], note: '모든 줄에서 줄마다 하나씩 바뀝니다.' },
      { label: ':%s/a/A/g', on: [0, 1, 2, 3], note: '파일 전체의 모든 a 가 바뀝니다.' },
    ],
  },
  'w6d4-state-linux-master-2': {
    boxes: [
      { name: 'R', sub: '실행 중' },
      { name: 'S', sub: '대기' },
      { name: 'T', sub: '정지' },
      { name: 'Z', sub: '좀비' },
      { name: 'D', sub: '중단 불가' },
    ],
    options: [
      { label: 'CPU 를 쓰거나 차례 대기', on: [0], note: 'ps 의 STAT 에 R 로 보입니다.' },
      { label: '입력을 기다림', on: [1], note: '대부분의 프로세스가 이 상태입니다.' },
      { label: 'Ctrl+Z 를 누름', on: [2], note: 'fg 나 bg 로 다시 이어 갑니다.' },
      { label: '부모가 거두지 않음', on: [3], note: 'kill 이 통하지 않으므로 부모를 손봅니다.' },
      { label: '디스크 I/O 대기', on: [4], note: '신호로도 깨울 수 없습니다.' },
    ],
  },
  'w6d4-cron-linux-master-2': {
    boxes: [
      { name: '분', sub: '0-59' },
      { name: '시', sub: '0-23' },
      { name: '일', sub: '1-31' },
      { name: '월', sub: '1-12' },
      { name: '요일', sub: '0-7' },
    ],
    options: [
      { label: '0 3 * * *', on: [0, 1], note: '매일 새벽 3시에 한 번입니다.' },
      { label: '*/10 * * * *', on: [0], note: '10분마다입니다.' },
      { label: '30 2 * * 0', on: [0, 1, 4], note: '매주 일요일 2시 30분입니다.' },
      { label: '0 0 1 * *', on: [0, 1, 2], note: '매월 1일 자정입니다.' },
    ],
  },
  'w7d1-layer-linux-master-2': {
    boxes: [
      { name: '저장소', sub: '패키지 + 목록' },
      { name: 'yum · apt', sub: '고수준' },
      { name: 'rpm · dpkg', sub: '저수준' },
      { name: '시스템', sub: '파일 + 설치 기록' },
    ],
    options: [
      { label: 'yum install httpd', on: [0, 1, 2, 3], note: '저장소에서 의존 패키지까지 받아 저수준 도구로 설치합니다.' },
      { label: 'rpm -ivh 파일.rpm', on: [2, 3], note: '건넨 파일 하나만 설치합니다. 모자란 것은 알려 주기만 합니다.' },
      { label: 'rpm -qa', on: [2, 3], note: '설치 기록(RPM 데이터베이스)을 읽습니다.' },
    ],
  },
  'w7d3-name-linux-master-2': {
    boxes: [
      { name: 'sd', sub: 'SATA · SCSI · USB' },
      { name: 'a', sub: '첫 번째 디스크' },
      { name: 'b', sub: '두 번째 디스크' },
      { name: '1', sub: '첫 파티션' },
      { name: '2', sub: '둘째 파티션' },
    ],
    options: [
      { label: '/dev/sda', on: [0, 1], note: '첫 번째 디스크 전체입니다.' },
      { label: '/dev/sda1', on: [0, 1, 3], note: '첫 번째 디스크의 1번 파티션입니다.' },
      { label: '/dev/sdb2', on: [0, 2, 4], note: '두 번째 디스크의 2번 파티션입니다.' },
    ],
  },
  'w7d5-tool-linux-master-2': {
    boxes: [
      { name: 'rpm', sub: 'RPM 저수준' },
      { name: 'yum', sub: 'RPM 고수준' },
      { name: 'dpkg', sub: 'DEB 저수준' },
      { name: 'apt', sub: 'DEB 고수준' },
    ],
    options: [
      { label: '파일로 설치', on: [0, 2], note: '저수준 도구에 파일을 건넵니다: rpm -i, dpkg -i.' },
      { label: '이름으로 설치', on: [1, 3], note: '고수준 도구: yum install, apt install.' },
      { label: '설정까지 삭제', on: [2, 3], note: 'dpkg -P, apt purge 입니다.' },
      { label: '파일의 소속', on: [0, 1, 2], note: 'rpm -qf, yum provides, dpkg -S 입니다.' },
    ],
  },
  'w8d2-layer-linux-master-2': {
    boxes: [
      { name: '응용 프로그램', sub: 'GIMP · Konsole' },
      { name: '툴킷', sub: 'GTK+ · Qt' },
      { name: '저수준 라이브러리', sub: 'Xlib · XCB' },
      { name: 'X 서버', sub: '화면 출력' },
    ],
    options: [
      { label: '버튼을 어디 둘지', on: [0], note: '응용 프로그램이 무엇을 보여 줄지 정합니다.' },
      { label: '버튼 모양과 동작', on: [1], note: '툴킷이 위젯을 만듭니다.' },
      { label: 'X 프로토콜 메시지로', on: [2], note: '라이브러리가 그리기 지시를 바꿔 보냅니다.' },
      { label: '실제로 그리기', on: [3], note: 'X 서버가 화면에 그립니다.' },
      { label: 'X 클라이언트 쪽', on: [0, 1, 2], note: '위의 세 층은 모두 클라이언트 쪽입니다.' },
    ],
  },
  'w8d3-role-linux-master-2': {
    boxes: [
      { name: '디스플레이 매니저', sub: '로그인 화면' },
      { name: '윈도 매니저', sub: '창' },
      { name: '패널 · 파일 관리자', sub: '도구' },
    ],
    options: [
      { label: '로그인 화면', on: [0], note: 'GDM, SDDM, LightDM 이 맡습니다.' },
      { label: '창 옮기고 닫기', on: [1], note: 'KWin, Mutter, Xfwm 이 맡습니다.' },
      { label: '데스크톱 환경', on: [1, 2], note: '윈도 매니저에 패널과 파일 관리자 등을 묶은 것입니다.' },
    ],
  },
  'w8d4-disp-linux-master-2': {
    boxes: [
      { name: '호스트', sub: 'X 서버 컴퓨터' },
      { name: '디스플레이', sub: 'X 서버 번호' },
      { name: '스크린', sub: '화면 번호' },
    ],
    options: [
      { label: ':0', on: [1], note: '호스트를 생략하면 로컬, 스크린은 0 입니다.' },
      { label: ':0.0', on: [1, 2], note: '로컬의 첫 번째 화면입니다.' },
      { label: '192.168.0.10:1.0', on: [0, 1, 2], note: '그 컴퓨터의 두 번째 X 서버, 첫 화면입니다.' },
    ],
  },
  'w8d5-win-linux-master-2': {
    boxes: [
      { name: '디스플레이 매니저', sub: 'GDM · SDDM' },
      { name: '윈도 매니저', sub: 'Mutter · KWin' },
      { name: '툴킷', sub: 'GTK+ · Qt' },
      { name: 'X 서버', sub: 'X.org' },
    ],
    options: [
      { label: '로그인 화면', on: [0], note: 'GNOME 은 GDM, KDE 는 SDDM 입니다.' },
      { label: '창 테두리', on: [1], note: 'Mutter 또는 KWin 입니다.' },
      { label: '창 안 버튼', on: [2], note: 'GTK+ 또는 Qt 입니다.' },
      { label: '화면에 그리기', on: [3], note: '두 진영이 똑같이 X.org 를 씁니다.' },
    ],
  },
  'w9d1-layer-linux-master-2': {
    boxes: [
      { name: '7~5', sub: '응용 · 표현 · 세션' },
      { name: '4', sub: '전송 · 세그먼트' },
      { name: '3', sub: '네트워크 · 패킷' },
      { name: '2', sub: '데이터링크 · 프레임' },
      { name: '1', sub: '물리 · 비트' },
    ],
    options: [
      { label: '리피터 · 허브', on: [4], note: '1계층은 신호만 전달합니다.' },
      { label: '브리지 · 스위치', on: [3], note: 'MAC 주소를 봅니다.' },
      { label: '라우터', on: [2], note: 'IP 주소를 봅니다.' },
      { label: '포트 번호', on: [1], note: '4계층 전송 계층의 주소입니다.' },
      { label: '암호화 · 압축', on: [0], note: '6계층 표현 계층입니다.' },
    ],
  },
  'w9d2-switch-linux-master-2': {
    boxes: [
      { name: '전용 경로', sub: '미리 확보' },
      { name: '저장 후 전달', sub: 'store-and-forward' },
      { name: '같은 경로', sub: '순서 유지' },
      { name: '패킷마다 경로', sub: '순서 바뀜' },
    ],
    options: [
      { label: '회선 교환', on: [0, 2], note: '길을 통째로 잡아 두고 씁니다.' },
      { label: '데이터그램', on: [1, 3], note: '비연결형입니다. IP 가 이 방식입니다.' },
      { label: '가상회선', on: [1, 2], note: '길을 미리 정하지만 다른 통신과 나눠 씁니다.' },
    ],
  },
  'w9d4-route-linux-master-2': {
    boxes: [
      { name: '내 망', sub: '192.168.0.0/24' },
      { name: '직접 전송', sub: 'eth0' },
      { name: '기본 게이트웨이', sub: '192.168.0.1' },
      { name: '바깥', sub: '인터넷' },
    ],
    options: [
      { label: '192.168.0.50 으로', on: [0, 1], note: '같은 망이면 게이트웨이 없이 직접 보냅니다.' },
      { label: '8.8.8.8 로', on: [2, 3], note: '망 밖이면 기본 게이트웨이에 넘깁니다.' },
    ],
  },
  'w10d1-mailproto-pick-linux-master-2': {"boxes": [{"name": "SMTP", "sub": "25"}, {"name": "POP3", "sub": "110"}, {"name": "IMAP", "sub": "143"}, {"name": "MIME", "sub": "내용 형식"}], "options": [{"label": "메일을 보낸다, 서버 간에 전송한다", "on": [0], "note": "서버끼리 주고받는 것도 SMTP 입니다"}, {"label": "내려받고 서버에서는 지운다", "on": [1], "note": "기본 동작입니다. 여러 기기 동기화가 안 됩니다"}, {"label": "서버에 둔 채 여러 기기에서 읽는다", "on": [2], "note": "읽음 표시와 폴더 상태까지 서버에 있습니다"}, {"label": "한글과 첨부 파일을 메일에 담는다", "on": [3], "note": "프로토콜이 아니라 메일 내용을 적는 형식입니다"}]},
  'w10d2-record-pick-linux-master-2': {"boxes": [{"name": "A", "sub": "IPv4 주소"}, {"name": "MX", "sub": "메일 서버"}, {"name": "CNAME", "sub": "별칭"}, {"name": "NS", "sub": "네임서버"}, {"name": "PTR", "sub": "역방향"}], "options": [{"label": "www.example.com 을 93.184.216.34 에 연결", "on": [0], "note": "이름에서 IPv4 주소로 가는 정방향 레코드입니다"}, {"label": "alice@example.com 으로 오는 메일을 받을 서버 지정", "on": [1], "note": "메일 주소가 아니라 서버 이름을 가리키며 숫자가 작을수록 먼저 시도합니다"}, {"label": "ftp.example.com 을 www.example.com 의 다른 이름으로", "on": [2], "note": "IP 가 아니라 또 다른 이름을 가리킵니다"}, {"label": "example.com 을 관리하는 네임서버 지정", "on": [3], "note": "그 도메인을 관리하는 서버를 알려 줍니다"}, {"label": "93.184.216.34 가 어떤 이름인지 거꾸로 찾기", "on": [4], "note": "A 의 반대 방향입니다. dig -x 로 조회합니다"}]},
  'w10d3-sshfile-pick-linux-master-2': {"boxes": [{"name": "id_rsa", "sub": "접속하는 쪽"}, {"name": "id_rsa.pub", "sub": "접속하는 쪽"}, {"name": "authorized_keys", "sub": "서버"}, {"name": "known_hosts", "sub": "접속하는 쪽"}, {"name": "sshd_config", "sub": "서버"}], "options": [{"label": "내 개인키, 밖으로 내보내지 않는다", "on": [0], "note": "권한은 600 이어야 합니다"}, {"label": "서버에 건네주는 내 공개키", "on": [1], "note": "ssh-copy-id 가 서버에 등록해 줍니다"}, {"label": "이 계정으로 들어와도 되는 공개키 목록", "on": [2], "note": "서버의 ~/.ssh 에 있습니다"}, {"label": "내가 접속해 본 서버들의 키", "on": [3], "note": "처음 접속할 때 yes 로 답하면 기록됩니다"}, {"label": "SSH 서버(데몬)의 설정", "on": [4], "note": "클라이언트 설정은 ssh_config 입니다. d 가 있으면 서버입니다"}]},
  'w10d4-nfs-samba-pick-linux-master-2': {"boxes": [{"name": "NFS", "sub": "유닉스·리눅스끼리"}, {"name": "삼바", "sub": "윈도와"}], "options": [{"label": "RPC 기반이다", "on": [0], "note": "RPC 는 NFS 쪽 구성 요소입니다"}, {"label": "SMB · CIFS · NetBIOS 로 이루어진다", "on": [1], "note": "삼바의 구성 요소는 이 셋입니다"}, {"label": "설정 파일이 /etc/exports", "on": [0], "note": "서버에서 내보낼 디렉터리를 적습니다"}, {"label": "설정 파일이 /etc/samba/smb.conf", "on": [1], "note": "데몬은 smbd 와 nmbd 입니다"}, {"label": "윈도 PC 와 폴더를 함께 쓴다", "on": [1], "note": "윈도와 공유하려면 삼바입니다"}]},
  'w10d5-group-pick-linux-master-2': {"boxes": [{"name": "원격 접속", "sub": "TELNET · SSH"}, {"name": "파일 공유·전송", "sub": "FTP · NFS · 삼바"}, {"name": "정보 검색", "sub": "WWW · Gopher"}, {"name": "메시지·게시판", "sub": "메일 · Usenet"}], "options": [{"label": "TELNET · SSH · rlogin", "on": [0], "note": "접속해서 명령을 칩니다. FTP 가 끼면 FTP 가 다른 하나입니다"}, {"label": "FTP · NFS · Samba · SCP", "on": [1], "note": "TELNET 이 끼면 TELNET 이 다른 하나입니다"}, {"label": "WWW · Gopher · Archie · WAIS", "on": [2], "note": "IRC 가 끼면 채팅이라 다른 하나입니다"}, {"label": "메일 · Usenet · IRC", "on": [3], "note": "메시지를 주고받는 서비스입니다"}]},
  'w10d5-situation-pick-linux-master-2': {"boxes": [{"name": "삼바", "sub": "윈도와"}, {"name": "NFS", "sub": "리눅스끼리"}, {"name": "SSH", "sub": "안전한 접속"}, {"name": "IMAP", "sub": "여러 기기"}, {"name": "DHCP", "sub": "IP 자동"}], "options": [{"label": "윈도 PC 와 리눅스 서버가 폴더를 함께 쓴다", "on": [0], "note": "NFS 는 유닉스·리눅스끼리입니다"}, {"label": "리눅스 서버 두 대가 /data 를 함께 쓴다", "on": [1], "note": "삼바는 윈도와 공유할 때입니다"}, {"label": "원격 서버에 들어가 안전하게 명령을 친다", "on": [2], "note": "TELNET 은 평문이라 위험합니다"}, {"label": "휴대폰과 PC 에서 같은 메일함을 본다", "on": [3], "note": "POP3 는 내려받으며 서버에서 지웁니다"}, {"label": "사내 PC 들이 IP 를 자동으로 받는다", "on": [4], "note": "DNS 는 이름을 주소로 바꿀 뿐입니다"}]},
  'w11d1-cluster-pick-linux-master-2': {"boxes": [{"name": "고계산용 HPC", "sub": "빠른 계산"}, {"name": "고가용성 HA", "sub": "무중단"}, {"name": "부하분산 LB", "sub": "요청 나누기"}], "options": [{"label": "하나의 큰 계산을 조각내어 병렬로 푼다, 베어울프", "on": [0], "note": "기상 예측, 유전자 분석 같은 곳에 씁니다"}, {"label": "주 서버가 죽으면 대기 서버가 이어받는다", "on": [1], "note": "이중화, 하트비트, 장애 극복이 핵심어입니다"}, {"label": "들어오는 요청을 여러 서버에 나눠 보낸다, LVS", "on": [2], "note": "가상 IP 하나 뒤에 리얼 서버가 여럿 있습니다"}, {"label": "접속이 몰리는 쇼핑몰이 멈추지 않아야 한다", "on": [1, 2], "note": "웹 서비스는 대개 부하분산과 고가용성을 함께 씁니다"}]},
  'w11d2-hypervisor-pick-linux-master-2': {"boxes": [{"name": "Type 1", "sub": "하드웨어 위에 바로"}, {"name": "Type 2", "sub": "운영체제 위에"}, {"name": "전가상화", "sub": "게스트 수정 없음"}, {"name": "반가상화", "sub": "게스트 수정 필요"}], "options": [{"label": "서버와 데이터센터용, Xen · KVM · ESXi · Hyper-V", "on": [0], "note": "하이퍼바이저 자체가 운영체제 역할을 해 빠릅니다"}, {"label": "개인 PC 와 테스트용, VirtualBox · VMware Workstation", "on": [1], "note": "이미 깔린 운영체제 위에 프로그램처럼 설치합니다"}, {"label": "게스트 OS 를 고치지 않아도 된다", "on": [2], "note": "하드웨어를 그대로 흉내 내며 Intel VT-x, AMD-V 가 도움이 됩니다"}, {"label": "게스트 OS 를 고쳐 하이퍼바이저에 직접 요청한다", "on": [3], "note": "가로채는 비용을 건너뛰어 성능이 좋습니다. 대표는 Xen 입니다"}]},
  'w11d2-product-pick-linux-master-2': {"boxes": [{"name": "VirtualBox", "sub": "오라클"}, {"name": "KVM", "sub": "리눅스 커널 내장"}, {"name": "Xen", "sub": "반가상화의 대표"}, {"name": "VMware ESXi", "sub": "서버용"}], "options": [{"label": "GPL 로 공개된 오라클의 Type 2 전가상화", "on": [0], "note": "VDI 가 기본이고 VMDK 와 VHD 도 지원합니다"}, {"label": "리눅스 커널에 들어 있다", "on": [1], "note": "Type 1 로 분류하며 QEMU 와 함께 씁니다"}, {"label": "반가상화의 대표 제품", "on": [2], "note": "게스트 OS 커널을 수정합니다"}, {"label": "VMware 의 서버용 Type 1", "on": [3], "note": "개인용 VMware Workstation 은 Type 2 입니다"}]},
  'w11d3-os-pick-linux-master-2': {"boxes": [{"name": "리눅스 커널 기반이다", "sub": "안드로이드, Tizen, webOS, ChromeOS"}, {"name": "리눅스 커널이 아니다", "sub": "iOS, macOS, 윈도"}], "options": [{"label": "안드로이드(구글)", "on": [0], "note": "리눅스 커널 위에 자체 프레임워크를 얹었습니다"}, {"label": "Tizen(삼성·인텔)과 webOS(LG)", "on": [0], "note": "스마트워치와 스마트TV, 가전에서 살아남았습니다"}, {"label": "ChromeOS(구글)", "on": [0], "note": "크롬북에 쓰입니다"}, {"label": "iOS 와 macOS(애플)", "on": [1], "note": "Darwin(BSD 계열) 커널을 씁니다"}, {"label": "윈도와 윈도 모바일", "on": [1], "note": "마이크로소프트의 자체 커널입니다"}]},
  'w11d3-cloud-pick-linux-master-2': {"boxes": [{"name": "IaaS", "sub": "인프라"}, {"name": "PaaS", "sub": "플랫폼"}, {"name": "SaaS", "sub": "소프트웨어"}], "options": [{"label": "운영체제부터 내가 설치한다, AWS EC2", "on": [0], "note": "서버·저장소·네트워크를 제공받습니다"}, {"label": "내가 만든 프로그램만 올린다", "on": [1], "note": "실행 환경과 운영체제는 제공자가 맡습니다"}, {"label": "남이 만든 완성된 서비스를 쓴다, 웹 메일", "on": [2], "note": "애플리케이션까지 제공자 몫입니다"}]},
  'w11d4-number-pick-linux-master-2': {"boxes": [{"name": "0", "sub": "root 의 UID"}, {"name": "1", "sub": "PID 1"}, {"name": "9", "sub": "SIGKILL"}, {"name": "15", "sub": "SIGTERM"}], "options": [{"label": "root 의 UID, 표준 입력, $? 성공", "on": [0], "note": "권한에서는 --- 이고 nice 기본값도 0 입니다"}, {"label": "PID 1 은 systemd, 시그널 1 은 HUP", "on": [1], "note": "런레벨 1 은 단일 사용자 복구입니다"}, {"label": "강제 종료 시그널", "on": [2], "note": "/etc/shadow 의 필드 수도 9 입니다"}, {"label": "kill 의 기본 종료 시그널", "on": [3], "note": "정상 종료를 요청합니다"}]},
  'w11d4-persist-pick-linux-master-2': {"boxes": [{"name": "지금만", "sub": "명령"}, {"name": "다음에도", "sub": "파일"}], "options": [{"label": "mount /dev/sdb1 /data", "on": [0], "note": "다음 부팅에도 쓰려면 /etc/fstab 에 한 줄이 필요합니다"}, {"label": "/etc/fstab 에 한 줄", "on": [1], "note": "부팅할 때마다 다시 마운트됩니다"}, {"label": "umask 027", "on": [0], "note": "계속 쓰려면 ~/.bashrc 나 /etc/profile 에 적습니다"}, {"label": "at 22:00", "on": [0], "note": "한 번 실행하고 사라집니다"}, {"label": "crontab -e", "on": [1], "note": "반복 실행을 등록합니다"}]},
  'w11d5-side-pick-linux-master-2': {"boxes": [{"name": "서버 쪽", "sub": "내주는 쪽"}, {"name": "클라이언트 쪽", "sub": "쓰는 쪽"}], "options": [{"label": "/etc/ssh/sshd_config", "on": [0], "note": "d 가 있는 쪽이 서버(데몬)입니다"}, {"label": "/etc/ssh/ssh_config", "on": [1], "note": "접속하는 쪽 설정입니다"}, {"label": "/etc/named.conf", "on": [0], "note": "답하는 DNS 서버의 설정입니다"}, {"label": "/etc/resolv.conf", "on": [1], "note": "묻는 쪽이 물어볼 DNS 서버를 적습니다"}, {"label": "/etc/exports", "on": [0], "note": "설정 파일은 내주는 쪽에만 있습니다"}, {"label": "X 윈도에서 화면과 입력장치를 가진 컴퓨터", "on": [0], "note": "창을 띄우려는 프로그램이 클라이언트입니다"}]},
};
