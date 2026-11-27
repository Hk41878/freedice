import {capture} from './runtimeSetup';
import {environment} from './runtimeFixture';
import {performGesture} from './runtimeHarness';
import {seededWords} from './randomSource';
import {FreeDice} from '../../../src/index';
import {test,vi,expect} from 'vitest';
import {writeFileSync,existsSync} from 'node:fs';
test('saved faces1–6 do not alter actual launch poses, impulses or subsequent physical results',async()=>{
 const path='docs/fairness-physical-persistence-audit.json';if(existsSync(path))throw new Error('Preserve previous audit evidence');const results=[];
 try{for(const mode of [0,1]){let reference:unknown;for(const saved of [0,1,2,3,4,5,6]){
 const words=seededWords(`persistence audit ${mode}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);
 const {doc}=environment(388,842);let launch:unknown;capture.onLaunch=(impulses,poses)=>{launch=JSON.parse(JSON.stringify({impulses,poses}));};
 const storage={getItem:()=>JSON.stringify({version:1,id:'saved-audit',values:[saved,saved],total:saved*2}),setItem:()=>{}};
 const dice=new FreeDice({sound:false,...(saved?{persistence:{key:'audit',storage}}:{})});
 try{await dice.open();let time=0;const tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(t);};tick(0);for(let i=0;i<60;i++)tick(time+1000/120);const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;performGesture(dice,zone,{viewport:0,mode,direction:1,strength:2},time,tick);
 for(let i=0;i<7320&&dice.state!=='result'&&dice.state!=='error';i++)tick(time+1000/120);expect(dice.state).toBe('result');const observation={launch,values:dice.lastResult!.values};if(saved===0)reference=observation;else expect(observation).toEqual(reference);results.push({mode,saved,...observation,matches:JSON.stringify(observation)===JSON.stringify(reference)});
 }finally{dice.destroy();}}
 }writeFileSync(path,JSON.stringify({cases:results,allMatch:results.every(r=>r.matches),scope:'actual storage-load/public-runtime path; fixed diagonal strong swipe/slingshot and timing, not all possible gestures'},null,2));
 }finally{capture.onLaunch=undefined;capture.renderers.length=0;vi.restoreAllMocks();vi.unstubAllGlobals();}
});
