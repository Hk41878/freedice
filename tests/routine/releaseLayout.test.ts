import {expect,test} from 'vitest';
import {Group,Vector3} from 'three';
import {createCamera,resizeCamera,setRollingDistance} from '../../src/camera/createCamera';
import {playingLayout} from '../../src/rendering/playingLayout';
import {insideArea} from '../../src/types/playingArea';
import {dragPose,SLINGSHOT_MAX_PULL_METRES} from '../../src/rendering/dragPose';

test('responsive framing reserves the unchanged release sphere and full pull envelope across cell sizes and die sizes',()=>{
  for(const [width,height] of [[294.5,341.5],[150,250],[600,300],[390,844]])for(const size of [.012,.016,.020]){
    const camera=createCamera(),stage=new Group();stage.scale.setScalar(100);setRollingDistance(camera,25);resizeCamera(camera,width!,height!);
    const area=playingLayout(camera,stage,width!,height!,size),margin=Math.sqrt(3)*size/2;
    const initialCamera=camera.position.clone();
    for(const index of [0,1])for(const dx of [-SLINGSHOT_MAX_PULL_METRES,0,SLINGSHOT_MAX_PULL_METRES]){
      const start={x:index===0?-.012:.012,y:.035,z:.025};
      expect(insideArea(start,area,margin)).toBe(true);
      expect(insideArea({x:start.x+dx,z:start.z+SLINGSHOT_MAX_PULL_METRES},area,margin)).toBe(true);
      const pose=dragPose(start,{offset:{x:dx,z:.1},progress:0,time:100,mode:'slingshot',charge:1},index,area,size);
      expect(insideArea(pose.position,area,margin)).toBe(true);
    }
    stage.updateMatrixWorld();camera.updateMatrixWorld();
    const anchor=stage.localToWorld(new Vector3(0,.035,.025)).project(camera);expect(anchor.y).toBeCloseTo(-.64);
    area.forEach((p,i)=>{const point=stage.localToWorld(new Vector3(p.x,0,p.z)).project(camera);expect(point.x).toBeCloseTo((i===0||i===3?-1:1)*(i<2?.55:1));expect(point.y).toBeCloseTo(i<2?.38:-1);});
    expect(camera.position.y).toBeCloseTo(camera.position.z);expect(camera.position.equals(initialCamera)).toBe(true);
  }
});
