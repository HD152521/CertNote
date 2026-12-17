// group2·group3 우선순위 A 다이어그램 (dop-c02, scs-c03, saa-c03, clf-c02)
// 실행: node scripts/diagrams/build.mjs specs-a2.mjs
import { T, util } from './render.mjs';

const { esc, shell, ARROW } = util;

export const specs = {};
const C = (key, src, w, h, draw, ko, en) => {
  const make = (o) => () => {
    const colors = [T.axis, T.accent, T.ok, T.warn, T.danger, T.violet];
    return shell(w, h, colors.map(ARROW).join('') + draw(o), o);
  };
  specs[key] = { src, svg: make(ko) };
  specs[`en/${key}`] = { src, svg: make(en) };
};

// ── 그리기 도구 ────────────────────────────────────────────
const text = (x, y, s, { cls = 'm', color, anchor = 'middle' } = {}) =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${color ? ` style="fill:${color}"` : ''}>${esc(s)}</text>`;

/** 상자: 첫 줄은 제목, 나머지는 설명. 세로 가운데 정렬 */
const box = (x, y, w, h, color, [head, ...rest], { dashed = false, fill = 0.1 } = {}) => {
  const lh = 17;
  const first = y + h / 2 - (rest.length * lh) / 2 + 5;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity="${fill}" stroke="${color}" stroke-opacity=".6"${dashed ? ' stroke-dasharray="5 4"' : ''}/>` +
    text(x + w / 2, first, head, { cls: 't', color }) +
    rest.map((s, i) => text(x + w / 2, first + (i + 1) * lh, s)).join('')
  );
};

/** 영역(컨테이너): 제목은 왼쪽 위 */
const zone = (x, y, w, h, color, label) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${color}" fill-opacity=".04" stroke="${color}" stroke-opacity=".4"/>` +
  text(x + 12, y + 20, label, { cls: 'h', color, anchor: 'start' });

const arrow = (pts, color = T.axis, { dashed = false, both = false, head = true } = {}) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const id = `url(#a-${color.slice(1)})`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.7"${dashed ? ' stroke-dasharray="5 4"' : ''}${head ? ` marker-end="${id}"` : ''}${both ? ` marker-start="${id}"` : ''}/>`;
};

// ── dop-c02 w3: Build Batch 의존 그래프 ───────────────────
C('dop-c02-w3-build-batch-graph', 'dop-c02/week3/day2', 720, 270,
  (o) =>
    box(20, 30, 150, 48, T.violet, ['lint']) +
    box(20, 150, 150, 48, T.warn, ['unit_test'], { fill: 0.18 }) +
    box(250, 150, 170, 48, T.warn, ['integration_test'], { fill: 0.18 }) +
    box(540, 30, 160, 48, T.warn, ['package_x86'], { fill: 0.18 }) +
    box(540, 150, 160, 48, T.warn, ['package_arm'], { fill: 0.18 }) +
    arrow([[170, 174], [244, 174]], T.warn) +
    arrow([[170, 54], [480, 54], [534, 54]]) +
    arrow([[170, 64], [460, 64], [460, 162], [534, 162]]) +
    arrow([[420, 162], [440, 162], [440, 44], [534, 44]], T.warn) +
    arrow([[420, 186], [534, 186]], T.warn) +
    text(300, 40, o.lintNote) +
    text(360, 232, o.critical, { cls: 't', color: T.warn }) +
    text(360, 252, o.note),
  {
    title: 'Build Batch 의존 그래프',
    desc: 'lint 와 unit_test, integration_test 두 갈래가 끝나야 package_x86 과 package_arm 이 시작된다. 가장 긴 경로는 unit_test, integration_test, package 이다.',
    lintNote: '병렬 실행 후 대기',
    critical: '가장 긴 경로: unit_test → integration_test → package (하나)',
    note: 'package 두 노드는 lint 와 integration_test 가 모두 끝나야 병렬로 시작',
  },
  {
    title: 'Build Batch dependency graph',
    desc: 'package_x86 and package_arm start only after both lint and the unit_test to integration_test branch finish. The critical path is unit_test, integration_test, package.',
    lintNote: 'runs in parallel, then waits',
    critical: 'Critical path: unit_test → integration_test → package (one)',
    note: 'Both package nodes start in parallel once lint and integration_test are done',
  });

