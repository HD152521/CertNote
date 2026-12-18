from common import *
day('week6/day1','오늘은 윈도우 함수의 모양과 순위 함수 세 가지를 본다.',
 demos={2:'rank3',4:'partition-rank',6:'window-where'},
 checks={2:C('점수가 1위, 공동 2위 둘일 때 다음 사람의 DENSE_RANK는?','3','4','2','RANK면 4입니다.'),
         6:R('순위로 행을 거르려면?','인라인 뷰로 감싼 뒤 바깥 WHERE','WHERE에 RANK를 쓴다','HAVING에 쓴다','WHERE에 쓰면 ORA-30483입니다.')},
 picks={'rank3':P(['RANK:1, 2, 2, 4','DENSE_RANK:1, 2, 2, 3','ROW_NUMBER:1, 2, 3, 4'],('건너뛴다',[0],'동점 수만큼 다음 순위를 비웁니다.'),('안 건너뛴다',[1],'다음 순위가 이어집니다.'),('동점도 다른 번호',[2],'번호가 겹치지 않습니다.')),
  'partition-rank':P(['10번 부서:1부터','20번 부서:1부터','30번 부서:1부터','전체:한 그룹'],('PARTITION BY DEPTNO',[0,1,2],'부서마다 순위를 다시 매깁니다.'),('생략',[3],'전체가 한 그룹입니다.'))},
 flows={'window-where':F(['WHERE·GROUP BY:먼저','SELECT:윈도우 계산','인라인 뷰 바깥:순위 조건'],([0],'행을 거르고 묶는 일이 먼저입니다'),([1],'그 뒤에 윈도우 함수가 계산됩니다'),([2],'그래서 순위 조건은 바깥 쿼리에서 겁니다'))})
day('week6/day2','오늘은 윈도우 집계와 누적 범위, 앞뒤 행 함수를 본다.',
 demos={2:'running',4:'rows-range',5:'lag-lead'},
 checks={3:C('OVER (ORDER BY SAL)의 누적 합에서 동점 행은?','같은 누적 값을 받는다','한 행씩 더해진다','NULL이 된다','기본 범위가 RANGE라서 동점은 함께 더합니다.'),
         6:R('LAST_VALUE가 현재 행 값을 돌려주는 이유는?','기본 범위가 현재 행까지라서','정렬이 거꾸로라서','NULL을 건너뛰어서','UNBOUNDED FOLLOWING까지 넓힙니다.')},
 flows={'running':F(['800:첫 행','950:둘째','1100:셋째'],([0],'누적 800'),([0,1],'누적 1750'),([0,1,2],'누적 2850'))},
 picks={'rows-range':P(['1250:동점 A','1250:동점 B','1500:다음'],('RANGE 현재 행 A',[0,1],'정렬 값이 같은 행을 함께 더합니다.'),('ROWS 현재 행 A',[0],'물리적인 행 하나씩 더합니다.')),
  'lag-lead':P(['이전 행:LAG','현재 행','다음 행:LEAD'],('LAG(SAL)',[0,1],'앞 행 값을 가져옵니다. 없으면 NULL이나 기본값입니다.'),('LEAD(SAL)',[1,2],'뒤 행 값을 가져옵니다.'))})
day('week6/day3','오늘은 ROWNUM의 동작과 Top N 문법을 본다.',
 demos={2:'rownum',4:'rownum-order',5:'topn'},
 checks={3:C('WHERE ROWNUM = 2 의 결과는?','0행','둘째 행 1건','오류','첫 행이 떨어지면 2번을 받을 행이 없습니다.'),
         5:R('마지막 순위의 동점까지 포함하는 옵션은?','WITH TIES','ONLY','OFFSET','FETCH FIRST와 TOP(n)에서 씁니다.')},
 flows={'rownum':F(['후보 행:하나씩','ROWNUM = 2 ?','결과:0행'],([0],'첫 후보에 1번을 붙여 봅니다'),([1],'1은 2가 아니라 버립니다'),([0],'다음 후보도 다시 1번입니다'),([2],'2번을 받는 행이 끝내 없습니다')),
  'rownum-order':F(['정렬:SAL DESC','ROWNUM <= 3:자르기','결과:상위 3명'],([1],'한 쿼리에 함께 쓰면 먼저 아무 3행을 자릅니다'),([0],'그 3행만 정렬됩니다'),([0],'올바른 방법은 인라인 뷰에서 먼저 정렬하는 것입니다'),([1,2],'바깥에서 ROWNUM을 겁니다'))},
 picks={'topn':P(['ROWNUM:Oracle 전통','FETCH FIRST:12c 이후','ROW_NUMBER:윈도우','TOP(n):SQL Server'],('Oracle',[0,1,2],'OFFSET은 FETCH 문법에서 씁니다.'),('SQL Server',[2,3],'TOP(n) WITH TIES는 ORDER BY가 필요합니다.'))})
day('week6/day4','오늘은 계층형 질의의 방향과 조건 위치를 본다.',
 demos={3:'hier-down',7:'where-connect'},
 checks={4:C('PRIOR MGR = EMPNO 의 전개 방향은?','자식에서 부모로(역방향)','부모에서 자식으로(순방향)','형제 방향','PRIOR가 MGR에 붙으면 위로 올라갑니다.'),
         7:R('CONNECT BY의 조건에 걸린 행은?','그 행과 아래 가지 전체가 빠진다','그 행만 빠진다','영향이 없다','WHERE는 그 행만 뺍니다.')},
 flows={'hier-down':F(['KING:LEVEL 1','JONES:LEVEL 2','SCOTT:LEVEL 3','ADAMS:LEVEL 4'],([0],'START WITH MGR IS NULL로 루트를 잡습니다'),([0,1],'PRIOR EMPNO = MGR로 자식을 찾습니다'),([1,2],'찾은 행의 자식을 다시 찾습니다'),([2,3],'자식이 없을 때까지 내려갑니다'))},
 picks={'where-connect':P(['KING','JONES','JONES의 부하들','BLAKE 가지'],("WHERE ENAME <> 'JONES'",[0,2,3],'JONES 한 행만 빠지고 부하는 남습니다.'),("CONNECT BY ... AND ENAME <> 'JONES'",[0,3],'JONES와 아래 가지 전체가 잘립니다.'))})
day('week6/day5','오늘은 셀프 조인으로 사원과 관리자를 잇는 법을 본다.',
 demos={2:'self-join',4:'self-outer'},
 checks={1:C('셀프 조인에서 별칭을 빼면?','ORA-00918','정상 실행','0행','열 이름이 겹칩니다.'),
         4:R('KING을 남기는 (+) 위치는?','E.MGR = M.EMPNO(+)','E.MGR(+) = M.EMPNO','양쪽','NULL이 채워질 관리자 쪽에 붙입니다.')},
 flows={'self-join':F(['E:사원 역할','M:관리자 역할','G:관리자의 관리자'],([0],'같은 EMP를 사원으로 읽습니다'),([0,1],'E.MGR = M.EMPNO로 관리자를 붙입니다'),([1,2],'단계가 늘면 별칭과 조건이 하나씩 늡니다'))},
 picks={'self-outer':P(['사원 13명:관리자 있음','KING:MGR NULL'],('내부 조인',[0],'13행입니다.'),('외부 조인',[0,1],'KING까지 14행입니다.'))})
