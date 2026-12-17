// group3 우선순위 B 다이어그램 (scs-c03, saa-c03, clf-c02)
// 실행: node scripts/diagrams/build.mjs specs-b3.mjs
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

// ── scs-c03 w2: 권한 상승 세 갈래 ─────────────────────────
C('scs-c03-w2-escalation-paths', 'scs-c03/week2/day2', 740, 420,
  (o) => {
    const xs = [14, 256, 498];
    const colors = [T.accent, T.warn, T.violet];
    return (
      box(270, 14, 200, 40, T.muted, [o.dev]) +
      xs.map((x, i) =>
        arrow([[370, 54], [370, 68], [x + 114, 68], [x + 114, 87]], colors[i]) +
        box(x, 90, 228, 112, colors[i], o.path[i]) +
        arrow([[x + 114, 202], [x + 114, 231]], colors[i]) +
        box(x, 234, 228, 74, T.ok, o.guard[i], { dashed: true }) +
        arrow([[x + 114, 308], [x + 114, 325], [370, 325], [370, 347]], T.danger)).join('') +
      box(200, 350, 340, 44, T.danger, [o.admin], { fill: 0.16 }) +
      text(370, 410, o.note)
    );
  },
  {
    title: '권한 상승 경로의 세 갈래와 각각을 막는 지점',
    desc: '개발자가 자기 정책을 넓히거나, 더 강한 신원을 만들어 갈아타거나, PassRole 로 컴퓨트에 강한 역할을 넘겨 관리자 권한에 도달한다. 권한 경계와 PassedToService 제한이 각 경로를 막는다.',
    dev: '개발자 (IAM 위임받음)',
    path: [
      ['① 자기 권한 확대', 'AttachUserPolicy', 'PutRolePolicy', 'CreatePolicyVersion +', 'SetDefaultPolicyVersion'],
      ['② 신원 생성·전환', 'CreateRole + AssumeRole', 'UpdateAssumeRolePolicy', 'CreateAccessKey', 'CreateLoginProfile'],
      ['③ 역할 전달 (PassRole)', 'iam:PassRole +', 'Lambda · EC2', 'CloudFormation · Glue', '그 역할로 코드 실행'],
    ],
    guard: [
      ['막는 지점', '권한 경계로 천장 고정', '+ 경계 정책 수정 Deny'],
      ['막는 지점', '생성 시 경계 강제', '+ 신뢰 정책 대상 제한'],
      ['막는 지점', 'PassedToService 조건', '+ 넘길 역할 제한'],
    ],
    admin: '관리자 권한에 도달', note: '막는 장치가 없으면 세 갈래 모두 같은 곳에 닿는다',
  },
  {
    title: 'Three privilege escalation paths and where each is blocked',
    desc: 'A developer widens their own policy, creates or switches to a stronger identity, or passes a strong role to compute, and reaches administrator access. Permissions boundaries and PassedToService limits block each path.',
    dev: 'Developer (delegated IAM)',
    path: [
      ['(1) Widen own access', 'AttachUserPolicy', 'PutRolePolicy', 'CreatePolicyVersion +', 'SetDefaultPolicyVersion'],
      ['(2) New identity', 'CreateRole + AssumeRole', 'UpdateAssumeRolePolicy', 'CreateAccessKey', 'CreateLoginProfile'],
      ['(3) Pass a role', 'iam:PassRole +', 'Lambda · EC2', 'CloudFormation · Glue', 'code runs as the role'],
    ],
    guard: [
      ['Blocked by', 'boundary as a ceiling', '+ Deny boundary edits'],
      ['Blocked by', 'boundary required on create', '+ limit trust policy edits'],
      ['Blocked by', 'iam:PassedToService', '+ restrict passable roles'],
    ],
    admin: 'Administrator access', note: 'Without the guards, all three paths end in the same place',
  });

// ── scs-c03 w2: 데이터 반출 세 방향 ───────────────────────
C('scs-c03-w2-exfiltration-directions', 'scs-c03/week2/day5', 740, 404,
  (o) =>
    zone(236, 14, 268, 374, T.accent, o.org) +
    box(266, 62, 208, 56, T.accent, [o.bucket]) +
    box(266, 182, 208, 56, T.violet, [o.role]) +
    box(266, 302, 208, 56, T.muted, [o.client]) +
    box(14, 62, 170, 56, T.danger, [o.extAcct]) +
    box(556, 182, 170, 56, T.danger, [o.extBucket, o.extSub]) +
    box(556, 302, 170, 56, T.muted, [o.internet]) +
    arrow([[184, 90], [263, 90]], T.danger) +
    arrow([[474, 210], [553, 210]], T.danger) +
    arrow([[474, 330], [553, 330]], T.danger) +
    arrow([[641, 302], [641, 270], [520, 270], [520, 100], [477, 100]], T.danger, { dashed: true }) +
    text(210, 80, 'A', { cls: 'h', color: T.danger }) +
    text(530, 200, 'B', { cls: 'h', color: T.danger }) +
    text(530, 320, 'C', { cls: 'h', color: T.danger }) +
    text(124, 144, o.a[0], { cls: 't', color: T.ok }) +
    text(124, 162, o.a[1]) + text(124, 180, o.a[2]) + text(124, 198, o.a[3]) +
    text(642, 132, o.b[0], { cls: 't', color: T.ok }) +
    text(642, 150, o.b[1]) + text(642, 168, o.b[2]) + text(642, 116, o.b[3]) +
    text(124, 310, o.c[0], { cls: 't', color: T.ok }) +
    text(124, 328, o.c[1]) + text(124, 346, o.c[2]),
  {
    title: '데이터 반출의 세 방향과 통제 지점',
    desc: 'A 는 외부 계정이 우리 버킷을 읽는 방향, B 는 우리 역할이 외부 버킷에 쓰는 방향, C 는 엔드포인트를 우회해 인터넷으로 접근하는 방향이며 각각 끊는 통제가 다르다.',
    org: '우리 조직', bucket: '우리 S3 버킷', role: '우리 역할', client: '우리 네트워크',
    extAcct: '외부 계정', extBucket: '외부 S3 버킷', extSub: '남의 리소스', internet: '인터넷 경로',
    a: ['A 통제', '버킷 정책 · RCP(지원 서비스)', 'Block Public Access', '(SCP 는 못 막음)'],
    b: ['B 통제', 'SCP (ResourceOrgID)', '엔드포인트 정책', '(버킷 정책은 못 막음)'],
    c: ['C 통제', '라우팅 · 보안 그룹', 'aws:SourceVpce 조건'],
  },
  {
    title: 'Three directions of data exfiltration and their control points',
    desc: 'A is an external account reading our bucket, B is our role writing to an external bucket, and C is access over the internet that bypasses the endpoint. Each is cut by a different control.',
    org: 'Our organization', bucket: 'Our S3 bucket', role: 'Our role', client: 'Our network',
    extAcct: 'External account', extBucket: 'External S3 bucket', extSub: 'not our resource', internet: 'Internet path',
    a: ['Controls for A', 'bucket policy · RCP (some)', 'Block Public Access', '(SCP cannot)'],
    b: ['Controls for B', 'SCP (ResourceOrgID)', 'endpoint policy', '(bucket policy cannot)'],
    c: ['Controls for C', 'routing · SG', 'aws:SourceVpce'],
  });

