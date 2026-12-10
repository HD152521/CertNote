import { promises as fs } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  collectAnswerDistribution,
  summarizeAnswers,
  topShare,
  type DistributionBySlug,
} from './quizAnswerDistribution';

// 일차 퀴즈 정답 분포 계약.
//
// 현황: 일차 퀴즈 정답이 B 에 70~90% 쏠린 트랙이 있다(DOP 86%, CCAR-P 90%, SAP 83%, SOA 82% …).
// 모의고사는 균형이지만 일차 퀴즈는 아니다. 재배열(보기 순서 섞기)은 별도 라운드에서 하고,
// 이 테스트는 지금 분포를 baseline 으로 고정해 **앞으로 더 나빠지지 않게** 한다.
//
//  - baseline 에 있는 트랙: 최다 정답 글자 비율이 baseline 보다 커지면 실패.
//  - baseline 에 없는 새 트랙: 최다 정답 글자 비율이 NEW_TRACK_MAX_SHARE 를 넘으면 실패.
//
// 균형을 개선한 뒤 기준선을 낮추려면(래칫):
//   node scripts/quiz-answer-distribution.mjs --write-baseline

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const BASELINE_PATH = path.join(process.cwd(), 'src', 'data', 'answer-distribution-baseline.json');

/** 새 트랙(baseline 에 없음)에 허용하는 최다 정답 글자 비율. 4지선다 균등이 25%. */
const NEW_TRACK_MAX_SHARE = 0.35;
/** 이 문항 수 미만인 트랙은 비율이 무의미해 새 트랙 한도를 적용하지 않는다. */
const MIN_TOTAL_FOR_LIMIT = 40;
const EPSILON = 1e-9;

describe('summarizeAnswers', () => {
  test('글자별 개수와 최다 글자를 센다', () => {
    const d = summarizeAnswers(['B', 'B', 'A', 'C', 'B']);
    expect(d).toEqual({ total: 5, counts: { B: 3, A: 1, C: 1 }, topLetter: 'B', topCount: 3 });
    expect(topShare(d)).toBeCloseTo(0.6);
  });

  test('동률이면 알파벳이 앞선 글자를 최다로 본다', () => {
    expect(summarizeAnswers(['C', 'A', 'C', 'A']).topLetter).toBe('A');
  });

  test('문항이 없으면 비율은 0이다', () => {
    expect(topShare(summarizeAnswers([]))).toBe(0);
  });
});

describe('일차 퀴즈 정답 분포(전수)', () => {
  test(
    '트랙별 최다 정답 글자 비율이 baseline 보다 나빠지지 않는다',
    async () => {
      const current = await collectAnswerDistribution(CONTENT_ROOT);
      const raw = await fs.readFile(BASELINE_PATH, 'utf8').catch(() => null);
      expect(
        raw,
        `baseline 이 없다. node scripts/quiz-answer-distribution.mjs --write-baseline 로 먼저 만들 것: ${BASELINE_PATH}`,
      ).not.toBeNull();
      const baseline = JSON.parse(raw as string) as DistributionBySlug;

      const worse: string[] = [];
      for (const [slug, cur] of Object.entries(current)) {
        const base = baseline[slug];
        const share = topShare(cur);
        const label = `${slug}: ${cur.topLetter} ${(share * 100).toFixed(1)}% (${cur.topCount}/${cur.total})`;
        if (base) {
          if (share > topShare(base) + EPSILON) {
            worse.push(`${label} > baseline ${(topShare(base) * 100).toFixed(1)}% (${base.topCount}/${base.total})`);
          }
        } else if (cur.total >= MIN_TOTAL_FOR_LIMIT && share > NEW_TRACK_MAX_SHARE) {
          worse.push(`${label} > 새 트랙 한도 ${NEW_TRACK_MAX_SHARE * 100}%`);
        }
      }
      expect(worse, `정답 분포 쏠림 악화:\n${worse.join('\n')}`).toEqual([]);
    },
    120_000,
  );
});
