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
  'w3d3-jobstate-linux-master-1': {
    nodes: [
      { name: '포그라운드', sub: '끝날 때까지 셸이 묶임' },
      { name: '일시 중지', sub: 'Stopped' },
      { name: '백그라운드', sub: 'Running' },
      { name: '종료', sub: 'SIGINT' },
    ],
    steps: [
      { active: [0], text: 'sleep 300 은 기본적으로 포그라운드로 실행되어 셸이 묶입니다' },
      { active: [0, 1], text: 'Ctrl-Z 는 종료가 아니라 일시 중지(SIGTSTP)입니다' },
      { active: [1, 2], text: 'bg %1 로 백그라운드에서 다시 굴립니다' },
      { active: [2, 0], text: 'fg %1 로 다시 포그라운드로 가져옵니다' },
      { active: [0, 3], text: 'Ctrl-C 는 SIGINT 를 보내 작업을 종료시킵니다' },
    ],
  },
  'w3d4-execsource-linux-master-1': {
    nodes: [
      { name: '현재 셸', sub: '스크립트를 부른 쪽' },
      { name: '자식 셸', sub: './script.sh 가 새로 띄움' },
      { name: '스크립트의 변수', sub: '스크립트 안에서 바꾼 값' },
    ],
    steps: [
      { active: [0, 1], text: './script.sh 는 새 자식 셸을 띄워 그 안에서 스크립트를 돌립니다' },
      { active: [1, 2], text: '스크립트 안에서 바꾼 변수는 자식 셸 안에서만 유효합니다' },
      { active: [0], text: '끝나면 자식 셸과 함께 변수도 사라져 부모 셸에는 남지 않습니다' },
      { active: [0, 2], text: 'source script.sh 는 현재 셸 안에서 실행하므로 변수와 함수가 그대로 남습니다' },
    ],
  },
  'w4d2-susudo-linux-master-1': {
    nodes: [
      { name: '사용자', sub: '명령을 치는 사람' },
      { name: '대상 사용자 암호', sub: 'su 가 묻는 것' },
      { name: '자기 암호', sub: 'sudo 가 묻는 것' },
      { name: '/etc/sudoers', sub: '위임된 명령 목록' },
    ],
    steps: [
      { active: [0, 1], text: 'su 는 전환할 대상 사용자의 암호를 묻고, 통과하면 그 사람이 됩니다' },
      { active: [0, 2], text: 'sudo 는 실행하는 사람 자신의 암호를 묻습니다' },
      { active: [2, 3], text: 'sudoers 에 위임된 명령인지 확인합니다' },
      { active: [0, 3], text: '허용된 명령만 빌려 실행하므로 root 암호를 공유하지 않아도 됩니다' },
    ],
  },
  'w4d3-umask-linux-master-1': {
    nodes: [
      { name: '파일 최대 666', sub: 'rw-rw-rw- · x 는 기본 부여 안 함' },
      { name: '디렉터리 최대 777', sub: 'rwxrwxrwx · 진입에 x 필요' },
      { name: 'umask 027', sub: '켜진 비트가 끌 권한' },
      { name: '파일 결과 640', sub: 'rw-r-----' },
      { name: '디렉터리 결과 750', sub: 'rwxr-x---' },
    ],
    steps: [
      { active: [2], text: 'umask 는 권한을 부여하는 것이 아니라 제거(마스킹)합니다' },
      { active: [0], text: '파일은 실행 권한이 빠진 666 에서 출발합니다' },
      { active: [1], text: '디렉터리는 진입에 x 가 필요해 777 에서 출발합니다' },
      { active: [0, 2, 3], text: '파일은 666 & ~027 = 640 이 됩니다' },
      { active: [1, 2, 4], text: '디렉터리는 777 & ~027 = 750 이 됩니다' },
    ],
  },
  'w4d4-acl-linux-master-1': {
    nodes: [
      { name: '소유자', sub: 'owner 권한' },
      { name: 'named user ACL', sub: '이름이 붙은 사용자 항목' },
      { name: '소유 그룹 · named group', sub: '그중 해당하는 권한' },
      { name: 'other', sub: '아무에도 안 맞을 때' },
      { name: 'mask', sub: 'named 항목과 그룹 권한의 상한선' },
    ],
    steps: [
      { active: [0], text: '사용자가 소유자면 owner 권한이 먼저 적용됩니다' },
      { active: [1, 4], text: 'named user ACL 에 있으면 그 항목을 적용하되 mask 로 제한됩니다' },
      { active: [2, 4], text: '소유 그룹이거나 named group ACL 에 있으면 그중 적용하며 mask 로 제한됩니다' },
      { active: [3], text: '아무에도 안 맞으면 other 권한이 적용됩니다' },
    ],
  },
  'w5d1-inode-linux-master-1': {
    nodes: [
      { name: '디렉터리', sub: '파일이름 → inode번호 목록' },
      { name: 'inode', sub: '타입·권한·크기·타임스탬프' },
      { name: '직접 포인터 12개', sub: '작은 파일은 여기서 끝' },
      { name: '단일·이중·삼중 간접', sub: '포인터를 담은 블록' },
      { name: '데이터 블록', sub: '실제 내용' },
    ],
    steps: [
      { active: [0], text: '디렉터리는 파일이름과 inode 번호의 쌍을 목록으로 들고 있습니다' },
      { active: [0, 1], text: '이름으로 inode 번호를 찾으면 inode 에서 메타데이터를 읽습니다 (이름은 inode 에 없습니다)' },
      { active: [1, 2, 4], text: '작은 파일은 직접 포인터 12개로 데이터 블록을 바로 찾습니다' },
      { active: [1, 3, 4], text: '큰 파일은 포인터를 담은 블록을 단계적으로 쌓아 데이터 블록을 찾습니다' },
    ],
  },
  'w5d1-journal-linux-master-1': {
    nodes: [
      { name: '사용자 데이터', sub: 'ordered: 먼저 디스크에' },
      { name: '저널', sub: '메타데이터 트랜잭션 기록' },
      { name: '커밋', sub: '저널 기록 완료' },
      { name: '실제 위치', sub: '메타데이터 반영' },
      { name: '부팅 시 replay', sub: '크래시 후 저널 재생' },
    ],
    steps: [
      { active: [0], text: 'ordered 모드는 데이터를 먼저 디스크에 씁니다' },
      { active: [1], text: '앞으로 쓸 메타데이터를 저널이라는 전용 영역에 먼저 기록합니다' },
      { active: [1, 2], text: '저널 기록이 끝나면 커밋합니다' },
      { active: [2, 3], text: '실제 위치에 반영하고 완료된 저널 엔트리는 지웁니다' },
      { active: [4], text: '도중에 크래시가 나면 전체 스캔 없이 저널만 재생해 일관성을 복원합니다' },
    ],
  },
  'w5d2-pipeline-linux-master-1': {
    nodes: [
      { name: '파티션', sub: 'fdisk · gdisk · parted' },
      { name: '포맷', sub: 'mkfs' },
      { name: '마운트', sub: 'mount' },
      { name: '영구화', sub: '/etc/fstab' },
    ],
    steps: [
      { active: [0], text: '디스크를 파티션으로 나눕니다. fdisk 는 w 를 눌러야 반영됩니다' },
      { active: [0, 1], text: '파티션을 mkfs 로 파일시스템으로 포맷합니다 (기존 데이터는 사라집니다)' },
      { active: [1, 2], text: '포맷한 파일시스템을 mount 로 디렉터리 트리에 붙입니다' },
      { active: [2, 3], text: '재부팅해도 유지되게 fstab 에 등록하고 mount -a 로 검증합니다' },
    ],
  },
  'w5d3-layers-linux-master-1': {
    nodes: [
      { name: 'PV', sub: 'pvcreate · 디스크/파티션' },
      { name: 'VG', sub: 'vgcreate · 저장 풀' },
      { name: 'LV', sub: 'lvcreate · 사용 단위' },
      { name: '파일시스템', sub: 'mkfs 로 포맷' },
      { name: '마운트', sub: 'mount' },
    ],
    steps: [
      { active: [0], text: '디스크나 파티션을 pvcreate 로 LVM 에 편입해 PV 로 만듭니다' },
      { active: [0, 1], text: '여러 PV 를 vgcreate 로 묶어 하나의 저장 풀(VG)로 만듭니다' },
      { active: [1, 2], text: 'VG 에서 lvcreate 로 필요한 크기의 LV 를 잘라냅니다' },
      { active: [2, 3], text: 'LV 를 mkfs 로 포맷합니다' },
      { active: [3, 4], text: '마운트해서 사용합니다' },
    ],
  },
  'w5d3-extend-linux-master-1': {
    nodes: [
      { name: 'pvcreate', sub: '새 디스크를 PV 로' },
      { name: 'vgextend', sub: 'VG 에 편입' },
      { name: 'lvextend', sub: 'LV(그릇) 확장' },
      { name: 'resize2fs / xfs_growfs', sub: '파일시스템(내용물) 확장' },
    ],
    steps: [
      { active: [0], text: 'VG 에 여유가 없으면 새 디스크를 pvcreate 로 PV 로 만듭니다' },
      { active: [0, 1], text: 'vgextend 로 VG 에 편입하면 가용 PE 가 늘어납니다' },
      { active: [2], text: 'lvextend 로 LV 를 늘립니다. 파일시스템은 아직 그대로입니다' },
      { active: [2, 3], text: 'resize2fs(장치 경로) 또는 xfs_growfs(마운트포인트)로 파일시스템을 늘립니다' },
    ],
  },
  'w5d4-soft-linux-master-1': {
    nodes: [
      { name: '사용량 증가', sub: 'soft 한계까지' },
      { name: 'soft 초과', sub: '경고 · 유예기간 시작' },
      { name: '유예기간', sub: '그동안은 쓰기 허용' },
      { name: '유예 만료', sub: 'soft 가 hard 처럼 차단' },
      { name: 'hard 한계', sub: '유예 없이 즉시 차단' },
    ],
    steps: [
      { active: [0], text: '사용량이 soft limit 아래면 아무 일도 없습니다' },
      { active: [1], text: 'soft limit 을 넘으면 즉시 막지 않고 경고합니다' },
      { active: [1, 2], text: '유예기간(grace period) 동안은 계속 쓸 수 있습니다' },
      { active: [3], text: '유예기간이 지나면 soft 도 hard 처럼 작동해 쓰기가 차단됩니다' },
      { active: [4], text: 'hard limit 은 유예 없이 넘는 즉시 쓰기를 거부합니다' },
    ],
  },
  'w5d4-quota-linux-master-1': {
    nodes: [
      { name: 'fstab 옵션', sub: 'usrquota · grpquota' },
      { name: 'remount', sub: 'mount -o remount' },
      { name: 'quotacheck', sub: '쿼터 DB 생성' },
      { name: 'quotaon', sub: '활성화' },
      { name: 'edquota', sub: 'soft/hard 한계 편집' },
    ],
    steps: [
      { active: [0], text: '먼저 fstab(또는 mount)에 쿼터 옵션을 줍니다' },
      { active: [0, 1], text: '재마운트해서 옵션을 적용합니다' },
      { active: [2], text: 'quotacheck 로 aquota.user, aquota.group 쿼터 DB 를 만듭니다' },
      { active: [3], text: 'quotaon 으로 쿼터를 켭니다' },
      { active: [4], text: 'edquota 로 사용자·그룹별 soft/hard 한계를 편집합니다' },
    ],
  },
  'w5d5-map-linux-master-1': {
    nodes: [
      { name: '물리 디스크', sub: 'fdisk · gdisk · parted' },
      { name: '파티션', sub: '여러 장은 RAID 또는 LVM' },
      { name: '파일시스템', sub: 'mkfs.ext4 · mkfs.xfs' },
      { name: '마운트', sub: 'mount · /etc/fstab' },
      { name: '운영', sub: 'quota · df · du · fsck' },
    ],
    steps: [
      { active: [0, 1], text: '물리 디스크를 파티션으로 나눕니다' },
      { active: [1], text: '파티션 여러 장은 mdadm RAID 또는 LVM(pvcreate→vgcreate→lvcreate)으로 묶습니다' },
      { active: [1, 2], text: 'mkfs 로 포맷해 파일시스템을 만듭니다' },
      { active: [2, 3], text: 'mount 는 일시적, /etc/fstab 은 영구적으로 붙입니다' },
      { active: [3, 4], text: '쿼터로 사용량을 제한하고 df·du·fsck 로 점검합니다' },
    ],
  },
  'w6d1-signal-linux-master-1': {
    nodes: [
      { name: 'kill PID', sub: '기본 시그널 15' },
      { name: 'SIGTERM (15)', sub: '정상 종료 요청' },
      { name: '프로세스', sub: '열린 파일 닫고 임시 파일 정리' },
      { name: 'SIGKILL (9)', sub: '무시·차단 불가' },
    ],
    steps: [
      { active: [0, 1], text: 'kill 에 PID 만 주면 기본값인 15번(SIGTERM)이 갑니다' },
      { active: [1, 2], text: '프로세스가 정리할 시간을 얻어 곱게 종료합니다' },
      { active: [2], text: '그래도 안 죽으면 다음 단계로 넘어갑니다' },
      { active: [3], text: 'kill -9 로 커널이 즉시 제거합니다. 정리를 못 해 임시·잠금 파일이 남을 수 있습니다' },
    ],
  },
  'w6d2-forkexec-linux-master-1': {
    nodes: [
      { name: '셸 프로세스', sub: 'PID 1000' },
      { name: '자식(셸 복제본)', sub: 'PID 1500 · PPID 1000' },
      { name: 'ls 프로세스', sub: 'PID 1500 유지' },
      { name: '부모 셸', sub: 'wait() 로 대기' },
    ],
    steps: [
      { active: [0], text: '셸에서 ls 를 치면 셸이 자신을 fork 할 준비를 합니다' },
      { active: [0, 1], text: 'fork() 로 새 PID 의 자식이 생기고 자식의 PPID 는 부모의 PID 가 됩니다' },
      { active: [1, 2], text: 'exec() 로 자식이 ls 로 교체됩니다. PID 는 그대로입니다' },
      { active: [3, 2], text: '부모 셸은 wait() 로 자식이 끝나길 기다렸다가 프롬프트를 돌려줍니다' },
    ],
  },
  'w6d3-reload-linux-master-1': {
    nodes: [
      { name: 'unit 파일', sub: '/etc/systemd/system' },
      { name: 'daemon-reload', sub: 'systemd 가 다시 읽음' },
      { name: 'restart', sub: '서비스에 반영' },
      { name: 'enable', sub: 'WantedBy 의 target 에 등록' },
    ],
    steps: [
      { active: [0], text: 'unit 파일을 새로 만들거나 고칩니다. /etc 의 것이 /usr/lib 의 것보다 우선합니다' },
      { active: [0, 1], text: 'systemd 는 unit 파일을 메모리에 캐시하므로 daemon-reload 로 다시 읽혀야 합니다' },
      { active: [1, 2], text: 'restart 로 서비스에 변경을 반영합니다' },
      { active: [3], text: 'enable 하면 target 의 .wants/ 에 심볼릭 링크가 생겨 부팅 때 자동 시작됩니다' },
    ],
  },
  'w6d4-access-linux-master-1': {
    nodes: [
      { name: '사용자가 crontab 실행', sub: 'cron 사용 요청' },
      { name: '/etc/cron.allow 있나?', sub: '있으면 그 목록만 허용' },
      { name: '/etc/cron.deny 확인', sub: 'allow 가 없을 때만 본다' },
      { name: '허용 / 거부', sub: '결과' },
    ],
    steps: [
      { active: [0], text: '사용자가 cron 을 쓰려 하면 두 파일로 접근을 판정합니다' },
      { active: [1, 3], text: 'cron.allow 가 있으면 목록에 있는 사용자만 허용하고 cron.deny 는 무시합니다' },
      { active: [2, 3], text: 'cron.allow 가 없고 cron.deny 만 있으면 deny 에 적힌 사용자 외 전원이 허용됩니다' },
      { active: [3], text: '둘 다 없으면 보통 root 만(배포판에 따라 전원) 허용됩니다' },
    ],
  },
  'w6d5-map-linux-master-1': {
    nodes: [
      { name: 'PID 1', sub: 'init / systemd' },
      { name: '프로세스 트리', sub: 'fork → exec' },
      { name: '시그널', sub: '15 → 9, nice' },
      { name: '초기화', sub: '런레벨 ↔ target · systemctl' },
      { name: '예약', sub: 'cron · at · batch' },
    ],
    steps: [
      { active: [0], text: '모든 프로세스는 PID 1 하나에서 출발합니다' },
      { active: [0, 1], text: 'fork 와 exec 로 새 프로세스가 태어나 트리로 자랍니다' },
      { active: [1, 2], text: '시그널(15 먼저, 안 되면 9)과 nice 로 제어합니다' },
      { active: [0, 3], text: 'systemd 가 target 과 unit 으로 서비스를 띄우고 관리합니다' },
      { active: [4], text: '시간표(cron)에 따라 반복 작업을, at·batch 로 1회 작업을 실행합니다' },
    ],
  },
  'w6d5-incident-linux-master-1': {
    nodes: [
      { name: 'ps · top', sub: '범인 찾기' },
      { name: 'kill 15 → 9', sub: '안전하게 멈추기' },
      { name: 'systemctl', sub: '서비스 재기동' },
      { name: 'journalctl', sub: '원인 로그 확인' },
      { name: 'cron', sub: '재발 방지 점검' },
    ],
    steps: [
      { active: [0], text: 'ps aux --sort=-%cpu 나 top 으로 폭주 프로세스를 찾습니다' },
      { active: [1], text: 'kill -15 로 먼저 정상 종료를 시도하고, 안 되면 kill -9 를 씁니다' },
      { active: [2], text: 'systemctl 로 서비스를 정상 재기동합니다' },
      { active: [3], text: 'journalctl -u 서비스 -f 로 원인 로그를 확인합니다' },
      { active: [4], text: '재발 방지를 위해 cron 에 점검 작업을 겁니다' },
    ],
  },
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
  'w9d1-query-linux-master-1': {
    nodes: [
      { name: 'PC', sub: '재귀 질의를 보냄' },
      { name: '로컬 DNS', sub: '리졸버 · 캐시' },
      { name: '루트', sub: '. ' },
      { name: 'com TLD', sub: 'com 담당' },
      { name: '권한 서버', sub: '실제 IP 보유' },
    ],
    steps: [
      { active: [0, 1], text: 'PC가 로컬 DNS에 재귀 질의를 보냅니다 — 끝까지 알아서 답을 가져오라는 뜻입니다' },
      { active: [1, 2], text: '로컬 DNS가 루트에 반복 질의를 하면 "com은 저쪽으로"라고 알려 줍니다' },
      { active: [1, 3], text: 'com TLD 서버는 "example.com은 저쪽으로"라고 알려 줍니다' },
      { active: [1, 4], text: '권한 서버가 "www는 93.184.216.34"라고 실제 답을 줍니다' },
      { active: [0, 1], text: '로컬 DNS가 최종 답을 PC에 돌려주고 TTL 동안 캐시에 보관합니다' },
    ],
  },
  'w9d1-soa-linux-master-1': {
    nodes: [
      { name: '보조 서버', sub: 'secondary' },
      { name: '주 서버', sub: 'master' },
    ],
    steps: [
      { active: [0, 1], text: '보조 서버는 Refresh 주기마다 주 서버에 바뀐 게 있는지 묻습니다' },
      { active: [1], text: 'Serial 이 커졌으면 영역을 다시 받고, 그대로면 받지 않습니다' },
      { active: [0], text: '주 서버가 응답하지 않으면 Retry 간격으로 다시 묻습니다' },
      { active: [0], text: '주 서버 불통이 Expire 를 넘기면 보조 서버는 데이터를 폐기합니다' },
    ],
  },
  'w9d2-dora-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: '아직 IP 없음 · 0.0.0.0' },
      { name: 'DHCP 서버', sub: 'UDP 67' },
    ],
    steps: [
      { active: [0], text: 'DISCOVER: IP 가 없어 브로드캐스트로 "DHCP 서버 있나요?"를 외칩니다' },
      { active: [1], text: 'OFFER: 서버가 "이 IP 어때요?"라고 제안합니다' },
      { active: [0], text: 'REQUEST: 클라이언트가 어느 서버의 제안을 받는지 밝히며 "그 IP 쓸게요"라고 알립니다' },
      { active: [1], text: 'ACK: 서버가 임대를 확정하고 이제 IP 를 쓸 수 있습니다' },
    ],
  },
  'w9d3-vhost-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: 'Host 헤더를 보냄' },
      { name: 'Apache', sub: '같은 IP · 80번 포트' },
      { name: 'ServerName 비교', sub: 'Host 헤더와 대조' },
      { name: 'site-a DocumentRoot', sub: '/var/www/site-a' },
      { name: 'site-b DocumentRoot', sub: '/var/www/site-b' },
    ],
    steps: [
      { active: [0, 1], text: '요청이 같은 IP 의 80번 포트로 들어옵니다' },
      { active: [1, 2], text: 'Apache 가 Host 헤더의 도메인이 어느 ServerName 과 같은지 비교합니다' },
      { active: [2, 3], text: 'www.site-a.com 이면 site-a 의 DocumentRoot 로 연결합니다' },
      { active: [2, 4], text: 'www.site-b.com 이면 site-b 의 DocumentRoot 로 연결합니다' },
      { active: [2, 3], text: '어느 ServerName 과도 맞지 않으면 첫 번째로 정의된 VirtualHost 가 처리합니다' },
    ],
  },
  'w9d4-proxy-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: 'Nginx 80번만 봄' },
      { name: 'Nginx :80', sub: '리버스 프록시' },
      { name: 'upstream backend', sub: '백엔드 그룹' },
      { name: '앱 서버 :8080', sub: '실제 처리' },
      { name: '앱 서버 :8081', sub: '실제 처리' },
    ],
    steps: [
      { active: [0, 1], text: '클라이언트는 백엔드의 존재를 모른 채 Nginx 80번에 요청을 보냅니다' },
      { active: [1, 2], text: 'location 안의 proxy_pass 가 요청을 upstream 그룹으로 넘깁니다' },
      { active: [2, 3], text: '여러 대면 라운드 로빈으로 번갈아 분배하고, 한 대는 8080으로 갑니다' },
      { active: [2, 4], text: '다음 요청은 다른 백엔드(8081)로 갑니다' },
      { active: [3, 1, 0], text: '응답은 Nginx 를 거쳐 클라이언트에게 돌아옵니다' },
    ],
  },
  'w9d5-journey-linux-master-1': {
    nodes: [
      { name: 'DHCP', sub: 'IP·게이트웨이·DNS 임대' },
      { name: 'DNS', sub: 'BIND 권한 서버' },
      { name: 'NTP', sub: 'chrony 시계 동기' },
      { name: 'Nginx', sub: '앞단' },
      { name: 'Apache', sub: '백엔드' },
    ],
    steps: [
      { active: [0], text: 'PC가 부팅할 때 IP·게이트웨이·DNS 서버를 임대받습니다 (DORA)' },
      { active: [1], text: '로컬 DNS가 www.example.com 을 BIND 권한 서버에 물어 IP 를 얻습니다' },
      { active: [2], text: '서버들은 chrony 로 시계를 맞춰 인증서와 로그의 일관성을 지킵니다' },
      { active: [3], text: '앞단 Nginx 가 요청을 받아 정적 파일은 직접, 동적은 백엔드로 프록시합니다' },
      { active: [4], text: '백엔드 Apache 가 동적 콘텐츠를 생성해 응답합니다' },
    ],
  },
  'w9d6-dump-linux-master-1': {
    nodes: [
      { name: 'webdb', sub: '원본 DB' },
      { name: 'mysqldump', sub: '출력 리다이렉션 >' },
      { name: '백업 파일', sub: '/backup/webdb.sql' },
      { name: '빈 webdb', sub: 'CREATE DATABASE 로 먼저 생성' },
      { name: 'mysql', sub: '입력 리다이렉션 <' },
    ],
    steps: [
      { active: [0, 1], text: 'mysqldump 가 DB 내용을 SQL 문(CREATE TABLE, INSERT …)으로 뽑아냅니다' },
      { active: [1, 2], text: '백업은 > 로 파일에 저장합니다. 방향을 바꾸면 백업 파일이 비워집니다' },
      { active: [3], text: '단일 덤프에는 CREATE DATABASE 가 없으므로 복구 전에 빈 DB 를 먼저 만듭니다' },
      { active: [2, 4], text: '복구는 < 로 덤프 파일을 mysql 클라이언트에 흘려 넣습니다' },
      { active: [4, 3], text: '빈 DB 에 테이블과 데이터가 다시 채워집니다' },
    ],
  },
  'w9d6-gates-linux-master-1': {
    nodes: [
      { name: '데몬', sub: 'systemctl status' },
      { name: '방화벽 3306', sub: 'firewall-cmd' },
      { name: 'bind-address', sub: '127.0.0.1 이면 로컬 전용' },
      { name: "계정 user@host", sub: "SELECT user,host" },
      { name: '권한', sub: 'SHOW GRANTS' },
    ],
    steps: [
      { active: [0], text: '데몬이 떠 있어야 합니다. 아니면 Can\'t connect 입니다' },
      { active: [1], text: '방화벽이 3306/TCP 를 허용해야 합니다. 아니면 Can\'t connect 입니다' },
      { active: [2], text: 'bind-address 가 127.0.0.1 이면 원격은 닿지 않아 Can\'t connect 입니다' },
      { active: [3], text: '서버까지 닿았어도 계정 호스트가 localhost 뿐이면 Access denied 입니다' },
      { active: [4], text: '계정이 있어도 필요한 GRANT 가 없으면 Access denied 입니다' },
    ],
  },
  'w10d1-flow-linux-master-1': {
    nodes: [
      { name: '발신 MUA', sub: '메일 작성' },
      { name: '발신 MTA', sub: 'SMTP' },
      { name: '수신 MTA', sub: 'SMTP' },
      { name: 'MDA', sub: '사서함에 배달' },
      { name: '수신자 MUA', sub: 'POP3 / IMAP' },
    ],
    steps: [
      { active: [0, 1], text: '발신자의 MUA 가 SMTP 로 발신 MTA 에 메일을 넘깁니다' },
      { active: [1, 2], text: 'MTA 끼리는 SMTP 로 서버에서 서버로 메일을 옮깁니다' },
      { active: [2, 3], text: 'MDA 가 받은 메일을 로컬 사용자 사서함에 최종 배달합니다' },
      { active: [3, 4], text: '수신자의 MUA 가 POP3/IMAP 으로 사서함을 읽습니다' },
    ],
  },
  'w10d2-mode-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: 'NAT 뒤일 수 있음' },
      { name: '서버 :21', sub: '제어 채널' },
      { name: '서버 :20', sub: '능동 모드 데이터' },
      { name: '서버 고포트', sub: '수동 모드 데이터' },
    ],
    steps: [
      { active: [0, 1], text: '두 모드 모두 먼저 21번 제어 연결로 로그인하고 명령을 보냅니다' },
      { active: [0, 1], text: '능동 모드: 클라이언트가 PORT 로 "내 데이터 포트는 1500"이라고 알립니다' },
      { active: [2, 0], text: '능동 모드: 서버가 20번에서 클라이언트 1500번으로 거꾸로 데이터 연결을 엽니다' },
      { active: [0, 1], text: '수동 모드: 클라이언트가 PASV 로 요청하면 서버가 "포트 50000을 열어뒀다"고 알립니다' },
      { active: [0, 3], text: '수동 모드: 클라이언트가 서버 50000번으로 데이터 연결을 엽니다' },
    ],
  },
  'w10d3-auth-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: '개인키 보관' },
      { name: 'known_hosts', sub: '접속했던 서버의 호스트 키' },
      { name: 'sshd 서버', sub: '22번' },
      { name: 'authorized_keys', sub: '허용할 공개키 목록' },
    ],
    steps: [
      { active: [0, 2], text: '클라이언트가 서버에 접속합니다' },
      { active: [0, 1], text: 'known_hosts 의 기록으로 "이 서버가 맞나"를 확인해 중간자 공격을 탐지합니다' },
      { active: [2, 3], text: '서버가 authorized_keys 의 공개키로 도전(challenge)을 냅니다' },
      { active: [0, 2], text: '클라이언트가 개인키로 답해 신원을 증명하면 비밀번호 없이 로그인됩니다' },
    ],
  },
  'w10d4-xcs-linux-master-1': {
    nodes: [
      { name: '원격 응용프로그램', sub: 'X 클라이언트' },
      { name: '내 앞 기기', sub: 'X 서버 · 화면·키보드·마우스' },
    ],
    steps: [
      { active: [0], text: '원격에서 돌아도 응용프로그램은 항상 X 클라이언트입니다' },
      { active: [0, 1], text: 'X 클라이언트가 DISPLAY 가 가리키는 X 서버에 "이렇게 그려줘"라고 요청합니다' },
      { active: [1], text: '화면을 가진 내 앞 기기, 즉 X 서버가 하드웨어를 관리하며 실제로 그림을 그립니다' },
    ],
  },
  'w11d1-gates-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: '윈도 · smbclient' },
      { name: 'Samba 권한', sub: 'smb.conf: valid users · writable' },
      { name: '리눅스 권한', sub: 'chmod · chown' },
      { name: '공유 디렉터리', sub: 'path 로 지정' },
    ],
    steps: [
      { active: [0], text: '클라이언트가 공유에 접속을 요청합니다' },
      { active: [0, 1], text: '첫 관문: smb.conf 의 Samba 수준 권한을 검사합니다' },
      { active: [1, 2], text: '둘째 관문: 그 디렉터리의 리눅스 파일시스템 권한을 검사합니다' },
      { active: [2, 3], text: '두 관문을 모두 통과해야 접근됩니다' },
      { active: [1, 2, 3], text: '둘 중 하나라도 막으면 거부되고, 쓰기 불가는 대개 리눅스 권한 문제입니다' },
    ],
  },
  'w11d2-rpc-linux-master-1': {
    nodes: [
      { name: '클라이언트', sub: 'mount -t nfs' },
      { name: 'rpcbind', sub: '고정 포트 111' },
      { name: 'NFS 서버', sub: 'nfsd · 2049' },
    ],
    steps: [
      { active: [0, 1], text: 'NFSv3: 클라이언트가 서버의 rpcbind(111)에 NFS 서비스 포트를 묻습니다' },
      { active: [1], text: 'rpcbind 가 죽어 있으면 여기서 막혀 마운트가 되지 않습니다' },
      { active: [0, 2], text: '응답받은 포트로 실제 NFS 통신을 합니다' },
      { active: [0, 2], text: 'NFSv4: rpcbind 를 거치지 않고 고정 포트 2049 로 바로 접속합니다' },
    ],
  },
  'w11d2-space-linux-master-1': {
    nodes: [
      { name: '192.168.1.10(rw)', sub: '공백 없음' },
      { name: '192.168.1.10 (rw)', sub: '공백 있음' },
      { name: '10번 호스트', sub: '' },
      { name: '모든 호스트(*)', sub: '' },
    ],
    steps: [
      { active: [0, 2], text: '공백이 없으면 10번 호스트에 rw 권한만 줍니다' },
      { active: [1, 2], text: '공백이 있으면 10번 호스트는 기본 권한(ro)이 됩니다' },
      { active: [1, 3], text: '괄호 안의 rw 가 모든 호스트(*)에 붙어 전체에 열립니다' },
    ],
  },
  'w11d3-order-linux-master-1': {
    nodes: [
      { name: '위쪽 규칙', sub: '전부 DROP' },
      { name: '-A 로 추가한 ACCEPT', sub: '체인 맨 끝' },
      { name: '-I 로 삽입한 ACCEPT', sub: '체인 맨 앞' },
    ],
    steps: [
      { active: [0], text: '체인은 위에서 아래로 순서대로 규칙을 검사합니다' },
      { active: [0, 1], text: '-A 로 붙인 ACCEPT 는 맨 끝이라, 이미 위의 DROP 에 걸려 도달하지 못합니다' },
      { active: [2, 0], text: '-I 로 ACCEPT 를 앞에 삽입하면 DROP 보다 먼저 일치해 허용됩니다' },
    ],
  },
  'w11d4-tcpwrap-linux-master-1': {
    nodes: [
      { name: '연결 요청', sub: '서비스가 받음' },
      { name: 'hosts.allow', sub: '먼저 검사' },
      { name: 'hosts.deny', sub: '다음 검사' },
      { name: '허용', sub: '' },
      { name: '거부', sub: '' },
    ],
    steps: [
      { active: [0, 1], text: '연결 요청이 오면 /etc/hosts.allow 를 먼저 검사합니다' },
      { active: [1, 3], text: '일치하면 허용하고 바로 종료합니다' },
      { active: [1, 2], text: 'hosts.allow 에 없으면 /etc/hosts.deny 를 검사합니다' },
      { active: [2, 4], text: 'hosts.deny 에 일치하면 거부합니다' },
      { active: [3], text: '어느 쪽에도 없으면 기본 허용입니다' },
    ],
  },
  'w11d4-selinux-linux-master-1': {
    nodes: [
      { name: '프로세스', sub: '예: httpd_t' },
      { name: 'rwx 권한', sub: 'DAC' },
      { name: 'SELinux 정책', sub: 'MAC' },
      { name: '파일', sub: '예: httpd_sys_content_t' },
    ],
    steps: [
      { active: [0, 1], text: '프로세스가 파일에 접근하면 먼저 rwx 권한(DAC)을 검사합니다' },
      { active: [1, 3], text: 'rwx 권한을 통과했다고 끝이 아닙니다' },
      { active: [0, 2, 3], text: '정책이 프로세스 타입과 파일 타입을 다시 검사합니다(MAC)' },
      { active: [2], text: 'root 조차 이 정책을 벗어날 수 없습니다' },
      { active: [2, 3], text: '타입이 맞지 않으면 권한이 맞아도 접근이 거부됩니다' },
    ],
  },
  'w11d4-logrotate-linux-master-1': {
    nodes: [
      { name: 'myapp.log', sub: '현재 로그' },
      { name: 'myapp.log.1', sub: '직전 순환' },
      { name: 'myapp.log.2 …', sub: '더 오래된 것' },
      { name: '가장 오래된 로그', sub: 'rotate N 을 넘으면 삭제' },
      { name: '새 myapp.log', sub: 'create 로 생성' },
    ],
    steps: [
      { active: [0, 1], text: '순환되면 myapp.log 가 myapp.log.1 로 밀려납니다' },
      { active: [1, 2], text: '이전 로그는 .1 에서 .2 … 로 번호가 하나씩 밀립니다' },
      { active: [3], text: 'rotate 4 면 5번째가 될 때 가장 오래된 것이 삭제됩니다' },
      { active: [4], text: '순환 뒤 새 빈 로그 파일이 지정한 권한으로 만들어집니다' },
    ],
  },
  'w12d1-link-linux-master-1': {
    nodes: [
      { name: 'orig.txt', sub: '원본' },
      { name: 'hard.txt', sub: '하드 링크 · 같은 inode' },
      { name: 'soft.txt', sub: '심볼릭 링크 · 별도 inode' },
      { name: '데이터', sub: '파일 내용' },
    ],
    steps: [
      { active: [0, 1, 3], text: '하드 링크는 원본과 같은 inode 를 공유합니다' },
      { active: [2, 0], text: '심볼릭 링크는 별도 inode 에 원본 경로를 담고 있습니다' },
      { active: [1, 3], text: '원본을 지워도 하드 링크로는 데이터가 그대로 남습니다' },
      { active: [2], text: '심볼릭 링크는 원본이 사라지면 깨진 링크가 됩니다' },
    ],
  },
  'w12d2-fstab-linux-master-1': {
    nodes: [
      { name: '1 장치', sub: '/dev/sda1 · UUID' },
      { name: '2 마운트 지점', sub: '/home' },
      { name: '3 종류', sub: 'ext4 · xfs · swap' },
      { name: '4 옵션', sub: 'defaults · noatime' },
      { name: '5 dump', sub: '백업 여부' },
      { name: '6 fsck 순서', sub: '루트=1 · 나머지=2' },
    ],
    steps: [
      { active: [0], text: '1번 필드: 장치 또는 UUID/LABEL' },
      { active: [1], text: '2번 필드: 마운트 지점' },
      { active: [2], text: '3번 필드: 파일시스템 종류(ext4, xfs, swap)' },
      { active: [3], text: '4번 필드: 마운트 옵션(defaults, noatime, ro)' },
      { active: [4], text: '5번 필드: dump 백업 여부(0=안 함)' },
      { active: [5], text: '6번 필드: fsck 검사 순서(0=검사 안 함, 1=루트, 2=나머지)' },
    ],
  },
  'w12d2-cron-linux-master-1': {
    nodes: [
      { name: '분', sub: '0-59' },
      { name: '시', sub: '0-23' },
      { name: '일', sub: '1-31' },
      { name: '월', sub: '1-12' },
      { name: '요일', sub: '0-7 · 0과 7=일요일' },
    ],
    steps: [
      { active: [0], text: '첫 필드는 분(0-59)입니다' },
      { active: [1], text: '둘째 필드는 시(0-23)입니다' },
      { active: [2], text: '셋째 필드는 일(1-31)입니다' },
      { active: [3], text: '넷째 필드는 월(1-12)입니다' },
      { active: [4], text: '다섯째 필드는 요일이며 0과 7이 모두 일요일입니다' },
      { active: [0, 1], text: '예: 30 2 * * * 는 매일 02:30 에 실행됩니다' },
    ],
  },
  'w12d3-lvm-linux-master-1': {
    nodes: [
      { name: 'PV', sub: '물리 볼륨' },
      { name: 'VG', sub: '볼륨 그룹 · 저장 풀' },
      { name: 'LV', sub: '논리 볼륨' },
      { name: '파일시스템', sub: 'ext4 · xfs' },
    ],
    steps: [
      { active: [0], text: 'pvcreate: 디스크나 파티션을 LVM용으로 초기화합니다' },
      { active: [0, 1], text: 'vgcreate: PV 들을 하나의 볼륨 그룹으로 묶습니다' },
      { active: [1, 2], text: 'lvcreate: VG 에서 논리 볼륨을 잘라냅니다' },
      { active: [2, 3], text: 'mkfs 와 mount: 파일시스템을 만들어 디렉터리에 연결합니다' },
      { active: [1], text: '확장 ①: vgextend 로 VG 에 PV 를 추가해 풀을 키웁니다' },
      { active: [2], text: '확장 ②: lvextend 로 LV 를 키웁니다' },
      { active: [3], text: '확장 ③: resize2fs / xfs_growfs 까지 해야 실제 용량이 늘어납니다' },
    ],
  },
  'w12d4-job-linux-master-1': {
    nodes: [
      { name: '포그라운드', sub: '실행 중인 작업' },
      { name: '일시 정지', sub: 'Ctrl + Z' },
      { name: '백그라운드', sub: 'bg %번호' },
      { name: '종료', sub: 'Ctrl + C' },
    ],
    steps: [
      { active: [0], text: '셸에서 실행 중인 작업이 포그라운드에 있습니다' },
      { active: [0, 1], text: 'Ctrl + Z(SIGTSTP)를 누르면 작업이 일시 정지됩니다' },
      { active: [1, 2], text: 'bg %1 로 멈춘 작업을 백그라운드에서 재개합니다' },
      { active: [2, 0], text: 'fg %1 로 다시 포그라운드로 가져옵니다' },
      { active: [0, 3], text: 'Ctrl + C(SIGINT)는 정지가 아니라 종료입니다' },
    ],
  },
  'w13d1-saveapply-linux-master-1': {
    nodes: [
      { name: 'nmcli con modify', sub: '프로파일에 저장' },
      { name: '프로파일', sub: '영구 설정' },
      { name: 'nmcli con up', sub: '재활성화' },
      { name: '실행 중인 연결', sub: '지금 적용된 상태' },
    ],
    steps: [
      { active: [0, 1], text: 'modify 는 프로파일에 저장만 하고 즉시 적용하지 않습니다' },
      { active: [1], text: '저장된 값은 영구 설정이라 재부팅 후에도 남습니다' },
      { active: [1, 2], text: 'nmcli con up 으로 프로파일을 다시 올려야 합니다' },
      { active: [2, 3], text: '이제 변경 사항이 실행 상태에 반영됩니다' },
    ],
  },
  'w13d1-ladder-linux-master-1': {
    nodes: [
      { name: 'ip a', sub: 'IP 가 있나' },
      { name: 'ping 게이트웨이', sub: 'L2/L3 도달' },
      { name: 'ping 8.8.8.8', sub: '외부 도달' },
      { name: 'ping 도메인 · dig', sub: '이름 해석' },
    ],
    steps: [
      { active: [0], text: '먼저 ip a 로 주소가 붙어 있는지 봅니다 (ONBOOT, nmcli con up)' },
      { active: [0, 1], text: '게이트웨이 ping 이 실패하면 같은 망 문제이니 ip r 로 확인합니다' },
      { active: [1, 2], text: '게이트웨이는 되는데 외부 IP 가 안 되면 기본 경로·방화벽을 봅니다' },
      { active: [2, 3], text: 'IP 는 되는데 도메인이 안 되면 DNS(resolv.conf) 문제입니다' },
    ],
  },
  'w13d2-apply-linux-master-1': {
    nodes: [
      { name: '설정 파일 수정', sub: '지시어 철자까지 정확히' },
      { name: '문법 검사', sub: 'httpd -t · sshd -t · testparm' },
      { name: '적용', sub: 'systemctl restart · exportfs -ra' },
      { name: '확인', sub: 'systemctl status · ss -tuln' },
    ],
    steps: [
      { active: [0], text: '설정 파일을 고칩니다' },
      { active: [0, 1], text: '전용 도구로 문법을 검사합니다 (named-checkconf, named-checkzone 도 있습니다)' },
      { active: [1, 2], text: '재시작해야 반영됩니다. NFS 는 재시작 없이 exportfs -ra 로 즉시 적용합니다' },
      { active: [2, 3], text: 'status 로 상태를, ss -tuln 으로 포트가 열렸는지 확인합니다' },
    ],
  },
  'w13d3-freq-linux-master-1': {
    nodes: [
      { name: 'grep', sub: '패턴 줄만 추출' },
      { name: 'awk', sub: 'N번째 필드 출력' },
      { name: 'sort', sub: '같은 값을 모음' },
      { name: 'uniq -c', sub: '중복 제거 + 개수' },
      { name: 'sort -rn', sub: '숫자 내림차순' },
    ],
    steps: [
      { active: [0, 1], text: 'grep 으로 실패 줄을 뽑고 awk 로 IP 필드만 꺼냅니다' },
      { active: [2], text: 'sort 가 같은 값끼리 이웃하게 모읍니다' },
      { active: [2, 3], text: 'uniq -c 는 정렬된 입력에서만 제대로 동작해 개수를 셉니다' },
      { active: [4], text: 'sort -rn 이 많은 순으로 정렬하고 head 로 상위만 봅니다' },
    ],
  },
  'w13d4-reload-linux-master-1': {
    nodes: [
      { name: '--permanent', sub: '저장만 함' },
      { name: '저장된 규칙', sub: '재부팅 후에도 유지' },
      { name: '--reload', sub: '다시 읽기' },
      { name: '현재 세션', sub: '지금 적용된 규칙' },
    ],
    steps: [
      { active: [0, 1], text: '--permanent 만 쓰면 규칙이 저장만 되고 지금은 적용되지 않습니다' },
      { active: [1, 2], text: '--reload 가 저장된 규칙을 다시 읽어 옵니다' },
      { active: [2, 3], text: '그제야 현재 세션에 반영됩니다' },
      { active: [0, 1, 3], text: '--reload 없이 --add-service 만 하면 지금은 되지만 재부팅하면 사라집니다' },
    ],
  },
  'w13d5-solve-linux-master-1': {
    nodes: [
      { name: '① 어느 영역인가', sub: '네트워크 · 서비스 · 스크립트 · 보안' },
      { name: '② 임시인가 영구인가', sub: '재부팅 후 유지 여부' },
      { name: '③ 어느 파일·명령인가', sub: '정확한 지시어·옵션' },
      { name: '소거법', sub: '틀린 곳을 찾아 지움' },
    ],
    steps: [
      { active: [0], text: '문제를 읽고 먼저 어느 영역인지 가립니다' },
      { active: [1], text: '임시 설정인지 영구 설정인지 따집니다' },
      { active: [2], text: '그 기능을 하는 파일과 명령을 떠올립니다' },
      { active: [3], text: '보기 4개 중 3개는 방향·옵션·철자가 틀린 함정이니 틀린 곳을 지웁니다' },
    ],
  },
  'w14d1-boot-linux-master-1': {
    nodes: [
      { name: 'BIOS/UEFI', sub: '펌웨어' },
      { name: 'GRUB', sub: '부트로더' },
      { name: '커널', sub: '로드' },
      { name: 'initramfs', sub: '초기 램 파일시스템' },
      { name: 'systemd', sub: 'PID 1' },
      { name: '타깃', sub: 'multi-user · graphical' },
    ],
    steps: [
      { active: [0, 1], text: 'BIOS/UEFI 가 부트로더 GRUB 을 불러옵니다' },
      { active: [1, 2], text: 'GRUB 이 커널을 로드합니다' },
      { active: [2, 3], text: '커널이 initramfs 를 이용해 초기 준비를 합니다' },
      { active: [3, 4], text: 'init/systemd 가 PID 1 로 시작합니다' },
      { active: [4, 5], text: '타깃에 도달합니다 (런레벨 3=multi-user, 5=graphical)' },
    ],
  },
  'w14d3-dora-linux-master-1': {
    nodes: [
      { name: 'Discover', sub: '탐색' },
      { name: 'Offer', sub: '제안' },
      { name: 'Request', sub: '요청' },
      { name: 'Ack', sub: '확인' },
    ],
    steps: [
      { active: [0], text: '클라이언트가 브로드캐스트로 DHCP 서버를 찾습니다 (Discover)' },
      { active: [0, 1], text: '서버가 빌려줄 IP 를 제안합니다 (Offer)' },
      { active: [1, 2], text: '클라이언트가 그 IP 를 쓰겠다고 요청합니다 (Request)' },
      { active: [2, 3], text: '서버가 확인해 주면 IP 임대(lease)가 시작됩니다 (Ack)' },
    ],
  },
  'w14d4-mount-linux-master-1': {
    nodes: [
      { name: 'fdisk', sub: '파티션 생성' },
      { name: 'mkfs.ext4', sub: '파일시스템 생성' },
      { name: 'mkdir', sub: '마운트 포인트' },
      { name: 'mount', sub: '임시 마운트' },
      { name: '/etc/fstab', sub: '영구 등록' },
    ],
    steps: [
      { active: [0], text: 'fdisk /dev/sdb 로 파티션을 만듭니다' },
      { active: [0, 1], text: 'mkfs.ext4 /dev/sdb1 로 파일시스템을 만듭니다' },
      { active: [2], text: 'mkdir /data 로 마운트 포인트를 만듭니다' },
      { active: [3], text: 'mount 로 붙이면 임시라서 재부팅하면 사라집니다' },
      { active: [3, 4], text: '/etc/fstab 에 6필드를 정확히 써야 영구 마운트가 됩니다' },
    ],
  },
  'w14d4-rootreset-linux-master-1': {
    nodes: [
      { name: 'rd.break', sub: 'GRUB 커널 라인에 추가' },
      { name: 'remount,rw', sub: 'mount -o remount,rw /sysroot' },
      { name: 'chroot', sub: 'chroot /sysroot' },
      { name: 'passwd', sub: '새 root 암호' },
      { name: 'autorelabel', sub: 'touch /.autorelabel' },
    ],
    steps: [
      { active: [0], text: '커널 라인에 rd.break 를 추가해 initramfs 셸로 들어갑니다' },
      { active: [0, 1], text: '/sysroot 를 읽기·쓰기로 다시 마운트합니다' },
      { active: [1, 2], text: 'chroot /sysroot 로 실제 시스템 루트로 들어갑니다' },
      { active: [2, 3], text: 'passwd 로 root 암호를 새로 정합니다' },
      { active: [3, 4], text: 'touch /.autorelabel 로 SELinux 재라벨을 예약합니다' },
    ],
  },
  'w14d5-twopass-linux-master-1': {
    nodes: [
      { name: '여백 정리', sub: '포트표 · 시그널 · 런레벨' },
      { name: '1차 통과', sub: '아는 것 빠르게' },
      { name: '별표', sub: '1분 넘으면 표시하고 넘어감' },
      { name: '2차 통과', sub: '별표 문제 집중' },
    ],
    steps: [
      { active: [0], text: '시험이 시작되면 포트표·시그널·런레벨을 먼저 여백에 적습니다' },
      { active: [1], text: '1차 통과에서는 아는 문제를 빠르게 풉니다' },
      { active: [1, 2], text: '모르는 문제에 매달리지 않고 별표를 치고 넘어갑니다' },
      { active: [2, 3], text: '한 바퀴를 돈 뒤 별표 문제로 돌아와 집중합니다' },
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
  'w3d1-startup-linux-master-1': {
    boxes: [
      { name: '/etc/profile', sub: '전역 · 로그인 셸' },
      { name: '~/.bash_profile', sub: '또는 .bash_login, .profile 중 처음 하나' },
      { name: '~/.bashrc', sub: '개인 · 대화형 셸' },
      { name: '/etc/bashrc', sub: '전역 · RHEL 계열은 .bashrc 가 불러옴' },
      { name: '~/.bash_logout', sub: '로그아웃 시' },
    ],
    options: [
      { label: '콘솔·SSH로 로그인', on: [0, 1], note: '먼저 /etc/profile, 그다음 홈에서 처음 발견되는 파일 하나를 읽습니다.' },
      { label: '터미널에서 새 탭 열기', on: [2, 3], note: '로그인을 거치지 않는 대화형 셸은 ~/.bashrc 를 읽고, RHEL 계열은 그 안에서 /etc/bashrc 를 불러옵니다.' },
      { label: '.bash_profile 안에서 .bashrc 를 불러올 때', on: [0, 1, 2, 3], note: '대부분의 배포판이 이렇게 써 두어 로그인 셸에서도 .bashrc 설정이 적용됩니다.' },
      { label: '로그아웃', on: [4], note: '로그아웃할 때 ~/.bash_logout 이 실행됩니다.' },
    ],
  },
  'w3d2-fdorder-linux-master-1': {
    boxes: [
      { name: 'stdout(1) → out.txt', sub: '파일로' },
      { name: 'stderr(2) → out.txt', sub: '파일로' },
      { name: 'stdout(1) → 화면', sub: '터미널' },
      { name: 'stderr(2) → 화면', sub: '터미널' },
    ],
    options: [
      { label: 'command > out.txt 2>&1', on: [0, 1], note: '먼저 1번을 파일로 돌리고, 2번을 1번이 가는 곳(파일)에 맞춥니다. 둘 다 파일로 갑니다.' },
      { label: 'command 2>&1 > out.txt', on: [0, 3], note: '2>&1 이 먼저라 2번은 그 시점의 1번(화면)을 따라갑니다. 뒤의 > 는 1번만 파일로 바꿔 stderr 는 화면에 남습니다.' },
      { label: 'command &> out.txt', on: [0, 1], note: 'bash 단축 표기로 > out.txt 2>&1 과 같습니다.' },
    ],
  },
  'w3d5-week-linux-master-1': {
    boxes: [
      { name: 'D1 내 환경', sub: 'export set env · profile bashrc' },
      { name: 'D2 데이터 흐름', sub: '> 2>&1 < | · * ? 따옴표' },
      { name: 'D3 작업 다루기', sub: 'alias history · & bg fg nohup' },
      { name: 'D4 스크립트', sub: '#! $1 $? [ ] · if for 함수' },
    ],
    options: [
      { label: '변수를 자식 셸에 넘기기 (export)', on: [0], note: 'export 한 환경 변수만 부모에서 자식으로 상속됩니다.' },
      { label: '에러까지 파일로 보내기 (> file 2>&1)', on: [1], note: '1번을 먼저 파일로 돌린 뒤 2번을 합쳐야 둘 다 파일로 갑니다.' },
      { label: '별칭을 영구 적용 (~/.bashrc)', on: [0, 2], note: 'alias 는 ~/.bashrc 에 적어 두어야 셸을 띄울 때마다 적용됩니다.' },
      { label: '터미널을 닫아도 작업 유지 (nohup cmd &)', on: [2], note: 'SIGHUP 을 무시하게 하고 &로 백그라운드에서 실행합니다.' },
      { label: '스크립트를 현재 셸에서 실행 (source)', on: [0, 3], note: 'source 는 현재 셸 안에서 읽어 변수와 함수를 그대로 남깁니다.' },
      { label: '직전 명령의 성패 확인 ($?)', on: [3], note: '종료 코드 0 이 성공이고 조건문이 이 값을 보고 분기합니다.' },
    ],
  },
  'w4d1-files-linux-master-1': {
    boxes: [
      { name: '/etc/passwd', sub: '7필드 · 644 · 신원' },
      { name: '/etc/shadow', sub: '9필드 · 000/400 · 해시와 수명' },
      { name: '/etc/group', sub: '4필드 · 644 · 보조 멤버' },
      { name: '/etc/gshadow', sub: '4필드 · 400 · 그룹 암호와 관리자' },
    ],
    options: [
      { label: '로그인 셸과 홈 디렉터리', on: [0], note: 'passwd 의 6번째(홈)와 7번째(셸) 필드입니다.' },
      { label: '암호 해시($6$ ...)', on: [1], note: '해시는 passwd 가 아닌 shadow 의 2번째 필드에 있습니다.' },
      { label: '암호 수명 Min · Max · Warn', on: [1], note: 'shadow 의 4~6번째 필드입니다. 날짜는 1970-01-01 부터의 경과 일수입니다.' },
      { label: '사용자의 기본 그룹 번호(GID)', on: [0, 2], note: 'passwd 4번째 필드의 GID 가 group 의 GID 와 매칭됩니다.' },
      { label: '보조 그룹 멤버 목록', on: [2], note: 'group 의 4번째 필드는 보조 그룹 멤버만 나열합니다.' },
      { label: '그룹 암호와 그룹 관리자', on: [3], note: '실제 그룹 암호 해시와 관리자 목록은 gshadow 에 있습니다.' },
      { label: '짝 파일 정합성 검사 (pwck, grpck)', on: [0, 1, 2, 3], note: 'passwd↔shadow 는 pwck, group↔gshadow 는 grpck 로 검사합니다.' },
    ],
  },
  'w4d2-pamflag-linux-master-1': {
    boxes: [
      { name: 'required', sub: '실패해도 끝까지 실행' },
      { name: 'requisite', sub: '실패하면 즉시 중단' },
      { name: 'sufficient', sub: '성공하면 즉시 성공' },
      { name: 'optional', sub: '영향 없음' },
    ],
    options: [
      { label: '실패 시 최종 실패가 확정되지만 나머지 모듈은 끝까지 실행', on: [0], note: 'required 는 어느 단계에서 틀렸는지 드러내지 않고 뒤 모듈을 마저 실행합니다.' },
      { label: '실패 시 즉시 중단하고 실패 반환', on: [1], note: 'requisite 는 실패하면 바로 끊습니다.' },
      { label: '성공하면 아래 같은 타입 모듈을 실행하지 않고 성공 반환', on: [2], note: '앞선 required 실패가 없을 때만 해당합니다. 아래 검증이 무력화되므로 스택 순서가 곧 정책입니다.' },
      { label: '성공해도 실패해도 결과에 영향 없음', on: [3], note: '그 타입에 하나뿐일 때만 결과에 반영됩니다.' },
      { label: '성공하면 계속 진행', on: [0, 1], note: 'required 와 requisite 모두 성공하면 다음 모듈로 넘어갑니다.' },
    ],
  },
  'w4d4-special-linux-master-1': {
    boxes: [
      { name: 'SetUID (4)', sub: 'owner x 자리 → s' },
      { name: 'SetGID (2)', sub: 'group x 자리 → s' },
      { name: 'Sticky (1)', sub: 'other x 자리 → t' },
    ],
    options: [
      { label: '/usr/bin/passwd (-rwsr-xr-x)', on: [0], note: '누가 실행하든 소유자(root) 권한으로 동작해 shadow 를 수정할 수 있습니다.' },
      { label: '/tmp (drwxrwxrwt, 1777)', on: [2], note: '모두 쓸 수 있지만 남의 파일은 삭제할 수 없습니다.' },
      { label: 'chmod 2775 /project 로 협업 디렉터리', on: [1], note: '그 안에 만든 파일의 그룹이 디렉터리의 그룹으로 상속됩니다.' },
      { label: 'chmod 6755 program', on: [0, 1], note: 'SetUID(4)와 SetGID(2)를 함께 거는 값입니다.' },
      { label: '대문자 S 또는 T 로 보일 때', on: [0, 1, 2], note: '특수 권한은 켜졌지만 그 자리에 실행 권한이 없다는 경고 신호입니다.' },
    ],
  },
  'w4d5-week-linux-master-1': {
    boxes: [
      { name: '계정 파일', sub: 'passwd · shadow · group · gshadow' },
      { name: '관리 명령', sub: 'useradd · usermod · chage · su · sudo' },
      { name: '권한 산수', sub: 'rwx · 8진수 · chmod · umask' },
      { name: '특수 권한 · ACL', sub: 'SetUID · SetGID · Sticky · setfacl' },
    ],
    options: [
      { label: 'UID 0 계정 점검', on: [0], note: 'awk 로 passwd 의 3번 필드가 0 인 계정을 찾습니다. root 만 나와야 정상입니다.' },
      { label: 'usermod -aG 로 보조 그룹 추가', on: [1], note: '-a 를 빠뜨리면 기존 보조 그룹이 통째로 교체됩니다.' },
      { label: 'umask 022 → 파일 644, 디렉터리 755', on: [2], note: '파일은 666, 디렉터리는 777에서 출발해 umask 비트를 끕니다.' },
      { label: 'find / -perm -4000 으로 SetUID 점검', on: [3], note: '의도치 않은 SetUID 바이너리를 찾는 보안 감사 명령입니다.' },
      { label: '신규 직원 첫 로그인 때 암호 강제 변경', on: [0, 1], note: 'chage -d 0 으로 shadow 의 마지막 변경일을 0 으로 만듭니다.' },
      { label: 'SetGID 협업 디렉터리 구축', on: [1, 2, 3], note: '그룹 생성(Day 2)과 권한(Day 3), SetGID 2775(Day 4)가 함께 쓰입니다.' },
    ],
  },
  'w5d2-table-linux-master-1': {
    boxes: [
      { name: 'MBR', sub: 'BIOS 시대' },
      { name: 'GPT', sub: 'UEFI 시대' },
    ],
    options: [
      { label: '2TB 가 넘는 디스크', on: [1], note: 'MBR 은 2TB 이후 공간을 쓸 수 없어 대용량은 GPT 여야 합니다.' },
      { label: '주 파티션 4개 제한', on: [0], note: '파티션 테이블 공간이 64바이트뿐이라 확장·논리 파티션으로 우회합니다.' },
      { label: '파티션마다 고유 GUID', on: [1], note: '디스크 순서가 바뀌어도 파티션을 안정적으로 식별합니다.' },
      { label: '논리 파티션은 5번부터', on: [0], note: '주 파티션이 1~4번이라 논리 파티션은 sda5 부터 시작합니다.' },
      { label: '주+백업 이중 테이블', on: [1], note: 'GPT 는 디스크 앞뒤에 테이블을 둡니다.' },
    ],
  },
  'w5d2-fstab-linux-master-1': {
    boxes: [
      { name: '① 장치', sub: 'UUID= 권장' },
      { name: '② 마운트 포인트', sub: '붙일 디렉터리' },
      { name: '③ 타입', sub: 'ext4 · xfs · swap' },
      { name: '④ 옵션', sub: 'defaults · noauto' },
      { name: '⑤ dump', sub: '백업 대상 여부' },
      { name: '⑥ pass', sub: 'fsck 검사 순서' },
    ],
    options: [
      { label: '장치명이 바뀌어도 안전하게', on: [0], note: 'sdb→sdc 처럼 이름이 바뀔 수 있어 UUID 로 적는 것이 정석입니다.' },
      { label: 'swap 항목의 마운트 포인트', on: [1], note: 'swap 은 none 또는 swap 으로 적습니다.' },
      { label: '부팅 시 자동 마운트 안 함', on: [3], note: 'noauto 옵션이면 수동 mount 만 허용됩니다.' },
      { label: '백업 도구 dump 용 플래그', on: [4], note: '거의 항상 0 입니다.' },
      { label: '루트는 1, 나머지 2, 안 함 0', on: [5], note: '1번을 먼저 검사하고 2번들은 병렬로 검사합니다.' },
    ],
  },
  'w5d3-swap-linux-master-1': {
    boxes: [
      { name: 'mkswap', sub: '스왑 시그니처 기록' },
      { name: 'swapon', sub: '활성화' },
      { name: 'swapoff', sub: '비활성화' },
      { name: 'swapon -s', sub: '상태 확인' },
      { name: 'fstab', sub: 'none swap sw 0 0' },
    ],
    options: [
      { label: '스왑 영역 초기화', on: [0], note: '파일시스템이 아니라 스왑 시그니처와 헤더를 씁니다.' },
      { label: '스왑 켜기', on: [1], note: '스왑은 mount 가 아니라 swapon 으로 켭니다.' },
      { label: '스왑 끄기', on: [2], note: '정리할 때 swapoff 를 씁니다.' },
      { label: '켜진 스왑 보기', on: [3], note: 'cat /proc/swaps 와 free -h 로도 봅니다.' },
      { label: '부팅 때 자동으로 켜기', on: [4], note: '등록 후 swapon -a 로 일괄 활성화합니다.' },
    ],
  },
  'w5d4-raid-linux-master-1': {
    boxes: [
      { name: 'RAID 0', sub: '스트라이핑' },
      { name: 'RAID 1', sub: '미러링' },
      { name: 'RAID 5', sub: '분산 패리티' },
      { name: 'RAID 6', sub: '이중 패리티' },
      { name: 'RAID 10', sub: '1+0' },
    ],
    options: [
      { label: '최소 디스크 2장', on: [0, 1], note: 'RAID 0 과 1 은 2장이면 됩니다.' },
      { label: '최소 디스크 4장', on: [3, 4], note: 'RAID 6 과 10 은 4장이 필요합니다.' },
      { label: '패리티를 쓴다', on: [2, 3], note: '패리티는 5 와 6 만 씁니다. RAID 1 은 단순 미러입니다.' },
      { label: '디스크 한 장도 못 견딘다', on: [0], note: 'RAID 0 은 하나 죽으면 전멸입니다.' },
      { label: '두 장이 죽어도 복구', on: [3], note: 'RAID 6 은 이중 패리티라 2장까지 견딥니다.' },
    ],
  },
  'w5d4-tools-linux-master-1': {
    boxes: [
      { name: 'df', sub: '파일시스템 용량' },
      { name: 'du', sub: '경로 사용량' },
      { name: 'lsblk', sub: '장치 트리' },
      { name: 'blkid', sub: 'UUID · 타입' },
      { name: 'fsck', sub: '무결성 검사' },
    ],
    options: [
      { label: '파일시스템에 남은 용량', on: [0], note: 'df -h 로 마운트된 FS 단위의 용량을 봅니다.' },
      { label: '이 디렉터리가 차지하는 용량', on: [1], note: 'du -sh 로 경로 단위 합계를 봅니다.' },
      { label: '디스크-파티션-마운트 관계', on: [2], note: 'lsblk -f 로 FSTYPE 과 UUID 도 함께 봅니다.' },
      { label: 'fstab 에 쓸 UUID 확인', on: [3], note: 'blkid /dev/sdb1 로 UUID 와 TYPE 을 봅니다.' },
      { label: '파일시스템 손상 복구', on: [4], note: '반드시 언마운트 상태에서 실행합니다.' },
    ],
  },
  'w5d5-layer-linux-master-1': {
    boxes: [
      { name: 'RAID', sub: 'mdadm' },
      { name: 'LVM', sub: 'PV · VG · LV' },
      { name: '파일시스템', sub: 'ext4 · xfs' },
      { name: '쿼터', sub: 'soft · hard' },
    ],
    options: [
      { label: '디스크 한 장이 죽어도 버티기', on: [0], note: 'RAID 가 안전성을 담당합니다.' },
      { label: '서비스 중단 없이 용량 늘리기', on: [1], note: 'LVM 이 유연성을 담당합니다.' },
      { label: '파일 이름·inode·블록 구조', on: [2], note: '파일시스템이 데이터 구조를 담당합니다.' },
      { label: '한 사용자의 디스크 독식 막기', on: [3], note: '쿼터가 공정성을 담당합니다.' },
    ],
  },
  'w6d1-bottleneck-linux-master-1': {
    boxes: [
      { name: 'CPU bound', sub: '%user+%system 높음' },
      { name: 'I/O bound', sub: '%iowait 높음' },
      { name: '메모리 부족', sub: 'si · so 지속' },
    ],
    options: [
      { label: 'vmstat 의 r 이 코어 수보다 큼', on: [0], note: '실행 대기가 코어 수를 넘으면 CPU 가 모자란 것입니다.' },
      { label: 'iostat 의 %util 이 100% 근접', on: [1], note: '디스크 장치가 포화 상태입니다. await 도 급증합니다.' },
      { label: 'ps 에 D 상태 프로세스가 많음', on: [1], note: '인터럽트 불가 대기는 주로 디스크 I/O 입니다.' },
      { label: 'sar -W 의 pswpout/s 증가', on: [2], note: '스왑 in/out 이 계속 발생하면 진짜 메모리 부족입니다.' },
      { label: '코어 하나만 포화(mpstat)', on: [0], note: '코어별 부하는 mpstat -P ALL 로 봅니다.' },
    ],
  },
  'w6d2-zombie-linux-master-1': {
    boxes: [
      { name: '좀비', sub: '죽은 자식 + 안 거두는 부모' },
      { name: '고아', sub: '산 자식 + 죽은 부모' },
    ],
    options: [
      { label: 'STAT 이 Z, defunct 로 표시', on: [0], note: '이미 종료됐지만 부모가 wait() 하지 않아 흔적만 남았습니다.' },
      { label: 'PPID 가 1번으로 바뀜', on: [1], note: '부모를 잃으면 PID 1번(systemd/init)에 입양됩니다.' },
      { label: '다량 누적되면 PID 고갈 위험', on: [0], note: 'PID 슬롯을 점유합니다.' },
      { label: '시스템에 무해', on: [1], note: '1번이 나중에 wait() 로 깔끔히 회수합니다.' },
      { label: '해결: 부모 종료·재시작', on: [0], note: 'kill -9 는 소용없고 표적은 부모입니다.' },
    ],
  },
  'w6d3-target-linux-master-1': {
    boxes: [
      { name: 'poweroff.target', sub: '런레벨 0' },
      { name: 'rescue.target', sub: '런레벨 1' },
      { name: 'multi-user.target', sub: '런레벨 2·3·4' },
      { name: 'graphical.target', sub: '런레벨 5' },
      { name: 'reboot.target', sub: '런레벨 6' },
    ],
    options: [
      { label: '시스템 종료', on: [0], note: '런레벨 0 은 poweroff.target 입니다.' },
      { label: '복구용 단일 사용자 모드', on: [1], note: '런레벨 1 은 rescue.target 입니다.' },
      { label: '서버의 텍스트 환경', on: [2], note: '런레벨 2·3·4 가 multi-user.target 하나로 합쳐졌습니다.' },
      { label: 'GUI 로그인 화면까지', on: [3], note: '런레벨 5 는 graphical.target 입니다.' },
      { label: '재부팅', on: [4], note: '런레벨 6 은 reboot.target 입니다.' },
    ],
  },
  'w6d3-enable-linux-master-1': {
    boxes: [
      { name: 'start', sub: '지금 즉시 시작' },
      { name: 'enable', sub: '부팅 시 자동 시작 등록' },
      { name: 'enable --now', sub: '등록 + 즉시 시작' },
      { name: 'status', sub: 'Active · Loaded 확인' },
    ],
    options: [
      { label: '지금 한 번만 켜기', on: [0], note: '재부팅하면 다시 꺼질 수 있습니다.' },
      { label: '부팅할 때마다 자동으로', on: [1], note: '지금 당장 켜지는 것은 아닙니다.' },
      { label: '자동 시작 등록과 즉시 시작을 한 번에', on: [2], note: 'enable 과 start 를 합친 형태입니다.' },
      { label: '실행 중인지, 자동 시작인지 확인', on: [3], note: 'active 와 enabled 는 별개 정보입니다.' },
    ],
  },
  'w6d4-fields-linux-master-1': {
    boxes: [
      { name: '① 분', sub: '0-59' },
      { name: '② 시', sub: '0-23' },
      { name: '③ 일', sub: '1-31' },
      { name: '④ 월', sub: '1-12' },
      { name: '⑤ 요일', sub: '0-7 (0과 7은 일요일)' },
    ],
    options: [
      { label: '매일 새벽 3시 (0 3 * * *)', on: [0, 1], note: '분 0, 시 3 만 지정하고 나머지는 * 입니다.' },
      { label: '매주 월요일 2시 30분 (30 2 * * 1)', on: [0, 1, 4], note: '요일 1 은 월요일입니다.' },
      { label: '매월 1일 자정 (0 0 1 * *)', on: [0, 1, 2], note: '일 필드에 1 을 줍니다.' },
      { label: '평일 오전 9시 (0 9 * * 1-5)', on: [0, 1, 4], note: '요일 1-5 는 월~금입니다.' },
      { label: '10분마다 (*/10 * * * *)', on: [0], note: '/ 는 간격을 뜻합니다.' },
    ],
  },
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
  'w9d1-record-linux-master-1': {
    boxes: [
      { name: 'A', sub: 'IPv4' },
      { name: 'AAAA', sub: 'IPv6' },
      { name: 'CNAME', sub: '별칭' },
      { name: 'MX', sub: '메일 서버' },
      { name: 'NS', sub: '권한 네임서버' },
      { name: 'PTR', sub: '역방향' },
      { name: 'SOA', sub: '영역 신분증' },
    ],
    options: [
      { label: '호스트명 → IPv4', on: [0], note: 'A 레코드입니다.' },
      { label: '호스트명 → IPv6', on: [1], note: 'AAAA 레코드입니다.' },
      { label: 'ftp 가 사실은 www 라고 가리킴', on: [2], note: 'CNAME 은 별칭 → 정식 이름입니다.' },
      { label: '메일 서버와 우선순위(작을수록 먼저)', on: [3], note: 'MX 10 이 MX 20 보다 먼저입니다.' },
      { label: 'IP → 호스트명', on: [5], note: 'PTR 은 역방향 전용입니다.' },
      { label: '영역 맨 앞의 타이머 정보', on: [6], note: 'SOA 는 영역마다 정확히 하나입니다.' },
    ],
  },
  'w9d2-conf-linux-master-1': {
    boxes: [
      { name: 'range', sub: '동적 풀' },
      { name: 'host + hardware ethernet + fixed-address', sub: '고정 예약' },
      { name: 'option routers', sub: '기본 게이트웨이' },
      { name: 'option domain-name-servers', sub: 'DNS 서버' },
      { name: 'authoritative', sub: '공식 DHCP 서버' },
    ],
    options: [
      { label: '100~200번 IP 를 자동 배분', on: [0], note: 'range 가 동적으로 배분할 풀을 정합니다.' },
      { label: '프린터 MAC 에 항상 같은 IP', on: [1], note: 'MAC 으로 식별하고 fixed-address 로 지정하며, 풀 밖에 두는 것이 안전합니다.' },
      { label: '클라이언트에게 게이트웨이 알림', on: [2], note: 'option routers 입니다.' },
      { label: '클라이언트에게 DNS 서버 알림', on: [3], note: 'option domain-name-servers 입니다.' },
      { label: '이 서브넷의 공식 서버 선언', on: [4], note: 'authoritative 입니다.' },
    ],
  },
  'w10d1-port-linux-master-1': {
    boxes: [
      { name: 'SMTP 25', sub: '발송 · 평문' },
      { name: 'SMTPS 465', sub: '처음부터 SSL' },
      { name: '제출 587', sub: 'STARTTLS' },
      { name: 'POP3 110 / 995', sub: '다운로드 후 삭제' },
      { name: 'IMAP 143 / 993', sub: '서버 보관 · 동기화' },
    ],
    options: [
      { label: 'MTA 끼리 메일을 릴레이', on: [0], note: '25번은 MTA 간 릴레이 표준 포트입니다.' },
      { label: '처음부터 SSL 로 감싸 발송', on: [1], note: '465 는 SMTPS 입니다.' },
      { label: '인증된 사용자가 평문으로 시작해 STARTTLS 로 제출', on: [2], note: '587 은 메일 제출(submission) 포트입니다.' },
      { label: '한 기기로 내려받고 서버에서 삭제', on: [3], note: 'POP3 는 110, 암호화는 995 입니다.' },
      { label: '여러 기기에서 같은 사서함 동기화', on: [4], note: 'IMAP 은 143, 암호화는 993 입니다.' },
    ],
  },
  'w10d2-secure-linux-master-1': {
    boxes: [
      { name: 'FTPS', sub: 'FTP + SSL/TLS' },
      { name: 'SFTP', sub: 'SSH 기반' },
    ],
    options: [
      { label: '제어와 데이터 두 채널을 그대로 쓴다', on: [0], note: 'FTPS 는 FTP 구조를 유지하며 990(암묵적) 또는 21(명시적)을 씁니다.' },
      { label: '포트 22번 하나, sshd 로 충분', on: [1], note: 'SFTP 는 SSH 위의 단일 채널이라 별도 FTP 서버가 필요 없습니다.' },
      { label: 'FTP 프로토콜을 전혀 쓰지 않는다', on: [1], note: 'SFTP 는 SSH File Transfer Protocol 입니다.' },
      { label: '수동 포트 범위까지 방화벽에서 열어야 한다', on: [0], note: 'FTPS 는 데이터 포트 때문에 방화벽 설정이 까다롭습니다.' },
    ],
  },
  'w10d3-fwd-linux-master-1': {
    boxes: [
      { name: '-L 로컬', sub: '내 쪽에서 원격 너머로' },
      { name: '-R 원격', sub: '원격 쪽에서 내 쪽으로' },
      { name: '-D 동적', sub: 'SOCKS 프록시' },
    ],
    options: [
      { label: '직접 못 닿는 내부 DB 를 내 localhost 처럼 쓰기', on: [0], note: 'ssh -L 8080:db.internal:3306 alice@gateway 처럼 씁니다.' },
      { label: '원격 서버 포트로 온 연결을 내 쪽 대상으로', on: [1], note: '-R 은 방향이 -L 과 정반대입니다.' },
      { label: '브라우저의 모든 트래픽을 SSH 너머로', on: [2], note: '-D 는 특정 대상 없이 SOCKS 프록시로 동작합니다.' },
    ],
  },
  'w10d5-port-linux-master-1': {
    boxes: [
      { name: '메일', sub: 'SMTP 25 · POP3 110 · IMAP 143' },
      { name: 'FTP', sub: '21 제어 · 20 능동 데이터' },
      { name: 'SSH / SFTP', sub: '22' },
      { name: 'Telnet', sub: '23 · 평문' },
      { name: 'VNC', sub: '5900 + N' },
    ],
    options: [
      { label: '메일 발송과 수신', on: [0], note: '발송은 SMTP 25, 수신은 POP3 110 / IMAP 143 이며 암호화 포트는 465·587·993·995 입니다.' },
      { label: '제어 채널과 능동 모드 데이터', on: [1], note: 'FTP 는 21 이 제어, 20 이 능동 데이터이고 FTPS 는 990 입니다.' },
      { label: '원격 셸과 scp·sftp·터널을 한 포트로', on: [2], note: 'SSH 22 번 하나로 모두 처리합니다.' },
      { label: '암호화 없는 레거시 원격 접속', on: [3], note: 'Telnet 은 23번 평문입니다.' },
      { label: ':1 디스플레이의 원격 데스크톱', on: [4], note: '5900 + 1 = 5901 입니다.' },
    ],
  },
  'w11d1-daemon-linux-master-1': {
    boxes: [
      { name: 'smbd', sub: 'TCP 139 · 445' },
      { name: 'nmbd', sub: 'UDP 137 · 138' },
      { name: 'smb.conf', sub: '/etc/samba/' },
    ],
    options: [
      { label: '파일 전송과 사용자 인증', on: [0], note: 'smbd 가 실제 파일 전송과 인증을 담당하는 핵심입니다.' },
      { label: '내 네트워크 환경에 서버 이름 표시', on: [1], note: 'nmbd 가 NetBIOS 이름을 해석해 네트워크 목록에 보이게 합니다.' },
      { label: '두 데몬의 동작 결정', on: [2], note: 'Samba 의 동작은 거의 전부 smb.conf 하나로 정해집니다.' },
    ],
  },
  'w11d2-choose-linux-master-1': {
    boxes: [
      { name: 'NFS', sub: '/etc/exports · exportfs' },
      { name: 'Samba', sub: 'smb.conf · smbpasswd' },
    ],
    options: [
      { label: '전부 리눅스/유닉스끼리 공유', on: [0], note: '공유 대상이 전부 리눅스/유닉스면 NFS 입니다.' },
      { label: '윈도가 섞여 있음', on: [1], note: '윈도가 섞이면 Samba 를 씁니다.' },
      { label: '호스트(IP) 단위로 신뢰', on: [0], note: 'NFS 는 IP(호스트) 기반 신뢰에 사용자 UID 를 그대로 믿습니다.' },
      { label: '사용자 계정/암호로 인증', on: [1], note: 'Samba 는 자체 계정으로 인증합니다.' },
      { label: 'mount -t cifs', on: [1], note: '윈도/Samba 공유를 붙일 때의 마운트 타입입니다.' },
    ],
  },
  'w11d3-chain-linux-master-1': {
    boxes: [
      { name: 'INPUT', sub: '들어오는 패킷' },
      { name: 'OUTPUT', sub: '나가는 패킷' },
      { name: 'FORWARD', sub: '거쳐 가는 패킷' },
    ],
    options: [
      { label: '외부에서 우리 서버로 오는 SSH 접속 차단', on: [0], note: '목적지가 이 시스템인 접속은 INPUT 체인 규칙입니다.' },
      { label: '이 호스트가 다른 곳으로 내보내는 트래픽 제어', on: [1], note: '출발지가 이 시스템이면 OUTPUT 체인입니다.' },
      { label: '게이트웨이(라우터)를 통과하는 트래픽', on: [2], note: '이 시스템을 거쳐 가는 패킷은 FORWARD 체인입니다.' },
      { label: '웹 요청이 서버로 들어옴', on: [0], note: '들어오는 웹·SSH 요청을 막거나 허용하는 것은 INPUT 체인입니다.' },
    ],
  },
  'w11d5-map-linux-master-1': {
    boxes: [
      { name: 'Samba', sub: 'smbd · nmbd' },
      { name: 'NFS', sub: 'rpcbind · exports' },
      { name: '방화벽', sub: 'iptables · firewalld' },
      { name: 'TCP Wrapper', sub: 'hosts.allow · deny' },
      { name: 'SELinux', sub: 'MAC · 컨텍스트' },
      { name: '로그와 IDS', sub: 'rsyslog · snort' },
    ],
    options: [
      { label: '윈도와 파일 공유', on: [0], note: '윈도가 섞이면 Samba 이고 마운트 타입은 cifs 입니다.' },
      { label: '전부 리눅스끼리 공유', on: [1], note: '리눅스/유닉스끼리는 NFS 이고 NFSv3 는 rpcbind(111)가 필요합니다.' },
      { label: 'INPUT 체인에 규칙 추가', on: [2], note: 'iptables 의 체인과 firewalld 의 zone 이 방화벽 쪽입니다.' },
      { label: 'allow 먼저, 없으면 deny', on: [3], note: '둘 다 해당 없으면 기본 허용입니다.' },
      { label: '권한은 맞는데 접근 거부', on: [4], note: 'SELinux 컨텍스트를 의심하고, 운영에서는 끄지 말고 컨텍스트를 고칩니다.' },
      { label: 'wtmp · btmp 조회', on: [5], note: '바이너리라 last · lastb 전용 명령으로 읽습니다.' },
    ],
  },
  'w12d1-signal-linux-master-1': {
    boxes: [
      { name: 'kill -15', sub: 'TERM · 기본' },
      { name: 'kill -9', sub: 'KILL' },
      { name: 'kill -1', sub: 'HUP' },
      { name: 'kill -19', sub: 'STOP' },
    ],
    options: [
      { label: '정리하고 정상 종료', on: [0], note: '시그널을 안 주면 기본이 15(TERM)이고 무시될 수 있습니다.' },
      { label: '멈춘 프로세스를 확실히 종료', on: [1], note: 'SIGKILL 은 프로세스가 무시할 수 없는 강제 종료입니다.' },
      { label: '데몬이 설정 파일을 다시 읽게', on: [2], note: 'SIGHUP 으로 설정을 다시 읽힙니다.' },
      { label: '무시 불가능한 시그널', on: [1, 3], note: 'SIGKILL(9)과 SIGSTOP(19)만 무시할 수 없습니다.' },
    ],
  },
  'w12d5-now-linux-master-1': {
    boxes: [
      { name: 'systemctl start', sub: '지금 시작' },
      { name: 'mount', sub: '지금 연결' },
      { name: 'at', sub: '한 번만' },
      { name: 'systemctl enable', sub: '부팅 시 자동 시작' },
      { name: '/etc/fstab', sub: '영구 마운트' },
      { name: 'crontab', sub: '정기 반복' },
    ],
    options: [
      { label: '지금 서비스를 켠다', on: [0], note: 'start 는 지금만 동작시킵니다.' },
      { label: '부팅 후에도 자동 시작', on: [3], note: 'enable 이 부팅 시 자동 시작을 등록합니다.' },
      { label: '지금 디스크를 연결', on: [1], note: 'mount 만 하면 재부팅 시 사라집니다.' },
      { label: '재부팅해도 마운트 유지', on: [4], note: '영구 마운트는 /etc/fstab 등록이 필수입니다.' },
      { label: '미래의 특정 시각에 한 번만 실행', on: [2], note: 'at 은 일회성, 반복이 아닙니다.' },
      { label: '정기적으로 반복 실행', on: [5], note: '반복은 cron 입니다.' },
    ],
  },
  'w13d2-map-linux-master-1': {
    boxes: [
      { name: 'Apache', sub: 'httpd.conf' },
      { name: 'BIND', sub: 'named.conf + zone' },
      { name: 'DHCP', sub: 'dhcpd.conf' },
      { name: 'vsftpd', sub: 'vsftpd.conf' },
      { name: 'Samba · NFS', sub: 'smb.conf · exports' },
      { name: 'SSH', sub: 'sshd_config' },
    ],
    options: [
      { label: 'DocumentRoot', on: [0], note: 'Apache 의 웹 문서 최상위 디렉터리 지시어입니다.' },
      { label: 'SOA Serial 올리기', on: [1], note: '존 파일을 고친 뒤 slave 가 변경을 감지하게 합니다.' },
      { label: 'range', on: [2], note: 'DHCP 가 동적으로 나눠 줄 주소 범위입니다.' },
      { label: 'chroot_local_user', on: [3], note: '사용자를 자기 홈 디렉터리에 가둡니다.' },
      { label: '클라이언트와 괄호 사이 공백 금지', on: [4], note: 'NFS exports 의 대표 함정입니다.' },
      { label: 'PermitRootLogin no', on: [5], note: 'root 직접 로그인을 막는 sshd_config 지시어입니다.' },
    ],
  },
  'w13d3-end-linux-master-1': {
    boxes: [
      { name: 'if', sub: '조건 분기' },
      { name: 'for · while', sub: '반복' },
      { name: 'case', sub: '다중 분기' },
    ],
    options: [
      { label: '종료 키워드 fi', on: [0], note: 'if 는 거꾸로 읽은 fi 로 끝납니다.' },
      { label: '종료 키워드 done', on: [1], note: 'for ... do ... done, while ... do ... done 입니다.' },
      { label: '종료 키워드 esac', on: [2], note: 'case 를 거꾸로 읽은 esac 입니다.' },
      { label: '목록·범위 순회', on: [1], note: 'for 는 목록이나 범위를 순회합니다.' },
      { label: '값에 따른 다중 분기', on: [2], note: 'case 문의 용도입니다.' },
    ],
  },
  'w13d4-prio-linux-master-1': {
    boxes: [
      { name: 'info 이상 전부', sub: '지정 수준 이상' },
      { name: '정확히 info만', sub: '그 수준만' },
      { name: 'mail 제외', sub: '기록에서 뺌' },
    ],
    options: [
      { label: 'mail.info', on: [0], note: 'mail 의 info 이상을 전부 기록합니다.' },
      { label: 'mail.=info', on: [1], note: '= 가 붙으면 정확히 info 수준만 기록합니다.' },
      { label: 'mail.none', on: [2], note: 'none 은 해당 facility 를 제외합니다.' },
      { label: '*.info', on: [0], note: '모든 facility 의 info 이상을 기록합니다.' },
    ],
  },
  'w13d5-map-linux-master-1': {
    boxes: [
      { name: '네트워크 설정', sub: 'Day 1' },
      { name: '서비스 설정 파일', sub: 'Day 2' },
      { name: '셸 스크립트', sub: 'Day 3' },
      { name: '보안', sub: 'Day 4' },
    ],
    options: [
      { label: 'ONBOOT=yes · nmcli con up', on: [0], note: '영구 설정과 재활성화로 네트워크를 다룹니다.' },
      { label: 'DocumentRoot · SOA Serial · PermitRootLogin', on: [1], note: '서비스별 설정 파일의 핵심 지시어입니다.' },
      { label: 'esac · while read ... done < 파일', on: [2], note: '종료 키워드와 파일을 읽는 관용구입니다.' },
      { label: '--permanent 후 --reload · restorecon', on: [3], note: '방화벽 저장·적용과 SELinux 컨텍스트 복원입니다.' },
    ],
  },
  'w14d1-license-linux-master-1': {
    boxes: [
      { name: 'GPL', sub: '카피레프트 강함' },
      { name: 'LGPL', sub: '카피레프트 약함' },
      { name: 'BSD · Apache · MIT', sub: '카피레프트 없음' },
    ],
    options: [
      { label: '2차 저작물도 소스 공개 강제', on: [0], note: 'GPL 은 내 코드를 쓰면 너도 공개하라는 쪽입니다.' },
      { label: '라이브러리 링크 시 자기 소스 비공개 가능', on: [1], note: 'LGPL 은 라이브러리로 갖다 쓰는 건 봐줍니다.' },
      { label: '출처만 표기하면 상용 폐쇄 가능', on: [2], note: 'BSD 가 대표적입니다.' },
      { label: 'BSD류 + 특허 조항 명시', on: [2], note: 'Apache 라이선스의 특징입니다.' },
    ],
  },
  'w14d2-special-linux-master-1': {
    boxes: [
      { name: 'SetUID', sub: '4000 · 소유자 x 자리 s' },
      { name: 'SetGID', sub: '2000 · 그룹 x 자리 s' },
      { name: 'Sticky Bit', sub: '1000 · 기타 x 자리 t' },
    ],
    options: [
      { label: '/usr/bin/passwd', on: [0], note: '일반 사용자가 /etc/shadow 를 수정할 수 있게 소유자 권한으로 실행됩니다.' },
      { label: '디렉터리에서 그룹 상속', on: [1], note: 'SetGID 는 실행 시 그룹 권한과 디렉터리 그룹 상속을 뜻합니다.' },
      { label: '/tmp', on: [2], note: '누구나 쓰지만 자기 파일만 삭제할 수 있습니다.' },
      { label: 'ls -l 에서 기타 x 자리에 t', on: [2], note: 'Sticky Bit 의 표기입니다.' },
    ],
  },
  'w14d2-signal-linux-master-1': {
    boxes: [
      { name: '1 SIGHUP', sub: '재시작 · 설정 재로드' },
      { name: '2 SIGINT', sub: 'Ctrl+C' },
      { name: '9 SIGKILL', sub: '강제 종료' },
      { name: '15 SIGTERM', sub: '정상 종료' },
      { name: '18/19 SIGCONT/SIGSTOP', sub: '재개/정지' },
    ],
    options: [
      { label: '설정을 다시 읽게 하고 싶다', on: [0], note: 'SIGHUP 은 재시작·설정 재로드에 씁니다.' },
      { label: 'Ctrl+C 를 눌렀다', on: [1], note: '인터럽트 시그널 SIGINT 가 갑니다.' },
      { label: '프로세스가 무시할 수 없게 죽이고 싶다', on: [2], note: '9번은 무시·차단할 수 없습니다.' },
      { label: 'kill PID 만 입력했다', on: [3], note: '기본으로 15번 SIGTERM 을 보냅니다.' },
      { label: '멈췄다가 다시 이어 가고 싶다', on: [4], note: 'SIGSTOP 으로 정지, SIGCONT 로 재개합니다.' },
    ],
  },
  'w14d3-port-linux-master-1': {
    boxes: [
      { name: '20 · 21', sub: 'FTP 데이터 · 제어' },
      { name: '22', sub: 'SSH' },
      { name: '25', sub: 'SMTP' },
      { name: '53', sub: 'DNS' },
      { name: '80 · 443', sub: 'HTTP · HTTPS' },
      { name: '110 · 143', sub: 'POP3 · IMAP' },
    ],
    options: [
      { label: '파일 전송 (FTP)', on: [0], note: '제어는 21, 데이터는 20(액티브 모드)입니다.' },
      { label: '암호화된 원격 접속', on: [1], note: 'SSH 는 22번이고, 평문인 Telnet 은 23번입니다.' },
      { label: '메일 보내기', on: [2], note: '전송은 SMTP 25번입니다.' },
      { label: '이름 해석', on: [3], note: 'DNS 는 53번 UDP/TCP 를 씁니다.' },
      { label: '웹 접속', on: [4], note: 'HTTP 80, HTTPS 443 입니다.' },
      { label: '메일 받기', on: [5], note: 'POP3 110, IMAP 143 입니다.' },
    ],
  },
  'w14d5-pairs-linux-master-1': {
    boxes: [
      { name: 'df · du', sub: '사용량' },
      { name: 'rpm · yum', sub: '패키지' },
      { name: 'start · enable', sub: '서비스' },
      { name: 'POP3 · IMAP', sub: '메일' },
      { name: '액티브 · 패시브', sub: 'FTP' },
      { name: 's · S', sub: '권한 표시' },
    ],
    options: [
      { label: '파일시스템 단위 vs 디렉터리 단위', on: [0], note: 'df 는 파일시스템, du 는 디렉터리의 사용량입니다.' },
      { label: '의존성 수동 vs 자동 해결', on: [1], note: 'rpm 은 수동, yum 은 자동으로 해결합니다.' },
      { label: '지금 vs 부팅 시', on: [2], note: 'start 는 지금, enable 은 부팅 시 시작입니다.' },
      { label: '내려받음 vs 동기화', on: [3], note: 'POP3 는 내려받고 IMAP 은 서버와 동기화합니다.' },
      { label: '서버→클라이언트 vs 클라이언트→서버', on: [4], note: '액티브는 서버→클라, 패시브는 클라→서버입니다.' },
      { label: 'x 있음 vs x 없음', on: [5], note: '소문자 s 는 x 가 있고 대문자 S 는 x 가 없습니다.' },
    ],
  },
};
