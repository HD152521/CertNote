import { SignupPrompt } from '@/components/marketing/SignupPrompt';
import { DEFAULT_CATEGORY, EN_CATEGORY, SUPPORTED_CATEGORIES, isSupportedCategory, langOfCategory, sectionLabel, sectionOfCategory, type Lang, type Section } from '@/lib/category';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { hreflangPair } from '@/lib/i18n';
import { ArrowRight } from 'lucide-react';
import { getAllDays, getCertMeta, listCerts, certLevelLabel, certHref } from '@/lib/content';
import { isHighlightLevel } from '@/lib/levels';
import { getExamInfo, isUpcomingActive, kstToday, localizeExamInfo, type ExamInfo } from '@/lib/examInfo';
import { getMockExamQuestionCount } from '@/lib/exam/examBankCount';
import { buildTrackContents } from '@/lib/certTrack';
import BulletList from '@/components/ui/BulletList';
import UpcomingExamNotice from '@/components/UpcomingExamNotice';
import RetiredExamNotice from '@/components/RetiredExamNotice';
import UpdatingExamNotice from '@/components/UpdatingExamNotice';
import { ResumeLink } from '@/components/resume/ResumeLink';
import { cn } from '@/lib/cn';
import { linkDayRefHref } from '@/lib/navTree';
import { JsonLd } from '@/components/JsonLd';
import { buildCourseLd, buildBreadcrumbLd } from '@/lib/structuredData';
import { AdSlot } from '@/components/ads/AdSlot';
import { resolveAdPlacement } from '@/lib/ads/adPlacements';
import { certOgImage } from '@/lib/ogImages';

// 허브의 실습 바로가기: 섹션 → /lab 의 그룹 앵커(src/app/lab/page.tsx 의 id="lab-<kind>")와 버튼 문구.
// /lab 은 SQL·리눅스 셸·AWS CLI·kubectl 그룹뿐이라, 대응할 그룹이 없는 섹션(claude 등)은 맵에서 빼고
// 아래 렌더링에서 건너뛴다(없는 그룹을 가리키는 오해성 링크를 막는다).
const LAB_KIND_OF_SECTION: Partial<Record<Section, string>> = { aws: 'aws', linux: 'linux', data: 'sql', terraform: 'aws', kubernetes: 'k8s' };
const LAB_LABEL_OF_SECTION_EN: Partial<Record<Section, string>> = {
  aws: 'AWS CLI lab', linux: 'Linux shell lab', data: 'SQL lab (no install)', terraform: 'Labs', kubernetes: 'kubectl lab (simulator)',
};
const LAB_LABEL_OF_SECTION: Partial<Record<Section, string>> = {
  aws: 'AWS CLI 실습', linux: '리눅스 셸 실습', data: 'SQL 실습장 (설치 없이)', terraform: '실습', kubernetes: 'kubectl 실습 (시뮬레이터)',
};

