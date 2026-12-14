// CKA 랩 3개: 배포·롤백, 노드 점검, 장애 해결. 판정은 클러스터 상태와 실행 기록으로 한다.
import { endpoints } from '../commands/get';
import { make } from '../state';
import { deployment, find, imagesOk, namespace, ran, runningPods, type KubeLab } from './shared';

export const CKA_LABS: KubeLab[] = [
  {
    id: 'k8s-cka-rollout',
    cert: 'CKA',
    code: 'LAB K1',
    service: 'CKA · Workloads',
    title: 'CKA · 배포, 롤링 업데이트, 롤백',
    source: 'CKA Week 2 · Day 3',
    steps: [
      {
        id: 'create',
        title: '복제본 3개짜리 Deployment 만들기',
        task: 'default 네임스페이스에 nginx:1.27 이미지로 web Deployment 를 복제본 3개로 만드세요.',
        hint: 'kubectl create deployment 에 --image 와 --replicas 를 함께 줄 수 있어요.',
        answer: 'kubectl create deployment web --image=nginx:1.27 --replicas=3',
        takeaway: '시험에서는 YAML 을 손으로 쓰기 전에 kubectl create 로 한 번에 만들 수 있는지부터 보세요. 시간이 가장 많이 절약돼요.',
        isDone: ({ state }) => find(state, 'Deployment', 'web', 'default')?.replicas === 3 && runningPods(state, 'web').length === 3,
      },
      {
        id: 'expose',
        title: 'Service 로 노출하기',
        task: 'web Deployment 를 80 포트의 ClusterIP Service 로 노출하세요.',
        hint: 'kubectl expose deployment ... --port=80',
        answer: 'kubectl expose deployment web --port=80',
        takeaway: 'expose 는 Deployment 의 selector 를 그대로 가져다 써요. selector 를 손으로 적다가 생기는 "엔드포인트 없음" 실수를 막아 줘요.',
        isDone: ({ state }) => {
          const svc = find(state, 'Service', 'web', 'default');
          return Boolean(svc && endpoints(svc, state.resources).length > 0);
        },
      },
      {
        id: 'break',
        title: '잘못된 태그로 업데이트하기',
        task: '누군가 오타 난 태그를 배포한 상황을 만듭니다. web 의 nginx 컨테이너 이미지를 nginx:1.99-typo 로 바꾸세요.',
        hint: 'kubectl set image deployment/<이름> <컨테이너>=<이미지>',
        answer: 'kubectl set image deployment/web nginx=nginx:1.99-typo',
        takeaway: '새 Pod 가 이미지를 못 받으면 롤링 업데이트가 멈추고 이전 Pod 가 계속 서비스해요. 그래서 "장애는 없는데 배포가 안 끝나는" 상태가 돼요.',
        isDone: ({ state }) => {
          const dep = find(state, 'Deployment', 'web', 'default');
          return Boolean(dep && !imagesOk(dep));
        },
      },
      {
        id: 'history',
        title: '롤아웃 이력 확인',
        task: 'get pods 로 상태를 본 뒤, web 의 롤아웃 이력(revision)을 출력하세요.',
        hint: 'rollout 의 하위 명령은 status, history, undo 예요.',
        answer: 'kubectl get pods\nkubectl rollout history deployment/web',
        takeaway: 'ImagePullBackOff 는 describe pod 의 Events 에서 원인을 확인해요. 되돌리기 전에 history 로 어느 revision 으로 갈지 확인하는 습관을 들이세요.',
        isDone: ({ record }) => ran(record, 'rollout', 'history'),
      },
      {
        id: 'undo',
        title: '이전 버전으로 되돌리기',
        task: 'web 을 직전 revision 으로 롤백하고 Pod 3개가 모두 Running 인지 확인하세요.',
        hint: 'kubectl rollout undo',
        answer: 'kubectl rollout undo deployment/web\nkubectl rollout status deployment/web',
        takeaway: 'undo 는 예전 revision 을 새 번호로 다시 배포해요. 특정 버전으로 가려면 --to-revision=N 을 써요.',
        isDone: ({ state }) => {
          const dep = find(state, 'Deployment', 'web', 'default');
          return (dep?.revision ?? 0) >= 3 && imagesOk(dep) && runningPods(state, 'web').length === 3;
        },
      },
    ],
  },
  {
    id: 'k8s-cka-node',
    cert: 'CKA',
    code: 'LAB K2',
    service: 'CKA · Cluster',
    title: 'CKA · 노드 점검: cordon, drain, taint',
    source: 'CKA Week 1 · Day 3',
    setup: () => [deployment('web', 'default', 'nginx:1.27', 4)],
    steps: [
      {
        id: 'cordon',
        title: '새 Pod 를 받지 않게 하기',
        task: '점검을 앞둔 node01 에 새 Pod 가 배정되지 않도록 표시하세요. 이미 있는 Pod 는 그대로 둡니다.',
        hint: 'cordon 은 스케줄링만 막아요.',
        answer: 'kubectl cordon node01',
        takeaway: 'cordon 한 노드는 STATUS 에 SchedulingDisabled 가 붙어요. 기존 Pod 는 계속 돌아요.',
        isDone: ({ state }) => Boolean(find(state, 'Node', 'node01')?.unschedulable),
      },
      {
        id: 'drain',
        title: 'Pod 비우기',
        task: 'node01 의 Pod 를 다른 노드로 옮기세요. 오류가 나면 메시지가 알려 주는 옵션을 읽어 보세요.',
        hint: 'DaemonSet 이 만든 Pod 는 --ignore-daemonsets 가 필요해요.',
        answer: 'kubectl drain node01 --ignore-daemonsets',
        takeaway: 'drain 은 cordon 을 포함해요. 컨트롤러가 없는 Pod 가 있으면 --force, emptyDir 를 쓰는 Pod 가 있으면 --delete-emptydir-data 가 더 필요해요.',
        isDone: ({ state }) =>
          Boolean(find(state, 'Node', 'node01')?.unschedulable) &&
          !state.resources.some((p) => p.kind === 'Pod' && p.nodeName === 'node01' && p.owner?.kind !== 'DaemonSet'),
      },
      {
        id: 'uncordon',
        title: '점검 끝, 다시 받기',
        task: '점검이 끝났습니다. node01 이 다시 Pod 를 받을 수 있게 하세요.',
        hint: 'cordon 의 반대 명령이에요.',
        answer: 'kubectl uncordon node01',
        takeaway: '업그레이드 문제의 마지막 단계는 거의 항상 uncordon 이에요. 잊으면 감점돼요. 옮겨 간 Pod 가 저절로 돌아오지는 않아요.',
        isDone: ({ state, record }) => ran(record, 'uncordon') && !find(state, 'Node', 'node01')?.unschedulable,
      },
      {
        id: 'taint',
        title: 'node02 에 taint 걸기',
        task: 'node02 에 key 는 dedicated, value 는 batch, effect 는 NoSchedule 인 taint 를 거세요.',
        hint: 'kubectl taint nodes <노드> key=value:Effect',
        answer: 'kubectl taint nodes node02 dedicated=batch:NoSchedule',
        takeaway: 'taint 는 노드가 Pod 를 밀어내는 규칙이고, 견디려면 Pod 에 toleration 이 있어야 해요. 지울 때는 같은 표현 뒤에 - 를 붙여요.',
        isDone: ({ state }) =>
          Boolean(find(state, 'Node', 'node02')?.taints?.some((t) => t.key === 'dedicated' && t.value === 'batch' && t.effect === 'NoSchedule')),
      },
    ],
  },
  {
    id: 'k8s-cka-troubleshoot',
    cert: 'CKA',
    code: 'LAB K3',
    service: 'CKA · Troubleshooting',
    title: 'CKA · 응답 없는 서비스 장애 해결',
    source: 'CKA Week 5 · Day 4',
    setup: () => [
      ...namespace('shop'),
      deployment('api', 'shop', 'nginx:1.27-alpnie', 2),
      make('Service', 'api', 'shop', { serviceType: 'ClusterIP', clusterIP: '10.99.12.34', selector: { app: 'api-server' }, ports: [{ port: 80, targetPort: 80 }] }),
    ],
    steps: [
      {
        id: 'find',
        title: '문제 있는 Pod 찾기',
        task: 'shop 네임스페이스의 api 서비스가 응답하지 않습니다. Pod 상태부터 확인하세요.',
        hint: '-n shop 을 붙이거나 -A 로 전체를 보세요.',
        answer: 'kubectl get pods -n shop',
        takeaway: '장애 문제는 문제에 적힌 네임스페이스를 먼저 확인하세요. -n 을 빠뜨리면 "No resources found" 만 보게 돼요.',
        isDone: ({ record }) => ran(record, 'get') && record.kind === 'Pod' && (record.namespace === 'shop' || record.allNamespaces),
      },
      {
        id: 'describe',
        title: '원인 읽기',
        task: 'Pod 하나를 describe 해서 Events 에서 원인을 찾으세요.',
        hint: 'kubectl describe pod -n shop -l app=api',
        answer: 'kubectl describe pod -n shop -l app=api',
        takeaway: 'STATUS 만 보고 고치지 말고 Events 를 읽으세요. 이미지 이름, 스케줄링 실패, 마운트 실패가 여기서 갈려요.',
        isDone: ({ record }) => ran(record, 'describe') && record.kind === 'Pod' && record.namespace === 'shop',
      },
      {
        id: 'image',
        title: '이미지 고치기',
        task: '태그의 오타를 고쳐 nginx:1.27-alpine 으로 바꾸세요. 컨테이너 이름은 nginx 입니다.',
        hint: 'kubectl set image 에 -n shop',
        answer: 'kubectl set image deployment/api nginx=nginx:1.27-alpine -n shop',
        takeaway: 'Pod 를 직접 고치지 말고 그것을 만든 Deployment 를 고치세요. Pod 만 지우면 같은 설정으로 다시 생겨요.',
        isDone: ({ state }) => runningPods(state, 'api', 'shop').length === 2,
      },
      {
        id: 'service',
        title: '엔드포인트가 없는 Service 고치기',
        task: 'Pod 가 Running 인데도 서비스에 엔드포인트가 없습니다. selector 를 확인하고 Service api 를 80 포트로 올바르게 다시 만드세요.',
        hint: 'describe svc 로 Selector 를 본 뒤, 지우고 expose 로 다시 만드는 게 가장 빨라요.',
        answer: 'kubectl describe service api -n shop\nkubectl delete service api -n shop\nkubectl expose deployment api --port=80 -n shop',
        takeaway: '"Pod 는 정상인데 접속이 안 된다" 면 엔드포인트를 먼저 보세요. 비어 있으면 거의 항상 selector 와 Pod 라벨이 어긋난 거예요.',
        isDone: ({ state }) => {
          const svc = find(state, 'Service', 'api', 'shop');
          return Boolean(svc && endpoints(svc, state.resources).length === 2);
        },
      },
    ],
  },
];
