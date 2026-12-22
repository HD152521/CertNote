import { MDXRemote } from 'next-mdx-remote/rsc';
import type { ComponentProps, ReactNode } from 'react';
import { mdxOptions } from '@/lib/mdx';
import type { StepLessonData } from '@/lib/lessonSteps';
import { LessonStepper } from './LessonStepper';
import { QuickCheck } from './QuickCheck';
import { RegionMapDemo } from './RegionMapDemo';
import { EdgePathsDemo } from './EdgePathsDemo';
import { ResponsibilityDemo } from './ResponsibilityDemo';
import { PolicyEvalDemo } from './PolicyEvalDemo';
import { FlowDemo } from './FlowDemo';
import { PickDemo } from './PickDemo';
import { FLOWS, PICKS } from '@/lib/lessonDemoData';

const DEMOS: Record<string, () => ReactNode> = {
  'region-map': () => <RegionMapDemo />,
  'edge-paths': () => <EdgePathsDemo />,
  responsibility: () => <ResponsibilityDemo />,
  'policy-eval': () => <PolicyEvalDemo />,
  // 내용만 다른 그림은 데이터(lessonDemoData)로 늘린다.
  ...Object.fromEntries(Object.entries(FLOWS).map(([name, data]) => [name, () => <FlowDemo data={data} />])),
  ...Object.fromEntries(Object.entries(PICKS).map(([name, data]) => [name, () => <PickDemo data={data} />])),
};

interface Props {
  lesson: StepLessonData;
  components: ComponentProps<typeof MDXRemote>['components'];
  /** 마지막 단계로 붙는 연습 문제. */
  finale: ReactNode;
}

// 모든 단계를 서버에서 HTML 로 만든다. 한 번에 하나만 보이게 하는 일은 LessonStepper 가 브라우저에서 한다.
export function StepLesson({ lesson, components, finale }: Props) {
  const md = (source: string) => <MDXRemote source={source} options={mdxOptions} components={components} />;
  return (
    <div className="article">
      {md(lesson.intro)}
      <LessonStepper>
        {[
          ...lesson.steps.map((step, i) => (
            <div key={i}>
              {md(step.body)}
              {step.demo && DEMOS[step.demo]?.()}
              {step.check && <QuickCheck check={step.check} />}
              {step.more && (
                <details className="lesson-more">
                  <summary>더 깊이 보기</summary>
                  {md(step.more)}
                </details>
              )}
            </div>
          )),
          <div key="finale">{finale}</div>,
        ]}
      </LessonStepper>
    </div>
  );
}
