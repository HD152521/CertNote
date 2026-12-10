// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, test } from 'vitest';
import { ExamProgressBar } from './ExamProgressBar';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const src = (f: string) => readFileSync(join(__dirname, f), 'utf8');

describe('모의고사 UI P3', () => {
  test('모의고사 화면 컴포넌트에는 12px 미만 글씨(text-[9~11px])가 없다', () => {
    for (const f of ['ExamRunner.tsx', 'ChoiceList.tsx', 'ExamDomainScores.tsx', 'ExamProgressBar.tsx', 'PracticeFeedback.tsx']) {
      expect(src(f), f).not.toMatch(/text-\[(?:[1-9]|1[01])px\]/);
    }
  });

  test('결과 화면 필터 칩은 터치 타깃 44px(min-h-11)을 갖는다', () => {
    const chips = src('ExamRunner.tsx').match(/<button type="button" onClick=\{\(\) => setFilterWrong\([^\n]*\n[^\n]*className=\{cn\('[^']*'/g) ?? [];
    expect(chips).toHaveLength(2);
    for (const c of chips) expect(c).toContain('min-h-11');
  });

  test.each([['ko', '남은 시간'], ['en', 'Time remaining']])('남은 시간 표시는 role=timer 이고 이름이 있다(%s)', (lang, label) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => root.render(createElement(ExamProgressBar, {
      questionIds: ['a', 'b'], answers: {}, marked: new Set<string>(), idx: 0, timeLeft: 125, open: false,
      onToggle: () => undefined, onJump: () => undefined, onSubmitEarly: () => undefined, submitting: false, isLast: false, lang,
    })));
    const t = host.querySelector('[role="timer"]');
    expect(t?.getAttribute('aria-label')).toBe(label);
    expect(t?.textContent).toContain('2:05');
    act(() => root.unmount());
    host.remove();
  });

  test('시간제한이 없으면 타이머를 그리지 않는다', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => root.render(createElement(ExamProgressBar, {
      questionIds: ['a'], answers: {}, marked: new Set<string>(), idx: 0, timeLeft: null, open: false,
      onToggle: () => undefined, onJump: () => undefined, onSubmitEarly: () => undefined, submitting: false, isLast: true, lang: 'ko',
    })));
    expect(host.querySelector('[role="timer"]')).toBeNull();
    act(() => root.unmount());
    host.remove();
  });
});
