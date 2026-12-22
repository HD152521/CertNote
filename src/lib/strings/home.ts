import type { Dict } from './dict';

/**
 * 홈(한국어 `/`, 영어 `/en`) 공용 히어로·자격증 영역 문구.
 *
 * 두 홈이 같은 컴포넌트(HomeHero, HeroSlot, FeaturedCerts)를 쓰므로 문구는 여기 ko/en 쌍으로만 둔다.
 * 키가 한쪽에만 있으면 타입 오류가 난다. `{name}` 자리는 `fmt` 로 채운다.
 *
 * ⚠️ h1Lead·h1Tail·introLead 는 검색에 노출되는 본문이다 — 글자를 바꾸면 안 된다(한국어는 기존 Landing,
 * 영어는 기존 en/page 와 같은 글자).
 */
export type HomeKey =
  // 히어로 본문
  | 'h1Lead'
  | 'h1Tail'
  | 'introLead'
  | 'note'
  | 'primaryCta'
  | 'browseCta'
  // 히어로 대표 카드 / 이어서 읽기 자리
  | 'slotFeatured'
  | 'slotResume'
  | 'slotResumeMidway'
  | 'slotStart'
  | 'slotContinue'
  | 'bulletLength'
  | 'bulletDaily'
  | 'bulletAccount'
  | 'resumeMeta'
  | 'resumeProgress'
  | 'resumeTip'
  | 'slotAria'
  // 첫 화면 장애 터미널
  | 'stateDown'
  | 'stateUp'
  | 'headlineDown'
  | 'headlineUp'
  | 'alert'
  | 'howTo'
  | 'noSignup'
  | 'terminalLabel'
  | 'inputLabel'
  | 'inputHint'
  | 'run'
  | 'nextLabel'
  | 'stepLook'
  | 'stepCause'
  | 'stepFix'
  | 'stepDone'
  | 'loadFailed'
  | 'solved'
  | 'lesson'
  | 'startCka'
  | 'nextIncident'
  | 'again'
  | 'labsHeading'
  // 자격증 영역
  | 'tracksHeading'
  | 'tracksLead'
  | 'groupAws'
  | 'groupLinux'
  | 'groupData'
  | 'groupClaude'
  | 'groupKubernetes'
  | 'groupOther'
  | 'tracksIndexLabel';

