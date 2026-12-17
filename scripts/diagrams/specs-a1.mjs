// 시각 자료 계획(group1) 우선순위 A 그림. KO 와 EN 을 한 정의에서 만든다.
import { util, branch, T } from './render.mjs';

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
  const top = y + (h - (18 + lines.length * 17)) / 2 + 14;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".55"/>` +
    (title ? text(x + w / 2, top, title, { cls: 't', color, max: w - 10 }) : '') +
    lines.map((l, i) => text(x + w / 2, top + 19 + i * 17, l, { max: w - 10 })).join('')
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

add('sap-c02-w2-abac-session-tags', 'sap-c02/week2/day4', (t) =>
  canvas(470, {
    title: t('ABAC: IdP 속성이 세션 태그가 되어 리소스 태그와 비교된다', 'ABAC: IdP attributes become session tags compared with resource tags'),
    desc: t('IdP 사용자 속성이 SAML 로 IDC 에 전달되고, Permission Set 역할을 assume 할 때 세션 태그가 되며, PrincipalTag 와 ResourceTag 의 Project 가 같을 때만 s3:GetObject 가 허용된다.', 'IdP user attributes reach IDC over SAML, become session tags when the Permission Set role is assumed, and s3:GetObject is allowed only when the Project values of PrincipalTag and ResourceTag match.'),
  }, [
    box(130, 18, 460, 66, t('IdP(Okta) 사용자 속성', 'IdP (Okta) user attributes'), ['Department=DataScience, Project=AlphaModel'], T.violet),
    arrow([[360, 84], [360, 118]]), text(372, 106, 'SAML', { anchor: 'start' }),
    box(130, 122, 460, 66, 'IAM Identity Center', [t('Permission Set 의 IAM Role assume 시 세션 태그 부여', 'Session tags added when the Permission Set role is assumed')]),
    arrow([[360, 188], [360, 222]]), text(372, 210, 'aws:PrincipalTag/Project = AlphaModel', { anchor: 'start' }),
    box(80, 226, 560, 84, t('Role 의 IAM 정책 조건', "Condition in the role's IAM policy"), ['aws:ResourceTag/Project == ${aws:PrincipalTag/Project}', t('Action: s3:GetObject · Resource: data-* 버킷', 'Action: s3:GetObject · Resource: data-* buckets')], T.warn),
    arrow([[360, 310], [360, 336], [185, 336], [185, 370]], { color: T.ok }),
    arrow([[360, 310], [360, 336], [535, 336], [535, 370]], { color: T.danger }),
    box(40, 374, 290, 74, t('태그 일치', 'Tags match'), [t('s3:GetObject 허용', 's3:GetObject allowed')], T.ok),
    box(390, 374, 290, 74, t('태그 불일치', 'Tags differ'), [t('허용 문이 적용되지 않아 거부', 'Allow does not apply, so denied')], T.danger),
  ]));

add('sap-c02-w3-tgw-packet-journey', 'sap-c02/week3/day1', (t) => {
  const meta = {
    title: t('TGW 패킷의 왕복: 들어온 첨부의 Association 라우트 테이블을 본다', 'A TGW round trip: the table associated with the ingress attachment decides'),
    desc: t('요청은 Dev VPC 라우트, TGW 의 RT-Workload 조회를 거쳐 Shared 로 가고, 응답은 Shared VPC 라우트, RT-Shared 조회를 거쳐 Dev 로 돌아온다.', 'The request goes through the Dev VPC route and the RT-Workload lookup to Shared; the reply goes through the Shared VPC route and the RT-Shared lookup back to Dev.'),
  };
  const col = [20, 260, 500];
  return canvas(400, meta, [
    text(360, 30, t('요청: ① → ② → ③', 'Request: ① → ② → ③'), { cls: 'h', color: T.accent }),
    box(col[0], 46, 200, 110, 'VPC-Dev 10.1.0.0/16', [t('① EC2 서브넷 라우트', '① EC2 subnet route'), '10.99.0.0/16 → TGW']),
    box(col[1], 46, 200, 110, 'TGW: RT-Workload', [t('Dev 첨부가 Association', 'Dev attachment associated'), t('② 10.99.0.0/16', '② 10.99.0.0/16'), '→ Shared Attachment'], T.warn),
    box(col[2], 46, 200, 110, 'VPC-Shared 10.99.0.0/16', [t('③ 로컬 라우트로', '③ Local route delivers'), t('DNS 서버에 도달', 'to the DNS server')], T.violet),
    arrow([[224, 101], [255, 101]], { color: T.accent }), arrow([[464, 101], [495, 101]], { color: T.accent }),
    arrow([[600, 156], [600, 230]], { color: T.ok, dashed: true }),
    text(360, 200, t('응답: ④ → ⑤ → ⑥', 'Reply: ④ → ⑤ → ⑥'), { cls: 'h', color: T.ok }),
    box(col[2], 234, 200, 110, t('Shared 서브넷 라우트', 'Shared subnet route'), [t('④ 응답 패킷', '④ Reply packet'), '10.1.0.0/16 → TGW'], T.violet),
    box(col[1], 234, 200, 110, 'TGW: RT-Shared', [t('Shared 첨부가 Association', 'Shared attachment associated'), '⑤ 10.1.0.0/16', '→ Dev Attachment'], T.warn),
    box(col[0], 234, 200, 110, 'VPC-Dev', [t('⑥ 응답이 EC2 에 도착', '⑥ Reply reaches the EC2')]),
    arrow([[496, 289], [465, 289]], { color: T.ok }), arrow([[256, 289], [225, 289]], { color: T.ok }),
    text(360, 376, t('라우팅 결정은 패킷이 들어온 첨부의 Association 라우트 테이블이 한다', 'The table associated with the attachment the packet entered on makes the decision')),
  ]);
});

add('sap-c02-w3-centralized-egress', 'sap-c02/week3/day1', (t) =>
  canvas(430, {
    title: t('인터넷 송신 중앙화와 리턴 경로', 'Centralized internet egress and its return path'),
    desc: t('스포크 VPC 의 기본 라우트가 TGW 를 거쳐 Egress VPC 의 NAT Gateway 와 IGW 로 나가고, 응답은 NAT Gateway 서브넷의 스포크 CIDR 라우트를 따라 TGW 로 돌아간다.', 'Spoke default routes go through TGW to the NAT Gateway and IGW in the Egress VPC; replies follow the spoke CIDR routes in the NAT Gateway subnet back to TGW.'),
  }, [
    ...[0, 1, 2].map((i) => box(20, 36 + i * 84, 150, 68, t(`스포크 VPC ${'ABC'[i]}`, `Spoke VPC ${'ABC'[i]}`), ['0.0.0.0/0 → TGW'], T.violet)),
    ...[0, 1, 2].map((i) => arrow([[170, 70 + i * 84], [190, 70 + i * 84], [190, 154], [212, 154]])),
    box(216, 110, 160, 88, 'Transit Gateway', ['RT-Workload:', '0.0.0.0/0 → Egress'], T.warn),
    arrow([[376, 154], [422, 154]], { color: T.accent }),
    frame(406, 36, 182, 304, 'Egress VPC'),
    box(426, 110, 142, 88, t('TGW 첨부', 'TGW attachment'), [t('프라이빗 서브넷', 'private subnet'), '0.0.0.0/0 → NAT']),
    arrow([[497, 198], [497, 232]], { color: T.accent }),
    box(426, 236, 142, 88, 'NAT Gateway', [t('퍼블릭 서브넷', 'public subnet'), '0.0.0.0/0 → IGW']),
    arrow([[568, 280], [604, 280]], { color: T.accent }),
    box(608, 252, 92, 56, 'IGW', [t('→ 인터넷', '→ internet')]),
    arrow([[426, 300], [296, 300], [296, 202]], { color: T.ok, dashed: true }),
    text(286, 324, t('리턴: 스포크 CIDR → TGW', 'Return: spoke CIDRs → TGW'), { color: T.ok }),
    text(360, 374, t('NAT Gateway 서브넷 라우트 테이블에 스포크 CIDR → TGW 가 있어야 응답이 돌아간다', 'The NAT Gateway subnet route table needs spoke CIDR → TGW for replies'), { color: T.ok }),
    text(360, 400, t('TGW 에서도 Egress 첨부의 라우트 테이블이 스포크 CIDR 를 알아야 한다', 'On TGW, the table of the Egress attachment also needs the spoke CIDRs')),
  ]));

add('sap-c02-w3-bgp-dx-vpn-failover', 'sap-c02/week3/day2', (t) =>
  canvas(330, {
    title: t('DX 우선, VPN 페일오버: 방향별 제어', 'DX first, VPN failover: control in each direction'),
    desc: t('AWS 는 같은 접두사면 DX 경로를 VPN 보다 우선하고, 온프레미스는 DX 경로에 높은 Local Preference 를 설정한다. DX 가 끊기면 VPN 이 쓰인다.', 'For the same prefix AWS prefers the DX route over VPN, and on premises sets a higher Local Preference on the DX route. When DX fails, VPN takes over.'),
  }, [
    box(20, 70, 160, 170, t('온프레미스', 'On premises'), [t('BGP 라우터', 'BGP router')], T.violet),
    box(540, 70, 160, 170, 'AWS', ['VGW / TGW'], T.warn),
    arrow([[184, 112], [536, 112]], { color: T.accent, both: true }),
    text(360, 102, t('Direct Connect (평상시)', 'Direct Connect (normal)'), { cls: 't', color: T.accent }),
    arrow([[184, 198], [536, 198]], { color: T.muted, both: false, dashed: true, head: false }),
    text(360, 188, t('Site-to-Site VPN (DX 장애 시)', 'Site-to-Site VPN (when DX fails)'), { cls: 't' }),
    text(360, 134, t('온프레미스: Local Preference 200', 'On premises: Local Preference 200')),
    text(360, 220, t('온프레미스: Local Preference 100', 'On premises: Local Preference 100')),
    text(360, 34, t('온프레미스 → AWS: 라우터의 Local Preference 로 DX 선택', 'On premises → AWS: the router picks DX by Local Preference'), { cls: 'h' }),
    text(360, 276, t('AWS → 온프레미스: 같은 접두사를 양쪽에 광고하면 AWS 가 DX 를 우선', 'AWS → on premises: advertise the same prefix on both and AWS prefers DX'), { cls: 'h' }),
    text(360, 302, t('VPN 으로 더 구체적인 접두사를 광고하면 그 대역은 VPN 으로 간다', 'A more specific prefix advertised over VPN pulls that range onto VPN'), { color: T.warn }),
  ]));

add('sap-c02-w5-field-level-encryption', 'sap-c02/week5/day3', (t) => {
  const xs = [20, 200, 380, 560];
  return canvas(260, {
    title: t('Field-Level Encryption: 필드 하나만 끝까지 암호화', 'Field-Level Encryption: one field stays encrypted to the end'),
    desc: t('CloudFront 엣지가 card_number 를 공개키로 암호화하고, ALB 와 애플리케이션은 암호문을 통과시키며, 개인키를 가진 결제 서비스만 복호화한다.', 'CloudFront encrypts card_number with a public key, the ALB and app pass the ciphertext on, and only the payment service holding the private key decrypts it.'),
  }, [
    box(xs[0], 50, 140, 100, t('브라우저', 'Browser'), [t('폼 POST', 'form POST'), t('card_number 입력', 'card_number')], T.violet),
    box(xs[1], 50, 140, 100, t('CloudFront 엣지', 'CloudFront edge'), [t('공개키(RSA)로', 'encrypts the field'), t('필드 암호화', 'with RSA public key')], T.warn),
    box(xs[2], 50, 140, 100, 'ALB · App', [t('card_number 는', 'card_number stays'), t('암호문 그대로', 'ciphertext')]),
    box(xs[3], 50, 140, 100, t('결제 서비스', 'Payment service'), [t('개인키로', 'decrypts with'), t('복호화', 'the private key')], T.ok),
    ...[0, 1, 2].map((i) => arrow([[xs[i] + 144, 100], [xs[i] + 176, 100]])),
    text(180, 40, 'HTTPS'),
    arrow([[200, 180], [700, 180]], { color: T.warn, both: true }),
    text(450, 204, t('이 구간에서 card_number 는 암호문', 'card_number is ciphertext along this stretch'), { color: T.warn }),
    text(360, 240, t('POST 요청의 특정 필드 최대 10개 · RSA-OAEP (SHA-256)', 'Up to 10 fields of a POST request · RSA-OAEP (SHA-256)')),
  ]);
});

/** 위에서 아래로 잇는 두 줄기 비교 */
function twoFlows(t, meta, left, right) {
  const rows = Math.max(left.steps.length, right.steps.length);
  const parts = [];
  [[left, 20, T.violet], [right, 380, T.accent]].forEach(([side, x, c]) => {
    parts.push(text(x + 160, 30, side.label, { cls: 'h', color: c }));
    side.steps.forEach((s, i) => {
      const y = 46 + i * 84;
      parts.push(box(x, y, 320, 58, s[0], [s[1]], c));
      if (i < side.steps.length - 1) parts.push(arrow([[x + 160, y + 58], [x + 160, y + 80]]));
    });
  });
  return canvas(46 + rows * 84, meta, parts);
}

add('sap-c02-w7-karpenter-vs-cluster-autoscaler', 'sap-c02/week7/day2', (t) =>
  twoFlows(t, {
    title: t('Cluster Autoscaler 와 Karpenter 의 노드 프로비저닝', 'Node provisioning: Cluster Autoscaler vs Karpenter'),
    desc: t('Cluster Autoscaler 는 ASG 를 거치고, Karpenter 는 NodePool 후보에서 골라 EC2 Fleet API 를 직접 호출한 뒤 유휴 노드를 통합한다.', 'Cluster Autoscaler goes through an ASG; Karpenter picks from NodePool candidates, calls the EC2 Fleet API directly and later consolidates idle nodes.'),
  }, {
    label: 'Cluster Autoscaler (1~3' + t('분)', ' min)'),
    steps: [
      ['Pending Pod', t('스케줄할 노드가 없음', 'no node can take it')],
      [t('ASG 선택', 'Pick an ASG'), t('desired count 증가', 'raise desired count')],
      [t('ASG 가 EC2 시작', 'ASG launches EC2'), t('인스턴스 타입은 ASG 에 고정', 'instance type fixed by the ASG')],
      [t('cloud-init · K8s join', 'cloud-init, K8s join'), t('노드 등록 후 스케줄', 'register node, then schedule')],
    ],
  }, {
    label: 'Karpenter (' + t('30~60초)', '30-60 s)'),
    steps: [
      ['Pending Pod', t('requests · affinity 분석', 'analyze requests and affinity')],
      [t('NodePool 후보에서 선택', 'Choose from NodePool candidates'), t('충분히 큰 것 중 가장 싼 인스턴스', 'cheapest instance that is big enough')],
      [t('EC2 Fleet API 직접 호출', 'Call EC2 Fleet API directly'), t('ASG 를 건너뜀', 'no ASG in between')],
      [t('노드 부팅 · K8s join', 'Node boots, joins K8s'), t('Pod 스케줄', 'Pod is scheduled')],
      ['Consolidation', t('유휴 노드를 통합·종료', 'merge and terminate idle nodes')],
    ],
  }));

add('sap-c02-w9-federated-vs-zero-etl', 'sap-c02/week9/day2', (t) =>
  canvas(360, {
    title: t('Federated Query 와 Zero-ETL 의 데이터 방향', 'Data direction: Federated Query vs Zero-ETL'),
    desc: t('Federated Query 는 Redshift 가 Aurora 를 직접 조회하고, Zero-ETL 은 Aurora 의 변경이 CDC 로 Redshift 에 복제된다.', 'With Federated Query, Redshift queries Aurora directly; with Zero-ETL, Aurora changes are replicated into Redshift by CDC.'),
  }, [
    text(20, 30, 'Federated Query', { cls: 'h', anchor: 'start', color: T.violet }),
    box(20, 46, 200, 80, 'Redshift', [t('분석 쿼리', 'analytic query')]),
    arrow([[224, 86], [494, 86]], { color: T.violet }),
    text(360, 76, t('SQL 을 직접 전송', 'sends SQL directly')),
    text(360, 106, t('필요한 데이터만 가져옴', 'fetches only what it needs')),
    box(498, 46, 202, 80, 'Aurora / RDS', [t('운영 DB 에 쿼리 부하', 'query load on the live DB')], T.danger),
    text(20, 190, 'Zero-ETL Integration', { cls: 'h', anchor: 'start', color: T.ok }),
    box(20, 206, 200, 80, 'Aurora', [t('운영 DB 의 변경', 'changes in the live DB')], T.violet),
    arrow([[224, 246], [494, 246]], { color: T.ok }),
    text(360, 236, t('CDC 로 거의 실시간 복제', 'CDC replication, near real time')),
    text(360, 266, t('수 초~수십 초 지연', 'seconds to tens of seconds lag')),
    box(498, 206, 202, 80, 'Redshift', [t('복제본에 분석 쿼리', 'queries run on the copy')], T.ok),
    text(360, 328, t('분석 쿼리 부하를 운영 DB 에 주면 안 되면 Zero-ETL', 'If analytics must not load the operational DB, use Zero-ETL')),
  ]));

add('sap-c02-w9-msk-partitions-consumer-groups', 'sap-c02/week9/day4', (t) => {
  const py = [70, 150, 230];
  return canvas(350, {
    title: t('Kafka 의 파티션과 컨슈머 그룹', 'Kafka partitions and consumer groups'),
    desc: t('Producer 가 쓴 토픽의 파티션 3개를 컨슈머 그룹 A 와 B 가 각자의 offset 으로 읽으며, 그룹 안에서 한 파티션은 한 소비자만 읽는다.', 'Consumer groups A and B each read the three partitions of a topic with their own offsets; within a group one partition goes to only one consumer.'),
  }, [
    box(14, 150, 100, 60, 'Producer', [], T.violet),
    frame(160, 24, 220, 282, t('Topic (브로커에 분산)', 'Topic (spread on brokers)'), T.warn),
    ...py.map((y, i) => box(180, y - 14, 180, 58, `Partition ${i}`, [`Broker ${i + 1}`], T.warn)),
    ...py.map((y) => arrow([[114, 180], [138, 180], [138, y + 15], [176, y + 15]])),
    frame(470, 24, 236, 150, 'Consumer Group A'),
    ...[0, 1, 2].map((i) => box(560, 52 + i * 40, 130, 32, `consumer A${i + 1}`)),
    ...py.map((y, i) => arrow([[364, y + 15], [420, y + 15], [500, 68 + i * 40], [556, 68 + i * 40]], { color: T.accent })),
    frame(470, 190, 236, 116, 'Consumer Group B', T.ok),
    box(560, 218, 130, 32, 'consumer B1', [], T.ok),
    box(560, 260, 130, 32, 'consumer B2', [], T.ok),
    arrow([[364, 95], [410, 95], [450, 228], [556, 228]], { color: T.ok, dashed: true }),
    arrow([[364, 175], [400, 175], [450, 240], [556, 240]], { color: T.ok, dashed: true }),
    arrow([[364, 255], [430, 255], [460, 276], [556, 276]], { color: T.ok, dashed: true }),
    text(360, 336, t('그룹마다 offset 을 따로 관리 · 그룹 안에서 파티션 하나는 소비자 하나', 'Each group keeps its own offsets · within a group, one consumer per partition')),
  ]);
});

add('soa-c02-w4-elb-vs-ec2-health-check', 'soa-c02/week4/day4', (t) =>
  branch({
    title: t('대상이 unhealthy 일 때 Auto Scaling 의 동작', 'What Auto Scaling does when a target is unhealthy'),
    desc: t('ALB 는 unhealthy 대상에 트래픽을 보내지 않을 뿐이며, 그룹이 ELB 상태 확인을 켜야 인스턴스를 교체한다.', 'The ALB only stops sending traffic; the group replaces the instance only when ELB health checks are enabled.'),
    input: { label: t('ALB 가 대상을 unhealthy 로 판정', 'The ALB marks a target unhealthy'), sub: t('트래픽만 끊기고 교체는 아님', 'traffic stops, nothing is replaced yet') },
    condition: t('ASG 의 health check type', "The group's health check type"),
    yes: { edge: 'ELB', label: t('종료하고 교체', 'Terminate and replace'), sub: t('유예 기간 동안은 종료 보류', 'not during the grace period') },
    no: { edge: t('EC2(기본)', 'EC2 (default)'), label: t('인스턴스가 그대로 남음', 'Instance stays in the group'), sub: t('EC2 상태·예정 이벤트만 확인', 'only EC2 status, scheduled events') },
  }));

add('soa-c02-w6-safe-deploy-pipeline', 'soa-c02/week6/day2', (t) => {
  const step = (y, title, sub, c) => box(160, y, 300, 52, title, [sub], c);
  const down = (y) => arrow([[310, y], [310, y + 22]]);
  return canvas(660, {
    title: t('CloudFormation 안전 배포 파이프라인', 'A safe CloudFormation deployment pipeline'),
    desc: t('PR 병합 뒤 cfn-lint, cfn-guard, Change Set 확인, 실행, 10분 알람 감시를 거치고, 별도로 매일 Drift 를 점검한다.', 'After the PR merge: cfn-lint, cfn-guard, change set review, execution and a 10-minute alarm watch, plus a daily drift check.'),
  }, [
    step(16, t('PR 병합', 'PR merged'), t('코드 리포지토리', 'code repository'), T.violet), down(68),
    step(90, 'cfn-lint', t('문법·타입 검사', 'syntax and type check')), down(142),
    step(164, 'cfn-guard', t('정책 검사(암호화, public 설정 등)', 'policy check (encryption, public access)')), down(216),
    step(238, 'create-change-set', t('Replacement 여부 확인', 'check for Replacement'), T.warn), down(290),
    arrow([[460, 264], [500, 264]], { color: T.danger }),
    box(504, 238, 196, 52, 'Replacement=True', [t('중단, 수동 검토', 'stop, manual review')], T.danger),
    step(312, 'execute-change-set', 'RollbackConfiguration'), down(364),
    step(386, t('알람 감시 10분', 'Watch alarms for 10 min'), t('5xx · P99 지연', '5xx and P99 latency'), T.warn),
    arrow([[460, 412], [500, 412]], { color: T.danger }),
    box(504, 386, 196, 52, t('알람 발생', 'Alarm fires'), [t('자동 롤백 → SNS', 'auto rollback → SNS')], T.danger),
    down(438), step(460, t('정상', 'No alarm'), t('배포 확정', 'deployment confirmed'), T.ok),
    frame(20, 532, 680, 110, t('사후 점검: 매일 08:00 UTC', 'After deploy: daily at 08:00 UTC')),
    box(40, 566, 190, 58, 'detect-stack-drift', [t('매일 실행', 'runs daily')], T.violet),
    arrow([[230, 595], [266, 595]]),
    box(270, 566, 200, 58, 'MODIFIED / DELETED', [t('SNS → 운영자 검토', 'SNS → operator review')], T.danger),
    box(490, 566, 190, 58, 'IN_SYNC', [t('정상 기록', 'record as healthy')], T.ok),
  ]);
});

add('soa-c02-w7-appspec-hook-order', 'soa-c02/week7/day2', (t) => {
  const col = (x, label, c, hooks) => [
    text(x + 105, 30, label, { cls: 'h', color: c }),
    ...hooks.flatMap(([n, name, auto], i) => {
      const y = 46 + i * 46;
      return [box(x, y, 210, 34, `${n} ${name}`, [], auto ? T.warn : c), i < hooks.length - 1 ? arrow([[x + 105, y + 34], [x + 105, y + 44]]) : ''];
    }),
  ];
  return canvas(430, {
    title: t('로드 밸런서가 연결된 In-place 배포의 hook 순서', 'Hook order for an in-place deployment with a load balancer'),
    desc: t('트래픽 차단 3단계, 애플리케이션 중지부터 검증까지 7단계, 트래픽 허용 3단계 순이며 DownloadBundle, Install, BlockTraffic, AllowTraffic 은 AWS 가 자동 실행한다.', 'Three block-traffic steps, seven steps from ApplicationStop to ValidateService, then three allow-traffic steps. DownloadBundle, Install, BlockTraffic and AllowTraffic run automatically.'),
  }, [
    ...col(16, t('1. 트래픽 차단', '1. Block traffic'), T.violet, [[1, 'BeforeBlockTraffic'], [2, 'BlockTraffic', true], [3, 'AfterBlockTraffic']]),
    ...col(255, t('2. 중지·설치·검증', '2. Stop, install, verify'), T.accent, [[4, 'ApplicationStop'], [5, 'DownloadBundle', true], [6, 'BeforeInstall'], [7, 'Install', true], [8, 'AfterInstall'], [9, 'ApplicationStart'], [10, 'ValidateService']]),
    ...col(494, t('3. 트래픽 허용', '3. Allow traffic'), T.ok, [[11, 'BeforeAllowTraffic'], [12, 'AllowTraffic', true], [13, 'AfterAllowTraffic']]),
    arrow([[121, 164], [121, 186], [240, 186], [240, 63], [251, 63]]),
    arrow([[465, 339], [480, 339], [480, 63], [490, 63]]),
    text(360, 390, t('주황색 = AWS 자동 단계(스크립트 불가)', 'Orange = run by AWS (no scripts allowed)'), { color: T.warn }),
    text(360, 414, t('로드 밸런서가 없으면 1과 3의 6단계가 빠지고 7단계만 실행', 'Without a load balancer, groups 1 and 3 drop out, leaving 7 steps')),
  ]);
});

add('soa-c02-w7-ecs-bluegreen-listeners', 'soa-c02/week7/day2', (t) => {
  const panel = (y, label, prodTarget) => {
    const blue = y + 34, green = y + 104;
    return [
      text(20, y + 16, label, { cls: 'h', anchor: 'start' }),
      box(20, blue, 190, 52, t('Production 리스너 :80', 'Production listener :80')),
      box(20, green, 190, 52, t('Test 리스너 :8080', 'Test listener :8080'), [], T.violet),
      box(470, blue, 230, 52, 'TargetGroup-Blue', [t('기존 Task Set', 'old task set')]),
      box(470, green, 230, 52, 'TargetGroup-Green', [t('새 Task Set', 'new task set')], T.ok),
      prodTarget === 'blue'
        ? arrow([[214, blue + 26], [466, blue + 26]], { color: T.accent }) + arrow([[214, green + 26], [466, green + 26]], { color: T.violet })
        : arrow([[214, blue + 26], [330, blue + 26], [390, green + 26], [466, green + 26]], { color: T.ok }),
    ];
  };
  return canvas(560, {
    title: t('ECS Blue/Green: 리스너 두 개와 Target Group 두 개', 'ECS blue/green: two listeners and two target groups'),
    desc: t('전환 전에는 80 리스너가 Blue, 8080 리스너가 Green 을 향하고, 검증 뒤 80 리스너를 Green 으로 바꾼다.', 'Before the switch listener 80 points to blue and 8080 to green; after validation listener 80 moves to green.'),
  }, [
    ...panel(12, t('전환 전: 8080 으로 Green 검증', 'Before: validate green on 8080'), 'blue'),
    box(20, 188, 680, 74, 'AfterAllowTestTraffic → BeforeAllowTraffic', [t('8080 테스트 트래픽 검증, 이어서 전환 직전 최종 검증', 'test traffic on 8080, then a final check before the switch')], T.warn),
    arrow([[360, 262], [360, 290]], { color: T.warn }),
    ...panel(296, t('전환 후: Production 100% 가 Green', 'After: 100% of production goes to green'), 'green'),
    box(20, 472, 680, 74, 'AfterAllowTraffic', [t('운영 트래픽으로 검증, 일정 시간 뒤 Blue 의 Task Set 종료', 'validate with production traffic, later terminate the blue task set')], T.warn),
  ]);
});

add('soa-c02-w8-nat-gateway-per-az', 'soa-c02/week8/day3', (t) => {
  const panel = (x, label, c, twoNat) => [
    text(x + 165, 28, label, { cls: 'h', color: c }),
    ...[0, 1].flatMap((i) => {
      const y = 44 + i * 120;
      const az = i ? 'AZ-b' : 'AZ-a';
      return [
        frame(x, y, 330, 104, az),
        box(x + 14, y + 32, 140, 60, t('프라이빗 서브넷', 'Private subnet'), [twoNat || !i ? t(`→ 자기 AZ 의 NAT`, 'RT → own NAT') : t('→ AZ-a 의 NAT', 'RT → AZ-a NAT')], T.violet),
        twoNat || !i ? box(x + 196, y + 32, 120, 60, 'NAT GW', [az], c) : '',
        twoNat || !i ? arrow([[x + 158, y + 62], [x + 192, y + 62]], { color: c }) : '',
      ];
    }),
    twoNat ? '' : arrow([[x + 158, 226], [x + 256, 226], [x + 256, 140]], { color: T.danger, dashed: true }),
  ];
  return canvas(370, {
    title: t('NAT Gateway 하나 공유 vs AZ 마다 하나', 'One shared NAT Gateway vs one per AZ'),
    desc: t('NAT Gateway 를 한 AZ 에만 두면 다른 AZ 가 AZ 를 건너가 장애가 전파되고 교차 AZ 요금이 붙는다. AZ 마다 두면 각자 자기 NAT 를 쓴다.', 'With a single NAT Gateway the other AZ crosses over, inheriting its failures and paying cross-AZ charges. One per AZ keeps traffic local.'),
  }, [
    ...panel(20, t('NAT GW 1개', 'A single NAT GW'), T.danger, false),
    ...panel(370, t('AZ 마다 NAT GW (표준)', 'One NAT GW per AZ (standard)'), T.ok, true),
    text(185, 300, t('AZ-a 장애 시 AZ-b 도 끊김', 'AZ-a failure also cuts off AZ-b'), { color: T.danger }),
    text(185, 320, t('교차 AZ 전송 $0.01/GB 추가', 'extra $0.01/GB across AZs'), { color: T.danger }),
    text(535, 300, t('라우트 테이블도 AZ 마다 따로', 'a separate route table per AZ'), { color: T.ok }),
    text(535, 320, t('한 AZ 장애가 다른 AZ 로 번지지 않음', 'a failure stays in its own AZ'), { color: T.ok }),
  ]);
});

add('soa-c02-w8-tgw-association-propagation', 'soa-c02/week8/day4', (t) => {
  const xs = [20, 260, 500];
  return canvas(390, {
    title: t('TGW 의 Association(실선)과 Propagation(점선)', 'TGW association (solid) and propagation (dashed)'),
    desc: t('Prod 와 Dev 첨부는 각자의 라우트 테이블에 연결되고 Shared 에 경로를 전파하며, Shared 는 모든 테이블에 전파한다. Prod 와 Dev 는 서로의 경로가 없다.', 'Prod and Dev are associated with their own tables and propagate to Shared; Shared propagates to every table. Prod and Dev have no routes to each other.'),
  }, [
    box(xs[0], 20, 200, 52, 'Prod VPC attachment', [], T.accent),
    box(xs[1], 20, 200, 52, 'Shared VPC attachment', [], T.ok),
    box(xs[2], 20, 200, 52, 'Dev VPC attachment', [], T.violet),
    ...xs.map((x) => arrow([[x + 60, 72], [x + 60, 226]])),
    arrow([[190, 72], [350, 226]], { color: T.accent, dashed: true }),
    arrow([[530, 72], [390, 226]], { color: T.violet, dashed: true }),
    arrow([[320, 72], [160, 226]], { color: T.ok, dashed: true }),
    arrow([[400, 72], [620, 226]], { color: T.ok, dashed: true }),
    box(xs[0], 230, 200, 88, 'Prod RT', [t('경로: Prod, Shared', 'routes: Prod, Shared'), t('Dev 경로 없음', 'no Dev route')], T.accent),
    box(xs[1], 230, 200, 88, 'Shared RT', [t('경로: Prod, Dev, Shared', 'routes: Prod, Dev, Shared')], T.ok),
    box(xs[2], 230, 200, 88, 'Dev RT', [t('경로: Dev, Shared', 'routes: Dev, Shared'), t('Prod 경로 없음', 'no Prod route')], T.violet),
    text(360, 346, t('실선: Association(어느 테이블을 볼지) · 점선: Propagation(경로를 알릴 곳)', 'Solid: association (table it reads) · Dashed: propagation (where routes go)')),
    text(360, 370, t('결과: Prod↔Dev 는 차단, 둘 다 Shared 와 통신', 'Result: Prod and Dev are isolated, both reach Shared'), { color: T.ok }),
  ]);
});

add('soa-c02-w9-rotation-single-vs-alternating', 'soa-c02/week9/day2', (t) => {
  const seg = (x, y, w, title, sub, c) => box(x, y, w, 62, title, [sub], c);
  return canvas(380, {
    title: t('Single User 와 Alternating Users 회전의 시간 흐름', 'Rotation over time: single user vs alternating users'),
    desc: t('Single User 는 setSecret 과 finishSecret 사이에 인증 실패 틈이 있고, Alternating Users 는 쓰지 않는 계정을 바꾼 뒤 AWSCURRENT 를 옮기므로 틈이 없다.', 'Single user leaves a gap between setSecret and finishSecret; alternating users changes the idle account and then moves AWSCURRENT, so there is no gap.'),
  }, [
    text(20, 30, 'Single User', { cls: 'h', anchor: 'start', color: T.danger }),
    seg(20, 46, 200, 'setSecret', t('DB 비밀번호가 바뀜', 'DB password changes'), T.violet),
    seg(260, 46, 200, t('틈: 인증 실패 가능', 'Gap: logins can fail'), t('AWSCURRENT 는 옛 비밀', 'AWSCURRENT still old'), T.danger),
    seg(500, 46, 200, 'finishSecret', t('AWSCURRENT 가 새 비밀로', 'AWSCURRENT moves to new'), T.ok),
    arrow([[224, 77], [256, 77]]), arrow([[464, 77], [496, 77]]),
    arrow([[20, 130], [700, 130]]), text(700, 150, t('시간', 'time'), { anchor: 'end' }),
    text(20, 196, 'Alternating Users', { cls: 'h', anchor: 'start', color: T.ok }),
    seg(20, 212, 200, t('clone 비밀번호 변경', 'Change clone password'), t('app_user 는 그대로 사용', 'app_user stays in use'), T.violet),
    seg(260, 212, 200, t('clone 으로 연결 검증', 'Test login as clone'), t('app_user 를 쓰는 앱은 무사', 'apps on app_user unaffected'), T.accent),
    seg(500, 212, 200, t('AWSCURRENT 이동', 'Move AWSCURRENT'), '→ app_user_clone', T.ok),
    arrow([[224, 243], [256, 243]]), arrow([[464, 243], [496, 243]]),
    arrow([[20, 296], [700, 296]]), text(700, 316, t('시간', 'time'), { anchor: 'end' }),
    text(360, 346, t('옛 계정 비밀번호는 한동안 유효 → 캐시를 아직 못 바꾼 앱도 동작', 'The old password stays valid for a while, so apps with a stale cache still work'), { color: T.ok }),
    text(360, 368, t('다음 회전 때는 app_user 를 갱신', 'The next rotation updates app_user')),
  ]);
});

add('cka-w1-etcd-restore', 'cka/week1/day3', (t) => {
  const steps = [
    [t('매니페스트를 다른 곳으로 옮김', 'Move the manifests away'), t('API 서버와 etcd 가 멈춘다', 'API server and etcd stop')],
    [t('새 디렉터리에 스냅샷 복원', 'Restore into a new directory'), 'etcdutl --data-dir /var/lib/etcd-restore snapshot restore'],
    [t('etcd.yaml 의 hostPath 변경', 'Point hostPath in etcd.yaml'), t('etcd-data 를 /var/lib/etcd-restore 로', 'etcd-data to /var/lib/etcd-restore')],
    [t('매니페스트를 원위치', 'Move the manifests back'), '/etc/kubernetes/manifests/'],
    [t('컨테이너 기동 확인', 'Check the containers come up'), t('스케줄러·컨트롤러 매니저·kubelet 재시작 권장', 'restarting scheduler, controller manager, kubelet is advised')],
  ];
  return canvas(16 + steps.length * 88, {
    title: t('단일 컨트롤 플레인의 etcd 복원 순서', 'Restoring etcd on a single control plane'),
    desc: t('매니페스트를 옮겨 멈추고, 새 디렉터리에 복원한 뒤 hostPath 를 바꾸고 매니페스트를 되돌려 확인한다.', 'Stop by moving manifests, restore into a new directory, update hostPath, move the manifests back and verify.'),
  }, steps.flatMap(([title, sub], i) => {
    const y = 16 + i * 88;
    return [box(110, y, 500, 60, `${i + 1}. ${title}`, [sub], i === 4 ? T.ok : T.accent), i < steps.length - 1 ? arrow([[360, y + 60], [360, y + 84]]) : ''];
  }));
});

add('cks-w2-runtimeclass-isolation', 'cks/week2/day4', (t) => {
  const cols = [
    [20, 'runc', t('일반 컨테이너', 'ordinary container'), null, T.danger],
    [260, 'gVisor (runsc)', t('샌드박스', 'sandbox'), [t('사용자 공간 커널', 'User space kernel'), 'gVisor'], T.ok],
    [500, 'Kata Containers', t('샌드박스', 'sandbox'), [t('경량 VM', 'Lightweight VM'), t('(자체 커널)', '(its own kernel)')], T.violet],
  ];
  return canvas(340, {
    title: t('런타임별 컨테이너와 호스트 커널 사이의 격리 계층', 'What sits between the container and the host kernel'),
    desc: t('runc 컨테이너는 호스트 커널을 공유하고, gVisor 는 사용자 공간 커널을, Kata 는 경량 VM 을 그 사이에 둔다.', 'runc containers share the host kernel; gVisor puts a user space kernel and Kata a lightweight VM in between.'),
  }, [
    ...cols.flatMap(([x, name, sub, mid, c]) => [
      box(x, 20, 200, 62, name, [sub], c),
      box(x, 112, 200, 46, t('컨테이너', 'Container')),
      mid ? arrow([[x + 100, 158], [x + 100, 180]]) + box(x, 184, 200, 58, mid[0], [mid[1]], c) + arrow([[x + 100, 242], [x + 100, 268]]) : arrow([[x + 100, 158], [x + 100, 268]], { color: c }),
    ]),
    box(20, 272, 680, 48, t('호스트 커널', 'Host kernel'), [], T.warn),
  ]);
});
