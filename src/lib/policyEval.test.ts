import { describe, expect, test } from 'vitest';
import { evaluatePolicy, type PolicyInput } from './policyEval';

const base: PolicyInput = {
  explicitDeny: false,
  scpAllows: true,
  boundaryAllows: true,
  identityAllows: false,
  resourceAllows: false,
  crossAccount: false,
};
const allowed = (patch: Partial<PolicyInput>) => evaluatePolicy({ ...base, ...patch }).allowed;

describe('evaluatePolicy', () => {
  test('아무 허용도 없으면 거부', () => {
    expect(allowed({})).toBe(false);
  });

  test('명시적 거부는 모든 허용을 이긴다', () => {
    expect(allowed({ identityAllows: true, resourceAllows: true, explicitDeny: true })).toBe(false);
  });

  test('SCP 와 경계는 자격 증명 정책의 허용을 막는다', () => {
    expect(allowed({ identityAllows: true, scpAllows: false })).toBe(false);
    expect(allowed({ identityAllows: true, boundaryAllows: false })).toBe(false);
    expect(allowed({ identityAllows: true })).toBe(true);
  });

  test('같은 계정은 한쪽 허용으로 통과하고 교차 계정은 양쪽이 필요하다', () => {
    expect(allowed({ resourceAllows: true })).toBe(true);
    expect(allowed({ resourceAllows: true, crossAccount: true })).toBe(false);
    expect(allowed({ identityAllows: true, crossAccount: true })).toBe(false);
    expect(allowed({ identityAllows: true, resourceAllows: true, crossAccount: true })).toBe(true);
  });
});
