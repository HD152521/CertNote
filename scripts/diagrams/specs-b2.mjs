// group2 우선순위 B 다이어그램 (dop-c02, dva-c02, aif-c01)
// 실행: node scripts/diagrams/build.mjs specs-b2.mjs
import { T, util } from './render.mjs';

const { esc, shell, ARROW } = util;

export const specs = {};
// ko/en 은 글자 모음이다. title·desc 는 SVG 의 접근성 설명과 강의의 alt 에 같이 쓴다.
const C = (key, src, w, h, draw, ko, en) => {
  const make = (o) => () => {
    const colors = [T.axis, T.accent, T.ok, T.warn, T.danger, T.violet];
    return shell(w, h, colors.map(ARROW).join('') + draw(o), o);
  };
  specs[key] = { src, svg: make(ko), alt: ko.desc };
  specs[`en/${key}`] = { src, svg: make(en), alt: en.desc };
};

// ── 그리기 도구 ────────────────────────────────────────────
const text = (x, y, s, { cls = 'm', color, anchor = 'middle' } = {}) =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}"${color ? ` style="fill:${color}"` : ''}>${esc(s)}</text>`;

const box = (x, y, w, h, color, [head, ...rest], { dashed = false, fill = 0.1 } = {}) => {
  const lh = 17;
  const first = y + h / 2 - (rest.length * lh) / 2 + 5;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity="${fill}" stroke="${color}" stroke-opacity=".6"${dashed ? ' stroke-dasharray="5 4"' : ''}/>` +
    text(x + w / 2, first, head, { cls: 't', color }) +
    rest.map((s, i) => text(x + w / 2, first + (i + 1) * lh, s)).join('')
  );
};

const zone = (x, y, w, h, color, label) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${color}" fill-opacity=".04" stroke="${color}" stroke-opacity=".4"/>` +
  text(x + 12, y + 20, label, { cls: 'h', color, anchor: 'start' });

const arrow = (pts, color = T.axis, { dashed = false, both = false, head = true } = {}) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const id = `url(#a-${color.slice(1)})`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.7"${dashed ? ' stroke-dasharray="5 4"' : ''}${head ? ` marker-end="${id}"` : ''}${both ? ` marker-start="${id}"` : ''}/>`;
};

/** 점선 생명선 위에 놓이는 글자·상자는 바탕색을 먼저 칠한다 */
const halo = (svg) => svg.replace(/<text /g, `<text stroke="${T.bg}" stroke-width="6" paint-order="stroke" `);
const solid = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${T.bg}"/>`;

/** 시퀀스 그림: 위에 참여자, 아래로 생명선. 메시지는 [from, to, y, 글자[], 색, 점선] */
const sequence = (xs, actors, msgs, bottom, bw = 150) =>
  actors.map(([c, lines], i) => box(xs[i] - bw / 2, 14, bw, 50, c, lines) + `<line x1="${xs[i]}" y1="64" x2="${xs[i]}" y2="${bottom}" stroke="${T.axis}" stroke-dasharray="3 4"/>`).join('') +
  msgs.map(([a, b, y, lines, c = T.accent, dashed = false]) => {
    const x1 = xs[a], x2 = xs[b];
    if (a === b) {
      // 자기 안에서 하는 일: 생명선 위의 작은 상자
      const r = [x1 - bw / 2 - 5, y - 8 - (lines.length - 1) * 17, bw + 10, 18 + lines.length * 17];
      return solid(...r) + box(...r, c, lines, { fill: 0.22 });
    }
    const mid = (x1 + x2) / 2;
    return arrow([[x1, y], [x2 + (x2 > x1 ? -2 : 2), y]], c, { dashed }) +
      halo(lines.map((s, i) => text(mid, y - 8 - (lines.length - 1 - i) * 17, s)).join(''));
  }).join('');

// ── dop-c02 w5d3: Step Functions 멀티 리전 배포 ───────────
C('dop-c02-w5-sfn-multiregion-deploy', 'dop-c02/week5/day3', 700, 520,
  (o) =>
    box(200, 16, 300, 46, T.accent, [o.action]) + arrow([[350, 62], [350, 83]]) +
    box(230, 86, 240, 40, T.accent, [o.kr]) + arrow([[350, 126], [350, 145]]) +
    box(230, 148, 240, 40, T.violet, [o.wait]) + arrow([[350, 188], [350, 207]]) +
    box(230, 210, 240, 40, T.violet, [o.check]) + arrow([[350, 250], [350, 269]]) +
    box(230, 272, 240, 46, T.warn, [o.choice], { fill: 0.18 }) +
    arrow([[230, 295], [180, 295], [180, 347]], T.ok) +
    arrow([[470, 295], [545, 295], [545, 347]], T.danger) +
    text(172, 328, o.ok, { anchor: 'end', color: T.ok }) +
    text(553, 328, o.ng, { anchor: 'start', color: T.danger }) +
    zone(20, 350, 320, 90, T.ok, 'Parallel') +
    box(36, 382, 136, 44, T.ok, [o.us]) + box(188, 382, 136, 44, T.ok, [o.eu]) +
    box(450, 350, 190, 50, T.danger, [o.rb]) +
    arrow([[180, 440], [180, 463]], T.ok) + arrow([[545, 400], [545, 463]], T.danger) +
    box(90, 466, 180, 38, T.ok, ['Succeed']) + box(455, 466, 180, 38, T.danger, ['Fail']),
  {
    title: 'Step Functions 로 하는 멀티 리전 배포',
    desc: '파이프라인의 StepFunctions 액션이 상태 머신을 실행하면 한국 배포, 300초 대기, 알람 확인을 거쳐 정상이면 US 와 EU 를 병렬 배포하고 아니면 한국을 롤백한 뒤 실패로 끝난다.',
    action: '파이프라인: StepFunctions 액션', kr: 'DeployKorea (ECS 태스크)', wait: 'Wait 300초',
    check: 'CheckKoreaAlarms (Lambda)', choice: 'Choice: alarmState == OK ?', ok: '정상', ng: '그 밖',
    us: 'DeployUS', eu: 'DeployEU', rb: 'RollbackKorea',
  },
  {
    title: 'Multi-Region deployment with Step Functions',
    desc: 'A StepFunctions pipeline action runs a state machine that deploys Korea, waits 300 seconds and checks alarms, then deploys US and EU in parallel if OK, or otherwise rolls Korea back and fails.',
    action: 'Pipeline: StepFunctions action', kr: 'DeployKorea (ECS task)', wait: 'Wait 300 s',
    check: 'CheckKoreaAlarms (Lambda)', choice: 'Choice: alarmState == OK ?', ok: 'OK', ng: 'otherwise',
    us: 'DeployUS', eu: 'DeployEU', rb: 'RollbackKorea',
  });

