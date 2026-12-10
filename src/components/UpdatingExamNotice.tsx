import { Info, ExternalLink } from 'lucide-react';
import type { ExamUpdating } from '@/lib/examInfo';
import { formatKoDate } from '@/components/ExamRevisionSection';
import { formatEnDate } from '@/components/RetiredExamNotice';

interface UpdatingExamNoticeProps {
  code: string; // 현재 시험 코드(예: 'DVA-C03')
  updating: ExamUpdating;
  lang: 'ko' | 'en';
}

// 트랙은 현재 버전으로 표시하되 노트가 이전 버전 기준임을 밝힌다(자격증 허브·시험 정보 상단).
export default function UpdatingExamNotice({ code, updating, lang }: UpdatingExamNoticeProps) {
  const { previousCode, previousLastExamDate, note, sources, checkedAt } = updating;
  const isEn = lang === 'en';
  return (
    <section aria-labelledby="exam-updating-heading" className="space-y-2 rounded-lg border border-accent/40 bg-accent/5 p-4 sm:p-5">
      <h2 id="exam-updating-heading" className="flex items-center gap-2 text-base font-semibold text-fg">
        <Info className="h-4 w-4 shrink-0 text-accent" />
        {isEn ? `The current exam is ${code}` : `현재 시험은 ${code}입니다`}
      </h2>
      <p className="text-sm leading-relaxed text-fg-muted">
        {isEn
          ? `These notes were written for ${previousCode} and we are adding what changed. The last day to take ${previousCode} was ${formatEnDate(previousLastExamDate)}.`
          : `이 노트는 ${previousCode} 기준으로 작성했으며, 바뀐 내용을 추가하는 중입니다. ${previousCode}의 마지막 응시일은 ${formatKoDate(previousLastExamDate)}이었습니다.`}
      </p>
      {note && <p className="text-sm leading-relaxed text-fg-muted">{isEn ? note.en : note.ko}</p>}
      <p className="text-xs leading-relaxed text-fg-faint">
        {isEn ? 'Source: ' : '출처: '}
        {sources.map((url, i) => (
          <span key={url}>
            {i > 0 && ', '}
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-fg">
              {isEn ? 'AWS' : 'AWS 공식 문서'}{sources.length > 1 ? ` ${i + 1}` : ''} <ExternalLink className="h-3 w-3" />
            </a>
          </span>
        ))}{' '}
        · {isEn ? `checked ${formatEnDate(checkedAt)}` : `${formatKoDate(checkedAt)} 확인`}
      </p>
    </section>
  );
}
