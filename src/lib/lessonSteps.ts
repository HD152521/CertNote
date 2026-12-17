// "개념 하나씩 넘기는" 강의 양식을 읽는다. 마크다운 첫 줄의 표시가 있는 문서만 해당한다.
//   ## 개념 제목        → 한 단계
//   <!-- more --> … <!-- /more -->  → 접어 두는 깊은 설명(HTML 에는 실려 검색에 잡힌다)
//   ```check            → 그 단계의 확인 문제(q: / - 오답 / + 정답 / why:)

export interface QuickCheckData {
  question: string;
  choices: { text: string; correct: boolean }[];
  why: string;
}

export interface LessonStep {
  body: string;
  more: string;
  /** 본문 안에 놓을 조작 예시 이름(```demo 블록). */
  demo: string | null;
  check: QuickCheckData | null;
}

export interface StepLessonData {
  intro: string;
  steps: LessonStep[];
}

const MARKER = /^\s*<!--\s*layout:\s*steps\s*-->[ \t]*\r?\n/;
const MORE = /<!--\s*more\s*-->([\s\S]*?)<!--\s*\/more\s*-->/;
const CHECK = /^```check\n([\s\S]*?)^```[ \t]*$/m;
const DEMO = /^```demo\n\s*([\w-]+)\s*\n```[ \t]*$/m;

function parseCheck(source: string): QuickCheckData | null {
  const lines = source.split('\n').map((l) => l.trim());
  const question = lines.find((l) => l.startsWith('q:'))?.slice(2).trim() ?? '';
  const why = lines.find((l) => l.startsWith('why:'))?.slice(4).trim() ?? '';
  const choices = lines
    .filter((l) => /^[-+]\s/.test(l))
    .map((l) => ({ text: l.slice(2).trim(), correct: l.startsWith('+') }));
  if (!question || choices.length < 2 || !choices.some((c) => c.correct)) return null;
  return { question, choices, why };
}

function parseStep(section: string): LessonStep {
  const more = section.match(MORE)?.[1].trim() ?? '';
  const demo = section.match(DEMO)?.[1] ?? null;
  const checkSource = section.match(CHECK)?.[1];
  const body = section.replace(MORE, '').replace(CHECK, '').replace(DEMO, '').replace(/\n+---\s*$/, '').trim();
  return { body, more, demo, check: checkSource ? parseCheck(checkSource) : null };
}

export function parseLessonSteps(source: string): StepLessonData | null {
  const text = source.replace(/\r\n/g, '\n');
  if (!MARKER.test(text)) return null;
  const [intro, ...sections] = text.replace(MARKER, '').split(/^(?=## )/m);
  if (sections.length === 0) return null;
  return { intro: intro.trim(), steps: sections.map(parseStep) };
}
