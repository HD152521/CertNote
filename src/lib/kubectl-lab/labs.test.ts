import { describe, expect, it } from 'vitest';
import { KUBE_LABS, type KubeLab } from './labs';
import { KUBE_LABS_EN_TEXT, kubeLabsFor } from './labsEn';
import { runCommand } from './run';
import { createInitialState } from './state';

const HANGUL = /[ㄱ-ㆎ가-힣]/;

const start = (lab: KubeLab) => createInitialState(lab.setup?.() ?? []);

describe('kubectl labs', () => {
  it('has three labs per certification with unique ids and codes', () => {
    for (const cert of ['CKA', 'CKAD', 'CKS']) expect(KUBE_LABS.filter((l) => l.cert === cert), cert).toHaveLength(3);
    expect(new Set(KUBE_LABS.map((l) => l.id)).size).toBe(KUBE_LABS.length);
    expect(new Set(KUBE_LABS.map((l) => l.code)).size).toBe(KUBE_LABS.length);
  });

  it.each(KUBE_LABS.map((l) => [l.id, l] as const))('%s is solvable step by step with its own answers', (_id, lab) => {
    let state = start(lab);
    const done = new Set<string>();
    for (const [i, step] of lab.steps.entries()) {
      expect(done.has(step.id), `${step.id} passed before its own answer`).toBe(false);
      for (const line of step.answer.split('\n')) {
        const result = runCommand(line, state, 'en');
        state = result.state;
        expect(result.stderr, line).not.toMatch(/^(error|Error|bash)/);
        for (const s of lab.steps) {
          if (s.isDone({ state, record: result.record, result })) done.add(s.id);
        }
      }
      expect(done.has(step.id), `step ${i + 1} ${step.id}`).toBe(true);
    }
  });

  it.each(KUBE_LABS.map((l) => [l.id, l] as const))('%s has no step that passes on a harmless command', (_id, lab) => {
    const result = runCommand('kubectl get nodes', start(lab), 'en');
    for (const s of lab.steps) expect(s.isDone({ state: result.state, record: result.record, result }), s.id).toBe(false);
  });
});

describe('kubeLabsFor', () => {
  it('returns the Korean labs unchanged for ko', () => {
    expect(kubeLabsFor('ko')).toBe(KUBE_LABS);
  });

  it('keeps ids, commands and grading identical in English', () => {
    kubeLabsFor('en').forEach((lab, i) => {
      expect(lab.id).toBe(KUBE_LABS[i].id);
      expect(lab.code).toBe(KUBE_LABS[i].code);
      expect(lab.steps.map((s) => s.answer)).toEqual(KUBE_LABS[i].steps.map((s) => s.answer));
      lab.steps.forEach((s, j) => expect(s.isDone).toBe(KUBE_LABS[i].steps[j].isDone));
    });
  });

  it('has English text for every lab and step with no Hangul', () => {
    for (const lab of KUBE_LABS) {
      expect(Object.keys(KUBE_LABS_EN_TEXT[lab.id].steps), lab.id).toEqual(lab.steps.map((s) => s.id));
    }
    expect(HANGUL.test(JSON.stringify(kubeLabsFor('en')))).toBe(false);
  });

  it('writes Korean guidance for every Korean step', () => {
    for (const lab of KUBE_LABS) {
      for (const s of lab.steps) for (const text of [s.title, s.task, s.takeaway]) expect(text, `${lab.id}/${s.id}`).toMatch(HANGUL);
    }
  });
});
