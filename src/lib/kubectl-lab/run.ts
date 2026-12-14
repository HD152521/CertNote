// 명령 한 줄 실행: 토큰화 → 옵션 해석 → 동사별 구현 → 컨트롤러 맞추기.
// 출력과 오류 문구는 kubectl 을 따르고, 시뮬레이터의 안내는 note 로 따로 돌려준다.
import { tokenize } from '../cli-lab/tokenize';
import { parseArgs } from './args';
import type { Context } from './commands/context';
import { create, expose, run } from './commands/create';
import { describe } from './commands/describe';
import { get } from './commands/get';
import { auth, logs, top } from './commands/inspect';
import { annotate, label, remove, scale, set } from './commands/mutate';
import { cordon, drain, taint, uncordon } from './commands/node';
import { rollout } from './commands/rollout';
import { NOTES } from './messages';
import { reconcile } from './reconcile';
import { kindOf } from './resources';
import { TICK_MS, type ClusterState } from './state';
import type { CommandRecord, Note, Outcome } from './types';

export type LabLang = 'ko' | 'en';

export interface RunResult {
  state: ClusterState;
  stdout: string;
  stderr: string;
  exitCode: number;
  note?: string;
  record: CommandRecord;
}

export const VERBS: Record<string, (ctx: Context) => Outcome> = {
  annotate, auth, cordon, create, delete: remove, describe, drain, expose, get, label, logs, rollout, run, scale, set, taint, top, uncordon,
};

/** 실제 kubectl 에는 있지만 연습장이 흉내 내지 않는 것 */
const UNSUPPORTED = ['apply', 'edit', 'exec', 'patch', 'replace', 'port-forward', 'cp', 'attach', 'config', 'debug', 'explain', 'autoscale', 'kustomize', 'certificate', 'api-resources'];

const HELP = `kubectl commands supported by this simulator:\n  ${Object.keys(VERBS).join(', ')}`;

const emptyRecord = (raw: string): CommandRecord => ({ raw, names: [], namespace: 'default', allNamespaces: false, flags: {}, exitCode: 0 });

function finish(state: ClusterState, record: CommandRecord, out: Outcome, lang: LabLang, note?: Note): RunResult {
  const exitCode = out.exitCode ?? 0;
  return {
    state,
    stdout: out.stdout ?? '',
    stderr: out.stderr ?? '',
    exitCode,
    note: (out.note ?? note)?.[lang],
    record: { ...record, exitCode },
  };
}

function recordOf(line: string, verb: string, ctx: Context): CommandRecord {
  const hasSub = ['rollout', 'set', 'auth', 'create', 'top'].includes(verb);
  const [sub, ...after] = hasSub ? ctx.positionals : [undefined, ...ctx.positionals];
  const words = after.filter((w) => w !== undefined && !w.includes('=')) as string[];
  const slash = words[0]?.split('/');
  const typeWord = verb === 'create' || verb === 'top' ? sub : verb === 'logs' || verb === 'run' ? 'pod' : ['cordon', 'uncordon', 'drain'].includes(verb) ? 'node' : slash?.[0];
  const kind = typeWord ? kindOf(typeWord.split(',')[0]) : undefined;
  const bareNames = ['auth', 'create', 'logs', 'run', 'cordon', 'uncordon', 'drain'].includes(verb);
  const names = slash && slash.length > 1 ? words.map((w) => w.split('/')[1] ?? w) : bareNames ? words : words.slice(1);
  return { raw: line, verb, sub, kind, names, namespace: ctx.namespace, allNamespaces: ctx.allNamespaces, flags: ctx.flags, exitCode: 0 };
}

export function runCommand(line: string, before: ClusterState, lang: LabLang = 'ko'): RunResult {
  const record = emptyRecord(line);
  const tk = tokenize(line);
  if (!tk.ok) return finish(before, record, { stderr: `bash: ${tk.error}`, exitCode: 2 }, lang);
  const [program, ...rest] = tk.tokens;
  if (program === undefined) return finish(before, record, {}, lang);
  if (program !== 'kubectl' && program !== 'k') {
    return finish(before, record, { stderr: `bash: ${program}: command not found`, exitCode: 127 }, lang, NOTES.shell);
  }
  if (rest.some((t) => /^(\||>|>>|<|&&|;)$/.test(t))) {
    return finish(before, record, { stderr: 'error: pipes, redirection and command chaining are not supported in this simulator', exitCode: 1 }, lang, NOTES.pipe);
  }

  const state: ClusterState = { ...before, clock: before.clock + TICK_MS };
  // exec -it 처럼 모르는 옵션이 붙어도 "지원하지 않음"이 먼저 보이게, 동사는 옵션 해석 전에 본다.
  const first = rest[0] ?? '';
  if (UNSUPPORTED.includes(first)) {
    const stderr = `error: 'kubectl ${first}' is not supported in this simulator`;
    return finish(state, { ...record, verb: first }, { stderr, exitCode: 1 }, lang, NOTES.unsupported);
  }
  const parsed = parseArgs(rest);
  if ('error' in parsed) {
    const note = parsed.error.includes('not supported') ? NOTES.unsupported : undefined;
    return finish(state, record, { stderr: `${parsed.error}\nSee 'kubectl --help' for usage.`, exitCode: 1 }, lang, note);
  }
  const [verb, ...positionals] = parsed.positionals;
  if (verb === undefined || verb === 'help') return finish(state, record, { stdout: HELP }, lang);
  if (verb === 'version') return finish(state, record, { stdout: 'Client Version: v1.37.0\nServer Version: v1.37.0' }, lang);
  if (UNSUPPORTED.includes(verb)) {
    return finish(state, { ...record, verb }, { stderr: `error: 'kubectl ${verb}' is not supported in this simulator`, exitCode: 1 }, lang, NOTES.unsupported);
  }
  const command = Object.hasOwn(VERBS, verb) ? VERBS[verb] : undefined;
  if (!command) {
    return finish(state, record, { stderr: `error: unknown command "${verb}" for "kubectl"`, exitCode: 1 }, lang);
  }

  const last = (name: string) => parsed.flags[name]?.[parsed.flags[name].length - 1];
  const ctx: Context = {
    ...parsed,
    positionals,
    resources: state.resources,
    now: state.clock,
    namespace: last('namespace') ?? 'default',
    allNamespaces: parsed.flags['all-namespaces'] !== undefined,
  };
  const out = command(ctx);
  const resources = out.resources ? reconcile(out.resources, state.clock) : state.resources;
  return finish({ ...state, resources }, recordOf(line, verb, ctx), out, lang);
}
