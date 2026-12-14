// kubectl 연습 과제 모음. 정의는 labs/ 아래 자격증별 파일에 있다.
import { CKA_LABS } from './labs/cka';
import { CKAD_LABS } from './labs/ckad';
import { CKS_LABS } from './labs/cks';
import type { KubeLab } from './labs/shared';

export type { KubeLab, LabStep, StepCheckInput } from './labs/shared';

export const KUBE_LABS: KubeLab[] = [...CKA_LABS, ...CKAD_LABS, ...CKS_LABS];
