import { describe, expect, it } from 'vitest';
import { complete } from './complete';
import { runCommand } from './run';
import { createInitialState, type ClusterState } from './state';

function session(start: ClusterState = createInitialState()) {
  let state = start;
  const run = (line: string, lang: 'ko' | 'en' = 'en') => {
    const r = runCommand(line, state, lang);
    state = r.state;
    return r;
  };
  return { run, state: () => state };
}
const out = (s: ReturnType<typeof session>, line: string) => {
  const r = s.run(line);
  expect(r.stderr, line).toBe('');
  return r.stdout;
};

describe('get', () => {
  it('lists nodes and accepts the k alias', () => {
    const s = session();
    expect(out(s, 'k get nodes')).toMatch(/NAME\s+STATUS\s+ROLES\s+AGE\s+VERSION/);
    expect(out(s, 'kubectl get no -o wide')).toContain('INTERNAL-IP');
    expect(out(s, 'kubectl get ns')).toContain('kube-system');
  });

  it('reports an empty namespace, unknown types and missing objects like kubectl', () => {
    const s = session();
    expect(s.run('kubectl get pods').stderr).toBe('No resources found in default namespace.');
    expect(s.run('kubectl get foo').stderr).toBe(`error: the server doesn't have a resource type "foo"`);
    const r = s.run('kubectl get pod nope');
    expect(r.stderr).toBe('Error from server (NotFound): pods "nope" not found');
    expect(r.exitCode).toBe(1);
  });

  it('shows all namespaces with -A and selects by label', () => {
    const s = session();
    expect(out(s, 'kubectl get pods -A')).toMatch(/NAMESPACE\s+NAME/);
    out(s, 'kubectl run a --image=nginx --labels=tier=front');
    out(s, 'kubectl run b --image=nginx');
    const list = out(s, 'kubectl get pods -l tier=front');
    expect(list).toContain('a ');
    expect(list).not.toMatch(/^b /m);
    expect(out(s, 'kubectl get pods -o name')).toBe('pod/a\npod/b');
    expect(out(s, 'kubectl get pod a -o yaml')).toContain('kind: Pod');
    expect(JSON.parse(out(s, 'kubectl get pod a -o json')).metadata.name).toBe('a');
  });
});

