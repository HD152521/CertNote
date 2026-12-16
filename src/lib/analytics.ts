import { withPosthog } from './posthogClient';

type TrackProps = Record<string, string | number | boolean | null | undefined>;

// 커스텀 이벤트 캡처. 개발 환경/키 미설정 시 완전 no-op이라 호출부에서 환경 분기 없이 쓸 수 있다.
export function track(event: string, properties?: TrackProps): void {
  withPosthog((posthog) => posthog.capture(event, properties));
}
