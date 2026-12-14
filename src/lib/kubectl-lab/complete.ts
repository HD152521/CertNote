// Tab 자동 완성: 동사 → 하위 동사·리소스 종류 → 이름. 후보가 여럿이면 공통 접두사까지만.
import { KINDS, kindOf } from './resources';
import { VERBS } from './run';
import type { ClusterState } from './state';
import type { Kind } from './types';

const SUBS: Record<string, string[]> = {
  auth: ['can-i'],
  create: ['clusterrole', 'clusterrolebinding', 'configmap', 'cronjob', 'deployment', 'job', 'namespace', 'role', 'rolebinding', 'secret', 'service', 'serviceaccount'],
  rollout: ['history', 'status', 'undo'],
  set: ['image', 'resources', 'serviceaccount'],
  top: ['node', 'pod'],
};
const NODE_VERBS = ['cordon', 'uncordon', 'drain'];
const TYPES = (Object.keys(KINDS) as Kind[]).map((k) => KINDS[k].plural);

function commonPrefix(words: string[]): string {
  let prefix = words[0] ?? '';
  for (const w of words.slice(1)) {
    while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export interface Completion {
  line: string;
  candidates: string[];
}

function pool(words: string[], state: ClusterState): string[] {
  const [verb, ...rest] = words.slice(1).filter((w) => !w.startsWith('-'));
  if (!verb) return Object.keys(VERBS);
  const subs = Object.hasOwn(SUBS, verb) ? SUBS[verb] : undefined;
  if (subs && !rest.length) return subs;
  const args = subs ? rest.slice(1) : rest;
  const names = (kind: Kind) => state.resources.filter((r) => r.kind === kind).map((r) => r.name);
  if (NODE_VERBS.includes(verb)) return names('Node');
  if (verb === 'logs') return names('Pod');
  if (verb === 'create' || verb === 'run') return [];
  if (!args.length) return TYPES;
  const kind = kindOf(args[0]);
  return kind ? names(kind) : [];
}

export function complete(line: string, state: ClusterState): Completion {
  const parts = line.split(' ');
  const current = parts[parts.length - 1];
  const words = parts.slice(0, -1).filter(Boolean);
  if (!words.length) return 'kubectl'.startsWith(current) && current ? { line: 'kubectl ', candidates: [] } : { line, candidates: [] };
  if (words[0] !== 'kubectl' && words[0] !== 'k') return { line, candidates: [] };
  const matches = [...new Set(pool(words, state))].filter((p) => p.startsWith(current)).sort();
  if (!matches.length) return { line, candidates: [] };
  const head = parts.slice(0, -1).join(' ');
  if (matches.length === 1) return { line: `${head} ${matches[0]} `, candidates: [] };
  return { line: `${head} ${commonPrefix(matches)}`, candidates: matches };
}