// ── scs-c03 w3: PrivateLink 와 Peering ────────────────────
C('scs-c03-w3-privatelink-vs-peering', 'scs-c03/week3/day4', 740, 368,
  (o) =>
    text(14, 26, o.plHead, { cls: 'h', color: T.ok, anchor: 'start' }) +
    zone(14, 38, 230, 136, T.accent, o.consumer) +
    zone(312, 38, 414, 136, T.violet, o.provider) +
    box(38, 92, 182, 54, T.ok, ['Interface Endpoint', 'ENI']) +
    box(330, 92, 130, 54, T.violet, ['Endpoint', 'Service']) +
    box(490, 92, 80, 54, T.violet, ['NLB']) +
    box(600, 92, 108, 54, T.violet, [o.backend]) +
    arrow([[220, 119], [327, 119]], T.ok) +
    arrow([[460, 119], [487, 119]], T.ok) +
    arrow([[570, 119], [597, 119]], T.ok) +
    text(278, 108, o.oneway, { color: T.ok }) +
    text(370, 196, o.plNote) +
    text(14, 232, o.peerHead, { cls: 'h', color: T.warn, anchor: 'start' }) +
    zone(14, 244, 230, 82, T.warn, 'VPC A') +
    zone(496, 244, 230, 82, T.warn, 'VPC B') +
    box(38, 276, 182, 38, T.warn, [o.all]) +
    box(520, 276, 182, 38, T.warn, [o.all]) +
    arrow([[244, 295], [493, 295]], T.warn, { both: true }) +
    text(370, 284, o.routing, { color: T.warn }) +
    text(370, 352, o.peerNote),
  {
    title: 'PrivateLink 와 VPC Peering 의 노출 범위 비교',
    desc: 'PrivateLink 는 소비자의 Interface Endpoint 에서 제공자의 Endpoint Service 와 NLB 를 거쳐 서비스 하나로만 단방향 연결한다. Peering 은 두 VPC 전체를 양방향으로 라우팅한다.',
    plHead: 'PrivateLink — 서비스 하나만 노출', consumer: '소비자 VPC', provider: '제공자 VPC (다른 계정·조직)',
    backend: '백엔드', oneway: '단방향', plNote: '제공자 VPC 의 나머지는 보이지 않고, CIDR 이 겹쳐도 된다',
    peerHead: 'VPC Peering — VPC 전체가 서로 보임', all: 'CIDR 전체', routing: '양방향 라우팅', peerNote: '좁히려면 보안 그룹으로 직접 제한해야 한다',
  },
  {
    title: 'Exposure surface: PrivateLink versus VPC Peering',
    desc: 'PrivateLink connects a consumer Interface Endpoint one way, through the Endpoint Service and NLB, to a single service. Peering routes both VPCs to each other in both directions.',
    plHead: 'PrivateLink — only one service is exposed', consumer: 'Consumer VPC', provider: 'Provider VPC (other account/org)',
    backend: 'backend', oneway: 'one-way', plNote: 'The rest of the provider VPC stays hidden; CIDR overlap is fine',
    peerHead: 'VPC Peering — entire VPCs see each other', all: 'entire CIDR', routing: 'two-way routing', peerNote: 'Narrowing it is up to your security groups',
  });

// ── scs-c03 w4: WAF 라벨 ──────────────────────────────────
C('scs-c03-w4-waf-label-flow', 'scs-c03/week4/day1', 700, 420,
  (o) =>
    box(200, 14, 300, 40, T.muted, [o.req]) +
    arrow([[350, 54], [350, 81]]) +
    box(150, 84, 400, 88, T.violet, o.managed) +
    arrow([[350, 172], [350, 219]], T.violet) +
    text(362, 200, o.label, { anchor: 'start', color: T.violet }) +
    box(150, 222, 400, 88, T.warn, o.custom) +
    arrow([[250, 310], [250, 357]], T.danger) +
    arrow([[450, 310], [450, 357]], T.ok) +
    text(240, 338, o.yes, { anchor: 'end', color: T.danger }) +
    text(460, 338, o.no, { anchor: 'start', color: T.ok }) +
    box(150, 360, 190, 44, T.danger, ['Block']) +
    box(360, 360, 190, 44, T.ok, [o.pass]),
  {
    title: 'WAF 라벨로 관리형 규칙에 예외 만들기',
    desc: '관리형 규칙 그룹에서 Count 로 바꾼 SizeRestrictions_BODY 규칙이 라벨만 붙이고, 다음 규칙이 라벨이 있고 경로가 /admin/upload 가 아닐 때만 Block 한다.',
    req: '웹 요청',
    managed: ['① 관리형 규칙 그룹 (Priority 10)', 'SizeRestrictions_BODY 만 Count 로 변경', '→ 차단하지 않고 라벨만 부착', '나머지 규칙은 그대로 Block'],
    label: '라벨이 요청에 붙은 채 전달',
    custom: ['② 자체 규칙 (Priority 11)', 'SizeRestrictions 라벨이 있는가?', '그리고 경로가', '/admin/upload 가 아닌가?'],
    yes: '둘 다 예', no: '그 밖', pass: '차단 없이 통과',
  },
  {
    title: 'Making an exception to a managed rule with a WAF label',
    desc: 'The SizeRestrictions_BODY rule, overridden to Count, only attaches a label. The next rule blocks only when the label is present and the path is not /admin/upload.',
    req: 'Web request',
    managed: ['① Managed rule group (Priority 10)', 'Only SizeRestrictions_BODY set to Count', '→ labels the request without blocking', 'other rules still Block'],
    label: 'request carries the label',
    custom: ['② Own rule (Priority 11)', 'SizeRestrictions label present?', 'and is the path', 'not /admin/upload?'],
    yes: 'both yes', no: 'otherwise', pass: 'not blocked here',
  });

// ── scs-c03 w5: KMS 권한 평가 ─────────────────────────────
C('scs-c03-w5-kms-evaluation', 'scs-c03/week5/day1', 740, 516,
  (o) => {
    const down = (y1, y2, x = 250) => arrow([[x, y1], [x, y2 - 3]]);
    const deny = (y) => arrow([[400, y], [567, y]], T.danger);
    return (
      box(140, 12, 220, 38, T.muted, [o.req]) + down(50, 72) +
      box(100, 72, 300, 40, T.accent, [o.q1]) + down(112, 140) +
      box(100, 140, 300, 40, T.accent, [o.q2]) + down(180, 208) +
      box(100, 208, 300, 40, T.violet, [o.q3]) + down(248, 284) +
      box(100, 284, 300, 40, T.violet, [o.q4]) + down(324, 352) +
      box(100, 352, 300, 40, T.violet, [o.q5]) + down(392, 420) +
      box(100, 420, 300, 40, T.warn, [o.q6]) + down(460, 476) +
      box(100, 476, 300, 32, T.ok, [o.allow]) +
      deny(92) + deny(160) + deny(304) + deny(372) + deny(440) +
      box(570, 72, 150, 388, T.danger, [o.denied]) +
      // 직접 Allow → 조건 검사
      arrow([[100, 228], [40, 228], [40, 440], [97, 440]], T.ok) +
      text(48, 218, o.direct, { anchor: 'start', color: T.ok }) +
      text(262, 268, o.notDirect, { anchor: 'start' }) +
      [92, 160].map((y) => text(485, y - 6, o.yes, { color: T.danger })).join('') +
      [304, 372, 440].map((y) => text(485, y - 6, o.no, { color: T.danger })).join('')
    );
  },
  {
    title: 'KMS 요청의 권한 평가 순서',
    desc: 'SCP 와 키 정책의 명시적 Deny 를 먼저 보고, 키 정책이 직접 허용하면 조건 검사로, 아니면 계정 위임과 IAM Allow 를 모두 확인한 뒤 조건 검사를 거쳐 허용한다.',
    req: 'kms:Decrypt 요청', q1: '① SCP 에서 Deny?', q2: '② 키 정책에 명시적 Deny?',
    q3: '③ 키 정책이 프린시펄을 직접 Allow?', q4: '④ 키 정책이 계정(root)에 위임?', q5: '⑤ IAM 정책이 Allow?',
    q6: '⑥ 조건(Condition) 검사 통과?', allow: '허용 → 복호화 · CloudTrail 기록',
    denied: '거부', direct: '예', notDirect: '아니오', yes: '예', no: '아니오',
  },
  {
    title: 'KMS request permission evaluation order',
    desc: 'Explicit denies in SCPs and the key policy are checked first. A direct Allow in the key policy goes to the condition check; otherwise both delegation to the account and an IAM Allow are required.',
    req: 'kms:Decrypt request', q1: '① Deny in an SCP?', q2: '② Explicit Deny in the key policy?',
    q3: '③ Key policy allows the principal?', q4: '④ Key policy delegates to root?', q5: '⑤ IAM policy allows?',
    q6: '⑥ Passes the Condition check?', allow: 'Allowed → decrypt · CloudTrail',
    denied: 'Denied', direct: 'yes', notDirect: 'no', yes: 'yes', no: 'no',
  });

