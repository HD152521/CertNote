import { TriangleAlert, ExternalLink } from 'lucide-react';
import type { ExamRetired } from '@/lib/examInfo';
import { formatKoDate } from '@/components/ExamRevisionSection';

interface RetiredExamNoticeProps {
  code: string; // 이 트랙의 시험 코드(예: 'MLS-C01')
  retired: ExamRetired;
  lang: 'ko' | 'en';
}

export function formatEnDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

// 응시가 끝난 시험이라는 안내(자격증 허브·시험 정보 상단). 모르고 준비하는 일이 없어야 한다.
export default function RetiredExamNotice({ code, retired, lang }: RetiredExamNoticeProps) {
  const { lastExamDate, successor, note, sources, checkedAt } = retired;
  const isEn = lang === 'en';
  return (
    <section aria-labelledby="exam-retired-heading" className="space-y-2 rounded-lg border border-accent/60 bg-accent/10 p-4 sm:p-5">
      <h2 id="exam-retired-heading" className="flex items-center gap-2 text-base font-semibold text-fg">
        <TriangleAlert className="h-4 w-4 shrink-0 text-accent" />
        {isEn ? `${code} is retired` : `${code} 시험은 응시가 종료되었습니다`}
      </h2>
      <p className="text-sm leading-relaxed text-fg-muted">
        {isEn
          ? `The last day to take ${code} was ${formatEnDate(lastExamDate)}. ${successor ? `It was replaced by ${successor}. These notes are still based on ${code}.` : 'There is no successor version. These notes are kept for concept study.'}`
          : `마지막 응시일은 ${formatKoDate(lastExamDate)}이었습니다. ${successor ? `후속 시험은 ${successor}이며, 이 노트는 아직 ${code} 기준입니다.` : '후속 버전은 없습니다. 노트는 개념 학습용으로 남겨 둡니다.'}`}
      </p>
      {note && <p className="text-sm leading-relaxed text-fg-muted">{note[lang]}</p>}
      <p className="text-xs leading-relaxed text-fg-faint">
        {isEn ? 'Source: ' : '출처: '}
        {sources.map((url, i) => (
          <span key={url}>
            {i > 0 && ', '}
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-fg">
              {isEn ? 'AWS' : 'AWS 공식 페이지'}{sources.length > 1 ? ` ${i + 1}` : ''} <ExternalLink className="h-3 w-3" />
            </a>
          </span>
        ))}{' '}
        · {isEn ? `checked ${formatEnDate(checkedAt)}` : `${formatKoDate(checkedAt)} 확인`}
      </p>
    </section>
  );
}
