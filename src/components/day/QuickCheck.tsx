'use client';

import { useState } from 'react';
import type { QuickCheckData } from '@/lib/lessonSteps';
import { cn } from '@/lib/cn';

// 개념 바로 아래의 한 문제. 풀이 기록을 남기지 않는다(기록은 강의 끝 연습 문제만).
export function QuickCheck({ check }: { check: QuickCheckData }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked !== null && check.choices[picked].correct;

  return (
    <div className="lesson-check">
      <p className="lesson-check-q">{check.question}</p>
      {check.choices.map((choice, i) => (
        <button
          key={`${i}-${choice.text}`}
          type="button"
          aria-pressed={picked === i}
          onClick={() => setPicked(i)}
          className={cn(picked === i && (choice.correct ? 'is-right' : 'is-wrong'))}
        >
          {choice.text}
        </button>
      ))}
      <p className={cn('lesson-check-why', correct ? 'text-success-text' : 'text-danger')} aria-live="polite">
        {picked !== null && (correct ? `맞습니다. ${check.why}` : '다시 골라 보세요.')}
      </p>
    </div>
  );
}
