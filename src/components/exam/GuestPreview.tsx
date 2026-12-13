'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { InlineMd } from '@/components/InlineMd';
import { ChoiceList } from './ChoiceList';
import { track } from '@/lib/analytics';
import { signupHref } from '@/lib/auth/signupHref';
import type { Language } from '@/lib/i18n';
import { fmt, pick as pickStrings } from '@/lib/strings/dict';
import { tryStrings } from '@/lib/strings/try';
import { PracticeFeedback, type CheckResult } from './PracticeFeedback';
import { useExamKeys } from './useExamKeys';
import { SkeletonCard, SkeletonLine } from '@/components/ui/Skeleton';

interface PreviewQuestion {
  questionId: string;
  prompt: string;
  choices: { label: string; text: string }[];
  multi: boolean;
}

interface GuestPreviewProps {
  certSlug: string;
  certCode: string;
  /** 자격증 전체 모의고사 문항 수(가입 안내 문구용). */
  totalCount: number;
  lang: Language;
}

// 비로그인 맛보기: 5문제를 한 문제씩 풀고 바로 해설을 본다. 서버에 기록은 남지 않고,
// 끝나면 가입하면 무엇이 되는지(전체 모의고사·오답 노트)를 한 번만 보여 준다.
export function GuestPreview({ certSlug, certCode, totalCount, lang }: GuestPreviewProps) {
  const s = pickStrings(tryStrings, lang);
  const [questions, setQuestions] = useState<PreviewQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, CheckResult>>({});
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/exam/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certSlug, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(lang === 'ko' ? (data.message ?? s.loadError) : s.loadError);
        return;
      }
      setQuestions(data.questions as PreviewQuestion[]);
      setIdx(0);
      setPicked({});
      setChecked({});
      track('guest_exam_start', { cert: certSlug, lang });
    } catch {
      setError(s.networkError);
    } finally {
      setLoading(false);
    }
  }, [certSlug, lang, s]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load();
  }, [load]);

  const q = questions[idx];
  const fb = q ? checked[q.questionId] : undefined;
  const done = questions.length > 0 && idx >= questions.length;
  const correctCount = Object.values(checked).filter((c) => c.correct).length;

  function pick(label: string) {
    if (!q || fb) return;
    setPicked((prev) => {
      if (!q.multi) return { ...prev, [q.questionId]: label };
      const cur = new Set((prev[q.questionId] ?? '').split(',').filter(Boolean));
      if (cur.has(label)) cur.delete(label);
      else cur.add(label);
      const val = [...cur].sort().join(',');
      const next = { ...prev };
      if (val) next[q.questionId] = val;
      else delete next[q.questionId];
      return next;
    });
  }

  async function check() {
    if (!q || fb || checking || !picked[q.questionId]) return;
    setChecking(true);
    setError(null);
    try {
      const res = await fetch('/api/exam/preview/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.questionId, selected: picked[q.questionId], lang }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as CheckResult;
      setChecked((prev) => ({ ...prev, [q.questionId]: data }));
      // 문항별 진행 기록: 5문제 중 어디서 그만두는지 보려면 완료(done)만으로는 부족하다.
      track('guest_exam_answer', { cert: certSlug, index: idx + 1, total: questions.length, correct: data.correct, lang });
    } catch {
      setError(s.checkError);
    } finally {
      setChecking(false);
    }
  }

  function next() {
    if (idx === questions.length - 1) {
      track('guest_exam_done', { cert: certSlug, correct: correctCount, total: questions.length, lang });
    }
    setIdx((i) => i + 1);
  }

  // 단축키: 1~9 보기 선택, Enter 로 정답 확인/다음. 로딩·결과 화면에서는 꺼진다.
  useExamKeys(!loading && !!q && !done, {
    onDigit: (i) => {
      const choice = q?.choices[i];
      if (choice) pick(choice.label);
    },
    onEnter: () => {
      if (!q) return;
      if (!fb) void check();
      else next();
    },
  });

  // 5문항 카드와 비슷한 높이를 미리 잡아 두어 로드 뒤 레이아웃이 튀지 않게 한다.
  if (loading) {
    return (
      <div role="status" aria-busy="true" className="space-y-4">
        <span className="sr-only">{s.loading}</span>
        <SkeletonLine className="h-3 w-16" />
        <SkeletonCard className="h-72" />
      </div>
    );
  }
  if (error && questions.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-danger" role="alert">{error}</p>
        <button type="button" onClick={() => void load()} className="rounded-md border border-border px-3 py-2 text-sm text-fg-muted hover:text-fg">
          {s.retry}
        </button>
      </div>
    );
  }

  if (done) {
    const total = questions.length;
    return (
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-xl border border-border bg-bg-elevated p-6 text-center shadow-elevated">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />
          <p className="text-sm text-fg-muted">{fmt(s.resultTitle, { code: certCode })}</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-fg">
            {correctCount}<span className="text-xl font-normal text-fg-faint"> / {total}</span>
          </p>
        </div>
        <div className="space-y-3 rounded-lg border border-accent/40 bg-accent/5 p-4 text-sm">
          <p className="leading-relaxed text-fg">
            {fmt(s.signupBody, { code: certCode, total: totalCount })}
          </p>
          <Link
            href={signupHref(lang, `/exam?cert=${certSlug}`)}
            rel="nofollow"
            prefetch={false}
            data-signup-cta
            onClick={() => track('signup_prompt_click', { placement: 'try_result', lang, cert: certSlug })}
            className="inline-flex items-center rounded-md bg-accent px-4 py-2 font-medium text-accent-fg no-underline transition hover:opacity-90"
          >
            {s.signupCta}
          </Link>
        </div>
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <button type="button" onClick={() => void load()} className="text-sm text-fg-muted underline underline-offset-4 hover:text-fg">
          {error ? s.retry : s.more}
        </button>
      </div>
    );
  }

  if (!q) return null;
  const pickedSet = new Set((picked[q.questionId] ?? '').split(',').filter(Boolean));
  const isLast = idx === questions.length - 1;
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <p className="font-mono text-xs text-fg-faint">{idx + 1} / {questions.length}{q.multi ? s.multi : ''}</p>
        <div role="progressbar" aria-label={lang === 'en' ? 'Progress' : '진행'} aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={idx + 1}
          className="h-1 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full bg-accent transition-[width]" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
        </div>
      </div>
      <div key={q.questionId}
        className="question-in relative overflow-hidden rounded-xl border border-border bg-bg-elevated p-4 shadow-elevated sm:p-6">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />
        <p id="guest-q-prompt" className="mb-4 whitespace-pre-wrap text-[17px] font-medium leading-relaxed text-fg"><InlineMd text={q.prompt} /></p>
        <ChoiceList choices={q.choices} multi={q.multi} picked={pickedSet} answer={fb?.answer} onPick={pick} labelledBy="guest-q-prompt" lang={lang} />
        <PracticeFeedback result={fb} lang={lang} />
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <div className="sticky bottom-0 z-10 border-t border-border bg-bg/95 py-3 backdrop-blur [padding-bottom:max(0.75rem,env(safe-area-inset-bottom))]">
        {!fb ? (
          <button type="button" onClick={() => void check()} disabled={!picked[q.questionId] || checking}
            className="w-full rounded-lg border border-accent/60 bg-accent/10 px-3 py-2.5 text-sm font-medium text-fg shadow-sm transition enabled:hover:-translate-y-0.5 enabled:hover:bg-accent/15 enabled:hover:shadow-md disabled:border-border-strong disabled:bg-bg-subtle disabled:text-fg-muted">
            {checking ? s.checking : s.check}
          </button>
        ) : (
          <button type="button" onClick={next}
            className="w-full rounded-lg bg-gradient-to-r from-accent to-accent/80 px-4 py-2.5 text-sm font-semibold text-accent-fg shadow-md shadow-accent/20 transition hover:-translate-y-0.5 hover:shadow-lg">
            {isLast ? s.seeResult : s.next}
          </button>
        )}
      </div>
    </div>
  );
}
