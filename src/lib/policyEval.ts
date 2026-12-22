// IAM 사용자 요청 하나의 허용 여부를 판정한다(세션 정책은 다루지 않는다).

export interface PolicyInput {
  explicitDeny: boolean;
  scpAllows: boolean;
  boundaryAllows: boolean;
  identityAllows: boolean;
  resourceAllows: boolean;
  crossAccount: boolean;
}

export interface PolicyVerdict {
  allowed: boolean;
  reason: string;
}

export function evaluatePolicy(p: PolicyInput): PolicyVerdict {
  if (p.explicitDeny) return { allowed: false, reason: '명시적 거부가 있으면 다른 허용은 보지 않습니다' };
  if (!p.scpAllows) return { allowed: false, reason: 'SCP가 계정의 상한 밖으로 막았습니다' };
  // 경계는 자격 증명 정책의 상한이다.
  const byIdentity = p.identityAllows && p.boundaryAllows;
  if (p.crossAccount) {
    if (byIdentity && p.resourceAllows) return { allowed: true, reason: '교차 계정: 양쪽 정책이 모두 허용했습니다' };
    return { allowed: false, reason: '교차 계정은 호출 쪽과 리소스 쪽이 모두 허용해야 합니다' };
  }
  if (p.resourceAllows) return { allowed: true, reason: '같은 계정: 리소스 정책의 허용만으로 통과합니다' };
  if (byIdentity) return { allowed: true, reason: '자격 증명 정책이 허용했고 경계 안입니다' };
  if (p.identityAllows) return { allowed: false, reason: 'Permissions Boundary 밖의 권한입니다' };
  return { allowed: false, reason: '허용이 없으면 기본값인 거부입니다' };
}
