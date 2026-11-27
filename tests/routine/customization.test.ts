import { expect,test } from 'vitest';
import { DEFAULTS,validateSettings } from '../../src/core/configuration';
import { createPhysics, PHYSICS } from '../../src/physics/createPhysics';
import { minimumDiceHeight } from '../../src/rendering/dragPose';
import { Quaternion } from 'three';

test('defaults retain approved production visuals, physics and opt-in vibration',()=>{
  expect(validateSettings({})).toEqual(DEFAULTS);expect(DEFAULTS.diceSizeMm).toBe(16);expect(DEFAULTS.physics.massGrams).toBe(5);
  expect(DEFAULTS.physics.friction).toBe(PHYSICS.friction);expect(DEFAULTS.physics.restitution).toBe(PHYSICS.restitution);
  expect(DEFAULTS.vibration).toBe(false);expect(DEFAULTS.showIndividualResults).toBe(true);
});
test('advanced values merge transactionally, deeply freeze owned configuration and stay instance-local',()=>{
  const a=validateSettings({diceColor:'#123456',diceSizeMm:20,physics:{friction:.8},transitionMs:0,maxHeight:400,blur:'off',showContinue:false});
  const b=validateSettings({});expect(a.physics.gravity).toBe(9.81);expect(b.physics.friction).toBe(.5);
  expect(Object.isFrozen(a)).toBe(true);expect(Object.isFrozen(a.physics)).toBe(true);
  expect(validateSettings({volume:.2},a).physics).toEqual(a.physics);
});
test('rejects unsupported and individually invalid settings instead of exposing no-op options',()=>{
  for(const input of [{diceType:'D20'},{diceCount:4},{diceSizeMm:11},{diceSizeMm:21},{diceColor:'url(asset)'},{pipColor:'red'},
    {physics:{gravity:0}},{physics:{massGrams:21}},{physics:{restitution:.905}},{physics:{unapproved:1}},
    {rollingAngle:30},{resultAngle:80},{transitionMs:2001},{resultCountMs:-1},{maxPixelRatio:3},{maxHeight:20},{blur:'heavy'},
    {bufferMs:49},{showContinue:1},{fallback:true},{experimentalDemoProfile:'experimental-3'},
    {rollDuration:5},{rollDurationTarget:5},{durationProfile:'experimental-5'}])expect(()=>validateSettings(input as never)).toThrow(TypeError);
});
test('cross-field safety rejects excessive energy and insufficient dissipation within individual ranges',()=>{
  expect(()=>validateSettings({physics:{gravity:1,massGrams:1}})).toThrow('Unsafe physics combination');
  expect(()=>validateSettings({physics:{friction:0,restitution:.7}})).toThrow();
  expect(()=>validateSettings({physics:{friction:0,linearDamping:0}})).toThrow();
  expect(validateSettings({physics:{massGrams:20,gravity:1,friction:0,linearDamping:.2,angularDamping:.2}}).physics.massGrams).toBe(20);
});
test('matched scaled rounded collider dimensions settle naturally without changing production defaults',async()=>{
  for(const size of [12,20]){
    const result=await createPhysics(undefined,{floatingDice:true,diceSizeMm:size,physics:validateSettings({}).physics});if(!result.ok)throw result.error;
    try{const impulse={linear:{x:0,y:0,z:0},angular:{x:0,y:0,z:0}};result.physics.launch([impulse,impulse]);
      for(let i=0;i<300;i++)result.physics.advance(1/120);
      for(const die of result.physics.snapshot()){expect(die.mass).toBeCloseTo(.005);expect(die.position.y).toBeCloseTo(size/2000,3);}
      expect(minimumDiceHeight(new Quaternion(),size/1000)).toBeCloseTo(size/2000);
    }finally{result.physics.dispose();}
  }
  expect(PHYSICS.mass).toBe(.005);expect(PHYSICS.restitution).toBe(.3);
});

test('approved size extremes contain bounded high-energy throws with CCD and unchanged impulse caps',async()=>{
  for(const size of [12,20]){
    const settings=validateSettings({diceSizeMm:size,physics:{friction:.02,restitution:.8}});
    const result=await createPhysics(undefined,{floatingDice:true,diceSizeMm:size,physics:settings.physics});if(!result.ok)throw result.error;
    try{
      const impulse={linear:{x:.002,y:.001,z:-.002},angular:{x:.000002,y:.000002,z:.000002}};
      result.physics.launch([impulse,impulse]);
      for(let i=0;i<720;i++){result.physics.advance(1/120);for(const die of result.physics.snapshot()){
        expect(Math.abs(die.position.x)).toBeLessThan(.051);expect(Math.abs(die.position.z)).toBeLessThan(.051);expect(die.position.y).toBeGreaterThan(size/2000-.002);
      }}
    }finally{result.physics.dispose();}
  }
});
