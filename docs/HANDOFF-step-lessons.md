# 강의 단계 양식 변환 인계 (2026-12-18 중단)

브랜치 `content/step-lessons`. 승인된 양식: 이론은 펼치고, 확인 문제는 적게, 눌러 보는 그림.
양식과 작업 방법은 `scripts/lesson-convert/README.md` 에 있다. 영어판(`content/en/`)은 예전 양식 그대로다.

## 진행 상황

| 자격증 | 변환 | 남은 날 | 검증 수준 |
|---|---|---|---|
| SAA-C03 | 60/60 | - | 주별 검증 + 375px 확인 |
| CLF-C02 | 30/30 | - | 검증 + 375px 확인 |
| AIF-C01 | 30/30 | - | 검증 + 375px 확인 |
| CKA | 30/30 | - | 검증 + 375px 확인 |
| CKS | 20/20 | - | 합친 브랜치 테스트·빌드만 |
| DVA-C02 | 65/65 | - | 합친 브랜치 테스트·빌드만 |
| SOA-C02 | 60/60 | - | 합친 브랜치 테스트·빌드만 |
| CKAD | 15/20 | week2 day1~5 | 합친 브랜치 테스트·빌드만 |
| 리눅스마스터 2급 | 45/55 | week10, week11 | 합친 브랜치 테스트·빌드만 |
| SQLD | 10/40 | week3~8 | 합친 브랜치 테스트·빌드만 |

미착수: DOP-C02, DEA-C01, MLA-C01, SAP-C02, SCS-C03, 리눅스마스터 1급, CCAR-F, CCAR-P, MLS-C01(맨 뒤).

## 집에서 시작하기

```bash
git fetch origin
git switch content/step-lessons
npm ci
npm run dev
```

변환 스크립트에는 Python 이 필요하다. 자격증 하나를 맡길 때 예시 지시:

> `scripts/lesson-convert/README.md` 를 읽고 `content/aws-certs/<cert>/` 의 남은 날을 단계 양식으로 바꿔줘. 데모는 `src/lib/lessonDemoSets/<cert>.ts` 에만.

## SQLD week3~8 초안

`scripts/lesson-convert/pending/sqld/` 에 작성만 하고 **실행하지 않은** 스크립트가 있다. 검토 후 저장소 루트에서:

```bash
PYTHONPATH=scripts/lesson-convert:scripts/lesson-convert/pending/sqld python scripts/lesson-convert/pending/sqld/w3.py
```

다 쓰면 `pending/` 폴더는 지운다.

## push 전·배포 전 할 일

- "합친 브랜치 테스트·빌드만" 인 자격증은 375px 화면 확인(가로 넘침, 그림 클릭)을 하지 않았다.
- 코드 리뷰를 아직 하지 않았다.
- 원문과 새 확인 문제·그림 설명의 사실 검토를 하지 않았다.
- 코드 블록으로 그린 글자 그림이 일부 변환에서 빠졌다(SAA-C03, CLF-C02 는 되살리지 않음. CLF 33개).
- `src/components/AuthForm.tsx` 의 lint 오류 1건은 이번 작업 전부터 있었다.
- 전체 vitest 는 부하가 크면 타임아웃이 난다. 실패한 파일만 빌드 없이 다시 돌린다.
