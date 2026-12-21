from common import *
day('week7/day1','오늘은 PIVOT과 UNPIVOT, 그리고 CASE로 같은 표 만들기를 본다.',
 demos={2:'pivot',6:'unpivot'},
 checks={4:C('PIVOT의 묶음 기준이 되는 열은?','집계와 FOR에 쓰지 않은 나머지 열 전부','FOR의 열','첫 번째 열','그래서 인라인 뷰로 필요한 열만 넘깁니다.'),
         6:R('UNPIVOT의 기본 NULL 처리는?','NULL 행을 버린다','NULL 행을 남긴다','0으로 바꾼다','남기려면 INCLUDE NULLS를 씁니다.')},
 flows={'pivot':F(['인라인 뷰:필요한 열만','FOR 열 IN:열 머리','집계:칸의 값'],([0],'DEPTNO, JOB, SAL만 넘깁니다'),([1],'IN 목록의 값 하나가 결과 열 하나입니다'),([2],'남은 열 DEPTNO가 행이 됩니다'))},
 picks={'unpivot':P(['가로 표:열 여러 개','세로 표:이름열과 값열'],('PIVOT',[0],'행의 값을 열 머리로 세웁니다.'),('UNPIVOT',[1],'열을 행으로 내립니다.'))})
day('week7/day2','오늘은 정규 표현식 함수와 메타문자를 본다.',
 demos={2:'meta',4:'like-regexp',5:'regexp5'},
 checks={4:C('REGEXP_LIKE로 문자열 전체를 맞추려면?','^ 와 $ 로 감싼다','% 를 붙인다',"'n' 옵션을 준다",'기본은 부분 일치입니다.'),
         7:R("일치 옵션 'ic'처럼 서로 부딪히면?",'마지막 글자가 이긴다','첫 글자가 이긴다','오류가 난다','c는 대소문자 구분입니다.')},
 picks={'meta':P(['.:아무 문자 하나','*:0회 이상','+:1회 이상','?:0 또는 1회'],('반드시 있어야',[0,2],'하나는 있어야 일치합니다.'),('없어도 됨',[1,3],'0회도 일치합니다.')),
  'like-regexp':P(["LIKE 'A':전체가 A","REGEXP_LIKE 'A':A 포함","REGEXP_LIKE '^A$':전체가 A"],('전체 일치',[0,2],'문자열 전체를 비교합니다.'),('부분 일치',[1],'어딘가에 한 번 있으면 참입니다.')),
  'regexp5':P(['REGEXP_LIKE:조건','REGEXP_SUBSTR:잘라 내기','REGEXP_INSTR:위치','REGEXP_REPLACE:바꾸기','REGEXP_COUNT:개수'],('문자열 반환',[1,3],'잘라 내거나 바꿉니다.'),('숫자 반환',[2,4],'위치와 개수입니다.'),('참·거짓 조건',[0],'WHERE 절에서 씁니다.'))})
day('week7/day3','오늘은 DML 네 가지와 DELETE·TRUNCATE·DROP의 차이를 본다.',
 demos={2:'insert',4:'del-three',5:'merge'},
 checks={2:C('열 목록을 생략한 INSERT에 값이 모자라면?','ORA-00947','NULL로 채움','ORA-00913','남으면 ORA-00913입니다.'),
         4:R('모든 행을 지우되 되돌릴 수 있어야 하면?','WHERE 없는 DELETE','TRUNCATE','DROP','TRUNCATE와 DROP은 DDL입니다.')},
 flows={'merge':F(['원본:MANAGER·PRESIDENT 4명','MATCHED:CLARK·KING','NOT MATCHED:JONES·BLAKE','MILLER:원본에 없음'],([0],'원본 4명을 ON 조건으로 대상과 맞춰 봅니다'),([1],'대상에 있는 CLARK·KING은 UPDATE로 고칩니다'),([2],'대상에 없는 JONES·BLAKE는 INSERT로 넣습니다'),([3],'원본에 없는 MILLER는 그대로 둡니다. 결과는 4 rows merged입니다'))},
 picks={'insert':P(['값을 적은 열','빠진 열 + DEFAULT','빠진 열, DEFAULT 없음'],('내가 넣은 값',[0],'적은 값이 들어갑니다.'),('기본값',[1],'DEFAULT가 들어갑니다.'),('빈 값',[2],'NULL이 들어갑니다.')),
  'del-three':P(['행:데이터','구조:테이블 정의','ROLLBACK:되돌리기'],('DELETE',[0,2],'행을 지우며 되돌릴 수 있습니다. 구조는 남습니다.'),('TRUNCATE',[0],'행을 모두 비웁니다. 되돌릴 수 없고 구조는 남습니다.'),('DROP',[0,1],'행과 구조를 모두 없앱니다.'))})
