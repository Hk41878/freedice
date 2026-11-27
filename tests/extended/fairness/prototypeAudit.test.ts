import {capture} from './prototypeSetup';
import {environment} from './runtimeFixture';
import {prototypeGesture} from './prototypeGesture';
import {FreeDice} from '../../../src/index';
import {internalRuntime} from '../../../src/core/controller';
import {seededWords} from './randomSource';
import {roundedSolid,isotropicPair} from './correctionPrototypes';
import {orientationPath} from './orientationDiagnostic';
import {test,expect,vi} from 'vitest';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import RAPIER from '@dimforge/rapier3d-compat';
test('analytic full-solid inertia matches integration and limiting shapes; prototype keeps mass/shape',async()=>{
 const value=roundedSolid();const grid=JSON.parse(readFileSync('docs/fairness-physical-inertia-audit.json','utf8')).observations[2].numericalUniformSolid[1].principalInertia as number;
 expect(Math.abs(value.inertia/grid-1)).toBeLessThan(.0002);expect(roundedSolid(.016,0).inertia).toBeCloseTo(.005*.016**2/6,14);expect(roundedSolid(.016,.008).inertia).toBeCloseTo(.4*.005*.008**2,14);
 await RAPIER.init();const world=new RAPIER.World({x:0,y:0,z:0});try{const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()),collider=world.createCollider(RAPIER.ColliderDesc.roundCuboid(.0055,.0055,.0055,.0025),body);collider.setMassProperties(.005,{x:0,y:0,z:0},{x:value.inertia,y:value.inertia,z:value.inertia},{x:0,y:0,z:0,w:1});body.recomputeMassPropertiesFromColliders();expect(body.mass()).toBeCloseTo(.005,8);expect(body.principalInertia().x).toBeCloseTo(value.inertia,13);expect(collider.shape.type).toBe(RAPIER.ShapeType.RoundCuboid);}finally{world.free();}
 const pair=[{linear:{x:.001,y:.001,z:-.001},angular:{x:1e-6,y:2e-6,z:-1e-6}},{linear:{x:0,y:.001,z:-.001},angular:{x:-1e-6,y:0,z:1e-6}}] as const;const result=isotropicPair(pair,()=>.25);expect(result.map(p=>p.linear)).toEqual(pair.map(p=>p.linear));result.forEach((p,i)=>expect(Math.hypot(...Object.values(p.angular))).toBeCloseTo(Math.hypot(...Object.values(pair[i]!.angular)),15));
});
test('continuous mixing preserves remembered faces, launches displayed poses and streams short/long gestures to spectator',async()=>{
 const path='docs/fairness-prototype-wire-continuity.json';if(existsSync(path))throw new Error('Preserve existing audit output');const priorAudit=JSON.parse(readFileSync('docs/fairness-prototype-continuity-60-120.json','utf8')) as {records:{hz:number;duration:number;mode:number;values:readonly number[];maxFrameAngle:number}[]};const records=[];
 try{for(const hz of [60,120])for(const duration of [50,200,900])for(const mode of [0,1]){
 const {doc}=environment(388,842);let now=0;vi.spyOn(performance,'now').mockImplementation(()=>now);const words=seededWords(`continuity ${duration} ${mode}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);
 Object.assign(capture.prototype,{a:false,b:true,c:false,mixRandom:()=>words()/4294967296});
 const storage={getItem:()=>JSON.stringify({version:1,id:'remembered',values:[6,3],total:9}),setItem:()=>{}};
 const source=new FreeDice({mode:'controller',sound:false,persistence:{key:'prototype-audit',storage}}),peer=new FreeDice({mode:'spectator',sound:false}),authority={sessionId:`mix-${mode}-${duration}`,controllerId:'one',epoch:1};let launchCount=0,jump=0,maxFrameAngle=0,firstWireJump=0,sawDrag=false;const remote=vi.fn();peer.on('spectatorResult',remote);const receiveStatuses:string[]=[];source.on('replication',packet=>{if(!sawDrag&&packet.frame.phase==='dragging'){sawDrag=true;firstWireJump=Math.max(...packet.frame.dice.map((die,i)=>orientationPath(die.rotation,capture.prototype.initial[i]!.rotation)));}receiveStatuses.push(peer.receive(packet));});
 try{await source.setAuthority(authority);await peer.setAuthority(authority);await source.open();const sourceRenderer=capture.renderers.at(-1)!;await peer.open();const peerRenderer=capture.renderers.at(-1)!;
 const tick=(time:number)=>{const before=internalRuntime.get(source)!.debug.dice.map(d=>d.quaternion.clone());const active=source.state==='dragging';now=time;sourceRenderer.loop?.(time);peerRenderer.loop?.(time);if(active&&source.state==='dragging')maxFrameAngle=Math.max(maxFrameAngle,...internalRuntime.get(source)!.debug.dice.map((d,i)=>orientationPath(before[i]!,d.quaternion)));};tick(0);tick(1000/120);
 const runtime=internalRuntime.get(source)!,displayBefore=runtime.debug.dice.map(d=>d.quaternion.clone());
 capture.onLaunch=(_impulses,poses)=>{launchCount++;poses!.forEach((p,i)=>expect(orientationPath(p.rotation,runtime.debug.dice[i]!.quaternion)).toBeLessThan(1e-7));};
 const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;
 prototypeGesture(source,zone,{viewport:0,mode,direction:1,strength:2,duration,hz},now,tick,()=>{capture.prototype.initial=runtime.debug.dice.map(d=>({position:{...d.position},rotation:{x:d.quaternion.x,y:d.quaternion.y,z:d.quaternion.z,w:d.quaternion.w}}));},()=>{runtime.debug.dice.forEach((die,i)=>die.quaternion.copy(displayBefore[i]!));jump=Math.max(...runtime.debug.dice.map((d,i)=>orientationPath(d.quaternion,displayBefore[i]!)));});
 expect(jump).toBeLessThan(1e-7);expect(sawDrag).toBe(true);expect(firstWireJump).toBeLessThan(1e-7);expect(maxFrameAngle).toBeLessThan(30/hz);expect(launchCount).toBe(1);
 for(let i=0;i<7500&&source.state!=='result'&&source.state!=='error';i++)tick(now+1000/120);expect(source.state).toBe('result');for(let i=0;i<100;i++)tick(now+1000/120);expect(remote).toHaveBeenCalledTimes(1);expect(remote.mock.calls[0]![0].result.values).toEqual(source.lastResult!.values);expect(receiveStatuses.every(s=>['accepted','duplicate','buffered'].includes(s))).toBe(true);
 const previous=priorAudit.records.find(row=>row.hz===hz&&row.duration===duration&&row.mode===mode)!;expect(source.lastResult!.values).toEqual(previous.values);expect(maxFrameAngle).toBeCloseTo(previous.maxFrameAngle,8);records.push({hz,duration,mode,jump,firstWireJump,maxFrameAngle,launchCount,values:source.lastResult!.values,spectatorResults:remote.mock.calls.length,standaloneTrajectoryUnchanged:true});
 }finally{source.destroy();peer.destroy();capture.onLaunch=undefined;}
 }writeFileSync(path,JSON.stringify({records,scope:'synthetic60/120Hz; actual rendering/manual appearance unverified'},null,2));
 }finally{Object.assign(capture.prototype,{a:false,b:false,c:false,initial:[]});vi.restoreAllMocks();vi.unstubAllGlobals();capture.renderers.length=0;}
});

test('all remembered faces remain displayed through interaction start under the mixing prototype',async()=>{
 const path='docs/fairness-prototype-remembered-faces.json';if(existsSync(path))throw new Error('Preserve existing audit evidence');const records=[];
 const {upwardFace}=await import('../../../src/results/upwardFace');
 try{for(const saved of [1,2,3,4,5,6])for(const mode of [0,1])for(const duration of [50,900]){
 const {doc}=environment(388,842),words=seededWords(`remembered ${mode} ${duration}`);vi.spyOn(Math,'random').mockImplementation(()=>words()/4294967296);Object.assign(capture.prototype,{a:false,b:true,c:false,mixRandom:()=>words()/4294967296});
 const storage={getItem:()=>JSON.stringify({version:1,id:'remembered',values:[saved,7-saved],total:7}),setItem:()=>{}};
 const dice=new FreeDice({sound:false,persistence:{key:'prototype-remembered',storage}});
 try{await dice.open();let time=0;const runtime=internalRuntime.get(dice)!,tick=(t:number)=>{time=t;capture.renderers.at(-1)!.loop?.(time);};tick(0);tick(1000/120);expect(runtime.debug.dice.map(d=>upwardFace(d.quaternion))).toEqual([saved,7-saved]);
 const initial=runtime.debug.dice.map(d=>d.quaternion.clone());let jump=Infinity;dice.on('dragStart',()=>{jump=Math.max(...runtime.debug.dice.map((d,i)=>orientationPath(d.quaternion,initial[i]!)));});
 capture.onLaunch=(_impulses,poses)=>poses!.forEach((pose,i)=>expect(orientationPath(pose.rotation,runtime.debug.dice[i]!.quaternion)).toBeLessThan(1e-7));
 const zone=doc.body.children[0]!.root!.querySelector('#gesture-zone')!;prototypeGesture(dice,zone,{viewport:0,mode,direction:0,strength:2,duration},time,tick,()=>{capture.prototype.initial=runtime.debug.dice.map(d=>({position:{x:d.position.x,y:d.position.y,z:d.position.z},rotation:{x:d.quaternion.x,y:d.quaternion.y,z:d.quaternion.z,w:d.quaternion.w}}));});expect(jump).toBeLessThan(1e-7);for(let i=0;i<7500&&dice.state!=='result'&&dice.state!=='error';i++)tick(time+1000/120);expect(dice.state).toBe('result');records.push({saved,mode,duration,jump,values:dice.lastResult!.values});
 }finally{dice.destroy();capture.onLaunch=undefined;}}
 writeFileSync(path,JSON.stringify({records,purpose:'functional continuity cases, not outcome frequencies'},null,2));
 }finally{Object.assign(capture.prototype,{a:false,b:false,c:false,initial:[]});vi.restoreAllMocks();vi.unstubAllGlobals();capture.renderers.length=0;}
});
