import { describe, expect, it } from 'vitest';
import { nextCommands, runIncident, startIncident } from './homeIncident';
import { INITIAL_INCIDENT } from './homeIncidentView';

const play = (lines: string[]) => lines.reduce((inc, line) => runIncident(inc, line, 'ko'), startIncident());

describe('홈 장애 시나리오', () => {
  it('처음에는 web Pod 3개가 모두 이미지를 못 받는다', () => {
    const inc = startIncident();
    expect(inc.pods.map((p) => p.status)).toEqual(['ImagePullBackOff', 'ImagePullBackOff', 'ImagePullBackOff']);
    expect(inc.stage).toBe(0);
    expect(inc.solved).toBe(false);
  });

  it('시뮬레이터 없이 그리는 첫 화면이 실제 시작 상태와 같고, 거기서 바로 명령을 받는다', () => {
    expect(INITIAL_INCIDENT.pods.map((p) => p.status)).toEqual(startIncident().pods.map((p) => p.status));
    expect(runIncident(INITIAL_INCIDENT, 'kubectl get pods', 'ko').stage).toBe(1);
  });

  it('안내 명령만 차례로 눌러도 복구된다', () => {
    let inc = startIncident();
    for (let i = 0; i < 3; i += 1) inc = runIncident(inc, nextCommands(inc)[0], 'ko');
    expect(inc.solved).toBe(true);
    expect(inc.stage).toBe(3);
    expect(inc.count).toBe(3);
    expect(inc.pods.every((p) => p.status === 'Running')).toBe(true);
  });

  it('틀린 명령은 오류를 보여 주고 상태를 바꾸지 않는다', () => {
    const inc = play(['kubectl set image deployment/web web=nginx:1.27']);
    expect(inc.solved).toBe(false);
    expect(inc.log.at(-1)?.kind).not.toBe('cmd');
  });

  it('clear 는 화면만 지우고 reset 은 처음으로 돌린다', () => {
    const broken = play(['kubectl delete deployment web']);
    expect(broken.pods).toHaveLength(0);
    expect(runIncident(broken, 'clear', 'ko').log).toHaveLength(0);
    expect(runIncident(broken, 'reset', 'ko').pods).toHaveLength(3);
  });

  it('Pod 가 아닌 조회는 단계를 올리지 않는다', () => {
    expect(play(['kubectl get ns']).stage).toBe(0);
    expect(play(['kubectl describe node node01']).stage).toBe(0);
  });

  it('빈 입력은 세지 않고, 입력 객체를 바꾸지 않는다', () => {
    const inc = startIncident();
    expect(runIncident(inc, '   ', 'ko')).toBe(inc);
    runIncident(inc, 'kubectl get pods', 'ko');
    expect(inc.count).toBe(0);
    expect(inc.log).toHaveLength(0);
  });
});
