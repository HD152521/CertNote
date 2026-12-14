import { cn } from '@/lib/cn';
import type { ClusterState } from '@/lib/kubectl-lab/state';
import type { KubeStrings } from './i18n';

// 터미널 아래 띠: 노드와 Pod 가 명령에 따라 어떻게 바뀌는지 한눈에 보여 준다.
export function ClusterStrip({ state, t }: { state: ClusterState; t: KubeStrings }) {
  const nodes = state.resources.filter((r) => r.kind === 'Node');
  const pods = state.resources.filter((r) => r.kind === 'Pod' && r.namespace !== 'kube-system');
  return (
    <div className="border-t border-border px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">{t.stripTitle}</span>
        <span className="text-[11.5px] text-fg-faint">{t.stripSub}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {nodes.map((n) => (
          <span key={n.name} className="rounded-md border border-border px-2 py-1 font-mono text-[11.5px] text-fg">
            {n.name}
            {n.unschedulable && <span className="ml-1.5 text-fg-muted">{t.cordoned}</span>}
            {!n.role && Boolean(n.taints?.length) && <span className="ml-1.5 text-fg-muted">{t.tainted}</span>}
          </span>
        ))}
      </div>
      {pods.length === 0 ? (
        <div className="mt-2 text-[12.5px] text-fg-faint">{t.stripEmpty}</div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          {pods.map((p) => (
            <span
              key={`${p.namespace}/${p.name}`}
              className={cn(
                'rounded-md border px-2 py-1 font-mono text-[11.5px]',
                p.status === 'Running' || p.status === 'Completed' ? 'border-border text-fg' : 'border-border-strong text-fg-muted',
              )}
            >
              {p.namespace}/{p.name} <span className="text-fg-faint">{p.status}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
