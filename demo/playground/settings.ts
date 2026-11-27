import { FreeDice, type FreeDiceUpdate } from '../../src/index';
export interface Field { key: string; label: string; kind: 'number'|'color'|'checkbox'|'text'|'select'; min?: number; max?: number; step?: number; choices?: string[] }
const number = (key:string,label:string,min:number,max:number,step=1):Field => ({key,label,kind:'number',min,max,step});
const check = (key:string,label:string):Field => ({key,label,kind:'checkbox'});
export const groups: {title:string; note:string; fields:Field[]}[] = [
 {title:'Appearance & geometry',note:'Two identical D6 dice. Size updates both visuals and colliders; corner radius scales proportionally.',fields:[{key:'diceColor',label:'Dice colour',kind:'color'},{key:'pipColor',label:'Pip colour',kind:'color'},number('diceSizeMm','Size (mm)',12,20,.5)]},
 {title:'Glass & layout',note:'Overlay dimensions use CSS pixels. Height 0 fills the viewport.',fields:[number('maxWidth','Maximum width',1,10000),number('maxHeight','Maximum height',0,10000),number('glassOpacity','Glass opacity',0,.25,.01),number('edgeOpacity','Edge opacity',0,1,.05),{key:'blur',label:'Background blur',kind:'select',choices:['adaptive','subtle','reduced','off']}]},
 {title:'Physics',note:'Custom physics requires separate fairness and realism verification. Unsafe combinations are rejected. Rolls settle naturally; no duration profiles are available here.',fields:[number('physics.gravity','Gravity (m/s²)',1,20,.01),number('physics.massGrams','Mass per die (g)',1,20,.1),number('physics.friction','Friction',0,1,.01),number('physics.restitution','Restitution',0,.8,.01),number('physics.linearDamping','Linear damping',0,2,.01),number('physics.angularDamping','Angular damping',0,2,.01)]},
 {title:'Camera & results',note:'Camera angles stay at 45° rolling and 90° results. If Continue is hidden, use Close preview in the host toolbar.',fields:[number('transitionMs','Camera transition (ms)',0,2000,50),check('showIndividualResults','Show individual values'),check('animateResult','Animate total'),number('resultCountMs','Counting duration (ms)',0,2000,50),check('showContinue','Show Continue'),{key:'continueLabel',label:'Continue text',kind:'text'}]},
 {title:'Sound & vibration',note:'Sound requires a user gesture. Vibration is opt-in and unavailable on iOS Safari.',fields:[check('sound','Collision sound'),number('volume','Volume',0,1,.05),check('vibration','Vibration')]},
 {title:'Performance & integration',note:'DPR is capped by the device and adaptive quality. Buffering applies to spectators. Multiplayer roles and authorization are demonstrated in the separate harness.',fields:[number('maxPixelRatio','Maximum pixel ratio',1,2,.25),number('bufferMs','Spectator buffer (ms)',50,500,10),check('saveFaces','Remember last successful faces'),{key:'storageKey',label:'Persistence scope',kind:'text'}]},
];
/** Plain configuration draft: reusable by the later export/code-generation batch. */
export function configurationFrom(values: Record<string,unknown>): FreeDiceUpdate {
 const result: Record<string,unknown> = {}; const physics: Record<string,unknown> = {};
 for(const group of groups) for(const field of group.fields){
  if(field.key==='saveFaces'||field.key==='storageKey')continue;
  if(field.key.startsWith('physics.'))physics[field.key.slice(8)]=values[field.key]; else result[field.key]=values[field.key];
 }
 result.physics=physics; result.persistence=values.saveFaces?{key:values.storageKey}:false;
 return result as FreeDiceUpdate;
}
export function validateDraft(draft:FreeDiceUpdate):void { const probe=new FreeDice(draft); probe.destroy(); }
