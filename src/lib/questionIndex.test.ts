import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { parseQuiz } from './parseQuiz';
import { questionId } from './questionId';
import { getAllQuestions } from './questions';

// 화면(parseQuiz)에 보이는 문제와 서버 인덱스(questions.json)는 같아야 한다.
// 인덱스에 없는 문제는 풀이 기록·복습 큐에 저장되지 않고, 번호가 밀리면 다른 문제로 채점된다.
const isDir = (p: string) => statSync(p).isDirectory();

function koDayPages() {
  const pages: { slug: string; week: number; day: number; file: string }[] = [];
  for (const category of readdirSync('content').filter((c) => c !== 'en' && isDir(`content/${c}`))) {
    for (const slug of readdirSync(`content/${category}`).filter((s) => isDir(`content/${category}/${s}`))) {
      for (const w of readdirSync(`content/${category}/${slug}`).filter((x) => /^week\d+$/.test(x))) {
        for (const d of readdirSync(`content/${category}/${slug}/${w}`).filter((x) => /^day\d+\.md$/.test(x))) {
          pages.push({ slug, week: Number(w.slice(4)), day: Number(d.slice(3, -3)), file: `content/${category}/${slug}/${w}/${d}` });
        }
      }
    }
  }
  return pages;
}

describe('question index matches the quiz shown on screen', () => {
  const byId = new Map(getAllQuestions().map((q) => [q.id, q]));

  test('every on-screen question is indexed under the same id', () => {
    const bad: string[] = [];
    for (const p of koDayPages()) {
      parseQuiz(readFileSync(p.file, 'utf8')).questions.forEach((q, i) => {
        const id = questionId(p.slug, p.week, p.day, i + 1);
        const hit = byId.get(id);
        if (!hit || hit.prompt !== q.text || hit.answer !== q.answer) bad.push(id);
      });
    }
    expect(bad).toEqual([]);
  });

  test('English pages keep the same answers in the same order as Korean', () => {
    const bad: string[] = [];
    for (const p of koDayPages()) {
      const enFile = p.file.replace(/^content\/[^/]+\//, 'content/en/');
      let en: string;
      try {
        en = readFileSync(enFile, 'utf8');
      } catch {
        continue; // 영어판이 없는 일차
      }
      const letters = (body: string) => parseQuiz(body).questions.map((q) => q.answer.replace(/[^A-E]/g, ''));
      const ko = letters(readFileSync(p.file, 'utf8'));
      const english = letters(en);
      if (JSON.stringify(ko) !== JSON.stringify(english)) {
        const at = ko.findIndex((a, i) => a !== english[i]);
        bad.push(`${enFile} ko=${ko.length} en=${english.length} firstDiff=q${at + 1}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
