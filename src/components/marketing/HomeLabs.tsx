import Link from 'next/link';
import type { Language } from '@/lib/i18n';
import { pick } from '@/lib/strings/dict';
import { homeStrings } from '@/lib/strings/home';

const LABS = [
  { id: 'linux-perm-basics', sample: '$ chmod 750 deploy.sh', name: 'Linux' },
  { id: 'sql-select-basics', sample: 'SELECT * FROM emp;', name: 'SQL' },
  { id: 's3-first-bucket', sample: '$ aws s3 ls', name: 'AWS CLI' },
  { id: 'k8s-cka-rollout', sample: '$ kubectl get nodes', name: 'Kubernetes' },
];

// 브라우저에서 바로 치는 실습 네 갈래의 입구.
export function HomeLabs({ lang }: { lang: Language }) {
  const s = pick(homeStrings, lang);
  const base = lang === 'en' ? '/en/lab' : '/lab';
  return (
    <section aria-labelledby="home-labs-heading" className="space-y-3">
      <h2 id="home-labs-heading" className="text-xl font-bold tracking-tight">{s.labsHeading}</h2>
      <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {LABS.map((lab) => (
          <li key={lab.id} className="min-w-0 bg-bg-subtle">
            <Link href={`${base}/${lab.id}`} className="block p-4 transition-colors hover:bg-bg-elevated focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
              <span className="block truncate font-mono text-xs text-accent">{lab.sample}</span>
              <span className="mt-1.5 block font-semibold">{lab.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
