import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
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
};

export const PICKS: Record<string, PickData> = {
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
};
