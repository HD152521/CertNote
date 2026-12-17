// 개념별 강의의 움직이는 그림 내용. 이름은 마크다운의 ```demo 블록에 적는 값이다.

export interface Box {
  name: string;
  sub: string;
}

export interface FlowData {
  nodes: Box[];
  /** active: 이 동작에서 강조할 nodes 의 순번. */
  steps: { active: number[]; text: string }[];
}

export interface PickData {
  boxes: Box[];
  /** on: 이 항목을 고르면 살아나는 boxes 의 순번. */
  options: { label: string; on: number[]; note: string }[];
}

export const FLOWS: Record<string, FlowData> = {
  'instance-profile': {
    nodes: [
      { name: 'EC2의 애플리케이션', sub: 'AWS SDK, 저장한 키 없음' },
      { name: 'IMDSv2', sub: '169.254.169.254' },
      { name: 'IAM 역할', sub: '인스턴스 프로파일로 연결' },
      { name: 'S3 버킷', sub: '접근 대상' },
    ],
    steps: [
      { active: [0, 1], text: 'SDK가 PUT으로 IMDSv2 세션 토큰을 먼저 받습니다' },
      { active: [1, 2], text: 'IMDS가 연결된 역할의 임시 자격 증명을 내어 줍니다' },
      { active: [0, 3], text: 'SDK가 그 임시 키로 요청에 서명해 S3를 호출합니다' },
      { active: [0, 1], text: '만료가 가까워지면 SDK가 새 자격 증명을 다시 받습니다' },
    ],
  },
};

export const PICKS: Record<string, PickData> = {
  'iam-entities': {
    boxes: [
      { name: 'User', sub: '사람·앱의 영구 신원' },
      { name: 'Group', sub: 'User 묶음' },
      { name: 'Role', sub: '잠시 빌리는 신원' },
      { name: 'Policy', sub: '권한을 적은 JSON' },
    ],
    options: [
      { label: 'User', on: [0, 1, 3], note: 'User는 Group에 속할 수 있고 Policy를 직접 붙일 수도 있습니다. 비밀번호와 Access Key는 오래 갑니다.' },
      { label: 'Group', on: [0, 1, 3], note: 'Group은 User를 담는 통입니다. 로그인할 수 없고, Group 안에 Group을 넣을 수 없습니다.' },
      { label: 'Role', on: [2, 3], note: 'Role은 EC2·Lambda·다른 계정·IdP가 STS로 빌려 임시 자격 증명을 받습니다.' },
      { label: 'Policy', on: [0, 1, 2, 3], note: 'Policy는 User·Group·Role에 붙어 무엇을 할 수 있는지 정합니다.' },
    ],
  },
};
