export type DemoPhysicsProfile = 'production' | 'experimental-3' | 'experimental-5';
export const PROFILE_LABELS:Record<DemoPhysicsProfile,string> = {
  production:'Production physics (default)',
  'experimental-3':'EXPERIMENTAL 3-second candidate',
  'experimental-5':'EXPERIMENTAL refined 5-second candidate',
};
/** Selection triggers a new idle world; it never changes coefficients on a live roll. */
export function bindPhysicsProfileControl(elements:{select:HTMLSelectElement;report:HTMLElement},allowed:()=>boolean,
 apply:(profile:DemoPhysicsProfile)=>Promise<boolean>,onBusy:()=>void) {
  let selected:DemoPhysicsProfile='production',busy=false,disposed=false;
  const update=()=>{elements.select.disabled=disposed||busy||!allowed();};
  const change=async()=>{
    const candidate=elements.select.value;
    if(disposed||busy||!allowed()||!Object.hasOwn(PROFILE_LABELS,candidate)){elements.select.value=selected;return;}
    if(candidate===selected)return;
    busy=true;onBusy();update();elements.report.textContent='Preparing selected physics...';
    let success=false;
    try{success=await apply(candidate as DemoPhysicsProfile);}catch{/* Keep existing world on failure. */}
    if(disposed)return;
    if(success)selected=candidate as DemoPhysicsProfile;
    busy=false;elements.select.value=selected;
    elements.report.textContent=success?`${PROFILE_LABELS[selected]}. Natural timing varies; no fixed stop.`:'Profile change failed; previous physics retained.';
    onBusy();update();
  };
  elements.select.value='production';elements.select.disabled=true;elements.report.textContent=PROFILE_LABELS.production;
  elements.select.addEventListener('change',change);
  return {get selected(){return selected;},get busy(){return busy;},get label(){return PROFILE_LABELS[selected];},update,
    dispose(){if(disposed)return;disposed=true;elements.select.removeEventListener('change',change);elements.select.disabled=true;},
  };
}
