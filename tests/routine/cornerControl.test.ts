import { expect, test, vi } from 'vitest';
import type { Mesh } from 'three';
import { Vector3 } from 'three';
import { bindCornerRadiusControl } from '../../demo/cornerRadiusControl';
import { createD6Resources } from '../../src/rendering/d6';
import { D6_RADIUS } from '../../src/types/diceDimensions';
class Control extends EventTarget {value='';disabled=false;get valueAsNumber(){return Number(this.value);}}
function fixture() {
  const resources=createD6Resources(),dice=[resources.createDie(),resources.createDie()];
  const bodies=dice.map(d=>d.children[0] as Mesh);
  const panel=new Control(),slider=new Control(),output=new Control(),reset=new Control();
  let allowed=true;const changed=vi.fn();
  const control=bindCornerRadiusControl({panel:panel as unknown as HTMLElement,slider:slider as unknown as HTMLInputElement,
    output:output as unknown as HTMLOutputElement,reset:reset as unknown as HTMLButtonElement},bodies,()=>allowed,changed);
  const select=(value:string)=>{slider.value=value;slider.dispatchEvent(new Event('input'));};
  return {resources,dice,bodies,panel,slider,output,reset,control,changed,select,block(){allowed=false;control.update();}};
}

test('radius updates both bodies immediately, preserves 16mm bounds, pips and transforms',()=>{
  const f=fixture();try {
    f.control.update();expect(f.slider.disabled).toBe(false);expect(f.output.value).toBe('2.5 mm');
    const pips=f.dice.map(d=>d.children.slice(1));f.dice[0]!.position.x=.012;
    for(const radius of ['0.5','1.5','3.0','4.0']) {
      f.select(radius);expect(f.bodies[0]!.geometry).toBe(f.bodies[1]!.geometry);
      f.bodies[0]!.geometry.computeBoundingBox();
      const size=f.bodies[0]!.geometry.boundingBox!.getSize(new Vector3());
      size.toArray().forEach(v=>expect(v).toBeCloseTo(.016,7));
      expect(f.output.value).toBe(`${Number(radius).toFixed(1)} mm`);
      expect(f.dice[0]!.position.x).toBe(.012);
      expect(f.dice.map(d=>d.children.slice(1))).toEqual(pips);
      expect(D6_RADIUS).toBe(.0025);
    }
  } finally {f.control.dispose();f.resources.dispose();}
});

test('replacements dispose once, reset reuses owned default and final cleanup removes listeners',()=>{
  const f=fixture();const original=f.bodies[0]!.geometry, originalDisposed=vi.fn();original.addEventListener('dispose',originalDisposed);
  f.select('3.0');const custom=f.bodies[0]!.geometry, disposed=vi.fn();custom.addEventListener('dispose',disposed);
  f.select('4.0');expect(disposed).toHaveBeenCalledTimes(1);expect(originalDisposed).not.toHaveBeenCalled();
  f.reset.dispatchEvent(new Event('click'));expect(f.bodies[0]!.geometry).toBe(original);expect(f.output.value).toBe('2.5 mm');
  f.select('0.5');const last=f.bodies[0]!.geometry,lastDisposed=vi.fn();last.addEventListener('dispose',lastDisposed);
  f.control.dispose();f.control.dispose();f.select('4.0');
  expect(lastDisposed).toHaveBeenCalledTimes(1);expect(f.bodies[0]!.geometry).toBe(original);expect(f.slider.disabled).toBe(true);
  f.resources.dispose();expect(originalDisposed).toHaveBeenCalledTimes(1);
});

test('busy guard rejects synthetic inputs/reset and panel stops gesture event propagation',()=>{
  const f=fixture();try {
    f.select('3.0');const geometry=f.bodies[0]!.geometry;f.block();
    expect(f.slider.disabled).toBe(true);expect(f.reset.disabled).toBe(true);
    f.select('4.0');f.reset.dispatchEvent(new Event('click'));
    expect(f.bodies[0]!.geometry).toBe(geometry);expect(f.output.value).toBe('3.0 mm');
    const event=new Event('pointerdown',{bubbles:true}), stop=vi.spyOn(event,'stopPropagation');f.panel.dispatchEvent(event);
    expect(stop).toHaveBeenCalledTimes(1);
  } finally {f.control.dispose();f.resources.dispose();}
});
