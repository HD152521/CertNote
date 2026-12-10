// 자격증(트랙)별 일차 퀴즈의 정답 글자 분포를 계산한다. Node 전용(콘텐츠 디렉터리를 읽는다).
//
// 쓰임: scripts/quiz-answer-distribution.mjs(측정 리포트), quizAnswerDistribution.test.ts(악화 방지 계약).
// 파싱은 화면과 같은 parseQuiz 를 쓴다. 복수 정답(`B, D`)은 분포 왜곡을 피하려고 제외한다.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { parseQuiz } from './parseQuiz';

export interface AnswerDistribution {
  /** 단일 정답으로 집계된 문항 수 */
  total: number;
  /** 글자별 문항 수 */
  counts: Record<string, number>;
  /** 가장 많이 나온 정답 글자 */
  topLetter: string;
  /** 가장 많이 나온 글자의 문항 수 */
  topCount: number;
}

export type DistributionBySlug = Record<string, AnswerDistribution>;

/** 한글 콘텐츠 카테고리. 영어판(en)은 한글 문항의 번역이라 제외한다. */
const CATEGORIES = ['aws-certs', 'claude'] as const;

export function summarizeAnswers(answers: readonly string[]): AnswerDistribution {
  const counts: Record<string, number> = {};
  for (const a of answers) counts[a] = (counts[a] ?? 0) + 1;
  let topLetter = '';
  let topCount = 0;
  for (const [letter, n] of Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))) {
    if (n > topCount) {
      topLetter = letter;
      topCount = n;
    }
  }
  return { total: answers.length, counts, topLetter, topCount };
}

/** 가장 많이 나온 정답 글자의 비율(0~1). 문항이 없으면 0. */
export function topShare(d: Pick<AnswerDistribution, 'total' | 'topCount'>): number {
  return d.total === 0 ? 0 : d.topCount / d.total;
}

async function listDirs(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  return entries.filter((e) => e.isDirectory()).map((e) => e.name);
}

async function readDayFiles(slugDir: string): Promise<string[]> {
  const out: string[] = [];
  for (const week of (await listDirs(slugDir)).filter((w) => /^week\d+$/.test(w)).sort()) {
    for (const entry of await fs.readdir(path.join(slugDir, week))) {
      if (/^day\d+\.md$/.test(entry)) out.push(path.join(slugDir, week, entry));
    }
  }
  return out;
}

/** content 루트 아래 모든 트랙의 일차 퀴즈 정답 분포. */
export async function collectAnswerDistribution(contentRoot: string): Promise<DistributionBySlug> {
  const result: DistributionBySlug = {};
  for (const category of CATEGORIES) {
    const categoryDir = path.join(contentRoot, category);
    for (const slug of (await listDirs(categoryDir)).sort()) {
      const answers: string[] = [];
      for (const file of await readDayFiles(path.join(categoryDir, slug))) {
        const { questions } = parseQuiz(await fs.readFile(file, 'utf8'));
        for (const q of questions) if (/^[A-E]$/.test(q.answer)) answers.push(q.answer);
      }
      if (answers.length > 0) result[slug] = summarizeAnswers(answers);
    }
  }
  return result;
}