// ── scs-c03 w6: 회전 네트워크 경로 ────────────────────────
C('scs-c03-w6-rotation-network', 'scs-c03/week6/day1', 740, 358,
  (o) =>
    zone(14, 14, 500, 232, T.accent, o.vpc) +
    box(36, 62, 180, 56, T.violet, [o.lambda]) +
    box(316, 62, 180, 56, T.accent, ['RDS']) +
    box(316, 164, 180, 62, T.ok, [o.ep, o.nat]) +
    box(556, 164, 170, 62, T.warn, ['Secrets Manager', 'API']) +
    arrow([[216, 90], [313, 90]], T.accent) +
    arrow([[126, 118], [126, 195], [313, 195]], T.ok) +
    arrow([[496, 195], [553, 195]], T.ok) +
    text(264, 80, '(1) SQL', { color: T.accent }) +
    text(220, 185, '(2) API', { color: T.ok }) +
    text(370, 276, o.f1, { color: T.danger }) +
    text(370, 298, o.f2, { color: T.danger }) +
    text(370, 324, o.sg) +
    text(370, 344, o.dns),
  {
    title: '회전 Lambda 가 필요로 하는 두 갈래 네트워크 경로',
    desc: '프라이빗 서브넷의 회전 Lambda 는 RDS 로 가는 SQL 경로와, 인터페이스 엔드포인트 또는 NAT Gateway 를 거쳐 Secrets Manager API 로 가는 경로가 모두 필요하다.',
    vpc: 'VPC (프라이빗 서브넷)', lambda: 'Rotation Lambda', ep: 'Interface Endpoint', nat: '또는 NAT GW',
    f1: '(2) 가 막히면 → createSecret / finishSecret 에서 타임아웃',
    f2: '(1) 이 막히면 → setSecret / testSecret 에서 DB 연결 실패',
    sg: '엔드포인트 SG 는 Lambda ENI 의 443 을 허용해야 한다', dns: '프라이빗 DNS 가 켜져 있어야 엔드포인트로 해석된다',
  },
  {
    title: 'The two network paths a rotation Lambda needs',
    desc: 'A rotation Lambda in a private subnet needs a SQL path to RDS and a path to the Secrets Manager API through an interface endpoint or a NAT Gateway.',
    vpc: 'VPC (private subnet)', lambda: 'Rotation Lambda', ep: 'Interface Endpoint', nat: 'or NAT GW',
    f1: 'Path (2) broken → timeout in createSecret / finishSecret',
    f2: 'Path (1) broken → DB connection failure in setSecret / testSecret',
    sg: 'The endpoint SG must allow 443 from the Lambda ENI', dns: 'Private DNS must be on so the name resolves to the endpoint',
  });

// ── scs-c03 w6: S3 Access Points ──────────────────────────
C('scs-c03-w6-s3-access-points', 'scs-c03/week6/day3', 740, 360,
  (o) =>
    box(14, 40, 150, 56, T.accent, [o.app1, o.app1Sub]) +
    box(14, 140, 150, 56, T.accent, [o.app2]) +
    box(14, 270, 150, 56, T.muted, [o.other]) +
    box(220, 34, 190, 68, T.ok, ['Access Point A', o.vpcOnly, o.own]) +
    box(220, 134, 190, 68, T.ok, ['Access Point B', o.inet, o.own]) +
    zone(466, 14, 260, 332, T.violet, o.bucket) +
    box(482, 48, 228, 118, T.violet, [o.bp, o.bp1, o.bp2, o.bp3, o.bp4]) +
    box(482, 252, 228, 56, T.accent, [o.obj]) +
    arrow([[164, 68], [217, 68]], T.ok) +
    arrow([[164, 168], [217, 168]], T.ok) +
    arrow([[410, 68], [479, 80]], T.ok) +
    arrow([[410, 168], [479, 140]], T.ok) +
    arrow([[596, 166], [596, 249]], T.ok) +
    arrow([[164, 298], [440, 298], [440, 156], [479, 156]], T.danger, { dashed: true }) +
    text(300, 288, o.direct, { color: T.danger }) +
    text(300, 318, o.except),
  {
    title: 'S3 Access Point 로 접근을 나누는 구조',
    desc: '앱마다 별도 Access Point 정책을 거쳐 버킷에 접근한다. 버킷 정책은 결정을 Access Point 에 위임하고, 버킷 이름으로 직접 읽는 GetObject 는 관리자 역할을 빼고 거부한다.',
    app1: '앱 1', app1Sub: 'VPC 안', app2: '앱 2', other: '그 밖의 주체',
    vpcOnly: 'VPC 전용', inet: '인터넷 출처', own: '고유한 정책',
    bucket: '버킷 data-lake', bp: '버킷 정책', bp1: '내 계정 AP 에 위임', bp2: '(DataAccessPointAccount)', bp3: '직접 GetObject Deny', bp4: '(관리자 역할 예외)',
    obj: '객체', direct: '버킷 이름으로 직접 GetObject', except: '→ DataPlatformAdmin 이 아니면 Deny',
  },
  {
    title: 'Dividing access with S3 Access Points',
    desc: 'Each application reaches the bucket through its own Access Point policy. The bucket policy delegates to Access Points and denies direct GetObject by bucket name except for an administrator role.',
    app1: 'App 1', app1Sub: 'inside a VPC', app2: 'App 2', other: 'Other principals',
    vpcOnly: 'VPC only', inet: 'internet origin', own: 'its own policy',
    bucket: 'Bucket data-lake', bp: 'Bucket policy', bp1: 'delegate to my APs', bp2: '(DataAccessPointAccount)', bp3: 'Deny direct GetObject', bp4: '(admin role excepted)',
    obj: 'Objects', direct: 'direct GetObject by bucket', except: '→ Deny unless DataPlatformAdmin',
  });

