import mergedDays from '../data/merged-day-question-ids.json';

// 콘텐츠 전반에서 퀴즈 문제를 가리키는 안정적 ID.
// 문제 번호(number)는 같은 day 안에서도 중복될 수 있으므로(예: week2/day5)
// 파싱된 위치 인덱스(1-based)를 사용해 항상 고유하게 만든다.
//
// 합쳐진 day(2026-12 Claude 트랙: 하루 15분 분량으로 원래 day 2~3개를 한 페이지로 묶음)는
// 옛 day 의 ID 를 그대로 쓴다. 풀이 기록·복습 큐·튜터 해설·문제 신고가 DB 에 이 ID 로 쌓여 있어서,
// ID 가 바뀌면 그 기록이 문제와 끊긴다. 표는 src/data/merged-day-question-ids.json:
//   { slug: { "새주차-새일차": [[옛주차, 옛일차, 문제 수], ...] } } — 페이지 안 순서대로.
// 문제 수가 표와 달라지면(문제 추가·삭제) src/lib/mergedDayQuestionIds.test.ts 가 실패한다.
type Segment = [week: number, day: number, count: number];
const MERGED = mergedDays as unknown as Record<string, Record<string, Segment[]>>;

export function questionId(slug: string, week: number, day: number, index: number): string {
  const segments = MERGED[slug]?.[`${week}-${day}`];
  if (segments) {
    let offset = 0;
    for (const [w, d, count] of segments) {
      if (index <= offset + count) return `${slug}-w${w}-d${d}-q${index - offset}`;
      offset += count;
    }
  }
  return `${slug}-w${week}-d${day}-q${index}`;
}
