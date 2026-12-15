// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('@/components/tutor/TutorPanel', () => ({ TutorPanel: () => null }));
vi.mock('@/components/userInput/QuestionReport', () => ({ QuestionReport: () => null }));
vi.mock('@/components/shell-lab/QuizShellLink', () => ({ QuizShellLink: () => null }));

import { ChoiceList } from '@/components/exam/ChoiceList';
import { Quiz } from '@/components/Quiz';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LONG = 'CodeDeployDefault.ECSCanary10Percent5MinutesCodeDeployDefault.ECSCanary10Percent5Minutes';
let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  host.style.width = '375px'; // 모바일 폭 컨테이너. jsdom 은 레이아웃이 없어 줄바꿈 클래스로 검증한다.
  document.body.appendChild(host);
  root = createRoot(host);
  vi.stubGlobal('fetch', async () => new Response('{}'));
});
afterEach(() => { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals(); });

describe('보기 목록 375px 폭', () => {
  test('긴 무공백 토큰이 들어가도 보기 영역이 줄바꿈·축소 가능한 클래스를 가진다', () => {
    act(() => root.render(createElement(ChoiceList, {
      choices: [{ label: 'A', text: LONG }, { label: 'B', text: 'short' }], multi: false, picked: new Set<string>(), onPick: () => {}, lang: 'ko',
    })));
    const group = host.firstElementChild as HTMLElement;
    const button = host.querySelector('button[data-choice="A"]') as HTMLElement;
    const text = button.querySelector('span.flex-1') as HTMLElement;
    expect(text.textContent).toBe(LONG);
    expect(group.className).toContain('min-w-0');
    expect(button.className).toContain('min-w-0');
    expect(text.className).toContain('min-w-0');
    expect(text.className).toContain('[overflow-wrap:anywhere]');
  });
});

describe('보기는 상자가 아니라 선으로 나눈 줄이다', () => {
  test('줄에는 상자 테두리가 없고 높이 56px 이상이며, 선택 표시는 글자를 밀지 않는다', () => {
    act(() => root.render(createElement(ChoiceList, {
      choices: [{ label: 'A', text: 'a' }, { label: 'B', text: 'b' }], multi: false, picked: new Set(['A']), onPick: () => {}, lang: 'ko',
    })));
    const group = host.firstElementChild as HTMLElement;
    expect(group.className).toContain('divide-y');
    for (const b of host.querySelectorAll('button[data-choice]')) {
      expect(b.className).toContain('min-h-14');
      expect(b.className).not.toMatch(/rounded|border-l-4|translate/);
    }
    expect(host.querySelector('button[data-choice="A"]')!.className).toContain('inset');
  });
});

describe('Quiz 는 ChoiceList 를 쓴다', () => {
  test('단일 정답: 클릭하면 즉시 채점되어 정답/오답이 같은 표시로 나온다', () => {
    act(() => root.render(createElement(Quiz, {
      question: { number: 1, text: 'q', choices: [{ label: 'A', text: 'a' }, { label: 'B', text: 'b' }], answer: 'B', explanation: 'e' },
    })));
    expect(host.querySelector('[role="radiogroup"]')).not.toBeNull();
    act(() => { host.querySelector<HTMLButtonElement>('button[data-choice="A"]')!.click(); });
    const sr = [...host.querySelectorAll('.sr-only')].map((e) => e.textContent);
    expect(sr).toEqual(expect.arrayContaining(['정답', '내 선택(오답)']));
    expect(host.querySelector('button[data-choice="A"]')!.getAttribute('aria-disabled')).toBe('true');
  });

  test('복수 정답: 고른 뒤 확인을 눌러야 채점된다', () => {
    act(() => root.render(createElement(Quiz, {
      question: { number: 1, text: 'q', choices: [{ label: 'A', text: 'a' }, { label: 'B', text: 'b' }, { label: 'C', text: 'c' }], answer: 'A, C', explanation: '' },
    })));
    expect(host.querySelector('[role="group"]')).not.toBeNull();
    act(() => { host.querySelector<HTMLButtonElement>('button[data-choice="A"]')!.click(); });
    expect(host.querySelectorAll('.sr-only').length).toBe(0);
    act(() => { [...host.querySelectorAll('button')].find((b) => b.textContent === '정답 확인')!.click(); });
    expect(host.querySelectorAll('.sr-only').length).toBeGreaterThan(0);
  });
});
