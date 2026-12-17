// group4 우선순위 B 그림(+ linux-master 영문판). 실행: node scripts/diagrams/build.mjs specs-b4.mjs
import { flowDown, branch, util, T } from './render.mjs';

const { esc, shell, ARROW } = util;
const AWS = 'content/aws-certs';

// ---------- 공용 조각 ----------
const MARK = ARROW(T.axis);
const box = (x, y, w, h, c, lines = [], cls = 't') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-opacity=".6"/>` +
  lines.map((s, i) => text(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, i ? 'm' : cls)).join('');
const text = (x, y, s, cls = 'm', anchor = 'middle', fill) =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${fill ? ` style="fill:${fill}"` : ''}>${esc(s)}</text>`;
const arrow = (x1, y1, x2, y2, { dashed, color, both } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color || T.axis}" stroke-width="1.6"${dashed ? ' stroke-dasharray="5 4"' : ''} marker-end="url(#a-${T.axis.slice(1)})"${both ? ` marker-start="url(#a-${T.axis.slice(1)})"` : ''}/>`;
const svg = (w, h, t, body) => shell(w, h, MARK + body, { title: t.title, desc: t.desc });

/** 시퀀스 그림. rows: [from, to, 글자, {dashed,color}] 또는 {note, color} */
function sequence(t, { actors, rows, w = 700, edge = 110 }) {
  const step = 40, top = 62;
  const h = top + rows.length * step + 20;
  const xs = actors.map((_, i) => edge + (i * (w - edge * 2)) / (actors.length - 1));
  let body = '';
  actors.forEach((a, i) => {
    body += box(xs[i] - 90, 16, 180, 34, T.accent, [a], 'h');
    body += `<line class="ln" x1="${xs[i]}" y1="50" x2="${xs[i]}" y2="${h - 12}" stroke-dasharray="3 4"/>`;
  });
  rows.forEach((r, k) => {
    const y = top + k * step;
    if (!Array.isArray(r)) {
      body += `<rect x="24" y="${y + 4}" width="${w - 48}" height="28" rx="4" fill="${T.bg}" stroke="${r.color || T.warn}" stroke-opacity=".6"/>`;
      body += text(w / 2, y + 23, r.note, 'm', 'middle', r.color || T.warn);
      return;
    }
    const [from, to, label, o = {}] = r;
    const x1 = xs[from], x2 = xs[to], d = Math.sign(x2 - x1);
    body += arrow(x1 + d * 4, y + 26, x2 - d * 4, y + 26, o);
    body += text((x1 + x2) / 2, y + 18, label, 'm', 'middle', o.color);
  });
  return svg(w, h, t, body);
}

// ---------- DEA ----------
const zoneMap = (t) => () => {
  let body = text(20, 28, t.query, 'h', 'start', T.warn);
  const row = (y, head, ranges, read, color) => {
    body += text(20, y - 10, head, 't', 'start');
    ranges.forEach((r, i) => {
      const x = 20 + i * 134, on = read[i];
      body += box(x, y, 126, 62, on ? color : T.axis, [`${t.block} ${i + 1}`, r, on ? t.read : t.skip], 'm');
    });
  };
  row(72, t.sorted, ['2021 ~ 2021', '2022 ~ 2022', '2023 ~ 2023', '2024 ~ 2024', '2025 ~ 2025'], [0, 0, 0, 1, 0], T.ok);
  row(178, t.unsorted, Array(5).fill('2021 ~ 2025'), [1, 1, 1, 1, 1], T.danger);
  body += text(20, 268, t.foot, 'm', 'start');
  return svg(700, 284, t, body);
};

const spectrum = (t) => () => {
  let body = `<rect x="16" y="16" width="668" height="92" rx="7" fill="${T.accent}" fill-opacity=".05" stroke="${T.accent}" stroke-opacity=".45"/>`;
  body += text(30, 38, t.cluster, 'h', 'start', T.accent);
  body += box(40, 50, 260, 44, T.violet, [t.internal]);
  body += box(400, 50, 260, 44, T.accent, [t.join]);
  body += arrow(302, 72, 396, 72);
  body += box(400, 150, 260, 54, T.warn, t.layer);
  body += box(400, 250, 260, 54, T.ok, t.s3);
  body += box(40, 150, 260, 54, T.violet, t.catalog);
  body += arrow(530, 248, 530, 208) + text(540, 232, t.scan, 'm', 'start');
  body += arrow(530, 148, 530, 98) + text(540, 130, t.back, 'm', 'start');
  body += arrow(302, 177, 396, 177, { dashed: true }) + text(349, 168, t.def);
  return svg(700, 324, t, body);
};

const federated = (t) => () => {
  let body = box(200, 16, 300, 54, T.accent, t.athena, 'h');
  body += box(40, 134, 280, 54, T.warn, t.lambda);
  body += box(40, 254, 134, 48, T.violet, ['RDS']);
  body += box(186, 254, 134, 48, T.violet, ['DynamoDB']);
  body += box(410, 254, 250, 48, T.ok, t.s3);
  body += arrow(270, 72, 190, 130) + text(218, 100, t.push, 'm', 'end');
  body += arrow(130, 190, 110, 250) + arrow(230, 190, 250, 250);
  body += text(180, 222, t.query);
  body += arrow(535, 252, 430, 74) + text(498, 160, t.direct, 'm', 'start');
  return svg(700, 318, t, body);
};

// ---------- MLS ----------
const roc = (t) => () => {
  const L = 80, TOP = 30, S = 260;
  const X = (v) => L + v * S, Y = (v) => TOP + (1 - v) * S;
  let body = `<line class="ln" x1="${L}" y1="${TOP - 8}" x2="${L}" y2="${Y(0)}"/><line class="ln" x1="${L}" y1="${Y(0)}" x2="${X(1) + 10}" y2="${Y(0)}"/>`;
  body += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="${T.muted}" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  body += `<path d="M${X(0)},${Y(0)} C${X(0.04)},${Y(0.7)} ${X(0.3)},${Y(0.98)} ${X(1)},${Y(1)}" fill="none" stroke="${T.accent}" stroke-width="2.6"/>`;
  body += `<circle cx="${X(0)}" cy="${Y(0)}" r="5" fill="${T.warn}"/><circle cx="${X(1)}" cy="${Y(1)}" r="5" fill="${T.warn}"/><circle cx="${X(0)}" cy="${Y(1)}" r="4" fill="${T.ok}"/>`;
  body += text(L - 8, TOP - 14, 'TPR', 't');
  body += text(X(1), Y(0) + 20, 'FPR', 't');
  body += text(X(0) + 8, Y(0) + 20, t.start, 'm', 'start', T.warn);
  body += text(X(1) + 12, Y(1) + 4, t.end, 'm', 'start', T.warn);
  body += text(X(0) + 10, Y(1) - 8, t.perfect, 'm', 'start', T.ok);
  body += text(X(1) + 12, Y(0.82), t.good, 't', 'start', T.accent);
  body += text(X(1) + 12, Y(0.55), t.random, 'm', 'start');
  body += text(X(1) + 12, Y(0.32), t.move1, 't', 'start', T.warn);
  body += text(X(1) + 12, Y(0.32) + 20, t.move2, 'm', 'start');
  return svg(640, 330, t, body);
};

// ---------- linux-master ----------
const kernels = (t) => () => {
  let body = text(180, 30, t.mono, 'h') + text(520, 30, t.micro, 'h');
  body += text(18, 62, t.user, 'm', 'start') + text(18, 168, t.kernel, 'm', 'start');
  body += `<line class="ln" x1="16" y1="145" x2="684" y2="145" stroke-dasharray="6 4"/>`;
  body += box(30, 74, 300, 52, T.violet, [t.apps]);
  body += `<rect x="30" y="178" width="300" height="116" rx="6" fill="${T.accent}" fill-opacity=".06" stroke="${T.accent}" stroke-opacity=".55"/>`;
  t.parts.forEach((p, i) => (body += box(40 + (i % 2) * 145, 190 + Math.floor(i / 2) * 50, 135, 40, T.accent, [p])));
  body += text(180, 314, t.call);
  body += box(370, 74, 90, 52, T.violet, [t.app]);
  body += box(468, 74, 100, 52, T.warn, t.fs);
  body += box(576, 74, 100, 52, T.warn, t.drv);
  body += arrow(462, 100, 466, 100, {}) + arrow(570, 100, 574, 100, {});
  body += box(370, 206, 306, 60, T.accent, t.core);
  body += arrow(415, 128, 415, 202, { both: true }) + arrow(518, 128, 518, 202, { both: true }) + arrow(626, 128, 626, 202, { both: true });
  body += text(523, 314, t.ipc);
  return svg(700, 332, t, body);
};

const mbrGpt = (t) => () => {
  let body = text(20, 28, t.mbr, 'h', 'start');
  body += box(20, 40, 110, 70, T.warn, t.sector, 'm');
  [1, 2, 3].forEach((n, i) => (body += box(136 + i * 86, 40, 80, 70, T.accent, [t.primary, String(n)], 'm')));
  body += `<rect x="396" y="40" width="284" height="70" rx="5" fill="${T.violet}" fill-opacity=".07" stroke="${T.violet}" stroke-opacity=".6"/>`;
  body += text(538, 56, t.extended, 'm');
  [0, 1, 2].forEach((i) => (body += box(404 + i * 90, 64, 86, 38, T.violet, [i === 2 ? '…' : `${t.logical} ${i + 5}`], 'm')));
  body += text(20, 130, t.mbrNote, 'm', 'start');
  body += text(20, 172, 'GPT', 'h', 'start');
  body += box(20, 184, 130, 70, T.warn, t.head, 'm');
  body += box(156, 184, 388, 70, T.accent, t.parts, 'm');
  body += box(550, 184, 130, 70, T.warn, t.backup, 'm');
  body += text(20, 274, t.gptNote, 'm', 'start');
  return svg(700, 290, t, body);
};

const pathTree = (nodes, edges, moves, notes, height) => (t) => () => {
  const W = 130, H = 34;
  let body = '';
  edges.forEach(([a, b]) => {
    body += `<line class="ln" x1="${nodes[a][0]}" y1="${nodes[a][1] + H}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"/>`;
  });
  Object.entries(nodes).forEach(([, [x, y, label, kind]]) => {
    const c = kind === 'here' ? T.warn : kind === 'file' ? T.ok : T.accent;
    body += box(x - W / 2, y, W, H, c, [label]);
  });
  moves.forEach(({ d, color }) => {
    body += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#a-${T.axis.slice(1)})"/>`;
  });
  body += text(nodes.cwd[0] + W / 2 + 8, nodes.cwd[1] + 22, t.here, 'm', 'start', T.warn);
  notes.forEach((color, i) => (body += text(20, height - 18 - (notes.length - 1 - i) * 20, t.notes[i], 'm', 'start', color)));
  return svg(700, height, t, body);
};

const lm1Path = pathTree(
  {
    root: [330, 16, '/'],
    home: [330, 80, 'home'],
    user: [330, 144, 'user'],
    cwd: [200, 216, 'docs', 'here'],
    photos: [470, 216, 'photos'],
    report: [200, 288, 'report.txt', 'file'],
  },
  [['root', 'home'], ['home', 'user'], ['user', 'cwd'], ['user', 'photos'], ['cwd', 'report']],
  [
    { d: 'M230,214 Q250,166 263,166', color: T.violet },
    { d: 'M397,166 Q455,170 468,212', color: T.violet },
    { d: 'M150,252 Q110,280 132,302', color: T.ok },
  ],
  [T.violet, T.ok, T.accent],
  404,
);

const lm2Path = pathTree(
  {
    root: [350, 16, '/'],
    home: [350, 80, 'home'],
    cwd: [220, 152, 'user', 'here'],
    user2: [500, 152, 'user2'],
    docs: [220, 224, 'docs'],
    b: [500, 224, 'b.txt', 'file'],
    a: [220, 296, 'a.txt', 'file'],
  },
  [['root', 'home'], ['home', 'cwd'], ['home', 'user2'], ['cwd', 'docs'], ['user2', 'b'], ['docs', 'a']],
  [
    { d: 'M248,150 Q262,100 283,97', color: T.violet },
    { d: 'M417,97 Q478,104 495,148', color: T.violet },
    { d: 'M567,180 Q600,206 567,236', color: T.violet },
    { d: 'M154,178 Q108,240 154,308', color: T.ok },
  ],
  [T.accent, T.ok, T.violet],
  412,
);

const quota = (t) => () => {
  const soft = 170, hard = 80;
  let body = `<line class="ln" x1="70" y1="30" x2="70" y2="240"/><line class="ln" x1="70" y1="240" x2="680" y2="240"/>`;
  body += `<rect x="260" y="30" width="270" height="210" fill="${T.warn}" fill-opacity=".08"/>`;
  body += `<rect x="530" y="30" width="140" height="210" fill="${T.danger}" fill-opacity=".1"/>`;
  [[hard, 'hard', T.danger], [soft, 'soft', T.warn]].forEach(([y, l, c]) => {
    body += `<line x1="70" y1="${y}" x2="670" y2="${y}" stroke="${c}" stroke-width="1.6" stroke-dasharray="6 4"/>` + text(62, y + 4, l, 't', 'end', c);
  });
  body += `<path d="M70,225 L260,170 L360,130 L440,142 L530,125 L670,125" fill="none" stroke="${T.accent}" stroke-width="2.4"/>`;
  body += text(395, 50, t.grace, 't', 'middle', T.warn) + text(395, 68, t.graceSub);
  body += text(600, 50, t.expired, 't', 'middle', T.danger) + text(600, 68, t.expiredSub);
  body += text(78, hard - 8, t.hardNote, 'm', 'start', T.danger);
  body += text(70, 22, t.y) + text(680, 260, t.x, 'm', 'end');
  return svg(700, 272, t, body);
};

const sourceBuild = (t) => () =>
  flowDown({
    title: t.title,
    desc: t.desc,
    w: 660,
    steps: t.steps.map(([label, sub, note], i) => ({ label, sub, note, color: i === 3 ? T.ok : T.accent })),
  });

const tcp = (t) => () =>
  sequence(t, {
    actors: t.actors,
    rows: [
      { note: t.open, color: T.accent },
      [0, 1, 'SYN'],
      [1, 0, 'SYN / ACK'],
      [0, 1, 'ACK'],
      { note: t.close, color: T.warn },
      [0, 1, 'FIN'],
      [1, 0, 'ACK'],
      [1, 0, 'FIN'],
      [0, 1, 'ACK'],
      { note: t.udp, color: T.violet },
      [0, 1, t.datagram, { dashed: true }],
    ],
  });

const traceroute = (t) => () =>
  sequence(t, {
    actors: t.actors,
    w: 800,
    rows: [
      [0, 1, 'TTL=1'],
      [1, 0, t.exceeded, { dashed: true, color: T.warn }],
      [0, 2, 'TTL=2'],
      [2, 0, t.exceeded, { dashed: true, color: T.warn }],
      [0, 3, 'TTL=3'],
      [3, 0, t.exceeded, { dashed: true, color: T.warn }],
      { note: t.foot, color: T.accent },
    ],
    edge: 100,
  });

const arp = (t) => () => {
  let body = text(20, 28, t.same, 'h', 'start');
  body += box(20, 62, 170, 90, T.accent, t.me);
  body += box(510, 40, 170, 54, T.ok, t.target);
  body += box(510, 122, 170, 54, T.axis, t.other);
  body += arrow(192, 74, 506, 54) + text(345, 46, t.ask);
  body += arrow(508, 82, 194, 102, { dashed: true, color: T.ok }) + text(355, 114, t.reply, 'm', 'middle', T.ok);
  body += arrow(192, 138, 506, 154) + text(335, 166, t.ask2);
  body += `<line class="ln" x1="20" y1="200" x2="680" y2="200" stroke-dasharray="4 4"/>`;
  body += text(20, 228, t.remote, 'h', 'start');
  body += box(20, 242, 170, 54, T.accent, t.me);
  body += box(265, 242, 170, 54, T.warn, t.gw);
  body += box(510, 242, 170, 54, T.violet, t.far);
  body += arrow(192, 269, 261, 269, { both: true }) + arrow(437, 269, 506, 269);
  body += text(227, 318, t.gwArp, 'm', 'middle', T.warn) + text(472, 318, t.route);
  return svg(700, 334, t, body);
};

const soa = (t) => () =>
  sequence(t, {
    actors: ['Secondary', 'Primary'],
    edge: 130,
    rows: [
      { note: t.refresh, color: T.accent },
      [0, 1, t.ask],
      [1, 0, t.answer, { dashed: true }],
      [0, 1, t.xfer],
      [1, 0, t.zone, { dashed: true, color: T.ok }],
      { note: t.retry, color: T.warn },
      [0, 1, t.again, { dashed: true, color: T.warn }],
      { note: t.expire, color: T.danger },
    ],
  });

const sshKey = (t) => () =>
  sequence(t, {
    actors: t.actors,
    w: 720,
    edge: 130,
    rows: [
      [1, 0, t.hostkey],
      { note: t.known, color: T.violet },
      [0, 1, t.request],
      { note: t.auth, color: T.violet },
      [1, 0, t.challenge],
      [0, 1, t.respond],
      { note: t.verify, color: T.ok },
      [1, 0, t.login, { color: T.ok }],
    ],
  });

const nfs = (t) => () =>
  sequence(t, {
    actors: [t.client, 'rpcbind (111)', 'mountd / nfsd'],
    w: 760,
    edge: 110,
    rows: [
      { note: t.v3, color: T.accent },
      [0, 1, t.ask],
      [1, 0, t.port, { dashed: true }],
      [0, 2, t.mount],
      [2, 0, t.data, { dashed: true }],
      { note: t.v4, color: T.ok },
      [0, 2, t.direct, { color: T.ok }],
    ],
  });

const logrotate = (t) => () => {
  let body = text(20, 28, t.head, 'h', 'start');
  const names = ['myapp.log', 'myapp.log.1', 'myapp.log.2.gz', 'myapp.log.3.gz', 'myapp.log.4.gz'];
  const subs = [t.live, t.plain, t.gz, t.gz, t.gz];
  names.forEach((n, i) => {
    const x = 20 + i * 138;
    body += box(x, 92, 120, 56, i === 0 ? T.ok : i === 1 ? T.accent : T.violet, [n, subs[i]], 'm');
    if (i < 4) body += arrow(x + 122, 120, x + 136, 120);
  });
  body += box(20, 40, 120, 30, T.ok, [t.create], 'm') + arrow(80, 70, 80, 88);
  body += arrow(632, 150, 632, 178) + box(532, 182, 160, 40, T.danger, [t.drop], 'm');
  body += text(20, 206, t.post, 'm', 'start');
  return svg(710, 238, t, body);
};

const gateway = (t) => () =>
  branch({
    title: t.title,
    desc: t.desc,
    input: { label: t.input[0], sub: t.input[1] },
    condition: t.cond,
    yes: { edge: t.yes[0], label: t.yes[1], sub: t.yes[2] },
    no: { edge: t.no[0], label: t.no[1], sub: t.no[2] },
  });

// ---------- linux-master A 그림의 영문판 ----------
const aclEn = () =>
  flowDown({
    title: 'ACL permission check order',
    desc: 'Owner, named user, owning group and named groups, then other. Named user and group permissions are capped by the mask.',
    w: 660,
    steps: [
      { label: '① Is it the file owner?', note: 'yes → owner permissions', edge: 'no' },
      { label: '② In a named user ACL?', sub: 'capped by the mask', note: 'yes → that entry', edge: 'no', color: T.warn },
      { label: '③ Owning or named group?', sub: 'capped by the mask', note: 'yes → from those entries', edge: 'no', color: T.warn },
      { label: '④ Matched nothing', note: 'other permissions apply', color: T.violet },
    ],
  });

function inodeEn() {
  let body = text(95, 30, 'Directory', 'h') + text(304, 30, 'inode', 'h') + text(750, 30, 'Data', 'h');
  body += box(20, 62, 150, 56, T.violet, ['file name', '→ inode number']);
  body += arrow(172, 90, 204, 90);
  body += `<rect x="208" y="46" width="192" height="276" rx="6" fill="${T.accent}" fill-opacity=".06" stroke="${T.accent}" stroke-opacity=".55"/>`;
  ['type · mode · UID/GID', 'link count · size', 'atime · mtime · ctime'].forEach((s, i) => (body += text(304, 68 + i * 19, s)));
  ['12 direct pointers', 'single indirect', 'double indirect', 'triple indirect'].forEach((label, depth) => {
    const y = 132 + depth * 46;
    body += box(220, y, 168, 34, T.accent, [label]);
    let from = 388;
    for (let k = 0; k < depth; k++) {
      const x = 416 + k * 100;
      body += arrow(from + 2, y + 17, x - 4, y + 17) + box(x, y, 82, 34, T.warn, ['pointers'], 'm');
      from = x + 82;
    }
    body += arrow(from + 2, y + 17, 714, y + 17) + box(718, y, 64, 34, T.ok, ['block'], 'm');
  });
  body += text(20, 348, 'The inode has no file name; the parent directory holds it. This is the ext2/3 layout; ext4 uses extents.', 'm', 'start');
  return svg(800, 372, { title: 'inode and data block pointers', desc: 'A file name in a directory points to an inode number; the inode holds metadata and finds data blocks through 12 direct, single, double and triple indirect pointers.' }, body);
}

// ---------- 문구와 등록 ----------
export const specs = {};
/** ko 원문 경로를 주면 en/ 판을 함께 등록한다 */
function add(key, lesson, make, ko, en) {
  specs[key] = { src: `${AWS}/${lesson}.md`, svg: make(ko) };
  specs[`en/${key}`] = { src: `content/en/${lesson}.md`, svg: make(en) };
}

add('dea-c01-w7-zone-map', 'dea-c01/week7/day1', zoneMap,
  { title: 'zone map 과 정렬 키', desc: '정렬된 테이블은 조건 범위와 겹치는 블록만 읽고, 정렬되지 않은 테이블은 블록마다 최소·최대 범위가 넓어 모두 읽는다.', query: '조건: 2024년 3월 한 달 (예시: 5년치 데이터)', block: '블록', read: '읽음', skip: '건너뜀', sorted: '날짜로 정렬: 블록별 최소~최대가 좁다', unsorted: '정렬 안 됨: 블록마다 최소~최대가 넓다', foot: '블록 = 1MB. 블록마다 기록한 최소·최대값이 zone map 이다.' },
  { title: 'Zone maps and the sort key', desc: 'A sorted table reads only blocks overlapping the filter range; an unsorted table has wide min/max ranges and reads them all.', query: 'Filter: one month, March 2024 (example: 5 years of data)', block: 'Block', read: 'read', skip: 'skipped', sorted: 'Sorted by date: narrow min to max per block', unsorted: 'Unsorted: wide min to max in every block', foot: 'Block = 1 MB. The min/max recorded per block is the zone map.' });

add('dea-c01-w7-spectrum', 'dea-c01/week7/day1', spectrum,
  { title: 'Redshift Spectrum 의 처리 경로', desc: '별도의 Spectrum 계층이 S3 외부 테이블을 읽어 필터와 집계를 하고, 클러스터가 내부 테이블과 조인한다. 테이블 정의는 Glue Data Catalog 에 있다.', cluster: 'Redshift 클러스터', internal: '내부 테이블', join: '결과를 내부 테이블과 조인', layer: ['Spectrum 계층', '필터·집계 (클러스터와 별개)'], s3: ['S3 외부 테이블', '읽기 전용'], catalog: ['Glue Data Catalog', '외부 테이블 정의'], scan: '스캔량 과금', back: '결과 전달', def: '정의' },
  { title: 'How Redshift Spectrum processes a query', desc: 'A separate Spectrum layer reads the S3 external table, filters and aggregates, and the cluster joins the result with internal tables. Table definitions live in the Glue Data Catalog.', cluster: 'Redshift cluster', internal: 'Internal table', join: 'Join with internal table', layer: ['Spectrum layer', 'filter and aggregate, off-cluster'], s3: ['S3 external table', 'read-only'], catalog: ['Glue Data Catalog', 'external table definition'], scan: 'billed by scan', back: 'results', def: 'schema' });

add('dea-c01-w7-federated-query', 'dea-c01/week7/day2', federated,
  { title: 'Athena 페더레이션 쿼리', desc: 'Athena 가 Lambda 커넥터로 조건을 내려보내 RDS 와 DynamoDB 를 읽고, S3 데이터는 직접 읽어 Athena 에서 조인한다.', athena: ['Athena', '여기서 조인'], lambda: ['Lambda 데이터 소스 커넥터', '읽기 전용'], s3: ['S3 데이터'], push: '조건 푸시다운', query: '소스에 실제 쿼리', direct: '직접 읽기' },
  { title: 'Athena federated query', desc: 'Athena pushes predicates down through a Lambda connector to read RDS and DynamoDB, reads S3 directly, and joins in Athena.', athena: ['Athena', 'joins here'], lambda: ['Lambda data source connector', 'read-only'], s3: ['S3 data'], push: 'predicate pushdown', query: 'queries hit the source', direct: 'read directly' });

add('mls-c01-w9-roc-threshold', 'mls-c01/week9/day2', roc,
  { title: 'ROC 곡선과 임계값 이동', desc: '임계값 1 인 (0,0) 에서 임계값 0 인 (1,1) 로 이동한다. 좌상단으로 솟을수록 좋고 대각선은 무작위 추측이다.', start: '(0,0) 임계값 1', end: '(1,1) 임계값 0', perfect: '(0,1) 완벽', good: '좋은 모델: 좌상단으로 솟음', random: '점선 y=x: 무작위 추측', move1: '임계값 ↓', move2: '곡선을 따라 (0,0) → (1,1)' },
  { title: 'ROC curve and moving the threshold', desc: 'Lowering the threshold moves from (0,0) at threshold 1 to (1,1) at threshold 0. A better model bulges to the upper left; the diagonal is random guessing.', start: '(0,0) threshold 1', end: '(1,1) threshold 0', perfect: '(0,1) perfect', good: 'Good model: bulges upper left', random: 'Dashed y=x: random guessing', move1: 'Lower the threshold', move2: 'move along (0,0) → (1,1)' });

add('linux-master-1-w1-kernel-kinds', 'linux-master-1/week1/day1', kernels,
  { title: '모놀리식 커널과 마이크로커널', desc: '모놀리식은 파일시스템과 드라이버 등이 커널 공간 안에서 함수 호출로 통신하고, 마이크로커널은 최소 기능만 커널에 두고 서비스가 IPC 로 통신한다.', mono: '모놀리식 (리눅스)', micro: '마이크로커널 (MINIX)', user: '사용자 공간', kernel: '커널 공간', apps: '응용 프로그램', app: '응용', parts: ['파일시스템', '드라이버', '네트워크', '스케줄러'], fs: ['파일시스템', '서비스'], drv: ['드라이버', '서비스'], core: ['최소 커널', 'IPC · 기본 스케줄링 · 메모리 관리'], call: '커널 안에서 함수 호출', ipc: '메시지 전달(IPC)' },
  { title: 'Monolithic kernel vs microkernel', desc: 'A monolithic kernel keeps filesystem, drivers and more in kernel space calling each other directly; a microkernel keeps only the minimum and services talk through IPC.', mono: 'Monolithic (Linux)', micro: 'Microkernel (MINIX)', user: 'User space', kernel: 'Kernel space', apps: 'Applications', app: 'App', parts: ['Filesystem', 'Drivers', 'Network', 'Scheduler'], fs: ['Filesystem', 'service'], drv: ['Driver', 'service'], core: ['Minimal kernel', 'IPC · basic scheduling · memory'], call: 'function calls inside the kernel', ipc: 'message passing (IPC)' });

add('linux-master-1-w1-mbr-vs-gpt', 'linux-master-1/week1/day3', mbrGpt,
  { title: 'MBR 과 GPT 의 디스크 배치', desc: 'MBR 은 첫 섹터에 테이블이 있고 주 파티션 3개와 확장 파티션 안의 논리 파티션을 둔다. GPT 는 디스크 앞뒤에 테이블을 이중 저장한다.', mbr: 'MBR (주 3 + 확장 1 의 예)', sector: ['첫 섹터', '부트 코드+테이블'], primary: '주', extended: '확장 파티션', logical: '논리', mbrNote: '슬롯 4개 · 최대 2TB · 테이블 하나', head: ['GPT 테이블', '디스크 앞'], parts: ['파티션들', '기본 128개'], backup: ['GPT 테이블 사본', '디스크 뒤'], gptNote: '앞뒤 이중 저장 · 최대 9.4ZB' },
  { title: 'MBR and GPT disk layouts', desc: 'MBR keeps its table in the first sector, with primary partitions and logical ones inside an extended partition. GPT stores the table at both ends of the disk.', mbr: 'MBR (example: 3 primary + 1 extended)', sector: ['First sector', 'boot code+table'], primary: 'Primary', extended: 'Extended partition', logical: 'Logical', mbrNote: '4 slots · up to 2 TB · a single table', head: ['GPT table', 'start of disk'], parts: ['Partitions', '128 by default'], backup: ['GPT table copy', 'end of disk'], gptNote: 'Stored at both ends · up to 9.4 ZB' });

add('linux-master-1-w2-path-walk', 'linux-master-1/week2/day1', lm1Path,
  { title: '절대 경로와 상대 경로', desc: '/home/user/docs 에 있을 때 ../photos 는 한 단계 올라가 photos 로, ./report.txt 는 현재 디렉터리의 파일이다.', here: '← 현재 위치', notes: ['보라: ../photos → /home/user/photos (올라갔다 내려감)', '초록: ./report.txt → /home/user/docs/report.txt', '절대 경로는 / 부터: /home/user/docs/report.txt'] },
  { title: 'Absolute and relative paths', desc: 'From /home/user/docs, ../photos goes up one level into photos and ./report.txt is a file in the current directory.', here: '← you are here', notes: ['Purple: ../photos → /home/user/photos (up, then down)', 'Green: ./report.txt → /home/user/docs/report.txt', 'An absolute path starts at /: /home/user/docs/report.txt'] });

add('linux-master-2-w3-path-walk', 'linux-master-2/week3/day1', lm2Path,
  { title: '절대 경로와 상대 경로', desc: '/home/user 에 있을 때 docs/a.txt 는 아래로 내려가고, ../user2/b.txt 는 한 칸 올라갔다가 내려간다.', here: '← 현재 위치', notes: ['절대 경로: /home/user/docs/a.txt (/ 로 시작)', '초록 상대 경로: docs/a.txt (현재 위치 기준)', '보라 상대 경로: ../user2/b.txt (위로 한 칸, 그다음 아래로)'] },
  { title: 'Absolute and relative paths', desc: 'From /home/user, docs/a.txt goes downward and ../user2/b.txt goes up one level and then down.', here: '← you are here', notes: ['Absolute: /home/user/docs/a.txt (starts with /)', 'Green relative: docs/a.txt (from where you are)', 'Purple relative: ../user2/b.txt (up one, then down)'] });

add('linux-master-1-w5-quota-timeline', 'linux-master-1/week5/day4', quota,
  { title: 'soft·hard 한계와 유예기간', desc: 'soft 를 넘으면 유예기간 동안 경고만 하고, 만료되면 soft 가 hard 처럼 차단한다. hard 는 즉시 차단한다.', grace: '유예기간(grace)', graceSub: '경고, 쓰기 가능', expired: '유예 만료', expiredSub: '쓰기 차단', hardNote: 'hard: 유예 없이 즉시 차단', y: '사용량', x: '시간 →' },
  { title: 'soft and hard limits with the grace period', desc: 'Above the soft limit writes continue with a warning during the grace period; after it expires the soft limit blocks like a hard limit. The hard limit blocks at once.', grace: 'Grace period', graceSub: 'warned, writes allowed', expired: 'Grace expired', expiredSub: 'writes blocked', hardNote: 'hard: blocked at once, no grace', y: 'Usage', x: 'Time →' });

add('linux-master-1-w7-source-build', 'linux-master-1/week7/day2', sourceBuild,
  { title: '소스 설치 4단계와 산출물', desc: 'tar 로 풀고 configure 가 Makefile 을 만들고 make 가 실행 파일을 빌드한 뒤 make install 이 prefix 경로로 복사한다.', steps: [['tar -zxvf', '압축 해제', '→ 소스 디렉터리'], ['./configure', '시스템 점검', '→ Makefile 생성'], ['make', '컴파일 + 링크', '→ 빌드 디렉터리에 실행 파일'], ['make install', '시스템 경로에 복사 (보통 root)', '→ /usr/local 아래 (기본 prefix)']] },
  { title: 'The four source-install steps and their output', desc: 'tar unpacks, configure writes the Makefile, make builds the executable, and make install copies it under the prefix.', steps: [['tar -zxvf', 'unpack the archive', '→ source directory'], ['./configure', 'survey the system', '→ Makefile generated'], ['make', 'compile + link', '→ executable in build dir'], ['make install', 'copy to system paths (usually root)', '→ under /usr/local (default)']] });

add('linux-master-1-w8-tcp-handshake', 'linux-master-1/week8/day1', tcp,
  { title: 'TCP 연결 수립·종료와 UDP', desc: 'TCP 는 SYN, SYN/ACK, ACK 로 연결하고 FIN/ACK 두 쌍으로 끝낸다. UDP 는 연결 절차 없이 보낸다.', actors: ['클라이언트', '서버'], open: 'TCP 연결 수립: 3-way handshake', close: 'TCP 연결 종료: 4-way (FIN/ACK 두 쌍)', udp: 'UDP: 연결 절차 없이 그냥 보낸다 (도착 보장 없음)', datagram: '데이터' },
  { title: 'TCP setup and teardown, and UDP', desc: 'TCP connects with SYN, SYN/ACK, ACK and closes with two FIN/ACK pairs. UDP sends with no setup.', actors: ['Client', 'Server'], open: 'TCP open: 3-way handshake', close: 'TCP close: 4-way (two FIN/ACK pairs)', udp: 'UDP: just send, no setup (no delivery guarantee)', datagram: 'data' });

add('linux-master-1-w8-traceroute-ttl', 'linux-master-1/week8/day3', traceroute,
  { title: 'traceroute 와 TTL', desc: 'TTL 을 1, 2, 3 으로 늘려 보내면 차례로 각 라우터가 시간 초과 응답을 보내 경로가 드러난다.', actors: ['내 PC', '라우터 1', '라우터 2', '라우터 3'], exceeded: '시간 초과 (Time Exceeded)', foot: 'TTL 이 0 이 된 라우터가 차례로 응답 → 홉이 순서대로 드러난다' },
  { title: 'traceroute and TTL', desc: 'Packets with TTL 1, 2, 3 make each router in turn answer Time Exceeded, revealing the path.', actors: ['My PC', 'Router 1', 'Router 2', 'Router 3'], exceeded: 'Time Exceeded', foot: 'The router where TTL runs out replies, so hops appear in order' });

add('linux-master-1-w8-arp', 'linux-master-1/week8/day4', arp,
  { title: 'ARP 요청과 응답', desc: '같은 네트워크에서는 브로드캐스트로 묻고 해당 호스트가 유니캐스트로 답한다. 다른 네트워크라면 게이트웨이의 MAC 을 알아낸다.', same: '같은 네트워크', me: ['내 PC', 'IP 는 알고 MAC 모름'], target: ['192.168.1.1', '해당 호스트'], other: ['다른 호스트', '자기 IP 아님'], ask: '① 누구 MAC? (브로드캐스트)', ask2: '모두에게 전달', reply: '② 내 MAC (유니캐스트)', remote: '목적지가 다른 네트워크', gw: ['게이트웨이', '여기 MAC 을 ARP'], far: ['원격 호스트', 'MAC 은 알 수 없음'], gwArp: 'ARP 는 여기까지', route: '라우팅' },
  { title: 'ARP request and reply', desc: 'On the same network the question is broadcast and the owner replies by unicast. For another network, the gateway MAC is resolved.', same: 'Same network', me: ['My PC', 'has IP, needs MAC'], target: ['192.168.1.1', 'owner of the IP'], other: ['Another host', 'not its IP'], ask: '① Whose MAC? (broadcast)', ask2: 'sent to everyone', reply: '② my MAC (unicast)', remote: 'Destination on another network', gw: ['Gateway', 'ARP for its MAC'], far: ['Remote host', 'MAC not learned'], gwArp: 'ARP stops here', route: 'routed' });

add('linux-master-1-w9-soa-refresh', 'linux-master-1/week9/day1', soa,
  { title: 'SOA 타이머와 영역 갱신', desc: '보조 서버는 Refresh 마다 Serial 을 확인해 커졌으면 영역을 다시 받고, 실패하면 Retry 간격으로 다시 묻고, Expire 가 지나면 데이터를 버린다.', refresh: 'Refresh 주기마다', ask: 'Serial 확인', answer: '현재 Serial', xfer: 'Serial 이 커졌으면 영역 요청', zone: '영역 전송', retry: '확인에 실패하면 Retry 간격 뒤 다시', again: '다시 묻기', expire: 'Expire 까지 계속 응답이 없으면 데이터 폐기' },
  { title: 'SOA timers and zone refresh', desc: 'The secondary checks the Serial every Refresh and transfers the zone if it grew, retries after Retry on failure, and discards the data after Expire.', refresh: 'Every Refresh interval', ask: 'check Serial', answer: 'current Serial', xfer: 'if Serial grew, request the zone', zone: 'zone transfer', retry: 'If the check fails, try again after Retry', again: 'ask again', expire: 'No answer through Expire: discard the data' });

add('linux-master-1-w10-ssh-pubkey-auth', 'linux-master-1/week10/day3', sshKey,
  { title: 'SSH 공개키 인증의 흐름', desc: '클라이언트는 known_hosts 로 서버를 확인하고, 서버는 authorized_keys 의 공개키로 낸 도전에 개인키로 답하는지 검증한다.', actors: ['클라이언트 (개인키)', '서버 (공개키)'], hostkey: '서버의 호스트 키', known: '클라이언트: known_hosts 와 비교 (이 서버가 맞나)', request: '키 인증으로 로그인 요청', auth: '서버: authorized_keys 에서 공개키 확인 (누구를 들일까)', challenge: '도전(challenge)', respond: '개인키로 답 (개인키는 전송 안 함)', verify: '서버가 공개키로 검증', login: '로그인 허용' },
  { title: 'SSH public key authentication', desc: 'The client checks the server against known_hosts; the server challenges with the public key in authorized_keys and verifies the answer made with the private key.', actors: ['Client (private key)', 'Server (public key)'], hostkey: 'server host key', known: 'Client: compare with known_hosts (right server?)', request: 'log in with a key', auth: 'Server: find the key in authorized_keys (allowed?)', challenge: 'challenge', respond: 'answer using the private key (never sent)', verify: 'Server verifies with the public key', login: 'login allowed' });

add('linux-master-1-w11-nfs-rpcbind', 'linux-master-1/week11/day2', nfs,
  { title: 'NFS 와 rpcbind', desc: 'NFSv3 는 rpcbind 111 번에 포트를 물은 뒤 접속하고, NFSv4 는 2049 번으로 바로 접속한다.', client: '클라이언트', v3: 'NFSv3: 먼저 포트를 묻는다', ask: 'NFS 는 몇 번 포트?', port: '포트 번호', mount: 'mount 요청 · 파일 입출력', data: '권한 검사 · 응답', v4: 'NFSv4: rpcbind 를 거치지 않는다', direct: '고정 포트 2049 로 바로 접속' },
  { title: 'NFS and rpcbind', desc: 'NFSv3 asks rpcbind on port 111 first; NFSv4 connects straight to port 2049.', client: 'Client', v3: 'NFSv3: ask for the port first', ask: 'which port is NFS on?', port: 'port number', mount: 'mount request · file I/O', data: 'permission check · replies', v4: 'NFSv4: rpcbind is not involved', direct: 'connect straight to fixed port 2049' });

add('linux-master-1-w11-logrotate', 'linux-master-1/week11/day4', logrotate,
  { title: 'logrotate 의 순환', desc: 'rotate 4, compress, delaycompress 설정에서 로그가 번호를 늘리며 밀려나고 4개를 넘으면 삭제되며 새 로그가 생성된다.', head: '매주 순환: rotate 4 · compress · delaycompress', live: '현재 로그', plain: '압축 안 함', gz: 'gzip 압축', create: 'create 새 파일', drop: '4개를 넘으면 삭제', post: '순환 후 postrotate: 서비스 reload' },
  { title: 'How logrotate rotates', desc: 'With rotate 4, compress and delaycompress, logs shift to higher numbers, anything beyond four is deleted, and a new log is created.', head: 'Weekly: rotate 4 · compress · delaycompress', live: 'current log', plain: 'not compressed', gz: 'gzip', create: 'create: new file', drop: 'beyond 4: deleted', post: 'After rotation, postrotate: reload the service' });

add('linux-master-2-w9-default-gateway', 'linux-master-2/week9/day4', gateway,
  { title: '목적지에 따른 경로 선택', desc: '목적지가 192.168.0.0/24 안이면 eth0 으로 직접 보내고, 밖이면 기본 게이트웨이 192.168.0.1 로 보낸다.', input: ['보낼 패킷의 목적지 IP', '서브넷마스크 255.255.255.0 으로 비교'], cond: '자기 망 192.168.0.0/24 안인가?', yes: ['안', '게이트웨이 없이 직접', 'Gateway 0.0.0.0 · eth0'], no: ['밖', '기본 게이트웨이로', '0.0.0.0 → 192.168.0.1 (UG)'] },
  { title: 'Choosing a route by destination', desc: 'A destination inside 192.168.0.0/24 is sent directly on eth0; anything else goes to the default gateway 192.168.0.1.', input: ['Destination IP of the packet', 'compared using mask 255.255.255.0'], cond: 'Inside own network 192.168.0.0/24?', yes: ['inside', 'Direct, no gateway', 'Gateway 0.0.0.0 · eth0'], no: ['outside', 'To the default gateway', '0.0.0.0 → 192.168.0.1 (UG)'] });

specs['en/linux-master-1-w4-acl-order'] = { src: 'content/en/linux-master-1/week4/day4.md', svg: aclEn };
specs['en/linux-master-1-w5-inode-pointers'] = { src: 'content/en/linux-master-1/week5/day1.md', svg: inodeEn };
