// 목록·배지에서 slug 를 시험 코드처럼 보여 줄 때 쓴다. URL·문항 id 때문에 slug 는 이전 버전 그대로인
// 트랙이 있어, 그런 트랙만 현재 시험 코드로 바꾼다(정본은 meta.json 의 code).
const RENAMED: Readonly<Record<string, string>> = {
  'dva-c02': 'DVA-C03',
  'sap-c02': 'SAP-C03',
  'soa-c02': 'SOA-C03',
  'mla-c01': 'MLA-C02',
};

export function certLabel(slug: string): string {
  return RENAMED[slug] ?? slug;
}
