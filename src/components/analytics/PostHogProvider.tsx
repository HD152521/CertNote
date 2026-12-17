'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import * as Sentry from '@sentry/nextjs';
import { onAuthChange } from '@/lib/auth/authEvents';
import { ANALYTICS_ENABLED as ENABLED, withPosthog } from '@/lib/posthogClient';

// 라우트 전환마다 $pageview 캡처 (App Router는 자동 안 됨).
function PageviewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    if (!ENABLED) return;
    let url = window.origin + pathname;
    const qs = searchParams?.toString();
    if (qs) url += `?${qs}`;
    withPosthog((posthog) => posthog.capture('$pageview', { $current_url: url }));
  }, [pathname, searchParams]);
  return null;
}

// 로그인 사용자 식별 → 이벤트가 사용자 단위로 묶인다(퍼널·리텐션 분석용).
// 마운트뿐 아니라 로그인/로그아웃(auth-change)마다 재동기화해야 같은 브라우저에서
// 계정을 바꿔도 각각 다른 유저로 잡힌다. 계정 전환 시 reset() 후 identify().
function IdentifyUser() {
  const lastId = useRef<string | null>(null);
  useEffect(() => {
    if (!ENABLED) return;
    let active = true;
    async function sync() {
      try {
        const d = await fetch('/api/auth/me').then((r) => r.json());
        if (!active) return;
        const id = d?.user?.id ? String(d.user.id) : null;
        if (id) {
          // 다른 사용자로 전환될 때만 reset(첫 로그인은 익명→가입 연결 보존).
          const switched = Boolean(lastId.current && lastId.current !== id);
          withPosthog((posthog) => {
            if (switched) posthog.reset();
            if (posthog.get_distinct_id() !== id) posthog.identify(id, { plan: d.user.plan, role: d.user.role });
            // 운영자 계정은 PostHog 기본 '내부/테스트 사용자' 코호트 조건($internal_or_test_user)에 걸리게 해서
            // '내부·테스트 사용자 제외'를 켠 통계에서 빠지게 한다(데이터는 지우지 않음).
            if (d.user.role === 'admin') posthog.setPersonProperties({ $internal_or_test_user: true });
          });
          // Sentry 에러도 같은 유저로 묶는다(DSN 미설정이면 no-op).
          Sentry.setUser({ id });
          lastId.current = id;
        } else {
          if (lastId.current) withPosthog((posthog) => posthog.reset()); // 로그아웃 → 익명으로 초기화
          Sentry.setUser(null);
          lastId.current = null;
        }
      } catch {
        /* /me 실패는 무시 */
      }
    }
    sync();
    const unsub = onAuthChange(sync); // 로그인/로그아웃마다 재동기화
    return () => {
      active = false;
      unsub();
    };
  }, []);
  return null;
}

// 서버와 브라우저가 같은 구조를 그려야 하이드레이션이 맞으므로, 켜짐 여부는 빌드 시점 값으로만 가른다.
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {ENABLED && (
        <>
          <Suspense fallback={null}>
            <PageviewTracker />
          </Suspense>
          <IdentifyUser />
        </>
      )}
      {children}
    </>
  );
}
