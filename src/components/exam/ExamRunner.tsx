'use client';
import { DEFAULT_CATEGORY } from '@/lib/category';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronLeft, Flag, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Select } from '@/components/ui/Select';
import { useLanguage } from '@/lib/i18n-client';
import { QuestionReport } from '@/components/userInput/QuestionReport';
import { InlineMd } from '@/components/InlineMd';
import { domainKey } from '@/lib/exam/domainKey';
import { ExamDomainScores, type DomainScore } from './ExamDomainScores';
import { ChoiceList } from './ChoiceList';
import { ExamModePicker } from './ExamModePicker';
import { ExamProgressBar } from './ExamProgressBar';
import { PracticeFeedback, type CheckResult } from './PracticeFeedback';
import { useExamKeys } from './useExamKeys';
import { useDeadlineTimer } from './useDeadlineTimer';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { QuizShellLink } from '@/components/shell-lab/QuizShellLink';
import { certLabel } from '@/lib/certLabel';

interface CertOption { slug: string; code: string; name: string; domains: string[]; domainCounts?: Record<string, number>; domainLabelsEn?: Record<string, string> }

interface ExamQuestion {
  questionId: string;
  number: number;
  prompt: string;
  choices: { label: string; text: string }[];
  slug: string;
  domain: string;
  domainLabel?: string;
  multi: boolean;
}

interface ExamResultItem extends ExamQuestion {
  selected: string | null;
  correct: boolean;
  answer: string;
  explanation: string;
}

interface ExamResult {
  total: number;
  answered: number;
  correct: number;
  score: number;
  passed: boolean;
  passMark: number;
  items: ExamResultItem[];
  domains: DomainScore[];
}

type Phase = 'setup' | 'running' | 'result';
// exam: 끝나고 한 번에 채점(제한 시간 사용 가능). practice: 문제마다 바로 정답·해설.
type Mode = 'exam' | 'practice';
interface StartOptions { certSlug: string; domains: string[]; mode: Mode }

const COUNT_OPTIONS = [10, 20, 40];

// 서버 오류 메시지는 한국어다. 영어 모드에서는 코드로 영어 문구를 고른다.
const START_ERRORS_EN: Record<string, string> = {
  unauthorized: 'Please log in to take a mock exam.',
  plan_required: 'Mock exams are available on the Pro plan.',
  no_questions: 'No questions match this selection.',
  rate_limited: 'Too many requests. Please try again in a moment.',
};

export function startErrorMessage(lang: string, data: { error?: string; message?: string }): string {
  if (lang === 'en') return (data.error && START_ERRORS_EN[data.error]) || 'Failed to start exam.';
  return data.message ?? '시험을 시작하지 못했습니다.';
}

