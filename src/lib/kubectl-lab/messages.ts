// 시뮬레이터가 덧붙이는 안내(kubectl 출력이 아니다). 두 언어를 나란히 둔다.
import type { Note } from './types';

export const NOTES = {
  shell: {
    ko: '연습장은 kubectl(또는 k) 명령만 실행해요. 화면 정리는 clear, 처음 상태로 되돌리기는 reset 이에요.',
    en: 'This lab only runs kubectl (or k). Use clear to clear the screen and reset to start over.',
  },
  unsupported: {
    ko: '연습장에는 YAML 편집기가 없어요. create·run·expose·set·scale·label 같은 명령형으로 풀어 보세요. 실제 시험에서는 --dry-run=client -o yaml 로 파일을 만들어 고친 뒤 apply 해요.',
    en: 'This simulator has no YAML editor. Use imperative commands such as create, run, expose, set, scale and label. In the real exam you can generate a file with --dry-run=client -o yaml, edit it and apply it.',
  },
  pipe: {
    ko: '파이프와 리다이렉션은 흉내 내지 않아요. -l, -o 옵션으로 걸러 보세요.',
    en: 'Pipes and redirection are not simulated. Filter with -l and -o instead.',
  },
  watch: {
    ko: '실제 kubectl 은 롤아웃이 끝날 때까지 기다려요. 연습장은 현재 상태를 한 번 보여 주고 멈춰요.',
    en: 'Real kubectl waits until the rollout finishes. This simulator prints the current state once and stops.',
  },
} satisfies Record<string, Note>;
