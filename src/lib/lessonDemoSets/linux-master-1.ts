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
};
