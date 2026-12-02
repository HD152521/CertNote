'use client';

import { Check, Lightbulb, Timer } from 'lucide-react';
import { cn } from '@/lib/cn';

type Mode = 'exam' | 'practice';

interface ExamModePickerProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  lang: string;
}

const COPY: Record<Mode, { icon: typeof Timer; title: { ko: string; en: string }; desc: { ko: string; en: string } }> = {
  exam: { icon: Timer, title: { ko: '실전', en: 'Exam' }, desc: { ko: '끝나고 한 번에 채점', en: 'Graded at the end' } },
  practice: { icon: Lightbulb, title: { ko: '연습', en: 'Practice' }, desc: { ko: '문제마다 바로 해설', en: 'Answer after each question' } },
};

// 설정화면 모드 2개를 아이콘·설명이 있는 카드로 보여준다(기존엔 테두리 버튼 2개가 다른 설정과 같은 무게였음).
export function ExamModePicker({ mode, onChange, lang }: ExamModePickerProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {(Object.keys(COPY) as Mode[]).map((m) => {
        const c = COPY[m];
        const Icon = c.icon;
        const active = mode === m;
        return (
          <button key={m} type="button" onClick={() => onChange(m)} aria-pressed={active}
            className={cn('relative flex items-center gap-3 rounded-xl border p-4 text-left transition',
              active ? 'border-accent bg-accent/10 shadow-elevated' : 'border-border bg-bg-elevated hover:border-border-strong')}>
            <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', active ? 'bg-accent/15 text-accent' : 'bg-bg-subtle text-fg-muted')}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-fg">{lang === 'en' ? c.title.en : c.title.ko}</span>
              <span className="block text-xs text-fg-muted">{lang === 'en' ? c.desc.en : c.desc.ko}</span>
            </span>
            {active && (
              <span className="choice-pop absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-fg">
                <Check className="h-3 w-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
