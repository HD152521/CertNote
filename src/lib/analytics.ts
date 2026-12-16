import { withPosthog } from './posthogClient';

type TrackProps = Record<string, string | number | boolean | null | undefined>;

// 커스텀 이벤트 캡처. 개발 환경/키 미설정 시 완전 no-op이라 호출부에서 환경 분기 없이 쓸 수 있다.
export function track(event: string, properties?: TrackProps): void {
  if (typeof window === 'undefined') return;
  // 라이브러리를 받는 동안 페이지를 옮겨도, 누른 자리의 주소로 남긴다.
  const at = { $current_url: window.location.href, $pathname: window.location.pathname };
  withPosthog((posthog) => posthog.capture(event, { ...at, ...properties }));
}
