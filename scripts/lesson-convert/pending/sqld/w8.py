from common import *
day('week8/day1','오늘은 NULL이 나오는 모든 자리를 한 번에 정리한다.',
 demos={5:'zero-rows',6:'notin-exists'},
 checks={5:C('GROUP BY가 있고 대상 행이 0개이면?','0행','0','NULL','GROUP BY가 없으면 COUNT는 0입니다.'),
         9:R('CASE WHEN COMM = NULL 로 센 COUNT는?','0','NULL인 행 수','오류','= NULL 비교는 항상 UNKNOWN이라 어떤 행도 세지 않습니다. DECODE만 NULL끼리 같다고 봅니다.')},
 picks={'zero-rows':P(['COUNT:0','SUM·MAX·AVG:NULL','GROUP BY:0행'],('GROUP BY 없음',[0,1],'한 행이 나옵니다.'),('GROUP BY 있음',[2],'묶을 행이 없어 결과가 없습니다.'))},
 flows={'notin-exists':F(['목록에 NULL','NOT IN:0행','NOT EXISTS:영향 없음'],([0,1],'NOT IN은 NULL 비교가 UNKNOWN이라 0행입니다'),([0,2],'NOT EXISTS는 일치 행이 있는지만 봅니다'))})
day('week8/day2','오늘은 실행 순서와 자주 틀리는 함정을 정리한다.',
 demos={1:'order-trap',3:'join-trap'},
 checks={1:C('SELECT 별칭을 쓸 수 있는 절은?','ORDER BY','WHERE','GROUP BY','ORDER BY만 SELECT 뒤에 처리됩니다.'),
         3:R('외부 조인의 안쪽 테이블 조건을 (+) 없이 WHERE에 두면?','내부 조인과 행 수가 같아진다','행이 늘어난다','오류가 난다','NULL로 채운 행이 조건에서 떨어집니다.')},
 flows={'order-trap':F(['FROM·WHERE:ROWNUM 부여','GROUP BY·HAVING','SELECT:별칭','ORDER BY:마지막'],([0],'ROWNUM은 여기서 붙습니다'),([1],'묶은 뒤에는 기준 열과 집계만 남습니다'),([2],'별칭이 생깁니다'),([3],'정렬은 마지막이라 Top N은 인라인 뷰가 필요합니다'))},
 picks={'join-trap':P(['테이블 3개','조건 2개:정상','조건 1개:카티션 곱 발생'],('빠짐없이',[0,1],'n개 테이블은 n-1개 조건이 필요합니다.'),('하나 누락',[0,2],'빠진 만큼 카티션 곱이 생깁니다.'))})
day('week8/day3','오늘은 Oracle과 SQL Server의 문법 차이를 정리한다.',
 demos={2:'db-func',4:'db-null',8:'db-ddl'},
 checks={4:C('SQL Server의 오름차순에서 NULL 위치는?','맨 앞','맨 뒤','제외','Oracle과 반대입니다.'),
         8:R('SQL Server에서 BEGIN TRAN 안의 DDL은?','ROLLBACK된다','자동 커밋된다','실행할 수 없다','Oracle의 DDL은 자동 커밋됩니다.')},
 picks={'db-func':P(['||·NVL:Oracle','+·ISNULL:SQL Server','COALESCE·CASE·NULLIF:공통'],('Oracle',[0,2],'DECODE와 NVL2도 Oracle에만 있습니다.'),('SQL Server',[1,2],'문항의 DBMS를 먼저 봅니다.')),
  'db-null':P(["'' 는 NULL","'' 와 NULL 구분",'ASC에서 NULL 맨 뒤','ASC에서 NULL 맨 앞'],('Oracle',[0,2],'빈 문자열을 NULL로 봅니다.'),('SQL Server',[1,3],'두 가지 모두 반대입니다.')),
  'db-ddl':P(['DML 뒤 COMMIT 필요','DDL 자동 커밋','AUTO COMMIT 기본','DDL도 ROLLBACK 가능'],('Oracle',[0,1],'DML은 직접 확정합니다.'),('SQL Server',[2,3],'ROLLBACK은 BEGIN TRAN 안에서 가능합니다.'))})
day('week8/day4','오늘은 1과목 데이터 모델링을 한 번에 복습한다.',
 demos={2:'m1-lists',8:'m1-nf'},
 checks={1:C('총점이 60점을 넘어도 1과목이 8점 미만이면?','과락으로 불합격','합격','재채점','1과목은 4문항 이상 맞혀야 합니다.'),
         3:R('개념 스키마가 바뀌어도 외부 스키마가 영향받지 않는 성질은?','논리적 독립성','물리적 독립성','개념적 모델링','물리적 독립성은 내부 스키마 변경을 견딥니다.')},
 picks={'m1-lists':P(['추상화·단순화·명확화','데이터·프로세스·상관','파급 효과·간결·품질','중복·비유연·비일관'],('특징',[0],'모델링의 세 가지 특징입니다.'),('관점',[1],'세 가지 관점입니다.'),('중요성',[2],'모델링이 중요한 이유입니다.'),('유의점',[3],'피해야 할 세 가지입니다.'))},
 flows={'m1-nf':F(['원자값인가','키 일부에 종속','일반 속성끼리 종속','후보키 아닌 결정자'],([0],'아니면 1NF 위반입니다'),([1],'있으면 2NF 위반입니다'),([2],'있으면 3NF 위반입니다'),([3],'있으면 BCNF 위반입니다'))})
day('week8/day5','오늘은 2과목 SQL을 영역별로 최종 복습한다.',
 demos={5:'final-count',6:'final-rank',10:'final-manage'},
 checks={3:C('서브쿼리가 비어 있을 때 > ALL 조건은?','모든 행이 참','모든 행이 거짓','오류','> ANY는 거짓입니다.'),
         5:R('ROLLUP에 열 2개를 주면 그룹 묶음은?','3개','4개','2개','ROLLUP은 n + 1개입니다.')},
 picks={'final-count':P(['(A, B)','(A)','(B)','()'],('ROLLUP(A, B)',[0,1,3],'n + 1 묶음입니다.'),('CUBE(A, B)',[0,1,2,3],'2의 n제곱 묶음입니다.'),('SETS (A, B)',[1,2],'적은 것만 나옵니다.')),
  'final-rank':P(['RANK:1, 2, 2, 4','DENSE_RANK:1, 2, 2, 3','ROW_NUMBER:1, 2, 3, 4'],('마지막 값 = 행 수',[0,2],'RANK는 맨 뒤에 동점이 없을 때입니다.'),('마지막 값 = 값의 종류',[1],'DENSE_RANK는 서로 다른 값의 개수입니다.')),
  'final-manage':P(['DML','DDL','DCL','TCL'],('되돌릴 수 있는 삭제',[0],'DELETE는 DML입니다.'),('바로 확정',[1],'TRUNCATE·DROP은 DDL입니다.'),('권한과 확정',[2,3],'GRANT·REVOKE와 COMMIT·ROLLBACK입니다.'))})
