'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { liveZones, serverZones, type Placement } from '@/lib/lessonDemos';

const ZONES = ['AZ-a', 'AZ-b', 'AZ-c'];
const PLACEMENTS: { id: Placement; label: string }[] = [
  { id: 'single', label: '한 AZ에 2대' },
  { id: 'multi', label: '두 AZ에 1대씩' },
];

// 리전 안의 AZ 와 서버를 그리고, 요청이 흘러가는 것과 AZ 정전의 영향을 직접 본다.
export function RegionMapDemo() {
  const [placement, setPlacement] = useState<Placement>('single');
  const [down, setDown] = useState(false);
  const servers = serverZones(placement);
  const live = liveZones(placement, down);

  return (
    <div className="lesson-viz">
      <div className="lesson-viz-tabs">
        {PLACEMENTS.map((p) => (
          <button key={p.id} type="button" aria-pressed={placement === p.id} onClick={() => setPlacement(p.id)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="rm-users">사용자 요청</div>
      <div className="rm-region">
        <span className="rm-label">서울 리전 ap-northeast-2</span>
        <div className="rm-zones">
          {ZONES.map((zone, i) => {
            const off = down && i === 0;
            const count = servers.filter((z) => z === i).length;
            return (
              <div key={zone} className={cn('rm-zone', off && 'is-off')}>
                <div className={cn('rm-pipe', live.includes(i) && 'is-live')} aria-hidden="true">
                  <i />
                </div>
                <strong>{zone}</strong>
                <div className="rm-servers">
                  {Array.from({ length: count }, (_, n) => (
                    <span key={n} className="rm-server">서버</span>
                  ))}
                </div>
                <div className="rm-dcs" aria-hidden="true"><b /><b /><b /></div>
                <small>{off ? '정전' : '데이터센터'}</small>
              </div>
            );
          })}
        </div>
        <span className="rm-link">AZ끼리는 전용선으로 연결, 전력·냉방은 따로</span>
      </div>

      <div className={cn('lesson-viz-result', live.length === 0 && 'is-bad')} aria-live="polite">
        {live.length === 0 ? '서비스 중단: 서버가 모두 AZ-a에 있었습니다' : down ? '서비스 유지: AZ-b가 요청을 모두 받습니다' : '정상 운영 중'}
      </div>
      <button type="button" className="lesson-viz-action" onClick={() => setDown((v) => !v)}>
        {down ? '복구하기' : 'AZ-a에 정전 내보기'}
      </button>
    </div>
  );
}
