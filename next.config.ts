import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import mergedDayRedirects from "./src/data/merged-day-redirects.json";

// 정식 도메인. Vercel 기본 도메인(cert-note.vercel.app)이 같은 앱을 200으로 서빙해
// 구글이 중복 색인 → 검색결과에 vercel 주소가 노출되는 문제. 여기서 301로 통합한다.
// (vercel 도메인을 '삭제'하면 구글 결과 클릭 시 죽은 페이지가 되므로, 삭제가 아니라 리다이렉트.)
const PRODUCTION_HOST = 'cert.juganlab.com';
const VERCEL_HOST = 'cert-note.vercel.app';

const nextConfig: NextConfig = {
  experimental: {
    // src/app/global-not-found.tsx 활성화(docs/SEO-indexing-fix-plan.md Step6).
    // 루트 레이아웃을 거치지 않는 전역 404라 홈 title/전역 JSON-LD가 섞여 나가는 소프트 404
    // 문제를 구조적으로 차단한다. app/not-found.tsx(세그먼트 notFound() 방어선)와 공존한다.
    globalNotFound: true,
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: VERCEL_HOST }],
        destination: `https://${PRODUCTION_HOST}/:path*`,
        permanent: true, // 301 — 구글에 canonical 이전 신호.
      },
      // ── 구독제 보류(2026-10) ─────────────────────────────────────────────────
      // 요금제·결제·구독 관리 화면은 전 주차 공개 정책과 모순되므로 임시로 돌려보낸다.
      // 307(permanent:false) — 구독제를 되살리면 이 블록만 지우면 되고, 검색엔진도 원 URL을 잊지 않는다.
      { source: '/pricing', destination: '/', permanent: false },
      { source: '/checkout', destination: '/', permanent: false },
      { source: '/checkout/:path*', destination: '/', permanent: false },
      { source: '/account/subscription', destination: '/account', permanent: false },
      // ── 영어 URL 에는 카테고리 세그먼트가 없다(/en/<자격증>/weekN/dayM) ──────────────────
      // 한국어 섹션 허브 주소를 그대로 /en/aws·/en/linux·/en/data 로 치는 유입을 영어 홈으로 보낸다(308).
      // 사이트맵에는 넣지 않는다. 'aws'·'linux'·'data' 는 영어 자격증 슬러그가 아니라 /en/[slug] 와 충돌하지 않는다.
      { source: '/en/aws', destination: '/en', permanent: true },
      { source: '/en/linux', destination: '/en', permanent: true },
      { source: '/en/data', destination: '/en', permanent: true },
      { source: '/en/kubernetes', destination: '/en', permanent: true },
      // ── 레거시 /aws-certs → 섹션 URL 통합(Phase1) ────────────────────────────
      // 콘텐츠는 물리 이동 없이 content/aws-certs/ 에 공존하되, 공개 URL만 섹션 세그먼트로 바꾼다.
      // 규칙 순서(첫 매치 승리)가 두 가지를 동시에 만족해야 한다:
      //  1) linux 특수 규칙을 aws 일반 규칙보다 먼저 — 안 그러면 /aws-certs/linux-master-1/* 가
      //     존재하지 않는 /aws/linux-master-1/* 로 흡수돼 404 대량 발생(docs/IA-4section-execution.md R3).
      //  2) 각 접두사에서 '정확 일치' 규칙을 ':path*' 규칙보다 먼저 — ':path*'는 빈 매치도 허용해
      //     `/aws-certs`가 `/aws/:path*`(빈 path*)에 걸리면 목적지가 `/aws/`(끝 슬래시)가 되어
      //     `/aws-certs → /aws/ → /aws` 2홉 체인이 생긴다. 정확 규칙을 앞에 둬 허브를 단일 308홉으로.
      // permanent=true 는 308이며, 구글은 308을 301과 동등(메서드 보존+canonical 이전)하게 취급한다.
      {
        source: '/aws-certs/linux-master-1',
        destination: '/linux/linux-master-1',
        permanent: true,
      },
      {
        source: '/aws-certs/linux-master-1/:path*',
        destination: '/linux/linux-master-1/:path*',
        permanent: true,
      },
      // Kubernetes 트랙도 content/aws-certs/ 에 있지만 공개 URL 은 /kubernetes 다. 일반 규칙보다 먼저 둔다.
      ...['cka', 'ckad', 'cks'].flatMap((slug) => [
        { source: `/aws-certs/${slug}`, destination: `/kubernetes/${slug}`, permanent: true },
        { source: `/aws-certs/${slug}/:path*`, destination: `/kubernetes/${slug}/:path*`, permanent: true },
      ]),
      {
        source: '/aws-certs',
        destination: '/aws',
        permanent: true,
      },
      {
        source: '/aws-certs/:path*',
        destination: '/aws/:path*',
        permanent: true,
      },
      // ── 자격증별 후기 페이지 통합(2026-11-27) ──────────────────────────────
      // /{section}/reviews/{cert}·/en/reviews/{cert}는 섹션 후기 허브(/{section}/reviews)와
      // 내용이 겹치는 별도 페이지였다(허브에 이미 ?cert= 필터가 있다) — 후기를 "한 페이지에
      // 모아서 필터링만 잘 되면 된다"는 피드백으로 허브 하나로 합친다. ko 쪾는 proxy.ts
      // matcher가 /:a/reviews/:b도 잡지만, 레거시 /aws-certs 301과 같은 순서로 next.config
      // redirects가 proxy보다 먼저 처리된다(위 /aws-certs 규칙 주석과 동일 근거).
      {
        source: '/:category(aws|linux|data|kubernetes)/reviews/:cert',
        destination: '/:category/reviews?cert=:cert',
        permanent: true,
      },
      {
        source: '/en/reviews/:cert',
        destination: '/en/reviews?cert=:cert',
        permanent: true,
      },
      // ── Claude 트랙 day 합치기(2026-12-13) ─────────────────────────────────
      // 하루 5분 분량이던 day 를 2~3개씩 묶어 하루 15분·주 5일로 다시 짰다(CCAR-F 11→4주, CCAR-P 9→3주).
      // 새 구조에 없는 옛 주소(F 5~11주·P 4~9주, ko·en)만 그 내용이 들어간 새 day 의 해당 섹션으로 보낸다.
      // 새 구조에도 있는 주소(1~4주·1~3주)는 그 자리에 새 day 가 서므로 보내지 않는다.
      // 목록은 합칠 때 만든 src/data/merged-day-redirects.json(proxy 의 404 보다 먼저 처리된다).
      ...mergedDayRedirects.map((r) => ({ ...r, permanent: true })),
    ];
  },
};

// Sentry 빌드 래핑: 소스맵 업로드는 SENTRY_AUTH_TOKEN이 있을 때만(없어도 빌드·에러 수집은 정상,
// 스택트레이스가 난독화된 채로 보일 뿐). 런타임 no-op 여부는 sentry.*.config.ts의 enabled가 결정.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  // 광고차단기가 Sentry 요청을 막는 걸 우회하는 프록시 라우트.
  tunnelRoute: "/monitoring",
  // 프로덕션 클라 번들에서 Sentry logger 구문 제거(번들 축소).
  disableLogger: true,
});
