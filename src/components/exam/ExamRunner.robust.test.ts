// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildExam, gradeExam } from '@/lib/exam/examService';
import { getDomainLabelsEn, getExamQuestionsByCert } from '@/lib/exam/examBank';

vi.mock('next/navigation', () => ({ usePathname: () => '/exam' }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement('a', { href, ...rest }, children),
}));
vi.mock('@/lib/quiz/attemptService', () => ({ getAttemptService: () => ({ record: async () => undefined }) }));

import { ExamRunner } from './ExamRunner';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CERT = 'saa-c03';
const certs = [{
  slug: CERT, code: 'SAA-C03', name: 'Solutions Architect - Associate',
  domains: [...new Set(getExamQuestionsByCert(CERT).map((q) => q.domain))],
  domainLabelsEn: getDomainLabelsEn(CERT),
}];

let submitFails = 0;
let submitCalls = 0;
function installFetch() {
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    if (url === '/api/exam/start') return Response.json({ questions: buildExam(body.certSlug ?? null, body.count, body.domains, body.lang) });
    if (url === '/api/exam/submit') {
      submitCalls += 1;
      if (submitFails > 0) { submitFails -= 1; return new Response('{}', { status: 500 }); }
      return Response.json(await gradeExam('1', body.questionIds, body.answers, body.lang));
    }
    throw new Error(`unexpected fetch ${url}`);
  });
}

const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });
const btn = (el: ParentNode, label: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(label)) as HTMLButtonElement;
const click = (b: Element) => act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null;

let host: HTMLElement;
let root: Root;

beforeEach(async () => {
  vi.useFakeTimers({ shouldAdvanceTime: false });
  submitFails = 0;
  submitCalls = 0;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  document.cookie = 'lang=en; path=/';
  installFetch();
  await act(async () => root.render(createElement(ExamRunner, { certs, initialCert: CERT })));
  await click(btn(host, 'Exam'));
  await click(btn(host, '10Q'));
  await click(btn(host, 'Start Exam'));
  await flush();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.cookie = 'lang=; path=/; max-age=0';
});

describe('마감 시각 기반 타이머', () => {
  test('백그라운드에서 interval 이 멈춰도 시계가 흐른 만큼 남은 시간이 줄고 만료 시 자동 제출한다', async () => {
    expect(host.textContent).toContain('20:00');
    // 탭이 백그라운드라 interval 이 한 번도 안 돈 채 10분이 지난 상황: 시스템 시간만 이동.
    vi.setSystemTime(Date.now() + 10 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(host.textContent).toContain('10:00');
    vi.setSystemTime(Date.now() + 10 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    await flush();
    expect(submitCalls).toBe(1);
    expect(host.textContent).toContain('Score');
  });

  test('만료 자동 제출이 실패하면 오류와 "Submit again" 이 나오고 재시도로 결과가 열린다', async () => {
    submitFails = 1;
    vi.setSystemTime(Date.now() + 21 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    await flush();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Grading failed');
    const retry = btn(host, 'Submit again');
    expect(retry).toBeTruthy();
    await click(retry);
    await flush();
    expect(submitCalls).toBe(2);
    expect(host.textContent).toContain('Score');
  });
});

describe('미응답 제출 확인 다이얼로그', () => {
  async function openDialog() {
    for (let i = 0; i < 9; i += 1) await click(btn(host, 'Next'));
    await click(btn(host, 'Submit & Grade'));
  }

  test('role=dialog 가 열리고 Esc 로 닫히며 제출되지 않는다', async () => {
    await openDialog();
    const d = dialog()!;
    expect(d.getAttribute('aria-modal')).toBe('true');
    expect(d.textContent).toContain('10 questions not answered');
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(dialog()).toBeNull();
    expect(submitCalls).toBe(0);
  });

  test('Tab 은 다이얼로그 안에서만 순환하고, 확인하면 제출한다', async () => {
    await openDialog();
    const [cancel, ok] = [...dialog()!.querySelectorAll('button')];
    expect(document.activeElement).toBe(cancel);
    ok.focus();
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(cancel);
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })); });
    expect(document.activeElement).toBe(ok);
    await click(ok);
    await flush();
    expect(submitCalls).toBe(1);
    expect(dialog()).toBeNull();
  });
  test('다이얼로그가 열려 있는 동안 숫자키는 답을 바꾸지 않는다', async () => {
    await openDialog();
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('0');
    expect(dialog()!.textContent).toContain('10 questions not answered');
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); });
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('1');
  });

  test('다이얼로그가 열린 채 시간이 만료돼 자동 제출되면 다시 풀어도 다이얼로그가 남지 않는다', async () => {
    await openDialog();
    expect(dialog()).not.toBeNull();
    vi.setSystemTime(Date.now() + 21 * 60_000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    await flush();
    expect(host.textContent).toContain('Score');
    expect(dialog()).toBeNull();
    await click(btn(host, 'Retake Exam'));
    await click(btn(host, '10Q'));
    await click(btn(host, 'Start Exam'));
    await flush();
    expect(dialog()).toBeNull();
  });
});