// ── scs-c03 w10: 격리 후 조사 통로 ────────────────────────
C('scs-c03-w10-isolation-channel', 'scs-c03/week10/day2', 740, 390,
  (o) =>
    box(190, 14, 360, 60, T.warn, [o.inst, o.sg]) +
    arrow([[240, 74], [240, 100], [110, 100], [110, 137]], T.danger, { dashed: true }) +
    arrow([[370, 74], [370, 137]], T.ok) +
    arrow([[500, 74], [500, 100], [626, 100], [626, 137]], T.ok) +
    box(14, 140, 200, 90, T.danger, [o.inet, o.c2, o.blocked]) +
    box(250, 140, 240, 90, T.ok, [o.ssmEp, 'ssm', 'ssmmessages', 'ec2messages']) +
    box(526, 140, 200, 90, T.ok, [o.s3Ep, o.s3Sub]) +
    arrow([[370, 230], [370, 265]], T.ok) +
    box(250, 268, 240, 56, T.violet, ['SSM Run Command', o.dump]) +
    arrow([[626, 230], [626, 265]], T.ok) +
    box(526, 268, 200, 56, T.violet, ['S3 (Object Lock)', o.evid]) +
    arrow([[490, 296], [523, 296]], T.violet) +
    text(370, 350, o.n1) +
    text(370, 372, o.n2),
  {
    title: '격리한 인스턴스에 남기는 조사 통로',
    desc: '격리 보안 그룹은 인터넷과 NAT 로 가는 길을 끊고, SSM 인터페이스 엔드포인트와 S3 엔드포인트로 가는 443 만 허용해 Run Command 로 메모리를 덤프하고 S3 Object Lock 에 보관한다.',
    inst: '격리된 인스턴스', sg: '인바운드 없음 · 아웃바운드는 엔드포인트 443 만',
    inet: '인터넷 / NAT GW', c2: 'C2 · 유출 경로', blocked: '✕ 차단',
    ssmEp: 'SSM 인터페이스 엔드포인트', s3Ep: 'S3 엔드포인트', s3Sub: '덤프 업로드 경로',
    dump: '메모리 덤프 실행', evid: '증거 보관',
    n1: '엔드포인트는 준비(Preparation) 단계에 미리 만들어 둔다',
    n2: '이미 수립된 연결은 NACL 등으로 따로 끊는다',
  },
  {
    title: 'The investigation channel left on an isolated instance',
    desc: 'The isolation security group cuts the internet and NAT paths and allows only 443 to the SSM interface endpoints and the S3 endpoint, so Run Command can dump memory to S3 with Object Lock.',
    inst: 'Isolated instance', sg: 'no inbound · outbound only 443 to endpoints',
    inet: 'Internet / NAT GW', c2: 'C2 · exfiltration', blocked: '✕ blocked',
    ssmEp: 'SSM interface endpoints', s3Ep: 'S3 endpoint', s3Sub: 'dump upload path',
    dump: 'runs the memory dump', evid: 'evidence store',
    n1: 'Build the endpoints in advance, in the Preparation phase',
    n2: 'Cut already-established connections separately, e.g. with a NACL',
  });

// ── saa-c03 w1: CloudFront 와 Global Accelerator ──────────
C('saa-c03-w1-cloudfront-vs-ga', 'saa-c03/week1/day1', 740, 326,
  (o) => {
    const row = (y, color, head, user, edge, origin, l1, l2, dashed) =>
      text(14, y, head, { cls: 'h', color, anchor: 'start' }) +
      box(14, y + 14, 120, 66, T.muted, [user]) +
      box(236, y + 14, 220, 66, color, edge) +
      box(590, y + 14, 136, 66, T.violet, origin) +
      arrow([[134, y + 47], [233, y + 47]], color) +
      arrow([[456, y + 47], [587, y + 47]], color, { dashed }) +
      text(523, y + 37, l1, { color }) + text(523, y + 66, l2, { color });
    return (
      row(28, T.accent, o.cfHead, o.user, o.cfEdge, o.origin, o.miss, o.only, true) +
      row(164, T.ok, o.gaHead, o.user, o.gaEdge, o.origin, o.backbone, o.every, false) +
      text(370, 300, o.note)
    );
  },
  {
    title: 'CloudFront 와 Global Accelerator 의 두 경로',
    desc: 'CloudFront 는 엣지에 캐시해 두고 미스일 때만 리전 원본으로 간다. Global Accelerator 는 캐시 없이 Anycast IP 로 가까운 엣지에 들어와 AWS 백본으로 원본까지 간다.',
    cfHead: 'CloudFront (L7 · HTTP 캐싱)', gaHead: 'Global Accelerator (L4 · TCP/UDP 가속)', user: '사용자',
    cfEdge: ['가까운 엣지', '캐시에 있으면 바로 응답'], gaEdge: ['가까운 엣지', 'Anycast IP 로 진입 · 캐시 없음'],
    origin: ['리전 원본'], miss: '캐시 미스', only: '일 때만', backbone: 'AWS 백본', every: '매번 전달',
    note: '비HTTP 트래픽(게임·MQTT·VoIP)은 Global Accelerator',
  },
  {
    title: 'CloudFront and Global Accelerator paths',
    desc: 'CloudFront caches at the edge and goes to the Regional origin only on a miss. Global Accelerator caches nothing: traffic enters a nearby edge by Anycast IP and rides the AWS backbone to the origin.',
    cfHead: 'CloudFront (L7 · HTTP caching)', gaHead: 'Global Accelerator (L4 · TCP/UDP)', user: 'User',
    cfEdge: ['Nearby edge', 'answers from cache on a hit'], gaEdge: ['Nearby edge', 'Anycast IP entry · no cache'],
    origin: ['Regional origin'], miss: 'only on a', only: 'cache miss', backbone: 'AWS backbone', every: 'every request',
    note: 'Non-HTTP traffic (games, MQTT, VoIP) goes to Global Accelerator',
  });

// ── saa-c03 w2: Direct Connect VIF ────────────────────────
C('saa-c03-w2-dx-virtual-interfaces', 'saa-c03/week2/day4', 740, 372,
  (o) =>
    box(14, 150, 150, 70, T.muted, [o.onprem, o.dx]) +
    arrow([[164, 185], [196, 185]], T.ok, { both: true }) +
    box(199, 40, 130, 290, T.ok, [o.line, o.one, o.vlan], { fill: 0.06 }) +
    arrow([[329, 70], [547, 70]], T.accent) +
    arrow([[329, 160], [547, 160]], T.violet) +
    arrow([[329, 270], [357, 270]], T.warn) +
    text(438, 60, 'Public VIF', { cls: 't', color: T.accent }) +
    text(438, 150, 'Private VIF', { cls: 't', color: T.violet }) +
    box(550, 44, 176, 56, T.accent, [o.pubSvc, 'S3 · DynamoDB']) +
    box(550, 134, 176, 56, T.violet, ['VPC', 'VGW']) +
    text(438, 232, 'Transit VIF', { cls: 't', color: T.warn }) +
    box(360, 244, 150, 56, T.warn, ['DX Gateway', o.global]) +
    arrow([[510, 272], [547, 272]], T.warn) +
    box(550, 244, 176, 56, T.warn, ['Transit Gateway', o.many]) +
    text(435, 330, o.multi) +
    text(370, 358, o.alt),
  {
    title: 'Direct Connect 회선의 가상 인터페이스 종류',
    desc: 'DX 회선 하나에서 Public VIF 는 S3 같은 퍼블릭 서비스로, Private VIF 는 VPC 로, Transit VIF 는 Direct Connect Gateway 를 거쳐 Transit Gateway 로 이어진다.',
    onprem: '온프레미스', dx: 'DX Location 경유', line: 'DX 회선', one: '1개', vlan: 'VIF 로 구분',
    pubSvc: 'AWS 퍼블릭 서비스', global: '글로벌 객체', many: '여러 VPC',
    multi: 'DX Gateway: 여러 리전으로 연결', alt: 'Private VIF 도 DX Gateway 에 붙이면 여러 리전의 VPC 에 닿는다',
  },
  {
    title: 'Virtual interface types on a Direct Connect line',
    desc: 'On one DX line, a Public VIF reaches public services such as S3, a Private VIF reaches a VPC, and a Transit VIF reaches a Transit Gateway through a Direct Connect Gateway.',
    onprem: 'On-premises', dx: 'via DX Location', line: 'DX line', one: 'one', vlan: 'split by VIF',
    pubSvc: 'AWS public services', global: 'global object', many: 'many VPCs',
    multi: 'DX Gateway: reaches Regions', alt: 'A Private VIF on a DX Gateway can also reach VPCs in multiple Regions',
  });

