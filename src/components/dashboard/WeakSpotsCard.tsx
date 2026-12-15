import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { MIN_WEAK_ATTEMPTS, type WeakSpot } from '@/lib/dashboard/weakSpots';
import type { Language } from '@/lib/i18n-client';
import { pick } from '@/lib/strings/dict';
import { dashboardStrings } from '@/lib/strings/dashboard';
import { fmt } from '@/lib/strings/study';

// 대시보드 ③ 약한 곳. 모의고사 도메인·주차 퀴즈를 합쳐 정답률 낮은 3곳만(mergeWeakSpots).
export function WeakSpotsCard({ lang, spots }: { lang: Language; spots: WeakSpot[] }) {
  const s = pick(dashboardStrings, lang);
  return (
    <Section
      id="weak-h"
      title={s.weakHeading}
      action={
        <Link href="/notebook" className="text-[13px] text-accent underline-offset-4 hover:underline">
          {s.notebookLink} →
        </Link>
      }
    >
      {spots.length === 0 ? (
        <p className="text-sm text-fg-muted">{fmt(s.weakEmpty, { n: MIN_WEAK_ATTEMPTS - 1 })}</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {spots.map((w) => (
            <li key={w.key}>
              <Link href={w.href} className="flex min-h-14 items-center gap-3 py-3 hover:bg-bg-subtle">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="break-keep text-base font-medium">
                    {w.kind === 'domain' ? w.domain : fmt(s.weekLabel, { code: w.code ?? '', week: w.week ?? 0 })}
                  </span>
                  <span className="text-[13px] text-fg-muted">
                    {w.kind === 'domain' ? s.weakDomainKind : s.weakTopicKind} · {fmt(s.weakCount, { n: w.attempts })} ·{' '}
                    <span className="text-accent">{w.kind === 'domain' ? s.practiceDomain : fmt(s.practiceTopic, { week: w.week ?? 0 })}</span>
                  </span>
                </span>
                <span className="shrink-0 font-mono text-base font-medium text-orange-700 tabular-nums dark:text-orange-400">{w.accuracy}%</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-fg-faint" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
