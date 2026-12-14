'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { TerminalSquare } from 'lucide-react';
import { LabSteps } from '@/components/cli-lab/LabSteps';
import { LabTerminal, type LogEntry, type NewLogEntry } from '@/components/cli-lab/LabTerminal';
import { cliStrings } from '@/components/cli-lab/i18n';
import { useLanguage } from '@/lib/i18n-client';
import { complete } from '@/lib/kubectl-lab/complete';
import { kubeLabsFor } from '@/lib/kubectl-lab/labsEn';
import { runCommand } from '@/lib/kubectl-lab/run';
import { createInitialState, type ClusterState } from '@/lib/kubectl-lab/state';
import { ClusterStrip } from './ClusterStrip';
import { kubeStrings } from './i18n';

// 노트 본문(.article) 안에 들어가도 본문 규칙에 휘말리지 않도록 텍스트는 div/span 으로만 그린다.

interface Progress {
  done: string[];
  commands: number;
  errors: number;
  lastPassed?: string;
}

const EMPTY_PROGRESS: Progress = { done: [], commands: 0, errors: 0 };

// 과제 정의에 판정 함수가 들어 있어 서버 컴포넌트에서 객체로 넘길 수 없다 — id 만 받고 여기서 찾는다.
export function KubeLab({ labId }: { labId: string }) {
  const lang = useLanguage();
  const t = kubeStrings(lang);
  const steps = cliStrings(lang);
  const labs = kubeLabsFor(lang);
  const lab = labs.find((l) => l.id === labId) ?? labs[0];
  const start = () => createInitialState(lab.setup?.() ?? []);
  const nextId = useRef(1);
  const makeEntry = (entry: NewLogEntry): LogEntry => ({ ...entry, id: nextId.current++ });

  const [sim, setSim] = useState<ClusterState>(start);
  const [log, setLog] = useState<LogEntry[]>(() => [{ id: 0, kind: 'sys', text: t.banner }]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [viewing, setViewing] = useState<string | null>(null);
  const [reveal, setReveal] = useState<'hint' | 'answer' | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentStep = lab.steps.find((s) => !progress.done.includes(s.id));
  const shownStep = lab.steps.find((s) => s.id === viewing) ?? currentStep;
  const lastPassed = lab.steps.find((s) => s.id === progress.lastPassed);

  const reset = () => {
    setSim(start());
    setProgress(EMPTY_PROGRESS);
    setViewing(null);
    setReveal(null);
    setLog([makeEntry({ kind: 'sys', text: t.banner })]);
  };

  const execute = (line: string) => {
    const trimmed = line.trim();
    setInput('');
    setCursor(null);
    if (trimmed) setHistory((h) => (h[h.length - 1] === trimmed ? h : [...h, trimmed]));
    if (trimmed === 'clear') return setLog([]);
    if (trimmed === 'reset') return reset();

    const result = runCommand(line, sim, lang);
    const entries: LogEntry[] = [makeEntry({ kind: 'cmd', text: line, exitCode: result.exitCode })];
    if (result.stdout) entries.push(makeEntry({ kind: 'out', text: result.stdout }));
    if (result.stderr) entries.push(makeEntry({ kind: 'err', text: result.stderr }));
    if (result.note) entries.push(makeEntry({ kind: 'note', text: result.note }));

    const passed = lab.steps.filter(
      (s) => !progress.done.includes(s.id) && s.isDone({ state: result.state, record: result.record, result }),
    );
    for (const s of passed) entries.push(makeEntry({ kind: 'pass', text: steps.stepPassed(lab.steps.indexOf(s) + 1, s.title) }));

    setSim(result.state);
    setLog((prev) => [...prev, ...entries]);
    if (trimmed) {
      setProgress((p) => ({
        done: [...p.done, ...passed.map((s) => s.id)],
        commands: p.commands + (result.record.verb ? 1 : 0),
        errors: p.errors + (result.exitCode !== 0 ? 1 : 0),
        lastPassed: passed.length ? passed[passed.length - 1].id : p.lastPassed,
      }));
    }
    if (passed.length) {
      setViewing(null);
      setReveal(null);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      execute(input);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const c = complete(input, sim);
      setInput(c.line);
      if (c.candidates.length) setLog((prev) => [...prev, makeEntry({ kind: 'sys', text: c.candidates.join('   ') })]);
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(cursor - 1, 0);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault();
      const next = cursor + 1;
      setCursor(next >= history.length ? null : next);
      setInput(next >= history.length ? '' : history[next]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLog([]);
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      setLog((prev) => [...prev, makeEntry({ kind: 'sys', text: `${input}^C` })]);
      setInput('');
    }
  };

  return (
    <section
      aria-label={`${lab.code} ${lab.title}`}
      className="not-prose my-10 overflow-hidden rounded-xl border border-border-strong bg-bg shadow-[0_1px_0_var(--border),0_12px_32px_-18px_rgba(15,118,110,0.35)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pb-3 pt-4 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="rounded-[3px] bg-fg px-1.5 py-0.5 text-bg">{lab.code}</span>
            <span className="text-fg-muted">{lab.service}</span>
          </div>
          <div className="mt-2 text-[1.15rem] font-bold leading-snug tracking-[-0.01em] text-fg">{lab.title}</div>
          <div className="mt-0.5 text-[12.5px] text-fg-faint">{lab.source}</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11.5px] text-fg-muted">
          <TerminalSquare className="h-3.5 w-3.5" aria-hidden />
          {t.simBadge}
        </div>
        <div className="w-full text-[12.5px] leading-relaxed text-fg-muted">{t.notice}</div>
      </div>

      <LabSteps
        steps={lab.steps}
        done={progress.done}
        current={currentStep}
        shown={shownStep}
        lastPassed={lastPassed}
        reveal={reveal}
        answerLines={shownStep ? shownStep.answer.split('\n') : []}
        commands={progress.commands}
        errors={progress.errors}
        onView={setViewing}
        onReveal={setReveal}
        onPutInTerminal={(line) => {
          setInput(line);
          inputRef.current?.focus();
        }}
        onReset={reset}
      />

      <LabTerminal
        cwd={`~/labs/${lab.id}`}
        headerRight={<span className="shrink-0">kubectl v1.37 · sim</span>}
        inputLabel={t.inputLabel}
        placeholder={t.placeholder}
        task={
          currentStep
            ? { label: steps.taskLabel(lab.steps.indexOf(currentStep) + 1, lab.steps.length, currentStep.title), text: currentStep.task }
            : undefined
        }
        log={log}
        input={input}
        onInput={setInput}
        onKeyDown={onKeyDown}
        inputRef={inputRef}
      />
      <ClusterStrip state={sim} t={t} />
    </section>
  );
}
