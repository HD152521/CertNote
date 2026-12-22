'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

const NODES = [
  { name: '사용자', where: '서울' },
  { name: '엣지 로케이션', where: '서울' },
  { name: 'AWS 백본망', where: '전용 네트워크' },
  { name: '원본 서버', where: '버지니아 리전' },
];

const PATHS = [
  { id: 'miss', label: 'CloudFront 첫 요청', reach: 3, note: '엣지에 사본이 없어 원본까지 갑니다. 받아 온 응답을 엣지에 저장합니다.' },
  { id: 'hit', label: 'CloudFront 다음 요청', reach: 1, note: '엣지에 저장한 사본이 바로 응답합니다. 원본까지 가지 않아 빠릅니다.' },
  { id: 'ga', label: 'Global Accelerator', reach: 3, note: '저장하지 않습니다. 매번 가까운 엣지에서 AWS 백본망을 타고 원본까지 갑니다.' },
] as const;

// 요청 한 개가 어디까지 갔다가 돌아오는지 보여 준다.
export function EdgePathsDemo() {
  const [id, setId] = useState<(typeof PATHS)[number]['id']>('miss');
  const path = PATHS.find((p) => p.id === id)!;

  return (
    <div className="lesson-viz">
      <div className="lesson-viz-tabs">
        {PATHS.map((p) => (
          <button key={p.id} type="button" aria-pressed={id === p.id} onClick={() => setId(p.id)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="ep-route">
        {/* 요청 점: reach 번째 칸까지 내려갔다 올라온다. key 로 경로를 바꿀 때 처음부터 다시 움직인다. */}
        <div key={id} className="ep-track" data-reach={path.reach} aria-hidden="true">
          <i />
        </div>
        {NODES.map((node, i) => (
          <div key={node.name} className={cn('ep-node', i > path.reach && 'is-idle', id === 'hit' && i === 1 && 'is-cache')}>
            <strong>{node.name}</strong>
            <span>{id === 'hit' && i === 1 ? '저장한 사본으로 응답' : node.where}</span>
          </div>
        ))}
      </div>
      <div className="lesson-viz-result" aria-live="polite">{path.note}</div>
    </div>
  );
}
