# 시각 자료(SVG) 후보 목록 — SQLD·AWS 12개 자격증 (2026-12-04)

계획서: [`P10-visual-aids-plan.md`](P10-visual-aids-plan.md). 이 문서는 **1단계(조사) 산출물**이다. 아직 그림도 본문도 바꾸지 않았다. 사용자가 후보를 승인하면 2단계(그리기)로 간다.

## 읽는 법과 한계
- 자격증마다 에이전트 하나가 **읽기 전용**으로 일차를 훑어 만든 초안이다.
- **본문을 끝까지 읽지 않았다.** 각 일차의 `##` 제목, 기존 이미지 링크, ASCII 도식 위치로 판단했다. 그래서 삽입 위치(절 이름)와 "ASCII 교체" 표시는 추정이다. 그릴 때 해당 일차를 열어 확인한다.
- "사실 확인 필요" 표시가 붙은 그림은 공식 문서로 먼저 검증한 뒤에만 그린다. 확신 없으면 빼거나 구조만 그린다.
- 언어 규칙(사용자 결정 12-04): **언어 중립(Y)** = 글자가 서비스명·SQL 키워드·숫자·기호뿐이면 SVG 한 개를 한·영이 공유. **한·영 쌍(N)** = 한국어 설명 글자가 있으면 두 벌.
- 여러 일차가 같은 그림을 공유하는 경우가 있어 합계에 일부 중복이 있을 수 있다(SAP-C02 에서 4건 확인 못 함). 제작은 한 번만 한다.

## 전체 요약

| 자격증 | 일차 | 기존 그림 | 신규 후보 | A | B | C | 언어 중립(Y) |
|---|---|---|---|---|---|---|---|
| SQLD | 40 | 15 | 37 | 16 | 19 | 2 | 25 (68%) |
| CLF-C02 | 30 | 3 | 42 | 15 | 24 | 3 | 26 (62%) |
| AIF-C01 | 30 | 2 | 49 | 19 | 26 | 4 | 17 (35%) |
| SAA-C03 | 60 | 4 | 125 | 67 | 52 | 6 | 89 (70%) |
| SOA-C02 | 60 | 3 | 95 | 38 | 41 | 16 | 77 (81%) |
| SCS-C03 | 60 | 1 | 81 | 42 | 28 | 11 | 71 (88%) |
| DEA-C01 | 50 | 1 | 94 | 32 | 57 | 5 | 65 (69%) |
| MLA-C01 | 50 | 6 | 53 | 26 | 23 | 4 | 51 (96%) |
| MLS-C01 | 60 | 4 | 79 | 37 | 37 | 5 | 65 (82%) |
| DVA-C02 | 65 | 1 | 101 | 41 | 44 | 16 | 86 (85%) |
| SAP-C02 | 80 | 1 | 151 | 74 | 64 | 13 | 138 (91%) |
| DOP-C02 | 80 | 1 | 129 | 52 | 61 | 16 | 121 (94%) |
| **합계** | **665** | **42** | **1,036** | **459** | **476** | **101** | **831 (80%)** |

- 우선순위: A = 이해 향상 큼, B = 있으면 좋음, C = 선택. **A 459개부터** 자격증 단위 PR 로 만든다.
- 영어판 없는 자격증(DOP-C02 등)은 한·영 쌍이 필요해도 한국어판 하나만 만들면 된다.
- 한·영 쌍이 필요한 후보가 많은 곳: AIF-C01(65%), CLF-C02(38%), SQLD(32%), SAA-C03(30%).

---


# 자격증: sqld

### SQLD 그림 후보 조사 (docs/P10-visual-aids-plan.md §2-3 기준)

- 일차 40 / 기존 그림 15 (w1:3 w2:2 w4:3 w5:2 w6:2 w7:2 w8:1) / 제안 신규 37
- 우선순위 A 16 / B 19 / C 2
- 언어 무관(Y, 한 파일로 ko+en 공용) 25 (68%) / 한·영 쌍 필요(N) 12
- 0개 일차 15 (이유는 표에 적음)
- 한계: 일차 본문 전체를 읽지 않고 헤딩·기존 그림 파일명·ASCII 유무(화살표/상자 문자 수)로 판단함. "ASCII 대체"는 해당 일차에 ASCII 상자/화살표가 있는 경우만 가능성 표기하며 본문 확인 필요. 기존 SVG 와의 중복은 파일명 기준.
- 표기: `파일명` — 그리는 것 / 유형 / 삽입 위치(그 절 뒤) / 언어무관 Y·N / ASCII 대체 / 우선순위

### 1주 (모델링 1)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w1-d1 | 데이터 모델링 개요 | 1 | - | ERD(erd-shopping-mall) 이미 있고 나머지는 나열형 |
| w1-d2 | 3단계 스키마와 모델링 단계 | 1 | `sqld-w1-modeling-stages.svg` — 개념→논리→물리 모델링 3단계와 산출물 흐름 / 흐름 / "모델링의 세 단계" / N / ASCII 대체 가능성(화살표 9) / B | |
| w1-d3 | 엔터티 | 0 | `sqld-w1-entity-by-timing.svg` — 기본·중심·행위 엔터티가 발생 순서대로 이어지는 도식 / 흐름 / "발생 시점에 따른 분류" / N / 아니오 / B | |
| w1-d4 | 속성 | 0 | `sqld-w1-entity-attribute-structure.svg` — 엔터티·인스턴스·속성·속성값 포함 관계를 표 한 장에 겹쳐 표시 / 구조 / "엔터티·인스턴스·속성·속성값의 관계" / N / 아니오 / B | |
| w1-d5 | 관계 | 1 | - | cardinality-notation 이 차수·선택사양·IE/Barker 를 이미 담음 |

### 2주 (모델링 2)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w2-d1 | 식별자 | 0 | `sqld-w2-identifying-vs-nonidentifying.svg` — 식별 관계(부모 PK 가 자식 PK 로 전파) vs 비식별(FK 일반 속성) 나란히 / 비교 / "식별 관계와 비식별 관계" / N / 아니오 / A | |
| w2-d2 | 정규화 | 1 | `sqld-w2-functional-dependency.svg` — 완전·부분·이행 함수 종속 화살표 / 구조 / "함수 종속" / N / 아니오 / A (normalization-steps 와 겹치는지 확인 필요)<br>`sqld-w2-update-insert-delete-anomalies.svg` — 한 테이블에서 갱신·삽입·삭제 이상 / 비교 / "이상현상" / N / 아니오 / B | |
| w2-d3 | 반정규화 | 1 | - | denormalization-tradeoff 가 있고 분할 기법은 본문에 "그림으로" 절이 이미 있음 |
| w2-d4 | 관계와 조인, 모델이 표현하는 트랜잭션 | 0 | `sqld-w2-hierarchical-model.svg` — 자기참조(재귀) 관계로 나무 표현 / 구조 / "계층형 데이터 모델" / N / 아니오 / B<br>`sqld-w2-exclusive-relationship.svg` — 상호배타적 관계(아크) 표기 / 구조 / "상호배타적 관계" / N / 아니오 / B | |
| w2-d5 | Null 속성과 본질식별자 vs 인조식별자 | 0 | - | 코드 결과·표 중심, 3주 NOT IN 그림으로 대체. 인조식별자 단점은 두 문단이라 표로 충분 |

### 3주 (SQL 기본·함수)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w3-d1 | 관계형 DB 와 SELECT | 0 | - | 용어·문법 나열(DDL/DML 분류는 표로 충분) |
| w3-d2 | 문자·숫자 함수 | 0 | `sqld-w3-single-vs-multi-row.svg` — 단일행 함수(n→n) vs 다중행 함수(n→1) / 비교 / "함수는 두 부류다" / N / ASCII 대체 가능성(화살표 17) / B<br>`sqld-w3-round-trunc-negative-digits.svg` — 숫자선 위 ROUND/TRUNC 음수 자릿수 / 구조 / "음수 자릿수" / Y / 아니오 / B | |
| w3-d3 | 날짜·변환 함수 | 0 | `sqld-w3-type-conversion.svg` — VARCHAR2·NUMBER·DATE 사이 TO_CHAR/TO_DATE/TO_NUMBER 와 암시적 변환 화살표 / 흐름 / "명시적 변환 — TO_CHAR, TO_DATE, TO_NUMBER" / Y / 아니오 / A<br>`sqld-w3-date-functions-timeline.svg` — ADD_MONTHS·MONTHS_BETWEEN·LAST_DAY·NEXT_DAY 를 달력 선 위에 / 상태 / "날짜 함수" / Y / 아니오 / B | |
| w3-d4 | NULL 함수와 CASE·DECODE | 0 | `sqld-w3-null-functions.svg` — NVL·NVL2·NULLIF·COALESCE 입력→출력 비교 / 비교 / "NULL 을 다루는 함수" / Y / 아니오 / B | |
| w3-d5 | WHERE 절 | 0 | `sqld-w3-not-in-null.svg` — NOT IN (1, NULL) 이 UNKNOWN 이 되어 0행이 되는 과정 / 흐름 / "부정 연산자와 NOT IN 의 함정" / Y / 아니오 / A<br>`sqld-w3-operator-precedence.svg` — NOT > AND > OR 와 괄호에 의한 해석 차이 / 구조 / "논리 연산자와 우선순위" / Y / 아니오 / B | |

### 4주 (집계·정렬·조인)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w4-d1 | GROUP BY 와 집계 함수 | 0 | `sqld-w4-group-by-collapse.svg` — 여러 행이 부서별 그룹으로 모여 그룹당 한 행이 되는 과정 / 흐름 / "GROUP BY — 그룹마다 한 행" / Y / 아니오 / A | |
| w4-d2 | HAVING 과 실행 순서 | 1 | - | execution-order 이미 있음 |
| w4-d3 | ORDER BY 절과 정렬 | 0 | `sqld-w4-null-sort-position.svg` — ASC/DESC 에서 NULL 위치와 NULLS FIRST/LAST / 비교 / "NULL 은 어디로 가나" / Y / 아니오 / C | 나머지는 코드 결과 중심 |
| w4-d4 | 조인 (EQUI·Non-EQUI·(+)) | 1 | `sqld-w4-cartesian-vs-equi.svg` — 3×4 카티션 곱 12행 vs 조건으로 줄어든 결과 / 비교 / "카테시안 곱 — 조건을 빠뜨리면" / Y / 아니오 / B<br>`sqld-w4-non-equi-range-join.svg` — 급여가 등급 구간 안에 들어가 매칭 / 구조 / "Non-EQUI 조인" / Y / 아니오 / B | |
| w4-d5 | 표준 조인 (ANSI) | 1 | `sqld-w4-on-vs-where-outer.svg` — LEFT JOIN 에서 ON 조건 vs WHERE 조건 결과 비교 / 비교 / "ON 에 둘까, WHERE 에 둘까" / Y / 아니오 / A | |

### 5주 (서브쿼리·집합·그룹함수)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w5-d1 | 서브쿼리 기본 | 0 | `sqld-w5-subquery-positions.svg` — SELECT(스칼라)/FROM(인라인뷰)/WHERE(중첩) 자리 / 구조 / "서브쿼리가 들어가는 자리" / Y / 아니오 / A<br>`sqld-w5-any-all.svg` — ANY(최솟값/최댓값 기준)·ALL 비교를 수직선으로 / 비교 / "ANY 와 ALL" / Y / 아니오 / B | |
| w5-d2 | 상관·스칼라 서브쿼리·인라인 뷰 | 0 | `sqld-w5-correlated-execution.svg` — 비상관(안쪽 1회) vs 상관(바깥 행마다 안쪽 반복) / 흐름·비교 / "실행 방식 차이" / N / 아니오(ASCII 1) / A | |
| w5-d3 | 집합 연산자 | 1 | - | set-operators 이미 있음 |
| w5-d4 | ROLLUP·CUBE | 1 | - | rollup-cube 이미 있음 |
| w5-d5 | GROUPING SETS 와 GROUPING | 0 | `sqld-w5-grouping-flag.svg` — 소계 행의 NULL 과 GROUPING()=1 대 실제 NULL(0) / 비교 / "GROUPING 함수 — 이 NULL 은 소계인가" / Y / 아니오 / B | |

### 6주 (윈도우·TopN·계층·셀프 조인)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w6-d1 | 순위 함수 | 0 | `sqld-w6-rank-ties.svg` — 동점 있는 점수에 RANK/DENSE_RANK/ROW_NUMBER 결과 나란히 / 비교 / "RANK · DENSE_RANK · ROW_NUMBER" / Y / 아니오(ASCII 3) / A | |
| w6-d2 | 집계·LAG/LEAD 윈도우 | 1 | `sqld-w6-window-frame.svg` — ROWS vs RANGE 프레임(동점 포함 여부) / 비교 / "ROWS 와 RANGE, 윈도우 절 읽기" / Y / 아니오 / A<br>`sqld-w6-lag-lead.svg` — 현재 행 기준 앞/뒤 행 참조 / 구조 / "LAG · LEAD — 앞뒤 행 값" / Y / 아니오 / C | |
| w6-d3 | Top N (ROWNUM·FETCH) | 0 | `sqld-w6-rownum-before-orderby.svg` — 번호 부여→정렬 순서 때문에 잘못된 Top N, 인라인 뷰로 해결 / 흐름 / "ORDER BY 와 같이 쓰면 — 정렬 전에 잘린다" / Y / ASCII 대체 가능성(5) / A<br>`sqld-w6-rownum-eq-2.svg` — ROWNUM=2 가 0행인 이유(번호가 후보 행마다 재부여) / 상태 / "ROWNUM = 2 가 0행인 이유" / Y / 아니오 / B | |
| w6-d4 | 계층형 질의 | 1 | `sqld-w6-prior-direction.svg` — PRIOR 위치에 따른 순방향/역방향 탐색 / 비교 / "역방향 — 아래에서 위로" / Y / 아니오(ASCII 6, 대체 검토) / A<br>`sqld-w6-where-vs-connect-by.svg` — CONNECT BY 조건(가지 전체 제외) vs WHERE(행만 제거) / 비교 / "WHERE 와 CONNECT BY — 조건 위치가 결과를 바꾼다" / Y / 아니오 / B | |
| w6-d5 | 셀프 조인 | 0 | `sqld-w6-self-join-aliases.svg` — 한 EMP 테이블을 e(사원)/m(관리자) 두 별칭으로 읽어 mgr=empno 로 잇기 / 구조 / "사원과 관리자" / Y / 아니오 / A | |

### 7주 (PIVOT·정규식·DML·TCL·DDL)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w7-d1 | PIVOT·UNPIVOT | 1 | - | pivot-transform 이미 있음 |
| w7-d2 | 정규 표현식 | 0 | - | 메타문자·함수 목록과 예시 결과 중심, 표로 충분 |
| w7-d3 | DML (INSERT·UPDATE·DELETE·MERGE) | 0 | `sqld-w7-merge-flow.svg` — ON 매칭 행은 UPDATE, 없으면 INSERT / 흐름 / "MERGE — 있으면 고치고 없으면 넣기" / Y / 아니오 / A<br>`sqld-w7-delete-truncate-drop.svg` — DELETE/TRUNCATE/DROP 이 지우는 범위(행/데이터/구조)와 롤백 가능성 비교 / 비교 / "DELETE · TRUNCATE · DROP" / N / 아니오 / B (Oracle 롤백 여부 사실 확인 필요) | |
| w7-d4 | 트랜잭션 | 1 | `sqld-w7-savepoint-rollback.svg` — SAVEPOINT 여러 개와 ROLLBACK TO 시점별 남는 변경 타임라인 / 상태 / "SAVEPOINT — 일부만 되돌리기" / Y / 아니오 / A | |
| w7-d5 | DDL·제약조건·DCL | 0 | `sqld-w7-fk-delete-options.svg` — 부모 행 삭제 시 ON DELETE CASCADE / SET NULL / 기본(거부) 결과 비교 / 비교 / "FOREIGN KEY 의 삭제 옵션" / Y / 아니오 / A (본문이 다루는 옵션 목록 확인 필요) | |

### 8주 (함정·요약 노트)
| week-day | 제목 | 기존 | 제안 | 0개 이유 |
|---|---|---|---|---|
| w8-d1 | NULL 총정리 | 0 | - | 3주 not-in-null 제안 및 2주 NULL 내용과 중복, 코드 결과·표가 핵심 |
| w8-d2 | 실행 순서·오류 함정 | 1 | - | execution-order 이미 있음 |
| w8-d3 | 다른 DB 문법 (Oracle vs SQL Server) | 0 | - | 문법 대응표 성격, 표로 충분 |
| w8-d4 | 1과목 요약 | 0 | `sqld-w8-normalization-decision-flow.svg` — 1NF→2NF→3NF→BCNF 판정 질문 순서 / 흐름 / "정규화 판정 순서" / N / ASCII 대체 가능성(화살표 20, 본문 확인 필요) / B | |
| w8-d5 | 2과목 요약 | 0 | - | 요약 노트라 1~7주 그림을 재사용하는 것이 낫고 새 그림은 중복 |

---

# 자격증: clf-c02

### CLF-C02 그림 후보 조사 (읽기 전용)

- 일차 30 / 기존 그림 3 (w1d1 capacity-vs-demand, w1d3 shared-responsibility-spectrum, w2d4 cloudfront-route53) / 제안 합계 **42**
- 우선순위 A 15 / B 24 / C 3
- 언어 중립(Y) 26 / 42 (약 62%). 나머지 16개는 한국어 설명이 필요해 한·영 쌍 필요 (영어판 `content/en/clf-c02/week*/day*.md` 존재)
- 방법 주의: 일차 파일을 전부 읽지 않았다(헤딩 목록 + 구조성 구간 샘플 확인). 판단 근거가 헤딩뿐인 항목은 삽입 위치만 헤딩 기준이다.
- 기존 그림과 이름 겹침 없음(`capacity-vs-demand`, `shared-responsibility-spectrum`, `cloudfront-route53` 외 clf 관련 파일 없음). 본문에 ASCII 도식이 많은 일차(w2d3, w3d2, w3d3, w1d2, w4d5)는 교체 후보로 표시했다. ASCII 는 지우지 않는다.
- 표기: `파일명` — 내용 (유형 / 삽입: 헤딩 뒤 / 언어중립 Y·N / ASCII교체 여부 / 우선순위)
- "사실 확인 필요"는 그림에 넣을 동작·분류를 그리기 전에 본문·공식 문서와 대조할 것.

### Week 1

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w1-d1 | 클라우드 컴퓨팅이란 무엇인가 | 1 | `clf-c02-w1-iaas-paas-saas.svg` — IaaS/PaaS/SaaS 층별로 누가 관리하는지 쌓기 (비교 / 삽입: "IaaS · PaaS · SaaS — 어디까지 남이 해 주는가" 뒤 / N / 신규 / A)<br>`clf-c02-w1-deployment-models.svg` — 퍼블릭·프라이빗·하이브리드 위치 관계 (구조 / "클라우드의 3가지 배포 모델" 뒤 / N / 신규 / C) | |
| w1-d2 | AWS 글로벌 인프라 | 0 | `clf-c02-w1-region-az-edge.svg` — 리전 ⊃ AZ ⊃ 데이터센터, 엣지 로케이션은 별도 층 (구조 / "리전 · AZ · 엣지, 한눈에 구분하기" 뒤 / Y(영문 용어만) / 신규 / A)<br>`clf-c02-w1-az-failure.svg` — 한 AZ 장애 시 나쁜 설계(전부 한 AZ) vs 좋은 설계(AZ 분산) (비교·상태 / "AZ가 하나 죽으면 실제로 무슨 일이 벌어지나" 뒤 / N / 기존 ASCII 교체 / B) | |
| w1-d3 | 공동 책임 모델 | 1 | (없음) | 기존 spectrum 그림이 "경계선 이동"을 이미 전달. 두 목록은 표로 충분 |
| w1-d4 | Well-Architected 6대 기둥과 클라우드 채택 가치 | 0 | `clf-c02-w1-six-pillars.svg` — 6개 기둥을 지붕 아래 나란히 (구조 / "6대 기둥 한눈에 보기" 뒤 / Y(기둥 영문명) / 신규 / B) | |
| w1-d5 | Week 1 종합 복습 | 0 | (없음) | 복습일. Day 2·3·4 그림을 재사용하면 충분(새 정보 없음) |

### Week 2

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w2-d1 | 컴퓨팅 개요: EC2, Lambda, ECS/Fargate | 0 | `clf-c02-w2-compute-spectrum.svg` — EC2 / ECS·Fargate / Lambda 로 갈수록 AWS 가 관리하는 범위가 넓어지는 축 (비교 / "하나의 축으로 보는 세 가지 컴퓨팅" 뒤 / N / 신규 / A)<br>`clf-c02-w2-elb-asg.svg` — ELB 가 요청을 나누고 Auto Scaling 이 EC2 대수를 늘림·줄임 (구조·흐름 / "EC2 곁에 늘 함께 나오는 두 서비스" 뒤 / Y / 신규 / A) | |
| w2-d2 | 스토리지 개요: S3, EBS, EFS·FSx | 0 | `clf-c02-w2-object-block-file.svg` — 객체(S3)·블록(EBS)·파일(EFS) 접근 방식과 EC2 연결 비교 (비교 / "세 가지 저장 방식: 객체 · 블록 · 파일" 뒤 / Y / 신규 / A)<br>`clf-c02-w2-ebs-snapshot.svg` — EBS 는 한 AZ 의 EC2 에 붙고 스냅샷이 S3 로 저장됨 (구조 / "스냅샷 — 볼륨의 사진 한 장" 뒤 / Y / 신규 / B, 스냅샷 저장 위치 사실 확인 필요)<br>`clf-c02-w2-s3-classes.svg` — 접근 빈도 낮아질수록 S3 스토리지 클래스가 이동하는 계단 (상태·시간 / "S3 스토리지 클래스: 얼마나 자주 꺼내 쓰는가" 뒤 / Y(클래스명) / 신규 / B, 숫자 넣지 않음) | |
| w2-d3 | 네트워킹 기초: VPC, 서브넷, SG, IGW | 0 | `clf-c02-w2-vpc-two-tier.svg` — VPC 안 2AZ × 퍼블릭/프라이빗 서브넷, IGW, NAT, 웹·DB, 보안 그룹 (구조 / "네 부품이 맞물리는 그림" 뒤 / Y / "대표 구성"·"네 부품" ASCII 2개 교체 / A)<br>`clf-c02-w2-sg-vs-nacl.svg` — 인스턴스 앞 보안 그룹 vs 서브넷 경계 NACL 위치 (비교 / "보안 그룹 vs 네트워크 ACL" 뒤 / Y / 신규 / B)<br>`clf-c02-w2-vpc-outside-links.svg` — VPC 를 바깥과 잇는 IGW·VPN·Direct Connect (비교 / "VPC를 바깥과 잇는 다른 통로들" 뒤 / Y / 신규 / B) | |
| w2-d4 | 콘텐츠 전송과 DNS | 1 | `clf-c02-w2-dns-resolution.svg` — 브라우저→리졸버→루트→TLD→권한 DNS 순서 (흐름 / "DNS를 처음부터 — 인터넷의 전화번호부" 뒤 / Y / 신규 / B)<br>`clf-c02-w2-route53-policies.svg` — Simple·Weighted·Latency·Failover·Geolocation 이 트래픽을 나누는 모양 (비교 / "라우팅 정책" 뒤 / Y(정책명) / 신규 / B, 정책 목록은 본문 대조 필요) | 요청 경로·히트/미스는 기존 cloudfront-route53 이 다룸. 중복 제안 안 함 |
| w2-d5 | Week 2 종합 복습 | 0 | `clf-c02-w2-core-services-map.svg` — 컴퓨팅·스토리지·네트워킹·엣지 서비스 지도 (구조 / "한눈에 보는 핵심 서비스 1 지도" 뒤 / Y / 기존 ASCII 교체 여부 미확인 / B) | |

### Week 3

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w3-d1 | 데이터베이스 개요 | 0 | `clf-c02-w3-db-selection-map.svg` — 데이터 성격별(관계형 RDS·Aurora / NoSQL DynamoDB / 캐시 ElastiCache / DW Redshift) 선택 지도 (비교 / "데이터 성격별 DB 선택 기준" 뒤 / Y / 신규 / A)<br>`clf-c02-w3-multiaz-vs-readreplica.svg` — 다중 AZ(장애 조치용 대기본) vs Read Replica(읽기 분산) (비교 / "헷갈리기 쉬운 짝: 다중 AZ vs Read Replica" 뒤 / Y / 신규 / A, 동기·비동기 표기는 사실 확인 필요) | |
| w3-d2 | 애플리케이션 통합 | 0 | `clf-c02-w3-sns-sqs-fanout.svg` — 발행자→SNS 주제→SQS 큐 여러 개→각 시스템 (흐름 / "실무 패턴: SNS + SQS 팬아웃" 뒤 / Y / 기존 ASCII 교체 / A)<br>`clf-c02-w3-coupling-vs-queue.svg` — 직접 호출 연쇄 vs 큐로 끊은 구조, 급증 트래픽 완충 (비교 / "큐가 트래픽 급증을 견디는 방식: 댐과 수문" 뒤 / N / 기존 ASCII 교체 / B)<br>`clf-c02-w3-eventbridge-flow.svg` — 이벤트 소스→이벤트 버스→규칙→대상 (흐름 / "Amazon EventBridge" 뒤 / Y / 신규 / B, 구성요소 명칭 본문 대조 필요) | |
| w3-d3 | 관리·모니터링 도구 | 0 | `clf-c02-w3-cloudwatch-alarm-flow.svg` — 지표→경보(OK/ALARM/INSUFFICIENT_DATA)→SNS 알림·Auto Scaling (흐름·상태 / "경보가 울린 다음에 무슨 일이 벌어지나" 뒤 / Y / 기존 ASCII 교체 / B)<br>`clf-c02-w3-watch-trail-config.svg` — 같은 사건에 대해 CloudWatch(지금 상태) / CloudTrail(누가 호출) / Config(설정 변화·준수) 가 보는 지점 (비교 / "네 도구를 한 장으로 구분하기" 뒤 / N / 신규 / A) | |
| w3-d4 | 배포·자동화·기타 | 0 | `clf-c02-w3-cloudformation-flow.svg` — 템플릿→스택→리소스, 삭제 시 함께 정리 (흐름 / "템플릿과 스택 — 두 단어만 알면 된다" 뒤 / Y / 신규 / B)<br>`clf-c02-w3-manage-spectrum.svg` — EC2 / Beanstalk / ECS·EKS / Fargate / Lambda 로 "얼마나 맡기나" 축 (비교 / "호텔에 비유한 얼마나 맡기나 스펙트럼" 뒤 / N / 신규 / B; w2d1 그림과 범위 겹침 주의 — w2d1 은 3종, 이쪽은 5종 확장판) | |
| w3-d5 | Week 3 종합 복습 | 0 | `clf-c02-w3-core-services-map.svg` — DB·통합·모니터링·IaC 서비스 지도 (구조 / "한눈에 보는 핵심 서비스 2 지도" 뒤 / Y / 기존 ASCII 교체 여부 미확인 / B)<br>`clf-c02-w3-pick-flow.svg` — 막혔을 때 판단 흐름 (흐름 / "막혔을 때의 판단 흐름" 뒤 / N / 기존 텍스트 대체 검토 / C) | |

### Week 4

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w4-d1 | 공동 책임 모델 심화와 IAM 기본기 | 0 | `clf-c02-w4-iam-components.svg` — 사용자·그룹·역할·정책 관계 (구조 / "IAM의 4가지 핵심 구성요소" 뒤 / Y / 신규 / A)<br>`clf-c02-w4-iam-role-assume.svg` — EC2 가 역할을 맡아 S3 에 접근, 키 하드코딩 없음 (흐름 / "사용자와 역할, 무엇이 다른가" 뒤 / Y / 신규 / B)<br>`clf-c02-w4-policy-evaluation.svg` — 기본 거부 → 허용 → 명시적 거부가 이김 (흐름 / "정책은 허용만 적는 게 아니다" 뒤 / N / 신규 / B, 평가 순서 사실 확인 필요) | 공동 책임 부분은 w1d3 기존 그림과 중복이라 제외 |
| w4-d2 | 보안 서비스 한눈에 보기 | 0 | `clf-c02-w4-edge-defense-layers.svg` — 인터넷→Shield(DDoS)→WAF(웹 요청)→CloudFront/ELB→앱 위치 (구조·흐름 / "무엇을 막는 건지 그림으로 보기" 뒤 / Y / 신규 / A, 계층 표기 사실 확인 필요)<br>`clf-c02-w4-detect-services.svg` — GuardDuty(계정·네트워크 활동) / Inspector(워크로드 취약점) / Macie(S3 민감 데이터)가 Security Hub 로 모임 (구조 / "GuardDuty · Inspector · Macie, 셋을 가르는 한 가지 기준" 뒤 / Y / 신규 / A, 탐지 대상 본문 대조 필요) | |
| w4-d3 | 규정 준수 | 0 | (없음) | Artifact·인증 프로그램은 목록·표형 정보. 리전 선택 4요소도 나열형이라 표로 충분 |
| w4-d4 | 데이터 보호: 암호화·키·비밀 | 0 | `clf-c02-w4-encrypt-in-transit-at-rest.svg` — 전송 중(구간 암호화) vs 저장 시(디스크/버킷) (비교 / "암호화의 두 가지 상태" 뒤 / N / 신규 / B)<br>`clf-c02-w4-secrets-hardcode-vs-manager.svg` — 코드에 비밀번호 박기 vs 앱이 Secrets Manager 호출 (비교·흐름 / "Secrets Manager: 비밀 정보의 안전한 보관" 뒤 / N / 신규 / B) | |
| w4-d5 | Week 4 종합 | 0 | `clf-c02-w4-security-map.svg` — 보안 서비스를 위협 방향·역할로 배치한 지도 (구조 / "전체 한 장 흐름도" 뒤 / Y / 기존 ASCII 6줄 교체 / B) | |

### Week 5

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w5-d1 | 요금 모델 | 0 | `clf-c02-w5-pricing-positioning.svg` — 온디맨드·RI·Savings Plans·Spot·전용 호스트를 "약정 정도 × 중단 가능성" 축에 배치, 수치 없음 (비교 / "다섯 가지 구매 방식 한눈에 비교" 뒤 / N / 신규 / A, 배치는 본문 표와 대조 필요) | |
| w5-d2 | 비용 관리 도구 | 0 | `clf-c02-w5-cost-tools-timeline.svg` — 사용 전/중/후 시간축에 Pricing Calculator·Budgets·Cost Explorer·CUR·태그 위치 (비교·시간 / "헷갈리는 넷을 한 번에 구분하기" 뒤 / N / 신규 / B) | |
| w5-d3 | 지원 플랜 | 0 | `clf-c02-w5-support-plans-ladder.svg` — Basic→Developer→Business→Enterprise 계단과 누적 기능(TAM 등) (비교 / "네 가지 지원 플랜" 뒤 / Y(플랜명·기능명 영문) / 신규 / B, **사실 확인 필요**: 플랜별 기능 매핑은 공식 비교표 대조) | |
| w5-d4 | 청구 구조 | 0 | `clf-c02-w5-organizations-tree.svg` — 관리 계정 → OU → 멤버 계정 트리 (구조 / "AWS Organizations: 여러 계정을 묶어 다스린다" 뒤 / Y / 신규 / A)<br>`clf-c02-w5-consolidated-billing.svg` — 여러 계정 사용량이 관리 계정의 청구서 한 장으로 합쳐짐 (흐름 / "통합 결제(Consolidated Billing)" 뒤 / N / 신규 / B) | |
| w5-d5 | Week 5 종합 | 0 | (없음) | 복습일. 앞선 일차 그림 재사용 |

### Week 6

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w6-d1 | 도메인 복습 1 | 0 | (없음) | 복습·번역표·체크리스트 중심. 새 구조 정보 없음 (w2·w3 지도 그림 재사용) |
| w6-d2 | 도메인 복습 2 | 0 | (없음) | 복습·번역표 중심. w4 지도·w5 그림 재사용 |
| w6-d3 | 전체 모의고사 페이스 | 0 | `clf-c02-w6-question-4steps.svg` — 문제 읽는 4단계 순서 (흐름 / "문제를 읽는 4단계 순서" 뒤 / N / 신규 / C) | |
| w6-d4 | 자주 틀리는 함정·키워드 | 0 | `clf-c02-w6-ha-ft-dr.svg` — 고가용성 vs 내결함성 vs 재해 복구가 대비하는 장애 범위(AZ 장애 / 장애 중에도 무중단 / 리전 전체) (비교 / "고가용성 vs 내결함성 vs 재해 복구" 뒤 / N / 신규 / B, 정의는 본문 대조 필요) | 나머지 쌍(ELB vs ASG, SG vs NACL 등)은 앞선 일차 그림으로 커버되고 번역표 중심 |
| w6-d5 | D-Day 마무리 | 0 | (없음) | 시험 구성·시간 배분은 수치·체크리스트라 그림 대상 아님 |

---

# 자격증: aif-c01

### aif-c01 그림 보강 후보 조사

- 대상: 30일(6주 x 5일), 영어판은 `content/en/aif-c01/week1~6` 가 있으나 본 조사는 한국어 일차 기준
- 기존 그림 2개: w1d1 `ai-ml-dl-nesting.svg`, w2d4 `ml-feedback-loop.svg`. `public/diagrams/` 에 `aif-*` 이름 파일 없음
- 제안 합계: 49개 (A 19 / B 26 / C 4), 평균 1.6개/일, 0개인 일차 6개(w1-d1, w1-d5, w2-d5, w6-d1, w6-d3, w6-d5)
- 언어 중립(Y) 17개 / 49개 = 35% (나머지 N은 한영 쌍 필요)
- 필드 표기: `파일명` — 내용 / 유형 / 삽입 위치(그 절 끝) / 언어중립 Y·N / ASCII 교체 여부 / 우선순위
- 중복 주의: w2d3 의 과적합·과소적합은 w1d4 의 `aif-c01-w1-fit-curves.svg` 를 재사용(새 파일 불필요). w2d5 는 w2d1 순환도를 재사용.
- 본문 ASCII 도식은 지우지 않는 것이 원칙이므로 "교체"는 SVG 를 ASCII 위에 추가하는 의미.

### Week 1

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w1-d1 | AI·ML·DL 의 관계와 차이 | 1 | (없음) | 포함 관계 그림이 이미 있고 나머지는 표·사례 나열 |
| w1-d2 | 학습 유형: 지도·비지도·강화 | 0 | `aif-c01-w1-learning-types.svg` — 레이블 있음/없음/보상 세 갈래와 대표 작업(분류·회귀/군집·차원축소/에이전트) / 비교 / 「학습 유형 한눈에 보기」 / N / 아니오 / B<br>`aif-c01-w1-rl-loop.svg` — Agent·Environment 사이 State·Action·Reward 순환 / 흐름 / 「강화학습은 어떻게 돌아가나」 / Y / ASCII 교체 / A | |
| w1-d3 | ML 이 적합한 문제 vs 아닌 문제 | 0 | `aif-c01-w1-ml-fit-flow.svg` — 규칙 명확? → 데이터 충분? → 오차 허용? 3단 판단 흐름 / 흐름 / 「판단 흐름도」 / N / ASCII 교체 / B | |
| w1-d4 | 핵심 용어 | 0 | `aif-c01-w1-train-infer.svg` — 학습 데이터(특성+레이블) → 학습 → 모델 → 추론 → 예측, 테스트 평가 분기 / 흐름 / 「학습과 추론 나란히 놓기」 / N / ASCII 교체 / B<br>`aif-c01-w1-fit-curves.svg` — 과소적합·적절·과적합 세 곡선 + 학습/검증 점수 간격 / 비교·상태 / 「과적합과 과소적합」 / Y / 아니오(w2d3 ASCII 와 공용) / A | |
| w1-d5 | Week 1 종합 | 0 | (없음) | 복습 일차. 주 흐름은 표·ASCII 와 앞 일차 그림으로 충분, 새 정보 없음 |

### Week 2

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w2-d1 | ML 수명주기 개요 | 0 | `aif-c01-w2-lifecycle-loop.svg` — 수집→준비→학습→평가→배포→모니터링 순환 + 성능 저하 시 수집으로 복귀 / 흐름 / 「하나의 순환 그림으로 보기」 / N / ASCII 교체 / A | |
| w2-d2 | 데이터: 정형/비정형·분리·품질 | 0 | `aif-c01-w2-data-split.svg` — 한 데이터를 학습/검증/테스트로 자른 막대, 테스트는 잠금 표시 / 구조 / 「데이터를 세 조각으로 나누는 이유」 / Y / 아니오 / B<br>`aif-c01-w2-data-leakage.svg` — 누수 세 경로(테스트 섞임·전처리 전체 적용·중복) 흐름 / 흐름 / 「데이터 누수의 세 가지 얼굴」 / N / 아니오 / B (세 경로 내용은 해당 절 확인 후 확정) | |
| w2-d3 | 모델 평가 기초 | 0 | `aif-c01-w2-confusion-matrix.svg` — 2x2 혼동행렬에 TP/FP/FN/TN 과 Precision·Recall 이 어느 칸을 쓰는지 색 표시 / 구조 / 「분류 결과의 네 가지 칸」 / Y / 표 보완 / A<br>`aif-c01-w2-threshold-tradeoff.svg` — 기준선을 옮길 때 정밀도↑ 재현율↓ 이동 / 상태 / 「기준선을 옮기면 무슨 일이 생기나」 / Y / 아니오 / B<br>(과적합 그림은 w1-d4 재사용) | |
| w2-d4 | ML 개발에서 사람의 역할 | 1 | `aif-c01-w2-rlhf-steps.svg` — 모범 답안 SFT → 답변 순위 → 보상 모델 → 정책 조정 4단계 / 흐름 / 「RLHF는 어떤 순서로 진행되나」 / N / 표 보완 / A<br>`aif-c01-w2-hitl-routing.svg` — 예측 확신도에 따라 자동 처리 vs 사람 검토로 분기 / 흐름 / 「HITL은 전부 사람이 본다가 아니다」 / N / 아니오 / B (A2I 세부는 사실 확인 필요) | |
| w2-d5 | Week 2 종합 | 0 | (없음) | 복습 일차. 수명주기 순환 ASCII 는 w2-d1 그림 재사용, 나머지는 표 |

### Week 3

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w3-d1 | 생성형 AI 란 무엇인가 | 0 | `aif-c01-w3-trad-vs-genai.svg` — 입력→전통 ML(라벨·수치 출력) vs 생성형(새 콘텐츠 출력) 나란히 / 비교 / 「전통 ML vs 생성형 AI」 / N / 아니오 / B<br>`aif-c01-w3-fm-one-many.svg` — 하나의 FM 이 요약·번역·코드·이미지 등 여러 작업으로 뻗는 구조, LLM 은 FM 의 부분집합 / 구조 / 「파운데이션 모델」 / N / 아니오 / B | |
| w3-d2 | LLM 은 어떻게 작동하나 | 0 | `aif-c01-w3-llm-pipeline.svg` — 토큰화→임베딩→컨텍스트 윈도우 안 Transformer→다음 토큰 예측 반복(temperature) / 흐름 / 「전체 흐름 한 번에 보기」 / N / ASCII 교체 / A<br>`aif-c01-w3-embedding-space.svg` — 2차원 점 지도에서 왕·여왕은 가깝고 사과는 멂 / 구조 / 「임베딩」 / N / ASCII 교체 / B<br>`aif-c01-w3-context-window.svg` — 윈도우 용량 막대에 입력+출력이 채워지고 넘치면 앞부분 잘림 / 상태 / 「컨텍스트 윈도우」 / N / 아니오 / B (넘침 동작 서술은 해당 절 확인) | |
| w3-d3 | 프롬프트 엔지니어링 기초 | 0 | `aif-c01-w3-prompt-ft-rag-ladder.svg` — 프롬프트→RAG→파인튜닝 비용·난이도 계단, 가중치 변경 여부 표시 / 비교 / 「프롬프트 vs 파인튜닝 vs RAG」 / N / 아니오 / A<br>`aif-c01-w3-prompt-anatomy.svg` — 지시·맥락·입력·형식 4요소가 한 프롬프트에 놓인 모습 / 구조 / 「좋은 프롬프트의 구성 요소」 / N / 아니오 / B<br>`aif-c01-w3-zero-few-shot.svg` — 예시 0개 vs 여러 개 프롬프트 나란히 / 비교 / 「Zero-shot vs Few-shot」 / N / 아니오 / B | |
| w3-d4 | 생성형 AI 의 한계와 위험 | 0 | `aif-c01-w3-nondeterminism.svg` — 같은 프롬프트에 대해 temperature 낮음/높음 출력 분포 비교 / 비교 / 「비결정성」 / N / 아니오 / C (본문에 temperature 서술이 있는지 사실 확인 필요) | 나머지 절(환각·편향·위험 나열·사용처 기준)은 목록·서술이라 표로 충분 |
| w3-d5 | Week 3 종합 | 0 | `aif-c01-w3-week-map.svg` — Day1~4(생성형→LLM 내부→프롬프트→위험) 연결 지도와 Bedrock/Clarify/Guardrails 매핑 / 구조 / 「한 장으로 보는 Week 3」 / N / ASCII 교체 / B | |

### Week 4

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w4-d1 | Amazon Bedrock | 0 | `aif-c01-w4-bedrock-overview.svg` — 앱→Bedrock API→여러 제공사 FM(Claude·Titan/Nova·Llama·Mistral…), 곁가지 Knowledge Bases·Guardrails·Agents / 구조 / 「Amazon Bedrock이란 무엇인가」 / Y / 아니오 / A<br>`aif-c01-w4-rag-two-phase.svg` — 수집(S3→청킹→임베딩→벡터 저장소)과 질의(질문 임베딩→검색→프롬프트 첨부→FM→인용) 두 줄 / 흐름 / 「RAG와 Knowledge Bases」 / Y / ASCII 교체 / A<br>`aif-c01-w4-agent-loop.svg` — 요청→계획→도구(API/Lambda) 호출→결과→응답 / 흐름 / 「에이전트」 / Y / 아니오 / C (본문 해당 절 미확인, 사실 확인 필요) | |
| w4-d2 | Amazon SageMaker | 0 | `aif-c01-w4-deploy-options.svg` — 실시간/서버리스/배치/비동기 4택 판단 트리 / 흐름 / 「학습과 배포」 / Y / ASCII 교체 / A<br>`aif-c01-w4-bedrock-vs-sagemaker.svg` — Bedrock(완성품 주문, 관리 범위 넓음) vs SageMaker(공유 주방, 데이터·알고리즘은 내 몫) 책임 경계 / 비교 / 「그래서 언제 Bedrock이고 언제 SageMaker인가」 / N / 아니오 / A<br>`aif-c01-w4-sagemaker-stage-tools.svg` — 수명주기 6단계 위에 Data Wrangler·Ground Truth·Studio·Training·Autopilot·Endpoints·Model Monitor 배치 / 구조 / 「SageMaker는 ML 수명주기 전체를 다룬다」 / Y / 표 보완 / C | |
| w4-d3 | AWS AI 서비스 (1) 비전·문서·텍스트·음성 | 0 | `aif-c01-w4-service-io-map.svg` — 입력(이미지·문서·텍스트·음성)→Rekognition/Textract/Comprehend/Transcribe/Polly/Translate→출력 / 구조 / 「한눈에 보는 6개 서비스」 / Y / 아니오 / A<br>`aif-c01-w4-voice-translate-chain.svg` — 음성→Transcribe→Translate→Polly→음성 파이프라인 / 흐름 / 「Transcribe & Polly」 / Y / 아니오 / B | |
| w4-d4 | AWS AI 서비스 (2) + Amazon Q | 0 | `aif-c01-w4-lex-intent-slot.svg` — 인텐트 판별→슬롯 채우기→빈 슬롯 되묻기→Lambda 실행 / 흐름 / 「Lex」 / N / ASCII 교체 / A<br>`aif-c01-w4-personalize-vs-forecast.svg` — 행동 기록→추천 vs 시계열→수치 예측 나란히 / 비교 / 「Personalize & Forecast」 / N / 아니오 / B<br>`aif-c01-w4-q-rename-map.svg` — Amazon Q(Business/Developer)와 Quick·Kiro 이름 변천 지도 / 상태 / 「바뀌는 이름들」 / N / 아니오 / B (이름 변경 내용은 사실 확인 필요) | |
| w4-d5 | Week 4 종합: AWS AI/ML 서비스 지도 | 0 | `aif-c01-w4-service-decision-tree.svg` — 정해진 작업? → 입력 종류별 서비스 → 아니면 Bedrock/Q/SageMaker 판별 트리 / 흐름 / 「판별 순서」 / Y / ASCII 교체 / A<br>`aif-c01-w4-three-layers.svg` — 사전 구축 AI 서비스 / Bedrock·Q / SageMaker 3계층 쌓기와 각 층의 관리 부담 / 구조 / 「큰 그림: 3개 계층으로 보기」 / Y / 아니오 / A<br>`aif-c01-w4-service-pipelines.svg` — Transcribe→Comprehend, Textract→Bedrock 같은 결합 패턴 / 흐름 / 「서비스 결합(파이프라인) 패턴」 / Y / 아니오 / B (조합 목록은 해당 절 확인 필요) | |

### Week 5

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w5-d1 | 책임 있는 AI 의 원칙 | 0 | `aif-c01-w5-bias-two-meanings.svg` — 통계적 편향(모델 단순화로 인한 오차) vs 사회적 편향(집단 간 불공정) 비교 / 비교 / 「편향이라는 단어의 두 가지 뜻」 / N / 아니오 / B<br>`aif-c01-w5-explainability-spectrum.svg` — 쉬운 모델(선형·트리)↔어려운 모델(딥러닝) 축에서 설명가능성↔성능 경향 / 구조 / 「설명하기 쉬운 모델과 어려운 모델」 / N / 아니오 / B | 8개 차원 소개는 목록이라 표로 충분 |
| w5-d2 | AWS 의 책임 있는 AI 도구 | 0 | `aif-c01-w5-tools-on-lifecycle.svg` — 선택→학습 전→학습 후→배포 전→운영(전통 ML/생성형/사람 검토) 타임라인 위에 AI Service Cards·Clarify·Model Cards·Model Monitor·Guardrails·A2I 배치 / 상태 / 「수명주기 단계로 도구 배치하기」 / N / 표 보완 / A<br>`aif-c01-w5-guardrails-flow.svg` — 사용자 입력→Guardrails(입력 필터)→FM→Guardrails(출력 필터)→응답 / 흐름 / 「Bedrock Guardrails」 / Y / 아니오 / A | |
| w5-d3 | AI 보안 | 0 | `aif-c01-w5-shared-responsibility-bedrock.svg` — AWS(인프라·서비스 가용성) vs 고객(IAM·입력 데이터·키·Guardrails 구성·기록) 층 구조 / 구조 / 「Bedrock 을 쓸 때 책임은 어떻게 나뉘나」 / N / 표 보완 / A<br>`aif-c01-w5-privatelink-path.svg` — VPC→공용 인터넷→퍼블릭 엔드포인트 vs VPC→인터페이스 엔드포인트→Bedrock(인터넷 미경유) / 비교 / 「PrivateLink」 / Y / 아니오 / A<br>`aif-c01-w5-four-layers.svg` — 한 호출을 IAM(누가)·KMS(저장)·TLS(전송)·PrivateLink(경로)가 각각 어디서 지키는지 / 구조 / 「PrivateLink」 표 뒤 / N / 표 보완 / B | |
| w5-d4 | 데이터 거버넌스와 규정 준수 | 0 | `aif-c01-w5-model-governance-flow.svg` — 개발→검증→(Registry 버전·Model Cards 문서)→승인 게이트→배포→Model Monitor 감시→폐기 / 흐름 / 「모델 거버넌스」 / N / 아니오 / B | 데이터 수명주기 여섯 가지·감사 서비스 다섯 가지·법적 고려는 목록·표 중심이라 그림 불필요 |
| w5-d5 | Week 5 종합 | 0 | `aif-c01-w5-triage-flow.svg` — 결과 옳음? / 누가 건드림? / 증명 가능? 로 책임 AI·보안·거버넌스 분기 후 도구 / 흐름 / 「판별 순서」 / N / ASCII 교체 / B<br>`aif-c01-w5-week-stack.svg` — Day1 원칙→Day2 도구→Day3 보안→Day4 거버넌스 쌓기 / 구조 / 「한 장으로 보는 Week 5」 / N / ASCII 교체 / B | |

### Week 6

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w6-d1 | Domain 1·2 종합 | 0 | (없음) | 점검표·용어 요약 일차. 포함 관계는 w1-d1 기존 그림, 토큰·임베딩은 w3-d2 제안 그림 재사용 |
| w6-d2 | Domain 3 종합: 서비스 고르기 | 0 | `aif-c01-w6-customize-five-ways.svg` — 프롬프트/RAG/파인튜닝/지속 사전학습/처음부터 사전학습 5단계 계단: 가중치 그대로→바뀜→새로 만듦, 비용 증가, 옆에 증류(큰 모델→작은 모델) 별도 화살표 / 비교 / 「FM 을 내 용도에 맞추는 다섯 가지 방법」 / N / 표 보완 / B<br>(3층 구조는 w4-d5 `three-layers`, RAG 부품은 w4-d1 `rag-two-phase` 를 재사용, 삼질문 ASCII 는 w4-d5 판별 트리와 중복이라 별도 제작 안 함) | |
| w6-d3 | Domain 4·5 종합 | 0 | (없음) | 원칙·위험·서비스 가르기는 표·목록 중심이고, 책임 공유(w5-d3)·도구 배치(w5-d2) 제안 그림을 재사용하면 충분 |
| w6-d4 | 모의 연습: 시험 요령 | 0 | `aif-c01-w6-pace-timeline.svg` — 90분 막대를 1차 통과 75분/2차 검토 10분/최종 확인 5분으로 나누고 25분=22번, 50분=43번 체크포인트 표시 / 상태 / 「90분을 세 구간으로 나누기」 / N / 아니오 / B<br>`aif-c01-w6-elimination-steps.svg` — 질문 문장→종류 판정→소거→남은 둘 비교→답 5단 흐름(병원 챗봇 RAG 예) / 흐름 / 「소거법 연습」 / N / ASCII 교체 / C | |
| w6-d5 | 시험 구성·마무리 | 0 | (없음) | 도메인 비중·점수·정책은 수치와 표 중심(수치 목록은 그림 제외 기준), 키워드→서비스 번역표도 표로 충분 |

---

# 자격증: saa-c03

### SAA-C03 시각 자료(그림) 후보 조사 (읽기 전용, 2026-12-04)

- 일차 60 (12주 x 5), 영어판 전 일차 존재(content/en/saa-c03)
- 기존 그림 4개(1-1, 1-5 공동책임 / 3-2 EFS 마운트 / 3-5 결정맵), 4개 일차
- 제안 합계 125개 (일차당 평균 약 2.1) / 우선순위 A 67 · B 52 · C 6
- 언어중립(L:Y, SVG 1개로 한·영 공용) 89개 / 한·영 쌍 필요(L:N) 37개 => 중립 비율 약 70%. N 은 한·영 두 벌이므로 제작 파일 수는 163개
- 기존 ASCII 도식을 SVG 로 교체하는 제안(교체:예) 23개 (ASCII 는 지우지 않는 규칙이라 본문에 병존)
- 그림 0개 일차: 1-5, 3-5, 10-5, 12-5 (이유는 표)
- 한계: ASCII 유무는 패턴 grep 으로 추정했고, 일부 일차의 절은 제목과 구조만 보고 판단했다. "사실 확인 필요" 표시는 그리기 전 공식 문서 대조 필요. 그림에는 수치·한도를 넣지 않는 규칙을 따랐다. 재사용 표기는 신규 개수에 불산입.

### 표기 규칙

각 제안: `파일명` 무엇을 그리나 (유형, 삽입위치=해당 `##` 절 뒤, L:Y/N=언어중립 여부, 교체=기존 ASCII 도식 교체 여부, P:우선순위). 한·영 쌍이 필요한 N 은 `-ko`/`-en` 두 벌. "재사용" 은 이미 제안된 그림을 다른 일차에서 같은 파일로 다시 쓰는 것(신규 아님, 개수에 불산입). 파일명은 모두 `saa-c03-` 접두.

### Week 1 — 글로벌 인프라 · IAM · Organizations

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 1-1 | 리전·AZ·공동 책임 | 1 | `saa-c03-w1-region-az-edge.svg` Region 안에 AZ 여러 개, 그 바깥에 엣지·Local Zone·Outposts 가 놓이는 위치 (구조, 삽입 "## 가용 영역의 의미…" 뒤, L:Y, 교체:아니오, P:A) | |
| 1-2 | IAM 기초 | 0 | `saa-c03-w1-iam-entities.svg` User·Group·Role·Policy 의 부착·소속 관계 (구조, "## IAM의 4대 엔터티" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w1-policy-eval-basic.svg` 명시적 Deny → Allow → 암묵적 Deny 3단 판정 (흐름, "## 정책 평가 로직…" 뒤, L:Y, 교체:아니오, P:B) | |
| 1-3 | IAM 심화·STS | 0 | `saa-c03-w1-sts-assume-role.svg` 주체 → STS AssumeRole → 임시 자격증명 → 대상 리소스, Trust Policy 와 권한 정책의 두 문 (흐름, "## Trust Policy…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w1-policy-eval-flow.svg` 정책 평가 전체 순서 (흐름, "## 정책 평가의 전체 흐름" 뒤, L:Y, 교체:예(174-200 ASCII), P:A) **사실 확인 필요**: 계층 순서(SCP·경계·세션 정책 위치)는 AWS 평가 로직 문서와 대조<br>`saa-c03-w1-boundary-intersection.svg` 자격 증명 정책 ∩ Permissions Boundary 교집합이 유효 권한 (비교, "## Permissions Boundary…" 뒤, L:Y, 교체:아니오, P:B) | |
| 1-4 | Organizations·SCP·Control Tower | 0 | `saa-c03-w1-org-hierarchy.svg` Root → OU → 계정 트리와 SCP 상속 방향 (구조, "## Organizations의 구조" 뒤, L:Y, 교체:예, P:A)<br>`saa-c03-w1-landing-zone.svg` Control Tower Landing Zone 의 관리·로그 아카이브·감사 계정 배치 (구조, "## Control Tower…" 뒤, L:Y, 교체:아니오, P:B) **사실 확인 필요**: 기본 계정 구성 | |
| 1-5 | Week 1 종합 | 1 | | 종합일: 기존 SVG(공동 책임) + 기존 ASCII(그림 다시 그리기·정책 결정 트리·다계정 토폴로지)가 이미 같은 정보를 전달. 1-3·1-4 그림을 재사용 가능 |

### Week 2 — VPC 네트워킹

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 2-1 | VPC·서브넷·라우팅 | 0 | `saa-c03-w2-vpc-subnet-layout.svg` VPC 안 AZ 별 Public·Private 서브넷 배치 (구조, "### Public vs 프라이빗 서브넷" 뒤, L:Y, 교체:부분, P:A)<br>`saa-c03-w2-route-table-compare.svg` Public(0.0.0.0/0→igw)과 Private(local 만) 라우팅 테이블 나란히 (비교, "## 라우팅 테이블…" 뒤, L:Y, 교체:아니오, P:A) | |
| 2-2 | IGW·NAT·Bastion | 0 | `saa-c03-w2-nat-outbound-path.svg` Private 인스턴스 → NAT GW(Public 서브넷) → IGW → 인터넷 (흐름, "## NAT Gateway…" 뒤, L:Y, 교체:예(38-50 ASCII), P:A)<br>`saa-c03-w2-bastion-vs-ssm.svg` SSH 22 로 거쳐 가는 Bastion vs 아웃바운드 443 만 쓰는 Session Manager (비교, "## Session Manager…" 뒤, L:Y, 교체:예(90행 ASCII 한 줄), P:B) | |
| 2-3 | 보안 그룹 vs NACL·Flow Logs | 0 | `saa-c03-w2-sg-nacl-layers.svg` 서브넷 경계 NACL → ENI 경계 SG 이중 방어, 응답 패킷이 Stateful 은 자동 통과·Stateless 는 규칙 필요 (구조+비교, "## 두 방화벽이 작동하는 순서" 뒤, L:N, 교체:예(9-17 ASCII), P:A)<br>`saa-c03-w2-sg-reference-chain.svg` ALB-SG → App-SG → DB-SG 로 SG 를 source 로 참조하는 체인 (구조, "### SG를 source로 참조하기" 뒤, L:Y, 교체:아니오, P:B) | |
| 2-4 | Peering·TGW·Endpoint·VPN·DX | 0 | `saa-c03-w2-peering-vs-tgw.svg` VPC 풀메시 Peering 대 TGW 허브-스포크 (비교, "## Transit Gateway…" 뒤, L:Y, 교체:예(31-37 ASCII), P:A)<br>`saa-c03-w2-endpoint-gateway-vs-interface.svg` Gateway Endpoint(라우팅 테이블 항목, S3·DynamoDB)와 Interface Endpoint(서브넷 ENI, PrivateLink) (비교, "### Interface Endpoint…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w2-vpn-vs-dx.svg` 온프레미스 → VPC: 인터넷 위 IPsec VPN vs 전용선 Direct Connect (비교, "## Direct Connect…" 뒤, L:Y, 교체:아니오, P:B) | |
| 2-5 | Week 2 종합 | 0 | `saa-c03-w2-vpc-topology-full.svg` 인터넷 → IGW → ALB → NAT·TGW·Endpoint 가 한 VPC 에 놓인 종합 토폴로지 (구조, "## VPC 토폴로지 종합 다이어그램" 뒤, L:Y, 교체:예(9-45 ASCII), P:B)<br>`saa-c03-w2-packet-trace-5steps.svg` 패킷 추적 5단계 진단 순서 (흐름, "## 진단 순서 단권화…" 뒤, L:N, 교체:아니오, P:C) | |

### Week 3 — EC2 · 스토리지 · ELB · ASG

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 3-1 | EC2 유형·구매 옵션 | 0 | `saa-c03-w3-placement-groups.svg` Cluster(한 랙 밀집)·Spread(랙 분산)·Partition(파티션별 랙) 3패널 (구조·비교, "## Placement Group…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w3-spot-interruption-timeline.svg` 회수 통지 → 2분 → 종료 타임라인 (상태/시간, "## Spot 2분 통지의 기술…" 뒤, L:Y, 교체:아니오, P:B) 10-1 에서 재사용<br>`saa-c03-w3-purchase-options-map.svg` 약정 강도 × 유연성 평면에 On-Demand·Spot·RI·Savings Plans·Dedicated 배치 (비교, "## 구매 옵션의 수학…" 뒤, L:Y, 교체:아니오, P:B) **사실 확인 필요**: Convertible RI·Savings Plans 종류별 유연성 위치 | |
| 3-2 | EBS·Instance Store·EFS·FSx | 1 | `saa-c03-w3-ebs-vs-instance-store.svg` 호스트 로컬 Instance Store(중지·종료 시 소실) vs 네트워크 연결 EBS(AZ 내 복제) 위치 (구조+비교, "## Instance Store…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w3-ebs-snapshot-incremental.svg` 증분 스냅샷 블록 체인과 중간 스냅샷 삭제 시 블록 승계 (상태, "## EBS 스냅샷…" 뒤, L:N, 교체:아니오, P:B) | |
| 3-3 | ELB 3종 | 0 | `saa-c03-w3-elb-osi-layers.svg` ALB(L7)·NLB(L4)·GLB(L3) 가 결정하는 계층과 판단 기준 (비교, "## 로드 밸런싱 이론…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w3-alb-listener-rule-tg.svg` Listener → Rule(경로·호스트) → Target Group → 대상, 헬스 체크 (흐름, "## Target Group, Health Check…" 앞, L:Y, 교체:부분, P:A)<br>`saa-c03-w3-cross-zone.svg` Cross-Zone 켜짐/꺼짐에서 AZ 별 인스턴스 수가 다를 때 트래픽 분포 (비교, "## Cross-Zone Load Balancing…" 뒤, L:Y, 교체:아니오, P:A) | |
| 3-4 | Auto Scaling Group | 0 | `saa-c03-w3-scaling-policies.svg` 부하 곡선 위에서 Target Tracking·Step·Scheduled·Predictive 가 용량을 따르는 모양 (비교+시간, "## 스케일링 정책 4종…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w3-lifecycle-hooks.svg` Pending → Pending:Wait → InService / Terminating → Terminating:Wait → Terminated 상태 전이 (상태, "## Lifecycle Hooks…" 뒤, L:Y, 교체:아니오, P:A) **사실 확인 필요**: 상태명 철자는 ASG 문서 대조<br>`saa-c03-w3-warm-pool.svg` Warm Pool(Stopped/Running/Hibernated) 인스턴스가 스케일아웃 때 바로 InService 로 (흐름, "## Warm Pool…" 뒤, L:Y, 교체:아니오, P:B) | |
| 3-5 | Week 3 종합 | 1 | | 종합일: 기존 결정맵 SVG(week3-decision-map)가 이미 있고 비교표·ASCII 가 구매·스토리지·ELB 선택을 전달 |

### Week 4 — S3 · CloudFront · 하이브리드 스토리지

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 4-1 | S3 내부·버전·복제 | 0 | `saa-c03-w4-s3-versioning.svg` 같은 키에 PUT 으로 v1·v2 쌓임, DELETE 는 Delete Marker, 버전 지정 삭제는 영구 삭제 (상태, "## 버전 관리…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w4-s3-replication.svg` 소스 버킷 → CRR/SRR → 대상 버킷(다른 리전/같은 리전) (구조, "## S3 Replication…" 뒤, L:Y, 교체:부분, P:B)<br>`saa-c03-w4-presigned-url.svg` 서명 URL 발급 → 클라이언트가 S3 로 직접 PUT/GET (흐름, "## Presigned URL…" 뒤, L:Y, 교체:아니오, P:B) | |
| 4-2 | 스토리지 클래스·수명 주기 | 0 | `saa-c03-w4-class-ladder.svg` 접근 빈도 ↓ 에 따라 저장 단가 ↓ · 검색(복원) 부담 ↑ 로 이어지는 클래스 사다리 (비교, "## 스토리지 클래스의 설계 원리…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w4-lifecycle-timeline.svg` 시간축에서 Standard → IA → Glacier → 만료 전환 (상태/시간, "### 실용적인 Lifecycle 패턴" 뒤, L:Y, 교체:부분, P:B) 일수는 그리지 않음 | |
| 4-3 | S3 보안 | 0 | `saa-c03-w4-access-eval.svg` 요청 → Block Public Access → IAM·버킷 정책·ACL·VPC 엔드포인트 정책 평가 → 허용/거부 (흐름, "## 접근 평가 계층…" 뒤, L:N, 교체:예, P:A) **사실 확인 필요**: 계층 순서와 교차 계정 조건<br>`saa-c03-w4-encryption-key-owner.svg` SSE-S3·SSE-KMS·SSE-C·CSE 가 "누가 키를 쥐나" 기준으로 어디에서 암호화하나 (비교, "## S3 암호화…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w4-access-points.svg` 하나의 버킷에 팀별 Access Point(+VPC 제한)가 각자 정책으로 접근 (구조, "## S3 Access Points…" 뒤, L:Y, 교체:부분, P:B) | |
| 4-4 | CloudFront·Storage Gateway | 0 | `saa-c03-w4-cloudfront-tiers.svg` 뷰어 → 엣지 → Regional Edge Cache → (Origin Shield) → 오리진 3계층 (구조·흐름, "## CloudFront의 3계층 캐시 구조" 뒤, L:Y, 교체:예(7-35 ASCII), P:A)<br>`saa-c03-w4-oac-s3.svg` CloudFront(OAC)만 S3 접근 가능, 직접 접근 차단 (구조, "## OAC vs OAI…" 뒤, L:Y, 교체:아니오, P:B)<br>`saa-c03-w4-storage-gateway-map.svg` 온프레 프로토콜(NFS·SMB·iSCSI·VTL) → 게이트웨이 4종 → AWS 백엔드(S3·FSx·EBS 스냅샷·Glacier) (구조+비교, "## Storage Gateway 4종…" 뒤, L:Y, 교체:아니오, P:A) | |
| 4-5 | Week 4 종합 | 0 | `saa-c03-w4-connection-map.svg` 한 주 서비스 연결 지도 (구조, "## Week 4 핵심 개념의 연결 지도" 뒤, L:Y, 교체:예(22행 ASCII), P:C) | |

### Week 5 — 데이터베이스

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 5-1 | RDS | 0 | `saa-c03-w5-multi-az-failover.svg` Primary ↔ Standby 동기 복제, 엔드포인트 DNS 가 Standby 로 바뀌는 페일오버 (상태, "## Multi-AZ…" 뒤, L:Y, 교체:예(107-112 ASCII), P:A)<br>`saa-c03-w5-readreplica-vs-multiaz.svg` 비동기 읽기 확장(Read Replica) vs 동기 HA(Multi-AZ) 나란히 (비교, "## Read Replica…" 뒤, L:N, 교체:예(68-71 ASCII), P:A)<br>`saa-c03-w5-rds-proxy.svg` 다수 Lambda → RDS Proxy 커넥션 풀 → DB (구조, "## RDS Proxy…" 뒤, L:Y, 교체:아니오, P:B) | |
| 5-2 | Aurora | 0 | `saa-c03-w5-aurora-shared-storage.svg` Writer·Reader 컴퓨트 + 3개 AZ 에 6개 복사본 공유 스토리지 (구조, "## 공유 분산 스토리지…" 뒤, L:Y, 교체:부분, P:A)<br>`saa-c03-w5-aurora-endpoints.svg` Cluster·Reader·Custom·Instance 엔드포인트가 향하는 인스턴스 (구조, "## Aurora 엔드포인트…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w5-aurora-global.svg` 주 리전 스토리지 복제 → 보조 리전 읽기 클러스터, 장애 시 승격 (흐름, "## Aurora Global Database…" 뒤, L:Y, 교체:아니오, P:B) | |
| 5-3 | DynamoDB | 0 | `saa-c03-w5-ddb-partition.svg` 파티션 키 해시 → 파티션 분산, 핫 파티션이 생기는 모양 (구조, "## 파티셔닝…" 뒤, L:N, 교체:부분(14행), P:A)<br>`saa-c03-w5-lsi-vs-gsi.svg` LSI(같은 파티션·다른 정렬키)와 GSI(별도 파티션·다른 키) (비교, "## LSI와 GSI…" 뒤, L:N, 교체:부분, P:A)<br>`saa-c03-w5-streams-pipeline.svg` 테이블 → Streams → Lambda/Kinesis, Global Tables 복제 경로 (흐름, "## DynamoDB Streams…" 뒤, L:Y, 교체:예(146-149 ASCII), P:B) | |
| 5-4 | ElastiCache·MemoryDB·OpenSearch | 0 | `saa-c03-w5-caching-patterns.svg` Lazy Loading(캐시 미스 시 DB→캐시 채움) vs Write-Through (비교+흐름, "## 캐싱 패턴…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w5-redis-cluster-mode.svg` 슬롯 분산 샤드(Primary+Replica) × N (구조, "### Redis Cluster Mode…" 뒤, L:Y, 교체:아니오, P:B)<br>`saa-c03-w5-cache-positions.svg` 앱 앞 ElastiCache / DynamoDB 앞 DAX / DB 겸 MemoryDB 위치 (구조, "## MemoryDB for Redis…" 뒤, L:Y, 교체:부분(201-207), P:B) | |
| 5-5 | Week 5 복습 | 0 | `saa-c03-w5-db-selection.svg` 요구(관계형·키-값·인메모리·검색)별 DB 선택 흐름 (흐름/비교, "## 헷갈리기 쉬운 비교…" 앞, L:N, 교체:부분, P:B) | |

### Week 6 — 서버리스 · 컨테이너

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 6-1 | Lambda | 0 | `saa-c03-w6-cold-warm-start.svg` 콜드 스타트(환경 생성→코드 로드→런타임 초기화→핸들러) vs 웜 재사용 (상태/시간, "## 실행 모델…" 뒤, L:N, 교체:예(28-38 ASCII), P:A)<br>`saa-c03-w6-invocation-types.svg` 동기·비동기·이벤트 소스 매핑(폴링) 3경로 (비교, "## 트리거 유형…" 뒤, L:Y, 교체:부분, P:A)<br>`saa-c03-w6-concurrency.svg` 계정 동시성 풀에서 Reserved 가 떼어 놓는 몫 vs Provisioned 의 사전 준비 인스턴스 (구조, "## 동시성 제어…" 뒤, L:N, 교체:아니오, P:B) | |
| 6-2 | API Gateway | 0 | `saa-c03-w6-apigw-request-path.svg` 클라이언트 → 인증 → 스테이지·스로틀·캐시 → 통합(Lambda·HTTP·AWS 서비스) (흐름, "## 세 가지 API 타입…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w6-authorizer-options.svg` IAM·Cognito·Lambda Authorizer·JWT 4가지 인증이 어디서 토큰을 검증하는지 (비교, "## 인증과 인가…" 뒤, L:Y, 교체:아니오, P:B)<br>`saa-c03-w6-vpc-link.svg` API Gateway → VPC Link → 사설 ALB/NLB (구조, "## Private API와 VPC Link…" 뒤, L:Y, 교체:아니오, P:B) | |
| 6-3 | Step Functions·AppSync | 0 | `saa-c03-w6-sfn-state-flow.svg` Task → Choice 분기 → Parallel → Map, Retry/Catch 경로가 있는 예시 상태 머신 (흐름, "### 핵심 상태 타입" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w6-rest-vs-graphql.svg` REST 다중 호출(Over/Under-fetching) vs GraphQL 1회 호출 (비교, "## AppSync…" 뒤, L:Y, 교체:부분(코드 주석), P:B)<br>`saa-c03-w6-appsync-resolvers.svg` 클라이언트 → AppSync → Resolver → DynamoDB·Lambda·HTTP, Subscription(WebSocket) 경로 (구조, "### 데이터 소스와 Resolver" 뒤, L:Y, 교체:아니오, P:B) | |
| 6-4 | ECS·EKS·Fargate·ECR | 0 | `saa-c03-w6-ecs-hierarchy.svg` Cluster ⊃ Service ⊃ Task(Task Definition) ⊃ Container, EC2 vs Fargate 실행 위치 (구조, "### ECS 핵심 개념" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w6-task-role-vs-execution-role.svg` Task Execution Role(이미지 pull·로그)과 Task Role(앱의 AWS 호출) 구분 (비교, "## IAM 권한…" 뒤, L:N, 교체:예(129-135), P:A)<br>`saa-c03-w6-irsa.svg` Pod 의 ServiceAccount → OIDC → STS → IAM Role (흐름, "### IRSA…" 뒤, L:Y, 교체:아니오, P:B) | |
| 6-5 | Week 6 복습 | 0 | `saa-c03-w6-compute-selection.svg` Lambda·Fargate·ECS(EC2)·EKS 선택 흐름 (흐름, "## 컨테이너 서비스 선택 기준" 뒤, L:N, 교체:부분, P:B) | |

### Week 7 — 메시징 · 이벤트

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 7-1 | SQS | 0 | `saa-c03-w7-visibility-timeout.svg` 수신 → 숨김(visibility timeout) → 삭제 또는 재노출 → maxReceiveCount 초과 시 DLQ (상태/시간, "## 가시성 타임아웃…" 뒤, L:N, 교체:예(83-97 ASCII), P:A)<br>`saa-c03-w7-standard-vs-fifo.svg` Standard(순서·중복 가능) vs FIFO(MessageGroupId 별 순서 레인) (비교, "## SQS의 메시지 모델…" 뒤, L:N, 교체:아니오, P:B) | |
| 7-2 | SNS | 0 | `saa-c03-w7-sns-sqs-fanout.svg` 토픽 하나 → 여러 SQS·Lambda·HTTP 구독자 팬아웃 (구조, "## 팬아웃 패턴…" 뒤, L:Y, 교체:예(39행 ASCII), P:A)<br>`saa-c03-w7-sns-filter.svg` 필터 정책으로 구독자마다 다른 이벤트만 도달 (흐름, "## 메시지 필터링…" 뒤, L:Y, 교체:아니오, P:B) | |
| 7-3 | EventBridge | 0 | `saa-c03-w7-eventbridge-flow.svg` 소스 → Event Bus(default·custom·partner) → Rule(패턴) → Target 들 (흐름, "## 세 종류의 Bus…" 뒤, L:Y, 교체:부분, P:A)<br>`saa-c03-w7-pipes.svg` Source → Filter → Enrich → Target (흐름, "## EventBridge Pipes…" 뒤, L:Y, 교체:부분, P:A)<br>`saa-c03-w7-cross-account-bus.svg` 계정 A 버스 → 계정 B 버스로 전달 (구조, "## Cross-Account, Cross-Region Bus Forwarding" 뒤, L:Y, 교체:아니오, P:C) | |
| 7-4 | Kinesis | 0 | `saa-c03-w7-kinesis-shards.svg` 파티션 키 해시 → 샤드 → 컨슈머, 핫 샤드가 생기는 모양 (구조, "## Data Streams: 샤드…" 뒤, L:Y, 교체:부분(93행), P:A)<br>`saa-c03-w7-standard-vs-efo.svg` 공유 처리량을 나눠 쓰는 Standard Consumer vs 컨슈머별 전용 파이프 Enhanced Fan-out (비교, "## Standard Consumer vs Enhanced Fan-out…" 뒤, L:N, 교체:아니오, P:A) 수치는 그리지 않음<br>`saa-c03-w7-kinesis-family.svg` Streams·Firehose·Managed Flink·MSK 가 파이프라인에서 차지하는 자리 (구조, "## Kinesis 패밀리…" 뒤, L:Y, 교체:아니오, P:B) | |
| 7-5 | Week 7 복습 | 0 | `saa-c03-w7-messaging-decision.svg` 질문 4개(한 명 처리/여러 명/재읽기/패턴 라우팅) → SQS·SNS·Kinesis·EventBridge (흐름/비교, "## 네 가지 서비스, 네 가지 문제 정의" 뒤, L:N, 교체:아니오, P:A) | |

### Week 8 — 보안 서비스

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 8-1 | KMS | 0 | `saa-c03-w8-envelope-encryption.svg` KMS 키 → GenerateDataKey → 평문 DEK(암호화에만 쓰고 폐기) + 암호화된 DEK(데이터와 함께 저장) (흐름, "## 봉투 암호화…" 뒤, L:Y, 교체:예, P:A)<br>`saa-c03-w8-key-access-3way.svg` 키 정책 + IAM 정책 + Grant 3경로의 허용 조건 (구조, "## 키 정책 + IAM 정책 + Grant…" 뒤, L:N, 교체:부분, P:A) **사실 확인 필요**: 키 정책이 IAM 위임을 허용해야 한다는 조건<br>`saa-c03-w8-multi-region-keys.svg` Primary 키 → 다른 리전 Replica 키(같은 키 ID·재료) (구조, "## Multi-Region Keys…" 뒤, L:Y, 교체:아니오, P:C) | |
| 8-2 | Secrets Manager·Parameter Store·CloudHSM | 0 | `saa-c03-w8-secret-rotation.svg` 회전 Lambda 단계와 AWSPENDING → AWSCURRENT 라벨 이동 (상태, "## Secrets Manager의 핵심 가치…" 뒤, L:Y, 교체:부분, P:A) **사실 확인 필요**: 회전 4단계 이름·스테이징 라벨<br>`saa-c03-w8-secret-access-pattern.svg` EC2·Lambda·ECS 가 Role 로 Secrets Manager/Parameter Store 를 호출 (흐름, "## EC2·Lambda·ECS에서의 표준 사용 패턴" 뒤, L:Y, 교체:부분, P:B) | |
| 8-3 | Cognito | 0 | `saa-c03-w8-userpool-identitypool.svg` User Pool(로그인→JWT) → Identity Pool(교환→임시 AWS 자격증명→IAM Role) 2단 (흐름+구조, "## User Pool vs Identity Pool…" 뒤, L:Y, 교체:예(30-41), P:A)<br>`saa-c03-w8-federation-flow.svg` Google·SAML 등 외부 IdP → User Pool → 토큰 (흐름, "## 외부 IdP 연합…" 뒤, L:Y, 교체:예(102-113), P:B)<br>`saa-c03-w8-lambda-triggers.svg` 가입·로그인·토큰 발급 시점별 Lambda trigger 위치 (흐름, "## Lambda Triggers…" 뒤, L:Y, 교체:아니오, P:B) **사실 확인 필요**: trigger 종류와 순서 | |
| 8-4 | WAF·Shield·GuardDuty·Inspector·Macie | 0 | `saa-c03-w8-defense-layers.svg` 요청 경로(Shield L3/L4 → CloudFront·WAF L7 → ALB → EC2·S3)와 각 서비스가 지키는 구간 (구조, "## WAF…" 앞, L:Y, 교체:예(18-40, 87-99 ASCII), P:A)<br>`saa-c03-w8-guardduty-automation.svg` GuardDuty finding → EventBridge → SNS/Lambda 자동 대응 (흐름, "## GuardDuty…" 뒤, L:Y, 교체:부분(200행), P:B)<br>`saa-c03-w8-finding-aggregation.svg` GuardDuty·Inspector·Macie finding 이 Security Hub 로 모이고 Detective 가 조사 (구조, "## Detective와 Security Hub…" 뒤, L:Y, 교체:아니오, P:C) | |
| 8-5 | Week 8 종합 | 0 | `saa-c03-w8-security-service-map.svg` 예방·탐지·대응·키 관리로 묶은 보안 서비스 지도 (구조, "## 한 주의 핵심 정리…" 뒤, L:N, 교체:부분, P:B) | |

### Week 9 — 운영 · 관찰성 · 거버넌스

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 9-1 | CloudWatch | 0 | `saa-c03-w9-alarm-states.svg` OK / ALARM / INSUFFICIENT_DATA 상태 전이와 조건 (상태, "## Alarm의 상태 기계…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w9-three-pillars.svg` 메트릭·로그·트레이스 → CloudWatch Metrics·Logs·X-Ray 의 역할 위치 (구조, 문서 첫 절 "## 메트릭과 로그는 왜…" 뒤, L:Y, 교체:아니오, P:B)<br>`saa-c03-w9-subscription-filter.svg` 로그 그룹 → Subscription Filter → Lambda·Kinesis·Firehose (흐름, "## Subscription Filter가…" 뒤, L:Y, 교체:아니오, P:B) | |
| 9-2 | CloudTrail | 0 | `saa-c03-w9-trail-scope.svg` 관리 이벤트·데이터 이벤트 → Trail → S3·CloudWatch Logs, Organization Trail 이 멤버 계정을 한 번에 (구조, "## Organization Trail…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w9-trail-config-flowlogs.svg` 누가 호출했나(CloudTrail) / 지금 설정은(Config) / 누가 통신했나(Flow Logs) 3로그 분업 (비교, "## CloudTrail vs Config vs VPC Flow Logs…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w9-digest-chain.svg` 시간별 다이제스트 파일이 이전 다이제스트의 해시를 이어 변조를 증명 (상태/구조, "## 로그 무결성 검증…" 뒤, L:N, 교체:아니오, P:B) **사실 확인 필요**: 다이제스트 체인·서명 방식 | |
| 9-3 | Config·Systems Manager | 0 | `saa-c03-w9-config-remediation-loop.svg` 변경 감지 → Rule 평가 → NON_COMPLIANT → SSM Automation 교정 → 재평가 순환 (흐름, "## Config + SSM Automation…" 뒤, L:Y, 교체:예(62-71 ASCII), P:A)<br>`saa-c03-w9-ssm-umbrella.svg` Systems Manager 아래 Session·Run Command·Patch·Parameter Store·Automation (구조, "## Systems Manager: 흩어진 운영 도구…" 뒤, L:Y, 교체:아니오, P:B) | |
| 9-4 | X-Ray·Trusted Advisor·Health | 0 | `saa-c03-w9-xray-trace.svg` 한 요청이 서비스들을 지나며 trace ID 를 전파하고 segment/subsegment 로 service map 이 그려지는 모양 (구조+흐름, "## X-Ray는 어떻게…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w9-xray-telemetry-path.svg` 앱 SDK → X-Ray 데몬/ADOT 콜렉터 → X-Ray 서비스 (흐름, "## SDK·데몬·ADOT…" 뒤, L:Y, 교체:아니오, P:B) | |
| 9-5 | Week 9 종합 | 0 | `saa-c03-w9-four-questions.svg` 누가·언제·무엇이·어떻게 네 질문 → CloudTrail·Config·CloudWatch·SSM 매핑 (구조, "## 네 질문으로 재정렬한 Week 9" 뒤, L:N, 교체:아니오, P:B) | |

### Week 10 — 비용 최적화

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 10-1 | 컴퓨팅 비용 | 0 | `saa-c03-w10-demand-layers.svg` 시간별 수요 곡선을 상시 베이스(Savings Plans/RI)·변동(On-Demand)·여력(Spot) 층으로 나눈 모양 (구조+시간, "## RI는 왜 Savings Plans에게…" 뒤, L:N, 교체:아니오, P:A) **사실 확인 필요**: 계층별 권장 매핑 표현 | spot 회수 타임라인은 3-1 그림 재사용 |
| 10-2 | 스토리지 비용 | 0 | `saa-c03-w10-min-duration.svg` 접근이 줄 때 클래스 이동과 최소 보관 기간(조기 삭제 요금) 구간 (상태/시간, "## 최소 보관 기간이라는 함정…" 뒤, L:N, 교체:아니오, P:A) 수치 제외<br>`saa-c03-w10-intelligent-tiering.svg` 접근 패턴에 따라 계층이 자동 이동·접근 시 복귀 (상태, "## Intelligent-Tiering은…" 뒤, L:Y, 교체:아니오, P:B) **사실 확인 필요**: 계층 이름·복귀 규칙 | |
| 10-3 | 데이터 전송 비용 | 0 | `saa-c03-w10-transfer-paths.svg` 같은 AZ / AZ 간 / 리전 간 / 인터넷 송신 / NAT 경유 경로별 과금 여부를 색으로 표시 (구조, "## AZ 경계는 왜 돈이 되나" 뒤, L:N, 교체:아니오, P:A) **사실 확인 필요**: 방향별 과금 규칙<br>`saa-c03-w10-nat-vs-gateway-endpoint.svg` NAT GW 경유(처리 요금) vs Gateway Endpoint 경유(무료) 경로 (비교, "## Gateway Endpoint가 NAT 비용을 0으로…" 뒤, L:N, 교체:아니오, P:A) | |
| 10-4 | 비용 거버넌스 | 0 | `saa-c03-w10-cost-governance-loop.svg` 측정(Cost Explorer·CUR) → 책임(태그·Cost Categories) → 자동화(Budgets Actions·Anomaly Detection) 순환 (흐름, "## Budgets와 Budgets Actions…" 앞, L:Y, 교체:아니오, P:B)<br>`saa-c03-w10-cur-pipeline.svg` CUR → S3 → Athena/QuickSight 분석 경로 (흐름, "## Cost Explorer와 CUR은 왜…" 뒤, L:Y, 교체:아니오, P:B) | |
| 10-5 | Week 10 종합 | 0 | | 종합일: 기존 ASCII("네 축을 하나의 아키텍처로 조립")와 키워드 표가 전달. 10-1~10-3 그림 재사용 |

### Week 11 — 복원력 · DR · 마이그레이션

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 11-1 | AZ·리전 복원력, RTO/RPO | 0 | `saa-c03-w11-rto-rpo-timeline.svg` 장애 시점 기준 시간축: 과거 방향 RPO(손실 허용 데이터), 미래 방향 RTO(복구 시간) (상태/시간, "## RTO와 RPO는 왜…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w11-multi-az-vs-region.svg` 한 리전 안 AZ 분산(동기·저지연) vs 리전 간(비동기·장애 격리) 범위 (비교, "## Multi-Region은 무엇을 사고…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w11-active-modes.svg` Active-Active(트래픽 분산) vs Active-Passive(대기) (비교, "## Active-Active와 Active-Passive…" 뒤, L:Y, 교체:아니오, P:B) | |
| 11-2 | DR 4단계 | 0 | `saa-c03-w11-dr-spectrum.svg` Backup&Restore → Pilot Light → Warm Standby → Active-Active 를 데이터·컴퓨팅 가동 수준과 RTO/RPO·비용 방향으로 (비교, "## 단계의 경계는 데이터와 컴퓨팅을…" 뒤, L:N, 교체:아니오, P:A) 12-2 에서 재사용<br>`saa-c03-w11-pilot-vs-warm.svg` DR 리전 내부: 데이터만 복제·컴퓨팅 꺼짐(Pilot Light) vs 축소 가동(Warm Standby) (비교, "## Pilot Light…" 뒤, L:N, 교체:아니오, P:B) | |
| 11-3 | Route 53 라우팅·헬스 체크 | 0 | `saa-c03-w11-routing-policies.svg` 7종 정책이 응답을 고르는 신호(가중치·지연·상태·위치) (비교, "## 라우팅 정책 7종…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w11-failover-healthcheck.svg` Primary 헬스 체크 실패 → DNS 응답이 Secondary 로 전환 (상태, "## Health Check는…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w11-alias-vs-cname.svg` 루트(apex)에는 CNAME 불가, Alias 는 가능 (비교, "## Alias 레코드와 CNAME…" 뒤, L:Y, 교체:아니오, P:B) | |
| 11-4 | 마이그레이션 7R·DMS·Snow·MGN | 0 | `saa-c03-w11-dms-cdc.svg` Full Load → CDC 지속 동기화 → Cutover, 원본은 계속 가동 (상태/시간, "## DMS…" 뒤, L:Y, 교체:아니오, P:A)<br>`saa-c03-w11-snow-vs-datasync.svg` 데이터 양 × 대역폭으로 온라인(DataSync) vs 오프라인(Snow) 선택 (비교, "## Snow vs DataSync…" 뒤, L:N, 교체:아니오, P:A)<br>`saa-c03-w11-7r.svg` 7R 을 노력·변경 정도 축에 배치 (비교, "## 7R…" 뒤, L:Y, 교체:아니오, P:B) **사실 확인 필요**: 7R 명칭·분류 기준 | |
| 11-5 | Week 11 종합 | 0 | `saa-c03-w11-warm-standby-arch.svg` Region A 운영 → Region B Warm Standby 통합 아키텍처 (구조, "## 통합 아키텍처…" 뒤, L:Y, 교체:예(39-48 ASCII), P:C) | |

### Week 12 — 도메인 총정리 · 모의고사

| week-day | 일차 제목 | 기존 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 12-1 | 보안 도메인 | 0 | `saa-c03-w12-security-selection.svg` "키를 누가 쥐나·누가 접근하나" 신호에 따른 보안 서비스 선택 지도 (비교, "## 암호화는 키를 누가…" 뒤, L:N, 교체:아니오, P:B) | 정책 평가·방화벽 그림은 1-3·2-3 재사용 |
| 12-2 | 복원력 도메인 | 0 | `saa-c03-w12-replication-modes.svg` 동기(Multi-AZ·Aurora) / 비동기(Read Replica·CRR) / 다중 활성(Global Tables) 복제 모드 한 장 비교 (비교, "## 데이터 복원력은…" 뒤, L:N, 교체:아니오, P:A) | DR 4단계는 11-2 그림 재사용 |
| 12-3 | 고성능 도메인 | 0 | `saa-c03-w12-performance-path.svg` 사용자 → CloudFront/Global Accelerator → ELB → 컴퓨트 → DAX/ElastiCache → DB 경로의 병목별 서비스 (구조+흐름, "## 네트워크·글로벌과 메시징…" 뒤, L:Y, 교체:아니오, P:A) | |
| 12-4 | 비용 도메인 | 0 | `saa-c03-w12-cost-levers.svg` 컴퓨팅·스토리지·네트워크·거버넌스 4영역 절감 레버 지도 (구조, "## 운영·거버넌스는…" 뒤, L:N, 교체:아니오, P:B) | 세부 그림은 10-1~10-3 재사용 |
| 12-5 | 최종 모의고사 | 0 | | 신호어 사전·체크리스트·문제로만 구성. 그림이 이해 속도를 높일 구조·흐름 설명이 없음 |

---

# 자격증: soa-c02

### SOA-C02 그림 후보 조사 (읽기 전용, 2026-12-04)

- 일차 수: 60 (한글 60 / 영어판 60 존재: content/en/soa-c02)
- 기존 SVG: 3개 (w2-d1 anomaly-detection-band, w2-d2 cross-account-subscription, w4-d1 org-trail-central)
- 제안 합계: 95개 (일차당 평균 1.6개), 우선순위 A 38 / B 41 / C 16
- 언어 중립(Y, SVG 1개를 한·영 공유): 77개 (81%), 한·영 쌍 필요(N): 18개
- 조사 방법: 일차별 제목·소제목·ASCII 도식 유무 기준 선별(본문 전체 정독 아님). 소제목 라벨만 근거이므로 삽입 위치는 소제목 이름 기준이고, 그리기 단계에서 본문 확인 필요.
- 필드 약어: 유형 / 삽입 위치(해당 소제목 뒤) / 중립 Y·N / ASCII 교체 여부 / 우선순위. 기존 ASCII 도식 보유 일차는 "ASCII n" 으로 표시.
- 사실 확인 필요 표시가 있는 그림은 수치·동작을 공식 문서로 확인 후 그릴 것. 그림에는 수치·한도를 넣지 않는 것을 원칙으로 권장.


### Week 1

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w1-d1 | 운영자가 보는 AWS 인프라: 리전·AZ·책임 모델 | 0 | **soa-c02-w1-region-az-edge.svg** — 리전 안 AZ들과 엣지(CloudFront POP·Local Zone) 위치 관계 / 구조 / 삽입: "엣지·특수 인프라" / 중립 Y / 신규 / B<br>**soa-c02-w1-shared-responsibility.svg** — 공동 책임 모델 경계선(AWS 클라우드 자체 vs 고객 클라우드 안) / 구조 / 삽입: "공동 책임 모델" / 중립 N / ASCII 교체: ASCII 교체 검토 / B |  |
| w1-d2 | IAM 사용설명서: 사용자·그룹·역할 | 0 | **soa-c02-w1-policy-eval-flow.svg** — 정책 평가 순서(명시적 Deny → Allow → 암묵적 Deny) / 흐름 / 삽입: "정책 평가 알고리즘" / 중립 N / ASCII 교체: ASCII 교체 검토 / A<br>**soa-c02-w1-sts-assume-role.svg** — STS AssumeRole 호출과 임시 자격 증명 발급 흐름 / 흐름 / 삽입: "STS의 핵심 API 3종" / 중립 Y / 신규 / B |  |
| w1-d3 | IAM 심화: Permission Boundary·SCP·Identity Center | 0 | **soa-c02-w1-scp-boundary-intersection.svg** — SCP ∩ Boundary ∩ Identity Policy 교집합 벤 다이어그램 / 구조 / 삽입: "권한 위임의 수학" / 중립 Y / 신규 / A<br>**soa-c02-w1-identity-center-flow.svg** — Identity Center 사용자 → 권한 세트 → 멤버 계정 역할 매핑 / 구조 / 삽입: "IAM Identity Center" / 중립 Y / 신규 / B |  |
| w1-d4 | AWS Organizations | 0 | **soa-c02-w1-org-hierarchy.svg** — Root → OU → 계정 계층과 SCP 상속 / 구조 / 삽입: "Organizations의 구조" / 중립 Y / 신규 / A<br>**soa-c02-w1-landing-zone.svg** — Control Tower 랜딩존 계정 구성(Management·Log Archive·Audit) / 구조 / 삽입: "멀티 계정 운영의 표준 패턴" / 중립 Y / 신규 / B |  |
| w1-d5 | Week 1 통합 복습 | 0 | **soa-c02-w1-operator-map.svg** — 운영자 머릿속 지도: IAM·Organizations·Health 한 장 연결도 / 구조 / 삽입: "운영자의 머릿속 지도" / 중립 N / ASCII 교체: N (기존 ASCII 있으면 교체) / C |  |

### Week 2

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w2-d1 | CloudWatch Metrics 내부 구조 | 1 | **soa-c02-w2-metric-model.svg** — Namespace→Metric→Dimension→Datapoint 데이터 모델 계층 / 구조 / 삽입: "CloudWatch Metrics의 데이터 모델" / 중립 Y / 신규 / A<br>**soa-c02-w2-metric-retention.svg** — 해상도별 보존 기간 자동 다운샘플링 타임라인 / 상태/시간 / 삽입: "메트릭 보존 정책" / 중립 Y / 신규 / B (보존 수치는 사실 확인 필요) |  |
| w2-d2 | CloudWatch Logs & Subscription | 1 | **soa-c02-w2-logs-model.svg** — Log Group→Log Stream→Event 구조 / 구조 / 삽입: "CloudWatch Logs의 데이터 모델" / 중립 Y / 신규 / B<br>**soa-c02-w2-logs-export-paths.svg** — Logs → S3 내보내기 경로 2가지(Export Task vs Subscription→Firehose) 비교 / 비교 / 삽입: "Logs를 S3로 export 하기" / 중립 N / ASCII 교체: ASCII 교체 검토 / B |  |
| w2-d3 | Logs Insights 쿼리 언어 | 0 | **soa-c02-w2-insights-pipeline.svg** — fields→filter→stats→sort→limit 쿼리 파이프라인과 단계별 결과 / 흐름 / 삽입: "Insights 쿼리의 기본 구조" / 중립 Y / 신규 / B |  |
| w2-d4 | Metric Filter·EMF·Anomaly Detection | 0 | **soa-c02-w2-log-to-metric.svg** — 로그→Metric Filter / EMF→메트릭 경로 비교(forward-only) / 비교 / 삽입: "Metric Filter" / 중립 Y / 신규 / A |  |
| w2-d5 | Week 2 통합 복습 | 0 | **soa-c02-w2-agent-metrics-gap.svg** — 하이퍼바이저가 보는 지표 vs Agent가 보는 지표(CPU vs 메모리·디스크) / 비교 / 삽입: "메모리·디스크는 왜 Agent가 필요한가" / 중립 Y / 신규 / B |  |

### Week 3

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w3-d1 | Alarms: M of N·Composite | 0 | **soa-c02-w3-alarm-states.svg** — OK/ALARM/INSUFFICIENT_DATA 상태 전이도 / 상태 / 삽입: "Alarm의 3가지 상태" / 중립 Y / 신규 / A<br>**soa-c02-w3-m-of-n.svg** — M of N 평가 윈도우 슬라이딩 예시(n개 중 m개 위반) / 상태/시간 / 삽입: "M of N 평가 알고리즘" / 중립 Y / 신규 / A<br>**soa-c02-w3-composite-alarm.svg** — Composite Alarm AND/OR 트리 / 구조 / 삽입: "Composite Alarm" / 중립 Y / 신규 / B |  |
| w3-d2 | Dashboards | 0 | **soa-c02-w3-cross-account-obs.svg** — 모니터링 계정 ← 소스 계정 크로스 계정/리전 관측 구조 / 구조 / 삽입: "크로스 계정/크로스 리전 Observability" / 중립 Y / 신규 / B (기존 cross-account-subscription 과 중복 아님 확인) |  |
| w3-d3 | CloudWatch Agent | 0 | **soa-c02-w3-agent-internals.svg** — EC2 → Agent(config·procstat·StatsD·collectd) → CloudWatch Metrics/Logs / 구조 / 삽입: "CloudWatch Agent의 내부 구조" / 중립 Y / ASCII 교체: ASCII 교체 검토 / A<br>**soa-c02-w3-agent-ssm-rollout.svg** — SSM Parameter Store에 설정 저장 → State Manager로 Agent 배포 흐름 / 흐름 / 삽입: "SSM Parameter Store 연동" / 중립 Y / 신규 / C |  |
| w3-d4 | Synthetics·X-Ray·ServiceLens | 0 | **soa-c02-w3-xray-trace.svg** — 클라이언트→서비스→하위 호출 세그먼트·서브세그먼트 트레이스 구조 / 구조 / 삽입: "X-Ray: 분산 추적의 내부 구조" / 중립 Y / ASCII 교체: ASCII 교체 검토 / A<br>**soa-c02-w3-servicelens.svg** — ServiceLens: 메트릭·로그·트레이스 3신호 통합 / 구조 / 삽입: "ServiceLens" / 중립 Y / 신규 / C |  |
| w3-d5 | Week 3 복습 | 0 | **soa-c02-w3-incident-flow.svg** — 장애 대응 도구 연결 순서(Alarm→Dashboard→Logs Insights→X-Ray) / 흐름 / 삽입: "장애 대응 흐름" / 중립 Y / ASCII 교체: ASCII 교체 검토 / B |  |

### Week 4

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w4-d1 | CloudTrail | 1 | **soa-c02-w4-trail-s3-flow.svg** — 이벤트 발생→CloudTrail→S3(+CWL·EventBridge) 분기 흐름 / 흐름 / 삽입: "Trail의 구조와 Multi-Region 설정" / 중립 Y / 신규 / A<br>**soa-c02-w4-event-types.svg** — Management/Data/Insights 이벤트 종류 비교 / 비교 / 삽입: "이벤트 종류" / 중립 N / 신규 / C (표로 충분할 수 있음) |  |
| w4-d2 | CloudTrail Lake | 0 | **soa-c02-w4-lake-vs-athena.svg** — Lake(EDS+SQL) vs Trail→S3→Athena 파이프라인 비교 / 비교 / 삽입: "CloudTrail Lake vs Athena" / 중립 Y / 신규 / B |  |
| w4-d3 | AWS Config | 0 | **soa-c02-w4-config-flow.svg** — Recorder→Configuration Item→Rule 평가→Auto Remediation(SSM) 흐름 / 흐름 / 삽입: "Configuration Item(CI)" / 중립 Y / 신규 / A<br>**soa-c02-w4-config-triggers.svg** — Rule 트리거: Configuration change vs Periodic 타임라인 / 비교 / 삽입: "Config Rule 평가 트리거" / 중립 Y / 신규 / B |  |
| w4-d4 | Audit Manager·License Manager·Resource Explorer | 0 | **soa-c02-w4-governance-tools.svg** — 감사·가시성 도구 4종이 답하는 질문(누가/무엇이/어디에) 매핑 / 비교 / 삽입: "서비스 비교" / 중립 N / 신규 / C |  |
| w4-d5 | Week 4 복습 | 0 | **soa-c02-w4-ct-vs-config.svg** — CloudTrail(누가 했나) vs Config(어떻게 바뀌었나) 상호 보완 타임라인 / 비교 / 삽입: "핵심 비교표" / 중립 N / 신규 / B |  |

### Week 5

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w5-d1 | Systems Manager | 0 | **soa-c02-w5-ssm-agent-path.svg** — SSM Agent→(IAM 역할·엔드포인트)→Systems Manager 연결 조건 3가지 / 구조 / 삽입: "Managed Instance가 되기 위한 3가지 조건" / 중립 Y / 신규 / A<br>**soa-c02-w5-session-manager.svg** — Session Manager: 포트 22 없이 사용자→SSM→인스턴스 세션 / 흐름 / 삽입: "Session Manager" / 중립 Y / 신규 / B<br>**soa-c02-w5-ssm-overview.svg** — SSM 전체 아키텍처(5대 카테고리) / 구조 / 삽입: "전체 아키텍처 그림" / 중립 Y / ASCII 교체: ASCII 교체 검토 / B |  |
| w5-d2 | Run Command·State Manager·Maintenance Window | 0 | **soa-c02-w5-run-command-flow.svg** — Run Command: Document→대상 선택→Rate Control→결과 / 흐름 / 삽입: "Run Command의 내부 동작 원리" / 중립 Y / 신규 / A<br>**soa-c02-w5-ssm-trio.svg** — Run Command vs State Manager vs Maintenance Window 시점 비교 / 비교 / 삽입: "비교 섹션" / 중립 N / 신규 / B |  |
| w5-d3 | Patch Manager | 0 | **soa-c02-w5-patch-flow.svg** — Baseline·Patch Group→Scan/Install→Compliance 흐름 / 흐름 / 삽입: "전체 흐름 정리" / 중립 Y / 신규 / A<br>**soa-c02-w5-baseline-group.svg** — Patch Group 태그로 인스턴스를 Baseline에 연결 / 구조 / 삽입: "Patch Group" / 중립 Y / 신규 / B |  |
| w5-d4 | Parameter Store·Automation·Change Manager | 0 | **soa-c02-w5-automation-runbook.svg** — Automation Runbook 단계 실행·승인·분기 흐름 / 흐름 / 삽입: "Automation Runbook" / 중립 Y / 신규 / B<br>**soa-c02-w5-param-vs-secrets.svg** — Parameter Store(Standard/Advanced) vs Secrets Manager 선택 / 비교 / 삽입: "Parameter Store vs Secrets Manager" / 중립 N / 신규 / B |  |
| w5-d5 | Week 5 복습 | 0 | **soa-c02-w5-ssm-decision.svg** — SSM 서비스 선택 결정 트리(시나리오→도구) / 흐름 / 삽입: "비교표" / 중립 N / 신규 / C |  |

### Week 6

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w6-d1 | CloudFormation | 0 | **soa-c02-w6-stack-lifecycle.svg** — 스택 상태 전이(CREATE_IN_PROGRESS→COMPLETE/ROLLBACK 등) / 상태 / 삽입: "스택 라이프사이클" / 중립 Y / ASCII 교체: ASCII 교체 검토 / A<br>**soa-c02-w6-cfn-engine.svg** — 템플릿→CFN 엔진→의존 그래프→리소스 생성 흐름 / 흐름 / 삽입: "CloudFormation 엔진 내부 작동 원리" / 중립 Y / ASCII 교체: ASCII 교체 검토 / B |  |
| w6-d2 | Change Set·Drift·Rollback | 0 | **soa-c02-w6-changeset-flow.svg** — Change Set 생성→검토→실행 안전 배포 흐름 / 흐름 / 삽입: "Change Set" / 중립 Y / 신규 / A<br>**soa-c02-w6-rollback-trigger.svg** — Rollback Trigger: 배포 후 모니터링 윈도우 동안 알람 시 롤백 / 상태/시간 / 삽입: "Rollback Trigger" / 중립 Y / 신규 / B |  |
| w6-d3 | Nested·Cross-Stack·StackSets | 0 | **soa-c02-w6-nested-vs-cross.svg** — Nested(부모-자식) vs Cross-Stack(Export/Import) 구조 비교 / 비교 / 삽입: "Nested Stack" / 중립 Y / 신규 / A<br>**soa-c02-w6-stackset-org.svg** — StackSets: 관리자 계정→멤버 계정·리전 배포 / 구조 / 삽입: "StackSets" / 중립 Y / 신규 / A |  |
| w6-d4 | Service Catalog·AppConfig·AppRegistry | 0 | **soa-c02-w6-service-catalog.svg** — 관리자 Portfolio/Product→최종 사용자 Launch 구조 / 구조 / 삽입: "Service Catalog" / 중립 Y / 신규 / B |  |
| w6-d5 | Week 6 복습 | 0 | **soa-c02-w6-concept-map.svg** — CFN 핵심 개념 맵 / 구조 / 삽입: "Week 6 핵심 개념 맵" / 중립 Y / 신규 / C |  |

### Week 7

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w7-d1 | Elastic Beanstalk 배포 정책 | 0 | **soa-c02-w7-deploy-policies.svg** — All at once / Rolling / Rolling+batch / Immutable / Blue-Green 인스턴스 교체 순서 비교 / 비교 / 삽입: "다섯 가지 배포 정책" / 중립 Y / 신규 / A<br>**soa-c02-w7-worker-tier.svg** — Worker Tier: SQS→Daemon→앱 흐름 / 흐름 / 삽입: "Worker Tier" / 중립 Y / 신규 / B |  |
| w7-d2 | CodeDeploy | 0 | **soa-c02-w7-appspec-hooks.svg** — In-place AppSpec 라이프사이클 hook 순서 / 흐름 / 삽입: "AppSpec hook" / 중립 Y / 신규 / A<br>**soa-c02-w7-bluegreen-traffic.svg** — Blue/Green 트래픽 전환(ALB Target Group·Alias) / 비교 / 삽입: "In-place vs Blue/Green" / 중립 Y / 신규 / A |  |
| w7-d3 | EC2 Image Builder | 0 | **soa-c02-w7-image-pipeline.svg** — Recipe·Component→Build→Test→AMI 배포 파이프라인 / 흐름 / 삽입: "Recipe·Component·Pipeline" / 중립 Y / 신규 / A<br>**soa-c02-w7-instance-refresh.svg** — 새 AMI→Launch Template 갱신→Instance Refresh 롤링 / 흐름 / 삽입: "EC2 Instance Refresh" / 중립 Y / 신규 / B |  |
| w7-d4 | OpsWorks EOL·Launch Template·Mixed Instances | 0 | **soa-c02-w7-lifecycle-hook.svg** — ASG Lifecycle Hook: Pending:Wait / Terminating:Wait 상태 흐름 / 상태 / 삽입: "Lifecycle Hook" / 중립 Y / 신규 / A<br>**soa-c02-w7-warm-pool.svg** — Warm Pool 인스턴스 상태와 스케일 아웃 시 전이 / 상태 / 삽입: "Warm Pool" / 중립 Y / 신규 / B |  |
| w7-d5 | Week 7 복습 | 0 | **soa-c02-w7-deploy-decision.svg** — 배포 서비스 선택 결정 트리 / 흐름 / 삽입: "시나리오" / 중립 N / 신규 / C |  |

### Week 8

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w8-d1 | VPC 기본 | 0 | **soa-c02-w8-vpc-layout.svg** — VPC·서브넷·IGW·라우트 테이블·NAT 위치 / 구조 / 삽입: "Public vs Private" / 중립 Y / 신규 / A<br>**soa-c02-w8-sg-vs-nacl.svg** — SG(상태 유지, 인스턴스) vs NACL(무상태, 서브넷, 양방향 규칙) 위치·응답 흐름 / 비교 / 삽입: "Security Group과 NACL" / 중립 N / 신규 / A |  |
| w8-d2 | VPC 트래픽 관측 도구 | 0 | **soa-c02-w8-flowlogs-vs-mirror.svg** — Flow Logs(메타데이터) vs Traffic Mirroring(패킷) vs Reachability Analyzer 비교 / 비교 / 삽입: "메타데이터 vs 패킷" / 중립 N / 신규 / B<br>**soa-c02-w8-flowlogs-attach.svg** — Flow Logs 부착 지점(VPC/서브넷/ENI)→CWL·S3 / 구조 / 삽입: "Flow Logs" / 중립 Y / 신규 / C |  |
| w8-d3 | NAT GW·Endpoint·PrivateLink | 0 | **soa-c02-w8-egress-paths.svg** — 프라이빗 서브넷의 외부 통신 3경로(NAT GW / Gateway Endpoint / Interface Endpoint) / 비교 / 삽입: "외부 통신의 세 갈래" / 중립 Y / ASCII 교체: ASCII 교체 검토 / A<br>**soa-c02-w8-privatelink.svg** — PrivateLink: 서비스 제공자 NLB→엔드포인트 서비스→소비자 ENI / 구조 / 삽입: "PrivateLink" / 중립 Y / 신규 / A |  |
| w8-d4 | TGW·VPN·DX·Route 53 | 0 | **soa-c02-w8-peering-vs-tgw.svg** — VPC Peering(메시) vs Transit Gateway(허브-스포크) / 비교 / 삽입: "VPC를 묶는 두 가지 패턴" / 중립 Y / 신규 / A<br>**soa-c02-w8-hybrid-links.svg** — 온프레미스↔VPC: VPN vs Direct Connect(+DX 위 VPN) 경로 / 비교 / 삽입: "Direct Connect" / 중립 Y / 신규 / A<br>**soa-c02-w8-r53-resolver.svg** — Route 53 Resolver 인바운드/아웃바운드 엔드포인트 방향 / 구조 / 삽입: "Route 53 Resolver" / 중립 Y / 신규 / B<br>**soa-c02-w8-dr-patterns.svg** — Multi-Region DR: Active-Active/Passive 배치 / 비교 / 삽입: "Multi-Region DR" / 중립 Y / 신규 / C |  |
| w8-d5 | Week 8 복습 | 0 | **soa-c02-w8-network-decision.svg** — 네트워크 통합 결정 트리 / 흐름 / 삽입: "통합 결정 트리" / 중립 N / 신규 / B |  |

### Week 9

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w9-d1 | KMS | 0 | **soa-c02-w9-envelope-encryption.svg** — Envelope Encryption: CMK→데이터 키→데이터 암·복호화 흐름 / 흐름 / 삽입: "Envelope Encryption" / 중립 Y / 신규 / A<br>**soa-c02-w9-key-policy-grants.svg** — Key Policy·IAM·Grant 권한 결정 관계 / 구조 / 삽입: "Key Policy가 IAM보다 우선" / 중립 Y / 신규 / B (동작 사실 확인 필요) |  |
| w9-d2 | Secrets Manager | 0 | **soa-c02-w9-rotation-4steps.svg** — 회전 Lambda 4단계(create/set/test/finish) 순서 / 흐름 / 삽입: "회전이 4단계로 쪼개지는 이유" / 중립 Y / 신규 / A<br>**soa-c02-w9-single-vs-alternating.svg** — Single User vs Alternating Users 회전 비교 / 비교 / 삽입: "Single User vs Alternating User" / 중립 Y / 신규 / B |  |
| w9-d3 | Access Analyzer·Trusted Advisor | 0 | **soa-c02-w9-zone-of-trust.svg** — Zone of Trust: 계정/Org 경계 안 vs 밖 외부 접근 탐지 / 구조 / 삽입: "Zone of Trust" / 중립 Y / 신규 / B |  |
| w9-d4 | GuardDuty·Inspector·Macie·Security Hub | 0 | **soa-c02-w9-security-stack.svg** — 4개 도구 입력 소스→Security Hub 통합→EventBridge / 구조 / 삽입: "네 도구가 함께 돌아가는" / 중립 Y / ASCII 교체: ASCII 교체 검토 / A |  |
| w9-d5 | Week 9 복습 | 0 | **soa-c02-w9-security-decision.svg** — 보안 서비스 선택 결정 트리 / 흐름 / 삽입: "헷갈리기 쉬운 비교표" / 중립 N / 신규 / C |  |

### Week 10

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w10-d1 | EBS Snapshot | 0 | **soa-c02-w10-snapshot-incremental.svg** — 증분 스냅샷 블록 공유와 삭제 시 블록 보존 / 상태/시간 / 삽입: "스냅샷은 파일이 아니라" / 중립 Y / 신규 / A<br>**soa-c02-w10-ami-snapshot.svg** — AMI = 스냅샷 묶음 + 메타데이터 / 구조 / 삽입: "AMI는 스냅샷의 묶음" / 중립 Y / 신규 / C |  |
| w10-d2 | AWS Backup | 0 | **soa-c02-w10-backup-plan.svg** — Plan·Rule·Selection·Vault 관계와 Cross-Account 복사 / 구조 / 삽입: "Plan / Vault / Selection" / 중립 Y / 신규 / A<br>**soa-c02-w10-backup-lifecycle.svg** — Warm→Cold→삭제 라이프사이클 타임라인 / 상태/시간 / 삽입: "Warm·Cold 라이프사이클" / 중립 Y / 신규 / C |  |
| w10-d3 | RDS Multi-AZ vs Read Replica | 0 | **soa-c02-w10-multiaz-vs-replica.svg** — 동기 스탠바이(페일오버) vs 비동기 읽기 복제본(읽기 확장) / 비교 / 삽입: "동기 복제 — Multi-AZ" / 중립 Y / 신규 / A<br>**soa-c02-w10-aurora-storage.svg** — Aurora 공유 스토리지 6복사본·3AZ / 구조 / 삽입: "Aurora" / 중립 Y / 신규 / B (6복사본/3AZ 사실 확인 필요) |  |
| w10-d4 | S3 복제·Storage Gateway·Elastic DR | 0 | **soa-c02-w10-gateway-types.svg** — Storage Gateway 유형(File/Volume/Tape)이 온프레미스에서 AWS로 연결되는 구조 / 구조 / 삽입: "Storage Gateway" / 중립 Y / 신규 / B<br>**soa-c02-w10-drs-flow.svg** — Elastic DR: 소스 서버 복제→스테이징→복구 인스턴스 / 흐름 / 삽입: "Elastic Disaster Recovery" / 중립 Y / 신규 / B |  |
| w10-d5 | Week 10 복습 | 0 | **soa-c02-w10-dr-spectrum.svg** — DR 전략 4단계(Backup&Restore~Multi-Site) RPO/RTO 스펙트럼 / 비교 / 삽입: "RPO와 RTO" / 중립 Y / 신규 / A |  |

### Week 11

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w11-d1 | Compute Optimizer | 0 | **soa-c02-w11-optimizer-flow.svg** — 14일 메트릭→분석→Over/Under/Optimized 판정→권고 / 흐름 / 삽입: "Compute Optimizer는 무엇을" / 중립 Y / 신규 / C |  |
| w11-d2 | Trusted Advisor | 0 | **soa-c02-w11-ta-support-tiers.svg** — Support 플랜별 점검 범위 차이(Basic/Developer vs Business 이상) / 비교 / 삽입: "Support 플랜이 점검 범위를" / 중립 N / 신규 / C (범위 사실 확인 필요) |  |
| w11-d3 | Cost Explorer·Budgets | 0 | **soa-c02-w11-cost-tooling.svg** — 태그 활성화→Cost Explorer/Budgets/CUR 분석 흐름 / 흐름 / 삽입: "Cost Allocation Tag" / 중립 Y / 신규 / B |  |
| w11-d4 | Savings Plans·Spot | 0 | **soa-c02-w11-cost-layers.svg** — 3층 비용 구조: 약정(Savings Plans/RI) 바닥 + 온디맨드 + Spot / 구조 / 삽입: "3층 비용 구조" / 중립 Y / 신규 / A<br>**soa-c02-w11-spot-interruption.svg** — Spot 회수 알림(2분)→Drain·체크포인트 타임라인 / 상태/시간 / 삽입: "회수를 우아하게 다루기" / 중립 Y / 신규 / B (2분 수치 사실 확인 필요) |  |
| w11-d5 | Week 11 복습 | 0 | **soa-c02-w11-cost-decision.svg** — 비용 최적화 올바른 순서(측정→라이트사이징→약정→Spot) / 흐름 / 삽입: "비용 최적화의 올바른 순서" / 중립 Y / 신규 / B |  |

### Week 12

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| w12-d1 | 도메인 1·2 복습 | 0 | **soa-c02-w12-observability-chain.svg** — 메트릭·로그·감사 신호가 알람·자동 수정으로 이어지는 체인 / 흐름 / 삽입: "자동 수정(Remediation)" / 중립 Y / 신규 / B |  |
| w12-d2 | 도메인 3·4 복습 | 0 | **soa-c02-w12-iam-eval.svg** — IAM 정책 평가 흐름 요약(기존 1-2 그림 재사용 가능) / 흐름 / 삽입: "IAM 정책 평가" / 중립 N / 신규 / C (w1 그림 재사용 권장) |  |
| w12-d3 | 도메인 5·6 복습 | 0 | **soa-c02-w12-packet-path.svg** — 패킷이 VPC를 통과하는 경로: IGW→Route Table→NACL→SG→인스턴스 / 흐름 / 삽입: "패킷이 VPC를 통과하는 순서" / 중립 N / 신규 / A |  |
| w12-d4 | 전체 모의고사 50문항 | 0 | - | 모의고사 문제 페이지: 도식 대상 없음 |
| w12-d5 | D-Day 체크리스트 | 0 | - | 체크리스트·응시 전략 텍스트: 도식 대상 없음 |

---

# 자격증: scs-c03

### SCS-C03 그림(SVG) 보강 후보 조사 (읽기 전용)

- 일차 수 60 / 기존 그림 1개(week6-day5 `s3-cross-account-backup.svg`) / **제안 81개**(평균 1.4개, 0개 일차 7일)
- 우선순위 A 42 / B 28 / C 11
- 언어 중립(한 파일로 ko+en 공용) 71개 (87%), 한·영 쌍 필요 10개
- 영어 페이지: content/en/scs-c03/ 존재(주차 폴더 있음)
- 조사 방법: 제목 구조·ASCII 박스 위치(grep)·기존 그림 링크 확인. 본문 전체 정독은 하지 않았음. "ASCII 대체" 열이 "일부"/"확인 필요"인 곳은 제작 전 해당 절을 열어 확인할 것.
- 열 설명: 각 그림은 `파일명 / 내용 / 유형 / 삽입위치(해당 ## 제목 뒤) / 중립(Y,N) / ASCII 대체 / 우선순위`.

### Week 1

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 1-1 | 공동 책임 모델·6개 도메인 | 0 | `scs-c03-w1-shared-responsibility` / of the cloud(AWS) vs in the cloud(고객) 계층 경계, IaaS/컨테이너/관리형 서비스별 이동 / 비교 / 삽입: "공동 책임 모델: "of the cloud" vs "in the cloud"" 뒤 / 중립 N / ASCII대체 N / A<br>`scs-c03-w1-org-security-accounts` / Org 관리/보안 도구/로그 아카이브/워크로드 계정의 배치(blast radius 분리) / 구조 / 삽입: "멀티 계정과 거버넌스: 보안의 blast radius" 뒤 / 중립 Y / ASCII대체 Y(268-288행 ASCII) / B |  |
| 1-2 | IAM 핵심·정책 평가 기본 흐름 | 0 | `scs-c03-w1-iam-eval-flow` / 요청→명시적 Deny→Allow→암묵적 Deny 판정 순서도 / 흐름 / 삽입: "정책 평가 기본 흐름: Allow/Deny를 결정하는 알고리즘" 뒤 / 중립 Y / ASCII대체 Y(~258행 ASCII) / A<br>`scs-c03-w1-identity-vs-resource` / 사용자/역할에 붙는 정책 vs 리소스에 붙는 정책 위치 비교 / 비교 / 삽입: "정책의 두 종류: Identity-based vs Resource-based" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 1-3 | IAM 정책 심화·경계·ABAC | 0 | `scs-c03-w1-permissions-boundary` / 권한 경계가 identity 정책과의 교집합이 되는 중첩 구조 / 구조 / 삽입: "Permissions Boundary: 위임의 최소 권한" 뒤 / 중립 Y / ASCII대체 Y(209-220행 ASCII) / A<br>`scs-c03-w1-abac-tags` / 주체 태그=리소스 태그 일치 시 허용되는 ABAC 매칭 / 구조 / 삽입: "ABAC: 태그로 확장 가능한 최소 권한" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 1-4 | STS·AssumeRole·페더레이션·Confused Deputy | 0 | `scs-c03-w1-assumerole-flow` / trust policy+permission policy 두 축과 AssumeRole 호출→임시 자격증명 흐름 / 흐름 / 삽입: "AssumeRole: trust policy와 permission policy의 두 축" 뒤 / 중립 Y / ASCII대체 Y(102-125행 ASCII) / A<br>`scs-c03-w1-confused-deputy` / 제3자 SaaS 경유 공격 vs ExternalId로 차단되는 경우 나란히 / 비교 / 삽입: "Confused Deputy 방지: ExternalId와 aws:SourceArn" 뒤 / 중립 Y / ASCII대체 Y(294-341행 ASCII) / A<br>`scs-c03-w1-saml-oidc-federation` / SAML(기업 IdP) vs OIDC(앱·CI) 페더레이션 흐름 / 흐름 / 삽입: "페더레이션: 외부 신원을 AWS 자격 증명으로" 뒤 / 중립 Y / ASCII대체 Y(~199행 ASCII) / B |  |
| 1-5 | Week 1 종합 | 0 | `scs-c03-w1-scenario-solving-flow` / 시나리오 풀이 4단계 판단 흐름 / 흐름 / 삽입: "시나리오 풀이 4단계 흐름" 뒤 / 중립 N / ASCII대체 Y(132-150행 ASCII 가능) / C | 종합 복습일: 앞선 일차 그림 재사용, 4단계 흐름만 선택적 |

### Week 2

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 2-1 | 정책 평가 로직 완전 정복 | 0 | `scs-c03-w2-six-layer-intersection` / SCP·RCP·경계·세션·identity·resource 정책 교집합으로 권한이 줄어드는 층 구조 / 구조 / 삽입: "교집합의 시각화: 권한은 깎이기만 한다" 뒤 / 중립 Y / ASCII대체 Y(ASCII 24줄) / A<br>`scs-c03-w2-crossaccount-eval` / 같은 계정 vs 교차 계정 평가(양쪽 모두 Allow 필요) / 비교 / 삽입: "Resource-based 정책의 특수성: 크로스 계정에서의 평가" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w2-accessdenied-diagnosis` / AccessDenied 진단 순서 결정 흐름 / 흐름 / 삽입: "AccessDenied를 진단하는 순서" 뒤 / 중립 N / ASCII대체 N / B |  |
| 2-2 | 권한 경계와 위임 | 0 | `scs-c03-w2-passrole-escalation` / PassRole 남용 권한 상승 경로(개발자→더 강한 역할→서비스) / 흐름 / 삽입: "iam:PassRole — 가장 오해받는 권한" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w2-boundary-vs-scp` / Permission Boundary(주체 단위) vs SCP(계정 단위) 적용 범위 비교 / 비교 / 삽입: "Permission Boundary vs SCP: 무엇이 다른가" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 2-3 | Organizations와 SCP | 0 | `scs-c03-w2-org-ou-scp-inheritance` / Root→OU→계정 트리와 SCP 상속·교집합 / 구조 / 삽입: "Organizations의 구조: 계층적 트리" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w2-scp-denylist-vs-allowlist` / Deny List vs Allow List 전략 효과 비교 / 비교 / 삽입: "두 가지 SCP 전략: Allow List vs Deny List" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 2-4 | Identity Center·페더레이션·ABAC | 0 | `scs-c03-w2-saml-sso-flow` / IdP→SAML Assertion→STS AssumeRoleWithSAML→콘솔 순서 / 흐름 / 삽입: "SAML 2.0 페더레이션의 흐름" 뒤 / 중립 Y / ASCII대체 일부(ASCII 4줄) / A<br>`scs-c03-w2-rbac-vs-abac` / 역할 수가 늘어나는 RBAC vs 태그 매칭 ABAC / 비교 / 삽입: "RBAC와 ABAC를 나란히 놓고 보기" 뒤 / 중립 N / ASCII대체 N / B |  |
| 2-5 | Week 2 종합 | 0 | `scs-c03-w2-four-pillars` / 네 기둥(SCP·경계·세션·정책)의 한 장 지도 / 구조 / 삽입: "네 기둥을 한 장의 그림으로" 뒤 / 중립 Y / ASCII대체 N(ASCII 5줄 확인 필요) / B |  |

### Week 3

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 3-1 | VPC 보안 설계 | 0 | `scs-c03-w3-three-tier-vpc` / 퍼블릭/프라이빗앱/DB 3티어 서브넷, 라우팅 테이블, IGW·NAT 위치 / 구조 / 삽입: "3-Tier 서브넷 격리: 표준 패턴" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w3-igw-vs-nat` / IGW(양방향) vs NAT(아웃바운드 전용) 방향성 비교 / 비교 / 삽입: "NAT Gateway vs Internet Gateway: 방향성의 차이" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 3-2 | 보안 그룹 vs NACL | 0 | `scs-c03-w3-sg-nacl-position` / ENI 단위 SG와 서브넷 경계 NACL 위치 / 구조 / 삽입: "두 방화벽의 위치: 어디에 붙는가" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w3-stateful-vs-stateless` / 응답 트래픽: SG는 자동 허용 vs NACL은 반환 규칙 필요 / 비교 / 삽입: "Stateful vs Stateless: 가장 중요한 차이" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 3-3 | VPC Flow Logs | 0 | `scs-c03-w3-flowlog-pair-sg-nacl` / 요청/응답 로그 한 쌍 읽기로 SG vs NACL 차단 구분 / 비교 / 삽입: "누가 막았나: SG인가 NACL인가" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 3-4 | VPC 엔드포인트·유출 봉쇄 | 0 | `scs-c03-w3-gateway-vs-interface-endpoint` / Gateway(라우트) vs Interface(ENI+PrivateLink) 엔드포인트 구조 / 비교 / 삽입: "두 종류의 엔드포인트: Gateway vs Interface" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w3-endpoint-policy-layers` / 엔드포인트 정책+버킷 정책+IAM의 AND 평가 / 구조 / 삽입: "정책은 AND로 평가된다" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 3-5 | Week 3 종합 | 0 | `scs-c03-w3-packet-lifecycle` / 패킷이 NACL→SG→(응답)로 거치는 순서와 보안 스택 / 흐름 / 삽입: "패킷 한 개의 일생 — 들어올 때와 나갈 때" 뒤 / 중립 Y / ASCII대체 일부(ASCII 4줄) / B |  |

### Week 4

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 4-1 | AWS WAF | 0 | `scs-c03-w4-waf-position-webacl` / WAF가 CloudFront/ALB/API GW에 붙는 위치와 Web ACL 규칙 평가 순서 / 구조 / 삽입: "Web ACL: 평가의 컨테이너" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w4-waf-rollout-count-block` / Count→관측→예외→Block 오탐 대응 절차 / 흐름 / 삽입: "오탐 대응 절차: Count → 관측 → 예외 → Block" 뒤 / 중립 N / ASCII대체 N / C |  |
| 4-2 | Shield·DDoS | 0 | `scs-c03-w4-ddos-layers` / L3/4 vs L7 공격과 Shield/WAF/CloudFront 방어 분담 / 비교 / 삽입: "L7 방어는 결국 WAF의 일" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 4-3 | Network Firewall·DNS Firewall | 0 | `scs-c03-w4-inspection-vpc-hubspoke` / 중앙 검사 VPC(TGW + 방화벽 엔드포인트) 허브앤스포크 라우팅 / 구조 / 삽입: "중앙 집중식 검사 VPC: 허브 앤 스포크" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w4-nfw-rule-order` / Strict vs Action 평가 순서 비교 / 비교 / 삽입: "Stateful 규칙: Suricata와 두 가지 평가 순서" 뒤 / 중립 N / ASCII대체 N / C |  |
| 4-4 | 엣지 보안 통합(CloudFront·ACM) | 0 | `scs-c03-w4-oac-s3-lockdown` / CloudFront OAC로 S3 직접 접근 차단 / 구조 / 삽입: "OAC vs OAI: 오리진 잠그기" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w4-perimeter-architecture` / Route53→CloudFront(WAF/Shield)→ALB→앱 경계 통합도 / 구조 / 삽입: "경계 보안 아키텍처: 통합 그림" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 4-5 | Week 4 종합 | 0 | - | 종합 복습일: 4-4 경계 통합도로 충분, 표 위주 |

### Week 5

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 5-1 | KMS 기초 | 0 | `scs-c03-w5-key-hierarchy` / 루트 키/KMS key/데이터 키 키 계층 / 구조 / 삽입: "키 계층(Key Hierarchy): 왜 키가 여러 층인가" 뒤 / 중립 Y / ASCII대체 일부(ASCII 확인 필요) / A<br>`scs-c03-w5-keypolicy-iam-grant` / 키 정책 vs IAM vs Grant 권한 경로 (키 정책이 열어야 IAM 작동) / 비교 / 삽입: "키 정책(Key Policy) vs IAM 정책: KMS만의 권한 모델" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 5-2 | 엔벨로프 암호화 | 0 | `scs-c03-w5-envelope-encryption` / GenerateDataKey→평문키로 암호화→암호화된 키를 암호문과 저장→Decrypt / 흐름 / 삽입: "데이터 키(Data Key)와 GenerateDataKey" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 5-3 | 키 정책·그랜트·교차계정 | 0 | `scs-c03-w5-crossaccount-key-sharing` / 키 정책(외부 허용)+상대 계정 IAM 위임 두 단계 모두 필요 / 흐름 / 삽입: "교차계정 키 공유: 두 단계가 모두 필요" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 5-4 | 전송/저장 암호화·키 회전 | 0 | `scs-c03-w5-rotation-auto-vs-manual` / 자동 회전(백킹 키 교체, 키 ID 유지) vs 수동 회전(별칭 전환) / 비교 / 삽입: "키 회전: 자동 vs 수동" 뒤 / 중립 Y / ASCII대체 N / B | 사실 확인 필요: 회전 주기·보존 동작 |
| 5-5 | Week 5 종합 | 0 | - | 종합 복습일: ASCII 결정 트리·표로 충분 |

### Week 6

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 6-1 | Secrets Manager | 0 | `scs-c03-w6-rotation-lambda-4step` / create→set→test→finish 회전 단계와 AWSCURRENT/AWSPENDING 라벨 이동 / 흐름 / 삽입: "자동 회전(Rotation): Lambda 기반 4단계" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w6-secrets-vs-parameter-store` / Secrets Manager vs Parameter Store 비교 / 비교 / 삽입: "Parameter Store와의 비교: 언제 무엇을" 뒤 / 중립 N / ASCII대체 N / C |  |
| 6-2 | S3 데이터 보호 | 0 | `scs-c03-w6-s3-sse-envelope` / SSE-S3/SSE-KMS/DSSE/SSE-C 키 소유자·위치 비교 / 비교 / 삽입: "저장 데이터 암호화: 세 가지(사실상 네 가지) 모드" 뒤 / 중립 Y / ASCII대체 N / B<br>`scs-c03-w6-s3-protection-layers` / BPA·정책·암호화·Object Lock·버전관리 계층 / 구조 / 삽입: "한 장으로 보는 S3 데이터 보호 계층" 뒤 / 중립 Y / ASCII대체 일부(ASCII 6줄) / B |  |
| 6-3 | S3 접근 통제 심화 | 0 | `scs-c03-w6-s3-access-eval` / IAM+버킷 정책+ACL+BPA+VPC 엔드포인트 평가 순서 / 흐름 / 삽입: "실제 평가 순서: 어디서 막혔는지 알아내려면" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 6-4 | ACM·Macie | 0 | `scs-c03-w6-macie-finding-pipeline` / S3 스캔 작업→Macie→EventBridge→Security Hub / 흐름 / 삽입: "Findings와 통합" 뒤 / 중립 Y / ASCII대체 N / C | ACM 부분은 표 위주 |
| 6-5 | Week 6 종합 | 1 | - | 기존 s3-cross-account-backup.svg 1개 있음, 추가 불필요 |

### Week 7

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 7-1 | CloudTrail | 0 | `scs-c03-w7-cloudtrail-org-trail-flow` / 조직 트레일: 멤버 계정 이벤트→관리 계정 S3→digest 무결성 / 구조 / 삽입: "조직 트레일(Organization Trail): 다계정 일괄 감사" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w7-trail-vs-lake` / Event history·Trail(S3+Athena)·Lake 비교 / 비교 / 삽입: "Trail(S3+Athena) vs Lake: 무엇을 기준으로 고르나" 뒤 / 중립 Y / ASCII대체 N / C |  |
| 7-2 | AWS Config | 0 | `scs-c03-w7-config-rule-remediation` / 구성변경→CI 기록→Rule 평가→NON_COMPLIANT→SSM 교정 / 흐름 / 삽입: "자동 교정(Auto Remediation): 탐지를 넘어 수정으로" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 7-3 | VPC Flow Logs·Resolver 로그 | 0 | `scs-c03-w7-network-logging-layers` / Flow Logs(L3/4)·Resolver 쿼리 로그(DNS)·DNS Firewall 관찰 계층 / 구조 / 삽입: "네트워크 로깅 도구의 계층 정리" 뒤 / 중립 Y / ASCII대체 N / C | 3-3과 중복 내용 많음 |
| 7-4 | 로그 무결성·보존·중앙화 | 0 | `scs-c03-w7-immutable-log-architecture` / 워크로드 계정→로그 아카이브 계정(Object Lock+KMS)+SCP 보호 / 구조 / 삽입: "종합 아키텍처: 변조 불가 중앙 감사 저장소" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 7-5 | Week 7 종합 | 0 | `scs-c03-w7-question-to-log-map` / 질문 유형→CloudTrail/Config/Flow Logs 선택 / 비교 / 삽입: "어떤 질문에 어떤 로그를 열 것인가" 뒤 / 중립 Y / ASCII대체 N / C |  |

### Week 8

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 8-1 | CloudWatch | 0 | `scs-c03-w8-metricfilter-alarm-chain` / 로그 그룹→Metric Filter→Alarm→SNS / 흐름 / 삽입: "Metric Filter: 텍스트를 숫자로" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 8-2 | Security Hub | 0 | `scs-c03-w8-securityhub-aggregation` / GuardDuty·Inspector·Macie·Config 결과를 ASFF로 집계→EventBridge / 흐름 / 삽입: "ASFF: 모든 결과의 공통 언어" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 8-3 | 로그 분석(Athena·OpenSearch·Insights) | 0 | `scs-c03-w8-query-tier-comparison` / Logs Insights(즉시)·Athena(S3 SQL)·OpenSearch(인덱스) 위치와 지연 비교 / 비교 / 삽입: "한 장으로 보는 질의 계층" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 8-4 | EventBridge 보안 자동화 | 0 | `scs-c03-w8-eventbridge-bus-rule-target` / Bus·Rule(패턴)·Target 구조와 다계정 중앙 버스 / 구조 / 삽입: "EventBridge의 구조: Bus, Rule, Target" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w8-security-lake-subscribers` / Security Lake 소스→OCSF→구독자(데이터/쿼리) / 구조 / 삽입: "보안 데이터 레이크: Amazon Security Lake" 뒤 / 중립 Y / ASCII대체 N / C |  |
| 8-5 | Week 8 종합 | 0 | `scs-c03-w8-detect-aggregate-analyze-respond` / 탐지→집계→분석→대응 파이프라인 한 장 / 흐름 / 삽입: "한 장으로 보는 탐지-집계-분석-대응 파이프라인" 뒤 / 중립 Y / ASCII대체 일부(ASCII 6줄) / A |  |

### Week 9

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 9-1 | GuardDuty | 0 | `scs-c03-w9-guardduty-datasources` / CloudTrail·Flow Logs·DNS 로그→GuardDuty→Finding(+보호 플랜) / 구조 / 삽입: "무엇을 분석하는가: 3대 기초 데이터 소스" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w9-guardduty-delegated-admin` / Org 관리 계정이 위임 관리자 지정→멤버 자동 활성화 / 구조 / 삽입: "멀티계정: 위임 관리자(Delegated Administrator)" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 9-2 | Detective | 0 | `scs-c03-w9-guardduty-detective-link` / GuardDuty Finding→Detective 동작 그래프 조사 / 흐름 / 삽입: "GuardDuty와의 연계: 짝꿍 관계" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 9-3 | Inspector | 0 | `scs-c03-w9-inspector-targets` / EC2(SSM/agentless)·ECR·Lambda 스캔 대상과 방식 / 비교 / 삽입: "무엇을 스캔하는가: 세 가지 대상" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 9-4 | 탐지 통합 | 0 | `scs-c03-w9-four-tools-one-incident` / 한 사건에서 GuardDuty·Inspector·Detective·Security Hub 협력 / 흐름 / 삽입: "네 도구가 한 사건에서 협력하는 법" 뒤 / 중립 Y / ASCII대체 일부(ASCII 11줄) / A<br>`scs-c03-w9-multiaccount-detection-baseline` / 멀티계정 탐지 베이스라인 청사진 / 구조 / 삽입: "멀티계정 탐지 베이스라인: 한 장의 청사진" 뒤 / 중립 Y / ASCII대체 일부 / B |  |
| 9-5 | Week 9 종합 | 0 | `scs-c03-w9-question-decision-flow` / 문항 푸는 순서 결정 흐름도 / 흐름 / 삽입: "문항을 푸는 순서: 결정 흐름도" 뒤 / 중립 N / ASCII대체 일부 / C |  |

### Week 10

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 10-1 | 자동 대응 파이프라인 | 0 | `scs-c03-w10-auto-response-pipeline` / Finding→Security Hub→EventBridge→SSM/Lambda→교정, 승인 게이트 분기 / 흐름 / 삽입: "전체 흐름 종합" 뒤 / 중립 Y / ASCII대체 Y(ASCII 12줄) / A<br>`scs-c03-w10-multiaccount-response-hub` / 다계정·다리전 이벤트가 대응 허브로 모이는 구조 / 구조 / 삽입: "다계정·다리전 대응 허브의 실제 구조" 뒤 / 중립 Y / ASCII대체 일부 / B |  |
| 10-2 | 침해 인스턴스 대응 | 0 | `scs-c03-w10-ec2-ir-runbook` / 격리(SG 교체)→자격증명 회수→스냅샷·메모리→포렌식 계정 / 흐름 / 삽입: "전체 런북 순서" 뒤 / 중립 Y / ASCII대체 일부(ASCII 9줄) / A<br>`scs-c03-w10-forensic-account-copy` / 스냅샷 암호화 키 공유→포렌식 계정 복사·분석 VPC / 구조 / 삽입: "증거를 포렌식 계정으로 옮기는 실제 절차" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 10-3 | 자격증명 유출 대응 | 0 | `scs-c03-w10-credential-neutralize-by-type` / 액세스 키·임시 자격증명·루트별 무력화 방법 비교 / 비교 / 삽입: "유형별 무력화 메커니즘 (가장 중요)" 뒤 / 중립 N / ASCII대체 일부 / A |  |
| 10-4 | IR 프레임워크 | 0 | `scs-c03-w10-nist-ir-lifecycle` / NIST 4단계 순환(준비→탐지·분석→봉쇄·근절·복구→사후) / 상태 / 삽입: "NIST IR 생명주기 4단계" 뒤 / 중립 N / ASCII대체 일부(ASCII 11줄) / A<br>`scs-c03-w10-ir-account-structure` / 대응 계정(보안·포렌식·로그 아카이브) 구조 / 구조 / 삽입: "대응이 이뤄지는 계정 구조" 뒤 / 중립 Y / ASCII대체 일부 / B |  |
| 10-5 | Week 10 종합 | 0 | `scs-c03-w10-incident-flow-sequence` / 한 사고가 탐지부터 사후까지 흐르는 시퀀스 / 흐름 / 삽입: "흐름 사고: 한 사고가 어떻게 단계를 흐르는가" 뒤 / 중립 Y / ASCII대체 일부(ASCII 11줄) / C |  |

### Week 11

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 11-1 | Organizations 보안 거버넌스 | 0 | `scs-c03-w11-scp-eval-order` / SCP·RCP·경계·정책 평가 순서 판정 / 흐름 / 삽입: "정책 평가 순서: 무엇이 무엇을 이기는가" 뒤 / 중립 Y / ASCII대체 일부 / A<br>`scs-c03-w11-central-security-account` / 로그 아카이브·보안 툴링·위임 관리자 계정 모델 / 구조 / 삽입: "중앙 보안 계정 모델" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 11-2 | Control Tower | 0 | `scs-c03-w11-controltower-landing-zone` / 관리 계정+Security OU(로그/감사)+Sandbox OU, 가드레일 적용 / 구조 / 삽입: "랜딩 존: 미리 짜인 멀티계정 토대" 뒤 / 중립 Y / ASCII대체 N / A<br>`scs-c03-w11-guardrail-types` / 예방(SCP)·탐지(Config)·능동(CloudFormation hook) 비교 / 비교 / 삽입: "가드레일(컨트롤): 예방 / 탐지 / 능동" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 11-3 | Audit Manager | 0 | `scs-c03-w11-audit-evidence-flow` / 증거 4출처→Audit Manager 평가→보고서 S3 / 흐름 / 삽입: "증거의 네 가지 출처" 뒤 / 중립 Y / ASCII대체 N / B |  |
| 11-4 | 멀티계정 보안 운영 | 0 | `scs-c03-w11-fms-central-policy` / Firewall Manager 정책이 OU/계정에 자동 배포(WAF·SG) / 구조 / 삽입: "AWS Firewall Manager: 방화벽 정책의 중앙 배포기" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 11-5 | Week 11 종합 | 0 | `scs-c03-w11-governance-4-layers` / 거버넌스 4계층 멘탈 모델 / 구조 / 삽입: "거버넌스 4계층 멘탈 모델" 뒤 / 중립 Y / ASCII대체 일부 / B |  |

### Week 12

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 | 0개인 이유 |
|---|---|---|---|---|
| 12-1 | 도메인 1·2 통합 | 0 | - | 종합 복습일: 한 줄 그림(ASCII)·결정 트리·번역표로 충분 |
| 12-2 | 도메인 3·4 통합 | 0 | - | 종합 복습일: 결정 트리·표 위주, 선행 일차 그림 재사용 |
| 12-3 | 도메인 5·6 통합 | 0 | `scs-c03-w12-scp-vs-rcp` / SCP(나가는 문) vs RCP(들어오는 문) 적용 방향 / 비교 / 삽입: "나가는 문과 들어오는 문: SCP vs RCP" 뒤 / 중립 Y / ASCII대체 N / A |  |
| 12-4 | 모의고사 페이스 | 0 | - | 전략·시간 배분 위주, 시각화할 구조 없음 |
| 12-5 | D-Day 마무리 | 0 | - | 대조표·체크리스트 위주, 그림 불필요 |

---

# 자격증: dea-c01

### DEA-C01 시각 자료(SVG) 제안 목록

- 일차 50개 / 기존 그림 1개(`data-pipeline-map.svg`, 1-3) / 제안 합계 **94개**(일차당 평균 1.9)
- 우선순위: A 32 / B 57 / C 5
- 언어 중립(한 파일로 ko+en 공용, Y) 65개 (69%) / 한영 쌍 필요(N) 29개 (31%)
- 기존 ASCII 교체/보강 포함 19개 (ASCII 는 지우지 않는 규칙이므로 교체 시에도 원본 유지, 아래 '교체' 표기는 SVG 로 대체 후보)
- 기존 `public/diagrams/` 에 dea-c01 접두 파일 없음(중복 제안 없음). 영어 본문 `content/en/dea-c01/` 존재(ko 와 동일 구조 가정, N 항목은 `/diagrams/en/` 영어판 필요).
- 판단 근거: 헤딩·기존 ASCII 도식을 읽고 판단, 본문 전체를 정독하지는 않음. '사실 확인 필요'는 수치·정의를 본문과 공식 문서로 대조한 뒤 그릴 것.
- 중복 방지: 윈도우 종류는 1-2 에서만, 컬럼형 비교는 1-4 에서만, 파티션 프루닝은 6-1 에서만, DQ 게이트는 4-4(ETL 내)와 8-2(운영 게이트) 구분, 세 관문 흐름은 9-5 만(10-2 는 재사용).

### Week 1

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w1-d1 | 데이터 엔지니어링이란 | 0 | `dea-c01-w1-etl-vs-elt.svg` — ETL(적재 전 변환)과 ELT(적재 후 웨어하우스에서 변환)를 같은 소스·타깃 위에 두 줄로 비교 / 비교 / 「데이터 파이프라인: ETL과 ELT」 뒤 / 중립 Y / 신규 / **B** |  |
| w1-d2 | 배치 vs 스트리밍 | 0 | `dea-c01-w1-window-types.svg` — 같은 이벤트 시간축 위에 tumbling/sliding/session 윈도우 경계를 겹쳐 그림 / 비교 / 「윈도우 세 가지를 같은 데이터로 비교」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w1-event-vs-processing-time.svg` — 이벤트 시간과 처리 시간의 어긋남, 늦게 도착한 레코드가 윈도우에 들어가는 시점 / 상태 / 「이벤트 시간과 늦게 도착하는 데이터」 뒤 / 중립 N / 신규 / **B** |  |
| w1-d3 | AWS 데이터 서비스 조감도 | 1 | `dea-c01-w1-catalog-role.svg` — S3 데이터·크롤러·Glue Data Catalog 를 Athena/EMR/Redshift Spectrum 이 함께 읽는 구조(카탈로그=메타데이터만) / 구조 / 「Glue Data Catalog 가 실제로 하는 일」 뒤 / 중립 Y / 신규 / **B** |  |
| w1-d4 | 데이터 포맷과 모델링 | 0 | `dea-c01-w1-row-vs-columnar.svg` — 같은 표를 행형/컬럼형으로 저장했을 때 'SELECT 컬럼 1개' 가 읽는 범위 비교 / 비교 / 「컬럼형 vs 행형: 차이의 본질」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w1-parquet-layout.svg` — Parquet 파일 속 Row Group > Column Chunk > Page + Footer 통계 구조 / 구조 / 「Parquet 파일 속을 열어보면」 뒤 / 중립 Y / 기존 ASCII(118~130행) 교체 / **B** |  |
| w1-d5 | Week 1 종합 복습 | 0 | - | 종합 복습 일차. 지도·표 중심이고 1-3 의 기존 서비스 지도(data-pipeline-map.svg)와 1-2/1-4 신규 그림으로 충분 |

### Week 2

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w2-d1 | 배치 수집: S3 업로드, DataSync, Transfer Family, Snow | 0 | `dea-c01-w2-s3-multipart-upload.svg` — 큰 객체를 파트로 나눠 병렬 업로드 후 Complete 로 합치는 흐름(실패 파트만 재전송) / 흐름 / 「S3는 데이터 레이크의 착륙장이다」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w2-datasync-transfer-snow.svg` — 온프레미스→AWS 세 경로(DataSync 에이전트, Transfer Family SFTP, Snow 물리 배송)를 한 화면에 구조 비교 / 비교 / 「Snow 패밀리: 네트워크로는 답이 없을 때」 뒤 / 중립 N / 신규 / **A** / ※경로별 한 줄 사용처 한글 필요 |  |
| w2-d2 | Kinesis Data Streams: 샤드, 파티션 키, 처리량 | 0 | `dea-c01-w2-kds-partition-key-shards.svg` — 파티션 키→MD5 해시→샤드 해시키 범위에 매핑, 같은 키는 같은 샤드로 순서 보장 / 구조 / 「파티션 키: 레코드를 어느 샤드에 넣을까」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w2-kds-shared-vs-efo.svg` — 공유 처리량(샤드 한도를 컨슈머들이 나눔) vs 향상된 팬아웃(컨슈머마다 전용 파이프) 비교 / 비교 / 「읽기 쪽 한도와 향상된 팬아웃의 실체」 뒤 / 중립 Y / 신규 / **A** / ※한도 수치는 본문 값 인용, 사실 확인 필요(수치 표기 시)<br>`dea-c01-w2-kds-resharding.svg` — 핫 샤드 분할(1→2)과 인접 샤드 병합(2→1) 전후, 부모/자식 샤드 관계 / 상태 / 「리샤딩: 분할과 병합에서 벌어지는 일」 뒤 / 중립 Y / 신규 / **B** |  |
| w2-d3 | Kinesis Data Firehose: 전달 스트림과 적재 | 0 | `dea-c01-w2-firehose-flow.svg` — 소스→(변환 Lambda)→버퍼→목적지, 변환 실패/전달 실패는 S3 오류 버킷, 원본 백업 옵션 / 흐름 / 「버퍼링: Firehose의 심장」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w2-firehose-buffer-flush.svg` — 버퍼가 크기 또는 시간 중 먼저 오는 조건에 flush 되는 타임라인 / 상태 / 「버퍼링: Firehose의 심장」 뒤 / 중립 N / 신규 / **B** / ※힌트 수치는 본문 인용 |  |
| w2-d4 | Amazon MSK(Kafka): 토픽, 파티션, 언제 무엇 | 0 | `dea-c01-w2-msk-topic-partition-group.svg` — 토픽→파티션→컨슈머 그룹 안의 컨슈머 1:1 할당, 그룹이 다르면 독립 오프셋 / 구조 / 「컨슈머 그룹과 오프셋」 뒤 / 중립 Y / 기존 ASCII(23·48행) 보강/교체 / **A**<br>`dea-c01-w2-msk-replication-isr.svg` — 3개 AZ 브로커에 리더·팔로워 복제(ISR), 리더 장애 시 팔로워 승격 / 상태 / 「복제와 내구성: Kafka 가 데이터를 지키는 방식」 뒤 / 중립 Y / 신규 / **B** |  |
| w2-d5 | Week 2 종합: 데이터 수집 1 복습 | 0 | `dea-c01-w2-ingestion-service-map.svg` — 수집→배치 4종/스트리밍 3종 트리 구조도 / 구조 / 「한 장으로 보는 수집 서비스 지도」 뒤 / 중립 Y / 기존 ASCII(18~27행) 교체 / **B**<br>`dea-c01-w2-ingestion-decision-flow.svg` — 판별 순서 다섯 질문 → 서비스 결정 흐름 / 흐름 / 「판별 순서: 다섯 번 물으면 하나가 남는다」 뒤 / 중립 N / 기존 ASCII(86~110행) 교체 / **B** |  |

### Week 3

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w3-d1 | 스트리밍 처리: Managed Flink와 윈도우 집계 | 0 | `dea-c01-w3-flink-watermark.svg` — 워터마크가 전진하며 윈도우를 닫고, 늦게 온 레코드가 허용 지연 안/밖일 때의 처리 / 상태 / 「시간의 세 가지 의미(또는 윈도우 절)」 뒤 / 중립 N / 신규 / **A**<br>`dea-c01-w3-flink-checkpoint-recovery.svg` — 주기적 체크포인트(상태→S3), 장애 시 마지막 체크포인트에서 복구·재처리 / 흐름 / 「상태(State)와 체크포인트: 장애를 견디는 구조」 뒤 / 중립 Y / 신규 / **B** |  |
| w3-d2 | 수집 신뢰성: 멱등성, 순서, 재시도, 중복 제거, DLQ | 0 | `dea-c01-w3-sqs-dlq-flow.svg` — 메시지 수신→처리 실패→가시성 타임아웃 후 재노출→최대 수신 횟수 초과→DLQ→redrive / 흐름 / 「DLQ: 독약 메시지를 격리하는 곳」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w3-retry-backoff-jitter.svg` — 고정 간격 재시도(동시 재시도 폭주) vs 지수 백오프+풀 지터(분산) 시간축 비교 / 비교 / 「재시도: 백오프와 지터, 그리고 가시성 타임아웃」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w3-ordering-scope.svg` — Kinesis 파티션 키/샤드, SQS FIFO MessageGroupId 별로 순서가 보장되는 범위 / 비교 / 「순서 보장: 어디까지, 어떤 단위로」 뒤 / 중립 Y / 신규 / **B** |  |
| w3-d3 | CDC와 데이터 복제: DMS | 0 | `dea-c01-w3-dms-architecture.svg` — 소스 엔드포인트→복제 인스턴스(또는 Serverless)→타깃 엔드포인트, 작업(Task) 위치 / 구조 / 「DMS의 세 가지 구성 요소」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w3-dms-modes-timeline.svg` — Full load / CDC only / Full load + CDC 의 시간축(전체 복사 중 변경분 캐시 후 적용) / 상태 / 「세 가지 마이그레이션 모드」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w3-cdc-to-lake.svg` — DB 트랜잭션 로그→DMS→S3(Parquet)/Kinesis→병합 패턴 비교 / 흐름 / 「CDC를 데이터 레이크/웨어하우스로: 패턴들」 뒤 / 중립 Y / 신규 / **B** |  |
| w3-d4 | 수집 아키텍처 패턴: Lambda 아키텍처와 이벤트 기반 수집 | 0 | `dea-c01-w3-lambda-vs-kappa.svg` — Lambda 아키텍처(배치+스피드+서빙) vs Kappa(스트림 하나+재생) 구조 비교 / 비교 / 「Kappa 아키텍처: 스트림 하나로 단순화」 뒤 / 중립 Y / 기존 ASCII(12~14행, Lambda 쪽) 교체 / **A**<br>`dea-c01-w3-sns-sqs-fanout.svg` — SNS 토픽 하나가 SQS 큐 여럿으로 팬아웃(큐별 독립 소비·재시도) / 구조 / 「이벤트 기반 수집: 느슨한 결합의 세 도구」 뒤 / 중립 Y / 기존 ASCII(74~76행) 교체 / **B**<br>`dea-c01-w3-eventbridge-routing.svg` — 이벤트 버스→규칙(패턴 매칭)→여러 타깃, 스키마 레지스트리 / 흐름 / 「EventBridge: 콘텐츠 기반 라우팅과 스키마」 뒤 / 중립 Y / 신규 / **B** |  |
| w3-d5 | Week 3 종합: 데이터 수집 2 복습 | 0 | `dea-c01-w3-ingestion-pipeline.svg` — 한 파이프라인 전 구간(소스→KDS/SQS→Lambda/Flink→S3, 실패→DLQ) / 흐름 / 「흐름으로 다시 읽기: 하나의 파이프라인」 뒤 / 중립 Y / 기존 ASCII(~40행) 교체 / **B** |  |

### Week 4

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w4-d1 | Glue Data Catalog와 크롤러 | 0 | `dea-c01-w4-catalog-hierarchy.svg` — Catalog > Database > Table > Partition 계층과 S3 경로의 대응 / 구조 / 「Data Catalog의 구조: 데이터베이스 → 테이블 → 파티션」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w4-crawler-flow.svg` — S3 → 크롤러(classifier·스키마 추론) → Catalog 테이블/파티션 → Athena/Glue 조회 / 흐름 / 「크롤러: 메타데이터를 자동으로 채우는 로봇」 뒤 / 중립 Y / 신규 / **B** |  |
| w4-d2 | Glue ETL Job: Spark 위에서 변환 | 0 | `dea-c01-w4-job-bookmark.svg` — 실행 1(파일 A,B 처리)→실행 2(신규 C 만 처리), 북마크 상태 저장/초기화 / 상태 / 「Job 북마크: 증분 처리의 핵심」 뒤 / 중립 N / 신규 / **A**<br>`dea-c01-w4-etl-source-transform-sink.svg` — Catalog 소스→DynamicFrame→변환(ApplyMapping/ResolveChoice)→파티션 Sink / 흐름 / 「ETL의 3단계: Source → Transform → Sink」 뒤 / 중립 Y / 신규 / **B** |  |
| w4-d3 | Glue Studio와 DataBrew | 0 | `dea-c01-w4-studio-vs-databrew.svg` — Studio(노드 DAG→Spark 스크립트, ETL 저작) vs DataBrew(샘플→Recipe→Job, 정제/프로파일링) / 비교 / 「Studio vs DataBrew: 언제 무엇을?」 뒤 / 중립 Y / 신규 / **B** |  |
| w4-d4 | 스키마 관리와 데이터 품질 | 0 | `dea-c01-w4-compat-modes-order.svg` — BACKWARD/FORWARD 호환에서 프로듀서·컨슈머 중 어느 쪽을 먼저 배포하는가 / 비교 / 「호환성 모드 여덟 가지와 배포 순서」 뒤 / 중립 N / 신규 / **A** / ※TRANSITIVE 계열 정의는 사실 확인 필요<br>`dea-c01-w4-dq-gate-quarantine.svg` — EvaluateDataQuality 로 통과 행→정상 경로, 실패 행→격리 버킷 / 흐름 / 「품질 점수와 운영 통합(또는 두 진입점의 차이)」 뒤 / 중립 Y / 신규 / **A** |  |
| w4-d5 | Week 4 종합: Glue 변환의 큰 그림 | 0 | `dea-c01-w4-glue-end-to-end.svg` — 크롤러→Catalog→Studio/ETL/DataBrew→S3→Athena 의 데이터 흐름 / 흐름 / 「한 장으로 보는 Glue 데이터 흐름」 뒤 / 중립 Y / 기존 ASCII(~29행 포함) 교체 / **B** |  |

### Week 5

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w5-d1 | Amazon EMR과 EMR Serverless | 0 | `dea-c01-w5-emr-node-roles.svg` — Primary/Core/Task 노드 역할, Core 의 HDFS, S3(EMRFS) 영속 저장 / 구조 / 「EMR 클러스터의 구조: 세 가지 노드 역할」 뒤 / 중립 Y / 신규 / **A** |  |
| w5-d2 | Lambda 변환과 경량 처리 | 0 | `dea-c01-w5-lambda-s3-event-etl.svg` — S3 업로드 이벤트→Lambda→변환→다른 버킷, 실패 시 DLQ/destination / 흐름 / 「Lambda의 본질: 이벤트 기반, 무상태, 짧은 수명」 뒤 / 중립 Y / 신규 / **C** |  |
| w5-d3 | 오케스트레이션: Step Functions·MWAA·Glue Workflows | 0 | `dea-c01-w5-orchestrator-scope.svg` — Step Functions·MWAA·Glue Workflows 가 다룰 수 있는 범위(AWS 전반/Airflow 생태계/Glue 한정) 비교 / 비교 / 「셋 중 무엇을 고를까: 결정 기준」 뒤 / 중립 N / 신규 / **A**<br>`dea-c01-w5-sfn-state-types.svg` — 상태 머신: Task→Choice→Parallel/Map, 각 Task 의 Retry/Catch / 구조 / 「AWS Step Functions: 서버리스 상태 머신」 뒤 / 중립 Y / 신규 / **B** |  |
| w5-d4 | 성능·비용 최적화: 포맷·압축·파티셔닝·작은 파일 | 0 | `dea-c01-w5-small-files-compaction.svg` — 작은 파일 다수(파일당 오버헤드)→병합(coalesce/repartition) 후 큰 파일 / 상태 / 「작은 파일 문제: 조용한 성능 킬러」 뒤 / 중립 N / 신규 / **A**<br>`dea-c01-w5-splittable-compression.svg` — 압축 코덱별 분할 가능 여부와 병렬 읽기 효과 / 비교 / 「압축: 읽을 바이트를 줄이는 직접적 수단」 뒤 / 중립 Y / 신규 / **B** / ※코덱별 분할 가능 여부는 본문 표 인용, 사실 확인 필요 |  |
| w5-d5 | Week 5 종합: 변환 2 복습 | 0 | `dea-c01-w5-engine-decision-flow.svg` — 통합 의사결정 플로우(규모·제어·상시성→Glue/EMR/Lambda/Serverless) / 흐름 / 「통합 의사결정 플로우」 뒤 / 중립 N / (해당 절이 텍스트 목록이면 교체) / **B** |  |

### Week 6

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w6-d1 | S3 데이터 레이크 레이아웃과 파티셔닝 | 0 | `dea-c01-w6-zones-raw-clean-curated.svg` — raw→clean→curated 존과 각 존의 포맷·소유·접근 대상 / 구조 / 「존(Zone) 기반 레이아웃: raw → clean → curated」 뒤 / 중립 N / 기존 ASCII 트리(27~33행) 보강 / **B**<br>`dea-c01-w6-partition-pruning.svg` — WHERE dt=… 쿼리가 해당 파티션 폴더만 읽고 나머지는 건너뜀(스캔량 대비) / 비교 / 「파티셔닝과 프루닝의 실제 동작」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w6-partition-projection.svg` — Catalog 조회 방식 vs Partition Projection(패턴으로 계산) 흐름 비교 / 비교 / 「파티션 프로젝션 (Partition Projection)」 뒤 / 중립 N / 신규 / **B** |  |
| w6-d2 | Lake Formation 중앙 권한 관리 | 0 | `dea-c01-w6-lf-query-flow.svg` — Athena→Glue Catalog→Lake Formation 인가→임시 자격 증명→S3 (쿼리 한 번의 네 단계) / 흐름 / 「쿼리 한 번이 거치는 네 단계」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w6-named-vs-lf-tags.svg` — 명명형 권한(리소스마다 부여) vs LF-Tag(태그 일치로 일괄) 비교 / 비교 / 「명명형 리소스 vs LF-Tags」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w6-cell-level-filter.svg` — 표 위에 컬럼 제외·행 필터가 겹쳐 셀 단위로 보이는 영역 표시 / 구조 / 「컬럼·행·셀 수준 보안」 뒤 / 중립 Y / 신규 / **C** |  |
| w6-d3 | 오픈 테이블 포맷: Iceberg, Hudi, Delta | 0 | `dea-c01-w6-iceberg-metadata-tree.svg` — 카탈로그 포인터→metadata.json→manifest list→manifest→데이터 파일 / 구조 / 「Iceberg 의 메타데이터 구조」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w6-cow-vs-mor.svg` — Copy-on-Write(쓰기 시 파일 재작성) vs Merge-on-Read(델타 파일, 읽기 시 병합) 비교 / 비교 / 「Copy-on-Write 와 Merge-on-Read」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w6-iceberg-snapshots-timetravel.svg` — 스냅샷 체인과 시간 여행·롤백·만료 / 상태 / 「행 수준 DML 과 시간 여행」 뒤 / 중립 Y / 신규 / **B** |  |
| w6-d4 | S3 스토리지 관리와 비용 최적화 | 0 | `dea-c01-w6-s3-class-ladder.svg` — 접근 빈도 따라 Standard→IA→Glacier 계열 단계, 조회 지연·최소 보관/복원 특성 / 비교 / 「S3 스토리지 클래스」 뒤 / 중립 N / 신규 / **A** / ※클래스별 최소 보관일·복원 시간은 사실 확인 필요<br>`dea-c01-w6-lifecycle-timeline.svg` — 수명주기: 객체 나이에 따른 전환·만료 타임라인(존별 정책 매핑) / 상태 / 「수명주기(Lifecycle) 정책」 뒤 / 중립 N / 신규 / **B** |  |
| w6-d5 | Week 6 종합: 데이터 레이크 복습 | 0 | `dea-c01-w6-lake-four-layers.svg` — 저장·메타·권한·쿼리 네 층 구조 / 구조 / 「네 층으로 보는 레이크」 뒤 / 중립 N / 기존 ASCII(~16~19행) 교체 / **B**<br>`dea-c01-w6-slow-query-diagnosis.svg` — 쿼리 느림·비쌈 진단 순서 흐름 / 흐름 / 「'쿼리가 느리다·비싸다'를 가르는 순서」 뒤 / 중립 N / 기존 ASCII(55~66행) 교체 / **B** |  |

### Week 7

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w7-d1 | Redshift: 분산/정렬 키와 워크로드 최적화 | 0 | `dea-c01-w7-redshift-architecture.svg` — 리더 노드·컴퓨트 노드·슬라이스 구조와 쿼리 흐름 / 구조 / 「Redshift 아키텍처 개요」 뒤 / 중립 Y / 기존 ASCII(15~20행) 교체 / **B**<br>`dea-c01-w7-dist-styles.svg` — KEY/ALL/EVEN 로 행이 슬라이스에 놓이는 모습과 조인 시 데이터 이동 여부 / 비교 / 「분산 스타일 (Distribution Style)」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w7-sortkey-block-skipping.svg` — 정렬 키가 있을 때 블록 min/max 로 읽기를 건너뛰는 모습 / 구조 / 「정렬 키 (Sort Key)」 뒤 / 중립 Y / 신규 / **B** |  |
| w7-d2 | Athena: 서버리스 쿼리와 비용 최적화 | 0 | `dea-c01-w7-athena-model.svg` — 쿼리→Catalog 스키마→S3 직접 스캔, 스캔 바이트 과금 / 흐름 / 「Athena 동작 모델」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w7-athena-scan-reduction.svg` — 스캔량 줄이는 세 층(파티션·컬럼형·압축)이 누적되는 모습 / 비교 / 「스캔량을 줄이는 세 층」 뒤 / 중립 N / 신규 / **B** |  |
| w7-d3 | DynamoDB(분석 관점) | 0 | `dea-c01-w7-ddb-hot-partition.svg` — 키 편중 시 한 파티션만 한도 도달 vs 분산 키로 균등 사용 / 상태 / 「키 설계와 핫 파티션」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w7-ddb-gsi-lsi.svg` — 기본 테이블과 GSI(다른 파티션 키)·LSI(같은 파티션 키, 다른 정렬 키) 구조 / 비교 / 「GSI 와 LSI」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w7-ddb-streams-vs-kds.svg` — DynamoDB Streams vs Kinesis Data Streams 로의 변경 캡처 경로·보존·컨슈머 비교 / 비교 / 「변경 캡처: Streams 와 Kinesis Data Streams」 뒤 / 중립 Y / 신규 / **B** / ※보존 시간 등 수치는 사실 확인 필요 |  |
| w7-d4 | RDS/Aurora & 스토어 선택 | 0 | `dea-c01-w7-aurora-storage.svg` — Aurora 라이터·리더가 공유 스토리지 볼륨(3 AZ 복제)을 쓰는 구조 / 구조 / 「RDS 와 Aurora 개요」 뒤 / 중립 Y / 기존 ASCII(~20행) 교체 / **B**<br>`dea-c01-w7-zero-etl-vs-dms.svg` — 제로 ETL(관리형 통합, 파이프 없음) vs DMS(작업·인스턴스 운영) 비교 / 비교 / 「DMS 와의 비교」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w7-workload-store-decision.svg` — 워크로드→스토어 결정 프레임(OLTP/키 조회/집계/문서) / 흐름 / 「워크로드 → 스토어 결정 프레임」 뒤 / 중립 N / 기존 ASCII(141~157행) 교체 / **B** |  |
| w7-d5 | Week 7 종합: 분석 스토어 복습 | 0 | `dea-c01-w7-skew-three-stores.svg` — 쏠림이 Redshift 분산 키·DynamoDB 핫 파티션·Kinesis 핫 샤드로 나타나는 모습 / 비교 / 「같은 문제, 다른 이름: 쏠림」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w7-commerce-dataflow.svg` — 주문·결제(Aurora)→제로 ETL→Redshift→대시보드, 이벤트→Kinesis→Firehose→S3→Athena / 흐름 / 「통합 시나리오: 커머스 서비스의 데이터 흐름」 뒤 / 중립 Y / 기존 ASCII(151~153행) 교체 / **B** |  |

### Week 8

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w8-d1 | 파이프라인 모니터링: CloudWatch | 0 | `dea-c01-w8-alarm-evaluation.svg` — M-of-N 평가 구간에서 OK/ALARM/INSUFFICIENT_DATA 상태가 바뀌는 타임라인 / 상태 / 「알람은 어떻게 평가되나」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w8-observability-flow.svg` — 서비스→지표/로그→알람→SNS/EventBridge 통보 경로 / 흐름 / 「관측성의 세 기둥과 CloudWatch」 뒤 / 중립 Y / 신규 / **B** |  |
| w8-d2 | 데이터 품질·검증 게이트 | 0 | `dea-c01-w8-dq-validation-gate.svg` — ETL→Data Quality 평가→통과 시 적재, 실패 시 격리+SNS+중단 / 흐름 / 「검증 게이트와 통보」 뒤 / 중립 Y / 기존 ASCII(~159행) 교체 / **B**<br>`dea-c01-w8-dq-two-entry-points.svg` — Data Catalog 에 저장된 데이터 점검 vs ETL 잡 안 적재 전 차단 비교 / 비교 / 「Glue Data Quality 의 두 진입점」 뒤 / 중립 N / 신규 / **B** |  |
| w8-d3 | 로깅·감사·트러블슈팅 | 0 | `dea-c01-w8-sfn-retry-catch.svg` — Task 실패→Retry(지수 백오프)→소진 시 Catch→대체 상태/알림 / 흐름 / 「재시도와 실패 복구: Step Functions 의 Retry 와 Catch」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w8-debugging-workflow.svg` — 파이프라인 디버깅 순서(로그→지표→CloudTrail→원인) / 흐름 / 「파이프라인 디버깅 워크플로우」 뒤 / 중립 N / 신규 / **B** |  |
| w8-d4 | 비용·성능 운영 | 0 | `dea-c01-w8-managed-scaling.svg` — 부하 곡선에 따라 EMR 노드 수가 늘고 줄어드는 시간축(고정 vs Managed Scaling) / 상태 / 「EMR 사이징과 Managed Scaling」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w8-cost-visibility-tools.svg` — 할당 태그→Cost Explorer/Budgets/이상 탐지의 관계 / 구조 / 「비용 가시화: 할당 태그와 세 가지 도구」 뒤 / 중립 Y / 신규 / **C** |  |
| w8-d5 | Week 8 종합: 운영 및 지원 복습 | 0 | `dea-c01-w8-ops-four-questions.svg` — 정상인가/맞는가/왜 깨졌나/얼마 쓰나 네 질문과 도구 매핑 / 구조 / 「네 질문으로 보는 운영 지도」 뒤 / 중립 N / 기존 ASCII(~18행) 교체 / **B** |  |

### Week 9

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w9-d1 | 접근 제어: IAM과 Lake Formation | 0 | `dea-c01-w9-iam-and-lf-both.svg` — IAM 허용 AND Lake Formation 권한 둘 다 필요, IAMAllowedPrincipals 가 켜진 경우의 우회 / 비교 / 「Lake Formation 은 어떻게 접근을 통제하나」 뒤 / 중립 N / 신규 / **A**<br>`dea-c01-w9-lf-tag-matching.svg` — 리소스 태그와 주체 태그가 일치하면 접근 허용(TBAC) / 구조 / 「대규모 권한 관리: LF-Tags(TBAC)」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w9-cross-account-share.svg` — 계정 A 카탈로그를 RAM/LF 로 계정 B 에 공유, 리소스 링크로 조회 / 구조 / 「교차 계정 접근」 뒤 / 중립 Y / 신규 / **B** / ※정확한 공유 메커니즘(RAM·리소스 링크) 사실 확인 필요 |  |
| w9-d2 | 암호화: KMS와 서비스별 암호화 | 0 | `dea-c01-w9-envelope-encryption.svg` — 마스터 키(KMS)가 데이터 키를 만들고 데이터 키가 데이터를 암호화, 암호화된 데이터 키를 함께 저장 / 흐름 / 「봉투 암호화는 실제로 어떻게 도는가」 뒤 / 중립 Y / 신규 / **A**<br>`dea-c01-w9-s3-bucket-key.svg` — Bucket Key 사용 시 KMS 호출이 줄어드는 비교 / 비교 / 「S3 Bucket Key 의 동작과 부작용」 뒤 / 중립 Y / 신규 / **B** |  |
| w9-d3 | 민감 데이터 보호: Macie와 마스킹 | 0 | `dea-c01-w9-macie-detect-respond.svg` — Macie 탐지→EventBridge→Lambda/SNS 대응 흐름 / 흐름 / 「탐지에서 대응까지 자동으로 잇기」 뒤 / 중립 Y / 신규 / **B**<br>`dea-c01-w9-masking-locations.svg` — 원천·ETL·쿼리 시점 어디서 가릴 것인가 비교 / 비교 / 「어디에서 가릴 것인가: 구현 위치」 뒤 / 중립 N / 신규 / **B**<br>`dea-c01-w9-gdpr-erasure-copies.svg` — 삭제 요청이 원본·파생 테이블·스냅샷/백업까지 퍼지는 범위 / 구조 / 「GDPR 삭제는 DELETE 한 줄로 끝나지 않는다」 뒤 / 중립 N / 신규 / **A** |  |
| w9-d4 | 데이터 거버넌스 | 0 | `dea-c01-w9-data-sharing-compare.svg` — 데이터 공유 네 가지 방식의 경로 비교 / 비교 / 「데이터 공유 네 가지」 뒤 / 중립 N / 신규 / **B** / ※네 가지 항목명과 동작은 본문 확인 후 작성, 사실 확인 필요<br>`dea-c01-w9-audit-trail.svg` — API 호출→CloudTrail→S3→Athena 조회, 데이터 접근 감사 경로 / 흐름 / 「감사: 누가 언제 무엇을」 뒤 / 중립 Y / 신규 / **C** |  |
| w9-d5 | Week 9 종합: 보안·거버넌스 복습 | 0 | `dea-c01-w9-request-gates.svg` — Athena 쿼리가 전송·IAM·LF·KMS·S3 관문을 순서대로 통과 / 흐름 / 「요청 한 건이 지나는 관문」 뒤 / 중립 N / 기존 ASCII(~14~28행) 교체 / **A** |  |

### Week 10

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일명 / 내용 / 유형 / 삽입 위치(해당 절 뒤) / 언어중립 / 교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| w10-d1 | 도메인 1·2 통합 복습 | 0 | `dea-c01-w10-domain12-one-flow.svg` — 도메인 1·2 를 수집→변환→스토어→카탈로그 한 줄기로 묶음 / 흐름 / 「두 도메인을 한 줄기로 묶어 보기」 뒤 / 중립 N / 신규 / **B**<br>`dea-c01-w10-redshift-in-out.svg` — Redshift 로 들어오고(COPY/Zero-ETL 등) 나가는(UNLOAD/Spectrum) 경로 / 흐름 / 「Redshift 로 들어오고 나가는 길」 뒤 / 중립 Y / 신규 / **B** |  |
| w10-d2 | 도메인 3·4 통합 복습 | 0 | - | 세 관문(IAM·LF·전송) 흐름은 9-5 의 w9-request-gates 를 재사용하면 되고, 나머지는 표·체크리스트 |
| w10-d3 | 전체 모의고사 페이스 | 0 | `dea-c01-w10-exam-time-budget.svg` — 65문항 130분 시간 배분 타임라인 / 상태 / 「65문항 130분을 숫자로 쪼개기」 뒤 / 중립 N / 신규 / **C** |  |
| w10-d4 | 함정과 키워드 번역표 | 0 | - | 번역표·함정·숫자 묶음 자체가 본체(표). 그림이 오히려 표의 검색성을 해침 |
| w10-d5 | D-Day 마무리 | 0 | `dea-c01-w10-scenario-4step.svg` — 시나리오 문제 분해 4단계 흐름 / 흐름 / 「시나리오 문제 분해 4단계」 뒤 / 중립 N / 신규 / **B** |  |

---

# 자격증: mla-c01

### MLA-C01 그림 후보 조사 (읽기 전용)

- 일차 50 / 기존 그림 6 / 제안 합계 53 / A 26 · B 23 · C 4 / 언어중립(Y) 51 (96%) · 한·영 쌍 필요(N) 2
- 영어판: `content/en/mla-c01/` 에 week1~8 존재, 9~10 은 meta 기준 미확인. Y 그림은 한 파일 공유, N 은 `public/diagrams/en/` 쌍 필요.
- 기존 그림 6개(제안 제외): s3-data-lake-zones(w2d1), redshift-spectrum(w2d3), feature-store-online-offline(w3d3), overfit-underfit(w5d4), mme-dynamic-load(w6d3), model-quality-monitor(w8d1). 모두 `/diagrams/` 에 있고 `mla-` 접두어가 아님.
- 거의 모든 일차에 ASCII 도식이 이미 있다. "ASCII 교체=O" 인 항목은 그 ASCII 가 같은 정보를 담고 있어 SVG 로 대체/보강하는 안이다(ASCII 는 삭제하지 않음, 규칙상). 다른 자격증의 일반 그림(예: VPC, IAM)과 중복 가능성이 있어 착수 전 `public/diagrams/` 이름 재확인 필요.
- 필드 표기: `파일 | 무엇을 | 유형 | 삽입 위치(## 헤딩 뒤) | 언어중립 | ASCII교체 | 우선순위`
- 사실 확인 필요 항목은 모두 없음(그림은 구조·흐름만, 숫자·한도 미포함). 단 w7 승인 상태명, w6 블루/그린 전환 단계는 작성 시 AWS 문서 대조.

### Week 1
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w1-d1 | ML 수명주기·4개 도메인 | 0 | mla-c01-w1-ml-lifecycle.svg: 데이터→특성→학습→평가→배포→모니터링→재학습 루프 \| 흐름 \| ML 수명주기: 노트북에서 프로덕션까지 \| N \| O \| A<br>mla-c01-w1-model-drift.svg: 시간에 따라 성능이 떨어지고 재학습으로 복구되는 곡선 \| 상태 \| 모니터링: 모델은 출시 순간부터 늙는다 \| Y \| X \| B | |
| w1-d2 | 학습 방식·분류/회귀·평가 지표 | 0 | mla-c01-w1-confusion-matrix.svg: 2x2 TP/FP/FN/TN 과 정밀도·재현율 수식 위치 \| 구조 \| 분류 평가의 출발점: 혼동 행렬 \| Y \| O \| A<br>mla-c01-w1-roc-auc.svg: 임계값 이동에 따른 ROC 곡선과 AUC 면적 \| 비교/상태 \| F1과 AUC: 하나의 숫자로 요약하기 \| Y \| X \| B | |
| w1-d3 | AWS ML 3층 스택 | 0 | mla-c01-w1-aws-ml-stack.svg: AI 서비스 / SageMaker / ML 인프라 3층과 대표 서비스명 \| 구조 \| AWS ML 스택의 3층 구조 \| Y \| O \| A | |
| w1-d4 | SageMaker 학습·추론 | 0 | mla-c01-w1-train-to-endpoint.svg: S3 데이터→학습 컨테이너→model.tar.gz→엔드포인트 \| 흐름 \| 학습(Training): 일시적 컨테이너에서 일어난다 \| Y \| X \| A<br>mla-c01-w1-sagemaker-domain.svg: 도메인-사용자 프로필-스페이스-실행 역할 \| 구조 \| 도메인과 사용자 프로필 \| Y \| X \| C | |
| w1-d5 | Week1 복습 | 0 | | 복습일. d1~d4 그림으로 충분, ASCII 수명주기 이미 있음 |

### Week 2
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w2-d1 | S3·Kinesis·배치 수집 | 1 | mla-c01-w2-kinesis-ingest.svg: 프로듀서→Data Streams→(컨슈머 / Firehose→S3) 수집 경로 비교 \| 흐름/비교 \| Kinesis: 실시간 스트리밍 수집 \| Y \| X \| A | |
| w2-d2 | Glue 카탈로그·크롤러·ETL | 0 | mla-c01-w2-glue-catalog-flow.svg: S3→Crawler→Data Catalog→ETL Job→Curated S3, Athena 가 카탈로그 참조 \| 흐름 \| 전체 그림: 수집 → 카탈로그 → 변환 \| Y \| O \| B | |
| w2-d3 | Athena·Redshift·EDA | 1 | | 기존 Spectrum 그림이 핵심 구조를 전달, 도구 선택은 표로 충분 |
| w2-d4 | 파티셔닝·포맷·입력 모드 | 0 | mla-c01-w2-partition-pruning.svg: 파티션 경로(year=/month=)에서 필요한 폴더만 읽는 대비 \| 비교 \| 파티셔닝: 안 읽을 데이터를 건드리지 않기 \| Y \| X \| A<br>mla-c01-w2-row-vs-columnar.svg: 행 기반 vs 열 기반이 읽는 범위 \| 비교 \| 파일 포맷: 행 기반 vs 열 기반 \| Y \| X \| B<br>mla-c01-w2-input-modes.svg: File / Pipe / FSx 입력 모드 데이터 경로 \| 비교 \| 입력 모드 선택 흐름 \| Y \| O \| B | |
| w2-d5 | Week2 복습 | 0 | mla-c01-w2-pipeline-overview.svg: Kinesis/S3→Glue→Parquet→Athena 전체 파이프라인 \| 흐름 \| 전체 데이터 파이프라인 한눈에 \| Y \| O \| C | |

### Week 3
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w3-d1 | 특성공학 변환 | 0 | mla-c01-w3-leakage-fit-order.svg: 분할 후 train 에만 fit, 같은 변환기를 val/test 에 transform (잘못된 순서와 대비) \| 흐름/비교 \| 변환 순서와 누수 방지 \| Y \| X \| A<br>mla-c01-w3-scaling-effect.svg: 표준화 vs 정규화 전후 분포 \| 비교 \| 왜 스케일링이 필요한가 \| Y \| X \| C | |
| w3-d2 | Data Wrangler | 0 | mla-c01-w3-wrangler-export.svg: .flow 설계(샘플)→Processing Job/Pipelines/Feature Store/노트북 export \| 흐름 \| 내보내기(Export) \| Y \| O \| B | |
| w3-d3 | Feature Store | 1 | mla-c01-w3-training-serving-skew.svg: 학습·서빙이 서로 다른 코드로 특성 계산 vs 같은 스토어 공유 \| 비교 \| 일관성: training/serving skew 방지 \| Y \| X \| B<br>mla-c01-w3-point-in-time.svg: 이벤트 시각 기준으로 과거 시점 특성만 조인 \| 상태/시간 \| 시점 정합성이 무너지는 순간 \| Y \| X \| B | |
| w3-d4 | Clarify·불균형·분할 | 0 | mla-c01-w3-clarify-bias-stages.svg: 학습 전(데이터)/학습 후(모델)/운영 중 편향 측정 지점 \| 구조 \| 편향은 어느 단계에서 다루나 \| Y \| X \| B | |
| w3-d5 | Week3 복습 | 0 | | 복습일. d1~d4 그림과 기존 ASCII 파이프라인으로 충분 |

### Week 4
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w4-d1 | Training Job·Estimator·Spot | 0 | mla-c01-w4-training-job-flow.svg: 컨테이너 기동→데이터 다운로드→학습→모델 업로드→종료 \| 흐름 \| Training Job의 동작 흐름 \| Y \| O \| B<br>mla-c01-w4-spot-checkpoint.svg: Spot 중단 후 체크포인트 S3 에서 재개하는 타임라인 \| 상태/시간 \| Managed Spot Training \| Y \| X \| B | |
| w4-d2 | 빌트인 알고리즘 | 0 | | 알고리즘→문제유형 매핑·입력 포맷은 표로 충분 |
| w4-d3 | 하이퍼파라미터 튜닝 | 0 | mla-c01-w4-hpo-search-strategies.svg: Grid/Random/Bayesian 탐색 점 분포 비교 \| 비교 \| 탐색 전략 \| Y \| X(상단 ASCII 흐름은 별개) \| A<br>mla-c01-w4-early-stopping.svg: 손실이 나쁜 trial 을 중간에 중단하는 곡선 \| 상태/시간 \| 조기 종료 \| Y \| X \| B | |
| w4-d4 | JumpStart·전이학습·비용 | 0 | mla-c01-w4-transfer-learning.svg: 사전학습 층 고정 + 새 출력층만 미세조정 \| 구조 \| 전이학습(Transfer Learning) \| Y \| X \| B | |
| w4-d5 | Week4 복습 | 0 | | 복습일. 기존 ASCII 한 장 요약 존재 |

### Week 5
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w5-d1 | 커스텀 학습·스크립트 모드·BYOC | 0 | mla-c01-w5-customization-levels.svg: 빌트인 / 스크립트 모드 / BYOC 에서 사용자가 책임지는 범위 \| 비교 \| 세 가지 커스터마이징 수준 \| Y \| X \| A<br>mla-c01-w5-container-paths.svg: /opt/ml/input/data·model 경로와 S3 의 입출력 대응 \| 구조 \| 스크립트 모드 \| Y \| X \| A | |
| w5-d2 | 분산 학습 | 0 | mla-c01-w5-data-vs-model-parallel.svg: 데이터 병렬(모델 복제, 데이터 분할) vs 모델 병렬(모델 분할) \| 비교 \| 데이터 병렬 vs 모델 병렬 \| Y \| X \| A | |
| w5-d3 | Debugger·Profiler | 0 | mla-c01-w5-debugger-rule-stop.svg: 텐서/지표 수집→규칙 평가→위반 시 학습 중단·알림 \| 흐름 \| 비용을 자동으로 막는 고리 \| Y \| X \| B | |
| w5-d4 | 모델 평가 | 1 | mla-c01-w5-kfold.svg: k-fold 교차검증 회전 구조 \| 구조 \| 교차검증 \| Y \| X \| A<br>mla-c01-w5-timeseries-cv.svg: 시계열은 과거로만 학습하는 expanding window \| 비교 \| 교차검증 \| Y \| X \| C | |
| w5-d5 | Week5 복습 | 0 | | 복습일 |

### Week 6
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w6-d1 | 4가지 추론 옵션 | 0 | mla-c01-w6-inference-decision-tree.svg: 지연/페이로드/상시성 질문으로 실시간·서버리스·비동기·배치 선택 \| 흐름(결정트리) \| 선택 기준 결정 트리 \| N(한국어 질문 문구 필요) \| O \| A | |
| w6-d2 | 엔드포인트·Blue/Green·A/B·오토스케일링 | 0 | mla-c01-w6-model-config-endpoint.svg: Model→EndpointConfig→Endpoint 3계층 \| 구조 \| 3계층 구조 \| Y \| X \| A<br>mla-c01-w6-blue-green-update.svg: 새 설정 기동 후 트래픽 전환, 이전 인스턴스 폐기 (Updating→InService) \| 상태/시간 \| 무중단 배포 — Blue/Green 전환 흐름 \| Y \| X \| A(전환 단계는 문서 대조)<br>mla-c01-w6-production-variants.svg: 한 엔드포인트의 변형 가중치 분배 \| 구조 \| ProductionVariant와 A/B 테스트 \| Y \| X \| B | |
| w6-d3 | MME·MCE·추론 파이프라인 | 1 | mla-c01-w6-hosting-patterns.svg: MME / MCE / 직렬 추론 파이프라인 / 다중 변형 네 패턴 비교 \| 비교 \| 네 가지 패턴 한눈에 구분하기 \| Y \| X \| A<br>mla-c01-w6-inference-pipeline.svg: 전처리→추론→후처리 컨테이너 직렬 \| 흐름 \| 추론 파이프라인 \| Y \| O \| B | |
| w6-d4 | 배치 변환·서버리스 | 0 | mla-c01-w6-serverless-coldstart.svg: 유휴→콜드 스타트→웜 응답 타임라인 \| 상태/시간 \| 서버리스 추론 — 동시성과 콜드 스타트 \| Y \| X \| B | |
| w6-d5 | Week6 복습 | 0 | | 복습일. 기존 ASCII 전체 지도 존재 |

### Week 7
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w7-d1 | SageMaker Pipelines | 0 | mla-c01-w7-pipeline-dag.svg: Processing→Training→Evaluation→Condition→RegisterModel DAG 와 실패 분기 \| 흐름 \| 전형적인 파이프라인 DAG \| Y \| O \| A | |
| w7-d2 | Model Registry | 0 | mla-c01-w7-approval-states.svg: PendingManualApproval→Approved/Rejected 상태 전이 \| 상태 \| 승인 상태(Approval Status) 워크플로 \| Y \| O \| A(상태명 문서 대조)<br>mla-c01-w7-model-package-group.svg: 패키지 그룹 안의 버전 1..n 과 메트릭 \| 구조 \| 모델 패키지 그룹 만들기 \| Y \| X \| B | |
| w7-d3 | CI/CD for ML | 0 | mla-c01-w7-mlops-cicd.svg: 코드 커밋→Build 파이프라인→Registry 승인→EventBridge→Deploy(스테이징→승인→프로덕션) \| 흐름 \| 전체 CI/CD 사슬 한눈에 \| Y \| O \| A | |
| w7-d4 | IaC·오케스트레이션 | 0 | mla-c01-w7-orchestration-tools.svg: Pipelines / Step Functions / MWAA / EventBridge 역할 위치 \| 비교 \| 다섯 도구 한눈에 정리 \| Y \| X(표 보강) \| B | |
| w7-d5 | Week7 복습 | 0 | | 복습일. 기존 ASCII 사슬 추적 존재, d1~d3 그림으로 충분 |

### Week 8
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w8-d1 | Model Monitor | 1 | mla-c01-w8-monitoring-pipeline.svg: 엔드포인트→Data Capture(S3)→베이스라인과 비교→위반 리포트·CloudWatch \| 흐름 \| 모니터링 파이프라인 한 장 \| Y \| O \| A | |
| w8-d2 | Clarify 모니터 | 0 | mla-c01-w8-clarify-three-points.svg: Clarify 가 붙는 세 지점(학습 전·후·운영) \| 구조 \| Clarify가 붙는 세 지점 \| Y \| O \| B | |
| w8-d3 | CloudWatch·X-Ray | 0 | mla-c01-w8-latency-breakdown.svg: 요청이 호출→Overhead→Model 지연으로 분해되는 경로 \| 구조/흐름 \| 요청 한 건이 지나가는 길 \| Y \| O \| A | |
| w8-d4 | 재학습·재배포 | 0 | mla-c01-w8-retrain-loop.svg: 모니터→트리거→재학습→평가→등록→배포 닫힌 루프 \| 흐름 \| 유지보수의 닫힌 루프 \| Y \| O \| A<br>mla-c01-w8-ab-vs-shadow.svg: A/B(트래픽 분할, 응답 사용) vs 섀도(복제 요청, 응답 폐기) \| 비교 \| 안전한 재배포 2 — 섀도 테스트 \| Y \| X \| A | |
| w8-d5 | Week8 복습 | 0 | | 복습일. 기존 ASCII 한 장 요약 존재 |

### Week 9
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w9-d1 | IAM·실행 역할·PassRole | 0 | mla-c01-w9-iam-role-trust.svg: 사용자 --PassRole--> SageMaker --AssumeRole--> 실행 역할 --> S3·KMS (신뢰 정책 vs 권한 정책 위치) \| 구조/흐름 \| 권한이 흐르는 두 경로 \| Y \| O \| A | |
| w9-d2 | VPC·네트워크 격리 | 0 | mla-c01-w9-vpc-mode-traffic.svg: 학습 컨테이너 ENI→프라이빗 서브넷→VPC 엔드포인트(S3/ECR/CloudWatch) vs NAT, 인터넷 차단 \| 구조 \| 트래픽은 실제로 어디로 흐르나 \| Y \| O \| A<br>mla-c01-w9-isolation-levels.svg: 기본 / VPC 모드 / VPC+NetworkIsolation 3단계 비교 \| 비교 \| 격리의 3단계 \| Y \| X \| B | |
| w9-d3 | 암호화·KMS·Secrets | 0 | mla-c01-w9-kms-two-doors.svg: 키 사용에 IAM 정책 AND 키 정책 모두 필요 \| 구조 \| 두 개의 문 — IAM 정책과 키 정책 \| Y \| X \| A<br>mla-c01-w9-encryption-points.svg: S3·학습 볼륨·산출물·엔드포인트 구간별 저장/전송 암호화 위치 \| 구조 \| 암호화 대상별 설정 위치 \| Y \| X \| B | |
| w9-d4 | 비용 최적화 | 0 | | 수치·옵션 나열 중심(표). Spot 구조는 w4-d1 그림이 담당 |
| w9-d5 | Week9 복습 | 0 | mla-c01-w9-secure-fraud-architecture.svg: 통합 시나리오(역할+VPC 엔드포인트+KMS+Secrets) 구성도 \| 구조 \| 통합 시나리오 — 민감 금융 데이터 사기탐지 \| Y \| X \| B | |

### Week 10
| 일차 | 제목 | 기존 | 제안 | 0개인 이유 |
|---|---|---|---|---|
| w10-d1 | 도메인 1·2 총정리 | 0 | | 종합 복습, 표·체크리스트 중심. 앞 주 그림 재사용 |
| w10-d2 | 도메인 3·4 총정리 | 0 | | 종합 복습. 기존 ASCII 지도·앞 주 그림 재사용 |
| w10-d3 | 모의고사·결정 트리 | 0 | | 시험 전략·표. 결정 트리는 ASCII 로 충분 (w6-d1 트리와 중복 방지) |
| w10-d4 | 번역표·함정 유형 | 0 | | 키워드 표·함정 설명 중심, 도식 이득 낮음 |
| w10-d5 | 시험 당일 전략 | 0 | | 시간표·체크리스트, 그림 불필요 |

---

# 자격증: mls-c01

### MLS-C01 그림 후보 조사 (읽기 전용, 2026-12-04)

- 일차 60 / 기존 그림 4개(w1-d2 fsx-lustre-training, w7-d1 backpropagation, w7-d2 cnn-structure, w11-d3 kms-double-gate) / 제안 합계 79개
- 우선순위: A 37 / B 37 / C 5
- 언어 중립(Y, 한·영 SVG 1벌 공유) 65개 (82%), 비중립(N, 한·영 2벌) 14개
- 0개 일차 12 (복습·종합일 위주). 영어판은 content/en/mls-c01 에 존재(week1~12 × 5일) → N 14개만 2벌.
- 한계: 헤딩과 ASCII 도식 유무(줄 패턴)로 판단했고 본문을 전수 읽지는 않았다. "ASCII교체"는 추정이며 "사실 확인 필요"는 그리기 전 공식 문서 대조 대상.
- 중복 방지: 입력 모드/병렬(w2-d4), SMOTE·리샘플링(w4-d4), 누수(w5-d3), 파이프라인 DAG(w2-d2), 학습 곡선(w8-d3), 혼동행렬(w9-d1)은 한 곳에만 배치.

표기: 각 그림 끝 `{우선순위,언어중립Y/N}`. 삽입 위치는 해당 일차 파일의 `##` 제목 뒤. "ASCII교체" = 기존 ASCII 도식을 SVG로 대체 검토(ASCII는 제목·패턴 기준 추정, 본문 전수 확인 아님).

### 1주차 (ML 개요·데이터 엔지니어링 1)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w1-d1 | ML 수명주기 | 0 | `mls-w1-ml-lifecycle-loop.svg` 문제정의→데이터→학습→평가→배포→모니터링 순환·되돌아가는 화살표 (흐름; 「수명주기는 선형이 아니라 순환이다」; ASCII교체) {A,N} | |
| w1-d2 | ML용 데이터 저장소 | 1 (fsx-lustre-training) | `mls-w1-training-storage-paths.svg` S3 직접/EFS/FSx for Lustre(S3 연결)에서 학습 인스턴스로 가는 경로 비교 (비교; 「저장소 선택 결정 트리」; 기존 fsx 그림과 겹치지 않게 3경로 병렬 구도) {B,Y} | |
| w1-d3 | 데이터 수집 Kinesis·Glue | 0 | `mls-w1-ingest-streaming-vs-batch.svg` Producer→KDS→Firehose→S3→Glue Catalog 스트리밍 경로 vs DMS/DataSync/업로드 배치 경로 (흐름·비교; 「배치 수집 경로…」) {A,Y}<br>`mls-w1-kds-shard-partitionkey.svg` PartitionKey→샤드 분배·핫샤드 (구조; 「Kinesis 4종 구분」) {C,Y} | |
| w1-d4 | 데이터 레이블링 | 0 | `mls-w1-groundtruth-active-learning.svg` 사람 레이블→모델 학습→확신 높음=자동 레이블/모호=사람 재투입 루프 (흐름; 「액티브 러닝…」) {A,N}<br>`mls-w1-label-consensus.svg` 객체 1개를 3명이 레이블→통합→최종 (흐름; 「레이블 품질 확보」) {C,N} | |
| w1-d5 | 1주차 종합 복습 | 0 | `mls-w1-data-engineering-map.svg` 수집(Kinesis/DMS)→저장(S3)→변환(Glue)→레이블(Ground Truth) 서비스 지도 (구조; 「데이터 엔지니어링 파이프라인 한눈에 보기」; ASCII교체) {B,Y} | |

### 2주차 (데이터 엔지니어링 2)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w2-d1 | ETL: Glue·Spark·EMR | 0 | `mls-w2-glue-etl-flow.svg` Catalog/S3 원시→Extract→Transform→Load→S3 Parquet→SageMaker (흐름; 「AWS Glue…」) {B,Y}<br>`mls-w2-spark-driver-executor.svg` Driver/Executor/파티션 분배 (구조; 「Spark 실행 모델 최소 지식」) {B,Y} | |
| w2-d2 | 파이프라인 자동화 | 0 | `mls-w2-sm-pipeline-dag.svg` Processing→Training→Evaluation→Condition→RegisterModel 분기 DAG (흐름; 「SageMaker Pipelines…」; ASCII교체 가능) {A,Y} | |
| w2-d3 | 증강·합성·불균형 | 0 | `mls-w2-imbalance-three-layers.svg` 데이터 층/알고리즘 층/평가 층 3단 대응 (구조; 「불균형 데이터 다루기」) {B,N} | SMOTE·리샘플링 그림은 w4-d4에 둠(중복 방지) |
| w2-d4 | 저장·접근 최적화 | 0 | `mls-w2-input-modes.svg` File(복사 후 학습)/Pipe(스트림)/FastFile(필요 시 읽기) 시간축 비교 (비교; 「SageMaker 입력 모드」) {A,Y}<br>`mls-w2-data-vs-model-parallel.svg` 데이터 병렬(배치 쪼갬) vs 모델 병렬(층 쪼갬) (비교; 「데이터 병렬 vs 모델 병렬」) {A,Y} | |
| w2-d5 | 2주차 종합 복습 | 0 | | 요약 복습 — d1·d2·d4 그림 재사용, "흐름 한눈에 보기"는 ASCII로 충분 |

### 3주차 (탐색적 데이터 분석·특성 공학 1)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w3-d1 | 결측·이상치 정제 | 0 | `mls-w3-outlier-iqr-boxplot.svg` Q1·Q3·IQR·1.5×IQR 울타리·이상치 점 (구조; 「이상치 탐지와 처리」) {A,Y} | 결측치 메커니즘·결정 트리는 표/텍스트로 충분 |
| w3-d2 | 스케일링·인코딩 | 0 | `mls-w3-scaling-before-after.svg` 원본/Min-Max/표준화 분포 위치 변화 (비교; 「스케일링: 정규화 vs 표준화」) {B,Y}<br>`mls-w3-encoding-onehot-label-target.svg` 같은 범주열의 One-Hot/Label/Target 인코딩 결과 (비교; 「인코딩: 범주형을 숫자로」) {B,Y} | |
| w3-d3 | 시간·텍스트 피처 | 0 | `mls-w3-timeseries-lag-window.svg` 시점 t 예측에 lag·이동평균 윈도우가 과거만 보는 구조 (구조; 「시계열 특유의 피처」) {B,Y}<br>`mls-w3-text-pipeline.svg` 토큰화→BoW/TF-IDF→임베딩 흐름 (흐름; 「텍스트 처리 파이프라인 예」) {C,Y} | |
| w3-d4 | 전처리 도구 | 0 | `mls-w3-prep-tools-relation.svg` Data Wrangler / Processing Job / Feature Store 관계와 산출물 흐름 (구조; 「세 도구의 관계」) {A,Y}<br>`mls-w3-feature-store-online-offline.svg` 피처 그룹→Online(저지연)/Offline(S3) 스토어 (구조; 「SageMaker Feature Store」; 사실 확인 필요) {A,Y} | |
| w3-d5 | 3주차 종합 복습 | 0 | | 복습 요약. 누수 경로 그림은 w5-d3에 배치해 중복 방지 |

### 4주차 (탐색적 데이터 분석·특성 공학 2)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w4-d1 | 차원 축소 PCA·t-SNE | 0 | `mls-w4-pca-projection.svg` 2D 점군에서 PC1·PC2 축과 1D 투영 (구조; 「PCA: 주성분 분석」) {A,Y}<br>`mls-w4-pca-scree-plot.svg` 설명 분산 누적 곡선에서 k 고르기 (구조; 「주성분 개수 k 고르는 법」) {B,Y} | |
| w4-d2 | 특성 선택 | 0 | `mls-w4-selection-filter-wrapper-embedded.svg` 필터/래퍼(RFE)/임베디드(L1) 위치·반복 구조 비교 (비교; 「세 가지 접근」) {B,N} | |
| w4-d3 | 시각화·QuickSight | 0 | `mls-w4-distribution-charts.svg` 히스토그램/박스플롯/바이올린이 같은 데이터를 보여주는 방식 (비교; 「분포 차트 세 종류, 언제 무엇을」) {B,Y} | 차트 선택·AWS 도구 비교는 표로 충분 |
| w4-d4 | 불균형 대응 | 0 | `mls-w4-resampling-over-under-smote.svg` 오버샘플링(복제)/SMOTE(보간)/언더샘플링 개념 (비교; 「데이터 수준 대응: 리샘플링」) {A,Y} | |
| w4-d5 | 4주차 종합 복습 | 0 | `mls-w4-eda-workflow-order.svg` 정제→분할→스케일/인코딩→선택/축소→불균형 순서와 이유 (흐름; 「통합 워크플로」; ASCII교체) {B,N} | |

### 5주차 (통계·검증)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w5-d1 | 통계 기초·분포 | 0 | `mls-w5-skew-mean-median-mode.svg` 오른쪽/왼쪽 치우침에서 평균·중앙값·최빈값 위치 (구조; 「중심경향」) {A,Y}<br>`mls-w5-log-transform-effect.svg` 로그 변환 전후 분포 (비교; 「변환이 분포에 미치는 영향」) {B,Y} | |
| w5-d2 | 상관·다중공선성 | 0 | `mls-w5-correlation-scatter-patterns.svg` r=+1/0/-1·비선형(Pearson 낮고 Spearman 높음) 산점도 (비교; 「상관계수」) {B,Y} | 다중공선성 진단은 표로 충분 |
| w5-d3 | 데이터 누수 | 0 | `mls-w5-leakage-fit-before-split.svg` 전체로 fit 후 분할(누수) vs 분할 후 train만 fit (비교; 「train-test 오염」) {A,N}<br>`mls-w5-timeseries-leakage.svg` 시간축에서 미래 데이터가 학습에 섞이는 경우 (상태/시간; 「시계열 누수」) {B,N} | |
| w5-d4 | 검증 전략 | 0 | `mls-w5-kfold-rotation.svg` k=5 fold 회전·최종 test 별도 분리 (구조; 「k-fold 교차검증」) {A,Y}<br>`mls-w5-timeseries-split.svg` expanding window TimeSeriesSplit (구조; 「시계열 분할」) {A,Y} | |
| w5-d5 | 5주차 종합 복습 | 0 | | 복습. 비교 표 중심이며 d3·d4 그림으로 갈음 |

### 6주차 (모델링: SageMaker 빌트인)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w6-d1 | 문제 유형→알고리즘 | 0 | `mls-w6-algorithm-selection-tree.svg` 문제 유형(분류/회귀/군집/추천/이상탐지)→빌트인 결정 트리 (흐름; 「알고리즘 선택 결정 트리」; ASCII교체) {A,N} | |
| w6-d2 | XGBoost·Linear Learner·K-Means·KNN | 0 | `mls-w6-xgboost-boosting.svg` 이전 트리 잔차를 다음 트리가 보정하는 순차 구조 (흐름; 「XGBoost」) {B,Y}<br>`mls-w6-kmeans-iterations.svg` 중심 배정↔갱신 반복 (상태; 「K-Means」) {B,Y} | |
| w6-d3 | 텍스트·이미지·시계열·추천 | 0 | `mls-w6-data-shape-to-builtin.svg` 데이터 형태(텍스트/이미지/시계열/희소행렬)→BlazingText/ImageClassification/DeepAR/FM (구조; 「데이터 형태가 알고리즘을 정한다」) {B,Y} | DeepAR 상세 그림은 효용 낮아 제외 |
| w6-d4 | 비지도 빌트인 | 0 | `mls-w6-rcf-anomaly-score.svg` 랜덤 컷 트리에서 이상점이 얕은 깊이에서 고립됨 (구조; 「Random Cut Forest」) {B,Y}<br>`mls-w6-realtime-vs-batch-anomaly.svg` 스트림(Kinesis→엔드포인트) vs 배치(S3→Batch Transform) 경로 (비교; 「실시간 vs 배치 이상 탐지 경로」; 사실 확인 필요) {C,Y} | |
| w6-d5 | 6주차 종합 복습 | 0 | | 복습. d1 결정 트리 그림과 중복 |

### 7주차 (딥러닝)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w7-d1 | 신경망 기초 | 1 (backpropagation) | `mls-w7-activation-functions.svg` Sigmoid/Tanh/ReLU 곡선 비교 (비교; 「활성화 함수」) {A,Y}<br>`mls-w7-mlp-forward-pass.svg` 입력→은닉→출력 순전파 구조 (구조; 「은닉층과 다층 퍼셉트론」) {A,Y} | |
| w7-d2 | CNN | 1 (cnn-structure) | `mls-w7-conv-filter-pooling.svg` 필터 슬라이딩→특징맵→풀링 (구조; 「합성곱 층」; cnn-structure와 겹치지 않게 연산 단위만) {B,Y}<br>`mls-w7-classify-detect-segment.svg` 분류/탐지/세그멘테이션 출력 형태 비교 (비교; 「이미지 분류 vs 객체 탐지 vs 세그멘테이션」) {B,Y} | |
| w7-d3 | RNN·LSTM·Transformer | 0 | `mls-w7-rnn-unrolled-lstm-gates.svg` RNN 시간 펼침과 LSTM 게이트(입력/망각/출력) (구조; 「LSTM과 GRU」) {A,Y}<br>`mls-w7-seq2seq-attention.svg` 인코더-디코더와 어텐션 가중치 (구조; 「어텐션」) {B,Y} | |
| w7-d4 | 학습 기법·전이학습 | 0 | `mls-w7-learning-rate-loss-curves.svg` 학습률 너무 큼/적정/너무 작음 손실 곡선 (상태; 「학습률」) {B,Y}<br>`mls-w7-transfer-learning-quadrants.svg` 데이터 양×도메인 유사도 4분면 (비교; 「전이학습」) {B,N} | 과적합 학습 곡선은 w8-d3에 배치(중복 방지) |
| w7-d5 | 7주차 종합 복습 | 0 | | 복습 표 중심, d1~d4 그림으로 갈음 |

### 8주차 (학습·튜닝·일반화)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w8-d1 | Training Job·Spot·분산 | 0 | `mls-w8-spot-interrupt-resume.svg` Spot 중단→체크포인트(S3)→재개 시간선 (상태; 「Spot 중단 → 재개 흐름」) {A,Y}<br>`mls-w8-training-container-paths.svg` S3→/opt/ml/input→학습 코드→/opt/ml/model→S3 (구조; 「학습 컨테이너 표준 경로」; 사실 확인 필요) {A,Y} | 데이터/모델 병렬은 w2-d4에 있음 |
| w8-d2 | 하이퍼파라미터 튜닝 | 0 | `mls-w8-tuning-job-structure.svg` 튜닝 잡→여러 Training Job 병렬→목표 지표 수집→다음 후보 (구조; 「튜닝 잡의 실행 구조」) {B,Y}<br>`mls-w8-search-strategies.svg` Grid/Random/Bayesian 탐색 점 분포 (비교; 「탐색 전략 4가지」) {B,Y} | |
| w8-d3 | 일반화·정규화 | 0 | `mls-w8-bias-variance-learning-curves.svg` 과소/적정/과적합 학습 곡선(train·val 간극) (상태; 「학습 곡선 읽기」) {A,Y}<br>`mls-w8-l1-vs-l2-geometry.svg` L1 마름모 vs L2 원 제약영역(L1 희소) (비교; 「정규화 1」) {B,Y} | |
| w8-d4 | 학습 최적화·Debugger | 0 | `mls-w8-vanishing-gradient.svg` 층이 깊어질수록 그래디언트 크기 감소/폭발 (구조; 「그래디언트 문제」) {B,Y} | 도구 비교는 표로 충분 |
| w8-d5 | 8주차 종합 복습 | 0 | | 복습. 통합 의사결정 트리는 텍스트로 충분 |

### 9주차 (모델 평가)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w9-d1 | 혼동행렬·분류 지표 | 0 | `mls-w9-confusion-matrix-metrics.svg` 2×2 행렬에서 Precision(열)/Recall(행)/Accuracy 영역 하이라이트 (구조; 「혼동행렬」, w1-d1 지표 설명 겸용) {A,Y} | |
| w9-d2 | ROC·PR·임계값 | 0 | `mls-w9-threshold-score-distributions.svg` 양·음성 점수 분포와 임계값 이동 시 FP/FN 변화 (구조·상태; 「임계값이 바꾸는 것」) {A,Y}<br>`mls-w9-roc-vs-pr-curves.svg` ROC/PR 곡선(불균형 시 차이) (비교; 「PR 곡선」) {A,Y} | |
| w9-d3 | 회귀 지표 | 0 | `mls-w9-residual-plot-patterns.svg` 정상/이분산/곡선 패턴 잔차 플롯 (비교; 「잔차 분석」) {A,Y}<br>`mls-w9-mae-vs-rmse-outlier.svg` 이상치 하나가 MAE·RMSE에 미치는 영향 (비교; 「MAE와 RMSE」) {C,Y} | |
| w9-d4 | Debugger·Clarify | 0 | `mls-w9-debugger-clarify-stages.svg` 학습 전(Clarify pre)/학습 중(Debugger)/학습 후(Clarify post·SHAP) 위치 (흐름; 「진단 파이프라인」; ASCII교체) {A,Y} | |
| w9-d5 | 9주차 종합 복습 | 0 | | 복습. 지표 결정 트리는 텍스트로 충분 |

### 10주차 (배포·추론)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w10-d1 | 추론 옵션 4종 | 0 | `mls-w10-inference-option-flow.svg` 트래픽·페이로드·지연 조건→Real-time/Serverless/Async/Batch Transform (흐름; 「선택 의사결정 흐름」; ASCII교체) {A,N} | |
| w10-d2 | 엔드포인트 운영 | 0 | `mls-w10-endpoint-three-layers.svg` Model→EndpointConfig→Endpoint와 요청 경로(클라이언트→엔드포인트→인스턴스) (구조; 「엔드포인트의 3계층 구조」) {A,Y}<br>`mls-w10-mme-mce-pipeline.svg` MME(모델 N개 1컨테이너)/MCE/직렬 추론 파이프라인 (비교; 「MME·MCE·추론 파이프라인 구분」) {A,Y}<br>`mls-w10-autoscaling-target-tracking.svg` 트래픽 증가→지표→인스턴스 수 변화 (상태; 「Auto Scaling」) {B,Y} | |
| w10-d3 | 추론 최적화 | 0 | `mls-w10-optimization-three-paths.svg` 컴파일(Neo)/전용칩(Inferentia)/모델 경량화 세 갈래 (구조; 「추론 최적화의 세 갈래」) {B,N} | Elastic Inference는 신규 사용 불가 가능성 — 그림화 전 사실 확인 필요 |
| w10-d4 | 배포 전략 | 0 | `mls-w10-productionvariant-weights.svg` 한 엔드포인트의 Variant A/B 가중치 분배 (구조; 「ProductionVariant 트래픽 가중」) {A,Y}<br>`mls-w10-deploy-strategies-timeline.svg` A/B·Blue/Green·카나리·섀도 트래픽 이동 시간선 (비교; 「배포 전략 비교표」 앞) {A,Y}<br>`mls-w10-rollback-guardrail.svg` 알람 발생→자동 롤백 흐름 (흐름; 「롤백과 자동 가드레일」) {B,Y} | |
| w10-d5 | 10주차 종합 복습 | 0 | | 복습. d1·d2·d4 그림으로 갈음 |

### 11주차 (모니터링·MLOps·보안·운영)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w11-d1 | Model Monitor | 0 | `mls-w11-model-monitor-pipeline.svg` 엔드포인트 Data Capture→S3→베이스라인 대비 스케줄 점검→위반→CloudWatch→재학습 (흐름; 「전체 파이프라인 한 장」; ASCII교체) {A,Y}<br>`mls-w11-drift-types.svg` 데이터/컨셉/예측 드리프트 시간 변화 비교 (비교; 「드리프트 3종 비교」) {B,N} | |
| w11-d2 | MLOps·Model Registry | 0 | `mls-w11-model-registry-approval-states.svg` PendingManualApproval→Approved/Rejected와 배포 트리거 (상태; 「승인 상태 전이」) {A,Y}<br>`mls-w11-mlops-cicd-flow.svg` 코드 커밋→Pipeline 실행→Registry→승인→엔드포인트 배포 (흐름; 「SageMaker Projects와 CI/CD」) {A,Y} | 파이프라인 DAG는 w2-d2 그림 재사용 |
| w11-d3 | ML 보안 | 1 (kms-double-gate) | `mls-w11-vpc-isolation-endpoints.svg` VPC 내 학습 잡·인터넷 차단·S3 Gateway/Interface 엔드포인트 (구조; 「VPC 격리」) {A,Y}<br>`mls-w11-accessdenied-diagnosis.svg` AccessDenied 원인 점검 순서(역할 신뢰/권한/KMS/VPC) (흐름; 「AccessDenied 진단 흐름」) {B,N} | |
| w11-d4 | 운영·비용·DR | 0 | `mls-w11-cloudwatch-vs-cloudtrail.svg` 지표·로그(CloudWatch) vs API 감사(CloudTrail) 경로 (비교; 「로깅·감사」) {B,Y}<br>`mls-w11-dr-three-layers.svg` 데이터(S3 복제)→모델(레지스트리/아티팩트)→엔드포인트 재생성 (구조; 「재해 복구」; 사실 확인 필요) {B,Y} | 비용 결정 트리는 표로 충분 |
| w11-d5 | 11주차 종합 복습 | 0 | | 복습. "운영 루프"는 w11-d1·d2 그림으로 갈음 |

### 12주차 (종합 복습)

| 일차 | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w12-d1 | 도메인 1·2 통합 복습 | 0 | | 순수 복습·대조표 중심, 앞 주 그림으로 충분 |
| w12-d2 | 도메인 3 통합 복습 | 0 | | 복습·번역표 중심, 앞 주 그림으로 충분 |
| w12-d3 | 도메인 4 + 종합 | 0 | `mls-w12-batch-demand-forecast-arch.svg` 사례 B 야간 배치 수요 예측 엔드투엔드 아키텍처 (구조; 「사례 B」) {B,Y} | |
| w12-d4 | 4도메인 통합 시나리오 | 0 | `mls-w12-four-domain-pipeline-map.svg` 수집→전처리→학습→평가→배포→모니터링을 4도메인에 매핑 (구조; 「4도메인 통합 맵」; ASCII교체) {A,Y}<br>`mls-w12-realtime-fraud-arch.svg` 실시간 사기 탐지 엔드투엔드 (Kinesis→피처→엔드포인트→모니터) (구조; 「엔드투엔드 시나리오 ①」) {B,Y} | |
| w12-d5 | D-Day 마무리 | 0 | | 시험 구성·시간 배분·체크리스트 위주, 그림 불필요 |

---

# 자격증: dva-c02

### DVA-C02 그림(SVG) 후보 조사

**집계**: 일차 65 / 기존 그림 1 / 제안 합계 101 (A 41, B 44, C 16) / 언어중립(Y) 86 (85%), 한영 쌍 필요(N) 15 / 제안 0개 일차 7

표기: 제안 그림 = `파일명` 그린 것 (유형; 삽입 위치 = 해당 `##` 제목 뒤; 언어중립 Y/N; ASCII 교체 여부) `[우선순위|중립]`.
조사 방법: 65개 일차의 제목 구조·ASCII 도식(박스/화살표 문자) 유무·기존 이미지 링크를 훑고 구조/흐름/비교/상태 후보 절만 골랐다. 본문 정독은 하지 않았으므로 ASCII 교체 여부와 사실 관계는 작성 단계에서 해당 절을 열어 재확인할 것. 영문 페이지 `content/en/dva-c02/` 는 없다. `public/diagrams/` 에 dva 접두 파일은 없고 본문의 기존 그림은 week1/day1 의 `shared-responsibility-4tier.svg` 1개뿐이다. 주 정리 일차(day5)와 13주차 복습은 앞 주 그림과 중복되지 않게 줄였다. 중복 방지: Presigned URL 은 w1-d4 에서만, 회전 흐름은 w7-d2, 데이터 계층 결정 트리는 w13-d2 에서만 제안.

### Week 1

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w1-d1 | 클라우드 개발 패러다임·리전/AZ/Edge·공동책임 | 1 | `dva-w1-region-az-edge.svg` 리전 안 AZ들과 Edge Location 위치 관계 (구조; 리전, AZ, Edge: 개발자가 endpoint를 고르는 기준; Y; 교체 아님) [B\|Y] | |
| w1-d2 | IAM User/Group/Role/Policy | 0 | `dva-w1-permission-ceiling.svg` Identity 정책·Resource 정책·Permission Boundary·SCP 의 교집합(유효 권한) (구조; Permission Boundary와 SCP: 권한의 상한선; N; ASCII 3줄 있음, 교체 검토) [A\|N] | |
| w1-d3 | STS·AssumeRole·Cross-Account·IRSA | 0 | `dva-w1-assumerole-flow.svg` 호출자 → STS(Trust Policy 검사) → 임시 자격증명 → 대상 자원 (흐름; AssumeRole의 Trust Policy: 누가 이 Role을 빌릴 수 있는가; Y; 아님) [A\|Y]<br>`dva-w1-policy-eval-order.svg` 명시적 Deny → SCP → Boundary → Allow 평가 순서 (흐름; 권한 평가 알고리즘의 정확한 순서; Y; 아님. 순서는 본문 기준으로 사실 확인 필요) [A\|Y] | |
| w1-d4 | CLI/SDK·SigV4·Presigned URL | 0 | `dva-w1-presigned-url.svg` 서명자 IAM 권한이 URL에 담겨 제3자가 S3 에 직접 접근 (흐름; Presigned URL: 임시 권한을 URL로 패키징; Y; 아님) [A\|Y]<br>`dva-w1-sigv4-signing.svg` 요청 → 정규화 → 서명 키 유도 → Authorization 헤더 (흐름; SigV4: 모든 API 호출의 서명; Y; 아님. 단계 세부는 사실 확인 필요) [C\|Y] | |
| w1-d5 | 1주차 종합 | 0 | `dva-w1-ec2-s3-denied-checklist.svg` EC2→S3 접근 실패 5원인을 위에서 아래로 점검하는 순서 (흐름; 헷갈리기 쉬운 함정 패턴 > "EC2가 S3에 접근 못 함"의 5가지 원인; N; ASCII 6줄 있음, 교체 검토) [B\|N] | |

### Week 2

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w2-d1 | EC2 가상화·인스턴스 패밀리·AMI·User Data | 0 | `dva-w2-ec2-launch-sequence.svg` AMI → 인스턴스 → User Data → IAM Role(IMDS 자격증명) 시작 순서 (흐름; EC2 시작 시퀀스: User Data와 IAM Role; Y; 아님) [B\|Y]<br>`dva-w2-t-credit.svg` baseline 아래에서 CPU credit 적립, 위에서 소진되는 시간 그래프 (상태; t 시리즈의 비밀: CPU credit 메커니즘; N; 아님) [B\|N] | |
| w2-d2 | Security Group·Key Pair·IMDSv2·NACL | 0 | `dva-w2-sg-vs-nacl.svg` 서브넷 경계의 NACL(stateless, 번호순) 과 인스턴스 경계의 SG(stateful) 배치와 평가 위치 (구조+비교; VPC 안에서 본 SG와 NACL의 평가 순서; Y; 아님) [A\|Y]<br>`dva-w2-imdsv2-session.svg` PUT 토큰 발급 후 GET 으로 메타데이터 (흐름; IMDSv2 강제: 보안 강화; Y; 아님) [C\|Y] | |
| w2-d3 | EBS·Instance Store·EFS | 0 | `dva-w2-ebs-az-snapshot.svg` 볼륨 AZ 종속, 스냅샷은 S3 에 증분 저장되어 다른 AZ 로 복원 (구조; EBS Snapshot: S3 위의 incremental backup; Y; 아님) [A\|Y]<br>`dva-w2-storage-compare.svg` EBS(단일 AZ 1:1) / Instance Store(호스트 직결) / EFS(다중 AZ 공유) 연결 구조 (비교; EFS, FSx: EBS 너머의 파일 공유; Y; 아님) [B\|Y] | |
| w2-d4 | ALB/NLB·Target Group·ASG | 0 | `dva-w2-alb-tg-asg.svg` Listener 규칙 → Target Group → ASG 인스턴스 (구조; ALB의 routing rule: rule evaluation의 내부; Y; ASCII 19줄 있음, 대체 가능성 확인) [A\|Y]<br>`dva-w2-target-health-states.svg` Target 상태 전이(initial→healthy→draining 등) (상태; Target Group과 health check: stateful한 상태 머신; Y; 아님. 상태명은 사실 확인 필요) [B\|Y]<br>`dva-w2-cross-zone-lb.svg` Cross-Zone 켬/끔 때 트래픽 분배 (비교; Cross-Zone Load Balancing: 비용에 직결되는 함정; Y; 아님) [B\|Y] | |
| w2-d5 | 2주차 종합 | 0 | `dva-w2-system-overview.svg` ALB·ASG·EC2·EBS·SG 가 맞물리는 한 장 (구조; 한 시스템 안에서 Week 2 전체가 어떻게 맞물리는가; Y; ASCII 12줄 있음, 교체 검토) [B\|Y] | |

### Week 3

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w3-d1 | Lambda 실행 환경·콜드 스타트·동시성·VPC | 0 | `dva-w3-lambda-lifecycle.svg` INIT → INVOKE ×N → SHUTDOWN 타임라인과 콜드/웜 구분 (상태; Lambda 실행 환경의 수명 주기: INIT → INVOKE → SHUTDOWN; Y; 아님) [A\|Y]<br>`dva-w3-provisioned-vs-reserved.svg` Reserved(상한·예약) 와 Provisioned(미리 초기화) 의 차이 (비교; Provisioned Concurrency vs Reserved Concurrency; N; 아님) [B\|N]<br>`dva-w3-vpc-lambda-eni.svg` Lambda → Hyperplane ENI → VPC 서브넷 (구조; VPC Lambda와 Hyperplane ENI; Y; 아님) [C\|Y] | |
| w3-d2 | 호출 모델(동기/비동기/ESM) | 0 | `dva-w3-invocation-models.svg` 동기·비동기·ESM 각각 누가 호출하고 누가 재시도하는가 (비교; 호출 유형 종합 비교; N; 아님) [A\|N]<br>`dva-w3-esm-partial-batch.svg` ESM 이 SQS 를 폴링해 배치 전달, 실패 항목만 큐에 남김 (흐름; Partial Batch Response: 성공한 메시지는 보존하기; Y; 아님) [B\|Y] | |
| w3-d3 | 버전·별칭·Layer·환경변수 | 0 | `dva-w3-version-alias-canary.svg` $LATEST, v1·v2 와 alias 가 가중치로 트래픽 분할 (구조+상태; 카나리 배포: 별칭의 트래픽 분할; Y; ASCII 7줄 있음, 교체 검토) [A\|Y]<br>`dva-w3-layer.svg` 여러 함수가 같은 Layer 버전을 공유 (구조; Lambda Layer: 공유 코드의 불변 버전 관리; Y; 아님) [C\|Y] | |
| w3-d4 | 동시성·에러 처리·DLQ·Destinations | 0 | `dva-w3-concurrency-layers.svg` 계정 한도 → Reserved → Provisioned 가 겹치는 구조 (구조; 동시성 네 계층의 완전한 그림; N; 아님) [A\|N]<br>`dva-w3-async-failure-path.svg` 비동기 호출 재시도 후 DLQ/Destination 로 가는 갈래 (흐름; DLQ vs Lambda Destinations: 정확한 선택 기준; Y; 아님) [B\|Y] | |
| w3-d5 | 3주차 종합 | 0 | | 종합 복습, 호출/동시성/에러 그림은 d1~d4 에서 제안, 의사결정 트리는 ASCII(26줄)로 이미 있음 |

### Week 4

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w4-d1 | API Gateway 기본·REST/HTTP/WebSocket | 0 | `dva-w4-apigw-request-path.svg` Method Request → Integration Request → 백엔드 → Integration Response → Method Response (흐름; 요청이 이동하는 경로: 6단계 완전 분석; Y; ASCII 17줄 있음, 교체 검토) [A\|Y]<br>`dva-w4-endpoint-types.svg` Edge-optimized(CloudFront 경유)/Regional/Private(VPC Endpoint) 경로 (비교; 세 가지 엔드포인트 유형과 선택 기준; Y; 아님) [B\|Y] | |
| w4-d2 | 통합 유형·VTL·CORS | 0 | `dva-w4-proxy-vs-nonproxy.svg` Lambda Proxy(그대로 전달) vs Non-Proxy(VTL 변환) 데이터 형태 (비교; AWS_PROXY / AWS (Lambda Non-Proxy); Y; ASCII 10줄 있음, 중복 확인) [A\|Y]<br>`dva-w4-direct-dynamodb-integration.svg` Lambda 없이 API → VTL → DynamoDB (구조; AWS 서비스 직접 통합: Lambda 없이 DynamoDB CRUD; Y; 아님) [C\|Y] | |
| w4-d3 | 인증·권한·캐시·스로틀링 | 0 | `dva-w4-authorizer-flows.svg` Lambda Authorizer(캐시 포함)와 Cognito Authorizer 의 흐름 (비교+흐름; Lambda Authorizer의 내부 메커니즘; N; 아님) [A\|N]<br>`dva-w4-throttle-layers.svg` 계정·스테이지·메서드·사용량 플랜 4계층과 Token Bucket (구조; 스로틀링의 계층 구조; N; 아님) [B\|N] | |
| w4-d4 | WebSocket·HTTP API·VPC Link | 0 | `dva-w4-websocket-lifecycle.svg` $connect → $default → $disconnect 와 postToConnection 역송신 (흐름; WebSocket API의 연결 생명주기; Y; ASCII 6줄 있음, 교체 검토) [A\|Y]<br>`dva-w4-vpc-link.svg` API Gateway → VPC Link → 프라이빗 서브넷 NLB/ALB (구조; VPC Link; Y; 아님) [B\|Y] | |
| w4-d5 | 4주차 종합 | 0 | | 비교표·매핑표 중심의 요약 일차, 유형별 그림은 d1~d4 에서 제안 |

### Week 5

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w5-d1 | S3 설계·내구성·스토리지 클래스 | 0 | `dva-w5-storage-class-ladder.svg` 접근 빈도 대 비용(Standard → IA → Glacier 계열) 사다리 (비교; S3 스토리지 클래스: 비용과 접근 패턴의 트레이드오프; Y; 아님. 수치는 표에 두고 그림에는 넣지 않음) [B\|Y] | |
| w5-d2 | 버전·수명주기·복제·Object Lock | 0 | `dva-w5-versioning-delete-marker.svg` 삭제 마커가 쌓이고 이전 버전이 남는 상태 변화 (상태; 버전 관리의 내부 구조: 삭제 마커와 버전 ID; Y; 아님) [A\|Y]<br>`dva-w5-lifecycle-transitions.svg` 전환 가능한 방향만 보여 주는 클래스 이동 화살표 (흐름; 수명 주기 정책: 전환 방향과 불가능한 역방향; Y; 아님) [B\|Y]<br>`dva-w5-replication.svg` 소스 → 대상 버킷 비동기 복제와 RTC (구조; 복제의 내부 동작; Y; 아님) [C\|Y] | |
| w5-d3 | 접근 제어·암호화·VPC Endpoint | 0 | `dva-w5-access-evaluation.svg` IAM/버킷 정책/ACL/BPA 가 평가되는 계층 (흐름; S3 접근 제어의 계층 구조; Y; 아님) [A\|Y]<br>`dva-w5-sse-modes.svg` SSE-S3 / SSE-KMS / SSE-C / 클라이언트 측 암호화에서 키 주체 (비교; S3 암호화의 4가지 방식; Y; 아님) [B\|Y] | |
| w5-d4 | 성능·멀티파트·Transfer Acceleration·CloudFront | 0 | `dva-w5-multipart-byte-range.svg` 멀티파트 병렬 업로드와 바이트 범위 병렬 다운로드 (흐름; 멀티파트 업로드 / 바이트 범위 가져오기; Y; 아님) [B\|Y]<br>`dva-w5-cloudfront-oac.svg` 사용자 → CloudFront(OAC) → 비공개 S3 (구조; CloudFront + S3 Origin Access Control; Y; 아님) [B\|Y] | |
| w5-d5 | 이벤트 알림·정적 호스팅·복습 | 0 | `dva-w5-event-notification-targets.svg` S3 → SNS/SQS/Lambda 직접 대 EventBridge (비교; 이벤트 알림 vs EventBridge; Y; 아님) [B\|Y] | Presigned URL 그림은 w1-d4 에서 제안(중복 방지) |

### Week 6

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w6-d1 | DynamoDB 철학·파티셔닝·일관성 | 0 | `dva-w6-partition-hash.svg` PK → 해시 → 파티션 배치와 핫 파티션 쏠림 (구조; 파티셔닝 메커니즘 / 핫 파티션 문제; Y; 아님) [A\|Y]<br>`dva-w6-read-consistency.svg` 복제본 중 최종적 일관 읽기와 강한 일관 읽기 (비교; 읽기 일관성 모델; N; 아님) [B\|N] | |
| w6-d2 | LSI·GSI·Single-Table·Query/Scan | 0 | `dva-w6-lsi-vs-gsi.svg` LSI(같은 파티션, 다른 SK) vs GSI(별도 파티션, 비동기 전파) 저장 구조 (비교; LSI vs GSI: 내부 저장 방식의 근본적 차이; Y; 아님) [A\|Y]<br>`dva-w6-single-table-design.svg` 한 테이블에 여러 엔터티가 PK/SK 로 섞인 모양 (구조; Single-Table Design; Y; 아님) [B\|Y] | |
| w6-d3 | 용량·DAX·Streams·Global Tables·PITR | 0 | `dva-w6-dax-write-through.svg` 읽기 캐시 적중/미스와 쓰기 통과 경로 (흐름; DAX 아키텍처: Write-Through Cache의 의미; Y; ASCII 8줄 있음, 확인) [A\|Y]<br>`dva-w6-global-tables.svg` 리전 간 Active-Active 복제 (구조; Global Tables: 다중 리전 Active-Active; Y; 아님. 충돌 규칙은 사실 확인 필요) [B\|Y]<br>`dva-w6-streams-lambda.svg` Streams → ESM → Lambda, 독약 메시지로 샤드 막힘 (흐름; Streams 소비가 막히는 자리: 독약 메시지; Y; 아님) [C\|Y] | |
| w6-d4 | 트랜잭션·조건부 쓰기·TTL·분산 락 | 0 | `dva-w6-transaction-2pc.svg` 준비 → 커밋 두 단계와 취소 (흐름; DynamoDB 트랜잭션의 2PC 내부 동작; Y; 아님) [B\|Y]<br>`dva-w6-conditional-write-race.svg` 두 클라이언트가 동시에 쓸 때 조건 실패로 한쪽이 거절되는 흐름 (흐름; 조건부 쓰기 패턴: 경쟁 조건 방지의 핵심; Y; 아님) [B\|Y] | |
| w6-d5 | 6주차 종합 | 0 | | 종합 복습, ASCII 12줄 지형도가 이미 있고 개별 그림은 d1~d4 에서 제안 |

### Week 7

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w7-d1 | RDS Multi-AZ·Read Replica·RDS Proxy | 0 | `dva-w7-multiaz-vs-readreplica.svg` 동기 대기 복제본(페일오버 전용) 대 비동기 읽기 복제본(읽기 확장) (비교; Multi-AZ vs Read Replica: 한 표로 끝내는 결정; Y; 아님) [A\|Y]<br>`dva-w7-rds-proxy.svg` 다수 Lambda 가 Proxy 연결 풀을 거쳐 DB 로 (구조; RDS Proxy: Lambda × RDS의 connection storm 해결사; Y; 아님) [B\|Y] | |
| w7-d2 | RDS 암호화·IAM 인증·백업·비밀번호 회전 | 0 | `dva-w7-secret-rotation.svg` Secrets Manager 회전 Lambda 의 4단계 (흐름; Secrets Manager + RDS 비밀번호 회전: 어떻게 무중단인가; Y; 아님. 4단계 이름은 사실 확인 필요) [B\|Y]<br>`dva-w7-iam-db-auth.svg` IAM 토큰 발급 → DB 접속 (흐름; IAM DB Authentication; Y; 아님) [C\|Y] | |
| w7-d3 | ElastiCache·캐싱 전략·Redis 클러스터 | 0 | `dva-w7-caching-strategies.svg` Lazy Loading 대 Write-Through 의 읽기/쓰기 경로 (비교; 캐싱 전략 5종; Y; 아님) [A\|Y]<br>`dva-w7-redis-cluster-slots.svg` 16,384 슬롯이 샤드에 나뉘는 구조 (구조; Redis Cluster Mode; Y; 아님) [C\|Y] | |
| w7-d4 | Aurora | 0 | `dva-w7-aurora-storage.svg` 인스턴스와 분리된 공유 스토리지, 3 AZ 에 6 사본 (구조; 6 사본 × 3 AZ + Quorum; Y; ASCII 5줄 있음, 교체 검토) [A\|Y]<br>`dva-w7-aurora-endpoints.svg` Cluster/Reader/Custom/Instance 엔드포인트가 가리키는 대상 (구조; Aurora 엔드포인트 5종; Y; 아님) [B\|Y] | |
| w7-d5 | 7주차 종합 | 0 | | 종합 복습, ASCII 22줄 결정 단계가 이미 있고 결정 트리 그림은 w13-d2 에서 제안 |

### Week 8

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w8-d1 | CodeCommit·CodeBuild·buildspec | 0 | `dva-w8-buildspec-phases.svg` install → pre_build → build → post_build → artifacts/cache 단계 (흐름; buildspec.yml: CI 파이프라인의 헌법; Y; 아님) [A\|Y] | |
| w8-d2 | CodeDeploy | 0 | `dva-w8-codedeploy-ec2-hooks.svg` 배포 라이프사이클 훅 순서 (흐름; EC2 배포의 라이프사이클: 10단계가 정확히 어떻게 흐르는가; Y; ASCII 7줄 있음, 확인) [A\|Y]<br>`dva-w8-bluegreen-traffic-shift.svg` Blue/Green 트래픽 전환과 롤백 (상태; Blue/Green: 두 환경을 통째로 띄우는 사치; Y; 아님) [A\|Y]<br>`dva-w8-lambda-alias-shift.svg` alias routing-config 선형/카나리 비율 변화 (상태; Lambda 배포: alias의 routing-config로 트래픽을 자른다; Y; 아님. w3-d3 그림과 일부 겹침) [C\|Y] | |
| w8-d3 | CodePipeline | 0 | `dva-w8-pipeline-artifacts.svg` Source → Build → Deploy 단계 간 아티팩트 S3 경유 (구조; 아티팩트: 단계 간 데이터를 어떻게 흘리는가; Y; ASCII 8줄 있음, 확인) [A\|Y]<br>`dva-w8-cross-account-pipeline.svg` 계정 간 Role 과 KMS 키·아티팩트 버킷 (구조; Cross-Account/Region 패턴; Y; 아님) [B\|Y] | |
| w8-d4 | Elastic Beanstalk | 0 | `dva-w8-eb-deploy-strategies.svg` All at once / Rolling / Rolling with batch / Immutable / Traffic splitting 의 인스턴스 교체 순서 (비교; 배포 전략 6종; Y; ASCII 11줄 있음, 확인) [A\|Y]<br>`dva-w8-eb-web-worker.svg` Web 환경(ELB)과 Worker 환경(SQS 데몬) (비교; 두 가지 환경 유형: Web vs Worker; Y; 아님) [B\|Y] | |
| w8-d5 | 8주차 종합 | 0 | `dva-w8-cicd-end-to-end.svg` 커밋 → 빌드 → 배포 → 모니터링 전체 흐름 (흐름; CI/CD 전체 흐름 한 번에 그리기; Y; ASCII 9줄 있음, 교체 검토) [B\|Y] | |

### Week 9

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w9-d1 | KMS | 0 | `dva-w9-envelope-encryption.svg` KMS 키가 데이터 키를 생성·암호화하고 데이터 키로 데이터를 암호화 (흐름; 봉투 암호화: 키로 키를 암호화하는 두 단계 트릭; Y; 아님) [A\|Y]<br>`dva-w9-kms-permission.svg` 키 정책·IAM·Grant 3중 권한 관계 (구조; 키 정책 + IAM + Grant: KMS의 3중 권한 모델; N; 아님) [C\|N] | |
| w9-d2 | Secrets Manager·Parameter Store | 0 | `dva-w9-rotation-strategies.svg` 단일 사용자 대 번갈아 쓰는 두 사용자 회전 (비교; 자동 회전: 다운타임 없이 비밀번호를 바꾸는 두 전략; Y; 아님. w7-d2 회전 흐름과 겹치지 않게 전략 비교에 한정) [B\|Y] | |
| w9-d3 | Cognito | 0 | `dva-w9-userpool-identitypool.svg` 로그인 → User Pool JWT → Identity Pool → STS 임시 자격증명 → AWS 자원 (흐름; Identity Pool: JWT를 AWS 출입증으로 바꾸는 2단계; Y; 아님) [A\|Y]<br>`dva-w9-userpool-auth-flow.svg` SRP 인증 챌린지 흐름과 Lambda 트리거 끼움 지점 (흐름; User Pool의 인증 흐름; Y; 아님) [C\|Y] | |
| w9-d4 | WAF·Shield·ACM | 0 | `dva-w9-edge-defense.svg` 사용자 → Shield → WAF → CloudFront/ALB(ACM 인증서) → 백엔드 (구조; 함께 보는 엣지 방어 아키텍처; Y; ASCII 5줄 있음, 교체 검토) [A\|Y] | |
| w9-d5 | 9주차 종합 | 0 | `dva-w9-defense-journey.svg` 한 요청이 지나는 방어 계층 여정 (흐름; 방어 계층을 한 요청의 여정으로 다시 그리기; Y; 아님. w9-d4 와 일부 겹치므로 통합 여부 검토) [C\|Y] | |

### Week 10

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w10-d1 | CloudWatch | 0 | `dva-w10-alarm-states.svg` OK ↔ ALARM ↔ INSUFFICIENT_DATA 전이와 액션 (상태; 메트릭 한 개가 자동 대응이 되기까지: 알람의 상태 기계; Y; 아님) [A\|Y]<br>`dva-w10-log-to-metric.svg` 로그 → Metric Filter/EMF → 지표 → 알람 (흐름; 로그도 결국 지표가 된다; Y; 아님) [C\|Y] | |
| w10-d2 | X-Ray | 0 | `dva-w10-xray-trace-propagation.svg` Trace ID 헤더가 서비스 경계를 넘어 세그먼트로 이어지는 모양 (흐름; Trace ID는 어떻게 서비스 경계를 넘는가; Y; 아님) [A\|Y] | |
| w10-d3 | CloudTrail·EventBridge | 0 | `dva-w10-eventbridge-bus.svg` 이벤트 소스 → 버스 → 규칙(패턴) → 대상 (흐름; EventBridge: CloudWatch Events의 진화와 이벤트 버스라는 발상; Y; 아님) [A\|Y]<br>`dva-w10-cloudtrail-retention.svg` 90일 이벤트 기록 조회와 Trail 로 S3 영구 보존 (구조; 90일이라는 숫자: 조회 캐시와 영구 보존의 분리; Y; 아님) [C\|Y] | |
| w10-d4 | 컨테이너·합성 모니터링·Anomaly·Metric Stream | 0 | `dva-w10-metric-stream.svg` CloudWatch 지표 → Metric Stream → Firehose → 외부 (흐름; 지표를 조합하고 외부로 흘리기; Y; 아님) [C\|Y] | |
| w10-d5 | 10주차 종합 | 0 | `dva-w10-signal-flow.svg` 지표·로그·추적·감사 신호가 알람·이벤트로 흐르는 통합 경로 (구조; 통합 아키텍처: 신호가 흐르는 경로; Y; ASCII 4줄 있음, 교체 검토) [B\|Y] | |

### Week 11

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w11-d1 | SQS | 0 | `dva-w11-visibility-timeout.svg` 수신 후 안 보임 → 삭제 또는 타임아웃 후 재노출 타임라인 (상태; 가시성 타임아웃: 분산 잠금 없이 중복을 줄이는 법; N; 아님) [A\|N]<br>`dva-w11-sqs-dlq.svg` maxReceiveCount 초과 시 DLQ 이동과 재구동 (흐름; 실패한 메시지는 어디로 가는가: DLQ와 재구동; Y; 아님) [B\|Y] | |
| w11-d2 | SNS | 0 | `dva-w11-sns-sqs-fanout.svg` 생산자 → SNS 토픽 → 필터 정책 → 여러 SQS/Lambda 구독 (구조; 팬아웃: SNS의 푸시와 SQS의 보존을 합치다; Y; ASCII 4줄 있음, 교체 검토) [A\|Y] | |
| w11-d3 | Kinesis | 0 | `dva-w11-kinesis-shards.svg` 파티션 키 해시 → 샤드 → 컨슈머, 샤드 내 순서 (구조; 샤드와 파티션 키: 순서와 확장을 동시에; Y; ASCII 6줄 있음, 교체 검토) [A\|Y]<br>`dva-w11-streams-vs-firehose.svg` Data Streams(처리) 대 Firehose(전달) 경로 (비교; Data Streams 대 Firehose; Y; 아님) [B\|Y] | |
| w11-d4 | Step Functions·AppSync | 0 | `dva-w11-orchestration-vs-choreography.svg` 중앙 오케스트레이터 대 이벤트 연쇄 (비교; 워크플로를 코드에서 꺼내는 이유; Y; 아님) [B\|Y]<br>`dva-w11-sfn-integration-patterns.svg` 요청-응답 / .sync / 콜백(waitForTaskToken) 대기 방식 (비교; 서비스 통합 패턴: 기다림을 표현하는 세 가지 방법; Y; 아님) [B\|Y] | |
| w11-d5 | 11주차 종합 | 0 | `dva-w11-messaging-decision.svg` 네 질문(1:1·1:N, 소비 후 삭제 여부, 처리 대 전달, 오케스트레이션)으로 서비스 고르는 결정 흐름 (흐름; 모델을 가르는 네 가지 질문; N; 아님, ASCII 없음) [A\|N] | |

### Week 12

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w12-d1 | ECS·Fargate·ECR | 0 | `dva-w12-ecs-planes.svg` 제어 평면과 데이터 평면(EC2/Fargate) (구조; ECS의 두 평면: 제어 평면과 데이터 평면; Y; 아님) [A\|Y]<br>`dva-w12-task-roles.svg` executionRole(이미지 pull·로그) 대 taskRole(앱 코드의 AWS 호출) (비교; executionRole 대 taskRole; Y; 아님) [A\|Y] | |
| w12-d2 | CloudFormation | 0 | `dva-w12-cfn-dependency-graph.svg` 의존 그래프에 따른 병렬/순차 생성 (구조; CloudFormation은 생성 순서를 어떻게 정하는가: 의존 그래프; Y; 아님) [B\|Y]<br>`dva-w12-cfn-update-outcomes.svg` 수정/교체/중단 없는 변경과 실패 시 롤백 (상태; 스택 업데이트의 세 가지 운명 / 자동 롤백; N; 아님) [B\|N] | |
| w12-d3 | SAM | 0 | `dva-w12-sam-transform.svg` SAM 템플릿 → Transform → CloudFormation 템플릿 → 스택, sam local/sync 위치 (흐름; SAM의 정체: CloudFormation 매크로; Y; 아님) [B\|Y] | |
| w12-d4 | CDK·서버리스 결합 패턴 | 0 | `dva-w12-cdk-synth-deploy.svg` Construct 코드 → synth → CFN 템플릿 → bootstrap 자원 → deploy (흐름; synth와 bootstrap: CDK가 실제로 하는 두 가지 일; Y; 아님) [B\|Y]<br>`dva-w12-sync-vs-async-coupling.svg` Lambda 직접 호출 대 SQS/SNS/EventBridge 를 사이에 둔 결합 (비교; 안티패턴의 핵심 / 비동기 결합의 세 갈래; Y; ASCII 2줄 있음, 확인) [A\|Y] | |
| w12-d5 | 12주차 종합 | 0 | | 종합 복습, 컨테이너·IaC·결합 그림은 d1~d4 에서 제안 |

### Week 13 (모의고사·복습 주간)

| week-day | 제목 | 기존 | 제안 그림 | 0개 이유 |
|---|---|---|---|---|
| w13-d1 | 암기표·Lambda 생명주기·IAM·API Gateway | 0 | `dva-w13-request-journey.svg` 클라이언트 → API Gateway → Lambda → IAM → 데이터 요청 한 건의 경로 (흐름; 암기표를 "이야기"로 다시 엮기: 요청 하나가 지나가는 길; Y; ASCII 7줄 있음, 교체 검토. 콜드 스타트·호출 모델은 w3 그림 재사용) [B\|Y] | |
| w13-d2 | S3·DynamoDB·RDS·ElastiCache 압축 | 0 | `dva-w13-data-layer-decision-tree.svg` 접근 패턴별 데이터 계층 선택 결정 트리 (흐름; 데이터 계층 선택: 표 대신 결정 트리로; N; ASCII 9줄 있음, 교체 검토) [B\|N] | |
| w13-d3 | 보안·모니터링·CI/CD 압축 | 0 | `dva-w13-security-three-layers.svg` 전송·저장·접근 세 층으로 본 보안 서비스 배치 (구조; 보안을 세 층으로 세워 보기; N; ASCII 6줄 있음, 교체 검토) [B\|N] | |
| w13-d4 | 메시징·컨테이너·IaC 압축 | 0 | | 압축 복습. 메시징 축 그림은 w11-d1/d5 와 같고 새 구조가 없음 |
| w13-d5 | 시험 전략·모의고사 30문제 | 0 | | 시험 전략·문제·체크리스트 위주, 도식으로 줄일 구조 정보가 없음 |

---

# 자격증: sap-c02

### SAP-C02 시각 자료 후보 조사 (읽기 전용 조사, 2026-12-04)

- 일차 수: 80, 기존 그림: 1개(`week6/day2` drs-initial-sync.svg 1개, 한·영 본문 모두 영어판 80일 존재)
- 제안 그림 합계: 151개 (일차당 평균 1.89), 0개 일차: 13
- 우선순위: A 74 / B 64 / C 13
- 언어무관(Y, SVG 1개를 한·영 공유): 138/151 (91%) , N(한·영 쌍 필요): 13
- 방법: 각 일차의 `##` 제목, 기존 이미지 링크, ASCII 도식 코드블록 위치를 확인하고 구조·흐름·비교 성격 절만 판단. 본문 전체는 읽지 않았다(분량 제약). 따라서 "ASCII 교체"는 해당 절에 ASCII 코드블록이 있는 것을 확인한 것이고, 내용 품질 비교는 2단계 착수 시 재확인.
- 표기 주의: 「사실 확인 필요」 표시 그림은 공식 문서 대조 후 그린다. 일부 그림은 다른 일차와 공유(6-2 mgn-vs-drs ↔ 6-5/14-3, 14-1 dr-strategies ↔ 5-1, 6-4 strangler-fig ↔ 16-3, 5-2 resolver ↔ 5-4)하므로 실제 파일 수는 이 합계와 같고 중복 제작하지 않는다.
- 기존 SAP-C02 SVG 파일: `public/diagrams/`에 `sap-c02-*` 없음, `drs-initial-sync.svg`만 사용 중.

### Week 1

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 1-1 | SAP 시험이라는 게임 | 0 | `sap-c02-w1-scenario-5step-flow.svg` · 시나리오 5단계 분해 흐름(키워드→제약→후보→소거→결정) · 흐름 · 「시나리오 5단계 분해법」 뒤 · N · ASCII 교체 · B |  |
| 1-2 | IAM·STS·Federation | 0 | `sap-c02-w1-iam-eval-layers.svg` · 권한 평가 6층(SCP·경계·세션·ID/리소스 정책 등)이 겹치는 순서 [사실 확인 필요: 층 이름·순서] · 구조 · 「IAM의 6층 권한 평가」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w1-sts-federation-flow.svg` · IdP→STS(AssumeRoleWith*)→임시 자격증명→AWS 접근 · 흐름 · 「Federation의 두 갈래」 뒤 · Y · ASCII 교체 · A |  |
| 1-3 | VPC의 해부학 | 0 | `sap-c02-w1-vpc-subnet-route-anatomy.svg` · VPC·AZ·서브넷·라우팅 테이블·IGW/NAT 연결 구조 · 구조 · 「서브넷의 진짜 정체」 뒤 · Y · 신규 · A<br>`sap-c02-w1-sg-vs-nacl.svg` · SG(stateful, 인스턴스 단) vs NACL(stateless, 서브넷 단) 위치와 평가 방식 · 비교 · 「Security Group vs NACL」 뒤 · Y · 신규 · A<br>`sap-c02-w1-vpc-endpoint-gateway-vs-interface.svg` · Gateway(라우팅) vs Interface(ENI) 엔드포인트 경로 · 비교 · 「VPC Endpoint」 뒤 · Y · ASCII 교체 · B |  |
| 1-4 | 컴퓨팅 4종의 깊이 | 0 | `sap-c02-w1-nitro-architecture.svg` · Nitro 카드(네트워크·EBS·보안)와 경량 하이퍼바이저 구조 · 구조 · 「Nitro System」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w1-elb-four-types.svg` · ALB/NLB/GWLB/CLB 계층(L7/L4/L3)·용도 비교 · 비교 · 「ELB의 4종」 뒤 · Y · 신규 · B<br>`sap-c02-w1-placement-groups.svg` · Cluster/Spread/Partition 배치 비교 · 비교 · 「Placement Group」 뒤 · Y · 신규 · B |  |
| 1-5 | 1주차 통합 | 0 | `sap-c02-w1-3layer-thinking-flow.svg` · IAM⇒VPC⇒Compute 3단 사고 흐름 · 흐름 · 「3-layer 사고법」 뒤 · N · ASCII 교체 · C |  |

### Week 2

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 2-1 | AWS Organizations | 0 | `sap-c02-w2-org-ou-structure.svg` · Root-OU-계정 계층과 SRA 핵심 OU · 구조 · 「AWS Organizations 구조」 뒤 · Y · ASCII 교체 · A |  |
| 2-2 | Service Control Policy | 0 | `sap-c02-w2-scp-inheritance-ceiling.svg` · Root→OU→계정으로 SCP가 교집합으로 좁혀지는 천장 · 구조 · 「아키텍처 다이어그램: SCP 상속」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w2-scp-eval-order.svg` · SCP→(경계)→ID 정책 순 평가에서 Deny 우선 판정 흐름 · 흐름 · 「SCP 평가 순서」 뒤 · Y · ASCII 교체 · B |  |
| 2-3 | Control Tower와 Landing Zone | 0 | `sap-c02-w2-landing-zone-log-archive.svg` · Management/Log Archive/Audit 계정과 로그·신호 집약 · 구조 · 「아키텍처 다이어그램: Landing Zone」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w2-account-factory-flow.svg` · 요청→Service Catalog→계정 생성→가드레일 적용 흐름 · 흐름 · 「Account Factory의 자동 배포 흐름」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w2-guardrail-preventive-vs-detective.svg` · 예방(SCP) vs 탐지(Config) 가드레일 작동 지점 · 비교 · 「가드레일 3종」 뒤 · Y · 신규 · C |  |
| 2-4 | IAM Identity Center, Permission Set, 통합 결제 | 0 | `sap-c02-w2-idc-user-account-mapping.svg` · 사용자→그룹→Permission Set→계정 매핑 흐름 · 흐름 · 「사용자 → 계정 매핑 흐름」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w2-access-three-entrances.svg` · 사람·기계·파이프라인 세 갈래 진입로 · 구조 · 「아키텍처 다이어그램: 사람·기계·파이프라인」 뒤 · Y · ASCII 교체 · B |  |
| 2-5 | 2주차 통합 | 0 | - | 종합 복습. 4-layer 사고법 ASCII 이미 존재, 신규 개념 없음(2-1~2-4 그림 재사용) |

### Week 3

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 3-1 | VPC Peering vs Transit Gateway | 0 | `sap-c02-w3-peering-vs-tgw-topology.svg` · 메시 Peering(비전이) vs TGW 허브-스포크 · 비교 · 「Transit Gateway: 허브-앤-스포크」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-tgw-route-table-isolation.svg` · TGW 라우트 테이블 분리로 환경 격리 · 구조 · 「TGW Route Table 격리 패턴」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-tgw-packet-journey.svg` · 패킷이 attachment→TGW 라우트 테이블→목적지로 가는 경로 · 흐름 · 「TGW 내부 동작 원리」 뒤 · Y · 신규 · B |  |
| 3-2 | Direct Connect 아키텍처와 이중화 | 0 | `sap-c02-w3-dx-vif-types.svg` · Private/Transit/Public VIF 도달 범위 · 구조 · 「VIF(Virtual Interface) 3종」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-dx-redundancy-models.svg` · 단일·이중 로케이션·최대 복원력 모델 비교 · 비교 · 「DX 이중화 아키텍처」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-dx-vpn-bgp-failover.svg` · DX 주 경로/VPN 백업 BGP 우선순위와 장애 전환 · 상태 · 「BGP 우선순위 제어」 뒤 · Y · 신규 · B |  |
| 3-3 | Site-to-Site VPN과 Client VPN | 0 | `sap-c02-w3-vpn-tunnel-architecture.svg` · CGW-VGW/TGW 사이 이중 터널 · 구조 · 「AWS Site-to-Site VPN 아키텍처」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-tgw-ecmp-vpn.svg` · TGW ECMP로 다중 VPN 대역폭 합산 · 구조 · 「TGW + ECMP」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w3-vpn-redundancy-patterns.svg` · VPN 이중화 패턴별 방어 대상 · 비교 · 「VPN 이중화 패턴」 뒤 · Y · ASCII 교체 · B |  |
| 3-4 | PrivateLink와 VPC Endpoint | 0 | `sap-c02-w3-privatelink-producer-consumer.svg` · 소비자 Endpoint(ENI)↔Endpoint Service(NLB)↔제공자 · 구조 · 「Producer 측 구성」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w3-endpoint-types.svg` · Gateway/Interface/GWLB 엔드포인트 비교 · 비교 · 「VPC Endpoint 3종」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w3-private-dns-resolution.svg` · Private DNS 켬/끔에 따른 이름 해석 경로 · 흐름 · 「DNS 동작」 뒤 · Y · 신규 · B |  |
| 3-5 | Week 3 복습 | 0 | `sap-c02-w3-connectivity-decision-tree.svg` · VPC 연결 방식 선택 트리 · 흐름 · 「연결 패턴 선택 트리」 뒤 · N · ASCII 교체 · B |  |

### Week 4

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 4-1 | AWS Outposts, Local Zones, Wavelength | 0 | `sap-c02-w4-outposts-localzone-wavelength.svg` · Region 대비 Outposts/Local Zones/Wavelength 위치 · 비교 · 「세 서비스 심층 비교」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w4-outposts-service-link.svg` · Outposts 랙↔부모 Region service link 구조 · 구조 · 「AWS Outposts」 뒤 · Y · ASCII 교체 · B |  |
| 4-2 | Storage Gateway 4종 비교 | 0 | `sap-c02-w4-storage-gateway-four-types.svg` · S3/FSx/Volume/Tape Gateway 온프레미스 프로토콜→AWS 대상 · 비교 · 「Storage Gateway의 배포 모델」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w4-volume-gateway-cached-vs-stored.svg` · Cached vs Stored 데이터 위치 · 비교 · 「Volume Gateway」 뒤 · Y · 신규 · B<br>`sap-c02-w4-tape-gateway-flow.svg` · 백업 SW→VTL→S3/Glacier 흐름 · 흐름 · 「Tape Gateway」 뒤 · Y · ASCII 교체 · C |  |
| 4-3 | Snow Family와 대규모 데이터 전송 | 0 | `sap-c02-w4-data-transfer-decision-flow.svg` · 용량·대역폭·지속성에 따른 전송 수단 선택 · 흐름 · 「데이터 전송 방법 선택 가이드」 뒤 · N · ASCII 교체 · A<br>`sap-c02-w4-snow-job-lifecycle.svg` · 주문→배송→적재→반송→S3 적재 순서 · 흐름 · 「Snow Family 3종 비교」 뒤 · N · 신규 · B<br>`sap-c02-w4-datasync-architecture.svg` · Agent→DataSync→S3/EFS/FSx 구조 · 구조 · 「DataSync 심층」 뒤 · Y · 신규 · B |  |
| 4-4 | EKS Anywhere, ECS Anywhere, 하이브리드 컨테이너 | 0 | `sap-c02-w4-anywhere-control-plane-location.svg` · EKS Anywhere/ECS Anywhere/EKS on Outposts 컨트롤 플레인 위치 · 비교 · 「세 서비스 심층 비교표」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w4-k8s-control-data-plane.svg` · 제어 평면 vs 데이터 평면 · 구조 · 「Kubernetes 아키텍처 복습」 뒤 · Y · ASCII 교체 · C |  |
| 4-5 | Week 4 복습 | 0 | `sap-c02-w4-hybrid-decision-tree.svg` · 주 4 하이브리드 의사결정 트리 · 흐름 · 「Week 4 핵심 의사결정 트리」 뒤 · N · ASCII 교체 · C |  |

### Week 5

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 5-1 | Multi-Region 아키텍처 | 0 | `sap-c02-w5-multiregion-active-active.svg` · Active-Active 멀티 리전 구성(Route 53·Aurora Global 등) · 구조 · 「글로벌 아키텍처 다이어그램」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w5-traffic-distribution-r53-cf-ga.svg` · Route 53 vs CloudFront vs Global Accelerator 분배 계층 · 비교 · 「트래픽 분배」 뒤 · Y · 신규 · B |  |
| 5-2 | Route 53 라우팅 정책 7종 | 0 | `sap-c02-w5-route53-layered-routing.svg` · Geo→Latency→Weighted→Failover 계층 조합 · 구조 · 「아키텍처 다이어그램: 계층화된 글로벌 라우팅」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w5-route53-resolver-endpoints.svg` · Inbound/Outbound Resolver 엔드포인트 기본 구조 · 구조 · 「Route 53 Resolver」 뒤 · Y · ASCII 교체 · A |  |
| 5-3 | CloudFront 심화 | 0 | `sap-c02-w5-cloudfront-pop-regional-edge.svg` · PoP→Regional Edge Cache→Origin 계층 · 구조 · 「CloudFront의 물리적 구조」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w5-lambda-edge-event-hooks.svg` · Viewer/Origin Request·Response 4개 훅 위치 · 흐름 · 「Lambda@Edge vs CloudFront Function」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w5-cloudfront-origin-failover.svg` · Primary 오류→Secondary Origin 전환 · 상태 · 「Origin Failover」 뒤 · Y · 신규 · B |  |
| 5-4 | Route 53 심화 | 0 | `sap-c02-w5-route53-hybrid-dns-full.svg` · 온프레미스↔VPC 양방향 DNS 전체 패턴(5-2 그림 확장) · 구조 · 「완전한 Hybrid DNS 설계 패턴」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w5-route53-health-check-types.svg` · 엔드포인트/계산/CloudWatch 알람 Health Check 3유형 · 구조 · 「Route 53 Health Check」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w5-geoproximity-bias.svg` · Bias에 따른 지리 근접 경계 이동 · 구조 · 「Geolocation vs Geoproximity」 뒤 · Y · ASCII 교체 · B |  |
| 5-5 | Week 5 복습 | 0 | - | 종합 복습. 계산·비교 매트릭스 중심이라 표로 충분, 이전 일차 그림 재사용 |

### Week 6

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 6-1 | 7R 마이그레이션 전략 | 0 | `sap-c02-w6-7r-spectrum.svg` · 7R을 노력/변화량 스펙트럼으로 배치 · 비교 · 「7R 프레임워크」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w6-7r-decision-tree.svg` · 7R 선택 결정 트리 · 흐름 · 「7R 결정 트리」 뒤 · N · ASCII 교체 · A<br>`sap-c02-w6-migration-phases.svg` · Assess→Mobilize→Migrate/Modernize 5단계 · 흐름 · 「마이그레이션 프로세스」 뒤 · Y · ASCII 교체 · B |  |
| 6-2 | AWS MGN 심화 | 1 | `sap-c02-w6-mgn-cutover-stages.svg` · 복제→테스트→컷오버 단계 상태 전이 [사실 확인 필요: 상태명] · 상태 · 「MGN 단계별 분해」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w6-mgn-vs-drs.svg` · 같은 엔진, MGN(이전) vs DRS(복구) 목적/종착지 비교(6-5, 14-3과 공유) · 비교 · 「MGN vs DRS」 뒤 · Y · 신규 · B |  |
| 6-3 | AWS DMS + SCT | 0 | `sap-c02-w6-dms-architecture.svg` · 소스→Replication Instance→타깃, SCT 위치 · 구조 · 「DMS 아키텍처」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w6-dms-fullload-cdc-timeline.svg` · Full Load 중 변경 캐시→CDC 적용→컷오버 시간선 · 상태 · 「Full Load + CDC」 뒤 · Y · 신규 · A<br>`sap-c02-w6-oracle-to-aurora-pipeline.svg` · 대규모 Oracle→Aurora 파이프라인 · 구조 · 「아키텍처 다이어그램: 대규모 Oracle」 뒤 · Y · ASCII 교체 · B |  |
| 6-4 | 마이그레이션 가속 도구 | 0 | `sap-c02-w6-strangler-fig-refactor-spaces.svg` · Refactor Spaces 프록시로 기능을 점진 교체 (16-3 재사용) · 구조 · 「Refactor Spaces」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w6-app2container-flow.svg` · 분석→컨테이너화→ECR→ECS/EKS 배포 · 흐름 · 「App2Container」 뒤 · Y · ASCII 교체 · B |  |
| 6-5 | Week 6 복습 | 0 | - | 종합 복습. 7R 트리·파이프라인 흐름은 6-1~6-3 그림 재사용(ASCII 존재) |

### Week 7

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 7-1 | 컨테이너 오케스트레이션의 분기점 | 0 | `sap-c02-w7-container-responsibility-map.svg` · ECS/EKS/Fargate/EC2 책임 경계 · 구조 · 「ECS, EKS, Fargate의 책임 분담 지도」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w7-ecs-vs-eks-components.svg` · ECS(Cluster/Service/Task) vs EKS(Control plane/Node/Pod) 구성 대응 · 비교 · 「EKS 핵심 구성」 뒤 · Y · 신규 · B |  |
| 7-2 | EKS의 내부 해부 | 0 | `sap-c02-w7-eks-nodegroup-types.svg` · Managed/Self-managed/Fargate 노드 비교 · 비교 · 「노드 그룹 세 가지」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w7-irsa-oidc-flow.svg` · Pod→OIDC→STS→임시 자격증명 흐름 · 흐름 · 「IRSA」 뒤 · Y · 신규 · A<br>`sap-c02-w7-karpenter-vs-asg.svg` · Karpenter 직접 프로비저닝 vs ASG 경유 · 비교 · 「Karpenter」 뒤 · Y · ASCII 교체 · A |  |
| 7-3 | Fargate의 단가 해부 | 0 | `sap-c02-w7-compute-cost-breakeven.svg` · Lambda/Fargate/EC2 요청량별 정성적 비용 곡선(수치 없이) · 비교 · 「Lambda vs Fargate vs EC2의 비용 분기점」 뒤 · N · 신규 · B<br>`sap-c02-w7-fargate-soci-pull.svg` · SOCI 지연 로딩 vs 전체 이미지 풀 · 흐름 · 「Image Pull과 콜드 스타트」 뒤 · Y · ASCII 교체 · C |  |
| 7-4 | 서비스 메시의 해부 | 0 | `sap-c02-w7-service-mesh-sidecar.svg` · 사이드카 프록시가 트래픽을 가로채는 구조 · 구조 · 「서비스 메시가 왜 필요했나」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w7-mesh-responsibility-map.svg` · Cloud Map/Service Connect/App Mesh 책임 지도 · 비교 · 「세 서비스의 책임 지도」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w7-canary-weighted-routing.svg` · 가중치 라우팅 단계별 카나리 전환 · 상태 · 「카나리 배포」 뒤 · Y · ASCII 교체 · B |  |
| 7-5 | Week 7 종합 | 0 | - | 종합 복습. 의사결정 트리 ASCII 존재, 7-1~7-4 그림 재사용 |

### Week 8

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 8-1 | Lambda 고급 | 0 | `sap-c02-w8-lambda-concurrency-types.svg` · Reserved/Provisioned/Unreserved 동시성 풀 · 비교 · 「동시성 3종의 차이」 뒤 · Y · 신규 · A<br>`sap-c02-w8-lambda-cold-start-phases.svg` · 콜드 스타트 구간(다운로드·초기화·핸들러)과 SnapStart/Provisioned 지점 · 흐름 · 「콜드 스타트」 뒤 · Y · 신규 · A<br>`sap-c02-w8-lambda-async-retry-destinations.svg` · 비동기 호출 재시도→성공/실패 Destinations·DLQ · 흐름 · 「비동기 호출의 재시도 모델」 뒤 · Y · 신규 · B |  |
| 8-2 | Step Functions | 0 | `sap-c02-w8-saga-compensation-flow.svg` · 주문 처리 Saga: 실패 시 보상 단계 · 흐름 · 「Saga의 실전 구현」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w8-sf-integration-patterns.svg` · Request-Response/.sync/Callback(taskToken) 비교 · 비교 · 「서비스 통합 패턴 3종」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w8-sf-standard-vs-express.svg` · Standard vs Express 실행 의미(정확히 1회 vs 최소 1회) [사실 확인 필요] · 비교 · 「Standard vs Express」 뒤 · Y · 신규 · B |  |
| 8-3 | EventBridge | 0 | `sap-c02-w8-eventbridge-bus-rule-target.svg` · Bus→Rule(Pattern)→Targets 구조와 3종 버스 · 구조 · 「Rule = Pattern + Targets」 뒤 · Y · 신규 · A<br>`sap-c02-w8-eventbridge-pipes-flow.svg` · Source→Filter→Enrichment→Target · 흐름 · 「EventBridge Pipes」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w8-sns-vs-eventbridge.svg` · SNS vs EventBridge 분기 비교 · 비교 · 「SNS vs EventBridge」 뒤 · Y · 신규 · C |  |
| 8-4 | AppSync GraphQL과 SQS/SNS/Kinesis 메시징의 본질 | 0 | `sap-c02-w8-sns-sqs-fanout.svg` · SNS 토픽→다중 SQS 큐 Fan-out · 구조 · 「SNS Fan-out + SQS」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w8-sqs-vs-kinesis-consumption.svg` · SQS(1회 소비·삭제) vs Kinesis(보존·재처리·샤드) · 비교 · 「Kinesis Data Streams」 뒤 · Y · 신규 · A<br>`sap-c02-w8-appsync-pipes-eventbridge.svg` · AppSync+Pipes+EventBridge 통합 구조 · 구조 · 「AppSync + Pipes + EventBridge」 뒤 · Y · ASCII 교체 · C |  |
| 8-5 | Week 8 종합 | 0 | - | 종합 복습. 결정 트리 ASCII 존재, 8-1~8-4 그림 재사용 |

### Week 9

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 9-1 | 데이터 레이크 아키텍처 | 0 | `sap-c02-w9-datalake-three-zones.svg` · Raw→Curated→Trusted 3계층과 처리 단계 · 구조 · 「3계층 아키텍처」 뒤 · Y · 신규 · A<br>`sap-c02-w9-partition-pruning.svg` · 파티션 키로 스캔 범위가 줄어드는 비교 · 비교 · 「파티셔닝과 Partition Projection」 뒤 · Y · 신규 · A<br>`sap-c02-w9-athena-glue-catalog-flow.svg` · Athena 쿼리→Glue Catalog→S3 읽기 흐름 · 흐름 · 「Athena의 내부」 뒤 · Y · 신규 · B |  |
| 9-2 | Redshift 심화 | 0 | `sap-c02-w9-redshift-mpp-architecture.svg` · Leader 노드·Compute 노드·슬라이스 구조 · 구조 · 「왜 MPP인가」 뒤 · Y · 신규 · A<br>`sap-c02-w9-redshift-diststyle.svg` · KEY/ALL/EVEN 분산 스타일 데이터 배치 · 비교 · 「분산 스타일(DISTSTYLE)」 뒤 · Y · 신규 · A<br>`sap-c02-w9-redshift-ra3-separation.svg` · RA3 컴퓨트·Managed Storage(S3) 분리 · 구조 · 「RA3」 뒤 · Y · 신규 · B |  |
| 9-3 | EMR, Glue, MWAA | 0 | `sap-c02-w9-emr-glue-athena-positioning.svg` · EMR vs Glue vs Athena 관리 수준·용도 위치도 · 비교 · 「EMR vs Glue vs Athena」 뒤 · Y · 신규 · B<br>`sap-c02-w9-emr-deployment-models.svg` · EMR on EC2/EKS/Serverless 구조 차이 · 비교 · 「EMR 배포 모델」 뒤 · Y · 신규 · B |  |
| 9-4 | Lake Formation, 데이터 거버넌스, MSK | 0 | `sap-c02-w9-lakeformation-permission-layers.svg` · IAM + Lake Formation 이중 권한 평가(열·행 단위) · 구조 · 「왜 IAM·버킷 정책만으로는 부족한가」 뒤 · Y · 신규 · A<br>`sap-c02-w9-lakeformation-cross-account-ram.svg` · RAM 공유 + LF 교차 계정 데이터 레이크 · 구조 · 「Cross-Account Data Lake」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w9-msk-vs-kinesis.svg` · MSK vs Kinesis 구조·이식성 · 비교 · 「MSK vs Kinesis」 뒤 · Y · 신규 · C |  |
| 9-5 | Week 9 종합 복습 | 0 | `sap-c02-w9-data-architecture-overview.svg` · 수집→저장→처리→분석→시각화 한 장 도식 · 구조 · 「한 장으로 보는 데이터 아키텍처」 뒤 · Y · ASCII 교체 · A |  |

### Week 10

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 10-1 | SageMaker 심화 | 0 | `sap-c02-w10-ml-lifecycle-loop.svg` · 데이터→학습→배포→모니터링 순환 · 흐름 · 「ML 라이프사이클」 뒤 · Y · 신규 · A<br>`sap-c02-w10-inference-endpoint-four-types.svg` · Real-time/Serverless/Async/Batch 선택 축 · 비교 · 「추론 엔드포인트 4종」 뒤 · Y · 신규 · A<br>`sap-c02-w10-deployment-strategies.svg` · A/B·Canary·Shadow 트래픽 분기 · 비교 · 「배포 전략」 뒤 · Y · 신규 · B |  |
| 10-2 | Bedrock 심화 | 0 | `sap-c02-w10-rag-flow.svg` · 문서 임베딩→벡터 저장→질의 검색→프롬프트 증강→생성 · 흐름 · 「RAG 내부 동작」 뒤 · Y · 신규 · A<br>`sap-c02-w10-bedrock-kb-agents-guardrails.svg` · Knowledge Bases·Agents·Guardrails 관계 · 구조 · 「Knowledge Bases, Agents, Guardrail」 뒤 · Y · 신규 · B |  |
| 10-3 | Managed AI 서비스 심화 | 0 | `sap-c02-w10-sync-async-batch-calls.svg` · 동기/비동기/배치 호출 패턴(Textract 등) 흐름 비교 · 비교 · 「동기 vs 비동기 vs 배치」 뒤 · Y · 신규 · B |  |
| 10-4 | MLOps 심화 | 0 | `sap-c02-w10-mlops-retrain-pipeline.svg` · 드리프트 감지→재학습→레지스트리 승인→배포 루프 · 흐름 · 「완전 자동 MLOps 파이프라인」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w10-model-monitor-drift.svg` · 학습 기준선 vs 운영 데이터 편차 시간선 · 상태 · 「Model Monitor」 뒤 · Y · 신규 · B<br>`sap-c02-w10-feature-store-online-offline.svg` · Online/Offline Store와 Train-Serve Skew 방지 · 구조 · 「Feature Store」 뒤 · Y · 신규 · B |  |
| 10-5 | Week 10 종합 복습 | 0 | `sap-c02-w10-ml-ai-decision-flow.svg` · ML/AI 서비스 선택 의사결정 흐름 · 흐름 · 「의사결정 흐름」 뒤 · N · 신규 · C |  |

### Week 11

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 11-1 | KMS 심화 | 0 | `sap-c02-w11-envelope-encryption.svg` · CMK→데이터 키→데이터 암·복호화 흐름 · 흐름 · 「봉투 암호화」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w11-kms-permission-three-ways.svg` · Key Policy·IAM·Grant 3중 권한 평가 · 구조 · 「권한 모델」 뒤 · Y · 신규 · B<br>`sap-c02-w11-kms-multi-region-key.svg` · Primary/Replica 키 구조 · 구조 · 「Multi-Region Key」 뒤 · Y · ASCII 교체 · B |  |
| 11-2 | 탐지 3총사 | 0 | `sap-c02-w11-detection-trio-scope.svg` · Macie(S3 내용)/GuardDuty(행동)/Inspector(CVE) 시야 비교 · 비교 · 「한눈에」 뒤 · Y · 신규 · A<br>`sap-c02-w11-findings-aggregation.svg` · 탐지 결과→Security Hub→EventBridge 자동 대응 · 흐름 · 「통합 — Security Hub로 모으고」 뒤 · Y · ASCII 교체 · A |  |
| 11-3 | 통합 관제 | 0 | `sap-c02-w11-soc-architecture.svg` · Security Hub·Detective·Audit Manager·Config·CloudTrail Lake 통합 구조 · 구조 · 「통합 SOC 아키텍처」 뒤 · Y · ASCII 교체 · A |  |
| 11-4 | 엣지 보안 | 0 | `sap-c02-w11-edge-security-fullstack.svg` · CloudFront+WAF+Shield 앞단→ALB→VPC Network Firewall 계층 · 구조 · 「엣지 보안 풀스택 아키텍처」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w11-osi-threat-defense-map.svg` · OSI 계층별 위협과 방어 서비스 · 구조 · 「OSI 계층으로 보는 위협과 방어」 뒤 · Y · 신규 · B |  |
| 11-5 | 보안 종합 | 0 | - | 종합 복습. 4레이어 ASCII 존재, 11-1~11-4 그림 재사용 |

### Week 12

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 12-1 | Savings Plans·RI 전략 | 0 | `sap-c02-w12-sp-ri-application-order.svg` · 할인이 RI→SP 순으로 적용되는 매칭 흐름 [사실 확인 필요: 적용 순서] · 흐름 · 「적용 우선순위」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w12-commitment-flexibility-spectrum.svg` · Compute SP/EC2 Instance SP/Standard RI/Convertible RI 유연성↔할인율 · 비교 · 「Savings Plans 3종」 뒤 · Y · 신규 · B |  |
| 12-2 | Compute Optimizer·Rightsizing | 0 | `sap-c02-w12-auto-rightsizing-pipeline.svg` · 권고→승인→적용→검증 파이프라인 · 흐름 · 「자동 Rightsizing 파이프라인」 뒤 · Y · ASCII 교체 · B |  |
| 12-3 | Cost Explorer·Budgets·CUR | 0 | `sap-c02-w12-cost-data-layers.svg` · Cost Explorer/Budgets/CUR 세밀도 계층 · 구조 · 「비용 데이터의 세 계층」 뒤 · Y · 신규 · B<br>`sap-c02-w12-cur-analytics-pipeline.svg` · CUR→S3→Athena→QuickSight · 흐름 · 「CUR」 뒤 · Y · ASCII 교체 · A |  |
| 12-4 | 숨은 비용의 해부학 | 0 | `sap-c02-w12-nat-cost-paths.svg` · NAT Gateway vs VPC 엔드포인트 vs 퍼블릭 경로 트래픽 경로·과금 지점 · 비교 · 「NAT Gateway」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w12-multi-account-egress.svg` · 멀티 계정 중앙 egress 구조 · 구조 · 「아키텍처 다이어그램: 멀티 계정 환경에서 egress」 뒤 · Y · ASCII 교체 · A<br>`sap-c02-w12-s3-tier-lifecycle.svg` · S3 계층 간 전환 시간선 · 상태 · 「S3 스토리지 계층」 뒤 · Y · 신규 · B |  |
| 12-5 | 비용 최적화 종합 복습 | 0 | - | 종합 복습. 약정·Spot 수치/비교 중심이라 표로 충분 |

### Week 13

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 13-1 | Well-Architected Framework 개요 | 0 | `sap-c02-w13-wa-tool-workflow.svg` · 워크로드→검토→Milestone→개선 계획 · 흐름 · 「WA Tool의 내부 동작」 뒤 · N · ASCII 교체 · B |  |
| 13-2 | 운영 우수성·보안 기둥 심화 | 0 | `sap-c02-w13-shared-responsibility-boundary.svg` · AWS 책임 vs 고객 책임 경계(서비스 유형별) · 구조 · 「Security — 책임 공유 모델」 뒤 · N · ASCII 교체 · A<br>`sap-c02-w13-delegated-admin-multi-account.svg` · 위임 관리자와 일괄 통제 구조 · 구조 · 「멀티 계정 보안」 뒤 · Y · ASCII 교체 · B |  |
| 13-3 | 안정성·성능 효율성 기둥 심화 | 0 | `sap-c02-w13-caching-layers.svg` · CloudFront→API GW→ElastiCache→DB 캐싱 계층 · 구조 · 「캐싱 계층」 뒤 · Y · 신규 · A<br>`sap-c02-w13-retry-backoff-jitter.svg` · 지수 백오프+지터 시간 곡선(수치 없이) · 상태 · 「멱등성과 재시도」 뒤 · Y · 신규 · B |  |
| 13-4 | 비용·지속 가능성 기둥 심화 | 0 | - | 단위경제학·탄소 회계 개념 서술 중심, 비교는 표로 충분 |
| 13-5 | Well-Architected 종합 복습 | 0 | - | 종합 복습. WA 워크플로 ASCII 존재, 13-1 그림 재사용 |

### Week 14

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 14-1 | DR 4가지 전략과 RTO/RPO 매핑 | 0 | `sap-c02-w14-dr-strategies-spectrum.svg` · Backup&Restore→Pilot Light→Warm Standby→Active-Active (5-1과 공유) · 비교 · 「4가지 전략」 뒤 · Y · 신규 · A<br>`sap-c02-w14-sync-vs-async-replication.svg` · 동기 vs 비동기 복제와 RPO 시간선 · 상태 · 「동기 vs 비동기 복제」 뒤 · Y · 신규 · A<br>`sap-c02-w14-route53-failover-orchestration.svg` · Health Check→Failover 레코드→DR 리전 전환 · 흐름 · 「Route 53 기반 Failover」 뒤 · Y · 신규 · B |  |
| 14-2 | 백업 | 0 | `sap-c02-w14-vault-lock-modes.svg` · Governance→Compliance 모드 전환과 불가역 시점 · 상태 · 「Vault Lock」 뒤 · N · 신규 · B<br>`sap-c02-w14-backup-cross-region-account-copy.svg` · Cross-Region·Cross-Account Copy 구조 · 구조 · 「Cross-Region·Cross-Account Copy」 뒤 · Y · 신규 · B<br>`sap-c02-w14-backup-org-governance.svg` · Organizations Backup Policy 전파 · 구조 · 「멀티 계정 거버넌스」 뒤 · Y · ASCII 교체 · C |  |
| 14-3 | Resilience Hub·Fault Injection Simulator | 0 | `sap-c02-w14-fis-experiment-stop-condition.svg` · FIS 실험 실행과 Stop Condition(CloudWatch 알람)이 실험을 중단하는 흐름 · 흐름 · 「Stop Condition」 뒤 · Y · 신규 · A<br>`sap-c02-w14-resilience-hub-assess-loop.svg` · 앱 정의→평가→권고→검증 순환 · 흐름 · 「Resilience Hub」 뒤 · Y · 신규 · B |  |
| 14-4 | RDS·Aurora·DynamoDB Global의 DR | 0 | `sap-c02-w14-rds-multiaz-instance-vs-cluster.svg` · Instance(대기 1)와 Cluster(읽기 가능 대기 2) 비교 [사실 확인 필요] · 비교 · 「RDS Multi-AZ — Instance vs Cluster」 뒤 · Y · 신규 · A<br>`sap-c02-w14-aurora-storage-architecture.svg` · 컴퓨트와 분리된 공유 스토리지 볼륨(3 AZ) · 구조 · 「Aurora — 스토리지를 컴퓨트에서 분리」 뒤 · Y · 신규 · A<br>`sap-c02-w14-dynamodb-global-tables.svg` · Active-Active 쓰기와 충돌 해결 · 구조 · 「DynamoDB Global Tables」 뒤 · Y · 신규 · B |  |
| 14-5 | 복원력·DR 종합 복습 | 0 | - | 종합 복습. 14-1~14-4 그림 재사용, 키워드 매핑은 표 |

### Week 15

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 15-1 | 대기업 글로벌 ERP 마이그레이션 | 0 | `sap-c02-w15-erp-hybrid-multiaccount.svg` · 멀티 계정+DX/TGW 이중화 ERP 이전 구조 · 구조 · 「하이브리드 네트워크 — DX·TGW의 이중화 설계」 뒤 · Y · 신규 · A<br>`sap-c02-w15-data-sovereignty-scp.svg` · 리전 제한 SCP로 데이터 주권 강제 · 구조 · 「데이터 주권」 뒤 · Y · 신규 · B |  |
| 15-2 | 스타트업 빠른 성장·비용 최적화 | 0 | `sap-c02-w15-startup-serverless-stack.svg` · 서버리스 스타트업 스택(CloudFront·API GW·Lambda·DynamoDB) · 구조 · 「서버리스의 경제학」 뒤 · Y · 신규 · B |  |
| 15-3 | 금융 | 0 | `sap-c02-w15-inspection-vpc-central.svg` · 중앙 Inspection VPC 격리 구조 · 구조 · 「격리 네트워크 — Inspection VPC와 중앙 검사」 뒤 · Y · 신규 · A<br>`sap-c02-w15-kms-hsm-key-hierarchy.svg` · HSM 루트→KMS 키→데이터 키 계층 · 구조 · 「HSM과 KMS — 키 계층의 암호학」 뒤 · Y · 신규 · B<br>`sap-c02-w15-immutable-audit-log.svg` · 로그 아카이브 계정+S3 Object Lock · 구조 · 「감사 무결성」 뒤 · Y · 신규 · B |  |
| 15-4 | 미디어 | 0 | `sap-c02-w15-vod-vs-live-pipeline.svg` · VOD vs 라이브 스트리밍 파이프라인 비교 · 비교 · 「VOD vs 라이브」 뒤 · Y · 신규 · A<br>`sap-c02-w15-drm-license-flow.svg` · 플레이어→라이선스 서버→키 전달 흐름 [사실 확인 필요] · 흐름 · 「DRM」 뒤 · Y · 신규 · B |  |
| 15-5 | 정부·헬스케어 컴플라이언스 종합 | 0 | `sap-c02-w15-govcloud-isolation.svg` · 표준 파티션 vs GovCloud 격리 [사실 확인 필요] · 구조 · 「FedRAMP와 GovCloud」 뒤 · Y · 신규 · C |  |

### Week 16

| week-day | 일차 제목 | 기존 그림 | 제안 그림 (파일명 · 설명 · 유형 · 삽입 위치 · 언어무관 · ASCII 교체 · 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 16-1 | 도메인 1 종합 | 0 | - | 종합 복습. 거버넌스 ASCII 존재, w2·w3 그림 재사용 |
| 16-2 | 도메인 2 종합 | 0 | `sap-c02-w16-compute-abstraction-ladder.svg` · EC2→컨테이너→Fargate→Lambda 추상화 사다리 · 구조 · 「컴퓨트 — 추상화 사다리의 역사」 뒤 · Y · ASCII 교체 · B<br>`sap-c02-w16-availability-isolation-ladder.svg` · 인스턴스→AZ→Region→글로벌 격리 사다리 · 구조 · 「가용성 — 격리 경계의 사다리」 뒤 · Y · 신규 · B |  |
| 16-3 | 도메인 3 종합 | 0 | - | 종합 복습. Strangler Fig는 6-4 그림 재사용(ASCII 존재) |
| 16-4 | 도메인 4 종합 | 0 | `sap-c02-w16-bluegreen-canary-deploy.svg` · Blue/Green vs Canary 트래픽 전환 비교 · 비교 · 「배포 — Blue/Green · Canary와 점진 위험 분산」 뒤 · Y · 신규 · A<br>`sap-c02-w16-error-budget-slo.svg` · SLI/SLO/오류 예산 소진 시간선 · 상태 · 「관측성 — 측정 가능해야 개선 가능하다」 뒤 · N · 신규 · C |  |
| 16-5 | 최종 종합 | 0 | - | 시험 전략·모의고사 중심, 구조/흐름 개념 없음 |

---

# 자격증: dop-c02

### DOP-C02 시각 자료 후보 조사 (읽기 전용)

- 일차 수: 80 / 기존 그림: 1 (week12/day3 circuit-breaker-states.svg; public/diagrams 에 dop-c02 접두 파일 없음) / 제안 총 129개 (평균 1.61/일)
- 우선순위: A 52 / B 61 / C 16
- 언어 중립(SVG 1벌로 한·영 공용): 121/129 = 93%  (한국어 설명 글자 필요 N: 8개)
- 영어 페이지(content/en/dop-c02): 없음 -> N 항목도 당장은 한국어 1벌이면 됨
- 방법: 일차별 `##` 제목과 코드블록 ASCII 도식(줄 수)만 확인, 본문 전체는 읽지 않음. 따라서 삽입 위치(섹션명)는 제목 기준 추정이며 구현 시 본문 확인 필요. 파일명은 `dop-c02-<표기>.svg`(표에서는 접두 생략).
- '사실 확인 필요'는 해당 이름·숫자를 그리기 전 공식 문서 대조. 그림에 한도·숫자는 넣지 않는 것을 원칙으로 함.
- 교체 열 `Y(ASCII n줄)`: 해당 섹션에 ASCII 도식이 이미 있음. 지우지 않고 SVG 추가(content-format 규칙), 품질 낮으면 교체 검토.
- 중복 방지: CDK 합성은 7-2, Version/Alias 구조는 4-3, OU·Hub-Spoke는 1-4·5-2 그림을 이후 일차가 재사용.

### Week 1

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 1-1 | DevOps 운영 모델: CALMS와 DORA | 0 | w1-dora-four-metrics / DORA 4지표를 속도(배포빈도·리드타임)와 안정성(변경실패율·복구시간) 두 묶음으로 배치 / 구조 / 'DORA 4 metrics' 뒤 / Y(영문 용어만) / N / B |  |
| 1-2 | Well-Architected 6 렌즈 | 0 | - | 6개 기둥은 나열형이라 표로 충분, trade-off도 서술 위주 |
| 1-3 | AWS DevOps 도구 지도 | 0 | w1-sdlc-tool-map / SDLC 6단계를 Code* 및 운영 도구에 대응시킨 가로 흐름 / 흐름 / 'SDLC 6단계와 도구 매핑' 뒤 / Y / Y(ASCII 9줄) / A |  |
| 1-4 | 멀티 계정 전략 | 0 | w1-ou-structure / 권장 OU 계층(Security/Infra/Workloads 등)과 SCP 상속 방향 / 구조 / '일반적인 OU 구조' 뒤 / Y / Y(ASCII 15줄) / A<br>w1-cross-account-assumerole / Tooling 계정에서 STS AssumeRole로 대상 계정 접근하는 흐름 / 흐름 / 'Cross-Account 패턴' 뒤 / Y / Y(ASCII 6줄) / B |  |
| 1-5 | Week 1 종합 | 0 | - | 복습·시나리오 문제 중심, 새 개념 없음 |

### Week 2

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 2-1 | CodeCommit 심화 | 0 | w2-codecommit-cross-account / Hub/Spoke 크로스 계정 CodeCommit 접근(Role 위임, 저장소 계정 vs 파이프라인 계정) / 구조 / '크로스 계정 CodeCommit' 뒤 / Y / N / B |  |
| 2-2 | GitHub Actions와 AWS OIDC | 0 | w2-github-oidc-flow / GitHub OIDC 토큰 발급 -> STS AssumeRoleWithWebIdentity -> 임시 자격 증명 순서 / 흐름 / 'OIDC 페더레이션이 동작하는 정확한 순서' 뒤 / Y / N / A |  |
| 2-3 | CodeArtifact와 공급망 보안 | 0 | w2-codeartifact-upstream-resolution / 패키지 요청이 Repository->upstream->External Connection 순으로 해석되고 캐시되는 흐름 / 흐름 / 'Upstream과 External Connection' 뒤 / Y / N / A<br>w2-dependency-confusion / Dependency Confusion 공격 경로 vs package origin controls 차단 비교 / 비교 / 'Dependency Confusion' 뒤 / Y / Y(ASCII 6줄) / B |  |
| 2-4 | DevSecOps Shift Left | 0 | w2-shift-left-pipeline / 커밋~배포 단계별 보안 검사(CodeGuru·Signer·Inspector 등) 배치 / 흐름 / '4. DevSecOps Shift-Left 파이프라인' 뒤 / Y / Y(ASCII 32줄) / A<br>w2-lambda-code-signing / Signer 서명 -> Lambda 배포 시 서명 검증 흐름 / 흐름 / 'Lambda Code Signing 전체' 뒤 / Y / Y(ASCII 18줄) / B |  |
| 2-5 | Week 2 종합 | 0 | - | 복습·컴팩트 정리 위주 |

### Week 3

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 3-1 | buildspec.yml 구조 | 0 | w3-buildspec-phase-order / install->pre_build->build->post_build->artifacts 순서와 실패 시 흐름(finally 실행 규칙은 사실 확인 필요) / 흐름 / '페이즈 실행 순서와 실패 처리' 뒤 / Y / Y(ASCII 4줄) / B |  |
| 3-2 | 빌드 속도: 캐시·병렬·컴퓨트 | 0 | w3-build-batch-graph / Build Batch 의존 그래프(build-graph)로 병렬/직렬 빌드가 풀리는 모습 / 구조 / 'Build Batch: 의존 그래프로 보는' 뒤 / Y / N / B<br>w3-cache-modes / S3 vs Local(Docker layer/source/custom) 캐시 적중 위치 비교 / 비교 / 'CodeBuild 캐시 모드 4종' 뒤 / Y / N / C |  |
| 3-3 | 시크릿 관리: Secrets Manager vs Parameter Store | 0 | w3-codebuild-secret-injection / CodeBuild 서비스 역할이 env 블록의 SM/PS 참조를 빌드 시작 시 주입하는 경로 / 흐름 / 'CodeBuild 자동 주입' 뒤 / Y / N / C |  |
| 3-4 | VPC CodeBuild·커스텀 이미지·Graviton | 0 | w3-vpc-codebuild-network / VPC 안 CodeBuild ENI, 프라이빗 서브넷에서 NAT vs VPC Endpoint 외부 접근 경로 비교 / 구조 / 'VPC CodeBuild: ENI 기반' 뒤 / Y / Y(3-5의 VPC 모드 ASCII 9줄과 유사) / A |  |
| 3-5 | Week 3 복습 | 0 | - | 복습 일차이며 VPC 모드 도식은 3-4 그림으로 대체 |

### Week 4

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 4-1 | In-place vs Blue/Green, AppSpec | 0 | w4-inplace-vs-bluegreen / 같은 인스턴스를 갱신하는 In-place와 새 환경으로 트래픽을 옮기는 Blue/Green 나란히 비교 / 비교 / 'In-place vs Blue/Green' 뒤 / Y / N / A<br>w4-ec2-bluegreen-flow / EC2 Blue/Green 단계: Green 프로비저닝->배포->트래픽 전환->Blue 종료 / 흐름 / 'EC2 Blue/Green 배포 흐름' 뒤 / Y / Y(ASCII 8줄) / B |  |
| 4-2 | EC2/온프렘 배포 + Auto Scaling | 0 | w4-appspec-hook-order / EC2/온프렘 AppSpec 훅 순서(ApplicationStop~ValidateService)와 건너뛰는 이벤트 / 흐름 / 'AppSpec Hook 실행 순서' 뒤 / Y / Y(ASCII 21줄) / A<br>w4-asg-codedeploy-scaleout / ASG scale-out 시 새 인스턴스가 최신 리비전을 자동으로 받는 흐름(Lifecycle Hook 포함) / 흐름 / 'ASG와 CodeDeploy 통합' 뒤 / Y / Y(ASCII 9줄) / B |  |
| 4-3 | Lambda 배포: Linear/Canary/AllAtOnce | 0 | w4-lambda-version-alias / $LATEST·불변 Version·Alias 포인터 관계 / 구조 / 'Lambda Version과 Alias의 관계' 뒤 / Y / Y(ASCII 23줄) / A<br>w4-lambda-traffic-hooks / Pre/Post Traffic Hook이 끼는 Alias 트래픽 이동 순서 / 흐름 / 'Pre/Post Traffic Hook' 뒤 / Y / Y(ASCII 9줄) / B |  |
| 4-4 | ECS Blue/Green + CodeDeploy | 0 | w4-ecs-bluegreen-7steps / ALB 리스너·타깃그룹 두 개로 진행되는 ECS Blue/Green 단계(Hook 위치 포함) / 흐름 / 'ECS Blue/Green 배포 흐름' 뒤 / Y / Y(ASCII 34줄) / A |  |
| 4-5 | Week 4 복습 | 0 | - | 표·매트릭스 위주 복습, 새 그림은 4-1~4-4에서 해결 |

### Week 5

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 5-1 | CodePipeline 구조 | 0 | w5-pipeline-hierarchy / Pipeline->Stage->Action->Artifact 계층과 실행 단위 / 구조 / 'Pipeline 계층 구조' 뒤 / Y / Y(ASCII 20줄) / A<br>w5-artifact-flow / Action 간 Artifact가 S3(KMS)를 거쳐 전달되는 순서 / 흐름 / '실제 동작 흐름' 뒤 / Y / Y(ASCII 21줄) / B |  |
| 5-2 | 멀티 계정 파이프라인 | 0 | w5-hub-spoke-roles / Tooling(Hub)->Spoke 계정의 Action Role/CFN Exec Role/아티팩트 버킷·KMS 권한 4종 / 구조 / 'Hub-Spoke 패턴' 뒤 / Y / Y(ASCII 19줄) / A<br>w5-confused-deputy / Confused Deputy 공격과 ExternalId/조건키 방어 비교 / 비교 / 'Confused Deputy 문제' 뒤 / Y / N / C |  |
| 5-3 | Action Providers: Lambda·Step Functions·Manual Approval | 0 | w5-stepfunctions-action-callback / Step Functions Action이 Lambda 제한 시간을 넘어 비동기로 대기·재개하는 흐름(Lambda Invoke와 대비) / 비교 / 'Step Functions Action' 뒤 / Y / N / B |  |
| 5-4 | 동적 파이프라인: V2 변수·트리거·Execution Mode | 0 | w5-execution-modes / SUPERSEDED/QUEUED/PARALLEL 실행 모드에서 동시 실행이 처리되는 타임라인 / 상태 / 'Execution Mode' 뒤 / Y / Y(ASCII 24줄) / A<br>w5-stage-conditions / Stage 조건(beforeEntry/onSuccess/onFailure) 평가 시점 / 흐름 / 'Stage 조건' 뒤 / Y / N / C |  |
| 5-5 | Week 5 복습 | 0 | w5-concept-map / CodePipeline 핵심 개념 지도 / 구조 / 'Week 5 핵심 개념 지도' 뒤 / Y / Y(ASCII 35줄) / C |  |

### Week 6

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 6-1 | ECR | 0 | w6-ecr-pull-through-cache / 외부 레지스트리 요청이 ECR에 캐시되는 Pull Through Cache 흐름(첫 요청/이후) / 흐름 / 'Pull Through Cache' 뒤 / Y / Y(ASCII 8줄) / B |  |
| 6-2 | ECS 자동 배포 | 0 | w6-pipeline-ecs-architecture / CodePipeline->CodeBuild->ECR->imagedefinitions.json->ECS 전체 흐름 / 흐름 / '실전 아키텍처: CodePipeline + ECS' 뒤 / Y / Y(ASCII 30줄) / A<br>w6-ecs-rolling-percent / minimumHealthyPercent/maximumPercent에 따른 Rolling 교체 단계 / 상태 / 'Rolling 배포 vs Blue/Green' 뒤 / Y / N / B |  |
| 6-3 | EKS CI/CD: GitOps·ArgoCD | 0 | w6-push-vs-pull / Push 기반(CI가 클러스터 자격 보유) vs Pull 기반(클러스터 내 에이전트가 Git을 당김) 신뢰 경계 비교 / 비교 / 'Push-based vs Pull-based' 뒤 / Y / N / A<br>w6-eks-gitops-architecture / Git->CI(ECR)->ArgoCD 4개 컴포넌트->클러스터 완전한 GitOps 구조 / 구조 / '아키텍처 다이어그램: 완전한 EKS GitOps' 뒤 / Y / Y(ASCII 16+55줄) / A<br>w6-irsa-vs-pod-identity / IRSA(OIDC provider) vs EKS Pod Identity(agent) 자격 증명 경로 / 비교 / 'IRSA vs EKS Pod Identity' 뒤 / Y / N / B |  |
| 6-4 | App Runner와 ECS Copilot | 0 | w6-app-runner-vpc / App Runner VPC Connector(outbound)와 Private Endpoint(inbound) 위치 / 구조 / 'App Runner VPC 통합' 뒤 / Y / N / B<br>w6-abstraction-spectrum / App Runner·Fargate·EKS 사용자 관리 범위 스펙트럼 / 비교 / 'App Runner vs ECS Fargate vs EKS' 뒤 / N / N / C |  |
| 6-5 | Week 6 복습 | 0 | w6-cloudtrail-container-trigger / CloudTrail->EventBridge->파이프라인 컨테이너 배포 트리거 경로 / 흐름 / 'CloudTrail 기반 컨테이너 CI/CD 트리거' 뒤 / Y / N / C |  |

### Week 7

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 7-1 | AWS SAM | 0 | w7-sam-transform / SAM 템플릿이 Transform으로 CloudFormation 리소스로 펼쳐지는 과정 / 흐름 / 'SAM이 CloudFormation Macro로 설계된' 뒤 / Y / N / A<br>w7-sam-deploymentpreference / DeploymentPreference가 CodeDeploy App·Alias·Alarm으로 확장되는 구조 / 구조 / 'DeploymentPreference' 뒤 / Y / N / B |  |
| 7-2 | Serverless Framework와 CDK | 0 | w7-cdk-synth-flow / CDK 코드->synth->CloudFormation 템플릿->deploy 모델 / 흐름 / 'CDK의 합성 모델' 뒤 / Y / N / A<br>w7-cdk-construct-levels / L1/L2/L3 Construct 추상화 계층 / 구조 / 'Construct Hierarchy' 뒤 / Y / Y(ASCII 29줄) / B |  |
| 7-3 | Lambda Version과 Alias | 0 | w7-alias-canary-shift / CodeDeploy가 Alias 가중치를 이동시키는 시점별 상태(10%->100%) / 상태 / 'CodeDeploy가 Alias를 어떻게 시프트' 뒤 / Y / Y(ASCII 13줄) / A<br>w7-apigw-alias-integration / API Gateway가 Alias를 가리키는 두 방식 비교(직접 ARN vs stage 변수) / 비교 / 'API Gateway가 Alias를 가리키는' 뒤 / Y / N / B |  |
| 7-4 | Step Functions | 0 | w7-tasktoken-callback / TaskToken 콜백 패턴: 상태 대기->외부 시스템->SendTaskSuccess / 흐름 / 'TaskToken' 뒤 / Y / Y(ASCII 8줄) / A<br>w7-retry-catch / Retry->Catch 평가 순서와 폴백 상태 전이 / 흐름 / 'Retry & Catch' 뒤 / Y / N / B<br>w7-distributed-map / Distributed Map의 자식 워크플로 팬아웃(S3 입력) / 구조 / 'Distributed Map' 뒤 / Y / N / C |  |
| 7-5 | Week 7 복습 | 0 | w7-serverless-cicd-flow / 서버리스 CI/CD 다섯 축 통합 흐름 / 흐름 / '축 5: 통합 흐름' 뒤 / Y / Y(ASCII 15줄) / B |  |

### Week 8

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 8-1 | CloudFormation 고급 | 0 | w8-nested-vs-crossstack / Nested Stack(부모-자식) vs Cross-Stack(Export/ImportValue) 구조 비교 / 비교 / 'Nested Stack과 Cross-Stack' 뒤 / Y / N / A<br>w8-export-in-use / Export가 Import 중일 때 삭제·변경이 막히는 의존 관계 / 상태 / 'Export가 사용 중일 때' 뒤 / Y / N / B |  |
| 8-2 | StackSets | 0 | w8-stacksets-structure / 관리 계정 StackSet->대상 계정·리전의 Stack Instance 구조(권한 모델 두 가지) / 구조 / 'StackSets가 풀려는 문제' 뒤 / Y / Y(ASCII 11줄) / A<br>w8-stacksets-operation-prefs / 리전 순서·동시 계정 수·실패 허용치에 따른 배포 진행 타임라인(파라미터명은 사실 확인 필요) / 상태 / 'Operation Preferences' 뒤 / Y / N / B |  |
| 8-3 | Custom Resource·Hooks·Change Set | 0 | w8-custom-resource-sequence / CFN->Lambda 호출->ResponseURL(S3 presigned)로 응답하는 순서 / 흐름 / 'Custom Resource Lambda의 응답' 뒤 / Y / N / A<br>w8-physical-id-replacement / PhysicalResourceId 변경이 교체(Create 후 Delete)로 이어지는 흐름 / 상태 / 'PhysicalResourceId' 뒤 / Y / Y(ASCII 10줄) / B<br>w8-changeset-cicd / Change Set 생성->검토(Manual Approval)->실행 파이프라인 / 흐름 / 'Change Set + CI/CD' 뒤 / Y / N / B |  |
| 8-4 | CDK·CDK Pipelines·Terraform | 0 | w8-cdk-pipelines-selfmutate / CDK Pipelines Self-mutate 단계가 파이프라인 자신을 갱신하는 루프 / 흐름 / 'CDK Pipelines — self-mutating' 뒤 / Y / Y(ASCII 9줄) / A<br>w8-cdk-bootstrap / CDK Bootstrap이 만드는 스테이징 버킷·역할과 크로스 계정 신뢰 / 구조 / 'CDK Bootstrap' 뒤 / Y / N / B |  |
| 8-5 | Week 8 통합 | 0 | - | 통합 비교표·시나리오 풀이 전략 중심 |

### Week 9

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 9-1 | Systems Manager: Run Command·Session Manager·Patch | 0 | w9-ssm-agent-pull / SSM Agent가 아웃바운드로 SSM에 연결해 인바운드 포트 없이 명령·세션을 받는 구조(SSH/Bastion과 비교) / 비교 / 'SSM Agent — 왜 push가 아니' 뒤 / Y / N / A<br>w9-patch-manager-flow / Patch Baseline·Maintenance Window·Patch Group이 맞물리는 패칭 흐름 / 흐름 / 'Patch Manager' 뒤 / Y / N / B |  |
| 9-2 | State Manager·Inventory·Compliance | 0 | w9-inventory-data-sync / Inventory 수집->Resource Data Sync->S3->Athena/QuickSight 흐름 / 흐름 / 'Resource Data Sync' 뒤 / Y / N / B<br>w9-state-manager-loop / Association이 주기적으로 원하는 상태를 재적용하고 Compliance로 보고하는 루프 / 상태 / 'State Manager' 뒤 / Y / N / B |  |
| 9-3 | AppConfig | 0 | w9-appconfig-five-elements / Application·Environment·Configuration Profile·Deployment Strategy·Deployment 5요소 관계 / 구조 / 'AppConfig 5요소' 뒤 / Y / Y(ASCII 4줄) / A<br>w9-appconfig-deploy-timeline / 배포 기간·성장 비율·Bake time 타임라인과 알람 롤백 지점 / 상태 / 'Deployment Strategy' 뒤 / Y / Y(ASCII 8줄) / A<br>w9-appconfig-lambda-extension / Lambda Extension이 localhost 로컬 캐시에서 설정을 읽는 경로(포트 번호는 사실 확인 필요) / 흐름 / 'Lambda Extension' 뒤 / Y / N / B |  |
| 9-4 | Parameter Store·Secrets Manager 회전 | 0 | w9-rotation-four-steps / 회전 4단계 Lambda(create/set/test/finish)와 AWSPENDING->AWSCURRENT 스테이징 레이블 이동 / 흐름 / 'AWSCURRENT와 AWSPENDING' 뒤 / Y / Y(ASCII 8줄) / A<br>w9-single-vs-multi-user / Single User(짧은 장애 창) vs Alternating/Multi User(무중단) 회전 비교 / 비교 / 'Single User vs Multi User' 뒤 / Y / Y(ASCII 10줄) / A<br>w9-envelope-encryption / KMS 봉투 암호화와 Cross-Account 시크릿 접근 시 키 정책 경로 / 흐름 / 'KMS와 봉투 암호화' 뒤 / Y / Y(ASCII 8줄) / B |  |
| 9-5 | Week 9 종합 | 0 | w9-ops-automation-map / 운영 자동화 도구 선택 지도(SSM·AppConfig·SM/PS) / 구조 / '한 장으로 보는 Week 9' 뒤 / Y / Y(ASCII 7줄) / C |  |

### Week 10

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 10-1 | CloudWatch Metrics·알람 | 0 | w10-alarm-evaluation / Period·Evaluation Periods·Datapoints to Alarm(M of N) 평가 윈도우 상태 변화 / 상태 / '알람 평가 모델' 뒤 / Y / N / A<br>w10-composite-alarm / Composite Alarm이 하위 알람을 AND/OR로 묶어 노이즈를 줄이는 구조 / 구조 / 'Composite Alarm' 뒤 / Y / N / B |  |
| 10-2 | CloudWatch Logs | 0 | w10-subscription-filter-fanout / Log Group->Subscription Filter->Kinesis/Firehose/Lambda/OpenSearch 및 Cross-Account Destination / 구조 / 'Subscription Filter' 뒤 / Y / N / A<br>w10-metric-filter-alarm / 로그 패턴->Metric Filter->Metric->Alarm->SNS 흐름 / 흐름 / 'Metric Filter' 뒤 / Y / N / B |  |
| 10-3 | Container/Lambda Insights·EMF | 0 | w10-emf-flow / EMF JSON 로그 한 줄이 CloudWatch Logs를 거쳐 메트릭으로 추출되는 경로 / 흐름 / 'EMF' 뒤 / Y / N / A<br>w10-container-insights-collection / EKS/ECS에서 CloudWatch Agent·ADOT가 성능 로그를 수집하는 구조 / 구조 / 'Container Insights' 뒤 / Y / N / B |  |
| 10-4 | Synthetics·RUM·Evidently | 0 | w10-active-vs-passive / 능동(Synthetics canary) vs 수동(RUM) 측정 위치와 시점 비교 / 비교 / '능동 vs 수동' 뒤 / N / N / A<br>w10-evidently-experiment / Evidently launch vs experiment, 트래픽 분할 구조 / 구조 / 'CloudWatch Evidently' 뒤 / Y / N / C |  |
| 10-5 | Week 10 종합 | 0 | w10-incident-lifecycle / 탐지->알람->통지->대응->회고 인시던트 라이프사이클에 각 서비스 매핑 / 흐름 / '인시던트 라이프사이클' 뒤 / N / N / B |  |

### Week 11

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 11-1 | X-Ray | 0 | w11-trace-model / Trace->Segment->Subsegment 계층과 Trace Header 전파 / 구조 / 'Trace ID와 컨텍스트 전파' 뒤 / Y / N / A<br>w11-service-map / Service Map 인과 그래프 읽는 법(노드 색·에지) / 구조 / 'Service Map' 뒤 / Y / Y(ASCII 4줄) / B<br>w11-xray-daemon-path / SDK->Daemon(UDP)->X-Ray API 전송 경로(포트 번호는 사실 확인 필요) / 흐름 / 'X-Ray Daemon' 뒤 / Y / N / C |  |
| 11-2 | X-Ray 샘플링 | 0 | w11-reservoir-sampling / 초당 Reservoir 소진 후 Fixed Rate 적용되는 샘플링 알고리즘 타임라인 / 상태 / 'Reservoir 샘플링' 뒤 / Y / N / A<br>w11-sampling-rule-priority / 샘플링 규칙 우선순위 평가(낮은 숫자 우선) 흐름 / 흐름 / '샘플링 규칙의 우선순위' 뒤 / Y / Y(ASCII 4줄) / C |  |
| 11-3 | ADOT·OpenTelemetry | 0 | w11-otel-collector-pipeline / Collector의 receivers->processors->exporters 파이프라인과 신호 3종 / 구조 / 'Collector 파이프라인' 뒤 / Y / N / A<br>w11-adot-deployment-forms / Lambda 레이어·EKS DaemonSet/Sidecar·EC2 Agent 배포 형태 / 구조 / 'ADOT의 배포 형태' 뒤 / Y / N / B |  |
| 11-4 | OpenSearch·AMP·AMG | 0 | w11-log-ingest-paths / 로그가 CloudWatch->Firehose/Subscription->OpenSearch로 적재되는 경로들 / 흐름 / '로그 적재 경로' 뒤 / Y / Y(ASCII 6줄) / A<br>w11-amp-amg-stack / Prometheus remote_write->AMP->AMG(다중 데이터소스) 구성 / 구조 / 'AMP — 관리형 Prometheus' 뒤 / Y / N / B<br>w11-inverted-index / 역인덱스 구조(용어->문서 목록) / 구조 / '역인덱스' 뒤 / N / Y(ASCII 9줄) / C |  |
| 11-5 | Week 11 종합 | 0 | w11-observability-decision-tree / 로그·메트릭·추적 서비스 선택 의사결정 트리 / 구조 / '의사결정 트리' 뒤 / N / Y(ASCII 14줄) / B |  |

### Week 12

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 12-1 | EventBridge | 0 | w12-eventbus-routing / Default/Custom/Partner 버스와 교차 계정·리전 라우팅 / 구조 / 'Event Bus 3종과 멀티 계정' 뒤 / Y / N / A<br>w12-rule-target-dlq / Event->Rule->Target 전달, 재시도와 DLQ 경로 / 흐름 / '전달 보장과 안전망' 뒤 / Y / N / B<br>w12-pipes / Pipes: Source->Filter->Enrichment->Target / 구조 / 'EventBridge Pipes' 뒤 / Y / Y(ASCII 4줄) / B |  |
| 12-2 | SSM Automation | 0 | w12-detect-to-automation / 탐지(Alarm/Config)->EventBridge->Automation(승인 포함) 복구 흐름 / 흐름 / 'EventBridge → Automation' 뒤 / Y / N / A<br>w12-multi-account-automation / 관리 계정에서 다계정·다리전 Automation 실행 구조 / 구조 / 'Multi-Account Automation' 뒤 / Y / N / B |  |
| 12-3 | Auto-Healing | 1 | w12-sfn-recovery-workflow / 복잡한 복구를 Step Functions로 오케스트레이션(진단->조치->검증->에스컬레이션) / 흐름 / '복잡한 복구는 워크플로로' 뒤 / Y / Y(ASCII 9줄) / B |  |
| 12-4 | ChatOps·Incident Manager | 0 | w12-chatbot-architecture / SNS/EventBridge->AWS Chatbot->Slack/Teams, 채널에서 명령 실행(Guardrail 포함) / 흐름 / 'AWS Chatbot' 뒤 / Y / N / A<br>w12-incident-manager-flow / Response Plan->Engagement->Escalation->Runbook->Post-incident analysis / 흐름 / 'AWS Incident Manager' 뒤 / N / N / B |  |
| 12-5 | Week 12 통합 | 0 | w12-incident-automation-flow / 인시던트 자동화 전체 흐름(탐지·라우팅·복구·통지) / 흐름 / 'Week 12 핵심을 하나의 흐름' 뒤 / Y / Y(ASCII 24줄) / B |  |

### Week 13

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 13-1 | Multi-AZ 고가용성 | 0 | w13-multiaz-vs-aurora / RDS Multi-AZ(동기 미러) vs Aurora(공유 스토리지 6복사본) 구조 비교 / 비교 / 'Aurora — 복제를 스토리지 계층으로' 뒤 / Y / Y(ASCII 6줄) / A<br>w13-multiaz-db-cluster / Multi-AZ DB Cluster(Writer+Reader 2개, 읽기 가능 standby) 구조 / 구조 / 'RDS Multi-AZ DB Cluster' 뒤 / Y / N / B<br>w13-rds-proxy-failover / RDS Proxy가 페일오버 중 연결을 유지하는 모습 / 상태 / 'RDS Proxy' 뒤 / Y / N / B |  |
| 13-2 | 멀티 리전 복원력 | 0 | w13-active-active-vs-passive / Active-Active vs Active-Passive 트래픽·데이터 흐름 비교 / 비교 / 'Active-Active와 Active-Passive' 뒤 / Y / Y(ASCII 20줄) / A<br>w13-route53-failover / Route 53 헬스체크 기반 페일오버/가중치 라우팅 흐름 / 흐름 / 'DNS는 어떻게 라우팅을 결정' 뒤 / Y / N / B<br>w13-global-db-write-topology / Aurora Global(단일 Writer) vs DynamoDB Global Tables(다중 Writer) 쓰기 구조 / 비교 / 'DynamoDB Global Tables' 뒤 / Y / N / A |  |
| 13-3 | DR 4종 전략 | 0 | w13-dr-strategy-spectrum / Backup&Restore->Pilot Light->Warm Standby->Multi-Site: RTO/RPO 낮아짐·비용 높아짐 스펙트럼 / 비교 / '4종 전략 매트릭스' 뒤 / Y / N / A<br>w13-dr-region-contents / 전략별 DR 리전에 상시 떠 있는 것/기동하는 것 비교 / 구조 / 'Pilot Light' 뒤 / Y / N / A<br>w13-rto-rpo-timeline / 장애 시점 기준 RPO(과거)·RTO(미래) 타임라인 / 상태 / 'RTO와 RPO' 뒤 / Y / Y(ASCII 4줄) / B |  |
| 13-4 | 복원력 검증: Resilience Hub·FIS | 0 | w13-fis-experiment / FIS 실험 템플릿(Target·Action)과 Stop Condition 알람으로 중단 / 흐름 / 'AWS FIS' 뒤 / Y / N / A<br>w13-chaos-loop / 가설->실험->관찰->개선 반복 루프 / 흐름 / '주기적 자동화' 뒤 / N / Y(ASCII 10줄) / C |  |
| 13-5 | Week 13 종합 | 0 | - | 경계 비교표·시나리오 중심, 새 그림은 13-1~13-3에서 해결 |

### Week 14

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 14-1 | GuardDuty와 자동 격리 | 0 | w14-guardduty-auto-isolation / Finding->EventBridge->Lambda/SSM로 SG 교체·스냅샷·격리하는 흐름 / 흐름 / '자동 격리 응답 패턴' 뒤 / Y / Y(ASCII 11줄) / A<br>w14-guardduty-data-sources / CloudTrail·VPC Flow Logs·DNS Logs 등 데이터 소스->GuardDuty->Finding / 구조 / 'GuardDuty 데이터 소스' 뒤 / Y / N / B |  |
| 14-2 | Security Hub | 0 | w14-securityhub-aggregation / Delegated Admin 다계정 + Aggregation Region 다리전 집계 구조 / 구조 / '멀티 계정 집계 / 멀티 리전 집계' 뒤 / Y / N / A<br>w14-securityhub-remediation / 자동 수정 세 갈래 경로 비교(사실 확인 필요: 세 갈래의 정확한 구분) / 비교 / '자동 수정 — 세 갈래 길' 뒤 / Y / N / B |  |
| 14-3 | AWS Config | 0 | w14-config-closed-loop / 기록(CI)->Rule 평가->NON_COMPLIANT->Auto-Remediation(SSM)->재평가 폐루프 / 흐름 / 'Auto-Remediation' 뒤 / Y / N / A<br>w14-config-aggregator / Aggregator가 다계정·다리전 구성을 한 계정에 모으는 구조 / 구조 / 'Aggregator' 뒤 / Y / N / C |  |
| 14-4 | Audit Manager·Macie·Inspector | 0 | w14-audit-manager-evidence / Control->자동 Evidence 수집->Assessment Report 흐름 / 흐름 / 'AWS Audit Manager' 뒤 / Y / N / B |  |
| 14-5 | Week 14 종합 | 0 | w14-security-automation-bigpicture / 탐지(GuardDuty)·집계(Security Hub)·평가(Config)·증거(Audit Manager) 맞물림 / 구조 / '큰 그림 — 다섯 조각' 뒤 / Y / Y(ASCII 28줄) / B |  |

### Week 15

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 15-1 | 멀티 계정 엔터프라이즈 CI/CD | 0 | w15-service-catalog-selfservice / Service Catalog 포트폴리오 공유->자기서비스 프로비저닝 흐름 / 흐름 / 'Service Catalog' 뒤 / Y / N / B<br>w15-governance-gates / 파이프라인에 박힌 거버넌스 게이트(정적 분석·cfn-guard·승인) / 흐름 / '거버넌스 게이트' 뒤 / Y / Y(ASCII 12줄) / B |  |
| 15-2 | 하이브리드 CI/CD | 0 | w15-pull-vs-push-firewall / 방화벽 환경에서 Push(인바운드 필요) vs Pull(아웃바운드만) 비교 / 비교 / 'Pull vs Push' 뒤 / Y / N / A<br>w15-hybrid-topology / 온프렘<->Direct Connect/VPN<->VPC 엔드포인트 연결 토폴로지 / 구조 / '네트워크 토폴로지' 뒤 / Y / N / B<br>w15-roles-anywhere / IAM Roles Anywhere: 인증서->CreateSession->임시 자격 증명 / 흐름 / 'IAM Roles Anywhere' 뒤 / Y / Y(ASCII 4줄) / A |  |
| 15-3 | 대규모 ECS/EKS 운영 | 0 | w15-karpenter-vs-ca / Karpenter(Pending 파드->직접 인스턴스 선택) vs Cluster Autoscaler(ASG) 비교 / 비교 / 'Karpenter' 뒤 / Y / N / B |  |
| 15-4 | 서버리스 대규모 인시던트 자동 대응 | 0 | w15-eventbridge-sfn-runbook / EventBridge 신호->Step Functions Runbook(진단·복구·검증) / 흐름 / 'Step Functions로 Runbook' 뒤 / Y / Y(ASCII 14줄) / A<br>w15-human-automation-escalation / 자동 해결 실패 시 사람 에스컬레이션·승인 분기 / 흐름 / '사람-자동화 협력' 뒤 / N / N / B |  |
| 15-5 | Week 15 종합 | 0 | - | 단서->정답 매핑표·풀이 전략 중심 |

### Week 16

| week-day | 일차 제목 | 기존 그림 수 | 제안 그림 (파일 / 내용 / 유형 / 삽입 위치 / 언어중립 / ASCII교체 / 우선순위) | 0개인 이유 |
|---|---|---|---|---|
| 16-1 | 도메인 1·2 통합 복습 | 0 | w16-d1d2-integrated-flow / SDLC 자동화+IaC 통합 흐름(소스->빌드->서명->IaC->배포) / 흐름 / '39%를 하나로 — 통합 흐름' 뒤 / Y / Y(ASCII 17줄) / B |  |
| 16-2 | 도메인 3·4 통합 복습 | 0 | w16-multi-account-observability / 멀티 계정 관찰성: 소스 계정 신호->중앙 관찰성 계정 / 구조 / '멀티 계정 관찰성' 뒤 / Y / Y(ASCII 13줄) / B |  |
| 16-3 | 도메인 5·6 통합 복습 | 0 | w16-event-driven-response / 탐지->이벤트 버스->자동 대응->기록 아키텍처 / 흐름 / '자동 대응' 뒤 / Y / Y(ASCII 13줄) / B<br>w16-compliance-automation / Config/Audit Manager가 증거 수집·보고를 자동화하는 흐름 / 흐름 / '컴플라이언스 자동화' 뒤 / Y / Y(ASCII 12줄) / C |  |
| 16-4 | 전체 모의고사 | 0 | - | 문제 풀이 일차, 개념 설명 없음 |
| 16-5 | D-Day 마무리 | 0 | - | 체크리스트·카드 중심, 그림 불필요 |

---