// ── dop-c02 w6d3: Image Updater 루프 ─────────────────────
C('dop-c02-w6-image-updater-loop', 'dop-c02/week6/day3', 720, 292,
  (o) =>
    box(20, 40, 180, 56, T.muted, [o.dev, o.devSub]) +
    box(270, 40, 180, 56, T.accent, ['CodeBuild', o.build]) +
    box(520, 40, 180, 56, T.warn, ['ECR', o.tag]) +
    box(520, 180, 180, 56, T.violet, ['Image Updater', o.detect]) +
    box(270, 180, 180, 56, T.accent, [o.manifests, o.commit]) +
    box(20, 180, 180, 56, T.ok, ['Argo CD', 'sync → Pod']) +
    arrow([[200, 68], [267, 68]]) + arrow([[450, 68], [517, 68]]) +
    arrow([[610, 180], [610, 99]], T.violet) +
    arrow([[520, 208], [453, 208]], T.violet) +
    arrow([[270, 208], [203, 208]], T.ok) +
    text(486, 196, '②', { cls: 't', color: T.violet }) +
    text(602, 144, o.poll, { anchor: 'end', color: T.violet }) +
    text(235, 172, o.watch, { color: T.ok }) +
    text(360, 270, o.note),
  {
    title: 'Argo CD Image Updater 의 GitOps 루프',
    desc: '커밋이 CodeBuild 를 거쳐 ECR 에 푸시되면 Image Updater 가 ECR 을 폴링해 manifests 저장소에 커밋하고, Argo CD 가 그 변경을 sync 해 Pod 를 갱신한다.',
    dev: '개발자', devSub: '코드 커밋', build: '이미지 빌드·Push', tag: '태그: git SHA', detect: '새 태그 감지',
    manifests: 'manifests 저장소', commit: '태그 변경 커밋', poll: '① 폴링', watch: '③ 변경 감지',
    note: 'CI 는 이미지를 올리는 데서 끝난다 — ② 매니페스트 갱신은 Image Updater 의 일',
  },
  {
    title: 'GitOps loop with Argo CD Image Updater',
    desc: 'A commit is built by CodeBuild and pushed to ECR; Image Updater polls ECR and commits to the manifests repository, and Argo CD syncs that change to update the Pods.',
    dev: 'Developer', devSub: 'commits code', build: 'build and push image', tag: 'tag: git SHA', detect: 'detects new tag',
    manifests: 'manifests repo', commit: 'tag change commit', poll: '① polls', watch: '③ watches',
    note: 'CI stops at the image push — ② updating the manifests is Image Updater’s job',
  });

// ── dop-c02 w8d1: UpdatePolicy 두 가지 ───────────────────
C('dop-c02-w8-rolling-vs-replacing', 'dop-c02/week8/day1', 720, 364,
  (o) => {
    const sq = (x, y, v2) => {
      const c = v2 ? T.ok : T.accent;
      return `<rect x="${x}" y="${y}" width="38" height="34" rx="4" fill="${c}" fill-opacity=".22" stroke="${c}"/>` + text(x + 19, y + 22, v2 ? o.n : o.old, { color: c });
    };
    return (
      zone(14, 14, 340, 336, T.accent, 'RollingUpdate') +
      zone(366, 14, 340, 336, T.violet, 'ReplacingUpdate') +
      // Rolling: 같은 ASG
      box(30, 52, 308, 36, T.accent, [o.sameAsg]) +
      [0, 1, 2, 3, 4, 5].map((i) => sq(46 + i * 47, 104, i < 2)).join('') +
      text(184, 164, o.batch, { cls: 't' }) +
      box(30, 180, 308, 46, T.warn, [o.signal, o.pause]) +
      arrow([[184, 226], [184, 249]]) +
      box(30, 252, 308, 36, T.accent, [o.next]) +
      text(184, 320, o.minIn) +
      // Replacing: 새 ASG
      box(456, 52, 160, 36, T.muted, [o.tg]) +
      box(382, 140, 146, 66, T.accent, [o.oldAsg, o.oldSub], { dashed: true }) +
      box(544, 140, 146, 66, T.ok, [o.newAsg, o.newSub]) +
      arrow([[500, 88], [455, 137]], T.muted, { dashed: true }) +
      arrow([[572, 88], [617, 137]], T.ok) +
      text(536, 232, o.s1, { cls: 't' }) +
      text(536, 254, o.s2, { cls: 't' }) +
      text(536, 276, o.s3, { cls: 't' }) +
      text(536, 320, o.bg)
    );
  },
  {
    title: 'ASG 의 RollingUpdate 와 ReplacingUpdate 비교',
    desc: 'RollingUpdate 는 같은 ASG 안에서 배치 단위로 인스턴스를 바꾸며 cfn-signal 을 기다리고, ReplacingUpdate 는 새 ASG 를 만들어 대상 그룹이 새 ASG 만 가리키게 한 뒤 옛 ASG 를 삭제한다.',
    old: '구', n: '신', sameAsg: '같은 ASG 안에서 교체', batch: 'MaxBatchSize: 2 씩',
    signal: 'cfn-signal 대기', pause: 'PauseTime PT5M', next: '다음 배치', minIn: 'MinInstancesInService: 4 는 계속 서비스',
    tg: 'ELB 대상 그룹', oldAsg: '기존 ASG', oldSub: '마지막에 삭제', newAsg: '새 ASG', newSub: '새 인스턴스',
    s1: '① 새 ASG 생성 (잠시 공존)', s2: '② 대상 그룹이 새 ASG 를 가리킴', s3: '③ 기존 ASG 삭제', bg: 'ASG 단위 Blue/Green',
  },
  {
    title: 'ASG RollingUpdate compared with ReplacingUpdate',
    desc: 'RollingUpdate replaces instances in batches inside the same ASG while waiting for cfn-signal; ReplacingUpdate creates a new ASG, moves the target group to it and then deletes the old one.',
    old: 'v1', n: 'v2', sameAsg: 'replace inside the same ASG', batch: 'MaxBatchSize: 2 at a time',
    signal: 'wait for cfn-signal', pause: 'PauseTime PT5M', next: 'next batch', minIn: 'MinInstancesInService: 4 stay serving',
    tg: 'ELB target group', oldAsg: 'Old ASG', oldSub: 'deleted last', newAsg: 'New ASG', newSub: 'new instances',
    s1: '① create a new ASG (both coexist)', s2: '② target group points to new ASG', s3: '③ delete the old ASG', bg: 'Blue/Green at ASG level',
  });

// ── dop-c02 w8d3: PhysicalResourceId ─────────────────────
C('dop-c02-w8-physical-resource-id', 'dop-c02/week8/day3', 720, 470,
  (o) =>
    sequence([110, 360, 610],
      [[T.accent, ['CloudFormation']], [T.violet, ['Lambda']], [T.muted, [o.ext]]],
      [
        [0, 1, 108, [o.create]],
        [1, 0, 140, [o.ret1], T.ok, true],
        [0, 1, 200, [o.update]],
        [1, 0, 232, [o.same], T.ok, true],
        [1, 2, 232, [o.modify], T.axis],
        [0, 1, 306, [o.update]],
        [1, 0, 338, [o.diff], T.warn, true],
        [1, 2, 338, [o.newRes], T.axis],
        [0, 1, 398, [o.del], T.danger],
        [1, 2, 430, [o.delOld], T.danger],
      ], 448),
  {
    title: 'PhysicalResourceId 가 같을 때와 다를 때',
    desc: 'Create 에서 받은 ID 를 CloudFormation 이 기록하고, Update 에서 같은 ID 를 돌려주면 갱신, 다른 ID 를 돌려주면 교체로 보고 옛 ID 로 Delete 를 호출한다.',
    ext: '외부 자원', create: 'Create', ret1: 'ID = slack-CH001', update: 'Update', same: '같은 ID → 갱신',
    modify: '수정', diff: '다른 ID: slack-CH002', newRes: '새 자원', del: 'Delete (slack-CH001)', delOld: '옛 자원 삭제',
  },
  {
    title: 'Same versus different PhysicalResourceId',
    desc: 'CloudFormation records the ID returned on Create; the same ID on Update is a normal update, while a different ID means replacement and CloudFormation calls Delete with the old ID.',
    ext: 'External resource', create: 'Create', ret1: 'ID = slack-CH001', update: 'Update', same: 'same ID → update',
    modify: 'modify', diff: 'new ID: slack-CH002', newRes: 'new resource', del: 'Delete (slack-CH001)', delOld: 'old one removed',
  });

