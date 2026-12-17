import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { parseLessonSteps } from './lessonSteps';
import { parseQuiz } from './parseQuiz';

const SAMPLE = `<!-- layout: steps -->
# 제목

도입.

## 리전

요약.

<!-- more -->
깊은 설명.
<!-- /more -->

\`\`\`check
q: 질문?
- 오답
+ 정답
why: 이유.
\`\`\`

## 정리

끝.
`;

describe('parseLessonSteps', () => {
  test('표시가 없는 강의는 null', () => {
    expect(parseLessonSteps('# 제목\n\n## 절\n')).toBeNull();
  });

  test('도입과 절을 나누고 더 보기·확인 문제를 뽑는다', () => {
    const lesson = parseLessonSteps(SAMPLE)!;

    expect(lesson.intro).toContain('도입.');
    expect(lesson.steps).toHaveLength(2);
    expect(lesson.steps[0].body).toContain('## 리전');
    expect(lesson.steps[0].body).not.toContain('깊은 설명');
    expect(lesson.steps[0].body).not.toContain('```check');
    expect(lesson.steps[0].more).toBe('깊은 설명.');
    expect(lesson.steps[0].check).toEqual({
      question: '질문?',
      choices: [{ text: '오답', correct: false }, { text: '정답', correct: true }],
      why: '이유.',
    });
    expect(lesson.steps[1]).toMatchObject({ more: '', check: null });
  });

  test('SAA-C03 1일차는 핵심 개념 3곳에 확인 문제가 있고 연습 문제 6개가 그대로다', () => {
    const source = readFileSync('content/aws-certs/saa-c03/week1/day1.md', 'utf8').replace(/\r\n/g, '\n');
    const { before, questions } = parseQuiz(source);
    const lesson = parseLessonSteps(before)!;

    expect(questions).toHaveLength(6);
    expect(lesson.steps.filter((s) => s.check)).toHaveLength(3);
    for (const step of lesson.steps) {
      if (step.check) expect(step.check.choices.filter((c) => c.correct)).toHaveLength(1);
    }
  });
});
