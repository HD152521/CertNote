'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { LAYERS, SERVICES, type Owner, type ServiceName } from '@/lib/lessonDemos';

const OWNER_LABEL: Record<Owner, string> = { customer: '내 책임', aws: 'AWS', none: '해당 없음' };

// 서비스를 바꾸면 층마다 누구 책임인지 색이 바뀐다.
export function ResponsibilityDemo() {
  const [service, setService] = useState<ServiceName>('EC2');
  const mine = LAYERS.filter((l) => l.owner[service] === 'customer').length;

  return (
    <div className="lesson-viz">
      <div className="lesson-viz-tabs">
        {SERVICES.map((s) => (
          <button key={s} type="button" aria-pressed={service === s} onClick={() => setService(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="rs-stack">
        {LAYERS.map((layer) => {
          const owner = layer.owner[service];
          return (
            <div key={layer.name} className={cn('rs-layer', `is-${owner}`)}>
              <span>{layer.name}</span>
              <strong>{OWNER_LABEL[owner]}</strong>
            </div>
          );
        })}
      </div>
      <div className="lesson-viz-result" aria-live="polite">{`${service}: 내가 챙길 층 ${mine}개`}</div>
    </div>
  );
}
