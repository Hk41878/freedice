export const ROLL_DURATION_DEFAULT = 5;
/** Advisory target/measurement. Physics is selected independently in the demo. */
export function bindRollDurationControl(elements:{panel:HTMLElement;slider:HTMLInputElement;output:HTMLOutputElement;reset:HTMLButtonElement;report:HTMLElement},
 allowed:()=>boolean,clock:()=>number=()=>performance.now()) {
  let selected=ROLL_DURATION_DEFAULT,disposed=false;
  let active:{target:number;simulation:number;started:number;profile:string}|undefined;
  const display=()=>{elements.slider.value=selected.toFixed(1);elements.output.value=`${selected.toFixed(1)} s`;};
  const update=()=>{elements.slider.disabled=disposed||!!active||!allowed();elements.reset.disabled=elements.slider.disabled;};
  const select=(value:number)=>{if(!disposed&&!active&&allowed()&&Number.isFinite(value)&&value>=3&&value<=8)selected=Math.round(value*2)/2;display();};
  const input=()=>select(elements.slider.valueAsNumber),reset=()=>select(ROLL_DURATION_DEFAULT);
  const stop=(e:Event)=>e.stopPropagation();const events=['pointerdown','pointermove','pointerup','click'] as const;
  events.forEach(e=>elements.panel.addEventListener(e,stop));elements.slider.addEventListener('input',input);elements.reset.addEventListener('click',reset);
  display();elements.slider.disabled=true;elements.reset.disabled=true;
  elements.report.textContent='Target is advisory. Choose physics separately; production is the default.';
  return {update,
    begin(profile='Production physics (default)'){if(disposed||active)return;active={target:selected,simulation:0,started:clock(),profile};update();elements.report.textContent=`${profile}; advisory target ${selected.toFixed(1)} s.`;},
    advance(seconds:number){if(active&&Number.isFinite(seconds)&&seconds>0)active.simulation+=seconds;},
    finish(){
      if(!active||disposed)return undefined;
      const activeProfile=active.profile;
      const result={target:active.target,simulationSeconds:active.simulation,elapsedSeconds:Math.max(0,(clock()-active.started)/1000)};active=undefined;
      elements.report.textContent=`${activeProfile}: last target ${result.target.toFixed(1)} s; valid settlement ${result.simulationSeconds.toFixed(2)} s simulated / ${result.elapsedSeconds.toFixed(2)} s elapsed. Timing is natural, not enforced.`;
      return result;
    },
    cancel(){if(active){active=undefined;elements.report.textContent='Roll cancelled/failed: no completed settlement measured.';}},
    dispose(){if(disposed)return;disposed=true;active=undefined;events.forEach(e=>elements.panel.removeEventListener(e,stop));elements.slider.removeEventListener('input',input);elements.reset.removeEventListener('click',reset);update();},
  };
}
