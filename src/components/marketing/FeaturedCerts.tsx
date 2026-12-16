import Link from 'next/link';
import { EN_CATEGORY } from '@/lib/category';
import { certHref, type CertMeta } from '@/lib/content';
import type { Language } from '@/lib/i18n';
import { fmt, pick } from '@/lib/strings/dict';
import { homeStrings, type HomeKey } from '@/lib/strings/home';

type Group = { key: string; labelKey: HomeKey; certs: CertMeta[] };

const SECTIONS: { section: string; labelKey: HomeKey }[] = [
  { section: 'aws', labelKey: 'groupAws' },
  { section: 'linux', labelKey: 'groupLinux' },
  { section: 'data', labelKey: 'groupData' },
  { section: 'claude', labelKey: 'groupClaude' },
  { section: 'kubernetes', labelKey: 'groupKubernetes' },
];

export function certLink(cert: Pick<CertMeta, 'slug' | 'section'>, lang: Language): string {
  return lang === 'en' ? `/${EN_CATEGORY}/${cert.slug}` : certHref(cert);
}

// 자격증을 섹션별로 묶는다. 모르는 섹션도 '기타'로 남겨 링크가 빠지지 않게 한다.
export function groupRest(certs: CertMeta[]): Group[] {
  const known = SECTIONS.map(({ section, labelKey }) => ({
    key: section,
    labelKey,
    certs: certs.filter((c) => (c.section ?? 'aws') === section),
  }));
  const other = certs.filter((c) => !SECTIONS.some(({ section }) => (c.section ?? 'aws') === section));
  const groups: Group[] = [...known, { key: 'other', labelKey: 'groupOther', certs: other }];
  return groups.filter((g) => g.certs.length > 0);
}

interface FeaturedCertsProps {
  lang: Language;
  certs: CertMeta[];
}

// 자격증 영역: 섹션별 촘촘한 목록. 모든 트랙이 어떤 방문자 상태에서도 <a href> 로 남는다.
// 서버 컴포넌트 — 정적 프리렌더 대상이다(쿠키·세션·DB 금지).
export function FeaturedCerts({ lang, certs }: FeaturedCertsProps) {
  const s = pick(homeStrings, lang);
  const groups = groupRest(certs);
  return (
    <section id="tracks" aria-labelledby="home-tracks-heading" className="scroll-mt-20 space-y-6">
      <div className="max-w-2xl space-y-2">
        <h2 id="home-tracks-heading" className="text-2xl font-bold tracking-tight">
          {fmt(s.tracksHeading, { n: certs.length })}
        </h2>
        <p className="text-fg-muted">{s.tracksLead}</p>
      </div>
      <div aria-label={s.tracksIndexLabel} role="group" style={{ animationDelay: '120ms' }} className="card-enter divide-y divide-border border-y border-border">
        {groups.map((g) => (
          <div key={g.key} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-fg-faint sm:pt-1.5">{s[g.labelKey]}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {g.certs.map((cert) => (
                <li key={cert.slug}>
                  <Link
                    href={certLink(cert, lang)}
                    className="inline-flex items-baseline gap-2 py-1 text-sm text-fg-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="font-mono text-xs text-fg-faint">{cert.code}</span>
                    <span className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-current">
                      {cert.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