// ── dop-c02 w7: 멀티 리전 순차 배포와 역순 롤백 ──────────
C('dop-c02-w7-multiregion-rollback', 'dop-c02/week7/day4', 700, 562,
  (o) => {
    const x = 40, w = 250, rx = 420, rw = 250;
    const L = (y, c, lines, h = 46) => box(x, y, w, h, c, lines);
    const down = (y1, y2) => arrow([[x + w / 2, y1], [x + w / 2, y2 - 3]]);
    return (
      L(20, T.accent, [o.deploy1]) + down(66, 86) +
      L(86, T.violet, [o.wait]) + down(132, 152) +
      L(152, T.warn, [o.check1, o.check1Sub], 54) + down(206, 238) +
      L(238, T.accent, [o.deploy2]) + down(284, 304) +
      L(304, T.violet, [o.wait]) + down(350, 370) +
      L(370, T.warn, [o.check2, o.check2Sub], 54) + down(424, 456) +
      L(456, T.ok, [o.success]) +
      text(x + w / 2 + 10, 227, o.ok, { anchor: 'start', color: T.ok }) +
      text(x + w / 2 + 10, 445, o.ok, { anchor: 'start', color: T.ok }) +
      box(rx, 370, rw, 54, T.danger, [o.rb2, o.rbSub]) +
      box(rx, 238, rw, 54, T.danger, [o.rb1, o.rbSub]) +
      box(rx, 86, rw, 46, T.danger, [o.fail]) +
      arrow([[x + w, 397], [rx - 3, 397]], T.danger) +
      arrow([[rx + rw / 2, 370], [rx + rw / 2, 295]], T.danger) +
      arrow([[x + w, 179], [355, 179], [355, 265], [rx - 3, 265]], T.danger) +
      arrow([[rx + rw / 2, 238], [rx + rw / 2, 135]], T.danger) +
      text(355, 389, o.alarm, { color: T.danger }) +
      text(323, 170, o.alarm, { color: T.danger }) +
      text(rx + rw / 2 + 10, 336, o.reverse, { anchor: 'start', color: T.danger }) +
      text(350, 536, o.note)
    );
  },
  {
    title: '멀티 리전 순차 배포와 역순 롤백 상태 머신',
    desc: 'us-east-1 배포, 대기, 알람 확인 후 eu-west-1 배포, 대기, 알람 확인을 거쳐 성공한다. eu-west-1 알람이면 eu-west-1, us-east-1 순으로 이전 리비전을 다시 배포하고 실패로 끝난다.',
    deploy1: 'us-east-1 배포 (createDeployment)',
    deploy2: 'eu-west-1 배포 (createDeployment)',
    wait: 'Wait 1800초',
    check1: 'us-east-1 알람 확인', check1Sub: 'describeAlarms + Choice',
    check2: 'eu-west-1 알람 확인', check2Sub: 'describeAlarms + Choice',
    success: 'Success',
    ok: '알람 없음', alarm: '알람',
    rb1: 'us-east-1 롤백', rb2: 'eu-west-1 롤백', rbSub: '이전 리비전을 새로 배포',
    fail: 'Fail: DeploymentFailed',
    reverse: '역순',
    note: 'us-east-1 에서 알람이면 eu-west-1 은 배포하지 않는다',
  },
  {
    title: 'Multi-Region sequential deployment with reverse-order rollback',
    desc: 'Deploy us-east-1, wait, check alarms, then deploy eu-west-1, wait and check again. An eu-west-1 alarm redeploys the previous revision to eu-west-1 and then us-east-1, ending in failure.',
    deploy1: 'Deploy us-east-1 (createDeployment)',
    deploy2: 'Deploy eu-west-1 (createDeployment)',
    wait: 'Wait 1800 s',
    check1: 'Check us-east-1 alarms', check1Sub: 'describeAlarms + Choice',
    check2: 'Check eu-west-1 alarms', check2Sub: 'describeAlarms + Choice',
    success: 'Success',
    ok: 'no alarm', alarm: 'alarm',
    rb1: 'Roll back us-east-1', rb2: 'Roll back eu-west-1', rbSub: 'redeploy the previous revision',
    fail: 'Fail: DeploymentFailed',
    reverse: 'reverse order',
    note: 'An alarm in us-east-1 means eu-west-1 is never deployed',
  });