describe('workloads', () => {
  it('creates a deployment, scales it and keeps state immutable', () => {
    const before = createInitialState();
    const snapshot = JSON.stringify(before);
    const s = session(before);
    expect(out(s, 'kubectl create deployment web --image=nginx:1.27 --replicas=2')).toBe('deployment.apps/web created');
    expect(JSON.stringify(before)).toBe(snapshot);
    expect(out(s, 'kubectl get deploy web')).toMatch(/web\s+2\/2\s+2\s+2/);
    expect(out(s, 'kubectl scale deploy/web --replicas=4')).toBe('deployment.apps/web scaled');
    expect(out(s, 'kubectl get pods').split('\n')).toHaveLength(5);
  });

  it('keeps old pods during a broken rolling update and rolls back', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx:1.27 --replicas=3');
    expect(out(s, 'kubectl set image deployment/web nginx=nginx:9.99-nope')).toBe('deployment.apps/web image updated');
    expect(out(s, 'kubectl get pods')).toContain('ImagePullBackOff');
    expect(out(s, 'kubectl get deploy web')).toMatch(/3\/3\s+1\s+3/);
    expect(s.run('kubectl rollout status deploy/web').exitCode).toBe(1);
    expect(out(s, 'kubectl rollout history deploy/web')).toMatch(/1\s+<none>\n2\s+<none>/);
    expect(out(s, 'kubectl rollout undo deploy/web')).toBe('deployment.apps/web rolled back');
    expect(out(s, 'kubectl rollout status deploy/web')).toBe('deployment "web" successfully rolled out');
    expect(out(s, 'kubectl get pods')).not.toContain('ImagePullBackOff');
    expect(out(s, 'kubectl rollout history deploy/web')).toMatch(/2\s+<none>\n3\s+<none>/);
  });

  it('exposes a deployment and computes endpoints', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx --replicas=2');
    expect(out(s, 'kubectl expose deploy web --port=80 --target-port=80 --type=NodePort')).toBe('service/web exposed');
    expect(out(s, 'kubectl get svc web')).toMatch(/NodePort\s+10\.\d+\.\d+\.\d+\s+<none>\s+80:3\d{4}\/TCP/);
    expect(out(s, 'kubectl describe svc web')).toMatch(/Endpoints:\s+10\.244\.\S+:80,10\.244\./);
    expect(out(s, 'kubectl create service clusterip db --tcp=5432:5432')).toBe('service/db created');
  });

  it('prints a manifest without creating anything on --dry-run=client', () => {
    const s = session();
    const yaml = out(s, 'kubectl run web --image=nginx --port=80 --dry-run=client -o yaml');
    expect(yaml).toContain('apiVersion: v1');
    expect(yaml).toContain('containerPort: 80');
    expect(out(s, 'kubectl create deploy d --image=nginx --dry-run=client')).toBe('deployment.apps/d created (dry run)');
    expect(s.run('kubectl get pods').stderr).toContain('No resources found');
  });

  it('sets resources and service accounts', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx');
    out(s, 'kubectl create sa runner');
    expect(out(s, 'kubectl set serviceaccount deploy web runner')).toBe('deployment.apps/web serviceaccount updated');
    expect(out(s, 'kubectl set resources deploy web --requests=cpu=100m,memory=64Mi --limits=memory=128Mi')).toBe(
      'deployment.apps/web resource requirements updated',
    );
    const yaml = out(s, 'kubectl get deploy web -o yaml');
    expect(yaml).toContain('serviceAccountName: runner');
    expect(yaml).toContain('memory: 128Mi');
    const pod = out(s, 'kubectl get pods -o name').split('/')[1];
    expect(out(s, `kubectl describe pod ${pod}`)).toContain('cpu:     100m');
  });

  it('labels, annotates and refuses to overwrite without --overwrite', () => {
    const s = session();
    out(s, 'kubectl run a --image=nginx');
    expect(out(s, 'kubectl label pod a env=dev')).toBe('pod/a labeled');
    expect(s.run('kubectl label pod a env=prod').stderr).toContain(`'env' already has a value (dev), and --overwrite is false`);
    out(s, 'kubectl label pod a env=prod --overwrite');
    out(s, 'kubectl annotate pod a note="hello world"');
    expect(out(s, 'kubectl describe pod a')).toContain('note: hello world');
    out(s, 'kubectl label pod a env-');
    expect(out(s, 'kubectl get pod a --show-labels')).not.toContain('env=prod');
  });

  it('runs jobs and cronjobs and reads logs', () => {
    const s = session();
    expect(out(s, "kubectl create job hello --image=busybox -- sh -c 'echo hi from job'")).toBe('job.batch/hello created');
    expect(out(s, 'kubectl logs job/hello')).toBe('hi from job');
    expect(out(s, 'kubectl get jobs')).toMatch(/hello\s+Complete\s+1\/1/);
    expect(out(s, 'kubectl create cronjob tick --image=busybox --schedule="*/5 * * * *" -- date')).toBe('cronjob.batch/tick created');
    expect(out(s, 'kubectl create job now --from=cronjob/tick')).toBe('job.batch/now created');
  });

  it('deletes, and owned pods come back', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx');
    const pod = out(s, 'kubectl get pods -o name');
    expect(out(s, `kubectl delete ${pod}`)).toMatch(/^pod "web-.*" deleted/);
    expect(out(s, 'kubectl get pods -o name')).not.toBe(pod);
    expect(out(s, 'kubectl delete deployment web')).toBe('deployment.apps "web" deleted from default namespace');
    expect(s.run('kubectl get pods').stderr).toContain('No resources found');
  });
});

describe('nodes', () => {
  it('cordons, drains and uncordons', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx --replicas=4');
    expect(out(s, 'kubectl cordon node01')).toBe('node/node01 cordoned');
    expect(out(s, 'kubectl get nodes')).toContain('Ready,SchedulingDisabled');
    expect(s.run('kubectl drain node01').stderr).toContain('--ignore-daemonsets');
    expect(s.run('kubectl drain node01 --ignore-daemonsets').stdout).toContain('node/node01 drained');
    expect(out(s, 'kubectl get pods -o wide')).not.toContain('node01');
    expect(out(s, 'kubectl uncordon node01')).toBe('node/node01 uncordoned');
  });

  it('refuses to drain unmanaged pods without --force', () => {
    const s = session();
    out(s, 'kubectl run solo --image=nginx');
    const node = out(s, 'kubectl get pod solo -o wide').includes('node01') ? 'node01' : 'node02';
    expect(s.run(`kubectl drain ${node} --ignore-daemonsets`).stderr).toContain('--force');
    expect(s.run(`kubectl drain ${node} --ignore-daemonsets --force`).stdout).toContain('drained');
  });

  it('taints and leaves pods Pending when nothing is schedulable', () => {
    const s = session();
    expect(out(s, 'kubectl taint nodes node01 node02 team=a:NoSchedule')).toBe('node/node01 tainted\nnode/node02 tainted');
    out(s, 'kubectl run a --image=nginx');
    expect(out(s, 'kubectl get pod a')).toContain('Pending');
    expect(out(s, 'kubectl describe pod a')).toContain('FailedScheduling');
    out(s, 'kubectl taint node node01 team=a:NoSchedule-');
    expect(out(s, 'kubectl get pod a')).toContain('Running');
  });

  it('shows usage with top', () => {
    const s = session();
    expect(out(s, 'kubectl top nodes')).toContain('CPU(cores)');
    expect(out(s, 'kubectl top pods -A')).toContain('MEMORY(bytes)');
  });
});