// ── saa-c03 w3: GWLB 체이닝 ───────────────────────────────
C('saa-c03-w3-gwlb-chaining', 'saa-c03/week3/day3', 740, 372,
  (o) =>
    box(20, 70, 110, 120, T.muted, [o.inet]) +
    zone(158, 14, 252, 300, T.accent, o.appVpc) +
    zone(466, 14, 260, 300, T.violet, o.secVpc) +
    box(176, 70, 216, 120, T.ok, ['GWLB Endpoint', o.gwlbe]) +
    box(176, 240, 216, 54, T.accent, [o.app]) +
    box(490, 70, 212, 120, T.violet, ['GWLB']) +
    box(490, 240, 212, 54, T.warn, [o.fw, o.fwSub]) +
    arrow([[130, 110], [173, 110]], T.accent) +
    arrow([[173, 150], [133, 150]], T.ok) +
    arrow([[395, 130], [487, 130]], T.violet, { both: true }) +
    arrow([[596, 193], [596, 237]], T.violet, { both: true }) +
    arrow([[250, 190], [250, 237]], T.accent) +
    arrow([[320, 240], [320, 193]], T.ok) +
    text(636, 219, 'GENEVE') +
    text(370, 340, o.legend) +
    text(370, 360, o.note),
  {
    title: 'Gateway Load Balancer 로 방화벽을 끼워 넣는 왕복 경로',
    desc: '인터넷 트래픽은 앱 VPC 의 GWLB 엔드포인트에서 보안 VPC 의 GWLB 로 가고, GENEVE 로 방화벽에 전달돼 검사 후 같은 길로 엔드포인트에 돌아와 앱으로 간다. 응답은 반대로 거친다.',
    inet: '인터넷', appVpc: 'VPC A: 앱 VPC', secVpc: 'VPC B: 보안 VPC', gwlbe: '앱 VPC 에 둔다',
    app: '애플리케이션', fw: '방화벽 어플라이언스', fwSub: 'NGFW 클러스터',
    legend: '파랑 = 요청 · 초록 = 응답 · 보라 = 요청과 응답 모두 검사하고 되돌아온다', note: '클라이언트와 서버는 어플라이언스의 존재를 모른다',
  },
  {
    title: 'Round trip through a firewall inserted with Gateway Load Balancer',
    desc: 'Internet traffic goes from the GWLB endpoint in the app VPC to the GWLB in the security VPC, is sent to the firewalls with GENEVE, returns to the endpoint and reaches the app. Responses take the reverse path.',
    inet: 'Internet', appVpc: 'VPC A: app VPC', secVpc: 'VPC B: security VPC', gwlbe: 'lives in the app VPC',
    app: 'Application', fw: 'Firewall appliances', fwSub: 'NGFW cluster',
    legend: 'blue = request · green = response · violet = both are inspected and returned', note: 'Client and server never see the appliance',
  });

// ── saa-c03 w4: Signed URL 흐름 ───────────────────────────
C('saa-c03-w4-signed-url-flow', 'saa-c03/week4/day4', 740, 390,
  (o) => {
    const xs = [90, 280, 490, 660];
    const msg = (y, a, b, label, color = T.accent, lx = (xs[a] + xs[b]) / 2) =>
      arrow([[xs[a], y], [xs[b] + (b > a ? -3 : 3), y]], color) + text(lx, y - 8, label, { color });
    const solid = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${T.bg}"/>`;
    return (
      xs.map((x, i) => box(x - 70, 14, 140, 44, [T.muted, T.violet, T.accent, T.ok][i], [o.who[i]]) + arrow([[x, 58], [x, 362]], T.axis, { dashed: true, head: false })).join('') +
      msg(100, 0, 1, o.m1) +
      solid(202, 116, 156, 54) + box(202, 116, 156, 54, T.violet, o.sign) +
      msg(204, 1, 0, o.m2, T.violet) +
      msg(248, 0, 2, o.m3, T.accent, 185) +
      solid(418, 260, 144, 40) + box(418, 260, 144, 40, T.accent, [o.verify]) +
      msg(320, 2, 3, o.m4, T.ok) +
      msg(350, 2, 0, o.m5, T.ok, 185) +
      text(370, 380, o.note)
    );
  },
  {
    title: 'CloudFront Signed URL 로 콘텐츠를 보호하는 순서',
    desc: '백엔드가 구독을 확인하고 개인키로 서명한 URL 을 돌려주면, 사용자가 그 URL 로 CloudFront 에 요청하고 CloudFront 가 공개키로 서명을 검증한 뒤 콘텐츠를 반환한다.',
    who: ['사용자', '백엔드', 'CloudFront', '원본'],
    m1: '① 재생 요청', sign: ['② 구독 확인', 'RSA 개인키로 서명'], m2: '③ Signed URL 반환',
    m3: '④ Signed URL 로 요청', verify: '⑤ 공개키로 검증', m4: '⑥ 미스면 원본', m5: '⑦ 콘텐츠 반환',
    note: '유효하면 콘텐츠 반환, 만료·위조면 거부 (공개키는 Key Group 에 등록)',
  },
  {
    title: 'Protecting content with a CloudFront signed URL',
    desc: 'The backend checks the subscription and returns a URL signed with its private key. The user requests it from CloudFront, which verifies the signature with the public key before returning content.',
    who: ['User', 'Backend', 'CloudFront', 'Origin'],
    m1: '① play request', sign: ['② check plan', 'sign with private key'], m2: '③ return signed URL',
    m3: '④ request with signed URL', verify: '⑤ verify signature', m4: '⑥ fetch on miss', m5: '⑦ return content',
    note: 'Valid: content is returned. Expired or forged: rejected (public key in a Key Group)',
  });

// ── saa-c03 w5: RDS Proxy ─────────────────────────────────
C('saa-c03-w5-rds-proxy', 'saa-c03/week5/day1', 740, 322,
  (o) =>
    [34, 104, 174].map((y, i) => box(14, y, 150, 44, T.violet, [o.fn[i]]) + arrow([[164, y + 22], [250, 126]], T.violet)).join('') +
    box(253, 90, 180, 72, T.accent, ['RDS Proxy', o.pool]) +
    box(253, 226, 180, 52, T.muted, ['Secrets Manager', o.cred]) +
    arrow([[343, 226], [343, 165]], T.axis) +
    box(550, 74, 176, 54, T.ok, ['RDS Primary']) +
    box(550, 196, 176, 54, T.warn, ['Standby', 'Multi-AZ'], { dashed: true }) +
    arrow([[433, 112], [547, 101]], T.ok) +
    arrow([[433, 148], [547, 222]], T.warn, { dashed: true }) +
    arrow([[638, 128], [638, 193]], T.axis, { both: true }) +
    text(490, 84, o.few, { color: T.ok }) +
    text(492, 244, o.fail, { color: T.warn }) +
    text(89, 244, o.many) +
    text(370, 308, o.note),
  {
    title: 'RDS Proxy 의 연결 풀링과 페일오버',
    desc: '많은 Lambda 연결을 RDS Proxy 가 받아 Primary 로는 소수의 연결만 유지한다. 자격 증명은 Secrets Manager 에서 가져오고, 페일오버 때는 새 Primary 로 연결을 전환한다.',
    fn: ['Lambda', 'Lambda', 'Lambda …'], pool: '연결 풀 · 멀티플렉싱', cred: 'DB 자격 증명',
    many: '동시 1000개', few: '소수의 연결', fail: '페일오버 시 전환',
    note: '읽기/쓰기를 자동으로 나누지는 않는다',
  },
  {
    title: 'Connection pooling and failover with RDS Proxy',
    desc: 'RDS Proxy takes many Lambda connections and keeps only a few to the primary. It gets credentials from Secrets Manager and moves connections to the new primary on failover.',
    fn: ['Lambda', 'Lambda', 'Lambda …'], pool: 'pooling · multiplexing', cred: 'DB credentials',
    many: '1000 concurrent', few: 'few connections', fail: 'on failover',
    note: 'It does not split reads and writes automatically',
  });

