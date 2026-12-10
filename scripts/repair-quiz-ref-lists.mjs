#!/usr/bin/env node
// 보기 섞기(#179·#184) 뒤에 해설의 슬래시 목록 글자(`A/C/D`, `(C/D)`)가 치환되지 않은 문항을 고친다.
// 섞기 전 원본 content 디렉터리(--base)와 현재를 보기 텍스트로 대조해 글자 매핑을 만들고,
// 원본 해설의 글자 참조(quizShuffleRefs 스캐너)를 매핑해 현재 해설의 같은 위치에 반영한다.
//
// 사용: node scripts/repair-quiz-ref-lists.mjs --base <원본 content 경로> [--write] [--report out.json]
//   기본은 dry-run(목록과 문맥만 출력).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url);
const S = await jiti.import('../src/lib/quizShuffle.ts');
const R = await jiti.import('../src/lib/quizShuffleRefs.ts');

const argv = process.argv.slice(2);
const opt = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const BASE = opt('--base', '');
const WRITE = argv.includes('--write');
const REPORT = opt('--report', '');
if (!BASE) throw new Error('--base <원본 content 경로> 가 필요하다');
const ROOT = path.join(process.cwd(), 'content');

async function walk(dir, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else if (/^day\d+\.md$/.test(e.name)) out.push(full);
  }
  return out;
}
const splitLines = (t) => t.split(/\r?\n/);
const norm = (t) => t.replace(/\s+/g, ' ').trim();

// 영어 해설의 문장 첫머리 `A xxx`(관사인지 보기 A 인지 애매)는 한글 짝의 참조 글자 목록과 맞는 쪽으로 판정한다.
async function koBaseBlocks(rel) {
  const sub = rel.replace(/^en\//, '');
  for (const cat of ['aws-certs', 'claude']) {
    const t = await fs.readFile(path.join(BASE, cat, sub), 'utf8').catch(() => null);
    if (t !== null) return S.parseBlocks(splitLines(t));
  }
  return null;
}
function pickWeak(koBlock, enBlock) {
  for (const w of ['ignore', 'include']) {
    if (R.refLetters(koBlock, 'ko') === R.refLetters(enBlock, 'en', w)) return w;
  }
  return null;
}

// 보기 목록이 아니라 'A/B 테스트'(CloudFront 트래픽 분할 등)를 가리키는 `A/B` — 사람이 확인해 제외한 문항.
const EXCLUDE = new Set([
  'aws-certs/sap-c02/week10/day1.md#4',
  'aws-certs/sap-c02/week10/day5.md#4',
  'en/sap-c02/week10/day1.md#4',
  'en/sap-c02/week10/day5.md#4',
  'en/mla-c01/week8/day5.md#3',
  // 'A/B/C 세 버전 동시 테스트' — 보기가 아니라 버전 예시.
  'en/dop-c02/week4/day3.md#6',
]);

const changes = [];
const problems = [];
let touchedBlocks = 0;
for (const file of (await walk(ROOT)).sort()) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const lang = rel.startsWith('en/') ? 'en' : 'ko';
  const baseText = await fs.readFile(path.join(BASE, rel), 'utf8').catch(() => null);
  if (baseText === null) continue;
  const curText = await fs.readFile(file, 'utf8');
  const eol = curText.includes('\r\n') ? '\r\n' : '\n';
  const baseBlocks = S.parseBlocks(splitLines(baseText));
  const curLines = splitLines(curText);
  const curBlocks = S.parseBlocks(curLines);
  if (baseBlocks.length !== curBlocks.length) continue;
  const koBlocks = lang === 'en' ? await koBaseBlocks(rel) : null;
  const out = curLines.slice();
  let dirty = false;
  baseBlocks.forEach((bb, i) => {
    const cb = curBlocks[i];
    if (!bb.ok || !cb.ok) return;
    const b = bb.block;
    const c = cb.block;
    const mapByText = new Map(b.choices.map((t, k) => [norm(t), String.fromCharCode(65 + k)]));
    const map = {};
    for (let k = 0; k < c.choices.length; k++) {
      const oldL = mapByText.get(norm(c.choices[k]));
      if (!oldL) return; // 보기 집합이 다르면(다른 변경) 대상 아님
      map[oldL] = String.fromCharCode(65 + k);
    }
    if (Object.keys(map).length !== b.choices.length || Object.entries(map).every(([k, v]) => k === v)) return;
    const where = `${rel}#${i + 1}`;
    if (EXCLUDE.has(where)) return;
    const baseChars = [...b.explText];
    const curChars = [...c.explText];
    if (baseChars.length !== curChars.length) {
      problems.push({ where, why: 'expl-length-differs' });
      return;
    }
    const fixesFor = (weak) => {
      const want = baseChars.slice();
      for (const r of R.scanLetterRefs(b.explText, lang, weak).refs) want[r.index] = map[r.letter] ?? r.letter;
      const fx = [];
      for (let k = 0; k < want.length; k++) if (want[k] !== curChars[k]) fx.push({ at: k, from: curChars[k], to: want[k] });
      return fx;
    };
    let fixes = fixesFor('ignore');
    if (lang === 'en') {
      const inc = fixesFor('include');
      if (JSON.stringify(inc) !== JSON.stringify(fixes)) {
        // 문장 첫머리 `A xxx` 가 관사인지 보기인지 갈리는 문항: 한글 짝의 참조 글자와 맞는 쪽을 따른다.
        const kb = koBlocks?.length === baseBlocks.length ? koBlocks[i] : null;
        const w = kb?.ok ? pickWeak(kb.block, b) : null;
        if (w === null) {
          problems.push({ where, why: 'en-article-A-ambiguous' });
          return;
        }
        fixes = w === 'include' ? inc : fixes;
      }
    }
    // 현재 해설이 '원본 + 참조 치환' 과 다른 곳은 글자 위치뿐이어야 한다(다른 글자 변경 금지).
    if (fixes.some((f) => !/^[A-E]$/.test(f.from) || !/^[A-E]$/.test(f.to))) {
      problems.push({ where, why: 'non-letter-diff' });
      return;
    }
    if (fixes.length === 0) return;
    const fixed = curChars.slice();
    for (const f of fixes) fixed[f.at] = f.to;
    const ctx = fixes.map((f) => `${c.explText.slice(Math.max(0, f.at - 14), f.at)}[${f.from}->${f.to}]${c.explText.slice(f.at + 1, f.at + 14)}`.replace(/\n/g, ' '));
    changes.push({ where, answer: c.answerLetter, map, ctx });
    // 해설 구간은 정답 줄 다음부터 블록 끝까지.
    const explStart = c.answerLine + 1;
    const fixedLines = fixed.join('').split('\n');
    fixedLines.forEach((l, k) => (out[explStart + k] = l));
    dirty = true;
    touchedBlocks++;
  });
  if (dirty && WRITE) await fs.writeFile(file, out.join(eol), 'utf8');
}
for (const c of changes) console.log(`${c.where} (정답 ${c.answer})\n  ${c.ctx.join('\n  ')}`);
for (const p of problems) console.log(`PROBLEM ${p.where} ${p.why}`);
console.log(`${WRITE ? '[write]' : '[dry-run]'} 수정 문항 ${touchedBlocks}, 문제 ${problems.length}`);
if (REPORT) await fs.writeFile(REPORT, JSON.stringify({ changes, problems }, null, 2), 'utf8');
