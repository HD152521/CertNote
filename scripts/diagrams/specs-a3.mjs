// group4 우선순위 A 그림. 실행: node scripts/diagrams/build.mjs specs-a3.mjs
import { flowDown, util, T } from './render.mjs';

const { esc, shell, ARROW } = util;
const DEA = 'content/aws-certs/dea-c01/week2/day2.md';
const DEA_EN = 'content/en/dea-c01/week2/day2.md';
const LM = 'content/aws-certs/linux-master-1';

const lambdaFail = (t) => () =>
  flowDown({
    title: t.title,
    desc: t.desc,
    w: 660,
    steps: [
      { label: t.shard[0], sub: t.shard[1] },
      { label: t.batch[0], sub: t.batch[1] },
      { label: t.error[0], sub: t.error[1], note: t.error[2], color: T.danger },
      { label: t.bisect[0], sub: t.bisect[1], note: t.bisect[2], color: T.warn },
      { label: t.limit[0], sub: t.limit[1], note: t.limit[2], color: T.warn },
      { label: t.dest[0], sub: t.dest[1], color: T.violet },
      { label: t.next[0], sub: t.next[1], color: T.ok },
    ],
  });

// 디렉터리 -> inode -> (간접 포인터 블록) -> 데이터 블록
function inodePointers() {
  const w = 800, h = 372;
  const box = (x, y, bw, bh, c, lines, cls = 'm') =>
    `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="5" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-opacity=".6"/>` +
    lines.map((s, i) => `<text class="${cls}" x="${x + bw / 2}" y="${y + bh / 2 + 5 + (i - (lines.length - 1) / 2) * 18}" text-anchor="middle">${esc(s)}</text>`).join('');
  const arrow = (x1, y1, x2, y2) =>
    `<line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#a-${T.axis.slice(1)})"/>`;
  let body = ARROW(T.axis);
  body += `<text class="h" x="95" y="30" text-anchor="middle">디렉터리</text>
<text class="h" x="304" y="30" text-anchor="middle">inode</text>
<text class="h" x="750" y="30" text-anchor="middle">데이터</text>`;
  body += box(20, 62, 150, 56, T.violet, ['파일이름', '→ inode 번호'], 't');
  body += arrow(172, 90, 204, 90);
  body += `<rect x="208" y="46" width="192" height="276" rx="6" fill="${T.accent}" fill-opacity=".06" stroke="${T.accent}" stroke-opacity=".55"/>`;
  ['타입 · 권한 · UID/GID', '링크 수 · 크기', 'atime · mtime · ctime'].forEach((s, i) => {
    body += `<text class="m" x="304" y="${68 + i * 19}" text-anchor="middle">${esc(s)}</text>`;
  });
  ['직접 포인터 12개', '단일 간접', '이중 간접', '삼중 간접'].forEach((label, depth) => {
    const y = 132 + depth * 46;
    body += box(220, y, 168, 34, T.accent, [label], 't');
    let from = 388;
    for (let k = 0; k < depth; k++) {
      const x = 416 + k * 100;
      body += arrow(from + 2, y + 17, x - 4, y + 17) + box(x, y, 82, 34, T.warn, ['포인터 블록']);
      from = x + 82;
    }
    body += arrow(from + 2, y + 17, 714, y + 17) + box(718, y, 64, 34, T.ok, ['블록']);
  });
  body += `<text class="m" x="20" y="348">파일 이름은 inode 에 없고 부모 디렉터리가 가진다. 위 포인터 구조는 ext2/3 방식이며 ext4 는 익스텐트를 쓴다.</text>`;
  return shell(w, h, body, {
    title: 'inode 와 데이터 블록 포인터',
    desc: '디렉터리의 파일이름이 inode 번호를 가리키고, inode 는 메타데이터와 직접 12개, 단일, 이중, 삼중 간접 포인터로 데이터 블록을 찾는다.',
  });
}

export const specs = {
  'dea-c01-w2-kds-lambda-failure': {
    src: DEA,
    svg: lambdaFail({
      title: 'Lambda 컨슈머의 실패 처리',
      desc: '실패한 배치는 재시도되고 그동안 뒤 레코드는 기다린다. 반분할과 한도를 설정하면 포기한 배치의 정보를 SQS 또는 SNS 로 보내고 다음으로 넘어간다.',
      shard: ['샤드', '레코드가 순서대로 쌓인다'],
      batch: ['배치를 Lambda 에 전달', '샤드마다 순서대로'],
      error: ['함수가 오류를 반환', '같은 배치를 재시도', '뒤 레코드는 대기'],
      bisect: ['배치를 반으로 분할', 'BisectBatchOnFunctionError=true', '문제 레코드를 좁힌다'],
      limit: ['한도를 넘으면 포기', '재시도 횟수 · 레코드 나이 한도', '기본값은 무한(-1)'],
      dest: ['SQS · SNS 로 정보 전송', '실패 대상(DestinationConfig)'],
      next: ['다음 배치 진행', '나머지 레코드가 흘러간다'],
    }),
  },
  'en/dea-c01-w2-kds-lambda-failure': {
    src: DEA_EN,
    svg: lambdaFail({
      title: 'Failure handling with a Lambda consumer',
      desc: 'A failed batch is retried while later records wait. With bisecting and limits set, information about the abandoned batch goes to SQS or SNS and processing moves on.',
      shard: ['Shard', 'records queue up in order'],
      batch: ['Batch handed to Lambda', 'in order, shard by shard'],
      error: ['Function returns an error', 'the same batch is retried', 'later records wait'],
      bisect: ['Batch is split in half', 'BisectBatchOnFunctionError=true', 'narrows down the bad record'],
      limit: ['Give up past the limit', 'retry count or record age limit', 'default is infinite (-1)'],
      dest: ['Info sent to SQS or SNS', 'failure destination (DestinationConfig)'],
      next: ['Next batch proceeds', 'the remaining records flow'],
    }),
  },
  'linux-master-1-w4-acl-order': {
    src: `${LM}/week4/day4.md`,
    svg: () =>
      flowDown({
        title: 'ACL 접근 판정 순서',
        desc: '소유자, 지정 사용자, 소유 그룹과 지정 그룹, other 순서로 판정하며 지정 사용자와 그룹 권한은 mask 로 제한된다.',
        w: 660,
        steps: [
          { label: '① 파일 소유자인가?', note: '예 → owner 권한 적용', edge: '아니오' },
          { label: '② named user ACL 에 있는가?', sub: 'mask 가 상한', note: '예 → 그 항목 적용', edge: '아니오', color: T.warn },
          { label: '③ 소유 그룹 · named group 인가?', sub: 'mask 가 상한', note: '예 → 그 중에서 적용', edge: '아니오', color: T.warn },
          { label: '④ 아무에도 안 맞음', note: 'other 권한 적용', color: T.violet },
        ],
      }),
  },
  'linux-master-1-w5-inode-pointers': { src: `${LM}/week5/day1.md`, svg: inodePointers },
};
