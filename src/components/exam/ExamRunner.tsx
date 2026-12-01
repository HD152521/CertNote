'use client';
import { DEFAULT_CATEGORY } from '@/lib/category';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, X, Flag, Clock } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Select } from '@/components/ui/Select';
import { useLanguage } from '@/lib/i18n-client';
import { QuestionReport } from '@/components/userInput/QuestionReport';
import { InlineMd } from '@/components/InlineMd';
import { domainKey } from '@/lib/exam/domainKey';
import { ExamDomainScores, type DomainScore } from './ExamDomainScores';
import { PracticeFeedback, type CheckResult } from './PracticeFeedback';
import { QuizShellLink } from '@/components/shell-lab/QuizShellLink';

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

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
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
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checked, setChecked] = useState<Record<string, CheckResult>>({});
  const [checking, setChecking] = useState(false);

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
      setTimeLeft(null);
      setPhase('result');
    } catch {
      setError(lang === 'en' ? 'Grading failed. Please try again.' : '채점에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  }, [submitting, questions, answers, lang]);

  // 최신 submit을 타이머 콜백에서 참조(스테일 클로저 방지).
  // 렌더 중에 ref 를 쓰지 않고 커밋 뒤에 맞춘다 — 아래 타이머 effect 보다 먼저 선언돼 있어 같은 커밋에서 먼저 실행된다.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  // 카운트다운 타이머. 0이 되면 자동 제출.
  useEffect(() => {
    if (phase !== 'running' || timeLeft === null) return;
    if (timeLeft <= 0) {
      submitRef.current();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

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
      setRunMode(opts.mode);
      setTimeLeft(opts.mode === 'exam' && useTimer ? Math.max(1, minutes) * 60 : null);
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
  }
  function trySubmit() {
    const left = questions.length - answeredCount;
    if (left > 0 && !confirm(lang === 'en' ? `${left} questions not answered yet. Submit anyway?` : `아직 ${left}문항 안 풀었어요. 제출할까요?`)) return;
    submit();
  }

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
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="block text-sm text-fg-muted">{lang === 'en' ? 'Certification' : '자격증 범위'}</label>
          <Select value={certSlug} onChange={(v) => { setCertSlug(v); setSelDomains([]); }}
            options={[{ value: '', label: lang === 'en' ? 'All Certifications' : '전체 자격증' }, ...certs.map((c) => ({ value: c.slug, label: `${c.code} — ${c.name}` }))]}
            ariaLabel={lang === 'en' ? 'Certification' : '자격증'} />
        </div>

        {domainOptions.length > 0 && (
          <div className="space-y-2">
            <label className="block text-sm text-fg-muted">
              {lang === 'en' ? 'Domains' : '도메인'} <span className="text-xs text-fg-muted">{lang === 'en' ? '(none selected = all)' : '(안 고르면 전체)'}</span>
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

        <div className="space-y-2">
          <label className="block text-sm text-fg-muted">{lang === 'en' ? 'Mode' : '모드'}</label>
          <div className="flex gap-2">
            {(['exam', 'practice'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
                className={cn('flex-1 rounded-md border px-3 py-2 text-left text-sm transition',
                  mode === m ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
                <span className="block font-medium">{m === 'exam' ? (lang === 'en' ? 'Exam' : '실전') : (lang === 'en' ? 'Practice' : '연습')}</span>
                <span className="block text-xs text-fg-muted">
                  {m === 'exam'
                    ? (lang === 'en' ? 'Graded at the end' : '끝나고 한 번에 채점')
                    : (lang === 'en' ? 'Answer after each question' : '문제마다 바로 해설')}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-fg-muted">{lang === 'en' ? 'Number of Questions' : '문항 수'}</label>
          <div className="flex gap-2">
            {COUNT_OPTIONS.map((n) => (
              <button key={n} type="button" onClick={() => setCount(n)}
                className={cn('flex-1 rounded-md border px-3 py-2 text-sm transition',
                  count === n ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
                {n}{lang === 'en' ? 'Q' : '문항'}
              </button>
            ))}
          </div>
        </div>

        {mode === 'exam' && <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm text-fg">
            <input type="checkbox" checked={useTimer} onChange={(e) => setUseTimer(e.target.checked)} />
            {lang === 'en' ? 'Use Time Limit' : '제한 시간 사용'}
          </label>
          {useTimer && (
            <div className="flex items-center gap-2 text-sm text-fg-muted">
              <input type="number" min={1} max={180} value={minutes}
                onChange={(e) => setMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                className="w-20 rounded-md border border-border bg-transparent px-2 py-1.5 text-sm outline-none focus:border-border-strong" />
              {lang === 'en' ? 'min' : '분'}
            </div>
          )}
        </div>}

        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <p className="text-sm font-medium text-fg tabular-nums" data-testid="exam-summary">{summary}</p>
        <button type="button" onClick={() => start()} disabled={starting}
          className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50">
          {starting ? (lang === 'en' ? 'Preparing…' : '준비 중…') : (lang === 'en' ? 'Start Exam' : '시험 시작')}
        </button>
        <p className="text-xs text-fg-muted">
          {mode === 'practice'
            ? (lang === 'en'
              ? 'Pick an answer and press Check to see the explanation. Results are recorded when you finish, and wrong answers go to your review queue.'
              : '답을 고르고 "정답 확인"을 누르면 바로 해설이 나옵니다. 마지막에 결과를 보면 기록되고, 틀린 문제는 복습 큐에 쌓입니다.')
            : (lang === 'en'
              ? `Answers won't be shown until you submit. After submission, all questions are graded at once, and wrong answers are added to your review queue.`
              : '제출 전까지 정답은 표시되지 않습니다. 제출 후 일괄 채점되고, 틀린 문제는 복습 큐에 쌓입니다.')}
        </p>
      </div>
    );
  }

  if (phase === 'running') {
    const q = questions[idx];
    const pickedSet = new Set((answers[q.questionId] ?? '').split(',').filter(Boolean));
    const fb = checked[q.questionId];
    const isLow = timeLeft !== null && timeLeft <= 60;
    return (
      // 이전/다음 줄이 문항 길이와 상관없이 같은 자리(화면 아래)에 오도록 본문을 최소 한 화면 높이로 깔고
      // 버튼 묶음을 mt-auto + sticky 로 아래에 붙인다 — 위치가 문항마다 바뀌면 연타가 빈 곳에 들어간다.
      <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-fg-muted tabular-nums">
            {idx + 1} / {questions.length} · {lang === 'en' ? 'Answered' : '답함'} {answeredCount}
          </span>
          {timeLeft !== null && (
            <span className={cn('flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm font-mono tabular-nums',
              isLow ? 'border-danger/50 bg-danger/10 text-danger' : 'border-border text-fg-muted')}>
              <Clock className="h-3.5 w-3.5" /> {fmtTime(timeLeft)}
            </span>
          )}
        </div>

        {/* 문항 팔레트 */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((qq, i) => {
            const done = !!answers[qq.questionId];
            const isMarked = marked.has(qq.questionId);
            return (
              <button key={qq.questionId} type="button" onClick={() => setIdx(i)}
                className={cn('relative h-9 w-9 rounded text-xs font-mono tabular-nums transition',
                  i === idx ? 'ring-2 ring-accent' : '',
                  done ? 'bg-accent/15 text-fg' : 'bg-bg-subtle text-fg-faint hover:text-fg')}>
                {i + 1}
                {isMarked && <Flag className="absolute -right-1 -top-1 h-2.5 w-2.5 text-amber-500" />}
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-border bg-bg-elevated p-4 sm:p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-fg-faint">{q.slug} · {q.domainLabel ?? q.domain}</p>
            <button type="button" onClick={() => toggleMark(q.questionId)}
              className={cn('flex items-center gap-1 rounded px-2 py-0.5 text-[11px] transition',
                marked.has(q.questionId) ? 'text-amber-500' : 'text-fg-faint hover:text-fg')}>
              <Flag className="h-3 w-3" /> {marked.has(q.questionId) ? (lang === 'en' ? 'Flagged' : '마킹됨') : (lang === 'en' ? 'Review Later' : '나중에')}
            </button>
          </div>
          <p className="mb-2 font-medium leading-relaxed text-fg whitespace-pre-wrap"><InlineMd text={q.prompt} /></p>
          {q.multi && <p className="mb-3 text-xs text-accent">{lang === 'en' ? 'Multiple answers — select all that apply.' : '복수 응답 — 해당하는 보기를 모두 선택하세요.'}</p>}
          <ul className="space-y-2">
            {q.choices.map((c) => {
              const isPicked = pickedSet.has(c.label);
              // 연습 모드에서 확인한 뒤엔 정답 초록, 내 오답 빨강으로 보기 자체를 칠한다.
              const isAnswer = !!fb && fb.answer.toUpperCase().includes(c.label);
              const tone = fb
                ? isAnswer ? 'border-success/60 bg-success/10' : isPicked ? 'border-danger/60 bg-danger/10' : 'border-border opacity-70'
                : isPicked ? 'border-accent bg-accent/15' : 'border-border hover:border-border-strong';
              return (
                <li key={c.label}>
                  <button type="button" onClick={() => pick(q, c.label)} aria-pressed={isPicked} disabled={!!fb}
                    className={cn('flex w-full items-start gap-3 rounded-md border px-3 py-3 text-left transition disabled:cursor-default',
                      tone)}>
                    <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center font-mono text-[10px]',
                      q.multi ? 'rounded' : 'rounded-full',
                      isPicked ? 'bg-accent text-white' : 'border border-border-strong text-fg-muted')}>{c.label}</span>
                    <span className="flex-1 text-[15px] leading-relaxed text-fg"><InlineMd text={c.text} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
          {runMode === 'practice' && !fb && (
            <button type="button" onClick={() => check(q)} disabled={!answers[q.questionId] || checking}
              className="mt-3 w-full rounded-md border border-accent/60 bg-accent/10 px-3 py-2 text-sm font-medium text-fg transition hover:bg-accent/15 disabled:border-border-strong disabled:bg-bg-subtle disabled:text-fg-muted">
              {checking ? (lang === 'en' ? 'Checking…' : '확인 중…') : (lang === 'en' ? 'Check Answer' : '정답 확인')}
            </button>
          )}
          {fb && <PracticeFeedback result={fb} lang={lang} />}
          {fb && lang !== 'en' && (
            <QuizShellLink
              key={q.questionId}
              question={{ slug: q.slug, prompt: q.prompt, choices: q.choices, answer: fb.answer, explanation: fb.explanation }}
              wrong={!fb.correct}
            />
          )}
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="sticky bottom-0 z-10 mt-auto space-y-2 border-t border-border bg-bg/95 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}
            className="rounded-md border border-border px-3 py-2 text-sm text-fg-muted transition hover:text-fg disabled:opacity-40">
            {lang === 'en' ? '← Previous' : '← 이전'}
          </button>
          {idx < questions.length - 1 ? (
            <button type="button" onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="rounded-md border border-border px-3 py-2 text-sm text-fg-muted transition hover:text-fg">
              {lang === 'en' ? 'Next →' : '다음 →'}
            </button>
          ) : (
            <button type="button" onClick={trySubmit} disabled={submitting}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50">
              {submitting ? (lang === 'en' ? 'Grading…' : '채점 중…') : (lang === 'en' ? 'Submit & Grade' : '제출하고 채점')}
            </button>
          )}
        </div>
        <button type="button" onClick={trySubmit} disabled={submitting}
          className="w-full rounded-md border border-border-strong px-3 py-2 text-sm text-fg-muted transition hover:text-fg disabled:opacity-50">
          {lang === 'en' ? 'Submit Now' : '지금 제출하기'}
        </button>
        </div>
      </div>
    );
  }

  // result
  const r = result!;
  const shown = filterWrong ? r.items.filter((it) => !it.correct) : r.items;
  return (
    <div className="space-y-6">
      <div className={cn('rounded-xl border p-6 text-center', r.passed ? 'border-success/40 bg-success/5' : 'border-danger/40 bg-danger/5')}>
        <p className="text-sm text-fg-muted">{lang === 'en' ? 'Score' : '점수'}</p>
        <p className="mt-1 text-5xl font-semibold tabular-nums tracking-tight text-fg">{r.score}<span className="text-2xl font-normal text-fg-faint">%</span></p>
        <p className={cn('mt-2 inline-block rounded-full px-3 py-1 text-sm font-medium', r.passed ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>
          {r.passed ? (lang === 'en' ? 'Passed' : '합격') : (lang === 'en' ? 'Failed' : '불합격')} · {lang === 'en' ? 'Passing score' : '합격선'} {r.passMark}%
        </p>
        <p className="mt-3 text-xs text-fg-faint tabular-nums">
          {lang === 'en'
            ? `Correct ${r.correct} / ${r.total} · Answered ${r.answered} · Unanswered ${r.total - r.answered}`
            : `정답 ${r.correct} / ${r.total} · 응답 ${r.answered} · 미응답 ${r.total - r.answered}`}
        </p>
      </div>

      <p className="text-xs text-fg-muted">
        {lang === 'en'
          ? 'Wrong answers have been automatically added to your review queue.'
          : '틀린 문제는 오답노트(복습 큐)에 자동으로 추가됐어요.'}
      </p>

      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <ExamDomainScores rows={r.domains ?? []} passMark={r.passMark} multiCert={!certSlug} lang={lang} onRetryWeak={retryWeak} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          <button type="button" onClick={() => setFilterWrong(false)}
            className={cn('rounded-md border px-3 py-1.5 text-xs transition', !filterWrong ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
            {lang === 'en' ? 'All' : '전체'} {r.total}
          </button>
          <button type="button" onClick={() => setFilterWrong(true)}
            className={cn('rounded-md border px-3 py-1.5 text-xs transition', filterWrong ? 'border-accent bg-accent/10 text-fg' : 'border-border text-fg-muted hover:text-fg')}>
            {lang === 'en' ? 'Wrong' : '틀린 것'} {r.total - r.correct}
          </button>
        </div>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={reset} className="rounded-md bg-accent px-3 py-1.5 font-medium text-white hover:opacity-90">
            {lang === 'en' ? 'Retake Exam' : '다시 풀기'}
          </button>
          <Link href="/notebook" className="rounded-md border border-border px-3 py-1.5 text-fg-muted hover:text-fg">
            {lang === 'en' ? 'Notebook' : '오답노트'}
          </Link>
          <Link href="/dashboard" className="rounded-md border border-border px-3 py-1.5 text-fg-muted hover:text-fg">
            {lang === 'en' ? 'Dashboard' : '대시보드'}
          </Link>
        </div>
      </div>

      <ul className="space-y-3">
        {shown.map((it, i) => {
          const correctSet = new Set(it.answer.toUpperCase().replace(/[^A-E]/g, '').split(''));
          const selectedSet = new Set((it.selected ?? '').split(',').map((x) => x.trim()).filter(Boolean));
          return (
            <li key={`${it.questionId}-${i}`} className="rounded-lg border border-border bg-bg-elevated p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Link href={lang === 'en' ? `/en/${it.slug}` : `/${DEFAULT_CATEGORY}/${it.slug}`} className="font-mono text-[11px] uppercase tracking-wider text-fg-faint hover:text-fg">{it.slug} · {it.domainLabel ?? it.domain}</Link>
                <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-xs', it.correct ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger')}>{it.correct ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}</span>
              </div>
              <p className="mb-3 font-medium leading-relaxed text-fg whitespace-pre-wrap"><InlineMd text={it.prompt} /></p>
              <ul className="space-y-1.5">
                {it.choices.map((c) => {
                  const isAnswer = correctSet.has(c.label);
                  const isPicked = selectedSet.has(c.label);
                  return (
                    <li key={c.label} className={cn('flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-sm',
                      isAnswer ? 'border-success/40 bg-success/5 text-fg' : isPicked ? 'border-danger/40 bg-danger/5 text-fg' : 'border-border text-fg-muted')}>
                      <span className="mt-0.5 font-mono text-[10px] text-fg-faint">{c.label}</span>
                      <span className="flex-1 leading-relaxed"><InlineMd text={c.text} /></span>
                      {isAnswer && <span className="text-[10px] text-success">{lang === 'en' ? 'Correct' : '정답'}</span>}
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
