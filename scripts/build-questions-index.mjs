// 전체 콘텐츠의 연습 문제를 모아 안정적 ID와 함께 src/data/questions.json 생성.
// 파싱은 src/lib/parseQuiz.ts 를 그대로 사용한다(런타임 ID 일치, src/lib/questionIndex.test.ts 로 검증).
// ID 는 src/lib/questionId.ts 를 그대로 불러 만든다(`${slug}-w${week}-d${day}-q${index}`, index = 1-based 위치;
// 합쳐진 day 는 옛 day 의 ID 를 유지 — 그 파일 주석 참고).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createJiti } from 'jiti';

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const OUTPUT = path.join(process.cwd(), 'src', 'data', 'questions.json');

// 해석기는 화면(src/lib/parseQuiz.ts)의 것을 그대로 불러 쓴다. 사본을 따로 두면 한쪽만 읽는 형식이 생겨
// 그 문제의 풀이 기록·복습이 저장되지 않는다(2026-12 에 52개 일차 665문항이 빠져 있었다).
const jiti = createJiti(import.meta.url);
const { parseQuiz } = await jiti.import('../src/lib/parseQuiz.ts');
const { questionId } = await jiti.import('../src/lib/questionId.ts');

async function listDirs(p) {
  const entries = await fs.readdir(p, { withFileTypes: true });
  return entries.filter((e) => e.isDirectory()).map((e) => e.name);
}

async function main() {
  const out = [];
  const categories = await listDirs(CONTENT_ROOT);
  for (const category of categories) {
    // 영어판(en)은 한국어 문항의 '번역'이라 같은 문항 id를 재사용한다.
    // 인덱스에 넣으면 id가 중복되므로 제외 — 채점·SRS는 한국어 엔트리로 동작한다.
    if (category === 'en') continue;
    const categoryDir = path.join(CONTENT_ROOT, category);
    const slugs = await listDirs(categoryDir);
    for (const slug of slugs) {
      const slugDir = path.join(categoryDir, slug);
      // 섹션은 meta.json 이 단일 출처다(예전엔 slug 하드코딩이라 linux-master-2 가 aws 로 찍혔다).
      const section = await fs
        .readFile(path.join(slugDir, 'meta.json'), 'utf8')
        .then((t) => JSON.parse(t).section ?? 'aws')
        .catch((e) => {
          // meta.json 이 없는 폴더만 aws 로 본다. 깨진 meta.json 은 조용히 넘기지 않는다.
          if (e.code === 'ENOENT') return 'aws';
          throw e;
        });
      const weeks = (await listDirs(slugDir)).filter((w) => /^week\d+$/.test(w));
      for (const weekName of weeks) {
        const week = Number.parseInt(weekName.slice(4), 10);
        for (let day = 1; day <= 10; day++) {
          const file = path.join(slugDir, weekName, `day${day}.md`);
          let body;
          try {
            body = await fs.readFile(file, 'utf8');
          } catch {
            continue; // 없는 day는 건너뜀
          }
          const questions = parseQuiz(body).questions;
          questions.forEach((q, i) => {
            const index = i + 1; // 1-based 위치 인덱스
            out.push({
              id: questionId(slug, week, day, index),
              category,
              slug,
              section, // P0-8: 섹션 스탬프
              week,
              day,
              number: q.number,
              prompt: q.text,
              choices: q.choices,
              answer: q.answer,
              explanation: q.explanation,
            });
          });
        }
      }
    }
  }

  await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
  await fs.writeFile(OUTPUT, JSON.stringify(out, null, 2) + '\n', 'utf8');

  // 요약 출력
  const byCert = {};
  for (const q of out) byCert[q.slug] = (byCert[q.slug] ?? 0) + 1;
  console.log(`✓ 문제 인덱스 생성: ${out.length}문항 → ${path.relative(process.cwd(), OUTPUT)}`);
  for (const [slug, n] of Object.entries(byCert).sort()) console.log(`  ${slug}: ${n}`);
}

main().catch((err) => {
  console.error('문제 인덱스 생성 실패:', err);
  process.exit(1);
});
