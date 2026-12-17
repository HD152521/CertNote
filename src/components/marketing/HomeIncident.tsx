'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { INITIAL_INCIDENT, nextCommands, type IncidentLogKind } from '@/lib/homeIncidentView';
import type { Language } from '@/lib/i18n';
import { fmt, pick } from '@/lib/strings/dict';
import { homeStrings } from '@/lib/strings/home';

export interface HomeIncidentProps {
  lang: Language;
  /** 복구 뒤에 이어 갈 CKA 1일차 노트. */
  dayHref: string;
  /** 다른 장애를 풀 수 있는 실습 페이지. */
  moreHref: string;
  /** 제목과 소개(서버에서 그린다). */
  children: ReactNode;
  /** 단계 목록 아래의 행동 버튼. */
  actions?: ReactNode;
}

const LOG_TONE: Record<IncidentLogKind, string> = {
  cmd: 'text-accent',
  out: 'text-fg',
  err: 'text-danger',
  note: 'text-fg-faint',
};

const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

// 시뮬레이터는 첫 화면 스크립트에서 빼고, 손이 닿으면 미리 받는다.
const loadEngine = () => import('@/lib/homeIncident');
const preload = () => void loadEngine().catch(() => {});

// 홈 첫 화면: 죽은 서비스를 직접 살린다. 좁은 화면은 상황 → 터미널 → 단계, 넓은 화면은 터미널이 오른쪽 열.
export function HomeIncident({ lang, dayHref, moreHref, children, actions }: HomeIncidentProps) {
  const s = pick(homeStrings, lang);
  const [incident, setIncident] = useState(INITIAL_INCIDENT);
  // 명령을 연달아 눌러도 앞 결과 위에 쌓이도록 최신 상태를 따로 든다.
  const latest = useRef(INITIAL_INCIDENT);
  const [loadFailed, setLoadFailed] = useState(false);
  const [input, setInput] = useState('');
  const [seconds, setSeconds] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const { solved, stage, pods, log, count } = incident;
  const started = count > 0;

  useEffect(() => {
    if (!started || solved) return;
    const timer = setInterval(() => setSeconds((v) => v + 1), 1000);
    return () => clearInterval(timer);
  }, [started, solved]);

  // 복구하면 입력칸이 사라지므로 초점을 결과로 옮긴다(화면 낭독기에도 읽힌다).
  useEffect(() => {
    if (solved) resultRef.current?.focus({ preventScroll: true });
  }, [solved]);

  // 새 출력은 터미널 안에서만 아래로 따라간다(페이지는 움직이지 않는다).
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  function apply(next: typeof INITIAL_INCIDENT) {
    latest.current = next;
    setIncident(next);
  }

  async function execute(line: string) {
    if (!line.trim()) return;
    setInput('');
    let engine;
    try {
      engine = await loadEngine();
    } catch {
      setLoadFailed(true);
      return;
    }
    setLoadFailed(false);
    const previous = latest.current;
    const next = engine.runIncident(previous, line, lang);
    if (next === previous) return;
    apply(next);
    if (line.trim() === 'reset') setSeconds(0);
    if (previous.count === 0 && next.count > 0) track('home_incident_start', { lang });
    if (next.solved && !previous.solved) track('home_incident_solved', { lang, commands: next.count, seconds });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    execute(input);
  }

  function reset() {
    apply(INITIAL_INCIDENT);
    setSeconds(0);
    setInput('');
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }

  const tone = solved ? 'text-success-text' : 'text-danger';
  const steps = [s.stepLook, s.stepCause, s.stepFix];

  return (
    <section data-home-incident onPointerEnter={preload} onTouchStart={preload} onFocus={preload} className="grid min-w-0 gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-start">
      <div className="min-w-0 space-y-4 lg:col-span-5">
        {children}
        <p className={cn('flex items-center gap-2 font-mono text-xs font-semibold', tone)}>
          <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', solved ? 'bg-success' : 'bg-danger')} />
          {solved ? s.stateUp : s.stateDown}
          <span className="font-normal text-fg-faint">{clock(seconds)}</span>
        </p>
        <p className="text-balance break-keep text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {solved ? s.headlineUp : s.headlineDown}
        </p>
        <ul aria-label="deployment/web" className="grid grid-cols-3 gap-2">
          {pods.map((p, i) => (
            <li
              key={p.name}
              className={cn(
                'min-w-0 rounded-lg border px-1.5 py-2.5 font-mono text-[10px] sm:px-2.5 sm:text-[11px] leading-relaxed',
                p.status === 'Running' ? 'border-success/60 bg-success/10' : 'border-danger/60 bg-danger/10',
              )}
            >
              <span className="block text-fg">web-{i + 1}</span>
              <span className={cn('block [overflow-wrap:anywhere]', p.status === 'Running' ? 'text-success-text' : 'text-danger')}>
                {p.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl border border-border-strong bg-bg-subtle lg:col-span-7 lg:row-span-2">
        <div className="flex justify-between gap-3 border-b border-border px-4 py-2.5 font-mono text-xs text-fg-faint">
          <span>practice-cluster · kubectl</span>
          {started && !solved ? (
            <button type="button" onClick={reset} className="-my-2.5 min-h-9 underline underline-offset-4">
              {s.again}
            </button>
          ) : (
            <span>{s.noSignup}</span>
          )}
        </div>
        <div
          ref={logRef}
          role="log"
          aria-label={s.terminalLabel}
          tabIndex={0}
          className="h-52 overflow-auto px-4 py-3 font-mono text-xs leading-relaxed lg:h-80"
        >
          <p className="text-warning-text">{s.alert}</p>
          <p className="text-fg-faint">{s.howTo}</p>
          {loadFailed && <p className="text-danger">{s.loadFailed}</p>}
          {log.map((l) => (
            <pre key={l.id} className={cn('m-0 whitespace-pre font-mono', LOG_TONE[l.kind], l.kind === 'note' && 'whitespace-pre-wrap')}>
              {l.kind === 'cmd' ? `$ ${l.text}` : l.text}
            </pre>
          ))}
        </div>
        <div className="space-y-2.5 px-4 pb-4">
          {solved ? (
            <div className="space-y-3 rounded-lg border border-success/50 bg-success/10 p-4">
              <p ref={resultRef} tabIndex={-1} className="text-lg font-bold text-success-text outline-none">{fmt(s.solved, { time: clock(seconds), n: count })}</p>
              <p className="break-keep text-sm leading-relaxed text-fg">{s.lesson}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link
                  href={dayHref}
                  onClick={() => track('home_incident_next', { lang, to: 'day1' })}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 font-semibold text-accent-fg"
                >
                  {s.startCka} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={moreHref} onClick={() => track('home_incident_next', { lang, to: 'lab' })} className="py-2 text-sm font-semibold text-accent underline underline-offset-4">
                  {s.nextIncident}
                </Link>
                <button type="button" onClick={reset} className="min-h-11 text-sm text-fg-muted underline underline-offset-4">
                  {s.again}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {nextCommands(incident).map((command, i) => (
                  <button
                    key={command}
                    type="button"
                    data-command
                    onClick={() => execute(command)}
                    className={cn(
                      'min-h-11 max-w-full rounded-md border px-3 py-2 text-left font-mono text-xs [overflow-wrap:anywhere]',
                      i === 0 ? 'border-accent bg-accent/10 text-accent' : 'border-border-strong text-fg-muted',
                    )}
                  >
                    {command}
                  </button>
                ))}
              </div>
              <form onSubmit={submit} className="flex items-center gap-2 rounded-md border border-border bg-bg py-1 pl-3 pr-1">
                <span aria-hidden="true" className="font-mono text-accent">$</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label={s.inputLabel}
                  placeholder={s.inputHint}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="min-h-10 min-w-0 flex-1 bg-transparent font-mono text-base text-fg outline-none placeholder:text-fg-faint"
                />
                <button type="submit" className="min-h-10 rounded-md bg-accent px-4 text-sm font-bold text-accent-fg">
                  {s.run}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <div className="space-y-6 lg:col-span-5">
      <ol className="space-y-2">
        {steps.map((text, i) => (
          <li key={text} aria-current={stage === i ? 'step' : undefined} className={cn('flex items-center gap-3 text-sm', stage > i ? 'text-success-text' : stage === i ? 'text-fg' : 'text-fg-faint')}>
            <span aria-hidden="true" className="w-11 shrink-0 font-mono text-xs">{stage > i ? '[ok]' : stage === i ? '[ > ]' : '[   ]'}</span>
            {text}
            {stage > i && <span className="sr-only">{s.stepDone}</span>}
          </li>
        ))}
      </ol>
      {actions}
      </div>
    </section>
  );
}