export const homeStrings: Dict<HomeKey> = {
  ko: {
    h1Lead: '한국어로 배우는',
    h1Tail: 'AWS 자격증 합격 가이드',
    introLead: 'AWS·Kubernetes·Claude·SQLD·리눅스마스터, 하루 {minutes}분 노트. 전부 무료.',
    note: '✓ 전 주차 노트·연습문제 로그인 없이 열람 • ✓ 모의고사·복습·AI 설명은 무료 가입 후 이용',
    primaryCta: '무료로 시작하기',
    browseCta: '자격증 둘러보기',
    slotFeatured: '대표 트랙',
    slotResume: '이어서 보기',
    slotResumeMidway: '읽던 곳부터 이어서 보기',
    slotStart: 'Week 1부터 시작',
    slotContinue: '이어서 보기',
    bulletLength: '{weeks}주 · 총 {days}일 커리큘럼',
    bulletDaily: '매일 {minutes}분 안팎 심화 노트 + 연습 문제',
    bulletAccount: '실전 모의고사 · 간격반복 복습 (무료 가입 후 이용)',
    resumeMeta: '{code} · {week}주차 {day}일차',
    resumeProgress: '{weeks}주 과정 중 {week}주차 · 진도 {pct}%',
    resumeTip: '오늘 분량은 {minutes}분 안팎이에요',
    slotAria: '{code} {name} — {cta}',
    tracksHeading: '자격증 트랙 {n}개',
    tracksLead: '입문용 Cloud Practitioner와 리눅스마스터 트랙도 같은 구조(주차별 노트, 하루 한 편, 연습 문제)로 열려 있습니다.',
    stateDown: '장애 발생 · 서비스 중단',
    stateUp: '서비스 정상',
    headlineDown: '서버가 죽었습니다. 직접 살려 보세요.',
    headlineUp: '살렸습니다.',
    alert: '[alert] web 서비스 응답 없음. 무슨 일인지 확인하세요.',
    howTo: '아래 명령을 누르거나 직접 입력합니다.',
    noSignup: '가입 없이 실행',
    terminalLabel: '실습 터미널 출력',
    inputLabel: '명령 입력',
    inputHint: '직접 쳐도 됩니다',
    run: '실행',
    stepLook: '무슨 일인지 확인',
    stepCause: '원인 찾기',
    stepFix: '고치기',
    nextLabel: '다음에 누를 명령',
    stepDone: '(완료)',
    loadFailed: '실습기를 불러오지 못했습니다. 연결을 확인하고 페이지를 새로고침해 주세요.',
    solved: '복구 완료 — {time}, 명령 {n}번',
    lesson: 'ImagePullBackOff 는 describe pod 의 Events 부터 봅니다. 여기서는 이미지 태그 오타(alpne)였습니다.',
    startCka: 'CKA 1일차 시작',
    nextIncident: '다음 장애 풀기',
    again: '다시 해보기',
    labsHeading: '브라우저에서 바로 치는 실습',
    groupAws: 'AWS',
    groupLinux: '리눅스마스터',
    groupData: 'SQLD',
    groupClaude: 'Claude',
    groupKubernetes: 'Kubernetes',
    groupOther: '기타',
    tracksIndexLabel: '전체 자격증 트랙',
  },
  en: {
    h1Lead: 'Certification prep, ',
    h1Tail: 'one day at a time',
    introLead: 'Free daily notes for AWS, Kubernetes, Claude, SQLD and Linux exams.',
    note: 'Notes and practice questions need no sign-up; mock exams and spaced-repetition review are free with an account.',
    primaryCta: 'Start free',
    browseCta: 'Browse all tracks',
    slotFeatured: 'Featured track',
    slotResume: 'Continue reading',
    slotResumeMidway: 'Resume where you stopped',
    slotStart: 'Start with Week 1',
    slotContinue: 'Continue',
    bulletLength: '{weeks} weeks · {days} days of notes',
    bulletDaily: 'About {minutes} minutes a day: one deep note plus practice questions',
    bulletAccount: 'Mock exams and spaced-repetition review (free with an account)',
    resumeMeta: '{code} · Week {week}, Day {day}',
    resumeProgress: 'Week {week} of {weeks} · {pct}% through',
    resumeTip: "Today's note takes about {minutes} minutes",
    slotAria: '{code} {name} — {cta}',
    tracksHeading: 'All {n} tracks',
    tracksLead: 'Every track has the same shape: weekly notes, one lesson a day, practice questions at the end.',
    stateDown: 'INCIDENT · SERVICE DOWN',
    stateUp: 'SERVICE HEALTHY',
    headlineDown: 'The server is down. Bring it back yourself.',
    headlineUp: 'You brought it back.',
    alert: '[alert] the web service is not responding. Find out why.',
    howTo: 'Tap a command below or type your own.',
    noSignup: 'no sign-up',
    terminalLabel: 'Practice terminal output',
    inputLabel: 'Type a command',
    inputHint: 'or type it yourself',
    run: 'Run',
    stepLook: 'See what is wrong',
    stepCause: 'Find the cause',
    stepFix: 'Fix it',
    nextLabel: 'Try next',
    stepDone: '(done)',
    loadFailed: 'Could not load the practice terminal. Check your connection and reload the page.',
    solved: 'Recovered — {time}, {n} commands',
    lesson: 'With ImagePullBackOff, start at the Events section of describe pod. Here it was a typo in the image tag (alpne).',
    startCka: 'Start CKA day 1',
    nextIncident: 'Try another incident',
    again: 'Play again',
    labsHeading: 'Labs you type in your browser',
    groupAws: 'AWS',
    groupLinux: 'Linux Master',
    groupData: 'SQL Developer (SQLD)',
    groupClaude: 'Claude',
    groupKubernetes: 'Kubernetes',
    groupOther: 'Other',
    tracksIndexLabel: 'All certification tracks',
  },
};
