import { describe, expect, it } from 'vitest';
import { LABS } from './cli-lab/labs';
import { KUBE_LABS } from './kubectl-lab/labs';
import { LAB_CATALOG } from './labCatalog';
import { SHELL_DRILLS } from './shell-lab/drills';
import { SHELL_LABS } from './shell-lab/labs';
import { SQL_TASK_SETS } from './sql-lab/tasks';

describe('lab catalog', () => {
  it('lists every lab of both engines with the same code and title', () => {
    const engine = [
      ...SHELL_LABS.map((l) => ({ id: l.id, kind: 'linux', code: l.code, title: l.title })),
      ...SHELL_DRILLS.map((l) => ({ id: l.id, kind: 'practical', code: l.code, title: l.title })),
      ...SQL_TASK_SETS.map((l) => ({ id: l.id, kind: 'sql', code: l.code, title: l.title })),
      ...LABS.map((l) => ({ id: l.id, kind: 'aws', code: l.code, title: l.title })),
      ...KUBE_LABS.map((l) => ({ id: l.id, kind: 'k8s', code: l.code, title: l.title })),
    ];
    expect(LAB_CATALOG.map(({ id, kind, code, title }) => ({ id, kind, code, title }))).toEqual(engine);
  });

  it('has an intro and at least one related note for every lab', () => {
    for (const lab of LAB_CATALOG) {
      expect(lab.summary.length, lab.id).toBeGreaterThan(30);
      expect(lab.intro.length, lab.id).toBeGreaterThan(0);
      expect(lab.related.length, lab.id).toBeGreaterThan(0);
    }
  });
});
