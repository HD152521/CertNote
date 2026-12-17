import type { CertMeta } from '@/lib/content';
import type { Language } from '@/lib/i18n';
import { certLink } from '@/components/marketing/FeaturedCerts';
import type { TrackLengths } from '@/components/marketing/HeroSlot';

// 히어로의 대표 자격증(기본 SAA-C03). 인기·점유율 순위가 아니라 편집상의 선택이다.
export const HERO_SLUG = 'saa-c03';


export function certCodes(certs: CertMeta[]): Record<string, string> {
  return Object.fromEntries(certs.map((c) => [c.slug, c.code]));
}

export function certTracks(certs: CertMeta[]): TrackLengths {
  return Object.fromEntries(certs.map((c) => [c.slug, { weeks: c.weeks, dayCount: c.dayCount }]));
}
