// kubectl 연습장(CKA·CKAD·CKS)의 목록 정보. labCatalog.ts 가 합쳐 쓴다. 엔진은 import 하지 않는다.
import type { LabEntry } from './labCatalog';

export const KUBE_GROUP = {
  kind: 'k8s' as const,
  title: 'kubectl (CKA·CKAD·CKS)',
  description:
    'kubectl 명령형 작업을 가상 클러스터에서 연습하는 시뮬레이터입니다. 실제 클러스터가 아니며 YAML 편집(apply·edit)은 지원하지 않습니다. 명령 글자가 아니라 실행 뒤의 클러스터 상태와 실행 기록으로 단계를 판정합니다.',
};

/** [id, code, title] — 제목은 lib/kubectl-lab 의 랩 정의와 같아야 한다(labCatalog.test.ts). */
export const KUBE_KEYS: ReadonlyArray<readonly [string, string, string]> = [
  ['k8s-cka-rollout', 'LAB K1', 'CKA · 배포, 롤링 업데이트, 롤백'],
  ['k8s-cka-node', 'LAB K2', 'CKA · 노드 점검: cordon, drain, taint'],
  ['k8s-cka-troubleshoot', 'LAB K3', 'CKA · 응답 없는 서비스 장애 해결'],
  ['k8s-ckad-config', 'LAB K4', 'CKAD · ConfigMap, Secret, 환경 변수'],
  ['k8s-ckad-jobs', 'LAB K5', 'CKAD · Job 과 CronJob'],
  ['k8s-ckad-expose', 'LAB K6', 'CKAD · Pod 만들고 NodePort 로 노출하기'],
  ['k8s-cks-rbac', 'LAB K7', 'CKS · 최소 권한 RBAC 만들고 검증하기'],
  ['k8s-cks-sa', 'LAB K8', 'CKS · default ServiceAccount 의 과한 권한 회수'],
  ['k8s-cks-incident', 'LAB K9', 'CKS · 의심스러운 Pod 대응'],
];

export const KUBE_INFO: Record<string, Omit<LabEntry, 'id' | 'kind' | 'code' | 'title'>> = {
  'k8s-cka-rollout': {
    summary: 'Deployment 를 만들어 노출하고, 잘못된 이미지 태그로 롤아웃이 멈추는 상황을 겪은 뒤 rollout undo 로 되돌립니다.',
    intro: [
      'CKA 는 살아 있는 클러스터에서 작업을 직접 수행하는 시험이라, 명령이 손에 붙어 있는지가 점수를 가릅니다. 이 실습은 kubectl 을 흉내 낸 시뮬레이터에서 배포부터 롤백까지를 한 번에 돌려 봅니다.',
    ],
    related: [{ href: '/kubernetes/cka/week2/day3', label: 'Deployment, 롤링 업데이트·롤백, 자가 치유' }],
  },
  'k8s-cka-node': {
    summary: '노드 점검 상황을 따라 cordon, drain, uncordon, taint 를 순서대로 써 보고 Pod 가 어디로 옮겨 가는지 확인합니다.',
    intro: [
      '업그레이드와 점검 문제는 순서를 지키는 것이 핵심입니다. drain 이 왜 오류를 내는지 메시지를 읽고 옵션을 더하는 과정을 시뮬레이터에서 겪어 봅니다.',
    ],
    related: [{ href: '/kubernetes/cka/week1/day3', label: '클러스터 업그레이드와 수명 주기, etcd 백업·복원' }],
  },
  'k8s-cka-troubleshoot': {
    summary: '이미지 태그 오타와 어긋난 selector 가 겹친 서비스를 get, describe, set image, expose 로 하나씩 고칩니다.',
    intro: [
      '트러블슈팅은 CKA 에서 비중이 가장 큰 영역입니다. 상태를 보고, 원인을 읽고, 고친 뒤 확인하는 순서를 시뮬레이터에서 연습합니다.',
    ],
    related: [{ href: '/kubernetes/cka/week5/day4', label: 'Service와 네트워크 트러블슈팅' }],
  },
  'k8s-ckad-config': {
    summary: 'ConfigMap 과 Secret 을 명령으로 만들고 환경 변수를 가진 Pod 를 띄운 뒤, Secret 이 어떻게 저장되는지 확인합니다.',
    intro: [
      'CKAD 에서 설정 주입은 거의 빠지지 않는 주제입니다. 네임스페이스를 지정하는 습관과 --from-literal 문법을 시뮬레이터에서 손에 익힙니다.',
    ],
    related: [{ href: '/kubernetes/ckad/week3/day1', label: 'ConfigMap과 Secret' }],
  },
  'k8s-ckad-jobs': {
    summary: 'Job 과 CronJob 을 명령으로 만들고 로그를 읽은 뒤, CronJob 에서 Job 을 바로 실행해 봅니다.',
    intro: [
      '-- 뒤에 컨테이너 명령을 적는 문법과 --from=cronjob 은 알고 있으면 몇 분을 아끼는 명령입니다. 시뮬레이터에서 직접 쳐 봅니다.',
    ],
    related: [{ href: '/kubernetes/ckad/week1/day2', label: '워크로드 리소스: Deployment, DaemonSet, Job, CronJob' }],
  },
  'k8s-ckad-expose': {
    summary: '--dry-run=client -o yaml 로 뼈대를 뽑고, Pod 를 만들어 NodePort 로 노출한 뒤 라벨로 골라 봅니다.',
    intro: [
      '시험 시간을 아끼는 가장 확실한 방법은 YAML 을 처음부터 쓰지 않는 것입니다. 명령형으로 만들고 확인하는 흐름을 시뮬레이터에서 연습합니다.',
    ],
    related: [{ href: '/kubernetes/ckad/week4/day1', label: 'Service' }],
  },
  'k8s-cks-rbac': {
    summary: 'ServiceAccount, Role, RoleBinding 을 만들고 auth can-i 로 되는 것과 안 되는 것을 둘 다 확인합니다.',
    intro: [
      'CKS 의 클러스터 하드닝은 최소 권한이 출발점입니다. 권한을 준 뒤 --as 로 검증하는 습관을 시뮬레이터에서 들입니다.',
    ],
    related: [{ href: '/kubernetes/cks/week1/day3', label: 'RBAC 최소 권한과 ServiceAccount' }],
  },
  'k8s-cks-sa': {
    summary: 'default ServiceAccount 에 묶인 cluster-admin 을 찾아 지우고, 전용 ServiceAccount 로 바꾼 뒤 검증합니다.',
    intro: [
      '과하게 열린 바인딩을 찾아 닫는 문제를 시뮬레이터에서 처음부터 끝까지 풀어 봅니다. 고친 뒤 확인까지가 한 문제입니다.',
    ],
    related: [{ href: '/kubernetes/cks/week1/day3', label: 'RBAC 최소 권한과 ServiceAccount' }],
  },
  'k8s-cks-incident': {
    summary: 'CPU 를 잡아먹는 의심 Pod 를 찾아 로그로 확인하고, 트래픽 격리와 노드 cordon, 삭제, 자원 상한까지 조치합니다.',
    intro: [
      '런타임 대응은 조치 순서가 중요합니다. 증거를 먼저 남기고 격리한 뒤 제거하는 흐름을 시뮬레이터에서 연습합니다.',
    ],
    related: [{ href: '/kubernetes/cks/week4/day2', label: '공격 단계, 침해 조사, 불변성' }],
  },
};