// ── saa-c03 w5: Global Tables 와 Aurora Global ────────────
C('saa-c03-w5-global-tables-vs-aurora', 'saa-c03/week5/day3', 740, 310,
  (o) => {
    const panel = (y, color, head, a, b, both, mid, note) =>
      text(14, y, head, { cls: 'h', color, anchor: 'start' }) +
      box(14, y + 14, 220, 58, color, a) +
      box(506, y + 14, 220, 58, color, b) +
      arrow([[237, y + 43], [503, y + 43]], color, { both }) +
      text(370, y + 33, mid, { color }) +
      text(370, y + 94, note);
    return (
      panel(28, T.ok, 'DynamoDB Global Tables', o.da, o.db, true, o.dmid, o.dnote) +
      panel(172, T.violet, 'Aurora Global Database', o.aa, o.ab, false, o.amid, o.anote)
    );
  },
  {
    title: 'DynamoDB Global Tables 와 Aurora Global Database 의 복제 방향',
    desc: 'Global Tables 는 모든 리전에서 쓰고 양방향으로 복제하며 충돌은 Last-Writer-Wins 로 정한다. Aurora Global 은 Primary 리전만 쓰고 단방향으로 복제한다.',
    da: ['리전 A', '읽기 · 쓰기'], db: ['리전 B', '읽기 · 쓰기'], dmid: '양방향 복제 (Streams)', dnote: '동시 수정 충돌 → Last-Writer-Wins',
    aa: ['Primary 리전', '읽기 · 쓰기'], ab: ['Secondary 리전', '읽기 전용'], amid: '단방향 복제 (스토리지 계층)', anote: 'Writer 가 하나라 충돌 없음 · 장애 시 수동 승격',
  },
  {
    title: 'Replication direction: DynamoDB Global Tables and Aurora Global Database',
    desc: 'Global Tables accept writes in every Region and replicate both ways, resolving conflicts by last writer wins. Aurora Global writes only in the primary Region and replicates one way.',
    da: ['Region A', 'reads · writes'], db: ['Region B', 'reads · writes'], dmid: 'two-way (Streams)', dnote: 'Concurrent updates conflict → last writer wins',
    aa: ['Primary Region', 'reads · writes'], ab: ['Secondary Region', 'read-only'], amid: 'one-way (storage layer)', anote: 'Single writer, no conflicts · manual promotion on failure',
  });

// ── saa-c03 w6: WebSocket API ─────────────────────────────
C('saa-c03-w6-websocket-flow', 'saa-c03/week6/day2', 740, 408,
  (o) => {
    const xs = [90, 290, 490, 660];
    const msg = (y, a, b, label, color = T.accent) =>
      arrow([[xs[a], y], [xs[b] + (b > a ? -3 : 3), y]], color) + text((xs[a] + xs[b]) / 2, y - 8, label, { color });
    return (
      xs.map((x, i) => box(x - 66, 14, 132, 44, [T.muted, T.accent, T.violet, T.ok][i], [o.who[i]]) + arrow([[x, 58], [x, 368]], T.axis, { dashed: true, head: false })).join('') +
      msg(100, 0, 1, o.c1) +
      msg(128, 1, 2, '$connect') +
      msg(156, 2, 3, o.save, T.ok) +
      msg(204, 0, 1, o.send) +
      msg(232, 1, 2, o.route) +
      msg(276, 2, 1, '@connections', T.warn) +
      msg(304, 1, 0, o.push, T.warn) +
      msg(352, 1, 2, '$disconnect', T.danger) +
      text(370, 394, o.note)
    );
  },
  {
    title: 'API Gateway WebSocket API 의 연결과 푸시 흐름',
    desc: '연결하면 $connect Lambda 가 connectionId 를 DynamoDB 에 저장하고, 메시지는 라우트로 처리하며, 서버는 @connections 콜백 URL 로 푸시하고, 끊으면 $disconnect 가 실행된다.',
    who: ['클라이언트', 'API Gateway', 'Lambda', 'DynamoDB'],
    c1: '연결 열기', save: 'connectionId 저장', send: '메시지', route: '$default / 커스텀', push: '서버 → 클라 푸시',
    note: '푸시: POST /@connections/{connectionId}',
  },
  {
    title: 'Connection and push flow of an API Gateway WebSocket API',
    desc: 'On connect, the $connect Lambda stores the connectionId in DynamoDB. Messages are handled by routes, the server pushes through the @connections callback URL, and $disconnect runs on close.',
    who: ['Client', 'API Gateway', 'Lambda', 'DynamoDB'],
    c1: 'open connection', save: 'store connectionId', send: 'message', route: '$default / custom', push: 'server push',
    note: 'Push: POST /@connections/{connectionId}',
  });

// ── saa-c03 w11: MGN 과 DRS ───────────────────────────────
C('saa-c03-w11-mgn-vs-drs', 'saa-c03/week11/day4', 740, 300,
  (o) => {
    const row = (y, color, head, st, ec2, after, rep, boot) =>
      text(14, y, head, { cls: 'h', color, anchor: 'start' }) +
      box(14, y + 14, 130, 62, T.muted, [o.src]) +
      box(222, y + 14, 150, 62, color, st) +
      box(450, y + 14, 110, 62, color, ec2) +
      box(586, y + 14, 140, 62, color, after, { dashed: true }) +
      arrow([[144, y + 45], [219, y + 45]], color) +
      arrow([[372, y + 45], [447, y + 45]], color) +
      arrow([[560, y + 45], [583, y + 45]], color) +
      text(183, y + 36, rep, { color }) + text(411, y + 36, boot, { color });
    return (
      row(28, T.accent, o.mgnHead, o.staging, ['EC2'], o.mgnAfter, o.rep, o.cut) +
      row(146, T.warn, o.drsHead, o.staging, ['EC2'], o.drsAfter, o.always, o.fail) +
      text(370, 278, o.note)
    );
  },
  {
    title: 'MGN 과 DRS: 같은 블록 복제, 다른 목적',
    desc: 'MGN 은 블록 복제 후 컷오버로 EC2 를 띄우고 원본을 폐기한다. DRS 는 원본을 계속 운영하며 상시 복제하다가 장애 때만 EC2 를 기동한다.',
    src: '소스 서버', staging: ['스테이징 영역', 'AWS'], mgnHead: 'MGN — 마이그레이션', drsHead: 'DRS — 재해 복구',
    rep: '블록', always: '상시', cut: '컷오버', fail: '장애 시',
    mgnAfter: ['원본 폐기', '일회성'], drsAfter: ['원본 계속 운영', '평상시 대기'],
    note: '데이터센터 영구 이전은 MGN, 운영은 두고 DR 대비면 DRS',
  },
  {
    title: 'MGN and DRS: same block replication, different purpose',
    desc: 'MGN replicates blocks, cuts over to EC2 and retires the source. DRS keeps the source running with continuous replication and launches EC2 only on failure.',
    src: 'Source server', staging: ['Staging area', 'in AWS'], mgnHead: 'MGN — migration', drsHead: 'DRS — disaster recovery',
    rep: 'blocks', always: 'always', cut: 'cutover', fail: 'failure',
    mgnAfter: ['source retired', 'one-time'], drsAfter: ['source runs on', 'standby'],
    note: 'Move a data center for good: MGN. Keep running and prepare for DR: DRS',
  });

