// 시각 자료 계획(group1) 우선순위 B 그림(+ CKA HA 토폴로지). KO 와 EN 을 한 정의에서 만든다.
import { util, T } from './render.mjs';

export const specs = {};

const { esc, shell, ARROW } = util;
const W = 720;
const SIZE = { h: 14.5, t: 14, m: 12.5 };

// 글자 폭 어림값. 상자를 넘는 글자는 생성 단계에서 실패시킨다.
const textWidth = (s, size) =>
  [...s].reduce((sum, ch) => sum + size * (ch.codePointAt(0) > 0x2e80 ? 0.96 : /[A-Z0-9_%@mw]/.test(ch) ? 0.66 : /[ il.,:;'|!()]/.test(ch) ? 0.32 : 0.54), 0);

function text(x, y, s, { cls = 'm', color, anchor = 'middle', max } = {}) {
  const width = textWidth(s, SIZE[cls]);
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  if ((max && width > max) || left < 4 || left + width > W - 4)
    throw new Error(`글자 넘침(${Math.round(width)}px): ${s}`);
  const style = color ? ` style="fill:${color}"` : '';
  return `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${style}>${esc(s)}</text>`;
}

/** 상자: 제목 한 줄 + 설명 줄들 */
function box(x, y, w, h, title, lines = [], color = T.accent) {
  const need = (title ? 18 : 0) + lines.length * 17;
  if (need + 6 > h) throw new Error(`상자 높이 부족: ${title}`);
  const top = y + (h - need) / 2 + 14;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".55"/>` +
    (title ? text(x + w / 2, top, title, { cls: 't', color, max: w - 10 }) : '') +
    lines.map((l, i) => text(x + w / 2, top + (title ? 19 : 0) + i * 17, l, { max: w - 10 })).join('')
  );
}

/** 바깥 테두리(묶음)와 왼쪽 위 이름 */
const frame = (x, y, w, h, label, color = T.muted) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="none" stroke="${color}" stroke-opacity=".5" stroke-dasharray="4 4"/>` +
  text(x + 12, y + 20, label, { cls: 'h', color, anchor: 'start', max: w - 20 });

function arrow(points, { color = T.axis, dashed = false, both = false, head = true } = {}) {
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const id = `url(#a-${color.slice(1)})`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.7"${dashed ? ' stroke-dasharray="6 4"' : ''}${head ? ` marker-end="${id}"` : ''}${both ? ` marker-start="${id}"` : ''}/>`;
}

const canvas = (h, meta, parts) =>
  shell(W, h, [T.axis, T.accent, T.warn, T.ok, T.danger, T.violet].map(ARROW).join('') + parts.join(''), meta);

// draw(t) 는 [한국어, 영어] 를 고르는 t 를 받는다.
function add(name, src, draw) {
  const [cert, ...rest] = src.split('/');
  specs[name] = { src: `aws|k8s:${src}`, svg: () => draw((ko) => ko) };
  specs[`en/${name}`] = { src: `en/${cert}/${rest.join('/')}`, svg: () => draw((_, en) => en) };
}

const meta = (t, ko, en, koDesc, enDesc) => ({ title: t(ko, en), desc: t(koDesc, enDesc) });

/** 시퀀스: actors=[이름], msgs=[from, to, 글, 색?] (from===to 면 자기 처리) */
function seq(m, actors, msgs, foot = []) {
  const n = actors.length;
  const cw = (W - 24) / n;
  const cx = (i) => 12 + cw * i + cw / 2;
  const end = 70 + msgs.length * 46;
  const parts = actors.map((a, i) => box(cx(i) - cw / 2 + 5, 14, cw - 10, 40, a, [], T.violet));
  actors.forEach((_, i) => parts.push(arrow([[cx(i), 54], [cx(i), end]], { dashed: true, head: false, color: T.muted })));
  msgs.forEach(([a, b, label, color = T.accent], k) => {
    const y = 96 + k * 46;
    if (a === b) {
      const w = textWidth(label, SIZE.m) + 20;
      const x = Math.min(Math.max(cx(a) - w / 2, 8), W - 8 - w);
      parts.push(`<rect x="${x}" y="${y - 22}" width="${w}" height="28" rx="5" fill="${T.bg}" stroke="${color}"/>`, text(x + w / 2, y - 4, label));
      return;
    }
    const mid = Math.min(Math.max((cx(a) + cx(b)) / 2, textWidth(label, SIZE.m) / 2 + 8), W - 8 - textWidth(label, SIZE.m) / 2);
    const lw = textWidth(label, SIZE.m) + 8;
    parts.push(arrow([[cx(a), y], [cx(b) + (b > a ? -3 : 3), y]], { color }), `<rect x="${mid - lw / 2}" y="${y - 20}" width="${lw}" height="17" fill="${T.bg}"/>`, text(mid, y - 7, label));
  });
  foot.forEach((f, i) => parts.push(text(W / 2, end + 24 + i * 19, f, { color: T.warn })));
  return canvas(end + 14 + foot.length * 19 + 6, m, parts);
}

/** 가로 경로 여러 줄: lanes=[{label, color, nodes:[[제목, 줄들, 폭비율?]], note}] */
function lanes(m, list, { nodeH = 76, foot = [] } = {}) {
  const parts = [];
  let y = 8;
  for (const lane of list) {
    const c = lane.color ?? T.accent;
    parts.push(text(16, y + 18, lane.label, { cls: 'h', color: c, anchor: 'start' }));
    const n = lane.nodes.length;
    const gap = 26;
    const total = lane.nodes.reduce((s, x) => s + (x[2] ?? 1), 0);
    let x = 16;
    lane.nodes.forEach(([title, lines, ratio = 1], i) => {
      const w = ((W - 32 - gap * (n - 1)) * ratio) / total;
      parts.push(box(x, y + 28, w, nodeH, title, lines, c));
      if (i < n - 1) parts.push(arrow([[x + w + 3, y + 28 + nodeH / 2], [x + w + gap - 3, y + 28 + nodeH / 2]], { color: c }));
      x += w + gap;
    });
    y += 28 + nodeH + 10;
    if (lane.note) {
      parts.push(text(W / 2, y + 8, lane.note, { color: c }));
      y += 18;
    }
    y += 12;
  }
  foot.forEach((f) => {
    parts.push(text(W / 2, y + 8, f));
    y += 19;
  });
  return canvas(y + 4, m, parts);
}

/** 세로 흐름: steps=[{t, l, c, edge, side:[줄], sideColor}] */
function down(m, steps, { bw = 420, x = (W - bw) / 2, foot = [] } = {}) {
  const parts = [];
  let y = 14;
  steps.forEach((s, i) => {
    const lines = s.l ?? [];
    const h = 34 + lines.length * 17;
    parts.push(box(x, y, bw, h, s.t, lines, s.c ?? T.accent));
    (s.side ?? []).forEach((v, k, all) =>
      parts.push(text(x + bw + 14, y + h / 2 + 4 + (k - (all.length - 1) / 2) * 17, v, { color: s.sideColor ?? T.warn, anchor: 'start' })),
    );
    y += h;
    if (i < steps.length - 1) {
      const gap = s.edge ? 38 : 26;
      parts.push(arrow([[x + bw / 2, y + 3], [x + bw / 2, y + gap - 3]]));
      if (s.edge) parts.push(text(x + bw / 2 + 12, y + gap / 2 + 4, s.edge, { anchor: 'start' }));
      y += gap;
    }
  });
  foot.forEach((f) => {
    y += 22;
    parts.push(text(W / 2, y, f));
  });
  return canvas(y + 16, m, parts);
}

/** 좌우 두 줄기: sides=[{label, color, steps:[[제목, 줄들]]}] */
function two(m, sides, { arrows = true, foot = [] } = {}) {
  const parts = [];
  const rows = Math.max(...sides.map((s) => s.steps.length));
  sides.forEach((side, j) => {
    const x = j ? 374 : 14;
    const c = side.color;
    parts.push(text(x + 166, 28, side.label, { cls: 'h', color: c }));
    side.steps.forEach(([title, lines], i) => {
      const y = 42 + i * 88;
      parts.push(box(x, y, 332, 64, title, lines, c));
      if (arrows && i < side.steps.length - 1) parts.push(arrow([[x + 166, y + 67], [x + 166, y + 85]], { color: c }));
    });
  });
  let y = 42 + rows * 88;
  foot.forEach((f) => {
    parts.push(text(W / 2, y, f, { color: T.warn }));
    y += 20;
  });
  return canvas(y, m, parts);
}

// ───────── sap-c02 ─────────

add('sap-c02-w1-verified-permissions-flow', 'sap-c02/week1/day2', (t) =>
  seq(
    meta(t, '인증은 Cognito, 인가는 Verified Permissions', 'Cognito authenticates, Verified Permissions authorizes',
      '사용자가 Cognito 에서 인증한 뒤 애플리케이션에 요청하면, 애플리케이션이 인가 API 를 호출하고 테넌트별 정책 저장소의 Cedar 정책이 평가되어 허용 또는 거부가 돌아온다.',
      'After authenticating with Cognito, the user calls the application, which calls the authorization API; Cedar policies in the tenant policy store are evaluated and allow or deny comes back.'),
    [t('사용자', 'User'), 'Amazon Cognito', t('애플리케이션', 'Application'), 'Verified Permissions'],
    [
      [0, 1, t('① 인증', '① Authenticate'), T.violet],
      [0, 2, t('② 요청', '② Request')],
      [2, 3, t('③ 인가 API: 주체·행동·리소스', '③ Principal, action, resource?')],
      [3, 3, t('④ 테넌트 정책 저장소의 Cedar 평가', '④ Evaluate Cedar in tenant store'), T.warn],
      [3, 2, t('⑤ 허용 / 거부', '⑤ Allow / deny'), T.ok],
      [2, 0, t('⑥ 결과', '⑥ Result'), T.ok],
    ],
    [t('거부 정책이 우선하며, 맞는 정책이 없으면 거부', 'A forbid policy wins; with no matching policy the request is denied')],
  ));

add('sap-c02-w1-sg-reference-chain', 'sap-c02/week1/day3', (t) =>
  down(
    meta(t, 'SG ID 를 참조하는 3계층 보안 그룹 사슬', 'A three-tier chain of security group ID references',
      '인터넷은 SG-Web 의 80/443 으로, SG-Web 은 SG-App 의 8080 으로, SG-App 은 SG-DB 의 3306 으로만 들어간다. 앞 계층은 IP 대신 SG ID 로 지정한다.',
      'The internet reaches SG-Web on 80/443, SG-Web reaches SG-App on 8080 and SG-App reaches SG-DB on 3306. Each tier is named by security group ID, not by IP.'),
    [
      { t: t('인터넷', 'Internet'), l: ['0.0.0.0/0'], c: T.violet, edge: '80/443' },
      { t: 'SG-Web (ALB)', l: ['inbound 80/443 from 0.0.0.0/0'], edge: '8080' },
      { t: t('SG-App (EC2 여러 대)', 'SG-App (several EC2 instances)'), l: ['inbound 8080 from sg-web'], edge: '3306' },
      { t: 'SG-DB (RDS)', l: ['inbound 3306 from sg-app'], c: T.ok },
    ],
    { foot: [t('출발지를 CIDR 이 아닌 SG ID 로 지정해 EC2 IP 가 바뀌어도 규칙은 그대로', 'The source is an SG ID, not a CIDR, so rules hold when EC2 IPs change')] },
  ));

add('sap-c02-w1-nitro-vs-xen-stack', 'sap-c02/week1/day4', (t) =>
  two(
    meta(t, '전통 가상화 스택과 Nitro 스택 비교', 'Traditional virtualization stack versus Nitro',
      '전통 방식은 Xen 하이퍼바이저와 dom0 가 호스트 CPU 를 점유하고, Nitro 는 경량 KVM 만 남기고 네트워크·스토리지·보안 기능을 전용 카드로 옮겼다.',
      'The traditional stack spends host CPU on the Xen hypervisor and dom0; Nitro keeps a lightweight KVM and moves networking, storage and security to dedicated cards.'),
    [
      { label: t('이전: Xen', 'Before: Xen'), color: T.violet, steps: [
        ['Guest OS', [t('EC2 인스턴스', 'EC2 instance')]],
        ['Xen hypervisor + dom0', [t('호스트 CPU 점유, 7~30% 오버헤드', 'uses host CPU, 7-30% overhead')]],
        ['Host OS / Firmware', []],
        [t('물리 장치', 'Physical devices'), ['NIC · HBA · Disk Controller']],
      ] },
      { label: 'Nitro', color: T.accent, steps: [
        ['Guest OS', [t('bare metal 에 가까운 성능', 'close to bare-metal performance')]],
        [t('경량 KVM (Nitro Hypervisor)', 'Lightweight KVM (Nitro Hypervisor)'), [t('1% 미만 오버헤드, 거의 패스스루', 'under 1% overhead, near passthrough')]],
        ['Nitro Cards', ['VPC · EBS · Instance Storage · Security']],
        ['Physical Hardware', []],
      ] },
    ],
  ));

add('sap-c02-w2-scp-rollout-stages', 'sap-c02/week2/day2', (t) =>
  down(
    meta(t, '운영 중인 조직에 SCP 를 단계적으로 도입하는 순서', 'Rolling an SCP into a running organization in stages',
      'CloudTrail 관측, Deny 초안, PolicyStaging OU 검증, Non-Prod 와 Prod OU 부착, Root 승격 순으로 SCP 가 미치는 범위를 넓힌다.',
      'Observe with CloudTrail, draft the deny list, validate in a PolicyStaging OU, attach to Non-Prod then Prod OUs, and promote to Root, widening the scope step by step.'),
    [
      { t: t('1. 관측', '1. Observe'), l: [t('Organization Trail + Athena 로 90일 사용 집계', 'Organization Trail + Athena: 90 days of usage')], side: [t('부착 없음', 'not attached')] },
      { t: t('2. Deny 초안', '2. Draft the deny'), l: [t('호출 0회 리전부터, 글로벌 서비스는 예외', 'unused Regions first; exempt global services')], side: [t('부착 없음', 'not attached')] },
      { t: t('3. PolicyStaging OU 검증', '3. Validate in PolicyStaging OU'), l: [t('테스트 계정 1개, 최소 1주', '1 test account, at least 1 week')], side: [t('계정 1개', '1 account')] },
      { t: t('4. Non-Prod OU → Prod OU', '4. Non-Prod OU, then Prod OU'), l: [t('Non-Prod 에서 1~2주 관찰 후 확대', 'watch Non-Prod 1-2 weeks, then widen')], side: [t('OU 단위', 'per OU')] },
      { t: t('5. Root 로 승격', '5. Promote to Root'), l: [t('하위 중복 제거, 예외는 IaC PR 로', 'remove duplicates; exceptions via IaC PR')], side: [t('조직 전체', 'whole org')], c: T.ok },
    ],
    { bw: 400, x: 110 },
  ));

add('sap-c02-w3-dx-gateway-multi-region', 'sap-c02/week3/day2', (t) => {
  const m = meta(t, 'Direct Connect Gateway 로 회선 하나에서 여러 리전으로', 'One Direct Connect link to several Regions through DXGW',
    '온프레미스가 DX 로케이션의 단일 연결과 DX Gateway 를 거쳐 각 리전의 Transit Gateway 와 VPC 에 도달한다.',
    'On premises reaches the Transit Gateway and VPCs of each Region through one connection at a DX location and a DX Gateway.');
  return canvas(330, m, [
    box(16, 120, 116, 70, t('온프레미스', 'On premises'), [], T.violet),
    box(160, 120, 130, 70, t('DX 로케이션', 'DX location'), [t('회선 1개', 'one connection')]),
    box(318, 120, 140, 70, 'DX Gateway', [t('글로벌 (리전 없음)', 'global resource')], T.warn),
    arrow([[134, 155], [157, 155]], { both: true }), arrow([[292, 155], [315, 155]], { both: true }),
    ...[0, 1].flatMap((i) => {
      const y = 36 + i * 168;
      return [
        arrow([[460, 155], [474, 155], [474, y + 35], [490, y + 35]]),
        box(493, y, 100, 70, 'TGW', [t(`리전 ${'AB'[i]}`, `Region ${'AB'[i]}`)]),
        arrow([[595, y + 35], [615, y + 35]], { both: true }),
        box(618, y, 86, 70, 'VPC', [t('여러 개', 'several')], T.ok),
      ];
    }),
    text(360, 312, t('온프레미스 광고 CIDR 은 DXGW 를 거쳐 각 TGW 로 BGP 전달', 'On-premises CIDRs travel by BGP through DXGW to each TGW')),
  ]);
});

add('sap-c02-w3-accelerated-vpn-path', 'sap-c02/week3/day3', (t) =>
  lanes(
    meta(t, '일반 VPN 과 Accelerated VPN 의 경로 비교', 'Standard versus Accelerated Site-to-Site VPN paths',
      '일반 VPN 은 여러 ISP 홉의 인터넷을 지나 리전 VPN 엔드포인트에 닿고, Accelerated VPN 은 가까운 엣지에서 AWS 백본에 올라타 TGW 로 간다.',
      'Standard VPN crosses many ISP hops to the Regional VPN endpoint; Accelerated VPN enters the AWS backbone at a nearby edge and goes to the TGW.'),
    [
      { label: t('일반 Site-to-Site VPN', 'Standard Site-to-Site VPN'), color: T.violet, nodes: [
        [t('온프레미스', 'On premises'), [t('(한국)', '(Korea)')]],
        [t('공개 인터넷', 'Public internet'), [t('수많은 ISP 홉', 'many ISP hops'), t('지연 변동이 큼', 'variable latency')], 1.8],
        [t('VPN 엔드포인트', 'VPN endpoint'), ['us-east-1']],
      ] },
      { label: 'Accelerated Site-to-Site VPN', color: T.accent, nodes: [
        [t('온프레미스', 'On premises'), [t('(한국)', '(Korea)')]],
        [t('가까운 엣지', 'Nearby edge'), ['Anycast IP', t('짧은 인터넷 구간', 'short internet leg')]],
        [t('AWS 백본', 'AWS backbone'), [t('안정적 저지연', 'stable, low latency')]],
        ['TGW', ['us-east-1']],
      ] },
    ],
    { foot: [t('TGW 에 연결한 VPN 만 지원 (VGW 는 불가) · 추가 요금', 'Only for VPNs attached to a TGW (not a VGW); extra charges')] },
  ));

add('sap-c02-w4-outposts-local-gateway', 'sap-c02/week4/day1', (t) =>
  lanes(
    meta(t, 'Outposts Local Gateway 직통 경로와 리전 경유 경로', 'Outposts: the Local Gateway path versus going through the Region',
      'Local Gateway 를 쓰면 Outposts EC2 가 온프레미스 라우터를 거쳐 장비와 바로 통신하고, 리전 VPC 를 경유하면 Service Link 로 리전까지 왕복한다.',
      'With the Local Gateway, an Outposts EC2 instance reaches equipment directly through the on-premises router; via the Regional VPC it goes to the Region and back over the service link.'),
    [
      { label: t('로컬 직통 (LGW)', 'Local path (LGW)'), color: T.ok, nodes: [
        ['Outposts EC2', ['10.0.100.10']],
        ['Local Gateway', [t('서브넷 라우트', 'subnet route'), '10.1.0.0/16']],
        [t('온프레미스 라우터', 'On-prem router'), ['BGP']],
        [t('제조 장비', 'Factory gear'), ['10.1.50.5']],
      ], note: t('리전을 거치지 않아 LAN 수준 지연', 'LAN-level latency: the Region is not involved') },
      { label: t('리전 경유', 'Through the Region'), color: T.warn, nodes: [
        ['Outposts EC2', []],
        ['Service Link', []],
        [t('AWS 리전 VPC', 'Regional VPC'), []],
        [t('온프레미스', 'On premises'), []],
      ], note: t('리전까지 갔다 돌아와 지연 증가', 'The round trip to the Region adds latency') },
    ],
  ));

add('sap-c02-w4-wavelength-path', 'sap-c02/week4/day1', (t) =>
  lanes(
    meta(t, 'Wavelength 단축 경로와 일반 5G 경로', 'The short Wavelength path versus the usual 5G path',
      '5G 기기의 데이터는 일반적으로 기지국, 5G 코어, 인터넷을 거쳐 클라우드로 가지만, Wavelength 는 기지국에서 통신사 MEC 시설의 Wavelength Zone 으로 바로 보낸다.',
      'Data from a 5G device normally goes base station, 5G core, internet, cloud; Wavelength sends it from the base station to a Wavelength Zone in the carrier MEC site.'),
    [
      { label: 'Wavelength', color: T.ok, nodes: [
        [t('5G 기기', '5G device'), []],
        [t('5G 기지국', '5G base station'), ['gNB']],
        ['Wavelength Zone', [t('통신사 MEC 시설', 'carrier MEC site'), 'EC2 · ECS · EKS'], 1.8],
      ], note: t('5G 코어를 우회, 결과는 다시 기기로', 'Bypasses the 5G core; results return to the device') },
      { label: t('일반 경로', 'Usual path'), color: T.violet, nodes: [
        [t('5G 기기', '5G device'), []],
        [t('5G 기지국', 'Base station'), []],
        [t('5G 코어', '5G core'), [t('중앙 데이터센터', 'central site')]],
        [t('인터넷', 'Internet'), []],
        [t('클라우드 리전', 'Cloud Region'), []],
      ] },
    ],
  ));

add('sap-c02-w5-route53-dns-resolution-ttl', 'sap-c02/week5/day2', (t) =>
  seq(
    meta(t, 'DNS 질의 흐름과 TTL 캐시가 남기는 옛 IP', 'DNS resolution and the old IP left in the TTL cache',
      'Recursive Resolver 가 Route 53 에서 받은 응답을 TTL 동안 캐시하므로, 페일오버가 일어나도 TTL 이 끝나기 전에는 옛 IP 가 반환된다.',
      'The recursive resolver caches the Route 53 answer for the TTL, so after a failover the old IP is still returned until the TTL expires.'),
    [t('클라이언트', 'Client'), 'Recursive Resolver', t('Route 53 (권한)', 'Route 53 (authoritative)')],
    [
      [0, 1, t('① app.example.com 질의', '① Query app.example.com')],
      [1, 2, t('② NS 추적 후 질의', '② Follow NS, then ask')],
      [2, 2, t('③ 라우팅 정책 평가', '③ Evaluate routing policy'), T.warn],
      [2, 1, t('④ IP 반환 (TTL 300초)', '④ Return IP (TTL 300 s)'), T.ok],
      [1, 0, t('⑤ 캐시하고 반환', '⑤ Cache and return'), T.ok],
      [2, 2, t('⑥ 페일오버: 응답이 새 IP 로 바뀜', '⑥ Failover: answer becomes new IP'), T.danger],
      [0, 1, t('⑦ 다시 질의', '⑦ Query again')],
      [1, 0, t('⑧ TTL 만료 전: 옛 IP', '⑧ Before TTL expiry: old IP'), T.danger],
    ],
  ));

add('sap-c02-w5-cloudfront-origin-failover', 'sap-c02/week5/day3', (t) =>
  seq(
    meta(t, 'CloudFront Origin Failover 는 요청마다 Primary 부터', 'CloudFront origin failover starts at the primary on every request',
      'Primary 오리진이 5xx 를 반환하면 CloudFront 가 같은 요청을 Secondary 로 재시도한다. 상태를 기억하지 않아 다음 요청도 Primary 부터 시도한다.',
      'When the primary origin returns 5xx, CloudFront retries the same request on the secondary. It keeps no state, so the next request starts at the primary again.'),
    [t('사용자', 'User'), 'CloudFront', 'Primary (ALB)', 'Secondary (ALB)'],
    [
      [0, 1, t('① 요청', '① Request')],
      [1, 2, t('② Primary 요청', '② Ask primary')],
      [2, 1, t('③ 5xx 오류', '③ 5xx error'), T.danger],
      [1, 3, t('④ 같은 요청을 재시도', '④ Retry the same request'), T.warn],
      [3, 1, t('⑤ 응답', '⑤ Response'), T.ok],
      [1, 0, t('⑥ 응답', '⑥ Response'), T.ok],
      [1, 2, t('다음 요청: 다시 Primary 부터', 'Next request: primary first'), T.violet],
    ],
  ));

add('sap-c02-w7-ecs-service-connect', 'sap-c02/week7/day4', (t) => {
  const m = meta(t, 'ECS Service Connect 와 ALB 경유 호출의 홉 수', 'ECS Service Connect versus calling through an ALB',
    'Service A 의 앱이 localhost 로 호출하면 Envoy 사이드카가 Cloud Map 에서 Service B 태스크 목록을 조회해 직접 분산한다. ALB 를 거치면 2홉이다.',
    'The app in Service A calls localhost; the Envoy sidecar looks up Service B tasks in Cloud Map and balances directly. Going through an ALB takes two hops.');
  return canvas(440, m, [
    text(16, 28, t('Service Connect: 1홉', 'Service Connect: 1 hop'), { cls: 'h', color: T.accent, anchor: 'start' }),
    frame(16, 42, 340, 112, t('Service A 태스크', 'Service A task')),
    box(30, 76, 120, 62, t('앱', 'App'), ['localhost:80']),
    box(216, 76, 126, 62, 'Envoy', [t('LB·재시도', 'LB, retries')], T.warn),
    arrow([[152, 107], [213, 107]]),
    frame(500, 42, 204, 190, t('Service B 태스크', 'Service B tasks')),
    ...[0, 1, 2].map((i) => box(520, 76 + i * 50, 164, 40, t(`태스크 ${i + 1}`, `Task ${i + 1}`), [], T.ok)),
    ...[0, 1, 2].map((i) => arrow([[344, 107], [430, 107], [430, 96 + i * 50], [517, 96 + i * 50]], { color: T.accent })),
    box(184, 184, 190, 56, 'Cloud Map', [t('태스크 IP 목록', 'list of task IPs')], T.violet),
    arrow([[279, 140], [279, 181]], { color: T.violet, dashed: true, both: true }),
    text(360, 268, t('태스크 등록·해제는 Cloud Map 에 자동 반영', 'Cloud Map registration and deregistration are automatic')),
    text(16, 308, t('ALB 경유: 2홉', 'Through an ALB: 2 hops'), { cls: 'h', color: T.violet, anchor: 'start' }),
    box(30, 324, 170, 56, t('클라이언트', 'Client'), [], T.violet),
    box(275, 324, 170, 56, 'ALB', [t('서버 측 분산', 'server-side LB')], T.violet),
    box(520, 324, 170, 56, t('서버', 'Server'), [], T.violet),
    arrow([[203, 352], [272, 352]]), arrow([[448, 352], [517, 352]]),
    text(360, 416, t('Service Connect 에는 라우트 가중치 직접 선언, 서킷 브레이커 정책, mTLS 가 없다', 'Service Connect has no hand-declared route weights, circuit breaker policy or mTLS')),
  ]);
});

add('sap-c02-w8-lambda-hyperplane-eni', 'sap-c02/week8/day1', (t) => {
  const m = meta(t, 'Lambda VPC 통합: 2019년 전후의 ENI', 'Lambda VPC networking: ENIs before and after 2019',
    '2019년 전에는 실행 환경마다 ENI 를 붙였고, Hyperplane ENI 이후에는 여러 실행 환경이 적은 수의 ENI 를 공유해 VPC 의 RDS 에 접속한다.',
    'Before 2019 each execution environment attached its own ENI; with Hyperplane ENIs many environments share a few ENIs to reach RDS in the VPC.');
  const parts = [
    text(180, 28, t('2019년 9월 이전', 'Before September 2019'), { cls: 'h', color: T.violet }),
    text(540, 28, 'Hyperplane ENI', { cls: 'h', color: T.accent }),
  ];
  [0, 1, 2].forEach((i) => {
    const y = 44 + i * 62;
    parts.push(
      box(14, y, 140, 44, t(`실행 환경 ${i + 1}`, `Environment ${i + 1}`), [], T.violet),
      arrow([[156, y + 22], [193, y + 22]]),
      box(196, y, 140, 44, `ENI ${i + 1}`, [], T.warn),
      arrow([[338, y + 22], [352, y + 22], [352, 252], [266, 252], [266, 262]], { color: T.muted }),
      box(374, y, 140, 44, t(`실행 환경 ${i + 1}`, `Environment ${i + 1}`), [], T.accent),
      arrow([[516, y + 22], [540, y + 22], [540, 128], [563, 128]], { color: T.accent }),
    );
  });
  parts.push(
    box(566, 96, 140, 64, t('공유 ENI', 'Shared ENI'), [t('몇 개로 충분', 'just a few')], T.warn),
    arrow([[636, 162], [636, 262]], { color: T.accent }),
    box(196, 266, 140, 48, 'VPC: RDS', [], T.ok),
    box(566, 266, 140, 48, 'VPC: RDS', [], T.ok),
    text(180, 346, t('동시 실행만큼 ENI, 생성에 10~15초', 'ENIs grow with concurrency, 10-15 s each'), { color: T.violet }),
    text(540, 346, t('ENI 수가 동시성에 비례하지 않음', 'ENI count does not track concurrency'), { color: T.accent }),
  );
  return canvas(366, m, parts);
});

add('sap-c02-w10-feature-store-skew', 'sap-c02/week10/day4', (t) => {
  const m = meta(t, 'Feature Store 로 학습과 추론의 피처 계산을 하나로', 'Feature Store: one feature definition for training and inference',
    '피처를 한 곳에서 계산해 Online Store 와 Offline Store 에 동기화하면 추론과 학습이 같은 피처를 읽는다. 계산 코드가 둘로 갈리면 train-serve skew 가 생긴다.',
    'Computing features once and syncing them to the online and offline stores lets inference and training read the same values. Two separate code paths cause train-serve skew.');
  return canvas(440, m, [
    text(16, 26, 'Feature Store', { cls: 'h', color: T.ok, anchor: 'start' }),
    box(16, 80, 140, 70, t('원천 데이터', 'Source data'), [], T.violet),
    box(206, 80, 160, 70, t('피처 계산', 'Feature logic'), [t('한 번 정의', 'defined once')]),
    arrow([[158, 115], [203, 115]]),
    box(440, 40, 264, 66, 'Online Store (DynamoDB)', [t('밀리초 조회 → 실시간 추론', 'ms lookups for live inference')], T.ok),
    box(440, 130, 264, 66, 'Offline Store (S3 + Glue)', [t('과거 이력 → 학습·배치', 'history for training and batch')], T.ok),
    arrow([[368, 115], [404, 115], [404, 73], [437, 73]]), arrow([[368, 115], [404, 115], [404, 163], [437, 163]]),
    arrow([[680, 108], [680, 128]], { color: T.ok, both: true }),
    text(16, 244, t('코드가 둘로 갈릴 때', 'When the code splits in two'), { cls: 'h', color: T.danger, anchor: 'start' }),
    box(16, 262, 250, 60, t('학습 코드', 'Training code'), [t('배치로 7일 평균 계산', 'batch 7-day average')], T.violet),
    box(16, 340, 250, 60, t('추론 코드', 'Inference code'), [t('시간대 처리가 다름', 'handles time zones differently')], T.violet),
    box(440, 298, 264, 66, 'Train-serve skew', [t('에러 없이 정확도만 하락', 'no errors, accuracy just drops')], T.danger),
    arrow([[268, 292], [360, 292], [360, 331], [437, 331]], { color: T.danger }),
    arrow([[268, 370], [360, 370], [360, 331], [437, 331]], { color: T.danger }),
    text(360, 428, t('Event Time 기반 point-in-time 조회로 data leakage 방지', 'Point-in-time lookups by Event Time prevent data leakage')),
  ]);
});

add('sap-c02-w11-security-lake-ocsf', 'sap-c02/week11/day3', (t) => {
  const m = meta(t, 'Security Lake: 수집, OCSF 정규화, 구독자 접근', 'Security Lake: ingest, normalize to OCSF, serve subscribers',
    '여러 보안 로그 소스가 OCSF 와 Parquet 로 변환되어 내 계정의 리전별 S3 에 쌓이고 롤업 리전으로 모이며, 데이터 접근 구독자와 쿼리 접근 구독자가 사용한다.',
    'Security log sources are converted to OCSF Parquet, stored in per-Region S3 buckets in your account, consolidated into a rollup Region and consumed by data access and query access subscribers.');
  const src = ['CloudTrail', 'VPC Flow Logs', 'WAFv2 logs', 'Route 53 Resolver', t('커스텀 소스', 'Custom sources')];
  return canvas(350, m, [
    ...src.map((s, i) => box(14, 30 + i * 52, 140, 42, s, [], T.violet)),
    ...src.map((_, i) => arrow([[156, 51 + i * 52], [172, 51 + i * 52], [172, 155], [188, 155]])),
    box(191, 120, 120, 70, t('변환', 'Convert'), ['OCSF + Parquet'], T.warn),
    arrow([[313, 155], [337, 155]]),
    frame(340, 30, 178, 250, t('내 계정의 S3', 'S3 in your account')),
    box(354, 66, 150, 56, t('리전 A 버킷', 'Region A bucket'), []),
    box(354, 204, 150, 56, t('롤업 리전 버킷', 'Rollup Region'), [t('통합', 'consolidated')], T.ok),
    arrow([[429, 124], [429, 201]], { color: T.ok }),
    box(550, 66, 156, 90, t('데이터 접근', 'Data access'), [t('새 객체 알림', 'new-object notice'), t('(HTTPS·SQS)', '(HTTPS or SQS)'), 'SIEM']),
    box(550, 184, 156, 90, t('쿼리 접근', 'Query access'), [t('Lake Formation 표', 'Lake Formation tables'), 'Athena']),
    arrow([[506, 232], [528, 232], [528, 111], [547, 111]]), arrow([[528, 229], [547, 229]]),
    text(360, 324, t('Security Lake 는 탐지 서비스가 아니라 저장·정규화 계층', 'Security Lake stores and normalizes; it is not a detection service')),
  ]);
});

add('sap-c02-w12-centralized-egress-multi-account', 'sap-c02/week12/day4', (t) => {
  const m = meta(t, '멀티 계정 중앙 집중 egress 구조', 'Centralized egress across multiple accounts',
    'Workload 계정의 스포크 VPC 가 RAM 으로 공유한 Transit Gateway 를 거쳐 Network 계정의 Egress VPC NAT Gateway 와 IGW 로 나간다. S3 는 각 VPC 의 Gateway Endpoint 를 쓴다.',
    'Spoke VPCs in workload accounts go through a RAM-shared Transit Gateway to NAT gateways and an IGW in the Network account. S3 traffic uses a gateway endpoint in each VPC.');
  return canvas(512, m, [
    ...[0, 1].map((i) =>
      box(14, 66 + i * 120, 190, 100, t(`Workload 계정 ${'AB'[i]}`, `Workload account ${'AB'[i]}`), ['Spoke VPC', t('기본 라우트 → TGW', 'default route → TGW'), 'S3 Gateway EP'], T.violet)),
    frame(226, 14, 480, 350, t('Network 계정 (Infrastructure OU)', 'Network account (Infrastructure OU)')),
    box(234, 132, 136, 90, 'Transit Gateway', [t('RAM 공유', 'shared via RAM')], T.warn),
    arrow([[206, 116], [224, 116], [222, 162], [231, 162]]), arrow([[206, 236], [224, 236], [222, 192], [231, 192]]),
    frame(382, 44, 310, 306, 'Egress VPC'),
    ...['a', 'b', 'c'].map((z, i) => box(398, 78 + i * 52, 130, 40, `NAT GW (AZ-${z})`, [])),
    arrow([[372, 162], [384, 162], [384, 150], [395, 150]]),
    ...[0, 1, 2].map((i) => arrow([[530, 98 + i * 52], [548, 98 + i * 52], [548, 150], [565, 150]])),
    box(568, 120, 110, 62, 'IGW', [t('→ 인터넷', '→ internet')], T.ok),
    box(398, 252, 280, 84, t('중앙 Interface Endpoint', 'Central interface endpoints'), ['KMS · SQS · SNS · ECR · Logs · SSM', t('+ Private Hosted Zone 공유', '+ shared private hosted zone')]),
    text(16, 394, t('요금이 붙는 지점', 'Where charges apply'), { cls: 'h', color: T.warn, anchor: 'start' }),
    text(16, 418, t('Spoke → TGW: 어태치먼트 시간당 + 처리 GB당', 'Spoke → TGW: attachment hours + per GB processed'), { anchor: 'start' }),
    text(16, 438, t('NAT → 인터넷: NAT 시간당 + 처리 GB당 + 인터넷 송신', 'NAT → internet: NAT hours + per GB + internet egress'), { anchor: 'start' }),
    text(16, 466, t('S3·DynamoDB 는 각 Spoke VPC 의 무료 Gateway Endpoint 로 보내', 'Send S3 and DynamoDB through the free gateway endpoint in each spoke VPC,'), { color: T.ok, anchor: 'start' }),
    text(16, 486, t('TGW 와 NAT 를 모두 우회한다', 'bypassing both the TGW and NAT'), { color: T.ok, anchor: 'start' }),
  ]);
});

add('sap-c02-w14-org-backup-policy', 'sap-c02/week14/day2', (t) =>
  down(
    meta(t, 'Organizations Backup Policy 상속과 백업 복사 경로', 'Backup Policy inheritance and the backup copy path',
      '관리 계정이 Backup Policy 를 OU 에 부착하면 각 계정이 Backup Plan 을 상속하고, 백업은 격리된 백업 계정과 DR 리전 볼트로 복사된다.',
      'The management account attaches a Backup Policy to an OU, each account inherits the backup plan, and backups are copied to an isolated backup account and a DR Region vault.'),
    [
      { t: t('관리 계정 / 위임 관리자', 'Management / delegated admin account'), l: [t('Backup Policy 정의', 'defines the Backup Policy')], c: T.violet, edge: t('OU 에 부착', 'attach to OU') },
      { t: 'OU: Production', l: [t('하위 모든 계정이 상속', 'inherited by every account below')], c: T.warn, edge: t('자동 상속', 'inherited') },
      { t: t('App 계정 1 … N', 'App accounts 1 … N'), l: ['Backup Plan · EBS · RDS · DynamoDB'], edge: 'Cross-Account Copy' },
      { t: t('백업 계정 (격리)', 'Backup account (isolated)'), l: [t('볼트', 'vault')], edge: 'Cross-Region Copy' },
      { t: t('DR 리전 볼트', 'DR Region vault'), l: ['Compliance Lock'], c: T.ok },
    ],
  ));

// ───────── soa-c02 ─────────

add('soa-c02-w2-metric-stream', 'soa-c02/week2/day1', (t) =>
  lanes(
    meta(t, 'Metric Stream 의 push 와 GetMetricData 폴링', 'Metric Stream push versus GetMetricData polling',
      'Metric Stream 은 메트릭을 Firehose 로 밀어 S3 나 외부 도구에 전달하고, 폴링 방식은 외부 도구가 GetMetricData 로 반복해서 당겨 온다.',
      'Metric Stream pushes metrics into Firehose for S3 or external tools; polling has the external tool pull repeatedly with GetMetricData.'),
    [
      { label: 'Metric Stream (push)', color: T.ok, nodes: [
        ['CloudWatch', [t('메트릭', 'metrics')]],
        ['Metric Stream', ['OpenTelemetry', t('또는 JSON', 'or JSON')]],
        ['Data Firehose', []],
        [t('대상', 'Destination'), [t('S3 (Athena 분석)', 'S3 (Athena)'), 'Datadog', 'New Relic / Splunk'], 1.2],
      ], note: t('거의 실시간 전달', 'Near-real-time delivery') },
      { label: t('GetMetricData 폴링 (pull)', 'GetMetricData polling (pull)'), color: T.warn, nodes: [
        [t('외부 도구', 'External tool'), [t('매분 호출', 'calls every minute')]],
        ['GetMetricData', [t('API 호출', 'API calls')]],
        ['CloudWatch', [t('메트릭 응답', 'returns metrics')]],
      ], note: t('모든 메트릭을 폴링하면 API 비용과 지연이 커짐', 'Polling every metric drives up API cost and latency') },
    ],
  ));

add('soa-c02-w3-composite-alarm', 'soa-c02/week3/day1', (t) => {
  const m = meta(t, 'Composite Alarm 이 알림을 하나로 줄이는 구조', 'How a composite alarm collapses notifications into one',
    '액션이 없는 자식 알람들의 상태를 Boolean 식으로 조합하고 점검 창 알람은 NOT 으로 제외해, Composite Alarm 만 SNS 알림 한 건을 보낸다.',
    'States of child alarms that have no actions are combined by a Boolean rule, a maintenance window is excluded with NOT, and only the composite alarm sends one SNS notification.');
  return canvas(330, m, [
    frame(14, 14, 230, 250, t('자식 알람 (액션 없음)', 'Child alarms (no actions)')),
    box(30, 48, 198, 46, 'EC2-CPU-High', [], T.violet),
    box(30, 104, 198, 46, 'ALB-5xx-High', [], T.violet),
    box(30, 194, 198, 56, 'maintenance-window', [t('점검 중 ALARM', 'ALARM during work')], T.warn),
    arrow([[230, 71], [262, 71], [262, 138], [283, 138]]), arrow([[230, 127], [262, 127], [262, 138], [283, 138]]),
    arrow([[230, 222], [262, 222], [262, 168], [283, 168]], { color: T.warn }),
    box(286, 108, 232, 90, 'Composite Alarm', ['(ALARM(EC2) OR ALARM(ALB))', 'AND NOT ALARM(maintenance)']),
    arrow([[520, 153], [556, 153]], { color: T.ok }),
    box(559, 118, 147, 70, t('SNS 알림 1건', 'One SNS notice'), ['PagerDuty'], T.ok),
    text(360, 294, t('알람 이름은 식에서 줄여 표기. 연산자: AND · OR · NOT', 'Alarm names are shortened in the rule. Operators: AND, OR, NOT')),
    text(360, 314, t('Actions Suppressor 를 쓰면 억제 알람이 ALARM 인 동안 Composite 액션을 억제', 'An Actions Suppressor mutes the composite action while it is in ALARM')),
  ]);
});

add('soa-c02-w4-eventbridge-rule-troubleshooting', 'soa-c02/week4/day1', (t) =>
  down(
    meta(t, 'EventBridge Rule 이 동작하지 않을 때 단계별 확인', 'Checking an EventBridge rule stage by stage',
      '패턴 매칭, 타겟 호출, 재시도, DLQ 순서로 어느 단계에서 멈췄는지 AWS/Events 메트릭으로 확인한다.',
      'Find where delivery stopped, across pattern matching, target invocation, retries and the DLQ, using AWS/Events metrics.'),
    [
      { t: t('이벤트 도착', 'Event arrives'), c: T.violet },
      { t: t('Rule 패턴 매칭', 'Rule pattern match'), l: [t('Trail · 리전 · 필드명 정확 일치', 'trail, Region, exact field names')], side: ['MatchedEvents', t('없으면 패턴 점검', 'none: check pattern')] },
      { t: t('타겟 호출', 'Invoke target'), l: [t('권한·타겟 존재 여부', 'permissions, target exists')], side: ['TriggeredRules', 'FailedInvocations'] },
      { t: t('재시도 (지수 백오프)', 'Retry (exponential backoff)'), l: [t('기본 24시간, 최대 185번', 'default 24 hours, up to 185 times')], side: ['ThrottledRules', t('타겟 용량 점검', 'check capacity')], edge: t('그래도 실패', 'still failing') },
      { t: t('DLQ (표준 SQS) 또는 폐기', 'DLQ (standard SQS) or dropped'), l: [t('DLQ 가 없으면 이벤트를 버림', 'without a DLQ the event is lost')], side: ['InvocationsSentToDlq'], c: T.danger },
    ],
    { bw: 330, x: 160, foot: [t('권한 부족·삭제된 타겟은 재시도 없이 곧바로 DLQ 로', 'Missing permission or deleted target goes straight to the DLQ')] },
  ));

add('soa-c02-w4-config-auto-remediation-failures', 'soa-c02/week4/day5', (t) =>
  down(
    meta(t, 'Config Auto Remediation 흐름과 실패 세 지점', 'Config auto remediation and its three failure points',
      'Config Rule 이 NON_COMPLIANT 를 감지하면 SSM Automation 이 AssumeRole 로 리소스를 고친다. 파라미터 매핑, 역할 권한, 삭제된 리소스에서 실패한다.',
      'When a Config rule reports NON_COMPLIANT, SSM Automation assumes a role and fixes the resource. It fails on parameter mapping, role permissions or a deleted resource.'),
    [
      { t: 'Config Rule: NON_COMPLIANT', c: T.violet },
      { t: 'Auto Remediation', l: [t('리소스 정보를 Runbook 입력으로 전달', 'passes the resource to runbook inputs')], side: [t('실패 ② 파라미터', 'Fail ②: parameter'), t('매핑 오류', 'mapping error')], sideColor: T.danger },
      { t: 'SSM Automation Runbook', l: [t('AutomationAssumeRole 로 실행', 'runs as AutomationAssumeRole')], side: [t('실패 ① 역할 권한', 'Fail ①: role lacks'), t('부족 (AccessDenied)', 'permission (denied)')], sideColor: T.danger },
      { t: t('리소스 수정', 'Fix the resource'), side: [t('실패 ③ 리소스가', 'Fail ③: resource'), t('이미 삭제됨', 'already deleted')], sideColor: T.danger, c: T.ok },
    ],
    { bw: 360, x: 120 },
  ));

add('soa-c02-w5-maintenance-window-cutoff', 'soa-c02/week5/day2', (t) => {
  const m = meta(t, 'Maintenance Window 의 대상, 작업 순서, Cutoff', 'Maintenance window targets, task order and cutoff',
    '4시간 창에서 Cutoff 1시간이면 처음 3시간 동안만 새 작업이 시작되고, 이미 시작한 작업은 계속 실행된다. 작업은 우선순위 1부터 실행된다.',
    'In a 4-hour window with a 1-hour cutoff, new tasks start only in the first 3 hours while running tasks continue. Tasks run from priority 1.');
  const tasks = ['1. Snapshot', '2. ELB deregister', '3. Patch', '4. Health check', '5. ELB register'];
  return canvas(380, m, [
    frame(14, 14, 692, 250, 'Maintenance Window: cron(0 2 ? * SUN *), Duration 4, Cutoff 1'),
    box(30, 50, 660, 42, t('Targets: tag:PatchGroup=prod-web', 'Targets: tag:PatchGroup=prod-web'), [], T.violet),
    text(360, 122, t('Tasks (우선순위 순)', 'Tasks (in priority order)'), { cls: 't' }),
    ...tasks.map((s, i) => box(30 + i * 134, 136, 124, 46, '', [s])),
    `<rect x="30" y="200" width="495" height="44" rx="5" fill="${T.ok}" fill-opacity=".12" stroke="${T.ok}"/>`,
    `<rect x="525" y="200" width="165" height="44" rx="5" fill="${T.warn}" fill-opacity=".12" stroke="${T.warn}"/>`,
    text(277, 227, t('새 작업 시작 가능 (3시간)', 'New tasks may start (3 hours)'), { cls: 't', color: T.ok }),
    text(607, 227, t('Cutoff: 시작 불가', 'Cutoff: no starts'), { cls: 't', color: T.warn }),
    ...[0, 1, 2, 3, 4].map((h) => text(Math.min(Math.max(30 + h * 165, 48), 672), 290, `0${2 + h}:00`)),
    arrow([[195, 314], [704, 314]], { color: T.accent }),
    text(360, 344, t('03:00 에 이미 시작한 작업은 창 끝을 넘겨도 계속 실행', 'A task already started at 03:00 keeps running past the window end')),
    text(360, 366, t('Cutoff 는 진행 중인 작업을 중단하지 않는다', 'The cutoff does not stop running work')),
  ]);
});

add('soa-c02-w8-edge-to-container-logs', 'soa-c02/week8/day2', (t) => {
  const m = meta(t, '요청 경로의 계층별 로그와 저장 대상', 'Logs and destinations along the request path',
    'Viewer 요청이 CloudFront, WAF, ALB, 컨테이너를 지나며 계층마다 다른 로그를 남기고 S3, CloudWatch Logs, Firehose, Kinesis 로 보낸다.',
    'A viewer request passes CloudFront, WAF, ALB and containers, each producing its own logs for S3, CloudWatch Logs, Firehose or Kinesis.');
  const cols = [
    ['CloudFront', ['standard log', 'CWL · Firehose · S3', '', 'real-time log', 'Kinesis Data', 'Streams']],
    ['AWS WAF', ['WAF log', 'CWL (aws-waf-logs-)', 'S3 · Firehose', '', '', '']],
    ['ALB', ['access log', 'connection log', 'S3', t('(새 방식: CWL,', '(newer: CWL,'), t('Firehose, S3)', 'Firehose, S3)'), '']],
    [t('컨테이너', 'Containers'), ['stdout', 'ECS: awslogs', '→ CWL', 'FireLens', 'EKS: Fluent Bit', '']],
  ];
  return canvas(300, m, [
    text(360, 26, t('Viewer 요청 →', 'Viewer request →'), { cls: 'h', color: T.violet }),
    ...cols.flatMap(([name, lines], i) => {
      const x = 14 + i * 178;
      return [
        box(x, 40, 158, 44, name, []),
        i < 3 ? arrow([[x + 160, 62], [x + 176, 62]]) : '',
        arrow([[x + 79, 86], [x + 79, 108]], { dashed: true }),
        box(x, 111, 158, 140, '', lines, T.warn),
      ];
    }),
    text(360, 280, t('대부분의 로깅은 켜기 전까지 꺼져 있다 · CWL = CloudWatch Logs', 'Most logging is off until you enable it. CWL = CloudWatch Logs')),
  ]);
});

add('soa-c02-w9-cross-account-secret-gates', 'soa-c02/week9/day2', (t) => {
  const m = meta(t, '교차 계정 시크릿 읽기에 필요한 세 정책', 'Three policies required to read a secret across accounts',
    '외부 계정 역할은 자기 계정의 IAM 정책, 시크릿의 Resource Policy, 고객 관리형 KMS 키의 Key Policy 가 모두 허용해야 시크릿 값을 읽는다.',
    "A role in another account reads the secret only if its IAM policy, the secret's resource policy and the customer managed KMS key policy all allow it.");
  return canvas(270, m, [
    box(14, 70, 94, 90, t('외부 계정', 'Account B'), [t('IAM 역할', 'IAM role')], T.violet),
    box(130, 70, 136, 90, '① IAM Policy', [t('그 계정 안에서', 'in that account:'), t('읽기 권한', 'may it read?')], T.warn),
    box(288, 70, 136, 90, '② Resource Policy', [t('시크릿이 그', 'secret admits'), t('계정을 허용', 'that account?')], T.warn),
    box(446, 70, 136, 90, '③ Key Policy', [t('KMS 키로', 'may it use'), 'kms:Decrypt'], T.warn),
    box(604, 70, 102, 90, t('시크릿 값', 'Secret value'), [], T.ok),
    ...[110, 268, 426, 584].map((x) => arrow([[x, 115], [x + 18, 115]])),
    arrow([[198, 162], [198, 194]], { color: T.danger }), arrow([[356, 162], [356, 194]], { color: T.danger }), arrow([[514, 162], [514, 194]], { color: T.danger }),
    text(356, 214, t('하나라도 없으면 거부 (AccessDenied)', 'If any one is missing: AccessDenied'), { cls: 't', color: T.danger }),
    text(360, 248, t('aws/secretsmanager 관리형 키는 Key Policy 를 못 고치므로 고객 관리형 키 필요', 'The aws/secretsmanager key policy cannot be edited: use a customer managed key')),
  ]);
});

add('soa-c02-w9-network-protection-layers', 'soa-c02/week9/day4', (t) => {
  const m = meta(t, '네트워크 보호 서비스가 막는 지점', 'Where each network protection service blocks',
    '들어오는 트래픽은 Shield 와 CloudFront 또는 ALB 의 WAF, 라우팅으로 지나게 한 Network Firewall 엔드포인트를 거치고, 나가는 DNS 질의는 DNS Firewall 이 거른다.',
    'Inbound traffic meets Shield, WAF on CloudFront or ALB, then a Network Firewall endpoint it is routed through; outbound DNS queries are filtered by DNS Firewall.');
  return canvas(380, m, [
    text(16, 26, t('들어오는 트래픽', 'Inbound traffic'), { cls: 'h', color: T.accent, anchor: 'start' }),
    box(14, 40, 96, 96, t('인터넷', 'Internet'), [], T.violet),
    box(136, 40, 130, 96, 'Shield', ['DDoS', t('트래픽 양·패턴', 'volume, pattern')], T.warn),
    box(292, 40, 130, 96, 'WAF', ['CloudFront / ALB', t('HTTP 내용 검사', 'inspects HTTP'), 'SQLi · XSS'], T.warn),
    box(448, 40, 130, 96, 'Network Firewall', [t('방화벽 엔드포인트', 'firewall endpoint'), t('상태 저장·IPS', 'stateful, IPS')], T.warn),
    box(604, 40, 102, 96, t('워크로드', 'Workload'), ['VPC'], T.ok),
    ...[112, 268, 424, 580].map((x) => arrow([[x, 88], [x + 22, 88]])),
    text(513, 162, t('라우팅 테이블을 바꿔야 검사됨', 'Inspects only if routes send traffic'), { color: T.danger }),
    text(16, 222, t('나가는 DNS 질의', 'Outbound DNS queries'), { cls: 'h', color: T.violet, anchor: 'start' }),
    box(14, 238, 170, 70, t('VPC 워크로드', 'VPC workload'), [], T.ok),
    box(260, 238, 210, 70, 'Route 53 Resolver', ['DNS Firewall', t('도메인 이름만 검사', 'domain names only')], T.warn),
    box(546, 238, 160, 70, t('도메인 조회', 'Name resolution'), ['Allow / Block / Alert'], T.violet),
    arrow([[186, 273], [257, 273]]), arrow([[472, 273], [543, 273]]),
    text(360, 338, t('IP 주소로 직접 붙는 연결에는 DNS Firewall 이 영향 없음', 'DNS Firewall does not affect connections made straight to an IP address')),
    text(360, 362, t('Firewall Manager 로 조직 전체에 정책을 중앙 적용', 'Firewall Manager applies these policies across the organization')),
  ]);
});

add('soa-c02-w10-aurora-global-database', 'soa-c02/week10/day3', (t) => {
  const m = meta(t, 'Aurora Global Database 의 스토리지 계층 복제', 'Aurora Global Database storage-level replication',
    'Primary 리전의 Writer 가 클러스터 볼륨에 쓰고, 스토리지 계층에서 Secondary 리전 볼륨으로 비동기 복제된다. 리전 장애 시 Secondary 를 promote 한다.',
    'The writer in the primary Region writes to the cluster volume, which replicates asynchronously at the storage layer to the secondary Region. In a Region outage you promote the secondary.');
  return canvas(340, m, [
    frame(14, 14, 250, 240, t('Primary 리전', 'Primary Region')),
    frame(456, 14, 250, 240, t('Secondary 리전', 'Secondary Region')),
    box(40, 52, 198, 60, 'Writer', [t('읽기·쓰기', 'reads and writes')]),
    box(40, 162, 198, 64, t('클러스터 볼륨', 'Cluster volume'), [t('스토리지 계층', 'storage layer')], T.violet),
    box(482, 52, 198, 60, t('리더', 'Readers'), [t('읽기 전용', 'read only')], T.ok),
    box(482, 162, 198, 64, t('클러스터 볼륨', 'Cluster volume'), [t('복제본', 'replica')], T.violet),
    arrow([[139, 114], [139, 159]]), arrow([[581, 160], [581, 115]]),
    arrow([[241, 194], [479, 194]], { color: T.accent }),
    text(360, 160, t('비동기 스토리지 복제', 'Async storage replication'), { cls: 't', color: T.accent }),
    text(360, 218, t('전용 복제 인프라, RPO 수 초', 'dedicated infra, RPO seconds')),
    text(360, 286, t('Primary 리전 장애 → Secondary 를 promote 해 새 Primary 로 (RTO 수 분)', 'Primary Region fails → promote the secondary to primary (RTO minutes)'), { color: T.warn }),
    text(360, 312, t('Secondary 리전은 최대 10개', 'Up to 10 secondary Regions')),
  ]);
});

add('soa-c02-w11-elasticache-lazy-vs-write-through', 'soa-c02/week11/day4', (t) =>
  two(
    meta(t, 'lazy loading 과 write-through 캐시 전략', 'Lazy loading versus write-through caching',
      'lazy loading 은 읽을 때 캐시가 없으면 DB 에서 읽어 채우고, write-through 는 쓸 때마다 캐시도 갱신한다.',
      'Lazy loading fills the cache from the database on a miss; write-through updates the cache on every write.'),
    [
      { label: 'Lazy loading (cache-aside)', color: T.accent, steps: [
        [t('① 앱이 캐시를 먼저 읽음', '① App reads the cache first'), []],
        [t('② miss 면 DB 에서 읽음', '② On a miss, read the DB'), []],
        [t('③ 읽은 값을 캐시에 채움', '③ Fill the cache with it'), [t('TTL 설정', 'set a TTL')]],
      ] },
      { label: 'Write-through', color: T.violet, steps: [
        [t('① 앱이 데이터를 씀', '① App writes data'), []],
        [t('② DB 에 저장', '② Store it in the DB'), []],
        [t('③ 캐시도 함께 갱신', '③ Update the cache too'), []],
      ] },
    ],
    { foot: [t('lazy: 낡은 데이터 가능 · write-through: 쓰기 비용, 안 읽는 데이터도 메모리 차지', 'Lazy: data can be stale. Write-through: costlier writes, unread data uses memory')] },
  ));

add('soa-c02-w12-cloudfront-vs-global-accelerator', 'soa-c02/week12/day1', (t) =>
  lanes(
    meta(t, 'CloudFront 와 Global Accelerator 비교', 'CloudFront versus Global Accelerator',
      'CloudFront 는 엣지 캐시에서 응답하고 miss 만 오리진으로 보내며, Global Accelerator 는 캐시 없이 고정 애니캐스트 IP 로 받아 AWS 네트워크를 통해 정상 엔드포인트로 보낸다.',
      'CloudFront answers from the edge cache and sends only misses to the origin; Global Accelerator caches nothing, accepting traffic on static anycast IPs and carrying it over the AWS network to healthy endpoints.'),
    [
      { label: t('CloudFront: HTTP 콘텐츠 캐시', 'CloudFront: caches HTTP content'), color: T.accent, nodes: [
        ['Viewer', []],
        [t('엣지 캐시', 'Edge cache'), [t('hit 는 바로 응답', 'hits answered here')]],
        [t('오리진', 'Origin'), [t('miss 만 도달', 'misses only')]],
      ] },
      { label: t('Global Accelerator: 캐시 없음 (TCP·UDP)', 'Global Accelerator: no cache (TCP, UDP)'), color: T.violet, nodes: [
        [t('클라이언트', 'Client'), []],
        [t('가까운 엣지', 'Nearby edge'), [t('고정 애니캐스트', 'static anycast'), t('IPv4 2개', 'IPv4 x 2')]],
        [t('AWS 네트워크', 'AWS network'), []],
        [t('리전별 엔드포인트', 'Regional endpoints'), ['ALB · NLB', 'EC2 · EIP'], 1.3],
      ], note: t('상태 확인으로 새 연결을 정상 엔드포인트로 이동', 'Health checks move new connections to healthy endpoints') },
    ],
  ));

// ───────── ccar ─────────

add('ccar-f-w2-programmatic-tool-calling', 'ccar-f/week2/day2', (t) =>
  two(
    meta(t, '기본 도구 호출과 프로그램식 도구 호출', 'Basic versus programmatic tool calling',
      '기본 방식은 호출마다 모델과 왕복하며 결과가 컨텍스트에 쌓이고, 프로그램식은 모델이 쓴 코드가 실행 환경에서 도구를 여러 번 호출해 최종 결과만 돌려준다.',
      'Basic tool use makes a round trip per call and piles results into context; programmatic calling lets model-written code call tools many times in an execution environment and return only the final result.'),
    [
      { label: t('기본: 왕복 N번', 'Basic: N round trips'), color: T.violet, steps: [
        [t('모델: 도구 호출 하나 요청', 'Model: request one tool call'), []],
        [t('앱: 도구 실행', 'App: run the tool'), []],
        [t('결과가 컨텍스트에 추가', 'Result is added to context'), [t('모델이 다음 판단, 위를 N번 반복', 'model decides next; repeat N times')]],
        [t('최종 답', 'Final answer'), [t('중간 결과가 매번 쌓여 있음', 'every intermediate result has piled up')]],
      ] },
      { label: t('프로그램식: 코드 실행 1회', 'Programmatic: one code run'), color: T.accent, steps: [
        [t('모델: 반복문이 담긴 코드 작성', 'Model: write code with a loop'), []],
        [t('실행 환경에 코드 전달', 'Send it to the execution environment'), []],
        [t('코드가 도구를 N번 호출', 'Code calls tools N times'), [t('중간 결과는 실행 환경에서 처리', 'intermediate results handled there')]],
        [t('최종 결과만 반환', 'Only the final result returns'), [t('컨텍스트에는 최종 결과만', 'context holds just the result')]],
      ] },
    ],
  ));

add('ccar-p-w2-four-integration-patterns', 'ccar-p/week2/day1', (t) => {
  const row = (label, color, nodes, note) => ({ label, color, nodes, note });
  return lanes(
    meta(t, 'LLM 통합 네 가지 패턴의 호출 경로', 'Call paths of four LLM integration patterns',
      '동기 호출, 비동기 큐, 배치, 이벤트 기반이 호출자에서 LLM 을 거쳐 결과를 전달하는 경로와 실패 처리를 비교한다.',
      'Compares how synchronous, queued, batch and event-driven integrations reach the LLM, deliver results and handle failures.'),
    [
      row(t('동기 호출', 'Synchronous'), T.accent, [[t('사용자 요청', 'User request'), []], ['LLM', []], [t('응답까지 대기', 'Waits for reply'), []]], t('타임아웃·재시도를 호출 경로에서 처리', 'Timeouts and retries handled in the call path')),
      row(t('비동기 큐', 'Async queue'), T.violet, [[t('사용자 요청', 'User request'), [t('"접수됨"', '"accepted"')]], [t('큐', 'Queue'), []], ['LLM', []], [t('별도 결과 통지', 'Notify later'), []]], t('큐가 재시도·순서를 관리', 'The queue manages retries and order')),
      row(t('배치', 'Batch'), T.warn, [[t('대량 작업', 'Bulk work'), []], [t('배치', 'Batch'), []], ['LLM', []], [t('나중에 한꺼번에', 'All results later'), []]], t('건별 실패를 전체 작업과 분리', 'Per-item failures are kept apart from the job')),
      row(t('이벤트 기반', 'Event-driven'), T.ok, [[t('주문 생성 등', 'e.g. order placed'), []], [t('이벤트 버스', 'Event bus'), []], ['LLM', []], [t('결과 처리', 'Result used'), [t('사용자 대기 없음', 'nobody waits')]]], t('이벤트 재전달·중복 수신에 대비', 'Be ready for redelivery and duplicates')),
    ],
    { nodeH: 46 },
  );
});

// ───────── k8s ─────────

add('cka-w3-metrics-pipeline', 'cka/week3/day2', (t) =>
  down(
    meta(t, '리소스 메트릭 파이프라인', 'The resource metrics pipeline',
      'kubelet 에 내장된 cAdvisor 의 값이 kubelet, metrics-server, API 서버의 metrics.k8s.io 를 거쳐 HPA 와 kubectl top 에 전달된다.',
      'Values from cAdvisor inside the kubelet flow through kubelet, metrics-server and the metrics.k8s.io API to the HPA and kubectl top.'),
    [
      { t: 'cAdvisor', l: [t('kubelet 내장', 'built into the kubelet')], c: T.violet },
      { t: 'kubelet', c: T.violet },
      { t: 'metrics-server', l: [t('애드온: kubeadm 기본 클러스터에는 없음', 'add-on: absent from a fresh kubeadm cluster')], c: T.warn },
      { t: 'API server', l: ['metrics.k8s.io'] },
      { t: 'HPA · kubectl top', l: [t('현재 사용량만 (이력·알림 아님)', 'current usage only, no history or alerting')], c: T.ok },
    ],
  ));

add('cka-w1-ha-etcd-topologies', 'cka/week1/day4', (t) => {
  const m = meta(t, 'HA 컨트롤 플레인: 스택형과 외부 etcd', 'HA control plane: stacked versus external etcd',
    '두 구성 모두 로드 밸런서 뒤에 컨트롤 플레인 3대를 둔다. 스택형은 etcd 가 같은 노드에 있고, 외부형은 별도 etcd 호스트 3대를 쓴다.',
    'Both put three control plane nodes behind a load balancer. Stacked keeps etcd on the same nodes; external uses three separate etcd hosts.');
  const parts = [];
  [0, 1].forEach((j) => {
    const x = j ? 372 : 14;
    const c = j ? T.violet : T.accent;
    parts.push(
      text(x + 167, 26, j ? t('외부 etcd: 호스트 3 + 3', 'External etcd: 3 + 3 hosts') : t('스택형 (kubeadm 기본): 호스트 3', 'Stacked (kubeadm default): 3 hosts'), { cls: 'h', color: c }),
      box(x + 72, 40, 190, 46, t('TCP 로드 밸런서', 'TCP load balancer'), ['6443'], T.warn),
      arrow([[x + 167, 88], [x + 167, 108]], { head: false }),
      arrow([[x + 52, 108], [x + 282, 108]], { head: false }),
    );
    [0, 1, 2].forEach((i) => {
      const bx = x + i * 115;
      parts.push(arrow([[bx + 52, 108], [bx + 52, 128]]));
      if (!j) {
        parts.push(box(bx, 131, 104, 110, `CP ${i + 1}`, ['API server', '+', t('etcd 멤버', 'etcd member')], c));
      } else {
        parts.push(box(bx, 131, 104, 60, `CP ${i + 1}`, ['API server'], c), box(bx, 236, 104, 60, `etcd ${i + 1}`, [t('별도 호스트', 'own host')], T.ok));
      }
    });
    if (j) {
      // 특정 API 서버와 etcd 가 1:1 로 묶인 것처럼 보이지 않게 한 줄기로 잇는다
      [0, 1, 2].forEach((i) => {
        const cx = x + 52 + i * 115;
        parts.push(arrow([[cx, 193], [cx, 213]], { head: false, color: T.ok }), arrow([[cx, 213], [cx, 233]], { color: T.ok }));
      });
      parts.push(arrow([[x + 52, 213], [x + 282, 213]], { head: false, color: T.ok }));
    }
  });
  parts.push(
    text(181, 330, t('노드 1대를 잃으면 API 서버와', 'Losing a node loses both an API')),
    text(181, 348, t('etcd 멤버를 함께 잃음', 'server and an etcd member')),
    text(539, 330, t('장애가 분리되지만', 'Failures are isolated, but')),
    text(539, 348, t('호스트가 두 배', 'twice as many hosts')),
    text(360, 382, t('etcd 는 과반이 필요: 멤버 3개면 1개, 5개면 2개 장애를 견딤', 'etcd needs quorum: 3 members survive 1 failure, 5 survive 2'), { color: T.warn }),
  );
  return canvas(398, m, parts);
});

add('cka-w4-ingress-routing', 'cka/week4/day4', (t) => {
  const m = meta(t, 'Ingress 의 TLS 종료와 경로 라우팅', 'Ingress TLS termination and path routing',
    '클라이언트의 HTTPS 요청을 Ingress 컨트롤러가 shop-tls Secret 으로 종료하고, 호스트와 경로 규칙에 따라 api 또는 web Service 의 Pod 로 보낸다.',
    'The Ingress controller terminates HTTPS with the shop-tls Secret and routes by host and path to the Pods of the api or web Service.');
  return canvas(330, m, [
    box(14, 110, 120, 70, t('클라이언트', 'Client'), ['HTTPS'], T.violet),
    arrow([[136, 145], [176, 145]]),
    box(179, 100, 170, 90, t('Ingress 컨트롤러', 'Ingress controller'), [t('TLS 종료', 'terminates TLS'), 'shop.example.com']),
    box(194, 24, 140, 46, 'Secret: shop-tls', [], T.warn),
    arrow([[264, 72], [264, 97]], { color: T.warn, dashed: true }),
    box(194, 224, 140, 56, 'Ingress: shop', [t('규칙 (명세)', 'rules (spec)')], T.warn),
    arrow([[264, 222], [264, 193]], { color: T.warn, dashed: true }),
    arrow([[351, 130], [389, 130], [389, 73], [434, 73]]), arrow([[351, 160], [389, 160], [389, 217], [434, 217]]),
    text(394, 106, '/api', { anchor: 'start' }), text(394, 196, '/', { anchor: 'start' }),
    box(437, 46, 110, 56, 'Service api', ['port 80']),
    box(437, 190, 110, 56, 'Service web', ['port 80']),
    arrow([[549, 74], [595, 74]]), arrow([[549, 218], [595, 218]]),
    box(598, 46, 108, 56, 'Pods', ['api'], T.ok),
    box(598, 190, 108, 56, 'Pods', ['web'], T.ok),
    text(360, 314, t('컨트롤러가 없으면 Ingress 객체는 아무 일도 하지 않는다', 'Without a controller the Ingress object does nothing')),
  ]);
});

add('cka-w5-streaming-sidecar-logging', 'cka/week5/day3', (t) => {
  const m = meta(t, '파일 로그를 stdout 으로 내보내는 스트리밍 사이드카', 'A streaming sidecar that turns a log file into stdout',
    '같은 Pod 의 app 컨테이너가 emptyDir 의 /var/log/app.log 에 쓰고, 네이티브 사이드카 tail 컨테이너가 읽어 stdout 으로 내보내 kubectl logs 로 볼 수 있다.',
    'The app container writes to /var/log/app.log on an emptyDir; the native sidecar tails it to stdout, where kubectl logs can read it.');
  return canvas(320, m, [
    frame(14, 14, 520, 250, 'Pod: counter'),
    box(34, 60, 160, 70, t('app 컨테이너', 'app container'), [t('파일에만 기록', 'writes only to file')], T.violet),
    box(354, 60, 160, 70, t('tail 컨테이너', 'tail container'), [t('네이티브 사이드카', 'native sidecar'), 'tail -F']),
    box(174, 176, 200, 70, 'emptyDir: logs', ['/var/log/app.log'], T.warn),
    arrow([[114, 132], [114, 211], [171, 211]]),
    arrow([[376, 211], [434, 211], [434, 133]]),
    text(108, 164, t('쓰기', 'write'), { anchor: 'end' }), text(442, 176, t('읽기', 'read'), { anchor: 'start' }),
    arrow([[516, 95], [566, 95]], { color: T.ok }),
    text(560, 72, 'stdout', { color: T.ok }),
    box(569, 60, 137, 70, 'kubectl logs', ['-c tail'], T.ok),
    text(360, 296, t('사이드카는 init 컨테이너에 restartPolicy: Always 를 지정해 만든다', 'The sidecar is an init container with restartPolicy: Always')),
  ]);
});

add('ckad-w1-container-sharing', 'ckad/week1/day3', (t) => {
  const m = meta(t, 'Pod 안 컨테이너가 데이터와 설정을 공유하는 방법', 'How containers in a Pod share data and configuration',
    '앱 컨테이너와 도우미 컨테이너는 emptyDir 로 파일을, localhost 로 HTTP 를, 같은 ConfigMap 마운트로 설정을 공유한다.',
    'The app and helper containers share files through emptyDir, HTTP over localhost and configuration by mounting the same ConfigMap.');
  return canvas(350, m, [
    frame(14, 14, 692, 290, 'Pod'),
    box(34, 100, 170, 100, t('앱 컨테이너', 'App container'), []),
    box(516, 100, 170, 100, t('도우미 컨테이너', 'Helper container'), [], T.violet),
    box(264, 42, 192, 62, 'localhost:PORT', [t('상대의 HTTP 읽기', "read the other's HTTP")], T.ok),
    box(264, 122, 192, 62, 'emptyDir', [t('파일 전달', 'pass files')], T.warn),
    box(264, 202, 192, 62, 'ConfigMap', [t('같은 설정을 마운트', 'mounted by both')], T.accent),
    ...[[73, 120], [153, 150], [233, 180]].flatMap(([y, by]) => [
      arrow([[206, by], [232, by], [232, y], [261, y]], { both: true }),
      arrow([[514, by], [488, by], [488, y], [459, y]], { both: true }),
    ]),
    text(360, 290, t('프로세스까지 보려면 shareProcessNamespace: true', 'To see processes too: shareProcessNamespace: true')),
    text(360, 332, t('읽기만 하는 도우미는 volumeMounts.readOnly: true', 'A read-only helper uses volumeMounts.readOnly: true')),
  ]);
});

add('cks-w3-cilium-vs-istio-encryption', 'cks/week3/day1', (t) => {
  const m = meta(t, 'Cilium 투명 암호화와 Istio 사이드카 mTLS 의 암호화 구간', 'What Cilium encryption and Istio sidecar mTLS each encrypt',
    'Cilium 은 노드 사이의 Pod 트래픽을 암호화하고 같은 노드 안은 암호화하지 않는다. Istio 사이드카는 각 Pod 의 Envoy 사이를 mTLS 로 암호화한다.',
    'Cilium encrypts Pod traffic between nodes but not within a node. Istio sidecar mode uses mTLS between the Envoy proxies of each Pod.');
  return canvas(420, m, [
    text(16, 26, 'Cilium (WireGuard / IPsec)', { cls: 'h', color: T.accent, anchor: 'start' }),
    frame(14, 38, 250, 150, 'Node 1'),
    frame(456, 38, 250, 150, 'Node 2'),
    box(34, 74, 90, 40, 'Pod A', [], T.violet),
    box(154, 74, 90, 40, 'Pod B', [], T.violet),
    arrow([[126, 94], [151, 94]], { both: true, color: T.warn }),
    text(139, 134, t('같은 노드: 평문', 'same node: plaintext'), { color: T.warn }),
    box(476, 74, 90, 40, 'Pod C', [], T.violet),
    arrow([[266, 160], [453, 160]], { color: T.ok, both: true }),
    text(360, 150, t('노드 사이: 암호화', 'between nodes: encrypted'), { cls: 't', color: T.ok }),
    text(360, 180, t('커널에서 처리', 'done in the kernel')),
    text(16, 228, t('Istio 사이드카 mTLS', 'Istio sidecar mTLS'), { cls: 'h', color: T.violet, anchor: 'start' }),
    frame(14, 240, 250, 120, 'Pod A'),
    frame(456, 240, 250, 120, 'Pod C'),
    box(30, 282, 90, 50, t('앱', 'App'), [], T.violet),
    box(160, 282, 90, 50, 'Envoy', [], T.warn),
    box(470, 282, 90, 50, 'Envoy', [], T.warn),
    box(600, 282, 90, 50, t('앱', 'App'), [], T.violet),
    arrow([[122, 307], [157, 307]]), arrow([[562, 307], [597, 307]]),
    arrow([[252, 307], [467, 307]], { color: T.ok, both: true }),
    text(360, 297, 'mTLS', { cls: 't', color: T.ok }),
    text(360, 328, t('워크로드별 인증서', 'per-workload certificates')),
    text(360, 394, t('Cilium 의 상호 인증 기능은 암호화가 아니다', "Cilium's mutual authentication feature is not encryption")),
  ]);
});

add('cks-w3-imagepolicywebhook-wiring', 'cks/week3/day3', (t) =>
  down(
    meta(t, 'ImagePolicyWebhook 설정 연결 구조', 'How ImagePolicyWebhook is wired up',
      'kube-apiserver 플래그가 AdmissionConfiguration 을 가리키고, 그 안의 kubeconfig 가 인증서와 함께 HTTPS 백엔드를 지정한다. 백엔드는 status.allowed 로 답한다.',
      'A kube-apiserver flag points to the AdmissionConfiguration, whose kubeconfig names the HTTPS backend with certificates. The backend answers with status.allowed.'),
    [
      { t: 'kube-apiserver', l: ['--enable-admission-plugins=…,ImagePolicyWebhook', '--admission-control-config-file=…/admission.yaml'], edge: t('설정 파일', 'config file') },
      { t: 'admission.yaml (AdmissionConfiguration)', l: ['kubeConfigFile · defaultAllow'], edge: 'kubeConfigFile', c: T.warn },
      { t: 'kubeconfig.yaml', l: ['server · ca.crt · client.crt · client.key'], edge: 'HTTPS: ImageReview', c: T.warn },
      { t: t('이미지 검사 백엔드', 'Image checking backend'), l: [t('status.allowed 로 허용/거부 응답', 'replies allow or deny in status.allowed')], c: T.ok },
    ],
    { foot: [
      t('파일들이 있는 /etc/kubernetes/admission 은 hostPath 로', '/etc/kubernetes/admission holds these files and is mounted'),
      t('API 서버 Pod 에 읽기 전용 마운트', 'read-only into the API server Pod with a hostPath'),
    ] },
  ));
