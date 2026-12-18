# 강의를 단계 양식으로 바꾸기

완성 예: `content/aws-certs/saa-c03/` (60일 전부). 먼저 week1/day1.md 와 `src/lib/lessonDemoData.ts` 를 읽는다.

## 양식
- 첫 줄 `<!-- layout: steps -->`, `## ` 하나가 한 단계.
- 핵심 이론은 펼쳐 두고 나머지는 `<!-- more -->` 로 접는다. 원문 문장은 지우지 않는다.
- 확인 문제(`check`)는 적게. 단계당 눌러 보는 그림(`demo`)은 최대 하나.
- 원문의 SVG 그림은 빠지므로, 하루의 데모 수는 그 날 영어판 그림 수 이상이어야 한다(diagrams.test).
- 끝의 연습 문제는 원문 그대로 둔다.

## 작업 방법
- 하루마다 짧은 파이썬 스크립트를 임시 폴더에 만든다. `lessonlib.py` 의 Lesson, split, step, save, cut, add_data.
  `PYTHONPATH=scripts/lesson-convert python <script>` 를 저장소 루트에서 실행한다.
- 데모 데이터는 `src/lib/lessonDemoSets/<cert>.ts` 에만 넣고 키는 `-<cert>` 로 끝낸다. 다른 파일은 고치지 않는다.
- 날마다: `npx vitest run src/lib/diagrams.test.ts src/lib/lessonSteps.test.ts src/lib/lessonDemos.test.ts src/lib/lessonDemoData.test.ts`
- 주(5일)마다: 전체 vitest, eslint, next build, 375px 화면(가로 넘침 0, 그림 클릭 반응) 확인 후 로컬 커밋. 부하로 타임아웃된 테스트는 따로 다시 돌린다.
- push 와 PR 은 하지 않는다.
