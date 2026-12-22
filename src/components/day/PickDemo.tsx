'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { PickData } from '@/lib/lessonDemoData';

// 항목을 고르면 관련된 상자만 살아나고 설명이 바뀐다.
export function PickDemo({ data }: { data: PickData }) {
  const [at, setAt] = useState(0);
  const option = data.options[at];

  return (
    <div className="lesson-viz">
      <div className="lesson-viz-tabs is-wrap">
        {data.options.map((o, i) => (
          <button key={`${i}-${o.label}`} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="lp-boxes">
        {data.boxes.map((box, i) => (
          <div key={`${i}-${box.name}`} className={cn('lp-box', option.on.includes(i) ? 'is-on' : 'is-off')}>
            <strong>{box.name}</strong>
            {box.sub && <span>{box.sub}</span>}
          </div>
        ))}
      </div>
      <div className="lesson-viz-result" aria-live="polite">{option.note}</div>
    </div>
  );
}
