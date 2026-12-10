// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildExam, checkAnswer } from '@/lib/exam/examService';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement('a', { href, ...rest }, children),
}));
vi.mock('@/lib/analytics', () => ({ track: vi.fn() }));

import { GuestPreview } from './GuestPreview';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CERT = 'saa-c03';
const tick = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const key = (k: string) => act(async () => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });
const choices = () => [...host.querySelectorAll('button[data-choice]')] as HTMLButtonElement[];
const btn = (label: string) => [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === label) as HTMLButtonElement;

let root: Root;
let host: HTMLDivElement;
let previewCalls = 0;
let failFrom = Infinity; // 이 번호(1부터)의 preview 호출부터 실패

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  previewCalls = 0;
  failFrom = Infinity;
  vi.stubGlobal('fetch', async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    if (url === '/api/exam/preview') {
      previewCalls += 1;
      if (previewCalls >= failFrom) return new Response('{}', { status: 500 });
      return Response.json({ questions: buildExam(body.certSlug, 5, [], body.lang) });
    }
    return Response.json(checkAnswer(body.questionId, body.selected, body.lang));
  });
});
afterEach(() => { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals(); });

const render = () => act(() => root.render(createElement(GuestPreview, { certSlug: CERT, certCode: 'SAA-C03', totalCount: 100, lang: 'en' })));

async function finishAll() {
  for (let i = 0; i < 5; i++) {
    await key('1');
    await key('Enter');
    await tick();
    await key('Enter');
  }
}

describe('GuestPreview 보강', () => {
  test('로딩 중에는 스켈레톤(role=status)을 보여 준다', async () => {
    let release!: () => void;
    vi.stubGlobal('fetch', () => new Promise((r) => { release = () => r(Response.json({ questions: buildExam(CERT, 5, [], 'en') })); }));
    render();
    const status = host.querySelector('[role="status"][aria-busy="true"]');
    expect(status?.textContent).toContain('Loading');
    await act(async () => { release(); });
    await tick();
    expect(host.querySelector('[aria-busy="true"]')).toBeNull();
  });

  test('단축키: 숫자로 선택, Enter 로 확인 → 다음', async () => {
    render();
    await tick();
    await key('2');
    expect(choices()[1].getAttribute('aria-checked')).toBe('true');
    await key('Enter');
    await tick();
    expect(choices().every((c) => c.getAttribute('aria-disabled') === 'true')).toBe(true);
    await key('Enter');
    expect(host.textContent).toContain('2 / 5');
  });

  test('"더 풀기" 재로드가 실패하면 결과 화면에 오류와 재시도 버튼이 보이고, 재시도하면 새 세트가 열린다', async () => {
    render();
    await tick();
    await finishAll();
    expect(host.querySelector('a[data-signup-cta]')).not.toBeNull();
    failFrom = previewCalls + 1;
    await act(async () => { btn('Try 5 more questions').click(); });
    await tick();
    const alert = host.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(host.querySelector('a[data-signup-cta]')).not.toBeNull();
    failFrom = Infinity;
    await act(async () => { btn('Try again').click(); });
    await tick();
    expect(host.textContent).toContain('1 / 5');
  });
});
