// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(search),
  usePathname: () => '/onboarding/profile',
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement('a', { href, ...rest }, children),
}));
vi.mock('@/lib/auth/useAuthLanguage', () => ({ useAuthLanguage: () => 'ko' }));
vi.mock('@/lib/analytics', () => ({ track: vi.fn() }));

import { OnboardingProfileForm } from './OnboardingProfileForm';
import { track } from '@/lib/analytics';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  vi.mocked(track).mockClear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); });

function render(qs: string) {
  search = qs;
  window.history.replaceState(null, '', `/onboarding/profile${qs ? `?${qs}` : ''}`);
  act(() => root.render(createElement(OnboardingProfileForm, { certs: [], initialName: '' })));
}

describe('OnboardingProfileForm 가입 측정', () => {
  test('구글 신규 가입(signup=google)이면 signup_completed 를 한 번 남기고 주소에서 지운다', () => {
    render(`signup=google&next=${encodeURIComponent('/exam?cert=saa-c03')}`);
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('signup_completed', { method: 'google' });
    expect(window.location.search).toBe(`?next=${encodeURIComponent('/exam?cert=saa-c03')}`);
  });

  test('표시만 없으면(재방문 등) 가입으로 세지 않는다', () => {
    render('');
    expect(track).not.toHaveBeenCalledWith('signup_completed', expect.anything());
  });
});