// ── dop-c02 w9d4: 단일 사용자 vs 교대 사용자 ─────────────
C('dop-c02-w9-single-vs-alternating', 'dop-c02/week9/day4', 720, 390,
  (o) => {
    const xs = [150, 290, 430, 570];
    const steps = ['createSecret', 'setSecret', 'testSecret', 'finishSecret'];
    const bar = (x1, x2, y, c, label) =>
      solid(x1, y, x2 - x1, 30) + `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="30" rx="4" fill="${c}" fill-opacity=".2" stroke="${c}"/>` + text((x1 + x2) / 2, y + 20, label, { color: c });
    return (
      steps.map((s, i) => text(xs[i], 28, `${i + 1}. ${s}`, { cls: 't' }) + `<line x1="${xs[i]}" y1="38" x2="${xs[i]}" y2="352" stroke="${T.axis}" stroke-dasharray="3 4"/>`).join('') +
      text(20, 64, o.single, { cls: 'h', anchor: 'start' }) +
      bar(90, 290, 74, T.ok, o.match) + bar(290, 570, 74, T.danger, o.gap) + bar(570, 706, 74, T.ok, o.match) +
      halo(text(430, 126, o.gapNote, { color: T.danger }) + text(20, 170, o.multi, { cls: 'h', anchor: 'start' })) +
      text(20, 204, 'alpha', { cls: 't', anchor: 'start', color: T.ok }) +
      bar(90, 706, 184, T.ok, o.alpha) +
      text(20, 260, 'beta', { cls: 't', anchor: 'start', color: T.violet }) +
      bar(90, 286, 240, T.muted, o.idle) + bar(294, 566, 240, T.violet, o.change) + bar(574, 706, 240, T.ok, 'AWSCURRENT') +
      halo(text(430, 298, o.pending)) +
      text(360, 376, o.next)
    );
  },
  {
    title: '단일 사용자와 교대 사용자 회전의 시간축 비교',
    desc: '단일 사용자 회전은 setSecret 부터 finishSecret 까지 DB 비밀번호와 AWSCURRENT 가 어긋나지만, 교대 사용자 회전은 alpha 를 그대로 둔 채 beta 를 바꾸고 마지막에 AWSCURRENT 를 beta 로 옮긴다.',
    single: 'Single User', match: '일치', gap: '불일치: DB 는 새 값', gapNote: 'AWSCURRENT 는 옛 값 → 새 연결이 실패할 수 있다',
    multi: 'Multi User (Alternating)', alpha: '비밀번호를 건드리지 않음 — 접속 유지', idle: '미사용', change: '비밀번호 변경 + 테스트',
    pending: 'AWSPENDING = beta 자격', next: '다음 회전에는 alpha 를 바꾸고 alpha 로 전환한다',
  },
  {
    title: 'Timeline of single-user versus alternating-users rotation',
    desc: 'Single-user rotation leaves the DB password and AWSCURRENT mismatched from setSecret to finishSecret; alternating users leaves alpha untouched, changes beta and then moves AWSCURRENT to beta.',
    single: 'Single User', match: 'in sync', gap: 'mismatch: DB has new', gapNote: 'AWSCURRENT still old → new connections can fail',
    multi: 'Multi User (Alternating)', alpha: 'password untouched — connections keep working', idle: 'not in use', change: 'change password + test',
    pending: 'AWSPENDING = beta credentials', next: 'The next rotation changes alpha and switches to alpha',
  });

// ── dop-c02 w10d5: 폴링 vs 스트리밍 ──────────────────────
C('dop-c02-w10-polling-vs-streams', 'dop-c02/week10/day5', 720, 420,
  (o) => {
    const ys = [52, 98, 144];
    return (
      zone(14, 14, 692, 184, T.warn, o.pull) +
      ys.map((y, i) => box(34, y, 170, 36, T.accent, [`${o.acct} ${i + 1}`])).join('') +
      box(520, 90, 168, 52, T.warn, [o.tool]) +
      ys.map((y, i) => arrow([[520, 101 + i * 15], [207, y + 18]], T.warn, { dashed: true })).join('') +
      text(360, 46, 'GetMetricData') +
      text(604, 166, o.limit, { color: T.danger }) + text(604, 184, o.delay, { color: T.danger }) +
      zone(14, 210, 692, 196, T.ok, o.push) +
      [248, 302, 356].map((y, i) =>
        box(34, y, 130, 40, T.accent, [`${o.acct} ${i + 1}`]) +
        box(206, y, 150, 40, T.ok, ['Metric Streams']) +
        box(398, y, 112, 40, T.violet, ['Firehose']) +
        arrow([[164, y + 20], [203, y + 20]], T.ok) + arrow([[356, y + 20], [395, y + 20]], T.ok)).join('') +
      box(560, 296, 130, 52, T.ok, [o.dest]) +
      arrow([[510, 268], [535, 268], [535, 308], [557, 308]], T.ok) +
      arrow([[510, 322], [557, 322]], T.ok) +
      arrow([[510, 376], [535, 376], [535, 336], [557, 336]], T.ok) +
      text(625, 376, o.rt, { color: T.ok })
    );
  },
  {
    title: '메트릭 폴링과 Metric Streams 푸시 비교',
    desc: '폴링은 외부 도구가 계정마다 GetMetricData 를 호출해 한도와 지연에 걸리고, 스트리밍은 각 계정의 Metric Streams 가 Firehose 를 거쳐 대상으로 거의 실시간 푸시한다.',
    pull: '폴링 (pull)', push: '스트리밍 (push)', acct: '계정', tool: '외부 도구', limit: 'API 한도 (throttling)',
    delay: '폴링 주기만큼 지연', dest: '외부 대상', rt: '거의 실시간',
  },
  {
    title: 'Metric polling compared with Metric Streams push',
    desc: 'Polling makes an external tool call GetMetricData per account and hit limits and delay; streaming has each account’s Metric Streams push through Firehose to the destination in near real time.',
    pull: 'Polling (pull)', push: 'Streaming (push)', acct: 'Account', tool: 'External tool', limit: 'API throttling',
    delay: 'delay per poll interval', dest: 'Destination', rt: 'near real time',
  });

// ── dop-c02 w12d4: Incident Manager ──────────────────────
C('dop-c02-w12-incident-manager-flow', 'dop-c02/week12/day4', 720, 410,
  (o) =>
    box(20, 16, 190, 46, T.danger, ['CloudWatch Alarm', 'Critical']) +
    box(265, 16, 190, 46, T.violet, ['EventBridge']) +
    box(510, 16, 190, 46, T.accent, ['Response Plan', o.open]) +
    arrow([[210, 39], [262, 39]]) + arrow([[455, 39], [507, 39]]) +
    arrow([[605, 62], [605, 90], [99, 90], [99, 115]], T.accent) +
    [269, 439, 605].map((x) => arrow([[x, 90], [x, 115]], T.accent)).join('') +
    box(20, 118, 158, 64, T.warn, [o.engage, 'SMS · Voice', 'Email']) +
    box(190, 118, 158, 64, T.accent, [o.chat, 'Slack · Chime']) +
    box(360, 118, 158, 64, T.accent, [o.runbook, 'SSM Automation']) +
    box(530, 118, 170, 64, T.accent, ['Timeline', o.record]) +
    arrow([[99, 182], [99, 243]], T.warn) +
    text(110, 218, o.noAck, { anchor: 'start', color: T.warn }) +
    box(20, 246, 250, 52, T.warn, ['Escalation Plan', o.after]) +
    arrow([[99, 298], [99, 337]], T.warn) +
    box(20, 340, 250, 50, T.danger, [o.group2]),
  {
    title: 'Incident Manager 의 대응 흐름',
    desc: 'CloudWatch 알람이 EventBridge 를 거쳐 Response Plan 을 발동하면 당직 호출, 채팅 채널, 런북, 타임라인이 시작되고 응답이 없으면 Escalation Plan 이 다음 그룹을 부른다.',
    open: '인시던트 오픈', engage: 'on-call 호출', chat: '인시던트 채널', runbook: '런북', record: '자동 기록',
    noAck: '응답 없음', after: 'N분 내 응답 없으면 다음 단계', group2: '다음 그룹 호출',
  },
  {
    title: 'Incident Manager response flow',
    desc: 'A CloudWatch alarm goes through EventBridge to a Response Plan, which engages on-call, opens a chat channel, attaches a runbook and records a timeline; with no response an Escalation Plan calls the next group.',
    open: 'opens incident', engage: 'Engage on-call', chat: 'Incident channel', runbook: 'Runbook', record: 'auto-recorded',
    noAck: 'no response', after: 'no ack in N min → next stage', group2: 'Engage the next group',
  });

