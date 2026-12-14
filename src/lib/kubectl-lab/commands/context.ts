// 명령 구현이 공통으로 받는 것과 "종류 이름" 해석.
import type { ParsedArgs } from '../args';
import { kindOf } from '../resources';
import type { Kind, Outcome, Resource } from '../types';

export interface Context extends ParsedArgs {
  resources: Resource[];
  now: number;
  namespace: string;
  allNamespaces: boolean;
}

export const fail = (stderr: string, exitCode = 1): Outcome => ({ stderr, exitCode });
export const flag = (ctx: Context, name: string): string | undefined => ctx.flags[name]?.[ctx.flags[name].length - 1];
export const isDryRun = (ctx: Context) => flag(ctx, 'dry-run') === 'client' || flag(ctx, 'dry-run') === 'server';
/** `a=1,b=2` 반복 옵션을 객체로 */
export function keyValues(values: string[] = [], split = true): Record<string, string> {
  const items = split ? values.flatMap((v) => v.split(',')) : values;
  return Object.fromEntries(items.filter((v) => v.includes('=')).map((v) => [v.slice(0, v.indexOf('=')), v.slice(v.indexOf('=') + 1)]));
}

export interface Target {
  kind: Kind;
  name?: string;
}

const unknownType = (word: string) => `error: the server doesn't have a resource type "${word}"`;
const ALL: Kind[] = ['Pod', 'Service', 'Deployment', 'Job', 'CronJob'];

/** `pods a b`, `pod/a deploy/b`, `deploy,svc` 를 (종류, 이름) 목록으로 푼다. */
export function targets(words: string[]): Target[] | { error: string } {
  if (!words.length) return { error: 'error: You must specify the type of resource.' };
  if (words[0].includes('/')) {
    const out: Target[] = [];
    for (const w of words) {
      const [type, name] = w.split('/');
      const kind = kindOf(type);
      if (!kind) return { error: unknownType(type) };
      out.push({ kind, name });
    }
    return out;
  }
  const kinds: Kind[] = [];
  for (const type of words[0].split(',')) {
    const list = type === 'all' ? ALL : [kindOf(type)];
    for (const kind of list) {
      if (!kind) return { error: unknownType(type) };
      kinds.push(kind);
    }
  }
  const names = words.slice(1);
  return kinds.flatMap((kind): Target[] => (names.length ? names.map((name) => ({ kind, name })) : [{ kind }]));
}

export function matches(labels: Record<string, string>, selector?: string): boolean {
  if (!selector) return true;
  return selector.split(',').every((part) => {
    const neq = part.split('!=');
    if (neq.length === 2) return labels[neq[0]] !== neq[1];
    const [k, v] = part.split(/==?/);
    return v === undefined ? k in labels : labels[k] === v;
  });
}
