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

// 터미널은 테마와 상관없이 어두운 판을 쓴다(실습 터미널과 같은 팔레트).
const LOG_TONE: Record<IncidentLogKind, string> = {
  cmd: 'text-[#e7efeb]',
  out: 'text-[#c9d6d0]',
  err: 'text-[#f87171]',
  note: 'text-[#6b7f78]',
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
      </div>

      <div className={cn(
          'min-w-0 overflow-hidden rounded-xl border bg-[#0b110f] font-mono text-[#c9d6d0] transition-shadow duration-500 lg:col-span-7 lg:row-span-2',
          solved
            ? 'border-[#4ade80]/40 shadow-[0_0_0_1px_rgba(74,222,128,0.15),0_18px_50px_-20px_rgba(74,222,128,0.35)]'
            : 'border-[#f87171]/35 shadow-[0_0_0_1px_rgba(248,113,113,0.12),0_18px_50px_-20px_rgba(248,113,113,0.35)]',
        )}>
        <div className="flex items-center justify-between gap-3 border-b border-[#1f2b27] bg-[#121b18] px-4 py-2.5 text-[11.5px] text-[#6b7f78]">
          <span className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="flex shrink-0 gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]/70" />
            </span>
            <span className="truncate">practice-cluster · kubectl</span>
          </span>
          {started && !solved ? (
            <button type="button" onClick={reset} className="-my-2.5 min-h-9 shrink-0 text-[#5eead4] underline underline-offset-4">
              {s.again}
            </button>
          ) : (
            <span className="shrink-0 rounded-sm bg-[#5eead4]/10 px-1.5 text-[#5eead4]">{s.noSignup}</span>
          )}
        </div>
        <ul aria-label="deployment/web" className="grid divide-y divide-[#1f2b27] border-b border-[#1f2b27] bg-[#0e1513] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {pods.map((p, i) => {
            const ok = p.status === 'Running';
            return (
              <li key={p.name} className="flex min-w-0 items-center gap-2 px-4 py-2 text-[11px] leading-tight sm:py-2.5">
                <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full', ok ? 'bg-[#4ade80] shadow-[0_0_8px_#4ade80]' : 'motion-safe:animate-pulse bg-[#f87171] shadow-[0_0_8px_#f87171]')} />
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 sm:block">
                  <span className="block text-[#e7efeb]">web-{i + 1}</span>
                  <span className={cn('block', ok ? 'text-[#4ade80]' : 'text-[#f87171]')}>{p.status}</span>
                </span>
              </li>
            );
          })}
        </ul>
        {/* 로그 끝에 입력 줄을 붙여 실제 셸처럼 보이게 한다. 터미널 어디를 눌러도 입력칸으로 초점이 간다. */}
        <div
          ref={logRef}
          role="log"
          aria-label={s.terminalLabel}
          tabIndex={0}
          onClick={() => {
            if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
          }}
          className="h-52 overflow-auto px-4 py-3 text-[13px] leading-[1.65] sm:h-60 lg:h-72"
        >
          <p className="text-[#fbbf24]">{s.alert}</p>
          <p className="text-[#6b7f78]">{s.howTo}</p>
          {loadFailed && <p className="text-[#f87171]">{s.loadFailed}</p>}
          {log.map((l) => (
            <pre key={l.id} className={cn('m-0 whitespace-pre font-mono', LOG_TONE[l.kind], l.kind === 'note' && 'whitespace-pre-wrap')}>
              {l.kind === 'cmd' ? <><span aria-hidden="true" className="text-[#5eead4]">$ </span>{l.text}</> : l.text}
            </pre>
          ))}
          {!solved && (
            <form onSubmit={submit} className="flex items-center">
              <span aria-hidden="true" className="mr-2 text-[#5eead4]">$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label={s.inputLabel}
                placeholder={started ? '' : s.inputHint}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                // 16px 미만이면 iOS 가 입력 시 화면을 확대한다.
                className="min-w-0 flex-1 bg-transparent py-0.5 font-mono text-[16px] text-[#e7efeb] caret-[#5eead4] outline-none placeholder:text-[#3d4f49] sm:text-[13px]"
              />
            </form>
          )}
        </div>
        <div className="border-t border-[#1f2b27] bg-[#121b18] px-4 py-3">
          {solved ? (
            <div className="space-y-3 rounded-lg border border-success/50 bg-success/10 p-4 font-sans">
              <p ref={resultRef} tabIndex={-1} className="text-lg font-bold text-[#4ade80] outline-none">{fmt(s.solved, { time: clock(seconds), n: count })}</p>
              <p className="break-keep text-sm leading-relaxed text-[#dfe9e4]">{s.lesson}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link
                  href={dayHref}
                  onClick={() => track('home_incident_next', { lang, to: 'day1' })}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 font-semibold text-accent-fg"
                >
                  {s.startCka} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href={moreHref} onClick={() => track('home_incident_next', { lang, to: 'lab' })} className="py-2 text-sm font-semibold text-[#5eead4] underline underline-offset-4">
                  {s.nextIncident}
                </Link>
                <button type="button" onClick={reset} className="min-h-11 text-sm text-[#9fb3ab] underline underline-offset-4">
                  {s.again}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-wider text-[#6b7f78]">{s.nextLabel}</p>
              <div className="flex flex-wrap items-center gap-2">
                {nextCommands(incident).map((command, i) => (
                  <button
                    key={command}
                    type="button"
                    data-command
                    onClick={() => execute(command)}
                    className={cn(
                      'group inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border px-3.5 py-2 text-left text-[13px] transition [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4] active:translate-y-px',
                      i === 0
                        ? 'border-[#5eead4] bg-[#5eead4] font-semibold text-[#06201b] hover:bg-[#7ff0dd]'
                        : 'border-[#2a3a35] text-[#9fb3ab] hover:border-[#5eead4]/50 hover:text-[#dfe9e4]',
                    )}
                  >
                    <span aria-hidden="true" className={cn('text-[11px]', i === 0 ? 'text-[#06201b]/70' : 'text-[#5eead4]')}>▶</span>
                    {command}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6 lg:col-span-5">
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((text, i) => {
          const done = stage > i;
          const now = stage === i;
          return (
            <li key={text} aria-current={now ? 'step' : undefined} className="min-w-0">
              <span aria-hidden="true" className={cn('block h-1.5 rounded-full transition-colors', done ? 'bg-success' : now ? 'bg-accent' : 'bg-border')} />
              <span className={cn('mt-2 flex items-start gap-1.5 text-[13px] leading-snug', done ? 'text-success-text' : now ? 'font-semibold text-fg' : 'text-fg-faint')}>
                <span aria-hidden="true" className="font-mono text-[11px] leading-[1.35]">{done ? '✓' : `0${i + 1}`}</span>
                <span className="break-keep">{text}</span>
              </span>
              {done && <span className="sr-only">{s.stepDone}</span>}
            </li>
          );
        })}
      </ol>
      {actions}
      </div>
    </section>
  );
}
