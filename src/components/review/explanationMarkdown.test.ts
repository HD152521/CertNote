// @vitest-environment jsdom
import { act, createElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TutorPanel } from '@/components/tutor/TutorPanel';
import { NotebookList } from './NotebookList';
import { ReviewSession } from './ReviewSession';

// useLanguage() 는 usePathname 을 쓴다 — 한국어 기본 경로로 고정한다.
vi.mock('next/navigation', () => ({ usePathname: () => '/notebook' }));

const CARD = {
  questionId: 'q1',
  box: 1,
  mastered: false,
  dueAt: '2000-01-01T00:00:00.000Z',
  number: 1,
  prompt: '**지연 시간**이 가장 낮은 `VPC` 연결은?',
  choices: [
    { label: 'A', text: '**Site-to-Site VPN** 사용' },
    { label: 'B', text: '`Transit Gateway` 사용' },
  ],
  answer: 'A',
  explanation: '**Direct Connect + 본사 데이터센터 유지** 와 `BGP` 조합이 정답입니다.',
  slug: 'saa-c03',
  week: 1,
  day: 1,
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(el: ReactElement): Promise<void> {
  await act(async () => root.render(el));
}

async function click(match: (text: string) => boolean): Promise<void> {
  const button = [...container.querySelectorAll('button')].find((b) => match(b.textContent ?? ''));
  if (!button) throw new Error('button not found');
  await act(async () => button.click());
}

const texts = (selector: string): string[] =>
  [...container.querySelectorAll(selector)].map((n) => n.textContent ?? '');

describe('해설 화면의 인라인 마크다운', () => {
  it('오답노트: 문제·보기·해설의 굵게/코드를 렌더하고 기호를 노출하지 않는다', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ items: [CARD] })));

    await render(createElement(NotebookList));

    expect(texts('strong')).toEqual(['지연 시간', 'Site-to-Site VPN', 'Direct Connect + 본사 데이터센터 유지']);
    expect(texts('code')).toEqual(['VPC', 'Transit Gateway', 'BGP']);
    expect(container.textContent).not.toContain('**');
    expect(container.textContent).not.toContain('`');
  });

  it('복습: 문제와 채점 후 해설의 굵게/코드를 렌더한다', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? Response.json({ correct: true, mastered: false, dueAt: '2030-01-01T00:00:00.000Z' })
        : Response.json({ items: [CARD] }),
    ));

    await render(createElement(ReviewSession));
    await click((t) => t.includes('Site-to-Site VPN'));

    expect(texts('strong')).toContain('지연 시간');
    expect(texts('strong')).toContain('Direct Connect + 본사 데이터센터 유지');
    expect(texts('code')).toContain('BGP');
    expect(container.textContent).not.toContain('**');
    expect(container.textContent).not.toContain('`');
  });

  it('AI 튜터: 답변의 굵게/코드를 렌더한다', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('**핵심**은 `BGP` 입니다.')));

    await render(createElement(TutorPanel, { questionId: 'q1', selected: 'B' }));
    await click(() => true);
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });

    expect(texts('strong')).toEqual(['핵심']);
    expect(texts('code')).toEqual(['BGP']);
    expect(container.textContent).not.toContain('**');
  });

  it('AI 튜터: 답변이 스트리밍되는 중에도 렌더한다', async () => {
    const body = new ReadableStream<Uint8Array>({
      // 닫지 않는다 — 스트림이 끝나기 전 화면을 확인한다.
      start(controller) {
        controller.enqueue(new TextEncoder().encode('**핵심**은'));
      },
    });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body)));

    await render(createElement(TutorPanel, { questionId: 'q1', selected: 'B' }));
    await click(() => true);
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });

    expect(texts('strong')).toEqual(['핵심']);
    expect(container.textContent).not.toContain('**');
  });
});
