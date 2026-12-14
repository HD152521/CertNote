// English text for the kubectl labs. Ids, order, commands and grading (isDone) come from the Korean
// KUBE_LABS untouched; only the human-readable strings are replaced here.
import { KUBE_LABS, type KubeLab } from './labs';

interface StepText {
  title: string;
  task: string;
  hint: string;
  takeaway: string;
}

interface LabText {
  title: string;
  steps: Record<string, StepText>;
}

const t = (title: string, task: string, hint: string, takeaway: string): StepText => ({ title, task, hint, takeaway });

const EN: Record<string, LabText> = {
  'k8s-cka-rollout': {
    title: 'CKA · Deploy, roll out and roll back',
    steps: {
      create: t('Create a Deployment with 3 replicas', 'In the default namespace, create a web Deployment from nginx:1.27 with 3 replicas.', 'kubectl create deployment accepts both --image and --replicas.', 'On the exam, check whether kubectl create can do it in one line before writing YAML by hand. It saves the most time.'),
      expose: t('Expose it with a Service', 'Expose the web Deployment as a ClusterIP Service on port 80.', 'kubectl expose deployment ... --port=80', 'expose copies the selector from the Deployment, which prevents the "no endpoints" mistake you get from typing selectors by hand.'),
      break: t('Update to a wrong tag', 'Simulate someone shipping a typo: change the image of the nginx container in web to nginx:1.99-typo.', 'kubectl set image deployment/<name> <container>=<image>', 'When new Pods cannot pull the image, the rolling update stalls and the old Pods keep serving. You get no outage, but the rollout never finishes.'),
      history: t('Check the rollout history', 'Look at the Pod status with get pods, then print the rollout history of web.', 'The rollout subcommands are status, history and undo.', 'For ImagePullBackOff, read the Events in describe pod. Check history before rolling back so you know which revision you are going to.'),
      undo: t('Roll back', 'Roll web back to the previous revision and confirm all 3 Pods are Running.', 'kubectl rollout undo', 'undo redeploys an old revision under a new number. Use --to-revision=N to pick a specific one.'),
    },
  },
  'k8s-cka-node': {
    title: 'CKA · Node maintenance: cordon, drain, taint',
    steps: {
      cordon: t('Stop new Pods from landing', 'node01 is about to be serviced. Mark it so no new Pods are scheduled there, leaving existing Pods alone.', 'cordon only blocks scheduling.', 'A cordoned node shows SchedulingDisabled in STATUS. Existing Pods keep running.'),
      drain: t('Evict the Pods', 'Move the Pods off node01. If you get an error, read which option the message asks for.', 'Pods created by a DaemonSet need --ignore-daemonsets.', 'drain includes cordon. Pods without a controller also need --force, and Pods using emptyDir need --delete-emptydir-data.'),
      uncordon: t('Maintenance done', 'The maintenance is over. Let node01 accept Pods again.', 'It is the opposite of cordon.', 'The last step of an upgrade task is almost always uncordon, and forgetting it costs points. Evicted Pods do not move back on their own.'),
      taint: t('Taint node02', 'Add a taint to node02 with key dedicated, value batch and effect NoSchedule.', 'kubectl taint nodes <node> key=value:Effect', 'A taint repels Pods, and a Pod needs a toleration to stay. To remove it, repeat the expression with a trailing -.'),
    },
  },
  'k8s-cka-troubleshoot': {
    title: 'CKA · Troubleshoot a service that does not answer',
    steps: {
      find: t('Find the failing Pods', 'The api service in the shop namespace does not answer. Start with the Pod status.', 'Add -n shop, or use -A to see everything.', 'Check the namespace named in the task first. Without -n you only see "No resources found".'),
      describe: t('Read the cause', 'Describe one of the Pods and find the cause in Events.', 'kubectl describe pod -n shop -l app=api', 'Do not fix things from STATUS alone. Events separate a wrong image name from a scheduling or mount failure.'),
      image: t('Fix the image', 'Fix the typo in the tag so the image is nginx:1.27-alpine. The container is named nginx.', 'kubectl set image with -n shop', 'Fix the Deployment that creates the Pod, not the Pod. Deleting a Pod only recreates it with the same settings.'),
      service: t('Fix the Service with no endpoints', 'The Pods are Running but the Service has no endpoints. Check the selector and recreate Service api correctly on port 80.', 'Look at Selector with describe svc, then deleting it and running expose is the fastest fix.', 'When Pods are healthy but you cannot connect, look at endpoints first. If they are empty, the selector almost always disagrees with the Pod labels.'),
    },
  },
  'k8s-ckad-config': {
    title: 'CKAD · ConfigMaps, Secrets and environment variables',
    steps: {
      ns: t('Create a working namespace', 'Create the dev namespace.', 'kubectl create namespace', 'Most exam tasks name a namespace. Remember -n on every command that follows.'),
      configmap: t('Create a ConfigMap', 'In dev, create a ConfigMap app-config with APP_MODE=prod.', '--from-literal=key=value', 'Use --from-file for files and --from-env-file for env files. This simulator only imitates --from-literal.'),
      secret: t('Create a Secret', 'In dev, create a generic Secret db-secret with a DB_PASSWORD key (any practice string).', 'kubectl create secret generic <name> --from-literal=...', 'Secret values are only base64 encoded, not encrypted. Anyone who can read the Secret can decode them.'),
      run: t('Run a Pod with an environment variable', 'In dev, create a web Pod from nginx:1.27 with the environment variable APP_MODE=prod and the label tier=frontend.', 'Use --env and --labels with kubectl run.', 'Injecting a whole ConfigMap needs envFrom, which run cannot do. Generate a skeleton with --dry-run=client -o yaml and add envFrom.'),
      inspect: t('Look at the stored value', 'Print db-secret as YAML and see how the value is stored.', 'get with -o yaml', 'Values under data are base64. In the exam you often extract one with jsonpath and pipe it to base64 -d.'),
    },
  },
  'k8s-ckad-jobs': {
    title: 'CKAD · Jobs and CronJobs',
    steps: {
      job: t('A one-off Job', 'Create a Job named hello from busybox whose container runs echo hello-ckad.', 'Put the command after --.', 'Everything after -- is the container command. kubectl options must come before it.'),
      logs: t('Read the result', 'Print the logs of the hello Job.', 'kubectl logs job/<name>', 'logs job/name picks the Job Pod for you, so you do not need to look up its name.'),
      cronjob: t('A CronJob every 5 minutes', 'Create a CronJob named report from busybox, with schedule */5 * * * * and command date.', 'Quote the --schedule value.', 'concurrencyPolicy and successfulJobsHistoryLimit need YAML edits. Generate the skeleton with --dry-run=client -o yaml.'),
      trigger: t('Run it right now', 'Do not wait for the schedule: create a Job named report-now from the report CronJob.', 'create job with --from=cronjob/<name>', 'This is the standard way to test a CronJob. The template is copied as is.'),
    },
  },
  'k8s-ckad-expose': {
    title: 'CKAD · Create a Pod and expose it with NodePort',
    steps: {
      dryrun: t('Generate the YAML only', 'Print the YAML for a web Pod (nginx:1.27, container port 80) without creating it.', '--dry-run=client -o yaml', 'This is the most used combination on the exam. Saving it, editing and applying cuts down on typos.'),
      run: t('Create it', 'Now actually create the web Pod with the same settings.', 'Drop --dry-run and -o from the previous command.', 'run creates a single Pod. Use create deployment when you need replicas.'),
      expose: t('Create a NodePort Service', 'Expose the web Pod as a NodePort Service named web-svc on port 80.', 'kubectl expose pod web --name=... --type=NodePort --port=80', 'Exposing a Pod turns its labels into the selector. The run=web label that run added is used here.'),
      label: t('Add a label', 'Add the label tier=frontend to the web Pod.', 'kubectl label pod <name> key=value', 'Changing an existing value needs --overwrite, and a trailing - after the key removes it.'),
      select: t('Select by label', 'List only the Pods labeled tier=frontend.', '-l key=value', 'Services, NetworkPolicies and Deployments all pick targets by label selector. Check the match with -l first.'),
    },
  },
  'k8s-cks-rbac': {
    title: 'CKS · Build least-privilege RBAC and verify it',
    steps: {
      account: t('Namespace and ServiceAccount', 'Create the team-a namespace and a viewer ServiceAccount inside it.', 'create namespace, then create serviceaccount -n team-a', 'A dedicated ServiceAccount per job lets you grant narrowly. Binding rights to default gives them to every Pod in the namespace.'),
      role: t('A read-only Role', 'In team-a, create a Role pod-reader that allows only get, list and watch on pods.', 'create role with --verb and --resource', 'A Role is valid only inside its namespace. Cluster-scoped resources such as nodes need a ClusterRole.'),
      binding: t('Connect with a RoleBinding', 'Create a RoleBinding pod-reader-binding that grants the pod-reader Role to viewer.', '--serviceaccount=<namespace>:<name>', 'Use --serviceaccount for ServiceAccounts and --user for people. Mixing them up silently grants nothing.'),
      allowed: t('Check what is allowed', 'Use auth can-i to check that viewer can list pods in team-a.', 'kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<ns>:<name>', 'Without -n the answer is for the default namespace, so you get no.'),
      denied: t('Check what is denied', 'Check that the same account cannot delete pods.', 'Change only the verb to delete.', 'Least privilege is done only after you check both what works and what does not. The exit code is 1 when the answer is no.'),
    },
  },
  'k8s-cks-sa': {
    title: 'CKS · Take back excess rights from the default ServiceAccount',
    steps: {
      audit: t('Confirm the risk', 'Check whether the default ServiceAccount of the default namespace can delete nodes.', 'auth can-i with --as', 'A yes means that compromising a single Pod in this namespace hands over the whole cluster.'),
      unbind: t('Remove the binding', 'Find and delete the ClusterRoleBinding that grants the rights. Its name is default-admin.', 'Find it with kubectl get clusterrolebindings, then delete it.', 'Bindings that tie cluster-admin to a ServiceAccount are a classic CKS check. Delete the binding, not the ClusterRole.'),
      account: t('Create a dedicated account', 'Create a ServiceAccount named payment.', 'kubectl create serviceaccount', 'A new account starts with no rights. If the app never calls the API, also set automountServiceAccountToken: false.'),
      assign: t('Assign it to the Deployment', 'Make the payment Deployment use the payment ServiceAccount.', 'kubectl set serviceaccount', 'The template changes, so new Pods are created. serviceAccountName of a running Pod cannot be changed.'),
      verify: t('Verify the revocation', 'Check that the payment account cannot delete nodes.', '--as=system:serviceaccount:default:payment', 'Always confirm a fix with can-i. A leftover binding would still answer yes.'),
    },
  },
  'k8s-cks-incident': {
    title: 'CKS · Respond to a suspicious Pod',
    steps: {
      top: t('Find the resource hog', 'In the prod namespace, find the Pod using an abnormal amount of CPU.', 'kubectl top pods', 'In the real exam Falco logs are a more direct clue. top needs metrics-server.'),
      logs: t('See what it does', 'Read the logs of the suspicious Pod.', 'kubectl logs <name> -n prod', 'Keep evidence before deleting: logs, describe output and the image name.'),
      quarantine: t('Cut it off from traffic', 'Change the app label of web-helper to quarantine so the Service stops selecting it.', 'label with --overwrite', 'Relabeling removes it from the endpoints, but the process keeps running. Blocking the network needs a NetworkPolicy.'),
      cordon: t('Isolate the node', 'Stop new Pods from being scheduled on the node that runs that Pod. Find out which node it is.', 'Check the node with get pods -o wide, then cordon.', 'If the node itself may be compromised, block scheduling until it is investigated. drain can destroy evidence, so be careful.'),
      delete: t('Remove it', 'You have the evidence, so delete the web-helper Pod immediately.', '--force --grace-period=0', 'A Pod with no controller does not come back. With a controller you would scale the Deployment to 0 or fix it.'),
      limits: t('Cap the remaining workload', 'Set limits cpu=200m and memory=128Mi on the web Deployment in prod.', 'kubectl set resources deployment ... --limits=...', 'Limits keep a compromised container from eating the node. For a whole namespace use LimitRange and ResourceQuota.'),
    },
  },
};

export function kubeLabsFor(lang: 'ko' | 'en' = 'ko'): KubeLab[] {
  if (lang !== 'en') return KUBE_LABS;
  return KUBE_LABS.map((lab) => {
    const text = EN[lab.id];
    if (!text) return lab;
    return {
      ...lab,
      title: text.title,
      source: lab.source,
      steps: lab.steps.map((s) => ({ ...s, ...(text.steps[s.id] ?? {}) })),
    };
  });
}

/** Exposed for tests. */
export const KUBE_LABS_EN_TEXT = EN;