day('week7/day4','오늘은 트랜잭션과 COMMIT·ROLLBACK·SAVEPOINT를 본다.',
 demos={3:'savepoint',4:'autocommit'},
 checks={3:C('ROLLBACK TO SP1 뒤에 SP1 이후 만든 SP2는?','사라진다','남는다','자동 커밋된다','그 저장점 뒤의 저장점은 모두 없어집니다.'),
         4:R('Oracle에서 DML 뒤에 CREATE TABLE을 실행하면?','앞의 DML도 확정된다','DML은 취소된다','DML은 대기한다','DDL은 암묵적 COMMIT을 합니다.')},
 flows={'savepoint':F(['변경 1','SP1','변경 2','SP2','변경 3'],([0,1],'변경 1 뒤에 SP1을 만듭니다'),([2,3],'변경 2 뒤에 SP2를 만듭니다'),([4],'변경 3을 합니다'),([0,1],'ROLLBACK TO SP1: 변경 2·3과 SP2가 사라지고 변경 1은 남습니다'))},
 picks={'autocommit':P(['Oracle DML:COMMIT 필요','Oracle DDL:자동 확정','SQL Server:문장마다 확정'],('직접 확정',[0],'ROLLBACK할 수 있습니다.'),('자동 확정',[1,2],'SQL Server 기본값은 AUTO COMMIT입니다.'))})
day('week7/day5','오늘은 DDL과 제약 조건, DCL을 본다.',
 demos={2:'constraints',3:'fk-delete',6:'grant'},
 checks={2:C('UNIQUE 열의 NULL은?','여러 개 허용','한 개도 불가','한 개만 가능','PK는 NOT NULL이면서 중복 금지입니다.'),
         4:R('CTAS로 따라오는 제약 조건은?','NOT NULL만','PRIMARY KEY도','전부','DEFAULT도 복사되지 않습니다.')},
 picks={'constraints':P(['PRIMARY KEY','UNIQUE','NOT NULL','CHECK','FOREIGN KEY'],('중복 금지',[0,1],'PK와 UNIQUE입니다.'),('NULL 금지',[0,2],'PK와 NOT NULL입니다.'),('값 제한',[3,4],'조건이나 부모 값으로 제한합니다.')),
  'grant':P(['WITH GRANT OPTION:객체 권한','WITH ADMIN OPTION:시스템 권한'],('회수가 연쇄',[0],'다시 나눠 준 권한도 함께 회수됩니다.'),('연쇄 안 됨',[1],'나눠 받은 권한은 남습니다.'))},
 flows={'fk-delete':F(['부모 행 삭제','CASCADE:자식 삭제','SET NULL:FK를 NULL','옵션 없음:삭제 거부'],([0,1],'ON DELETE CASCADE는 자식도 지웁니다'),([0,2],'ON DELETE SET NULL은 자식의 외래 키를 비웁니다'),([0,3],'옵션이 없으면 자식이 있는 부모는 지울 수 없습니다'))})
