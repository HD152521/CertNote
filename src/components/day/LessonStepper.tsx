'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { readPosition } from '@/lib/readingPosition';

// 단계를 하나씩 보여준다. 서버 HTML 과 첫 렌더에서는 전부 보이고(검색·스크립트 없는 환경),
// 마운트한 뒤에만 현재 단계 밖을 숨긴다. 목차(#제목)를 누르면 그 제목이 든 단계로 옮긴다.
export function LessonStepper({ children }: { children: ReactNode }) {
  const panels = Children.toArray(children);
  const total = panels.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const paged = mounted && !showAll;

  useEffect(() => {
    const jumpToHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      const panel = target?.closest('[data-step]');
      if (!panel || !rootRef.current?.contains(panel)) return;
      setStep(Number(panel.getAttribute('data-step')));
      setTimeout(() => target?.scrollIntoView());
    };
    const timer = setTimeout(() => {
      setMounted(true);
      // 주소에 #제목이 없으면 지난번에 읽던 제목이 든 단계에서 연다.
      const saved = window.location.hash ? undefined : readPosition(window.location.pathname)?.headingId;
      const panel = saved ? document.getElementById(saved)?.closest('[data-step]') : null;
      if (panel && rootRef.current?.contains(panel)) setStep(Number(panel.getAttribute('data-step')));
      jumpToHash();
    });
    window.addEventListener('hashchange', jumpToHash);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', jumpToHash);
    };
  }, []);

  function go(next: number) {
    setStep(next);
    setTimeout(() => rootRef.current?.scrollIntoView({ block: 'start' }));
  }

  return (
    <div ref={rootRef} className="lesson-steps">
      {mounted && (
        <div className="lesson-progress">
          <span aria-live="polite">{showAll ? `전체 ${total}단계` : `${step + 1} / ${total}`}</span>
          <button type="button" onClick={() => setShowAll((v) => !v)}>
            {showAll ? '하나씩 보기' : '전체 펼치기'}
          </button>
          {!showAll && <progress max={total} value={step + 1} aria-label="강의 진행" />}
        </div>
      )}
      {panels.map((panel, i) => (
        <section key={i} data-step={i} hidden={paged && i !== step}>
          {panel}
        </section>
      ))}
      {paged && (
        <div className="lesson-nav">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>
            이전
          </button>
          {step < total - 1 && (
            <button type="button" className="is-primary" onClick={() => go(step + 1)}>
              다음
            </button>
          )}
        </div>
      )}
    </div>
  );
}
