// CKS 다이어그램 스펙 (이미지가 없던 16일). KO 와 EN 을 한 정의에서 만든다.
import { flowDown, cycle, boxedStack, columns, merge, compareStacks, pair, branch, fanout, T } from './render.mjs';

export const specs = {};

// tpl 에 [한국어, 영어] 문자열을 골라 주는 함수를 넘긴다.
function add(name, src, tpl, build) {
  specs[`cks-${name}`] = { src: `cks/${src}`, svg: () => tpl(build((ko) => ko)) };
  specs[`en/cks-${name}`] = { src: `en/cks/${src}`, svg: () => tpl(build((_, en) => en)) };
}

add('w1-netpol-both-ends', 'week1/day1', merge, (t) => ({
  title: t('연결은 양쪽이 모두 허용해야 성립한다', 'A connection needs both ends to allow it'),
  desc: t('출발지의 egress 와 목적지의 ingress 가 둘 다 허용해야 연결된다.', 'Both the source egress and the destination ingress must allow the connection.'),
  sources: [
    { label: t('출발지 Pod', 'Source Pod'), lines: [t('egress 가 허용', 'egress must allow it'), t('격리 안 됐으면 열림', 'open if not isolated')] },
    { label: t('목적지 Pod', 'Destination Pod'), lines: [t('ingress 가 허용', 'ingress must allow it'), t('격리 안 됐으면 열림', 'open if not isolated')] },
  ],
  result: { label: t('연결 성립', 'Connection succeeds'), sub: t('한쪽이라도 허용하지 않으면 실패', 'fails if either side does not allow it') },
}));

add('w1-kube-bench-loop', 'week1/day2', cycle, (t) => ({
  title: t('kube-bench 실패 항목 처리 순서', 'Working through a kube-bench failure'),
  desc: t('지목된 ID 를 확인하고 조치 안내를 읽은 뒤 설정 위치를 찾아 고치고 그 ID 만 다시 실행한다.', 'Note the ID, read the remediation, find the setting, change it, then rerun only that ID.'),
  steps: [t('ID 확인', 'Note the ID'), t('조치 안내 읽기', 'Remediation'), t('grep 으로 위치', 'grep setting'), t('수정·재시작', 'Fix, restart')],
  back: t('--check 로 그 ID 만 다시 실행', 'rerun only that ID with --check'),
}));

add('w1-rbac-binding-scope', 'week1/day3', compareStacks, (t) => ({
  title: t('바인딩이 ClusterRole 의 적용 범위를 정한다', 'The binding sets the scope of a ClusterRole'),
  desc: t('같은 ClusterRole 도 RoleBinding 이면 한 네임스페이스, ClusterRoleBinding 이면 클러스터 전체에 부여된다.', 'The same ClusterRole applies to one namespace via RoleBinding, or everywhere via ClusterRoleBinding.'),
  left: { label: t('네임스페이스로 제한', 'Limited to a namespace'), layers: [{ label: 'ClusterRole (view, edit)', color: T.violet }, { label: 'RoleBinding' }, { label: t('그 네임스페이스 안의 권한', 'Permissions in that namespace'), color: T.ok }] },
  right: { label: t('클러스터 전체', 'Cluster-wide'), layers: [{ label: 'ClusterRole', color: T.violet }, { label: 'ClusterRoleBinding' }, { label: t('모든 곳의 권한', 'Permissions everywhere'), color: T.warn }] },
}));

add('w1-troubleshoot-order', 'week1/day5', flowDown, (t) => ({
  title: t('변경 후 문제 점검 순서', 'Checks when something breaks after a change'),
  desc: t('API 서버, kubelet, 네트워크, RBAC 순으로 확인하고 시간이 없으면 백업으로 되돌린다.', 'Check API server, kubelet, network and RBAC, and roll back from backup when time is short.'),
  steps: [
    { label: t('API 서버', 'API server'), sub: 'crictl ps -a, crictl logs' },
    { label: 'kubelet', sub: 'systemctl status, journalctl -u' },
    { label: t('트래픽 차단', 'Blocked traffic'), sub: t('양쪽 NetworkPolicy 와 DNS', 'NetworkPolicy on both ends, DNS') },
    { label: t('RBAC 거절', 'RBAC refusal'), sub: t('사용자·동사·리소스·네임스페이스', 'user, verb, resource, namespace') },
    { label: t('백업으로 복원', 'Roll back'), sub: t('시간이 부족할 때', 'when time is short'), color: T.warn },
  ],
}));

