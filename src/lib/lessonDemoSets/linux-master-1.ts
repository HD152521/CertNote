import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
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
};

export const PICKS: Record<string, PickData> = {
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
};
