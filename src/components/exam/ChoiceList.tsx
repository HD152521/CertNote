'use client';

import { useRef } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { InlineMd } from '@/components/InlineMd';

interface ChoiceListProps {
  choices: { label: string; text: string }[];
  multi: boolean;
  picked: ReadonlySet<string>;
  /** 채점 뒤의 정답("B" 또는 "B,D"). 있으면 보기를 정답/오답 표시로 칠하고 선택을 잠근다. */
  answer?: string;
  onPick: (label: string) => void;
  /** 문제 프롬프트 요소의 id. 보기 묶음의 접근 가능한 이름으로 쓴다. */
  labelledBy?: string;
  lang: string;
}

// 상태는 옅은 배경 + 왼쪽 2px 선(inset 그림자라 글자가 밀리지 않는다).
function toneFor(graded: boolean, isAnswer: boolean, isPicked: boolean): string {
  if (graded) {
    if (isAnswer) return 'bg-success/10 shadow-[inset_2px_0_0_var(--success)]';
    if (isPicked) return 'bg-danger/10 shadow-[inset_2px_0_0_var(--danger)]';
    return '';
  }
  if (isPicked) return 'bg-accent/10 shadow-[inset_2px_0_0_var(--accent)]';
  return 'hover:bg-bg-subtle';
}

/** 채점 뒤 보기 한 줄의 상태 라벨. 색 없이도(스크린리더 포함) 정답/오답을 알 수 있게 한다. */
export function gradedStateLabel(isAnswer: boolean, isPicked: boolean, en: boolean): string | null {
  if (isAnswer) return en ? 'Correct answer' : '정답';
  if (isPicked) return en ? 'Your answer (wrong)' : '내 선택(오답)';
  return null;
}

/** 실전·연습 모드, 가입 전 맛보기, 오늘의 복습, 본문 퀴즈가 같이 쓰는 보기 목록. 단일=radiogroup, 복수=group(checkbox). */
export function ChoiceList({ choices, multi, picked, answer, onPick, labelledBy, lang }: ChoiceListProps) {
  const en = lang === 'en';
  const graded = answer !== undefined;
  const groupRef = useRef<HTMLDivElement>(null);
  // 단일 선택은 radiogroup 계약대로 Tab 정지점을 하나만 두고(선택된 보기, 없으면 첫 보기) 방향키로 포커스를 옮긴다.
  // 방향키는 포커스만 이동한다 — 선택(=퀴즈에서는 즉시 채점)은 Space/Enter/클릭으로 한다.
  const tabStop = multi ? null : (choices.find((c) => picked.has(c.label)) ?? choices[0])?.label;
  function onGroupKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (multi || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    const items = [...(groupRef.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (items.length === 0 || at < 0) return;
    e.preventDefault();
    items[(at + step + items.length) % items.length].focus();
  }
  return (
    <div ref={groupRef} role={multi ? 'group' : 'radiogroup'} aria-labelledby={labelledBy} onKeyDown={onGroupKeyDown} className="min-w-0 divide-y divide-border border-y border-border">
      {choices.map((c) => {
        const isPicked = picked.has(c.label);
        const isAnswer = graded && answer.toUpperCase().includes(c.label);
        const state = graded ? gradedStateLabel(isAnswer, isPicked, en) : null;
        return (
          <button key={c.label} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={isPicked}
            aria-disabled={graded || undefined} data-choice={c.label}
            tabIndex={multi || c.label === tabStop ? undefined : -1}
            onClick={() => { if (!graded) onPick(c.label); }}
            className={cn('flex min-h-14 w-full min-w-0 items-start gap-3 px-4 py-3.5 text-left transition-colors',
              graded ? 'cursor-default' : 'active:bg-bg-subtle',
              toneFor(graded, isAnswer, isPicked))}>
            <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-semibold transition-shadow',
              multi ? 'rounded-md' : 'rounded-full',
              isPicked && 'choice-pop',
              isPicked ? 'bg-accent text-accent-fg' : 'border border-border-strong text-fg-muted')}>{c.label}</span>
            <span className="min-w-0 flex-1 text-[17px] leading-[1.6] text-fg break-keep [overflow-wrap:anywhere]"><InlineMd text={c.text} /></span>
            {state && (
              <span className={cn('mt-0.5 flex shrink-0 items-center gap-1 text-xs font-medium', isAnswer ? 'text-success-text' : 'text-danger')}>
                {isAnswer ? <Check aria-hidden className="h-4 w-4" /> : <X aria-hidden className="h-4 w-4" />}
                <span className="sr-only">{state}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
