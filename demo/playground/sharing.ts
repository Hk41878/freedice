import { FreeDice, type FreeDiceSettings } from '../../src/index';
export function importConfiguration(text:string):FreeDiceSettings {
 if(text.length>65536)throw new Error('Configuration exceeds 64 KiB');
 const value:unknown=JSON.parse(text,(key,value:unknown)=>{if(['__proto__','prototype','constructor'].includes(key))throw new Error('Unsafe configuration key');return value;});
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Expected a configuration object');
 if(Object.hasOwn(value,'container'))throw new Error('Container cannot be imported');
 const record=value as Record<string,unknown>;
 if(record.persistence&&typeof record.persistence==='object'&&Object.keys(record.persistence).some(key=>key!=='key'))throw new Error('Only a persistence key can be imported');
 if(record.mode!==undefined&&record.mode!=='standalone')throw new Error('Import standalone settings; authority and roles are configured by your application');
 const probe=new FreeDice(value);try{return probe.config;}finally{probe.destroy();}
}
export function exportConfiguration(settings:Readonly<FreeDiceSettings>):string {
 if(settings.persistence&&settings.persistence.storage)throw new Error('Executable storage adapters cannot be exported');
 return JSON.stringify(importConfiguration(JSON.stringify(settings)),null,2);
}
export function integrationCode(json:string,language:'js'|'ts',multiplayer=false):string {
 const config=JSON.stringify(importConfiguration(json),null,2);
 const imports=language==='ts'?', type FreeDiceOptions, type Authority, type RollPacket':'';
 const header=`// Copy the complete built dist directory to ./freedice/ (including lazy chunks).\n// With a bundler, use your local package installation instead. No published URL is assumed.\nimport { FreeDice${imports} } from './freedice/freedice.js';\nconst options = ${config}${language==='ts'?' satisfies FreeDiceOptions':''};\n`;
 if(!multiplayer)return header+`const dice = new FreeDice(options);\nconst open = document.createElement('button');\nopen.textContent = 'Open dice';\nconst close = document.createElement('button');\nclose.textContent = 'Close dice';\nclose.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647';\ndocument.body.append(open, close);\nopen.onclick = () => { void dice.open().catch(console.error); };\nclose.onclick = () => { dice.close(); };\ndice.on('result', result => console.log('Authoritative result', result));\ndice.on('error', console.error);\nwindow.addEventListener('pagehide', () => { dice.destroy(); open.remove(); close.remove(); }, { once: true });\n`;
 const typed=language==='ts'?': { authority: Authority; role: \'controller\' | \'spectator\'; send(packet: RollPacket): void; subscribe(listener: (packet: unknown) => void): () => void }':'';
 return header+`// Your application supplies authenticated transport, authorization and turn management.\n// Invoke once per device with a host-authorized role and increasing authority epoch.\n// Validation does not make client-generated results tamper-proof.\nexport async function connectDice({ authority, role, send, subscribe }${typed}) {\n  const dice = new FreeDice({ ...options, mode: role });\n  await dice.setAuthority(authority, role);\n  const offSend = dice.on('replication', send);\n  const offReceive = subscribe(packet => { dice.receive(packet); });\n  dice.on('result', result => console.log('Local authoritative result', result));\n  dice.on('spectatorResult', event => console.log('Observed result', event));\n  dice.on('error', console.error);\n  let timer${language==='ts'?': ReturnType<typeof setInterval> | undefined':''};\n  const dispose = () => { clearInterval(timer); offReceive(); offSend(); dice.destroy(); };\n  try {\n    await dice.open();\n    if (role === 'controller') timer = setInterval(() => { dice.getPlaybackSnapshot(); }, 1000);\n  } catch (error) { dispose(); throw error; }\n  // Subscribe before open. Controller snapshots emit through replication for late join/reconnect.\n  // Host requests a fresh snapshot on joins, handles interruptions and provides local open/close UI.\n  // On turn changes call setAuthority with a newer host-approved epoch on every device.\n  return { dice, dispose };\n}\n`;
}
