// Kubernetes 첫 강의의 입문 그림 2장(한·영). 휴대폰에서도 글자가 읽히도록 폭 360 의 세로형으로 그린다.
// 실행: node scripts/diagrams/intro-k8s.mjs
import { writeFileSync } from 'node:fs';

const C = { bg: '#22272e', border: '#373e47', box: '#2d333b', text: '#cdd9e5', muted: '#909dab', blue: '#6cb6ff', green: '#8ddb8c', red: '#f47067' };
const FONT = 'system-ui, -apple-system, "Segoe UI", "Malgun Gothic", sans-serif';
const W = 360;

const text = (x, y, s, { size = 14, fill = C.text, weight = 500, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-family='${FONT}' font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
const rect = (x, y, w, h, stroke = C.border, fill = C.box, dash = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const arrow = (x, y1, y2) => `<path d="M${x} ${y1}V${y2 - 6}" stroke="${C.muted}" stroke-width="1.5"/><path d="M${x - 5} ${y2 - 7}L${x} ${y2}L${x + 5} ${y2 - 7}z" fill="${C.muted}"/>`;

const svg = (h, title, desc, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="480" height="${Math.round((h * 480) / W)}" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${desc}</desc>
<rect x="0.5" y="0.5" width="${W - 1}" height="${h - 1}" rx="10" fill="${C.bg}" stroke="${C.border}"/>
${body}
</svg>
`;

function why(s) {
  const cell = (x, y, label, color, mark) => rect(x, y, 96, 44, color) + text(x + 48, y + 19, label, { anchor: 'middle', size: 13 }) + text(x + 48, y + 36, mark, { anchor: 'middle', size: 11.5, fill: color });
  return svg(392, s.title, s.desc, [
    text(20, 32, s.without, { weight: 700, size: 15, fill: C.red }),
    rect(20, 46, 320, 92),
    text(36, 68, s.server, { size: 12.5, fill: C.muted }),
    cell(32, 80, s.app, C.green, s.ok), cell(132, 80, s.app, C.red, s.dead), cell(232, 80, s.app, C.green, s.ok),
    text(180, 160, s.byHand, { anchor: 'middle', size: 13, fill: C.muted }),
    text(20, 208, s.with, { weight: 700, size: 15, fill: C.green }),
    rect(20, 222, 320, 46, C.blue),
    text(180, 250, s.want, { anchor: 'middle', weight: 700 }),
    arrow(180, 270, 292),
    rect(20, 294, 320, 62),
    cell(32, 303, s.app, C.green, s.ok), cell(132, 303, s.app, C.green, s.revived), cell(232, 303, s.app, C.green, s.ok),
    text(180, 378, s.auto, { anchor: 'middle', size: 13, fill: C.muted }),
  ].join('\n'));
}

function arch(s) {
  const part = (y, name, role, color) => rect(32, y, 296, 46, color) + text(46, y + 20, name, { weight: 700 }) + text(46, y + 37, role, { size: 12, fill: C.muted });
  const node = (x, name) => rect(x, 392, 154, 176, C.green, C.bg)
    + text(x + 12, 414, name, { weight: 700, fill: C.green })
    + rect(x + 10, 424, 134, 40) + text(x + 77, 441, 'kubelet', { anchor: 'middle', size: 13, weight: 700 }) + text(x + 77, 457, s.kubelet, { anchor: 'middle', size: 11, fill: C.muted })
    + rect(x + 10, 472, 134, 30) + text(x + 77, 492, 'kube-proxy', { anchor: 'middle', size: 12.5 })
    + rect(x + 10, 512, 62, 44, C.blue) + text(x + 41, 539, 'Pod', { anchor: 'middle', size: 13 })
    + rect(x + 82, 512, 62, 44, C.blue) + text(x + 113, 539, 'Pod', { anchor: 'middle', size: 13 });
  return svg(584, s.title, s.desc, [
    rect(90, 14, 180, 32), text(180, 35, s.you, { anchor: 'middle', size: 13 }),
    arrow(180, 48, 66),
    rect(20, 68, 320, 282, C.blue, C.bg, '5 4'),
    text(32, 92, s.control, { weight: 700, fill: C.blue, size: 15 }),
    part(102, 'API server', s.api, C.blue),
    part(162, 'etcd', s.etcd, C.border),
    part(222, 'scheduler', s.sched, C.border),
    part(282, 'controller manager', s.ctrl, C.border),
    arrow(98, 352, 390), arrow(262, 352, 390),
    text(180, 376, s.orders, { anchor: 'middle', size: 12, fill: C.muted }),
    node(20, s.node + ' 1'), node(186, s.node + ' 2'),
  ].join('\n'));
}

const KO = {
  why: {
    title: 'Kubernetes 가 없을 때와 있을 때', desc: '없으면 죽은 앱을 사람이 다시 켜야 하고, 있으면 원하는 개수 3개를 적어 두면 Kubernetes 가 죽은 것을 다시 만든다.',
    without: 'Kubernetes 가 없으면', server: '서버 1대', app: '앱', ok: '실행 중', dead: '죽음', byHand: '사람이 알아채고 직접 다시 켠다',
    with: 'Kubernetes 가 있으면', want: '"이 앱은 항상 3개" 라고 적어 둔다', revived: '다시 만듦', auto: '하나가 죽으면 알아서 새로 만든다',
  },
  arch: {
    title: 'Kubernetes 클러스터 구조', desc: 'kubectl 명령은 컨트롤 플레인의 API 서버로 가고, etcd 가 상태를 저장하며, 스케줄러와 컨트롤러가 결정하고, 각 노드의 kubelet 이 Pod 를 실행한다.',
    you: '나 (kubectl 명령)', control: '컨트롤 플레인 · 결정하는 곳', api: '모든 요청이 거치는 입구', etcd: '클러스터 상태를 저장하는 곳', sched: 'Pod 를 어느 노드에 둘지 정함', ctrl: '원하는 상태와 다르면 맞춤', orders: '지시 ↓ · 상태 보고 ↑', node: '노드', kubelet: 'Pod 를 실행',
  },
};
const EN = {
  why: {
    title: 'With and without Kubernetes', desc: 'Without it a person restarts a crashed app. With it you declare three copies and Kubernetes replaces the one that dies.',
    without: 'Without Kubernetes', server: 'One server', app: 'app', ok: 'running', dead: 'crashed', byHand: 'Someone notices and restarts it by hand',
    with: 'With Kubernetes', want: 'You declare: "always 3 of this app"', revived: 'replaced', auto: 'When one dies, a new one is created',
  },
  arch: {
    title: 'How a Kubernetes cluster is laid out', desc: 'kubectl talks to the API server in the control plane, etcd stores state, the scheduler and controllers decide, and the kubelet on each node runs the Pods.',
    you: 'You (kubectl)', control: 'Control plane · decides', api: 'Every request goes through it', etcd: 'Stores the cluster state', sched: 'Picks a node for each Pod', ctrl: 'Fixes drift from the desired state', orders: 'orders ↓ · status ↑', node: 'Node', kubelet: 'runs Pods',
  },
};

for (const [dir, s] of [['public/diagrams', KO], ['public/diagrams/en', EN]]) {
  writeFileSync(`${dir}/k8s-intro-why-narrow.svg`, why(s.why));
  writeFileSync(`${dir}/k8s-intro-cluster-narrow.svg`, arch(s.arch));
}