describe('RBAC', () => {
  it('creates roles and bindings and answers auth can-i', () => {
    const s = session();
    out(s, 'kubectl create ns team-a');
    out(s, 'kubectl create sa viewer -n team-a');
    const as = '--as=system:serviceaccount:team-a:viewer -n team-a';
    expect(s.run(`kubectl auth can-i list pods ${as}`).stdout).toBe('no');
    out(s, 'kubectl create role reader --verb=get,list --resource=pods -n team-a');
    out(s, 'kubectl create rolebinding rb --role=reader --serviceaccount=team-a:viewer -n team-a');
    expect(out(s, `kubectl auth can-i list pods ${as}`)).toBe('yes');
    expect(s.run(`kubectl auth can-i delete pods ${as}`).exitCode).toBe(1);
    expect(s.run('kubectl auth can-i list pods --as=system:serviceaccount:team-a:viewer').stdout).toBe('no');
    out(s, 'kubectl create clusterrole nr --verb=list --resource=nodes');
    out(s, 'kubectl create clusterrolebinding nb --clusterrole=nr --user=jane');
    expect(out(s, 'kubectl auth can-i list nodes --as=jane')).toBe('yes');
    expect(out(s, 'kubectl auth can-i delete nodes')).toBe('yes');
  });
});

describe('secrets, configmaps and errors', () => {
  it('stores secret values base64 encoded', () => {
    const s = session();
    out(s, 'kubectl create secret generic db --from-literal=password=s3cret');
    expect(out(s, 'kubectl get secret db -o yaml')).toContain('password: czNjcmV0');
    expect(out(s, 'kubectl describe secret db')).toContain('password:  6 bytes');
    out(s, 'kubectl create cm app --from-literal=A=1 --from-literal=B=2');
    expect(out(s, 'kubectl get cm app')).toMatch(/app\s+2/);
  });

  it.each(['kubectl apply -f x.yaml', 'kubectl edit deploy web', 'kubectl create -f x.yaml', 'kubectl exec -it a -- sh'])(
    'says %s is not supported in this simulator',
    (line) => {
      const r = session().run(line);
      expect(r.exitCode).not.toBe(0);
      expect(r.stderr).toContain('not supported in this simulator');
    },
  );

  it('uses kubectl wording for bad input', () => {
    const s = session();
    expect(s.run('kubectl frobnicate').stderr).toContain('error: unknown command "frobnicate" for "kubectl"');
    expect(s.run('kubectl get pods --bogus').stderr).toContain('error: unknown flag: --bogus');
    expect(s.run('kubectl run a').stderr).toBe('error: required flag(s) "image" not set');
    expect(s.run('kubectl create deploy a --image=nginx -n none').stderr).toBe('Error from server (NotFound): namespaces "none" not found');
    s.run('kubectl create ns x');
    expect(s.run('kubectl create ns x').stderr).toBe('Error from server (AlreadyExists): namespaces "x" already exists');
    expect(s.run('vim a').exitCode).toBe(127);
    expect(s.run('kubectl get pods | grep a').stderr).toContain('not supported in this simulator');
  });

  it('adds notes in the requested language only', () => {
    const s = session();
    expect(s.run('vim', 'ko').note).toMatch(/[가-힣]/);
    expect(s.run('vim', 'en').note).not.toMatch(/[가-힣]/);
  });
});

describe('completion', () => {
  it('completes verbs, resource types and names', () => {
    const state = createInitialState();
    expect(complete('kub', state).line).toBe('kubectl ');
    expect(complete('kubectl desc', state).line).toBe('kubectl describe ');
    expect(complete('kubectl get depl', state).line).toBe('kubectl get deployments ');
    expect(complete('kubectl cordon node0', state).candidates).toEqual(['node01', 'node02']);
  });
});

describe('review regressions', () => {
  it('does not hang when more Pods are created than one subnet holds', () => {
    const s = session();
    for (let i = 0; i < 6; i += 1) out(s, `kubectl create deploy d${i} --image=nginx --replicas=50`);
    expect(out(s, 'kubectl get pods')).toContain('d5-');
  });

  it('accepts a short flag with an attached key=value', () => {
    const s = session();
    out(s, 'kubectl run web --image=nginx --labels=app=web');
    expect(out(s, 'kubectl get pods -lapp=web')).toContain('web');
  });

  it('treats Object.prototype names as unknown input', () => {
    const s = session();
    expect(s.run('kubectl __proto__').exitCode).toBe(1);
    expect(s.run('kubectl constructor').exitCode).toBe(1);
    expect(s.run('kubectl create service constructor x --tcp=80').exitCode).toBe(1);
  });

  it('schedules user Pods created in kube-system', () => {
    const s = session();
    out(s, 'kubectl create deploy sys --image=nginx -n kube-system');
    expect(out(s, 'kubectl get pods -n kube-system')).not.toContain('Pending');
  });

  it('rejects a non-numeric target port', () => {
    const s = session();
    out(s, 'kubectl create deploy web --image=nginx');
    expect(s.run('kubectl expose deploy web --port=80 --target-port=abc').exitCode).toBe(1);
  });
});
