// 표·나이·YAML 출력.
export function table(rows: string[][]): string {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => r[i].length)));
  return rows.map((r) => r.map((c, i) => (i === r.length - 1 ? c : c.padEnd(widths[i] + 3))).join('')).join('\n');
}

export function age(created: number, now: number): string {
  const s = Math.max(Math.floor((now - created) / 1000), 0);
  if (s < 120) return `${s}s`;
  if (s < 7200) return `${Math.floor(s / 60)}m`;
  if (s < 172800) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export const pairs = (map: Record<string, string> = {}, sep = ',') =>
  Object.entries(map).map(([k, v]) => `${k}=${v}`).join(sep);

const PLAIN = /^[A-Za-z0-9_./-][A-Za-z0-9_ ./:@=+-]*$/;
const AMBIGUOUS = /^(true|false|null|yes|no|\d+(\.\d+)?)$/i;

function scalar(v: unknown): string {
  if (typeof v !== 'string') return Array.isArray(v) ? '[]' : v !== null && typeof v === 'object' ? '{}' : String(v);
  return PLAIN.test(v) && !AMBIGUOUS.test(v) && !v.includes(': ') ? v : JSON.stringify(v);
}

const entries = (v: object) => Object.entries(v).filter(([, x]) => x !== undefined);
const isBlock = (v: unknown): v is object => v !== null && typeof v === 'object' && entries(v).length > 0;

export function toYaml(value: unknown, indent = 0): string {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    return value.map((v) => (isBlock(v) ? `${pad}- ${toYaml(v, indent + 2).slice(indent + 2)}` : `${pad}- ${scalar(v)}`)).join('\n');
  }
  return entries(value as object)
    .map(([k, v]) => {
      if (!isBlock(v)) return `${pad}${k}: ${scalar(v)}`;
      return `${pad}${k}:\n${toYaml(v, Array.isArray(v) ? indent : indent + 2)}`;
    })
    .join('\n');
}
