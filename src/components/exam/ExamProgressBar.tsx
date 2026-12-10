'use client';

import { Check, ChevronDown, Clock, Flag } from 'lucide-react';
import { cn } from '@/lib/cn';

interface ExamProgressBarProps {
  questionIds: string[];
  answers: Record<string, string>;
  marked: Set<string>;
  idx: number;
  timeLeft: number | null;
  open: boolean;
  onToggle: () => void;
  onJump: (i: number) => void;
  onSubmitEarly: () => void;
  submitting: boolean;
  isLast: boolean;
  lang: string;
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// 풀이 화면 상단 고정 바. 접힌 상태는 진행 텍스트·타이머·진행률 막대 한 줄뿐이고,
// 번호판(문항 이동)은 펼쳐야 보인다 — 예전엔 항상 펼쳐져 있어 좁은 화면에서 공간을 많이 썼다.
export function ExamProgressBar({
  questionIds, answers, marked, idx, timeLeft, open, onToggle, onJump, onSubmitEarly, submitting, isLast, lang,
}: ExamProgressBarProps) {
  const total = questionIds.length;
  const answeredCount = Object.keys(answers).length;
  const isLow = timeLeft !== null && timeLeft <= 60;
  const pct = total > 0 ? (answeredCount / total) * 100 : 0;

  return (
    <div className="sticky top-14 z-20 border-b border-border bg-bg/95 backdrop-blur">
      <div className="flex items-center justify-between gap-2 py-2.5">
        <span className="text-sm text-fg-muted tabular-nums">
          {idx + 1} / {total} · <span className="hidden min-[360px]:inline">{lang === 'en' ? 'Answered' : '답함'} </span>{answeredCount}
        </span>
        <div className="flex items-center gap-2">
          {timeLeft !== null && (
            <span role="timer" aria-label={lang === 'en' ? 'Time remaining' : '남은 시간'}
              className={cn('flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-mono font-medium tabular-nums shadow-sm',
              isLow ? 'border-danger/50 bg-danger/10 text-danger shadow-danger/20' : 'border-border bg-bg-elevated text-fg-muted')}>
              <Clock aria-hidden className="h-3.5 w-3.5" /> {fmtTime(timeLeft)}
            </span>
          )}
          <button type="button" onClick={onToggle} aria-expanded={open}
            className="flex min-h-11 items-center gap-1 rounded-full border border-border bg-bg-elevated px-2.5 py-1 text-sm text-fg-muted shadow-sm transition hover:-translate-y-0.5 hover:text-fg hover:shadow-md">
            {lang === 'en' ? 'Questions' : '번호판'} <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
          </button>
        </div>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answeredCount}
        aria-label={lang === 'en' ? 'Answered progress' : '응답 진행률'}
        className="h-1 w-full overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-gradient-to-r from-accent/70 to-accent shadow-[0_0_8px_var(--accent)] transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      {open && (
        <div className="max-h-[45dvh] overflow-y-auto border-t border-border py-3">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
            {questionIds.map((qid, i) => {
              const done = !!answers[qid];
              const isMarked = marked.has(qid);
              return (
                <button key={qid} type="button" onClick={() => onJump(i)}
                  aria-current={i === idx ? 'step' : undefined}
                  aria-label={lang === 'en'
                    ? `Question ${i + 1}${done ? ', answered' : ''}${isMarked ? ', flagged' : ''}`
                    : `${i + 1}번 문제${done ? ', 답함' : ''}${isMarked ? ', 마킹됨' : ''}`}
                  className={cn('relative h-11 rounded-md text-xs font-mono tabular-nums shadow-sm transition hover:-translate-y-0.5 hover:shadow-md',
                    i === idx ? 'ring-2 ring-accent ring-offset-1 ring-offset-bg' : '',
                    done ? 'border border-accent/50 bg-accent/20 font-semibold text-fg' : 'border border-dashed border-border-strong bg-bg-subtle text-faint-text hover:text-fg')}>
                  {done && <Check aria-hidden className="absolute left-0.5 top-0.5 h-2.5 w-2.5 text-accent" />}
                  {i + 1}
                  {isMarked && <Flag className="absolute -right-1 -top-1 h-2.5 w-2.5 text-warning" />}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-fg-muted">
            <span className="flex items-center gap-1.5"><span className="flex h-3.5 w-3.5 items-center justify-center rounded border border-accent/50 bg-accent/20"><Check aria-hidden className="h-2.5 w-2.5 text-accent" /></span> {lang === 'en' ? 'Answered' : '답함'}</span>
            <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded border border-dashed border-border-strong bg-bg-subtle" /> {lang === 'en' ? 'Unanswered' : '미응답'}</span>
            <span className="flex items-center gap-1.5"><Flag className="h-2.5 w-2.5 text-warning" /> {lang === 'en' ? 'Flagged' : '마킹됨'}</span>
          </div>
          {!isLast && (
            <button type="button" onClick={onSubmitEarly} disabled={submitting}
              className="mt-3 w-full rounded-lg border border-border-strong bg-bg-elevated px-3 py-2 text-sm text-fg-muted shadow-sm transition hover:-translate-y-0.5 hover:text-fg hover:shadow-md disabled:opacity-50">
              {lang === 'en' ? 'Submit Now' : '지금 제출하기'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
