import {expect,test} from 'vitest';
import {sampleD6} from '../../src/fallback/random';
test('rejection sampler gives each residue equal accepted counts and rejects the four uint32 tail values',()=>{
  for(let i=0;i<6;i++)expect(sampleD6(words=>{words[0]=i;})).toBe(i+1);
  for(const tail of [4294967292,4294967293,4294967294,4294967295]){
    let calls=0;expect(sampleD6(words=>{words[0]=calls++===0?tail:5;})).toBe(6);expect(calls).toBe(2);
  }
});
test('faulty random source is bounded and cannot fabricate an outcome',()=>{
  let calls=0;expect(()=>sampleD6(words=>{calls++;words[0]=4294967295;})).toThrow('Random source');expect(calls).toBe(128);
  expect(()=>sampleD6(()=>{throw new Error('unavailable');})).toThrow('unavailable');
});
