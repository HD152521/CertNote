import { afterEach, describe, expect, it, vi } from 'vitest';

const posthog = vi.hoisted(() => ({ __loaded: false, init: vi.fn(), capture: vi.fn() }));
vi.mock('posthog-js', () => ({ default: posthog }));

describe('분석 도구는 지연 없이 켠다', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('불러오자마자 초기화하고, 이벤트를 누른 자리의 주소와 함께 바로 보낸다', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test');
    vi.stubGlobal('window', { location: { href: 'https://example.test/a?x=1', pathname: '/a' } });
    vi.resetModules();

    const { track } = await import('./analytics');
    expect(posthog.init).toHaveBeenCalledTimes(1);

    track('clicked', { n: 1 });
    expect(posthog.capture).toHaveBeenCalledWith('clicked', { $current_url: 'https://example.test/a?x=1', $pathname: '/a', n: 1 });
  });
});