// ── scs-c03 w3: TGW 라우팅 도메인 분리 ────────────────────
C('scs-c03-w3-tgw-route-domains', 'scs-c03/week3/day5', 740, 388,
  (o) =>
    zone(14, 14, 270, 360, T.danger, o.badHead) +
    box(34, 56, 100, 40, T.accent, ['prod-vpc']) +
    box(164, 56, 100, 40, T.accent, ['dev-vpc']) +
    box(99, 236, 100, 40, T.accent, ['shared']) +
    box(64, 142, 170, 48, T.violet, [o.tgw, o.oneRt]) +
    arrow([[84, 96], [84, 120], [120, 140]], T.axis, { both: true }) +
    arrow([[214, 96], [214, 120], [178, 140]], T.axis, { both: true }) +
    arrow([[149, 190], [149, 233]], T.axis, { both: true }) +
    text(149, 312, o.bad1, { color: T.danger }) +
    text(149, 332, o.bad2, { color: T.danger }) +
    zone(298, 14, 428, 360, T.ok, o.goodHead) +
    box(316, 48, 190, 70, T.accent, [o.prodRt, o.prodA, o.prodP]) +
    box(518, 48, 190, 70, T.accent, [o.devRt, o.devA, o.devP]) +
    box(417, 140, 190, 70, T.violet, [o.sharedRt, o.sharedA, o.sharedP]) +
    text(512, 236, o.pairs, { cls: 't' }) +
    box(316, 250, 110, 40, T.accent, ['prod-vpc']) +
    box(457, 250, 110, 40, T.ok, ['shared']) +
    box(598, 250, 110, 40, T.accent, ['dev-vpc']) +
    arrow([[429, 270], [454, 270]], T.ok, { both: true }) +
    arrow([[570, 270], [595, 270]], T.ok, { both: true }) +
    arrow([[371, 292], [371, 318], [653, 318], [653, 292]], T.danger, { dashed: true, head: false }) +
    text(512, 323, '✕', { cls: 'h', color: T.danger }) +
    text(512, 348, o.noPath, { color: T.danger }),
  {
    title: 'Transit Gateway 라우팅 테이블 하나와 용도별 분리 비교',
    desc: '테이블이 하나면 prod, dev, shared 가 모두 통신한다. prod, dev, shared 테이블을 나누면 shared 와만 통신하고 dev 와 prod 사이에는 경로가 없다.',
    badHead: '라우팅 테이블 1개',
    tgw: 'TGW', oneRt: '라우팅 테이블 하나',
    bad1: '전원 상호 통신', bad2: 'dev 침해 시 prod DB까지 도달',
    goodHead: '라우팅 도메인 분리',
    prodRt: 'prod RT', prodA: '연결: prod-vpc', prodP: '전파받음: shared',
    devRt: 'dev RT', devA: '연결: dev-vpc', devP: '전파받음: shared',
    sharedRt: 'shared RT', sharedA: '연결: shared', sharedP: '전파받음: prod, dev',
    pairs: '결과: 통신 가능한 쌍',
    noPath: 'dev ↔ prod 사이에는 경로 자체가 없다',
  },
  {
    title: 'One Transit Gateway route table versus split routing domains',
    desc: 'With one table prod, dev and shared all talk. With separate prod, dev and shared tables, prod and dev reach only shared and there is no path between them.',
    badHead: 'One route table',
    tgw: 'TGW', oneRt: 'a single route table',
    bad1: 'Everything talks to everything', bad2: 'compromised dev reaches prod DB',
    goodHead: 'Split routing domains',
    prodRt: 'prod RT', prodA: 'associated: prod-vpc', prodP: 'propagated: shared',
    devRt: 'dev RT', devA: 'associated: dev-vpc', devP: 'propagated: shared',
    sharedRt: 'shared RT', sharedA: 'associated: shared', sharedP: 'propagated: prod, dev',
    pairs: 'Result: pairs that can communicate',
    noPath: 'There is no path at all between dev and prod',
  });