export function ExamRunner({ certs, initialCert = '' }: { certs: CertOption[]; initialCert?: string }) {
  const lang = useLanguage();
  const [phase, setPhase] = useState<Phase>('setup');

  // setup
  const [certSlug, setCertSlug] = useState(initialCert);
  const [count, setCount] = useState(20);
  const [useTimer, setUseTimer] = useState(true);
  const [minutes, setMinutes] = useState(20);
  const [mode, setMode] = useState<Mode>('exam');
  const [selDomains, setSelDomains] = useState<string[]>([]); // 빈 배열 = 전체 도메인
  const [runMode, setRunMode] = useState<Mode>('exam'); // 진행 중인 세트의 모드
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // running
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [idx, setIdx] = useState(0);
  const { timeLeft, start: startTimer, stop: stopTimer } = useDeadlineTimer();
  const [confirmLeft, setConfirmLeft] = useState<number | null>(null); // 미응답 제출 확인 대화상자
  const [submitting, setSubmitting] = useState(false);
  const [checked, setChecked] = useState<Record<string, CheckResult>>({});
  const [checking, setChecking] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // result
  const [result, setResult] = useState<ExamResult | null>(null);
  const [filterWrong, setFilterWrong] = useState(false);

  const answeredCount = Object.keys(answers).length;

  const submit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds: questions.map((q) => q.questionId), answers, lang }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as ExamResult;
      setResult(data);
      setConfirmLeft(null);
      stopTimer();
      setPhase('result');
    } catch {
      setError(lang === 'en' ? 'Grading failed. Please try again.' : '채점에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  }, [submitting, questions, answers, lang, stopTimer]);

  // 최신 submit을 타이머 콜백에서 참조(스테일 클로저 방지).
  // 렌더 중에 ref 를 쓰지 않고 커밋 뒤에 맞춘다 — 아래 타이머 effect 보다 먼저 선언돼 있어 같은 커밋에서 먼저 실행된다.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  // 시간 만료 시 자동 제출. 실패하면 timeLeft 가 0 에 머물러 이 effect 가 다시 돌지 않으므로
  // 풀이 화면의 오류 영역에 "다시 제출" 버튼을 둔다(아래 expired).
  useEffect(() => {
    if (phase === 'running' && timeLeft === 0) submitRef.current();
  }, [phase, timeLeft]);

  // 문항이 길면(SAP 등 600~900자) "다음"을 눌렀을 때 새 문항이 화면 중간부터 보이던 문제 — 카드 상단이
  // 뷰포트 위로 벗어났을 때만 그 위치로 맞춘다. jsdom 은 scrollIntoView 가 없어 옵셔널 체이닝으로 막는다.
  useEffect(() => {
    if (phase !== 'running') return;
    const el = cardRef.current;
    if (!el || el.getBoundingClientRect().top >= 0) return;
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView?.({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [phase, idx]);

  // 제출 직후 결과 화면은 마지막 문항의 스크롤 위치에서 렌더되므로 점수 카드로 끌어올리고 포커스를 옮긴다.
  useEffect(() => {
    if (phase !== 'result') return;
    const el = resultRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView?.({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [phase]);

  async function start(opts: StartOptions = { certSlug, domains: selDomains, mode }) {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch('/api/exam/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certSlug: opts.certSlug || undefined, count, domains: opts.domains, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(startErrorMessage(lang, data));
        return;
      }
      setQuestions(data.questions as ExamQuestion[]);
      setAnswers({});
      setMarked(new Set());
      setIdx(0);
      setResult(null);
      setFilterWrong(false);
      setChecked({});
      setConfirmLeft(null);
      setRunMode(opts.mode);
      startTimer(opts.mode === 'exam' && useTimer ? Math.max(1, minutes) * 60 : null);
      setPaletteOpen(false);
      setPhase('running');
    } catch {
      setError(lang === 'en' ? 'Network error occurred.' : '네트워크 오류가 발생했습니다.');
    } finally {
      setStarting(false);
    }
  }

  // 연습 모드: 고른 답을 서버에서 확인하고 해설을 붙인다. 확인한 문제는 답을 바꿀 수 없다.
  async function check(q: ExamQuestion) {
    const selected = answers[q.questionId];
    if (!selected || checked[q.questionId] || checking) return;
    setChecking(true);
    setError(null);
    try {
      const res = await fetch('/api/exam/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.questionId, selected, lang }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as CheckResult;
      setChecked((prev) => ({ ...prev, [q.questionId]: data }));
    } catch {
      setError(lang === 'en' ? 'Could not check the answer. Please try again.' : '정답을 확인하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setChecking(false);
    }
  }

  // 결과 화면 "약한 도메인만 연습하기" — 같은 문항 수로, 연습 모드로 바로 시작.
  function retryWeak(weak: DomainScore[]) {
    const domains = certSlug ? weak.map((d) => d.domain) : weak.map((d) => domainKey(d.slug, d.domain));
    setMode('practice');
    // 자격증을 고른 경우에만 칩으로 보이므로 그때만 남긴다. 전체 범위의 slug::도메인 키는 이번 세트에만 쓴다.
    setSelDomains(certSlug ? domains : []);
    start({ certSlug, domains, mode: 'practice' });
  }

  function toggleDomain(d: string) {
    setSelDomains((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  function pick(q: ExamQuestion, label: string) {
    if (checked[q.questionId]) return;
    setAnswers((prev) => {
      if (!q.multi) return { ...prev, [q.questionId]: label };
      // 복수 응답: 토글 후 정규화("B,D"). 모두 해제하면 키 제거(미응답).
      const cur = new Set((prev[q.questionId] ?? '').split(',').filter(Boolean));
      if (cur.has(label)) cur.delete(label); else cur.add(label);
      const val = [...cur].sort().join(',');
      const next = { ...prev };
      if (val) next[q.questionId] = val; else delete next[q.questionId];
      return next;
    });
  }
  function toggleMark(qid: string) {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(qid)) next.delete(qid); else next.add(qid);
      return next;
    });
  }
  function reset() {
    setPhase('setup');
    setQuestions([]);
    setAnswers({});
    setMarked(new Set());
    setResult(null);
    setChecked({});
    setError(null);
    setConfirmLeft(null);
  }
  function trySubmit() {
    const left = questions.length - answeredCount;
    if (left > 0) {
      setConfirmLeft(left);
      return;
    }
    submit();
  }

  // 단축키: 1~9 보기 선택, Enter 로 정답 확인(연습·답 선택 후) 또는 다음 문항. 입력창 포커스 중에는 꺼진다.
  useExamKeys(phase === 'running' && questions.length > 0 && confirmLeft === null, {
    onDigit: (i) => {
      const q = questions[idx];
      const choice = q?.choices[i];
      if (q && choice) pick(q, choice.label);
    },
    onEnter: () => {
      const q = questions[idx];
      if (!q) return;
      if (runMode === 'practice' && !checked[q.questionId]) {
        if (answers[q.questionId]) void check(q);
        return;
      }
      setIdx((i) => Math.min(questions.length - 1, i + 1));
    },
  });

  const certOption = certs.find((c) => c.slug === certSlug);
  const domainOptions = certOption?.domains ?? [];
  const domainText = (d: string): string => (lang === 'en' ? certOption?.domainLabelsEn?.[d] ?? d : d);
  // 시작 버튼 위 조건 요약: 자격증 · 모드 · 문항 수 · (실전 + 시간 제한일 때만) 시간
  // 고른 범위에 문항이 count 보다 적으면 실제 출제 수는 그만큼 줄어든다(서버 buildExam 과 같은 기준).
  const poolSize = certOption?.domainCounts
    ? (selDomains.length > 0 ? selDomains : domainOptions).reduce((n, d) => n + (certOption.domainCounts?.[d] ?? 0), 0)
    : null;
  const shownCount = poolSize === null ? count : Math.min(count, poolSize);
  const summary = [
    certOption?.code ?? (lang === 'en' ? 'All certifications' : '전체 자격증'),
    mode === 'exam' ? (lang === 'en' ? 'Exam' : '실전') : (lang === 'en' ? 'Practice' : '연습'),
    lang === 'en' ? `${shownCount} questions` : `${shownCount}문항`,
    ...(mode === 'exam' && useTimer ? [lang === 'en' ? `${minutes} min` : `${minutes}분`] : []),
  ].join(' · ');

  if (phase === 'setup') {
    return (
      <div className="space-y-5 pb-4">
        <div className="space-y-3 rounded-xl border border-border bg-bg-elevated p-4 shadow-elevated sm:p-5">
          <div>
            <p className="truncate font-mono text-2xl font-semibold tracking-tight text-fg">
              {certOption?.code ?? (lang === 'en' ? 'All Certifications' : '전체 자격증')}
            </p>
            {certOption && <p className="truncate text-xs text-fg-muted">{certOption.name}</p>}
          </div>
          <Select value={certSlug} onChange={(v) => { setCertSlug(v); setSelDomains([]); }}
            options={[{ value: '', label: lang === 'en' ? 'All Certifications' : '전체 자격증' }, ...certs.map((c) => ({ value: c.slug, label: `${c.code} — ${c.name}` }))]}
            ariaLabel={lang === 'en' ? 'Certification' : '자격증'} />

          {domainOptions.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <label className="block text-xs text-fg-muted">
                {lang === 'en' ? 'Domains' : '도메인'} <span className="text-faint-text">{lang === 'en' ? '(none selected = all)' : '(안 고르면 전체)'}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {domainOptions.map((d) => (
                  <button key={d} type="button" onClick={() => toggleDomain(d)} aria-pressed={selDomains.includes(d)}
                    className={cn('rounded-md border px-3 py-1.5 text-sm transition',
                      selDomains.includes(d) ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
                    {domainText(d)}
                    {certOption?.domainCounts?.[d] !== undefined && <span className="text-fg-muted"> · {certOption.domainCounts[d]}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <ExamModePicker mode={mode} onChange={setMode} lang={lang} />

        <div className="space-y-3 rounded-lg bg-bg-subtle p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-fg-muted">{lang === 'en' ? 'Number of Questions' : '문항 수'}</span>
            <div className="inline-flex gap-1 rounded-lg bg-bg p-1">
              {COUNT_OPTIONS.map((n) => (
                <button key={n} type="button" onClick={() => setCount(n)} aria-pressed={count === n}
                  className={cn('rounded-md px-3 py-1 text-sm font-medium transition',
                    count === n ? 'bg-bg-elevated text-fg shadow-elevated' : 'text-fg-muted hover:text-fg')}>
                  {n}{lang === 'en' ? 'Q' : '문항'}
                </button>
              ))}
            </div>
          </div>

          {mode === 'exam' && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <label className="flex items-center gap-2 text-sm text-fg">
                <input type="checkbox" checked={useTimer} onChange={(e) => setUseTimer(e.target.checked)} className="accent-accent" />
                {lang === 'en' ? 'Use Time Limit' : '제한 시간 사용'}
              </label>
              {useTimer && (
                <div className="flex items-center gap-2 text-sm text-fg-muted">
                  <input type="number" min={1} max={180} value={minutes}
                    aria-label={lang === 'en' ? 'Time limit (minutes)' : '제한 시간(분)'}
                    onChange={(e) => setMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                    className="w-16 rounded-md border border-border bg-bg px-2 py-1 text-sm outline-none focus:border-border-strong focus-visible:ring-2 focus-visible:ring-accent" />
                  {lang === 'en' ? 'min' : '분'}
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-xs text-fg-muted">
          {mode === 'practice'
            ? (lang === 'en'
              ? 'Pick an answer and press Check to see the explanation. Results are recorded when you finish, and wrong answers go to your review queue.'
              : '답을 고르고 "정답 확인"을 누르면 바로 해설이 나옵니다. 마지막에 결과를 보면 기록되고, 틀린 문제는 복습 큐에 쌓입니다.')
            : (lang === 'en'
              ? `Answers won't be shown until you submit. After submission, all questions are graded at once, and wrong answers are added to your review queue.`
              : '제출 전까지 정답은 표시되지 않습니다. 제출 후 일괄 채점되고, 틀린 문제는 복습 큐에 쌓입니다.')}
        </p>

        <div className="sticky bottom-0 z-10 space-y-2 border-t border-border bg-bg/95 py-3 backdrop-blur sm:static sm:border-0 sm:bg-transparent sm:py-0">
          {error && <p className="text-sm text-danger" role="alert">{error}</p>}
          <p className="text-sm font-medium text-fg tabular-nums" data-testid="exam-summary">{summary}</p>
          <button type="button" onClick={() => start()} disabled={starting}
            className="w-full rounded-xl bg-accent py-3.5 text-base font-semibold text-accent-fg shadow-elevated transition hover:opacity-90 disabled:opacity-50">
            {starting ? (lang === 'en' ? 'Preparing…' : '준비 중…') : (lang === 'en' ? 'Start Exam' : '시험 시작')}
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'running') {
    const q = questions[idx];
    const pickedSet = new Set((answers[q.questionId] ?? '').split(',').filter(Boolean));
    const fb = checked[q.questionId];
    const isLast = idx === questions.length - 1;
    return (
      // 이전/다음 줄이 문항 길이와 상관없이 같은 자리(화면 아래)에 오도록 본문을 최소 한 화면 높이로 깔고
      // 버튼 묶음을 mt-auto + sticky 로 아래에 붙인다 — 위치가 문항마다 바뀌면 연타가 빈 곳에 들어간다.
      <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-4">
        <ExamProgressBar
          questionIds={questions.map((qq) => qq.questionId)}
          answers={answers}
          marked={marked}
          idx={idx}
          timeLeft={timeLeft}
          open={paletteOpen}
          onToggle={() => setPaletteOpen((o) => !o)}
          onJump={(i) => { setIdx(i); setPaletteOpen(false); }}
          onSubmitEarly={trySubmit}
          submitting={submitting}
          isLast={isLast}
          lang={lang}
        />

        <div ref={cardRef} key={q.questionId}
          className="question-in relative scroll-mt-32 overflow-hidden rounded-xl border border-border bg-bg-elevated p-4 shadow-[0_1px_0_rgb(255_255_255_/_0.04)_inset,0_24px_48px_-16px_rgb(0_0_0_/_0.55)] sm:p-6">
          <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />
          <div className="mb-4 flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {certLabel(q.slug)} · {q.domainLabel ?? q.domain}
            </span>
            <button type="button" onClick={() => toggleMark(q.questionId)} aria-pressed={marked.has(q.questionId)}
              className={cn('flex min-h-11 items-center gap-1 rounded-full border px-3 text-xs font-medium transition',
                marked.has(q.questionId) ? 'border-warning/40 bg-warning/10 text-warning-text' : 'border-border text-faint-text hover:border-border-strong hover:text-fg')}>
              <Flag className="h-3 w-3" /> {marked.has(q.questionId) ? (lang === 'en' ? 'Flagged' : '마킹됨') : (lang === 'en' ? 'Review Later' : '나중에')}
            </button>
          </div>
          <p id="exam-q-prompt" className="mb-2 text-[17px] font-medium leading-relaxed text-fg whitespace-pre-wrap"><InlineMd text={q.prompt} /></p>
          {q.multi && <p className="mb-3 text-xs text-accent">{lang === 'en' ? 'Multiple answers — select all that apply.' : '복수 응답 — 해당하는 보기를 모두 선택하세요.'}</p>}
          <ChoiceList choices={q.choices} multi={q.multi} picked={pickedSet} answer={fb?.answer} onPick={(label) => pick(q, label)} labelledBy="exam-q-prompt" lang={lang} />
          {runMode === 'practice' && !fb && (
            <button type="button" onClick={() => check(q)} disabled={!answers[q.questionId] || checking}
              className="mt-3 min-h-11 w-full rounded-lg border border-accent/60 bg-accent/10 px-3 py-2 text-sm font-medium text-fg shadow-sm transition enabled:hover:-translate-y-0.5 enabled:hover:bg-accent/15 enabled:hover:shadow-md disabled:border-border-strong disabled:bg-bg-subtle disabled:text-fg-muted">
              {checking ? (lang === 'en' ? 'Checking…' : '확인 중…') : (lang === 'en' ? 'Check Answer' : '정답 확인')}
            </button>
          )}
          {runMode === 'practice' && <PracticeFeedback result={fb} lang={lang} />}
          {fb && lang !== 'en' && (
            <QuizShellLink
              key={q.questionId}
              question={{ slug: q.slug, prompt: q.prompt, choices: q.choices, answer: fb.answer, explanation: fb.explanation }}
              wrong={!fb.correct}
            />
          )}
        </div>

        {error && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-danger" role="alert">{error}</p>
            {timeLeft === 0 && (
              <button type="button" onClick={() => void submit()} disabled={submitting}
                className="rounded-md border border-danger/50 px-3 py-1.5 text-sm font-medium text-danger transition hover:bg-danger/10 disabled:opacity-50">
                {lang === 'en' ? 'Submit again' : '다시 제출'}
              </button>
            )}
          </div>
        )}

        <div className="sticky bottom-0 z-10 mt-auto flex items-center gap-2 border-t border-border bg-bg/95 py-3 backdrop-blur [padding-bottom:max(0.75rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}
            aria-label={lang === 'en' ? 'Previous question' : '이전 문제'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-bg-elevated text-fg-muted shadow-sm transition enabled:hover:-translate-y-0.5 enabled:hover:text-fg enabled:hover:shadow-md disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" />
          </button>
          {!isLast ? (
            <button type="button" onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="min-h-11 flex-1 rounded-lg border border-border bg-bg-elevated px-3 py-2.5 text-sm font-medium text-fg-muted shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:text-fg hover:shadow-md">
              {lang === 'en' ? 'Next →' : '다음 →'}
            </button>
          ) : (
            <button type="button" onClick={trySubmit} disabled={submitting}
              className="min-h-11 flex-1 rounded-lg bg-gradient-to-r from-accent to-accent/80 px-4 py-2.5 text-sm font-semibold text-accent-fg shadow-md shadow-accent/20 transition enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg disabled:opacity-50">
              {submitting ? (lang === 'en' ? 'Grading…' : '채점 중…') : (lang === 'en' ? 'Submit & Grade' : '제출하고 채점')}
            </button>
          )}
        </div>

        <ConfirmDialog
          open={phase === 'running' && confirmLeft !== null}
          title={lang === 'en' ? 'Submit with unanswered questions?' : '미응답 문항이 있어요'}
          message={lang === 'en' ? `${confirmLeft} questions not answered yet. Submit anyway?` : `아직 ${confirmLeft}문항 안 풀었어요. 제출할까요?`}
          confirmLabel={lang === 'en' ? 'Submit' : '제출'}
          cancelLabel={lang === 'en' ? 'Keep working' : '계속 풀기'}
          onConfirm={() => { setConfirmLeft(null); void submit(); }}
          onCancel={() => setConfirmLeft(null)}
        />
      </div>
    );
  }

  // result
  const r = result!;
  const shown = filterWrong ? r.items.filter((it) => !it.correct) : r.items;
  const wrongCount = r.items.filter((it) => !it.correct).length;
  return (
    <div className="space-y-6">
      <div ref={resultRef} tabIndex={-1} aria-live="polite" className={cn('scroll-mt-32 rounded-xl border p-6 text-center outline-none', r.passed ? 'border-success/40 bg-success/5' : 'border-danger/40 bg-danger/5')}>
        <p className="text-sm text-fg-muted">{lang === 'en' ? 'Score' : '점수'}</p>
        <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight text-fg">{r.score}<span className="text-2xl font-normal text-faint-text">%</span></p>
        <p className={cn('mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium', r.passed ? 'bg-success/15 text-success-text' : 'bg-danger/15 text-danger')}>
          {r.passed ? (lang === 'en' ? 'Passed' : '합격') : (lang === 'en' ? 'Failed' : '불합격')} · {lang === 'en' ? 'Passing score' : '합격선'} {r.passMark}%
        </p>
        <p className="mt-3 text-xs text-faint-text tabular-nums">
          {lang === 'en'
            ? `Correct ${r.correct} / ${r.total} · Answered ${r.answered} · Unanswered ${r.total - r.answered}`
            : `정답 ${r.correct} / ${r.total} · 응답 ${r.answered} · 미응답 ${r.total - r.answered}`}
        </p>
      </div>

      {wrongCount > 0 && (
        <p className="text-xs text-fg-muted">
          {lang === 'en'
            ? 'Wrong answers have been automatically added to your review queue.'
            : '틀린 문제는 오답노트(복습 큐)에 자동으로 추가됐어요.'}
        </p>
      )}

      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <ExamDomainScores rows={r.domains ?? []} passMark={r.passMark} multiCert={!certSlug} lang={lang} onRetryWeak={retryWeak} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setFilterWrong(false)}
            className={cn('min-h-11 rounded-md border px-3 py-1.5 text-xs transition', !filterWrong ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
            {lang === 'en' ? 'All' : '전체'} {r.total}
          </button>
          <button type="button" onClick={() => setFilterWrong(true)}
            className={cn('min-h-11 rounded-md border px-3 py-1.5 text-xs transition', filterWrong ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
            {lang === 'en' ? 'Wrong' : '틀린 것'} {wrongCount}
          </button>
        </div>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center rounded-md bg-accent px-3 py-1.5 font-medium text-accent-fg hover:opacity-90">
            {lang === 'en' ? 'Retake Exam' : '다시 풀기'}
          </button>
          <Link href="/notebook" className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-1.5 text-fg-muted hover:text-fg">
            {lang === 'en' ? 'Notebook' : '오답노트'}
          </Link>
          <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-1.5 text-fg-muted hover:text-fg">
            {lang === 'en' ? 'Dashboard' : '대시보드'}
          </Link>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="rounded-lg border border-border bg-bg-elevated p-6 text-center text-sm text-fg-muted" role="status">
          {lang === 'en' ? 'No wrong answers — nice work!' : '틀린 문제가 없어요.'}
        </p>
      )}
      <ul className="space-y-3">
        {shown.map((it, i) => {
          const correctSet = new Set(it.answer.toUpperCase().replace(/[^A-E]/g, '').split(''));
          const selectedSet = new Set((it.selected ?? '').split(',').map((x) => x.trim()).filter(Boolean));
          return (
            <li key={`${it.questionId}-${i}`} className="rounded-lg border border-border bg-bg-elevated p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Link href={lang === 'en' ? `/en/${it.slug}` : `/${DEFAULT_CATEGORY}/${it.slug}`} className="font-mono text-[11px] uppercase tracking-wider text-faint-text hover:text-fg">{certLabel(it.slug)} · {it.domainLabel ?? it.domain}</Link>
                <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-xs', it.correct ? 'bg-success/15 text-success-text' : 'bg-danger/15 text-danger')}>{it.correct ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}</span>
              </div>
              <p className="mb-3 font-medium leading-relaxed text-fg whitespace-pre-wrap"><InlineMd text={it.prompt} /></p>
              <ul className="space-y-1.5">
                {it.choices.map((c) => {
                  const isAnswer = correctSet.has(c.label);
                  const isPicked = selectedSet.has(c.label);
                  return (
                    <li key={c.label} className={cn('flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-sm',
                      isAnswer ? 'border-success/40 bg-success/5 text-fg' : isPicked ? 'border-danger/40 bg-danger/5 text-fg' : 'border-border text-fg-muted')}>
                      <span className="mt-0.5 font-mono text-[10px] text-faint-text">{c.label}</span>
                      <span className="flex-1 leading-relaxed"><InlineMd text={c.text} /></span>
                      {isAnswer && <span className="text-[10px] text-success-text">{lang === 'en' ? 'Correct' : '정답'}</span>}
                      {isPicked && !isAnswer && <span className="text-[10px] text-danger">{lang === 'en' ? 'Your Answer' : '내 선택'}</span>}
                    </li>
                  );
                })}
              </ul>
              {it.selected === null && <p className="mt-2 text-xs text-danger">{lang === 'en' ? 'Unanswered' : '미응답'}</p>}
              {it.explanation && <p className="mt-2 text-xs text-fg-muted whitespace-pre-wrap leading-relaxed">💡 <InlineMd text={it.explanation} /></p>}
              <QuestionReport questionId={it.questionId} lang={lang} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
