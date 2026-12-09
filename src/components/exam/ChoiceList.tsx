'use client';

import { cn } from '@/lib/cn';
import { InlineMd } from '@/components/InlineMd';

interface ChoiceListProps {
  choices: { label: string; text: string }[];
  multi: boolean;
  picked: ReadonlySet<string>;
  /** 채점 뒤의 정답("B" 또는 "B,D"). 있으면 보기를 정답/오답 색으로 칠하고 선택을 잠근다. */
  answer?: string;
  onPick: (label: string) => void;
}

function toneFor(graded: boolean, isAnswer: boolean, isPicked: boolean): string {
  if (graded) {
    if (isAnswer) return 'border-success/40 border-l-4 border-l-success bg-success/10 shadow-sm';
    if (isPicked) return 'border-danger/40 border-l-4 border-l-danger bg-danger/10 shadow-sm';
    return 'border-border opacity-60';
  }
  if (isPicked) return 'border-accent/50 border-l-4 border-l-accent bg-accent/10 shadow-sm';
  return 'border-border hover:border-border-strong hover:bg-bg-subtle/60';
}

/** 실전·연습 모드와 가입 전 맛보기가 같이 쓰는 보기 목록. */
export function ChoiceList({ choices, multi, picked, answer, onPick }: ChoiceListProps) {
  const graded = answer !== undefined;
  return (
    <ul className="space-y-2">
      {choices.map((c) => {
        const isPicked = picked.has(c.label);
        const isAnswer = graded && answer.toUpperCase().includes(c.label);
        return (
          <li key={c.label}>
            <button type="button" onClick={() => onPick(c.label)} aria-pressed={isPicked} disabled={graded}
              className={cn('flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left transition active:scale-[0.99] disabled:cursor-default',
                'enabled:hover:-translate-y-0.5 enabled:hover:shadow-md',
                toneFor(graded, isAnswer, isPicked))}>
              <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[11px] font-semibold transition-shadow',
                multi ? 'rounded-md' : 'rounded-full',
                isPicked && 'choice-pop',
                isPicked ? 'bg-gradient-to-br from-accent to-accent/70 text-accent-fg shadow-sm' : 'border border-border-strong text-fg-muted')}>{c.label}</span>
              <span className="flex-1 text-[15px] leading-relaxed text-fg"><InlineMd text={c.text} /></span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