// ── dop-c02 w16d1: 배포 전략의 트래픽 곡선 ───────────────
C('dop-c02-w16-traffic-curves', 'dop-c02/week16/day1', 740, 300,
  (o) => {
    const curves = [
      [[0, 0], [0.2, 0], [0.2, 1], [1, 1]],
      [[0, 0], [0.2, 0], [0.2, 0.25], [0.4, 0.25], [0.4, 0.5], [0.6, 0.5], [0.6, 0.75], [0.8, 0.75], [0.8, 1], [1, 1]],
      [[0, 0], [0.6, 0], [0.6, 1], [1, 1]],
      [[0, 0], [0.2, 0], [0.2, 0.1], [0.65, 0.1], [0.65, 1], [1, 1]],
      [[0, 0], [0.15, 0], [0.15, 0.2], [0.3, 0.2], [0.3, 0.4], [0.45, 0.4], [0.45, 0.6], [0.6, 0.6], [0.6, 0.8], [0.75, 0.8], [0.75, 1], [1, 1]],
    ];
    const names = ['All-at-once', 'Rolling', 'Blue/Green', 'Canary', 'Linear'];
    const colors = [T.danger, T.warn, T.accent, T.ok, T.violet];
    return (
      text(20, 26, o.y, { anchor: 'start' }) +
      curves.map((pts, i) => {
        const x = 20 + i * 143, pw = 128, top = 68, ph = 120;
        const d = pts.map(([t, v], j) => `${j ? 'L' : 'M'}${(x + t * pw).toFixed(1)},${(top + ph - v * ph).toFixed(1)}`).join(' ');
        return text(x + pw / 2, 52, names[i], { cls: 't', color: colors[i] }) +
          `<path class="ln" d="M${x},${top - 4} V${top + ph} H${x + pw}"/>` +
          `<path d="${d}" fill="none" stroke="${colors[i]}" stroke-width="2.4" stroke-linejoin="round"/>` +
          text(x + pw / 2, 208, o.hit) +
          o.blast[i].map((s, k) => text(x + pw / 2, 228 + k * 17, s, { cls: 't', color: colors[i] })).join('');
      }).join('') +
      text(720, 280, o.x, { anchor: 'end' })
    );
  },
  {
    title: '배포 전략별 새 버전 트래픽 비율',
    desc: '시간에 따른 새 버전 트래픽 비율은 All-at-once 가 즉시 100%, Rolling 이 배치씩, Blue/Green 이 한 번에 전환, Canary 가 10% 뒤 100%, Linear 가 균등 증분이며 나쁜 배포의 영향 범위가 여기서 갈린다.',
    y: '↑ 새 버전 트래픽 비율 (세로 0~100%)', x: '가로축: 시간 →', hit: '나쁜 배포의 영향',
    blast: [['100% 즉시'], ['배치 비율씩 증가'], ['전환 전 0%', '전환 후 100%'], ['처음엔 10%만', '(예시)'], ['증분 비율씩', '점증']],
  },
  {
    title: 'New-version traffic share by deployment strategy',
    desc: 'New-version traffic jumps to 100% with All-at-once, rises per batch with Rolling, switches at once with Blue/Green, goes 10% then 100% with Canary and in equal steps with Linear, which sets the blast radius.',
    y: '↑ New-version traffic share (vertical 0-100%)', x: 'horizontal: time →', hit: 'Bad release hits',
    blast: [['100% at once'], ['grows per batch'], ['0% before switch', '100% after'], ['only 10% first', '(example)'], ['grows step', 'by step']],
  });

// ── dop-c02 w16d2: Route 53 vs Global Accelerator 페일오버 ─
C('dop-c02-w16-route53-vs-ga-failover', 'dop-c02/week16/day2', 720, 392,
  (o) =>
    zone(14, 14, 692, 172, T.warn, o.r53Head) +
    box(34, 72, 150, 64, T.muted, [o.client, o.cache]) +
    box(262, 46, 180, 44, T.warn, ['Route 53', o.hc]) +
    box(540, 56, 146, 40, T.danger, [o.regA]) +
    box(540, 122, 146, 40, T.ok, [o.regB]) +
    arrow([[262, 72], [187, 88]], T.warn) +
    arrow([[184, 104], [500, 104], [500, 76], [537, 76]], T.danger, { dashed: true }) +
    arrow([[184, 126], [500, 126], [500, 142], [537, 142]], T.ok) +
    text(342, 119, o.ttl, { color: T.danger }) +
    text(342, 148, o.after, { color: T.ok }) +
    text(360, 175, o.r53Time, { cls: 't', color: T.warn }) +
    zone(14, 200, 692, 178, T.ok, o.gaHead) +
    box(34, 258, 150, 64, T.muted, [o.client, o.same]) +
    box(262, 252, 180, 76, T.accent, [o.ga, o.anycast, o.backbone]) +
    box(540, 238, 146, 40, T.danger, [o.regA], { dashed: true }) +
    box(540, 308, 146, 40, T.ok, [o.regB]) +
    arrow([[184, 290], [259, 290]], T.accent) +
    arrow([[442, 272], [500, 272], [500, 258], [537, 258]], T.danger, { dashed: true }) +
    arrow([[442, 308], [500, 308], [500, 328], [537, 328]], T.ok) +
    text(360, 364, o.gaTime, { cls: 't', color: T.ok }),
  {
    title: 'Route 53 와 Global Accelerator 의 페일오버 경로',
    desc: 'Route 53 는 헬스 체크 실패 시 DNS 응답을 바꾸지만 클라이언트가 TTL 동안 옛 IP 를 쓰고, Global Accelerator 는 고정 Anycast IP 를 그대로 둔 채 AWS 백본에서 건강한 리전으로 돌린다.',
    r53Head: 'Route 53 — DNS 계층', client: '클라이언트', cache: 'DNS 응답 캐시', hc: '헬스 체크 → DNS 응답 변경',
    regA: '리전 A (장애)', regB: '리전 B', ttl: 'TTL 동안: 옛 IP', after: 'TTL 만료 후: 새 IP', r53Time: '수십 초 ~ 수 분',
    gaHead: 'Global Accelerator — 네트워크 계층', same: 'IP 는 그대로', ga: 'Global Accelerator',
    anycast: '고정 Anycast IP 2개', backbone: 'AWS 백본에서 전환', gaTime: 'DNS 를 거치지 않음 · 1분 미만',
  },
  {
    title: 'Failover paths of Route 53 and Global Accelerator',
    desc: 'Route 53 changes the DNS answer when a health check fails, but clients keep the old IP for the TTL; Global Accelerator keeps the same Anycast IPs and shifts to a healthy Region on the AWS backbone.',
    r53Head: 'Route 53 — DNS layer', client: 'Client', cache: 'caches DNS answer', hc: 'health check → new answer',
    regA: 'Region A (down)', regB: 'Region B', ttl: 'during TTL: old IP', after: 'after TTL: new IP', r53Time: 'tens of seconds to minutes',
    gaHead: 'Global Accelerator — network layer', same: 'IP never changes', ga: 'Global Accelerator',
    anycast: '2 static Anycast IPs', backbone: 'shifts on the backbone', gaTime: 'No DNS involved · under a minute',
  });

