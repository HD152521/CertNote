'use client';

import { cn } from '@/lib/cn';

interface SegmentedProps<T extends string | number> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** 묶음의 접근 가능한 이름 */
  label: string;
}

/** 2~4개의 짧은 선택지를 한 줄로 고른다. */
export function Segmented<T extends string | number>({ value, options, onChange, label }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-bg-subtle p-1">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={cn('min-h-11 rounded-lg px-3 text-sm font-medium transition-colors',
            value === o.value ? 'bg-bg-elevated text-fg ring-1 ring-border-strong' : 'text-fg-muted hover:text-fg')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
