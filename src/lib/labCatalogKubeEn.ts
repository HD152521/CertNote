// English catalog entries for the kubectl labs. labCatalogEn.ts merges these in.
import type { LabEntry } from './labCatalog';

export const KUBE_GROUP_EN = {
  kind: 'k8s' as const,
  title: 'kubectl (CKA, CKAD, CKS)',
  description:
    'A simulator for practicing imperative kubectl tasks on a virtual cluster. It is not a real cluster and does not support YAML editing (apply, edit). Steps are graded by the cluster state and command history, not by the exact text you type.',
};

type Info = Omit<LabEntry, 'id' | 'kind' | 'code'>;

const note = (path: string, label: string) => [{ href: `/en/${path}`, label }];

export const KUBE_INFO_EN: Record<string, Info> = {
  'k8s-cka-rollout': {
    title: 'CKA · Deploy, roll out and roll back',
    summary: 'Create and expose a Deployment, watch a rollout stall on a bad image tag, then recover with rollout undo.',
    intro: [
      'CKA asks you to do real work on a live cluster, so how fluent your commands are decides your score. This lab runs from deployment to rollback in a simulator that imitates kubectl.',
    ],
    related: note('cka/week2/day3', 'Deployments, Rolling Updates, Rollbacks, and Self-Healing'),
  },
  'k8s-cka-node': {
    title: 'CKA · Node maintenance: cordon, drain, taint',
    summary: 'Walk through node maintenance with cordon, drain, uncordon and taint, and watch where the Pods move.',
    intro: [
      'Upgrade and maintenance tasks are about doing steps in order. In the simulator you read why drain fails and add the option it asks for.',
    ],
    related: note('cka/week1/day3', 'Cluster Upgrades, Lifecycle, and etcd Backup and Restore'),
  },
  'k8s-cka-troubleshoot': {
    title: 'CKA · Troubleshoot a service that does not answer',
    summary: 'Fix a service broken by both an image tag typo and a mismatched selector, using get, describe, set image and expose.',
    intro: [
      'Troubleshooting is the heaviest CKA domain. Practice looking at status, reading the cause, fixing and verifying in the simulator.',
    ],
    related: note('cka/week5/day4', 'Troubleshooting Services and Networking'),
  },
  'k8s-ckad-config': {
    title: 'CKAD · ConfigMaps, Secrets and environment variables',
    summary: 'Create a ConfigMap and a Secret from the command line, run a Pod with an environment variable, and see how a Secret is stored.',
    intro: [
      'Configuration injection shows up on almost every CKAD sitting. Get used to naming the namespace and to the --from-literal syntax in the simulator.',
    ],
    related: note('ckad/week3/day1', 'ConfigMaps and Secrets'),
  },
  'k8s-ckad-jobs': {
    title: 'CKAD · Jobs and CronJobs',
    summary: 'Create a Job and a CronJob imperatively, read the logs, then trigger a Job from the CronJob.',
    intro: [
      'Putting the container command after -- and using --from=cronjob can save you minutes. Type both in the simulator.',
    ],
    related: note('ckad/week1/day2', 'Workload Resources: Deployment, DaemonSet, Job, CronJob'),
  },
  'k8s-ckad-expose': {
    title: 'CKAD · Create a Pod and expose it with NodePort',
    summary: 'Generate a skeleton with --dry-run=client -o yaml, create a Pod, expose it with NodePort and select it by label.',
    intro: [
      'The surest way to save exam time is not to write YAML from scratch. Practice creating and checking things imperatively in the simulator.',
    ],
    related: note('ckad/week4/day1', 'Services'),
  },
  'k8s-cks-rbac': {
    title: 'CKS · Build least-privilege RBAC and verify it',
    summary: 'Create a ServiceAccount, Role and RoleBinding, then use auth can-i to check both what works and what does not.',
    intro: [
      'Least privilege is the starting point of CKS cluster hardening. Build the habit of verifying with --as in the simulator.',
    ],
    related: note('cks/week1/day3', 'RBAC Least Privilege and ServiceAccounts'),
  },
  'k8s-cks-sa': {
    title: 'CKS · Take back excess rights from the default ServiceAccount',
    summary: 'Find and delete a cluster-admin binding on the default ServiceAccount, switch to a dedicated account and verify.',
    intro: [
      'Solve an over-permissive binding task from start to finish in the simulator. Verifying the fix is part of the task.',
    ],
    related: note('cks/week1/day3', 'RBAC Least Privilege and ServiceAccounts'),
  },
  'k8s-cks-incident': {
    title: 'CKS · Respond to a suspicious Pod',
    summary: 'Find a Pod hogging CPU, confirm with its logs, then cut off traffic, cordon the node, delete it and cap resources.',
    intro: [
      'The order of actions matters in runtime response. Practice keeping evidence, isolating and then removing in the simulator.',
    ],
    related: note('cks/week4/day2', 'Attack Phases, Investigation and Immutability'),
  },
};

export const KUBE_KEYS_EN: ReadonlyArray<readonly [string, string]> = [
  ['k8s-cka-rollout', 'LAB K1'],
  ['k8s-cka-node', 'LAB K2'],
  ['k8s-cka-troubleshoot', 'LAB K3'],
  ['k8s-ckad-config', 'LAB K4'],
  ['k8s-ckad-jobs', 'LAB K5'],
  ['k8s-ckad-expose', 'LAB K6'],
  ['k8s-cks-rbac', 'LAB K7'],
  ['k8s-cks-sa', 'LAB K8'],
  ['k8s-cks-incident', 'LAB K9'],
];