// ── dva-c02 w1d1: CloudFront vs Global Accelerator ───────
C('dva-c02-w1-cloudfront-vs-ga-path', 'dva-c02/week1/day1', 720, 344,
  (o) =>
    zone(14, 14, 692, 160, T.accent, 'CloudFront (L7)') +
    box(30, 84, 110, 50, T.muted, [o.client]) +
    box(176, 40, 130, 40, T.violet, ['DNS']) +
    box(352, 84, 160, 50, T.accent, [o.edge, o.cache]) +
    box(570, 84, 120, 50, T.warn, [o.origin]) +
    arrow([[85, 84], [85, 60], [173, 60]], T.violet, { both: true }) +
    arrow([[140, 109], [349, 109]], T.accent, { both: true }) +
    arrow([[512, 109], [567, 109]], T.warn) +
    text(245, 100, o.near) +
    text(541, 154, o.miss) + text(432, 154, o.hit, { color: T.ok }) +
    zone(14, 188, 692, 142, T.ok, 'Global Accelerator (L4)') +
    box(30, 232, 110, 50, T.muted, [o.client]) +
    box(212, 232, 130, 50, T.ok, [o.edge, o.noCache]) +
    box(414, 232, 120, 50, T.violet, [o.backbone]) +
    box(570, 232, 120, 50, T.warn, [o.region]) +
    arrow([[140, 257], [209, 257]], T.ok) + arrow([[342, 257], [411, 257]], T.ok) + arrow([[534, 257], [567, 257]], T.ok) +
    text(175, 308, o.ip),
  {
    title: 'CloudFront 와 Global Accelerator 의 요청 경로',
    desc: 'CloudFront 는 DNS 로 가까운 엣지를 찾아 캐시에 있으면 바로 응답하고 없으면 오리진으로 가며, Global Accelerator 는 고정 Anycast IP 로 엣지에 들어와 캐시 없이 AWS 백본을 거쳐 리전으로 간다.',
    client: '클라이언트', edge: '가까운 엣지', cache: '캐시', origin: '오리진', near: 'HTTP/HTTPS 요청',
    miss: '캐시 미스일 때', hit: '히트면 바로 응답', noCache: '캐시 없음', backbone: 'AWS 백본', region: '리전',
    ip: '고정 Anycast IP 2개로 접속',
  },
  {
    title: 'Request paths through CloudFront and Global Accelerator',
    desc: 'CloudFront uses DNS to reach a nearby edge, answers from cache or goes to the origin; Global Accelerator enters an edge through static Anycast IPs and, with no cache, rides the AWS backbone to the Region.',
    client: 'Client', edge: 'Nearby edge', cache: 'cache', origin: 'Origin', near: 'HTTP/HTTPS request',
    miss: 'on cache miss', hit: 'hit: answer here', noCache: 'no cache', backbone: 'AWS backbone', region: 'Region',
    ip: 'via 2 static Anycast IPs',
  });

// ── dva-c02 w1d3: IRSA 시퀀스 ────────────────────────────
C('dva-c02-w1-irsa-sequence', 'dva-c02/week1/day3', 740, 470,
  (o) =>
    sequence([100, 300, 500, 660],
      [[T.accent, [o.pod, 'AWS SDK']], [T.violet, ['STS']], [T.warn, ['OIDC (JWKS)', o.cluster]], [T.ok, ['AWS API']]],
      [
        [0, 0, 100, [o.inject, o.env]],
        [0, 1, 168, ['AssumeRoleWith', 'WebIdentity']],
        [1, 2, 210, [o.getKey], T.warn],
        [2, 1, 244, [o.key], T.warn, true],
        [1, 1, 290, [o.verify], T.violet],
        [1, 0, 344, [o.creds], T.ok, true],
        [0, 3, 390, [o.call], T.ok],
        [0, 0, 428, [o.refresh]],
      ], 456, 140),
  {
    title: 'IRSA 의 자격 증명 발급 순서',
    desc: 'Pod 에 주입된 서비스 어카운트 토큰을 SDK 가 STS 에 보내면 STS 가 EKS 클러스터 OIDC 의 공개키로 서명을 검증해 임시 자격 증명을 주고, Pod 는 그것으로 AWS API 를 호출한다.',
    pod: 'Pod', cluster: 'EKS 클러스터', inject: 'SA 토큰 주입됨', env: 'SDK 가 env 확인', getKey: '공개키 조회', key: '공개키',
    verify: '서명 검증', creds: '임시 자격 증명', call: 'API 호출', refresh: '만료 전 자동 갱신',
  },
  {
    title: 'How IRSA issues credentials',
    desc: 'The SDK sends the injected service account token to STS, which verifies its signature with the EKS cluster OIDC public key and returns temporary credentials that the Pod uses to call AWS APIs.',
    pod: 'Pod', cluster: 'EKS cluster', inject: 'SA token injected', env: 'SDK reads env vars', getKey: 'fetch public key', key: 'public key',
    verify: 'verify signature', creds: 'temporary credentials', call: 'API call', refresh: 'auto refresh',
  });

// ── dva-c02 w2d3: EBS 암호화 ─────────────────────────────
C('dva-c02-w2-ebs-encryption-keys', 'dva-c02/week2/day3', 740, 500,
  (o) =>
    sequence([110, 370, 630],
      [[T.accent, ['EC2 / EBS']], [T.violet, ['AWS KMS']], [T.ok, ['Nitro', o.host]]],
      [
        [0, 1, 112, ['① GenerateDataKeyWithoutPlaintext']],
        [1, 0, 148, [o.encDek], T.violet, true],
        [0, 0, 192, [o.meta], T.warn],
        [0, 1, 256, [o.attach]],
        [1, 0, 292, [o.plain], T.violet, true],
        [0, 2, 340, [o.load], T.ok],
        [2, 2, 396, [o.memory, o.disk], T.ok],
        [2, 0, 452, [o.io], T.ok],
      ], 462, 180) +
    text(370, 486, o.again),
  {
    title: 'EBS 암호화에서 데이터 키가 움직이는 길',
    desc: '볼륨을 만들 때 KMS 에서 받은 암호화된 DEK 는 볼륨 메타데이터에 저장되고, 연결할 때 KMS 가 복호화한 평문 DEK 를 Nitro 메모리에만 두고 블록을 암호화한다.',
    host: 'EC2 호스트', encDek: '② 암호화된 DEK', meta: '③ 볼륨 메타데이터에 저장', attach: '④ 연결: 암호화된 DEK 를 Decrypt',
    plain: '⑤ 평문 DEK', load: '⑥ 평문 DEK 전달', memory: '평문 DEK 는 메모리에만', disk: '디스크에 안 씀', io: '⑦ AES-256 암호화된 블록 I/O',
    again: '다시 연결할 때마다 메타데이터의 암호화된 DEK 를 KMS 로 다시 복호화한다',
  },
  {
    title: 'Where the data key goes in EBS encryption',
    desc: 'At volume creation KMS returns an encrypted DEK that is stored in volume metadata; on attach KMS decrypts it and the plaintext DEK lives only in Nitro memory to encrypt blocks.',
    host: 'EC2 host', encDek: '② encrypted DEK', meta: '③ saved in volume metadata', attach: '④ attach: Decrypt the encrypted DEK',
    plain: '⑤ plaintext DEK', load: '⑥ hand over plaintext DEK', memory: 'plaintext DEK: memory only', disk: 'never on disk', io: '⑦ AES-256 encrypted block I/O',
    again: 'Every re-attach has KMS decrypt the encrypted DEK from the metadata again',
  });

