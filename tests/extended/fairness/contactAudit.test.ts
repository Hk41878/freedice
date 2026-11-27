import {capture} from './abFocusSetup';
import {environment} from './runtimeFixture';
import {roundedSolid} from './correctionPrototypes';
import {orientationPath} from './orientationDiagnostic';
import {FreeDice} from '../../../src/index';
import {createPhysics} from '../../../src/physics/createPhysics';
import {createRollSession} from '../../../src/results/rollSession';
import type {PlayingArea} from '../../../src/types/playingArea';
import type {DemoImpulse,ReleasePose} from '../../../src/physics/createPhysics';
import RAPIER from '@dimforge/rapier3d-compat';
import {test,vi,expect} from 'vitest';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('targeted contact and rotation replay',async()=>{
 const output='docs/fairness-contact-audit.json';if(existsSync(output))throw Error('Preserve evidence');
 const input='docs/fairness-postrelease-control.jsonl',raw=readFileSync(input,'utf8');
 type Row={mode:number;seed:number;initial:number[];values:number[];retries:number[];launch:{impulses:[DemoImpulse,DemoImpulse];poses:[ReleasePose,ReleasePose]}};
 const selected=(raw.trim().split('\n').map(s=>JSON.parse(s) as Row)).filter(r=>r.seed===0&&!r.retries.some(Boolean));
 let area:PlayingArea=[];capture.onArea=a=>{area=a;};environment(388,842);const initial=new FreeDice({sound:false});await initial.open();initial.destroy();capture.renderers.length=0;capture.onArea=undefined;vi.clearAllMocks();vi.unstubAllGlobals();
 const solid=roundedSolid(),original=RAPIER.World.prototype.createCollider;vi.spyOn(RAPIER.World.prototype,'createCollider').mockImplementation(function(this:RAPIER.World,...args:Parameters<typeof original>){const c=original.apply(this,args);if(args[1]&&c.shape.type===RAPIER.ShapeType.RoundCuboid){c.setMassProperties(.005,{x:0,y:0,z:0},{x:solid.inertia,y:solid.inertia,z:solid.inertia},{x:0,y:0,z:0,w:1});args[1].recomputeMassPropertiesFromColliders();}return c;});
 const originalStep=RAPIER.World.prototype.step;let observe:((world:RAPIER.World,before:boolean)=>void)|undefined,substeps=1;
 RAPIER.World.prototype.step=function(...args:Parameters<typeof originalStep>){const dt=this.timestep;this.timestep=dt/substeps;for(let k=0;k<substeps;k++){observe?.(this,true);originalStep.apply(this,args);observe?.(this,false);}this.timestep=dt;};
 const results:unknown[]=[];let properties:unknown;
 try{for(const resolution of [1,2])for(const row of selected){substeps=resolution;const made=await createPhysics(undefined,{floatingDice:true});if(!made.ok)throw made.error;const p=made.physics;p.setArea(area);let t=0,values:readonly number[]|undefined,error:string|undefined;const retries=[0,0],path=[0,0],last=row.launch.poses.map(p=>p.rotation),first:(unknown|null)[]=[null,null],after100:(unknown|null)[]=[null,null],contactTime:(number|null)[]=[null,null];let pre:{energy:number;rotational:number;omega:number;path:number}[]=[];
 const energy=(body:RAPIER.RigidBody,i:number)=>{const v=body.linvel(),w=body.angvel(),rotational=.5*solid.inertia*(w.x*w.x+w.y*w.y+w.z*w.z);return {energy:.5*body.mass()*(v.x*v.x+v.y*v.y+v.z*v.z)+rotational+body.mass()*9.81*body.translation().y,rotational,omega:Math.hypot(w.x,w.y,w.z),path:path[i]!};};
 observe=(world,before)=>{const bodies:RAPIER.RigidBody[]=[];world.forEachRigidBody(b=>bodies.push(b));bodies.sort((a,b)=>a.handle-b.handle);if(before){pre=bodies.map(energy);return;}t+=1/(120*resolution);bodies.forEach((body,i)=>{path[i]!+=orientationPath(last[i]!,body.rotation());last[i]={...body.rotation()};const contacts:unknown[]=[];world.contactPairsWith(body.collider(0),other=>{world.contactPair(body.collider(0),other,m=>{for(let n=0;n<m.numContacts();n++){const impulse=m.contactImpulse(n);if(impulse>0)contacts.push({kind:other.parent()?'die':other.shape.type===RAPIER.ShapeType.ConvexPolyhedron?'floor':'wall',normal:m.normal(),impulse,tangent:Math.hypot(m.contactTangentImpulseX(n),m.contactTangentImpulseY(n)),friction:m.friction(),restitution:m.restitution(),distance:m.contactDist(n)});}});});
 if(first[i]===null&&contacts.some(c=>(c as {kind:string}).kind==='floor')){contactTime[i]=t;first[i]={time:t,pre:pre[i],post:energy(body,i),contacts};}if(contactTime[i]!==null&&after100[i]===null&&t-contactTime[i]!>=.1)after100[i]=energy(body,i);
 if(properties===undefined)properties={mass:body.mass(),COM:body.localCom(),inertia:body.principalInertia(),friction:body.collider(0).friction(),restitution:body.collider(0).restitution(),frictionCombine:body.collider(0).frictionCombineRule(),restitutionCombine:body.collider(0).restitutionCombineRule()};});};
 const session=createRollSession({area:()=>area,snapshot:()=>p.snapshot(),preserve:i=>p.preserve(i),recover:i=>{retries[i]!++;p.recover(i,{linear:{x:0,y:.001,z:-.001},angular:{x:1e-6,y:0,z:1e-6}});}},{settled:r=>{values=r.values;},result:()=>{},error:e=>{error=e.message;}});
 try{p.launch(structuredClone(row.launch.impulses),structuredClone(row.launch.poses));session.start();for(let k=0;k<7200&&session.phase==='rolling';k++){p.advance(1/120);session.update(1/120);}results.push({resolution,mode:row.mode,initial:row.initial,values,original:row.values,retries,error:error??null,seconds:t,path,first,after100});}finally{observe=undefined;session.dispose();p.dispose();capture.physics=undefined;vi.clearAllMocks();}
 }}finally{RAPIER.World.prototype.step=originalStep;vi.restoreAllMocks();}
 writeFileSync(output,JSON.stringify({purpose:'contact mechanism audit only',planHash:createHash('sha256').update(readFileSync('docs/fairness-contact-plan.md')).digest('hex'),inputHash:createHash('sha256').update(raw).digest('hex'),area,selected:selected.length,additionalRolls:results.length,properties,results,recoveryNote:'Matched original launches; diagnostic recovery impulses fixed and outcome independent. Any replay requiring recovery is not an exact outcome replay.'},null,2));expect(results.length).toBeLessThanOrEqual(144);
});
