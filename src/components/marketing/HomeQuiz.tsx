'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ChoiceList } from '@/components/exam/ChoiceList';
import { PracticeFeedback } from '@/components/exam/PracticeFeedback';
import { InlineMd } from '@/components/InlineMd';
import { track } from '@/lib/analytics';
import type { Language } from '@/lib/i18n';
import type { QuizQuestion } from '@/lib/parseQuiz';
import { fmt, pick } from '@/lib/strings/dict';
import { homeStrings } from '@/lib/strings/home';

export interface HomeQuizProps {
  lang: Language;
  slug: string;
  code: string;
  question: QuizQuestion;
  /** 이 문제가 나온 1주차 1일 노트. */
  dayHref: string;
}

// 홈 첫 화면의 맛보기 한 문제. 공개 노트에 이미 있는 문제라 정답을 함께 내려보내고, 한 번 누르면 바로 채점한다
// (가입·서버 요청 없음).
export function HomeQuiz({ lang, slug, code, question, dayHref }: HomeQuizProps) {
  const s = pick(homeStrings, lang);
  const [picked, setPicked] = useState<string | null>(null);
  const result = picked
    ? { correct: picked === question.answer, answer: question.answer, explanation: question.explanation }
    : undefined;

  function choose(label: string) {
    if (picked) return;
    setPicked(label);
    track('home_quiz_answer', { cert: slug, lang, correct: label === question.answer });
  }

  return (
    <section aria-labelledby="home-quiz-label" data-home-quiz className="min-w-0 space-y-3">
      <p id="home-quiz-label" className="text-xs font-semibold uppercase tracking-widest text-fg-faint">
        {fmt(s.quizLabel, { code })}
      </p>
      <p id="home-quiz-prompt" className="break-keep text-[17px] font-medium leading-[1.6] text-fg [overflow-wrap:anywhere]">
        <InlineMd text={question.text} />
      </p>
      <div className="-mx-4 lg:mx-0">
        <ChoiceList
          choices={question.choices}
          multi={false}
          picked={new Set(picked ? [picked] : [])}
          answer={result?.answer}
          onPick={choose}
          labelledBy="home-quiz-prompt"
          lang={lang}
        />
      </div>
      <PracticeFeedback result={result} lang={lang} />
      {result && (
        <Link
          href={dayHref}
          onClick={() => track('home_quiz_next', { cert: slug, lang })}
          className="inline-flex items-center gap-2 py-2 font-semibold text-accent underline underline-offset-4 hover:opacity-80"
        >
          {fmt(s.quizNext, { code })} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </section>
  );
}