// ── saa-c03 w11: 통합 아키텍처 ────────────────────────────
C('saa-c03-w11-integrated-architecture', 'saa-c03/week11/day5', 740, 540,
  (o) =>
    zone(14, 14, 712, 180, T.accent, o.a) +
    box(30, 48, 180, 48, T.violet, ['Route 53 Alias', 'example.com']) +
    box(244, 48, 110, 48, T.accent, ['CloudFront']) +
    box(388, 48, 80, 48, T.accent, ['ALB']) +
    box(502, 48, 208, 48, T.accent, ['ECS', o.asg]) +
    arrow([[210, 72], [241, 72]], T.accent) +
    arrow([[354, 72], [385, 72]], T.accent) +
    arrow([[468, 72], [499, 72]], T.accent) +
    box(30, 124, 180, 54, T.ok, ['AWS Backup', o.vault]) +
    box(244, 124, 224, 54, T.ok, ['S3 Standard', '3+ AZ']) +
    box(502, 124, 208, 54, T.ok, ['Aurora Global Writer', o.rpo]) +
    arrow([[606, 96], [606, 121]], T.accent) +
    zone(14, 236, 712, 112, T.violet, o.b) +
    box(30, 270, 180, 62, T.violet, ['ALB → ECS', o.small]) +
    box(244, 270, 224, 62, T.violet, [o.s3copy]) +
    box(502, 270, 208, 62, T.violet, ['Aurora Global Reader', o.promote]) +
    arrow([[356, 178], [356, 267]], T.ok) +
    arrow([[606, 178], [606, 267]], T.ok) +
    text(366, 222, 'CRR', { cls: 't', color: T.ok, anchor: 'start' }) +
    text(596, 222, o.async, { color: T.ok, anchor: 'end' }) +
    text(130, 222, o.failover, { color: T.warn }) +
    zone(14, 364, 712, 162, T.warn, o.mig) +
    [0, 1, 2, 3].map((i) => {
      const y = 396 + i * 31;
      return box(30, y, 190, 26, T.muted, [o.from[i]]) + box(510, y, 200, 26, T.warn, [o.to[i]]) +
        arrow([[220, y + 13], [507, y + 13]], T.warn) + text(364, y + 9, o.via[i], { color: T.warn });
    }).join(''),
  {
    title: '멀티 리전 DR 과 마이그레이션을 합친 아키텍처',
    desc: 'Region A 는 Route 53, CloudFront, ALB, ECS, Aurora Writer 로 운영하고 S3 와 Aurora 를 Region B 의 축소 스택에 비동기 복제한다. 온프레미스는 DMS, MGN, DataSync, Snowball 네 경로로 들어온다.',
    a: 'Region A (Primary, 운영)', asg: 'Auto Scaling · 다중 AZ', vault: 'Vault Lock · 별도 계정', rpo: 'RPO ~1초',
    b: 'Region B (DR, Warm Standby)', s3copy: 'S3 복제본', small: '상시 · 축소 → 장애 시 확장', promote: '장애 시 수 분 내 승격',
    async: '비동기 복제', failover: 'Route 53 Failover / ARC', mig: '온프레미스 이관 경로',
    from: ['DB (Oracle)', 'VM 200대', '파일 (NFS)', '페타바이트 오프라인'],
    via: ['SCT + DMS (CDC)', 'MGN (블록 복제)', 'DataSync (대역폭 충분)', 'Snowball Edge Cluster'],
    to: ['Aurora', 'EC2', 'S3', 'S3'],
  },
  {
    title: 'Multi-Region DR and migration in one architecture',
    desc: 'Region A runs Route 53, CloudFront, ALB, ECS and an Aurora writer and replicates S3 and Aurora asynchronously to a scaled-down stack in Region B. On-premises data arrives by DMS, MGN, DataSync and Snowball.',
    a: 'Region A (Primary, production)', asg: 'Auto Scaling · multi-AZ', vault: 'Vault Lock · other account', rpo: 'RPO ~1s',
    b: 'Region B (DR, Warm Standby)', s3copy: 'S3 replica', small: 'always on, small → scale up', promote: 'promote in minutes on failure',
    async: 'asynchronous', failover: 'Route 53 Failover / ARC', mig: 'Migration paths from on-premises',
    from: ['DB (Oracle)', '200 VMs', 'Files (NFS)', 'Petabytes, offline'],
    via: ['SCT + DMS (CDC)', 'MGN (block replication)', 'DataSync (ample bandwidth)', 'Snowball Edge Cluster'],
    to: ['Aurora', 'EC2', 'S3', 'S3'],
  });

// ── clf-c02 w1: 배포 모델 ─────────────────────────────────
C('clf-c02-w1-deployment-models', 'clf-c02/week1/day1', 740, 304,
  (o) =>
    zone(14, 14, 190, 250, T.accent, o.pub) +
    zone(220, 14, 190, 250, T.violet, o.priv) +
    zone(426, 14, 300, 250, T.ok, o.hyb) +
    box(30, 56, 158, 56, T.accent, ['AWS', o.res]) +
    [0, 1, 2].map((i) => box(30 + i * 55, 190, 48, 40, T.muted, [o.cust[i]]) + arrow([[54 + i * 55, 190], [54 + i * 55, 115]], T.accent)).join('') +
    box(236, 56, 158, 56, T.violet, [o.cloud, o.only]) +
    box(236, 180, 158, 56, T.muted, [o.org]) +
    arrow([[315, 180], [315, 115]], T.violet) +
    box(440, 100, 112, 80, T.muted, [o.dc, o.dcSub]) +
    box(600, 100, 112, 80, T.accent, [o.pubShort, o.cloudShort]) +
    arrow([[552, 140], [597, 140]], T.ok, { both: true }) +
    text(576, 208, o.link, { color: T.ok }) +
    text(109, 252, o.shared) +
    text(315, 252, o.dedicated) +
    text(576, 252, o.mixed) +
    text(370, 290, o.note),
  {
    title: '클라우드의 3가지 배포 모델',
    desc: '퍼블릭은 여러 고객이 공급자 자원을 함께 쓰고, 프라이빗은 한 조직이 전용으로 쓰며, 하이브리드는 사내 환경과 퍼블릭 클라우드를 연결해 함께 쓴다.',
    pub: '퍼블릭', priv: '프라이빗', hyb: '하이브리드', res: '공급자 자원', cust: ['고객', '고객', '고객'],
    cloud: '전용 클라우드', only: '한 조직만 사용', org: '한 조직', dc: '사내 환경', dcSub: '데이터센터', pubShort: '퍼블릭', cloudShort: '클라우드',
    link: '연결', shared: '여러 고객이 함께', dedicated: '전용', mixed: '둘을 연결해 함께 사용',
    note: '멀티 클라우드(여러 공급자 사용)는 하이브리드와 다른 개념',
  },
  {
    title: 'The three cloud deployment models',
    desc: 'Public cloud shares a provider among many customers, private cloud is dedicated to one organization, and hybrid connects the internal environment with the public cloud.',
    pub: 'Public', priv: 'Private', hyb: 'Hybrid', res: 'provider resources', cust: ['Org', 'Org', 'Org'],
    cloud: 'Dedicated cloud', only: 'one organization', org: 'One organization', dc: 'Internal', dcSub: 'data center', pubShort: 'Public', cloudShort: 'cloud',
    link: 'connected', shared: 'shared by many', dedicated: 'exclusive use', mixed: 'connected and used together',
    note: 'Multi-cloud (several providers) is a different concept from hybrid',
  });

