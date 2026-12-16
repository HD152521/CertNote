import { DEFAULT_CATEGORY, SECTIONS, contentDirOfSection } from '@/lib/category';
import { buildSearchIndex } from '@/lib/content';

// 제목만 담은 작은 인덱스. 검색창이 본문 인덱스(/api/search)를 받는 동안 먼저 쓴다.
export const dynamic = 'force-static';

export async function GET() {
  const ownDirSections = SECTIONS.filter((s) => contentDirOfSection(s) !== DEFAULT_CATEGORY);
  const indexes = await Promise.all([
    buildSearchIndex(DEFAULT_CATEGORY),
    ...ownDirSections.map((s) => buildSearchIndex(s).catch(() => [])),
  ]);
  return Response.json({ index: indexes.flat() });
}
