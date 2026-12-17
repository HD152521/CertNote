// PostHog 는 첫 화면에 필요 없어 브라우저가 한가해진 뒤에 불러온다. 그 전에 온 호출은 순서대로 기다렸다가 실행된다.
import type { PostHog } from 'posthog-js';

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';
// 프로덕션 + 키가 있을 때만 활성화(개발 중 데이터 오염 방지, 미설정 시 완전 no-op).
export const ANALYTICS_ENABLED = !!KEY && process.env.NODE_ENV === 'production';

const IDLE_TIMEOUT_MS = 2000;

let client: Promise<PostHog> | null = null;

const whenIdle = () =>
  new Promise<void>((resolve) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS });
    else window.setTimeout(resolve, 1);
  });

async function load(): Promise<PostHog> {
  await whenIdle();
  const { default: posthog } = await import('posthog-js');
  if (!posthog.__loaded) {
    posthog.init(KEY as string, {
      api_host: HOST,
      person_profiles: 'identified_only', // 로그인(식별)된 사용자만 person으로 집계 → 비용 절감
      capture_pageview: false, // App Router는 SPA 전환이라 수동 캡처
      capture_pageleave: true, // 이탈(체류시간) 측정
    });
  }
  return posthog;
}

export function withPosthog(run: (posthog: PostHog) => void): void {
  if (!ANALYTICS_ENABLED || typeof window === 'undefined') return;
  client ??= load();
  // 광고 차단기가 청크를 막아도 화면은 멀쩡해야 하므로 분석 실패는 버린다.
  client.then(run).catch(() => {});
}
