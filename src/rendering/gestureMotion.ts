import { Quaternion, Vector3 } from 'three';
import { minimumDiceHeight } from './dragPose';
type Pose = {position:{x:number;y:number;z:number};rotation:{x:number;y:number;z:number;w:number}};
/** Frame-rate independent visual ownership bridge; physics receives its displayed pose. */
export function createGestureMotion(initial:readonly Pose[], size = .016) {
  const poses=initial.map(p=>({position:new Vector3(p.position.x,p.position.y,p.position.z),rotation:new Quaternion(p.rotation.x,p.rotation.y,p.rotation.z,p.rotation.w)}));
  const targetPosition = new Vector3(), targetRotation = new Quaternion();
  let disposed=false;
  return {
    advance(targets:readonly Pose[],seconds:number) {
      if(disposed)return undefined;
      const dt=Number.isFinite(seconds)?Math.max(0,Math.min(.1,seconds)):0;
      const translation=-Math.expm1(-dt/.035),rotation=-Math.expm1(-dt/.05);
      poses.forEach((p,i)=>{const target=targets[i];if(!target)return;
        p.position.lerp(targetPosition.set(target.position.x,target.position.y,target.position.z),translation);
        p.rotation.slerp(targetRotation.set(target.rotation.x,target.rotation.y,target.rotation.z,target.rotation.w),rotation);
        p.position.y=Math.max(p.position.y,minimumDiceHeight(p.rotation, size));
      });
      return poses;
    },
    dispose(){disposed=true;},
  };
}