// 허브 상단의 시험 정보 요약 상자. "눌러야 아는" 바텍스트 링크 하나만 있으면 정보가 전혀
// 안 보여서(피드백, 2026-11-27) 핵심 수치 2~3개를 미리 보여주고, 상자 전체를 exam-info로
// 넘어가는 클릭 영역으로 둔다. 단일 응시(문항·시간) 수치가 없는 다단계 시험(phases)은
// 합격 기준·단계 수로 대체한다.
function ExamInfoTeaser({ category, slug, info, lang }: { category: string; slug: string; info: ExamInfo; lang: Lang }) {
  const en = lang === 'en';
  const passing = info.passingCriteria ?? (info.passingScore !== undefined && info.scoreMax !== undefined ? `${info.passingScore}/${info.scoreMax}` : undefined);
  const facts: { label: string; value: string }[] = [];
  if (info.questionCount !== undefined) facts.push({ label: en ? 'Questions' : '문항 수', value: `${info.questionCount}${en ? '' : '문항'}` });
  if (info.durationMin !== undefined) facts.push({ label: en ? 'Duration' : '시험 시간', value: `${info.durationMin}${en ? 'min' : '분'}` });
  if (passing) facts.push({ label: en ? 'Passing' : '합격 기준', value: passing });
  if (info.costUsd !== undefined) facts.push({ label: en ? 'Cost' : '응시료', value: `$${info.costUsd}` });
  if (facts.length === 0 && info.phases && info.phases.length > 0) {
    facts.push({ label: en ? 'Format' : '형식', value: en ? `${info.phases.length}-stage exam` : `${info.phases.length}단계 시험` });
  }

  return (
    <Link
      href={`/${category}/${slug}/exam-info`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 transition hover:border-border-strong hover:bg-bg-subtle"
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-1">
        <span className="shrink-0 text-sm font-semibold text-fg">{en ? 'Exam info' : '시험 정보'}</span>
        {facts.slice(0, 3).map((f) => (
          <span key={f.label} className="whitespace-nowrap text-sm text-fg">
            <span className="text-fg-muted">{f.label}</span> <span className="font-semibold">{f.value}</span>
          </span>
        ))}
      </div>
      <span className="shrink-0 whitespace-nowrap text-sm font-medium text-accent">
        {en ? 'See more' : '더 보기'} <ArrowRight className="inline h-4 w-4" />
      </span>
    </Link>
  );
}

interface PageProps { params: Promise<{ category: string; slug: string }>; }

// 한국어 섹션(aws·linux·data)만 만든다. /en/<slug> 허브는 (en) 루트 레이아웃 아래의
// (en)/en/[slug]/page.tsx 가 이 파일의 구현을 category='en' 으로 호출해 서빙한다 — 서버 렌더되는
// <html lang="en"> 을 위해 영어 페이지는 별도 루트 그룹에 있어야 하고, 여기서 en 을 또 만들면
// 같은 경로가 (ko) 루트로 이중 생성된다.
export async function generateStaticParams() {
  const out: { category: string; slug: string }[] = [];
  for (const category of SUPPORTED_CATEGORIES.filter((c) => c !== EN_CATEGORY)) {
    const certs = await listCerts(category).catch(() => []);
    for (const c of certs) out.push({ category, slug: c.slug });
  }
  return out;
}

// dynamicParams=false 근거(docs/SEO-indexing-fix-plan.md Step7-A-1, /foo/bar류 소프트 404 수정).
// 자격증 slug는 코드 상수가 아니라 content/<category>/index.json(scripts/sync-content.mjs로
// 동기화)에서 온다 — 그러나 이 index.json은 git에 커밋되어(RECIPE.md 콘텐츠 배포 절차: sync →
// build 검증 → git commit → git push → Vercel 자동 재빌드) "이 빌드가 서빙하는 content/"와
// "이 generateStaticParams가 읽은 content/"가 항상 동일한 스냅샷이다. getCertMeta()도 같은
// listCerts()/index.json을 쓰므로, 어떤 slug가 이 목록에 없다면 그 slug는 이 배포에 애초에
// 존재하지 않는 콘텐츠다(같은 빌드 안에서 "목록엔 없는데 실제로 있는" 경우가 구조적으로 불가능).
// day 콘텐츠(week1/[day]의 dynamicParams=true, 배포 없이도 즉시 노출되어야 하는 케이스)와 달리
// 여긴 그런 별도 갱신 경로가 없다 — 신규 자격증 추가는 scripts/sync-content.mjs의 CERTS 배열
// 자체를 고쳐야 하는 코드 변경이라 항상 재배포를 동반한다(src/lib/category.ts의 SUPPORTED_CATEGORIES
// 와 동일한 논리, [category]/page.tsx dynamicParams 주석 참고). false로 잠그면 /foo/bar 같은
// 목록 밖 [category]/[slug] 조합이 Next 라우팅 단계에서 즉시 진짜 404가 나간다(런타임 notFound()는
// root loading.tsx 스트리밍 때문에 200으로 나가 이 경로로는 못 고친다 — Step6과 동일 메커니즘).
export const dynamicParams = false;

// 자격증 허브 = "SAA-C03 정리" 류 검색의 랜딩 페이지. 자격증별 제목·요약·canonical.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category, slug } = await params;
  if (!isSupportedCategory(category)) return {};
  const lang = langOfCategory(category);
  let meta;
  try {
    meta = await getCertMeta(category, slug);
  } catch {
    return {};
  }
  const title =
    lang === 'en'
      ? `${meta.code} ${meta.name} — Study Notes`
      : `${meta.code} ${meta.name} 공부 — ${meta.weeks}주 무료 학습 노트`;
  const description =
    lang === 'en'
      ? `Study ${meta.code} with daily in-depth notes and practice questions. Free to read, every week available in English.`
      : `${meta.code} 시험을 ${meta.weeks}주(총 ${meta.dayCount}일) 한국어 커리큘럼으로 준비하세요. 매일 읽는 심화 노트 + 연습 문제 + 모의고사·복습. 전 과정 무료.`;
  const url = `/${category}/${slug}`;
  // 반대 언어 허브가 있으면 hreflang 연결(영어판이 없는 자격증은 en 메타가 없어 실패 → 연결 생략).
  const otherCategory = lang === 'en' ? DEFAULT_CATEGORY : EN_CATEGORY;
  const otherExists = await getCertMeta(otherCategory, slug).then(() => true).catch(() => false);
  // ko 짝의 URL은 섹션 세그먼트(/aws/...)여야 한다 — certHref(meta.section 기반)로 도출한다.
  // '/aws-certs/...'(레거시)를 쓰면 301되는 URL을 hreflang이 가리켜 클러스터가 무효화된다.
  const languages = otherExists
    ? hreflangPair(lang === 'en' ? certHref(meta) : url, lang === 'en' ? url : `/${EN_CATEGORY}/${slug}`)
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'website', images: [certOgImage(category, slug)] },
  };
}

