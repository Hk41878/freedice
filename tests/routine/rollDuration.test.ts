import { expect,test,vi } from 'vitest';
import {bindRollDurationControl} from '../../demo/rollDurationControl';
class Input extends EventTarget {value='';disabled=false;textContent='';get valueAsNumber(){return Number(this.value);}}
function fixture(){
  const panel=new Input(),slider=new Input(),output=new Input(),reset=new Input(),report=new Input();
  let allowed=true,now=0;
  const control=bindRollDurationControl({panel:panel as unknown as HTMLElement,slider:slider as unknown as HTMLInputElement,
    output:output as unknown as HTMLOutputElement,reset:reset as unknown as HTMLButtonElement,report:report as unknown as HTMLElement},()=>allowed,()=>now);
  const select=(value:string)=>{slider.value=value;slider.dispatchEvent(new Event('input'));};
  return {panel,slider,output,reset,report,control,select,block(){allowed=false;control.update();},time(value:number){now=value;}};
}
test('duration target has bounded half-second selection, default reset and gesture isolation',()=>{
  const f=fixture();f.control.update();expect(f.output.value).toBe('5.0 s');
  f.select('3');expect(f.output.value).toBe('3.0 s');f.select('8');expect(f.output.value).toBe('8.0 s');
  f.select('3.5');expect(f.output.value).toBe('3.5 s');f.select('9');expect(f.output.value).toBe('3.5 s');
  f.reset.dispatchEvent(new Event('click'));expect(f.output.value).toBe('5.0 s');
  const event=new Event('pointerdown'),stop=vi.spyOn(event,'stopPropagation');f.panel.dispatchEvent(event);expect(stop).toHaveBeenCalledTimes(1);
  f.control.dispose();
});
test('next-roll snapshot and measurement never enforce a minimum or maximum duration',()=>{
  const f=fixture();f.select('8');f.control.begin();expect(f.slider.disabled).toBe(true);
  f.select('3');f.reset.dispatchEvent(new Event('click'));expect(f.output.value).toBe('8.0 s');
  f.control.advance(.75);f.time(900);const completed=f.control.finish()!;
  expect(completed).toEqual({target:8,simulationSeconds:.75,elapsedSeconds:.9});
  f.time(3000);f.control.advance(5);expect(f.control.finish()).toBeUndefined();
  expect(f.report.textContent).toContain('0.75 s');
  f.select('3');f.control.begin();f.control.advance(10);f.time(13000);
  expect(f.control.finish()!.simulationSeconds).toBe(10);f.control.dispose();
});
test('cancellation, blocked edits and disposal do not fabricate settlements',()=>{
  const f=fixture();f.block();f.select('8');expect(f.output.value).toBe('5.0 s');expect(f.slider.disabled).toBe(true);
  f.control.begin();f.control.advance(.2);f.control.cancel();expect(f.control.finish()).toBeUndefined();
  expect(f.report.textContent).toContain('no completed settlement');
  f.control.dispose();f.control.dispose();f.select('8');f.control.begin();expect(f.control.finish()).toBeUndefined();
});

test('actual duration report retains the applied profile label through settlement',()=>{
  const f=fixture();f.control.begin('EXPERIMENTAL refined 5-second candidate');f.control.advance(4.8);f.time(5000);
  const measured=f.control.finish()!;expect(measured.simulationSeconds).toBe(4.8);
  expect(f.report.textContent).toContain('EXPERIMENTAL refined 5-second');expect(f.report.textContent).toContain('4.80 s');
  expect(f.report.textContent).not.toContain('Calibration not applied');f.control.dispose();
});
