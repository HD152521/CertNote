'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { FlowData } from '@/lib/lessonDemoData';

// 위에서 아래로 놓인 주체들 사이에서, 한 단계씩 누가 무엇을 하는지 따라간다.
export function FlowDemo({ data }: { data: FlowData }) {
  const [at, setAt] = useState(0);
  const step = data.steps[at];
  const last = at === data.steps.length - 1;

  return (
    <div className="lesson-viz">
      <div className="lf-nodes">
        {data.nodes.map((node, i) => (
          <div key={`${i}-${node.name}`} className={cn('lf-node', step.active.includes(i) && 'is-active')}>
            <strong>{node.name}</strong>
            {node.sub && <span>{node.sub}</span>}
          </div>
        ))}
      </div>
      <div className="lesson-viz-result" aria-live="polite">{`${at + 1}/${data.steps.length} · ${step.text}`}</div>
      <button type="button" className="lesson-viz-action" onClick={() => setAt(last ? 0 : at + 1)}>
        {last ? '처음부터' : '다음 동작'}
      </button>
    </div>
  );
}
