// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildExam, checkAnswer, gradeExam } from '@/lib/exam/examService';
import { getDomainLabelsEn, getExamQuestionsByCert } from '@/lib/exam/examBank';
import { isTypingTarget } from './useExamKeys';

vi.mock('next/navigation', () => ({ usePathname: () => '/exam' }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement('a', { href, ...rest }, children),
}));
vi.mock('@/lib/quiz/attemptService', () => ({ getAttemptService: () => ({ record: async () => undefined }) }));

import { ExamRunner } from './ExamRunner';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CERT = 'saa-c03';
const certs = [{
  slug: CERT,
  code: 'SAA-C03',
  name: 'Solutions Architect - Associate',
  domains: [...new Set(getExamQuestionsByCert(CERT).map((q) => q.domain))],
  domainCounts: getExamQuestionsByCert(CERT).reduce<Record<string, number>>((acc, q) => ({ ...acc, [q.domain]: (acc[q.domain] ?? 0) + 1 }), {}),
  domainLabelsEn: getDomainLabelsEn(CERT),
}];

function installFetch() {
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    if (url === '/api/exam/start') return Response.json({ questions: buildExam(body.certSlug ?? null, body.count, body.domains, body.lang) });
    if (url === '/api/exam/check') return Response.json(checkAnswer(body.questionId, body.selected, body.lang));
    if (url === '/api/exam/submit') return Response.json(await gradeExam('1', body.questionIds, body.answers, body.lang));
    throw new Error(`unexpected fetch ${url}`);
  });
}

const tick = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const btn = (el: Element, label: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(label)) as HTMLButtonElement;
const click = (b: Element) => act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
// 미응답 제출 확인은 앱 내 다이얼로그(포털, host 밖)다.
const confirmDialog = () => click(document.querySelector('[role="dialog"]')!.querySelectorAll('button')[1]);
const choices = () => [...host.querySelectorAll('button[data-choice]')] as HTMLButtonElement[];
const key = (k: string, target: EventTarget = document.body) =>
  act(async () => { target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  vi.stubGlobal('confirm', () => true);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  document.cookie = 'lang=; path=/; max-age=0';
});

async function enter(mode: 'Practice' | 'Exam') {
  document.cookie = 'lang=en; path=/';
  installFetch();
  await act(async () => root.render(createElement(ExamRunner, { certs, initialCert: CERT })));
  await click(btn(host, mode));
  await click(btn(host, '10Q'));
  await click(btn(host, 'Start Exam'));
  await tick();
}

describe('보기 시맨틱·채점 표시', () => {
  test('보기는 radiogroup/radio 이고 선택하면 aria-checked 가 바뀐다', async () => {
    await enter('Practice');
    const group = host.querySelector('[role="radiogroup"], [role="group"][aria-labelledby]') as HTMLElement;
    expect(group.getAttribute('aria-labelledby')).toBe('exam-q-prompt');
    const first = choices()[0];
    expect(first.getAttribute('aria-checked')).toBe('false');
    await click(first);
    expect(first.getAttribute('aria-checked')).toBe('true');
  });

  test('연습 채점 후 정답/오답이 sr-only 텍스트로 구분되고 포커스가 해설로 이동한다', async () => {
    await enter('Practice');
    await click(choices()[0]);
    await click(btn(host, 'Check Answer'));
    await tick();
    expect(host.querySelector('.sr-only')?.textContent).toMatch(/Correct answer|Your answer \(wrong\)/);
    expect(host.textContent).toMatch(/Correct answer/);
    expect(choices().every((c) => c.getAttribute('aria-disabled') === 'true')).toBe(true);
    const live = host.querySelector('[aria-live="polite"]') as HTMLElement;
    expect(live.contains(document.activeElement)).toBe(true);
  });

  test('aria-live 영역은 채점 전에도 이미 존재한다', async () => {
    await enter('Practice');
    expect(host.querySelector('[role="status"][aria-live="polite"]')).not.toBeNull();
  });
});

describe('키보드 단축키', () => {
  test('숫자 키로 보기를 고르고 Enter 로 정답 확인 → 다음으로 넘어간다', async () => {
    await enter('Practice');
    await key('2');
    expect(choices()[1].getAttribute('aria-checked')).toBe('true');
    await key('Enter');
    await tick();
    expect(choices().every((c) => c.getAttribute('aria-disabled') === 'true')).toBe(true);
    await key('Enter');
    expect(host.textContent).toContain('2 / 10');
  });

  test('입력창에 포커스가 있으면 단축키가 무시된다', async () => {
    await enter('Exam');
    const input = document.createElement('input');
    host.appendChild(input);
    input.focus();
    await key('1', input);
    expect(choices()[0].getAttribute('aria-checked')).toBe('false');
    expect(isTypingTarget(input)).toBe(true);
    expect(isTypingTarget(document.createElement('button'))).toBe(false);
  });
});

describe('결과 화면', () => {
  test('제출하면 점수 카드로 포커스가 이동하고 정답을 다 맞히면 오답 안내가 없다', async () => {
    await enter('Exam');
    for (let i = 0; i < 9; i += 1) await click(btn(host, 'Next'));
    await click(btn(host, 'Submit & Grade'));
    await confirmDialog();
    await tick();
    const card = document.activeElement as HTMLElement;
    expect(card.getAttribute('aria-live')).toBe('polite');
    expect(card.textContent).toContain('Score');
    // 아무것도 안 풀었으므로 전부 오답 → 안내 노출. 오답 필터는 빈 상태가 아니다.
    expect(host.textContent).toContain('review queue');
  });

  test('오답이 0건이면 안내를 숨기고 필터에 빈 상태 문구를 보여준다', async () => {
    document.cookie = 'lang=en; path=/';
    vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
      const body = JSON.parse(init.body);
      if (url === '/api/exam/start') return Response.json({ questions: buildExam(CERT, 10, [], 'en') });
      const graded = await gradeExam('1', body.questionIds, body.answers, 'en');
      return Response.json({
        ...graded, correct: graded.total, score: 100, passed: true,
        items: graded.items.map((it) => ({ ...it, correct: true })),
      });
    });
    await act(async () => root.render(createElement(ExamRunner, { certs, initialCert: CERT })));
    await click(btn(host, '10Q'));
    await click(btn(host, 'Start Exam'));
    await tick();
    for (let i = 0; i < 9; i += 1) await click(btn(host, 'Next'));
    await click(btn(host, 'Submit & Grade'));
    await confirmDialog();
    await tick();
    expect(host.textContent).not.toContain('review queue');
    await click(btn(host, 'Wrong'));
    expect(host.textContent).toContain('No wrong answers');
  });
});
