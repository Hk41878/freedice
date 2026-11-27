import {capture} from '../extended/fairness/runtimeSetup';
import {environment} from '../extended/fairness/runtimeFixture';
import {performGesture,VIEWPORTS} from '../extended/fairness/runtimeHarness';
import {FreeDice} from '../../src/index';
import {internalRuntime} from '../../src/core/controller';
import {createCamera,resizeCamera,setRollingDistance} from '../../src/camera/createCamera';
import {playingLayout} from '../../src/rendering/playingLayout';
import {Group} from 'three';
import {test,expect,vi,afterEach} from 'vitest';
import {seededWords} from '../extended/fairness/randomSource';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();capture.renderers.length=0;capture.onLaunch=undefined;capture.onArea=undefined;});
test('all54 runtime gesture strata match production layout, displayed release poses, caps and physical defaults',async()=>{
 for(let viewport=0;viewport<VIEWPORTS.length;viewport++){
 const dimensions=VIEWPORTS[viewport]!,{doc}=environment(dimensions.width,dimensions.height),dice=new FreeDice({sound:false});let area:unknown;
 capture.onArea=value=>{area=value.map(p=>({...p}));};
 try{await dice.open();let time=0;const tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(time);};tick(0);tick(1000/120);
 const camera=createCamera(),stage=new Group();stage.scale.setScalar(100);resizeCamera(camera,dimensions.width,dimensions.height);setRollingDistance(camera,25);
 expect(area).toEqual(playingLayout(camera,stage,dimensions.width,dimensions.height));
 const properties=capture.physics!.snapshot();for(const body of properties){expect(body.mass).toBeCloseTo(.005,6);expect(body.friction).toBeCloseTo(.5);expect(body.restitution).toBeCloseTo(.3);expect(body.ccd).toBe(true);}
 for(let mode=0;mode<2;mode++)for(const direction of [-1,0,1])for(let strength=0;strength<3;strength++){
 const words=seededWords(`parity:${viewport}:${mode}:${direction}:${strength}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);
 let launches=0;capture.onLaunch=(impulses,poses)=>{launches++;const runtime=internalRuntime.get(dice)!;expect(poses).toBeDefined();poses!.forEach((pose,i)=>{expect(pose.position).toEqual({x:runtime.debug.dice[i]!.position.x,y:runtime.debug.dice[i]!.position.y,z:runtime.debug.dice[i]!.position.z});expect(pose.rotation).toEqual({x:runtime.debug.dice[i]!.quaternion.x,y:runtime.debug.dice[i]!.quaternion.y,z:runtime.debug.dice[i]!.quaternion.z,w:runtime.debug.dice[i]!.quaternion.w});});impulses.forEach(p=>{expect(Math.hypot(...Object.values(p.linear))).toBeLessThanOrEqual(.003);expect(Math.hypot(...Object.values(p.angular))).toBeLessThanOrEqual(.000004);});};
 const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
 time=performGesture(dice,zone,{viewport,mode,direction,strength},time,tick);expect(launches).toBe(1);expect(dice.state).toBe('rolling');
 // Explicitly reset via public lifecycle: do not alter production state or simulate outcomes.
 for(let step=0;step<7200&&dice.state!=='result'&&dice.state!=='error';step++)tick(time+1000/120);
 expect(dice.state).toBe('result');expect(dice.lastResult!.values).toHaveLength(2);expect(dice.close()).toBe(true);await dice.open();tick(time+1000/120);
 }
 }finally{dice.destroy();}
 }
});

test('independent runtime instances reproduce exact releases and physical outcomes under identical seeds',async()=>{
 for(let viewport=0;viewport<3;viewport++)for(let mode=0;mode<2;mode++){
 const outputs:unknown[]=[];
 for(let repeat=0;repeat<2;repeat++){
 const words=seededWords(`repeat:${viewport}:${mode}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);
 const dims=VIEWPORTS[viewport]!,{doc}=environment(dims.width,dims.height),dice=new FreeDice({sound:false});let launch:unknown;
 capture.onLaunch=(impulses,poses)=>{launch=JSON.parse(JSON.stringify({impulses,poses}));};
 try{await dice.open();let time=0;const tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(t);};tick(0);tick(1000/120);const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;time=performGesture(dice,zone,{viewport,mode,direction:1,strength:2},time,tick);
 for(let i=0;i<7200&&dice.state!=='result'&&dice.state!=='error';i++)tick(time+1000/120);
 expect(dice.state).toBe('result');outputs.push({launch,values:dice.lastResult!.values,states:capture.physics!.snapshot()});
 }finally{dice.destroy();}
 }
 expect(outputs[0]).toEqual(outputs[1]);
 }
});
