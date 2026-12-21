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
  'w4d2-susudo-linux-master-1': {
    nodes: [
      { name: '사용자', sub: '명령을 치는 사람' },
      { name: '대상 사용자 암호', sub: 'su 가 묻는 것' },
      { name: '자기 암호', sub: 'sudo 가 묻는 것' },
      { name: '/etc/sudoers', sub: '위임된 명령 목록' },
    ],
    steps: [
      { active: [0, 1], text: 'su 는 전환할 대상 사용자의 암호를 묻고, 통과하면 그 사람이 됩니다' },
      { active: [0, 2], text: 'sudo 는 실행하는 사람 자신의 암호를 묻습니다' },
      { active: [2, 3], text: 'sudoers 에 위임된 명령인지 확인합니다' },
      { active: [0, 3], text: '허용된 명령만 빌려 실행하므로 root 암호를 공유하지 않아도 됩니다' },
    ],
  },
  'w4d3-umask-linux-master-1': {
    nodes: [
      { name: '파일 최대 666', sub: 'rw-rw-rw- · x 는 기본 부여 안 함' },
      { name: '디렉터리 최대 777', sub: 'rwxrwxrwx · 진입에 x 필요' },
      { name: 'umask 027', sub: '켜진 비트가 끌 권한' },
      { name: '파일 결과 640', sub: 'rw-r-----' },
      { name: '디렉터리 결과 750', sub: 'rwxr-x---' },
    ],
    steps: [
      { active: [2], text: 'umask 는 권한을 부여하는 것이 아니라 제거(마스킹)합니다' },
      { active: [0], text: '파일은 실행 권한이 빠진 666 에서 출발합니다' },
      { active: [1], text: '디렉터리는 진입에 x 가 필요해 777 에서 출발합니다' },
      { active: [0, 2, 3], text: '파일은 666 & ~027 = 640 이 됩니다' },
      { active: [1, 2, 4], text: '디렉터리는 777 & ~027 = 750 이 됩니다' },
    ],
  },
  'w4d4-acl-linux-master-1': {
    nodes: [
      { name: '소유자', sub: 'owner 권한' },
      { name: 'named user ACL', sub: '이름이 붙은 사용자 항목' },
      { name: '소유 그룹 · named group', sub: '그중 해당하는 권한' },
      { name: 'other', sub: '아무에도 안 맞을 때' },
      { name: 'mask', sub: 'named 항목과 그룹 권한의 상한선' },
    ],
    steps: [
      { active: [0], text: '사용자가 소유자면 owner 권한이 먼저 적용됩니다' },
      { active: [1, 4], text: 'named user ACL 에 있으면 그 항목을 적용하되 mask 로 제한됩니다' },
      { active: [2, 4], text: '소유 그룹이거나 named group ACL 에 있으면 그중 적용하며 mask 로 제한됩니다' },
      { active: [3], text: '아무에도 안 맞으면 other 권한이 적용됩니다' },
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
  'w4d1-files-linux-master-1': {
    boxes: [
      { name: '/etc/passwd', sub: '7필드 · 644 · 신원' },
      { name: '/etc/shadow', sub: '9필드 · 000/400 · 해시와 수명' },
      { name: '/etc/group', sub: '4필드 · 644 · 보조 멤버' },
      { name: '/etc/gshadow', sub: '4필드 · 400 · 그룹 암호와 관리자' },
    ],
    options: [
      { label: '로그인 셸과 홈 디렉터리', on: [0], note: 'passwd 의 6번째(홈)와 7번째(셸) 필드입니다.' },
      { label: '암호 해시($6$ ...)', on: [1], note: '해시는 passwd 가 아닌 shadow 의 2번째 필드에 있습니다.' },
      { label: '암호 수명 Min · Max · Warn', on: [1], note: 'shadow 의 4~6번째 필드입니다. 날짜는 1970-01-01 부터의 경과 일수입니다.' },
      { label: '사용자의 기본 그룹 번호(GID)', on: [0, 2], note: 'passwd 4번째 필드의 GID 가 group 의 GID 와 매칭됩니다.' },
      { label: '보조 그룹 멤버 목록', on: [2], note: 'group 의 4번째 필드는 보조 그룹 멤버만 나열합니다.' },
      { label: '그룹 암호와 그룹 관리자', on: [3], note: '실제 그룹 암호 해시와 관리자 목록은 gshadow 에 있습니다.' },
      { label: '짝 파일 정합성 검사 (pwck, grpck)', on: [0, 1, 2, 3], note: 'passwd↔shadow 는 pwck, group↔gshadow 는 grpck 로 검사합니다.' },
    ],
  },
  'w4d2-pamflag-linux-master-1': {
    boxes: [
      { name: 'required', sub: '실패해도 끝까지 실행' },
      { name: 'requisite', sub: '실패하면 즉시 중단' },
      { name: 'sufficient', sub: '성공하면 즉시 성공' },
      { name: 'optional', sub: '영향 없음' },
    ],
    options: [
      { label: '실패 시 최종 실패가 확정되지만 나머지 모듈은 끝까지 실행', on: [0], note: 'required 는 어느 단계에서 틀렸는지 드러내지 않고 뒤 모듈을 마저 실행합니다.' },
      { label: '실패 시 즉시 중단하고 실패 반환', on: [1], note: 'requisite 는 실패하면 바로 끊습니다.' },
      { label: '성공하면 아래 같은 타입 모듈을 실행하지 않고 성공 반환', on: [2], note: '앞선 required 실패가 없을 때만 해당합니다. 아래 검증이 무력화되므로 스택 순서가 곧 정책입니다.' },
      { label: '성공해도 실패해도 결과에 영향 없음', on: [3], note: '그 타입에 하나뿐일 때만 결과에 반영됩니다.' },
      { label: '성공하면 계속 진행', on: [0, 1], note: 'required 와 requisite 모두 성공하면 다음 모듈로 넘어갑니다.' },
    ],
  },
  'w4d4-special-linux-master-1': {
    boxes: [
      { name: 'SetUID (4)', sub: 'owner x 자리 → s' },
      { name: 'SetGID (2)', sub: 'group x 자리 → s' },
      { name: 'Sticky (1)', sub: 'other x 자리 → t' },
    ],
    options: [
      { label: '/usr/bin/passwd (-rwsr-xr-x)', on: [0], note: '누가 실행하든 소유자(root) 권한으로 동작해 shadow 를 수정할 수 있습니다.' },
      { label: '/tmp (drwxrwxrwt, 1777)', on: [2], note: '모두 쓸 수 있지만 남의 파일은 삭제할 수 없습니다.' },
      { label: 'chmod 2775 /project 로 협업 디렉터리', on: [1], note: '그 안에 만든 파일의 그룹이 디렉터리의 그룹으로 상속됩니다.' },
      { label: 'chmod 6755 program', on: [0, 1], note: 'SetUID(4)와 SetGID(2)를 함께 거는 값입니다.' },
      { label: '대문자 S 또는 T 로 보일 때', on: [0, 1, 2], note: '특수 권한은 켜졌지만 그 자리에 실행 권한이 없다는 경고 신호입니다.' },
    ],
  },
  'w4d5-week-linux-master-1': {
    boxes: [
      { name: '계정 파일', sub: 'passwd · shadow · group · gshadow' },
      { name: '관리 명령', sub: 'useradd · usermod · chage · su · sudo' },
      { name: '권한 산수', sub: 'rwx · 8진수 · chmod · umask' },
      { name: '특수 권한 · ACL', sub: 'SetUID · SetGID · Sticky · setfacl' },
    ],
    options: [
      { label: 'UID 0 계정 점검', on: [0], note: 'awk 로 passwd 의 3번 필드가 0 인 계정을 찾습니다. root 만 나와야 정상입니다.' },
      { label: 'usermod -aG 로 보조 그룹 추가', on: [1], note: '-a 를 빠뜨리면 기존 보조 그룹이 통째로 교체됩니다.' },
      { label: 'umask 022 → 파일 644, 디렉터리 755', on: [2], note: '파일은 666, 디렉터리는 777에서 출발해 umask 비트를 끕니다.' },
      { label: 'find / -perm -4000 으로 SetUID 점검', on: [3], note: '의도치 않은 SetUID 바이너리를 찾는 보안 감사 명령입니다.' },
      { label: '신규 직원 첫 로그인 때 암호 강제 변경', on: [0, 1], note: 'chage -d 0 으로 shadow 의 마지막 변경일을 0 으로 만듭니다.' },
      { label: 'SetGID 협업 디렉터리 구축', on: [1, 2, 3], note: '그룹 생성(Day 2)과 권한(Day 3), SetGID 2775(Day 4)가 함께 쓰입니다.' },
    ],
  },
};