// ── clf-c02 w2: NAT 게이트웨이 ────────────────────────────
C('clf-c02-w2-nat-gateway', 'clf-c02/week2/day3', 740, 262,
  (o) =>
    zone(14, 14, 506, 200, T.accent, 'VPC') +
    zone(30, 48, 200, 148, T.violet, o.priv) +
    zone(262, 48, 242, 148, T.ok, o.pub) +
    box(52, 90, 156, 56, T.violet, [o.db]) +
    box(276, 90, 120, 56, T.ok, ['NAT', o.gw]) +
    box(440, 90, 56, 56, T.accent, ['IGW']) +
    box(600, 90, 126, 56, T.muted, [o.inet]) +
    arrow([[208, 108], [273, 108]], T.ok) +
    arrow([[396, 108], [437, 108]], T.ok) +
    arrow([[496, 108], [597, 108]], T.ok) +
    arrow([[597, 130], [499, 130]], T.axis, { dashed: true }) +
    arrow([[440, 130], [399, 130]], T.axis, { dashed: true }) +
    arrow([[276, 130], [211, 130]], T.axis, { dashed: true }) +
    arrow([[663, 146], [663, 178], [562, 178]], T.danger, { dashed: true }) +
    text(550, 183, '✕', { cls: 'h', color: T.danger }) +
    text(620, 204, o.noIn, { color: T.danger }) +
    text(370, 242, o.legend),
  {
    title: 'NAT 게이트웨이를 거쳐 나가는 길',
    desc: '프라이빗 서브넷의 DB 서버는 퍼블릭 서브넷의 NAT 게이트웨이와 인터넷 게이트웨이를 거쳐 나가고 응답을 받지만, 인터넷에서 먼저 접속할 수는 없다.',
    priv: '프라이빗 서브넷', pub: '퍼블릭 서브넷', db: 'DB 서버', gw: '게이트웨이', inet: '인터넷', noIn: '먼저 접속 불가',
    legend: '실선 = 안에서 시작한 요청 · 점선 = 그 응답',
  },
  {
    title: 'Going out through a NAT gateway',
    desc: 'A DB server in a private subnet goes out through a NAT gateway in a public subnet and the internet gateway and gets responses, but the internet cannot initiate a connection to it.',
    priv: 'Private subnet', pub: 'Public subnet', db: 'DB server', gw: 'gateway', inet: 'Internet', noIn: 'cannot initiate',
    legend: 'solid = request started inside · dashed = its response',
  });

// ── clf-c02 w2: CloudFront 와 Global Accelerator ──────────
C('clf-c02-w2-cloudfront-vs-ga', 'clf-c02/week2/day4', 740, 290,
  (o) => {
    const row = (y, color, head, edge, l1, dashed) =>
      text(14, y, head, { cls: 'h', color, anchor: 'start' }) +
      box(14, y + 14, 120, 60, T.muted, [o.user]) +
      box(228, y + 14, 220, 60, color, edge) +
      box(590, y + 14, 136, 60, T.violet, [o.origin]) +
      arrow([[134, y + 44], [225, y + 44]], color) +
      arrow([[448, y + 44], [587, y + 44]], color, { dashed }) +
      text(519, y + 34, l1, { color });
    return (
      row(28, T.accent, 'CloudFront', o.cf, o.cfLine, true) +
      row(150, T.ok, 'Global Accelerator', o.ga, o.gaLine, false) +
      text(370, 270, o.note)
    );
  },
  {
    title: 'CloudFront 와 Global Accelerator 비교',
    desc: 'CloudFront 는 콘텐츠 복사본을 엣지에 두고 거기서 응답한다. Global Accelerator 는 복사하지 않고 가까운 엣지로 들어가 AWS 전용망을 타고 원본 리전까지 간다.',
    user: '사용자', origin: '원본 리전', cf: ['가까운 엣지', '복사본을 두고 응답'], ga: ['가까운 엣지', '복사 없이 통과'],
    cfLine: '없을 때 원본', gaLine: 'AWS 전용망', note: '캐싱이면 CloudFront, 캐싱할 것 없는 실시간·비HTTP 면 Global Accelerator',
  },
  {
    title: 'CloudFront versus Global Accelerator',
    desc: 'CloudFront keeps copies of content at the edge and answers from there. Global Accelerator copies nothing: users enter a nearby edge and travel the AWS network to the origin Region.',
    user: 'User', origin: 'Origin Region', cf: ['Nearby edge', 'answers from a copy'], ga: ['Nearby edge', 'passes through, no copy'],
    cfLine: 'origin if absent', gaLine: 'AWS network', note: 'Caching: CloudFront. Real-time or non-HTTP with nothing to cache: GA',
  });

// ── clf-c02 w3: Elastic Beanstalk ─────────────────────────
C('clf-c02-w3-beanstalk-flow', 'clf-c02/week3/day4', 740, 300,
  (o) =>
    box(14, 40, 150, 60, T.muted, [o.dev]) +
    box(224, 40, 200, 60, T.accent, ['Elastic Beanstalk', o.std]) +
    box(484, 40, 200, 60, T.violet, ['CloudFormation', o.inner]) +
    arrow([[164, 70], [221, 70]], T.accent) +
    arrow([[424, 70], [481, 70]], T.violet) +
    text(193, 60, o.up, { color: T.accent }) +
    arrow([[584, 100], [584, 133]], T.violet) +
    zone(224, 136, 502, 112, T.ok, o.env) +
    box(244, 170, 140, 56, T.ok, [o.lb]) +
    box(404, 170, 140, 56, T.ok, ['EC2']) +
    box(564, 170, 146, 56, T.ok, ['Auto Scaling', o.health]) +
    arrow([[384, 198], [401, 198]], T.ok) +
    arrow([[564, 198], [547, 198]], T.ok) +
    box(14, 168, 150, 60, T.muted, [o.users]) +
    arrow([[164, 198], [241, 198]], T.ok) +
    text(370, 278, o.note),
  {
    title: 'Elastic Beanstalk 가 환경을 만드는 흐름',
    desc: '개발자가 코드를 올리면 Beanstalk 이 내부의 CloudFormation 으로 로드 밸런서, EC2, Auto Scaling 을 만들고 사용자가 로드 밸런서로 접속한다.',
    dev: '개발자', std: '표준 환경 구성', inner: '실제로 리소스 생성', up: '코드',
    env: '자동으로 만들어지는 환경', lb: '로드 밸런서', health: '상태 모니터링', users: '사용자',
    note: '만들어진 리소스는 직접 들여다보고 조정할 수 있다',
  },
  {
    title: 'How Elastic Beanstalk builds an environment',
    desc: 'A developer uploads code, Beanstalk uses CloudFormation underneath to create a load balancer, EC2 and Auto Scaling, and users connect through the load balancer.',
    dev: 'Developer', std: 'standard environment', inner: 'creates the resources', up: 'code',
    env: 'Environment created automatically', lb: 'Load balancer', health: 'health checks', users: 'Users',
    note: 'You can still inspect and adjust the created resources',
  });