// ── scs-c03 w4: Network Firewall 대칭 라우팅 ──────────────
C('scs-c03-w4-firewall-routing', 'scs-c03/week4/day3', 740, 548,
  (o) =>
    box(130, 16, 200, 40, T.muted, [o.internet]) +
    zone(14, 78, 712, 392, T.accent, 'VPC 10.0.0.0/16') +
    box(130, 110, 200, 46, T.violet, ['IGW']) +
    zone(34, 198, 392, 108, T.warn, 'Firewall subnet 10.0.2.0/24') +
    box(130, 232, 200, 54, T.warn, [o.fw, 'vpce-fw-az-a'], { fill: 0.18 }) +
    zone(34, 346, 392, 108, T.ok, 'Workload subnet 10.0.1.0/24') +
    box(130, 382, 200, 54, T.ok, ['EC2']) +
    // 나가는 길(왼쪽, 파랑)
    arrow([[180, 382], [180, 289]], T.accent) +
    arrow([[180, 232], [180, 159]], T.accent) +
    arrow([[180, 110], [180, 59]], T.accent) +
    // 들어오는 길(오른쪽, 초록)
    arrow([[280, 56], [280, 107]], T.ok) +
    arrow([[280, 156], [280, 229]], T.ok) +
    arrow([[280, 286], [280, 379]], T.ok) +
    text(172, 180, o.out, { anchor: 'end', color: T.accent }) +
    text(288, 180, o.inbound, { anchor: 'start', color: T.ok }) +
    box(450, 102, 260, 66, T.violet, [o.rtI, '10.0.1.0/24 → vpce-fw-az-a', o.rtINote]) +
    box(450, 222, 260, 66, T.warn, ['RT-Firewall', '0.0.0.0/0 → igw-xxxx', '10.0.0.0/16 → local']) +
    box(450, 368, 260, 66, T.ok, ['RT-Workload', '0.0.0.0/0 → vpce-fw-az-a', '10.0.0.0/16 → local']) +
    text(370, 496, o.miss1, { color: T.danger }) +
    text(370, 516, o.miss2, { color: T.danger }) +
    text(370, 536, o.az),
  {
    title: 'Network Firewall 분산 배치의 대칭 라우팅',
    desc: '나갈 때는 EC2, 방화벽 엔드포인트, IGW, 인터넷 순이고 들어올 때는 IGW 의 Ingress 라우팅 테이블이 다시 방화벽 엔드포인트로 보낸다. 라우팅 테이블은 Workload, Firewall, Ingress 셋이다.',
    internet: '인터넷', fw: '방화벽 엔드포인트',
    out: '나가는 길', inbound: '들어오는 길',
    rtI: 'RT-Ingress (IGW edge association)', rtINote: '돌아오는 트래픽도 검사기로',
    miss1: 'RT-Ingress 를 빼면 돌아올 때 검사기를 건너뛴다 (비대칭)',
    miss2: 'stateful 엔진이 흐름의 절반만 보게 되어 연결 추적이 깨진다',
    az: 'AZ 마다 엔드포인트가 따로 있다 — 워크로드는 같은 AZ 의 엔드포인트를 가리킨다',
  },
  {
    title: 'Symmetric routing in a distributed Network Firewall deployment',
    desc: 'Outbound traffic goes EC2, firewall endpoint, IGW, internet. Inbound traffic is sent back to the firewall endpoint by the IGW ingress route table. There are three route tables: Workload, Firewall and Ingress.',
    internet: 'Internet', fw: 'Firewall endpoint',
    out: 'outbound', inbound: 'inbound',
    rtI: 'RT-Ingress (IGW edge association)', rtINote: 'return traffic is inspected too',
    miss1: 'Without RT-Ingress the return path skips the firewall (asymmetric)',
    miss2: 'The stateful engine sees half the flow and connection tracking breaks',
    az: 'Each AZ has its own endpoint; a workload points at the one in its own AZ',
  });

// ── saa-c03 w2: Site-to-Site VPN 과 Direct Connect ────────
C('saa-c03-w2-vpn-vs-dx', 'saa-c03/week2/day4', 720, 344,
  (o) =>
    zone(14, 14, 170, 276, T.muted, o.onprem) +
    zone(536, 14, 170, 276, T.accent, 'AWS') +
    box(30, 62, 138, 54, T.violet, ['CGW', o.cgwSub]) +
    box(552, 62, 138, 54, T.accent, ['VGW / TGW', o.vgwSub]) +
    text(360, 48, o.vpnHead, { cls: 't', color: T.warn }) +
    arrow([[171, 76], [549, 76]], T.warn, { both: true, dashed: true }) +
    arrow([[171, 102], [549, 102]], T.warn, { both: true, dashed: true }) +
    text(360, 68, o.t1) + text(360, 94, o.t2) +
    text(360, 130, o.vpnNote) +
    box(30, 200, 138, 54, T.violet, [o.router, o.routerSub]) +
    box(280, 200, 160, 54, T.ok, [o.dxLoc, 'cross-connect']) +
    box(552, 200, 138, 54, T.accent, ['AWS', o.awsSub]) +
    arrow([[171, 227], [277, 227]], T.ok, { both: true }) +
    arrow([[443, 227], [549, 227]], T.ok, { both: true }) +
    text(360, 184, o.dxHead, { cls: 't', color: T.ok }) +
    text(360, 276, o.dxNote) +
    text(360, 320, o.combo, { cls: 't' }),
  {
    title: 'Site-to-Site VPN 경로와 Direct Connect 경로 비교',
    desc: 'VPN 은 CGW 에서 VGW 또는 TGW 까지 공용 인터넷 위 IPsec 터널 두 개로 잇고, Direct Connect 는 Direct Connect Location 을 거치는 전용선으로 잇는다.',
    onprem: '온프레미스', cgwSub: '온프레미스 VPN 장비', vgwSub: 'AWS 측 종점',
    vpnHead: 'Site-to-Site VPN — 공용 인터넷 위 IPsec', t1: 'IPsec 터널 1', t2: 'IPsec 터널 2',
    vpnNote: '빠른 구성 · 저비용 · 지연 변동',
    router: '라우터', routerSub: '전용 회선', dxLoc: 'DX Location', awsSub: '전용선 종점',
    dxHead: 'Direct Connect — 물리 전용선', dxNote: '설치에 수주~수개월 · 지연 일관',
    combo: '둘을 함께: Direct Connect 1개 + VPN 백업',
  },
  {
    title: 'Site-to-Site VPN path versus Direct Connect path',
    desc: 'VPN links the CGW to a VGW or TGW with two IPsec tunnels over the public internet. Direct Connect uses a dedicated line through a Direct Connect Location.',
    onprem: 'On-premises', cgwSub: 'on-prem VPN device', vgwSub: 'AWS-side endpoint',
    vpnHead: 'Site-to-Site VPN — IPsec over the internet', t1: 'IPsec tunnel 1', t2: 'IPsec tunnel 2',
    vpnNote: 'fast setup · low cost · variable latency',
    router: 'Router', routerSub: 'dedicated circuit', dxLoc: 'DX Location', awsSub: 'dedicated line end',
    dxHead: 'Direct Connect — physical dedicated line', dxNote: 'weeks to months to install · consistent',
    combo: 'Combined: one Direct Connect + VPN backup',
  });