add('w2-port-to-package', 'week2/day1', columns, (t) => ({
  title: t('포트에서 패키지까지 좁혀 가기', 'From a port to its package'),
  desc: t('열린 포트에서 프로세스, 유닛, 패키지 순으로 추적한다.', 'Trace a listening port to its process, unit and package.'),
  columns: [
    { label: t('포트', 'Port'), items: [t('리스닝 소켓', 'listening socket'), 'ss -tulpn'] },
    { label: t('프로세스', 'Process'), items: [t('PID 확인', 'get the PID'), 'ps -fp PID'] },
    { label: t('유닛', 'Unit'), items: [t('소속 서비스', 'owning service'), 'systemctl status PID'] },
    { label: t('패키지', 'Package'), items: [t('바이너리 소속', 'owns the binary'), 'dpkg -S PATH'], color: T.warn },
  ],
}));

add('w2-apparmor-seccomp', 'week2/day2', compareStacks, (t) => ({
  title: t('AppArmor 와 seccomp 가 통제하는 것', 'What AppArmor and seccomp control'),
  desc: t('AppArmor 는 자원 접근을, seccomp 는 시스템 콜을 제한하며 Localhost 지정 방식이 다르다.', 'AppArmor limits resource access, seccomp limits system calls, and Localhost references differ.'),
  left: { label: 'AppArmor', layers: [{ label: t('경로 · capability · 네트워크', 'Paths, capabilities, network') }, { label: t('apparmor_parser 로 커널에 로드', 'Loaded with apparmor_parser') }, { label: t('지정값: 프로파일 이름', 'Reference: profile name'), color: T.warn }] },
  right: { label: 'seccomp', layers: [{ label: t('시스템 콜', 'System calls'), color: T.violet }, { label: t('kubelet 디렉터리의 JSON 파일', 'JSON file in kubelet directory'), color: T.violet }, { label: t('지정값: 상대 경로', 'Reference: relative path'), color: T.warn }] },
}));

add('w2-psa-modes', 'week2/day3', fanout, (t) => ({
  title: t('Pod Security Admission 의 세 모드', 'The three Pod Security Admission modes'),
  desc: t('단계를 위반하면 enforce 는 거절, audit 은 감사 기록, warn 은 경고를 돌려준다.', 'On a violation, enforce rejects, audit records it, and warn returns a warning.'),
  source: { label: t('단계를 위반하는 Pod', 'Pod that violates the level'), sub: t('네임스페이스 레이블로 모드 지정', 'mode set by namespace labels') },
  targets: [
    { label: 'enforce', lines: [t('Pod 거절', 'Pod is rejected')], color: T.danger },
    { label: 'audit', lines: [t('감사 로그에 기록', 'recorded in the'), t('(애너테이션)', 'audit log')] },
    { label: 'warn', lines: [t('클라이언트에 경고', 'warning returned'), t('반환', 'to the client')], color: T.warn },
  ],
}));

add('w2-encryption-providers', 'week2/day4', boxedStack, (t) => ({
  title: t('프로바이더 순서가 암호화를 정한다', 'Provider order decides encryption'),
  desc: t('첫 번째 프로바이더가 새 쓰기를 암호화하고 읽기에는 목록 전체를 시도한다.', 'The first provider encrypts writes; all listed providers are tried for reads.'),
  container: t('providers (위에서부터)', 'providers (top to bottom)'),
  layers: [
    { label: '1. secretbox', note: t('새 쓰기 암호화 + 읽기', 'encrypts writes, also reads'), color: T.ok },
    { label: '2. identity: {}', note: t('예전 평문 읽기용', 'reads old plaintext') },
    { label: t('기존 Secret', 'Existing Secrets'), note: t('다시 써야 암호화됨', 'encrypted only after rewrite'), color: T.warn },
  ],
}));

