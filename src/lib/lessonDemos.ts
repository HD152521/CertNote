// SAA 1일차 움직이는 그림의 판정 규칙. 화면과 분리해 테스트한다.

export type Placement = 'single' | 'multi';

/** 서버를 둔 AZ(0 = AZ-a). */
export const serverZones = (placement: Placement): number[] => (placement === 'single' ? [0, 0] : [0, 1]);

/** 요청을 받을 수 있는 서버가 있는 AZ. aDown 이면 AZ-a 는 빠진다. */
export const liveZones = (placement: Placement, aDown: boolean): number[] =>
  serverZones(placement).filter((zone) => !(aDown && zone === 0));

export type ServiceName = 'EC2' | 'RDS' | 'Lambda' | 'S3';
export type Owner = 'customer' | 'aws' | 'none';

export const SERVICES: ServiceName[] = ['EC2', 'RDS', 'Lambda', 'S3'];

const all = (owner: Owner): Record<ServiceName, Owner> => ({ EC2: owner, RDS: owner, Lambda: owner, S3: owner });

export const LAYERS: { name: string; owner: Record<ServiceName, Owner> }[] = [
  { name: '데이터', owner: all('customer') },
  { name: '접근 권한(IAM)', owner: all('customer') },
  { name: '암호화·접근 설정', owner: all('customer') },
  { name: '애플리케이션 코드', owner: { ...all('customer'), S3: 'none' } },
  { name: '런타임·DB 엔진 패치', owner: { ...all('aws'), EC2: 'customer' } },
  { name: '운영체제 패치', owner: { ...all('aws'), EC2: 'customer' } },
  { name: '하이퍼바이저', owner: all('aws') },
  { name: '하드웨어·데이터센터', owner: all('aws') },
];
