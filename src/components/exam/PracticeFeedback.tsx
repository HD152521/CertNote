'use client';
import { useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { InlineMd } from '@/components/InlineMd';

export interface CheckResult {
  correct: boolean;
  answer: string;
  explanation: string;
}

// 연습 모드에서 "정답 확인" 뒤 보기 아래에 붙는 판정과 해설.
// 항상 렌더되는 aria-live 컨테이너 안에 결과를 채우고(스크린리더가 변화를 읽도록),
// 결과가 생기면 포커스를 해설로 옮긴다(확인 버튼이 사라져 포커스가 body 로 날아가는 것을 막는다).
export function PracticeFeedback({ result, lang }: { result?: CheckResult; lang: string }) {
  const en = lang === 'en';
  const boxRef = useRef<HTMLDivElement>(null);
  const hasResult = result !== undefined;
  useEffect(() => {
    if (hasResult) boxRef.current?.focus();
  }, [hasResult]);
  return (
    <div role="status" aria-live="polite">
      {result && (
        <div ref={boxRef} tabIndex={-1}
          className={cn('mt-3 rounded-md border p-3 outline-none', result.correct ? 'border-success/40 bg-success/5' : 'border-danger/40 bg-danger/5')}>
          <p className={cn('flex items-center gap-1.5 text-sm font-medium', result.correct ? 'text-success-text' : 'text-danger')}>
            {result.correct ? <Check aria-hidden className="h-4 w-4" /> : <X aria-hidden className="h-4 w-4" />}
            {result.correct ? (en ? 'Correct' : '정답') : (en ? `Wrong — answer ${result.answer}` : `오답 — 정답 ${result.answer}`)}
          </p>
          {result.explanation && (
            <p className="mt-1.5 text-xs leading-relaxed text-fg-muted whitespace-pre-wrap"><InlineMd text={result.explanation} /></p>
          )}
        </div>
      )}
    </div>
  );
}