add('w3-peer-auth-mode', 'week3/day1', branch, (t) => ({
  title: t('평문 요청과 PeerAuthentication 모드', 'Plaintext requests and PeerAuthentication'),
  desc: t('메시 바깥의 평문 요청은 PERMISSIVE 에서 허용되고 STRICT 에서 끊긴다.', 'A plaintext request from outside the mesh is accepted in PERMISSIVE and cut off in STRICT.'),
  input: { label: t('메시 바깥 Pod 의 평문 요청', 'Plaintext request from outside the mesh') },
  condition: t('대상의 PeerAuthentication 모드는?', 'PeerAuthentication mode of the target?'),
  yes: { label: t('PERMISSIVE: 허용', 'PERMISSIVE: accepted'), sub: t('mTLS 와 평문 모두 허용', 'both mTLS and plaintext') },
  no: { label: t('STRICT: 연결 끊김', 'STRICT: connection cut'), sub: t('mTLS 만 허용', 'mTLS only') },
}));

add('w3-multistage-build', 'week3/day2', pair, (t) => ({
  title: t('멀티 스테이지 빌드', 'Multi-stage build'),
  desc: t('빌드 스테이지의 결과물만 셸 없는 distroless 최종 이미지로 복사한다.', 'Only the build output is copied into a distroless final image with no shell.'),
  left: { cap: t('빌드 스테이지', 'Build stage'), label: 'golang:1.25', lines: [t('컴파일러·빌드 도구', 'compiler and build tools'), t('최종 이미지에서 제외', 'left out of the final image')], color: T.muted },
  right: { cap: t('최종 이미지', 'Final image'), label: 'distroless :nonroot', lines: [t('바이너리 /app 만 추가', 'adds only the /app binary'), t('셸·패키지 관리자 없음', 'no shell or package manager')], color: T.ok },
  link: 'COPY --from=build',
}));

add('w3-webhook-fail-closed', 'week3/day3', branch, (t) => ({
  title: t('백엔드 장애 때 defaultAllow 의 영향', 'defaultAllow when the backend is down'),
  desc: t('ImagePolicyWebhook 백엔드가 죽으면 defaultAllow true 는 통과시키고 false 는 차단한다.', 'If the ImagePolicyWebhook backend is down, true lets images through and false blocks them.'),
  input: { label: t('ImagePolicyWebhook 백엔드 장애', 'ImagePolicyWebhook backend is down'), sub: t('ImageReview 에 답할 수 없음', 'no answer to ImageReview') },
  condition: t('defaultAllow 값은?', 'What is defaultAllow?'),
  yes: { label: t('true: 이미지 통과', 'true: image let through'), sub: 'fail open' },
  no: { label: t('false: 이미지 차단', 'false: image blocked'), sub: 'fail closed' },
}));

add('w3-scan-tools', 'week3/day4', fanout, (t) => ({
  title: t('대상에 맞는 점검 도구', 'Pick the tool for the target'),
  desc: t('KubeSec, KubeLinter, Trivy 는 보고만 하므로 지적 사항을 고치고 다시 실행한다.', 'KubeSec, KubeLinter and Trivy only report, so fix the findings and run them again.'),
  source: { label: t('점검할 대상', 'What needs checking') },
  targets: [
    { label: 'KubeSec', lines: [t('매니페스트 하나', 'one manifest'), t('위험 점수', 'risk score')] },
    { label: 'KubeLinter', lines: [t('디렉터리·차트', 'directory or chart'), t('이름 있는 검사', 'named checks')] },
    { label: 'Trivy', lines: [t('이미지·SBOM CVE', 'image and SBOM CVEs'), t('설정 파일 오류', 'config mistakes')] },
  ],
  sink: t('지적 사항을 고치고 다시 실행', 'Fix the findings, then run again'),
}));

