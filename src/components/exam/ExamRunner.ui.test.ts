// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildExam, checkAnswer, gradeExam } from '@/lib/exam/examService';
import { getDomainLabelsEn, getExamQuestionsByCert } from '@/lib/exam/examBank';

// P8 고도화(2026-12-02) — 상단 번호판을 "접힌 한 줄 + 펼치는 패널"로 바꾸고, 하단 "지금 제출하기"를
// 패널 안으로 옮겼다. 레이아웃 계약(번호판 토글·진행률·중복 제출 버튼 제거)을 ExamRunner.en.test.ts 와
// 같은 방식으로 실제 렌더해 확인한다.

vi.mock('next/navigation', () => ({ usePathname: () => '/exam' }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement('a', { href, ...rest }, children),
}));
vi.mock('@/lib/quiz/attemptService', () => ({ getAttemptService: () => ({ record: async () => undefined }) }));

import { ExamRunner } from './ExamRunner';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const HANGUL = /[ㄱ-ㆎ가-힣]/;
const CERT = 'saa-c03';
const certs = [{
  slug: CERT,
  code: 'SAA-C03',
  name: 'Solutions Architect - Associate',
  domains: [...new Set(getExamQuestionsByCert(CERT).map((q) => q.domain))],
  domainCounts: getExamQuestionsByCert(CERT).reduce<Record<string, number>>((acc, q) => ({ ...acc, [q.domain]: (acc[q.domain] ?? 0) + 1 }), {}),
  domainLabelsEn: getDomainLabelsEn(CERT),
}];

interface Api { lastStart?: { questionIds: string[] } }

function installFetch(lang: 'ko' | 'en', api: Api) {
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    if (url === '/api/exam/start') {
      const questions = buildExam(body.certSlug ?? null, body.count, body.domains, body.lang);
      api.lastStart = { questionIds: questions.map((q) => q.questionId) };
      return Response.json({ questions });
    }
    if (url === '/api/exam/check') return Response.json(checkAnswer(body.questionId, body.selected, body.lang));
    if (url === '/api/exam/submit') return Response.json(await gradeExam('1', body.questionIds, body.answers, body.lang));
    throw new Error(`unexpected fetch ${url}`);
  });
}

function visibleStrings(el: Element): string[] {
  const out: string[] = [el.textContent ?? ''];
  for (const node of [el, ...el.querySelectorAll('*')]) {
    for (const attr of ['aria-label', 'placeholder', 'title', 'alt', 'value', 'aria-description']) {
      const v = node.getAttribute(attr);
      if (v) out.push(v);
    }
  }
  return out;
}

const tick = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const btn = (el: Element, label: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(label)) as HTMLButtonElement;
const click = (b: Element) => act(async () => { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const submitButtons = (el: Element) =>
  [...el.querySelectorAll('button')].filter((b) => b.textContent?.trim().startsWith('Submit'));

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

async function enterRunning(lang: 'ko' | 'en') {
  document.cookie = `lang=${lang}; path=/`;
  const api: Api = {};
  installFetch(lang, api);
  await act(async () => root.render(createElement(ExamRunner, { certs, initialCert: CERT })));
  await click(btn(host, lang === 'en' ? 'Exam' : '실전'));
  await click(btn(host, lang === 'en' ? '10Q' : '10문항'));
  await click(btn(host, lang === 'en' ? 'Start Exam' : '시험 시작'));
  await tick();
  return api.lastStart!.questionIds.length;
}

describe('ExamRunner 풀이 화면 — 번호판 토글·진행률·제출 버튼 중복 제거', () => {
  test('번호판은 기본으로 닫혀 있고, 펼쳐서 이동하면 다시 닫힌다', async () => {
    await enterRunning('en');
    const toggle = host.querySelector('[aria-expanded]') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    await click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const jumpTo3 = host.querySelector('[aria-label^="Question 3"]')
      ?? [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === '3');
    await click(jumpTo3 as Element);

    expect(host.querySelector('[aria-expanded="false"]')).not.toBeNull();
    expect(host.textContent).toContain('3 / 10');
  });

  test('"지금 제출하기"는 번호판 패널 안에만 있고, 마지막 문항 전까지 화면에 제출 버튼은 최대 1개', async () => {
    const total = await enterRunning('en');
    expect(submitButtons(host)).toHaveLength(0); // 패널 닫힘 — "Submit Now"도 "Submit & Grade"도 안 보임

    const toggle = host.querySelector('[aria-expanded]') as HTMLButtonElement;
    await click(toggle);
    expect(submitButtons(host)).toHaveLength(1); // 패널 안 "Submit Now" 하나뿐

    await click(toggle); // 패널 닫고 마지막 문항으로 이동
    for (let i = 0; i < total - 1; i += 1) {
      const choices = [...host.querySelectorAll('ul li button[aria-pressed]')] as HTMLButtonElement[];
      await click(choices[0]);
      await click(btn(host, 'Next'));
    }
    expect(submitButtons(host)).toHaveLength(1); // 마지막 문항: 하단 "Submit & Grade" 하나뿐
  });

  test('progressbar 의 aria-valuenow 는 답한 문항 수와 같다', async () => {
    await enterRunning('en');
    const bar = host.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    const choices = [...host.querySelectorAll('ul li button[aria-pressed]')] as HTMLButtonElement[];
    await click(choices[0]);
    expect(bar.getAttribute('aria-valuenow')).toBe('1');
  });

  test('영어 모드: 번호판을 펼쳐도 한글이 없다', async () => {
    await enterRunning('en');
    const toggle = host.querySelector('[aria-expanded]') as HTMLButtonElement;
    await click(toggle);
    const bad = visibleStrings(host).filter((s) => HANGUL.test(s)).map((s) => s.slice(0, 80));
    expect(bad).toEqual([]);
  });
});
