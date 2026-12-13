import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseQuiz } from './parseQuiz';
import { questionId } from './questionId';
import merged from '@/data/merged-day-question-ids.json';
import redirects from '@/data/merged-day-redirects.json';

// 합쳐진 day(Claude 트랙, 2026-12)의 문제 ID 표가 실제 콘텐츠와 맞는지 고정한다.
// 표의 문제 수가 실제와 어긋나면 뒤쪽 문제의 ID 가 다른 옛 문제의 ID 로 밀려
// 풀이 기록·복습이 엉뚱한 문제에 붙는다. 합쳐진 day 에 문제를 더하거나 빼면 표도 같이 고칠 것.

type Segment = [number, number, number];
const TABLE = merged as unknown as Record<string, Record<string, Segment[]>>;
const ROOT = path.join(process.cwd(), 'content');
const DIRS: Record<string, string> = { 'ccar-f': 'claude', 'ccar-p': 'claude' };

describe('merged day question ids', () => {
  for (const [slug, days] of Object.entries(TABLE)) {
    for (const [key, segments] of Object.entries(days)) {
      const [w, d] = key.split('-').map(Number);
      test(`${slug} week${w}/day${d}: 문제 수가 표와 같다(ko·en)`, () => {
        const expected = segments.reduce((n, [, , c]) => n + c, 0);
        for (const dir of [DIRS[slug], 'en']) {
          const body = readFileSync(path.join(ROOT, dir, slug, `week${w}`, `day${d}.md`), 'utf8');
          expect(parseQuiz(body).questions.length).toBe(expected);
        }
      });
    }

    test(`${slug}: 문제 ID 가 겹치지 않고 옛 형식을 유지한다`, () => {
      const ids: string[] = [];
      for (const [key, segments] of Object.entries(days)) {
        const [w, d] = key.split('-').map(Number);
        const total = segments.reduce((n, [, , c]) => n + c, 0);
        for (let i = 1; i <= total; i++) ids.push(questionId(slug, w, d, i));
      }
      expect(new Set(ids).size).toBe(ids.length);
      const legacy = Object.values(days).flatMap((segs) =>
        segs.flatMap(([w, d, c]) => Array.from({ length: c }, (_, i) => `${slug}-w${w}-d${d}-q${i + 1}`)),
      );
      expect(ids.sort()).toEqual(legacy.sort());
    });
  }

  test('표에 없는 day 는 기존 규칙 그대로', () => {
    expect(questionId('saa-c03', 3, 2, 4)).toBe('saa-c03-w3-d2-q4');
  });
});

describe('merged day redirects', () => {
  const fileOf = (url: string) => {
    const m = url.match(/^\/(claude|en)\/([^/]+)\/week(\d+)\/day(\d+)/);
    if (!m) throw new Error(url);
    const dir = m[1] === 'en' ? 'en' : DIRS[m[2]];
    return path.join(ROOT, dir, m[2], `week${m[3]}`, `day${m[4]}.md`);
  };
  test.each(redirects as { source: string; destination: string }[])('$source', ({ source, destination }) => {
    // 옛 주소는 더 이상 없는 day 여야 하고(있는 주소를 보내면 새 day 를 못 본다), 목적지는 있어야 한다.
    expect(existsSync(fileOf(source))).toBe(false);
    expect(existsSync(fileOf(destination))).toBe(true);
    expect(destination).toMatch(/#.+/);
  });
});
