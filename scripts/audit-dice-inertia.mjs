import RAPIER from '@dimforge/rapier3d-compat';
import {writeFileSync,existsSync} from 'node:fs';
const path='docs/fairness-physical-inertia-audit.json';if(existsSync(path))throw new Error('Preserve previous audit');
await RAPIER.init();
const mass=.005,half=.008;
function integrate(radius,resolution){const core=half-radius,dx=half/resolution;let count=0,moment=0;for(let i=0;i<resolution;i++){const x=(i+.5)*dx,a=Math.max(0,x-core);for(let j=0;j<resolution;j++){const y=(j+.5)*dx,b=Math.max(0,y-core);for(let k=0;k<resolution;k++){const z=(k+.5)*dx,c=Math.max(0,z-core);if(a*a+b*b+c*c<=radius*radius){count++;moment+=y*y+z*z;}}}}return {resolution,volume:count*dx**3*8,principalInertia:mass*moment/count};}
const observations=[];
for(const radius of [0,.0015,.0025]){const world=new RAPIER.World({x:0,y:0,z:0});try{const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic());const core=half-radius;const collider=world.createCollider(RAPIER.ColliderDesc.roundCuboid(core,core,core,radius).setMass(mass),body);body.recomputeMassPropertiesFromColliders();const inertia=body.principalInertia();body.applyTorqueImpulse({x:1e-6,y:0,z:0},true);const side=2*core;const analyticVolume=side**3+6*side**2*radius+3*Math.PI*side*radius**2+4/3*Math.PI*radius**3;observations.push({radius,externalSize:half*2,mass:body.mass(),engineVolume:collider.volume(),engineInertia:inertia,localCOM:body.localCom(),coreCubeInertia:mass*side**2/6,uniformSolidAnalyticVolume:analyticVolume,numericalUniformSolid:[integrate(radius,128),integrate(radius,256)],angularResponse:body.angvel()});}finally{world.free();}}
writeFileSync(path,JSON.stringify({purpose:'static mass/inertia audit; no rolling and no production change; uniform-solid reference assumption',observations},null,2));
