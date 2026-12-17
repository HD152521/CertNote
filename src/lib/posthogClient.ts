// PostHog 는 첫 화면과 함께 바로 켠다. 늦게 불러오면 2초 안팎에 나가는 방문자가 통계에서 빠져 이탈 분석이 어렵다.
import posthog, { type PostHog } from 'posthog-js';

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';
// 프로덕션 + 키가 있을 때만 활성화(개발 중 데이터 오염 방지, 미설정 시 완전 no-op).
export const ANALYTICS_ENABLED = !!KEY && process.env.NODE_ENV === 'production';

if (ANALYTICS_ENABLED && typeof window !== 'undefined' && !posthog.__loaded) {
  posthog.init(KEY as string, {
    api_host: HOST,
    person_profiles: 'identified_only', // 로그인(식별)된 사용자만 person으로 집계 → 비용 절감
    capture_pageview: false, // App Router는 SPA 전환이라 수동 캡처
    capture_pageleave: true, // 이탈(체류시간) 측정
  });
}

export function withPosthog(run: (posthog: PostHog) => void): void {
  if (!ANALYTICS_ENABLED || typeof window === 'undefined') return;
  run(posthog);
}
