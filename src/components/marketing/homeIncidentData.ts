import { DEFAULT_CATEGORY, EN_CATEGORY } from '@/lib/category';
import { certHref, getCertMeta } from '@/lib/content';
import type { Language } from '@/lib/i18n';
import type { HomeIncidentProps } from '@/components/marketing/HomeIncident';
import { certLink } from '@/components/marketing/FeaturedCerts';

// 장애를 푼 뒤 이어 갈 곳. CKA 트랙 메타를 못 읽으면 실습 페이지로만 보낸다.
export async function homeIncident(lang: Language): Promise<Omit<HomeIncidentProps, 'children' | 'actions'>> {
  const moreHref = lang === 'en' ? '/en/lab/k8s-cka-troubleshoot' : '/lab/k8s-cka-troubleshoot';
  const meta = await getCertMeta(lang === 'en' ? EN_CATEGORY : DEFAULT_CATEGORY, 'cka').catch(() => null);
  if (!meta) return { lang, dayHref: moreHref, moreHref };
  const base = lang === 'en' ? certLink(meta, lang) : certHref(meta);
  return { lang, dayHref: `${base}/week1/day1`, moreHref };
}
