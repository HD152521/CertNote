import { DEFAULT_CATEGORY, EN_CATEGORY } from '@/lib/category';
import { certHref, getDay } from '@/lib/content';
import type { Language } from '@/lib/i18n';
import { parseQuiz } from '@/lib/parseQuiz';
import type { HomeQuizProps } from '@/components/marketing/HomeQuiz';
import { certLink } from '@/components/marketing/FeaturedCerts';
import { HERO_SLUG } from '@/components/marketing/homeData';

// 홈에 올리는 문제 번호(SAA-C03 1주차 1일). 짧고 사전 지식이 덜 필요한 책임 공유 모델 문제다.
export const HOME_QUIZ_NUMBER = 2;

// 노트 파일에서 읽어 한국어·영어 홈이 같은 문제를 쓴다. 못 읽으면 null(문제 없이 홈을 그린다).
export async function homeQuiz(lang: Language): Promise<HomeQuizProps | null> {
  const day = await getDay(lang === 'en' ? EN_CATEGORY : DEFAULT_CATEGORY, HERO_SLUG, 1, 1).catch(() => null);
  if (!day) return null;
  const question = parseQuiz(day.body).questions.find((q) => q.number === HOME_QUIZ_NUMBER);
  if (!question) return null;
  const base = lang === 'en' ? certLink(day.certMeta, lang) : certHref(day.certMeta);
  return { lang, slug: HERO_SLUG, code: day.certMeta.code, question, dayHref: `${base}/week1/day1` };
}
