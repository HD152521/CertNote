import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Language } from '@/lib/i18n';
import { fmt, pick } from '@/lib/strings/dict';
import { homeStrings } from '@/lib/strings/home';
import { DAILY_STUDY_MINUTES } from '@/lib/studyTime';
import { SignupCta } from '@/components/marketing/SignupCta';
import { HeroSlot, type TrackLengths } from '@/components/marketing/HeroSlot';
import { HomeIncident, type HomeIncidentProps } from '@/components/marketing/HomeIncident';
import { HomeLabs } from '@/components/marketing/HomeLabs';

interface HomeHeroProps {
  lang: Language;
  codes: Record<string, string>;
  /** slug → 과정 길이. 이어서 읽기 카드의 진도 막대용. */
  tracks?: TrackLengths;
  /** '둘러보기' 링크 목적지. 한국어는 /aws 허브, 영어는 같은 페이지의 트랙 목록(#tracks). */
  browseHref: string;
  /** 첫 화면의 장애 터미널. */
  incident: Omit<HomeIncidentProps, 'children' | 'actions'>;
}

// 한국어 홈(Landing)과 영어 홈(en/page)이 함께 쓰는 첫 화면: 장애 터미널 → 행동 버튼·대표 트랙 → 실습 입구.
// 서버 컴포넌트 — 쿠키·세션·DB 를 읽지 않는다(홈 정적 프리렌더 조건).
export function HomeHero({ lang, codes, tracks, browseHref, incident }: HomeHeroProps) {
  const s = pick(homeStrings, lang);
  return (
    <div className="space-y-10">
      <HomeIncident
        {...incident}
        actions={
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <SignupCta
                placement="home_hero"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 font-semibold text-accent-fg transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {s.primaryCta} <ArrowRight className="h-4 w-4" />
              </SignupCta>
              <Link
                href={browseHref}
                className="rounded-md px-3 py-3 font-semibold text-fg underline decoration-border-strong decoration-2 underline-offset-8 transition hover:decoration-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {s.browseCta}
              </Link>
            </div>
            <p className="max-w-xl text-sm text-fg-faint">{s.note}</p>
          </div>
        }
      >
        <h1 className="text-lg font-semibold leading-snug text-fg-muted">
          {s.h1Lead}
          <br />
          <span className="text-accent">{s.h1Tail}</span>
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-fg-muted">
          {fmt(s.introLead, { minutes: DAILY_STUDY_MINUTES })}
        </p>
      </HomeIncident>

      <HomeLabs lang={lang} />

      {/* 읽던 기록이 있는 사람에게만 '이어서 읽기' 카드. 첫 화면에는 대표 카드를 두지 않는다. */}
      <div className="max-w-md empty:hidden">
        <HeroSlot lang={lang} featured={null} codes={codes} tracks={tracks} />
      </div>
    </div>
  );
}
