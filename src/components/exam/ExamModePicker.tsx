'use client';

import { Segmented } from '@/components/ui/Segmented';

type Mode = 'exam' | 'practice';

interface ExamModePickerProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  lang: string;
}

const COPY: Record<Mode, { title: { ko: string; en: string }; desc: { ko: string; en: string } }> = {
  exam: { title: { ko: '실전', en: 'Exam' }, desc: { ko: '끝나고 한 번에 채점', en: 'Graded at the end' } },
  practice: { title: { ko: '연습', en: 'Practice' }, desc: { ko: '문제마다 바로 해설', en: 'Answer after each question' } },
};

// 모드 2개는 분할 버튼 한 줄로 고르고, 고른 모드의 설명만 아래에 보여 준다.
export function ExamModePicker({ mode, onChange, lang }: ExamModePickerProps) {
  const l = lang === 'en' ? 'en' : 'ko';
  return (
    <div className="space-y-2">
      <Segmented value={mode} onChange={onChange} label={l === 'en' ? 'Mode' : '방식'}
        options={(Object.keys(COPY) as Mode[]).map((m) => ({ value: m, label: COPY[m].title[l] }))} />
      <p className="text-[13px] text-fg-muted">{COPY[mode].desc[l]}</p>
    </div>
  );
}
