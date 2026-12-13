#!/usr/bin/env node
// 일차 퀴즈 보기를 섞어 트랙별 정답 글자 분포를 고르게 만든다. 로직은 src/lib/quizShuffle.ts.
//
// 안전장치: 확실히 안전한 문항만 섞는다(모두/둘 다 보기, 글자 참조, 복수정답, 보조 줄 등은 skip).
// 한글판을 기준으로 계획을 세우고, 영어판(content/en 의 같은 slug·week·day·문항 위치)에는 같은 순열을 적용해
// 정답 글자가 한·영에서 일치하게 한다. 영어판이 짝이 안 맞거나 영어판 쪽 skip 사유가 있으면 한·영 모두 건드리지 않는다.
// 섞은 문항마다 '정답 보기 텍스트 불변·보기 집합 불변·해설 불변'을 검증하고, 실패하면 그 문항은 롤백한다.
//
// 사용:
//   node scripts/shuffle-quiz-choices.mjs --dry-run            # 계획과 skip 통계만
//   node scripts/shuffle-quiz-choices.mjs                       # 적용(트랙 최다 글자 비율이 --threshold 초과인 트랙만)
//   옵션: --threshold 0.35  --tracks dop-c02,saa-c03  --report <path.json>
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url);
const S = await jiti.import('../src/lib/quizShuffle.ts');
const D = await jiti.import('../src/lib/quizAnswerDistribution.ts');
const R = await jiti.import('../src/lib/quizShuffleRefs.ts');
const { questionId } = await jiti.import('../src/lib/questionId.ts');

const ROOT = path.join(process.cwd(), 'content');
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const DRY = flag('--dry-run');
const THRESHOLD = Number(opt('--threshold', '0.35'));
const ONLY = opt('--tracks', '') ? opt('--tracks', '').split(',') : null;
const REPORT = opt('--report', '');
// 2차 모드: 해설의 글자 참조를 순열에 맞춰 치환해 1차가 skip 한 문항도 섞는다. 1차에서 이미 섞은(안전) 문항은 기본적으로 고정.
const REFS = flag('--rewrite-refs');
const INCLUDE_LEGACY = flag('--include-legacy');

const bump = (o, k) => (o[k] = (o[k] ?? 0) + 1);
const read = (f) => fs.readFile(f, 'utf8').catch(() => null);
// 줄바꿈(CRLF/LF)을 보존한다. 섞인 줄바꿈 파일은 왕복이 어긋나므로 건드리지 않는다.
const eolOf = (t) => (t.includes('\r\n') ? '\r\n' : '\n');
const splitLines = (t) => t.split(/\r?\n/);
const roundTrips = (t) => splitLines(t).join(eolOf(t)) === t;

async function dirs(p) {
  const e = await fs.readdir(p, { withFileTypes: true }).catch(() => []);
  return e.filter((x) => x.isDirectory()).map((x) => x.name);
}

async function dayFiles(slugDir) {
  const out = [];
  for (const w of (await dirs(slugDir)).filter((x) => /^week\d+$/.test(x)).sort()) {
    for (const f of await fs.readdir(path.join(slugDir, w))) {
      const m = f.match(/^day(\d+)\.md$/);
      if (m) out.push({ week: Number(w.slice(4)), day: Number(m[1]), rel: `${w}/${f}` });
    }
  }
  return out;
}

const distribution = await D.collectAnswerDistribution(ROOT);
const report = { tracks: {}, skipped: [], rolledBack: [] };
const writes = new Map(); // abs path -> new text

