import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name).replace(/\\/g, '/')]));

const lessons = walk('content').filter((f) => /week\d+\/day\d+\.md$/.test(f));
const refs = (file: string) => [...readFileSync(file, 'utf8').matchAll(/!\[[^\]]*\]\((\/[^)\s]+)[^)]*\)/g)].map((m) => m[1]);
// 개념별 강의는 그림 일부를 직접 만지는 화면 요소(```demo)로 그린다.
const demos = (file: string) => (readFileSync(file, 'utf8').match(/^```demo\b/gm) ?? []).length;

const isStepLesson = (file: string) => readFileSync(file, 'utf8').startsWith('<!-- layout: steps -->');

describe('강의 그림', () => {
  // 속성이 두 번 적힌 태그는 XML 파싱에 실패해 그림 전체가 안 보인다.
  test('SVG 태그에 같은 속성이 두 번 적혀 있지 않다', () => {
    const bad = walk('public/diagrams')
      .filter((f) => f.endsWith('.svg'))
      .filter((f) =>
        [...readFileSync(f, 'utf8').matchAll(/<[a-zA-Z][^<>]*>/g)].some(([tag]) => {
          const names = [...tag.matchAll(/\s([\w:-]+)=(?:"[^"]*"|'[^']*')/g)].map((m) => m[1]);
          return new Set(names).size !== names.length;
        }),
      );
    expect(bad).toEqual([]);
  });

  test('강의가 가리키는 그림 파일이 있고, 한·영 강의의 그림 수가 맞다', () => {
    const problems: string[] = [];
    for (const file of lessons) {
      const mine = refs(file);
      for (const src of mine) if (!existsSync(`public${src}`)) problems.push(`${file}: ${src} 없음`);
      if (file.startsWith('content/en/')) continue;
      const enFile = file.replace(/^content\/(?:aws-certs|claude)\//, 'content/en/');
      if (enFile === file || !existsSync(enFile)) continue;
      // 개념별 강의는 그림을 더 넣을 수 있다. 영어판보다 적으면 안 된다.
      const diff = mine.length + demos(file) - (refs(enFile).length + demos(enFile));
      if (isStepLesson(file) ? diff < 0 : diff !== 0) problems.push(`${file}: 한·영 그림 수 다름`);
    }
    expect(problems).toEqual([]);
  });
});
