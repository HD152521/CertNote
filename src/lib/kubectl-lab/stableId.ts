// 씨앗 문자열에서 늘 같은 접미사를 만든다(Pod 이름 등). 실제처럼 보이되 테스트가 흔들리지 않는다.
export function stableId(seed: string, length: number): string {
  const alphabet = 'bcdfghjklmnpqrstvwxz2456789';
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  let out = '';
  for (let i = 0; i < length; i += 1) {
    h = Math.imul(h ^ (i + 1), 16777619) >>> 0;
    out += alphabet[h % alphabet.length];
  }
  return out;
}