// ── dva-c02 w2d4: ALB · NLB · GWLB 경로 ──────────────────
C('dva-c02-w2-alb-nlb-gwlb-paths', 'dva-c02/week2/day4', 720, 366,
  (o) =>
    zone(14, 14, 692, 100, T.accent, 'ALB (L7)') +
    box(30, 48, 120, 50, T.muted, [o.client]) + box(260, 48, 200, 50, T.accent, ['ALB', o.content]) + box(570, 48, 120, 50, T.ok, [o.target]) +
    arrow([[150, 73], [257, 73]], T.accent) + arrow([[460, 73], [567, 73]], T.accent) +
    text(205, 64, 'HTTP(S)') + text(515, 64, 'XFF') +
    zone(14, 124, 692, 100, T.ok, 'NLB (L4)') +
    box(30, 158, 120, 50, T.muted, [o.client]) + box(260, 158, 200, 50, T.ok, ['NLB', o.l4]) + box(570, 158, 120, 50, T.ok, [o.target]) +
    arrow([[150, 183], [257, 183]], T.ok) + arrow([[460, 183], [567, 183]], T.ok) +
    text(205, 174, 'TCP/UDP') + text(515, 174, o.srcIp) +
    zone(14, 234, 692, 118, T.warn, 'GWLB (L3)') +
    box(30, 278, 120, 50, T.muted, [o.traffic]) + box(260, 278, 160, 50, T.warn, ['GWLB', 'GENEVE']) + box(540, 278, 150, 50, T.violet, [o.appliance, o.inspect]) +
    arrow([[150, 294], [257, 294]], T.warn) + arrow([[420, 294], [537, 294]], T.warn) +
    arrow([[540, 314], [423, 314]], T.violet) + arrow([[260, 314], [153, 314]], T.violet) +
    text(205, 342, o.back),
  {
    title: 'ALB, NLB, GWLB 의 트래픽 경로',
    desc: 'ALB 는 HTTP 내용을 읽어 라우팅하고 클라이언트 IP 를 X-Forwarded-For 로 넘기며, NLB 는 원본 IP 를 그대로 전달하고, GWLB 는 어플라이언스를 거친 트래픽을 원래 경로로 돌려보낸다.',
    client: '클라이언트', content: 'path·host·header 라우팅', target: '백엔드', l4: '연결을 그대로 통과', srcIp: '원본 IP',
    traffic: 'VPC 트래픽', appliance: '보안 어플라이언스', inspect: '방화벽 · IDS', back: '원래 경로로 복귀',
  },
  {
    title: 'Traffic paths through ALB, NLB and GWLB',
    desc: 'ALB routes on HTTP content and passes the client IP in X-Forwarded-For, NLB forwards the source IP unchanged, and GWLB sends traffic through an appliance and back to its original path.',
    client: 'Client', content: 'path/host/header routing', target: 'Backend', l4: 'connection passthrough', srcIp: 'source IP',
    traffic: 'VPC traffic', appliance: 'Security appliance', inspect: 'firewall · IDS', back: 'back to original path',
  });

// ── dva-c02 w6d2: GSI 스로틀 ─────────────────────────────
C('dva-c02-w6-gsi-backpressure', 'dva-c02/week6/day2', 720, 232,
  (o) =>
    box(20, 60, 150, 60, T.muted, [o.app, o.rate]) +
    box(280, 60, 180, 60, T.accent, [o.base, 'WCU 1,000']) +
    box(560, 60, 140, 60, T.danger, ['GSI', 'WCU 100'], { fill: 0.18 }) +
    arrow([[170, 78], [277, 78]], T.accent) +
    arrow([[460, 78], [557, 78]], T.accent) +
    arrow([[630, 120], [630, 168], [370, 168], [370, 123]], T.danger, { dashed: true }) +
    arrow([[280, 104], [173, 104]], T.danger, { dashed: true }) +
    text(510, 52, o.repl) +
    text(500, 188, o.back, { color: T.danger }) +
    text(225, 140, o.throttle, { color: T.danger }) +
    text(630, 40, o.short, { color: T.danger }) +
    text(360, 216, o.note),
  {
    title: 'GSI 용량 부족이 기본 테이블로 번지는 역압',
    desc: '초당 800 쓰기는 기본 테이블 1,000 WCU 안이지만 GSI 복제가 100 WCU 에 막혀 스로틀되고, 그 역압으로 기본 테이블 쓰기까지 스로틀된다.',
    app: '애플리케이션', rate: '800 WCU/s 쓰기', base: '기본 테이블', repl: '비동기 복제', back: '역압 (back-pressure)',
    throttle: '쓰기 스로틀', short: '800 필요 > 100', note: '800 < 1,000 이라 기본 테이블만 보면 여유가 있어 보인다',
  },
  {
    title: 'GSI back-pressure onto the base table',
    desc: '800 writes per second fit the base table’s 1,000 WCU, but GSI replication is capped at 100 WCU and throttles, and the back-pressure throttles base table writes too.',
    app: 'Application', rate: 'writes 800 WCU/s', base: 'Base table', repl: 'async copy', back: 'back-pressure',
    throttle: 'writes throttled', short: 'needs 800 > 100', note: '800 < 1,000, so the base table alone looks fine',
  });

// ── dva-c02 w7d2: IAM DB 인증 ────────────────────────────
C('dva-c02-w7-iam-db-auth-sequence', 'dva-c02/week7/day2', 740, 396,
  (o) =>
    sequence([120, 370, 620],
      [[T.accent, [o.app]], [T.violet, [o.role, o.roleSub]], [T.ok, ['RDS']]],
      [
        [0, 1, 108, [o.ask]],
        [1, 0, 142, [o.creds], T.violet, true],
        [0, 0, 198, [o.sign, o.local, o.ttl], T.warn],
        [0, 2, 262, [o.connect], T.accent],
        [2, 2, 318, [o.c1, o.c2, 'rds-db:connect'], T.ok],
        [2, 0, 374, [o.okConn], T.ok, true],
      ], 384, 180),
  {
    title: 'RDS IAM 인증의 토큰 흐름',
    desc: '앱이 IAM 역할의 임시 자격 증명으로 15분짜리 SigV4 토큰을 로컬에서 만들어 TLS 연결의 비밀번호로 내면, RDS 가 만료와 서명, rds-db:connect 권한을 검증한다.',
    app: '애플리케이션', role: 'IAM 역할', roleSub: '인스턴스 프로필 등', ask: '① 자격 증명 요청', creds: '임시 자격 증명',
    sign: '② SigV4 토큰 생성', local: '로컬 서명', ttl: '유효 15분', connect: '③ TLS 연결: 비밀번호 = 토큰',
    c1: '④ 만료 · 서명', c2: '권한 검증', okConn: '연결 수립',
  },
  {
    title: 'Token flow of RDS IAM authentication',
    desc: 'The app signs a 15-minute SigV4 token locally with IAM role credentials and sends it as the password over TLS; RDS checks expiry, signature and the rds-db:connect permission.',
    app: 'Application', role: 'IAM role', roleSub: 'e.g. instance profile', ask: '① get credentials', creds: 'temporary credentials',
    sign: '② build SigV4 token', local: 'signed locally', ttl: 'valid 15 min', connect: '③ TLS connect: password = token',
    c1: '④ expiry, signature', c2: 'and permission', okConn: 'connected',
  });