// ── saa-c03 w5: Aurora Global Database ────────────────────
C('saa-c03-w5-aurora-global', 'saa-c03/week5/day2', 720, 312,
  (o) =>
    zone(14, 14, 280, 240, T.accent, o.primary) +
    zone(426, 14, 280, 240, T.violet, o.secondary) +
    box(34, 56, 238, 54, T.accent, [o.writer, o.rw]) +
    box(448, 56, 238, 54, T.violet, [o.reader, o.ro]) +
    box(34, 176, 238, 54, T.ok, [o.storage, o.vol]) +
    box(448, 176, 238, 54, T.ok, [o.storage, o.vol]) +
    arrow([[153, 110], [153, 173]], T.accent) +
    arrow([[567, 173], [567, 113]], T.violet) +
    arrow([[275, 203], [445, 203]], T.ok) +
    text(360, 160, o.repl, { cls: 't', color: T.ok }) +
    text(360, 178, o.lag) +
    text(360, 282, o.fail, { cls: 't', color: T.warn }) +
    text(360, 301, o.cpu),
  {
    title: 'Aurora Global Database 의 스토리지 계층 복제',
    desc: 'Primary 리전의 Writer 가 쓴 데이터는 스토리지 계층에서 Secondary 리전 스토리지로 1초 미만 지연으로 복제되고, Secondary 인스턴스는 읽기 전용이다. 장애 시 Secondary 를 새 Primary 로 승격한다.',
    primary: 'Primary 리전', secondary: 'Secondary 리전 (최대 10개)',
    writer: 'Writer 인스턴스', rw: '읽기 · 쓰기', reader: 'Reader 인스턴스', ro: '읽기 전용',
    storage: '공유 스토리지', vol: '클러스터 볼륨',
    repl: '스토리지 계층 복제', lag: '보통 1초 미만',
    fail: 'Primary 리전 장애 → Secondary 를 새 Primary 로 승격 (RTO 수 분)',
    cpu: '복제에 DB 인스턴스의 CPU 를 쓰지 않는다',
  },
  {
    title: 'Storage-layer replication in Aurora Global Database',
    desc: 'Writes in the primary Region are replicated at the storage layer to the secondary Region with sub-second lag, where instances are read-only. On a Regional failure the secondary is promoted.',
    primary: 'Primary Region', secondary: 'Secondary Region (up to 10)',
    writer: 'Writer instance', rw: 'reads and writes', reader: 'Reader instance', ro: 'read-only',
    storage: 'Shared storage', vol: 'cluster volume',
    repl: 'storage-layer', lag: 'lag < 1 s',
    fail: 'Primary Region fails → promote the secondary (RTO in minutes)',
    cpu: 'Replication does not use the DB instance CPU',
  });