for (const category of ['aws-certs', 'claude']) {
  for (const slug of (await dirs(path.join(ROOT, category))).sort()) {
    const dist = distribution[slug];
    if (!dist || (ONLY && !ONLY.includes(slug))) continue;
    if (!ONLY && D.topShare(dist) <= THRESHOLD) continue;
    const slugDir = path.join(ROOT, category, slug);
    const stat = { total: dist.total, movable: 0, skipReasons: {}, rolledBack: 0 };
    const items = []; // movable candidates
    const fixedLetters = [];
    const files = [];

    for (const f of await dayFiles(slugDir)) {
      const koPath = path.join(slugDir, f.week ? `week${f.week}` : '', `day${f.day}.md`);
      const koText = await read(koPath);
      if (koText === null) continue;
      if (!roundTrips(koText)) { bump(stat.skipReasons, 'mixed-eol-file'); continue; }
      const koLines = splitLines(koText);
      const koBlocks = S.parseBlocks(koLines);
      const enPath = path.join(ROOT, 'en', slug, `week${f.week}`, `day${f.day}.md`);
      const enText = await read(enPath);
      const enOk = enText !== null && roundTrips(enText);
      const enLines = enOk ? splitLines(enText) : null;
      const enBlocks = enLines ? S.parseBlocks(enLines) : null;
      const enBroken = enText !== null && !enOk;
      const file = { koPath, koLines, enPath, enLines, picks: [], koEol: eolOf(koText), enEol: enText ? eolOf(enText) : '\n' };

      koBlocks.forEach((kb, i) => {
        const id = questionId(slug, f.week, f.day, i + 1);
        const where = `${path.relative(process.cwd(), koPath).split(path.sep).join('/')}#${i + 1}`;
        let legacy = false;
        let enWeak = 'ignore';
        let reason = kb.ok ? S.skipReason(kb.block) : kb.reason;
        if (REFS && kb.ok) {
          legacy = reason === null;
          if (R.isLetterRefSkip(reason)) reason = R.refModeSkipReason(kb.block, 'ko');
        }
        let eb = null;
        if (!reason && enBroken) reason = 'en-mixed-eol-file';
        if (!reason && enBlocks) {
          eb = enBlocks.length === koBlocks.length ? enBlocks[i] : null;
          if (!eb) reason = 'en-question-count-mismatch';
          else if (!eb.ok) reason = `en-${eb.reason}`;
          else if (eb.block.answerLetter !== kb.block.answerLetter) reason = 'en-answer-letter-differs';
          else if (eb.block.choices.length !== kb.block.choices.length) reason = 'en-choice-count-differs';
          else {
            let er = S.skipReason(eb.block);
            if (REFS) {
              if (er !== null) legacy = false;
              if (!er || R.isLetterRefSkip(er)) {
                const dec = R.enPairDecision(kb.block, eb.block);
                er = dec.reason;
                enWeak = dec.weak;
              }
            }
            reason = er ? `en-${er}` : null;
          }
        }
        if (REFS && !reason && legacy && !INCLUDE_LEGACY) {
          bump(stat.skipReasons, 'legacy-already-shuffled(fixed)');
          fixedLetters.push(kb.block.answerLetter);
          return;
        }
        if (reason) {
          bump(stat.skipReasons, reason);
          report.skipped.push({ where, reason });
          if (kb.ok && /^[A-E]$/.test(kb.block.answerLetter)) fixedLetters.push(kb.block.answerLetter);
          return;
        }
        items.push({ id, choiceCount: kb.block.choices.length });
        file.picks.push({ id, where, ko: kb.block, en: eb?.block ?? null, enWeak });
      });
      files.push(file);
    }
    // 블록 파싱이 못 읽은(파서가 문항을 버린) 정답 글자도 분포에는 들어 있으므로, 총계와 맞춘다.
    const parsedFixed = fixedLetters.length;
    const unaccounted = dist.total - parsedFixed - items.length;
    if (unaccounted > 0) {
      // collectAnswerDistribution 은 parseQuiz 기준 → 블록 기준과 어긋난 만큼은 분포 계산용 근사로 B 쏠림 없이 무시한다.
      stat.unaccounted = unaccounted;
    }
    const targets = S.assignTargets(fixedLetters, items);

    for (const file of files) {
      if (file.picks.length === 0) continue;
      let koOut = file.koLines.slice();
      let enOut = file.enLines ? file.enLines.slice() : null;
      // 뒤에서부터 적용해 줄 번호가 밀리지 않게(블록 줄 수는 같지만 안전하게).
      for (const p of file.picks) {
        const oldIdx = p.ko.answerLetter.charCodeAt(0) - 65;
        const targetIdx = targets.get(p.id).charCodeAt(0) - 65;
        const order = S.makeOrder(p.id, p.ko.choices.length, oldIdx, targetIdx);
        const apply = REFS ? (l, b, lang, weak) => R.applyOrderWithRefs(l, b, order, lang, weak) : (l, b) => S.applyOrder(l, b, order);
        const verify = REFS ? (b, n, lang, weak) => R.verifyShuffledWithRefs(b, n, order, lang, weak) : (b, n) => S.verifyShuffled(b, n, order);
        const koNew = apply(file.koLines, p.ko, 'ko');
        let err = verify(p.ko, koNew, 'ko');
        let enNew = null;
        if (!err && p.en) {
          enNew = apply(file.enLines, p.en, 'en', p.enWeak);
          err = verify(p.en, enNew, 'en', p.enWeak);
          if (!err) {
            const a = S.parseBlocks(koNew)[0].block.answerLetter;
            const b = S.parseBlocks(enNew)[0].block.answerLetter;
            if (a !== b) err = 'ko-en-letter-mismatch';
          }
        }
        if (err) {
          stat.rolledBack++;
          report.rolledBack.push({ where: p.where, reason: err });
          continue;
        }
        koNew.forEach((l, k) => (koOut[p.ko.start + k] = l));
        if (enNew) enNew.forEach((l, k) => (enOut[p.en.start + k] = l));
        stat.movable++;
      }
      writes.set(file.koPath, koOut.join(file.koEol));
      if (enOut) writes.set(file.enPath, enOut.join(file.enEol));
    }
    const after = {};
    for (const l of fixedLetters) bump(after, l);
    for (const [id, l] of targets) bump(after, l);
    const top = Math.max(0, ...Object.values(after));
    stat.projected = { counts: after, topShare: Number((top / Math.max(1, dist.total)).toFixed(3)) };
    report.tracks[slug] = stat;
  }
}

if (!DRY) {
  for (const [p, text] of writes) await fs.writeFile(p, text, 'utf8');
}

console.log(`${DRY ? '[dry-run] ' : ''}track | total | shuffled | rolledBack | skips`);
for (const [slug, s] of Object.entries(report.tracks)) {
  console.log(`${slug} | ${s.total} | ${s.movable} | ${s.rolledBack} | top ${(D.topShare(distribution[slug]) * 100).toFixed(0)}% -> ${(s.projected.topShare * 100).toFixed(0)}% | ${JSON.stringify(s.skipReasons)}`);
}
if (REPORT) await fs.writeFile(REPORT, JSON.stringify(report, null, 2), 'utf8');
