'use client';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/i18n-client';
import { useMounted } from '@/lib/useMounted';
import { pick } from '@/lib/strings/dict';
import { chromeStrings } from '@/lib/strings/chrome';

export function ThemeToggle() {
  const s = pick(chromeStrings, useLanguage());
  const { resolvedTheme, setTheme } = useTheme();
  // 저장된 테마는 브라우저만 안다. 서버·하이드레이션 첫 렌더에서는 아이콘 자리를 비워 둔다.
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === 'dark';
  return (
    <button
      type="button"
      aria-label={s.themeToggleLabel}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        // 모바일은 테두리 없는 아이콘 버튼(검색 버튼과 같은 규칙), sm 이상은 기존 테두리 상자.
        'inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-subtle hover:text-fg',
        'sm:border sm:border-border sm:bg-bg-subtle sm:hover:border-border-strong',
      )}
    >
      {!mounted ? <span className="block h-[18px] w-[18px] sm:h-4 sm:w-4" /> : isDark ? <Sun className="h-[18px] w-[18px] sm:h-4 sm:w-4" /> : <Moon className="h-[18px] w-[18px] sm:h-4 sm:w-4" />}
    </button>
  );
}
