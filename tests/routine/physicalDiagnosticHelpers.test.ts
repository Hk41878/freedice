import {test,expect} from 'vitest';
import {uniformOrientation,isotropicVector,orientationPath,transformedUpScore} from '../extended/fairness/orientationDiagnostic';
import {Quaternion} from 'three';
import {seededWords} from '../extended/fairness/randomSource';
import {upwardFace} from '../../src/results/upwardFace';
import {D6_FACES} from '../../src/types/d6Faces';
test('diagnostic uniform rotations are normalized and independent transformed normals agree with detector',()=>{const words=seededWords('helper test'),random=()=>words()/4294967296;for(let i=0;i<1000;i++){const q=uniformOrientation(random);expect(q.length()).toBeCloseTo(1,12);const scores=D6_FACES.map(f=>({value:f.value,score:transformedUpScore(q,f.normal)})).sort((a,b)=>b.score-a.score);const expected=scores[0]!.score>=Math.cos(8*Math.PI/180)&&scores[0]!.score-scores[1]!.score>=.2?scores[0]!.value:undefined;expect(upwardFace(q)).toBe(expected);}});
test('diagnostic angular direction preserves magnitude and quaternion path is sign invariant',()=>{const vector=isotropicVector(2e-6,()=>.3);expect(Math.hypot(...Object.values(vector))).toBeCloseTo(2e-6,14);const a=new Quaternion(),b=new Quaternion(1,0,0,0);expect(orientationPath(a,b)).toBeCloseTo(Math.PI);expect(orientationPath(a,new Quaternion(0,0,0,-1))).toBe(0);});