// ── dva-c02 w10d2: X-Ray 데몬 ────────────────────────────
C('dva-c02-w10-xray-who-sends', 'dva-c02/week10/day2', 720, 310,
  (o) => {
    const row = (y, label, color, a, mid, end, endColor) =>
      text(20, y + 27, label, { cls: 'h', anchor: 'start', color }) +
      box(150, y, 150, 44, T.accent, [a]) + box(390, y, 170, 44, color, mid.lines, { dashed: mid.dashed }) +
      box(610, y, 90, 44, endColor, [end]) +
      arrow([[300, y + 22], [387, y + 22]], color) + text(345, y + 14, 'UDP 2000');
    return (
      row(20, 'EC2 · ECS', T.ok, o.sdk, { lines: [o.daemon, o.yours] }, 'X-Ray', T.ok) +
      arrow([[560, 42], [607, 42]], T.ok) +
      row(98, 'Lambda', T.violet, o.sdk, { lines: [o.builtin, o.aws] }, 'X-Ray', T.ok) +
      arrow([[560, 120], [607, 120]], T.violet) +
      row(176, o.none, T.danger, o.sdk, { lines: [o.missing], dashed: true }, '✕', T.danger) +
      text(360, 262, o.lost, { cls: 't', color: T.danger }) +
      text(360, 290, o.note)
    );
  },
  {
    title: '추적 데이터를 누가 X-Ray 로 보내는가',
    desc: 'EC2 와 ECS 는 SDK 가 UDP 2000 으로 직접 띄운 데몬에 보내 X-Ray 로 전달하고, Lambda 는 내장 데몬이 맡으며, 데몬이 없으면 추적이 에러 없이 사라진다.',
    sdk: '앱 + X-Ray SDK', daemon: 'X-Ray 데몬', yours: '직접 실행 (사이드카)', builtin: '내장 데몬', aws: 'AWS 가 제공',
    none: '데몬 없음', missing: '받는 곳 없음', lost: '에러 없이 조용히 유실', note: '데몬은 span 을 모아 HTTPS 배치로 X-Ray 에 보낸다',
  },
  {
    title: 'Who sends trace data to X-Ray',
    desc: 'On EC2 and ECS the SDK sends over UDP 2000 to a daemon you run, which forwards to X-Ray; Lambda has a built-in daemon; with no daemon the traces vanish without any error.',
    sdk: 'App + X-Ray SDK', daemon: 'X-Ray daemon', yours: 'you run it (sidecar)', builtin: 'Built-in daemon', aws: 'provided by AWS',
    none: 'No daemon', missing: 'nobody listening', lost: 'silently lost, no error', note: 'The daemon batches spans and sends them to X-Ray over HTTPS',
  });

// ── dva-c02 w11d2: SNS DLQ 와 Lambda DLQ ─────────────────
C('dva-c02-w11-sns-dlq-vs-lambda-dlq', 'dva-c02/week11/day2', 720, 250,
  (o) =>
    box(20, 40, 130, 56, T.muted, [o.pub]) + box(240, 40, 150, 56, T.accent, ['SNS', o.topic]) + box(530, 40, 170, 56, T.violet, ['Lambda', o.sub]) +
    arrow([[150, 68], [237, 68]]) + arrow([[390, 68], [527, 68]], T.accent) +
    text(460, 58, o.deliver) +
    arrow([[460, 68], [460, 130], [315, 130], [315, 157]], T.warn, { dashed: true }) +
    arrow([[615, 96], [615, 157]], T.danger, { dashed: true }) +
    box(215, 160, 200, 52, T.warn, [o.snsDlq, o.snsDlqSub]) +
    box(515, 160, 190, 52, T.danger, ['Lambda DLQ']) +
    text(307, 118, o.f1, { anchor: 'end', color: T.warn }) +
    text(607, 130, o.f2, { anchor: 'end', color: T.danger }) +
    text(315, 234, o.q1) + text(610, 234, o.q2),
  {
    title: '전달 실패와 처리 실패가 가는 DLQ',
    desc: 'SNS 가 구독자에게 전달하지 못하면 재시도 뒤 SNS 구독 DLQ 로, Lambda 가 전달받은 비동기 호출 처리에 실패하면 Lambda DLQ 로 간다.',
    pub: '발행자', topic: '토픽', sub: '구독자', deliver: '전달', snsDlq: 'SNS 구독 DLQ', snsDlqSub: 'SQS 큐',
    f1: '① 재시도 소진', f2: '② 처리 실패', q1: 'SNS → 구독자 전달의 실패', q2: '전달된 뒤 처리의 실패',
  },
  {
    title: 'Which DLQ catches delivery and processing failures',
    desc: 'If SNS cannot deliver to a subscriber, after retries the message goes to the SNS subscription DLQ; if Lambda receives it but fails the async processing, it goes to the Lambda DLQ.',
    pub: 'Publisher', topic: 'topic', sub: 'subscriber', deliver: 'delivery', snsDlq: 'SNS subscription DLQ', snsDlqSub: 'SQS queue',
    f1: '① retries exhausted', f2: '② processing fails', q1: 'SNS could not deliver', q2: 'delivered, then failed',
  });

// ── dva-c02 w11d4: REST 와 AppSync ───────────────────────
C('dva-c02-w11-rest-vs-appsync', 'dva-c02/week11/day4', 720, 392,
  (o) =>
    zone(14, 14, 692, 166, T.warn, o.rest) +
    box(34, 70, 130, 60, T.muted, [o.client, o.combine]) +
    [[46, o.user], [92, o.orders], [138, o.reco]].map(([y, label]) => box(520, y - 2, 160, 36, T.warn, [label])).join('') +
    arrow([[164, 84], [340, 62], [517, 62]], T.warn, { both: true }) +
    arrow([[164, 100], [340, 108], [517, 108]], T.warn, { both: true }) +
    arrow([[164, 118], [340, 154], [517, 154]], T.warn, { both: true }) +
    text(360, 40, o.three, { cls: 't', color: T.warn }) +
    zone(14, 194, 692, 184, T.ok, 'AppSync (GraphQL)') +
    box(34, 254, 130, 60, T.muted, [o.client]) +
    box(284, 244, 160, 80, T.ok, ['AppSync', o.resolver]) +
    box(540, 228, 150, 36, T.violet, ['DynamoDB']) +
    box(540, 280, 150, 36, T.violet, ['Lambda']) +
    box(540, 332, 150, 36, T.violet, ['RDS · HTTP …']) +
    arrow([[164, 284], [281, 284]], T.ok, { both: true }) +
    arrow([[444, 264], [500, 264], [500, 246], [537, 246]], T.ok) +
    arrow([[444, 290], [500, 290], [500, 298], [537, 298]], T.ok) +
    arrow([[444, 312], [500, 312], [500, 350], [537, 350]], T.ok) +
    text(223, 274, o.one, { cls: 't', color: T.ok }) +
    text(223, 306, o.shape),
  {
    title: 'REST 의 여러 호출과 AppSync 의 한 번 쿼리',
    desc: 'REST 는 클라이언트가 엔드포인트 세 곳을 각각 호출해 조합하고, AppSync 는 쿼리 한 번을 받아 필드별 리졸버가 여러 데이터 소스에서 모아 그 모양대로 응답한다.',
    rest: 'REST', client: '클라이언트', combine: '결과를 조합', user: '사용자 정보', orders: '최근 주문', reco: '추천 상품',
    three: '호출 3번', resolver: '필드별 리졸버', one: '쿼리 1번', shape: '요청한 모양대로',
  },
  {
    title: 'Several REST calls versus one AppSync query',
    desc: 'With REST the client calls three endpoints and combines the results; AppSync takes one query, and per-field resolvers gather from several data sources and answer in the requested shape.',
    rest: 'REST', client: 'Client', combine: 'combines results', user: 'User info', orders: 'Recent orders', reco: 'Recommendations',
    three: '3 calls', resolver: 'per-field resolvers', one: '1 query', shape: 'asked-for shape',
  });

