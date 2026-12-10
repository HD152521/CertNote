import { promises as fs } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseBlocks, type ParsedBlock } from './quizShuffle';
import { findWrongAnswerRefs, isNegativeQuestion } from './quizAnswerRefs';

function block(stem: string, answer: string, expl: string): ParsedBlock {
  const lines = [stem, '', 'A) 첫째', 'B) 둘째', 'C) 셋째', 'D) 넷째', '', `**정답: ${answer}**`, expl, ''];
  const r = parseBlocks(lines)[0];
  if (!r.ok) throw new Error(r.reason);
  return r.block;
}
const STEM = '**문제 1.** 가장 적절한 것은?';

describe('findWrongAnswerRefs', () => {
  test('정답 글자가 슬래시 목록에 들어가 무관으로 지목되면 잡는다', () => {
    const b = block(STEM, 'D', '해설: D가 정답. A/C/D는 애플리케이션 영역이라 무관.');
    expect(findWrongAnswerRefs(b, 'ko')).toHaveLength(1);
  });
  test('괄호 목록의 정답 글자도 잡는다', () => {
    const b = block(STEM, 'D', '해설: Insights(C/D)는 수단이 아니다.');
    expect(findWrongAnswerRefs(b, 'ko')).toHaveLength(1);
  });
  test('영어 not/irrelevant 도 잡는다', () => {
    const b = block('**Question 1.** Which is best?', 'D', 'Explanation: A/C/D are irrelevant to this.');
    expect(findWrongAnswerRefs(b, 'en')).toHaveLength(1);
  });
  test('정답 글자를 맞다고 말하고 다른 글자만 오답이면 통과', () => {
    expect(findWrongAnswerRefs(block(STEM, 'D', '해설: D가 정답이다. A/C는 무관하다.'), 'ko')).toEqual([]);
    expect(findWrongAnswerRefs(block(STEM, 'D', '해설: D는 맞지만 A·B·C는 틀렸다.'), 'ko')).toEqual([]);
  });
  test('"틀린 것을 고르는" 문항은 정답이 오답 서술이어도 통과', () => {
    const b = block('**문제 1.** 올바르지 않은 것은?', 'D', '해설: D는 틀린 설명이다.');
    expect(isNegativeQuestion(b.stemText)).toBe(true);
    expect(findWrongAnswerRefs(b, 'ko')).toEqual([]);
  });
});

// ── 콘텐츠 전수 계약 ─────────────────────────────────────────────────────────
// 일차 퀴즈 해설이 정답 글자를 '틀림/무관/not/incorrect/irrelevant' 로 가리키면 실패한다.
// 보기 섞기 때 슬래시 목록 글자가 치환되지 않아 정답을 오답으로 가리키는 해설이 생긴 사고(#179·#184)의 재발 방지.
// 오탐은 아래 허용 목록(파일#문항번호)에 사유와 함께 둔다.
const CONTENT_ROOT = path.join(process.cwd(), 'content');
const ALLOWED: Record<string, string> = {
  'aws-certs/dop-c02/week4/day4.md#5': '"Wait Time 이 지나면 C 가 불가능" — 정답의 적용 조건을 설명하는 문장',
  'en/dop-c02/week4/day4.md#5': 'same sentence as the Korean pair',
  'en/sap-c02/week1/day1.md#5': '"C uses independent databases so data never leaves" — never 는 정답의 장점 서술',
};

async function walk(dir: string, out: string[] = []): Promise<string[]> {
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else if (/^day\d+\.md$/.test(e.name)) out.push(full);
  }
  return out;
}

describe('일차 퀴즈 해설: 정답 글자를 오답/무관으로 가리키지 않는다(전수)', () => {
  test('의심 문항 0건(허용 목록 제외)', async () => {
    const hits: string[] = [];
    for (const file of (await walk(CONTENT_ROOT)).sort()) {
      const rel = path.relative(CONTENT_ROOT, file).split(path.sep).join('/');
      const lang = rel.startsWith('en/') ? 'en' : 'ko';
      const lines = (await fs.readFile(file, 'utf8')).split(/\r?\n/);
      parseBlocks(lines).forEach((r, i) => {
        if (!r.ok) return;
        const key = `${rel}#${i + 1}`;
        if (ALLOWED[key]) return;
        for (const w of findWrongAnswerRefs(r.block, lang)) hits.push(`${key} [정답 ${w.letter}] …${w.context}`);
      });
    }
    expect(hits).toEqual([]);
  });

  test('허용 목록은 실제로 여전히 걸리는 항목만 둔다(낡은 항목 방지)', async () => {
    for (const key of Object.keys(ALLOWED)) {
      const [rel, n] = key.split('#');
      const lines = (await fs.readFile(path.join(CONTENT_ROOT, rel), 'utf8')).split(/\r?\n/);
      const r = parseBlocks(lines)[Number(n) - 1];
      expect(r?.ok, key).toBe(true);
      if (r?.ok) expect(findWrongAnswerRefs(r.block, rel.startsWith('en/') ? 'en' : 'ko').length, key).toBeGreaterThan(0);
    }
  });
});
