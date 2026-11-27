import { FreeDice } from '../../src/index';
import { groups, configurationFrom, validateDraft } from './settings';
import './style.css';
import { exportConfiguration, importConfiguration, integrationCode } from './sharing';
const element = <T extends HTMLElement>(id:string) => document.getElementById(id) as T;
const dice = new FreeDice();
const form=element<HTMLFormElement>('settings');
const controls=new Map<string,HTMLInputElement|HTMLSelectElement>();
const feedback=element('feedback');
const tools=element('preview-tools');
function message(text:string,error=false){feedback.textContent=text;feedback.classList.toggle('error',error);}
for(const group of groups){
 const section=document.createElement('details'); section.open=group===groups[0];
 const title=document.createElement('summary');title.textContent=group.title;
 const note=document.createElement('p');note.textContent=group.note;
 const fields=document.createElement('div');fields.className='fields';
 for(const field of group.fields){
  const label=document.createElement('label');label.textContent=field.label;
  const control=field.kind==='select'?document.createElement('select'):document.createElement('input');
  if(control instanceof HTMLInputElement){control.type=field.kind; if(field.min!==undefined)control.min=String(field.min);if(field.max!==undefined)control.max=String(field.max);if(field.step!==undefined)control.step=String(field.step);if(field.kind==='text')control.maxLength=field.key==='storageKey'?160:200;}
  else for(const choice of field.choices??[]){const option=document.createElement('option');option.value=choice;option.textContent=choice;control.append(option);}
  control.name=field.key;control.id=`setting-${field.key}`;
  label.append(control);fields.append(label);controls.set(field.key,control);
 }
 section.append(title,note,fields);element('groups').append(section);
}
function populate(){
 const settings=dice.config;
 for(const [key,control] of controls){
  let value:unknown=key.startsWith('physics.')?settings.physics[key.slice(8) as keyof typeof settings.physics]:settings[key as keyof typeof settings];
  if(key==='saveFaces')value=!!settings.persistence;
  if(key==='storageKey')value=settings.persistence?settings.persistence.key:'playground:local';
  if(control instanceof HTMLInputElement&&control.type==='checkbox')control.checked=!!value;else control.value=String(value);
 }
}
function apply():boolean{
 if(dice.state!=='closed'){message('Close the preview before changing configuration.',true);return false;}
 if(!form.reportValidity())return false;
 const values:Record<string,unknown>={};
 for(const [key,control]of controls)values[key]=control instanceof HTMLInputElement?(control.type==='checkbox'?control.checked:control.type==='number'?control.valueAsNumber:control.value):control.value;
 try{const draft=configurationFrom(values);validateDraft(draft);if(!dice.updateConfig(draft))throw new Error('Configuration is busy. Close preview and retry.');message('Configuration applied. Open the preview to try it.');refreshExport();return true;}
 catch(cause){message(cause instanceof Error?cause.message:String(cause),true);return false;}
}
form.addEventListener('submit',event=>{event.preventDefault();apply();});
element('defaults').addEventListener('click',()=>{if(dice.state!=='closed'){message('Close preview before restoring defaults.',true);return;}const defaults=new FreeDice();try{dice.updateConfig(defaults.config);populate();refreshExport();message('Production defaults restored.');}finally{defaults.destroy();}});
element('preview').addEventListener('click',()=>{if(!apply())return;void dice.open().catch(error=>message(String(error),true));});
element('close-preview').addEventListener('click',()=>{if(!dice.close())element('runtime-status').textContent='Wait for the roll to finish before closing.';});
element('recover').addEventListener('click',()=>{if(dice.reset())element('runtime-status').textContent='Ready for a new gesture.';else element('runtime-status').textContent='Recovery unavailable while active or context is lost.';});
for(const event of ['open','dragStart','dragCancel','rollStart','settle','result','close'] as const)dice.on(event,()=>{tools.hidden=event==='close';element('runtime-status').textContent=`Preview: ${dice.state}`;});
dice.on('result',result=>{element('last-result').textContent=`Last roll: ${result.values.join(' + ')} = ${result.total}`;});
dice.on('runtimeMode',value=>{element('runtime-status').textContent=value.mode==='fallback'?'2D fallback · sampled results':'Physical simulation';});
dice.on('error',error=>{element('runtime-status').textContent=error.message;message(error.message,true);});
dice.on('persistenceError',error=>message(`Storage unavailable: ${error.message}`,true));
window.addEventListener('pagehide',()=>dice.destroy(),{once:true});
populate();

const json=element<HTMLTextAreaElement>('configuration-json'),code=element<HTMLTextAreaElement>('integration-code');
const sharingStatus=element('sharing-status');
function shareMessage(text:string,error=false){sharingStatus.textContent=text;sharingStatus.classList.toggle('error',error);}
function generate(){code.value=integrationCode(exportConfiguration(dice.config),element<HTMLSelectElement>('example-language').value==='ts'?'ts':'js',element<HTMLSelectElement>('example-mode').value==='multiplayer');}
function refreshExport(){json.value=exportConfiguration(dice.config);generate();}
function importText(text:string){try{if(dice.state!=='closed')throw new Error('Close preview before importing.');const settings=importConfiguration(text);if(!dice.updateConfig(settings))throw new Error('Configuration is busy.');populate();refreshExport();shareMessage('Configuration imported and applied.');}catch(error){shareMessage(error instanceof Error?error.message:String(error),true);}}
async function copy(text:string,field:HTMLTextAreaElement){try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(text);shareMessage('Copied.');}catch{field.focus();field.select();shareMessage('Clipboard unavailable. Selected text: use your device Copy action.',true);}}
element('refresh-export').addEventListener('click',()=>{refreshExport();shareMessage('Export refreshed from applied settings.');});
element('import-json').addEventListener('click',()=>importText(json.value));
element('import-file').addEventListener('change',()=>{const file=element<HTMLInputElement>('import-file').files?.[0];if(!file)return;if(file.size>65536){shareMessage('Configuration exceeds 64 KiB',true);return;}void file.text().then(importText).catch(()=>shareMessage('Unable to read file.',true));});
element('copy-json').addEventListener('click',()=>{refreshExport();void copy(json.value,json);});
element('copy-code').addEventListener('click',()=>{generate();void copy(code.value,code);});
for(const id of ['example-language','example-mode'])element(id).addEventListener('change',generate);
element('download-json').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([exportConfiguration(dice.config)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='freedice-config.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);shareMessage('JSON download requested.');});
refreshExport();
