import { DEFAULT_CATEGORY, SECTIONS, contentDirOfSection } from '@/lib/category';
import { buildSearchBodyIndex } from '@/lib/content';

// 본문 포함 검색 인덱스. 콘텐츠는 빌드 타임 자산이라 정적 캐시(1회 생성)로 충분하다.
// 무거운 페이로드를 모든 페이지에 인라인하지 않고 검색창 첫 오픈 시에만 받아간다.
//
// aws/linux/data는 레거시 DEFAULT_CATEGORY 폴더에 공존해 한 번으로 잡히지만, claude처럼
// 자기 폴더(content/<section>/)를 쓰는 섹션은 따로 색인해 합쳐야 검색에 걸린다.
export const dynamic = 'force-static';

export async function GET() {
  const ownDirSections = SECTIONS.filter((s) => contentDirOfSection(s) !== DEFAULT_CATEGORY);
  const indexes = await Promise.all([
    buildSearchBodyIndex(DEFAULT_CATEGORY),
    ...ownDirSections.map((s) => buildSearchBodyIndex(s).catch(() => [])),
  ]);
  return Response.json({ index: indexes.flat() });
}
