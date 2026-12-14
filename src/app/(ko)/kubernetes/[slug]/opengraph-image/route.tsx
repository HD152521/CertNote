import { renderCertOgImage } from '@/lib/ogCards';

// /kubernetes/<slug>/opengraph-image — 이 섹션에는 물리 디렉터리(`kubernetes/[slug]/[week]`)가 있어서
// [category]/[slug]/opengraph-image 가 아니라 [week] 페이지('opengraph-image' 를 week 로 해석 → 404)가 먼저 잡았다.
// 정적 세그먼트 라우트를 두면 [week] 보다 우선한다.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderCertOgImage('kubernetes', slug);
}
