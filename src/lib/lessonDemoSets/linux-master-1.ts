import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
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
