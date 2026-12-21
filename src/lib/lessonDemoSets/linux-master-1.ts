import type { FlowData, PickData } from '../lessonDemoData';

// 키는 '-linux-master-1' 로 끝낸다.
export const FLOWS: Record<string, FlowData> = {
  'w3d3-jobstate-linux-master-1': {
    nodes: [
      { name: '포그라운드', sub: '끝날 때까지 셸이 묶임' },
      { name: '일시 중지', sub: 'Stopped' },
      { name: '백그라운드', sub: 'Running' },
      { name: '종료', sub: 'SIGINT' },
    ],
    steps: [
      { active: [0], text: 'sleep 300 은 기본적으로 포그라운드로 실행되어 셸이 묶입니다' },
      { active: [0, 1], text: 'Ctrl-Z 는 종료가 아니라 일시 중지(SIGTSTP)입니다' },
      { active: [1, 2], text: 'bg %1 로 백그라운드에서 다시 굴립니다' },
      { active: [2, 0], text: 'fg %1 로 다시 포그라운드로 가져옵니다' },
      { active: [0, 3], text: 'Ctrl-C 는 SIGINT 를 보내 작업을 종료시킵니다' },
    ],
  },
  'w3d4-execsource-linux-master-1': {
    nodes: [
      { name: '현재 셸', sub: '스크립트를 부른 쪽' },
      { name: '자식 셸', sub: './script.sh 가 새로 띄움' },
      { name: '스크립트의 변수', sub: '스크립트 안에서 바꾼 값' },
    ],
    steps: [
      { active: [0, 1], text: './script.sh 는 새 자식 셸을 띄워 그 안에서 스크립트를 돌립니다' },
      { active: [1, 2], text: '스크립트 안에서 바꾼 변수는 자식 셸 안에서만 유효합니다' },
      { active: [0], text: '끝나면 자식 셸과 함께 변수도 사라져 부모 셸에는 남지 않습니다' },
      { active: [0, 2], text: 'source script.sh 는 현재 셸 안에서 실행하므로 변수와 함수가 그대로 남습니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'w3d1-startup-linux-master-1': {
    boxes: [
      { name: '/etc/profile', sub: '전역 · 로그인 셸' },
      { name: '~/.bash_profile', sub: '또는 .bash_login, .profile 중 처음 하나' },
      { name: '~/.bashrc', sub: '개인 · 대화형 셸' },
      { name: '/etc/bashrc', sub: '전역 · RHEL 계열은 .bashrc 가 불러옴' },
      { name: '~/.bash_logout', sub: '로그아웃 시' },
    ],
    options: [
      { label: '콘솔·SSH로 로그인', on: [0, 1], note: '먼저 /etc/profile, 그다음 홈에서 처음 발견되는 파일 하나를 읽습니다.' },
      { label: '터미널에서 새 탭 열기', on: [2, 3], note: '로그인을 거치지 않는 대화형 셸은 ~/.bashrc 를 읽고, RHEL 계열은 그 안에서 /etc/bashrc 를 불러옵니다.' },
      { label: '.bash_profile 안에서 .bashrc 를 불러올 때', on: [0, 1, 2, 3], note: '대부분의 배포판이 이렇게 써 두어 로그인 셸에서도 .bashrc 설정이 적용됩니다.' },
      { label: '로그아웃', on: [4], note: '로그아웃할 때 ~/.bash_logout 이 실행됩니다.' },
    ],
  },
  'w3d2-fdorder-linux-master-1': {
    boxes: [
      { name: 'stdout(1) → out.txt', sub: '파일로' },
      { name: 'stderr(2) → out.txt', sub: '파일로' },
      { name: 'stdout(1) → 화면', sub: '터미널' },
      { name: 'stderr(2) → 화면', sub: '터미널' },
    ],
    options: [
      { label: 'command > out.txt 2>&1', on: [0, 1], note: '먼저 1번을 파일로 돌리고, 2번을 1번이 가는 곳(파일)에 맞춥니다. 둘 다 파일로 갑니다.' },
      { label: 'command 2>&1 > out.txt', on: [0, 3], note: '2>&1 이 먼저라 2번은 그 시점의 1번(화면)을 따라갑니다. 뒤의 > 는 1번만 파일로 바꿔 stderr 는 화면에 남습니다.' },
      { label: 'command &> out.txt', on: [0, 1], note: 'bash 단축 표기로 > out.txt 2>&1 과 같습니다.' },
    ],
  },
  'w3d5-week-linux-master-1': {
    boxes: [
      { name: 'D1 내 환경', sub: 'export set env · profile bashrc' },
      { name: 'D2 데이터 흐름', sub: '> 2>&1 < | · * ? 따옴표' },
      { name: 'D3 작업 다루기', sub: 'alias history · & bg fg nohup' },
      { name: 'D4 스크립트', sub: '#! $1 $? [ ] · if for 함수' },
    ],
    options: [
      { label: '변수를 자식 셸에 넘기기 (export)', on: [0], note: 'export 한 환경 변수만 부모에서 자식으로 상속됩니다.' },
      { label: '에러까지 파일로 보내기 (> file 2>&1)', on: [1], note: '1번을 먼저 파일로 돌린 뒤 2번을 합쳐야 둘 다 파일로 갑니다.' },
      { label: '별칭을 영구 적용 (~/.bashrc)', on: [0, 2], note: 'alias 는 ~/.bashrc 에 적어 두어야 셸을 띄울 때마다 적용됩니다.' },
      { label: '터미널을 닫아도 작업 유지 (nohup cmd &)', on: [2], note: 'SIGHUP 을 무시하게 하고 &로 백그라운드에서 실행합니다.' },
      { label: '스크립트를 현재 셸에서 실행 (source)', on: [0, 3], note: 'source 는 현재 셸 안에서 읽어 변수와 함수를 그대로 남깁니다.' },
      { label: '직전 명령의 성패 확인 ($?)', on: [3], note: '종료 코드 0 이 성공이고 조건문이 이 값을 보고 분기합니다.' },
    ],
  },
};
