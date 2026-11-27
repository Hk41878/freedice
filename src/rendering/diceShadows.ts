import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import type { PlayingArea } from '../types/playingArea';
import { D6_SIZE } from '../types/diceDimensions';

/** Bounded analytic soft shadows: two quads, no shadow maps or offscreen passes. */
export function shadowPose(position: {x:number;y:number;z:number}) {
  const height=Math.max(0,position.y-D6_SIZE/2);
  return {x:position.x-height*.18,z:position.z-height*.24,
    core: .008 + Math.min(.004,height*.05),
    softness: Math.min(.030,.003+height*.45),
    radius:Math.min(.045,(.008+Math.min(.004,height*.05)+Math.min(.030,.003+height*.45))*1.12),opacity:.26/(1+height*24)};
}
/** Rounded-square contact profile leaves a visible penumbra outside the die. */
export function shadowAlpha(x:number,z:number,core:number,softness:number,opacity:number) {
  const qx=Math.abs(x)-(core-.002), qz=Math.abs(z)-(core-.002);
  const d=Math.hypot(Math.max(0,qx),Math.max(0,qz))+Math.min(Math.max(qx,qz),0)-.002;
  const t=Math.max(0,Math.min(1,(d+softness)/(2*softness)));
  return opacity*(1-t*t*(3-2*t));
}
export function createDiceShadows() {
  const geometry=new PlaneGeometry(2,2);
  let disposed=false;
  const meshes=[0,1].map(()=>{
    const material=new ShaderMaterial({transparent:true,depthWrite:false,
      uniforms:{center:{value:new Vector2()},radius:{value:.01},core:{value:.008},softness:{value:.003},opacity:{value:.2},rounding:{value:.002},edges:{value:Array.from({length:4},()=>new Vector3())}},
      vertexShader:`varying vec2 localFloor; varying vec2 radial; uniform vec2 center; uniform float radius;
        void main(){radial=position.xy;localFloor=center+vec2(position.x,-position.y)*radius;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 localFloor; varying vec2 radial; uniform float opacity; uniform float radius; uniform float core; uniform float softness; uniform float rounding; uniform vec3 edges[4];
        void main(){for(int i=0;i<4;i++){if(dot(edges[i].xy,localFloor)+edges[i].z<0.) discard;}
        vec2 q=abs(radial*radius)-vec2(core-rounding);
        float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-rounding;
        float a=(1.-smoothstep(-softness,softness,d))*opacity;
        a*=1.-smoothstep(.9,1.,max(abs(radial.x),abs(radial.y)));
        gl_FragColor=vec4(.07,.09,.12,a);}`,
    });
    const mesh=new Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.renderOrder=1;return mesh;
  });
  return {meshes,
    setArea(area:PlayingArea) {
      if(disposed) return;
      if(area.length!==4) throw new Error('Shadow receiver requires four table edges');
      for(const mesh of meshes) area.forEach((a,i)=>{
        const b=area[(i+1)%4]!,dx=b.x-a.x,dz=b.z-a.z;
        (mesh.material.uniforms['edges']!.value as Vector3[])[i]!.set(-dz,dx,dz*a.x-dx*a.z);
      });
    },
    update(positions:readonly {x:number;y:number;z:number}[], scale=1) {
      if(disposed) return;
      meshes.forEach((mesh,i)=>{
        const p=positions[i];mesh.visible=!!p;if(!p)return;
        const pose=shadowPose({x:p.x/scale,y:p.y/scale,z:p.z/scale});
        pose.x*=scale;pose.z*=scale;pose.radius*=scale;pose.core*=scale;pose.softness*=scale;mesh.material.uniforms['rounding']!.value=.002*scale;
        mesh.position.set(pose.x,.00004,pose.z);mesh.scale.setScalar(pose.radius);
        mesh.material.uniforms['center']!.value.set(pose.x,pose.z);
        mesh.material.uniforms['radius']!.value=pose.radius;
        mesh.material.uniforms['core']!.value=pose.core;mesh.material.uniforms['softness']!.value=pose.softness;mesh.material.uniforms['opacity']!.value=pose.opacity;
      });
    },
    dispose(){if(disposed)return;disposed=true;meshes.forEach(m=>{m.removeFromParent();m.material.dispose();});geometry.dispose();},
  };
}