// ── saa-c03 w6: Lambda 네트워킹 세 배치 ───────────────────
C('saa-c03-w6-lambda-network', 'saa-c03/week6/day1', 740, 372,
  (o) => {
    const cols = [14, 256, 498];
    const mark = (x, y, ok, label) => text(x + 114, y, `${label} ${ok ? 'O' : 'X'}`, { cls: 't', color: ok ? T.ok : T.danger });
    return (
      cols.map((x, i) => zone(x, 14, 228, 344, [T.accent, T.warn, T.ok][i], o.heads[i])).join('') +
      // ① VPC 밖
      box(36, 58, 184, 50, T.violet, ['Lambda', o.managed]) +
      box(36, 150, 184, 40, T.muted, [o.internet]) +
      arrow([[128, 108], [128, 147]], T.ok) +
      box(36, 240, 184, 50, T.muted, ['RDS', o.inVpc], { dashed: true }) +
      mark(14, 322, true, o.internet) + mark(14, 342, false, 'RDS') +
      // ② 프라이빗 서브넷
      box(278, 58, 184, 50, T.violet, ['Lambda (ENI)', o.priv]) +
      box(278, 150, 184, 40, T.muted, [o.internet], { dashed: true }) +
      box(278, 240, 184, 50, T.accent, ['RDS', o.sameVpc]) +
      arrow([[288, 108], [268, 108], [268, 265], [275, 265]], T.ok) +
      mark(256, 322, false, o.internet) + mark(256, 342, true, 'RDS') +
      // ③ NAT 추가
      box(520, 58, 184, 50, T.violet, ['Lambda (ENI)', o.priv]) +
      box(520, 130, 184, 44, T.warn, ['NAT GW', o.pub]) +
      box(520, 190, 184, 30, T.muted, [o.igw]) +
      box(520, 240, 184, 50, T.accent, ['RDS', o.sameVpc]) +
      arrow([[612, 108], [612, 127]], T.ok) +
      arrow([[612, 174], [612, 187]], T.ok) +
      arrow([[530, 108], [508, 108], [508, 265], [517, 265]], T.ok) +
      mark(498, 322, true, o.internet) + mark(498, 342, true, 'RDS')
    );
  },
  {
    title: 'Lambda 네트워크 배치 세 가지와 도달 범위',
    desc: 'VPC 밖 Lambda 는 인터넷만, 프라이빗 서브넷에 연결한 Lambda 는 RDS 만, NAT Gateway 와 IGW 를 더하면 둘 다 접근한다.',
    heads: ['① 기본 (VPC 외부)', '② VPC 연결', '③ VPC 연결 + NAT'],
    managed: 'AWS 관리 VPC', internet: '인터넷', inVpc: '고객 VPC 안',
    priv: '프라이빗 서브넷', sameVpc: '같은 VPC', pub: '퍼블릭 서브넷', igw: 'IGW → 인터넷',
  },
  {
    title: 'Three Lambda network placements and what each can reach',
    desc: 'Lambda outside a VPC reaches only the internet, Lambda in a private subnet reaches only RDS, and adding a NAT Gateway and IGW reaches both.',
    heads: ['① Default (no VPC)', '② In the VPC', '③ VPC + NAT'],
    managed: 'AWS managed VPC', internet: 'Internet', inVpc: 'in the customer VPC',
    priv: 'private subnet', sameVpc: 'same VPC', pub: 'public subnet', igw: 'IGW → internet',
  });

