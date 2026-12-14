'use client';


import { Search } from 'lucide-react';
import { useSearch } from './SearchProvider';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/i18n-client';
import { useClientValue } from '@/lib/useMounted';
import { pick } from '@/lib/strings/dict';
import { chromeStrings } from '@/lib/strings/chrome';

const readIsMac = (): boolean => /Mac|iPhone|iPad/.test(navigator.platform);

export function SearchButton() {
  const s = pick(chromeStrings, useLanguage());
  const { open } = useSearch();
  // 단축키 표기는 브라우저의 OS 에 달렸다. 서버·하이드레이션 첫 렌더에서는 Ctrl+K 로 둔다.
  const isMac = useClientValue(readIsMac, false);
  // 모바일(sm 미만)은 햄버거·계정 버튼처럼 테두리 없는 아이콘 버튼. 테두리 상자가 로고보다 커 보였다(2026-12-13).
  return (
    <button type="button" onClick={open}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-md text-fg-muted transition hover:bg-bg-subtle hover:text-fg',
        'sm:border sm:border-border sm:bg-bg-subtle sm:hover:border-border-strong md:w-auto md:gap-2 md:px-2.5',
      )}
      aria-label={s.searchLabel}
    >
      <Search className="h-[18px] w-[18px] sm:h-4 sm:w-4" />
      <span className="hidden md:inline text-xs">{s.searchLabel}</span>
      <kbd className="hidden md:inline font-mono text-[10px] border border-border rounded px-1 py-0.5">
        {isMac ? '⌘K' : 'Ctrl+K'}
      </kbd>
    </button>
  );
}