// ── aif-c01 w3d2: 임베딩 공간 ────────────────────────────
C('aif-c01-w3-embedding-space', 'aif-c01/week3/day2', 680, 356,
  (o) => {
    const dot = (x, y, c, label, dx = 12, anchor = 'start') => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>` + text(x + dx, y + 5, label, { cls: 't', color: c, anchor });
    return (
      `<path class="ln" d="M50,30 V300 H640"/>` +
      `<ellipse cx="455" cy="100" rx="120" ry="62" fill="${T.accent}" fill-opacity=".07" stroke="${T.accent}" stroke-dasharray="5 4"/>` +
      dot(430, 80, T.accent, o.king) + dot(490, 112, T.accent, o.queen) +
      dot(150, 240, T.danger, o.apple) +
      dot(395, 125, T.warn, o.query, -12, 'end') +
      arrow([[401, 118], [425, 87]], T.warn) +
      text(530, 184, o.close, { color: T.accent }) +
      arrow([[168, 228], [360, 138]], T.axis, { dashed: true, both: true }) +
      text(290, 206, o.far) +
      text(60, 322, o.nearest, { anchor: 'start', color: T.warn }) +
      text(60, 342, o.note, { anchor: 'start' })
    );
  },
  {
    title: '의미가 가까우면 벡터 공간에서도 가깝다',
    desc: '2차원으로 그린 벡터 공간에서 왕과 여왕은 가깝고 사과는 멀리 있으며, 질문 벡터에서는 가장 가까운 것이 검색 결과가 된다.',
    king: '왕', queen: '여왕', apple: '사과', query: '질문 벡터', close: '의미가 비슷 → 가까움', far: '의미가 다름 → 멂',
    nearest: '검색: 질문 벡터에서 가장 가까운 것을 고른다 (여기서는 "왕")', note: '2차원으로 줄여 그린 개념도 — 실제 임베딩은 수백~수천 차원',
  },
  {
    title: 'Close in meaning means close in vector space',
    desc: 'In a two-dimensional sketch of vector space, king and queen sit close and apple sits far away, and the item nearest to the query vector is what search returns.',
    king: 'king', queen: 'queen', apple: 'apple', query: 'query vector', close: 'similar meaning → close', far: 'different → far',
    nearest: 'Search picks what is nearest to the query vector (here "king")', note: 'A 2-D simplification — real embeddings have hundreds to thousands of dimensions',
  });

// ── aif-c01 w3d5: 질문 하나의 일생 ───────────────────────
C('aif-c01-w3-request-lifecycle', 'aif-c01/week3/day5', 720, 500,
  (o) =>
    box(40, 14, 360, 36, T.muted, [o.q]) +
    o.steps.map((s, i) => {
      const y = 76 + i * 70;
      const c = [T.accent, T.accent, T.warn, T.accent, T.violet, T.ok][i];
      return arrow([[220, y - 26], [220, y - 3]]) +
        box(40, y, 360, 44, c, [s]) +
        `<line x1="400" y1="${y + 22}" x2="426" y2="${y + 22}" stroke="${T.axis}" stroke-dasharray="3 3"/>` +
        box(428, y, 272, 44, T.warn, [o.costs[i]], { dashed: true, fill: 0.05 });
    }).join('') +
    text(564, 66, o.costHead, { cls: 'h', color: T.warn }),
  {
    title: '질문 하나가 답이 되기까지',
    desc: '질문이 임베딩과 벡터 검색, 프롬프트 조립, 컨텍스트 윈도우, 토큰 생성, 가드레일, 사람 확인을 차례로 거치며 단계마다 비용이나 한도가 걸린다.',
    q: '질문: "출장비 한도가 얼마야?"',
    steps: ['① 임베딩 → 벡터 검색', '② 지시 + 조각 + 질문 조립', '③ 컨텍스트 윈도우', '④ 토큰을 하나씩 생성', '⑤ 가드레일 · 근거 확인', '⑥ 영향이 큰 건은 사람 확인'],
    costHead: '돈·한도가 걸리는 곳',
    costs: ['임베딩 호출 · 벡터 저장소', '입력 토큰', '넘치면 잘리거나 거부', '출력 토큰', '가드레일 검사', '사람의 시간'],
  },
  {
    title: 'How one question becomes an answer',
    desc: 'A question goes through embedding and vector search, prompt assembly, the context window, token generation, guardrails and human review, each with its own cost or limit.',
    q: 'Question: "What is the travel expense limit?"',
    steps: ['① Embed → vector search', '② Instructions + chunks + question', '③ Context window', '④ Generate token by token', '⑤ Guardrails and grounding check', '⑥ Human review if high impact'],
    costHead: 'Where cost or limits apply',
    costs: ['embedding call · vector store', 'input tokens', 'overflow: cut or rejected', 'output tokens', 'guardrail checks', 'people’s time'],
  });

// ── aif-c01 w3d5: temperature 와 Top-K · Top-P ───────────
C('aif-c01-w3-temperature-topk-topp', 'aif-c01/week3/day5', 720, 420,
  (o) => {
    // [막대 높이, 후보에서 잘린 여부]
    const panels = [
      [[0.7, 0.2, 0.1], [0, 0, 0]],
      [[0.92, 0.06, 0.02], [0, 0, 0]],
      [[0.46, 0.31, 0.23], [0, 0, 0]],
      [[0.7, 0.2, 0.1], [0, 0, 1]],
      [[0.7, 0.2, 0.1], [0, 1, 1]],
      [[0.7, 0.2, 0.1], [0, 0, 1]],
    ];
    return panels.map(([hs, cut], i) => {
      const x = 20 + (i % 3) * 232, y = 14 + Math.floor(i / 3) * 188, base = y + 138;
      const c = i === 0 ? T.muted : i < 3 ? T.accent : T.violet;
      return zone(x, y, 216, 180, c, o.heads[i]) +
        hs.map((h, k) => {
          const bx = x + 24 + k * 62, bh = h * 82;
          return `<rect x="${bx}" y="${base - bh}" width="44" height="${bh}" fill="${cut[k] ? T.axis : c}" fill-opacity="${cut[k] ? 0.25 : 0.55}" stroke="${cut[k] ? T.axis : c}"${cut[k] ? ' stroke-dasharray="4 3"' : ''}/>` +
            text(bx + 22, base + 16, o.words[k], { color: cut[k] ? T.muted : T.text }) +
            (cut[k] ? text(bx + 22, base - bh - 8, '✕', { cls: 't', color: T.danger }) : i === 0 || i > 2 ? text(bx + 22, base - bh - 6, String(h)) : '');
        }).join('') +
        text(x + 108, base + 34, o.notes[i]);
    }).join('') + text(360, 406, o.foot);
  },
  {
    title: 'temperature 는 모양을 바꾸고 Top-K·Top-P 는 후보를 자른다',
    desc: '말 0.7, 얼룩말 0.2, 유니콘 0.1 후보에 temperature 는 분포를 뾰족하거나 평평하게 만들고, Top-K 2 는 말과 얼룩말만, Top-P 0.7 은 말만, 0.9 는 말과 얼룩말만 남긴다.',
    heads: ['원래 확률', 'temperature 낮춤', 'temperature 높임', 'Top-K = 2', 'Top-P = 0.7', 'Top-P = 0.9'],
    words: ['말', '얼룩말', '유니콘'],
    notes: ['', '더 뾰족 (개념도)', '더 평평 (개념도)', '상위 2개만', '누적 0.7 까지', '누적 0.9 까지'],
    foot: '"말발굽 소리가 들린다. 저것은 ___" 의 다음 토큰 후보',
  },
  {
    title: 'temperature reshapes while Top-K and Top-P cut candidates',
    desc: 'With horse 0.7, zebra 0.2 and unicorn 0.1, temperature sharpens or flattens the distribution, Top-K 2 keeps horse and zebra, Top-P 0.7 keeps only horse and 0.9 keeps horse and zebra.',
    heads: ['Original', 'lower temperature', 'higher temperature', 'Top-K = 2', 'Top-P = 0.7', 'Top-P = 0.9'],
    words: ['horse', 'zebra', 'unicorn'],
    notes: ['', 'sharper (sketch)', 'flatter (sketch)', 'top 2 only', 'up to 0.7 total', 'up to 0.9 total'],
    foot: 'Next-token candidates for "I hear hoofbeats. It is a ___"',
  });
