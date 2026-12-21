import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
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
};

export const PICKS: Record<string, PickData> = {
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
};
