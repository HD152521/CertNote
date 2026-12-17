'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { evaluatePolicy, type PolicyInput } from '@/lib/policyEval';

const SWITCHES: { key: keyof PolicyInput; label: string }[] = [
  { key: 'identityAllows', label: '자격 증명 정책 Allow' },
  { key: 'resourceAllows', label: '리소스 정책 Allow' },
  { key: 'scpAllows', label: 'SCP가 허용' },
  { key: 'boundaryAllows', label: '경계 안의 권한' },
  { key: 'explicitDeny', label: '어딘가 명시적 Deny' },
  { key: 'crossAccount', label: '다른 계정에서 요청' },
];

const START: PolicyInput = {
  identityAllows: true,
  resourceAllows: false,
  scpAllows: true,
  boundaryAllows: true,
  explicitDeny: false,
  crossAccount: false,
};

// 정책 조건을 켜고 끄며 허용·거부가 어떻게 바뀌는지 본다.
export function PolicyEvalDemo() {
  const [input, setInput] = useState<PolicyInput>(START);
  const verdict = evaluatePolicy(input);

  return (
    <div className="lesson-viz">
      <div className="lesson-viz-switches">
        {SWITCHES.map((s) => (
          <button key={s.key} type="button" aria-pressed={input[s.key]} onClick={() => setInput((v) => ({ ...v, [s.key]: !v[s.key] }))}>
            <span>{s.label}</span>
            <span aria-hidden="true">{input[s.key] ? '켬' : '끔'}</span>
          </button>
        ))}
      </div>
      <div className={cn('lesson-viz-verdict', verdict.allowed ? 'is-ok' : 'is-bad')} aria-live="polite">
        <strong>{verdict.allowed ? '허용' : '거부'}</strong>
        <span>{verdict.reason}</span>
      </div>
    </div>
  );
}