add('w4-falco-pipeline', 'week4/day1', columns, (t) => ({
  title: t('Falco 동작 방식', 'How Falco works'),
  desc: t('커널 시스템 콜을 드라이버가 받아 규칙 엔진이 비교하고 경보를 출력한다.', 'A driver passes kernel syscalls to the rule engine, which emits alerts.'),
  columns: [
    { label: t('커널', 'Kernel'), items: [t('시스템 콜', 'system calls'), t('이벤트', 'events')] },
    { label: t('드라이버', 'Driver'), items: ['modern eBPF', t('또는 커널 모듈', 'or kernel module')] },
    { label: t('규칙 엔진', 'Rule engine'), items: [t('condition 비교', 'match condition'), t('+ Pod 메타데이터', '+ Pod metadata')] },
    { label: t('출력', 'Output'), items: ['stdout, file', 'JSON'], color: T.warn },
  ],
  footer: t('탐지하고 알릴 뿐, 차단하거나 종료하지 않는다', 'Detects and alerts only; it does not block or kill'),
}));

add('w4-audit-first-match', 'week4/day3', boxedStack, (t) => ({
  title: t('감사 정책은 처음 일치하는 규칙이 적용된다', 'Audit policy: the first matching rule wins'),
  desc: t('규칙을 위에서부터 비교하므로 구체적인 규칙을 먼저, 포괄 규칙을 마지막에 둔다.', 'Rules are matched from the top, so put specific rules first and the catch-all last.'),
  container: t('위에서부터 비교, 처음 일치에서 결정', 'Matched top down, first match decides'),
  layers: [
    { label: t('kube-proxy 의 watch', 'watch by kube-proxy'), note: 'None' },
    { label: t('prod 의 pods', 'pods in prod'), note: 'RequestResponse' },
    { label: t('kube-system 의 configmaps', 'configmaps in kube-system'), note: 'Request' },
    { label: 'secrets, configmaps', note: 'Metadata' },
    { label: t('나머지 전부 (포괄 규칙)', 'everything else (catch-all)'), note: 'Metadata', color: T.warn },
  ],
}));

add('w4-exam-time-plan', 'week4/day4', flowDown, (t) => ({
  title: t('실전 세트를 푸는 순서', 'Order for working through the set'),
  desc: t('아는 과제를 먼저 풀고 길거나 낯선 과제를 두 번째에 푼 뒤 10분 검토한다.', 'Do familiar tasks first, long or unfamiliar ones second, then review for 10 minutes.'),
  steps: [
    { label: t('1차 순회', 'First pass'), sub: t('아는 과제부터', 'tasks you know') },
    { label: t('2차 순회', 'Second pass'), sub: t('길거나 낯선 과제', 'long or unfamiliar tasks'), note: t('타이머 110분', '110-minute timer') },
    { label: t('검토', 'Review'), sub: t('10분 남겨 두기', 'keep 10 minutes'), color: T.ok },
  ],
}));

add('w4-exam-day-routine', 'week4/day5', flowDown, (t) => ({
  title: t('과제마다 반복하는 루틴', 'Routine for every task'),
  desc: t('읽고 전환하고 백업한 뒤 YAML 을 만들어 적용하고 확인하고 넘어간다.', 'Read, switch, back up, generate and apply YAML, verify, then move on.'),
  steps: [
    { label: t('과제 끝까지 읽기', 'Read the whole task'), sub: t('호스트·컨텍스트·네임스페이스', 'host, context, namespace') },
    { label: t('ssh 또는 전환', 'ssh or switch'), sub: t('끝나면 돌아오기', 'return when done') },
    { label: t('백업', 'Back up'), sub: t('컨트롤 플레인 파일', 'control plane files') },
    { label: t('YAML 생성·수정·적용', 'Generate, edit, apply'), sub: '--dry-run=client -o yaml' },
    { label: t('확인 후 다음 과제', 'Verify, then move on'), sub: t('오래 걸리면 표시', 'flag anything slow'), color: T.ok },
  ],
}));
