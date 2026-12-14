// kubectl 옵션 해석. `--flag=value`, `--flag value`, 짧은 옵션, `--` 뒤의 컨테이너 명령을 처리한다.
import type { Flags } from './types';

const VALUE_FLAGS = new Set([
  'namespace', 'output', 'selector', 'replicas', 'image', 'port', 'target-port', 'type', 'name', 'from-literal', 'env', 'labels',
  'restart', 'schedule', 'verb', 'resource', 'serviceaccount', 'role', 'clusterrole', 'user', 'group', 'as', 'limits', 'requests',
  'to-revision', 'grace-period', 'container', 'from', 'tcp', 'tail',
]);
const BOOL_FLAGS = new Set([
  'all-namespaces', 'show-labels', 'overwrite', 'all', 'force', 'ignore-daemonsets', 'delete-emptydir-data', 'previous', 'command', 'now',
  'no-headers',
]);
const SHORT: Record<string, string> = { n: 'namespace', o: 'output', l: 'selector', A: 'all-namespaces', c: 'container', p: 'previous', f: 'filename' };

export interface ParsedArgs {
  positionals: string[];
  flags: Flags;
  /** `--` 뒤의 인자. 없으면 undefined */
  command?: string[];
}

export function parseArgs(tokens: string[]): ParsedArgs | { error: string } {
  const positionals: string[] = [];
  const flags: Flags = {};
  const add = (name: string, value: string) => {
    flags[name] = [...(flags[name] ?? []), value];
  };
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (t === '--') return { positionals, flags, command: tokens.slice(i + 1) };
    if (!t.startsWith('-') || t === '-') {
      positionals.push(t);
      continue;
    }
    const long = t.startsWith('--');
    const eq = long ? t.indexOf('=') : t[2] === '=' ? 2 : -1;
    const raw = long ? t.slice(2, eq > 0 ? eq : undefined) : t.slice(1, 2);
    const name = long ? raw : (SHORT[raw] ?? raw);
    // -nfoo, -owide 처럼 값을 붙여 쓴 짧은 옵션
    let value = eq > 0 ? t.slice(eq + 1) : !long && t.length > 2 ? t.slice(2) : undefined;
    if (name === 'filename') return { error: 'error: -f (manifest files) is not supported in this simulator. Use imperative commands.' };
    if (name === 'dry-run') {
      add(name, value ?? 'client');
    } else if (BOOL_FLAGS.has(name)) {
      if (value !== 'false') add(name, 'true');
    } else if (VALUE_FLAGS.has(name)) {
      if (value === undefined) {
        value = tokens[i + 1];
        i += 1;
      }
      if (value === undefined) return { error: `error: flag needs an argument: ${long ? '--' : '-'}${raw}` };
      add(name, value);
    } else {
      return { error: long ? `error: unknown flag: --${raw}` : `error: unknown shorthand flag: '${raw}' in ${t}` };
    }
  }
  return { positionals, flags };
}
