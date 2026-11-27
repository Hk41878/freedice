import { Euler, Quaternion } from 'three';
import { FLOATING } from '../types/floating';
export { FLOATING } from '../types/floating';
export function floatingPose(time: number, index: number) {
  const phase = time * Math.PI * 2 / FLOATING.period + index * 1.9;
  return { position: { x: index === 0 ? -.012 : .012, y: FLOATING.centerHeight + Math.sin(phase)*FLOATING.amplitude, z: FLOATING.z },
    rotation: new Quaternion().setFromEuler(new Euler(Math.sin(phase*.8)*FLOATING.tilt, Math.sin(phase*.6+index)*.06, Math.cos(phase)*FLOATING.tilt)) };
}
export function createFloatingMotion() {
  let time=0, disposed=false;
  return {
    sample(seconds: number, idle: boolean) {
      if(disposed || !idle) return undefined;
      if(Number.isFinite(seconds) && seconds>0) time+=Math.min(seconds,.1);
      return [floatingPose(time,0),floatingPose(time,1)] as const;
    },
    reset() {time=0;}, dispose() {disposed=true;},
  };
}
