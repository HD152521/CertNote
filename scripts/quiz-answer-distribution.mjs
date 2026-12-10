#!/usr/bin/env node
// 자격증(트랙)별 일차 퀴즈 정답 글자 분포를 측정해 표로 출력한다. 읽기 전용.
//
// 왜 필요한가: 일차 퀴즈의 정답이 B 에 70~90% 쏠린 트랙이 있다(모의고사는 균형). "B 만 찍으면 맞는" 상태는
// 학습 신호를 오염시킨다. 재배열은 별도 라운드에서 하고, 여기서는 현황을 재고 baseline 으로 고정해
// 더 나빠지지 않게 한다(src/lib/quizAnswerDistribution.test.ts).
//
// 사용:
//   node scripts/quiz-answer-distribution.mjs                  # 표 출력
//   node scripts/quiz-answer-distribution.mjs --json           # JSON 출력
//   node scripts/quiz-answer-distribution.mjs --write-baseline # src/data/answer-distribution-baseline.json 갱신
//     (분포를 의도적으로 개선했을 때만. 악화한 채로 갱신하지 말 것)
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createJiti } from 'jiti';

const { collectAnswerDistribution, topShare } = await createJiti(import.meta.url).import(
  '../src/lib/quizAnswerDistribution.ts',
);

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const BASELINE_PATH = path.join(process.cwd(), 'src', 'data', 'answer-distribution-baseline.json');
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const dist = await collectAnswerDistribution(CONTENT_ROOT);
const args = new Set(process.argv.slice(2));

if (args.has('--write-baseline')) {
  await fs.writeFile(BASELINE_PATH, `${JSON.stringify(dist, null, 2)}\n`, 'utf8');
  console.log(`baseline 갱신: ${path.relative(process.cwd(), BASELINE_PATH)}`);
} else if (args.has('--json')) {
  console.log(JSON.stringify(dist, null, 2));
} else {
  const rows = Object.entries(dist).sort(([, a], [, b]) => topShare(b) - topShare(a));
  console.log(['track'.padEnd(14), 'total'.padStart(6), ...LETTERS.map((l) => l.padStart(5)), 'top'.padStart(6)].join(' '));
  for (const [slug, d] of rows) {
    const cells = LETTERS.map((l) => String(d.counts[l] ?? 0).padStart(5));
    console.log([slug.padEnd(14), String(d.total).padStart(6), ...cells, `${d.topLetter} ${(topShare(d) * 100).toFixed(0)}%`.padStart(6)].join(' '));
  }
}
