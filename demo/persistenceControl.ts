import type { FreeDiceAPI } from '../src/core/runtimeTypes';
export function bindPersistenceControl(panel:HTMLElement,dice:FreeDiceAPI,allowed:()=>boolean){
  panel.innerHTML='<label><input type="checkbox" data-enabled checked> Remember last faces</label><label>Persistence scope <input data-key value="development-demo:default" maxlength="160"></label><button type="button">Apply persistence</button><small data-report>Opt-in localStorage; use the same origin/key after reload or browser restart.</small>';
  const enabled=panel.querySelector<HTMLInputElement>('[data-enabled]')!,key=panel.querySelector<HTMLInputElement>('[data-key]')!,button=panel.querySelector<HTMLButtonElement>('button')!,report=panel.querySelector<HTMLElement>('[data-report]')!;
  const apply=()=>{try{report.textContent=dice.updateConfig({persistence:enabled.checked?{key:key.value}:false})?'Persistence applied. Complete a successful roll, then reload/restart to inspect faces.':'Wait until the dice are idle or closed.';}catch(error){report.textContent=String(error);}};
  const off=dice.on('persistenceError',error=>{report.textContent=`Storage unavailable: ${error.message}. Rolling remains usable.`;});
  const stop=(event:Event)=>event.stopPropagation();panel.addEventListener('pointerdown',stop);button.addEventListener('click',apply);
  return {update(){button.disabled=key.disabled=enabled.disabled=!allowed();},dispose(){off();panel.removeEventListener('pointerdown',stop);button.removeEventListener('click',apply);button.disabled=key.disabled=enabled.disabled=true;}};
}