// ── saa-c03 w6: 배포 전략 ─────────────────────────────────
C('saa-c03-w6-deploy-strategies', 'saa-c03/week6/day4', 740, 398,
  (o) => {
    const cx = [190, 370, 550];
    const tasks = (x, y, kinds) =>
      kinds.map((n, i) => {
        const c = n ? T.ok : T.accent;
        return `<rect x="${x + i * 34}" y="${y}" width="30" height="30" rx="4" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-opacity=".7"/>` +
          text(x + i * 34 + 15, y + 20, n ? 'v2' : 'v1', { color: c });
      }).join('');
    const arrows = (y) => arrow([[330, y], [364, y]]) + arrow([[510, y], [544, y]]);
    const row = (y, label, sub) => text(20, y + 14, label, { cls: 'h', anchor: 'start' }) + text(20, y + 33, sub, { anchor: 'start' });
    return (
      cx.map((x, i) => text(x + 66, 28, o.phase[i], { cls: 't', color: T.muted })).join('') +
      // Rolling
      row(48, 'Rolling', o.rollSub) +
      tasks(cx[0], 48, [0, 0, 0, 0]) + tasks(cx[1], 48, [1, 1, 0, 0]) + tasks(cx[2], 48, [1, 1, 1, 1]) +
      arrows(63) +
      text(456, 98, o.rollNote) +
      // Blue/Green
      row(128, 'Blue/Green', o.bgSub) +
      tasks(cx[0], 128, [0, 0, 0, 0]) + tasks(cx[1], 128, [0, 0, 0, 0]) + tasks(cx[1], 162, [1, 1, 1, 1]) + tasks(cx[2], 162, [1, 1, 1, 1]) +
      arrows(143) +
      text(256, 180, o.traffic100v1) + text(616, 148, o.traffic100v2, { color: T.ok }) +
      text(456, 212, o.bgNote) +
      // Canary
      row(246, 'Canary', o.canarySub) +
      [[0, 'v1 100%'], [1, 'v2 10%'], [2, 'v2 100%']].map(([i]) => {
        const x = cx[i], total = 132, v2 = [0, 14, total][i];
        return `<rect x="${x}" y="246" width="${total}" height="30" rx="4" fill="${T.accent}" fill-opacity=".22" stroke="${T.accent}" stroke-opacity=".7"/>` +
          (v2 ? `<rect x="${x}" y="246" width="${v2}" height="30" rx="4" fill="${T.ok}" fill-opacity=".55"/>` : '') +
          text(x + 66, 266, o.share[i], { cls: 't' });
      }).join('') +
      arrows(261) +
      arrow([[436, 278], [436, 306], [256, 306], [256, 280]], T.danger, { dashed: true }) +
      text(346, 324, o.alarm, { color: T.danger }) +
      text(370, 356, o.linear) +
      text(370, 380, o.legend)
    );
  },
  {
    title: 'Rolling, Blue/Green, Canary 배포가 시간에 따라 바뀌는 모습',
    desc: 'Rolling 은 태스크를 나눠 교체하고, Blue/Green 은 새 버전을 병렬로 모두 띄운 뒤 트래픽을 전환하며, Canary 는 10% 를 먼저 보낸 뒤 100% 로 넘기고 알람이 울리면 롤백한다.',
    phase: ['시작', '배포 중', '완료'],
    rollSub: '나눠서 교체', bgSub: '병렬 배포 후 전환', canarySub: '트래픽 비율',
    rollNote: '한 번에 바뀌는 수는 min/max 비율이 정한다',
    traffic100v1: '트래픽 v1', traffic100v2: '트래픽 v2',
    bgNote: '문제가 있으면 트래픽을 Blue(v1)로 되돌린다',
    share: ['v1 100%', 'v2 10%', 'v2 100%'],
    alarm: '알람 임계치 초과 → 자동 롤백',
    linear: 'Linear 는 같은 크기(예: 10%)씩 여러 번 올린다',
    legend: 'v1 = 기존 버전(Blue) · v2 = 새 버전(Green)',
  },
  {
    title: 'How Rolling, Blue/Green and Canary change over time',
    desc: 'Rolling replaces tasks in batches, Blue/Green starts the whole new version in parallel and then switches traffic, and Canary sends 10% first, then 100%, rolling back on an alarm.',
    phase: ['Start', 'In progress', 'Done'],
    rollSub: 'replace in batches', bgSub: 'parallel, then switch', canarySub: 'traffic share',
    rollNote: 'min/max percent decide the batch size',
    traffic100v1: 'traffic: v1', traffic100v2: 'traffic: v2',
    bgNote: 'On a problem, switch traffic back to Blue (v1)',
    share: ['v1 100%', 'v2 10%', 'v2 100%'],
    alarm: 'alarm threshold crossed → automatic rollback',
    linear: 'Linear shifts equal steps (e.g. 10%) repeatedly',
    legend: 'v1 = current version (Blue) · v2 = new version (Green)',
  });

// ── saa-c03 w11: Resolver 엔드포인트 양방향 ───────────────
C('saa-c03-w11-resolver-hybrid', 'saa-c03/week11/day3', 740, 320,
  (o) =>
    zone(14, 14, 188, 290, T.muted, o.onprem) +
    zone(322, 14, 404, 290, T.accent, 'AWS VPC') +
    box(30, 130, 156, 60, T.violet, [o.dns, o.dnsSub]) +
    box(340, 56, 138, 54, T.ok, ['Inbound', 'Endpoint']) +
    box(340, 210, 138, 54, T.warn, ['Outbound', 'Endpoint']) +
    box(540, 130, 166, 60, T.accent, ['VPC Resolver', o.resolverSub]) +
    box(540, 46, 166, 50, T.violet, ['Private Hosted Zone', 'db.internal…']) +
    box(540, 228, 166, 50, T.accent, [o.res, o.resSub]) +
    // 온프레 → AWS
    arrow([[108, 130], [108, 83], [337, 83]], T.ok) +
    arrow([[478, 83], [505, 83], [505, 145], [537, 145]], T.ok) +
    arrow([[623, 130], [623, 99]], T.ok) +
    // AWS → 온프레
    arrow([[623, 228], [623, 193]], T.warn) +
    arrow([[540, 175], [505, 175], [505, 237], [481, 237]], T.warn) +
    arrow([[340, 237], [108, 237], [108, 193]], T.warn) +
    text(262, 72, o.q1, { color: T.ok }) +
    text(262, 256, o.q2, { color: T.warn }) +
    text(268, 164, 'VPN / DX') +
    text(514, 214, o.rule, { anchor: 'start', color: T.warn }),
  {
    title: 'Route 53 Resolver 엔드포인트의 양방향 이름 해석',
    desc: '온프레미스 DNS 의 질의는 Inbound Endpoint 를 거쳐 Private Hosted Zone 이름을 해석하고, VPC 리소스의 질의는 전달 규칙에 따라 Outbound Endpoint 를 거쳐 온프레미스 DNS 로 간다.',
    onprem: '온프레미스', dns: 'DNS 서버', dnsSub: '사내 이름 관리',
    resolverSub: 'VPC 안의 질의 처리', res: 'VPC 리소스', resSub: '예: EC2',
    q1: 'AWS 사설 이름 질의', q2: '사내 이름 질의', rule: '전달 규칙',
  },
  {
    title: 'Bidirectional name resolution with Route 53 Resolver endpoints',
    desc: 'On-premises DNS queries enter through the Inbound Endpoint to resolve Private Hosted Zone names. Queries from VPC resources follow a forwarding rule through the Outbound Endpoint to on-premises DNS.',
    onprem: 'On-premises', dns: 'DNS server', dnsSub: 'on-prem names',
    resolverSub: 'answers VPC queries', res: 'VPC resource', resSub: 'e.g. EC2',
    q1: 'AWS private names', q2: 'on-prem names', rule: 'forwarding rule',
  });

