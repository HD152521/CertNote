// 스펙 -> public/diagrams/*.svg 생성
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

// 인자로 스펙 파일을 주면 그 파일의 그림만 만든다(예: node scripts/diagrams/build.mjs specs-ck.mjs).
const { specs } = await import('./' + (process.argv[2] ?? 'specs.mjs'));

const OUT = path.join(process.cwd(), 'public', 'diagrams');
mkdirSync(OUT, { recursive: true });

let n = 0;
for (const [key, s] of Object.entries(specs)) {
  const svg = s.svg();
  mkdirSync(path.dirname(path.join(OUT, `${key}.svg`)), { recursive: true });
  writeFileSync(path.join(OUT, `${key}.svg`), svg, 'utf8');
  console.log(`  ${key}.svg  (${svg.length}B)  <- ${s.src}`);
  n++;
}
console.log(`[diagrams] ${n}개 생성`);
