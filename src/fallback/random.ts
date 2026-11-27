/** 2^32 mod 6 = 4; reject those four values rather than modulo-bias a D6. */
export function sampleD6(fill: (words: Uint32Array<ArrayBuffer>) => void = words => {
  if (!globalThis.crypto?.getRandomValues) throw new Error('Secure random sampling unavailable');
  globalThis.crypto.getRandomValues(words);
}): number {
  const words = new Uint32Array(1);
  for (let attempt=0; attempt<128; attempt++) {
    fill(words);
    if (words[0]! < 4294967292) return words[0]! % 6 + 1;
  }
  throw new Error('Random source failed rejection sampling');
}