// ── clf-c02 w2: VPC 를 바깥과 잇는 통로 ───────────────────
C('clf-c02-w2-vpc-passageways', 'clf-c02/week2/day3', 740, 392,
  (o) =>
    box(280, 16, 180, 44, T.muted, [o.internet]) +
    zone(262, 130, 216, 150, T.accent, 'VPC') +
    box(280, 160, 180, 40, T.ok, [o.pub]) +
    box(280, 222, 180, 40, T.violet, [o.priv]) +
    arrow([[320, 130], [320, 63]], T.ok, { both: true }) +
    arrow([[420, 130], [420, 63]], T.warn) +
    text(312, 92, 'IGW', { cls: 't', anchor: 'end', color: T.ok }) +
    text(312, 110, o.two, { anchor: 'end' }) +
    text(428, 92, o.nat, { cls: 't', anchor: 'start', color: T.warn }) +
    text(428, 110, o.outOnly, { anchor: 'start' }) +
    box(14, 160, 150, 90, T.muted, [o.dc, o.dcSub]) +
    arrow([[262, 180], [167, 180]], T.warn, { both: true, dashed: true }) +
    arrow([[262, 232], [167, 232]], T.accent, { both: true }) +
    text(214, 156, 'VPN', { cls: 't', color: T.warn }) +
    text(214, 172, o.tunnel) +
    text(214, 224, o.dx, { cls: 't', color: T.accent }) +
    text(214, 250, o.line) +
    box(576, 160, 150, 90, T.violet, ['S3 · DynamoDB', o.svc]) +
    arrow([[478, 205], [573, 205]], T.ok) +
    text(527, 180, o.ep, { cls: 't', color: T.ok }) +
    text(527, 196, 'endpoint') +
    text(527, 224, o.inside) +
    box(280, 334, 180, 44, T.accent, [o.other]) +
    arrow([[370, 280], [370, 331]], T.accent, { both: true }) +
    text(380, 305, o.peer, { cls: 't', anchor: 'start', color: T.accent }) +
    text(380, 322, o.oneToOne, { anchor: 'start' }),
  {
    title: 'VPC 를 바깥과 잇는 통로',
    desc: 'IGW 는 인터넷 양방향, NAT 게이트웨이는 나가는 방향만, VPC 엔드포인트는 S3 와 DynamoDB 로 가는 내부망, VPN 과 Direct Connect 는 회사 데이터센터, 피어링은 다른 VPC 를 잇는다.',
    internet: '인터넷', pub: '퍼블릭 서브넷', priv: '프라이빗 서브넷',
    two: '양방향', nat: 'NAT 게이트웨이', outOnly: '나가는 방향만',
    dc: '회사', dcSub: '데이터센터', tunnel: '인터넷 위 터널', dx: 'Direct Connect', line: '전용선',
    svc: 'AWS 서비스', ep: 'VPC', inside: 'AWS 내부망',
    other: '다른 VPC', peer: 'VPC 피어링', oneToOne: '1:1 사설 연결',
  },
  {
    title: 'Ways to connect a VPC to the outside',
    desc: 'The IGW gives two-way internet access, a NAT gateway outbound only, a VPC endpoint reaches S3 and DynamoDB on the AWS network, VPN and Direct Connect reach the data center, and peering reaches another VPC.',
    internet: 'Internet', pub: 'public subnet', priv: 'private subnet',
    two: 'two-way', nat: 'NAT gateway', outOnly: 'outbound only',
    dc: 'Company', dcSub: 'data center', tunnel: 'over internet', dx: 'DX', line: 'dedicated line',
    svc: 'AWS services', ep: 'VPC', inside: 'AWS network',
    other: 'Another VPC', peer: 'VPC peering', oneToOne: 'private 1:1',
  });
