// UI strings for the kubectl lab component. Step panel and terminal chrome reuse cli-lab's strings.
export type KubeUiLang = 'ko' | 'en';

export interface KubeStrings {
  banner: string;
  simBadge: string;
  notice: string;
  inputLabel: string;
  placeholder: string;
  stripTitle: string;
  stripSub: string;
  stripEmpty: string;
  cordoned: string;
  tainted: string;
}

const ko: KubeStrings = {
  banner:
    'CertNote kubectl 연습장 — 브라우저 안에서 도는 시뮬레이터예요. 실제 클러스터가 아니에요.\n' +
    'kubectl help 명령 목록 · k 는 kubectl 별칭 · Tab 자동 완성 · ↑↓ 이전 명령 · clear 화면 정리 · reset 처음부터',
  simBadge: '시뮬레이터 · 실제 클러스터 아님',
  notice:
    '실제 Kubernetes 가 아니라 kubectl 의 일부 명령을 흉내 내는 시뮬레이터예요. 출력은 실제와 다를 수 있고, YAML 편집(apply·edit)은 지원하지 않아요.',
  inputLabel: 'kubectl 명령 입력',
  placeholder: 'kubectl get nodes · Tab 자동 완성',
  stripTitle: '클러스터 상태',
  stripSub: '노드와 default 외 네임스페이스를 포함한 Pod',
  stripEmpty: '아직 만든 Pod 가 없어요.',
  cordoned: '스케줄링 중지',
  tainted: 'taint',
};

const en: KubeStrings = {
  banner:
    'CertNote kubectl lab: a simulator that runs in your browser. It is not a real cluster.\n' +
    'Type kubectl help to list commands · k is an alias for kubectl · Tab to autocomplete · Up/Down for previous commands · clear to clear the screen · reset to start over',
  simBadge: 'Simulator · not a real cluster',
  notice:
    'This is a simulator that imitates a subset of kubectl, not a real Kubernetes cluster. Output can differ from the real thing, and YAML editing (apply, edit) is not supported.',
  inputLabel: 'Enter a kubectl command',
  placeholder: 'kubectl get nodes · Tab to autocomplete',
  stripTitle: 'Cluster state',
  stripSub: 'Nodes, and Pods from every namespace except kube-system',
  stripEmpty: 'No Pods yet.',
  cordoned: 'cordoned',
  tainted: 'taint',
};

export function kubeStrings(lang: KubeUiLang): KubeStrings {
  return lang === 'en' ? en : ko;
}