export default async function CertIndexPage({ params }: PageProps) {
  const { category, slug } = await params;
  if (!isSupportedCategory(category)) notFound();
  const lang = langOfCategory(category);
  const section = sectionOfCategory(category);
  let meta;
  try { meta = await getCertMeta(category, slug); } catch { notFound(); }
  // 영어판(/en/<slug>)은 category 로는 항상 aws 라서 실습 링크는 자격증 자신의 섹션(meta.section)으로 고른다.
  const labSection: Section = meta.section ?? section;
  const days = await getAllDays(category, slug);
  const byWeek = new Map<number, typeof days>();
  for (const d of days) {
    if (!byWeek.has(d.week)) byWeek.set(d.week, []);
    byWeek.get(d.week)!.push(d);
  }
  const firstDay = days[0];
  const mockExamCount = getMockExamQuestionCount(slug);
  const examInfoKo = getExamInfo(slug);
  const examInfo = examInfoKo ? localizeExamInfo(examInfoKo, slug, lang) : null;
  // 다음 시험 버전 안내는 첫 응시일 전까지만 보인다. 이 페이지는 정적 생성이라 "오늘"은 빌드(배포) 시점의
  // 한국 날짜다 — 첫 응시일이 지나도 재배포 전까지는 남으므로, 그 전에 데이터에서 지우는 것이 정석이다.
  const upcoming = lang === 'ko' && examInfo?.upcoming && isUpcomingActive(examInfo.upcoming, kstToday()) ? examInfo.upcoming : null;
  // 구글이 이 페이지를 "강좌"로 이해하게 하는 구조화 데이터(JSON-LD). 생성 로직은
  // src/lib/structuredData.ts(buildCourseLd)로 단일화(Step4) — day 페이지 Article의 isPartOf가
  // 이 Course를 @id로 참조하므로 값이 한 곳에서만 나와야 한다. isAccessibleForFree 판단 근거는
  // buildCourseLd 내부 주석 참고(페이월 정직 선언 — 스팸 방지).
  const courseLd = buildCourseLd({
    category,
    slug,
    code: meta.code,
    name: meta.name,
    weeks: meta.weeks,
    dayCount: meta.dayCount,
    lang,
  });
  // 계층 신호(BreadcrumbList, Step4 4-3). en은 /en 페이지 자체가 "루트 겸 카테고리 허브"
  // 역할을 겸하므로(app/en/page.tsx 주석 참고) ko보다 한 단계 얕다.
  const breadcrumbLd = buildBreadcrumbLd(
    lang === 'en'
      ? [
          { name: 'Home', url: `/${EN_CATEGORY}` },
          { name: meta.code, url: `/${category}/${slug}` },
        ]
      : [
          { name: '홈', url: '/' },
          { name: `${sectionLabel(section)} 자격증`, url: `/${category}` },
          { name: meta.code, url: `/${category}/${slug}` },
        ],
  );
  // 광고 슬롯 1개(docs/P3-adsense-readiness-plan.md Step 10). 환경변수가 없으면 null — 아무것도 렌더하지 않는다.
  const adHub = resolveAdPlacement('hub');
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <JsonLd data={courseLd} />
      <JsonLd data={breadcrumbLd} />
      <header className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-fg-muted font-mono">
          <Link href={lang === 'en' ? '/en' : '/'} className="hover:text-fg">← {lang === 'en' ? 'All certifications' : '전체 자격증'}</Link>
          <span className="text-fg-faint">/</span>
          <span>{meta.code}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{meta.name}</h1>
        <p className="text-sm text-fg-muted">
          {lang === 'en' ? `${meta.weeks} week${meta.weeks > 1 ? 's' : ''} · ${meta.dayCount} days · ` : `${meta.weeks}주 · 총 ${meta.dayCount}일 · `}
          <span className={isHighlightLevel(meta.level, section) ? 'text-accent' : ''}>{certLevelLabel(meta.level, section, lang)}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {firstDay && (
            <Link href={firstDay.href}
              className={cn('inline-flex items-center gap-2 rounded-md border border-border bg-bg-subtle', 'px-3 py-1.5 text-sm font-medium transition hover:border-border-strong')}>
              {lang === 'en' ? 'Start with Week 1' : 'Week 1부터 시작'} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {/* 모의고사(/exam, 로그인 필요)는 한국어 전용이라 ko 에서만. 실습은 /lab ↔ /en/lab 로 두 언어 모두. */}
          {lang === 'ko' && mockExamCount > 0 && (
            <Link href={`/exam?cert=${slug}`} prefetch={false}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium transition hover:border-border-strong">
              모의고사 {mockExamCount}문항 풀기 <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {LAB_KIND_OF_SECTION[labSection] && (
            <Link href={`${lang === 'en' ? '/en/lab' : '/lab'}#lab-${LAB_KIND_OF_SECTION[labSection]}`}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium transition hover:border-border-strong">
              {(lang === 'en' ? LAB_LABEL_OF_SECTION_EN : LAB_LABEL_OF_SECTION)[labSection]} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        {lang === 'ko' && mockExamCount > 0 && (
          <p className="text-xs text-fg-faint">노트·실습은 로그인 없이 볼 수 있고, 모의고사와 오답 복습은 무료 가입 뒤에 쓸 수 있어요.</p>
        )}
        {/* 가입 전에 맛보기로 5문제를 풀어 볼 수 있는 공개 경로(/try). 모의고사(/exam)는 로그인 뒤라 여기서 먼저 써 보게 한다. */}
        {lang === 'ko' && mockExamCount > 0 && (
          <p>
            <Link href={`/try?cert=${slug}`} prefetch={false} rel="nofollow" className="text-sm font-medium text-accent hover:underline">
              가입 없이 5문제 먼저 풀어보기 →
            </Link>
          </p>
        )}
        {/* 이 브라우저에서 읽던 기록이 있을 때만 보인다(한국어 화면 전용 문구). */}
        {lang === 'ko' && <ResumeLink slug={slug} className="max-w-md" />}
        {/* 후기는 한국어 전용(영어판 허브에는 이 링크 자체가 없다). 섹션 후기 허브
            하나로 통합돼(2026-11-27) 자격증별 페이지가 따로 없다 — ?cert= 필터로 이 자격증만 본다. */}
        {lang === 'ko' && (
          <p>
            <Link href={`/${category}/reviews?cert=${slug}`} className="text-sm text-fg-muted underline underline-offset-4 hover:text-fg">
              {meta.code} 합격 후기 보기 →
            </Link>
          </p>
        )}
      </header>
      {lang === 'en' && <SignupPrompt placement="hub" message="home" reserveSpace />}
      {examInfo?.retired && <RetiredExamNotice code={meta.code} retired={examInfo.retired} lang={lang} />}
      {examInfo?.updating && <UpdatingExamNotice code={meta.code} updating={examInfo.updating} lang={lang} />}
      {upcoming && <UpcomingExamNotice code={meta.code} upcoming={upcoming} />}
      {/* 시험 정보(도메인 비중·FAQ·버전 비교)는 별도 페이지로 옮겼다 — 이 허브는 "간단히 보고
          Week로 넘어가기"가 목적인데 그 콘텐츠가 길어서 Week 목록을 밀어내고 있었다(유저 피드백,
          2026-11-26). 상세 내용은 [category]/[slug]/exam-info/page.tsx 참고. 다만 링크 한 줄만
          있으면 "눌러야 아는" 블랙박스라 핵심 수치 1~3개는 바로 보이는 요약 상자를 둔다(피드백,
          2026-11-27) — 상자 전체가 exam-info로 넘어가는 클릭 영역이다. */}
      {examInfo && <ExamInfoTeaser category={category} slug={slug} info={examInfo} lang={lang} />}

      <section className="space-y-6">
        {[...byWeek.entries()].map(([w, ws]) => (
          <div key={w} className="space-y-2">
            <h2 className="text-base font-semibold text-fg">
              {lang === 'en' ? `Week ${w}` : `${w}주차`}
            </h2>
            <ul className="divide-y divide-border rounded-lg border border-border bg-bg-elevated">
              {ws.map((d) => (
                <li key={d.href}>
                  <Link href={linkDayRefHref(d)} className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition">
                    <span className="w-14 shrink-0 text-sm font-medium tabular-nums text-fg-muted">Day {d.day}</span>
                    <span className="flex-1 text-sm truncate">{d.title.replace(/^Day\s*\d+\s*[-–]\s*/i, '')}</span>
                    {/* 번역 전 주차는 한국어 원문으로 연결된다(linkDayHref). 누르기 전에 알 수 있게 표시한다. */}
                    {linkDayRefHref(d) !== d.href && <span className="font-mono text-[10px] text-fg-faint">KO</span>}
                    <ArrowRight className="h-4 w-4 text-fg-faint" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* 트랙 구성 — 자격증마다 값이 달라지는 '사실 명세'다(홍보 문구가 아니다).
          이 페이지 본문에는 '모의고사'·'연습문제'라는 단어가 아예 없었고(메타 description에만
          있었다), 모의고사 화면 /exam 은 robots.ts에서 Disallow라 검색으로 닿을 수 있는 접점이
          한 곳도 없었다. 문구 생성은 buildTrackContents(수치 없으면 줄 생략)에 위임한다.
          en 트랙은 Week 1 프리뷰만 있고 모의고사·복습이 한국어 전용이라 ko에서만 렌더한다.
          Week 목록 아래로 옮겼다(2026-11-27 피드백: Week·Day 를 찾으려면 이 상자 뒤까지 스크롤해야
          했다). 본문에 남아 있으므로 위 설명(텍스트 접점)은 그대로 유지된다. */}
      {lang !== 'en' && (
        <section aria-labelledby="track-contents-heading" className="space-y-3">
          <h2 id="track-contents-heading" className="text-base font-semibold text-fg">
            트랙 구성
          </h2>
          <BulletList
            items={buildTrackContents({
              dayCount: meta.dayCount,
              weeks: meta.weeks,
              mockExamCount,
            })}
            className="rounded-lg border border-border bg-bg-elevated p-4 sm:p-5"
          />
        </section>
      )}

      {/* 광고는 Week 목록 뒤(페이지 끝)에 — 허브의 본래 목적(간단한 정보 → Week로 이동)을
          가로막지 않는 자리. 목록 한가운데나 "Week 1부터 시작" 버튼 옆에는 두지 않는다. */}
      {adHub && <AdSlot {...adHub} />}
    </div>
  );
}
